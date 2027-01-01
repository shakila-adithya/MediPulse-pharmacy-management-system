import { Router } from "express";
import * as customer from "../controllers/customerController.js";

const router = Router();

router.get("/reservations", customer.listReservations);
router.post("/reservations", customer.reserve);
router.post("/reservations/:id/cancel", customer.cancelReservation);
router.get("/alerts", customer.listAlerts);
router.post("/alerts", customer.createAlert);
router.delete("/alerts/:inventoryId", customer.deleteAlert);

export default router;
