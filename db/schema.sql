-- Visitor counter tables (D1). Run once in the Cloudflare dashboard (D1 > your database > Console), or:
--   npx wrangler d1 execute <database-name> --remote --file=db/schema.sql
CREATE TABLE IF NOT EXISTS counters (id TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO counters (id, n) VALUES ('visitors', 0);
-- One row per counted visitor: a salted SHA-256 of IP address + browser, never the address itself. Rows older than 30 days are deleted.
CREATE TABLE IF NOT EXISTS seen (h TEXT PRIMARY KEY, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS seen_at ON seen (at);
