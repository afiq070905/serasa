import express from "express";
import { register, login, me, googleLogin, changePassword, googleConfig } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", verifyToken, me);
router.post("/google", googleLogin);
router.get("/google/config", googleConfig);
router.post("/change-password", verifyToken, changePassword);

export default router;
