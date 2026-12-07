import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import onboardingRoutes from "./routes/onboardingRoutes.js";
import featureRoutes from "./routes/featureRoutes.js";
import proRoutes from "./routes/proRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import peerRoutes from "./routes/peerRoutes.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET belum diisi di file .env. Server dihentikan.");
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173,http://localhost:5174")
  .split(",").map((o) => o.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin tidak diizinkan oleh konfigurasi CORS."));
  },
}));
app.use(express.json({ limit: "100kb" }));


app.get("/api/health", async (_req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS database_time");
    return res.json({ success: true, message: "Backend dan database SERASA terhubung.", database: "connected", databaseTime: result.rows[0].database_time });
  } catch (error) {
    console.error("Database health check failed:", error.message);
    return res.status(503).json({ success: false, message: "Backend aktif, tetapi koneksi database gagal.", database: "disconnected" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/onboarding", onboardingRoutes);
app.use("/api", featureRoutes);
app.use("/api/pro", proRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", peerRoutes);

// Produksi: sajikan hasil build frontend (folder ../dist) dari server yang sama
const DIST = process.env.FRONTEND_DIST || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../dist");
if (fs.existsSync(path.join(DIST, "index.html"))) {
  app.use(express.static(DIST));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(DIST, "index.html")));
} else {
  app.get("/", (_req, res) => res.json({ success: true, message: "SERASA API berjalan.", health: "/api/health" }));
}

app.use((_req, res) => res.status(404).json({ success: false, message: "Endpoint tidak ditemukan." }));

app.use((error, _req, res, _next) => {
  if (error.type === "entity.parse.failed") return res.status(400).json({ success: false, message: "Format data tidak valid." });
  console.error("Server error:", error.message);
  return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server." });
});

const server = app.listen(PORT, () => {
  console.log("=================================");
  console.log("       SERASA BACKEND API");
  console.log("=================================");
  console.log(`Server : http://localhost:${PORT}`);
  console.log(`Health : http://localhost:${PORT}/api/health`);
  console.log("=================================");
});

async function shutdown(signal) {
  console.log(`${signal} diterima. Menutup server...`);
  server.close(async () => {
    await pool.end().catch(() => {});
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
