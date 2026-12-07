import pool from "../config/db.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";

const MOODS = ["buruk", "lelah", "biasa", "baik", "bahagia"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
// Tanggal valid (benar-benar ada di kalender) dan tidak lebih dari besok (toleransi zona waktu)
const isValidDate = (s) => {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s && d.getTime() <= Date.now() + 86400000;
};

// ---------- Mood ----------
export const listMoods = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT TO_CHAR(entry_date, 'YYYY-MM-DD') AS date, mood FROM mood_entries WHERE user_id = $1 ORDER BY entry_date`,
    [req.user.id]
  );
  return ok(res, result.rows);
});

export const saveMood = asyncHandler(async (req, res) => {
  const { date } = req.params;
  const { mood } = req.body;
  if (!isValidDate(date)) return fail(res, 400, "Tanggal tidak valid atau masih di masa depan.");
  if (!MOODS.includes(mood)) return fail(res, 400, "Pilihan mood tidak valid.");
  const result = await pool.query(
    `INSERT INTO mood_entries (user_id, entry_date, mood) VALUES ($1, $2, $3)
     ON CONFLICT (user_id, entry_date) DO UPDATE SET mood = EXCLUDED.mood, updated_at = NOW()
     RETURNING TO_CHAR(entry_date, 'YYYY-MM-DD') AS date, mood`,
    [req.user.id, date, mood]
  );
  return ok(res, result.rows[0], "Mood tersimpan.");
});

export const deleteMood = asyncHandler(async (req, res) => {
  if (!isValidDate(req.params.date)) return fail(res, 400, "Tanggal tidak valid.");
  await pool.query("DELETE FROM mood_entries WHERE user_id = $1 AND entry_date = $2", [req.user.id, req.params.date]);
  return ok(res, null, "Mood dihapus.");
});

// ---------- Journals ----------
const JOURNAL_COLUMNS = `id, collection_id AS "collectionId", title, content, deleted_at AS "deletedAt", created_at AS "createdAt", updated_at AS "updatedAt"`;

async function ownsCollection(userId, collectionId) {
  if (collectionId == null) return true;
  const r = await pool.query("SELECT 1 FROM journal_collections WHERE id = $1 AND user_id = $2", [collectionId, userId]);
  return r.rowCount > 0;
}

export const listJournals = asyncHandler(async (req, res) => {
  // Jurnal di sampah lebih dari 30 hari dihapus otomatis
  await pool.query("DELETE FROM journals WHERE user_id = $1 AND deleted_at < NOW() - INTERVAL '30 days'", [req.user.id]);
  const result = await pool.query(`SELECT ${JOURNAL_COLUMNS} FROM journals WHERE user_id = $1 ORDER BY created_at DESC`, [req.user.id]);
  return ok(res, result.rows);
});

export const createJournal = asyncHandler(async (req, res) => {
  const content = String(req.body.content || "").trim();
  const title = String(req.body.title || "").trim().slice(0, 120) || "Jurnal Tanpa Judul";
  const collectionId = req.body.collectionId ? toId(req.body.collectionId) : null;
  if (!content) return fail(res, 400, "Isi jurnal tidak boleh kosong.");
  if (content.length > 5000) return fail(res, 400, "Isi jurnal terlalu panjang.");
  if (!(await ownsCollection(req.user.id, collectionId))) return fail(res, 400, "Koleksi tidak ditemukan.");
  const result = await pool.query(
    `INSERT INTO journals (user_id, collection_id, title, content) VALUES ($1,$2,$3,$4) RETURNING ${JOURNAL_COLUMNS}`,
    [req.user.id, collectionId, title, content]
  );
  return ok(res, result.rows[0], "Jurnal tersimpan.", 201);
});

export const updateJournal = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const current = (await pool.query("SELECT * FROM journals WHERE id = $1 AND user_id = $2", [id, req.user.id])).rows[0];
  if (!current) return fail(res, 404, "Jurnal tidak ditemukan.");

  const b = req.body;
  const title = b.title !== undefined ? String(b.title).trim().slice(0, 120) || current.title : current.title;
  const content = b.content !== undefined ? String(b.content).trim() : current.content;
  const collectionId = b.collectionId !== undefined ? (b.collectionId ? toId(b.collectionId) : null) : current.collection_id;
  const deletedAt = b.trashed === true ? new Date() : b.trashed === false ? null : current.deleted_at;
  if (!content) return fail(res, 400, "Isi jurnal tidak boleh kosong.");
  if (!(await ownsCollection(req.user.id, collectionId))) return fail(res, 400, "Koleksi tidak ditemukan.");

  const result = await pool.query(
    `UPDATE journals SET title=$3, content=$4, collection_id=$5, deleted_at=$6, updated_at=NOW()
     WHERE id=$1 AND user_id=$2 RETURNING ${JOURNAL_COLUMNS}`,
    [id, req.user.id, title, content, collectionId, deletedAt]
  );
  return ok(res, result.rows[0], "Jurnal diperbarui.");
});

export const deleteJournal = asyncHandler(async (req, res) => {
  await pool.query("DELETE FROM journals WHERE id = $1 AND user_id = $2", [toId(req.params.id), req.user.id]);
  return ok(res, null, "Jurnal dihapus permanen.");
});

export const emptyTrash = asyncHandler(async (req, res) => {
  const r = await pool.query("DELETE FROM journals WHERE user_id = $1 AND deleted_at IS NOT NULL", [req.user.id]);
  return ok(res, { deleted: r.rowCount }, "Sampah dikosongkan.");
});

// ---------- Collections ----------
const COLLECTION_COLUMNS = `c.id, c.name, c.description, c.last_viewed AS "lastViewed", c.created_at AS "createdAt"`;

export const listCollections = asyncHandler(async (req, res) => {
  const result = await pool.query(`SELECT ${COLLECTION_COLUMNS} FROM journal_collections c WHERE c.user_id = $1 ORDER BY c.created_at`, [req.user.id]);
  return ok(res, result.rows);
});

export const createCollection = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 80);
  if (!name) return fail(res, 400, "Nama koleksi wajib diisi.");
  const result = await pool.query(
    `INSERT INTO journal_collections AS c (user_id, name, description) VALUES ($1,$2,$3) RETURNING ${COLLECTION_COLUMNS}`,
    [req.user.id, name, String(req.body.description || "").trim()]
  );
  return ok(res, result.rows[0], "Koleksi dibuat.", 201);
});

export const updateCollection = asyncHandler(async (req, res) => {
  const name = req.body.name !== undefined ? String(req.body.name).trim().slice(0, 80) : null;
  if (name === "") return fail(res, 400, "Nama koleksi wajib diisi.");
  const result = await pool.query(
    `UPDATE journal_collections AS c SET name = COALESCE($3, name), description = COALESCE($4, description), last_viewed = NOW()
     WHERE id = $1 AND user_id = $2 RETURNING ${COLLECTION_COLUMNS}`,
    [toId(req.params.id), req.user.id, name, req.body.description ?? null]
  );
  if (!result.rows[0]) return fail(res, 404, "Koleksi tidak ditemukan.");
  return ok(res, result.rows[0], "Koleksi diperbarui.");
});

export const deleteCollection = asyncHandler(async (req, res) => {
  await pool.query("DELETE FROM journal_collections WHERE id = $1 AND user_id = $2", [toId(req.params.id), req.user.id]);
  return ok(res, null, "Koleksi dihapus.");
});
