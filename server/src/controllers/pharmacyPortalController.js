import prisma from "../db.js";
import { HttpError, parse } from "../lib/http.js";
import { localToday, presentInventory, presentMedicine, presentPharmacy, presentReservation, stockStatus } from "../lib/presenters.js";
import { inventoryInput, inventoryUpdate, pharmacyInput, reservationStatusInput } from "../lib/schemas.js";
import { logActivity } from "../services/activityService.js";
import { ACTIVE_STATUSES, changeStatus, expireDueReservations, reservationInclude } from "../services/reservationService.js";
import { notifyBackInStock } from "../services/stockService.js";

const EXPIRY_WARNING_DAYS = 30;

/** Loads the signed-in owner's pharmacy. Every query below is limited to its id. */
export async function loadPharmacy(request, _response, next) {
  request.pharmacy = await prisma.pharmacy.findUnique({ where: { ownerId: request.user.id } });
  if (!request.pharmacy) throw new HttpError(409, "Add your pharmacy details first.");
  next();
}

const presentRow = (item) => ({ ...presentInventory(item), medicine: presentMedicine(item.medicine) });

export async function getProfile(request, response) {
  const pharmacy = await prisma.pharmacy.findUnique({ where: { ownerId: request.user.id } });
  response.json({ pharmacy: pharmacy && presentPharmacy(pharmacy) });
}

export async function saveProfile(request, response) {
  const data = parse(pharmacyInput, request.body);
  const pharmacy = await prisma.pharmacy.upsert({
    where: { ownerId: request.user.id },
    create: { ...data, ownerId: request.user.id },
    update: data,
  });
  await logActivity(request.user.id, "Pharmacy details saved", pharmacy.name);
  response.json({ pharmacy: presentPharmacy(pharmacy) });
}

export async function getSummary(request, response) {
  await expireDueReservations();
  const pharmacyId = request.pharmacy.id;
  const monthAgo = new Date(Date.now() - 30 * 86400000);
  const [items, byStatus, completed, recent] = await Promise.all([
    prisma.inventoryItem.findMany({ where: { pharmacyId }, include: { medicine: true } }),
    prisma.reservation.groupBy({ by: ["status"], where: { pharmacyId }, _count: true }),
    prisma.reservation.findMany({ where: { pharmacyId, status: "COMPLETED", updatedAt: { gte: monthAgo } }, select: { quantity: true, unitPrice: true } }),
    prisma.reservation.findMany({ where: { pharmacyId }, include: reservationInclude, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const count = (status) => byStatus.find((row) => row.status === status)?._count ?? 0;
  const warnBefore = new Date(localToday().getTime() + EXPIRY_WARNING_DAYS * 86400000);
  response.json({
    totalMedicines: items.length,
    lowStock: items.filter((item) => stockStatus(item) === "low-stock").length,
    outOfStock: items.filter((item) => item.stock <= 0).length,
    pending: count("PENDING"),
    toCollect: count("CONFIRMED") + count("READY"),
    revenue30Days: completed.reduce((sum, row) => sum + Number(row.unitPrice) * row.quantity, 0),
    expiring: items.filter((item) => item.stock > 0 && item.expiryDate <= warnBefore).sort((a, b) => a.expiryDate - b.expiryDate).slice(0, 5).map(presentRow),
    recentReservations: recent.map(presentReservation),
  });
}

export async function listInventory(request, response) {
  const items = await prisma.inventoryItem.findMany({
    where: { pharmacyId: request.pharmacy.id },
    include: { medicine: true },
    orderBy: { medicine: { name: "asc" } },
  });
  response.json(items.map(presentRow));
}

/** Catalogue medicines this pharmacy does not stock yet. */
export async function listAddableMedicines(request, response) {
  const medicines = await prisma.medicine.findMany({
    where: { isActive: true, inventory: { none: { pharmacyId: request.pharmacy.id } } },
    orderBy: { name: "asc" },
  });
  response.json(medicines.map(presentMedicine));
}

export async function addInventory(request, response) {
  const data = parse(inventoryInput, request.body);
  const medicine = await prisma.medicine.findFirst({ where: { id: data.medicineId, isActive: true } });
  if (!medicine) throw new HttpError(404, "Medicine not found.");
  const existing = await prisma.inventoryItem.findUnique({ where: { pharmacyId_medicineId: { pharmacyId: request.pharmacy.id, medicineId: data.medicineId } } });
  if (existing) throw new HttpError(409, "This medicine is already in your inventory.");
  const item = await prisma.inventoryItem.create({ data: { ...data, pharmacyId: request.pharmacy.id }, include: { medicine: true } });
  await logActivity(request.user.id, "Inventory added", `${request.pharmacy.name}: ${medicine.name}`);
  response.status(201).json(presentRow(item));
}

export async function updateInventory(request, response) {
  const { previousStock, ...data } = parse(inventoryUpdate, request.body);
  const where = { id: request.params.id, pharmacyId: request.pharmacy.id };
  const updated = await prisma.$transaction(async (tx) => {
    const before = await tx.inventoryItem.findFirst({ where });
    if (!before) throw new HttpError(404, "Inventory item not found.");
    const result = await tx.inventoryItem.updateMany({ where: { ...where, stock: previousStock }, data });
    if (!result.count) throw new HttpError(409, "The stock changed while you were editing. Refresh and try again.");
    const item = await tx.inventoryItem.findUnique({ where: { id: before.id }, include: { medicine: true } });
    const wasUnavailable = stockStatus({ ...before, stock: previousStock }) === "out-of-stock";
    if (wasUnavailable && stockStatus(item) !== "out-of-stock") await notifyBackInStock(tx, item.id);
    return item;
  });
  await logActivity(request.user.id, "Inventory updated", `${request.pharmacy.name}: ${updated.medicine.name}, stock ${previousStock} → ${updated.stock}`);
  response.json(presentRow(updated));
}

export async function removeInventory(request, response) {
  const item = await prisma.inventoryItem.findFirst({ where: { id: request.params.id, pharmacyId: request.pharmacy.id }, include: { medicine: true } });
  if (!item) throw new HttpError(404, "Inventory item not found.");
  const active = await prisma.reservation.count({ where: { inventoryId: item.id, status: { in: ACTIVE_STATUSES } } });
  if (active) throw new HttpError(409, "Complete or cancel this medicine's active reservations first.");
  await prisma.inventoryItem.delete({ where: { id: item.id } });
  await logActivity(request.user.id, "Inventory removed", `${request.pharmacy.name}: ${item.medicine.name}`);
  response.status(204).send();
}

export async function listReservations(request, response) {
  await expireDueReservations();
  const rows = await prisma.reservation.findMany({
    where: { pharmacyId: request.pharmacy.id },
    include: reservationInclude,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  response.json(rows.map(presentReservation));
}

export async function updateReservation(request, response) {
  const { status, reason } = parse(reservationStatusInput, request.body);
  const reservation = await changeStatus(
    { id: request.params.id, pharmacyId: request.pharmacy.id },
    status,
    { by: "pharmacy", reason: status === "CANCELLED" ? reason : undefined },
  );
  await logActivity(request.user.id, `Reservation ${status.toLowerCase()}`, `${request.pharmacy.name}: ${reservation.code}`);
  response.json(presentReservation(reservation));
}
