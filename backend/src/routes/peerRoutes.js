import express from "express";
import pool from "../config/db.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/authorizeRole.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";

// Peer Support: postingan tampil anonim; penulis hanya terlihat oleh dirinya sendiri ("Kamu")
const router = express.Router();
const auth = [verifyToken, authorizeRole("user")];

const POST_SELECT = (uid) => `SELECT p.id, p.text, p.tags, p.status, p.created_at AS "createdAt", (p.user_id = ${uid}) AS mine,
  (SELECT COUNT(*)::int FROM post_reactions r WHERE r.post_id = p.id AND r.type = 'like') AS likes,
  (SELECT COUNT(*)::int FROM post_reactions r WHERE r.post_id = p.id AND r.type = 'save') AS saves,
  (SELECT COUNT(*)::int FROM post_comments c WHERE c.post_id = p.id) AS comments,
  EXISTS (SELECT 1 FROM post_reactions r WHERE r.post_id = p.id AND r.user_id = ${uid} AND r.type = 'like') AS liked,
  EXISTS (SELECT 1 FROM post_reactions r WHERE r.post_id = p.id AND r.user_id = ${uid} AND r.type = 'save') AS saved
  FROM posts p`;

const tagsOf = (text) => [...new Set((String(text).match(/#[\p{L}\p{N}_]+/gu) || []).map((t) => t.slice(1)))].slice(0, 6);

router.get("/posts", ...auth, asyncHandler(async (req, res) => {
  const uid = Number(req.user.id);
  const where = req.query.scope === "mine" ? `p.user_id = ${uid}` : req.query.scope === "saved"
    ? `p.status = 'published' AND NOT p.is_hidden AND EXISTS (SELECT 1 FROM post_reactions r WHERE r.post_id = p.id AND r.user_id = ${uid} AND r.type = 'save')`
    : "p.status = 'published' AND NOT p.is_hidden";
  return ok(res, (await pool.query(`${POST_SELECT(uid)} WHERE ${where} ORDER BY p.created_at DESC LIMIT 100`)).rows);
}));

router.post("/posts", ...auth, asyncHandler(async (req, res) => {
  const text = String(req.body.text || "").trim();
  const status = req.body.status === "draft" ? "draft" : "published";
  if (!text) return fail(res, 400, "Cerita tidak boleh kosong.");
  if (text.length > 500) return fail(res, 400, "Cerita maksimal 500 karakter.");
  const r = await pool.query("INSERT INTO posts (user_id, text, tags, status) VALUES ($1,$2,$3,$4) RETURNING id", [req.user.id, text, tagsOf(text), status]);
  return ok(res, (await pool.query(`${POST_SELECT(Number(req.user.id))} WHERE p.id = $1`, [r.rows[0].id])).rows[0], "Cerita terunggah.", 201);
}));

router.patch("/posts/:id", ...auth, asyncHandler(async (req, res) => {
  if (!["published", "draft", "archive"].includes(req.body.status)) return fail(res, 400, "Status tidak valid.");
  const r = await pool.query("UPDATE posts SET status = $3 WHERE id = $1 AND user_id = $2 RETURNING id", [toId(req.params.id), req.user.id, req.body.status]);
  if (!r.rows[0]) return fail(res, 404, "Postingan tidak ditemukan.");
  return ok(res, (await pool.query(`${POST_SELECT(Number(req.user.id))} WHERE p.id = $1`, [r.rows[0].id])).rows[0], "Postingan diperbarui.");
}));

router.delete("/posts/:id", ...auth, asyncHandler(async (req, res) => {
  await pool.query("DELETE FROM posts WHERE id = $1 AND user_id = $2", [toId(req.params.id), req.user.id]);
  return ok(res, null, "Postingan dihapus.");
}));

router.post("/posts/:id/react", ...auth, asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const type = req.body.type === "save" ? "save" : "like";
  if (!(await pool.query("SELECT 1 FROM posts WHERE id = $1 AND status = 'published' AND NOT is_hidden", [id])).rowCount) return fail(res, 404, "Postingan tidak ditemukan.");
  const del = await pool.query("DELETE FROM post_reactions WHERE post_id = $1 AND user_id = $2 AND type = $3", [id, req.user.id, type]);
  if (!del.rowCount) await pool.query("INSERT INTO post_reactions (post_id, user_id, type) VALUES ($1,$2,$3)", [id, req.user.id, type]);
  return ok(res, (await pool.query(`${POST_SELECT(Number(req.user.id))} WHERE p.id = $1`, [id])).rows[0]);
}));

router.get("/posts/:id/comments", ...auth, asyncHandler(async (req, res) => ok(res, (await pool.query(
  `SELECT c.id, c.text, c.created_at AS "createdAt", (c.user_id = $2) AS mine FROM post_comments c WHERE c.post_id = $1 ORDER BY c.id`,
  [toId(req.params.id), req.user.id])).rows)));

router.post("/posts/:id/comments", ...auth, asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const text = String(req.body.text || "").trim();
  if (!text || text.length > 300) return fail(res, 400, "Balasan harus 1–300 karakter.");
  if (!(await pool.query("SELECT 1 FROM posts WHERE id = $1 AND status = 'published' AND NOT is_hidden", [id])).rowCount) return fail(res, 404, "Postingan tidak ditemukan.");
  const r = await pool.query(`INSERT INTO post_comments (post_id, user_id, text) VALUES ($1,$2,$3) RETURNING id, text, created_at AS "createdAt", TRUE AS mine`, [id, req.user.id, text]);
  return ok(res, r.rows[0], "Balasan terkirim.", 201);
}));

// Notifikasi: suka & balasan orang lain pada postinganku
router.get("/notifications", ...auth, asyncHandler(async (req, res) => ok(res, (await pool.query(
  `SELECT * FROM (
     SELECT 'like' AS type, r.created_at AS "createdAt", p.id AS "postId", p.text AS "postText", NULL AS text
       FROM post_reactions r JOIN posts p ON p.id = r.post_id WHERE p.user_id = $1 AND r.user_id <> $1 AND r.type = 'like'
     UNION ALL
     SELECT 'reply', c.created_at, p.id, p.text, c.text
       FROM post_comments c JOIN posts p ON p.id = c.post_id WHERE p.user_id = $1 AND c.user_id <> $1
   ) n ORDER BY "createdAt" DESC LIMIT 50`, [req.user.id])).rows)));

export default router;
