/* Gone, a junk removal app (shown with a business's name only on its own site, via brand): a playable phone. Tap what's going and the price locks, watch the truck come to you on the map,
   follow the crew, then slide the space from before to after and see where every piece went.
   <jb-app demo brand="Junk Buddiez"> plays itself until someone touches the phone. */
(() => {
if (customElements.get('jb-app')) return;

const ITEMS = [
  {k:'couch', n:'Couch', p:85, v:2}, {k:'mattress', n:'Mattress', p:65, v:2}, {k:'cabinets', n:'Old cabinets', p:110, v:3},
  {k:'boxes', n:'Boxes', p:40, v:1}, {k:'debris', n:'Reno debris', p:150, v:3}, {k:'fridge', n:'Fridge', p:90, v:2}
];
const FATE = {couch:'Donated', mattress:'Recycled', cabinets:'Donated', boxes:'Recycled', debris:'Disposed', fridge:'Recycled'};
const STAGES = ['Walkaround', 'Price check', 'Loading', 'Sweep'];

const GARAGE_BEFORE = `<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="600" height="500" fill="#D9C7E3"/><path d="M0 330h600v170H0z" fill="#C4ADD1"/><path d="M60 330V70h480v260" fill="none" stroke="#B49BC3" stroke-width="8"/><g stroke="#B49BC3" stroke-width="3"><path d="M60 120h480M60 170h480M60 220h480M60 270h480"/></g><rect x="70" y="150" width="120" height="250" rx="10" fill="#4B2A5C" transform="rotate(-8 130 275)"/><rect x="170" y="270" width="110" height="80" rx="6" fill="#FFC83D"/><rect x="190" y="210" width="80" height="62" rx="6" fill="#FFD76E"/><rect x="200" y="160" width="62" height="52" rx="6" fill="#FFC83D"/><path d="M280 300c0-24 18-36 40-36h150c22 0 40 12 40 36v70H280z" fill="#FF5A1F"/><rect x="270" y="330" width="250" height="56" rx="14" fill="#E24A12"/><rect x="262" y="300" width="36" height="86" rx="14" fill="#C93E0D"/><rect x="494" y="300" width="36" height="86" rx="14" fill="#C93E0D"/><g transform="translate(330 140) rotate(14)"><rect width="170" height="34" rx="6" fill="#B08A5A"/><rect y="40" width="150" height="30" rx="6" fill="#9C7646"/></g><path d="M80 430l40-30 30 26 40-36 30 34 60-22 20 28 80-30 30 30 60-16 40 22" fill="none" stroke="#2A0E37" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><g fill="#7C6488"><circle cx="140" cy="452" r="9"/><circle cx="300" cy="460" r="12"/><circle cx="420" cy="448" r="8"/><circle cx="520" cy="462" r="10"/></g></svg>`;
const GARAGE_AFTER = `<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="600" height="500" fill="#F3E9F8"/><path d="M0 330h600v170H0z" fill="#E6D6EE"/><path d="M60 330V70h480v260" fill="none" stroke="#D2BEDD" stroke-width="8"/><g stroke="#D2BEDD" stroke-width="3"><path d="M60 120h480M60 170h480M60 220h480M60 270h480"/></g><ellipse cx="300" cy="420" rx="220" ry="26" fill="#FFFCF7" opacity=".7"/><g transform="translate(470 210) rotate(10)"><rect x="-4" y="0" width="8" height="190" rx="4" fill="#4B2A5C"/><path d="M-30 186h60l10 34h-80z" fill="#FF5A1F"/></g><g fill="#FF5A1F"><path d="M180 382l6-14 6 14 14 6-14 6-6 14-6-14-14-6z"/><path d="M330 360l4-10 4 10 10 4-10 4-4 10-4-10-10-4z"/></g></svg>`;

const TRUCK = `<svg viewBox="0 0 46 34" aria-hidden="true"><rect x="1" y="6" width="27" height="19" rx="3" fill="#FF5A1F"/><path d="M28 12h9l7 7v6H28z" fill="#FFFCF7"/><circle cx="10" cy="28" r="5" fill="#2A0E37" stroke="#FFFCF7" stroke-width="2"/><circle cx="36" cy="28" r="5" fill="#2A0E37" stroke="#FFFCF7" stroke-width="2"/></svg>`;

/* a small piece of town: blocks, a canal, the route from the yard to your door, then on to the drop-offs */
const ROUTE = [[34,318],[34,250],[96,250],[96,176],[176,176],[176,104],[204,104]];
const MAP = (id) => `<svg class="map" viewBox="0 0 240 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<rect width="240" height="360" fill="#3A1A49"/>
<path d="M0 214 Q70 200 120 222 T240 206 L240 226 Q180 240 120 242 T0 234 Z" fill="#2F6F86" opacity=".55"/>
<g fill="#45245A">${[[8,8,60,80],[80,8,80,80],[172,8,60,80],[8,104,60,62],[110,120,54,46],[192,120,40,46],[8,262,18,90],[46,262,40,90],[108,262,124,90],[190,8,42,80]].map(b=>`<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="4"/>`).join('')}</g>
<g stroke="#5C3A70" stroke-width="10" fill="none" stroke-linecap="round"><path d="M34 360V96M96 360V96M176 360V96M0 96H240M0 176H240M0 250H240M204 96V20"/></g>
<path id="rt${id}" d="M${ROUTE.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#FF5A1F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 0"/>
<g class="home" transform="translate(204 104)"><circle r="14" fill="#FF5A1F" opacity=".22"/><circle r="7" fill="#FFFCF7"/><circle r="3.2" fill="#FF5A1F"/></g>
<g class="drops" opacity="0"><g transform="translate(220 300)"><circle r="6" fill="#7FE0B0"/></g><g transform="translate(16 40)"><circle r="6" fill="#FFC83D"/></g><g transform="translate(130 330)"><circle r="6" fill="#B49BC3"/></g></g>
</svg>`;

const CSS = `
:host{display:block;text-align:left;--bg:#2A0E37;--bg2:#3A1A49;--card:#45245A;--ink:#FFFCF7;--mut:#CDB9D8;--line:rgba(255,252,247,.14);--or:#FF5A1F;--sun:#FFC83D;--ok:#7FE0B0;font-family:"Figtree",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
*,*::before,*::after{box-sizing:border-box}
.ph{position:relative;width:256px;height:536px;margin:0 auto;border-radius:40px;background:#17081F;padding:6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 0 0 1px rgba(0,0,0,.4),0 40px 70px -26px rgba(0,0,0,.7)}
.ph::before,.ph::after{content:"";position:absolute;width:3px;border-radius:2px;background:#17081F}
.ph::before{left:-3px;top:96px;height:34px;box-shadow:0 46px 0 #17081F}.ph::after{right:-3px;top:120px;height:56px}
.sc{position:relative;height:100%;border-radius:34px;overflow:hidden;background:var(--bg);color:var(--ink);user-select:none;-webkit-user-select:none}
.sb{position:absolute;z-index:9;left:0;right:0;top:0;height:32px;display:flex;align-items:center;justify-content:space-between;padding:3px 16px 0 22px;font:600 12px/1 "Figtree",sans-serif}
.sb .di{position:absolute;left:50%;top:9px;width:62px;height:18px;margin-left:-31px;border-radius:10px;background:#000}
.vw{position:absolute;inset:0;padding:42px 14px 16px;display:flex;flex-direction:column;gap:10px;opacity:0;transform:translateX(18px);transition:opacity .45s ease,transform .55s cubic-bezier(.2,.7,.2,1);pointer-events:none}
.vw.on{opacity:1;transform:none;pointer-events:auto}
.top{display:flex;align-items:center;justify-content:space-between}
.br{display:flex;align-items:center;gap:7px;font:900 13px/1 "Archivo","Arial Black",sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:.01em}
.br svg{width:24px}
.pill{font:600 12px/1 "Figtree",sans-serif;padding:6px 9px;border-radius:12px;background:var(--card);color:var(--mut)}
.pill.ok{background:rgba(127,224,176,.16);color:var(--ok)}
h3{margin:2px 0 0;font:900 24px/.92 "Archivo","Arial Black",sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:-.01em}
h3 em{font-style:normal;color:var(--or)}
.sub{margin:0;font-size:12.5px;line-height:1.35;color:var(--mut)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.it{appearance:none;border:1.5px solid var(--line);background:var(--bg2);color:var(--ink);border-radius:12px;padding:9px 8px;font:600 12.5px/1.1 "Figtree",sans-serif;text-align:left;cursor:pointer;display:flex;justify-content:space-between;align-items:center;transition:background .3s,border-color .3s}
.it span{color:var(--mut);font-weight:500;font-size:12px}
.it[aria-pressed="true"]{background:var(--or);border-color:var(--or)}
.it[aria-pressed="true"] span{color:var(--ink)}
.bed{display:flex;align-items:center;gap:9px;font-size:12px;color:var(--mut)}
.bed .m{flex:1;height:10px;border-radius:6px;background:var(--bg2);overflow:hidden}
.bed .m i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--sun),var(--or));transition:width .6s cubic-bezier(.2,.7,.2,1)}
.lock{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;padding:12px 12px 10px;border-radius:16px;background:var(--card)}
.lock small{display:block;font-size:12px;color:var(--mut)}
.lock b{font:900 34px/1 "Archivo",sans-serif;font-stretch:125%;font-variant-numeric:tabular-nums}
.lock .lk{font-size:12px;color:var(--ok);font-weight:600}
.cta{appearance:none;border:0;border-radius:12px;background:var(--or);color:var(--ink);font:700 14px/1 "Figtree",sans-serif;min-height:44px;width:100%;cursor:pointer;transition:transform .2s}
.cta:active{transform:scale(.98)}
.mapw{position:relative;flex:1;border-radius:18px;overflow:hidden;background:#3A1A49;min-height:0}
.map{position:absolute;inset:0;width:100%;height:100%}
.trk{position:absolute;left:0;top:0;width:34px;margin:-13px 0 0 -17px;filter:drop-shadow(0 4px 6px rgba(0,0,0,.45));transition:transform .2s linear}
.eta{position:absolute;left:10px;right:10px;bottom:10px;display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:rgba(42,14,55,.92);backdrop-filter:blur(6px)}
.av{width:34px;height:34px;border-radius:50%;background:var(--or);display:grid;place-items:center;font:900 15px/1 "Archivo",sans-serif;flex:none}
.eta b{display:block;font-size:13.5px}
.eta small{font-size:12px;color:var(--mut)}
.eta .mn{margin-left:auto;text-align:right;font:900 22px/1 "Archivo",sans-serif;font-stretch:125%;font-variant-numeric:tabular-nums}
.eta .mn small{display:block;font:500 12px/1.2 "Figtree",sans-serif}
.pic{position:relative;height:150px;border-radius:16px;overflow:hidden;flex:none}
.pic svg{position:absolute;inset:0;width:100%;height:100%}
.pic .lv{position:absolute;left:8px;top:8px;font:700 12px/1 "Figtree",sans-serif;padding:5px 8px;border-radius:12px;background:var(--bg);color:var(--ink);display:flex;align-items:center;gap:5px}
.pic .lv i{width:7px;height:7px;border-radius:50%;background:var(--or);animation:bl 1.2s ease infinite}
@keyframes bl{50%{opacity:.25}}
.stg{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.stg li{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid var(--line);font-size:13px;color:var(--mut)}
.stg li i{width:18px;height:18px;border-radius:50%;border:2px solid var(--line);flex:none;display:grid;place-items:center;transition:background .3s,border-color .3s}
.stg li.done{color:var(--ink)}.stg li.done i{background:var(--ok);border-color:var(--ok)}
.stg li.done i::after{content:"";width:6px;height:3px;border:2px solid var(--bg);border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
.stg li.now{color:var(--ink)}.stg li.now i{border-color:var(--or);border-top-color:transparent;animation:sp 1s linear infinite}
@keyframes sp{to{transform:rotate(360deg)}}
.stg li em{margin-left:auto;font-style:normal;font-size:12px;color:var(--ok)}
.ba{position:relative;height:170px;border-radius:16px;overflow:hidden;flex:none;touch-action:pan-y;--x:70%}
.ba svg{position:absolute;inset:0;width:100%;height:100%}
.ba>div{position:absolute;inset:0}
.ba .bf{clip-path:inset(0 calc(100% - var(--x)) 0 0)}
.ba .ln{position:absolute;top:0;bottom:0;left:var(--x);width:3px;margin-left:-1.5px;background:#fff}
.ba .kn{position:absolute;top:50%;left:var(--x);width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:var(--or);display:grid;place-items:center;box-shadow:0 6px 14px rgba(0,0,0,.35)}
.ba .tg{position:absolute;top:8px;font:700 12px/1 "Figtree",sans-serif;padding:5px 8px;border-radius:12px}
.ba .tb{left:8px;background:var(--bg);color:var(--ink)}.ba .ta{right:8px;background:#fff;color:var(--bg)}
.ba input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:ew-resize}
.went{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.went div{padding:8px 6px;border-radius:12px;background:var(--bg2);text-align:center}
.went b{display:block;font:900 20px/1 "Archivo",sans-serif;font-stretch:125%}
.went small{font-size:12px;color:var(--mut)}
.went .d b{color:var(--ok)}.went .r b{color:var(--sun)}.went .x b{color:#CDB9D8}
.paid{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--mut)}
.paid b{color:var(--ink);font-size:14px}
.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:auto}
.row3 button{appearance:none;border:1.5px solid var(--line);background:none;color:var(--ink);border-radius:12px;min-height:40px;font:700 12.5px/1 "Figtree",sans-serif;cursor:pointer}
.row3 button.pr{background:var(--or);border-color:var(--or)}
.toast{position:absolute;left:14px;right:14px;top:42px;z-index:8;padding:10px 12px;border-radius:14px;background:var(--ink);color:var(--bg);font:600 12.5px/1.3 "Figtree",sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.35);transform:translateY(-130%);opacity:0;transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .4s}
.toast.on{transform:none;opacity:1}
.toast .ab{display:flex;gap:6px;margin-top:8px}
.toast .ab button{flex:1;appearance:none;border:0;border-radius:12px;min-height:34px;font:700 12.5px/1 "Figtree",sans-serif;cursor:pointer;background:var(--or);color:var(--ink)}
.toast .ab button+button{background:#E6D6EE;color:var(--bg)}
button:focus-visible,input:focus-visible{outline:2px solid var(--sun);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.vw,.trk,.bed .m i,.toast{transition:none}.stg li.now i,.pic .lv i{animation:none}}

.yt{appearance:none;border:0;margin-top:auto;display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:12px;width:100%;height:92px;padding:8px 14px 8px 8px;border-radius:14px;background:var(--card);color:var(--ink);text-align:left;cursor:pointer;font:inherit}
.yt img{display:block;width:44px;height:76px;border-radius:6px;object-fit:cover;box-shadow:0 6px 14px -6px rgba(0,0,0,.6)}
.yt b{display:block;font:900 15px/1 "Archivo","Arial Black",sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:-.01em}
.yt small{display:block;margin-top:6px;font-size:12px;line-height:1.3;color:var(--mut)}
.yt svg{width:16px;height:16px;fill:none;stroke:var(--or);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.row3.yr3{margin-top:0}
.yr{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:40px 16px 14px;background:rgba(23,8,31,.84);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;pointer-events:none;transition:opacity .5s ease}
.yr.on{opacity:1;pointer-events:auto}
.yr canvas{display:block;width:212px;height:377px;border-radius:14px;box-shadow:0 0 0 1px rgba(255,252,247,.12),0 24px 44px -18px rgba(0,0,0,.8);transform:translateY(26px) scale(.94);opacity:0;transition:transform .8s cubic-bezier(.2,.8,.2,1) .08s,opacity .6s ease .08s}
.yr.on canvas{transform:none;opacity:1}
.yr .ya{display:grid;grid-template-columns:1fr 84px;gap:8px;width:212px;opacity:0;transition:opacity .5s ease .45s}
.yr.on .ya{opacity:1}
.yr .yx{appearance:none;border:1px solid var(--line);border-radius:12px;background:transparent;color:var(--ink);font:600 14px/1 "Figtree",sans-serif;min-height:44px;cursor:pointer}
`;


/* theme="lime" re-colours the app in lime and black; crew="..." and hours="..." swap the crew line and the hours pill. Defaults stay as they were. */
const LIME_MAP = {"#17081F": "#0B0C09", "#2A0E37": "#121410", "#3A1A49": "#1D2019", "#45245A": "#2A2E24", "#4B2A5C": "#2E3229", "#5C3A70": "#5B5E4C", "#7C6488": "#6C7263", "#B49BC3": "#A7AE8D", "#C4ADD1": "#BEC4A6", "#C93E0D": "#97A20F", "#CDB9D8": "#C6CBB5", "#D2BEDD": "#CCD1B6", "#D9C7E3": "#D5DABF", "#E24A12": "#B4C015", "#E6D6EE": "#E2E6CD", "#F3E9F8": "#EDF0DC", "#FF5A1F": "#D5E21F", "#FFC83D": "#E2C48E", "#FFD76E": "#EBD3A6", "#FFFCF7": "#FBFBF4"};
const LIME_CSS = `.yr{background:rgba(11,12,9,.84)}.cta,.it[aria-pressed="true"],.it[aria-pressed="true"] span,.av{color:#121410}`;
function skin(el, html){
  const th = el.getAttribute('theme'), crew = el.getAttribute('crew'), hrs = el.getAttribute('hours');
  if (th === 'lime'){
    html = html.replace(/#[0-9A-Fa-f]{6}\b/g, c => LIME_MAP[c.toUpperCase()] || c)
      .replace(/"Archivo","Arial Black"/g, '"Sofia Sans Condensed","Arial Narrow"').replace(/"Archivo"/g, '"Sofia Sans Condensed"')
      .replace(/"Figtree"/g, '"Onest"').replace(/font-stretch:125%;?/g, '').replace('</style>', LIME_CSS + '</style>');
  }
  if (crew){ const c = crew.replace(/[<&"]/g, ''); html = html.replace('<span class="av">A</span>', '<span class="av">' + c.replace(/^the /i, '').charAt(0).toUpperCase() + '</span>').replace('<b>Abdo and Luis</b>', '<b>' + c.charAt(0).toUpperCase() + c.slice(1) + '</b>'); }
  if (hrs) html = html.replace('<span class="pill">Daily 7 to 8</span>', '<span class="pill">' + hrs.replace(/[<&"]/g, '') + '</span>');
  return html;
}
function crewOf(el){ const c = el.getAttribute('crew'); return c ? c.replace(/[<&"]/g, '') : 'Abdo'; }


/* ---------- Your year: a poster of everything that left, made to be shared ---------- */
const YEAR = 2026;
const YR = {lbs:3420, pickups:4, donated:11, recycled:23, disposed:6, who:'Dana A.'};
const YR_FONTS = {
  base:{d:'Archivo', b:'Figtree', m:'Martian Mono', x:true, href:'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,500..900&family=Figtree:wght@500;600;700&family=Martian+Mono:wght@500&display=swap'},
  lime:{d:'Sofia Sans Condensed', b:'Onest', m:'Space Mono', x:false, href:'https://fonts.googleapis.com/css2?family=Sofia+Sans+Condensed:wght@800;900&family=Onest:wght@500;600;700&family=Space+Mono:wght@700&display=swap'}
};
function yrFonts(F){
  if (!document.querySelector('link[data-yr="' + F.d + '"]')){ const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = F.href; l.dataset.yr = F.d; document.head.appendChild(l); }
  const st = F.x ? 'ultra-expanded ' : '';
  return Promise.all([`900 ${st}100px "${F.d}"`, `600 64px "${F.b}"`, `700 64px "${F.b}"`, `500 62px "${F.m}"`, `700 62px "${F.m}"`].map(f => document.fonts.load(f).catch(() => {}))).catch(() => {});
}
function drawGoneYear(cv, P, F, brand){
  const W = 1080, H = 1920, M = 84, c = cv.getContext('2d');
  cv.width = W; cv.height = H;
  const st = v => { if ('fontStretch' in c) c.fontStretch = v; };
  const disp = px => { c.font = `900 ${px}px "${F.d}"`; st(F.x ? 'ultra-expanded' : 'normal'); };
  const body = (w, px) => { c.font = `${w} ${px}px "${F.b}"`; st('normal'); };
  const mono = px => { c.font = `${F.m === 'Space Mono' ? 700 : 500} ${px}px "${F.m}"`; st('normal'); };
  const tw = (t, sp) => c.measureText(t).width + sp * (t.length - 1);
  const track = (t, x, y, sp, right) => { let px = right ? x - tw(t, sp) : x; [...t].forEach(ch => { c.fillText(ch, px, y); px += c.measureText(ch).width + sp; }); };
  const ink = t => { const m = c.measureText(t); return m.actualBoundingBoxLeft + m.actualBoundingBoxRight; };
  const fit = (t, maxW, start) => { let px = start; disp(px); while (ink(t) > maxW && px > 40) { px -= 2; disp(px); } return px; };
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  const IW = W - 2 * M;

  c.fillStyle = P.bg; c.fillRect(0, 0, W, H);

  /* the stack: how much, and where it went */
  const num = YR.lbs.toLocaleString('en-US');
  /* three lines where the type is wide, two where it runs condensed: whichever fills the slab without overrunning it */
  const plan = ls => { const sz = ls.map(t => fit(t, IW, 520)); let y = 282; const bs = []; ls.forEach((t, i) => { disp(sz[i]); const m = c.measureText(t); y += m.actualBoundingBoxAscent; bs.push(y); y += Math.max(m.actualBoundingBoxDescent, 0) + 26; }); return {ls, sz, bs}; };
  let L = plan([num, 'LBS.', 'GONE.']);
  if (L.bs[2] > 960) L = plan([num, 'LBS. GONE.']);
  if (L.bs[L.bs.length - 1] > 960) { const k = (960 - 282) / (L.bs[L.bs.length - 1] - 282); L.sz = L.sz.map(z => Math.floor(z * k)); let y = 282; L.bs = []; L.ls.forEach((t, i) => { disp(L.sz[i]); const m = c.measureText(t); y += m.actualBoundingBoxAscent; L.bs.push(y); y += Math.max(m.actualBoundingBoxDescent, 0) + 26; }); }
  const lines = L.ls, sizes = L.sz, base = L.bs, last = lines.length - 1;
  const SL = base[last] + 86;
  c.fillStyle = P.or; c.fillRect(0, 0, W, SL);

  /* top line: whose year it was, and the year */
  c.fillStyle = P.deep;
  const tag = (brand || 'Gone').toUpperCase(), yr = String(YEAR);
  mono(62); const yw = tw(yr, 10);
  let sp = 10; while (sp > 0 && tw(tag, sp) + yw + 56 > IW) sp--;
  if (tw(tag, sp) + yw + 56 > IW) { disp(62); st('normal'); sp = 4; }
  track(tag, M, 178, sp);
  mono(62); track(yr, W - M, 178, 10, true);
  c.fillRect(M, 214, IW, 6);

  lines.forEach((t, i) => {
    disp(sizes[i]); const m = c.measureText(t), x = M + m.actualBoundingBoxLeft;
    if (i < last) { c.fillStyle = P.deep; c.fillText(t, x, base[i]); }
    else { const body = t.slice(0, -1); c.fillStyle = P.deep; c.fillText(body, x, base[i]); c.fillStyle = P.ink; c.fillText('.', x + c.measureText(body).width, base[i]); }
  });

  /* the pile, to scale, and the count behind each colour */
  const tot = YR.donated + YR.recycled + YR.disposed;
  const seg = [[YR.disposed, P.lil, 'disposed'], [YR.recycled, P.sun, 'recycled'], [YR.donated, P.ok, 'donated']];
  const top = SL + 96, R1 = top + 50, KB = H - 186 - 96 - 88, gap = Math.max(100, (KB - 186 - R1) / 2);
  let ry = R1; const rows = [...seg].reverse();
  rows.forEach(([n, col, w]) => {
    c.fillStyle = col; c.beginPath(); c.roundRect(M, ry - 50, 50, 50, 12); c.fill();
    disp(80); c.fillStyle = P.ink; const nw = c.measureText(String(n)).width; c.fillText(String(n), M + 84, ry);
    body(600, 64); c.fillStyle = P.mut; c.fillText(w, M + 84 + nw + 24, ry);
    ry += gap;
  });
  const kept = Math.round((YR.donated + YR.recycled) / tot * 100) + '%';
  disp(132); c.fillStyle = P.ok; c.fillText(kept, M + c.measureText(kept).actualBoundingBoxLeft, KB);
  body(700, 64); c.fillStyle = P.ink; c.fillText('never saw a landfill.', M, KB + 88);

  /* the pile itself: one column, to scale, bottom to top */
  const PX = W - M - 230, PW = 230, PB = KB + 88, PT = top, G = 10, ph = PB - PT - G * 2;
  let py = PT;
  seg.forEach(([n, col]) => { const h = ph * n / tot; c.fillStyle = col; c.beginPath(); c.roundRect(PX, py, PW, h, 12); c.fill(); py += h + G; });

  /* signed */
  c.fillStyle = P.line; c.fillRect(M, H - 186, IW, 3);
  mono(62); c.fillStyle = P.mut;
  track(YR.who.toUpperCase(), M, H - 92, 8);
  track(YR.pickups + ' PICKUPS', W - M, H - 92, 8, true);
}

let N = 0;
class JBApp extends HTMLElement {
  connectedCallback(){
    if (this._r) return;
    const id = ++N, R = this._r = this.attachShadow({mode:'open'});
    R.innerHTML = `<style>${CSS}</style><div class="ph" role="group" aria-label="Gone${this.getAttribute('brand') ? ', the ' + this.getAttribute('brand').replace(/[<&"]/g, '') + ' app' : ''}"><div class="sc">
<div class="sb"><span class="tm">9:41</span><span class="di"></span><span>5G</span></div>
<div class="toast" id="toast"></div>
<div class="yr" aria-hidden="true"><canvas role="img" aria-label="Your ${YEAR} with Gone"></canvas><div class="ya"><button class="cta ys" type="button">Share</button><button class="yx" type="button">Close</button></div></div>

<section class="vw on" data-v="quote">
  <div class="top"><span class="br">${TRUCK}Gone</span><span class="pill">Daily 7 to 8</span></div>
  <h3>What's <em>going?</em></h3>
  <p class="sub">Tap the pile. Your price locks before the truck is booked.</p>
  <div class="grid">${ITEMS.map(i=>`<button class="it" type="button" data-k="${i.k}" aria-pressed="false">${i.n}<span>$${i.p}</span></button>`).join('')}</div>
  <div class="bed"><span>Truck bed</span><span class="m"><i></i></span><span class="bf">0/8</span></div>
  <div class="lock"><div><small>Your price</small><b class="pr">$0</b></div><span class="lk">Locked</span></div>
  <button class="cta" type="button" data-go="map">Book today, 2 to 4 PM</button>
</section>

<section class="vw" data-v="map">
  <div class="top"><span class="br">${TRUCK}Gone</span><span class="pill ok">On the way</span></div>
  <div class="mapw">${MAP(id)}<span class="trk">${TRUCK}</span>
    <div class="eta"><span class="av">A</span><div><b>Abdo and Luis</b><small>Window 2 to 4 PM</small></div><div class="mn"><span class="mins">14</span><small>min</small></div></div>
  </div>
</section>

<section class="vw" data-v="site">
  <div class="top"><span class="br">${TRUCK}Gone</span><span class="pill ok">On site</span></div>
  <div class="pic">${GARAGE_BEFORE}<span class="lv"><i></i>Before, 2:18 PM</span></div>
  <ul class="stg">${STAGES.map((s,i)=>`<li data-s="${i}"><i></i>${s}${i===1?'<em class="pc"></em>':''}</li>`).join('')}</ul>
  <button class="cta" type="button" data-go="done">See the after</button>
</section>

<section class="vw" data-v="done">
  <div class="top"><span class="br">${TRUCK}Gone</span><span class="pill ok">Swept</span></div>
  <div class="ba"><div>${GARAGE_AFTER}</div><div class="bf">${GARAGE_BEFORE}</div><span class="tg tb">Before</span><span class="tg ta">After</span><span class="ln"></span><span class="kn"><svg width="16" height="12" viewBox="0 0 30 20" aria-hidden="true"><path d="M10 3L3 10l7 7M20 3l7 7-7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><input type="range" min="4" max="96" value="70" aria-label="Compare the space before and after"></div>
  <div class="went"><div class="d"><b class="nd">0</b><small>Donated</small></div><div class="r"><b class="nr">0</b><small>Recycled</small></div><div class="x"><b class="nx">0</b><small>Disposed</small></div></div>
  <div class="paid"><span>Paid, same as quoted</span><b class="pd">$0</b></div>
  <button class="yt" type="button" data-act="year"><img alt=""><span><b>Your ${YEAR}</b><small>${YR.lbs.toLocaleString('en-US')} lbs gone. Share the poster.</small></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg></button>
  <div class="row3 yr3"><button type="button" class="pr" data-act="tip">Tip crew</button><button type="button" data-act="rev">Review</button><button type="button" data-act="again">Book again</button></div>
</section>
</div></div>`;
    if (this.hasAttribute('theme') || this.hasAttribute('crew') || this.hasAttribute('hours')) R.innerHTML = skin(this, R.innerHTML);

    const $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)];
    const st = this._s = {sel:new Set(), demo:this.hasAttribute('demo'), t:[], raf:0};
    const later = (f, ms) => { st.t.push(setTimeout(f, ms)); };
    const clearAll = () => { st.t.forEach(clearTimeout); st.t = []; cancelAnimationFrame(st.raf); };
    const toast = (html, ms) => { const t = $('#toast'); t.innerHTML = html; t.classList.add('on'); if (ms) later(() => t.classList.remove('on'), ms); };
    /* your year: drawn once the fonts are in, opened from the swept screen (and at the end of the demo) */
    const lime = this.getAttribute('theme') === 'lime', F = lime ? YR_FONTS.lime : YR_FONTS.base;
    const pc = h => lime ? (LIME_MAP[h] || h) : h;
    const YP = {bg:pc('#2A0E37'), deep:pc('#2A0E37'), or:pc('#FF5A1F'), ink:pc('#FFFCF7'), ok:pc('#7FE0B0'), sun:pc('#FFC83D'), lil:pc('#B49BC3'), mut:pc('#CDB9D8'), line:'rgba(255,252,247,.16)'};
    const ycv = $('.yr canvas'), ybrand = this.getAttribute('brand');
    const touch = matchMedia('(pointer:coarse)').matches;
    $('.ys').textContent = touch ? 'Share' : 'Download';
    const yfile = 'my-' + YEAR + '-with-gone.png';
    st.yready = yrFonts(F).then(() => new Promise(res => { drawGoneYear(ycv, YP, F, ybrand); $('.yt img').src = ycv.toDataURL('image/jpeg', .7); ycv.toBlob(b => { st.yf = b && new File([b], yfile, {type:'image/png'}); res(); }, 'image/png'); }));
    const openYear = () => st.yready.then(() => { $('.yr').classList.add('on'); $('.yr').setAttribute('aria-hidden', 'false'); });
    const closeYear = () => { $('.yr').classList.remove('on'); $('.yr').setAttribute('aria-hidden', 'true'); };
    const shareYear = () => {
      const f = st.yf, title = 'My ' + YEAR + ' with ' + (ybrand || 'Gone');
      if (touch && f && navigator.canShare && navigator.canShare({files:[f]})) { navigator.share({files:[f], title}).catch(() => {}); return; }
      const a = document.createElement('a'); a.href = f ? URL.createObjectURL(f) : ycv.toDataURL('image/png'); a.download = yfile; document.body.appendChild(a); a.click(); a.remove();
      toast('Saved. Post it anywhere.', 1800);
    };
    const price = () => ITEMS.filter(i => st.sel.has(i.k)).reduce((a,i) => a + i.p, 0);
    const vol = () => ITEMS.filter(i => st.sel.has(i.k)).reduce((a,i) => a + i.v, 0);
    const draw = () => {
      $$('.it').forEach(b => b.setAttribute('aria-pressed', String(st.sel.has(b.dataset.k))));
      const v = Math.min(8, vol()); $('.bed .m i').style.width = (v/8*100) + '%'; $('.bed .bf').textContent = v + '/8';
      $('.lock .pr').textContent = '$' + price();
    };
    const show = v => { $$('.vw').forEach(s => s.classList.toggle('on', s.dataset.v === v)); $('#toast').classList.remove('on'); st.v = v; enter[v] && enter[v](); };

    /* the truck drives the route to your door, the minutes count down */
    const path = R.getElementById('rt' + id), trk = $('.trk'), mins = $('.mins');
    const place = f => {
      const L = path.getTotalLength(), p = path.getPointAtLength(L * f), q = path.getPointAtLength(Math.min(L, L * f + 1));
      const box = $('.mapw').getBoundingClientRect(), sx = box.width / 240, sy = box.height / 360, k = Math.max(sx, sy);
      const ox = (box.width - 240 * k) / 2, oy = (box.height - 360 * k) / 2;
      const flip = q.x < p.x ? ' scaleX(-1)' : '';
      trk.style.transform = `translate(${ox + p.x * k}px,${oy + p.y * k}px)${flip}`;
    };
    const enter = {
      map: () => {
        const T0 = performance.now(), D = st.demo ? 5200 : 7000;
        const tick = now => { const f = Math.min(1, (now - T0) / D); place(f); mins.textContent = Math.max(0, Math.round(14 * (1 - f))); if (f < 1) st.raf = requestAnimationFrame(tick); else { mins.textContent = '0'; toast((c => c.charAt(0).toUpperCase() + c.slice(1))(crewOf(this)) + ' is outside. Your price is still $' + price() + '.', 0); later(() => show('site'), st.demo ? 1600 : 2400); } };
        st.raf = requestAnimationFrame(tick);
      },
      site: () => {
        $$('.stg li').forEach(l => l.className = ''); $('.pc').textContent = '';
        STAGES.forEach((s, i) => {
          later(() => { const li = $(`.stg li[data-s="${i}"]`); li.className = 'now'; }, 300 + i * 1100);
          later(() => { const li = $(`.stg li[data-s="${i}"]`); li.className = 'done'; if (i === 1) $('.pc').textContent = 'Same, $' + price(); }, 300 + i * 1100 + 900);
        });
        if (st.demo) later(() => show('done'), 300 + STAGES.length * 1100 + 600);
      },
      done: () => {
        const c = {Donated:0, Recycled:0, Disposed:0}; st.sel.forEach(k => c[FATE[k]]++);
        $('.nd').textContent = c.Donated; $('.nr').textContent = c.Recycled; $('.nx').textContent = c.Disposed; $('.pd').textContent = '$' + price();
        const ba = $('.ba'), inp = $('.ba input');
        if (st.demo) { let t0 = 0; const run = now => { if (!t0) t0 = now; const f = Math.min(1, (now - t0) / 2600), e = 1 - Math.pow(1 - f, 3), x = 92 - 84 * e; ba.style.setProperty('--x', x + '%'); inp.value = x; if (f < 1) st.raf = requestAnimationFrame(run); }; later(() => { st.raf = requestAnimationFrame(run); }, 500); later(openYear, 4600); later(restart, 9800); }
      }
    };
    const restart = () => { clearAll(); closeYear(); st.sel = new Set(); draw(); show('quote'); if (st.demo) demoQuote(); };
    const demoQuote = () => { ['couch','boxes','cabinets','mattress'].forEach((k, i) => later(() => { st.sel.add(k); draw(); }, 700 + i * 650)); later(() => show('map'), 700 + 4 * 650 + 900); };

    /* touching the phone hands it over */
    const takeOver = () => { if (!st.demo) return; st.demo = false; clearAll(); if (st.v === 'map') enter.map(); if (st.v === 'site') enter.site(); };
    R.querySelector('.ph').addEventListener('pointerdown', takeOver, true);
    R.querySelector('.ph').addEventListener('keydown', takeOver, true);
    $$('.it').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; st.sel.has(k) ? st.sel.delete(k) : st.sel.add(k); draw(); }));
    R.querySelector('[data-go="map"]').addEventListener('click', () => { if (!st.sel.size) { toast('Tap what\'s going first.', 1800); return; } show('map'); });
    R.querySelector('[data-go="done"]').addEventListener('click', () => show('done'));
    $('.ba input').addEventListener('input', e => $('.ba').style.setProperty('--x', e.target.value + '%'));
    R.querySelector('[data-act="tip"]').addEventListener('click', () => toast('Tip is up to you, and only after the sweep.<div class="ab"><button type="button">$10</button><button type="button">Not now</button></div>', 0));
    R.querySelector('[data-act="rev"]').addEventListener('click', () => toast('Thanks. Your review goes to ' + crewOf(this) + ' first.', 2000));
    R.querySelector('[data-act="again"]').addEventListener('click', restart);
    R.querySelector('[data-act="year"]').addEventListener('click', openYear);
    $('.ys').addEventListener('click', shareYear);
    $('.yx').addEventListener('click', closeYear);
    $('#toast').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') { const t = $('#toast'); t.classList.remove('on'); } });


    /* very soft taps: made on the spot, only after a real tap, quiet when the page is muted or in a preview */
    let AX = null;
    const blip = (f, g, d) => { if (window.__jbMuted || window.__PV) return; try { AX = AX || new (window.AudioContext || window.webkitAudioContext)(); if (AX.state === 'suspended') AX.resume(); const t = AX.currentTime, o = AX.createOscillator(), v = AX.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .004); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(AX.destination); o.start(t); o.stop(t + d + .02); } catch (e) {} };
    R.addEventListener('click', e => { if (!e.isTrusted) return; const b = e.target.closest && e.target.closest('button'); if (!b) return; if (b.classList.contains('it')) blip(b.getAttribute('aria-pressed') === 'true' ? 1320 : 990, .035, .05); else if (b.classList.contains('cta')) { blip(880, .03, .07); setTimeout(() => blip(1175, .025, .08), 60); } else blip(1100, .03, .05); });
    let lastX = 0; R.addEventListener('input', e => { if (!e.isTrusted) return; const x = +e.target.value; if (Math.abs(x - lastX) >= 8) { lastX = x; blip(1500, .015, .03); } });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) st.demo = false;
    draw();
    if (st.demo) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !st.started) { st.started = true; demoQuote(); } }), {threshold:.4});
      io.observe(this);
    }
  }
  disconnectedCallback(){ if (this._s) { this._s.t.forEach(clearTimeout); cancelAnimationFrame(this._s.raf); } }
}
customElements.define('jb-app', JBApp);
})();

