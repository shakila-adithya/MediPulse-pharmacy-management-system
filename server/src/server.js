import app from "./app.js";
import prisma from "./db.js";
import { config } from "./config.js";
import { expireDueReservations } from "./services/reservationService.js";

const EXPIRY_CHECK_MS = 60 * 1000;

const server = app.listen(config.port, () => console.log(`MediPulse API listening on port ${config.port}`));

const expiryTimer = setInterval(() => {
  expireDueReservations().catch((error) => console.error("Reservation expiry check failed:", error));
}, EXPIRY_CHECK_MS);

function shutdown() {
  clearInterval(expiryTimer);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
