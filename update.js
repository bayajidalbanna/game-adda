/* আড্ডা গেমস — update bar
   Each page knows the build it was loaded with (BUILD below). It checks version.json on the
   live site; when that number is higher, a bar slides in. Tapping "আপডেট করো" refreshes the
   cached files and reloads, so the newest games and fixes open.
   WHEN YOU PUBLISH A CHANGE: raise BUILD here AND "v" in version.json to the same number,
   and write what changed in "notes". */
(function(){
  var BUILD=3;
  var SITE='https://bayajidalbanna.github.io/game-adda/';
  var me=document.currentScript&&document.currentScript.src||'';
  var web=/^https?:/.test(location.protocol);
  var base=web&&me?me.replace(/update\.js(\?.*)?$/,''):SITE;
  var inApp=!web||!!window.CPApp;
  var bar=null,shownV=0;
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

  var css='.adda-upd{position:fixed;left:50%;top:calc(68px + env(safe-area-inset-top));z-index:90;width:min(540px,calc(100% - 16px));transform:translate(-50%,-160%);transition:transform .45s cubic-bezier(.2,1.3,.4,1);display:flex;align-items:center;gap:10px;padding:10px 10px 10px 14px;border-radius:18px;background:linear-gradient(#fff9e6,#ffe9a8);border:3px solid #ffcf3f;box-shadow:0 0 0 3px #1a0733,0 8px 0 #0d0320,0 14px 28px rgba(0,0,0,.5);color:#2a1a08;font:600 15px/1.35 "Hind Siliguri",system-ui,sans-serif}'+
    '.adda-upd.on{transform:translate(-50%,0)}'+
    '.adda-upd .ai{flex:none;font-size:28px;line-height:1;animation:addaRing 1.6s ease-in-out infinite}'+
    '@keyframes addaRing{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(-16deg)}20%,40%{transform:rotate(16deg)}}'+
    '.adda-upd .at{flex:1;min-width:0}.adda-upd .at b{display:block;font:800 17px/1.2 "Baloo Da 2","Hind Siliguri",sans-serif;color:#4a1a8a}'+
    '.adda-upd .at span{display:block;color:#5a4428;font-size:14px;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}'+
    '.adda-upd .ago{flex:none;min-height:44px;padding:8px 14px;border:0;border-radius:14px;cursor:pointer;font:800 16px "Baloo Da 2","Hind Siliguri",sans-serif;color:#3a1a00;background:linear-gradient(#ffe27a,#f0a800);box-shadow:0 4px 0 #7a4f00}'+
    '.adda-upd .ago:active{transform:translateY(3px);box-shadow:0 1px 0 #7a4f00}'+
    '.adda-upd .ax{flex:none;width:36px;height:36px;min-height:36px;padding:0;border:0;border-radius:50%;cursor:pointer;background:rgba(74,26,138,.12);color:#4a1a8a;font:800 22px/1 sans-serif;box-shadow:none}'+
    '.adda-upd button:focus-visible{outline:3px solid #4a1a8a;outline-offset:2px}'+
    '@media (prefers-reduced-motion:reduce){.adda-upd,.adda-upd .ai{transition:none;animation:none}}';

  function show(info){
    if(bar||!document.body)return;
    shownV=info.v;
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    var notes=(info.notes||[]).slice(0,3).map(esc).join(' · ')||'নতুন সুবিধা আর ঠিক করা ভুল';
    bar=document.createElement('div');bar.className='adda-upd';bar.setAttribute('role','status');
    bar.innerHTML='<span class="ai" aria-hidden="true">🔔</span><span class="at"><b>নতুন আপডেট!</b><span>'+notes+'</span></span>'+
      '<button class="ago">আপডেট করো</button><button class="ax" aria-label="এখন না">×</button>';
    document.body.appendChild(bar);
    requestAnimationFrame(function(){requestAnimationFrame(function(){bar&&bar.classList.add('on')})});
    bar.querySelector('.ago').onclick=function(){update(info)};
    bar.querySelector('.ax').onclick=function(){store('adda-upd-later',String(info.v)+':'+Date.now());hide()};
  }
  function hide(){if(!bar)return;var b=bar;bar=null;b.classList.remove('on');setTimeout(function(){b.remove()},500)}

  function update(info){
    var btn=bar&&bar.querySelector('.ago');if(btn){btn.disabled=true;btn.textContent='আপডেট হচ্ছে…'}
    if(inApp){
      /* the installed app: a new APK if one is published, otherwise open the newest version online */
      if(info.apk){location.href=info.apk;return}
      var path=web?location.pathname.replace(/^.*?game-adda\//,''):(location.pathname.match(/(chor-police|imposter|kan-kotha)\/index\.html$/)||[''])[0];
      location.href=SITE+path;return;
    }
    store('adda-upd-tried',String(info.v)+':'+Date.now());
    var files=[location.href.split('#')[0],base,base+'index.html',base+'update.js'].concat((info.files||[]).map(function(f){return base+String(f).replace(/^\/+/,'')}));
    Promise.all(files.map(function(u){return fetch(u,{cache:'reload'}).catch(function(){})})).then(function(){location.reload()},function(){location.reload()});
  }

  function check(){
    if(bar)return;
    fetch(base+'version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(info){
      if(!info||!(+info.v>BUILD))return;
      info.v=+info.v;
      var later=(store('adda-upd-later')||'').split(':');
      if(+later[0]===info.v&&Date.now()-(+later[1]||0)<6*3600e3)return;          /* "এখন না" hides it for 6 hours */
      var tried=(store('adda-upd-tried')||'').split(':');
      if(+tried[0]===info.v&&Date.now()-(+tried[1]||0)<5*60e3)return;            /* just updated: give the site a few minutes */
      show(info);
    }).catch(function(){});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(check,1200)});else setTimeout(check,1200);
  setInterval(check,5*60e3);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
  window.ADDA_BUILD=BUILD;
})();
