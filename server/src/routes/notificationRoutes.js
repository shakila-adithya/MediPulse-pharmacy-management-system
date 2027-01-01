import { Router } from "express";
import { listNotifications, markRead } from "../controllers/notificationController.js";

const router = Router();

router.get("/", listNotifications);
router.post("/read-all", markRead);
router.post("/:id/read", markRead);

export default router;
