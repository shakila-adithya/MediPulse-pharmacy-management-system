// Converts database rows to the JSON shapes the React client uses.
import { config } from "../config.js";

// Used when the browser has not shared a location: Colombo Fort.
export const DEFAULT_LOCATION = { lat: 6.9344, lng: 79.8428 };

const RESERVATION_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  READY: "Ready for Pickup",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

export function distanceKm(from, to) {
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const dLat = rad(to.lat - from.lat);
  const dLng = rad(to.lng - from.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.lat)) * Math.cos(rad(to.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a))) * 10) / 10;
}

export function localTime(now = new Date()) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: config.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
}

/** Today's local date at 00:00 UTC, which is how DATE columns are returned. */
export function localToday(now = new Date()) {
  return new Date(new Intl.DateTimeFormat("en-CA", { timeZone: config.timeZone }).format(now));
}

export function isOpenAt(open, close, time) {
  if (open === close) return true; // open 24 hours
  return open < close ? time >= open && time < close : time >= open || time < close;
}

export const isExpired = (item) => item.expiryDate < localToday();

/** Expired stock is never offered to customers. */
export function stockStatus(item) {
  if (item.stock <= 0 || isExpired(item)) return "out-of-stock";
  return item.stock <= item.threshold ? "low-stock" : "available";
}

export function presentPharmacy(pharmacy, from = DEFAULT_LOCATION) {
  return {
    id: pharmacy.id,
    name: pharmacy.name,
    city: pharmacy.city,
    address: pharmacy.address,
    phone: pharmacy.phone,
    email: pharmacy.email,
    lat: pharmacy.lat,
    lng: pharmacy.lng,
    rating: pharmacy.rating,
    reviewCount: pharmacy.reviewCount,
    openingHours: { open: pharmacy.openTime, close: pharmacy.closeTime },
    isOpenNow: isOpenAt(pharmacy.openTime, pharmacy.closeTime, localTime()),
    distance: distanceKm(from, pharmacy),
    status: pharmacy.status === "ACTIVE" ? "active" : "inactive",
  };
}

export function presentMedicine(medicine) {
  const { createdAt: _createdAt, updatedAt: _updatedAt, inventory: _inventory, _count, ...rest } = medicine;
  return rest;
}

export function presentInventory(item) {
  return {
    id: item.id,
    pharmacyId: item.pharmacyId,
    medicineId: item.medicineId,
    stock: item.stock,
    threshold: item.threshold,
    price: Number(item.price),
    status: stockStatus(item),
    expiryDate: item.expiryDate.toISOString().slice(0, 10),
    isExpired: isExpired(item),
    updatedAt: item.updatedAt,
  };
}

export function presentReservation(reservation) {
  return {
    id: reservation.id,
    code: reservation.code,
    quantity: reservation.quantity,
    unitPrice: Number(reservation.unitPrice),
    total: Number(reservation.unitPrice) * reservation.quantity,
    status: RESERVATION_LABELS[reservation.status],
    cancelReason: reservation.cancelReason,
    expiresAt: reservation.expiresAt,
    createdAt: reservation.createdAt,
    medicine: {
      id: reservation.medicine.id,
      name: reservation.medicine.name,
      image: reservation.medicine.image,
      requiresPrescription: reservation.medicine.requiresPrescription,
    },
    pharmacy: reservation.pharmacy && {
      id: reservation.pharmacy.id,
      name: reservation.pharmacy.name,
      address: reservation.pharmacy.address,
      phone: reservation.pharmacy.phone,
    },
    customer: reservation.customer && { fullName: reservation.customer.fullName, phone: reservation.customer.phone },
  };
}
