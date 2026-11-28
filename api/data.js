// 家計簿の同期 API（Vercel + Neon Postgres）
// 同期コードを SHA-256 にした値をキーに、データを1行の JSON として保存します。
const crypto = require('crypto');
const { db, hasDb } = require('./_db');
const MAX = 3 * 1024 * 1024;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!hasDb) return res.status(500).json({ error: 'storage_not_configured' });
  const code = String(req.headers['x-sync-key'] || '');
  if (code.length < 8 || code.length > 200) return res.status(400).json({ error: 'bad_key' });
  const key = crypto.createHash('sha256').update(code).digest('hex');
  try {
    const q = await db();
    if (req.method === 'GET') {
      const rows = await q`SELECT v, body FROM kakeibo_sync WHERE k = ${key}`;
      if (!rows.length) return res.status(200).json({ v: 0, cats: null, expenses: null, fixedLast: null });
      return res.status(200).json(Object.assign({ v: Number(rows[0].v) }, rows[0].body));
    }
    if (req.method === 'PUT') {
      const d = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!d || !Array.isArray(d.expenses) || !Array.isArray(d.cats) || typeof d.v !== 'number')
        return res.status(400).json({ error: 'bad_data' });
      const body = JSON.stringify({ cats: d.cats, expenses: d.expenses, fixedLast: d.fixedLast || null });
      if (body.length > MAX) return res.status(413).json({ error: 'too_large' });
      // 新しい方だけを保存（古い端末からの上書きを防ぐ）
      const saved = await q`INSERT INTO kakeibo_sync (k, v, body) VALUES (${key}, ${d.v}, ${body}::jsonb)
        ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, body = EXCLUDED.body, updated_at = now()
        WHERE kakeibo_sync.v <= EXCLUDED.v RETURNING v`;
      if (!saved.length) {
        const cur = await q`SELECT v, body FROM kakeibo_sync WHERE k = ${key}`;
        return res.status(409).json(Object.assign({ v: Number(cur[0].v) }, cur[0].body));
      }
      return res.status(200).json({ ok: true, v: d.v });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).end();
  } catch (e) {
    return res.status(502).json({ error: 'storage_error' });
  }
};
