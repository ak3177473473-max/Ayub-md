const BOT = (process.env.BOT_SERVER_URL || 'http://51.83.6.7:20028').replace(/\/+$/, '');

async function callBot(path, options = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), options.timeout || 50000);
  try {
    const res = await fetch(BOT + path, { ...options, signal: ctrl.signal });
    let data = {};
    try { data = await res.json(); } catch {}
    return { status: res.status, data };
  } finally { clearTimeout(timer); }
}

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  const action = String(req.query.action || '');
  const clientIp = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();

  try {
    if (action === 'health' && req.method === 'GET') {
      const r = await callBot('/api/health', { timeout: 8000 });
      return res.status(200).json({ ok: r.status === 200 && r.data.ok === true });
    }
    if (action === 'status' && req.method === 'GET') {
      const number = String(req.query.number || '').replace(/\D/g, '').slice(0, 15);
      if (number.length < 10) return res.status(400).json({ ok: false, error: 'Number theek nahi hai' });
      const r = await callBot('/api/webstatus?number=' + encodeURIComponent(number), { timeout: 10000 });
      return res.status(r.status).json(r.data);
    }
    if (action === 'pair' && req.method === 'POST') {
      let body = req.body;
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
      const number = String((body && body.number) || '').replace(/\D/g, '').slice(0, 15);
      if (number.length < 10 || number.length > 15) {
        return res.status(400).json({ ok: false, error: 'Sahi WhatsApp number dalo country code ke saath, maslan 923001234567' });
      }
      const ref = String((body && body.ref) || '').replace(/\D/g, '').slice(0, 15);
      const r = await callBot('/api/webpair', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-client-ip': clientIp },
        body: JSON.stringify({ number, ref: ref.length >= 10 && ref !== number ? ref : '' })
      });
      return res.status(r.status).json(r.data);
    }
    return res.status(404).json({ ok: false, error: 'Not found' });
  } catch (e) {
    return res.status(502).json({ ok: false, error: 'Bot server abhi jawab nahi de raha. Thori dair baad dobara try karo.' });
  }
};
