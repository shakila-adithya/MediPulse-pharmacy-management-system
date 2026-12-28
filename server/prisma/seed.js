// Fills the database with demo data. Safe to run again: existing rows are kept.
// With --catalog-only it adds just the medicines, pharmacies and stock, and only
// to an empty database. "npm start" does this, so a new site is never blank.
import bcrypt from "bcryptjs";
import prisma from "../src/db.js";
import { buildInventory, medicines, pharmacies } from "./seedData.js";

const catalogOnly = process.argv.includes("--catalog-only");
const DEV_PASSWORD = "MediPulse@123";
const password = process.env.SEED_PASSWORD || (process.env.NODE_ENV === "production" ? "" : DEV_PASSWORD);
if (!catalogOnly && password.length < 8) {
  console.error("Set SEED_PASSWORD (at least 8 characters) before seeding in production.");
  process.exit(1);
}

const accounts = [
  { fullName: "Demo Admin", email: "admin@medipulse.demo", accountType: "ADMIN" },
  { fullName: "Demo Customer", email: "customer@medipulse.demo", accountType: "CUSTOMER" },
  { fullName: "HealthPlus Manager", email: "healthplus@medipulse.demo", accountType: "PHARMACY", pharmacyId: "phm-001" },
  { fullName: "CarePoint Manager", email: "carepoint@medipulse.demo", accountType: "PHARMACY", pharmacyId: "phm-002" },
];

async function addCatalog() {
  await prisma.$transaction([
    prisma.pharmacy.createMany({ data: pharmacies, skipDuplicates: true }),
    prisma.medicine.createMany({ data: medicines, skipDuplicates: true }),
    prisma.inventoryItem.createMany({ data: buildInventory(), skipDuplicates: true }),
  ]);
}

async function addAccounts() {
  const passwordHash = await bcrypt.hash(password, 12);
  for (const { pharmacyId, ...account } of accounts) {
    const user = await prisma.user.upsert({
      where: { email: account.email },
      create: { ...account, phone: "+94 11 000 0000", passwordHash, status: "ACTIVE" },
      update: {},
    });
    if (pharmacyId) await prisma.pharmacy.updateMany({ where: { id: pharmacyId, ownerId: null }, data: { ownerId: user.id } });
  }
}

try {
  if (!catalogOnly) {
    await addCatalog();
    await addAccounts();
    console.log(`Seeded ${pharmacies.length} pharmacies, ${medicines.length} medicines and ${accounts.length} demo accounts.`);
  } else if ((await prisma.pharmacy.count()) === 0 && (await prisma.medicine.count()) === 0) {
    await addCatalog();
    console.log(`Added ${pharmacies.length} pharmacies and ${medicines.length} medicines.`);
  }
} catch (error) {
  // Missing sample data must not stop the API from starting.
  if (!catalogOnly) throw error;
  console.error("Could not add the sample catalogue:", error.message);
} finally {
  await prisma.$disconnect();
}