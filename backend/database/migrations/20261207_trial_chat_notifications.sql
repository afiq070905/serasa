-- Aman dijalankan pada database SERASA yang sudah ada (idempotent).
CREATE TABLE IF NOT EXISTS trial_chat_notifications (
 id BIGSERIAL PRIMARY KEY, recipient_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, chat_id INTEGER REFERENCES trial_chats(id) ON DELETE CASCADE,
 type VARCHAR(40) NOT NULL, title VARCHAR(120) NOT NULL, message VARCHAR(300) NOT NULL,
 is_read BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS trial_chat_notifications_recipient_idx ON trial_chat_notifications (recipient_user_id, created_at DESC);
