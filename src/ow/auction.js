/* ---------- OWAuction: Doodle Auction. Draw a doodle, an owl auctions it, guests bid with pretend coins, winners hang it on their wall. Also the Christmas look of the homepage. ---------- */
const OWAuction=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const fmt=n=>{n=+n||0;for(const[v,s]of[[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])if(n>=v){const x=n/v;return(x>=100?Math.round(x):x>=10?Math.round(x*10)/10:Math.round(x*100)/100)+s;}return String(n);};
  const pub=p=>publicUrl('room-images',p),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const S=()=>{try{return OWMix.Snd;}catch(e){return null;}};
  const snOn=()=>{try{return localStorage.getItem('ow_da_snd')!=='0';}catch(e){return true;}};
  /* ---------- sounds: crowd, claps, glitter, gavel, and the owl's voice ---------- */
  const DS={
    ctx(){const s=S();return s&&snOn()?s.c():null;},
    murmur:null,
    start(){if(this.murmur)return;const S_=S(),c=this.ctx();if(!c)return;const n=S_.noise(c,2);n.loop=true;const bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=.6;g.gain.value=.04;n.connect(bp);bp.connect(g);g.connect(c.destination);n.start();
      const t1=setInterval(()=>{try{g.gain.setTargetAtTime(.025+Math.random()*.045,c.currentTime,.4);bp.frequency.setTargetAtTime(450+Math.random()*500,c.currentTime,.5);}catch(e){}},700);
      const t2=setInterval(()=>{if(!snOn())return;try{const o=c.createOscillator(),f=c.createBiquadFilter(),gg=c.createGain(),t=c.currentTime;o.type='sawtooth';o.frequency.value=120+Math.random()*110;f.type='lowpass';f.frequency.value=600+Math.random()*400;o.connect(f);f.connect(gg);gg.connect(c.destination);gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(.018,t+.12);gg.gain.linearRampToValueAtTime(0,t+.5);o.start(t);o.stop(t+.55);}catch(e){}},1400);
      this.murmur={stop(){clearInterval(t1);clearInterval(t2);try{n.stop();}catch(e){}}};},
    stop(){if(this.murmur){this.murmur.stop();this.murmur=null;}try{speechSynthesis.cancel();}catch(e){}},
    clap(k){const S_=S(),c=this.ctx();if(!c)return;const t0=c.currentTime,dur=.5+k/40;for(let i=0;i<k;i++){const t=t0+Math.random()*dur,n=S_.noise(c,.035),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=1500+Math.random()*2200;f.Q.value=.8;n.connect(f);f.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);n.start(t);n.stop(t+.06);}},
    glitter(){const S_=S();if(!this.ctx())return;try{S_.gold();[2637,3136,3520,4186,3136,4699].forEach((f,i)=>S_.beep(f,.18,'sine',.1,0,.25+i*.09));}catch(e){}},
    gavel(){const S_=S();if(!this.ctx())return;try{S_.beep(150,.09,'square',.25,70,0);S_.beep(150,.09,'square',.25,70,.2);}catch(e){}},
    calmT:null,
    calm(){if(this.calmT||!snOn())return;const S_=S(),c=this.ctx();if(!c)return;const CH=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392]];let bar=0;
      const play=()=>{if(!snOn()){return;}const ch=CH[bar++%4];try{ch.forEach((f,i)=>S_.beep(f/2,4.3,'sine',.035,0,i*.05));for(let k=0;k<8;k++){const f=ch[(k*3+Math.floor(k/4))%4]*(k%4===3?2:1);S_.beep(f,1.1,'triangle',.045,0,k*.5);}}catch(e){}};
      play();this.calmT=setInterval(play,4000);},
    calmStop(){if(this.calmT){clearInterval(this.calmT);this.calmT=null;}},
    last:0,
    say(t){if(!snOn()||!window.speechSynthesis||Date.now()-this.last<1100)return;this.last=Date.now();try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/\u201c|\u201d/g,'')),vs=speechSynthesis.getVoices(),v=vs.find(x=>/^en[-_](US|GB)/i.test(x.lang)&&/female|samantha|zira|google/i.test(x.name))||vs.find(x=>/^en/i.test(x.lang));if(v)u.voice=v;u.lang=v?v.lang:'en-US';u.pitch=1.85;u.rate=1.08;u.volume=.9;speechSynthesis.speak(u);}catch(e){}}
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
    g.fillStyle='#fff';g.font='900 48px system-ui,sans-serif';g.fillText(kind==='won'?'I won it!':'Sold at auction!',X,425);g.fillStyle='#f6dfc0';g.font='600 28px system-ui,sans-serif';g.fillText((a.bids||1)+' bids  \u00b7  Art: '+(a.artist||'a guest'),X,470);
    g.fillStyle='#ffd23f';g.font='900 34px system-ui,sans-serif';g.fillText('Doodle Auction',X,560);g.fillStyle='#f6dfc0';g.font='600 24px system-ui,sans-serif';g.fillText('openwalls.app',X,596);
    return new Promise(r=>c.toBlob(r,'image/png'));}
  async function shareCard(a,kind){let x=null;try{x=await rpc('da_art_x',{p_art:a.id});}catch(e){}const tag=x?' Art by @'+x+'.':'';const txt=(kind==='won'?'I won the auction for \u201c'+(a.title||'Untitled')+'\u201d for '+fmt(a.paid)+' coins!':'My doodle \u201c'+(a.title||'Untitled')+'\u201d sold for '+fmt(a.paid)+' coins!')+tag;
    OWCountry.shareMenu({text:txt+' #DoodleAuction',doShare:async()=>{try{const b=await card(a,kind);await OWCountry.sharePic(b,'doodle-auction.png','Doodle Auction',txt+' #DoodleAuction');}catch(e){toast('Could not make the picture','err');}}});}
  /* confetti and glitter on a canvas laid over the stage */
  function party(host,gold){const cv=document.createElement('canvas');cv.className='da-fx';cv.width=host.clientWidth;cv.height=host.clientHeight;host.append(cv);const g=cv.getContext('2d'),P=[],n=gold?170:90,cols=['#ff5a3c','#ffd23f','#2bb673','#2f7de1','#ff7ab0','#fff'];
    for(let i=0;i<n;i++)P.push({x:Math.random()*cv.width,y:-Math.random()*cv.height*.6,vx:(Math.random()-.5)*2,vy:1.5+Math.random()*3,r:gold?2+Math.random()*4:3+Math.random()*4,c:gold?['#ffd23f','#fff3b0','#ffffff','#f4b400'][i%4]:cols[i%6],a:Math.random()*6,s:gold});
    let t0=performance.now();(function f(t){const dt=t-t0;g.clearRect(0,0,cv.width,cv.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.a+=.15;g.globalAlpha=clamp(1-dt/4200,0,1);g.fillStyle=p.c;if(p.s){g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha*=.5+.5*Math.sin(p.a*3);g.fillRect(-p.r,-p.r/3,p.r*2,p.r*.66);g.fillRect(-p.r/3,-p.r,p.r*.66,p.r*2);g.restore();}else g.fillRect(p.x,p.y,p.r,p.r*.6);});if(dt<4300&&cv.isConnected)requestAnimationFrame(f);else cv.remove();})(t0);}
  /* ---------- the view ---------- */
  function view(path){
    const v=setView(true);v.classList.add('da-view');document.title='OpenWalls \u00b7 Doodle Auction';
    let alive=true,timers=[];const T=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t;},stop=()=>{timers.forEach(clearInterval);timers=[];DS.stop();DS.calmStop();};
    const onVis=()=>{if(!alive)return;const c=(()=>{try{return S().c();}catch(e){return null;}})();
      if(document.hidden){DS.stop();DS.calmStop();try{c&&c.suspend();}catch(e){}}
      else{try{c&&c.resume();}catch(e){}if(cur==='hall'&&snOn())DS.start();else if(cur==='home'&&snOn())DS.calm();}};
    document.addEventListener('visibilitychange',onVis);addEventListener('pagehide',()=>{DS.stop();DS.calmStop();});
    const watch=setInterval(()=>{if(!v.isConnected){alive=false;stop();clearInterval(watch);document.removeEventListener('visibilitychange',onVis);}},700);
    const root=h('div',{class:'da'});v.append(root);let me=null;
    const bar=(back)=>{const snd=h('button',{class:'da-snd','aria-label':'Sound on or off',onclick:()=>{try{localStorage.setItem('ow_da_snd',snOn()?'0':'1');}catch(e){}if(!snOn())DS.stop();else if(cur==='hall')DS.start();else if(cur==='home')calmOn();snd.textContent=snOn()?'\u{1F50A}':'\u{1F507}';}},snOn()?'\u{1F50A}':'\u{1F507}');
      const nick=h('button',{class:'da-nick',onclick:async()=>{const n=prompt('Your auction name',me&&me.nick||'');if(n==null)return;try{const r=await rpc('da_set_nick',{p_nick:n});me.nick=r;nick.textContent=r;}catch(e){toast(friendlyError(e),'err');}}},me?me.nick:'\u2026');
      const co=h('b',{class:'da-co'},me?fmt(me.coins)+' coins':'');bar.co=co;
      return h('div',{class:'da-bar'},h('button',{class:'da-back','aria-label':'Back',onclick:()=>{stop();go(back||'#/');}},'\u2039'),nick,h('span',{class:'da-sp'}),window.OWLang?OWLang.btn():null,snd,co);};
    let cur='';
    const calmOn=()=>{const go1=()=>{removeEventListener('pointerdown',go1);if(alive&&cur==='home')DS.calm();};if(!snOn())return;DS.calm();addEventListener('pointerdown',go1);};
    async function boot(){
      if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){root.replaceChildren(h('div',{class:'da-pad'},h('h2',null,'Could not sign in'),h('p',null,'Check your connection and try again.')));return;}}
      try{me=await rpc('da_me');}catch(e){root.replaceChildren(h('div',{class:'da-pad'},h('h2',null,'Doodle Auction is not ready'),h('p',null,friendlyError(e))));return;}
      if(me.gift)toast('Daily gift: +'+fmt(me.gift)+' coins!','ok');
      const m=/^auction\/(\w+)(?:\/(\d+))?/.exec(path||'');const pg=m?m[1]:'home';
      if(pg==='hall')gate(()=>hall(+m[2]||1));else if(pg==='live')live();else if(pg==='rich')rich();else if(pg==='auto')auto();else if(pg==='gallery')gallery();else if(pg==='mine')mine();else if(pg==='draw')gate(()=>draw());else if(pg==='queue')queue();else home();}
    /* ---- the first-time name ---- */
    function gate(fn){let ok=false;try{ok=localStorage.getItem('ow_da_named')==='1';}catch(e){}if(ok){fn();return;}
      const inp=E_('input',{class:'da-in',maxlength:'10',placeholder:'e.g. CatKing'}),d=h('div',{class:'da-sheet center'},h('div',{class:'da-modal'},h('h3',null,'First, pick a name! (up to 10 characters)'),h('p',null,'Everyone can see it, so please do not use your real name.'),inp,h('div',{class:'da-2'},
        h('button',{class:'da-btn light',onclick:()=>{done(false);}},'Keep \u201c'+me.nick+'\u201d'),h('button',{class:'da-btn gold',onclick:()=>{done(true);}},'Play with this name'))));
      const done=async use=>{if(use){const n=inp.value.trim();if(n.length<2){toast('Type a name with at least 2 letters','err');return;}try{me.nick=await rpc('da_set_nick',{p_nick:n.slice(0,10)});}catch(e){toast(friendlyError(e),'err');return;}}try{localStorage.setItem('ow_da_named','1');}catch(e){}d.remove();fn();};
      root.append(d);setTimeout(()=>inp.focus(),100);}
    const E_=(t,a)=>h(t,a);
    /* ---- home ---- */
    async function home(){cur='home';stop();let L=[];try{L=await rpc('da_halls_list');}catch(e){}if(!alive)return;
      let top=null;try{const g=await rpc('da_gallery',{p_sort:'top',p_limit:1,p_off:0});top=g&&g[0];}catch(e){}if(!alive)return;
      let artEl,priceT;if(top){artEl=h('img',{src:pub(top.path),alt:top.title});priceT=fmt(top.paid)+' coins';}else{const gc=OWDoodleGen.make().canvas;gc.style.cssText='display:block;width:100%';artEl=gc;priceT='From 100M coins';}
      const hero=h('div',{class:'da-hero2'},h('div',{class:'da-ht'},h('small',null,'Put a price on your art'),h('h1',null,'Doodle',h('br'),'Auction')),h('div',{class:'da-hf'},h('div',{class:'da-hi'},artEl),h('span',{class:'da-hp'},priceT)));
      const unfinished=OWDoodle.draft.get();
      const un=(me.unseen||[]).map(a=>h('div',{class:'da-note'},h('b',null,'Sold! \u201c'+a.title+'\u201d went for '+fmt(a.paid)+' coins'),h('div',{class:'da-row'},h('button',{class:'da-btn gold small',onclick:()=>shareCard({...a,artist:me.nick},'sold')},'Share on X'),h('button',{class:'da-btn small',onclick:async function(){try{await rpc('da_seen',{p_art:a.id});}catch(e){}this.closest('.da-note').remove();}},'Dismiss'))));
      const tile=(cls,ic,t,sub,fn)=>h('button',{class:'da-tile '+cls,onclick:fn},h('span',{class:'da-ic'},ic),h('b',null,t),h('small',null,sub));
      const strip=h('div',{class:'da-strip'},...L.filter(x=>x.path).map(x=>h('button',{class:'da-sl',onclick:()=>go('#/auction/hall/'+x.id)},h('img',{src:pub(x.path),alt:x.title||''}),h('b',null,fmt(x.price)),h('small',null,x.crowd+' here'))));
      root.replaceChildren(bar('#/auction'),
        h('div',{class:'da-home'},hero,
          unfinished?h('button',{class:'da-resume',onclick:()=>gate(()=>draw())},h('img',{src:unfinished,alt:''}),h('div',null,h('b',null,'You have an unfinished drawing'),h('small',null,'Tap to carry on drawing'))):null,
          ...un,
          h('div',{class:'da-tiles'},tile('coral','\u270e','Draw','Make a doodle and sell it',()=>gate(()=>draw())),tile('violet','\u2728','Auto doodle','A brand new one every time',()=>gate(()=>auto())),tile('mint','\u{1F989}','Enter the hall','Watch and bid',()=>gate(()=>go('#/auction/hall/1'))),tile('sky','\u25cf','Live auctions','Every hall right now',()=>go('#/auction/live'))),
          L.some(x=>x.path)?h('div',{class:'da-sec'},h('b',null,'Going on right now'),strip):null,
          h('div',{class:'da-list'},
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/rich')},h('b',null,'Expensive walls'),h('small',null,'Collectors with the priciest art')),
            h('button',{class:'da-lrow',onclick:async()=>{try{go('#/space/'+await rpc('da_my_room'));}catch(e){toast(friendlyError(e),'err');}}},h('b',null,'My wall'),h('small',null,'Everything you have won or kept')),
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/gallery')},h('b',null,'Sold doodles'),h('small',null,'Highest price and newest')),
            h('button',{class:'da-lrow',onclick:()=>go('#/auction/mine')},h('b',null,'My doodles and queue'),h('small',null,'Your place in line'))),
          h('ol',{class:'da-how'},h('li',null,'Draw a doodle, or let the app make one.'),h('li',null,'Doodles go up in the order they arrive. Nobody skips the line.'),h('li',null,'The owl auctions it. The top bidder wins and it hangs on their wall.')),
          h('p',{class:'da-fine'},'The hall takes 10% of each sale. When art is resold, the artist gets 5%. Coins only exist in this game and cannot be exchanged for money. Some bidders are friendly house guests, so doodles can sell even when it is quiet.'),
          h('p',{class:'da-fine'},h('a',{href:'privacy.html'},'Privacy'),' \u00b7 ',h('a',{href:'terms.html'},'Terms'),' \u00b7 ',h('a',{href:'mailto:hello@openwalls.app'},'Contact'))));
      calmOn();}
    /* ---- every hall, live ---- */
    function live(){cur='live';stop();const grid=h('div',{class:'da-lg'});root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h left'},'Live auctions'),h('p',{class:'da-fine'},'Tap a doodle to enter its hall.'),grid));
      const load=async()=>{if(!alive||cur!=='live')return;try{const l=await rpc('da_halls_list'),off=l.length?l[0].now-Date.now():0;grid.replaceChildren(...l.map(x=>{const left=x.phase==='open'?Math.max(0,(x.ends+0-(Date.now()+off))/1000):0;
        return h('button',{class:'da-lc',onclick:()=>go('#/auction/hall/'+x.id)},h('div',{class:'da-lf'},x.path&&x.phase!=='idle'?h('img',{src:pub(x.path),alt:x.title||''}):h('span',null,'Waiting for a doodle')),h('div',{class:'da-lb2'},h('i',{class:left<4&&x.phase==='open'?'low':'',style:'width:'+(x.phase==='open'?Math.min(100,left/12*100):0)+'%'})),h('b',null,x.phase==='idle'?x.name:(x.title||x.name)),h('em',null,x.phase==='idle'?'Empty hall':fmt(x.price)+' coins'),h('small',null,x.crowd+' in the hall'+(x.bids?'   '+x.bids+' bids':'')));}));}catch(e){}};
      load();T(load,2500);}
    /* ---- expensive walls ---- */
    async function rich(){cur='rich';stop();const box=h('div',{class:'da-pad'},h('h1',{class:'da-h left'},'Expensive walls'),h('p',{class:'da-fine'},'Collectors ranked by the value of the art on their wall.'),h('p',null,'\u2026'));root.replaceChildren(bar('#/auction'),box);
      try{const l=await rpc('da_rich',{p_limit:30});box.lastChild.replaceWith(...(l.length?l.map((x,i)=>h('button',{class:'da-rw',onclick:()=>x.room&&go('#/space/'+x.room)},h('span',{class:'da-rk'},i+1),h('div',{class:'da-rm'},h('b',null,x.nick),h('small',null,x.count+' doodle'+(x.count>1?'s':'')+' collected')),h('div',{class:'da-rt'},(x.top||[]).map(p=>h('img',{src:pub(p),alt:''}))),h('em',null,fmt(x.value))) ):[h('p',null,'No collections yet. Win an auction and your wall will appear here.')]));}catch(e){box.lastChild.textContent=friendlyError(e);}}
    /* ---- draw ---- */
    const asked=()=>new Promise(res=>{const d=h('div',{class:'da-sheet center'},h('div',{class:'da-modal'},h('h3',null,'You have an unfinished drawing. Continue it?'),h('div',{class:'da-2'},h('button',{class:'da-btn light',onclick:()=>{OWDoodle.draft.clear();d.remove();res(false);}},'Start new'),h('button',{class:'da-btn gold',onclick:()=>{d.remove();res(true);}},'Continue'))));root.append(d);});
    async function draw(base){cur='draw';let use=base||null;if(!use&&OWDoodle.draft.get()){if(await asked())use=OWDoodle.draft.get();}
      OWDoodle.open({base:use,onDone:c=>finished(c,''),onClose:()=>{if(alive)home();}});}
    /* ---- auto doodle: a new picture every time ---- */
    function auto(){cur='auto';stop();let cur_=null;const prev=h('div',{class:'da-prev'}),nm=h('h2',{class:'da-h'},'\u00a0');
      const next=()=>{cur_=OWDoodleGen.make();prev.replaceChildren(cur_.canvas);cur_.canvas.style.cssText='display:block;width:100%';nm.textContent=cur_.title;};
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('p',{class:'da-fine center'},'Every doodle is new. Nobody else gets the same one.'),prev,nm,h('button',{class:'da-big gold',onclick:()=>finished(cur_.canvas,cur_.title,cur_.key)},'Use this one'),h('button',{class:'da-big light',onclick:next},'Make another'),h('button',{class:'da-btn block',onclick:()=>draw(cur_.canvas.toDataURL('image/jpeg',.9))},'Draw on it')));next();}
    /* ---- after drawing ---- */
    function finished(canvas,title,gen){const url=canvas.toDataURL('image/jpeg',.9);let busy=false;
      const upload=async()=>{const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.85));return uploadFile('room-images',blob,'jpg','image/jpeg');};
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'Finished!'),h('div',{class:'da-prev'},h('img',{src:url,alt:'Your doodle'})),
        h('button',{class:'da-big gold',onclick:()=>listing(upload,url,title,gen)},'Put it up for auction'),
        h('button',{class:'da-big light',onclick:async function(){if(busy)return;busy=true;this.textContent='Hanging\u2026';try{const p=await upload();await rpc('da_submit',{p_path:p,p_title:title||'My doodle',p_descr:'',p_resell:true,p_start:100000000,p_icon:true,p_keep:true,p_x:null,p_gen:gen||null});OWDoodle.draft.clear();toast('Hung in your room','ok');go('#/space/'+await rpc('da_my_room'));}catch(e){busy=false;this.textContent='Just hang it in my room';toast(friendlyError(e),'err');}}},'Just hang it in my room'),
        h('button',{class:'da-btn block',onclick:()=>draw(url)},'Keep drawing')));}
    function listing(upload,url,title,gen){let xs='';try{xs=localStorage.getItem('ow_da_x')||'';}catch(e){}
      const ti=h('input',{class:'da-in',placeholder:'Untitled',maxlength:'60',value:title||''}),de=h('textarea',{class:'da-in',maxlength:'200',rows:'3',placeholder:'e.g. It\u2019s a cat. Probably.'}),rs=h('input',{type:'checkbox',checked:true}),ic=h('input',{type:'checkbox',checked:true}),xi=h('input',{class:'da-in',maxlength:'16',placeholder:'@yourname (optional)',value:xs?'@'+xs:''});
      const pr=h('select',{class:'da-in'},...[[1e6,'1M'],[1e7,'10M'],[1e8,'100M'],[1e9,'1B'],[1e10,'10B'],[5e10,'50B']].map(([n,l])=>h('option',{value:n,selected:n===1e8},l+' coins')));let busy=false;
      root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'Finished!'),h('div',{class:'da-prev sm'},h('img',{src:url,alt:'Your doodle'})),h('label',{class:'da-lb'},'Title'),ti,h('label',{class:'da-lb'},'Description (up to 200 characters)'),de,
        h('label',{class:'da-lb'},'Your X username'),xi,h('small',{class:'da-fine'},'We tag you when your doodle is shared on X.'),
        h('label',{class:'da-ck'},rs,h('div',null,h('b',null,'Buyers may resell it'),h('small',null,'Uncheck it and buyers can only display it. You get 5% of every resale.'))),h('label',{class:'da-lb'},'Starting price'),pr,
        h('label',{class:'da-ck'},ic,h('div',null,h('b',null,'The winner may use it as a social media icon'),h('small',null,'If you turn this off, it shows as \u201cNot for use as an icon\u201d.'))),
        h('p',{class:'da-fine'},'Your drawing and words are visible to everyone. Please leave out names, contact details, and other people\u2019s artwork or photos. Rude or hurtful doodles are removed when reported, and you may lose the right to list.'),
        h('p',{class:'da-fine'},'Doodles go up in the order they arrive. You can have 3 waiting at a time.'),
        h('button',{class:'da-big gold',onclick:async function(){if(busy)return;busy=true;this.textContent='Sending\u2026';const x=xi.value.replace(/[^A-Za-z0-9_]/g,'').slice(0,15);try{localStorage.setItem('ow_da_x',x);}catch(e){}try{const p=await upload();await rpc('da_submit',{p_path:p,p_title:ti.value,p_descr:de.value,p_resell:rs.checked,p_start:+pr.value,p_icon:ic.checked,p_keep:false,p_x:x||null,p_gen:gen||null});OWDoodle.draft.clear();go('#/auction/queue');}catch(e){busy=false;this.textContent='Send it to the hall';toast(friendlyError(e),'err');}}},'Send it to the hall')));}
    /* ---- the waiting line ---- */
    function queue(){cur='queue';const box=h('div',{class:'da-pad'});root.replaceChildren(bar('#/auction'),box);
      const load=async()=>{if(!alive)return;try{const q=await rpc('da_queue_info');if(!q.length){box.replaceChildren(h('h2',null,'Nothing waiting'),h('p',null,'All your doodles have had their turn.'),h('button',{class:'da-btn',onclick:()=>go('#/auction/mine')},'See my doodles'));return;}
        box.replaceChildren(h('h1',{class:'da-h'},'Your place in line'),h('p',{class:'da-fine'},'First come, first served. Your place is kept even if you close the app, and nobody can jump ahead of you.'),...q.map(a=>h('div',{class:'da-q'},h('img',{src:pub(a.path),alt:''}),h('div',null,h('b',null,a.title),a.status==='live'?h('div',null,h('span',{class:'da-live-dot'},'Live now in Hall '+a.hall),h('button',{class:'da-btn small gold',onclick:()=>go('#/auction/hall/'+a.hall)},'Watch your auction')):h('div',null,'Place #'+a.pos+' \u00b7 about '+Math.max(1,Math.round(a.eta/60))+' min')))));}catch(e){}};
      load();T(load,2500);}
    /* ---- my doodles ---- */
    async function mine(){cur='mine';const box=h('div',{class:'da-pad'},h('h1',{class:'da-h'},'My doodles'),h('p',null,'\u2026'));root.replaceChildren(bar('#/auction'),box);
      const label=a=>(a.owned?'You own it':'You drew it')+' \u00b7 '+(a.status==='sold'?'sold '+fmt(a.paid):a.status==='queued'?'waiting':a.status==='live'?'live now':a.status==='unsold'?'no buyer':a.status);
      const relist=a=>h('button',{class:'da-btn small',onclick:async()=>{const n=prompt('Starting price in millions of coins (e.g. 100)','100');if(n==null)return;try{await rpc('da_relist',{p_art:a.id,p_start:Math.round(Math.max(1,+n||100)*1e6)});go('#/auction/queue');}catch(e){toast(friendlyError(e),'err');}}},a.status==='kept'?'Auction it':'Sell again');
      const can=a=>['sold','unsold','kept'].includes(a.status)&&(a.owned||(a.mine_drawn&&a.status==='unsold'));
      const row=a=>h('div',{class:'da-q'},h('img',{src:pub(a.path),alt:''}),h('div',null,h('b',null,a.title),h('div',null,label(a)),can(a)?relist(a):null));
      try{const l=await rpc('da_my_art');box.replaceChildren(h('h1',{class:'da-h'},'My doodles'),h('div',{class:'da-2'},h('button',{class:'da-btn',onclick:()=>go('#/auction/queue')},'My place in line'),h('button',{class:'da-btn',onclick:async()=>{try{go('#/space/'+await rpc('da_my_room'));}catch(e){}}},'My wall')),...(l.length?l.map(row):[h('p',null,'Nothing yet. Draw your first doodle.')]));}catch(e){box.textContent=friendlyError(e);}}
    /* ---- the gallery of everything sold ---- */
    async function gallery(){cur='gallery';let sort='top';const grid=h('div',{class:'da-gg'}),tabs=h('div',{class:'da-2'});root.replaceChildren(bar('#/auction'),h('div',{class:'da-pad'},h('h1',{class:'da-h'},'Sold doodles'),tabs,grid));
      const load=async()=>{[...tabs.children].forEach((b,i)=>b.classList.toggle('on',(i?'new':'top')===sort));grid.replaceChildren(h('p',null,'\u2026'));try{const l=await rpc('da_gallery',{p_sort:sort,p_limit:40,p_off:0});grid.replaceChildren(...(l.length?l.map(a=>h('button',{class:'da-gc',onclick:()=>detail(a)},h('img',{src:pub(a.path),alt:a.title,loading:'lazy'}),h('b',null,a.title),h('em',null,fmt(a.paid)+' coins'),h('small',null,'Art: '+a.artist))):[h('p',null,'Nothing has sold yet.')]));}catch(e){grid.textContent=friendlyError(e);}};
      tabs.append(h('button',{class:'da-btn on',onclick:()=>{sort='top';load();}},'Highest price'),h('button',{class:'da-btn',onclick:()=>{sort='new';load();}},'Newest'));load();}
    function detail(a){const sh=h('div',{class:'da-sheet'},h('div',{class:'da-sh'},h('b',null,a.title),h('button',{onclick:()=>sh.remove()},'\u00d7')),h('div',{class:'da-dt'},h('img',{src:pub(a.path),alt:a.title}),h('h2',null,fmt(a.paid)+' coins'),h('p',null,a.descr||''),h('p',{class:'da-fine'},'Art: '+a.artist+' \u00b7 bought by '+a.buyer+' \u00b7 '+a.bids+' bids'+(a.sales>1?' \u00b7 resold '+(a.sales-1)+' time(s)':'')),h('button',{class:'da-btn',onclick:()=>shareCard(a,'sold')},'Share')));root.append(sh);}
    /* ---- the hall ---- */
    function hall(id){cur='hall';stop();DS.start();
      const bubble=h('div',{class:'da-bub'},'\u2026'),pic=h('div',{class:'da-pic'}),heart=h('button',{class:'da-heart'},'\u2661',h('b',null,'0')),owlEl=owl(),tree=h('div',{class:'da-tree'}),stage=h('div',{class:'da-stage'},h('div',{class:'da-lights'}),owlEl,bubble,pic,heart,tree);
      const title=h('b',{class:'da-t'},'\u00a0'),artist=h('span',null,'\u00a0'),rep=h('button',{class:'da-rep'},'Report'),bidder=h('button',{class:'da-bn'},'\u00a0'),price=h('div',{class:'da-pr'},'\u2014'),cd=h('b',{class:'da-cd'},''),prog=h('i'),hl=h('small',null,'\u2026'),oh=h('button',{class:'da-oh',onclick:()=>go('#/auction/live')},'Other halls');
      const cv=h('canvas',{class:'da-crowd',height:'120'}),padd=h('div',{class:'da-pad-no'},h('small',null,'Paddle'),h('b',null,'--')),bid=h('button',{class:'da-bid',disabled:true},'Raise paddle'),jump=h('button',{class:'da-jump'},'Jump'),pick=h('button',{class:'da-pick'},'Pick a price'),hint=h('div',{class:'da-hint'},'\u00a0');
      root.replaceChildren(bar('#/auction'),stage,h('div',{class:'da-info'},h('div',null,title,h('br'),artist),rep),h('div',{class:'da-pbox'},bidder,h('div',{class:'da-prow'},price,cd),h('div',{class:'da-prog'},prog),h('div',{class:'da-hl'},hl,oh)),cv,h('div',{class:'da-ctl'},padd,h('div',{class:'da-bids'},bid,h('div',{class:'da-2'},jump,pick),hint)));
      let st=null,off=0,lastBids=-1,lastPhase='',artId=null,spoke={},bumps=[],crowdN=28,won=false,seed=Math.random();
      const draw=()=>{if(!alive||cur!=='hall')return;const w=cv.clientWidth||340;if(cv.width!==w)cv.width=w;const g=cv.getContext('2d'),W=cv.width,H=cv.height,n=Math.min(70,crowdN+10);g.clearRect(0,0,W,H);const rows=3,per=Math.ceil(n/rows);const t=performance.now()/1000;
        for(let i=0;i<n;i++){const r=Math.floor(i/per),k=i%per,x=(k+.5+(r%2?.5:0))*W/(per+.5),y=34+r*30,s=1.05-r*.12,rnd=Math.sin(i*12.9898+seed*78.2)*43758.5453,f=rnd-Math.floor(rnd),b=(bumps[i]&&t-bumps[i]<.8)?Math.abs(Math.sin((t-bumps[i])*9))*14*(1-(t-bumps[i])):0;
          const cols=['#f4a07a','#e6c653','#6fd1b5','#f08ca0','#9fb8f0'],c=cols[Math.floor(f*5)];g.globalAlpha=r===2?1:.55+r*.2;g.fillStyle=r===0?'#2a1018':c;g.beginPath();g.ellipse(x,y+22*s-b,10*s,14*s,0,0,7);g.fill();g.fillStyle=r===0?'#3a1822':'#f7d6b8';g.beginPath();g.arc(x,y+6*s-b,7*s,0,7);g.fill();
          if(b>0){g.globalAlpha=1;g.fillStyle='#ffd23f';g.fillRect(x-9,y-26-b,18,14);g.fillStyle='#3a0a12';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(String(1+Math.floor(f*98)),x,y-15-b);}}
        g.globalAlpha=1;requestAnimationFrame(draw);};requestAnimationFrame(draw);
      const say=(t,speak)=>{if(bubble.textContent===t)return;bubble.textContent=t;owlEl.classList.add('talk');setTimeout(()=>owlEl.classList.remove('talk'),900);if(speak)DS.say(t);};
      const modal=(el)=>{const sh=h('div',{class:'da-sheet'},el);root.append(sh);return sh;};
      const pickPrice=()=>{const inp=h('input',{class:'da-in',type:'number',inputmode:'decimal',min:'0',step:'any',value:String(+(st.next/1e9).toFixed(3))}),un=h('select',{class:'da-in'},h('option',{value:1e6},'M'),h('option',{value:1e9,selected:true},'B'),h('option',{value:1e12},'T'));const sh=modal(h('div',{class:'da-sh'},h('b',null,'Pick a price'),h('button',{onclick:()=>sh.remove()},'\u00d7')));sh.append(h('div',{class:'da-dt'},h('p',null,'Next price is '+fmt(st.next)+' coins. You have '+fmt(st.me.avail)+' available.'),h('div',{class:'da-2'},inp,un),h('button',{class:'da-big gold',onclick:()=>{const a=Math.round(+inp.value*+un.value);sh.remove();send(a,false);}},'Bid')));};
      const send=async(amt,jp)=>{try{await rpc('da_bid',{p_hall:id,p_amt:amt,p_jump:jp});DS.clap(26);await poll();}catch(e){toast(friendlyError(e),'err');poll();}};
      const nice=x=>{const p=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/p)*p;};
      const wall=async()=>{if(!st||!st.bids)return;try{const r=await rpc('da_bidder_room',{p_hall:id});if(r&&r.room)go('#/space/'+r.room);else toast('That is one of the hall\u2019s house guests. They have no wall.');}catch(e){toast(friendlyError(e),'err');}};
      bidder.onclick=wall;cv.onclick=wall;
      bid.onclick=()=>send(st.next,false);jump.onclick=()=>send(Math.max(st.next,nice(st.price*3)),true);pick.onclick=pickPrice;
      heart.onclick=async()=>{if(!artId)return;try{const n=await rpc('da_like',{p_art:artId});heart.lastChild.textContent=n;heart.firstChild.textContent='\u2665';}catch(e){}};
      rep.onclick=async()=>{if(!artId||!confirm('Report this doodle?'))return;try{await rpc('da_report',{p_art:artId});toast('Thanks. We will take a look.','ok');}catch(e){toast(friendlyError(e),'err');}};
      function paint(){if(!st)return;const now=Date.now()+off,a=st.art,left=st.ends?Math.max(0,(st.ends-now)/1000):0;crowdN=st.crowd;hl.textContent=st.crowd+' in the hall';padd.lastChild.textContent=st.me.no;bar.co&&(bar.co.textContent=fmt(st.me.coins)+' coins');
        const ph=st.phase;
        if(a&&a.id!==artId){artId=a.id;pic.replaceChildren(h('img',{src:pub(a.path),alt:a.title}));spoke={};heart.firstChild.textContent=a.liked?'\u2665':'\u2661';}
        if(!a){artId=null;pic.replaceChildren();}
        if(a){title.textContent=a.title;artist.textContent='Art: '+a.artist;heart.lastChild.textContent=a.likes;}else{title.textContent=ph==='idle'?'Waiting for guests':'\u00a0';artist.textContent=ph==='idle'?(st.queue?'The next doodle is about to go up':'The auction starts when someone sends a doodle'):'\u00a0';}
        price.innerHTML=ph==='open'||ph==='sold'?'<b>'+fmt(st.price)+'</b> coins':ph==='intro'&&a?'<b>'+fmt(st.price)+'</b> coins':'<b>\u2014</b>';
        bidder.textContent=ph==='open'||ph==='sold'?(st.bids?'No. '+st.bidder_no+' '+st.bidder_name:'Starting price'):'\u00a0';
        cd.textContent=ph==='open'?Math.ceil(left):'';prog.style.width=ph==='open'?clamp(left/12*100,0,100)+'%':'0%';prog.className=left<4?'low':'';
        const canBid=ph==='open'&&left>0&&a&&!a.mine&&!st.mine_high&&st.me.avail>=st.next;
        bid.disabled=!canBid;bid.textContent=ph!=='open'?'Raise paddle':a&&a.mine?'Your own doodle':st.mine_high?'You hold the top bid':st.me.avail<st.next?'Not enough coins':'Bid '+fmt(st.next);
        const late=left<3;jump.disabled=!canBid||late||st.me.jumps<=0||st.me.avail<Math.max(st.next,nice(st.price*3));jump.innerHTML='Jump to '+fmt(Math.max(st.next,nice(st.price*3)))+'<small>('+st.me.jumps+' left)</small>';pick.disabled=!canBid||late;
        hint.textContent=ph==='open'&&late?'In the last seconds, only the next price.':'\u00a0';
        /* what the owl says */
        if(ph==='intro'&&a)say('Next up: \u201c'+a.title+'\u201d!',!spoke.i&&(spoke.i=1));
        else if(ph==='open'){if(!st.bids)say('From '+fmt(st.start||a.start)+' coins! Anyone?',!spoke.o&&(spoke.o=1));else if(left<3)say('Going twice\u2026',!spoke.t&&(spoke.t=1));else if(left<6)say('Going once\u2026',!spoke.c&&(spoke.c=1));else say('No. '+st.bidder_no+', '+fmt(st.price)+'!',false);}
        else if(ph==='sold')say('Sold for '+fmt(st.price)+' coins!',false);else if(ph==='unsold')say('No buyer this time',false);else if(ph==='idle')say('Waiting for guests',false);
        /* new bids and the end of an auction */
        if(st.bids!==lastBids){if(lastBids>=0&&st.bids>lastBids&&ph==='open'){bumps[Math.floor(Math.random()*Math.min(70,crowdN+10))]=performance.now()/1000;DS.clap(st.mine_high?30:14);if(!st.mine_high)DS.say('No. '+st.bidder_no+', '+fmt(st.price)+'!');}lastBids=st.bids;}
        if(ph!==lastPhase){const old=lastPhase;lastPhase=ph;if(ph==='sold'&&old&&old!=='sold'){DS.gavel();DS.clap(60);const big=st.price>=5e11;DS.say('Sold for '+fmt(st.price)+' coins!');
            const ov=h('div',{class:'da-sold'},h('b',null,fmt(st.price)),h('span',null,'coins \u2013 SOLD!'));stage.append(ov);setTimeout(()=>ov.remove(),6000);party(stage,false);if(big){DS.glitter();party(stage,true);}
            if(a&&st.mine_high&&!won){won=true;setTimeout(()=>result(a,'won'),1800);}else if(a&&a.mine){setTimeout(()=>result(a,'sold'),1800);}}
          if(ph==='unsold'&&old&&old!=='unsold')DS.gavel();}}
      const result=(a,kind)=>{const A={id:a.id,title:a.title,path:a.path,paid:st.price,bids:st.bids,artist:a.artist};const sh=modal(h('div',{class:'da-sh'},h('b',null,kind==='won'?'You won it!':'Your doodle sold!'),h('button',{onclick:()=>sh.remove()},'\u00d7')));
        sh.append(h('div',{class:'da-dt'},h('div',{class:'da-win'},h('img',{src:pub(a.path),alt:a.title}),h('div',null,h('small',null,'\u201c'+a.title+'\u201d'),h('b',null,fmt(st.price)),h('span',null,kind==='won'?'coins \u2013 I won it!':'coins \u2013 sold!'),h('small',null,st.bids+' bids'))),
          h('p',null,kind==='won'?'It is hanging on your wall now.':'Nice! The coins are in your wallet.'),h('button',{class:'da-big gold',onclick:()=>shareCard(A,kind)},'Share on X'),kind==='won'?h('button',{class:'da-big cream',onclick:async()=>{try{go('#/space/'+await rpc('da_my_room'));}catch(e){}}},'See it on my wall'):null,h('button',{class:'da-btn',onclick:()=>sh.remove()},'Back to the hall')));};
      let busy=false;const poll=async()=>{if(busy||!alive)return;busy=true;try{const s=await rpc('da_hall',{p_hall:id});if(s){off=s.now-Date.now();st=s;me.coins=s.me.coins;paint();}}catch(e){}busy=false;};
      poll();T(poll,1000);T(paint,250);}
    boot();
  }
  return{view,card,fmt};
})();
window.OWAuction=OWAuction;
