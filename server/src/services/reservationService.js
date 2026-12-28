import crypto from "node:crypto";
import prisma from "../db.js";
import { HttpError } from "../lib/http.js";
import { localToday } from "../lib/presenters.js";
import { notifyBackInStock } from "./stockService.js";

const HOUR = 60 * 60 * 1000;
const PENDING_HOLD_HOURS = 24;
const ACCEPTED_HOLD_HOURS = 48;
const MAX_ACTIVE_PER_CUSTOMER = 5;

export const ACTIVE_STATUSES = ["PENDING", "CONFIRMED", "READY"];

// Which status each new status may follow.
const ALLOWED_FROM = {
  CONFIRMED: ["PENDING"],
  READY: ["PENDING", "CONFIRMED"],
  COMPLETED: ["READY"],
  CANCELLED: ACTIVE_STATUSES,
  EXPIRED: ACTIVE_STATUSES,
};

export const reservationInclude = { medicine: true, pharmacy: true, customer: true };

const newCode = () => `MP-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

export async function createReservation(customer, { inventoryId, quantity }) {
  return prisma.$transaction(async (tx) => {
    // Serialises one customer's requests, so the active-reservation limit cannot be raced.
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${customer.id} FOR UPDATE`;
    const active = await tx.reservation.count({ where: { customerId: customer.id, status: { in: ACTIVE_STATUSES } } });
    if (active >= MAX_ACTIVE_PER_CUSTOMER) {
      throw new HttpError(409, `You can have up to ${MAX_ACTIVE_PER_CUSTOMER} active reservations. Collect or cancel one first.`);
    }

    // The stock check and the decrement are one statement, so two customers cannot take the last unit.
    const taken = await tx.inventoryItem.updateMany({
      where: {
        id: inventoryId,
        stock: { gte: quantity },
        expiryDate: { gte: localToday() },
        medicine: { isActive: true },
        pharmacy: { status: "ACTIVE", OR: [{ ownerId: null }, { owner: { status: "ACTIVE" } }] },
      },
      data: { stock: { decrement: quantity } },
    });
    if (!taken.count) throw new HttpError(409, "There is not enough stock left for this reservation.");

    const item = await tx.inventoryItem.findUnique({ where: { id: inventoryId }, include: { medicine: true, pharmacy: true } });
    const reservation = await tx.reservation.create({
      data: {
        code: newCode(),
        customerId: customer.id,
        pharmacyId: item.pharmacyId,
        medicineId: item.medicineId,
        inventoryId,
        quantity,
        unitPrice: item.price,
        expiresAt: new Date(Date.now() + PENDING_HOLD_HOURS * HOUR),
      },
      include: reservationInclude,
    });

    if (item.pharmacy.ownerId) {
      const notices = [{
        userId: item.pharmacy.ownerId,
        type: "RESERVATION",
        title: "New reservation",
        message: `${customer.fullName} reserved ${quantity} × ${item.medicine.name} (${reservation.code}).`,
        link: "/pharmacy/reservations",
      }];
      if (item.stock <= item.threshold && item.stock + quantity > item.threshold) {
        notices.push({
          userId: item.pharmacy.ownerId,
          type: "STOCK",
          title: "Low stock",
          message: `${item.medicine.name} is down to ${item.stock}.`,
          link: "/pharmacy/inventory",
        });
      }
      await tx.notification.createMany({ data: notices });
    }
    return reservation;
  });
}

const CUSTOMER_MESSAGES = {
  CONFIRMED: ["Reservation confirmed", (r) => `${r.pharmacy.name} confirmed ${r.code}.`],
  READY: ["Ready for pickup", (r) => `${r.medicine.name} is ready at ${r.pharmacy.name}. Show code ${r.code}.`],
  COMPLETED: ["Reservation completed", (r) => `You collected ${r.medicine.name} (${r.code}).`],
  CANCELLED: ["Reservation cancelled", (r) => `${r.pharmacy.name} cancelled ${r.code}.${r.cancelReason ? ` Reason: ${r.cancelReason}` : ""}`],
  EXPIRED: ["Reservation expired", (r) => `${r.code} was not collected in time, so the stock was released.`],
};

/**
 * Moves a reservation to a new status. `where` limits it to the caller's own rows.
 * Cancelling and expiring return the stock exactly once, because the status
 * change is conditional on the reservation still being active.
 */
export async function changeStatus(where, status, { reason, by }) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const changed = await tx.reservation.updateMany({
      where: {
        ...where,
        status: { in: ALLOWED_FROM[status] },
        ...(status === "EXPIRED" ? { expiresAt: { lte: now } } : {}),
        // An overdue reservation can still be cancelled, but not moved forward.
        ...(["CONFIRMED", "READY", "COMPLETED"].includes(status) ? { expiresAt: { gt: now } } : {}),
      },
      data: {
        status,
        ...(reason ? { cancelReason: reason } : {}),
        ...(status === "CONFIRMED" || status === "READY" ? { expiresAt: new Date(now.getTime() + ACCEPTED_HOLD_HOURS * HOUR) } : {}),
      },
    });

    const reservation = await tx.reservation.findFirst({ where, include: reservationInclude });
    if (!reservation) throw new HttpError(404, "Reservation not found.");
    if (!changed.count) throw new HttpError(409, "This reservation has already changed. Refresh and try again.");

    if ((status === "CANCELLED" || status === "EXPIRED") && reservation.inventoryId) {
      const item = await tx.inventoryItem.update({
        where: { id: reservation.inventoryId },
        data: { stock: { increment: reservation.quantity } },
      });
      if (item.stock === reservation.quantity) await notifyBackInStock(tx, item.id);
    }

    if (by === "customer") {
      if (reservation.pharmacy.ownerId) {
        await tx.notification.create({
          data: {
            userId: reservation.pharmacy.ownerId,
            type: "RESERVATION",
            title: "Reservation cancelled",
            message: `${reservation.customer.fullName} cancelled ${reservation.code}.`,
            link: "/pharmacy/reservations",
          },
        });
      }
    } else {
      const [title, message] = CUSTOMER_MESSAGES[status];
      await tx.notification.create({
        data: { userId: reservation.customerId, type: "RESERVATION", title, message: message(reservation), link: "/reservations" },
      });
    }
    return reservation;
  });
}

export async function expireDueReservations() {
  const due = await prisma.reservation.findMany({
    where: { status: { in: ACTIVE_STATUSES }, expiresAt: { lte: new Date() } },
    select: { id: true },
    take: 200,
  });
  let expired = 0;
  for (const { id } of due) {
    try {
      await changeStatus({ id }, "EXPIRED", { by: "system" });
      expired += 1;
    } catch (error) {
      if (error.status !== 409) throw error; // 409: someone else changed it first
    }
  }
  return expired;
}
