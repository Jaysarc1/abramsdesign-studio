/* Halyard Roofing Co. (made-up brand), Signature site: nav, footer, reveals, sliders, roof assemblies */
(function(){
var D=document,W=window,H=D.documentElement;
var RM=W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var APP=/[?&]app=1(&|$)/.test(location.search);
var page=D.body.getAttribute('data-page')||'';

/* ---------- pages ---------- */
var PAGES=[['#roofs','Roofs','roofs'],['#work','Work','work'],['#storm','Storm-ready','storm'],['#process','Process','process'],['#reviews','Reviews','reviews']];
if(D.body.hasAttribute('data-app'))PAGES.splice(4,0,['#app','The app','app']);
var INSPECT='#inspect';
if(D.body.hasAttribute('data-min'))PAGES=[];
var TEL='(561) 555-0148',TELH='tel:+15615550148';

/* ---------- icons ---------- */
D.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">'+
 '<symbol id="mk" viewBox="0 0 48 24"><path pathLength="1" d="M2 20.5H46M9 20.5L20.5 7H27.5L39 20.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></symbol>'+
 '<symbol id="arr" viewBox="0 0 24 24"><path d="M4 12h15M14 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></symbol>'+
 '<symbol id="lr" viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="square"/></symbol>'+
 '<symbol id="plus" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol>'+
 '<symbol id="star" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8z" fill="currentColor"/></symbol>'+
 '</svg>');
function ic(id){return '<svg aria-hidden="true"><use href="#'+id+'"/></svg>'}
var MARK='<svg viewBox="0 0 48 24" aria-hidden="true"><path pathLength="1" d="M2 20.5H46M9 20.5L20.5 7H27.5L39 20.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';

/* ---------- nav ---------- */
D.body.insertAdjacentHTML('afterbegin','<i id="top" aria-hidden="true"></i>');
var navHost=D.querySelector('[data-nav]');
if(navHost){
  var links=PAGES.map(function(p){return '<a href="'+p[0]+'"'+(p[2]===page?' aria-current="page"':'')+'>'+p[1]+'</a>'}).join('');
  navHost.outerHTML='<nav class="nav" id="nav" aria-label="Main"><div class="wrap">'+
    '<a class="brand" href="#top" aria-label="Halyard Roofing Co. home">'+MARK+'<span><b>HALYARD</b><small>ROOFING CO.</small></span></a>'+
    '<div class="links">'+links+'<span class="sep"></span><a class="btn top" href="'+INSPECT+'">Free inspection</a></div>'+
    '<button class="burger" type="button" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></div></nav>'+
    '<div class="sheet" aria-label="Menu">'+PAGES.map(function(p,i){return '<a class="big" style="transition-delay:'+(.06*i+.12).toFixed(2)+'s" href="'+p[0]+'">'+p[1]+'<small>0'+(i+1)+'</small></a>'}).join('')+
    '<div class="end"><a class="btn" href="'+INSPECT+'">Book a free inspection '+ic('arr')+'</a></div></div>';
}
var nav=D.getElementById('nav'),burger=D.querySelector('.burger');
if(burger)burger.addEventListener('click',function(){var o=H.classList.toggle('menu-open');burger.setAttribute('aria-expanded',o)});
D.addEventListener('click',function(e){if(e.target.closest('.sheet a'))H.classList.remove('menu-open')});
addEventListener('keydown',function(e){if(e.key==='Escape')H.classList.remove('menu-open')});
function onScroll(){if(nav)nav.classList.toggle('solid',scrollY>40)}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- footer ---------- */
var TOWNS=['Palm Beach','West Palm Beach','Jupiter','Palm Beach Gardens','Wellington','Boca Raton','Delray Beach'];
var footHost=D.querySelector('[data-foot]');
if(footHost){
  footHost.outerHTML='<footer class="foot"><div class="wrap">'+
   '<div class="top rv"><p class="big">The last roof<br>you\'ll <em>think about.</em></p><div class="acts"><a class="btn" href="'+INSPECT+'">Book a free inspection '+ic('arr')+'</a></div></div>'+
   '<div class="cols">'+
    '<div><h4>Halyard Roofing Co.</h4><p>Northwood<br>West Palm Beach, Florida</p><p><a href="'+TELH+'">'+TEL+'</a></p></div>'+
    '<div><h4>Service area</h4><ul class="towns">'+TOWNS.map(function(t){return '<li>'+t+'</li>'}).join('')+'</ul></div>'+
    '<div><h4>Explore</h4><ul><li><a href="#top">Home</a></li>'+PAGES.map(function(p){return '<li><a href="'+p[0]+'">'+p[1]+'</a></li>'}).join('')+'</ul></div>'+
    '<div><h4>Hours</h4><p>Monday to Friday, 7 to 5<br>Saturday, 8 to noon<br>Storm calls, around the clock</p></div>'+
   '</div>'+
   '<div class="fine"><span>&copy; 2026 Halyard Roofing Co. State certified roofing contractor.</span></div>'+
  '</div></footer>';
}

/* ---------- ?app=1 stays on every internal link ---------- */
if(APP){
  [].forEach.call(D.querySelectorAll('a[href]'),function(a){
    var h=a.getAttribute('href'),m=h.match(/^((?:signature[\w-]*|app)\.html)(\?[^#]*)?(#.*)?$/);
    if(m)a.setAttribute('href',m[1]+(m[2]?m[2]+'&app=1':'?app=1')+(m[3]||''));
  });
}

/* ---------- missing photos: quiet fallback ---------- */
function fb(img){
  function miss(){var p=img.parentNode;if(p)p.classList.add('nofoto')}
  if(img.complete&&img.naturalWidth===0&&img.getAttribute('src'))miss();
  img.addEventListener('error',miss);
}
[].forEach.call(D.querySelectorAll('img:not([data-slot])'),fb);

/* ---------- image slots: img/slots/<name>.webp, then its stand-in, then a placeholder ---------- */
function slot(img){
  var done=false;
  function ph(){
    if(done)return;done=true;
    var p=img.parentNode;if(!p)return;
    if(getComputedStyle(p).position==='static')p.style.position='relative';
    var d=D.createElement('div');d.className='ph-slot '+(img.className||'');d.setAttribute('aria-hidden','true');
    d.innerHTML='<i class="ph-m">'+MARK+'</i><span class="ph-l"><b>'+img.getAttribute('data-slot')+'</b><small>'+(img.getAttribute('data-shot')||'')+'</small></span>';
    img.style.visibility='hidden';img.insertAdjacentElement('afterend',d);
  }
  function miss(){var f=img.getAttribute('data-fb');if(f&&img.getAttribute('src')!==f){img.setAttribute('src',f);return}ph()}
  img.addEventListener('error',miss);
  if(img.complete&&img.naturalWidth===0)miss();
}
[].forEach.call(D.querySelectorAll('img[data-slot]'),slot);

/* ---------- reveals ---------- */
var io='IntersectionObserver' in W?new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');en.target.dispatchEvent(new CustomEvent('reveal'));io.unobserve(en.target)}})},{rootMargin:'0px 0px -10% 0px',threshold:.12}):null;
function watch(el){if(RM||!io){el.classList.add('in');setTimeout(function(){el.dispatchEvent(new CustomEvent('reveal'))},0)}else io.observe(el)}
[].forEach.call(D.querySelectorAll('.rv,.nums,.area,.band,.life,[data-reveal]'),watch);
var hero=D.querySelector('.hero');
function heroIn(){requestAnimationFrame(function(){requestAnimationFrame(function(){hero&&hero.classList.add('in');H.classList.add('go')})})}
if(hero){if(D.fonts&&D.fonts.ready){var done=false;D.fonts.ready.then(function(){if(!done){done=true;heroIn()}});setTimeout(function(){if(!done){done=true;heroIn()}},900)}else heroIn()}

/* ---------- numbers count up ---------- */
function countUp(el){
  var to=parseFloat(el.getAttribute('data-count')),dec=(el.getAttribute('data-count').split('.')[1]||'').length,comma=to>=1000;
  function fmt(v){var s=v.toFixed(dec);if(comma)s=Math.round(v).toLocaleString('en-US');return s}
  if(RM){el.textContent=fmt(to);return}
  var t0=null,dur=1800;el.textContent=fmt(0);
  function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,4);el.textContent=fmt(to*e);if(k<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
}
[].forEach.call(D.querySelectorAll('.nums'),function(n){n.addEventListener('reveal',function(){[].forEach.call(n.querySelectorAll('[data-count]'),function(el,i){setTimeout(function(){countUp(el)},250+i*120)})})});

/* ---------- roof plan drawn over the drone aerial (registered, 800 box) ---------- */
var OUT='M193 158H575V318H622V455H575V603H193V378H247V338H193Z';
var HIP='M193 158L267 240L193 335M267 240H340L410 300V450L365 490H290L193 603M290 490L193 378M575 158L410 300M410 450L575 603M465 318V455M465 386H592L622 318M592 386L622 455';
[].forEach.call(D.querySelectorAll('[data-plan]'),function(h){
  var mode=h.getAttribute('data-plan'),d=(h.getAttribute('data-dims')||"64'-0\"|74'-6\"").split('|'),s='';
  s+='<path class="o drw" pathLength="1" d="'+OUT+'"/>';
  if(mode!=='scan')s+='<path class="h drw" pathLength="1" d="'+HIP+'"/>';
  if(mode==='dims'){
    s+='<g class="t"><path class="dm" d="M193 150V104M575 150V104M193 116H575M187 122L199 110M569 122L581 110M630 158H684M630 603H684M672 158V603M666 164L678 152M666 609L678 597"/>'+
       '<text x="384" y="100" text-anchor="middle">'+d[0]+'</text><text transform="translate(696 381) rotate(90)" text-anchor="middle">'+d[1]+'</text></g>';
  }
  if(mode==='scan'){
    var p='M150 130',y,dir=1;for(y=130;y<=630;y+=50){p+=(dir>0?'H660':'H150');if(y<630)p+='V'+(y+50);dir=-dir}
    s+='<path class="scan drw" pathLength="1" d="'+p+'"/>'+
       '<g class="t"><circle r="7" fill="none" stroke="#F6F2EA" stroke-width="1.4"><animateMotion dur="14s" repeatCount="indefinite" begin="indefinite" path="'+p+'"/></circle></g>';
  }
  h.insertAdjacentHTML('beforeend','<svg class="plan" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+s+'</svg>');
  var host=h.closest('[data-reveal],.rv,.hero')||h;
  host.addEventListener('reveal',function(){var am=h.querySelector('animateMotion');if(am&&!RM)setTimeout(function(){try{am.beginElement()}catch(_){}},1400)});
  if(host.classList.contains('hero'))setTimeout(function(){host.dispatchEvent(new CustomEvent('reveal'))},300);
});

/* ---------- before / after ---------- */
function slider(ba){
  var x=50,user=false,raf=0;
  ba.setAttribute('tabindex','0');ba.setAttribute('role','slider');ba.setAttribute('aria-valuemin','0');ba.setAttribute('aria-valuemax','100');
  if(!ba.getAttribute('aria-label'))ba.setAttribute('aria-label','Before and after');
  function set(v){x=Math.max(0,Math.min(100,v));ba.style.setProperty('--x',x+'%');ba.setAttribute('aria-valuenow',Math.round(x))}
  set(parseFloat(ba.getAttribute('data-x')||50));
  function at(e){var r=ba.getBoundingClientRect();set((e.clientX-r.left)/r.width*100)}
  var drag=false,sx=0,sy=0,dec=false;
  ba.addEventListener('pointerdown',function(e){user=true;cancelAnimationFrame(raf);drag=true;dec=e.pointerType==='mouse';sx=e.clientX;sy=e.clientY;if(dec){at(e);ba.setPointerCapture(e.pointerId)}});
  ba.addEventListener('pointermove',function(e){if(!drag)return;if(!dec){var dx=Math.abs(e.clientX-sx),dy=Math.abs(e.clientY-sy);if(dx>6&&dx>dy){dec=true;try{ba.setPointerCapture(e.pointerId)}catch(_){}}else if(dy>8){drag=false;return}else return}at(e)});
  function up(e){if(drag&&!dec&&e.type==='pointerup')at(e);drag=false}
  ba.addEventListener('pointerup',up);ba.addEventListener('pointercancel',up);
  ba.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){set(x-4);user=true;e.preventDefault()}if(e.key==='ArrowRight'){set(x+4);user=true;e.preventDefault()}});
  /* one unhurried sweep when it comes into view, so the change reads */
  if(!RM&&ba.hasAttribute('data-sweep')){
    var host=ba.closest('[data-reveal],.rv')||ba,inHero=!!ba.closest('.hero');
    function sweep(){
      setTimeout(function(){if(user)return;var k=[[50,0],[86,1500],[14,3300],[50,4700]],t0=null;
        function f(t){if(user)return;if(!t0)t0=t;var el=t-t0,i=1;while(i<k.length&&k[i][1]<el)i++;if(i>=k.length){set(50);return}
          var a=k[i-1],b=k[i],p=(el-a[1])/(b[1]-a[1]);p=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;set(a[0]+(b[0]-a[0])*p);raf=requestAnimationFrame(f)}
        raf=requestAnimationFrame(f)},inHero?1900:700);
    }
    if(inHero)sweep();else host.addEventListener('reveal',sweep);
  }
}
[].forEach.call(D.querySelectorAll('.ba'),slider);

/* ---------- roof assemblies (axonometric, exploded) ---------- */
var LAYER={
  deck:{t:9,n:'Roof deck',s:'Re-nailed to hurricane code.'},
  swb:{t:3,n:'Secondary water barrier',s:'If the tile goes, the house stays dry.'},
  utile:{t:3,n:'Tile underlayment',s:'Heat-rated, lapped, fastened.'},
  usyn:{t:3,n:'Synthetic underlayment',s:'Tear-resistant, lapped 4 in., cap-nailed.'},
  uhot:{t:3,n:'High-temp underlayment',s:'Rated for the heat that builds under metal.'},
  batt:{t:7,n:'Battens',s:'Air moves. Water drains.'},
  tile:{t:12,n:'Flat concrete tile',s:'Rated to 180 mph.'},
  shin:{t:4,n:'Architectural shingle',s:'Six-nail pattern, sealed starter course. Rated to 150 mph.'},
  metal:{t:7,n:'Standing-seam panels',s:'24-gauge, concealed clips, no exposed fasteners. Rated to 180 mph.'},
  iso:{t:18,n:'Polyiso insulation',s:'Tapered so water always finds the drain.'},
  cover:{t:5,n:'Cover board',s:'High-density board for foot traffic and hail.'},
  tpo:{t:3,n:'TPO membrane',s:'Heat-welded seams, white to turn back the sun.'}
};
var STACK={tile:['deck','swb','utile','batt','tile'],shingle:['deck','swb','usyn','shin'],metal:['deck','swb','uhot','metal'],flat:['deck','iso','cover','tpo']};
var Cc=.866,Ss=.5,AW=300,AD=220,OX=214,G=62;
function buildAxon(host){
  var type=host.getAttribute('data-axon'),keys=STACK[type],n=keys.length;
  var T=0,zs=[];keys.forEach(function(k){zs.push(T);T+=LAYER[k].t});
  var ztop=T+(n-1)*G,OY=24+ztop+6,VH=Math.round(OY+(AW+AD)*Ss+24),VW=560;
  function P(x,y,z){return (OX+(x-y)*Cc).toFixed(1)+' '+(OY+(x+y)*Ss-z).toFixed(1)}
  function poly(c,pts){return '<path class="'+c+'" d="M'+pts.join('L')+'Z"/>'}
  function box(x0,x1,y0,y1,z0,z1){
    return poly('f-l',[P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)])+
      poly('f-r',[P(x1,y0,z0),P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1)])+
      poly('f-t',[P(x0,y0,z1),P(x1,y0,z1),P(x1,y1,z1),P(x0,y1,z1)])+
      '<path class="e" d="M'+P(x0,y0,z1)+'L'+P(x1,y0,z1)+'L'+P(x1,y0,z0)+'L'+P(x1,y1,z0)+'L'+P(x0,y1,z0)+'L'+P(x0,y1,z1)+'ZM'+P(x0,y1,z1)+'L'+P(x1,y1,z1)+'L'+P(x1,y0,z1)+'M'+P(x1,y1,z1)+'L'+P(x1,y1,z0)+'"/>';
  }
  function L(c,segs){return '<path class="tx '+c+'" d="'+segs.join('')+'"/>'}
  function sx(y,z,a,b){return 'M'+P(a==null?0:a,y,z)+'L'+P(b==null?AW:b,y,z)}
  function sy(x,z,a,b){return 'M'+P(x,a==null?0:a,z)+'L'+P(x,b==null?AD:b,z)}
  function tex(k,z,z0){
    var a=[],b=[],c=[],i,j,r;
    if(k==='deck'){for(i=55;i<AD;i+=55)a.push(sx(i,z));for(r=0;r<4;r++)(r%2?[100,200]:[150]).forEach(function(x){b.push(sy(x,z,r*55,r*55+55))});for(i=25;i<AW;i+=50)c.push(sy(i,z,4,AD-4));return L('s',a)+L('',b)+L('d',c)}
    if(k==='swb'){for(i=44;i<AD;i+=44)a.push(sx(i,z));return L('s',a)}
    if(k.charAt(0)==='u'){for(i=30;i<AD;i+=30)a.push(sx(i,z));return L('',a)}
    if(k==='tile'){for(r=0,i=22;i<=AD;i+=22,r++){a.push(sx(i,z));for(j=(r%2?15:30);j<AW;j+=30)b.push(sy(j,z,i-22,i))}b.push(sy(15,z,AD-22,AD));return L('s',a)+L('',b)}
    if(k==='shin'){for(r=0,i=14;i<=AD;i+=14,r++){a.push(sx(i,z));for(j=(r%2?18:36);j<AW;j+=36)b.push(sy(j,z,i-14,i))}return L('s',a)+L('',b)}
    if(k==='metal'){for(i=30;i<AW;i+=30){a.push(sy(i,z));b.push(sy(i+3,z));c.push('M'+P(i,AD,z0)+'L'+P(i,AD,z+4)+'L'+P(i+3,AD,z+4)+'L'+P(i+3,AD,z0))}return L('s',a)+L('',b)+L('s',c)}
    if(k==='iso'){a.push(sx(110,z));[100,200].forEach(function(x){a.push(sy(x,z))});return L('s',a)}
    if(k==='cover'){[73,146].forEach(function(y){a.push(sx(y,z))});[[150,0,73],[75,73,146],[225,73,146],[150,146,AD]].forEach(function(q){b.push(sy(q[0],z,q[1],q[2]))});return L('s',a)+L('',b)}
    if(k==='tpo'){for(i=60;i<AD;i+=60){a.push(sx(i,z));b.push(sx(i+4,z))}return L('s',a)+L('',b)}
    return '';
  }
  var g='';
  keys.forEach(function(k,i){
    var z0=zs[i],z1=z0+LAYER[k].t,s='';
    if(k==='batt'){for(var y=14;y<AD;y+=42)s+=box(0,AW,y,y+9,z0,z1)}
    else s=box(0,AW,0,AD,z0,z1)+tex(k,z1,z0);
    var rx=OX+AW*Cc,ry=OY+AW*Ss-z1;
    s+='<g class="lab"><line x1="'+(rx+10).toFixed(1)+'" y1="'+ry.toFixed(1)+'" x2="'+(rx+40).toFixed(1)+'" y2="'+ry.toFixed(1)+'"/><text x="'+(rx+48).toFixed(1)+'" y="'+(ry+5).toFixed(1)+'">0'+(i+1)+'</text></g>';
    g+='<g class="ly" data-i="'+i+'">'+s+'</g>';
  });
  host.innerHTML='<svg viewBox="0 0 '+VW+' '+VH+'" role="img" aria-label="'+keys.map(function(k){return LAYER[k].n}).join(', ')+'">'+g+'</svg>';
  var lys=[].slice.call(host.querySelectorAll('.ly'));
  var api={n:n,keys:keys,
    explode:function(e){lys.forEach(function(l,i){l.style.transform='translateY('+(-i*G*e).toFixed(2)+'px)'});host.classList.toggle('x',e>.6)},
    active:function(a){lys.forEach(function(l,i){l.classList.toggle('on',i===a)})}};
  host._axon=api;
  /* optional list of layers */
  var listSel=host.getAttribute('data-list'),list=listSel&&D.querySelector(listSel);
  if(list){
    list.innerHTML=keys.slice().reverse().map(function(k){var i=keys.indexOf(k);return '<li data-i="'+i+'"><span>0'+(i+1)+'</span><div><b>'+LAYER[k].n+'</b><small>'+LAYER[k].s+'</small></div></li>'}).join('');
    [].forEach.call(list.querySelectorAll('li'),function(li){
      li.addEventListener('mouseenter',function(){var i=+li.getAttribute('data-i');api.active(i);[].forEach.call(list.children,function(c){c.classList.toggle('on',c===li)})});
      li.addEventListener('mouseleave',function(){api.active(-1);li.classList.remove('on')});
    });
  }
  /* explode when revealed */
  if(host.hasAttribute('data-explode')){
    api.explode(0);
    lys.forEach(function(l,i){l.style.transitionDelay=(i*.09).toFixed(2)+'s'});
    host.addEventListener('reveal',function(){setTimeout(function(){api.explode(1)},250)});
    watch(host);
  }
  return api;
}
[].forEach.call(D.querySelectorAll('[data-axon]'),buildAxon);

/* ---------- the scroll-driven take-apart (home) ---------- */
[].forEach.call(D.querySelectorAll('[data-xpl]'),function(sec){
  var host=sec.querySelector('[data-axon]'),ax=host._axon,keys=ax.keys,n=ax.n;
  var cnt=sec.querySelector('[data-x-n]'),nm=sec.querySelector('[data-x-name]'),sp=sec.querySelector('[data-x-spec]'),bar=sec.querySelector('[data-x-bar]'),txt=sec.querySelector('[data-x-txt]');
  var cur=-2,eNow=0,eTo=0,run=false;
  function show(a){
    if(a===cur)return;cur=a;ax.active(a>=0&&a<n?a:-1);
    if(!txt)return;txt.classList.remove('sw');void txt.offsetWidth;txt.classList.add('sw');
    if(a<0||a>=n){cnt.textContent=a<0?'00':'0'+n;nm.innerHTML=a<0?'Five layers, <em>one roof.</em>':'Sealed, fastened, <em>rated.</em>';sp.textContent=a<0?'Built in order. Inspected at every step.':'Signed off twice. Paperwork done.';}
    else{cnt.textContent='0'+(a+1);nm.textContent=LAYER[keys[a]].n;sp.textContent=LAYER[keys[a]].s}
  }
  if(RM){ax.explode(1);show(-1);host.classList.add('x');return}
  host.classList.add('live');
  function prog(){var r=sec.getBoundingClientRect(),h=r.height-innerHeight;return Math.max(0,Math.min(1,-r.top/h))}
  function ease(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  function tick(){
    var p=prog();
    eTo=p<.86?ease(p/.22):1-ease((p-.86)/.12);
    var a=p<.2?-1:p<.86?Math.min(n-1,Math.floor((p-.2)/.66*n)):n;
    show(a);
    eNow+=(eTo-eNow)*.12;if(Math.abs(eTo-eNow)<.0005)eNow=eTo;
    ax.explode(eNow);
    if(bar)bar.style.transform='scaleX('+p.toFixed(4)+')';
    if(Math.abs(eTo-eNow)>.0005)requestAnimationFrame(tick);else run=false;
  }
  function kick(){if(!run){run=true;requestAnimationFrame(tick)}}
  addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);kick();
});

/* ---------- crossfade between registered photos ---------- */
[].forEach.call(D.querySelectorAll('[data-xf]'),function(box){
  var imgs=[].slice.call(box.querySelectorAll('[data-k]')),ctr=D.querySelectorAll('[data-xf-to="'+box.id+'"] [data-k]');
  var keys=imgs.map(function(i){return i.getAttribute('data-k')}),i=0,timer=0,user=false,per=+(box.getAttribute('data-xf')||4200);
  var out=D.querySelectorAll('[data-xf-label="'+box.id+'"]');
  function go(k){i=keys.indexOf(k);imgs.forEach(function(im){im.classList.toggle('on',im.getAttribute('data-k')===k)});
    [].forEach.call(ctr,function(b){var on=b.getAttribute('data-k')===k;b.setAttribute('aria-pressed',on);b.classList.toggle('on',on)});
    [].forEach.call(out,function(o){var src=o.querySelector('[data-for="'+k+'"]');if(src){o.classList.remove('sw');void o.offsetWidth;o.classList.add('sw');[].forEach.call(o.children,function(c){c.hidden=c!==src})}})}
  function next(){if(user)return;go(keys[(i+1)%keys.length]);timer=setTimeout(next,per)}
  [].forEach.call(ctr,function(b){
    b.addEventListener('click',function(e){if(b.tagName==='A'&&e.metaKey)return;if(b.tagName==='BUTTON'){user=true;clearTimeout(timer);go(b.getAttribute('data-k'))}});
    b.addEventListener('mouseenter',function(){user=true;clearTimeout(timer);go(b.getAttribute('data-k'))});
    b.addEventListener('focus',function(){user=true;clearTimeout(timer);go(b.getAttribute('data-k'))});
  });
  go(keys[0]);
  if(!RM){var started=false;function start(){if(started)return;started=true;timer=setTimeout(next,per)}
    if(box.closest('.hero'))start();else{box.addEventListener('reveal',start);watch(box)}}
});

/* ---------- financing estimate (illustrative) ---------- */
[].forEach.call(D.querySelectorAll('[data-fin]'),function(f){
  var r=f.querySelector('input[type=range]'),out=f.querySelector('[data-pay]'),amt=f.querySelector('[data-amt]'),terms=f.querySelectorAll('[data-term]'),n=120,apr=.0899;
  function money(v){return '$'+Math.round(v).toLocaleString('en-US')}
  function calc(){var P=+r.value,i=apr/12,m=P*i/(1-Math.pow(1+i,-n));out.textContent=money(m);amt.textContent=money(P);
    r.style.setProperty('--p',((P-r.min)/(r.max-r.min)*100).toFixed(2)+'%')}
  r.addEventListener('input',calc);
  [].forEach.call(terms,function(b){b.addEventListener('click',function(){n=+b.getAttribute('data-term');[].forEach.call(terms,function(x){x.setAttribute('aria-pressed',x===b)});calc()})});
  calc();
});

/* ---------- forms ---------- */
D.addEventListener('submit',function(e){
  var f=e.target;if(!f.hasAttribute('data-form'))return;e.preventDefault();
  var s=D.getElementById(f.getAttribute('data-form'));f.style.display='none';
  if(s){s.classList.add('on');s.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}
});
/* ---------- sticky section index ---------- */
[].forEach.call(D.querySelectorAll('.subnav'),function(sn){
  var ls=[].slice.call(sn.querySelectorAll('a[href^="#"]')),secs=ls.map(function(a){return D.querySelector(a.getAttribute('href'))});
  function f(){var y=innerHeight*.4,cur=-1;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<y)cur=i});ls.forEach(function(a,i){a.classList.toggle('on',i===cur)})}
  addEventListener('scroll',f,{passive:true});f();
});

/* ---------- hurricane season: where today falls ---------- */
[].forEach.call(D.querySelectorAll('[data-season]'),function(el){
  var now=new Date(),y=now.getFullYear(),a=new Date(y,5,1),b=new Date(y,10,30,23,59),p=(now-a)/(b-a);
  var m=el.querySelector('[data-today]'),lab=el.querySelector('[data-today-l]');
  if(p<0||p>1){if(m)m.style.display='none';return}
  if(m)m.style.left=(p*100).toFixed(2)+'%';
  if(lab){var left=Math.ceil((b-now)/864e5);lab.textContent='TODAY \u00b7 '+left+' DAYS LEFT'}
});

W.Halyard={ic:ic,watch:watch};
})();
