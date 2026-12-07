
import express from "express";

import {
  saveOnboarding,
  getOnboarding
} from "../controllers/onboardingController.js";

import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/authorizeRole.js";

const router = express.Router();

// Semua endpoint onboarding hanya untuk pengguna yang sudah login
router.use(verifyToken, authorizeRole("user"));

// Simpan atau perbarui onboarding
router.post("/", saveOnboarding);

// Ambil onboarding pengguna
router.get("/", getOnboarding);

export default router;
