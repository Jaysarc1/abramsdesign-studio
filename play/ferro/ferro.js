/* Ferro, a gym app (shown with a business's name only on its own site, via brand): a playable phone.
   Book a class or hold a waitlist spot, check in at the door from the phone, log today's lifts set by set
   (PRs called out as they land), see the streak, and share the year as a card.
   <fe-app demo> plays itself until someone touches the phone. */
(() => {
if (customElements.get('fe-app')) return;

const YEAR = 2026;
const WHO = 'Jordan R.';
const CLASSES = [
  {t:'6:00', a:'AM', n:'Strength A', c:'Coach Rae', cap:14, in:12, k:'str'},
  {t:'7:15', a:'AM', n:'Ride 45', c:'Coach Theo', cap:20, in:20, k:'ride'},
  {t:'12:10', a:'PM', n:'Mobility', c:'Coach Ines', cap:12, in:5, k:'mob'},
  {t:'5:30', a:'PM', n:'Engine', c:'Coach Rae', cap:16, in:15, k:'eng'}
];
const SETS = [[225, 5], [235, 5], [235, 5], [240, 4], [245, 3]];
const BEST = 240;
/* sessions per week across the year: the shape of a habit, with a dip in August and a streak to finish */
const WEEKS = [3,4,3,4,4,2,4,5,4,4,3,5,4,4,5,4,3,4,5,5,4,4,3,4,5,4,4,2,1,2,3,4,5,4,5,5,4,5,5,4,6,5,5,4,5,5,6,5,4,5,5,4];
const YR = {sessions:WEEKS.reduce((a, b) => a + b, 0), streak:23, prs:9, squat:245, crew:'6 AM crew'};

const MARK = `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1" y="6" width="3" height="8" rx="1"/><rect x="5" y="3" width="3" height="14" rx="1"/><rect x="9" y="9" width="2" height="2"/><rect x="12" y="3" width="3" height="14" rx="1"/><rect x="16" y="6" width="3" height="8" rx="1"/></svg>`;
const ICON = {
  cls:'<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>',
  pass:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M11 16h2"/></svg>',
  lift:'<svg viewBox="0 0 24 24"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>',
  you:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
};
const SB = '<b>9:41</b><i class="di"></i><svg viewBox="0 0 46 11"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="4.6" y="5" width="3" height="6" rx=".8"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8"/><rect x="13.8" y="0" width="3" height="11" rx=".8"/><rect x="22" y=".6" width="21" height="9.8" rx="2.8" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="1.1"/><rect x="23.6" y="2.2" width="15.4" height="6.6" rx="1.6"/></svg>';

const CSS = `
:host{display:block;text-align:left;--bg:#EFEDE6;--card:#FFFFFF;--ink:#141414;--mut:#6B6A64;--line:rgba(20,20,20,.1);--kb:#2A3BFF;--kb2:#E4E6FF;font-family:"Geist",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
*,*::before,*::after,button{box-sizing:border-box}
.ph{position:relative;width:256px;height:536px;margin:0 auto;border-radius:40px;background:#161616;padding:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 0 0 1px rgba(0,0,0,.4),0 40px 70px -26px rgba(0,0,0,.55)}
.ph::before,.ph::after{content:"";position:absolute;width:3px;border-radius:2px;background:#161616}
.ph::before{left:-3px;top:96px;height:34px;box-shadow:0 46px 0 #161616}.ph::after{right:-3px;top:120px;height:56px}
.sc{position:relative;height:100%;border-radius:34px;overflow:hidden;background:var(--bg);color:var(--ink);user-select:none;-webkit-user-select:none}
.sb{position:absolute;z-index:9;left:0;right:0;top:0;height:32px;display:flex;align-items:center;justify-content:space-between;padding:3px 14px 0 20px;font:600 12px/1 "Geist",sans-serif}
.sb .di{position:absolute;left:50%;top:9px;width:62px;height:18px;margin-left:-31px;border-radius:10px;background:#000}
.sb svg{height:9px;fill:currentColor}
.vw{position:absolute;inset:32px 0 54px;padding:6px 12px 10px;overflow-y:auto;scrollbar-width:none;opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .35s,transform .35s,visibility 0s .35s}
.vw::-webkit-scrollbar{display:none}
.vw.on{opacity:1;visibility:visible;transform:none;transition:opacity .35s,transform .35s}
.tb{position:absolute;z-index:8;left:0;right:0;bottom:0;height:54px;display:grid;grid-template-columns:repeat(4,1fr);padding:5px 6px 12px;border-top:1px solid var(--line);background:rgba(239,237,230,.96)}
.tb button{all:unset;cursor:pointer;display:grid;justify-items:center;gap:3px;font:500 12px/1 "Geist",sans-serif;color:var(--mut)}
.tb button svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.tb button.on{color:var(--ink)}
.tb button.on svg{stroke:var(--kb)}
.hd{display:flex;align-items:center;justify-content:space-between;margin:2px 0 10px}
.br{display:flex;align-items:center;gap:6px;font:900 19px/1 "Big Shoulders Display",sans-serif;letter-spacing:.04em;text-transform:uppercase}
.br svg{width:16px;height:16px;fill:var(--kb)}
.by{font:500 12px/1 "JetBrains Mono",monospace;color:var(--mut)}
h3{margin:0 0 8px;font:800 26px/.95 "Big Shoulders Display",sans-serif;text-transform:uppercase;letter-spacing:.01em}
h3 em{font-style:normal;color:var(--kb)}
.cap{margin:12px 0 7px;font:500 12px/1 "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
/* classes */
.days{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:10px}
.days span{display:grid;justify-items:center;gap:3px;padding:6px 0;border-radius:12px;font:500 12px/1 "Geist",sans-serif;color:var(--mut);background:var(--card)}
.days span b{font:800 16px/1 "Big Shoulders Display",sans-serif;color:var(--ink)}
.days span.on{background:var(--ink);color:#EFEDE6}.days span.on b{color:#EFEDE6}
.cl{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:8px;padding:10px 10px 10px 12px;margin-bottom:6px;border-radius:14px;background:var(--card)}
.cl .tm{font:800 20px/.9 "Big Shoulders Display",sans-serif}.cl .tm small{display:block;margin-top:3px;font:500 12px/1 "JetBrains Mono",monospace;color:var(--mut)}
.cl b{display:block;font:600 13px/1.2 "Geist",sans-serif}.cl .co{display:block;font-size:12px;color:var(--mut)}
.cl .sp{position:relative;display:block;height:4px;margin-top:7px;border-radius:2px;background:rgba(20,20,20,.1);overflow:hidden}.cl .sp i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:var(--ink);transition:width .5s cubic-bezier(.2,.8,.2,1)}.cl .sp i.me{background:var(--kb)}
.bk{all:unset;cursor:pointer;box-sizing:border-box;min-width:60px;padding:9px 8px;border-radius:12px;background:var(--ink);color:#EFEDE6;text-align:center;font:600 12px/1 "Geist",sans-serif;transition:background .25s,color .25s}
.bk.wl{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.2px var(--line)}
.bk.ok{background:var(--kb);color:#fff}
.bk.held{background:var(--kb2);color:var(--kb)}
/* pass */
.pass{display:grid;justify-items:center;text-align:center;padding-top:6px}
.pass .who{font:500 12px/1 "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.ring{position:relative;width:176px;height:176px;margin:16px 0 14px;border-radius:50%;display:grid;place-items:center;cursor:pointer;touch-action:none}
.ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.ring circle{fill:none;stroke-width:8}.ring .bkr{stroke:rgba(20,20,20,.08)}.ring .fg{stroke:var(--kb);stroke-linecap:round;stroke-dasharray:518;stroke-dashoffset:518;opacity:0}
.ring .in{display:grid;justify-items:center;gap:6px;width:138px;height:138px;border-radius:50%;background:var(--card);place-content:center;box-shadow:0 18px 30px -18px rgba(20,20,20,.35);transition:background .4s,color .4s}
.ring .in b{font:800 22px/1 "Big Shoulders Display",sans-serif;text-transform:uppercase}
.ring .in small{font-size:12px;color:var(--mut);transition:color .4s}
.ring.done .in{background:var(--kb);color:#fff}.ring.done .in small{color:rgba(255,255,255,.8)}
.door{font:600 13px/1.3 "Geist",sans-serif;min-height:34px}
.streak{display:flex;gap:4px;justify-content:center;margin-top:8px}.streak i{width:9px;height:9px;border-radius:2px;background:rgba(20,20,20,.12)}.streak i.f{background:var(--ink)}.streak i.now{background:var(--kb)}
.sk{margin-top:8px;font-size:12px;color:var(--mut)}
/* lift */
.lt{display:flex;justify-content:space-between;align-items:baseline}
.lt .pb{font:500 12px/1 "JetBrains Mono",monospace;color:var(--mut)}
.set{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:24px 1fr auto 22px;align-items:center;gap:8px;width:100%;padding:9px 10px;margin-bottom:5px;border-radius:12px;background:var(--card);transition:background .3s}
.set .n{font:500 12px/1 "JetBrains Mono",monospace;color:var(--mut)}
.set .w{font:800 20px/1 "Big Shoulders Display",sans-serif}.set .w small{font:500 12px/1 "Geist",sans-serif;color:var(--mut);margin-left:3px}
.set .r{font-size:12px;color:var(--mut)}
.set .c{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--line);position:relative;transition:background .25s,box-shadow .25s}
.set .c::after{content:"";position:absolute;left:7px;top:4px;width:4px;height:8px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg) scale(.3);opacity:0;transition:opacity .2s,transform .35s cubic-bezier(.3,1.6,.5,1)}
.set.dn .c{background:var(--ink);box-shadow:none}.set.dn .c::after{opacity:1;transform:rotate(45deg) scale(1)}
.set.pr{background:var(--kb);color:#fff}.set.pr .n,.set.pr .r,.set.pr .w small{color:rgba(255,255,255,.75)}.set.pr .c{background:#fff}.set.pr .c::after{border-color:var(--kb)}
.rest{display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--ink);color:#EFEDE6;font-size:12px;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s}
.rest.on{opacity:1;transform:none}.rest b{font:500 13px/1 "JetBrains Mono",monospace}
.nb2{display:grid;grid-template-columns:40px 1fr;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:var(--card)}.nb2 .tm{font:800 20px/.9 "Big Shoulders Display",sans-serif}.nb2 .tm small{display:block;margin-top:3px;font:500 12px/1 "JetBrains Mono",monospace;color:var(--mut)}.nb2 b{display:block;font:600 13px/1.2 "Geist",sans-serif}.nb2 small{display:block;font-size:12px;color:var(--mut)}
.nx{display:grid;gap:5px}.nx{grid-template-columns:1fr 1fr}.nx span{display:block;padding:10px 12px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line)}.nx b{display:block;font:600 13px/1.2 "Geist",sans-serif}.nx small{display:block;margin-top:5px;font:500 12px/1.3 "Geist",sans-serif;color:var(--mut);white-space:nowrap}
.prb{position:absolute;z-index:7;left:12px;right:12px;top:40px;padding:12px 14px;border-radius:14px;background:var(--kb);color:#fff;box-shadow:0 18px 30px -14px rgba(42,59,255,.6);opacity:0;visibility:hidden;transform:translateY(-24px);transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s,visibility 0s .5s}
.prb.on{opacity:1;visibility:visible;transform:none;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s}
.prb small{display:block;font:500 12px/1 "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;opacity:.8}
.prb b{display:block;margin-top:5px;font:800 24px/1 "Big Shoulders Display",sans-serif;text-transform:uppercase}
/* you */
.hm{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;padding:12px;border-radius:14px;background:var(--card)}
.hm i{aspect-ratio:1;border-radius:3px;background:rgba(20,20,20,.08)}
.hm i.l1{background:#B9BFFF}.hm i.l2{background:#7A86FF}.hm i.l3{background:var(--kb)}
.st{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.st div{padding:10px;border-radius:12px;background:var(--card)}
.st b{display:block;font:800 24px/1 "Big Shoulders Display",sans-serif}.st small{display:block;margin-top:4px;font-size:12px;color:var(--mut)}
.yt{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:12px;width:100%;margin-top:8px;padding:8px 14px 8px 8px;border-radius:14px;background:var(--ink);color:#EFEDE6}
.yt img{display:block;width:44px;height:78px;border-radius:6px;object-fit:cover}
.yt b{display:block;font:800 18px/1 "Big Shoulders Display",sans-serif;text-transform:uppercase}
.yt small{display:block;margin-top:5px;font-size:12px;line-height:1.3;color:rgba(239,237,230,.7)}
.yt svg{width:16px;height:16px;fill:none;stroke:#8C96FF;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
/* your year */
.yr{position:absolute;z-index:9;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:40px 16px 14px;background:rgba(20,20,20,.82);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
.yr.on{opacity:1;visibility:visible;transition:opacity .5s}
.yr canvas{display:block;width:212px;height:377px;border-radius:14px;box-shadow:0 24px 44px -18px rgba(0,0,0,.8);transform:translateY(26px) scale(.94);opacity:0;transition:transform .8s cubic-bezier(.2,.8,.2,1) .08s,opacity .6s ease .08s}
.yr.on canvas{transform:none;opacity:1}
.yr .ya{display:grid;grid-template-columns:1fr 84px;gap:8px;width:212px;opacity:0;transition:opacity .5s ease .45s}
.yr.on .ya{opacity:1}
.yr .ys{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;border-radius:12px;background:var(--kb);color:#fff;font:600 13px/1 "Geist",sans-serif;padding:13px 0}
.yr .yx{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(239,237,230,.3);color:#EFEDE6;font:600 13px/1 "Geist",sans-serif;padding:13px 0}
.toast{position:absolute;z-index:11;left:50%;top:40px;transform:translate(-50%,-20px);padding:9px 12px;border-radius:12px;background:var(--ink);color:#EFEDE6;font:600 12px/1.2 "Geist",sans-serif;white-space:nowrap;opacity:0;transition:opacity .3s,transform .3s;pointer-events:none}
.toast.on{opacity:1;transform:translate(-50%,0)}
.tap{position:absolute;z-index:12;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(42,59,255,.25);box-shadow:0 0 0 2px rgba(42,59,255,.55);pointer-events:none;opacity:0;transform:scale(.4);transition:left .5s cubic-bezier(.4,0,.2,1),top .5s cubic-bezier(.4,0,.2,1),opacity .25s,transform .25s}
.tap.on{opacity:1;transform:scale(1)}.tap.pr{transform:scale(.7)}
@media (prefers-reduced-motion:reduce){.vw,.prb,.rest{transition:none}}
`;

const YR_HREF = 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800;900&family=Geist:wght@500;600&family=JetBrains+Mono:wght@500&display=swap';
function yrFonts(){
  if (!document.querySelector('link[data-yr="ferro"]')){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = YR_HREF; l.dataset.yr = 'ferro'; document.head.appendChild(l); }
  return Promise.all(['900 100px "Big Shoulders Display"', '800 100px "Big Shoulders Display"', '500 62px "Geist"', '600 62px "Geist"', '500 62px "JetBrains Mono"'].map(f => document.fonts.load(f).catch(() => {})));
}
/* the year as a barcode: one bar a week, chalk paper, one blue */
function drawFerroYear(cv, brand){
  const W = 1080, H = 1920, M = 84, c = cv.getContext('2d'), IW = W - 2 * M;
  cv.width = W; cv.height = H;
  const big = (w, px) => { c.font = `${w} ${px}px "Big Shoulders Display"`; };
  const geist = (w, px) => { c.font = `${w} ${px}px "Geist"`; };
  const mono = px => { c.font = `500 ${px}px "JetBrains Mono"`; };
  const track = (t, x, y, sp, right) => { const tw = c.measureText(t).width + sp * (t.length - 1); let px = right ? x - tw : x; [...t].forEach(ch => { c.fillText(ch, px, y); px += c.measureText(ch).width + sp; }); };
  const KB = '#2A3BFF', INK = '#141414', MUT = '#6B6A64';
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.fillStyle = '#EFEDE6'; c.fillRect(0, 0, W, H);

  /* masthead */
  big(900, 92); c.fillStyle = INK;
  const name = brand ? brand.toUpperCase() : 'FERRO';
  let np = 92; while (c.measureText(name).width > IW - 240 && np > 62) { np -= 2; big(900, np); }
  c.fillText(name, M, 186);
  mono(62); c.fillStyle = MUT; track(String(YEAR), W - M, 184, 6, true);
  c.fillStyle = INK; c.fillRect(M, 232, IW, 6);

  /* the count, as big as the page allows, with its word running up the edge */
  const n = String(YR.sessions); let px = 700; big(900, px); let m = c.measureText(n);
  while (m.actualBoundingBoxAscent > 470 || m.actualBoundingBoxRight + m.actualBoundingBoxLeft > IW - 170) { px -= 5; big(900, px); m = c.measureText(n); }
  const NB = 300 + m.actualBoundingBoxAscent;
  c.fillStyle = KB; c.fillText(n, M + m.actualBoundingBoxLeft, NB);
  big(800, 140); let lp = 140; while (c.measureText('SESSIONS.').width > m.actualBoundingBoxAscent && lp > 80) { lp -= 2; big(800, lp); }
  const lw = c.measureText('SESSIONS.').width;
  c.save(); c.translate(W - M, NB); c.rotate(-Math.PI / 2); c.fillStyle = INK; c.fillText('SESSIONS.', (m.actualBoundingBoxAscent - lw), 0); c.restore();

  /* the barcode: fifty-two weeks, the streak in blue */
  const BT = NB + 96, BH = 300, pitch = IW / WEEKS.length, bw = pitch * .66, mx = Math.max(...WEEKS);
  const sEnd = WEEKS.length, sStart = sEnd - YR.streak;
  WEEKS.forEach((v, i) => { const h = Math.max(10, BH * v / mx); c.fillStyle = i >= sStart ? KB : INK; c.fillRect(M + i * pitch + (pitch - bw) / 2, BT + BH - h, bw, h); });
  mono(62); c.fillStyle = MUT;
  ['J','F','M','A','M','J','J','A','S','O','N','D'].forEach((l, i) => { const x = M + (i + .5) * IW / 12; c.textAlign = 'center'; c.fillText(l, x, BT + BH + 82); });
  c.textAlign = 'left';

  /* three numbers */
  const cols = [[YR.streak, 'week', 'streak', KB], [YR.prs, 'PRs', 'set', INK], [YR.squat, 'lb', 'squat', INK]];
  const CT = BT + BH + 300, cw = IW / 3;
  cols.forEach(([v, a, b, col], i) => {
    const x = M + i * cw;
    big(900, 170); c.fillStyle = col; c.fillText(String(v), x, CT);
    geist(500, 62); c.fillStyle = MUT; c.fillText(a, x, CT + 82); c.fillText(b, x, CT + 152);
  });

  /* signed */
  c.fillStyle = INK; c.fillRect(M, H - 190, IW, 4);
  mono(62); c.fillStyle = INK; track(WHO.toUpperCase(), M, H - 96, 4);
  c.fillStyle = MUT; track(YR.crew.toUpperCase(), W - M, H - 96, 4, true);
}

class FeApp extends HTMLElement {
  connectedCallback(){
    if (this._r) return;
    const r = this._r = this.attachShadow({mode:'open'});
    const esc = x => String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
    this.brand = this.getAttribute('brand');
    const by = this.brand ? `<span class="by">${esc(this.brand)}</span>` : '';
    const hd = `<div class="hd"><span class="br">${MARK}Ferro</span>${by}</div>`;
    r.innerHTML = `<style>${CSS}</style><div class="ph" role="group" aria-label="Ferro${this.brand ? ', the ' + esc(this.brand) + ' app' : ''}"><div class="sc">
      <div class="sb">${SB}</div>
      <section class="vw" data-v="cls">${hd}<h3>Pick your <em>hour.</em></h3><div class="days"></div><div class="list"></div></section>
      <section class="vw" data-v="pass">${hd}<div class="pass"><span class="who">${esc(WHO)} · Member</span><div class="ring" role="button" aria-label="Hold to check in"><svg viewBox="0 0 176 176"><circle class="bkr" cx="88" cy="88" r="82.5"/><circle class="fg" cx="88" cy="88" r="82.5"/></svg><div class="in"><b>Hold</b><small>to check in</small></div></div><div class="door">Front door, 5:52 AM</div><div class="streak"></div><div class="sk">13 weeks in a row. This one makes 14.</div></div><div class="cap">Booked next</div><div class="nb2"><span class="tm">5:30<small>PM</small></span><span><b>Engine</b><small>Coach Rae, studio 2</small></span></div></section>
      <section class="vw" data-v="lift">${hd}<div class="lt"><h3>Back <em>squat</em></h3><span class="pb">Best ${BEST} lb</span></div><div class="sets"></div><div class="rest"><span>Rest</span><b>1:30</b></div><div class="cap">Up next</div><div class="nx"><span><b>RDL</b><small>3 \u00d7 8, 185 lb</small></span><span><b>Sled push</b><small>4 \u00d7 20 yd</small></span></div></section>
      <section class="vw" data-v="you">${hd}<h3>Your <em>${YEAR}</em></h3><div class="cap">Last 12 weeks</div><div class="hm"></div><div class="st"><div><b>${YR.sessions}</b><small>Sessions</small></div><div><b>${YR.streak}</b><small>Streak</small></div><div><b>${YR.prs}</b><small>PRs</small></div></div>
        <button class="yt"><img alt=""><span><b>Your ${YEAR}</b><small>${YR.sessions} sessions. Share your year.</small></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button></section>
      <div class="prb"><small>New PR</small><b>Back squat, 245 lb</b></div>
      <div class="yr" aria-hidden="true"><canvas role="img" aria-label="Your ${YEAR} with Ferro"></canvas><div class="ya"><button class="ys">Share</button><button class="yx">Close</button></div></div>
      <div class="toast"></div>
      <nav class="tb"><button data-t="cls">${ICON.cls}Classes</button><button data-t="pass">${ICON.pass}Pass</button><button data-t="lift">${ICON.lift}Lift</button><button data-t="you">${ICON.you}You</button></nav>
      <div class="tap"></div>
    </div></div>`;
    this.$ = s => r.querySelector(s); this.$$ = s => [...r.querySelectorAll(s)];
    this.timers = []; this.demo = this.hasAttribute('demo') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.$$('.tb button').forEach(b => b.addEventListener('click', () => this.show(b.dataset.t)));
    this.$('.sc').addEventListener('pointerdown', e => { if (e.isTrusted && this.demo) this.stopDemo(); }, true);
    this.buildDays(); this.buildClasses(); this.buildPass(); this.buildLift(); this.buildYou(); this.yearInit();
    this.show('cls');
    if (this.demo && 'IntersectionObserver' in window){
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); this.later(() => this.runDemo(), 900); } }, {threshold:.4});
      io.observe(this);
    }
    /* soft taps, only after a real touch, quiet when the page is muted or in a preview */
    let AX = null;
    const blip = (f, g, d) => { if (window.__jbMuted || window.__PV) return; try { AX = AX || new (window.AudioContext || window.webkitAudioContext)(); if (AX.state === 'suspended') AX.resume(); const t = AX.currentTime, o = AX.createOscillator(), v = AX.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .004); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(AX.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} };
    r.addEventListener('click', e => { if (e.isTrusted && e.target.closest && e.target.closest('button')) blip(1050, .03, .05); });
  }
  disconnectedCallback(){ this.clearAll(); }
  later(f, ms){ const t = setTimeout(f, ms); this.timers.push(t); return t; }
  clearAll(){ this.timers.forEach(clearTimeout); this.timers = []; cancelAnimationFrame(this._raf); clearInterval(this._iv); }
  show(v){ this.$$('.vw').forEach(s => s.classList.toggle('on', s.dataset.v === v)); this.$$('.tb button').forEach(b => b.classList.toggle('on', b.dataset.t === v)); this.view = v; }
  toast(m){ const t = this.$('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.remove('on'), 2000); }

  /* ---------- Classes ---------- */
  buildDays(){
    const D = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], out = [];
    for (let d = new Date(), i = 0; i < 5; i++, d.setDate(d.getDate() + 1)) out.push(`<span class="${i ? '' : 'on'}">${i ? D[d.getDay()] : 'Today'}<b>${d.getDate()}</b></span>`);
    this.$('.days').innerHTML = out.join('');
  }
  buildClasses(){
    const L = this.$('.list'); this.book = this.book || {};
    L.innerHTML = CLASSES.map(k => {
      const st = this.book[k.k], full = k.in >= k.cap;
      const ticks = `<i class="${st === 'ok' ? 'me' : ''}" style="width:${Math.min(100, (k.in + (st === 'ok' && !full ? 1 : 0)) / k.cap * 100)}%"></i>`;
      const left = full ? (st === 'held' ? 'You are #1' : st === 'ok' ? 'You are in' : 'Full') : (st === 'ok' ? 'You are in' : (k.cap - k.in) + ' left');
      const lab = st === 'ok' ? 'Booked' : st === 'held' ? 'Held #1' : full ? 'Waitlist' : 'Book';
      return `<div class="cl" data-k="${k.k}"><span class="tm">${k.t}<small>${k.a}</small></span><span><b>${k.n}</b><span class="co">${k.c}</span><span class="co">${left}</span><span class="sp">${ticks}</span></span><button class="bk${st === 'ok' ? ' ok' : st === 'held' ? ' held' : full ? ' wl' : ''}">${lab}</button></div>`;
    }).join('');
    L.querySelectorAll('.cl').forEach(row => row.querySelector('.bk').addEventListener('click', () => {
      const k = CLASSES.find(x => x.k === row.dataset.k), full = k.in >= k.cap;
      if (this.book[k.k]) { delete this.book[k.k]; this.buildClasses(); this.toast('Spot released for someone else.'); return; }
      this.book[k.k] = full ? 'held' : 'ok'; this.buildClasses();
      this.toast(full ? 'You are #1. We move you in and text you.' : 'Booked. It is on your calendar.');
      if (full) this.later(() => { if (this.book[k.k] === 'held') { this.book[k.k] = 'ok'; k.in = k.cap; this.buildClasses(); this.toast('A spot opened. You are in ' + k.n + '.'); } }, 5200);
    }));
  }

  /* ---------- Pass ---------- */
  buildPass(){
    this.$('.streak').innerHTML = Array.from({length:14}, (_, i) => `<i class="${i < 13 ? 'f' : ''}"></i>`).join('');
    const ring = this.$('.ring'), fg = this.$('.ring .fg'), L = 518;
    let t0 = 0, held = false;
    const tick = now => { if (!held) return; const f = Math.min(1, (now - t0) / 900); fg.style.strokeDashoffset = L * (1 - f); fg.style.opacity = 1; if (f >= 1) { held = false; this.checkIn(); } else this._raf = requestAnimationFrame(tick); };
    this.hold = on => { if (ring.classList.contains('done')) return; held = on; if (on) { t0 = performance.now(); this._raf = requestAnimationFrame(tick); } else { fg.style.strokeDashoffset = L; fg.style.opacity = 0; } };
    ring.addEventListener('pointerdown', e => { e.preventDefault(); this.hold(true); });
    ['pointerup','pointerleave','pointercancel'].forEach(ev => ring.addEventListener(ev, () => { if (held) this.hold(false); }));
  }
  checkIn(){
    const ring = this.$('.ring'); ring.classList.add('done'); this.$('.ring .fg').style.strokeDashoffset = 0; this.$('.ring .fg').style.opacity = 1;
    ring.querySelector('b').textContent = 'You are in'; ring.querySelector('small').textContent = 'Door open';
    this.$('.door').textContent = 'Front door unlocked.';
    const s = this.$$('.streak i'); s[13].classList.add('now');
    this.$('.sk').textContent = '14 weeks in a row.';
  }
  resetPass(){
    const ring = this.$('.ring'); ring.classList.remove('done'); this.$('.ring .fg').style.strokeDashoffset = 518; this.$('.ring .fg').style.opacity = 0;
    ring.querySelector('b').textContent = 'Hold'; ring.querySelector('small').textContent = 'to check in';
    this.$('.door').textContent = 'Front door, 5:52 AM'; this.$$('.streak i')[13].classList.remove('now');
    this.$('.sk').textContent = '13 weeks in a row. This one makes 14.';
  }

  /* ---------- Lift ---------- */
  buildLift(){
    this.done = new Set();
    this.$('.sets').innerHTML = SETS.map(([w, n], i) => `<button class="set" data-i="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="w">${w}<small>lb</small></span><span class="r">\u00d7 ${n}</span><span class="c"></span></button>`).join('');
    this.$$('.set').forEach(b => b.addEventListener('click', () => this.logSet(+b.dataset.i)));
  }
  logSet(i){
    const b = this.$$('.set')[i]; if (this.done.has(i)) return; this.done.add(i); b.classList.add('dn');
    if (SETS[i][0] > BEST) { b.classList.add('pr'); const p = this.$('.prb'); p.classList.add('on'); this.later(() => p.classList.remove('on'), 2600); this.$('.pb').textContent = 'Best ' + SETS[i][0] + ' lb'; }
    const rest = this.$('.rest'); let s = 90; rest.classList.add('on'); rest.querySelector('b').textContent = '1:30';
    clearInterval(this._iv); this._iv = setInterval(() => { s--; rest.querySelector('b').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s <= 0) { clearInterval(this._iv); rest.classList.remove('on'); } }, this.demo ? 60 : 1000);
  }

  /* ---------- You ---------- */
  buildYou(){
    const last = WEEKS.slice(-12);
    let cells = '';
    for (let d = 0; d < 7; d++) last.forEach((v, w) => { const on = ((d * 5 + w * 3) % 7) < v; cells += `<i class="${on ? (v >= 5 ? 'l3' : v >= 4 ? 'l2' : 'l1') : ''}"></i>`; });
    this.$('.hm').innerHTML = cells;
    this.$('.yt').addEventListener('click', () => this.openYear());
  }

  /* ---------- Your year ---------- */
  yearInit(){
    this._touch = matchMedia('(pointer:coarse)').matches;
    this.$('.ys').textContent = this._touch ? 'Share' : 'Download';
    this.$('.ys').addEventListener('click', () => this.shareYear());
    this.$('.yx').addEventListener('click', () => this.closeYear());
    const cv = this.$('.yr canvas');
    this._yp = yrFonts().then(() => new Promise(res => { drawFerroYear(cv, this.brand); this.$('.yt img').src = cv.toDataURL('image/jpeg', .7); cv.toBlob(b => { this._yf = b && new File([b], 'my-' + YEAR + '-with-ferro.png', {type:'image/png'}); res(); }, 'image/png'); }));
  }
  openYear(){ return this._yp.then(() => { const y = this.$('.yr'); y.classList.add('on'); y.setAttribute('aria-hidden', 'false'); }); }
  closeYear(){ const y = this.$('.yr'); y.classList.remove('on'); y.setAttribute('aria-hidden', 'true'); }
  shareYear(){
    const f = this._yf, title = 'My ' + YEAR + ' with ' + (this.brand || 'Ferro');
    if (this._touch && f && navigator.canShare && navigator.canShare({files:[f]})) { navigator.share({files:[f], title}).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = f ? URL.createObjectURL(f) : this.$('.yr canvas').toDataURL('image/png'); a.download = 'my-' + YEAR + '-with-ferro.png'; document.body.appendChild(a); a.click(); a.remove();
    this.toast('Saved. Post it anywhere.');
  }

  /* ---------- Demo ---------- */
  tapAt(sel, cb, hold){
    const el = typeof sel === 'string' ? this.$(sel) : sel; if (!el){ cb && cb(); return; }
    const tap = this.$('.tap'), sc = this.$('.sc').getBoundingClientRect();
    this.later(() => { const b = el.getBoundingClientRect(); tap.style.left = (b.left - sc.left + b.width / 2) + 'px'; tap.style.top = (b.top - sc.top + b.height / 2) + 'px'; tap.classList.add('on'); }, 250);
    this.later(() => { tap.classList.add('pr'); if (hold) this.hold(true); else el.click(); this.later(() => { tap.classList.remove('pr', 'on'); cb && cb(); }, hold ? 1150 : 300); }, 850);
  }
  runDemo(){
    if (!this.demo) return;
    const go = (f, ms) => this.later(() => { if (this.demo) f(); }, ms);
    const steps = [
      () => this.tapAt('.cl[data-k="eng"] .bk', nx),
      () => this.tapAt('.tb [data-t="pass"]', nx),
      () => this.tapAt('.ring', () => go(nx, 900), true),
      () => this.tapAt('.tb [data-t="lift"]', nx),
      ...SETS.map((_, i) => () => this.tapAt(this.$$('.set')[i], () => go(nx, i === SETS.length - 1 ? 1900 : 150))),
      () => this.tapAt('.tb [data-t="you"]', nx),
      () => this.tapAt('.yt', () => go(nx, 4400)),
      () => { this.closeYear(); go(() => this.restart(), 600); }
    ];
    let k = 0; const nx = () => { if (this.demo && k < steps.length) go(steps[k++], 500); };
    nx();
  }
  restart(){
    this.clearAll(); this.book = {}; CLASSES.forEach(k => { if (k.k === 'ride') k.in = 20; }); this.buildClasses(); this.resetPass(); this.buildLift();
    this.$('.pb').textContent = 'Best ' + BEST + ' lb'; this.$('.rest').classList.remove('on'); this.show('cls'); this.later(() => this.runDemo(), 900);
  }
  stopDemo(){ this.demo = false; this.timers.forEach(clearTimeout); this.timers = []; this.$('.tap').classList.remove('on', 'pr'); }
}
customElements.define('fe-app', FeApp);
})();
