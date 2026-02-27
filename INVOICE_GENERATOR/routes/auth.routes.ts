import express from "express";
import { register, login } from "../controllers/auth.controller";
import getProfile from "../controllers/profile.controller";
import authMiddleware from "../middleware/auth.middleware";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// ✅ Protected route — requires token
router.get("/profile", authMiddleware, getProfile);

export default router;