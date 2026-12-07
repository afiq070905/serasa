import pool from "../config/db.js";
import { TESTS } from "../data/assessments.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";
import { notifyTrialChat } from "./trialChatNotifications.js";

const DAILY_TRIAL_LIMIT = 3;

// Sisa waktu dihitung sejak dokter menerima sesi; sebelum itu timer belum berjalan
const CHAT_COLUMNS = `c.id, c.professional_id AS "professionalId", c.assessment_id AS "assessmentId", c.duration_sec AS "durationSec",
  c.started_at AS "startedAt", c.accepted_at AS "acceptedAt", c.ended_at AS "endedAt", c.rating, c.favorite,
  CASE WHEN c.status = 'active' AND c.accepted_at + make_interval(secs => c.duration_sec) <= NOW() THEN 'ended' ELSE c.status END AS status,
  CASE WHEN c.accepted_at IS NULL THEN c.duration_sec
       ELSE GREATEST(0, c.duration_sec - EXTRACT(EPOCH FROM (NOW() - c.accepted_at)))::int END AS "remainingSec",
  p.name AS "proName", p.photo AS "proPhoto", p.role AS "proRole", p.facility_id AS "facilityId",
  c.user_id AS "userId", u.username AS "userName", a.test_key AS "testKey", a.severity_label AS "testLabel"`;

const FROM = `FROM trial_chats c JOIN professionals p ON p.id = c.professional_id JOIN users u ON u.id = c.user_id
  LEFT JOIN assessments a ON a.id = c.assessment_id`;

const withTest = (chat) => chat && { ...chat, testName: chat.testKey ? TESTS[chat.testKey]?.name : null };

export async function findChat(id, scope, scopeId) {
  const col = scope === "pro" ? "c.professional_id" : "c.user_id";
  return withTest((await pool.query(`SELECT ${CHAT_COLUMNS} ${FROM} WHERE c.id = $1 AND ${col} = $2`, [id, scopeId])).rows[0]);
}

export const messagesOf = async (chatId) =>
  (await pool.query(`SELECT id, sender, text, created_at AS "createdAt" FROM chat_messages WHERE chat_id = $1 ORDER BY id`, [chatId])).rows;

export async function addMessage(chat, sender, rawText) {
  const text = String(rawText || "").trim();
  if (!text) return { error: [400, "Pesan tidak boleh kosong."] };
  if (text.length > 1000) return { error: [400, "Pesan maksimal 1000 karakter."] };
  if (chat.status === "ended") return { error: [409, "Waktu trial chat sudah habis.", { code: "TRIAL_ENDED" }] };
  const row = (await pool.query(`INSERT INTO chat_messages (chat_id, sender, text) VALUES ($1,$2,$3) RETURNING id, sender, text, created_at AS "createdAt"`, [chat.id, sender, text])).rows[0];
  return { message: row };
}

export const listChatsFor = async (scope, scopeId) => {
  const col = scope === "pro" ? "c.professional_id" : "c.user_id";
  const rows = (await pool.query(
    `SELECT ${CHAT_COLUMNS},
       (SELECT text FROM chat_messages m WHERE m.chat_id = c.id ORDER BY id DESC LIMIT 1) AS "lastMessage",
       (SELECT COUNT(*)::int FROM chat_messages m WHERE m.chat_id = c.id) AS "messageCount"
     ${FROM} WHERE ${col} = $1 ORDER BY c.started_at DESC LIMIT 100`, [scopeId])).rows;
  return rows.map(withTest);
};

export const startChat = asyncHandler(async (req, res) => {
  const proId = toId(req.body.professionalId);
  const pro = (await pool.query("SELECT id, user_id FROM professionals WHERE id = $1 AND is_active", [proId])).rows[0];
  if (!pro) return fail(res, 404, "Profesional tidak ditemukan.");
  if (!pro.user_id) return fail(res, 409, "Profesional ini belum membuka layanan trial chat.", { code: "PRO_UNAVAILABLE" });

  const open = (await pool.query(
    `SELECT c.id ${FROM} WHERE c.user_id = $1 AND c.professional_id = $2 AND c.status <> 'ended'
       AND (c.accepted_at IS NULL OR c.accepted_at + make_interval(secs => c.duration_sec) > NOW()) ORDER BY c.id DESC LIMIT 1`,
    [req.user.id, pro.id])).rows[0];
  if (open) {
    const chat = await findChat(open.id, "user", req.user.id);
    return ok(res, { ...chat, messages: await messagesOf(chat.id) });
  }

  const today = (await pool.query("SELECT COUNT(*)::int AS n FROM trial_chats WHERE user_id = $1 AND started_at > NOW() - INTERVAL '24 hours'", [req.user.id])).rows[0].n;
  if (today >= DAILY_TRIAL_LIMIT) return fail(res, 429, `Kamu sudah memakai ${DAILY_TRIAL_LIMIT} trial chat dalam 24 jam terakhir. Coba lagi besok, ya.`, { code: "TRIAL_LIMIT" });

  const assessmentId = toId(req.body.assessmentId);
  const owned = assessmentId && (await pool.query("SELECT 1 FROM assessments WHERE id = $1 AND user_id = $2", [assessmentId, req.user.id])).rowCount;
  const created = (await pool.query("INSERT INTO trial_chats (user_id, professional_id, assessment_id) VALUES ($1,$2,$3) RETURNING id",
    [req.user.id, pro.id, owned ? assessmentId : null])).rows[0];
  await notifyTrialChat({ recipientUserId: pro.user_id, actorUserId: req.user.id, chatId: created.id, type: "request", title: "Permintaan trial chat baru", message: `${req.user.username || "Pengguna"} mengirim permintaan trial chat.` });
  return ok(res, { ...(await findChat(created.id, "user", req.user.id)), messages: [] }, "Permintaan trial chat dikirim ke profesional.", 201);
});

export const getChat = asyncHandler(async (req, res) => {
  const chat = await findChat(toId(req.params.id), "user", req.user.id);
  if (!chat) return fail(res, 404, "Sesi trial chat tidak ditemukan.");
  return ok(res, { ...chat, messages: await messagesOf(chat.id) });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const chat = await findChat(toId(req.params.id), "user", req.user.id);
  if (!chat) return fail(res, 404, "Sesi trial chat tidak ditemukan.");
  const { message, error } = await addMessage(chat, "user", req.body.text);
  if (error) return fail(res, ...error);
  const proUser = (await pool.query("SELECT user_id FROM professionals WHERE id = $1", [chat.professionalId])).rows[0];
  await notifyTrialChat({ recipientUserId: proUser?.user_id, actorUserId: req.user.id, chatId: chat.id, type: "message", title: "Pesan trial chat baru", message: "Pengguna mengirim pesan baru." });
  return ok(res, { message }, undefined, 201);
});

export const endChat = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const r = await pool.query("UPDATE trial_chats SET status = 'ended', ended_at = COALESCE(ended_at, NOW()) WHERE id = $1 AND user_id = $2 RETURNING id", [id, req.user.id]);
  if (!r.rows[0]) return fail(res, 404, "Sesi trial chat tidak ditemukan.");
  const proUser = (await pool.query("SELECT user_id FROM professionals WHERE id = (SELECT professional_id FROM trial_chats WHERE id = $1)", [id])).rows[0];
  await notifyTrialChat({ recipientUserId: proUser?.user_id, actorUserId: req.user.id, chatId: id, type: "ended", title: "Trial chat telah selesai", message: "Pengguna mengakhiri sesi trial chat." });
  return ok(res, await findChat(id, "user", req.user.id), "Trial chat selesai.");
});

export const updateChat = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const { rating, favorite } = req.body;
  if (rating != null && !(Number.isInteger(rating) && rating >= 1 && rating <= 5)) return fail(res, 400, "Rating harus 1–5.");
  const r = await pool.query(
    `UPDATE trial_chats SET rating = COALESCE($3, rating), favorite = COALESCE($4, favorite) WHERE id = $1 AND user_id = $2 RETURNING id`,
    [id, req.user.id, rating ?? null, typeof favorite === "boolean" ? favorite : null]);
  if (!r.rows[0]) return fail(res, 404, "Sesi trial chat tidak ditemukan.");
  return ok(res, await findChat(id, "user", req.user.id), "Sesi diperbarui.");
});

export const listChats = asyncHandler(async (req, res) => ok(res, await listChatsFor("user", req.user.id)));
