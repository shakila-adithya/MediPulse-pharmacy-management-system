// End-to-end API tests against a real PostgreSQL database.
// Set TEST_DATABASE_URL to a separate, already migrated database. Its data is DELETED.
import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";

const url = process.env.TEST_DATABASE_URL;
const options = { skip: url ? false : "TEST_DATABASE_URL is not set" };

let prisma, createSession, expireDueReservations, server, base, ids;
const day = (offset) => new Date(Date.now() + offset * 86400000);

async function call(user, method, path, body) {
  const response = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(user ? { Cookie: `medipulse_session=${user.token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

async function makeUser(name, accountType, status = "ACTIVE") {
  const passwordHash = await bcrypt.hash("password-1", 4);
  const user = await prisma.user.create({ data: { fullName: name, email: `${name.toLowerCase()}@test.demo`, phone: "0112345678", passwordHash, accountType, status } });
  return { ...user, token: (await createSession(user.id, false)).token };
}

const stockOf = async (id) => (await prisma.inventoryItem.findUnique({ where: { id } })).stock;
const reserve = (user, inventoryId, quantity) => call(user, "POST", "/reservations", { inventoryId, quantity });

before(async () => {
  if (!url) return;
  process.env.DATABASE_URL = url;
  ({ default: prisma } = await import("../src/db.js"));
  ({ createSession } = await import("../src/auth/session.js"));
  ({ expireDueReservations } = await import("../src/services/reservationService.js"));
  const { default: app } = await import("../src/app.js");
  server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
  base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
  if (!url) return;
  server.close();
  await prisma.$disconnect();
});

beforeEach(async () => {
  if (!url) return;
  await prisma.$executeRawUnsafe('TRUNCATE "User", "Pharmacy", "Medicine" CASCADE');
  const [alice, bob, owner, rival, admin] = [
    await makeUser("Alice", "CUSTOMER"), await makeUser("Bob", "CUSTOMER"),
    await makeUser("Owner", "PHARMACY"), await makeUser("Rival", "PHARMACY"), await makeUser("Admin", "ADMIN"),
  ];
  const shop = { city: "Galle", address: "1 Main Street", phone: "0911234567", email: "a@b.demo", lat: 6.03, lng: 80.21 };
  const pharmacy = await prisma.pharmacy.create({ data: { ...shop, name: "One", ownerId: owner.id } });
  const other = await prisma.pharmacy.create({ data: { ...shop, name: "Two", ownerId: rival.id } });
  const medicine = await prisma.medicine.create({ data: { name: "Testamol", genericName: "Test", strength: "5mg", dosageForm: "Tablet", manufacturer: "Acme", category: "Pain Relief", description: "For tests only." } });
  const item = await prisma.inventoryItem.create({ data: { pharmacyId: pharmacy.id, medicineId: medicine.id, stock: 5, threshold: 2, price: 99.5, expiryDate: day(90) } });
  ids = { alice, bob, owner, rival, admin, pharmacy, other, medicine, item };
});

test("requests without a session are rejected", options, async () => {
  assert.equal((await call(null, "GET", "/medicines/listings")).status, 401);
  assert.equal((await call(null, "GET", "/admin/users")).status, 401);
});

test("each role only reaches its own area", options, async () => {
  const { alice, owner, admin } = ids;
  assert.equal((await call(alice, "GET", "/admin/users")).status, 403);
  assert.equal((await call(alice, "GET", "/pharmacy/inventory")).status, 403);
  assert.equal((await call(owner, "GET", "/admin/users")).status, 403);
  assert.equal((await call(owner, "GET", "/reservations")).status, 403);
  assert.equal((await call(admin, "GET", "/pharmacy/inventory")).status, 403);
});

test("search filters listings and returns client-ready values", options, async () => {
  const { alice } = ids;
  const hit = await call(alice, "GET", "/medicines/listings?query=TESTA&minPrice=50&maxPrice=100");
  assert.equal(hit.body.length, 1);
  assert.equal(hit.body[0].inventory.price, 99.5);
  assert.equal(hit.body[0].inventory.status, "available");
  assert.equal((await call(alice, "GET", "/medicines/listings?maxPrice=50")).body.length, 0);
  assert.equal((await call(alice, "GET", "/medicines/listings?lat=6.03&lng=80.21&maxDistance=1")).body.length, 1);
  assert.equal((await call(alice, "GET", "/medicines/listings?maxDistance=1")).body.length, 0);
});

test("reserving takes stock and cancelling returns it once", options, async () => {
  const { alice, item } = ids;
  const created = await reserve(alice, item.id, 3);
  assert.equal(created.status, 201);
  assert.equal(created.body.total, 298.5);
  assert.equal(await stockOf(item.id), 2);
  assert.equal((await call(alice, "POST", `/reservations/${created.body.id}/cancel`)).status, 200);
  assert.equal((await call(alice, "POST", `/reservations/${created.body.id}/cancel`)).status, 409);
  assert.equal(await stockOf(item.id), 5);
});

test("simultaneous reservations never oversell", options, async () => {
  const { alice, bob, item } = ids;
  const results = await Promise.all([alice, bob, alice, bob, alice, bob].map((user) => reserve(user, item.id, 2)));
  assert.equal(results.filter((r) => r.status === 201).length, 2);
  assert.equal(results.filter((r) => r.status === 409).length, 4);
  assert.equal(await stockOf(item.id), 1);
});

test("a customer cannot exceed the active reservation limit, even in parallel", options, async () => {
  const { alice, item } = ids;
  await prisma.inventoryItem.update({ where: { id: item.id }, data: { stock: 50 } });
  const results = await Promise.all(Array.from({ length: 8 }, () => reserve(alice, item.id, 1)));
  assert.equal(results.filter((r) => r.status === 201).length, 5);
  assert.equal(await stockOf(item.id), 45);
});

test("expired medicine and hidden pharmacies cannot be reserved", options, async () => {
  const { alice, item, pharmacy } = ids;
  await prisma.inventoryItem.update({ where: { id: item.id }, data: { expiryDate: day(-3) } });
  assert.equal((await reserve(alice, item.id, 1)).status, 409);
  await prisma.inventoryItem.update({ where: { id: item.id }, data: { expiryDate: day(3) } });
  await prisma.pharmacy.update({ where: { id: pharmacy.id }, data: { status: "INACTIVE" } });
  assert.equal((await reserve(alice, item.id, 1)).status, 409);
  assert.equal((await call(alice, "GET", "/medicines/listings")).body.length, 0);
});

test("reservations follow the pickup workflow and notify the customer", options, async () => {
  const { alice, owner, item } = ids;
  const { body } = await reserve(alice, item.id, 1);
  const move = (status) => call(owner, "PATCH", `/pharmacy/reservations/${body.id}`, { status });
  assert.equal((await move("COMPLETED")).status, 409);
  assert.equal((await move("CONFIRMED")).status, 200);
  assert.equal((await move("READY")).status, 200);
  assert.equal((await move("COMPLETED")).body.status, "Completed");
  assert.equal((await call(alice, "POST", `/reservations/${body.id}/cancel`)).status, 409);
  assert.equal(await stockOf(item.id), 4);
  assert.equal((await call(alice, "GET", "/notifications")).body.unread, 3);
  await call(alice, "POST", "/notifications/read-all");
  assert.equal((await call(alice, "GET", "/notifications")).body.unread, 0);
});

test("users cannot touch each other's data", options, async () => {
  const { alice, bob, rival, item } = ids;
  const { body } = await reserve(alice, item.id, 1);
  assert.equal((await call(bob, "POST", `/reservations/${body.id}/cancel`)).status, 404);
  assert.equal((await call(rival, "PATCH", `/pharmacy/reservations/${body.id}`, { status: "CANCELLED" })).status, 404);
  const edit = { stock: 0, previousStock: 4, threshold: 1, price: 1, expiryDate: "2030-01-01" };
  assert.equal((await call(rival, "PATCH", `/pharmacy/inventory/${item.id}`, edit)).status, 404);
  assert.equal((await call(rival, "DELETE", `/pharmacy/inventory/${item.id}`)).status, 404);
});

test("overdue reservations expire and release stock once", options, async () => {
  const { alice, item } = ids;
  const { body } = await reserve(alice, item.id, 5);
  await prisma.reservation.update({ where: { id: body.id }, data: { expiresAt: day(-1) } });
  await Promise.all([expireDueReservations(), expireDueReservations()]);
  assert.equal(await stockOf(item.id), 5);
  assert.equal((await call(alice, "GET", "/reservations")).body[0].status, "Expired");
});

test("restocking fires each stock alert once", options, async () => {
  const { alice, owner, item } = ids;
  assert.equal((await call(alice, "POST", "/alerts", { inventoryId: item.id })).status, 409); // still in stock
  await prisma.inventoryItem.update({ where: { id: item.id }, data: { stock: 0 } });
  assert.equal((await call(alice, "POST", "/alerts", { inventoryId: item.id })).status, 201);
  const edit = { stock: 20, previousStock: 0, threshold: 2, price: 100, expiryDate: day(60).toISOString().slice(0, 10) };
  assert.equal((await call(owner, "PATCH", `/pharmacy/inventory/${item.id}`, edit)).status, 200);
  const { body } = await call(alice, "GET", "/notifications");
  assert.match(body.items[0].title, /back in stock/);
  assert.equal((await call(alice, "GET", "/alerts")).body.length, 0);
});

test("stock edits based on an outdated number are refused", options, async () => {
  const { alice, owner, item } = ids;
  await reserve(alice, item.id, 1);
  const edit = { stock: 10, previousStock: 5, threshold: 2, price: 100, expiryDate: "2030-01-01" };
  assert.equal((await call(owner, "PATCH", `/pharmacy/inventory/${item.id}`, edit)).status, 409);
  assert.equal(await stockOf(item.id), 4);
});

test("a new pharmacy is hidden and locked until an admin approves it", options, async () => {
  const { alice, admin, medicine } = ids;
  const fresh = await makeUser("Fresh", "PHARMACY", "PENDING_APPROVAL");
  const profile = { name: "Fresh Pharmacy", city: "Matara", address: "2 Beach Road", phone: "0411234567", email: "f@b.demo", lat: 5.95, lng: 80.54, openTime: "08:00", closeTime: "20:00" };
  assert.equal((await call(fresh, "PUT", "/pharmacy/profile", profile)).status, 200);
  assert.equal((await call(fresh, "GET", "/pharmacy/inventory")).status, 403);
  const names = async () => (await call(alice, "GET", "/pharmacies")).body.map((p) => p.name);
  assert.ok(!(await names()).includes("Fresh Pharmacy"));
  assert.equal((await call(admin, "PATCH", `/admin/users/${fresh.id}/status`, { status: "ACTIVE" })).status, 200);
  assert.ok((await names()).includes("Fresh Pharmacy"));
  const stock = { medicineId: medicine.id, stock: 3, threshold: 1, price: 10, expiryDate: "2030-01-01" };
  assert.equal((await call(fresh, "POST", "/pharmacy/inventory", stock)).status, 201);
  assert.equal((await call(fresh, "POST", "/pharmacy/inventory", stock)).status, 409);
});

test("admins can disable users and reset passwords, but not their own account", options, async () => {
  const { alice, bob, admin } = ids;
  assert.equal((await call(admin, "PATCH", `/admin/users/${admin.id}/status`, { status: "DISABLED" })).status, 409);
  await call(admin, "PATCH", `/admin/users/${alice.id}/status`, { status: "DISABLED" });
  assert.equal((await call(alice, "GET", "/auth/me")).status, 401);
  const { body } = await call(admin, "POST", `/admin/users/${bob.id}/reset-password`);
  assert.equal((await call(null, "POST", "/auth/login", { email: bob.email, password: body.temporaryPassword })).status, 200);
  assert.equal((await call(null, "POST", "/auth/login", { email: bob.email, password: "password-1" })).status, 401);
});

test("invalid input gets a 400 with field messages", options, async () => {
  const { alice, admin, item } = ids;
  const bad = await reserve(alice, item.id, 0);
  assert.equal(bad.status, 400);
  assert.ok(bad.body.fields.quantity);
  assert.equal((await call(admin, "POST", "/admin/medicines", { name: "x" })).status, 400);
  const broken = await fetch(`${base}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
  assert.equal(broken.status, 400);
});
