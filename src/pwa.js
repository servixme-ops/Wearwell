/* ---------- PWA: service worker + install button (shown in Me) ---------- */
const PWA={
  deferred:null,
  isStandalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;},
  isIosSafari(){const u=navigator.userAgent;return /iPad|iPhone|iPod/.test(u)&&/Safari/.test(u)&&!/CriOS|FxiOS|EdgiOS/.test(u);},
  canInstall(){return !this.isStandalone()&&(!!this.deferred||this.isIosSafari());},
  async install(){
    if(this.deferred){this.deferred.prompt();const r=await this.deferred.userChoice;this.deferred=null;return r&&r.outcome==='accepted';}
    if(this.isIosSafari())await dialog({title:'Install OpenWalls',body:'Tap the Share button in Safari, then choose “Add to Home Screen”.'});
    return false;
  },
  /* is this the newest version? returns {state:'current'|'old'|'unknown', now, latest} */
  async versionInfo(){
    let now=null,latest=null;
    try{now=((await caches.keys()).filter(k=>/^openwalls-v\d+/.test(k)).sort((a,b)=>parseInt(b.split('-v')[1])-parseInt(a.split('-v')[1]))[0])||null;}catch(e){}
    try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),8000);const r=await fetch('sw.js?chk='+Date.now(),{cache:'no-store',signal:ctl.signal});clearTimeout(t);const m=/VER\s*=\s*'(openwalls-v\d+)'/.exec(await r.text());latest=m&&m[1];}catch(e){}
    let offline=false;try{offline=!!navigator.serviceWorker.controller&&!!(await caches.match('index.html'));}catch(e){}
    if(!now||!latest)return{state:'unknown',now,latest,offline};
    return{state:parseInt(now.split('-v')[1])>=parseInt(latest.split('-v')[1])?'current':'old',now,latest,offline};
  },
  /* escape hatch: forget every saved copy and the update worker, then load everything fresh from the internet */
  async refreshNow(){
    try{toast('Getting the latest version\u2026');}catch(e){}
    try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()));}catch(e){}
    try{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!=='ow-glb').map(k=>caches.delete(k)));}catch(e){}
    setTimeout(()=>{location.href=location.pathname+'?v='+Date.now()+location.hash;},400);
  },
  /* a small banner that offers to install the app: not inside the installed app, not again for 7 days after "Not now" */
  nudge(){
    try{
      if(!window.Auth||!Auth.user||Auth.guest)return;
      if(this.isStandalone()||document.getElementById('inst-bar'))return;
      let t=0;try{t=+localStorage.getItem('ow_inst_snooze')||0;}catch(e){}
      if(Date.now()-t<7*864e5)return;
      if(!this.canInstall())return;
      const bar=document.createElement('div');bar.id='inst-bar';bar.setAttribute('role','dialog');bar.setAttribute('aria-label','Install OpenWalls');
      const img=document.createElement('img');img.src='icons/icon-192.png';img.alt='';img.width=40;img.height=40;
      const tx=document.createElement('div');tx.className='inst-tx';tx.innerHTML='<b>Install OpenWalls</b><span>Open it from your home screen, like any app.</span>';
      const no=document.createElement('button');no.type='button';no.className='inst-no';no.textContent='Not now';
      const yes=document.createElement('button');yes.type='button';yes.className='inst-yes';yes.textContent='Install';
      const snooze=()=>{try{localStorage.setItem('ow_inst_snooze',String(Date.now()));}catch(e){}bar.remove();};
      no.onclick=snooze;yes.onclick=async()=>{bar.remove();const ok=await this.install();if(!ok)try{localStorage.setItem('ow_inst_snooze',String(Date.now()));}catch(e){}};
      bar.append(img,tx,no,yes);document.body.append(bar);
    }catch(e){}
  },
  init(){
    if('serviceWorker' in navigator&&location.protocol!=='file:'){/* a new version updates itself quietly: no banner. The page reloads when the person leaves the app, or at a calm moment (not while typing, in a stranger chat or a sheet). */
      let pending=false;
      const busy=()=>{const a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName)&&a.value)||!!document.querySelector('.st-view,.dw-view,.sheet-ov,.paint-ov,.ap-ov');};
      const again=force=>{if(!pending)return;if(force||!busy()){pending=false;try{location.reload();}catch(e){}}};
      navigator.serviceWorker.addEventListener('message',e=>{if(!e.data||e.data.type!=='upd')return;pending=true;setTimeout(()=>again(false),1500);});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)again(true);});
      addEventListener('hashchange',()=>setTimeout(()=>again(false),600));
      setInterval(()=>again(false),20000);addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(reg=>{const chk=()=>{try{reg.update();}catch(e){}};document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk();});setInterval(chk,3*60*1000);}).catch(()=>{}));}
    addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.deferred=e;});
    addEventListener('appinstalled',()=>{this.deferred=null;const b=document.getElementById('inst-bar');if(b)b.remove();});
  }
};
