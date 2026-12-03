// The visit beacon every page on abramsdesign.studio sends (from /t.js). Logs to the Front Door only.
const T = require('./_fd-traffic.js');
const seen = new Map();
function limited(ip) {
  const now = Date.now();
  const l = (seen.get(ip) || []).filter((t) => now - t < 3600e3);
  if (l.length >= 120) return true;
  l.push(now); seen.set(ip, l); return false;
}
const cookies = (req) => Object.fromEntries(String(req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((c) => c[0]).map(([k, ...v]) => [k, v.join('=')]));
const hdr = (req, k) => { try { return decodeURIComponent(String(req.headers[k] || '')); } catch (e) { return String(req.headers[k] || ''); } };
const str = (v, n) => String(v == null ? '' : v).replace(/[^\w\s.,:/?=&#%+@-]/g, '').slice(0, n);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'POST') return res.status(405).end();
  const ua = String(req.headers['user-agent'] || '');
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const jar = cookies(req);
  // Jason's own devices (set when he opens the Front Door), bots and floods are never counted.
  if (jar.fd_me === '1' || T.BOT.test(ua) || !ua || limited(ip)) return res.status(204).end();
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  if (Buffer.isBuffer(b)) { try { b = JSON.parse(b.toString('utf8')); } catch (e) { b = {}; } }
  b = b || {};
  const id = str(b.id, 12);
  if (!/^[a-z0-9]{4,12}$/.test(id)) return res.status(204).end();
  try {
    const path = T.hitsPath(T.month());
    const list = await T.readJson(path, []);
    if (b.t === 'l') {
      const e = list.slice(-400).reverse().find((x) => x.id === id);
      if (!e) return res.status(204).end();
      e.ms = Math.max(0, Math.min(7200e3, Math.round(+b.ms || 0)));
      e.sc = Math.max(0, Math.min(100, Math.round(+b.sc || 0)));
    } else {
      const where = T.fromPath(str(b.p, 200));
      let ref = '';
      try { ref = b.r ? new URL(String(b.r)).hostname : ''; } catch (e) {}
      const qr = !!jar.fd_qr || !!jar.ads_fwd || ref === 'view.abramsdesign.studio';
      if (ref === 'abramsdesign.studio' || ref === 'www.abramsdesign.studio') ref = '';
      list.push({
        id, at: Date.now(), s: where.s, pg: where.pg, src: qr ? 'qr' : ref ? 'link' : 'direct', ref: ref.slice(0, 80),
        vid: str(b.v, 16), dv: T.device(ua), ci: hdr(req, 'x-vercel-ip-city').slice(0, 40),
        rg: hdr(req, 'x-vercel-ip-country-region').slice(0, 8), co: hdr(req, 'x-vercel-ip-country').slice(0, 4)
      });
      if (list.length > 20000) list.splice(0, list.length - 20000);
    }
    await T.writeJson(path, list);
  } catch (e) {}
  return res.status(204).end();
};
