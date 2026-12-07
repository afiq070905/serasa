import express from "express";
import pool from "../config/db.js";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/authorizeRole.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";
import { PRO_COLUMNS } from "../controllers/catalogController.js";
import { addMessage, findChat, listChatsFor, messagesOf } from "../controllers/trialChatController.js";
import { listTrialNotifications, notifyTrialChat } from "../controllers/trialChatNotifications.js";

// Portal Profesional: dokter hanya dapat mengakses sesi trial chat miliknya sendiri
const router = express.Router();

router.use(verifyToken, authorizeRole("professional"), asyncHandler(async (req, res, next) => {
  const pro = (await pool.query(`SELECT ${PRO_COLUMNS} FROM professionals p LEFT JOIN facilities f ON f.id = p.facility_id WHERE p.user_id = $1 AND p.is_active = TRUE`, [req.user.id])).rows[0];
  if (!pro) return fail(res, 403, "Akun ini belum terhubung ke profil profesional. Hubungi admin.");
  req.pro = pro;
  next();
}));

const ownChat = async (req, res) => {
  const chat = await findChat(toId(req.params.id), "pro", req.pro.id);
  if (!chat) fail(res, 404, "Sesi tidak ditemukan.");
  return chat;
};

router.get("/me", (req, res) => ok(res, req.pro));

router.patch("/me", asyncHandler(async (req, res) => {
  const bio = req.body.bio !== undefined ? String(req.body.bio).trim().slice(0, 600) : null;
  const topics = Array.isArray(req.body.topics) ? req.body.topics.map((t) => String(t).trim()).filter(Boolean).slice(0, 8) : null;
  await pool.query("UPDATE professionals SET bio = COALESCE($2, bio), topics = COALESCE($3, topics) WHERE id = $1", [req.pro.id, bio, topics]);
  return ok(res, { ...req.pro, ...(bio !== null && { bio }), ...(topics && { topics }) }, "Profil diperbarui.");
}));

router.get("/chats", asyncHandler(async (req, res) => ok(res, await listChatsFor("pro", req.pro.id))));
router.get("/notifications/trial-chat", asyncHandler(async (req, res) => ok(res, await listTrialNotifications(req.user.id))));
router.patch("/notifications/trial-chat/:id/read", asyncHandler(async (req, res) => {
  const r = await pool.query("UPDATE trial_chat_notifications SET is_read = TRUE WHERE id = $1 AND recipient_user_id = $2 RETURNING id", [toId(req.params.id), req.user.id]);
  if (!r.rowCount) return fail(res, 404, "Notifikasi tidak ditemukan.");
  return ok(res, { id: r.rows[0].id });
}));

router.get("/chats/:id", asyncHandler(async (req, res) => {
  const chat = await ownChat(req, res);
  if (chat) ok(res, { ...chat, messages: await messagesOf(chat.id) });
}));

router.post("/chats/:id/accept", asyncHandler(async (req, res) => {
  const chat = await ownChat(req, res);
  if (!chat) return;
  if (chat.status === "ended") return fail(res, 409, "Sesi sudah berakhir.");
  const wasWaiting = chat.status === "waiting";
  await pool.query("UPDATE trial_chats SET status = 'active', accepted_at = COALESCE(accepted_at, NOW()) WHERE id = $1", [chat.id]);
  if (wasWaiting) await notifyTrialChat({ recipientUserId: chat.userId, actorUserId: req.user.id, chatId: chat.id, type: "accepted", title: "Profesional bergabung", message: `${req.pro.name} telah bergabung ke trial chat kamu.` });
  return ok(res, await findChat(chat.id, "pro", req.pro.id), "Sesi dimulai. Timer 15 menit berjalan.");
}));

router.post("/chats/:id/messages", asyncHandler(async (req, res) => {
  const chat = await ownChat(req, res);
  if (!chat) return;
  if (chat.status === "waiting") await pool.query("UPDATE trial_chats SET status = 'active', accepted_at = NOW() WHERE id = $1", [chat.id]);
  const { message, error } = await addMessage(chat, "pro", req.body.text);
  if (error) return fail(res, ...error);
  await notifyTrialChat({ recipientUserId: chat.userId, actorUserId: req.user.id, chatId: chat.id, type: "message", title: "Balasan profesional", message: `${req.pro.name} mengirim pesan baru.` });
  return ok(res, { message }, undefined, 201);
}));

router.post("/chats/:id/end", asyncHandler(async (req, res) => {
  const chat = await ownChat(req, res);
  if (!chat) return;
  await pool.query("UPDATE trial_chats SET status = 'ended', ended_at = COALESCE(ended_at, NOW()) WHERE id = $1", [chat.id]);
  await notifyTrialChat({ recipientUserId: chat.userId, actorUserId: req.user.id, chatId: chat.id, type: "ended", title: "Trial chat telah selesai", message: `${req.pro.name} telah mengakhiri sesi trial chat.` });
  return ok(res, await findChat(chat.id, "pro", req.pro.id), "Sesi diakhiri.");
}));

export default router;
