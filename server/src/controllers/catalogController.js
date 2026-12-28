import prisma from "../db.js";
import { HttpError, parse } from "../lib/http.js";
import { DEFAULT_LOCATION, presentInventory, presentMedicine, presentPharmacy, localToday } from "../lib/presenters.js";
import { listingQuery, locationQuery, pharmacyQuery } from "../lib/schemas.js";

const publicPharmacy = { status: "ACTIVE", OR: [{ ownerId: null }, { owner: { status: "ACTIVE" } }] };
const contains = (value) => ({ contains: value, mode: "insensitive" });

function originOf({ lat, lng }) {
  return lat === undefined || lng === undefined ? DEFAULT_LOCATION : { lat, lng };
}

export async function listCategories(_request, response) {
  const rows = await prisma.medicine.findMany({ where: { isActive: true }, distinct: ["category"], select: { category: true }, orderBy: { category: "asc" } });
  response.json(rows.map((row) => row.category));
}

export async function searchListings(request, response) {
  const filters = parse(listingQuery, request.query);
  const origin = originOf(filters);
  const items = await prisma.inventoryItem.findMany({
    where: {
      price: { gte: filters.minPrice, lte: filters.maxPrice },
      pharmacyId: filters.pharmacyId || undefined,
      pharmacy: publicPharmacy,
      medicine: {
        isActive: true,
        category: filters.category || undefined,
        ...(filters.query ? { OR: [{ name: contains(filters.query) }, { genericName: contains(filters.query) }] } : {}),
      },
    },
    include: { medicine: true, pharmacy: true },
  });

  let listings = items.map((item) => ({
    ...presentMedicine(item.medicine),
    inventory: presentInventory(item),
    pharmacy: presentPharmacy(item.pharmacy, origin),
  }));
  // Status and distance are computed, so they are filtered here instead of in SQL.
  if (filters.availability) listings = listings.filter((row) => row.inventory.status === filters.availability);
  if (filters.maxDistance !== undefined) listings = listings.filter((row) => row.pharmacy.distance <= filters.maxDistance);

  const rank = { available: 0, "low-stock": 1, "out-of-stock": 2 };
  const byDistance = (a, b) => a.pharmacy.distance - b.pharmacy.distance || a.name.localeCompare(b.name);
  const sorters = {
    distance: byDistance,
    "price-asc": (a, b) => a.inventory.price - b.inventory.price || byDistance(a, b),
    "price-desc": (a, b) => b.inventory.price - a.inventory.price || byDistance(a, b),
    availability: (a, b) => rank[a.inventory.status] - rank[b.inventory.status] || byDistance(a, b),
  };
  response.json(listings.sort(sorters[filters.sortBy]));
}

export async function getMedicine(request, response) {
  const origin = originOf(parse(locationQuery, request.query));
  const medicine = await prisma.medicine.findFirst({
    where: { id: request.params.id, isActive: true },
    include: { inventory: { where: { pharmacy: publicPharmacy }, include: { pharmacy: true } } },
  });
  if (!medicine) throw new HttpError(404, "Medicine not found.");
  const listings = medicine.inventory
    .map((item) => ({ inventory: presentInventory(item), pharmacy: presentPharmacy(item.pharmacy, origin) }))
    .sort((a, b) => a.pharmacy.distance - b.pharmacy.distance);
  response.json({ ...presentMedicine(medicine), listings });
}

export async function searchPharmacies(request, response) {
  const filters = parse(pharmacyQuery, request.query);
  const rows = await prisma.pharmacy.findMany({
    where: {
      AND: [publicPharmacy, filters.query ? { OR: [{ name: contains(filters.query) }, { city: contains(filters.query) }] } : {}],
      city: filters.city || undefined,
    },
    include: { _count: { select: { inventory: { where: { stock: { gt: 0 }, expiryDate: { gte: localToday() }, medicine: { isActive: true } } } } } },
  });
  let pharmacies = rows.map((row) => ({ ...presentPharmacy(row, originOf(filters)), availableMedicinesCount: row._count.inventory }));
  if (filters.openNow) pharmacies = pharmacies.filter((pharmacy) => pharmacy.isOpenNow);
  const sorters = {
    distance: (a, b) => a.distance - b.distance,
    rating: (a, b) => b.rating - a.rating,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  response.json(pharmacies.sort(sorters[filters.sortBy]));
}

export async function listCities(_request, response) {
  const rows = await prisma.pharmacy.findMany({ where: publicPharmacy, distinct: ["city"], select: { city: true }, orderBy: { city: "asc" } });
  response.json(rows.map((row) => row.city));
}

export async function getPharmacy(request, response) {
  const origin = originOf(parse(locationQuery, request.query));
  const pharmacy = await prisma.pharmacy.findFirst({
    where: { id: request.params.id, ...publicPharmacy },
    include: { inventory: { where: { medicine: { isActive: true } }, include: { medicine: true }, orderBy: { medicine: { name: "asc" } } } },
  });
  if (!pharmacy) throw new HttpError(404, "Pharmacy not found.");
  response.json({
    ...presentPharmacy(pharmacy, origin),
    inventory: pharmacy.inventory.map((item) => ({ inventory: presentInventory(item), medicine: presentMedicine(item.medicine) })),
  });
}
