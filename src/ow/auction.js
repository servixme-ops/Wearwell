/* ---------- OWAuction: Doodle Auction. Draw a doodle, an owl auctions it, guests bid with pretend coins, winners hang it on their wall. Also the Christmas look of the homepage. ---------- */
const OWAuction=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const fmt=n=>{n=+n||0;for(const[v,s]of[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])if(n>=v){const x=n/v;return(x>=100?Math.round(x):x>=10?Math.round(x*10)/10:Math.round(x*100)/100)+s;}return String(n);};
  const pub=p=>publicUrl('room-images',p),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const lowQ=(path,alt)=>{const c=document.createElement('canvas');c.className='da-lq';c.width=360;c.height=360;c.setAttribute('aria-label',alt||'');const i=new Image();i.onload=()=>{const k=Math.min(360/i.naturalWidth,450/i.naturalHeight),w=Math.max(1,Math.round(i.naturalWidth*k)),hh=Math.max(1,Math.round(i.naturalHeight*k));c.width=w;c.height=hh;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,hh);g.drawImage(i,0,0,w,hh);};i.onerror=()=>{c.replaceWith(h('div',{class:'da-noimg'},alt||''));};i.src=pub(path);c.oncontextmenu=e=>e.preventDefault();return c;};
  const markIt=(g,w,hh)=>{g.save();g.translate(w/2,hh/2);g.rotate(-.5);g.font='800 '+Math.max(14,Math.round(w/12))+'px system-ui,sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.42)';g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1;const st_=Math.round(w/5.5);for(let y=-hh;y<=hh;y+=st_)for(let x=-w*1.2;x<=w*1.2;x+=st_*3.1){const xx=x+(Math.round(y/st_)%2?st_*1.5:0);g.fillText('OPENWALLS',xx,y);g.strokeText('OPENWALLS',xx,y);}g.restore();};
  /* only the artist can keep the clean full-size picture; everybody else gets a small marked copy */
  const saveImage=async(a,clean)=>{try{const nm='openwalls-'+String(a.title||'doodle').replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,30)+'.jpg';let url;if(a.mine){const r=await fetch(pub(a.path));const b=await r.blob();url=URL.createObjectURL(b);}else{const i=await new Promise((ok,no)=>{const m=new Image();m.crossOrigin='anonymous';m.onload=()=>ok(m);m.onerror=no;m.src=pub(a.path);});const k=Math.min(360/i.naturalWidth,450/i.naturalHeight),w=Math.round(i.naturalWidth*k),hh=Math.round(i.naturalHeight*k),c=document.createElement('canvas');c.width=w;c.height=hh;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,hh);g.drawImage(i,0,0,w,hh);if(!clean)markIt(g,w,hh);url=c.toDataURL('image/jpeg',.6);}const l=document.createElement('a');l.href=url;l.download=nm;document.body.append(l);l.click();l.remove();toast(a.mine?'Saved':'Saved a small marked copy. Only the artist can save the clean one.','ok');}catch(e){toast('Could not save','err');}};
  const S=()=>{try{return OWMix.Snd;}catch(e){return null;}};
  let SK='ow_da_snd_home';/* the homepage and the hall each have their own sound switch */
  const snOn=()=>{try{return localStorage.getItem(SK)!=='0';}catch(e){return true;}};
  /* ---------- sounds: crowd, claps, glitter, gavel, and the owl's voice ---------- */
  const hush=()=>{try{DS.stop();DS.calmStop();}catch(e){}try{OWHall.A.stopAll();OWHall.V.cancel();}catch(e){}try{document.querySelectorAll('audio,video').forEach(m=>{try{m.pause();}catch(e){}});}catch(e){}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();});addEventListener('pagehide',hush);document.addEventListener('freeze',hush);setInterval(()=>{if(document.hidden)hush();},1500);
  const DS={
    ctx(){const s=S();return s&&snOn()?s.c():null;},
    murmur:null,
    start(){if(this.murmur)return;const S_=S(),c=this.ctx();if(!c)return;const n=S_.noise(c,2);n.loop=true;const bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=.6;g.gain.value=.04;n.connect(bp);bp.connect(g);g.connect(c.destination);n.start();
      const t1=setInterval(()=>{try{g.gain.setTargetAtTime(.025+Math.random()*.045,c.currentTime,.4);bp.frequency.setTargetAtTime(450+Math.random()*500,c.currentTime,.5);}catch(e){}},700);
      const t2=setInterval(()=>{if(!snOn())return;try{const o=c.createOscillator(),f=c.createBiquadFilter(),gg=c.createGain(),t=c.currentTime;o.type='sawtooth';o.frequency.value=120+Math.random()*110;f.type='lowpass';f.frequency.value=600+Math.random()*400;o.connect(f);f.connect(gg);gg.connect(c.destination);gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(.018,t+.12);gg.gain.linearRampToValueAtTime(0,t+.5);o.start(t);o.stop(t+.55);}catch(e){}},1400);
      this.murmur={stop(){clearInterval(t1);clearInterval(t2);try{n.stop();}catch(e){}}};},
    stop(){try{this.calmStop();}catch(e){}if(this.murmur){this.murmur.stop();this.murmur=null;}try{speechSynthesis.cancel();}catch(e){}},
    clap(k){const S_=S(),c=this.ctx();if(!c)return;const t0=c.currentTime,dur=.5+k/40;for(let i=0;i<k;i++){const t=t0+Math.random()*dur,n=S_.noise(c,.035),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=1500+Math.random()*2200;f.Q.value=.8;n.connect(f);f.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);n.start(t);n.stop(t+.06);}},
    glitter(){const S_=S();if(!this.ctx())return;try{S_.gold();[2637,3136,3520,4186,3136,4699].forEach((f,i)=>S_.beep(f,.18,'sine',.1,0,.25+i*.09));}catch(e){}},
    gavel(){const S_=S();if(!this.ctx())return;try{S_.beep(150,.09,'square',.25,70,0);S_.beep(150,.09,'square',.25,70,.2);}catch(e){}},
    calmT:null,
    calm(){if(this.calmT||!snOn()||document.hidden)return;try{if(!this.theme){this.theme=new Audio('assets/audio/home-theme.mp3');this.theme.loop=true;this.theme.preload='auto';}this.theme.volume=.15;const p=this.theme.play();if(p&&p.catch)p.catch(()=>{});this.calmT=1;}catch(e){}},
    calmStop(){if(this.calmT){this.calmT=null;try{this.theme&&this.theme.pause();}catch(e){}}},
    last:0,
    say(t){return;if(!snOn()||!window.speechSynthesis||Date.now()-this.last<1100)return;this.last=Date.now();try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/\u201c|\u201d/g,'')),vs=speechSynthesis.getVoices(),v=vs.find(x=>/^en[-_](US|GB)/i.test(x.lang)&&/female|samantha|zira|google/i.test(x.name))||vs.find(x=>/^en/i.test(x.lang));if(v)u.voice=v;u.lang=v?v.lang:'en-US';u.pitch=1.85;u.rate=1.08;u.volume=.9;speechSynthesis.speak(u);}catch(e){}}
  };
  /* ---------- pictures ---------- */
  const owl=()=>{const d=document.createElement('div');d.className='da-owl';d.innerHTML='<svg viewBox="0 0 130 150"><rect x="6" y="112" width="118" height="12" rx="3" fill="#d4a82e"/><rect x="18" y="124" width="94" height="26" fill="#7a4a24"/><ellipse cx="65" cy="82" rx="38" ry="40" fill="#8a5a3c"/><ellipse cx="65" cy="96" rx="22" ry="26" fill="#f0dcb4"/><ellipse cx="30" cy="92" rx="9" ry="20" fill="#6e4429"/><ellipse cx="100" cy="92" rx="9" ry="20" fill="#6e4429"/><circle cx="48" cy="66" r="15" fill="#fff"/><circle cx="82" cy="66" r="15" fill="#fff"/><g class="da-eyes"><circle cx="49" cy="67" r="7" fill="#1b1b1b"/><circle cx="81" cy="67" r="7" fill="#1b1b1b"/><circle cx="51" cy="64" r="2.2" fill="#fff"/><circle cx="83" cy="64" r="2.2" fill="#fff"/></g><path class="da-beak" d="M58 76 L72 76 L65 90 Z" fill="#f29a1f"/><path d="M52 100 L65 106 L52 112 Z M78 100 L65 106 L78 112 Z" fill="#ff6b57"/><circle cx="65" cy="106" r="4" fill="#b8412f"/><path d="M34 46 L26 22 L50 38 Z M96 46 L104 22 L80 38 Z" fill="#6e4429"/></svg>';return d;};
  const catArt=()=>{const d=document.createElement('div');d.className='da-cat';d.innerHTML='<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="#fffdf6"/><path d="M28 40 L30 20 L44 32 Z M72 40 L70 20 L56 32 Z" fill="#f28a2b" stroke="#222" stroke-width="2.5"/><circle cx="50" cy="55" r="26" fill="#f28a2b" stroke="#222" stroke-width="2.5"/><circle cx="41" cy="52" r="2.5" fill="#222"/><circle cx="59" cy="52" r="2.5" fill="#222"/><path d="M47 60 L50 63 L53 60 Z" fill="#222"/><path d="M30 58 L14 55 M30 63 L14 67 M70 58 L86 55 M70 63 L86 67" stroke="#222" stroke-width="1.5"/></svg>';return d;};
  /* a card for sharing: the framed doodle, the price, the number of bids */
  async function card(a,kind){const W=1200,H=630,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    g.fillStyle='#6d1127';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=60){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,0,30,H);}
    const img=await new Promise(r=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=pub(a.path);});
    const fh=500,fw=fh*.8,fx=70,fy=65;g.fillStyle='#c9972a';g.fillRect(fx-22,fy-22,fw+44,fh+44);g.fillStyle='#e9c25c';g.fillRect(fx-14,fy-14,fw+28,fh+28);g.fillStyle='#fffdf6';g.fillRect(fx,fy,fw,fh);if(img)g.drawImage(img,fx,fy,fw,fh);
    const X=fx+fw+90;g.textAlign='left';g.fillStyle='#f6dfc0';g.font='600 30px system-ui,sans-serif';let t=a.title||'Untitled';if(t.length>26)t=t.slice(0,25)+'\u2026';g.fillText('\u201c'+t+'\u201d',X,130);
    g.fillStyle='#ffd23f';g.font='900 130px system-ui,sans-serif';g.fillText(fmt(a.paid),X,290);g.font='800 44px system-ui,sans-serif';g.fillText('coins',X,345);
    g.fillStyle='#fff';g.font='900 48px system-ui,sans-serif';g.fillText(kind==='won'?'I won it!':'Sold at auction!',X,425);g.fillStyle='#f6dfc0';g.font='600 28px system-ui,sans-serif';g.fillText((a.bids||1)+' bids  \u00b7  '+(a.ai?'AI art \u00b7 ':'')+'Art: '+(a.artist||'a guest'),X,470);
    g.fillStyle='#ffd23f';g.font='900 34px system-ui,sans-serif';g.fillText('Doodle Auction',X,560);g.fillStyle='#f6dfc0';g.font='600 24px system-ui,sans-serif';g.fillText('openwalls.app',X,596);
    return new Promise(r=>c.toBlob(r,'image/png'));}
  async function shareCard(a,kind){let x=null;try{x=await rpc('da_art_x',{p_art:a.id});}catch(e){}const tag=x?' Art by @'+x+'.':'';const txt=(kind==='won'?'I won the auction for \u201c'+(a.title||'Untitled')+'\u201d for '+fmt(a.paid)+' coins!':'My doodle \u201c'+(a.title||'Untitled')+'\u201d sold for '+fmt(a.paid)+' coins!')+tag;
    OWCountry.shareMenu({text:txt+' #DoodleAuction',doShare:async()=>{try{const b=await card(a,kind);await OWCountry.sharePic(b,'doodle-auction.png','Doodle Auction',txt+' #DoodleAuction');}catch(e){toast('Could not make the picture','err');}}});}
  /* confetti and glitter on a canvas laid over the stage */
  function party(host,gold){const cv=document.createElement('canvas');cv.className='da-fx';cv.width=host.clientWidth;cv.height=host.clientHeight;host.append(cv);const g=cv.getContext('2d'),P=[],n=gold?170:90,cols=['#ff5a3c','#ffd23f','#2bb673','#2f7de1','#ff7ab0','#fff'];
    for(let i=0;i<n;i++)P.push({x:Math.random()*cv.width,y:-Math.random()*cv.height*.6,vx:(Math.random()-.5)*2,vy:1.5+Math.random()*3,r:gold?2+Math.random()*4:3+Math.random()*4,c:gold?['#ffd23f','#fff3b0','#ffffff','#f4b400'][i%4]:cols[i%6],a:Math.random()*6,s:gold});
    let t0=performance.now();(function f(t){const dt=t-t0;g.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.a+=.15;g.globalAlpha=clamp(1-dt/4200,0,1);g.fillStyle=p.c;if(p.s){g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha*=.5+.5*Math.sin(p.a*3);g.fillRect(-p.r,-p.r/3,p.r*2,p.r*.66);g.fillRect(-p.r/3,-p.r,p.r*.66,p.r*2);g.restore();}else g.fillRect(p.x,p.y,p.r,p.r*.6);});if(dt<4300&&cv.isConnected)requestAnimationFrame(f);else cv.remove();})(t0);}
  /* v705: full-screen glitter rain + celebrations */
  function rain(ms){const cv=document.createElement('canvas');cv.className='da-rain';cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);const g=cv.getContext('2d'),P=[],N=520,cols=['#ffd23f','#fff3b0','#ffffff','#f4b400','#ffe9a0'];
    for(let i=0;i<N;i++)P.push({x:Math.random()*cv.width,y:-Math.random()*cv.height*(ms/1800),vy:2.2+Math.random()*3.6,vx:(Math.random()-.5)*.6,r:.8+Math.random()*1.7,c:cols[i%5],a:Math.random()*6,tw:Math.random()*5});
    const t0=performance.now();(function f(t){const dt=t-t0;g.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.x+=p.vx+Math.sin(p.a)*.25;p.y+=p.vy;p.a+=.06;const al=clamp(1-Math.max(0,dt-ms)/900,0,1)*(.55+.45*Math.sin(p.a*p.tw+p.tw));if(p.y<cv.height+4&&al>0){g.globalAlpha=al;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();}});if(dt<ms+1000&&cv.isConnected)requestAnimationFrame(f);else cv.remove();})(t0);}
  function burst(cx,cy,col,n,sz){const cv=document.createElement('canvas');cv.className='da-rain';cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);const g=cv.getContext('2d'),P=[];for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=(sz||4)*(.3+Math.random());P.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,c:col[i%col.length]});}
    const t0=performance.now();(function f(t){const dt=t-t0;g.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy=p.vy*.985+.06;g.globalAlpha=clamp(1-dt/1700,0,1);g.fillStyle=p.c;g.fillRect(p.x,p.y,2.4,2.4);});if(dt<1700&&cv.isConnected)requestAnimationFrame(f);else cv.remove();})(t0);}
  function celebrate(kind,name){const W=innerWidth,H=innerHeight,C=[['#ff5a3c','#ffd23f'],['#2f7de1','#fff'],['#2bb673','#ffd23f'],['#ff7ab0','#fff3b0']];
    const one=()=>burst(W*(.15+Math.random()*.7),H*(.15+Math.random()*.4),C[Math.random()*4|0],70,5);
    if(kind==='firework'){one();setTimeout(one,350);}
    else if(kind==='barrage'){for(let i=0;i<9;i++)setTimeout(one,i*330);}
    else{for(let i=0;i<16;i++)setTimeout(one,i*300);rain(5200);try{OWHall.A.chime();}catch(e){}}
    const b=h('div',{class:'da-cheer'},h('b',null,kind==='finale'?'GRAND FINALE!':kind==='barrage'?'Barrage!':'Fireworks!'),h('span',null,(name||'Someone')+' is celebrating'));document.body.append(b);setTimeout(()=>b.remove(),4200);}
  /* ---------- the view ---------- */
  const ago=t=>{if(!t)return'';const s=Math.max(0,(Date.now()-new Date(t).getTime())/1000);if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400){const n=Math.floor(s/3600);return n+(n===1?' hr':' hrs')+' ago';}const n=Math.floor(s/86400);return n+(n===1?' day':' days')+' ago';};
  const etaSec=ahead=>(Math.floor((ahead||0)/6)+1)*30;
  const cdTxt=ms=>{if(ms<=0)return'any moment now';const s=Math.ceil(ms/1000),m=Math.floor(s/60);return m+':'+String(s%60).padStart(2,'0');};
  const cdEl=(ahead,pre)=>{const e=document.createElement('em');e.className='da-cdn';e.dataset.cdt=String(Date.now()+etaSec(ahead)*1000);e.dataset.pre=pre||'';e.textContent=(pre||'')+cdTxt(etaSec(ahead)*1000);return e;};
  const cdTick=()=>document.querySelectorAll('[data-cdt]').forEach(e=>{e.textContent=(e.dataset.pre||'')+cdTxt(+e.dataset.cdt-Date.now());});
  function view(path){
    const v=setView(true);v.classList.add('da-view');document.title='OpenWalls \u00b7 Doodle Auction';
    let alive=true,timers=[],resumeHall=null;const inst={};const T=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t;},stop=()=>{if(alive)SK='ow_da_snd_home';timers.forEach(clearInterval);timers=[];try{DS.calmStop();}catch(e){}try{wallR&&wallR.destroy();}catch(e){}wallR=null;DS.stop();DS.calmStop();try{const HA=OWHall.A;if(!HA.owner||HA.owner===inst){OWHall.V.cancel();OWHall.V.hooks={};HA.hallOn=false;HA.owner=null;HA.stopAll();}}catch(e){}root.classList.remove('hallmode');};
    const onVis=()=>{if(!alive)return;const c=(()=>{try{return S().c();}catch(e){return null;}})();
      if(document.hidden){DS.stop();DS.calmStop();try{c&&c.suspend();OWHall.A.suspend();OWHall.V.cancel();}catch(e){}}
      else{try{c&&c.resume();OWHall.A.resume();}catch(e){}if(cur==='hall'&&resumeHall)resumeHall();if(cur==='hall'&&snOn())OWHall.A.ambience();else if(cur==='home'&&snOn())DS.calm();}};
    document.addEventListener('visibilitychange',onVis);addEventListener('pagehide',()=>{DS.stop();DS.calmStop();try{OWHall.A.stopAll();OWHall.V.cancel();}catch(e){}});
    const bgW=setInterval(()=>{if(!alive){clearInterval(bgW);return;}if(document.hidden){/* app in the background or screen off: everything goes quiet, whatever started it */DS.stop();DS.calmStop();try{const c=S().c();c&&c.suspend();}catch(e){}try{OWHall.A.suspend();OWHall.V.cancel();}catch(e){}}},800);
    const watch=setInterval(()=>{if(!v.isConnected){alive=false;stop();clearInterval(watch);document.removeEventListener('visibilitychange',onVis);}},700);
    const root=h('div',{class:'da'});v.append(root);let me=null;
    const bar=(back)=>{const snd=h('button',{class:'da-snd','aria-label':'Sound on or off',onclick:()=>{try{localStorage.setItem(SK,snOn()?'0':'1');}catch(e){}if(!snOn()){DS.stop();try{OWHall.V.cancel();}catch(e){}}else if(cur==='hall')OWHall.A.ambience();try{OWHall.A.applyMix();}catch(e){}if(snOn()&&0)0;else if(cur==='home')calmOn();snd.textContent=snOn()?'\u{1F50A}':'\u{1F507}';}},snOn()?'\u{1F50A}':'\u{1F507}');
      const nick=h('button',{class:'da-nick',onclick:async()=>{const n=prompt('Your auction name',me&&me.nick||'');if(n==null)return;try{const r=await rpc('da_set_nick',{p_nick:n});me.nick=r;nick.textContent=r;}catch(e){toast(friendlyError(e),'err');}}},me?me.nick:'\u2026');
      const co=h('b',{class:'da-co'},me?fmt(me.coins)+' coins':'');bar.co=co;
      return h('div',{class:'da-bar'},cur==='home'?null:(()=>{const b=h('button',{class:'da-back','aria-label':'Back',onclick:()=>{stop();go(back||'#/');}});b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';return b;})(),nick,h('span',{class:'da-sp'}),window.OWLang?OWLang.btn():null,(cur!=='hall'&&typeof themeButton==='function')?themeButton('da-th'):null,snd,co);};
    let cur='';
    const calmOn=()=>{const go1=()=>{removeEventListener('pointerdown',go1);if(alive&&cur==='home')DS.calm();};if(!snOn())return;DS.calm();addEventListener('pointerdown',go1);};
    async function boot(){
      if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){root.replaceChildren(h('div',{class:'da-pad'},h('h2',null,'Could not sign in'),h('p',null,'Check your connection and try again.')));return;}}
      try{me=await rpc('da_me');}catch(e){root.replaceChildren(h('div',{class:'da-pad'},h('h2',null,'Doodle Auction is not ready'),h('p',null,friendlyError(e))));return;}
      if(me.gift)setTimeout(()=>{try{loginBonus();}catch(e){toast('Daily gift: +'+fmt(me.gift)+' coins!','ok');}},400);
      const wm=/^auction\/wall\/([0-9a-f-]{36})/i.exec(path||'');if(wm){wall(wm[1]);return;}
      const m=/^auction\/(\w+)(?:\/(\d+))?/.exec(path||'');const pg=m?m[1]:'home';
      if(pg==='hall')gate(()=>hall(+m[2]||1));else if(pg==='live')live();else if(pg==='rich')rich();else if(pg==='auto')auto();else if(pg==='gallery')gallery();else if(pg==='mine')mine();else if(pg==='mygallery')mygallery();else if(pg==='badges')badges();else if(pg==='draw')gate(()=>draw());else if(pg==='queue')queue();else home();}
    /* ---- the first-time name ---- */
    function gate(fn){let ok=false;try{ok=localStorage.getItem('ow_da_named')==='1';}catch(e){}
      /* an account's username is not the auction name: if the name is still just the username, ask for a real nickname */
      const un=Auth.user&&!Auth.guest&&Auth.profile&&Auth.profile.username?Auth.profile.username.slice(0,10):'';
      if(ok&&un&&me.nick===un)ok=false;
      if(ok){fn();return;}
      const inp=E_('input',{class:'da-in',maxlength:'10',placeholder:'e.g. CatKing'}),d=h('div',{class:'da-sheet center'},h('div',{class:'da-modal'},h('h3',null,'First, pick a name! (up to 10 characters)'),h('p',null,'Everyone can see it, so please do not use your real name.'),inp,h('div',{class:'da-2'},
        h('button',{class:'da-btn light',onclick:()=>{done(false);}},'Keep \u201c'+me.nick+'\u201d'),h('button',{class:'da-btn gold',onclick:()=>{done(true);}},'Play with this name'))));
      const done=async use=>{if(use){const n=inp.value.trim();if(n.length<2){toast('Type a name with at least 2 letters','err');return;}try{me.nick=await rpc('da_set_nick',{p_nick:n.slice(0,10)});}catch(e){toast(friendlyError(e),'err');return;}}try{localStorage.setItem('ow_da_named','1');}catch(e){}d.remove();fn();};
      root.append(d);setTimeout(()=>inp.focus(),100);}
    const E_=(t,a)=>h(t,a);
    const fmtSecs=n=>{n=Math.max(0,Math.round(n||0));if(n<60)return n+' sec';if(n<3600)return Math.max(1,Math.round(n/60))+' min';const hh=Math.floor(n/3600),mm=Math.round(n%3600/60);return hh+' h'+(mm?' '+mm+' min':'');};
    /* how it was made: AI-made, or hand-drawn with the time it took */
    const madeTag=a=>a?(a.ai?'Made with AI'+(a.secs?' \u00b7 '+fmtSecs(a.secs):''):(a.secs?'Hand-drawn \u00b7 '+fmtSecs(a.secs):'')):'';
    const noteEl=a=>h('div',{class:'da-note'},h('b',null,'Sold! \u201c'+a.title+'\u201d went for '+fmt(a.paid)+' coins'),h('div',{class:'da-row'},h('button',{class:'da-btn gold small',onclick:()=>shareCard({...a,artist:me.nick},'sold')},'Share on X'),h('button',{class:'da-btn small',onclick:async function(){try{await rpc('da_seen',{p_art:a.id});}catch(e){}me.unseen=(me.unseen||[]).filter(x=>x.id!==a.id);this.closest('.da-note').remove();}},'Dismiss')));
    /* ---- home ---- */
    async function home(){cur='home';stop();let L=[];try{L=await rpc('da_halls_list');}catch(e){}if(!alive)return;
      let top=null;try{const g=await rpc('da_gallery',{p_sort:'top',p_limit:1,p_off:0});top=g&&g[0];}catch(e){}if(!alive)return;
      /* the homepage frame shows a featured picture (add new ones to FEATURED); the tag shows the top sale */
      const FEATURED=['assets/featured/01.jpg'];
      const artEl=h('img',{src:FEATURED[Math.floor(Math.random()*FEATURED.length)],alt:'Featured doodle'});const priceT=top?'Top sale '+fmt(top.paid)+' coins':'From 100M coins';
      const hero=h('div',{class:'da-hero2'},h('div',{class:'da-ht'},h('small',null,'Put a price on your art'),h('h1',null,'Doodle',h('br'),'Auction')),h('div',{class:'da-hf'},h('div',{class:'da-hi'},artEl),h('span',{class:'da-hp'},priceT)));
      let myq=[];try{myq=await rpc('da_queue_info');}catch(e){}if(!alive)return;
      const unfinished=OWDoodle.draft.get();
            const tile=(cls,ic,t,sub,fn)=>h('button',{class:'da-tile '+cls,onclick:fn},h('span',{class:'da-ic'},ic),h('b',null,t),h('small',null,sub));
      const LIVE=L.filter(x=>x.path&&(x.phase==='intro'||(x.phase==='open'&&(!x.ends||x.ends+0>(x.now||0)))));const strip=h('div',{class:'da-strip'},...LIVE.map(x=>h('button',{class:'da-sl',onclick:()=>go('#/auction/hall/'+x.id)},h('img',{src:pub(x.path),alt:x.title||''}),h('b',null,fmt(x.price)),h('small',null,x.crowd+' here'))));
      root.replaceChildren(bar('#/auction'),
        h('div',{class:'da-home'},hero,
          unfinished?h('button',{class:'da-resume',onclick:()=>gate(()=>draw())},h('img',{src:unfinished,alt:''}),h('div',null,h('b',null,'You have an unfinished drawing'),h('small',null,'Tap to carry on drawing'))):null,
          ...myq.map(a=>a.status==='live'?h('button',{class:'da-resume da-on',onclick:()=>go('#/auction/hall/'+(a.hall||1))},h('img',{src:pub(a.path),alt:''}),h('div',null,h('b',null,'Your drawing is on now!'),h('small',null,'\u201c'+a.title+'\u201d \u00b7 tap to watch it in Hall '+(a.hall||1)))):h('button',{class:'da-resume',onclick:()=>go('#/auction/queue')},h('img',{src:pub(a.path),alt:''}),h('div',null,h('b',null,'\u201c'+a.title+'\u201d is waiting'),h('small',null,'Starts in about ',cdEl(Math.max(0,a.pos-1),''))))),
          (Auth.user&&Auth.guest)?h('button',{class:'da-resume',onclick:()=>{try{authSheet('signup','Save your account so your doodles and wall are never lost');}catch(e){go('#/me');}}},h('div',null,h('b',null,'Keep your doodles safe'),h('small',null,'Make a free account so nothing is ever lost'))):null,
          (me.unseen||[]).length?h('button',{class:'da-resume',onclick:()=>go('#/auction/mine')},h('div',null,h('b',null,'Your doodle sold!'),h('small',null,(me.unseen.length)+' sold \u00b7 tap to see'))):null,
          (!Auth.user||Auth.guest)?h('div',{class:'da-2 da-auth'},h('button',{class:'da-btn light',onclick:()=>authSheet('signin')},'Log in'),h('button',{class:'da-btn gold',onclick:()=>authSheet('signup','Sign up to keep your wall and coins on every device')},'Sign up')):h('div',{class:'da-2 da-auth'},h('button',{class:'da-btn light',onclick:()=>go('#/me')},'My profile')),
          h('div',{class:'da-tiles'},tile('coral','\u270e','Draw','Make a doodle and sell it',()=>gate(()=>draw())),tile('violet','\u2728','Auto doodle','A brand new one every time',()=>gate(()=>auto())),tile('mint','\u{1F98A}','Enter the hall','Watch and bid',()=>gate(()=>go('#/auction/hall/1'))),tile('sky','\u25cf','Live auctions','Every hall right now',()=>go('#/auction/live'))),
          LIVE.length?h('div',{class:'da-sec'},h('b',null,'Going on right now'),strip):null,
          h('div',{class:'da-list'},
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/rich')},h('b',null,'Expensive walls'),h('small',null,'Collectors with the priciest art')),
            h('button',{class:'da-lrow',onclick:async()=>{try{{await rpc('da_my_room');go('#/edit');};}catch(e){toast(friendlyError(e),'err');}}},h('b',null,'My wall'),h('small',null,'Everything you have won or kept')),
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/gallery')},h('b',null,'Top sales'),h('small',null,'Highest price and newest')),
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/mine')},h('b',null,'My doodles and queue'),h('small',null,'Your place in line')),
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/mygallery')},h('b',null,'My gallery'),h('small',null,'Everything you drew or bought')),
            h('button',{class:'da-lrow da-bhome',onclick:()=>go('#/auction/badges')},h('b',null,'Achievements'),h('small',null,'Collect every badge, win coins, show them on your wall'))),
          promoCards(),
          h('ol',{class:'da-how'},h('li',null,'Draw a doodle, or let the app make one.'),h('li',null,'Doodles go up in the order they arrive. Nobody skips the line.'),h('li',null,'The fox auctions it. The top bidder wins and it hangs on their wall.')),
          h('p',{class:'da-fine'},'The hall takes 10% of each sale. When art is resold, the artist gets 5%. Coins only exist in this game and cannot be exchanged for money. Some bidders are friendly house guests, so doodles can sell even when it is quiet.'),
          h('p',{class:'da-fine'},h('a',{href:'privacy.html'},'Privacy'),' \u00b7 ',h('a',{href:'terms.html'},'Terms'),' \u00b7 ',h('a',{href:'mailto:hello@openwalls.app'},'Contact'))));
      T(cdTick,1000);calmOn();}
    /* ---- every hall, live ---- */
    function live(){cur='live';stop();const grid=h('div',{class:'da-lg'});root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h left'},'Live auctions'),h('p',{class:'da-fine'},'Tap a doodle to enter its hall.'),grid));
      const load=async()=>{if(!alive||cur!=='live')return;try{const l=await rpc('da_halls_list'),off=l.length?l[0].now-Date.now():0;const act=l.filter(x=>x.path&&(x.phase==='intro'||(x.phase==='open'&&(!x.ends||x.ends>(x.now||0)))));if(!act.length){grid.replaceChildren(h('p',{class:'da-fine'},'No bidding right now. Check back in a moment, or draw a doodle to start one.'));return;}grid.replaceChildren(...act.map(x=>{const left=x.phase==='open'?Math.max(0,(x.ends+0-(Date.now()+off))/1000):0;
        return h('button',{class:'da-lc',onclick:()=>go('#/auction/hall/'+x.id)},h('div',{class:'da-lf'},x.path&&x.phase!=='idle'?h('img',{src:pub(x.path),alt:x.title||''}):h('span',null,'Waiting for a doodle')),h('div',{class:'da-lb2'},h('i',{class:left<4&&x.phase==='open'?'low':'',style:'width:'+(x.phase==='open'?Math.min(100,left/12*100):0)+'%'})),h('b',null,x.phase==='idle'?x.name:(x.title||x.name)),h('em',null,x.phase==='idle'?'Empty hall':fmt(x.price)+' coins'),h('small',null,x.crowd+' in the hall'+(x.bids?'   '+x.bids+' bids':'')));}));}catch(e){}};
      load();T(load,2500);}
    /* ---- expensive walls ---- */
    async function rich(){cur='rich';stop();const box=h('div',{class:'da-pad'},h('h1',{class:'da-h left'},'Expensive walls'),h('p',{class:'da-fine'},'Collectors ranked by the value of the art on their wall.'),h('p',null,'\u2026'));root.replaceChildren(bar('#/auction'),box);
      try{const l=await rpc('da_rich',{p_limit:30});box.lastChild.replaceWith(...(l.length?l.map((x,i)=>h('button',{class:'da-rw',onclick:()=>x.room&&go(x.mine?'#/edit':'#/wallof/'+x.room)},h('span',{class:'da-rk'},i+1),h('div',{class:'da-rm'},h('b',null,x.nick),h('small',null,x.count+' doodle'+(x.count>1?'s':'')+' collected')),h('div',{class:'da-rt'},(x.top||[]).map(p=>h('img',{src:pub(p),alt:''}))),h('em',null,fmt(x.value))) ):[h('p',null,'No collections yet. Win an auction and your wall will appear here.')]));}catch(e){box.lastChild.textContent=friendlyError(e);}}
    /* ---- draw ---- */
    const asked=()=>new Promise(res=>{const d=h('div',{class:'da-sheet center'},h('div',{class:'da-modal'},h('h3',null,'You have an unfinished drawing. Continue it?'),h('div',{class:'da-2'},h('button',{class:'da-btn light',onclick:()=>{OWDoodle.draft.clear();d.remove();res(false);}},'Start new'),h('button',{class:'da-btn gold',onclick:()=>{d.remove();res(true);}},'Continue'))));root.append(d);});
    async function draw(base,gen0,carry){cur='draw';let use=base||null,acc=carry||0;const LSd='ow_da_dsecs';
      if(!use&&OWDoodle.draft.get()){if(await asked()){use=OWDoodle.draft.get();try{acc=Number(localStorage.getItem(LSd))||0;}catch(e){}}else{acc=0;}}
      const t0=Date.now(),total=()=>acc+Math.round((Date.now()-t0)/1000);
      OWDoodle.open({base:use,onDone:c=>finished(c,'',gen0||null,total()),onClose:()=>{try{localStorage.setItem(LSd,String(total()));}catch(e){}if(alive)home();}});}
    /* ---- auto doodle: a new picture every time ---- */
    function auto(){cur='auto';stop();let cur_=null,busyA=false,tok=0;const prev=h('div',{class:'da-prev'}),nm=h('h2',{class:'da-h'},'\u00a0');
      const use=h('button',{class:'da-big gold'},'Use this one'),more=h('button',{class:'da-big light'},'Make another'),over=h('button',{class:'da-btn block'},'Draw on it');
      /* a brand new idea every time, painted by the image model through our own server; a quick local doodle if that is unavailable */
      const fromServer=async()=>{const ss=await sb.auth.getSession();const tk=ss&&ss.data&&ss.data.session?ss.data.session.access_token:sb.supabaseKey;
        const t0=Date.now(),ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),110000);
        try{const r=await fetch(sb.supabaseUrl+'/functions/v1/auto-art',{method:'POST',headers:{'Content-Type':'application/json',apikey:sb.supabaseKey,Authorization:'Bearer '+tk},body:'{}',signal:ctl.signal});
          if(!r.ok)throw new Error('status '+r.status);const blob=await r.blob();if(blob.size<2000)throw new Error('empty');
          const title=decodeURIComponent(r.headers.get('X-Title')||'New doodle'),cid=r.headers.get('X-Concept')||String(Date.now());
          const url=URL.createObjectURL(blob),img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url;});
          const c=document.createElement('canvas');c.width=1024;c.height=1024;const cg=c.getContext('2d'),sq=Math.min(img.naturalWidth,img.naturalHeight);cg.fillStyle='#fffdf6';cg.fillRect(0,0,1024,1024);cg.drawImage(img,(img.naturalWidth-sq)/2,(img.naturalHeight-sq)/2,sq,sq,0,0,1024,1024);URL.revokeObjectURL(url);
          return{canvas:c,title:title.slice(0,40),key:'ai-'+cid+'-'+Math.random().toString(36).slice(2,8),secs:Math.round((Date.now()-t0)/1000)};}finally{clearTimeout(to);}};
      const show=d=>{cur_=d;d.canvas.style.cssText='display:block;width:100%';prev.replaceChildren(d.canvas);nm.textContent=d.title;};
      const next=async()=>{if(busyA)return;busyA=true;const my=++tok;[use,more,over].forEach(b=>b.disabled=true);
        prev.replaceChildren(h('div',{class:'da-dream'},h('div',{class:'da-spin'}),h('b',null,'Dreaming up something new\u2026'),h('small',null,'This can take about 20 seconds.')));nm.textContent='\u00a0';
        let d=null;try{d=await fromServer();}catch(e){d=null;}
        if(my!==tok||cur!=='auto')return;
        if(!d){d=OWDoodleGen.make();toast('Made a quick doodle instead.');}
        show(d);busyA=false;[use,more,over].forEach(b=>b.disabled=false);};
      /* "Draw on it" needs the portrait drawing canvas: place the square picture on it without stretching */
      const onCanvas=c=>{if(c.width===1024&&c.height===1024)return c.toDataURL('image/jpeg',.9);const o=document.createElement('canvas');o.width=1024;o.height=1024;const g=o.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,1024,1024);const k=Math.min(1024/c.width,1024/c.height),w=c.width*k,hh=c.height*k;g.drawImage(c,(1024-w)/2,(1024-hh)/2,w,hh);return o.toDataURL('image/jpeg',.9);};
      use.onclick=()=>cur_&&finished(cur_.canvas,cur_.title,cur_.key,cur_.secs);more.onclick=next;over.onclick=()=>cur_&&draw(onCanvas(cur_.canvas));/* drawing on it makes it hand-drawn: no AI tag, and the clock starts from zero */
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('p',{class:'da-fine center'},'Every doodle is a brand new idea. Nobody else gets the same one.'),prev,nm,use,more,over));next();}
    /* ---- after drawing ---- */
    function finished(canvas,title,gen0,secs){const gen=gen0?(secs?gen0.replace(/-s\d+$/,'')+'-s'+secs:gen0):(secs>=5?'hd-'+Math.random().toString(36).slice(2,10)+'-s'+secs:null);const url=canvas.toDataURL('image/jpeg',.9);let busy=false;
      const upload=async()=>{const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.85));return uploadFile('room-images',blob,'jpg','image/jpeg');};
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'Finished!'),h('div',{class:'da-prev'},h('img',{src:url,alt:'Your doodle'})),
        h('button',{class:'da-big gold',onclick:()=>listing(upload,url,title,gen)},'Put it up for auction'),
        h('button',{class:'da-big light',onclick:async function(){if(busy)return;busy=true;this.textContent='Hanging\u2026';try{const p=await upload();await rpc('da_submit',{p_path:p,p_title:title||'My doodle',p_descr:'',p_resell:true,p_start:100000000,p_icon:true,p_keep:true,p_x:null,p_gen:gen||null});OWDoodle.draft.clear();toast('Hung in your room','ok');{await rpc('da_my_room');go('#/edit');};}catch(e){busy=false;this.textContent='Just hang it in my room';toast(friendlyError(e),'err');}}},'Just hang it in my room'),
        h('button',{class:'da-btn block',onclick:()=>{const ai=/^ai-/.test(gen0||'');draw(url,ai?null:gen0,ai?0:secs);}},'Keep drawing'),promoCards()));}
    function listing(upload,url,title,gen){let xs='';try{xs=localStorage.getItem('ow_da_x')||'';}catch(e){}
      const ti=h('input',{class:'da-in',placeholder:'Untitled',maxlength:'60',value:title||''}),de=h('textarea',{class:'da-in',maxlength:'200',rows:'3',placeholder:'e.g. It\u2019s a cat. Probably.'}),rs=h('input',{type:'checkbox',checked:true}),ic=h('input',{type:'checkbox',checked:true}),xi=h('input',{class:'da-in',maxlength:'16',placeholder:'@yourname (optional)',value:xs?'@'+xs:''});
      const pr=h('select',{class:'da-in'},...[[1e6,'1M'],[1e7,'10M'],[1e8,'100M'],[1e9,'1B'],[1e10,'10B'],[5e10,'50B']].map(([n,l])=>h('option',{value:n,selected:n===1e8},l+' coins')));let busy=false;
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'Finished!'),h('div',{class:'da-prev sm'},h('img',{src:url,alt:'Your doodle'})),h('label',{class:'da-lb'},'Title'),ti,h('label',{class:'da-lb'},'Description (up to 200 characters)'),de,
        h('label',{class:'da-lb'},'Your X username'),xi,h('small',{class:'da-fine'},'We tag you when your doodle is shared on X.'),promoCards(),
        h('label',{class:'da-ck'},rs,h('div',null,h('b',null,'Buyers may resell it'),h('small',null,'Uncheck it and buyers can only display it. You get 5% of every resale.'))),h('label',{class:'da-lb'},'Starting price'),pr,
        h('label',{class:'da-ck'},ic,h('div',null,h('b',null,'The winner may use it as a social media icon'),h('small',null,'If you turn this off, it shows as \u201cNot for use as an icon\u201d.'))),
        h('p',{class:'da-fine'},'Your drawing and words are visible to everyone. Please leave out names, contact details, and other people\u2019s artwork or photos. Rude or hurtful doodles are removed when reported, and you may lose the right to list.'),
        h('p',{class:'da-fine'},'Doodles go up in the order they arrive. You can have 3 waiting at a time.'),
        h('button',{class:'da-big gold',onclick:async function(){if(busy)return;busy=true;this.textContent='Sending\u2026';const x=xi.value.replace(/[^A-Za-z0-9_]/g,'').slice(0,15);try{localStorage.setItem('ow_da_x',x);}catch(e){}try{const p=await upload();await rpc('da_submit',{p_path:p,p_title:ti.value,p_descr:de.value,p_resell:rs.checked,p_start:+pr.value,p_icon:ic.checked,p_keep:false,p_x:x||null,p_gen:gen||null});OWDoodle.draft.clear();go('#/auction/queue');}catch(e){busy=false;this.textContent='Send it to the hall';toast(friendlyError(e),'err');}}},'Send it to the hall')));}
    /* ---- the waiting line ---- */
    /* ---- someone's wall: every doodle they won or kept ---- */
    let wallR=null;
    async function wall(rid){cur='wall';const host=h('div',{class:'room'}),card=h('div',{class:'room-card'}),title=h('b',{class:'da-wt'},'Wall');
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad da-wallpad'},h('h1',{class:'da-h'},title),host));host.append(card,h('p',{class:'da-fine'},'\u2026'));
      let d=null;try{d=await rpc('da_wall',{p_room:rid});}catch(e){}
      if(!alive||cur!=='wall')return;
      if(!d){host.replaceChildren(h('p',null,'This wall could not be found.'),h('button',{class:'da-btn',onclick:()=>go('#/auction/rich')},'Expensive walls'));return;}
      title.textContent=(d.is_me?'My wall':d.nick+'\u2019s wall');try{rpc('da_wall_badges',{p_room:rid}).then(bs=>{if(bs&&bs.length&&cur==='wall')title.parentNode.after(h('div',{class:'da-bdrow'},...bs.map(b=>badgeEl(b.key,b.tier,true))));}).catch(()=>{});}catch(e){}const items=(d.items||[]).filter(i=>i.image_path);
      host.querySelector('.da-fine')&&host.querySelector('.da-fine').remove();
      const grid=()=>h('div',{class:'da-gg'},...(items.length?items.map(i=>h('div',{class:'da-gi'},h('img',{src:pub(i.image_path),alt:i.title||'Doodle',loading:'lazy'}),h('b',null,i.title||'Doodle'))):[h('p',null,'Nothing on this wall yet.')]));
      let ok=false;try{ok=typeof OWRoom!=='undefined'&&OWRoom.supported();}catch(e){}
      if(ok){try{wallR&&wallR.destroy();wallR=new OWRoom(card,{edit:false,zoomUI:true,onOpen:it=>{const id=it&&it.props&&it.props.da;if(!id){return;}detail({id,title:it.title,path:it.image_path,image_path:it.image_path,bought:!!d.is_me,mine:false,status:'sold'},d.is_me?'mine':'sold');},onToast:t=>toast(t)});wallR.load(d.room,d.items);host.append(h('p',{class:'da-fine'},'Pinch and drag to look around. '+items.length+' doodle'+(items.length===1?'':'s')+' on this wall.'));}catch(e){ok=false;}}
      if(!ok){card.remove();host.append(grid());}}

    const BD={draw:['Doodler','Draw doodles','Drawings made'],sell:['Seller','Sell your doodles','Drawings sold'],sellbig:['Golden Brush','Sell one drawing for a big price','Biggest sale',1],buy:['Collector','Win doodles at auction','Drawings won'],buybig:['Big Spender','Win a drawing for a big price','Biggest buy',1],pop:['Popular','Get likes on your doodles','Likes received'],watch:['Regular','Watch auctions to the end','Auctions watched'],streak:['Keep coming','Open the app day after day','Days in a row'],smart:['Smart Dealer','Resold a drawing for more than you paid','Secret'],next:['Next time!','A drawing of yours did not sell','Secret'],fan:['Big Fan','Follow 3 artists','Secret']};
    const SEC=[['Draw',['draw']],['Sell',['sell','sellbig']],['Buy',['buy','buybig']],['Popularity',['pop']],['Watch',['watch']],['Keep coming',['streak']],['Secret',['smart','next','fan']]];
    let svgN=0;
    /* the fox: soft orange head, white cheeks and blaze, whiskers, shaded ears */
    const foxHead=u=>'<defs><linearGradient id="fo'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa957"/><stop offset="1" stop-color="#e2601b"/></linearGradient><linearGradient id="fw'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#f6e3cc"/></linearGradient></defs>'
      +'<path d="M14 50 L18 4 L48 26 Z" fill="url(#fo'+u+')"/><path d="M86 50 L82 4 L52 26 Z" fill="url(#fo'+u+')"/><path d="M22 34 L23 14 L39 26 Z" fill="#ffc7a3"/><path d="M78 34 L77 14 L61 26 Z" fill="#ffc7a3"/><path d="M18 4 L24 13 L16 18 Z M82 4 L76 13 L84 18 Z" fill="#5a2a14"/>'
      +'<path d="M50 16 C74 16 94 33 92 55 C90 72 72 84 50 84 C28 84 10 72 8 55 C6 33 26 16 50 16 Z" fill="url(#fo'+u+')"/>'
      +'<path d="M8 55 C22 52 34 62 50 62 C66 62 78 52 92 55 C90 72 72 84 50 84 C28 84 10 72 8 55 Z" fill="url(#fw'+u+')"/><path d="M50 22 C43 33 42 44 50 53 C58 44 57 33 50 22 Z" fill="#fff3e2"/>'
      +'<ellipse cx="34" cy="48" rx="5.2" ry="6.2" fill="#2a1a14"/><ellipse cx="66" cy="48" rx="5.2" ry="6.2" fill="#2a1a14"/><circle cx="36" cy="45.5" r="2" fill="#fff"/><circle cx="68" cy="45.5" r="2" fill="#fff"/>'
      +'<circle cx="22" cy="62" r="5" fill="#ff8d7a" opacity=".45"/><circle cx="78" cy="62" r="5" fill="#ff8d7a" opacity=".45"/>'
      +'<ellipse cx="50" cy="67" rx="5.2" ry="4" fill="#2a1a14"/><path d="M50 71 L50 74 M50 74 Q44 80 38 75 M50 74 Q56 80 62 75" fill="none" stroke="#2a1a14" stroke-width="2.4" stroke-linecap="round"/>'
      +'<path d="M20 66 L3 63 M20 70 L5 75 M80 66 L97 63 M80 70 L95 75" stroke="#b9a58f" stroke-width="1.4" stroke-linecap="round"/>';
    function foxSvg(v){const u=++svgN;
      const sym=v==='star'?'<text x="50" y="100" text-anchor="middle" font-size="21" fill="#d6282f">\u2605</text>':v==='heart'?'<text x="50" y="100" text-anchor="middle" font-size="21" fill="#d6282f">\u2764</text>':'';
      const board=v?'<rect x="47" y="106" width="6" height="8" fill="#7a4b1e"/><rect x="25" y="79" width="50" height="29" rx="5" fill="#f6d27a" stroke="#7a4b1e" stroke-width="3"/>'+sym+'<ellipse cx="28" cy="92" rx="7" ry="6" fill="#e2601b"/><ellipse cx="72" cy="92" rx="7" ry="6" fill="#e2601b"/>':'';
      return '<svg viewBox="0 0 100 116" aria-hidden="true"><path d="M70 100 C96 100 100 74 90 62 C94 82 84 90 66 90 Z" fill="#e2601b"/><path d="M90 62 C94 66 95 70 94 74 C90 70 88 66 90 62 Z" fill="#fff7ec"/><ellipse cx="50" cy="98" rx="27" ry="18" fill="url(#fo'+u+')"/><ellipse cx="50" cy="102" rx="14" ry="12" fill="#fff4e6"/><g>'+foxHead(u)+'</g>'+board+'</svg>';}
    const foxEl=(v,cls)=>{const e=h('div',{class:'ow-fx '+(cls||'')});e.innerHTML=foxSvg(v);return e;};
    /* one-colour fox stamp (for claimed badges and finished login days) */
    const stampFox=(c,bg)=>'<path d="M6 5 L15 16 Q20 14.5 25 16 L34 5 L35 24 Q35 35 20 36 Q5 35 5 24 Z" fill="'+c+'"/><circle cx="14" cy="24" r="2.3" fill="'+bg+'"/><circle cx="26" cy="24" r="2.3" fill="'+bg+'"/><ellipse cx="20" cy="30" rx="2.6" ry="1.9" fill="'+bg+'"/>';
    const foxStamp=(ring,fill,bg)=>{const e=h('div',{class:'da-fstamp'});e.innerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.5" fill="'+bg+'" stroke="'+ring+'" stroke-width="2.4"/><g transform="translate(5 5) scale(.75)">'+stampFox(fill,bg)+'</g></svg>';return e;};
    /* medal scenes: the fox with something that says what the badge is for (60 x 60) */
    function scene(k,u){const g=(id,a,b)=>'<linearGradient id="'+id+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
      const D='<defs>'+g('sg','#fff1a8','#e0a526')+g('wd','#c98a4b','#7a4b1e')+g('rd','#ff6b7f','#c8283a')+g('bl','#7fd3ff','#3b7fd0')+g('pp','#fffaf0','#e9dcc2')+'</defs>';
      const P={
        draw:'<rect x="9" y="11" width="32" height="38" rx="3" fill="url(#pp'+u+')" stroke="#8a6a3a" stroke-width="1.6"/><path d="M15 21 H35 M15 28 H35 M15 35 H28" stroke="#c9b48a" stroke-width="2" stroke-linecap="round"/><g transform="translate(24 46) rotate(-48)"><rect x="0" y="-3.5" width="26" height="7" rx="1.5" fill="url(#sg'+u+')" stroke="#8a6508" stroke-width="1.2"/><polygon points="26,-3.5 35,0 26,3.5" fill="#f5dcb8" stroke="#8a6508" stroke-width="1"/><polygon points="31.5,-1.4 35,0 31.5,1.4" fill="#2a1a14"/><rect x="-5" y="-3.5" width="5" height="7" rx="1.5" fill="#e9728a"/></g>',
        sell:'<ellipse cx="30" cy="51" rx="19" ry="4.5" fill="url(#wd'+u+')"/><g transform="translate(30 25) rotate(-32)"><rect x="-3" y="3" width="6" height="30" rx="3" fill="url(#wd'+u+')" stroke="#5a3414" stroke-width="1.2"/><rect x="-14" y="-7" width="28" height="15" rx="4" fill="url(#sg'+u+')" stroke="#8a6508" stroke-width="1.6"/><rect x="-14" y="-3" width="28" height="2.4" fill="#8a6508" opacity=".35"/></g><path d="M44 12 L47 8 M49 17 L54 15 M40 8 L40 3" stroke="#ffe58a" stroke-width="2" stroke-linecap="round"/>',
        sellbig:'<g transform="translate(30 30) rotate(-40)"><rect x="-22" y="-3" width="28" height="6" rx="3" fill="url(#wd'+u+')" stroke="#5a3414" stroke-width="1.2"/><rect x="5" y="-4.5" width="8" height="9" fill="#d8dde6" stroke="#7b8494"/><path d="M13 -6 C26 -6 30 -1 30 0 C30 1 26 6 13 6 Z" fill="url(#sg'+u+')" stroke="#8a6508" stroke-width="1.3"/></g><path d="M10 49 C18 43 24 54 33 48 C41 43 46 50 52 46" fill="none" stroke="#ffd23f" stroke-width="3.4" stroke-linecap="round"/><path d="M47 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fff3b0"/>',
        buy:'<rect x="26.5" y="30" width="7" height="24" rx="2.5" fill="url(#wd'+u+')" stroke="#5a3414" stroke-width="1.2"/><rect x="10" y="6" width="40" height="30" rx="5" fill="#fffaf0" stroke="#7a4b1e" stroke-width="2.4"/><path d="M30 11 L33.6 19.2 L42.5 20 L35.8 26 L37.8 34.6 L30 30.2 L22.2 34.6 L24.2 26 L17.5 20 L26.4 19.2 Z" fill="url(#rd'+u+')" stroke="#8a1a28" stroke-width="1.2" stroke-linejoin="round"/>',
        buybig:'<path d="M20 52 C9 44 11 31 22 26 L19 17 Q30 20 41 17 L38 26 C49 31 51 44 40 52 Z" fill="url(#sg'+u+')" stroke="#8a6508" stroke-width="2" stroke-linejoin="round"/><path d="M21 15 Q30 10 39 15 L37 19 Q30 22 23 19 Z" fill="#c8283a" stroke="#7a1420" stroke-width="1.4"/><circle cx="30" cy="38" r="8" fill="#ffe58a" stroke="#8a6508" stroke-width="1.6"/><rect x="26.5" y="34.5" width="7" height="7" rx="1" fill="none" stroke="#8a6508" stroke-width="1.6"/>',
        pop:'<path d="M30 53 C8 38 8 18 19 14 C25 12 29 16 30 20 C31 16 35 12 41 14 C52 18 52 38 30 53 Z" fill="url(#rd'+u+')" stroke="#8a1a28" stroke-width="2.2" stroke-linejoin="round"/><path d="M17 22 C17 19 20 17 23 18" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/><path d="M49 8 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 z M10 46 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" fill="#fff3b0"/>',
        watch:'<path d="M3 30 C13 14 47 14 57 30 C47 46 13 46 3 30 Z" fill="#fffaf0" stroke="#1d2447" stroke-width="2.6" stroke-linejoin="round"/><circle cx="30" cy="30" r="11.5" fill="url(#bl'+u+')" stroke="#1d2447" stroke-width="2"/><circle cx="30" cy="30" r="5.6" fill="#10163a"/><circle cx="33.4" cy="26.6" r="2.4" fill="#fff"/><path d="M30 6 V10 M14 10 L16.5 13 M46 10 L43.5 13" stroke="#ffe58a" stroke-width="2.4" stroke-linecap="round"/>',
        streak:'<rect x="8" y="12" width="44" height="40" rx="6" fill="#fffaf0" stroke="#1d2447" stroke-width="2.4"/><path d="M8 24 H52" stroke="#1d2447" stroke-width="2.4"/><rect x="8" y="12" width="44" height="12" rx="6" fill="url(#rd'+u+')" stroke="#1d2447" stroke-width="2.4"/><path d="M18 8 V16 M42 8 V16" stroke="#1d2447" stroke-width="3" stroke-linecap="round"/><path d="M30 49 C22 49 20 41 25 36 C25 40 28 41 28 41 C26 34 32 31 34 25 C38 32 42 36 39 43 C38 47 34 49 30 49 Z" fill="#ff7a1a"/><path d="M31 49 C27 49 26 45 29 42 C30 44 32 44 32 44 C32 41 34 39 35 37 C37 41 38 44 36 47 C35 48 33 49 31 49 Z" fill="#ffd23f"/>',
        smart:'<rect x="7" y="9" width="46" height="42" rx="4" fill="url(#wd'+u+')" stroke="#5a3414" stroke-width="2.2"/><rect x="12" y="14" width="36" height="32" rx="2" fill="#2a1a14" opacity=".35"/><path d="M12 30 H48" stroke="#f6d27a" stroke-width="2"/><g stroke="#f6d27a" stroke-width="1.4"><path d="M18 14 V46 M26 14 V46 M34 14 V46 M42 14 V46"/></g><g fill="#fff3c4" stroke="#8a6508" stroke-width=".8"><circle cx="18" cy="21" r="3"/><circle cx="26" cy="19" r="3"/><circle cx="34" cy="22" r="3"/><circle cx="42" cy="20" r="3"/><circle cx="18" cy="38" r="3"/><circle cx="26" cy="40" r="3"/><circle cx="34" cy="37" r="3"/><circle cx="42" cy="41" r="3"/></g>',
        next:'<circle cx="30" cy="31" r="22" fill="#fffaf0" stroke="#1d2447" stroke-width="2.4"/><circle cx="30" cy="31" r="15.5" fill="url(#rd'+u+')" stroke="#1d2447" stroke-width="1.6"/><circle cx="30" cy="31" r="9" fill="#fffaf0"/><circle cx="30" cy="31" r="4" fill="#c8283a"/><g transform="translate(30 31) rotate(-45)"><rect x="0" y="-1.3" width="30" height="2.6" fill="#8a5a34"/><polygon points="0,-4 -7,0 0,4" fill="#d8dde6" stroke="#5a6070" stroke-width=".8"/><polygon points="30,-1.3 36,-5 36,-1.3" fill="#2fa36b"/><polygon points="30,1.3 36,5 36,1.3" fill="#2fa36b"/></g>',
        fan:'<path d="M30 6 L36.6 19.4 L51.4 21.6 L40.7 32 L43.2 46.7 L30 39.8 L16.8 46.7 L19.3 32 L8.6 21.6 L23.4 19.4 Z" fill="url(#sg'+u+')" stroke="#8a6508" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 44 C17 36 17 26 23 24 C27 23 30 26 30 28 C30 26 33 23 37 24 C43 26 43 36 30 44 Z" fill="url(#rd'+u+')" stroke="#8a1a28" stroke-width="1.6" stroke-linejoin="round"/>'}[k]||'';
      return D+P;}
    const METAL=[['#e6a56a','#a8622c','#7c4318'],['#f4f7fb','#aeb7c4','#7b8494'],['#fff0a6','#e0aa2c','#9c6e0c'],['#e8fbff','#7fd0ee','#3e8fb8']];
    /* the medal: gold frame, metal rosette (bronze / silver / gold / platinum), fox scene, ribbon. off = locked. got = claimed (fox stamp) */
    function badgeSvg(k,tier,off,got){const u=++svgN,m=METAL[Math.min(tier,3)];let ring='',n=14;
      for(let i=0;i<n;i++){const a=i/n*Math.PI*2;ring+='<circle cx="'+(60+Math.cos(a)*36).toFixed(1)+'" cy="'+(56+Math.sin(a)*36).toFixed(1)+'" r="6.2"/>';}
      const gold=off?['#8c8776','#5c584a','#3b382f']:['#fbe49a','#c8961c','#7a5508'];
      return '<svg viewBox="0 0 120 124" width="100%" height="100%"><defs>'
        +'<linearGradient id="gf'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+gold[0]+'"/><stop offset=".45" stop-color="'+gold[1]+'"/><stop offset=".6" stop-color="'+gold[0]+'"/><stop offset="1" stop-color="'+gold[2]+'"/></linearGradient>'
        +'<linearGradient id="pn'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(off?'#2a2f45':'#2b3a7a')+'"/><stop offset="1" stop-color="'+(off?'#161a2c':'#101a3c')+'"/></linearGradient>'
        +'<linearGradient id="mt'+u+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+(off?'#5a6080':m[0])+'"/><stop offset=".5" stop-color="'+(off?'#3a3f5c':m[1])+'"/><stop offset="1" stop-color="'+(off?'#262a40':m[2])+'"/></linearGradient>'
        +'<radialGradient id="ds'+u+'" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="'+(off?'#1b2038':'#3a4fa5')+'"/><stop offset="1" stop-color="'+(off?'#0e1224':'#13204d')+'"/></radialGradient>'
        +'<radialGradient id="gl'+u+'" cx=".5" cy=".45" r=".5"><stop offset="0" stop-color="#ffe58a" stop-opacity="'+(off?0:.35)+'"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient></defs>'
        +'<rect x="2" y="2" width="116" height="118" rx="15" fill="url(#gf'+u+')"/><rect x="8" y="8" width="104" height="106" rx="10" fill="url(#pn'+u+')" stroke="rgba(0,0,0,.45)" stroke-width="1.5"/><rect x="10" y="10" width="100" height="102" rx="8.5" fill="none" stroke="rgba(255,255,255,.25)"/>'
        +'<circle cx="60" cy="56" r="50" fill="url(#gl'+u+')"/>'
        +'<path d="M46 80 L35 112 L48 104 L55 114 L62 82 Z" fill="'+(off?'#3b3f58':'#c8283a')+'" stroke="rgba(0,0,0,.4)"/><path d="M74 80 L85 112 L72 104 L65 114 L58 82 Z" fill="'+(off?'#343850':'#a81d2e')+'" stroke="rgba(0,0,0,.4)"/>'
        +'<g fill="url(#mt'+u+')" stroke="rgba(0,0,0,.35)" stroke-width="1">'+ring+'<circle cx="60" cy="56" r="36"/></g>'
        +'<circle cx="60" cy="56" r="30" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="3"/><circle cx="60" cy="56" r="28.5" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1"/>'
        +'<circle cx="60" cy="56" r="27" fill="url(#ds'+u+')"/>'
        +(off?'<text x="60" y="68" text-anchor="middle" font-size="34" font-weight="800" fill="#6b7196">?</text>':'<g transform="translate(31.5 27.5) scale(.95)">'+scene(k,u)+'</g>')
        +'<path d="M36 40 Q60 26 84 40" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="3" stroke-linecap="round"/>'
        +(got?'<g transform="translate(86 90)"><circle cx="14" cy="14" r="14" fill="#fff4e6" stroke="#c8283a" stroke-width="2.6"/><g transform="translate(3.2 3.2) scale(.56)">'+stampFox('#c8283a','#fff4e6')+'</g></g>':'')
        +'</svg>';}
    function badgeEl(k,tier,small){const e=h('div',{class:'da-bd'+(small?' sm':''),title:(BD[k]||[k])[0]});e.innerHTML=badgeSvg(k,tier,false,false);return e;}
    function supportCard(){return h('div',{class:'da-sup'},foxEl('heart'),h('div',null,h('b',null,'Servers and AI cost real money!'),h('p',null,'Help keep this game free. Your support keeps me going!'),h('button',{class:'da-sbtn',onclick:payInfo},'Support')));}
    function memberCard(){return h('button',{class:'da-pcard gold',onclick:payInfo},foxEl('star'),h('div',null,h('b',null,'Skip the long wait!'),h('small',null,'$2 a month: every 4th place in line is for members, no limit on listings, and 300B coins every month')));}
    function payInfo(){const m=h('div',{class:'da-sheet'},h('div',{class:'da-sh'},h('b',null,'Crypto payment'),h('button',{onclick:()=>m.remove()},'\u00d7')),h('div',{class:'da-dt'},h('p',null,'Payments are made with crypto. The payment link is being set up and will be here very soon.')));root.append(m);}
    function promoCards(){return h('div',{class:'da-promo'},memberCard());}
    function loginBonus(){const st=me.streak||1,cd=((st-1)%7)+1,L=me.ladder||[50,60,70,80,90,100,200];
      const ov=h('div',{class:'da-claim da-login'});const close=()=>ov.remove();
      const tag=n=>h('div',{class:'da-tag'+(n===cd?' now':'')+(n<=cd?' done':'')+(n===7?' last':'')},h('small',null,'Day '+n),h('b',null,L[n-1]+'B'),n<=cd?foxStamp('#1c2b5f','#1c2b5f','#fff4d6'):h('span',{class:'da-tagsp'}));
      ov.append(h('div',{class:'da-lpanel'},foxEl(null,'peek'),h('h2',null,'Login Bonus'),h('p',{class:'da-ls'},'Day '+st+' in a row!'),h('div',{class:'da-tags'},...[1,2,3,4,5,6,7].map(tag)),h('div',{class:'da-gain'},'+'+fmt(me.gift)+' coins'),h('p',{class:'da-fine'},'Tomorrow: '+fmt(me.tomorrow||0)+' coins!'),h('p',{class:'da-fine'},'Miss a day and you go back to Day 1. You keep your coins.'),h('button',{class:'da-btn gold block',onclick:close},'Thanks!')));
      ov.onclick=e=>{if(e.target===ov)close();};document.body.append(ov);}
    const tierLbl=(k,i,df)=>{const t=df.t[i];return BD[k][3]?fmt(t):String(t);};
    async function claimables(){let B;try{B=await rpc('da_badges');}catch(e){return{B:null,list:[]};}const done=new Set((B.claimed||[]).map(c=>c.key+':'+c.tier)),list=[];
      Object.keys(BD).forEach(k=>{const df=B.defs[k];if(!df)return;df.t.forEach((t,i)=>{if((+B.m[k]||0)>=t&&!done.has(k+':'+i))list.push({k,i,r:df.r[i],label:BD[k][0]+(df.t.length>1?' \u00b7 '+tierLbl(k,i,df):'')});});});return{B,list};}
    async function badges(){cur='badges';const box=h('div',{class:'da-pad da-ach-pg'});root.replaceChildren(bar('#/auction'),box);
      const load=async()=>{let B;try{B=await rpc('da_badges');}catch(e){box.replaceChildren(h('p',null,friendlyError(e)));return;}if(!alive||cur!=='badges')return;
        const done=new Set((B.claimed||[]).map(c=>c.key+':'+c.tier)),picks=new Set(B.picks||[]);
        const total=Object.keys(B.defs).reduce((a,k)=>a+B.defs[k].t.length,0),got=done.size;
        const claim=async(k,ti)=>{try{const r=await rpc('da_claim_badge',{p_key:k,p_tier:ti});cheer_(k,ti,r.reward,BD[k][0]);load();}catch(e){toast(friendlyError(e),'err');}};
        const detailSheet=(k,ti,df,have,ready)=>{const m_=h('div',{class:'da-sheet da-bdsheet'},h('div',{class:'da-sh'},h('b',null,BD[k][0]),h('button',{onclick:()=>m_.remove()},'\u00d7')),h('div',{class:'da-dt'},h('div',{class:'da-bd huge'}),h('p',null,BD[k][1]+(df.t.length>1||df.t[0]>1?' ('+tierLbl(k,ti,df)+')':'')+'.'),h('p',{class:'da-fine'},'Reward: +'+df.r[ti]+'B coins'),
          ready?h('button',{class:'da-big gold',onclick:()=>{m_.remove();claim(k,ti);}},'Claim +'+df.r[ti]+'B'):null,
          have&&(B.claimed||[]).some(c=>c.key===k)?h('button',{class:'da-btn block'+(picks.has(k)?' on':''),onclick:async()=>{const n=new Set(picks);if(n.has(k))n.delete(k);else{if(n.size>=3){toast('Pick up to 3 badges','err');return;}n.add(k);}try{await rpc('da_badge_pick',{p_keys:[...n]});m_.remove();load();}catch(e){toast(friendlyError(e),'err');}}},picks.has(k)?'Showing on my wall page (tap to remove)':'Show on my wall page'):null));m_.querySelector('.da-bd').innerHTML=badgeSvg(k,ti,!have,done.has(k+':'+ti));root.append(m_);};
        const track=k=>{const df=B.defs[k],d=BD[k],m=+B.m[k]||0,secret=d[2]==='Secret';
          const nt=df.t.findIndex((t,i)=>!done.has(k+':'+i)),top=nt<0,ti=top?df.t.length-1:nt;
          const meds=df.t.map((t,i)=>{const has=done.has(k+':'+i),ready=!has&&m>=t;
            const bd=h('div',{class:'da-bd'});bd.innerHTML=badgeSvg(k,i,!has&&!ready,has);
            const sub=has?h('small',null,'Claimed'):ready?h('button',{class:'da-recv',onclick:e=>{e.stopPropagation();claim(k,i);}},'Receive'):h('small',null,'+'+df.r[i]+'B');
            const lab=secret&&!has&&!ready?'???':(secret?d[0]:tierLbl(k,i,df));
            return h('div',{class:'da-md'+(has?' got':'')+(ready?' ready':''),onclick:()=>{if(secret&&!has&&!ready)return;detailSheet(k,i,df,has||ready,ready);}},bd,h('b',null,lab),sub);});
          return h('div',{class:'da-trk'+(secret?' sec':'')},secret?null:h('div',{class:'da-trh'},h('span',null,d[2]),h('span',null,top?'Done!':'Now '+(d[3]?fmt(m):m)+' / '+tierLbl(k,ti,df))),secret?null:h('div',{class:'da-pbar'},h('i',{style:{width:Math.min(100,100*m/df.t[ti])+'%'}})),secret?null:h('div',{class:'da-meds'},...meds),secret?meds:null);};
        const head=h('div',{class:'da-achhead'},foxEl(null,'hd'),h('div',null,h('h1',{class:'da-h'},'Achievements'),h('p',null,'Collect every badge'),h('div',{class:'da-pbar big'},h('i',{style:{width:(100*got/total)+'%'}})),h('small',null,got+' of '+total+' collected \u00b7 '+(total-got)+' left')));
        box.replaceChildren(head,...SEC.map(([t,ks])=>h('div',{class:'da-bsec'},h('div',{class:'da-bsh'},t),h('div',{class:'da-bsb'},...ks.map(k=>{const tr=track(k);if(t==='Secret'){return null;}return tr;}).filter(Boolean),t==='Secret'?h('div',{class:'da-meds secrow'},...ks.map(k=>track(k).querySelectorAll('.da-md')).flatMap(x=>[...x])):null))));};
      load();}
    function cheer_(k,t,rw,name){const m=h('div',{class:'da-claim da-reveal'},h('div',{class:'da-rays'}),h('div',{class:'da-spot'}),h('div',{class:'da-rv'},h('small',{class:'da-rt'},'Achievement unlocked!'),h('div',{class:'da-bd huge bdpop'}),h('b',{class:'da-rn'},name||''),h('p',{class:'da-rc'},'+'+(rw/1e9)+'B coins'),h('button',{class:'da-btn gold block',onclick:()=>m.remove()},'Great!')));m.querySelector('.da-bd').innerHTML=badgeSvg(k,t,false,false);root.append(m);
      try{const au=new Audio('assets/audio/auction/crowd-applause.mp3');au.volume=.8;au.play().catch(()=>{});setTimeout(()=>{try{au.pause();}catch(e){}},5500);}catch(e){}
      try{const C=new (window.AudioContext||window.webkitAudioContext)();[523,659,784,1047].forEach((f,i)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.0001,C.currentTime+i*.1);g.gain.exponentialRampToValueAtTime(.25,C.currentTime+i*.1+.03);g.gain.exponentialRampToValueAtTime(.0001,C.currentTime+i*.1+.5);o.connect(g).connect(C.destination);o.start(C.currentTime+i*.1);o.stop(C.currentTime+i*.1+.55);});
        [0,.12,.25].forEach((d,n)=>{const o=C.createOscillator(),g=C.createGain(),t0=C.currentTime+.45+d;o.type='sawtooth';o.frequency.setValueAtTime(260+n*40,t0);o.frequency.exponentialRampToValueAtTime(620+n*60,t0+.5);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.08,t0+.1);g.gain.exponentialRampToValueAtTime(.0001,t0+.8);o.connect(g).connect(C.destination);o.start(t0);o.stop(t0+.85);});}catch(e){}
      try{setTimeout(()=>rain(3500),500);}catch(e){}try{setTimeout(()=>burst(innerWidth/2,innerHeight*.42,'#ffd23f',90,1),600);}catch(e){}}
    function queue(){cur='queue';const box=h('div',{class:'da-pad'});root.replaceChildren(bar('#/auction'),box);
      const load=async()=>{if(!alive)return;try{const q=await rpc('da_queue_info');if(!q.length){box.replaceChildren(h('h2',null,'Nothing waiting'),h('p',null,'All your doodles have had their turn.'),h('button',{class:'da-btn',onclick:()=>go('#/auction/mine')},'See my doodles'));return;}
        box.replaceChildren(h('h1',{class:'da-h'},'Your place in line'),me&&me.member?h('p',{class:'da-fine'},'\u2B50 You are a member. Every 4th place in line is saved for members.'):memberCard(),h('p',{class:'da-fine'},'First come, first served. Your place is kept even if you close the app, and nobody can jump ahead of you.'),...q.map(a=>h('div',{class:'da-q'},h('img',{src:pub(a.path),alt:''}),h('div',null,h('b',null,a.title),a.status==='live'?h('div',null,h('span',{class:'da-live-dot'},'Live now in Hall '+a.hall),h('button',{class:'da-btn small gold',onclick:()=>go('#/auction/hall/'+a.hall)},'Watch your auction')):h('div',null,'Place #'+a.pos+' \u00b7 about '+Math.max(1,Math.round(a.eta/60))+' min')))));}catch(e){}};
      load();T(load,2500);}
    /* ---- my doodles ---- */
    async function mine(){cur='mine';const box=h('div',{class:'da-pad'},h('h1',{class:'da-h'},'My doodles'),h('p',null,'\u2026'));root.replaceChildren(bar('#/auction'),box);
      const label=a=>(a.owned?'You own it':'You drew it')+' \u00b7 '+(a.status==='sold'?'sold '+fmt(a.paid)+(a.ended_at?' \u00b7 '+ago(a.ended_at):''):a.status==='queued'?'waiting':a.status==='live'?'live now':a.status==='unsold'?'no buyer'+(a.ended_at?' \u00b7 '+ago(a.ended_at):''):a.status);
      const relist=a=>h('button',{class:'da-btn small',onclick:async()=>{const n=prompt('Starting price in millions of coins (e.g. 100)','100');if(n==null)return;try{await rpc('da_relist',{p_art:a.id,p_start:Math.round(Math.max(1,+n||100)*1e6)});go('#/auction/queue');}catch(e){toast(friendlyError(e),'err');}}},a.status==='kept'?'Auction it':'Sell again');
      const can=a=>['sold','unsold','kept'].includes(a.status)&&(a.owned||(a.mine_drawn&&a.status==='unsold'));
      const row=a=>h('div',{class:'da-q'},h('img',{src:pub(a.path),alt:''}),h('div',null,h('b',null,a.title),h('div',null,label(a)),can(a)?relist(a):null));
      try{const l=await rpc('da_my_art');box.replaceChildren(h('h1',{class:'da-h'},'My doodles'),...(me&&me.unseen||[]).map(noteEl),h('div',{class:'da-2'},h('button',{class:'da-btn',onclick:()=>go('#/auction/queue')},'My place in line'),h('button',{class:'da-btn',onclick:async()=>{try{{await rpc('da_my_room');go('#/edit');};}catch(e){}}},'My wall')),...(l.length?l.map(row):[h('p',null,'Nothing yet. Draw your first doodle.')]));}catch(e){box.textContent=friendlyError(e);}}
    /* ---- the gallery of everything sold ---- */
    async function gallery(){cur='gallery';let sort='top',q='';try{q=sessionStorage.getItem('ow_da_q')||'';sessionStorage.removeItem('ow_da_q');}catch(e){}const grid=h('div',{class:'da-gg'}),tabs=h('div',{class:'da-3'}),inp=h('input',{type:'search',class:'da-search',placeholder:'Title, note or artist',maxlength:'40',value:''}),go_=h('button',{class:'da-btn gold',onclick:()=>{q=inp.value.trim();load();}},'Search');
      inp.addEventListener('keydown',e=>{if(e.key==='Enter'){q=inp.value.trim();load();}});
            root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'Top sales'),h('div',{class:'da-sbar'},inp,go_),tabs,grid));
      const card=a=>h('button',{class:'da-gc',onclick:()=>detail(a,'sold')},h('div',{class:'da-fr fr-'+(a.frame||'gold')},lowQ(a.path,a.title)),h('b',null,a.title),h('em',null,fmt(a.paid)+' coins'),h('small',null,'Art: '+a.artist+(a.likes?'  \u2665'+a.likes:'')));
      const load=async()=>{[...tabs.children].forEach((b,k)=>b.classList.toggle('on',['top','new','liked'][k]===sort));grid.replaceChildren(h('p',null,'\u2026'));try{const l=await rpc('da_gallery_q',{p_sort:sort,p_limit:40,p_off:0,p_q:q});grid.replaceChildren(...(l.length?l.map(card):[h('p',null,q?'No doodles match "'+q+'".':'Nothing has sold yet.')]));}catch(e){grid.textContent=friendlyError(e);}};
      inp.value=q;tabs.append(h('button',{class:'da-btn on',onclick:()=>{sort='top';load();}},'Highest price'),h('button',{class:'da-btn',onclick:()=>{sort='new';load();}},'Newest'),h('button',{class:'da-btn',onclick:()=>{sort='liked';load();}},'Most liked'));load();
}
    async function mygallery(){cur='mygallery';let all=[],f='all';const g2=h('div',{class:'da-gg'}),t2=h('div',{class:'da-3 da-4'});
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'My gallery'),h('p',{class:'da-fine'},'Everything you drew or bought, and the drawings you liked. Tap a picture to open it.'),promoCards(),t2,g2));
      const when=a=>a.status==='sold'?(a.mine?'Sold \u00b7 ':a.bought?'Bought \u00b7 ':'')+fmt(a.paid)+' coins'+(a.ended_at?' \u00b7 '+ago(a.ended_at):''):a.status==='unsold'?'Not sold'+(a.ended_at?' \u00b7 '+ago(a.ended_at):''):'';
      const gcard=a=>{const b=h('button',{class:'da-gc',onclick:()=>detail(a,'mine')},h('div',{class:'da-fr fr-'+(a.frame||'nof')},h('img',{src:pub(a.path),alt:a.title,loading:'lazy',draggable:'false'})),h('b',null,a.title),a.status==='queued'?cdEl(a.ahead,'Starts in about '):a.status==='live'?h('em',{class:'da-cdn'},'On the stage now!'):h('em',null,when(a)),h('small',null,'Art: '+a.artist+(a.liked&&!a.mine&&!a.bought?'  \u2665 liked':'')));
        if(a.status==='queued')return h('div',{class:'da-gw'},b,h('button',{class:'da-btn gold small',onclick:()=>go('#/auction/live')},'Go to a hall'),h('small',{class:'da-fine'},'Watching in a hall moves your turn up a little faster'));
        if(a.status==='live')return h('div',{class:'da-gw'},b,h('button',{class:'da-btn gold small',onclick:()=>go('#/auction/hall/'+(a.hall||1))},'Go to its hall'));
        return b;};
      const K=['all','mine','bought','liked'],has=(a,k)=>k==='all'||(k==='mine'&&a.mine)||(k==='bought'&&a.bought)||(k==='liked'&&a.liked);
      const show=()=>{const m=all.filter(a=>has(a,f));[...t2.children].forEach((b,k)=>b.classList.toggle('on',K[k]===f));g2.replaceChildren(...(m.length?m.map(gcard):[h('p',null,'Nothing here yet.')]));};
      const load=async()=>{try{all=await rpc('da_my_gallery');}catch(e){g2.textContent=friendlyError(e);return false;}return true;};
      if(!await load())return;
      const n=k=>all.filter(a=>has(a,k)).length,lab=['All','Your drawing','Bought','Liked'];
      K.forEach((k,x)=>{const b=h('button',{class:'da-btn'+(x?'':' on'),onclick:()=>{f=k;show();}},lab[x]+' '+n(k));t2.append(b);});show();
      T(cdTick,1000);T(async()=>{const before=JSON.stringify(all.map(a=>a.status+a.ahead));if(await load()&&JSON.stringify(all.map(a=>a.status+a.ahead))!==before){[...t2.children].forEach((b,x)=>b.textContent=lab[x]+' '+n(K[x]));show();}},20000);}
    const FRN={black:'Black',white:'White',polaroid:'Polaroid',wood:'Wood',chocolate:'Chocolate',sakura:'Sakura',silver:'Silver',starry:'Starry sky',rainbow:'Rainbow',gold:'Gold',neon:'Neon',royal:'Royal'},FRP={wood:30e9,chocolate:50e9,sakura:100e9,silver:150e9,starry:300e9,rainbow:500e9,gold:800e9,neon:2e12,royal:5e12};
    function framePick(a,sh){const box=h('div',{class:'da-fp'},h('b',null,'Change the frame'));let own=[];const grid=h('div',{class:'da-fg'});box.append(grid);
      const draw=()=>{grid.replaceChildren(...[['none','None'],...Object.entries(FRN)].map(([k,l])=>{const pr=FRP[k],lock=pr&&!own.includes(k),cur=(a.frame||'none')===k;
        const sw=h('div',{class:'da-fr sw fr-'+(k==='none'?'nof':k)},h('i'));
        const b=h('button',{class:'da-fsw'+(cur?' on':'')},sw,h('b',null,l),h('small',null,pr?(lock?fmt(pr):'Owned'):'Free'));
        b.onclick=async()=>{try{if(lock){if(!confirm('Buy the '+l+' frame for '+fmt(pr)+' coins?'))return;const r=await sb.rpc('da_buy_frame',{p_key:k});if(r.error)throw r.error;own=r.data.frames;}await rpc('da_set_art_frame',{p_art:a.id,p_key:k});a.frame=k==='none'?null:k;const fr=sh&&sh.querySelector('.da-dt>.da-fr');if(fr)fr.className='da-fr fr-'+(a.frame||'nof');draw();toast('Frame saved','ok');}catch(e){toast(e.message||'Could not save','err');}};return b;}));};
      draw();sb.rpc('da_frames').then(r=>{if(r&&Array.isArray(r.data)){own=r.data;draw();}});return box;}
    function viewer(a,full){const v=h('div',{class:'da-viewer',onclick:()=>v.remove()},full?h('img',{src:pub(a.path),alt:a.title,draggable:'false'}):lowQ(a.path,a.title),h('button',{class:'da-vx'},'\u00d7'));root.append(v);}
    const resell=a=>{const n=prompt('Starting price in millions of coins (e.g. 100)','100');if(n==null)return;rpc('da_relist',{p_art:a.id,p_start:Math.round(Math.max(1,+n||100)*1e6)}).then(()=>go('#/auction/queue')).catch(e=>toast(friendlyError(e),'err'));};
    /* mode 'sold': a sold doodle seen by anybody (read only, no saving). mode 'mine': my own gallery (view, save, resell, frame, delete) */
    function saveChoice(a){const m_=h('div',{class:'da-sheet'},h('div',{class:'da-sh'},h('b',null,'Which one do you want to save?'),h('button',{onclick:()=>m_.remove()},'\u00d7')),h('div',{class:'da-dt'},h('p',null,'You paid '+fmt(a.paid||0)+' coins'),
      h('button',{class:'da-big light',onclick:()=>{m_.remove();saveImage(a);}},h('b',null,'With the SOLD mark'),h('small',null,'You can still resell it later')),
      h('button',{class:'da-big gold',onclick:async()=>{if(!confirm('Save the clean picture? You will not be able to resell this drawing. This cannot be undone.'))return;try{await rpc('da_clean_save',{p_art:a.id});a.resell=false;m_.remove();await saveImage(a,true);}catch(e){toast(friendlyError(e),'err');}}},h('b',null,'Clean picture'),h('small',null,'You won\u2019t be able to resell this drawing. This can\u2019t be undone')),
      h('button',{class:'da-btn block',onclick:()=>m_.remove()},'Cancel')));root.append(m_);}
    function detail(a,mode){const own=mode==='mine',extra=h('div',{class:'da-pg'}),fpHost=h('div'),sold=a.status==='sold'||a.status==='unsold'||!a.status;let X=null;
      const pgl=async()=>{try{X=await rpc('da_art_page',{p_art:a.id});if(!X)return;extra.replaceChildren();
        const hi=(X.history||[]).slice().reverse().map(r=>h('li',null,h('b',null,fmt(r.price)+' coins'),h('span',null,' ('+(r.buyer||'a guest')+') \u00b7 '+ago(r.at))));
        const ab=h('button',{class:'da-btn',onclick:()=>{try{sessionStorage.setItem('ow_da_q',X.artist);}catch(e){}sh.remove();go('#/auction/gallery');if(cur==='gallery')gallery();}},h('b',null,'Art: '+X.artist),h('small',null,'See this artist\'s drawings'));
        const fb=h('button',{class:'da-btn'+(X.following?' on':'')},X.following?'Following':'Follow this artist');fb.onclick=async()=>{try{const r=await rpc('da_follow_toggle',{p_artist:X.artist_id});X.following=r;fb.textContent=r?'Following':'Follow this artist';fb.classList.toggle('on',r);}catch(e){toast(friendlyError(e),'err');}};
        extra.append(ab,X.me_artist?null:fb,h('h3',null,'Price history'),h('p',{class:'da-fine'},'Current price: '+fmt(X.paid||a.paid||0)+' coins \u00b7 current owner: '+(X.owner||a.buyer||'')),h('ul',{class:'da-hist'},...(hi.length?hi:[h('li',null,'No sales yet')])),X.lock_until&&own?h('p',{class:'da-fine'},'You can resell this after '+new Date(X.lock_until).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+' (20 minutes after buying).'):null);
        if(own&&a.bought&&X.icon_ok)iconBox.append(h('div',{class:'da-note'},h('b',null,'You won this drawing, so you may freely use it as a social media icon and so on.'),h('small',null,'(Winners may not claim they drew it or use it commercially)')));
        if(X.x)extra.prepend(h('a',{class:'da-xl',href:'https://x.com/'+X.x,target:'_blank',rel:'noopener'},'Artist\u2019s X: @'+X.x));
      }catch(e){}};
      const q_=own&&a.mine&&(a.status==='queued'||a.status==='live');
      const queueBox=q_?h('div',null,h('button',{class:'da-big red',onclick:()=>go('#/auction/hall/'+(a.hall||1))},'\u25b6 Wait in its hall'),a.status==='queued'?h('p',{class:'da-fine da-red'},'On auction \u00b7 '+a.ahead+' ahead (about '+Math.max(1,Math.round(etaSec(a.ahead)/60))+' min)'):h('p',{class:'da-fine da-red'},'On stage now!'),a.status==='queued'?h('button',{class:'da-btn',onclick:async()=>{if(!confirm('Withdraw this drawing from the auction?'))return;try{await rpc('da_withdraw',{p_art:a.id});toast('Withdrawn. It is on your wall now.','ok');sh.remove();mygallery();}catch(e){toast(friendlyError(e),'err');}}},'Withdraw from auction'):null):null;
      const iconBox=h('div');
      const canSell=own&&(a.status==='sold'||a.status==='unsold')&&((a.bought&&a.resell!==false)||(a.mine&&a.status==='unsold'));
      const rm=async(del)=>{if(!confirm(del?'Delete this drawing? This cannot be undone.':'Remove it from your wall?'))return;try{if(del){const r=await rpc('da_remove_art',{p_art:a.id});toast(r==='deleted'?'Drawing deleted':'Removed from your gallery','ok');sh.remove();mygallery();}else{await rpc('da_unhang',{p_art:a.id});toast('Removed from your wall','ok');}}catch(e){toast(friendlyError(e),'err');}};
      const sh=h('div',{class:'da-sheet'},h('div',{class:'da-sh'},h('b',null,a.title),h('button',{onclick:()=>sh.remove()},'\u00d7')),h('div',{class:'da-dt'},
        h('div',{class:'da-fr fr-'+(a.frame||(own?'nof':'gold'))},own&&(a.mine||a.bought)?h('img',{src:pub(a.path),alt:a.title,draggable:'false'}):lowQ(a.path,a.title),(!own&&a.status!=='unsold')?h('span',{class:'da-stamp'},'SOLD'):null),
        queueBox,
        own?h('div',{class:'da-2'},h('button',{class:'da-btn',onclick:()=>viewer(a,a.mine||a.bought)},'View artwork'),h('button',{class:'da-btn',onclick:()=>a.mine?saveImage(a):saveChoice(a)},'Save image')):null,
        own&&!a.mine?h('p',{class:'da-fine'},'Only the artist can download the clean artwork in HD.'):null,iconBox,
        h('h2',null,a.title+(a.likes?'  \u2661'+a.likes:'')),a.descr?h('p',null,a.descr):null,
        h('p',{class:'da-fine'},(madeTag(a)?madeTag(a)+' \u00b7 ':'')+(a.bids?a.bids+' bids':'')+(a.sales>1?' \u00b7 resold '+(a.sales-1)+' time(s)':'')),
        extra,
        own?h('div',{class:'da-act'},a.status==='sold'?h('button',{class:'da-btn',onclick:()=>shareCard(a,'sold')},'Share the result'):null,canSell?h('button',{class:'da-big gold',onclick:()=>resell(a)},a.status==='unsold'?'Auction it again':'Resell'):null):null,
        fpHost,
        own?h('div',{class:'da-2'},h('button',{class:'da-btn danger',onclick:()=>rm(true)},'Delete drawing')):null,
        !own?h('div',{class:'da-2'},h('button',{class:'da-btn',onclick:async()=>{if(!confirm('Report this doodle?'))return;try{await rpc('da_report',{p_art:a.id});toast('Thanks. We will take a look.','ok');}catch(e){toast(friendlyError(e),'err');}}},'Report'),h('button',{class:'da-btn',onclick:()=>sh.remove()},'Close')):null));
      if(own&&(a.mine||a.bought))fpHost.append(framePick(a,sh));root.append(sh);pgl();}
    /* ---- the hall ---- */
    function hall(id){cur='hall';stop();SK='ow_da_snd';OWHall.A.hallOn=true;OWHall.A.owner=inst;const HW=OWHall,A=HW.A,V=HW.V,words=HW.words;A.init();A.applyMix();A.ambience();root.classList.add('hallmode');addEventListener('pointerdown',()=>A.resume(),{once:true});T(()=>{if(!document.hidden)A.keepAlive();},2500);['touchend','click'].forEach(ev=>addEventListener(ev,()=>{if(alive&&cur==='hall'&&!document.hidden)A.keepAlive();},{passive:true}));V.hooks.speak=(on_,wave)=>og.speak(on_,wave);
      A.ready&&A.ready.then(()=>{const S=OWHall.script();V.prefetch([[S.welcome[0],'welcome'],...S.fu.filter(f=>typeof f==='string').map(t=>[t,'bid']),[S.nobid[0],'none'],[S.twice[0],'final'],[S.last,'final'],[S.sold,'sold'],[S.unsold[0],'none']]);});
      const og=HW.owl(),owlEl=og.el;
      const bubble=h('div',{class:'da-bub'},'\u2026'),pic=h('div',{class:'da-pic'}),heart=h('button',{class:'da-heart'},'\u2661',h('b',null,'0')),hi=heart.firstChild,hc=heart.lastChild,dim=h('div',{class:'da-dim'}),spot=h('div',{class:'da-spot'}),
        stage=h('div',{class:'da-stage'},h('div',{class:'da-wall'}),h('div',{class:'da-cur l'}),h('div',{class:'da-cur r'}),h('div',{class:'da-val'}),h('div',{class:'da-floor'}),owlEl,bubble,dim,spot,pic,heart);
      const title=h('b',{class:'da-t'},'\u00a0'),artist=h('span',{style:{whiteSpace:'pre-line'}},'\u00a0'),rep=h('button',{class:'da-rep'},'Report'),bidder=h('button',{class:'da-bn'},'\u00a0'),price=h('div',{class:'da-pr'},'\u2014'),cd=h('b',{class:'da-cd'},''),prog=h('i'),hl=h('small',null,'\u2026'),oh=h('button',{class:'da-oh',onclick:()=>go('#/auction/live')},'Other halls');
      const mq=h('div',{class:'da-mq',hidden:true}),cv=h('canvas',{class:'da-crowd',height:'150'}),padd=h('div',{class:'da-pad-no'},h('small',null,'Paddle'),h('b',null,'--')),bid=h('button',{class:'da-bid',disabled:true},'Raise paddle'),jump=h('button',{class:'da-jump'},'Jump'),pick=h('button',{class:'da-pick'},'Pick a price'),allin=h('button',{class:'da-allin'},'ALL IN!!'),hint=h('div',{class:'da-hint'},'\u00a0');
      const topbar=bar('#/auction');
      const mixBtn=h('button',{class:'da-snd','aria-label':'Volume mixer',onclick:()=>mixer()},'\u2699');const sb_=topbar.querySelector('.da-snd');if(sb_)sb_.insertAdjacentElement('beforebegin',mixBtn);
      root.replaceChildren(topbar,stage,h('div',{class:'da-info'},h('div',null,title,artist),rep),h('div',{class:'da-hl da-hl2'},hl,oh),h('div',{class:'da-pbox'},bidder,h('div',{class:'da-prow'},price,cd),h('div',{class:'da-prog'},prog)),mq,cv,h('div',{class:'da-ctl'},padd,h('div',{class:'da-bids'},bid,h('div',{class:'da-2 da-3b'},jump,pick,allin),hint)));
      const cr=HW.crowd(cv);cr.start(()=>alive&&cur==='hall'&&cv.isConnected);
      let st=null,off=0,artId=null,won=false,L=null,lastPhase=null,first=true,welcomed=false;
      const voiceRow=()=>{const vs=V.list();if(!vs.length)return h('p',{class:'da-fine'},'No English voices found on this phone. In your phone settings, open Text-to-speech and install an English (UK) voice, then reopen the app.');
        const sel=h('select',{class:'da-in'},h('option',{value:''},'Best match'),...vs.map(v=>h('option',{value:v.voiceURI,selected:v===V.voice&&LS_('ow_da_voice')===v.voiceURI},v.name+' ('+v.lang+')')));
        sel.onchange=()=>{V.choose(sel.value);V.cancel();setTimeout(()=>V.say('Ladies and gentlemen, welcome. Our next lot is ready.','welcome',5),150);};
        return h('label',{class:'da-mx'},h('span',null,'Fox voice on this phone'),sel,h('small',{class:'da-fine'},'Pick the most natural English voice. A UK voice sounds best.'));};
      const LS_=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
      const aniRow=()=>{const sel=h('select',{class:'da-in'},h('option',{value:'fox',selected:HW.animal()==='fox'},'Fox'),h('option',{value:'owl',selected:HW.animal()==='owl'},'Owl'));sel.onchange=()=>{try{localStorage.setItem('ow_da_animal',sel.value);}catch(e){}toast('Auctioneer changed. Re-enter the hall to see them.');};return h('label',{class:'da-mx'},h('span',null,'Auctioneer'),sel);};
      const vlRow=()=>{const cur_=OWHall.vlang(),sel=h('select',{class:'da-in'},...[['en','English'],['ja','\u65e5\u672c\u8a9e (energetic)'],['fr','Fran\u00e7ais']].map(([v,n])=>h('option',{value:v,selected:v===cur_},n)));
        sel.onchange=()=>{try{localStorage.setItem('ow_da_vlang',sel.value);}catch(e){}V.cancel();V.remoteOK=null;V.fails=0;V.offUntil=0;const S=OWHall.script();V.prefetch([[S.welcome[0],'welcome'],...S.fu.filter(f=>typeof f==='string').map(t=>[t,'bid']),[S.nobid[0],'none'],[S.twice[0],'final'],[S.last,'final'],[S.sold,'sold'],[S.unsold[0],'none']]);toast(sel.value==='ja'?'\u65e5\u672c\u8a9e\u306e\u58f0\u306b\u3057\u307e\u3057\u305f':sel.value==='fr'?'Voix fran\u00e7aise activ\u00e9e':'Voice set to English');setTimeout(()=>V.say(S.welcome[0],'welcome',5),200);};
        return h('label',{class:'da-mx'},h('span',null,'Voice language'),sel);};
      const FV={en:[['en-GB-Ollie:DragonHDLatestNeural','Ollie HD, British'],['en-GB-Ryan:DragonHDLatestNeural','Ryan HD, British'],['en-GB-RyanNeural','Ryan, British'],['en-GB-ThomasNeural','Thomas, British, young'],['en-GB-OllieMultilingualNeural','Ollie, British, deep'],['en-GB-AlfieNeural','Alfie, British'],['en-GB-ElliotNeural','Elliot, British'],['en-GB-NoahNeural','Noah, British'],['en-GB-OliverNeural','Oliver, British'],['en-GB-SoniaNeural','Sonia, British, woman'],['en-GB-LibbyNeural','Libby, British, woman'],['en-GB-MaisieNeural','Maisie, British, girl'],['en-US-AndrewMultilingualNeural','Andrew, American'],['en-US-BrianMultilingualNeural','Brian, American'],['en-US-GuyNeural','Guy, American'],['en-AU-WilliamNeural','William, Australian'],['en-IE-ConnorNeural','Connor, Irish']],
        ja:[['ja-JP-Masaru:DragonHDLatestNeural','Masaru HD'],['ja-JP-Nanami:DragonHDLatestNeural','Nanami HD (woman)'],['ja-JP-KeitaNeural','Keita'],['ja-JP-DaichiNeural','Daichi'],['ja-JP-NaokiNeural','Naoki'],['ja-JP-MasaruMultilingualNeural','Masaru'],['ja-JP-NanamiNeural','Nanami (woman)'],['ja-JP-AoiNeural','Aoi (girl)']],
        fr:[['fr-FR-Remy:DragonHDLatestNeural','Remy HD'],['fr-FR-Vivienne:DragonHDLatestNeural','Vivienne HD (woman)'],['fr-FR-HenriNeural','Henri'],['fr-FR-RemyMultilingualNeural','Remy'],['fr-FR-AlainNeural','Alain'],['fr-FR-ClaudeNeural','Claude'],['fr-FR-DeniseNeural','Denise (woman)'],['fr-FR-EloiseNeural','Eloise (girl)']]};
      const fvRow=()=>{const lg=OWHall.vlang(),cur_=LS_('ow_da_v_'+lg)||FV[lg][0][0],sel=h('select',{class:'da-in'},...FV[lg].map(([v,n])=>h('option',{value:v,selected:v===cur_},n)));
        const play=()=>{V.cancel();V.remoteOK=null;V.fails=0;V.offUntil=0;const S=OWHall.script();setTimeout(()=>V.say(S.welcome[0],'welcome',5),150);};
        sel.onchange=()=>{try{localStorage.setItem('ow_da_v_'+lg,sel.value);}catch(e){}toast('Voice changed');};
        return h('label',{class:'da-mx'},h('span',null,'Fox voice'),sel);};
      const mixer=()=>{const row=(k,lab)=>{const r=h('input',{type:'range',min:'0',max:'1',step:'0.05',value:String(HW.mix[k])});r.oninput=()=>A.setMix(k,+r.value);return h('label',{class:'da-mx'},h('span',null,lab),r);};
        const sh=modal(h('div',{class:'da-sh'},h('b',null,'Hall sound'),h('button',{onclick:()=>sh.remove()},'\u00d7')));sh.append(h('div',{class:'da-dt left'},row('voice','Fox voice'),row('amb','Background ambience'),row('sfx','Sound effects'),row('mus','Music'),vlRow(),h('p',{class:'da-fine'},'The speaker icon turns everything on or off.')));};
      const modal=(el)=>{const sh=h('div',{class:'da-sheet'},el);root.append(sh);return sh;};
      /* what the owl says: the words he speaks, and the text shown in the bubble */
      const say=(spoken,shown,style,prio,key)=>{if(!L)return;if(key){if(L.said[key])return;L.said[key]=1;}bubble.textContent=shown||spoken;og.say(Math.max(1600,spoken.length*68));V.say(spoken,style,prio);};
      const pair=fn=>[fn(words,'w'),fn(fmt,'f')];
      const nextWho=()=>pick_(['the gentleman in the front row','the lady in the middle row','the distinguished bidder at the back']);
      const pick_=a=>a[Math.floor(Math.random()*a.length)];
      const SCR=()=>OWHall.script();
      const ack=(first,pp,nn,cn)=>{const S=SCR(),p=pp==null?st.price:pp,n=nn==null?st.next:nn,cnt=cn==null?st.bids:cn;if(first)return[[S.first(S.w(p)),S.first(fmt(p))],'open'];
        const hot=cnt>=4,T=hot?S.hot:S.norm,i=cnt%T.length;return[[T[i](S.w,p,n),T[i](fmt,p,n)],hot?'hot':'bid'];};
      const pq=[],pfd=new Set();let pqBusy=false;
      const shortAck=(pp)=>{const S=SCR(),p=pp==null?st.price:pp,L2=OWHall.vlang(),suf=L2==='fr'?' pi\u00e8ces !':L2==='ja'?'\uff01':'!';return[[S.w(p)+suf,fmt(p)+'!'],'fast',S.w(p),suf];};
      const fuT={t:0};
      const scheduleFu=()=>{clearTimeout(fuT.t);if(pq.length||pqBusy||!L)return;const nb=L.bids,lot=L.id;
        fuT.t=setTimeout(()=>{if(!L||L.id!==lot||L.bids!==nb||pq.length||pqBusy||L.said.g1||L.said.sold||L.said.unsold||!st||st.phase!=='open'||!st.bids)return;
          const S=SCR(),f=S.fu[(L.fu=L.fu||0)%S.fu.length];L.fu++;const sp=typeof f==='function'?f(S.w,st.next):f,sh=typeof f==='function'?f(fmt,st.next):f;
          bubble.textContent=sh;og.say(Math.max(1500,sp.length*60));V.say(sp,'bid',2,null,()=>!!L&&L.id===lot&&L.bids===nb);},1300);};
      const pump=()=>{if(pqBusy||!L)return;let it=pq.shift();if(!it)return;pqBusy=true;let fin=false;const done=()=>{if(fin)return;fin=true;pqBusy=false;pump();if(!pqBusy&&!pq.length)scheduleFu();};
        if(!L||L.id!==it.lot||L.said.sold||L.said.unsold){pqBusy=false;pump();return;}bubble.textContent=it.sh;og.say(Math.max(1500,it.sp.length*60));const ok=V.say(it.sp,it.style,2,done,()=>!!L&&L.id===it.lot&&!L.said.sold&&!L.said.unsold);if(ok===false){pqBusy=false;pq.unshift(it);if(pq.length>6)pq.length=6;setTimeout(pump,450);}else setTimeout(done,16000);};
      const pickPrice=()=>{const inp=h('input',{class:'da-in',type:'number',inputmode:'decimal',min:'0',step:'any',value:String(+(st.next/1e9).toFixed(3))}),un=h('select',{class:'da-in'},h('option',{value:1e6},'M'),h('option',{value:1e9,selected:true},'B'),h('option',{value:1e12},'T'));const sh=modal(h('div',{class:'da-sh'},h('b',null,'Pick a price'),h('button',{onclick:()=>sh.remove()},'\u00d7')));sh.append(h('div',{class:'da-dt'},h('p',null,'Next price is '+fmt(st.next)+' coins. You have '+fmt(st.me.avail)+' available.'),h('div',{class:'da-2'},inp,un),h('button',{class:'da-big gold',onclick:()=>{const a=Math.round(+inp.value*+un.value);sh.remove();send(a,false);}},'Bid')));};
      const send=async(amt,jp)=>{try{await rpc('da_bid',{p_hall:id,p_amt:amt,p_jump:jp});if(L)L.myBid=1;await poll();}catch(e){toast(friendlyError(e),'err');poll();}};
      const nice=x=>{const p=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/p)*p;};
      const wall=async()=>{if(!st||!st.bids)return;try{const r=await rpc('da_bidder_room',{p_hall:id});if(r&&r.room)go(r.mine?'#/edit':'#/wallof/'+r.room);else toast('That is one of the hall\u2019s house guests. They have no wall.');}catch(e){toast(friendlyError(e),'err');}};
      bidder.onclick=wall;cv.onclick=wall;
      const stp=x=>5*Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(1,x)))-1));allin.onclick=()=>{const av=st.me.avail,q=Math.floor(av/stp(av))*stp(av);if(q<st.next){toast('Not enough coins for the next price','err');return;}const sh=modal(h('div',{class:'da-sh'},h('b',null,'ALL IN!!'),h('button',{onclick:()=>sh.remove()},'\u00d7')));sh.append(h('div',{class:'da-dt'},h('p',null,'Bid '+fmt(q)+' coins, nearly everything you have?'),h('button',{class:'da-big gold',onclick:()=>{sh.remove();send(q,false);}},'ALL IN!!')));};bid.onclick=()=>send(st.next,false);jump.onclick=()=>send(Math.max(st.next,nice(st.price*3)),true);pick.onclick=pickPrice;
      heart.onclick=async()=>{if(!artId){toast('Nothing to like yet','err');return;}if(heart.dataset.busy)return;heart.dataset.busy='1';const was=hi.textContent==='\u2665',cnt=+hc.textContent||0;hi.textContent=was?'\u2661':'\u2665';hc.textContent=Math.max(0,cnt+(was?-1:1));if(!was){const f=h('span',{class:'da-fly'},'\u2665');heart.append(f);setTimeout(()=>f.remove(),1000);}try{const n=await rpc('da_like',{p_art:artId});hc.textContent=n;}catch(e){hi.textContent=was?'\u2665':'\u2661';hc.textContent=cnt;toast(friendlyError(e),'err');}delete heart.dataset.busy;};
      rep.onclick=async()=>{if(!artId||!confirm('Report this doodle?'))return;try{await rpc('da_report',{p_art:artId});toast('Thanks. We will take a look.','ok');}catch(e){toast(friendlyError(e),'err');}};
      const rsy=()=>{if(!alive){document.removeEventListener('visibilitychange',rsy);return;}if(!document.hidden){try{V.cancel();}catch(e){}pq.length=0;pqBusy=false;clearTimeout(fuT.t);if(L)L.resync=1;}};document.addEventListener('visibilitychange',rsy);
      /* the lot, event by event */
      function events(left){const a=st.art,ph=st.phase,now=Date.now()+off;
        if(a&&(!L||L.id!==a.id)){pq.length=0;pqBusy=false;try{V.dropLow();}catch(e){}L={id:a.id,said:{},bids:st.bids,openAt:null,gav:false};if(ph!=='intro'){L.said.intro=L.said.open=1;L.introDone=1;}if(ph==='sold'||ph==='unsold'){L.said.sold=L.said.unsold=1;L.gav=true;}if(ph==='open')L.openAt=now;}
        if(!a&&ph==='idle'){bubble.textContent='Waiting for guests';}
        if(!welcomed){welcomed=true;if(ph!=='intro'&&ph!=='sold'&&ph!=='unsold'){{const S=SCR();bubble.textContent=S.welcome[1];og.say(3000);V.say(S.welcome[1],'welcome',3);}}}
        if(!L)return;
        if(ph==='intro'&&a&&!L.said.intro){L.said.intro=1;A.stopMusic();dim.classList.add('on');spot.classList.add('on');pic.classList.remove('rv');void pic.offsetWidth;pic.classList.add('rv');A.chime();
          const S=SCR(),tt=String(a.title||'').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim().slice(0,24),ln=S.intro(tt,S.w(st.price),fmt(st.price));
          bubble.textContent=ln[1];og.say(2800);try{V.cancel();pq.length=0;pqBusy=false;clearTimeout(fuT.t);}catch(e){}clearTimeout(L.introT);L.introT=setTimeout(()=>{if(L)L.introDone=1;},7000);setTimeout(()=>{V.say(ln[0],'intro',3,()=>{if(L)L.introDone=1;});},250);}
        if(ph==='open'&&!L.introDone&&!L.cut){L.cut=1;L.introDone=1;clearTimeout(L.introT);try{V.cancel();}catch(e){}}
        if(ph==='open'){if(!L.openAt)L.openAt=now;dim.classList.remove('on');spot.classList.remove('on');
          if(Array.isArray(st.ladder)){try{const S3=SCR(),L3=OWHall.vlang(),sf=L3==='fr'?' pi\u00e8ces !':L3==='ja'?'\uff01':'!';st.ladder.slice(0,3).forEach(pv=>{const t=S3.w(pv)+sf;if(!pfd.has(t)){pfd.add(t);V.fetchRemote(t,'fast');}});
            const t0=st.ladder[0];if(t0){S3.fu.forEach(f=>{const t=typeof f==='function'?f(S3.w,t0):f;if(!pfd.has(t)){pfd.add(t);V.fetchRemote(t,'bid');}});}}catch(e){}}
          if(!L.said.open){L.said.open=1;A.music();}
          A.music();A.tension=Math.min(1,st.bids/14+(st.bids>0&&left<6?.25:0));
          if(L.resync){L.resync=0;L.bids=st.bids;clearTimeout(fuT.t);}
          if(st.bids>L.bids){const prev=L.bids,first_=prev===0;L.bids=st.bids;['g1','g2','g3'].forEach(k=>delete L.said[k]);cr.raise(st.bidder_no);A.paddle();A.reaction();if(st.bids>=3)og.mood('excited',3000);
            if(L.said.g1||L.said.g2||L.said.g3){V.cancel();pq.length=0;pqBusy=false;}
            /* every bid since the last look, in order (several can land between two polls) */
            clearTimeout(fuT.t);const nowB=Date.now(),quick=L.lastBid&&nowB-L.lastBid<4000;L.lastBid=nowB;L.bt=(L.bt||[]).filter(t_=>nowB-t_<4500);L.bt.push(nowB);if(L.bt.length>=3){stage.classList.add('hot');clearTimeout(L.hotT);L.hotT=setTimeout(()=>stage.classList.remove('hot'),2400);}const k=Math.max(1,st.bids-prev),rec=Array.isArray(st.recent)?st.recent:[];let ps=rec.length>=k?rec.slice(rec.length-k):[st.price];if(!ps.length)ps=[st.price];if(ps.length>3)ps=ps.slice(-3);if(pqBusy||pq.length){ps=ps.slice(-1);pq.length=0;}
            ps.forEach((pv,ix)=>{const cnt=st.bids-ps.length+1+ix,nx=ix<ps.length-1?ps[ix+1]:st.next,fst=prev===0&&ix===0;
              const[[sp,sh],style,raw,suf]=shortAck(pv);
              if(ix===ps.length-1)L.said['b'+st.bids]=1;
              pq.push({sp,sh,style,lot:L.id,fast:style==='fast',raw,suf});if(ix===ps.length-1){}while(pq.length>4)pq.shift();if(style!=='fast'){try{V.fetchRemote(sp,style);}catch(e){}}});
            pump();}
          else if(st.bids===0&&now-L.openAt>9000&&!L.said.nb){L.said.nb=1;{const S=SCR();bubble.textContent=S.nobid[1];og.say(3500);V.say(S.nobid[0],'none',2);}}
          if(st.bids>0&&left<=7){try{const S4=SCR();for(let k=0;k<3;k++){const t=S4.detail(S4.who(st.bidder_no,st.mine_high,a_=>a_[k%a_.length]),S4.w(st.price));if(!pfd.has(t)){pfd.add(t);V.fetchRemote(t,'sold');}}V.fetchRemote(S4.sold,'sold');}catch(e){}}
          if(st.bids>0){if(left>7.5){['g1','g2','g3'].forEach(k=>delete L.said[k]);}
            else if(left<=3.6&&!L.said.g2){L.said.g3=L.said.g2=L.said.g1=1;A.countdown(2);}
            else if(left<=6.2&&left>3.6&&!L.said.g1){L.said.g1=1;A.countdown(1);}}}
        if((ph==='sold'||ph==='unsold')&&a&&L.openAt&&!L.wd){L.wd=1;rpc('da_watched',{p_art:a.id}).then(r=>{if(!r)return;if(r.gift)toast('You watched 8 auctions: +10B coins!','ok');else if(r.togo&&r.togo<=3)toast('Watch '+r.togo+' more auction'+(r.togo>1?'s':'')+': +10B coins','ok');}).catch(()=>{});}
        if(ph==='sold'&&a&&!L.rv&&(st.mine_high||a.mine)){L.rv=1;const kd=st.mine_high?'won':'sold',pp=st.price;setTimeout(()=>{try{result(a,kd,pp);}catch(e){}},2600);}
        if(ph==='sold'&&!L.said.sold){L.said.sold=1;pq.length=0;try{V.dropLow(5);}catch(e){}A.stopMusic();dim.classList.remove('on');spot.classList.remove('on');
          if(!L.gav){L.gav=true;
            const S=SCR(),who=S.who(st.bidder_no,st.mine_high,pick_);
            bubble.textContent=S.soldB(st.bidder_no,fmt(st.price));og.say(3500);
            /* the owl says SOLD, the gavel falls straight after the word, then the applause, then the details */
            let went=false;const seq=()=>{if(went)return;went=true;A.gavel();og.mood('cheer',3200);cr.applaud(4);setTimeout(()=>A.applause(),130);setTimeout(()=>V.say(S.detail(who,S.w(st.price)),'sold',5),1100);};
            if(!V.say(S.sold,'sold',5,seq))seq();else setTimeout(seq,4500);
            const ov=h('div',{class:'da-sold'},h('b',null,fmt(st.price)),h('span',null,'coins \u2013 SOLD!'));stage.append(ov);setTimeout(()=>ov.remove(),6000);party(stage,false);if(st.price>=2e10){A.chime();rain(4200);}
            }}
        if(ph==='unsold'&&!L.said.unsold){L.said.unsold=1;pq.length=0;try{V.dropLow();}catch(e){}A.stopMusic();dim.classList.remove('on');spot.classList.remove('on');og.mood('sad',4200);{const S=SCR();bubble.textContent=S.unsold[1];og.say(4500);V.say(S.unsold[0],'none',3);}}
        if(ph==='idle'&&lastPhase&&lastPhase!=='idle'){A.stopMusic();}
        lastPhase=ph;}
      function paint(){if(!st)return;mqPaint();if(st.cheer){if(cheerId===null)cheerId=st.cheer.id;else if(st.cheer.id!==cheerId){cheerId=st.cheer.id;celebrate(st.cheer.kind,st.cheer.name);}}else if(cheerId===null)cheerId=0;const now=Date.now()+off,a=st.art,left=st.ends?Math.max(0,(st.ends-now)/1000):0;cr.setCount(st.crowd);hl.textContent=st.crowd+' in the hall';padd.lastChild.textContent=st.me.no;bar.co&&(bar.co.textContent=fmt(st.me.coins)+' coins');
        const ph=st.phase;
        if(a&&a.id!==artId){artId=a.id;[...pic.classList].forEach(c=>{if(c.startsWith('fr-'))pic.classList.remove(c);});pic.classList.add('fr-'+(a.frame||'nof'));pic.replaceChildren(a.mine?h('img',{src:pub(a.path),alt:a.title,draggable:'false',onerror:function(){this.replaceWith(h('div',{class:'da-noimg'},a.title));}}):lowQ(a.path,a.title));hi.textContent=a.liked?'\u2665':'\u2661';}
        if(!a){artId=null;pic.replaceChildren();}pic.style.display=a?'':'none';
        if(a){title.textContent=a.title;artist.textContent='Art: '+a.artist+(a.paid>0?'   Last price '+fmt(a.paid):'')+(madeTag(a)?'\n'+madeTag(a):'');if(!heart.dataset.busy){hc.textContent=a.likes;hi.textContent=a.liked?'\u2665':'\u2661';}}else{title.textContent=ph==='idle'?'Waiting for guests':'\u00a0';artist.textContent=ph==='idle'?(st.queue?'The next doodle is about to go up':'The auction starts when someone sends a doodle'):'\u00a0';}
        price.innerHTML=ph==='open'||ph==='sold'?'<b>'+fmt(st.price)+'</b> coins':ph==='intro'&&a?'<b>'+fmt(st.price)+'</b> coins':'<b>\u2014</b>';
        bidder.textContent=ph==='open'||ph==='sold'?(st.bids?'No. '+st.bidder_no+' '+st.bidder_name:'Starting price'):'\u00a0';
        cd.textContent=ph==='open'?Math.ceil(left):'';prog.style.width=ph==='open'?clamp(left/(st.bids?10:20)*100,0,100)+'%':'0%';prog.className=left<4?'low':'';
        const introWait=false;const canBid=ph==='open'&&!introWait&&left>0&&a&&!a.mine&&!st.mine_high&&st.me.avail>=st.next;
        allin.style.display=(L&&(L.myBid||st.mine_high))?'':'none';allin.disabled=!canBid||!st.me||st.me.avail<st.next;bid.disabled=!canBid;bid.textContent=ph!=='open'?'Raise paddle':introWait?'Listen to the introduction\u2026':a&&a.mine?'Your own doodle':st.mine_high?'You hold the top bid':st.me.avail<st.next?'Not enough coins':'Bid '+fmt(st.next);
        const late=left<3;jump.disabled=!canBid||late||st.me.jumps<=0||st.me.avail<Math.max(st.next,nice(st.price*3));jump.innerHTML='Jump to '+fmt(Math.max(st.next,nice(st.price*3)))+'<small>('+st.me.jumps+' left)</small>';pick.disabled=!canBid||late;
        hint.textContent=ph==='open'&&late?'In the last seconds, only the next price.':'\u00a0';
        events(left);}
      const result=(a,kind,pp)=>{const AR={id:a.id,title:a.title,path:a.path,paid:pp||st.price,bids:st.bids,artist:a.artist};const bx=h('div',{class:'da-ach'});claimables().then(({list})=>{list.forEach(c=>{const row=h('div',{class:'da-achr'},h('div',{class:'da-bd'}),h('div',null,h('small',null,'Achievement unlocked!'),h('b',null,c.label),h('small',{class:'da-achrw'},'+'+c.r+'B coins')),h('button',{class:'da-btn gold'},'Claim it'));row.firstChild.innerHTML=badgeSvg(c.k,c.i,false,false);row.lastChild.onclick=async function(){this.disabled=true;try{const r=await rpc('da_claim_badge',{p_key:c.k,p_tier:c.i});row.remove();cheer_(c.k,c.i,r.reward,c.label);}catch(e){toast(friendlyError(e),'err');this.disabled=false;}};bx.append(row);});}).catch(()=>{});const sh=modal(h('div',{class:'da-sh'},h('b',null,kind==='won'?'You won it!':'Your doodle sold!'),h('button',{onclick:()=>sh.remove()},'\u00d7')));
        sh.append(h('div',{class:'da-dt'},h('div',{class:'da-win'},h('img',{src:pub(a.path),alt:a.title}),h('div',null,h('small',null,'\u201c'+a.title+'\u201d'),h('b',null,fmt(st.price)),h('span',null,kind==='won'?'coins \u2013 I won it!':'coins \u2013 sold!'),h('small',null,st.bids+' bids'))),
          kind==='won'?supportCard():null,h('p',null,kind==='won'?'It is hanging on your wall now.':'Nice! The coins are in your wallet.'),bx,kind==='won'?h('div',{class:'da-cel'},h('b',null,'Celebrate your win'),...[['firework','Firework',30e9],['barrage','Barrage',200e9],['finale','Grand finale',1e12]].map(([k,l,pr])=>{const b=h('button',{class:'da-btn',onclick:async()=>{b.disabled=true;try{const c=await rpc('da_celebrate',{p_hall:id,p_kind:k});me.coins=c;toast(l+'!','ok');poll();}catch(e){toast(e.message||'Could not celebrate','err');b.disabled=false;}}},l+' \u00b7 '+fmt(pr));return b;})):null,h('button',{class:'da-big gold',onclick:()=>shareCard(AR,kind)},'Share on X'),kind==='won'?h('button',{class:'da-big light',onclick:async()=>{try{{await rpc('da_my_room');go('#/edit');};}catch(e){}}},'See it on my wall'):null,kind==='won'?h('button',{class:'da-big light',onclick:()=>go('#/auction/mygallery')},'View it in my gallery'):null,h('button',{class:'da-btn',onclick:()=>sh.remove()},'Back to the hall')));};
      let mqAt=0,mqAh=-1;const mqPaint=()=>{const q=st&&st.mineq;if(!q){mq.hidden=true;return;}mq.hidden=false;mq.onclick=null;mq.className='da-mq';
        if(st.art&&st.art.mine){mq.className='da-mq on';mq.textContent='Your drawing is on now!';return;}
        if(q.status==='live'){mq.className='da-mq on';mq.textContent='Your drawing is on now in Hall '+(q.hall||'?')+'. Tap to go';if(q.hall&&q.hall!==id)mq.onclick=()=>go('#/auction/hall/'+q.hall);return;}
        if(q.ahead!==mqAh){mqAh=q.ahead;mqAt=Date.now()+etaSec(q.ahead)*1000;}
        mq.textContent='Your drawing: '+q.ahead+' ahead ('+cdTxt(mqAt-Date.now())+')';};
      let cheerId=null;let busy=false;const poll=async()=>{if(busy||!alive)return;busy=true;try{const s=await rpc('da_hall',{p_hall:id});if(s){off=s.now-Date.now();st=s;me.coins=s.me.coins;if(s.phase==='open'&&Array.isArray(s.ladder)&&!document.hidden){const S_=OWHall.script(),sf=OWHall.vlang()==='fr'?' pi\u00e8ces !':OWHall.vlang()==='ja'?'\uff01':'!';s.ladder.slice(0,3).forEach(pv=>{try{V.fetchRemote(S_.w(pv)+sf,'fast');}catch(e){}});}paint();}}catch(e){}busy=false;};
      resumeHall=()=>{busy=false;if(L){L.said.g1=L.said.g2=L.said.g3=1;}poll();};
      poll();T(poll,650);T(()=>{if(V.active&&V.since&&Date.now()-V.since>14000){V.cancel();pqBusy=false;pump();}},3000);T(paint,250);}
    boot();
  }
  return{view,card,fmt};
})();
window.OWAuction=OWAuction;
