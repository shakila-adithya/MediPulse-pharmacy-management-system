import { Router } from "express";
import * as admin from "../controllers/adminController.js";

const router = Router();

router.get("/summary", admin.getSummary);
router.get("/activity", admin.listActivity);
router.get("/users", admin.listUsers);
router.patch("/users/:id/status", admin.setUserStatus);
router.post("/users/:id/reset-password", admin.resetPassword);
router.get("/pharmacies", admin.listPharmacies);
router.patch("/pharmacies/:id/status", admin.setPharmacyStatus);
router.get("/medicines", admin.listMedicines);
router.post("/medicines", admin.createMedicine);
router.put("/medicines/:id", admin.updateMedicine);

export default router;
