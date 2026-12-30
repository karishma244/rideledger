import Database from "better-sqlite3";
import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";
const directory = process.env.DATA_DIR || path.resolve("storage");
mkdirSync(directory, { recursive: true });
const databasePath = path.join(directory, "rideledger.sqlite");
// One-time, SQLite-consistent migration preserves accounts from the earlier brand.
// Keep the original file as a backup rather than moving a live WAL database.
const legacyPath = path.join(directory, "vutto.sqlite");
if (!existsSync(databasePath) && existsSync(legacyPath)) {
  const legacy = new Database(legacyPath);
  try {
    await legacy.backup(databasePath);
  } finally {
    legacy.close();
  }
}
export const db = new Database(databasePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS estimates (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, payload TEXT NOT NULL, created_at INTEGER NOT NULL, share_token TEXT UNIQUE);
CREATE INDEX IF NOT EXISTS estimates_user ON estimates(user_id, created_at);
`);
