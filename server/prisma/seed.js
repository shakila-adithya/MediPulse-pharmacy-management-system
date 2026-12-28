// Fills the database with demo data. Safe to run again: existing rows are kept.
import bcrypt from "bcryptjs";
import prisma from "../src/db.js";
import { buildInventory, medicines, pharmacies } from "./seedData.js";

const DEV_PASSWORD = "MediPulse@123";
const password = process.env.SEED_PASSWORD || (process.env.NODE_ENV === "production" ? "" : DEV_PASSWORD);
if (password.length < 8) {
  console.error("Set SEED_PASSWORD (at least 8 characters) before seeding in production.");
  process.exit(1);
}

const accounts = [
  { fullName: "Demo Admin", email: "admin@medipulse.demo", accountType: "ADMIN" },
  { fullName: "Demo Customer", email: "customer@medipulse.demo", accountType: "CUSTOMER" },
  { fullName: "HealthPlus Manager", email: "healthplus@medipulse.demo", accountType: "PHARMACY", pharmacyId: "phm-001" },
  { fullName: "CarePoint Manager", email: "carepoint@medipulse.demo", accountType: "PHARMACY", pharmacyId: "phm-002" },
];

try {
  await prisma.pharmacy.createMany({ data: pharmacies, skipDuplicates: true });
  await prisma.medicine.createMany({ data: medicines, skipDuplicates: true });
  await prisma.inventoryItem.createMany({ data: buildInventory(), skipDuplicates: true });

  const passwordHash = await bcrypt.hash(password, 12);
  for (const { pharmacyId, ...account } of accounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      create: { ...account, phone: "+94 11 000 0000", passwordHash, status: "ACTIVE" },
      update: {},
    });
    if (pharmacyId) await prisma.pharmacy.updateMany({ where: { id: pharmacyId, ownerId: null }, data: { ownerId: user.id } });
  }
  console.log(`Seeded ${pharmacies.length} pharmacies, ${medicines.length} medicines and ${accounts.length} demo accounts.`);
} finally {
  await prisma.$disconnect();
}
