// Vercel serverless function: asks the bot server whether the number finished pairing.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ ok: false, error: 'Method not allowed' }); }
  const base = process.env.BOT_API_URL, key = process.env.BOT_API_KEY;
  if (!base || !key) return res.status(500).json({ ok: false, error: 'Not configured' });
  const number = String((req.query && req.query.number) || '').replace(/\D/g, '');
  if (number.length < 10 || number.length > 15) return res.status(400).json({ ok: false, error: 'Invalid number' });
  try {
    const u = new URL('/api/status', base); u.searchParams.set('number', number);
    const r = await fetch(u, { headers: { 'x-api-key': key }, signal: AbortSignal.timeout(8000) });
    const d = await r.json().catch(() => null);
    if (!d) return res.status(502).json({ ok: false, error: 'Bad answer' });
    return res.status(r.status).json({ ok: !!d.ok, status: d.status });
  } catch { return res.status(504).json({ ok: false, error: 'Not reachable' }); }
};
