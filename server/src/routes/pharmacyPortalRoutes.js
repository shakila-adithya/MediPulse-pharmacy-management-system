import { Router } from "express";
import { requireActive } from "../auth/authMiddleware.js";
import * as portal from "../controllers/pharmacyPortalController.js";

const router = Router();

// Available while the account is still waiting for approval.
router.get("/profile", portal.getProfile);
router.put("/profile", portal.saveProfile);

router.use(requireActive, portal.loadPharmacy);
router.get("/summary", portal.getSummary);
router.get("/inventory", portal.listInventory);
router.get("/inventory/addable", portal.listAddableMedicines);
router.post("/inventory", portal.addInventory);
router.patch("/inventory/:id", portal.updateInventory);
router.delete("/inventory/:id", portal.removeInventory);
router.get("/reservations", portal.listReservations);
router.patch("/reservations/:id", portal.updateReservation);

export default router;
