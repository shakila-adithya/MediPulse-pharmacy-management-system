import { z } from "zod";

const text = (label, max = 120, min = 2) =>
  z.string({ error: `${label} is required.` }).trim().min(min, `${label} must be at least ${min} characters.`).max(max, `${label} is too long.`);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time as HH:MM.");
const wholeNumber = (label, max = 100000) =>
  z.number({ error: `${label} must be a number.` }).int(`${label} must be a whole number.`).min(0, `${label} cannot be negative.`).max(max, `${label} is too large.`);
const price = z.number({ error: "Price must be a number." }).positive("Price must be more than 0.").max(9999999, "Price is too large.");
const isoDate = z.iso.date("Enter a valid expiry date.").transform((value) => new Date(value));
const id = z.string().min(1).max(64);
const optionalNumber = z.coerce.number().optional();

const location = {
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
};

export const MEDICINE_IMAGES = ["pill", "capsule", "tablet", "cream", "inhaler", "syrup"];

export const locationQuery = z.object(location);

export const listingQuery = z.object({
  ...location,
  query: z.string().trim().max(100).default(""),
  category: z.string().max(100).default(""),
  availability: z.enum(["", "available", "low-stock", "out-of-stock"]).default(""),
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
  maxDistance: optionalNumber,
  pharmacyId: z.string().max(64).default(""),
  sortBy: z.enum(["distance", "price-asc", "price-desc", "availability"]).default("distance"),
});

export const pharmacyQuery = z.object({
  ...location,
  query: z.string().trim().max(100).default(""),
  city: z.string().max(100).default(""),
  openNow: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),
  sortBy: z.enum(["distance", "rating", "name"]).default("distance"),
});

export const reservationInput = z.object({
  inventoryId: id,
  quantity: z.number({ error: "Quantity must be a number." }).int("Quantity must be a whole number.").min(1, "Reserve at least 1.").max(10, "You can reserve up to 10 at a time."),
});

export const alertInput = z.object({ inventoryId: id });

export const reservationStatusInput = z.object({
  status: z.enum(["CONFIRMED", "READY", "COMPLETED", "CANCELLED"]),
  reason: z.string().trim().max(200).optional(),
});

export const pharmacyInput = z.object({
  name: text("Pharmacy name"),
  city: text("City", 60),
  address: text("Address", 200, 5),
  phone: text("Phone", 30, 7),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  lat: z.number({ error: "Enter a latitude." }).min(-90, "Enter a valid latitude.").max(90, "Enter a valid latitude."),
  lng: z.number({ error: "Enter a longitude." }).min(-180, "Enter a valid longitude.").max(180, "Enter a valid longitude."),
  openTime: time,
  closeTime: time,
});

export const inventoryInput = z.object({
  medicineId: id,
  stock: wholeNumber("Stock"),
  threshold: wholeNumber("Low-stock level", 10000),
  price,
  expiryDate: isoDate,
});

export const inventoryUpdate = z.object({
  stock: wholeNumber("Stock"),
  // The stock the editor saw. The update is refused if a reservation changed it meanwhile.
  previousStock: wholeNumber("Previous stock"),
  threshold: wholeNumber("Low-stock level", 10000),
  price,
  expiryDate: isoDate,
});

export const medicineInput = z.object({
  name: text("Name"),
  genericName: text("Generic name"),
  strength: text("Strength", 60, 1),
  dosageForm: text("Dosage form", 60),
  manufacturer: text("Manufacturer"),
  category: text("Category", 60),
  description: text("Description", 2000, 10),
  requiresPrescription: z.boolean(),
  image: z.enum(MEDICINE_IMAGES),
  isActive: z.boolean().default(true),
});

export const userStatusInput = z.object({ status: z.enum(["ACTIVE", "DISABLED"]) });
export const pharmacyStatusInput = z.object({ status: z.enum(["ACTIVE", "INACTIVE"]) });
export const userListQuery = z.object({
  query: z.string().trim().max(100).default(""),
  accountType: z.enum(["", "CUSTOMER", "PHARMACY", "ADMIN"]).default(""),
  status: z.enum(["", "ACTIVE", "PENDING_APPROVAL", "DISABLED"]).default(""),
});
