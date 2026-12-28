import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "../db.js";
import { publicUser } from "../auth/session.js";
import { HttpError, parse } from "../lib/http.js";
import { presentMedicine, presentPharmacy } from "../lib/presenters.js";
import { medicineInput, pharmacyStatusInput, userListQuery, userStatusInput } from "../lib/schemas.js";
import { logActivity } from "../services/activityService.js";
import { ACTIVE_STATUSES } from "../services/reservationService.js";

export async function getSummary(_request, response) {
  const [customers, pharmacies, pendingApprovals, medicines, activeReservations, completedReservations, activity] = await Promise.all([
    prisma.user.count({ where: { accountType: "CUSTOMER" } }),
    prisma.pharmacy.count({ where: { status: "ACTIVE" } }),
    prisma.user.count({ where: { status: "PENDING_APPROVAL" } }),
    prisma.medicine.count({ where: { isActive: true } }),
    prisma.reservation.count({ where: { status: { in: ACTIVE_STATUSES } } }),
    prisma.reservation.count({ where: { status: "COMPLETED" } }),
    recentActivity(8),
  ]);
  response.json({ customers, pharmacies, pendingApprovals, medicines, activeReservations, completedReservations, activity });
}

async function recentActivity(take) {
  const rows = await prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take, include: { actor: { select: { fullName: true, accountType: true } } } });
  return rows.map(({ id, action, detail, createdAt, actor }) => ({ id, action, detail, createdAt, actor: actor?.fullName ?? "Deleted user", role: actor?.accountType ?? null }));
}

export async function listActivity(_request, response) {
  response.json(await recentActivity(200));
}

export async function listUsers(request, response) {
  const { query, accountType, status } = parse(userListQuery, request.query);
  const contains = { contains: query, mode: "insensitive" };
  const users = await prisma.user.findMany({
    where: {
      accountType: accountType || undefined,
      status: status || undefined,
      ...(query ? { OR: [{ fullName: contains }, { email: contains }] } : {}),
    },
    include: { pharmacy: { select: { name: true, city: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  response.json(users.map((user) => ({ ...publicUser(user), pharmacy: user.pharmacy })));
}

async function findOtherUser(request) {
  if (request.params.id === request.user.id) throw new HttpError(409, "You cannot do this to your own account.");
  const user = await prisma.user.findUnique({ where: { id: request.params.id } });
  if (!user) throw new HttpError(404, "User not found.");
  return user;
}

export async function setUserStatus(request, response) {
  const { status } = parse(userStatusInput, request.body);
  const before = await findOtherUser(request);
  const approved = before.status === "PENDING_APPROVAL" && status === "ACTIVE";
  const user = await prisma.$transaction(async (tx) => {
    const updated = await tx.user.update({ where: { id: before.id }, data: { status } });
    if (status === "DISABLED") await tx.session.deleteMany({ where: { userId: before.id } });
    if (approved) {
      await tx.notification.create({
        data: { userId: before.id, type: "ACCOUNT", title: "Account approved", message: "You can now manage your inventory and reservations.", link: "/pharmacy" },
      });
    }
    await logActivity(request.user.id, approved ? "Account approved" : status === "ACTIVE" ? "Account enabled" : "Account disabled", before.email, tx);
    return updated;
  });
  response.json(publicUser(user));
}

/** Sets a random temporary password, shown once to the administrator. */
export async function resetPassword(request, response) {
  const user = await findOtherUser(request);
  const temporaryPassword = crypto.randomBytes(9).toString("base64url");
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await logActivity(request.user.id, "Password reset", user.email);
  response.json({ temporaryPassword });
}

export async function listPharmacies(_request, response) {
  const rows = await prisma.pharmacy.findMany({
    include: { owner: { select: { fullName: true, email: true, status: true } }, _count: { select: { inventory: true, reservations: true } } },
    orderBy: { name: "asc" },
  });
  response.json(rows.map((row) => ({ ...presentPharmacy(row), owner: row.owner, inventoryCount: row._count.inventory, reservationCount: row._count.reservations })));
}

export async function setPharmacyStatus(request, response) {
  const { status } = parse(pharmacyStatusInput, request.body);
  const { count } = await prisma.pharmacy.updateMany({ where: { id: request.params.id }, data: { status } });
  if (!count) throw new HttpError(404, "Pharmacy not found.");
  const pharmacy = await prisma.pharmacy.findUnique({ where: { id: request.params.id } });
  await logActivity(request.user.id, status === "ACTIVE" ? "Pharmacy activated" : "Pharmacy deactivated", pharmacy.name);
  response.json(presentPharmacy(pharmacy));
}

export async function listMedicines(_request, response) {
  const medicines = await prisma.medicine.findMany({ orderBy: { name: "asc" } });
  response.json(medicines.map(presentMedicine));
}

async function assertNameFree(name, exceptId) {
  const existing = await prisma.medicine.findFirst({ where: { name: { equals: name, mode: "insensitive" }, id: { not: exceptId } } });
  if (existing) throw new HttpError(409, "Please correct the highlighted fields.", { name: "A medicine with this name already exists." });
}

export async function createMedicine(request, response) {
  const data = parse(medicineInput, request.body);
  await assertNameFree(data.name);
  const medicine = await prisma.medicine.create({ data });
  await logActivity(request.user.id, "Medicine added", medicine.name);
  response.status(201).json(presentMedicine(medicine));
}

export async function updateMedicine(request, response) {
  const data = parse(medicineInput, request.body);
  const existing = await prisma.medicine.findUnique({ where: { id: request.params.id } });
  if (!existing) throw new HttpError(404, "Medicine not found.");
  await assertNameFree(data.name, existing.id);
  const medicine = await prisma.medicine.update({ where: { id: existing.id }, data });
  await logActivity(request.user.id, "Medicine updated", medicine.name);
  response.json(presentMedicine(medicine));
}
