import { Router } from "express";
import rateLimit from "express-rate-limit";
import { changePassword, login, logout, me, register, updateProfile } from "../auth/authController.js";
import { requireAuth } from "../auth/authMiddleware.js";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false, message: { message: "Too many authentication attempts. Please try again later." } });

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", me);
router.post("/logout", logout);
router.patch("/profile", requireAuth, updateProfile);
router.post("/password", authLimiter, requireAuth, changePassword);

export default router;
