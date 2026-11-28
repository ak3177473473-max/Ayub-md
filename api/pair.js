// Vercel serverless function: forwards the pairing request to the bot server (kept secret from the browser).
// Needs two environment variables in Vercel:  BOT_API_URL (e.g. http://123.45.67.89:3000)  and  BOT_API_KEY (from the bot's data/web-api-key.txt)
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed' }); }
  const base = process.env.BOT_API_URL, key = process.env.BOT_API_KEY;
  if (!base || !key) return res.status(500).json({ ok: false, error: 'The pairing server is not configured yet.' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const number = String((body && body.number) || '').replace(/\D/g, '');
  if (number.length < 10 || number.length > 15) return res.status(400).json({ ok: false, error: 'Enter your WhatsApp number with country code, for example 923001234567.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || '';
  try {
    const r = await fetch(new URL('/api/pair', base), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'x-client-ip': ip },
      body: JSON.stringify({ number }),
      signal: AbortSignal.timeout(50000)
    });
    const d = await r.json().catch(() => null);
    if (!d) return res.status(502).json({ ok: false, error: 'The pairing server sent an unexpected answer.' });
    const out = { ok: !!d.ok, status: d.status, code: d.code, expiresIn: d.expiresIn, error: d.error, retryAfter: d.retryAfter, number };
    return res.status(r.status >= 200 && r.status < 600 ? r.status : 502).json(out);
  } catch (e) {
    return res.status(504).json({ ok: false, error: 'The pairing server is not reachable right now. Please try again later.' });
  }
};
