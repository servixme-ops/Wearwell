/* ---------- OWSlice: Slice & Guess. A jelly block is sliced again and again and takes the colours of a hidden picture. Guess it before the other player does. 3 pictures, 30 seconds. ---------- */
const OWSlice=(()=>{
  const RD=10000,PLAY=8500,ROUNDS=3,TOTAL=RD*ROUNDS,KEY='ow_sg_room';
  const wr=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const S=()=>{try{return OWMix.Snd;}catch(e){return null;}};
  const Sx=(n,...a)=>{try{S()[n](...a);}catch(e){}};
  const fl=c=>{try{return OWCountry.flagOf(c);}catch(e){return '\u{1F310}';}},cn=c=>{try{return OWCountry.nameOf(c);}catch(e){return c||'Someone';}};
  /* ---- the shared plan: both players build the same 3 pictures from the same seed ---- */
  const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296;};};
  const shuf=(a,R)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  function plan(seed){const R=rng(seed),P=OWSlicePics,keys=shuf(Object.keys(P.CATS),R).slice(0,ROUNDS);
    return keys.map(k=>{const L=P.CATS[k].items,i=Math.floor(R()*L.length),opts=shuf([i,...shuf(L.map((_,x)=>x).filter(x=>x!==i),R).slice(0,3)],R);return{cat:k,item:L[i],opts:opts.map(x=>L[x]),ans:opts.indexOf(i)};});}
  /* ---- how the block is cut ---- */
  const T0=n=>700+850*(n-1),SW=520,CUTS=8;
  const grid=n=>({C:1<<Math.ceil(n/2),R:1<<Math.floor(n/2)}),dirOf=n=>n%2?'v':'h';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function wob(n,idx,count,tr){if(n<1)return null;const fx=((idx>>1)+.5)/(count/2),tau=(tr-(T0(n)+SW*fx))/1000;if(tau<0)return null;
    const e=Math.exp(-tau*4),w=Math.sin(tau*21);let s=.2*e*w;if(w<0)s*=.35;return{sep:(idx&1?1:-1)*s,sq:.15*e*Math.sin(tau*21+1.2)};}
  /* ---- sounds that follow the knife ---- */
  const snd={
    chop(k){const S_=S(),c=S_&&S_.c();if(!c)return;const t=c.currentTime,s=S_.noise(c,.09),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=1500+(k%4)*500;f.Q.value=1.1;s.connect(f);f.connect(g);g.connect(c.destination);S_.env(c,g,t,.002,.45,.05);s.start(t);s.stop(t+.1);
      const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.setValueAtTime(200+(k%4)*35,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);o.connect(og);og.connect(c.destination);S_.env(c,og,t,.003,.4,.1);o.start(t);o.stop(t+.14);},
    swish(){const S_=S(),c=S_&&S_.c();if(!c)return;const t=c.currentTime,s=S_.noise(c,.5),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(3200,t+.45);s.connect(f);f.connect(g);g.connect(c.destination);S_.env(c,g,t,.08,.13,.4);s.start(t);s.stop(t+.5);},
    boing(){const S_=S(),c=S_&&S_.c();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sine';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(150,t+.5);l.frequency.value=17;lg.gain.value=26;l.connect(lg);lg.connect(o.frequency);o.connect(g);g.connect(c.destination);S_.env(c,g,t,.01,.11,.5);o.start(t);l.start(t);o.stop(t+.6);l.stop(t+.6);}
  };
  /* ---- drawing ---- */
  const rrect=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  function prep(item){const src=OWSlicePics.paint(item,1.4),t=document.createElement('canvas');t.width=t.height=64;const tg=t.getContext('2d');tg.drawImage(src,0,0,64,64);const d=tg.getImageData(0,0,64,64).data,av=[];
    for(let j=0;j<16;j++)for(let i=0;i<16;i++){let r=0,gg=0,b=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++){const k=((j*4+y)*64+i*4+x)*4;r+=d[k];gg+=d[k+1];b+=d[k+2];}av.push([r/16,gg/16,b/16]);}
    return{src,av,ar:item.w/item.h,cache:{}};}
  function avg(P,C,R,i,j){const key=C+'x'+R+':'+i+','+j,c=P.cache[key];if(c)return c;const bx=16/C,by=16/R;let r=0,g=0,b=0,n=0;for(let y=j*by;y<(j+1)*by;y++)for(let x=i*bx;x<(i+1)*bx;x++){const a=P.av[y*16+x];r+=a[0];g+=a[1];b+=a[2];n++;}
    const col=[r/n,g/n,b/n];P.cache[key]=col;return col;}
  const rgb=(c,k)=>'rgb('+Math.round(clamp(c[0]*k,0,255))+','+Math.round(clamp(c[1]*k,0,255))+','+Math.round(clamp(c[2]*k,0,255))+')';
  function knife(g,cx,cy,len,rot,alpha,lift){if(alpha<=0)return;g.save();g.globalAlpha=alpha;g.shadowColor='rgba(60,30,5,'+(.38-lift*.18)+')';g.shadowBlur=10+lift*18;
    g.shadowOffsetX=14+lift*26;g.shadowOffsetY=10+lift*18;
    g.translate(cx,cy);g.rotate(rot);const bw=15,L=len;
    const bl=g.createLinearGradient(-bw,0,bw,0);bl.addColorStop(0,'#f6f7f8');bl.addColorStop(.45,'#aeb4ba');bl.addColorStop(.55,'#c9ced3');bl.addColorStop(1,'#eceff1');
    g.fillStyle=bl;g.beginPath();g.moveTo(-bw,L/2);g.lineTo(-bw,-L/2+22);g.quadraticCurveTo(-bw,-L/2,0,-L/2-8);g.lineTo(bw*.55,-L/2+18);g.lineTo(bw*.55,L/2);g.closePath();g.fill();
    g.shadowColor='transparent';g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-bw+2,-L/2+24,2.5,L-24);
    g.fillStyle='#8d949b';g.fillRect(-bw,L/2-2,bw*1.55,6);
    const hg=g.createLinearGradient(-15,0,15,0);hg.addColorStop(0,'#35c46d');hg.addColorStop(.35,'#11923f');hg.addColorStop(1,'#0a6b2c');g.fillStyle=hg;g.beginPath();rrect(g,-14,L/2+4,28,130,12);g.fill();
    g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-8,L/2+16,3,100);g.restore();}
  /* a frame of the block at tr milliseconds into the round */
  function frame(g,cw,ch,P,tr){
    g.clearRect(0,0,cw,ch);
    const ar=P.ar,bw=Math.min(cw*.8,ch*.72*ar),bh=bw/ar,X=(cw-bw)/2,Y=(ch-bh)/2-ch*.04,W=bw,H=bh;
    let n=0;for(let k=1;k<=CUTS;k++)if(tr>=T0(k))n=k;
    const tiles=[];
    const add=(gr,i,j,ax,idxW,w,col)=>{const cwid=W/gr.C,chei=H/gr.R;let x=X+i*cwid,y=Y+j*chei,ww=cwid,hh=chei;
      if(w){const sh=w.sep*(ax==='v'?cwid:chei);if(ax==='v')x+=sh;else y+=sh;const sx=1+w.sq,sy=1-w.sq*.7;if(ax==='v'){const nw=ww*sx,nh=hh*sy;x-=(nw-ww)/2;y-=(nh-hh)/2;ww=nw;hh=nh;}else{const nw=ww*sy,nh=hh*sx;x-=(nw-ww)/2;y-=(nh-hh)/2;ww=nw;hh=nh;}}
      tiles.push({x,y,w:ww,h:hh,col,m:Math.min(cwid,chei)});};
    if(n===0)add({C:1,R:1},0,0,'v',0,null,avg(P,1,1,0,0));
    else{const gp=grid(n-1),gn=grid(n),dv=dirOf(n)==='v',pd=n>1?dirOf(n-1):'v';
      for(let pj=0;pj<gp.R;pj++)for(let pi=0;pi<gp.C;pi++){const fx=dv?(pi+.5)/gp.C:(pj+.5)/gp.R,tc=T0(n)+SW*fx;
        if(tr>=tc){for(let k=0;k<2;k++){const i=dv?2*pi+k:pi,j=dv?pj:2*pj+k;add(gn,i,j,dv?'v':'h',0,wob(n,dv?i:j,dv?gn.C:gn.R,tr),avg(P,gn.C,gn.R,i,j));}}
        else add(gp,pi,pj,pd,0,n>1?wob(n-1,pd==='v'?pi:pj,pd==='v'?gp.C:gp.R,tr):null,avg(P,gp.C,gp.R,pi,pj));}}
    /* shadow of the whole block */
    g.save();g.shadowColor='rgba(80,45,10,.5)';g.shadowBlur=22;g.shadowOffsetX=12;g.shadowOffsetY=18;g.fillStyle='rgba(50,25,5,.7)';g.beginPath();
    tiles.forEach(t=>{const gap=clamp(t.m*.07,1,4);rrect(g,t.x+gap,t.y+gap,t.w-gap*2,t.h-gap*2,t.m*.24);});g.fill();g.restore();
    tiles.forEach(t=>{const gap=clamp(t.m*.07,1,4),x=t.x+gap,y=t.y+gap,w=t.w-gap*2,h=t.h-gap*2,r=t.m*.24;
      g.beginPath();rrect(g,x,y,w,h,r);g.fillStyle=rgb(t.col,1);g.fill();
      const sh=g.createLinearGradient(0,y,0,y+h);sh.addColorStop(0,'rgba(255,255,255,.30)');sh.addColorStop(.45,'rgba(255,255,255,.04)');sh.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=sh;g.fill();
      if(t.m>12){g.lineWidth=Math.max(1,t.m*.03);g.strokeStyle='rgba(255,255,255,.28)';g.beginPath();rrect(g,x+g.lineWidth,y+g.lineWidth,w-g.lineWidth*2,h-g.lineWidth*2,r*.85);g.stroke();
        g.fillStyle='rgba(255,255,255,.75)';g.beginPath();rrect(g,x+w*.12,y+h*.07,Math.min(w*.4,60),Math.max(3,h*.035),4);g.fill();g.beginPath();rrect(g,x+w*.07,y+h*.17,Math.max(3,w*.03),Math.min(h*.1,26),4);g.fill();
        g.fillStyle='rgba(255,255,255,.4)';g.beginPath();rrect(g,x+w*.62,y+h*.9,w*.25,Math.max(2,h*.025),3);g.fill();}});
    /* the real picture fades in when the round ends */
    const fa=clamp((tr-PLAY)/450,0,1);if(fa>0){g.save();g.globalAlpha=fa;g.shadowColor='rgba(80,45,10,.5)';g.shadowBlur=22;g.shadowOffsetX=12;g.shadowOffsetY=18;g.fillStyle='#fff';g.beginPath();rrect(g,X,Y,W,H,18);g.fill();g.shadowColor='transparent';g.clip();g.drawImage(P.src,X,Y,W,H);g.restore();}
    /* the knife */
    for(let k=1;k<=CUTS;k++){const a=T0(k)-230,b=T0(k)+SW+200;if(tr<a||tr>b)continue;const dv=dirOf(k)==='v';let p,al,lift;
      if(tr<T0(k)){p=0;const q=(tr-a)/230;al=q;lift=1-q*.8;}else if(tr<=T0(k)+SW){p=(tr-T0(k))/SW;al=1;lift=.2;}else{p=1;const q=(tr-T0(k)-SW)/200;al=1-q;lift=.2+q*.8;}
      if(dv)knife(g,X+p*W,Y+H/2-6,H+70,0,al*(1-fa),lift);else knife(g,X+W/2,Y+p*H,W+70,-Math.PI/2,al*(1-fa),lift);}
    return{n,sweep:(()=>{for(let k=1;k<=CUTS;k++)if(tr>=T0(k)&&tr<=T0(k)+SW)return{k,p:(tr-T0(k))/SW};return null;})()};}

  /* ---------- the view ---------- */
  function view(){
    const v=setView(true);v.classList.add('wd-view','sg-view');document.title='OpenWalls \u00b7 Slice & Guess';
    const exit=()=>go('#/');let alive=true,timers=[],raf=0;const T=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t;};const stopAll=()=>{timers.forEach(clearInterval);timers=[];cancelAnimationFrame(raf);};
    const root=h('div',{class:'wdl sg'});v.append(root);
    const cancel=()=>{try{wr('sc_cancel').catch(()=>{});}catch(e){}};
    const bar=()=>h('div',{class:'wd-topb'},OWCountry.backBtn(()=>{stopAll();cancel();exit();}),h('b',null,'Slice & Guess'));
    const watch=setInterval(()=>{if(!v.isConnected){alive=false;stopAll();clearInterval(watch);cancel();}},800);
    const chip=h('span',{});
    let myCc=null;
    /* ---- matchmaking ---- */
    function search(){
      let done=false;const fe=h('span',{class:'dw-fl'},'\u{1F310}'),ge=h('span',{class:'dw-fl q'},'?');
      const flags=typeof OWStranger!=='undefined'&&OWStranger.CODES?OWStranger.CODES:['NG','BR','US','JP'];
      T(()=>{ge.textContent=fl(flags[(Math.random()*flags.length)|0]);},350);
      const end=()=>{done=true;cancel();};
      const solo=()=>{if(done)return;end();stopAll();begin(null);};
      const aloneB=h('button',{class:'btn coral block',style:{display:'none'},onclick:solo},'Play solo instead');
      root.replaceChildren(bar(),h('div',{class:'wd-find'},h('div',{class:'dw-pair'},fe,h('i'),ge),h('h2',null,'Finding a player from another country\u2026'),h('p',{class:'wd-sub'},'3 pictures. 30 seconds. Guess before they do.'),aloneB,h('button',{class:'btn ghost block',style:{marginTop:'8px'},onclick:solo},'Just play alone')));
      let sf=false;try{sf=sessionStorage.getItem('ow_solo')==='1';sessionStorage.removeItem('ow_solo');}catch(e){}if(sf){solo();return;}
      setTimeout(()=>{if(!done)aloneB.style.display='';},9000);
      (async()=>{try{myCc=await OWCountry.myCountry();}catch(e){}if(done)return;fe.textContent=fl(myCc);
        if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){toast('Could not sign in','err');exit();return;}}
        const tick=async()=>{if(done||document.hidden||!alive)return;try{const r=await wr('sc_find',{p_cc:myCc||''});if(done)return;if(r.status==='match'){end();stopAll();begin(r.id);}}catch(e){}};
        tick();T(tick,1000);window.addEventListener('pagehide',cancel,{once:true});})();}
    /* ---- VS screen and countdown ---- */
    async function begin(id){
      let s;
      if(id){try{s=await wr('sc_state',{p_id:id});}catch(e){}if(!s){toast('Could not join','err');search();return;}try{sessionStorage.setItem(KEY,id);}catch(e){}s.off=s.now-Date.now();myCc=s.my_cc||myCc;}
      else{s={seed:Math.floor(Math.random()*2e9),off:0,started:Date.now()+4200,solo:true,mine:[],theirs:[],my_cc:myCc};}
      const pl=plan(s.seed),pics=pl.map(p=>prep(p.item));
      const off=s.off,start=s.started;
      const me=(Auth.profile&&Auth.profile.username)?'@'+Auth.profile.username:'You';
      const side=(cc,name,av)=>h('div',{class:'wd-pl'},h('div',{class:'wd-av'},av?avatarEl({avatar_url:av,display_name:name}):h('span',{class:'wd-fl2'},fl(cc))),h('b',null,name||cn(cc)));
      const cd=h('div',{class:'wd-cd'});
      root.replaceChildren(bar(),s.solo?h('div',{class:'wd-find'},side(myCc,me,Auth.profile&&Auth.profile.avatar_url),h('p',{class:'wd-sub'},'Solo round. Get ready\u2026'),cd)
        :h('div',null,h('div',{class:'wd-vs'},side(myCc,me,Auth.profile&&Auth.profile.avatar_url),h('div',{class:'wd-vsb'},'VS'),side(s.their_cc,s.their_user?'@'+s.their_user:cn(s.their_cc),s.their_avatar)),h('p',{class:'wd-sub',style:{marginTop:'18px'}},'Sharpen your eyes. The knife is coming.'),cd));
      let last=null;
      T(()=>{if(!alive)return;const pre=start-(Date.now()+off),n=Math.ceil(pre/1000);if(pre<=0){stopAll();play({id,s,pl,pics,off,start,solo:!!s.solo});return;}if(n<=3){cd.textContent=n;if(n!==last){last=n;Sx('count',n);}}},120);}
    /* ---- the match ---- */
    function play(m){
      const{pl,pics,off,start,solo}=m;const now=()=>Date.now()+off;
      const my=[null,null,null],th=[null,null,null],shown=[false,false,false];let cur=-1,total=0,totalT=0,ended=false,polling=false,lastPoll=0;
      const pts=(a,r)=>a&&a.c===pl[r].ans?Math.max(50,Math.round(200-150*a.ms/PLAY)):0;
      const meN=(Auth.profile&&Auth.profile.username)?'@'+Auth.profile.username:'You';
      const thN=solo?'':(m.s.their_user?'@'+m.s.their_user:cn(m.s.their_cc));
      const cv=h('canvas',{class:'sg-cv'}),stage=h('div',{class:'sg-stage'},cv),timeBar=h('i'),nameEl=h('div',{class:'sg-name'},'\u00a0'),res=h('div',{class:'sg-res'},'\u00a0');
      const scMe=h('b',null,'0'),scTh=h('b',null,solo?'\u2014':'0'),catEl=h('span',{class:'sg-cat'}),cntEl=h('span',{class:'sg-cnt'});
      const dots=r=>h('span',{class:'sg-dots'},...[0,1,2].map(i=>h('i',{class:r[i]==null?'':r[i]>0?'ok':'no'})));
      const dMe=dots([]),dTh=dots([]);
      const setDots=(el,arr)=>{[...el.children].forEach((d,i)=>{d.className=arr[i]==null?'':arr[i]>0?'ok':'no';});};
      const btns=[0,1,2,3].map(i=>h('button',{class:'sg-opt',onclick:()=>pick(i)},''));
      const sndB=h('button',{class:'sg-snd','aria-label':'Sound',onclick:()=>{const S_=S();if(!S_)return;S_.set(!S_.on);sndB.textContent=S_.on?'\u{1F50A}':'\u{1F507}';}},S()&&S().on?'\u{1F50A}':'\u{1F507}');
      root.replaceChildren(h('div',{class:'wd-topb'},OWCountry.backBtn(()=>{stopAll();cancel();exit();}),h('b',null,'Slice & Guess'),sndB),
        h('div',{class:'sg-play'},
          h('div',{class:'sg-hd'},h('div',{class:'sg-pl'},h('span',{class:'sg-f'},fl(myCc)),h('div',null,h('small',null,meN),dMe)),h('div',{class:'sg-sc'},scMe,h('em',null,' \u2013 '),scTh,h('small',null,'points')),
            h('div',{class:'sg-pl r'},h('span',{class:'sg-f'},solo?'\u{1F3AF}':fl(m.s.their_cc)),h('div',null,h('small',null,solo?'Solo':thN),dTh))),
          h('div',{class:'sg-meta'},catEl,cntEl),stage,h('div',{class:'sg-tb'},timeBar),nameEl,h('div',{class:'sg-opts'},...btns),res));
      const g=cv.getContext('2d');let cw=0,ch=0;
      const fit=()=>{const w=Math.min(stage.clientWidth||340,520),hgt=Math.round(clamp(Math.min(w*1.02,innerHeight-380),230,520)),d=Math.min(2,devicePixelRatio||1);cw=w;ch=hgt;stage.style.height=hgt+'px';cv.width=Math.round(w*d);cv.height=Math.round(hgt*d);cv.style.width=w+'px';cv.style.height=hgt+'px';g.setTransform(d,0,0,d,0,0);};
      fit();window.addEventListener('resize',fit);
      function enter(r){cur=r;catEl.textContent=OWSlicePics.CATS[pl[r].cat].ic+' '+OWSlicePics.CATS[pl[r].cat].name;cntEl.textContent='Picture '+(r+1)+' of '+ROUNDS;nameEl.textContent='\u00a0';res.textContent='\u00a0';res.className='sg-res';
        btns.forEach((b,i)=>{b.textContent=pl[r].opts[i].n;b.className='sg-opt';b.disabled=false;});sweepK=0;sweepN=0;}
      let sweepK=0,sweepN=0;
      function pick(i){const t=now()-start,r=Math.floor(t/RD),tr=t-r*RD;if(r!==cur||tr>=PLAY||my[r]||ended)return;my[r]={c:i,ms:Math.round(tr)};
        btns.forEach((b,k)=>{b.classList.toggle('sel',k===i);b.disabled=true;});Sx('click');
        if(!solo){const send=(n)=>wr('sc_answer',{p_id:m.id,p_r:r,p_c:i,p_ms:Math.round(tr)}).catch(()=>{if(n<2)setTimeout(()=>send(n+1),700);});send(0);}}
      function reveal(r){if(shown[r])return;shown[r]=true;const a=my[r],p=pts(a,r);my[r]=my[r]||{c:-1,ms:PLAY};my[r].p=p;total+=p;
        btns.forEach((b,i)=>{b.disabled=true;b.classList.remove('sel');if(i===pl[r].ans)b.classList.add('ok');else if(a&&a.c===i)b.classList.add('bad');else b.classList.add('dim');});
        nameEl.textContent=pl[r].item.n;nameEl.classList.remove('pop');void nameEl.offsetWidth;nameEl.classList.add('pop');
        count(scMe,total-p,total);setDots(dMe,my.map(x=>x&&x.p!=null?x.p:null));
        res.textContent=a?(p>0?'Correct! +'+p:'Not this one'):'Too slow';res.className='sg-res '+(p>0?'ok':'no');Sx(p>0?'chime':'miss');if(p>0&&p>=170)Sx('gold');}
      function theirReveal(r){if(shown[r+10]||!th[r])return;shown[r+10]=true;const p=pts(th[r],r);th[r].p=p;totalT+=p;count(scTh,totalT-p,totalT);setDots(dTh,th.map(x=>x&&x.p!=null?x.p:null));
        if(!solo)res.textContent+=(res.textContent.trim()?'  \u00b7  ':'')+'Them '+(th[r].c<0?'no answer':p>0?'+'+p:'wrong');}
      function count(el,a,b){let n=a;const st=Math.max(1,Math.ceil((b-a)/14)),iv=setInterval(()=>{n=Math.min(b,n+st);el.textContent=n;if(n>=b)clearInterval(iv);},40);}
      async function poll(){if(polling||solo||now()-lastPoll<450)return;polling=true;lastPoll=now();try{const s=await wr('sc_state',{p_id:m.id});if(s){(s.theirs||[]).forEach(e=>{if(!th[e.r])th[e.r]={c:e.c,ms:e.ms};});}}catch(e){}polling=false;}
      enter(0);
      const loop=()=>{if(!alive)return;const t=now()-start;
        if(t>=TOTAL){ended=true;frame(g,cw,ch,pics[ROUNDS-1],RD);finish(m,my,th,pl,pics,total,totalT);return;}
        const r=clamp(Math.floor(t/RD),0,ROUNDS-1),tr=t-r*RD;if(r!==cur)enter(r);
        const info=frame(g,cw,ch,pics[r],tr);
        /* sounds follow the knife */
        if(info.sweep){const k=info.sweep.k;if(k!==sweepN){sweepN=k;sweepK=0;snd.swish();}const dv=dirOf(k)==='v',gp=grid(k-1),L=dv?gp.C:gp.R;let fired=false;while(sweepK<L&&info.sweep.p>=(sweepK+.5)/L){snd.chop(sweepK);sweepK++;if(!fired){fired=true;if(k>=1&&sweepK===1)snd.boing();}}}
        timeBar.style.width=clamp((1-tr/PLAY)*100,0,100)+'%';timeBar.classList.toggle('low',tr>PLAY-2500);
        if(tr>=PLAY){reveal(r);if(!solo){if(!th[r])poll();theirReveal(r);if(tr>RD-250&&!th[r])th[r]={c:-1,ms:PLAY};}}
        else if(!solo&&tr>PLAY-200)poll();
        raf=requestAnimationFrame(loop);};
      raf=requestAnimationFrame(loop);}
    /* ---- results ---- */
    async function finish(m,my,th,pl,pics,total,totalT){
      cancelAnimationFrame(raf);const solo=m.solo;
      if(!solo){root.replaceChildren(bar(),h('div',{class:'wd-find'},h('h2',null,'Counting the points\u2026')));
        for(let i=0;i<8;i++){try{const s=await wr('sc_state',{p_id:m.id});if(s){(s.theirs||[]).forEach(e=>{if(!th[e.r])th[e.r]={c:e.c,ms:e.ms};});if(s.over)break;}}catch(e){}await new Promise(r=>setTimeout(r,800));}}
      const pts=(a,r)=>a&&a.c===pl[r].ans?Math.max(50,Math.round(200-150*a.ms/PLAY)):0;
      const mp=[0,1,2].map(r=>pts(my[r],r)),tp_=[0,1,2].map(r=>pts(th[r],r)),mt=mp.reduce((a,b)=>a+b,0),tt=tp_.reduce((a,b)=>a+b,0);
      try{sessionStorage.removeItem(KEY);}catch(e){}try{sb.rpc('ow_hit',{p_page:'play-slice'});}catch(e){}
      const win=solo?1:mt>tt?1:mt<tt?-1:0,cc=win>0&&!solo?25:0,earn=solo?Math.min(mt,60):mt+cc;
      if(earn>0)OWCountry.add('slice',earn);
      const meN=(Auth.profile&&Auth.profile.username)?'@'+Auth.profile.username:'You',thN=solo?'':(m.s.their_user?'@'+m.s.their_user:cn(m.s.their_cc));
      const best=(()=>{let b=0;try{b=+localStorage.getItem('ow_sg_best')||0;if(mt>b)localStorage.setItem('ow_sg_best',mt);}catch(e){}return b;})();
      const row=r=>h('div',{class:'sg-row'},h('span',{class:'sg-ri'},OWSlicePics.CATS[pl[r].cat].ic),h('b',null,pl[r].item.n),
        h('span',{class:'sg-rp '+(mp[r]>0?'ok':'no')},mp[r]>0?'+'+mp[r]:'\u2717'),solo?null:h('span',{class:'sg-rp '+(tp_[r]>0?'ok':'no')},th[r]&&th[r].c>=0?(tp_[r]>0?'+'+tp_[r]:'\u2717'):'\u2014'));
      const num=h('b',{class:'wd-bn'},'0'),numT=h('b',{class:'wd-bn'},'0');
      const col=(name,n,cls)=>h('div',{class:'wd-rc '+cls},h('div',{class:'wd-rh'},h('b',null,name)),h('div',{class:'wd-pt'},n,h('small',null,' pts')));
      const ban=h('div',{class:'wd-ban '+(win>0?'win':win<0?'lose':'draw')},solo?(mt>=450?'\u{1F451} Sharp eyes!':mt>=200?'\u{1F44D} Nice one':'\u{1F331} Keep slicing'):win>0?'\u{1F3C6} You win!':win<0?'\u{1F4AA} They win':'\u{1F91D} It\u2019s a draw!');
      const shareT='I scored '+mt+' in Slice & Guess on OpenWalls'+(solo?'':win>0?' and won!':'!')+' Can you beat me?';
      const card=()=>{const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f4d7a0');gr.addColorStop(1,'#e7b56b');x.fillStyle=gr;x.fillRect(0,0,W,H);x.textAlign='center';
        const p0=pics[0];x.fillStyle='#16322a';x.font='900 70px system-ui,sans-serif';x.fillText('SLICE & GUESS',W/2,130);x.font='900 130px system-ui,sans-serif';x.fillStyle='#ea4d2c';x.fillText(solo?mt+' points':win>0?'I WON!':win<0?'GOOD FIGHT':'DRAW',W/2,300);
        x.fillStyle='#16322a';x.font='800 48px system-ui,sans-serif';x.fillText(solo?'Can you beat my score?':meN+' '+mt+'  \u2013  '+tt+' '+thN,W/2,380);
        [0,1,2].forEach(i=>{const P=pics[i],w=300,hh=w/P.ar>360?360:w/P.ar,ww=hh*P.ar,x0=W/2-495+i*345+(300-ww)/2;x.save();x.shadowColor='rgba(60,30,5,.4)';x.shadowBlur=24;x.shadowOffsetY=14;x.fillStyle='#fff';x.beginPath();rrect(x,x0,520,ww,hh,22);x.fill();x.shadowColor='transparent';x.clip();x.drawImage(P.src,x0,520,ww,hh);x.restore();x.fillStyle='#16322a';x.font='800 40px system-ui,sans-serif';x.fillText(pl[i].item.n,W/2-345+i*345,520+hh+70);x.fillStyle=mp[i]>0?'#1c8a4a':'#b23a3a';x.fillText(mp[i]>0?'+'+mp[i]:'missed',W/2-345+i*345,520+hh+125);});
        x.fillStyle='#ea4d2c';x.font='900 50px system-ui,sans-serif';x.fillText('Can you beat the clock? openwalls.app',W/2,1250);return new Promise(r=>c.toBlob(r,'image/png'));};
      const doShare=async()=>{try{const b=await card();await OWCountry.sharePic(b,'slice-and-guess.png','Slice & Guess',shareT);}catch(e){toast('Could not make the picture','err');}};
      root.replaceChildren(bar(),h('div',{class:'wd-res'},ban,h('div',{class:'wd-medal'},solo?'\u{1F52A}':win>0?'\u{1F947}':win<0?'\u{1F948}':'\u{1F91D}'),
        solo?h('div',{class:'wd-cols one'},col(meN,num,'win')):h('div',{class:'wd-cols'},col(meN,num,win>0?'win':''),col(thN,numT,win<0?'win':'')),
        h('div',{class:'sg-rows'},h('div',{class:'sg-rowh'},h('span',null,''),h('b',null,'Picture'),h('span',null,'You'),solo?null:h('span',null,'Them')),row(0),row(1),row(2)),
        h('div',{class:'wd-cc'},earn>0?'+'+earn+' points for your country':'No points this time'),
        best&&mt>best?h('div',{class:'tpb-new'},'\u2B50 New personal best!'):null,
        h('div',{class:'wd-rb'},h('button',{class:'btn coral',onclick:()=>{stopAll();search();}},solo?'Play again':'Rematch'),h('button',{class:'btn small',onclick:()=>OWCountry.shareMenu({text:shareT,doShare})},'\u{1F4E3} Share')),
        h('div',{class:'wd-rb'},h('button',{class:'btn ghost',onclick:exit},'Back to games')),OWCountry.moreBtn()));
      const cu=(el,to)=>{let n=0;const st=Math.max(1,Math.ceil(to/25)),iv=setInterval(()=>{n=Math.min(to,n+st);el.textContent=n;if(n>=to)clearInterval(iv);},35);};cu(num,mt);cu(numT,tt);Sx(win>0?'fanfare':'click');}
    /* ---- resume after a reload, or start ---- */
    root.replaceChildren(h('div',{class:'wd-find'},h('h2',null,'Loading\u2026')));
    (async()=>{let id=null;try{id=sessionStorage.getItem(KEY);}catch(e){}
      if(id&&Auth.user){try{const s=await Promise.race([wr('sc_state',{p_id:id}),new Promise(r=>setTimeout(()=>r(null),4000))]);if(s&&!s.over&&s.now+(0)<s.started+TOTAL+1500){myCc=s.my_cc;return begin(id);}}catch(e){try{sessionStorage.removeItem(KEY);}catch(_){}}}
      search();})();
  }
  return{view,_t:{plan,frame,prep,T0,grid}};
})();
window.OWSlice=OWSlice;
