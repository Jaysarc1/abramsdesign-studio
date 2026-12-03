// The Front Door: one private hub for every site, owner, touch, quote and client note.
// Storage is a handful of JSON files, never one file per event:
//   fd/state.json            sites, deals, touches, leads (one read per page load)
//   fd/inbox.json            notes owners send from their private link
//   fd/log/YYYY-MM-DD.json   one rolled-up activity file per day
// Needs FD_KEY (Jason's passcode) and a connected Blob store (BLOB_READ_WRITE_TOKEN).
const crypto = require('crypto');
const SEED = require('./_fd-sites.js');
const PITCHES = require('./_fd-pitches.js');
const T = require('./_fd-traffic.js');

const ACCESS = 'private';
const STATE = 'fd/state.json';
const INBOX = 'fd/inbox.json';
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const STAGES = ['found', 'built', 'contacted', 'talking', 'quoted', 'won', 'lost'];
const TIERS = ['', 'starter', 'refresh', 'signature', 'flagship'];
const CHANNELS = ['text', 'email', 'call', 'person', 'letter', 'linkedin', 'dm', 'other'];
const RESULTS = ['sent', 'no_answer', 'replied', 'interested', 'meeting', 'quoted', 'won', 'not_now', 'no'];
const NOTE_STATUS = ['new', 'approved', 'done', 'declined'];
const LEAD_STATUS = ['queued', 'building', 'built', 'skip'];
const hits = new Map();

function limited(key, max, ms) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < ms);
  if (list.length >= max) return true;
  list.push(now);
  hits.set(key, list);
  return false;
}

const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const num = (v, lo, hi) => { const x = Number(v); return Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : null; };
const pick = (v, list, d) => (list.includes(v) ? v : d);
const day = d => (/^\d{4}-\d{2}-\d{2}$/.test(String(d)) ? String(d) : new Date().toISOString().slice(0, 10));
const id = () => crypto.randomBytes(6).toString('hex');

function safeEq(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
const ownerToken = (key, slug) =>
  crypto.createHmac('sha256', key + '|fd-owner').update(slug).digest('base64url').slice(0, 24);

let blob;
async function lib() { if (!blob) blob = require('@vercel/blob'); return blob; }

async function readJson(path, fallback) {
  const { get } = await lib();
  const r = await get(path, { access: ACCESS, useCache: false });
  if (!r || r.statusCode !== 200 || !r.stream) return fallback;
  const text = await new Response(r.stream).text();
  try { return JSON.parse(text); } catch (e) { return fallback; }
}
async function writeJson(path, data) {
  const { put } = await lib();
  await put(path, JSON.stringify(data), {
    access: ACCESS, allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60
  });
}

function blankState() {
  const sites = {};
  for (const s of SEED) {
    sites[s.s] = {
      n: s.n, g: s.g, ind: s.ind || '', u: s.u || '', alt: s.alt || '', who: s.who || '',
      phone: '', email: '', stage: s.u ? 'built' : 'found', tier: s.t || '', quote: null,
      next: '', due: '', rating: s.r == null ? null : s.r, ratingNote: '', added: day()
    };
  }
  return { v: 1, sites, touches: {}, leads: [], updated: new Date().toISOString() };
}
async function loadState() {
  const st = await readJson(STATE, null);
  if (!st) return blankState();
  // Any site added to the seed later joins without touching the rest.
  const fresh = blankState();
  for (const k of Object.keys(fresh.sites)) {
    if (!st.sites[k]) st.sites[k] = fresh.sites[k];
    else if (st.sites[k].ind == null) st.sites[k].ind = fresh.sites[k].ind;
  }
  st.touches = st.touches || {};
  st.leads = st.leads || [];
  // Pitch results logged before the Front Door could hold them: added once, never again.
  st.seeded = st.seeded || [];
  for (const p of PITCHES) {
    if (st.seeded.includes(p.id) || !st.sites[p.s]) continue;
    const list = st.touches[p.s] || (st.touches[p.s] = []);
    list.push({ id: id(), seed: p.id, d: p.d, ch: p.ch, res: p.res, dir: p.dir, note: p.note,
      msg: p.msg || '', link: p.link || '', att: p.att || '', quote: null });
    applyResult(st.sites[p.s], p.res);
    st.seeded.push(p.id);
  }
  return st;
}

async function logDay(entry) {
  const path = 'fd/log/' + day() + '.json';
  const list = await readJson(path, []);
  list.push(Object.assign({ at: new Date().toISOString() }, entry));
  if (list.length > 2000) list.splice(0, list.length - 2000);
  await writeJson(path, list);
}

function applyResult(site, res) {
  if (STAGES.indexOf(site.stage) < STAGES.indexOf('contacted')) site.stage = 'contacted';
  if (res === 'replied' || res === 'interested' || res === 'meeting') {
    if (STAGES.indexOf(site.stage) < STAGES.indexOf('talking')) site.stage = 'talking';
  }
  if (res === 'quoted') site.stage = 'quoted';
  if (res === 'won') site.stage = 'won';
  if (res === 'no') site.stage = 'lost';
}

function cleanSite(b, cur) {
  const o = Object.assign({}, cur || {});
  if ('n' in b) o.n = str(b.n, 120) || o.n;
  if ('who' in b) o.who = str(b.who, 80);
  if ('phone' in b) o.phone = str(b.phone, 40);
  if ('email' in b) o.email = str(b.email, 120);
  if ('u' in b) o.u = /^(https:\/\/|\/)/.test(str(b.u, 300)) ? str(b.u, 300) : o.u || '';
  if ('stage' in b) o.stage = pick(b.stage, STAGES, o.stage || 'found');
  if ('tier' in b) o.tier = pick(b.tier, TIERS, o.tier || '');
  if ('quote' in b) o.quote = b.quote === '' || b.quote == null ? null : num(b.quote, 0, 10000000);
  if ('next' in b) o.next = str(b.next, 240);
  if ('due' in b) o.due = b.due ? day(b.due) : '';
  if ('rating' in b) o.rating = b.rating === '' || b.rating == null ? null : num(b.rating, 0, 5);
  if ('ratingNote' in b) o.ratingNote = str(b.ratingNote, 240);
  if ('g' in b) o.g = str(b.g, 40) || o.g || 'Landing 2.0';
  if ('ind' in b) o.ind = str(b.ind, 40);
  return o;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const origin = req.headers.origin || '';
  if (origin && !/^https:\/\/((www\.)?abramsdesign\.studio|[a-z0-9-]+\.vercel\.app)$/.test(origin)) {
    return res.status(403).json({ ok: false });
  }
  const KEY = process.env.FD_KEY;
  if (!KEY || KEY.length < 8) return res.status(503).json({ ok: false, why: 'no_key' });
  if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
    return res.status(503).json({ ok: false, why: 'no_store' });
  }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';

  try {
    // ---- Owner side: their private link carries a signed token, nothing else.
    if (b.a === 'owner' || b.a === 'owner_note') {
      if (limited('o:' + ip, 40, 3600e3)) return res.status(429).json({ ok: false, why: 'slow' });
      const slug = str(b.s, 80);
      if (!SLUG.test(slug) || !safeEq(str(b.t, 40), ownerToken(KEY, slug))) {
        return res.status(403).json({ ok: false, why: 'link' });
      }
      const st = await loadState();
      const site = st.sites[slug];
      if (!site) return res.status(404).json({ ok: false, why: 'link' });
      const inbox = await readJson(INBOX, []);
      if (b.a === 'owner_note') {
        const text = str(b.text, 2000);
        const name = str(b.name, 80);
        if (text.length < 2) return res.status(400).json({ ok: false, why: 'empty' });
        if (inbox.filter(x => x.s === slug && x.status === 'new').length >= 40) {
          return res.status(429).json({ ok: false, why: 'full' });
        }
        if (limited('on:' + slug, 20, 3600e3)) return res.status(429).json({ ok: false, why: 'slow' });
        const note = { id: id(), s: slug, at: new Date().toISOString(), name, text, area: str(b.area, 40), status: 'new', reply: '' };
        inbox.push(note);
        await writeJson(INBOX, inbox);
        await logDay({ k: 'note_in', s: slug });
      }
      const mine = inbox.filter(x => x.s === slug).slice(-50)
        .map(x => ({ id: x.id, at: x.at, text: x.text, area: x.area, status: x.status, reply: x.reply }));
      return res.json({ ok: true, name: site.n, notes: mine });
    }

    // ---- Jason's side: everything else needs the passcode.
    if (limited('k:' + ip, 300, 3600e3)) return res.status(429).json({ ok: false, why: 'slow' });
    if (!safeEq(str(req.headers['x-fd-key'], 200), KEY)) {
      limited('bad:' + ip, 1, 1);
      return res.status(401).json({ ok: false, why: 'key' });
    }

    if (b.a === 'load') {
      // Whoever opens the Front Door is Jason: his own visits to the sites stop counting on this device.
      res.setHeader('Set-Cookie', 'fd_me=1; Domain=abramsdesign.studio; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax');
      const [st, inbox] = await Promise.all([loadState(), readJson(INBOX, [])]);
      return res.json({ ok: true, state: st, inbox, lists: { STAGES, TIERS, CHANNELS, RESULTS, NOTE_STATUS, LEAD_STATUS } });
    }

    if (b.a === 'link') {
      const slug = str(b.s, 80);
      if (!SLUG.test(slug)) return res.status(400).json({ ok: false });
      return res.json({ ok: true, path: '/front-door/notes/?s=' + slug + '&t=' + ownerToken(KEY, slug) });
    }

    if (b.a === 'note') {
      const inbox = await readJson(INBOX, []);
      const n = inbox.find(x => x.id === str(b.id, 20));
      if (!n) return res.status(404).json({ ok: false });
      if ('status' in b) n.status = pick(b.status, NOTE_STATUS, n.status);
      if ('reply' in b) n.reply = str(b.reply, 1000);
      n.reviewed = new Date().toISOString();
      await writeJson(INBOX, inbox);
      await logDay({ k: 'note_' + n.status, s: n.s });
      return res.json({ ok: true, inbox });
    }

    const st = await loadState();

    if (b.a === 'site') {
      const slug = str(b.s, 80);
      if (!SLUG.test(slug)) return res.status(400).json({ ok: false, why: 'slug' });
      const cur = st.sites[slug];
      if (!cur && Object.keys(st.sites).length >= 2000) return res.status(400).json({ ok: false, why: 'full' });
      st.sites[slug] = cleanSite(b.site || {}, cur || { n: slug, g: 'Landing 2.0', stage: 'found', added: day() });
      if (b.remove === true) delete st.sites[slug];
      await writeJson(STATE, (st.updated = new Date().toISOString(), st));
      await logDay({ k: cur ? 'site_edit' : 'site_add', s: slug, stage: st.sites[slug] && st.sites[slug].stage });
      return res.json({ ok: true, state: st });
    }

    if (b.a === 'touch') {
      const slug = str(b.s, 80);
      if (!st.sites[slug]) return res.status(404).json({ ok: false });
      const list = st.touches[slug] || (st.touches[slug] = []);
      if (b.remove) {
        st.touches[slug] = list.filter(t => t.id !== str(b.remove, 20));
      } else {
        const t = {
          id: id(), d: day(b.d), ch: pick(b.ch, CHANNELS, 'other'), res: pick(b.res, RESULTS, 'sent'),
          dir: b.dir === 'in' ? 'in' : 'out', note: str(b.note, 600), quote: b.quote ? num(b.quote, 0, 10000000) : null,
          // What went to the company: the message itself, the site link, anything else (card, video, quote sheet).
          msg: str(b.msg, 4000), link: /^(https:\/\/|\/)/.test(str(b.link, 300)) ? str(b.link, 300) : '', att: str(b.att, 600)
        };
        list.push(t);
        if (list.length > 500) list.splice(0, list.length - 500);
        const site = st.sites[slug];
        applyResult(site, t.res);
        if (t.res === 'quoted' && t.quote != null) site.quote = t.quote;
        if ('next' in b) site.next = str(b.next, 240);
        if ('due' in b) site.due = b.due ? day(b.due) : '';
      }
      await writeJson(STATE, (st.updated = new Date().toISOString(), st));
      await logDay({ k: 'touch', s: slug });
      return res.json({ ok: true, state: st });
    }

    if (b.a === 'lead') {
      if (b.id) {
        const l = st.leads.find(x => x.id === str(b.id, 20));
        if (!l) return res.status(404).json({ ok: false });
        if ('status' in b) l.status = pick(b.status, LEAD_STATUS, l.status);
        if ('slug' in b && SLUG.test(str(b.slug, 80))) l.slug = str(b.slug, 80);
      } else {
        const n = str(b.n, 120);
        if (!n) return res.status(400).json({ ok: false, why: 'name' });
        if (st.leads.length >= 1000) return res.status(400).json({ ok: false, why: 'full' });
        st.leads.push({
          id: id(), n, trade: str(b.trade, 60), city: str(b.city, 60), stars: b.stars ? Number(b.stars) || null : null,
          reviews: num(b.reviews, 0, 100000), web: str(b.web, 300), rating: b.rating === '' || b.rating == null ? null : num(b.rating, 0, 5),
          why: str(b.why, 300), status: 'queued', added: day()
        });
      }
      await writeJson(STATE, (st.updated = new Date().toISOString(), st));
      await logDay({ k: 'lead' });
      return res.json({ ok: true, state: st });
    }

    if (b.a === 'traffic') {
      const now = new Date();
      const months = [0, 1, 2].map((i) => T.month(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15)));
      const [old, ...files] = await Promise.all([T.legacy(!!b.fresh)].concat(
        months.map((m) => T.readJson(T.hitsPath(m), [])), months.map((m) => T.readJson('fd/scans/' + m + '.json', []))));
      const hits = files.slice(0, 3), scans = files.slice(3);
      const st = await loadState();
      return res.json({ ok: true, scans: old.scans.concat(...scans), oldViews: old.views, hits: [].concat(...hits.reverse()), me: st.me || [], at: old.at });
    }

    if (b.a === 'me') {
      const st = await loadState();
      const vid = str(b.vid, 16);
      if (!vid) return res.status(400).json({ ok: false });
      st.me = (st.me || []).filter((x) => x !== vid);
      if (b.on !== false) st.me.push(vid);
      await writeJson(STATE, (st.updated = new Date().toISOString(), st));
      return res.json({ ok: true, me: st.me });
    }

    if (b.a === 'log') {
      return res.json({ ok: true, log: await readJson('fd/log/' + day(b.d) + '.json', []) });
    }

    if (b.a === 'import_book') {
      // One-time bring-over of the old Switchboard outreach log (sw/book.json), when this store holds it.
      const book = await readJson('sw/book.json', null);
      if (!book) return res.json({ ok: true, imported: 0, found: false });
      const map = {};
      const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      for (const [k, v] of Object.entries(st.sites)) { map[norm(k)] = k; if (v && v.n) map[norm(v.n)] = map[norm(v.n)] || k; }
      let imported = 0;
      const entries = (book.co && typeof book.co === 'object') ? book.co : (book.book || book);
      for (const [bid, e] of Object.entries(entries || {})) {
        const slug = st.sites[bid] ? bid : map[norm(bid)];
        if (!slug || !e || typeof e !== 'object') continue;
        const o = (e.o && typeof e.o === 'object') ? e.o : e;
        const list = st.touches[slug] || (st.touches[slug] = []);
        for (const t of o.touches || []) {
          if (list.some(x => x.legacy === t.id)) continue;
          const ch = { hand: 'person', linkedin: 'linkedin', email: 'email', dm: 'dm' }[t.ch] || 'other';
          const note = [ (t.items || []).join(', '), t.note || '' ].filter(Boolean).join(': ');
          list.push({ id: id(), legacy: t.id, d: day(t.d), ch, res: 'sent', dir: 'out', note: str(note, 600), quote: null });
          imported++;
        }
        const s = st.sites[slug];
        const ct = e.ct || o.ct || {};
        if (!s.phone && ct.phone) s.phone = str(ct.phone, 40);
        if (!s.email && ct.email) s.email = str(ct.email, 120);
        if (!s.who && ct.contact) s.who = str(ct.contact, 80);
        if (list.length && STAGES.indexOf(s.stage) < STAGES.indexOf('contacted')) s.stage = 'contacted';
        if ((o.st || {}).meeting && STAGES.indexOf(s.stage) < STAGES.indexOf('talking')) s.stage = 'talking';
      }
      st.imported = day();
      await writeJson(STATE, (st.updated = new Date().toISOString(), st));
      await logDay({ k: 'import_book', n: imported });
      return res.json({ ok: true, imported, found: true, state: st });
    }

    return res.status(400).json({ ok: false, why: 'action' });
  } catch (e) {
    return res.status(500).json({ ok: false, why: 'store', msg: String(e && e.message || e).slice(0, 200) });
  }
};
