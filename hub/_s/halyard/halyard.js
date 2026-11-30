/* Halyard Landing: roof scene, storm counter, timeline, reviews */
(function(){
var D=document,W=window,RM=W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function seen(el,fn,th){if(!el)return;if(RM||!('IntersectionObserver' in W)){fn();return}
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn();o.disconnect()}})},{threshold:th||.3});o.observe(el)}

/* ---------- the roof, from above: scroll lays the system down, layer by layer ---------- */
var sc=D.querySelector('[data-scene]');
if(sc){
  var pics=sc.querySelector('[data-pics]'),wipes=sc.querySelectorAll('.wipe'),fx=sc.querySelectorAll('[data-fx]'),ticks=sc.querySelectorAll('.ticks li');
  var words=sc.querySelectorAll('[data-w]'),subs=sc.querySelectorAll('[data-s]'),kicks=sc.querySelectorAll('[data-kick]');
  var KICK=[0,1,1,2,3,4,5,5],N=wipes.length,A=.04,B=.66,SEG=(B-A)/N;
  var tNow=0,tTo=0,run=false,step=-1;
  function tog(list,attr,k){[].forEach.call(list,function(e){e.classList.toggle('on',+e.getAttribute(attr)===k)})}
  function prog(){var r=sc.getBoundingClientRect(),h=r.height-innerHeight;return Math.max(0,Math.min(1,-r.top/h))}
  function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
  function set(){
    var p=prog(),t;
    if(p<=A)t=0;else if(p>=B)t=N;else{var q=(p-A)/SEG,i=Math.floor(q),f=Math.min(1,(q-i)/.62);t=i+ease(f)}
    tTo=t;
    var s=p<B?Math.min(N,Math.floor(t+.5)):p<.79?N:p<.9?N+1:N+2;
    if(s!==step){step=s;tog(words,'data-w',s);tog(subs,'data-s',s);tog(kicks,'data-kick',KICK[s]);
      [].forEach.call(ticks,function(e,i){e.classList.toggle('on',i===s)});
      [].forEach.call(fx,function(e){var k=+e.getAttribute('data-fx');e.classList.toggle('on',s>=k)})}
    if(!run){run=true;requestAnimationFrame(tick)}
  }
  function tick(){
    tNow+=(tTo-tNow)*.12;if(Math.abs(tTo-tNow)<.0008)tNow=tTo;
    for(var i=0;i<N;i++){var w=Math.max(0,Math.min(1,tNow-i));wipes[i].style.setProperty('--w',(w*100).toFixed(3)+'%')}
    var k=Math.floor(tNow),f=tNow-k;
    sc.style.setProperty('--sx',(f*100).toFixed(3)+'%');sc.style.setProperty('--so',f>.002&&f<.998?1:0);
    if(tNow!==tTo)requestAnimationFrame(tick);else run=false;
  }
  if(RM){tTo=N;tNow=N}
  addEventListener('scroll',set,{passive:true});addEventListener('resize',set);set();
}

/* ---------- storm: the number climbs ---------- */
var mph=D.querySelector('.mph b');
seen(mph,function(){var to=+mph.getAttribute('data-to');if(RM){mph.textContent=to;return}
  var t0=0;function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/2800),e=1-Math.pow(1-k,4);mph.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f)}
  setTimeout(function(){requestAnimationFrame(f)},500)},.45);

/* ---------- process: draw the line once ---------- */
var tl=D.querySelector('[data-tl]');seen(tl,function(){tl.classList.add('in')},.5);

/* ---------- reviews: one at a time ---------- */
var rq=D.querySelector('[data-rq]');
if(rq){var qs=rq.querySelectorAll('blockquote'),ds=rq.querySelectorAll('.dots button'),qi=0,qt=0,qu=false;
  function q(i){qi=i;[].forEach.call(qs,function(b,j){b.classList.toggle('on',j===i)});[].forEach.call(ds,function(b,j){b.classList.toggle('on',j===i)})}
  function nx(){if(qu)return;q((qi+1)%qs.length);qt=setTimeout(nx,6500)}
  [].forEach.call(ds,function(b,j){b.addEventListener('click',function(){qu=true;clearTimeout(qt);q(j)})});
  if(!RM)seen(rq,function(){qt=setTimeout(nx,6500)});
}

})();
