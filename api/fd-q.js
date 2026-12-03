// QR cards: view.abramsdesign.studio/<card> counts the scan in the Front Door, then sends the person on
// to the same page the card has always opened. Moved here from the old Switchboard (ads-view) on Dec 3 2026.
// Unknown addresses are passed on to abramsdesign.studio unchanged and not counted.
const T = require('./_fd-traffic.js');
const SITE = 'https://abramsdesign.studio/';
// card id (as printed, with its 6-letter code) -> where it lands (Dec 3: seven moved from old copies to the current Landings)
const CARDS = {
  'aaa-custom-pools-k30l7t': 'aaa/',
  'american-aircraft-r4v8kq': 'american-aircraft',
  'amrl-z0j1ps': 'amrl',
  'boyd-m54zuz': 'boyd',
  'burlington-rockenbach-yi6n0c': 'burlington-rockenbach',
  'compson-k49y8m': 'compson/',
  'dasign-m2x7td': 'dasign',
  'edwards-air-ioma1f': 'edwards-air',
  'embick-mi4eer': 'embick/',
  'garrigues-2vp48u': 'garrigues/',
  'gisondo-981rx5': 'gisondo/',
  'handal-6uon45': 'handal',
  'harolds-5rib6d': 'harolds',
  'harris-hill-krl29r': 'harris-hill',
  'marc-julien-d1kzn1': 'marc-julien/',
  'mark-timothy-wz5tvq': 'mark-timothy',
  'rybovich-21z5o3': 'rybovich',
  'smith-moore-waj66v': 'smith-moore',
  'steiger-e21wnq': 'steiger',
  'urban-design-studio-kng1al': 'uds/'
};
// short names that scanned the same card on the old forwarder
const ALIAS = { harrishill: 'harris-hill-krl29r', uds: 'urban-design-studio-kng1al' };
for (const k of Object.keys(CARDS)) ALIAS[k.replace(/-[a-z0-9]{6}$/, '')] = k;

const cookies = (req) => Object.fromEntries(String(req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((c) => c[0]).map(([k, ...v]) => [k, v.join('=')]));
const hdr = (req, k) => { try { return decodeURIComponent(String(req.headers[k] || '')); } catch (e) { return String(req.headers[k] || ''); } };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const raw = String((req.query && req.query.p) || '').replace(/^\/+|\/+$/g, '');
  const key = raw.toLowerCase();
  const card = CARDS[key] ? key : ALIAS[key];
  if (!card) { res.statusCode = 302; res.setHeader('Location', SITE + raw.split('/').map(encodeURIComponent).join('/')); return res.end(); }
  const jar = cookies(req), ua = String(req.headers['user-agent'] || '');
  let vid = /^[a-z0-9]{8,16}$/.test(jar.fd_svid || '') ? jar.fd_svid : Math.random().toString(36).slice(2, 14);
  res.setHeader('Set-Cookie', [
    'fd_svid=' + vid + '; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax',
    // tells the page it was opened from a card (and the old Landing server not to count it twice)
    'fd_qr=1; Domain=abramsdesign.studio; Path=/; Max-Age=120; Secure; SameSite=Lax',
    'ads_fwd=1; Domain=abramsdesign.studio; Path=/; Max-Age=120; Secure; SameSite=Lax'
  ]);
  const test = req.query && req.query.fdtest === '1';
  if (!test && jar.fd_me !== '1' && ua && !T.BOT.test(ua)) {
    try {
      const path = 'fd/scans/' + T.month() + '.json';
      const list = await T.readJson(path, []);
      list.push({ at: Date.now(), card, s: T.fromCard(card), vid, dv: T.device(ua), ci: hdr(req, 'x-vercel-ip-city').slice(0, 40),
        rg: hdr(req, 'x-vercel-ip-country-region').slice(0, 8), co: hdr(req, 'x-vercel-ip-country').slice(0, 4) });
      if (list.length > 20000) list.splice(0, list.length - 20000);
      await T.writeJson(path, list);
    } catch (e) {}
  }
  res.statusCode = 302;
  res.setHeader('Location', SITE + CARDS[card]);
  return res.end();
};
