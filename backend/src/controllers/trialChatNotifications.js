import pool from "../config/db.js";

export async function notifyTrialChat({ recipientUserId, actorUserId = null, chatId, type, title, message }) {
  if (!recipientUserId || !chatId) return;
  await pool.query(
    `INSERT INTO trial_chat_notifications (recipient_user_id, actor_user_id, chat_id, type, title, message)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [recipientUserId, actorUserId, chatId, type, title, message]
  );
}

export async function listTrialNotifications(userId) {
  return (await pool.query(
    `SELECT n.id, n.chat_id AS "chatId", n.type, n.title, n.message, n.is_read AS "isRead",
            n.created_at AS "createdAt", u.username AS "actorName"
       FROM trial_chat_notifications n LEFT JOIN users u ON u.id = n.actor_user_id
      WHERE n.recipient_user_id = $1 ORDER BY n.created_at DESC LIMIT 60`, [userId]
  )).rows;
}
