// Neon への接続（Vercel の Storage で Neon を Connect すると DATABASE_URL が入ります）
const { neon } = require('@neondatabase/serverless');
const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
let sql = null, ready = null;
function db() {
  if (!DB_URL) return Promise.reject(new Error('storage_not_configured'));
  if (!sql) sql = neon(DB_URL);
  if (!ready) ready = Promise.all([
    sql`CREATE TABLE IF NOT EXISTS kakeibo_sync (
      k TEXT PRIMARY KEY, v BIGINT NOT NULL, body JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT now())`,
    sql`CREATE TABLE IF NOT EXISTS kakeibo_scan (day DATE PRIMARY KEY, n INT NOT NULL DEFAULT 0)`,
  ]).catch(e => { ready = null; throw e; });
  return ready.then(() => sql);
}
module.exports = { db, hasDb: !!DB_URL };
