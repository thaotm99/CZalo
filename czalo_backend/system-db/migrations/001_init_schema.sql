-- CZalo initial schema
-- PostgreSQL 14+

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE plan_type AS ENUM ('free', 'pro');
CREATE TYPE keyword_type AS ENUM ('filter', 'hide');
CREATE TYPE message_status AS ENUM ('unread', 'read', 'accepted', 'missed', 'declined');
CREATE TYPE notice_style AS ENUM ('top', 'center', 'bottom');
CREATE TYPE voice_indicator_style AS ENUM ('waveform', 'pulse', 'speaker');
CREATE TYPE subscription_plan_type AS ENUM ('monthly', 'quarterly', 'yearly');
CREATE TYPE subscription_status AS ENUM ('pending', 'active', 'expired', 'cancelled');
CREATE TYPE device_platform AS ENUM ('android', 'ios');

-- auto-update updated_at helper
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ─── users ───────────────────────────────────────────────────────────────────
CREATE TABLE users (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  phone               VARCHAR(15) NOT NULL UNIQUE,
  display_name        VARCHAR(100),
  password_hash       VARCHAR(255),
  plan                plan_type   NOT NULL DEFAULT 'free',
  plan_expires_at     TIMESTAMPTZ,
  zalo_user_id        VARCHAR(100) UNIQUE,
  zalo_access_token   TEXT,        -- AES-256 encrypted before insert
  zalo_refresh_token  TEXT,        -- AES-256 encrypted before insert
  zalo_linked_at      TIMESTAMPTZ,
  is_active           BOOLEAN     NOT NULL DEFAULT TRUE,
  last_login_at       TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── user_settings ────────────────────────────────────────────────────────────
CREATE TABLE user_settings (
  id                    UUID                 PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID                 NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  listening             BOOLEAN              NOT NULL DEFAULT TRUE,
  auto_accept           BOOLEAN              NOT NULL DEFAULT FALSE,
  auto_reply_template   TEXT                 NOT NULL DEFAULT 'Ok, em nhận',
  voice_on              BOOLEAN              NOT NULL DEFAULT TRUE,
  voice_speed           DECIMAL(3,1)         NOT NULL DEFAULT 1.0,  -- range 0.5–2.0
  notice_duration       INTEGER              NOT NULL DEFAULT 10,   -- seconds 5–60
  font_size             INTEGER              NOT NULL DEFAULT 14,   -- pt 12–20
  notice_style          notice_style         NOT NULL DEFAULT 'top',
  voice_indicator_style voice_indicator_style NOT NULL DEFAULT 'waveform',
  accent_color          VARCHAR(7)           NOT NULL DEFAULT '#2F80FF',
  created_at            TIMESTAMPTZ          NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ          NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_voice_speed       CHECK (voice_speed BETWEEN 0.5 AND 2.0),
  CONSTRAINT chk_notice_duration   CHECK (notice_duration BETWEEN 5 AND 60),
  CONSTRAINT chk_font_size         CHECK (font_size BETWEEN 12 AND 20)
);

CREATE TRIGGER trg_user_settings_updated_at
  BEFORE UPDATE ON user_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── keywords ─────────────────────────────────────────────────────────────────
CREATE TABLE keywords (
  id          UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID          NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  keyword     VARCHAR(100)  NOT NULL,
  type        keyword_type  NOT NULL,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

  UNIQUE(user_id, keyword, type)
);

-- ─── messages ─────────────────────────────────────────────────────────────────
CREATE TABLE messages (
  id                UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zalo_group_id     VARCHAR(100),
  group_name        VARCHAR(200),
  sender_id         VARCHAR(100),
  sender_name       VARCHAR(100),
  sender_avatar     VARCHAR(20),   -- hex color (#RRGGBB)
  content           TEXT           NOT NULL,
  matched           BOOLEAN        NOT NULL DEFAULT FALSE,
  matched_keywords  TEXT[],        -- keywords that triggered this match
  status            message_status NOT NULL DEFAULT 'unread',
  reply_text        TEXT,
  replied_at        TIMESTAMPTZ,
  received_at       TIMESTAMPTZ    NOT NULL,
  created_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ─── subscriptions ────────────────────────────────────────────────────────────
CREATE TABLE subscriptions (
  id                  UUID                   PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID                   NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_type           subscription_plan_type NOT NULL,
  amount              INTEGER                NOT NULL, -- VND: 99000 / 249000 / 799000
  started_at          TIMESTAMPTZ            NOT NULL,
  expires_at          TIMESTAMPTZ            NOT NULL,
  payment_method      VARCHAR(50),           -- 'sepay', 'momo', 'zalopay', 'cash'
  payment_reference   VARCHAR(200),
  status              subscription_status    NOT NULL DEFAULT 'pending',
  created_at          TIMESTAMPTZ            NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ            NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_amount CHECK (amount > 0),
  CONSTRAINT chk_dates  CHECK (expires_at > started_at)
);

CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── push_tokens ──────────────────────────────────────────────────────────────
CREATE TABLE push_tokens (
  id          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token       TEXT            NOT NULL,
  platform    device_platform NOT NULL DEFAULT 'android',
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

  UNIQUE(user_id, platform)
);

CREATE TRIGGER trg_push_tokens_updated_at
  BEFORE UPDATE ON push_tokens
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ─── indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX idx_keywords_user_type        ON keywords(user_id, type);
CREATE INDEX idx_keywords_user_keyword     ON keywords(user_id, lower(keyword));

CREATE INDEX idx_messages_user_received    ON messages(user_id, received_at DESC);
CREATE INDEX idx_messages_user_matched     ON messages(user_id, matched, received_at DESC);
CREATE INDEX idx_messages_user_status      ON messages(user_id, status);
CREATE INDEX idx_messages_matched_keywords ON messages USING GIN(matched_keywords);

CREATE INDEX idx_subscriptions_user_status ON subscriptions(user_id, status);
CREATE INDEX idx_subscriptions_active_exp  ON subscriptions(expires_at) WHERE status = 'active';

CREATE INDEX idx_push_tokens_user          ON push_tokens(user_id);
