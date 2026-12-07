import express from "express";
import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/authorizeRole.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";

// Portal Admin: semua endpoint hanya untuk role admin (dicek di server pada setiap request)
const router = express.Router();
router.use(verifyToken, authorizeRole("admin"));

const ROLES = ["Counselor", "Psychologist", "Psychiatrist"];
const SPECIALTIES = ["depression", "anxiety", "stress", "sleep", "general"];
const list = (v) => (Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : []);

router.get("/stats", asyncHandler(async (_req, res) => {
  const q = async (sql) => (await pool.query(sql)).rows[0].n;
  return ok(res, {
    users: await q("SELECT COUNT(*)::int n FROM users WHERE role = 'user'"),
    professionals: await q("SELECT COUNT(*)::int n FROM professionals WHERE is_active"),
    assessments: await q("SELECT COUNT(*)::int n FROM assessments"),
    trialChats: await q("SELECT COUNT(*)::int n FROM trial_chats"),
    waitingChats: await q("SELECT COUNT(*)::int n FROM trial_chats WHERE status = 'waiting'"),
    posts: await q("SELECT COUNT(*)::int n FROM posts WHERE status = 'published'"),
    avgRating: Number(await q("SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0) n FROM trial_chats WHERE rating IS NOT NULL")),
  });
}));

router.get("/users", asyncHandler(async (_req, res) => ok(res, (await pool.query(
  `SELECT id, username, email, role, is_active AS "isActive", (google_id IS NOT NULL) AS google, created_at AS "createdAt" FROM users ORDER BY created_at DESC`)).rows)));

router.patch("/users/:id", asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  if (id === req.user.id) return fail(res, 400, "Kamu tidak dapat menonaktifkan akunmu sendiri.");
  const r = await pool.query(`UPDATE users SET is_active = $2, updated_at = NOW() WHERE id = $1 RETURNING id, is_active AS "isActive"`, [id, req.body.isActive === true]);
  if (!r.rows[0]) return fail(res, 404, "Pengguna tidak ditemukan.");
  return ok(res, r.rows[0], "Status akun diperbarui.");
}));

const PRO_SELECT = `SELECT p.id, p.name, p.role, p.title, p.facility_id AS "facilityId", p.topics, p.specialties, p.experience_years AS "experienceYears",
  p.rating::float AS rating, p.bio, p.is_active AS "isActive", u.email AS "accountEmail", f.name AS "facilityName"
  FROM professionals p LEFT JOIN users u ON u.id = p.user_id LEFT JOIN facilities f ON f.id = p.facility_id`;

router.get("/professionals", asyncHandler(async (_req, res) => ok(res, (await pool.query(`${PRO_SELECT} ORDER BY p.id`)).rows)));

function validatePro(b) {
  if (!String(b.name || "").trim()) return "Nama profesional wajib diisi.";
  if (!ROLES.includes(b.role)) return "Peran profesional tidak valid.";
  if (!list(b.specialties).every((s) => SPECIALTIES.includes(s)) || !list(b.specialties).length) return "Pilih minimal satu spesialisasi.";
  return null;
}

// Membuat profil dokter + akun login (role professional) dalam satu transaksi
router.post("/professionals", asyncHandler(async (req, res) => {
  const b = req.body;
  const invalid = validatePro(b);
  if (invalid) return fail(res, 400, invalid);
  const email = String(b.email || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(res, 400, "E-mail akun dokter tidak valid.", { field: "email" });
  if (String(b.password || "").length < 8) return fail(res, 400, "Password awal minimal 8 karakter.", { field: "password" });
  if ((await pool.query("SELECT 1 FROM users WHERE LOWER(email) = $1", [email])).rowCount) return fail(res, 409, "E-mail ini sudah dipakai akun lain.", { field: "email" });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    let username = email.split("@")[0].replace(/[^a-z0-9._-]/g, "").slice(0, 40) || "dokter";
    if ((await client.query("SELECT 1 FROM users WHERE LOWER(username) = $1", [username])).rowCount) username = `${username}${Date.now() % 10000}`;
    const user = (await client.query("INSERT INTO users (username, email, password_hash, role) VALUES ($1,$2,$3,'professional') RETURNING id",
      [username, email, await bcrypt.hash(String(b.password), 12)])).rows[0];
    const pro = (await client.query(
      `INSERT INTO professionals (facility_id, user_id, name, role, title, topics, specialties, experience_years, bio)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [b.facilityId || null, user.id, b.name.trim(), b.role, String(b.title || "").trim(), list(b.topics), list(b.specialties), Number(b.experienceYears) || 0, String(b.bio || "").trim()])).rows[0];
    await client.query("COMMIT");
    return ok(res, (await pool.query(`${PRO_SELECT} WHERE p.id = $1`, [pro.id])).rows[0], "Akun dan profil dokter berhasil dibuat.", 201);
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}));

router.patch("/professionals/:id", asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const cur = (await pool.query(`${PRO_SELECT} WHERE p.id = $1`, [id])).rows[0];
  if (!cur) return fail(res, 404, "Profesional tidak ditemukan.");
  const b = { ...cur, ...req.body };
  const invalid = validatePro(b);
  if (invalid) return fail(res, 400, invalid);
  await pool.query(
    `UPDATE professionals SET name=$2, role=$3, title=$4, facility_id=$5, topics=$6, specialties=$7, experience_years=$8, bio=$9, is_active=$10 WHERE id=$1`,
    [id, String(b.name).trim(), b.role, String(b.title || ""), b.facilityId || null, list(b.topics), list(b.specialties), Number(b.experienceYears) || 0, String(b.bio || ""), b.isActive !== false]);
  return ok(res, (await pool.query(`${PRO_SELECT} WHERE p.id = $1`, [id])).rows[0], "Profil profesional diperbarui.");
}));

router.patch("/facilities/:id", asyncHandler(async (req, res) => {
  const f = ["name", "short_desc", "phone", "email", "website", "address"];
  const b = req.body;
  const vals = [b.name, b.short, b.phone, b.email, b.website, b.address].map((v) => (v === undefined ? null : String(v).trim()));
  const r = await pool.query(
    `UPDATE facilities SET ${f.map((c, i) => `${c} = COALESCE($${i + 2}, ${c})`).join(", ")} WHERE id = $1 RETURNING id`, [req.params.id, ...vals]);
  if (!r.rows[0]) return fail(res, 404, "Fasilitas tidak ditemukan.");
  return ok(res, r.rows[0], "Data fasilitas diperbarui.");
}));

router.get("/posts", asyncHandler(async (_req, res) => ok(res, (await pool.query(
  `SELECT p.id, p.text, p.tags, p.status, p.is_hidden AS "isHidden", p.created_at AS "createdAt", u.username AS author,
     (SELECT COUNT(*)::int FROM post_comments c WHERE c.post_id = p.id) AS comments
   FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.created_at DESC LIMIT 200`)).rows)));

router.patch("/posts/:id", asyncHandler(async (req, res) => {
  const r = await pool.query(`UPDATE posts SET is_hidden = $2 WHERE id = $1 RETURNING id, is_hidden AS "isHidden"`, [toId(req.params.id), req.body.isHidden === true]);
  if (!r.rows[0]) return fail(res, 404, "Postingan tidak ditemukan.");
  return ok(res, r.rows[0], req.body.isHidden ? "Postingan disembunyikan." : "Postingan ditampilkan kembali.");
}));

export default router;
