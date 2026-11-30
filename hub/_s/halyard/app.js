/* Halyard app demo: tabs, list and auto-play while in view */
(function(){
var root=document.querySelector('[data-app-demo]');if(!root)return;
var panes=[].slice.call(root.querySelectorAll('.pane')),keys=panes.map(function(p){return p.getAttribute('data-p')});
var ctr=[].slice.call(document.querySelectorAll('[data-app-to="'+root.id+'"] [data-k],#'+root.id+' .tabs [data-k]'));
var i=-1,user=false,timer=0,started=false,PER=6400;
function go(k){i=keys.indexOf(k);
  panes.forEach(function(p){p.classList.toggle('on',p.getAttribute('data-p')===k)});
  ctr.forEach(function(b){var on=b.getAttribute('data-k')===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})}
function next(){if(user)return;go(keys[(i+1)%keys.length]);timer=setTimeout(next,PER)}
function take(){user=true;clearTimeout(timer)}
ctr.forEach(function(b){b.addEventListener('click',function(){take();go(b.getAttribute('data-k'))})});
[].forEach.call(root.querySelectorAll('[data-done]'),function(b){b.addEventListener('click',function(){take();b.textContent=b.getAttribute('data-done');b.classList.add('done')})});
function start(){if(started)return;started=true;go(keys[0]);if(!(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))timer=setTimeout(next,PER)}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){start();io.disconnect()}})},{threshold:.35});io.observe(root)}else start();
})();
