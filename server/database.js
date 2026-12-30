import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";

const schema = `
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, created_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at BIGINT NOT NULL);
CREATE TABLE IF NOT EXISTS estimates (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, payload TEXT NOT NULL, created_at BIGINT NOT NULL, share_token TEXT UNIQUE);
CREATE INDEX IF NOT EXISTS estimates_user ON estimates(user_id, created_at);
`;
export let db;
export const databaseKind = process.env.DATABASE_URL ? "postgres" : "sqlite";
if (process.env.DATABASE_URL) {
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
  });
  pool.on("error", () =>
    console.error(
      "An idle database connection was interrupted. The pool will reconnect.",
    ),
  );
  await pool.query(schema);
  db = {
    prepare(sql) {
      let position = 0;
      const query = sql.replace(/\?/g, () => `$${++position}`);
      return {
        async get(...params) {
          return (await pool.query(query, params)).rows[0];
        },
        async all(...params) {
          return (await pool.query(query, params)).rows;
        },
        async run(...params) {
          return { changes: (await pool.query(query, params)).rowCount };
        },
      };
    },
    async close() {
      await pool.end();
    },
  };
} else {
  const { default: Database } = await import("better-sqlite3");
  const directory = process.env.DATA_DIR || path.resolve("storage");
  mkdirSync(directory, { recursive: true });
  const databasePath = path.join(directory, "rideledger.sqlite");
  const legacyPath = path.join(directory, "vutto.sqlite");
  if (!existsSync(databasePath) && existsSync(legacyPath)) {
    const legacy = new Database(legacyPath);
    try {
      await legacy.backup(databasePath);
    } finally {
      legacy.close();
    }
  }
  const sqlite = new Database(databasePath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(schema);
  db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return {
        async get(...params) {
          return statement.get(...params);
        },
        async all(...params) {
          return statement.all(...params);
        },
        async run(...params) {
          return statement.run(...params);
        },
      };
    },
    async close() {
      sqlite.close();
    },
  };
}
