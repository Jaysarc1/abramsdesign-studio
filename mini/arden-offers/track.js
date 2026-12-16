/* Arden site pixel. One small first-party tracker for every page.
   It records what people do and hands each event to whichever analytics
   service the live site loads (Microsoft Clarity, Vercel Analytics, PostHog,
   Google tag), and to our own endpoint when window.ARDEN_BEACON is set.
   With none of those present it only keeps a local log, so it is inert here. */
(() => {
  const W = window, D = document;
  if (W.ArdenTrack) return;
  // Microsoft Clarity: paste the Project ID here (or set window.ARDEN_CLARITY). Empty = off.
  const CLARITY_ID = W.ARDEN_CLARITY || '';
  let inArden = false; try { inArden = W.parent !== W && !!W.parent.ArdenTrack; } catch (e) {}
  if (CLARITY_ID && !inArden && !W.clarity) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(W, D, 'clarity', 'script', CLARITY_ID);
  }
  const now = () => Date.now(), t0 = now();
  const rnd = n => Math.random().toString(36).slice(2, 2 + n);
  const store = (s, k) => { try { let v = s.getItem(k); if (!v) { v = rnd(10) + now().toString(36); s.setItem(k, v); } return v; } catch (e) { return null; } };
  const sid = store(W.sessionStorage, 'ard_sid'), vid = store(W.localStorage, 'ard_vid');
  const page = D.documentElement.dataset.page || (location.pathname.split('/').pop() || 'index').replace(/\.html?$/, '') || 'index';
  let parentT = null;
  try { if (W.parent !== W && W.parent.ArdenTrack) parentT = W.parent.ArdenTrack; } catch (e) { parentT = null; }
  const framed = W.parent !== W;
  const log = [], queue = [];
  let last = 'load', lastEl = '', depth = 0, active = 0, lastAct = now(), live = !framed, exited = false;

  const label = el => {
    if (!el) return '';
    const t = (el.getAttribute('aria-label') || el.dataset.k || el.textContent || el.alt || '').replace(/\s+/g, ' ').trim();
    return (t || el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '')).slice(0, 48);
  };

  const sinks = (n, d) => {
    try { W.clarity && W.clarity('event', n); } catch (e) {}
    try { W.va && W.va('event', { name: n, data: d }); } catch (e) {}
    try { W.posthog && W.posthog.capture && W.posthog.capture(n, d); } catch (e) {}
    try { W.gtag && W.gtag('event', n, d); } catch (e) {}
  };

  const ev = (n, data) => {
    const d = Object.assign({ page }, data || {});
    last = n;
    if (parentT) { try { parentT.ev(n, Object.assign({ frame: page }, d)); return; } catch (e) { parentT = null; } }
    const e = Object.assign({ n, t: now() - t0 }, d);
    log.push(e); if (log.length > 300) log.shift();
    queue.push(e);
    sinks(n, d);
    if (/[#&]track/.test(location.hash)) console.debug('[arden]', n, d);
  };

  const flush = () => {
    const url = W.ARDEN_BEACON;
    if (!url || !queue.length) return;
    const body = JSON.stringify({ sid, vid, page, ref: D.referrer || '', ua: navigator.userAgent, events: queue.splice(0) });
    try { if (!(navigator.sendBeacon && navigator.sendBeacon(url, body))) fetch(url, { method: 'POST', body, keepalive: true, mode: 'no-cors' }); } catch (e) {}
  };
  setInterval(flush, 10000);

  // arrival
  if (!framed) {
    const q = new URLSearchParams(location.search), utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref'].forEach(k => q.get(k) && (utm[k] = q.get(k).slice(0, 60)));
    let ref = ''; try { ref = D.referrer ? new URL(D.referrer).hostname : ''; } catch (e) {}
    ev('page_view', Object.assign({ ref, vw: innerWidth, vh: innerHeight, touch: matchMedia('(pointer:coarse)').matches, returning: !!(vid && vid.length && localStorage.getItem('ard_seen')) }, utm));
    try { localStorage.setItem('ard_seen', '1'); } catch (e) {}
  }

  // a framed page only starts reporting once someone actually uses it
  const wake = () => { if (!live) { live = true; watchSections(); } };

  // clicks, rage clicks, dead clicks
  const clicks = [];
  D.addEventListener('click', e => {
    wake();
    const t = e.target instanceof Element ? e.target : null; if (!t) return;
    const el = t.closest('a,button,summary,[role=button],[data-k],input,select,textarea,label');
    const now_ = now();
    clicks.push({ x: e.clientX, y: e.clientY, t: now_ }); while (clicks.length && now_ - clicks[0].t > 800) clicks.shift();
    if (clicks.length >= 3 && clicks.every(c => Math.abs(c.x - e.clientX) < 40 && Math.abs(c.y - e.clientY) < 40)) { ev('rage_click', { el: label(el || t) }); clicks.length = 0; }
    if (el) {
      lastEl = label(el);
      const d = { el: lastEl };
      if (el.tagName === 'A' && el.href) { try { const u = new URL(el.href, location.href); d.href = u.hostname === location.hostname ? u.pathname : u.hostname + u.pathname; d.out = u.hostname !== location.hostname || el.target === '_blank'; } catch (x) {} }
      ev(d.out ? 'click_out' : 'click', d);
    } else if (!t.closest('[data-drag],canvas,video')) {
      ev('dead_click', { el: label(t) });
    }
  }, true);

  // scroll depth
  const marks = [25, 50, 75, 90, 100];
  let sTick = 0;
  const onScroll = () => {
    if (sTick) return; sTick = requestAnimationFrame(() => {
      sTick = 0; wake();
      const h = D.documentElement.scrollHeight - innerHeight; if (h < 40) return;
      const p = Math.round(Math.min(1, scrollY / h) * 100);
      if (p > depth) { marks.forEach(m => { if (depth < m && p >= m) ev('scroll_depth', { pct: m }); }); depth = p; }
    });
  };
  addEventListener('scroll', onScroll, { passive: true });

  // which sections people reach, and which one they leave from
  let seen = new Set(), here = '';
  const secName = s => s.dataset.sec || s.id || label(s.querySelector('h1,h2,h3')) || '';
  function watchSections() {
    if (!('IntersectionObserver' in W)) return;
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      const n = secName(x.target); if (!n) return; here = n;
      if (!seen.has(n)) { seen.add(n); ev('section_view', { s: n }); }
    }), { threshold: .5 });
    D.querySelectorAll('[data-sec],section,main>header').forEach(s => io.observe(s));
  }
  if (live) (D.readyState === 'loading' ? D.addEventListener('DOMContentLoaded', watchSections) : watchSections());

  // engaged time: counted only while the tab is visible and someone is active
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, () => { lastAct = now(); if (t !== 'pointermove') wake(); }, { passive: true }));
  setInterval(() => { if (D.visibilityState === 'visible' && now() - lastAct < 30000) active += 5; }, 5000);

  // leaving: where they were, what they did last, how long they stayed
  const leave = () => {
    if (exited || framed) return; exited = true;
    ev('exit', { last, lastEl, at: here, active_s: active, total_s: Math.round((now() - t0) / 1000), depth });
    flush();
  };
  addEventListener('pagehide', leave);
  D.addEventListener('visibilitychange', () => { if (D.visibilityState === 'hidden') { if (!framed) ev('tab_hidden', { at: here, active_s: active }); flush(); } else exited = false; });

  let errs = 0;
  addEventListener('error', e => { if (errs++ < 5) ev('js_error', { m: String(e.message || '').slice(0, 120) }); });

  W.ArdenTrack = { ev, log, sid, page };
})();
