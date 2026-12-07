import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { asyncHandler, fail } from "../utils/http.js";

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const USERNAME_RE = /^[\p{L}\p{N} ._-]{3,50}$/u;

const publicUser = (u) => ({ id: u.id, username: u.username, name: u.username, email: u.email, role: u.role });

const signToken = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const register = asyncHandler(async (req, res) => {
  const username = String(req.body.username || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!username || !email || !password) return fail(res, 400, "Username, email, dan password wajib diisi.");
  if (!USERNAME_RE.test(username)) return fail(res, 400, "Username 3–50 karakter (huruf, angka, spasi, titik, - atau _).", { field: "username" });
  if (!EMAIL_RE.test(email)) return fail(res, 400, "Masukkan alamat e-mail yang valid.", { field: "email" });
  if (password.length < 8) return fail(res, 400, "Password minimal 8 karakter.", { field: "password" });

  const existing = await pool.query(
    "SELECT LOWER(email) = $1 AS email_taken, LOWER(username) = LOWER($2) AS username_taken FROM users WHERE LOWER(email) = $1 OR LOWER(username) = LOWER($2)",
    [email, username]
  );
  if (existing.rows.some((r) => r.username_taken)) return fail(res, 409, "Username sudah dipakai.", { field: "username" });
  if (existing.rows.some((r) => r.email_taken)) return fail(res, 409, "E-mail ini sudah terdaftar.", { field: "email" });

  const hashedPassword = await bcrypt.hash(password, 12);
  const result = await pool.query(
    `INSERT INTO users (username, email, password_hash, role)
     VALUES ($1, $2, $3, 'user')
     RETURNING id, username, email, role, created_at`,
    [username, email, hashedPassword]
  );
  const user = result.rows[0];

  return res.status(201).json({ success: true, message: "Registrasi berhasil.", token: signToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const identifier = String(req.body.identifier || req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!identifier || !password) return fail(res, 400, "Username/e-mail dan password wajib diisi.");

  const result = await pool.query(
    `SELECT id, username, email, password_hash, role, is_active
     FROM users WHERE LOWER(email) = $1 OR LOWER(username) = $1 LIMIT 1`,
    [identifier]
  );
  const user = result.rows[0];

  if (!user) return fail(res, 401, "Akun belum terdaftar. Daftar dulu ya.", { field: "identifier" });
  if (!user.is_active) return fail(res, 403, "Akun kamu sedang dinonaktifkan.", { field: "identifier" });
  if (!user.password_hash) return fail(res, 401, "Akun ini terdaftar dengan Google. Gunakan tombol Lanjutkan dengan Google.", { field: "password" });
  if (!(await bcrypt.compare(password, user.password_hash))) return fail(res, 401, "Password salah.", { field: "password" });

  return res.status(200).json({ success: true, message: "Login berhasil.", token: signToken(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  const result = await pool.query("SELECT id, username, email, role, is_active FROM users WHERE id = $1", [req.user.id]);
  const user = result.rows[0];
  if (!user || !user.is_active) return fail(res, 401, "Sesi tidak valid. Silakan masuk kembali.");
  return res.status(200).json({ success: true, user: publicUser(user) });
});

const googleClient = new OAuth2Client();

// Login/daftar dengan Google: verifikasi ID token Google lalu terbitkan JWT SERASA
export const googleLogin = asyncHandler(async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return fail(res, 503, "Login Google belum dikonfigurasi (GOOGLE_CLIENT_ID).");
  let payload;
  try {
    payload = (await googleClient.verifyIdToken({ idToken: String(req.body.credential || ""), audience: clientId })).getPayload();
  } catch {
    return fail(res, 401, "Token Google tidak valid. Coba lagi.");
  }
  if (!payload.email_verified) return fail(res, 401, "E-mail Google belum terverifikasi.");
  const email = payload.email.toLowerCase();

  let user = (await pool.query("SELECT id, username, email, role, is_active, google_id FROM users WHERE google_id = $1 OR LOWER(email) = $2 LIMIT 1", [payload.sub, email])).rows[0];
  if (user && !user.is_active) return fail(res, 403, "Akun kamu sedang dinonaktifkan.");
  if (user && !user.google_id) await pool.query("UPDATE users SET google_id = $1 WHERE id = $2", [payload.sub, user.id]);
  if (!user) {
    const base = (payload.given_name || email.split("@")[0]).replace(/[^\p{L}\p{N}._-]/gu, "").slice(0, 40) || "teman";
    let username = base;
    for (let i = 1; (await pool.query("SELECT 1 FROM users WHERE LOWER(username) = LOWER($1)", [username])).rowCount; i++) username = `${base}${i}`;
    user = (await pool.query("INSERT INTO users (username, email, google_id, role) VALUES ($1,$2,$3,'user') RETURNING id, username, email, role", [username, email, payload.sub])).rows[0];
  }
  return res.json({ success: true, message: "Login berhasil.", token: signToken(user), user: publicUser(user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword = "", newPassword = "" } = req.body;
  if (String(newPassword).length < 8) return fail(res, 400, "Password baru minimal 8 karakter.", { field: "newPassword" });
  const user = (await pool.query("SELECT password_hash FROM users WHERE id = $1", [req.user.id])).rows[0];
  if (user?.password_hash && !(await bcrypt.compare(String(currentPassword), user.password_hash))) return fail(res, 400, "Password saat ini salah.", { field: "currentPassword" });
  await pool.query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [await bcrypt.hash(String(newPassword), 12), req.user.id]);
  return res.json({ success: true, message: "Password berhasil diganti." });
});

export const googleConfig = (_req, res) => res.json({ success: true, data: { clientId: process.env.GOOGLE_CLIENT_ID || "" } });
