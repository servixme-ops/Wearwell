/* Colour mixing + spinning canvases on the wall (testing build: only the admin account sees it).
   Mix paints to match a target colour, then throw balloons of paint at square canvases spinning on the wall. */
(function(){
const T=window.THREE;
const ADMIN='beezyajebo@gmail.com';
const PAINTS=[
  {id:'red',name:'Red',hex:'#d92b2b'},{id:'orange',name:'Orange',hex:'#f08a24'},{id:'yellow',name:'Yellow',hex:'#f6d023'},
  {id:'green',name:'Green',hex:'#2fa24a'},{id:'blue',name:'Blue',hex:'#2457d6'},{id:'purple',name:'Purple',hex:'#7b3fb3'},
  {id:'pink',name:'Pink',hex:'#ef7fb0'},{id:'brown',name:'Brown',hex:'#7a4a2a'},{id:'white',name:'White',hex:'#f7f7f2'},{id:'black',name:'Black',hex:'#1a1a1c'}];
const P=Object.fromEntries(PAINTS.map(p=>[p.id,p]));
const hex2=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};
const toHex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
/* paint mixes like paint: a weighted geometric mean (blue + yellow gives green, black darkens a lot) */
function mix(parts){let tot=0;const acc=[0,0,0];for(const k in parts){const n=parts[k];if(!n)continue;const c=hex2(P[k].hex);tot+=n;for(let i=0;i<3;i++)acc[i]+=n*Math.log(c[i]/255+.03);}
  if(!tot)return null;return toHex(acc.map(a=>(Math.exp(a/tot)-.03)*255));}
function lab(c){const f=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);};const r=f(c[0]),g=f(c[1]),b=f(c[2]);
  let x=(r*.4124+g*.3576+b*.1805)/.95047,y=r*.2126+g*.7152+b*.0722,z=(r*.0193+g*.1192+b*.9505)/1.08883;const q=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
  x=q(x);y=q(y);z=q(z);return[116*y-16,500*(x-y),200*(y-z)];}
function pct(a,b){if(!a||!b)return 0;const A=lab(hex2(a)),B=lab(hex2(b));const d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);return d<=2?100:Math.max(0,Math.min(99,Math.round(100-(d-2)*2.2)));}
function randomTarget(){const ids=['red','orange','yellow','green','blue','purple','pink','brown','white','black'];
  for(let t=0;t<40;t++){const k=2+(Math.random()<.45?1:0);const pick=[];while(pick.length<k){const id=ids[Math.floor(Math.random()*ids.length)];if(!pick.includes(id))pick.push(id);}
    if(pick.every(x=>x==='white'||x==='black'))continue;const parts={};let tot=0;pick.forEach(id=>{parts[id]=1+Math.floor(Math.random()*2);tot+=parts[id];});if(tot>5)continue;return{hex:mix(parts),parts};}
  return{hex:mix({red:1,yellow:1}),parts:{red:1,yellow:1}};}

/* ---------------- sound (all made in the browser, nothing to download) ---------------- */
const Snd={on:true,ctx:null,
  init(){try{this.on=localStorage.getItem('ow_mix_snd')!=='0';}catch(e){}},
  set(b){this.on=b;try{localStorage.setItem('ow_mix_snd',b?'1':'0');}catch(e){}},
  c(){if(!this.on)return null;try{if(!this.ctx)this.ctx=new(window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume();return this.ctx;}catch(e){return null;}},
  noise(c,dur){const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;return s;},
  env(c,g,t,a,pk,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);},
  plop(){const c=this.c();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(140,t+.16);o.connect(g);g.connect(c.destination);this.env(c,g,t,.01,.35,.2);o.start(t);o.stop(t+.25);},
  stir(){const c=this.c();if(!c)return;const t=c.currentTime,s=this.noise(c,.9),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(300,t);
    for(let i=0;i<6;i++)f.frequency.linearRampToValueAtTime(i%2?260:620,t+i*.13);s.connect(f);f.connect(g);g.connect(c.destination);this.env(c,g,t,.06,.5,.8);s.start(t);s.stop(t+.9);
    for(let i=0;i<5;i++){const o=c.createOscillator(),og=c.createGain(),tt=t+.1+Math.random()*.6;o.type='sine';o.frequency.setValueAtTime(220+Math.random()*260,tt);o.frequency.exponentialRampToValueAtTime(500+Math.random()*300,tt+.07);o.connect(og);og.connect(c.destination);this.env(c,og,tt,.005,.12,.09);o.start(tt);o.stop(tt+.12);}},
  chime(){const c=this.c();if(!c)return;const t=c.currentTime;[784,988,1175,1568,1976].forEach((fr,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=fr;o.connect(g);g.connect(c.destination);this.env(c,g,t+i*.09,.01,.22,.7);o.start(t+i*.09);o.stop(t+i*.09+.8);});},
  whoosh(){const c=this.c();if(!c)return;const t=c.currentTime,s=this.noise(c,.6),f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2200,t+.5);s.connect(f);f.connect(g);g.connect(c.destination);this.env(c,g,t,.2,.25,.35);s.start(t);s.stop(t+.6);},
  pop(){const c=this.c();if(!c)return;const t=c.currentTime,s=this.noise(c,.5),hp=c.createBiquadFilter(),g=c.createGain();hp.type='highpass';hp.frequency.value=900;s.connect(hp);hp.connect(g);g.connect(c.destination);this.env(c,g,t,.002,.9,.07);s.start(t);s.stop(t+.12);
    const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(55,t+.12);o.connect(og);og.connect(c.destination);this.env(c,og,t,.003,.6,.14);o.start(t);o.stop(t+.2);
    const w=this.noise(c,.5),lf=c.createBiquadFilter(),wg=c.createGain();lf.type='lowpass';lf.frequency.setValueAtTime(1800,t+.03);lf.frequency.exponentialRampToValueAtTime(250,t+.35);w.connect(lf);lf.connect(wg);wg.connect(c.destination);this.env(c,wg,t+.03,.01,.45,.32);w.start(t+.03);w.stop(t+.45);}};
Snd.init();

/* ---------------- the wall: white, black tiles, a few things ---------------- */
function defaultRoom(){
  const room={name:'My wall',size:'medium',width:6,depth:3.2,height:2.4,theme:{key:'lagos',wall:'#ffffff',floor:'#17171a'},categories:[],visibility:'private'};
  const f=(type,x,z,extra)=>Object.assign({id:'mx'+Math.random().toString(36).slice(2,9),kind:'furniture',type,x,y:0,z,rot:0,scale:1,color:null,z_index:0,props:{}},extra||{});
  return{room,items:[f('plant',-2.45,-1.25),f('plant',2.2,-1.3),f('floor_lamp',2.65,-1.2),f('floor_lamp',-2.75,-1.2)]};
}
const TS=1024,SLOTS=[0,-1.45,1.45,-2.7,2.7],SIDE=1,CY=1.25;
const SPEEDS={slow:.5,medium:1.4,fast:3.2};
const SAVEKEY='ow_mixwall';
const rnd=(a,b)=>a+Math.random()*(b-a);
function jitter(hex,amt){const c=hex2(hex);return toHex(c.map(v=>v+rnd(-amt,amt)));}

/* a splash of liquid paint: a wobbly blob, flung drops and thin streaks */
function splash(ctx,x,y,col,sc){
  sc=sc||1;ctx.save();ctx.lineCap='round';
  const base=jitter(col,14),r=rnd(95,140)*sc;
  ctx.fillStyle=base;ctx.beginPath();const n=16,pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,rr=r*(i%2?rnd(.55,.85):rnd(.9,1.25));pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}
  ctx.moveTo((pts[0][0]+pts[n-1][0])/2,(pts[0][1]+pts[n-1][1])/2);for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}ctx.closePath();ctx.fill();
  ctx.globalAlpha=.28;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x-r*.25,y-r*.3,r*.3,r*.16,-.5,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  const nd=Math.floor(rnd(9,15));for(let i=0;i<nd;i++){const a=rnd(0,Math.PI*2),d=r*rnd(1.2,2.3),dr=rnd(6,20)*sc,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    ctx.strokeStyle=base;ctx.lineWidth=dr*.9;ctx.globalAlpha=.95;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7);ctx.lineTo(x+Math.cos(a)*d*.78,y+Math.sin(a)*d*.78);ctx.stroke();ctx.globalAlpha=1;
    ctx.fillStyle=base;ctx.beginPath();ctx.ellipse(px,py,dr*1.25,dr,a,0,Math.PI*2);ctx.fill();}
  ctx.restore();}

function view(){
  const v=setView(true);v.classList.add('mx-view');document.title='OpenWalls · Mix paint';
  if(!OWMix.allowed()){toast('This is being tested');go(Auth.user&&!Auth.guest?'#/me':'#/');return;}
  let alive=true,page='mix',R=null,raf=0;
  const st={target:null,own:false,parts:{},mine:[],cur:null,running:true,speed:'medium',cans:[],wall:null,hintWall:true,done:false};
  const root=h('div',{class:'mx'});v.append(root);
  const prevT=App.teardown;App.teardown=()=>{alive=false;cancelAnimationFrame(raf);if(R)try{R.destroy();}catch(e){}if(prevT)try{prevT();}catch(e){}};
  const leave=()=>go(Auth.user&&!Auth.guest?'#/me':'#/');
  const sndBtn=()=>{const b=h('button',{class:'mx-ic','aria-label':'Sound'},Snd.on?'\u{1F50A}':'\u{1F507}');b.onclick=()=>{Snd.set(!Snd.on);b.textContent=Snd.on?'\u{1F50A}':'\u{1F507}';if(Snd.on)Snd.plop();};return b;};
  st.target=randomTarget();

  /* ======================= page 1: mix ======================= */
  function mixPage(){
    page='mix';if(R){cancelAnimationFrame(raf);try{R.destroy();}catch(e){}R=null;}
    const cur=()=>mix(st.parts),tot=()=>Object.values(st.parts).reduce((a,b)=>a+b,0);
    const tgtSw=h('div',{class:'mx-sw big'}),tgtHex=h('b',null),mixSw=h('div',{class:'mx-sw big'}),mixHex=h('b',null),pctEl=h('div',{class:'mx-pct'}),msg=h('div',{class:'mx-msg'}),recipe=h('div',{class:'mx-recipe'}),bowl=h('div',{class:'mx-bowl'},h('div',{class:'mx-fill'}),h('div',{class:'mx-swirl'}),h('div',{class:'mx-spat'},'\u{1F58C}\uFE0F')),tray=h('div',{class:'mx-tray'}),go2=h('button',{class:'btn coral block',onclick:()=>wallPage()},'Go to the wall \u2192');
    const grid=h('div',{class:'mx-grid'});const badges={};
    PAINTS.forEach(p=>{const b=h('span',{class:'mx-bd'});badges[p.id]=b;const minus=h('i',{class:'mx-minus','aria-label':'Take one out',onclick:e=>{e.stopPropagation();if(st.parts[p.id]>0){st.parts[p.id]--;if(!st.parts[p.id])delete st.parts[p.id];st.done=false;upd(false);}}},'\u2212');
      const pb=h('button',{class:'mx-p',onclick:()=>{st.parts[p.id]=(st.parts[p.id]||0)+1;st.done=false;Snd.plop();setTimeout(()=>Snd.stir(),120);stirAnim();upd(true);}},h('span',{class:'mx-dot'}),h('span',{class:'mx-nm'},p.name),b,minus);pb.style.setProperty('--c',p.hex);grid.append(pb);});
    function stirAnim(){bowl.classList.remove('stir');void bowl.offsetWidth;bowl.classList.add('stir');const sw=Object.keys(st.parts).map(k=>P[k].hex);bowl.style.setProperty('--sw',sw.length>1?'conic-gradient('+sw.concat(sw[0]).join(',')+')':sw[0]||'#ddd');}
    function renderTray(){tray.replaceChildren(...st.mine.map((m,i)=>h('button',{class:'mx-chip',style:{background:m.hex},title:m.hex,onclick:()=>{}},h('small',null,m.pct+'%'))));go2.disabled=!st.mine.length;go2.style.opacity=st.mine.length?1:.45;
      tray.parentElement&&(tray.parentElement.style.display=st.mine.length?'':'none');}
    function addMine(c,p){if(!c)return;if(st.mine.some(m=>m.hex===c))return;st.mine.push({hex:c,pct:p});renderTray();}
    function upd(anim){
      PAINTS.forEach(p=>{const n=st.parts[p.id]||0;badges[p.id].textContent=n?'\u00d7'+n:'';badges[p.id].parentElement.classList.toggle('on',!!n);});
      const c=cur(),pc=c?pct(c,st.target.hex):0;
      tgtSw.style.background=st.target.hex;tgtHex.textContent=st.target.hex.toUpperCase();
      mixSw.style.background=c||'#eee';mixHex.textContent=c?c.toUpperCase():'\u2014';
      bowl.firstChild.style.background=c||'#ececec';
      pctEl.textContent=c?pc+'%':'0%';pctEl.className='mx-pct'+(pc>=100?' ok':'');
      recipe.textContent=Object.keys(st.parts).length?Object.keys(st.parts).map(k=>P[k].name+' \u00d7'+st.parts[k]).join('  \u00b7  '):'Tap the paints below to add them to the bowl';
      const goal=st.own?92:100;
      if(c&&pc>=goal&&!st.done){st.done=true;sparkle(bowl);Snd.chime();msg.innerHTML='';msg.append(h('b',null,pc>=100?'Perfect match! ':'Great match! '),'This paint is saved. Mix more colours, or pick any colour you like and mix it, then take them to the wall.');addMine(c,pc);}
      else if(!st.done)msg.textContent=c?(pc>=80?'So close, keep adjusting.':'Keep mixing to match the colour.'):'';
    }
    function setTarget(t,own){st.target=t;st.own=own;st.parts={};st.done=false;upd(false);}
    const newBtn=h('button',{class:'btn small',onclick:()=>{setTarget(randomTarget(),false);}},'New colour');
    const picker=h('input',{type:'color',value:st.target.hex,class:'mx-pick',oninput:e=>{setTarget({hex:e.target.value,parts:null},true);}});
    const own=h('label',{class:'btn small mx-own'},'Pick my own colour',picker);
    const clr=h('button',{class:'btn small ghost',onclick:()=>{st.parts={};st.done=false;upd(false);}},'Empty bowl');
    const addAny=h('button',{class:'btn small ghost',onclick:()=>{const c=cur();if(!c){toast('Add some paint first');return;}addMine(c,pct(c,st.target.hex));toast('Saved to your paints');}},'Keep this paint');
    root.replaceChildren(
      h('div',{class:'mx-top'},h('button',{class:'mx-ic','aria-label':'Back',onclick:leave},icon('back')),h('b',null,'Mix paint'),h('span',{class:'grow'}),sndBtn()),
      h('div',{class:'mx-scroll'},
        h('div',{class:'mx-card'},h('div',{class:'mx-lab'},'Match this colour'),
          h('div',{class:'mx-row'},h('div',{class:'mx-col'},tgtSw,h('small',null,'Target'),tgtHex),h('div',{class:'mx-col'},mixSw,h('small',null,'Your mix'),mixHex),h('div',{class:'mx-col grow'},pctEl,h('small',null,'match'))),
          h('div',{class:'mx-btns'},newBtn,own)),
        h('div',{class:'mx-card mx-mid'},bowl,recipe,msg,h('div',{class:'mx-btns'},clr,addAny)),
        h('div',{class:'mx-lab2'},'Pick paints to mix (tap again to add more)'),grid,
        h('div',{class:'mx-card',style:{display:'none'}},h('div',{class:'mx-lab'},'My paints'),tray),
        h('div',{class:'mx-foot'},go2)));
    renderTray();upd(false);
  }

  /* ======================= page 2: balloons at the spinning canvases ======================= */
  async function wallPage(){
    if(!st.mine.length){toast('Mix a paint first');return;}
    page='wall';if(!st.cur||!st.mine.some(m=>m.hex===st.cur))st.cur=st.mine[st.mine.length-1].hex;
    const host=h('div',{class:'mx-host'}),tap=h('div',{class:'mx-tap'}),hint=h('div',{class:'mx-hint'},'Tap the wall to throw a balloon of paint at the canvas'),
      chips=h('div',{class:'mx-chips'}),speedBtns={};
    const mk=()=>{chips.replaceChildren(...st.mine.map(m=>h('button',{class:'mx-chip'+(m.hex===st.cur?' on':''),style:{background:m.hex},'aria-label':'Paint '+m.hex,onclick:()=>{st.cur=m.hex;mk();Snd.plop();}})));};mk();
    const seg=h('div',{class:'mx-seg'},...['slow','medium','fast'].map(k=>speedBtns[k]=h('button',{class:st.speed===k?'on':'',onclick:()=>{st.speed=k;Object.keys(speedBtns).forEach(x=>speedBtns[x].classList.toggle('on',x===k));}},k[0].toUpperCase()+k.slice(1))));
    const run=h('button',{class:'btn small',onclick:()=>{st.running=!st.running;run.textContent=st.running?'Stop':'Start';}},st.running?'Stop':'Start');
    const addC=h('button',{class:'btn small',onclick:()=>addCanvas(true)},'+ Canvas');
    root.replaceChildren(
      h('div',{class:'mx-top over'},h('button',{class:'mx-ic','aria-label':'Back to mixing',onclick:()=>{saveWall(true);mixPage();}},icon('back')),h('b',null,'Your wall'),h('span',{class:'grow'}),sndBtn(),h('button',{class:'btn small coral',onclick:finish},'Done')),
      h('div',{class:'mx-stage'},host,tap,hint),
      h('div',{class:'mx-panel'},chips,seg,h('div',{class:'mx-btns'},run,addC,h('button',{class:'btn small ghost',onclick:()=>{saveWall(true);mixPage();}},'Mix more paint'))));
    if(!OWRoom.supported()){host.append(h('p',{class:'f-hint',style:{padding:'40px 20px',textAlign:'center'}},'The wall needs 3D graphics, which this phone is not giving the browser.'));return;}
    const d=defaultRoom();R=new OWRoom(host,{edit:false});R.load(d.room,d.items);try{await R.whenLoaded(8000);}catch(e){}if(!alive||page!=='wall')return;
    const W=R.W,D=R.D,H=R.H,z0=-D/2;st.dims={W,D,H,z0};
    /* the wall's own splash layer: paint flung off the canvases lands here and stays */
    const wc=document.createElement('canvas');wc.width=2048;wc.height=Math.round(2048*H/W);const wx=wc.getContext('2d'),wt=new T.CanvasTexture(wc);wt.encoding=T.sRGBEncoding;
    const wm=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:wt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));wm.position.set(0,H/2,z0+.004);R.scene.add(wm);
    st.wall={cvs:wc,ctx:wx,tex:wt,mesh:wm,dirty:0,k:wc.width/W};
    st.cans=[];st.omega=SPEEDS.medium;
    let saved=null;try{saved=JSON.parse(localStorage.getItem(SAVEKEY)||'null');}catch(e){}
    const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src;});
    if(saved&&saved.cans&&saved.cans.length){for(const c of saved.cans){const cv=addCanvas(false,c.slot);if(cv&&c.img){const im=await loadImg(c.img);if(im){cv.ctx.drawImage(im,0,0,TS,TS);cv.tex.needsUpdate=true;}}}
      if(saved.wall){const im=await loadImg(saved.wall);if(im){wx.drawImage(im,0,0,wc.width,wc.height);wt.needsUpdate=true;}}}
    else addCanvas(false);
    if(!alive||page!=='wall')return;
    R.markDirty(true);
    let last=performance.now(),acc=0;
    const tick=now=>{if(!alive||page!=='wall'||!R)return;raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;
      const target=st.running?SPEEDS[st.speed]:0;st.omega+=(target-st.omega)*Math.min(1,dt*3.2);
      st.cans.forEach(c=>{c.spin.rotation.z+=st.omega*dt;c.wet=Math.max(0,c.wet-dt*.35);
        if(c.wet>.05&&Math.abs(st.omega)>.2){acc+=dt*c.wet*Math.abs(st.omega)*5;while(acc>1){acc-=1;fling(c,1);}}});
      if(st.wall.dirty&&now-(st.wall.t||0)>110){st.wall.tex.needsUpdate=true;st.wall.dirty=0;st.wall.t=now;}
      balloons.forEach(b=>b.step(dt));R.markDirty(false);};
    raf=requestAnimationFrame(tick);
    tap.addEventListener('pointerdown',e=>{tap._d={x:e.clientX,y:e.clientY,t:performance.now()};});
    tap.addEventListener('pointerup',e=>{const d0=tap._d;tap._d=null;if(!d0)return;if(Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>14)return;throwAt(e.clientX,e.clientY);});
    tap.addEventListener('contextmenu',e=>e.preventDefault());
    /* ------- canvases ------- */
    function addCanvas(user,slot){
      const used=new Set(st.cans.map(c=>c.slot));if(slot==null){slot=SLOTS.findIndex((x,i)=>!used.has(i));}
      if(slot<0||slot>=SLOTS.length||used.has(slot)){if(user)toast('The wall is full');return null;}
      const cvs=document.createElement('canvas');cvs.width=cvs.height=TS;const ctx=cvs.getContext('2d');
      const g=ctx.createLinearGradient(0,0,TS,TS);g.addColorStop(0,'#fbf9f4');g.addColorStop(1,'#f1ede4');ctx.fillStyle=g;ctx.fillRect(0,0,TS,TS);
      ctx.globalAlpha=.05;for(let i=0;i<TS;i+=4){ctx.fillStyle='#8a7f6a';ctx.fillRect(0,i,TS,1);ctx.fillRect(i,0,1,TS);}ctx.globalAlpha=1;
      const tex=new T.CanvasTexture(cvs);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
      const side=new T.MeshStandardMaterial({color:'#e9e3d6',roughness:.9}),face=new T.MeshStandardMaterial({map:tex,roughness:.85});
      const spin=new T.Mesh(new T.BoxGeometry(SIDE,SIDE,.05),[side,side,side,side,face,side]);
      const gp=new T.Group();gp.position.set(SLOTS[slot],CY,z0+.03);gp.add(spin);R.scene.add(gp);
      const c={slot,g:gp,spin,tex,cvs,ctx,wet:0,col:'#888'};st.cans.push(c);R.markDirty(true);return c;}
    /* ------- paint flung off a spinning canvas onto the wall ------- */
    function fling(c,n){const k=st.wall.k,ctx=st.wall.ctx,cx=(c.g.position.x+W/2)*k,cy=(H-c.g.position.y)*k,half=SIDE/2*k,dir=st.omega>=0?1:-1;
      for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sx=cx+Math.cos(a)*half*rnd(.9,1.35),sy=cy+Math.sin(a)*half*rnd(.9,1.35),fa=a+dir*rnd(.4,1.1),len=half*rnd(.08,.6),ex=sx+Math.cos(fa)*len,ey=sy+Math.sin(fa)*len,r=rnd(2.5,9);
        ctx.fillStyle=jitter(c.col,16);ctx.strokeStyle=ctx.fillStyle;ctx.globalAlpha=.85;ctx.lineWidth=r*.9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ex,ey);ctx.stroke();ctx.globalAlpha=.95;ctx.beginPath();ctx.ellipse(ex,ey,r*1.3,r,fa,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;st.wall.dirty=1;}
    /* ------- balloons ------- */
    const balloons=[];
    function throwAt(cx,cy){
      if(!st.cur)return;const rect=tap.getBoundingClientRect();const ndc=new T.Vector2((cx-rect.left)/rect.width*2-1,-((cy-rect.top)/rect.height)*2+1);
      const ray=new T.Raycaster();ray.setFromCamera(ndc,R.cam);const pl=new T.Plane(new T.Vector3(0,0,1),-(z0+.06)),end=new T.Vector3();if(!ray.ray.intersectPlane(pl,end))return;
      end.x=Math.max(-W/2+.1,Math.min(W/2-.1,end.x));end.y=Math.max(.1,Math.min(H-.1,end.y));
      const col=st.cur;Snd.whoosh();if(hint.parentNode){hint.remove();}
      const start=R.cam.localToWorld(new T.Vector3((Math.random()-.5)*.3,-.34,-.9));
      const geo=new T.SphereGeometry(.13,22,16),mat=new T.MeshStandardMaterial({color:col,roughness:.18,metalness:0,emissive:col,emissiveIntensity:.18});
      const m=new T.Mesh(geo,mat);m.scale.set(1,1.18,1);const knot=new T.Mesh(new T.ConeGeometry(.02,.04,8),mat);knot.position.y=-.17;knot.rotation.x=Math.PI;m.add(knot);
      const gl=new T.Mesh(new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.6}));gl.position.set(-.05,.08,.1);m.add(gl);
      m.position.copy(start);R.scene.add(m);const T0=.55;let t=0,dead=false;
      const b={step(dt){if(dead)return;t+=dt;const k=Math.min(1,t/T0),e=k*k*(3-2*k);m.position.lerpVectors(start,end,e);m.position.y+=Math.sin(Math.PI*k)*.22;m.rotation.z=Math.sin(t*9)*.25;m.rotation.x+=dt*2;
        if(k>=1){dead=true;R.scene.remove(m);geo.dispose();mat.dispose();landed(end,col);const i=balloons.indexOf(b);if(i>=0)balloons.splice(i,1);}}};balloons.push(b);}
    function landed(p,col){
      Snd.pop();burst(p,col);
      let hit=null;st.cans.forEach(c=>{c.g.updateMatrixWorld(true);const l=c.spin.worldToLocal(p.clone());if(Math.abs(l.x)<=SIDE/2&&Math.abs(l.y)<=SIDE/2)hit={c,l};});
      if(hit){const px=(hit.l.x/SIDE+.5)*TS,py=(.5-hit.l.y/SIDE)*TS;splash(hit.c.ctx,px,py,col,1);hit.c.tex.needsUpdate=true;hit.c.wet=1;hit.c.col=col;fling(hit.c,12);}
      else{const k=st.wall.k;splash(st.wall.ctx,(p.x+W/2)*k,(H-p.y)*k,col,.62);st.wall.dirty=1;}
      R.markDirty(false);}
    function burst(p,col){const n=16,ps=[];const geo=new T.SphereGeometry(.018,6,5);
      for(let i=0;i<n;i++){const mm=new T.Mesh(geo,new T.MeshBasicMaterial({color:jitter(col,18),transparent:true}));mm.position.copy(p);const a=Math.random()*Math.PI*2,s=rnd(.6,1.7);ps.push({m:mm,v:new T.Vector3(Math.cos(a)*s,Math.abs(Math.sin(a))*s*.8+.3,rnd(.1,.9)),life:rnd(.35,.65)});R.scene.add(mm);}
      let age=0;const b={step(dt){age+=dt;ps.forEach(q=>{q.v.y-=3.4*dt;q.m.position.addScaledVector(q.v,dt);q.m.material.opacity=Math.max(0,1-age/q.life);});
        if(age>.7){ps.forEach(q=>{R.scene.remove(q.m);q.m.material.dispose();});geo.dispose();const i=balloons.indexOf(b);if(i>=0)balloons.splice(i,1);}}};balloons.push(b);}
    st.addCanvas=addCanvas;
  }

  /* ------- keep or remove the splashes on the wall ------- */
  function saveWall(quiet){
    if(!st.wall||!st.cans.length)return false;
    try{const small=(cv,w,hh)=>{const o=document.createElement('canvas');o.width=w;o.height=hh;o.getContext('2d').drawImage(cv,0,0,w,hh);return o.toDataURL('image/webp',.8);};
      localStorage.setItem(SAVEKEY,JSON.stringify({cans:st.cans.map(c=>({slot:c.slot,img:small(c.cvs,768,768)})),wall:small(st.wall.cvs,1536,Math.round(1536*st.wall.cvs.height/st.wall.cvs.width))}));return true;}catch(e){if(!quiet)toast('Could not save the wall on this phone','err');return false;}}
  function finish(){
    const ov=h('div',{class:'dlg-ov'});const close=()=>ov.remove();
    const guest=!Auth.user||Auth.guest;
    ov.append(h('div',{class:'dlg'},h('h3',null,'Keep the paint splashes on your wall?'),
      h('p',{class:'f-hint'},'The paint that flew off the spinning canvases is on your wall. You can keep it, or wipe the wall clean. Your canvases keep their paintings either way.'),
      guest?h('p',{class:'f-hint'},'Your wall is saved on this phone only. Sign up to keep it for good.'):null,
      h('div',{class:'dlg-btns'},
        h('button',{class:'btn coral',onclick:()=>{close();saveWall();toast('Splashes kept');go('#/wall');}},'Keep the splashes'),
        h('button',{class:'btn',onclick:()=>{if(st.wall){st.wall.ctx.clearRect(0,0,st.wall.cvs.width,st.wall.cvs.height);st.wall.tex.needsUpdate=true;}close();saveWall();toast('Wall cleaned');go('#/wall');}},'Remove the splashes'),
        h('button',{class:'btn ghost',onclick:close},'Keep painting'))));
    document.body.append(ov);}
  mixPage();
}
/* sparkle: glitter flying out of the bowl */
function sparkle(el){const r=el.getBoundingClientRect(),box=h('div',{class:'mx-sparks'});document.body.append(box);const cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<38;i++){const s=h('i',null),a=Math.random()*Math.PI*2,d=60+Math.random()*130;s.style.cssText='left:'+cx+'px;top:'+cy+'px;--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;background:'+['#ffd84a','#fff','#ff9fd0','#8fd9ff','#b6ff9a'][i%5]+';animation-delay:'+Math.random()*.25+'s;width:'+(4+Math.random()*7)+'px;height:'+(4+Math.random()*7)+'px';box.append(s);}
  setTimeout(()=>box.remove(),1800);}
window.OWMix={view,allowed:()=>{try{return!!(Auth.user&&String(Auth.user.email||'').toLowerCase()===ADMIN);}catch(e){return false;}},_t:{mix,pct,randomTarget,splash}};
})();
