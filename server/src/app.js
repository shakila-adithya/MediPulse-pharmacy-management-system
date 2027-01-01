import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import prisma from "./db.js";
import { config } from "./config.js";
import { requireAuth, requireRole } from "./auth/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import catalogRoutes from "./routes/catalogRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import pharmacyPortalRoutes from "./routes/pharmacyPortalRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", config.trustProxy);
app.use(helmet());
app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
app.use((request, response, next) => {
  const stateChanging = ["POST", "PUT", "PATCH", "DELETE"].includes(request.method);
  if (stateChanging && request.headers.origin && request.headers.origin !== config.clientOrigin) {
    return response.status(403).json({ message: "Origin not allowed." });
  }
  next();
});

app.get("/api/v1/health", async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.json({ status: "ok" });
  } catch {
    response.status(503).json({ status: "database unavailable" });
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/notifications", requireAuth, notificationRoutes);
app.use("/api/v1/pharmacy", requireAuth, requireRole("PHARMACY"), pharmacyPortalRoutes);
app.use("/api/v1/admin", requireAuth, requireRole("ADMIN"), adminRoutes);
app.use("/api/v1", requireAuth, catalogRoutes);
app.use("/api/v1", requireAuth, requireRole("CUSTOMER"), customerRoutes);

app.use((_request, response) => response.status(404).json({ message: "Not found." }));

app.use((error, _request, response, _next) => {
  // Expected errors (HttpError, malformed JSON, oversized bodies) carry a 4xx status.
  if (error.status >= 400 && error.status < 500) {
    return response.status(error.status).json({ message: error.message, fields: error.fields });
  }
  console.error(error);
  response.status(500).json({ message: "An unexpected server error occurred." });
});

export default app;
