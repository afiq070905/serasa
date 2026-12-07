-- =========================================================
-- SERASA - Skema Database PostgreSQL
-- Jalankan di pgAdmin: klik kanan database serasa_db > Query Tool
-- lalu buka file ini dan tekan Execute (F5).
-- Aman dijalankan ulang: tabel lama akan dihapus lalu dibuat lagi.
-- =========================================================

DROP TABLE IF EXISTS post_comments CASCADE;
DROP TABLE IF EXISTS post_reactions CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS chat_messages CASCADE;
DROP TABLE IF EXISTS trial_chats CASCADE;
DROP TABLE IF EXISTS assessments CASCADE;
DROP TABLE IF EXISTS journals CASCADE;
DROP TABLE IF EXISTS journal_collections CASCADE;
DROP TABLE IF EXISTS mood_entries CASCADE;
DROP TABLE IF EXISTS onboarding CASCADE;
DROP TABLE IF EXISTS professionals CASCADE;
DROP TABLE IF EXISTS facilities CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL,
  email         VARCHAR(120) NOT NULL,
  password_hash TEXT,
  google_id     VARCHAR(64) UNIQUE,
  role          VARCHAR(20)  NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'professional', 'admin')),
  is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX users_email_unique ON users (LOWER(email));
CREATE UNIQUE INDEX users_username_unique ON users (LOWER(username));

CREATE TABLE onboarding (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  age          SMALLINT NOT NULL CHECK (age BETWEEN 10 AND 99),
  gender       VARCHAR(20) NOT NULL,
  status       VARCHAR(40) NOT NULL,
  feelings     TEXT[] NOT NULL DEFAULT '{}',
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE facilities (
  id         VARCHAR(40) PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  short_desc TEXT NOT NULL DEFAULT '',
  about      TEXT[] NOT NULL DEFAULT '{}',
  lat        NUMERIC(9,6),
  lng        NUMERIC(9,6),
  phone      VARCHAR(40) NOT NULL DEFAULT '',
  email      VARCHAR(120) NOT NULL DEFAULT '',
  website    VARCHAR(200) NOT NULL DEFAULT '',
  address    TEXT NOT NULL DEFAULT '',
  image      VARCHAR(200) NOT NULL DEFAULT '',
  logo       VARCHAR(200) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- role: Counselor | Psychologist | Psychiatrist
-- specialties: depression | anxiety | stress | sleep | general (dipakai untuk rekomendasi hasil tes)
CREATE TABLE professionals (
  id               SERIAL PRIMARY KEY,
  facility_id      VARCHAR(40) REFERENCES facilities(id) ON DELETE SET NULL,
  user_id          INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name             VARCHAR(120) NOT NULL,
  role             VARCHAR(20) NOT NULL CHECK (role IN ('Counselor', 'Psychologist', 'Psychiatrist')),
  title            VARCHAR(120) NOT NULL DEFAULT '',
  photo            VARCHAR(200) NOT NULL DEFAULT '',
  topics           TEXT[] NOT NULL DEFAULT '{}',
  specialties      TEXT[] NOT NULL DEFAULT '{}',
  experience_years SMALLINT NOT NULL DEFAULT 0,
  rating           NUMERIC(2,1) NOT NULL DEFAULT 0,
  bio              TEXT NOT NULL DEFAULT '',
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE mood_entries (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  mood       VARCHAR(20) NOT NULL CHECK (mood IN ('buruk', 'lelah', 'biasa', 'baik', 'bahagia')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, entry_date)
);

CREATE TABLE journal_collections (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(80) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  last_viewed TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE journals (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  collection_id INTEGER REFERENCES journal_collections(id) ON DELETE SET NULL,
  title         VARCHAR(120) NOT NULL,
  content       TEXT NOT NULL,
  deleted_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX journals_user_idx ON journals (user_id, created_at DESC);

-- Hasil tes kesehatan mental (PHQ-9, GAD-7, PSS-10, ISI, SRQ-20)
CREATE TABLE assessments (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_key       VARCHAR(20) NOT NULL,
  answers        SMALLINT[] NOT NULL,
  score          SMALLINT NOT NULL,
  max_score      SMALLINT NOT NULL,
  level          SMALLINT NOT NULL CHECK (level BETWEEN 0 AND 3),
  severity_label VARCHAR(60) NOT NULL,
  risk_flag      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX assessments_user_idx ON assessments (user_id, created_at DESC);

-- Trial chat 15 menit (simulasi, bukan konsultasi resmi)
CREATE TABLE trial_chats (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  professional_id INTEGER NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  assessment_id   INTEGER REFERENCES assessments(id) ON DELETE SET NULL,
  duration_sec    INTEGER NOT NULL DEFAULT 900,
  status          VARCHAR(10) NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'active', 'ended')),
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at     TIMESTAMPTZ,
  ended_at        TIMESTAMPTZ,
  rating          SMALLINT CHECK (rating BETWEEN 1 AND 5),
  favorite        BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE INDEX trial_chats_user_idx ON trial_chats (user_id, started_at DESC);

CREATE TABLE chat_messages (
  id         SERIAL PRIMARY KEY,
  chat_id    INTEGER NOT NULL REFERENCES trial_chats(id) ON DELETE CASCADE,
  sender     VARCHAR(10) NOT NULL CHECK (sender IN ('user', 'pro')),
  text       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX chat_messages_chat_idx ON chat_messages (chat_id, id);

-- Notifikasi Trial Chat untuk pengguna dan profesional
CREATE TABLE trial_chat_notifications (
  id BIGSERIAL PRIMARY KEY,
  recipient_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  chat_id INTEGER REFERENCES trial_chats(id) ON DELETE CASCADE,
  type VARCHAR(40) NOT NULL,
  title VARCHAR(120) NOT NULL,
  message VARCHAR(300) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX trial_chat_notifications_recipient_idx ON trial_chat_notifications (recipient_user_id, created_at DESC);


-- Peer Support (postingan anonim)
CREATE TABLE posts (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text       TEXT NOT NULL,
  tags       TEXT[] NOT NULL DEFAULT '{}',
  status     VARCHAR(10) NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft', 'archive')),
  is_hidden  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX posts_created_idx ON posts (created_at DESC);

CREATE TABLE post_reactions (
  post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(10) NOT NULL CHECK (type IN ('like', 'save')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (post_id, user_id, type)
);

CREATE TABLE post_comments (
  id         SERIAL PRIMARY KEY,
  post_id    INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
