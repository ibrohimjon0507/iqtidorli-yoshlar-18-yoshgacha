BEGIN;
CREATE TABLE IF NOT EXISTS iq_records (id int PRIMARY KEY CHECK(id=1), data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS iq_staff (phone text PRIMARY KEY, hash text NOT NULL, profile jsonb NOT NULL, version uuid NOT NULL DEFAULT gen_random_uuid());
CREATE TABLE IF NOT EXISTS iq_sessions (token text PRIMARY KEY, phone text NOT NULL, version uuid, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS iq_otp (phone text PRIMARY KEY, digest text NOT NULL, expires timestamptz NOT NULL, attempts int NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS iq_limits (key text PRIMARY KEY, hits int NOT NULL, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS iq_events (actor text NOT NULL, action text NOT NULL, at timestamptz DEFAULT now(), record text);
COMMIT;
CREATE TABLE IF NOT EXISTS iq_links (id text PRIMARY KEY, phone_key text NOT NULL, chat_key text UNIQUE, expires timestamptz NOT NULL);
