/* Visit counter for the Front Door. Counts a page once per open, with time on page and scroll. Skips previews shown inside other pages. */
(function(){try{
if(window.top!==window.self||navigator.webdriver)return;
var v='';try{v=localStorage.getItem('fd_vid');if(!v){v=Math.random().toString(36).slice(2,14);localStorage.setItem('fd_vid',v)}}catch(e){}
var id=Math.random().toString(36).slice(2,12),t0=Date.now(),mx=0,done=0;
function sc(){var h=document.documentElement,p=(window.scrollY+window.innerHeight)/Math.max(h.scrollHeight,1);if(p>mx)mx=Math.min(1,p)}
function send(o){o.p=location.pathname;o.v=v;o.id=id;o.r=(document.referrer||'').slice(0,200);var b=JSON.stringify(o);
if(navigator.sendBeacon&&navigator.sendBeacon('/api/fd-t',new Blob([b],{type:'text/plain'})))return;
try{fetch('/api/fd-t',{method:'POST',body:b,keepalive:true,credentials:'same-origin'})}catch(e){}}
function leave(){if(done)return;done=1;sc();send({t:'l',ms:Date.now()-t0,sc:Math.round(mx*100)})}
addEventListener('scroll',sc,{passive:true});
send({t:'v'});
addEventListener('pagehide',leave);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')leave()});
}catch(e){}})();
