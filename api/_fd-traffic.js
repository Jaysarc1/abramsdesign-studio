// Shared by the visit beacon (api/fd-t.js) and the Front Door (api/fd.js).
// New visits:   fd/hits/YYYY-MM.json, one rolled-up file per month (never one file per event).
// Old history:  the Switchboard's own logs in this same store, read as they are, never changed:
//   q/e/<card>/<ts>.<rand>.<b64 json>   a QR card scan (view.abramsdesign.studio forwards and counts these)
//   q/v/<card>/<ts>.<view>.<b64 json>   a Landing view, with time on page (ms)
//   ev/<slug>/<ts>-<rand>.<b64 json>    an early mockup view
const ACCESS = 'private';
let blob;
async function lib() { if (!blob) blob = require('@vercel/blob'); return blob; }
async function readJson(path, fallback) {
  const { get } = await lib();
  try {
    const r = await get(path, { access: ACCESS, useCache: false });
    if (!r || r.statusCode !== 200 || !r.stream) return fallback;
    return JSON.parse(await new Response(r.stream).text());
  } catch (e) { return fallback; }
}
async function writeJson(path, data) {
  const { put } = await lib();
  await put(path, JSON.stringify(data), {
    access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60
  });
}
const month = (t) => new Date(t || Date.now()).toISOString().slice(0, 7);
const hitsPath = (m) => 'fd/hits/' + m + '.json';

// Every address on abramsdesign.studio, to the Front Door site it belongs to.
const PATH = {
  burlington: 'burlington-rockenbach', haroldsoffer: 'harolds', 'harris-hill-fullsite': 'harris-hill',
  'american-aircraft': 'americanaircraftsales', 'americanaircraftsales-live': 'americanaircraftsales',
  sadetailing: 'sa-detailing', palmatlantic: 'palm-atlantic', caupholstery: 'ca-upholstery',
  westpalmmechanic: 'wp-mechanic', junkbuddiez: 'junk-buddiez', myhandylocksmith: 'handy-locksmith',
  southfltile: 'south-fl-tile', supernova: 'supernovas', adrywall: 'a-drywall', chrisandmark: 'chris-mark-screens',
  bighoss: 'big-hoss', allfourpaws: 'all-four-paws', apr: 'appliancepro', poolside: 'poolsidepaws', chloe: 'bohemia',
  aad: 'all-about-dogs'
};
// Old Switchboard card ids (name plus a 6-letter code) to Front Door sites.
const CARD = { 'aaa-custom-pools': 'aaa', 'urban-design-studio': 'uds', 'american-aircraft': 'americanaircraftsales' };

function fromPath(p) {
  const parts = String(p || '/').toLowerCase().split('/').filter(Boolean);
  if (parts[0] === 'landings' || parts[0] === 'mini') parts.shift();
  let seg = parts[0] || 'home';
  let page = 'landing';
  if (/.-?fullsite$/.test(seg)) { seg = seg.replace(/-?fullsite$/, ''); page = 'full site'; }
  if (seg === 'haroldsoffer') page = 'offer';
  const file = parts[1] || '';
  if (/^full\.html$/.test(file)) page = 'full site';
  else if (file && /\.html$/.test(file) && file !== 'index.html' && !/^landing/.test(file)) page = file.replace(/\.html$/, '');
  seg = seg.replace(/[^a-z0-9-]/g, '').slice(0, 60) || 'home';
  return { s: PATH[seg] || seg, pg: page };
}
function fromCard(card) {
  const base = String(card).replace(/-[a-z0-9]{6}$/, '');
  return CARD[base] || base;
}
function b64json(s) {
  try { return JSON.parse(Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); } catch (e) { return {}; }
}
function device(ua) {
  ua = String(ua || '');
  if (/iPad|Tablet/i.test(ua)) return 'Tablet';
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'Android phone' : 'Android tablet';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'Windows PC';
  if (/CrOS/.test(ua)) return 'Chromebook';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Other';
}
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|slack|headless|lighthouse|pingdom|monitor|curl|wget|python|axios|node-fetch|go-http|vercel|claude|gpt|anthropic/i;

// The Switchboard's history, read once and kept as one file; new scans are picked up on each refresh.
async function legacy(force) {
  const cache = await readJson('fd/traffic-legacy.json', null);
  if (cache && !force && Date.now() - cache.at < 10 * 60e3) return cache;
  const { list } = await lib();
  const scans = [], views = {}, early = [];
  for (const prefix of ['q/e/', 'q/v/', 'ev/']) {
    let cursor;
    for (let i = 0; i < 20; i++) {
      const r = await list({ prefix, limit: 1000, cursor });
      for (const b of r.blobs) {
        const parts = b.pathname.split('/');
        const card = parts[parts.length - 2], name = parts[parts.length - 1];
        if (prefix === 'ev/') {
          const m = name.match(/^(\d+)-[a-z0-9]+\.(.+)$/); if (!m) continue;
          const j = b64json(m[2]); if (j.t !== 'v') continue;
          early.push({ s: fromCard(card), at: +m[1], vid: String(j.v || ''), dv: j.dv || '', ci: String(j.pl || '').split(',')[0], rg: (String(j.pl || '').split(', ')[1] || ''), pg: 'landing', src: 'old' });
          continue;
        }
        const m = name.match(/^(\d+)\.([a-z0-9]+)\.(.+)$/); if (!m) continue;
        const j = b64json(m[3]);
        if (prefix === 'q/e/') scans.push({ s: fromCard(card), at: +m[1], vid: String(j.vid || ''), dv: j.dv || '', ci: j.ci || '', rg: j.rg || '', co: j.co || '' });
        else {
          const k = card + '/' + m[2], cur = views[k];
          if (!cur) views[k] = { s: fromCard(card), at: +m[1], ms: +j.ms || 0, pg: 'landing', src: 'old' };
          else cur.ms = Math.max(cur.ms, +j.ms || 0);
        }
      }
      if (!r.hasMore) break;
      cursor = r.cursor;
    }
  }
  const out = { at: Date.now(), scans, views: Object.values(views).concat(early) };
  await writeJson('fd/traffic-legacy.json', out);
  return out;
}

module.exports = { legacy, readJson, writeJson, month, hitsPath, fromPath, fromCard, b64json, device, BOT, lib };
