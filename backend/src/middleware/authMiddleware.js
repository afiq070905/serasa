import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Akses ditolak. Token tidak ditemukan." });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET belum dikonfigurasi.");
      return res.status(500).json({ success: false, message: "Konfigurasi keamanan server bermasalah." });
    }

    const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
    req.user = decoded;

    // Akun yang dinonaktifkan admin langsung kehilangan akses
    const { rows } = await pool.query("SELECT is_active FROM users WHERE id = $1", [decoded.id]);
    if (!rows[0]?.is_active) {
      return res.status(401).json({ success: false, message: "Akun tidak aktif. Silakan hubungi admin." });
    }

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, message: "Token tidak valid atau sudah kedaluwarsa." });
    }
    console.error("Authentication error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan autentikasi." });
  }
};
