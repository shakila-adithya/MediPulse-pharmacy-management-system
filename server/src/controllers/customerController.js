import prisma from "../db.js";
import { HttpError, parse } from "../lib/http.js";
import { presentReservation, stockStatus } from "../lib/presenters.js";
import { alertInput, reservationInput } from "../lib/schemas.js";
import { changeStatus, createReservation, expireDueReservations, reservationInclude } from "../services/reservationService.js";

export async function listReservations(request, response) {
  await expireDueReservations();
  const rows = await prisma.reservation.findMany({
    where: { customerId: request.user.id },
    include: reservationInclude,
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  response.json(rows.map(presentReservation));
}

export async function reserve(request, response) {
  const input = parse(reservationInput, request.body);
  response.status(201).json(presentReservation(await createReservation(request.user, input)));
}

export async function cancelReservation(request, response) {
  const reservation = await changeStatus({ id: request.params.id, customerId: request.user.id }, "CANCELLED", { by: "customer" });
  response.json(presentReservation(reservation));
}

export async function listAlerts(request, response) {
  const alerts = await prisma.stockAlert.findMany({
    where: { userId: request.user.id },
    include: { inventory: { include: { medicine: true, pharmacy: true } } },
    orderBy: { createdAt: "desc" },
  });
  response.json(alerts.map(({ id, inventoryId, createdAt, inventory }) => ({
    id,
    inventoryId,
    createdAt,
    medicine: { id: inventory.medicine.id, name: inventory.medicine.name },
    pharmacy: { id: inventory.pharmacy.id, name: inventory.pharmacy.name },
  })));
}

export async function createAlert(request, response) {
  const { inventoryId } = parse(alertInput, request.body);
  const item = await prisma.inventoryItem.findUnique({ where: { id: inventoryId } });
  if (!item) throw new HttpError(404, "This medicine is no longer listed.");
  if (stockStatus(item) !== "out-of-stock") throw new HttpError(409, "This medicine is already in stock.");
  const key = { userId: request.user.id, inventoryId };
  await prisma.stockAlert.upsert({ where: { userId_inventoryId: key }, create: key, update: {} });
  response.status(201).json({ inventoryId });
}

export async function deleteAlert(request, response) {
  await prisma.stockAlert.deleteMany({ where: { userId: request.user.id, inventoryId: request.params.inventoryId } });
  response.status(204).send();
}
