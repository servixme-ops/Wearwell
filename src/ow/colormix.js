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
Snd.thick=function(){const c=this.c();if(!c)return null;const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.96+(Math.random()*2-1)*.04;d[i]=l*6;}
  const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter(),g=c.createGain(),lfo=c.createOscillator(),lg=c.createGain();f.type='lowpass';f.Q.value=5;f.frequency.value=170;g.gain.value=0;
  lfo.frequency.value=3.2;lg.gain.value=60;lfo.connect(lg);lg.connect(f.frequency);s.connect(f);f.connect(g);g.connect(c.destination);s.start();lfo.start();
  return{set(v){const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v*.9,t,.05);f.frequency.setTargetAtTime(150+v*260,t,.08);},stop(){try{const t=c.currentTime;g.gain.setTargetAtTime(0,t,.05);s.stop(t+.3);lfo.stop(t+.3);}catch(e){}}};};
Snd.glop=function(v){const c=this.c();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type='sine';const f0=160+Math.random()*140;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.45,t+.12);o.connect(g);g.connect(c.destination);this.env(c,g,t,.01,.12+.1*(v||0),.13);o.start(t);o.stop(t+.2);};
Snd.init();
/* ---------------- the paint bowl: thick, glossy paint that really swirls and blends when you stir it ---------------- */
function PaintBowl(){
  const N=150,cx=N/2,cr=N/2-5,SZ=N*N;
  const cv=document.createElement('canvas');cv.width=cv.height=N;cv.className='mx-bcv';
  const ctx=cv.getContext('2d'),img=ctx.createImageData(N,N);
  /* colours live in log space, stored multiplied by how much paint there is (L = colour x thickness) */
  /* colours live in log space so that blending them gives the same colour as mixing real paint */
  const L=[new Float32Array(SZ),new Float32Array(SZ),new Float32Array(SZ)],A=new Float32Array(SZ),drops=[];
  const lg=v=>Math.log(v/255+.03),ex=v=>(Math.exp(v)-.03)*255;
  const wrap=h('div',{class:'mx-bowl2'},cv),spat=h('div',{class:'mx-spat2'});wrap.append(spat);
  const ZE=1e-3,o={el:wrap,cv,onChange:null};let dirty=true,raf=0,ptr=null,autoT=0,lastX=0,lastY=0,sndC=null,sndT=0,moving=0;
  const idx=(i,j)=>j*N+i;
  o.clear=()=>{stain=null;spat.style.removeProperty('--st');drops.base=null;A.fill(0);L.forEach(a=>a.fill(0));drops.length=0;dirty=true;o.changed(0);};
  o.has=()=>drops.length>0;
  o.export=()=>({L:L.map(a=>a.slice()),A:A.slice(),drops:drops.map(d=>d.slice()),base:drops.base});
  o.import=st0=>{if(!st0)return;for(let q=0;q<3;q++)L[q].set(st0.L[q]);A.set(st0.A);drops.length=0;st0.drops.forEach(d=>drops.push(d.slice()));drops.base=st0.base;dirty=true;};
  o.drop=hex=>{const c=hex2(hex),r=cr*.28;let best;const n=drops.length;
    if(n<6){const a0=drops.base==null?(drops.base=Math.random()*6.28):drops.base,a=a0+n*(Math.PI*2/6)*1;best=[cx+Math.cos(a)*cr*.5,cx+Math.sin(a)*cr*.5];}
    else{let bd=-1;for(let t=0;t<14;t++){const a=Math.random()*Math.PI*2,d=Math.random()*cr*.55,x=cx+Math.cos(a)*d,y=cx+Math.sin(a)*d;let m=1e9;drops.forEach(q=>{m=Math.min(m,Math.hypot(q[0]-x,q[1]-y));});if(m>bd){bd=m;best=[x,y];}}}
    drops.push(best);const[px,py]=best;
    for(let j=Math.max(0,Math.floor(py-r-2));j<Math.min(N,py+r+2);j++)for(let i=Math.max(0,Math.floor(px-r-2));i<Math.min(N,px+r+2);i++){const d=Math.hypot(i-px,j-py);if(d>r+1)continue;
      let t=Math.max(0,Math.min(1,(r-d)/(r*.28)));if(t<=0)continue;const k=idx(i,j);for(let q=0;q<3;q++)L[q][k]=L[q][k]*(1-t)+lg(c[q])*t;A[k]=A[k]*(1-t)+t;}
    dirty=true;o.changed(0);};
  /* stir: pull the paint along the movement, with a little swirl and a little blending */
  function stirAt(x,y,dx,dy){const sr=cr*.36,sp=Math.hypot(dx,dy);if(sp<.05)return;const k=Math.min(2.6,sp*.7);
    const src=[L[0].slice(),L[1].slice(),L[2].slice()],sa=A.slice();
    const i0=Math.max(1,Math.floor(x-sr)),i1=Math.min(N-2,Math.ceil(x+sr)),j0=Math.max(1,Math.floor(y-sr)),j1=Math.min(N-2,Math.ceil(y+sr));
    const samp=(arr,fx,fy)=>{fx=Math.max(0,Math.min(N-1.001,fx));fy=Math.max(0,Math.min(N-1.001,fy));const i=fx|0,j=fy|0,u=fx-i,v=fy-j,a=j*N+i;return arr[a]*(1-u)*(1-v)+arr[a+1]*u*(1-v)+arr[a+N]*(1-u)*v+arr[a+N+1]*u*v;};
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const rx=i-x,ry=j-y,d=Math.hypot(rx,ry);if(d>=sr)continue;if(Math.hypot(i-cx,j-cx)>cr)continue;const f=Math.pow(1-d/sr,1.4);
      const sw=.35*f*Math.min(1,sp/3),bx=i-dx*f*k-ry*sw*.22,by=j-dy*f*k+rx*sw*.22,kk=j*N+i;
      for(let q=0;q<3;q++){const a=samp(src[q],bx,by),m=(src[q][kk-1]+src[q][kk+1]+src[q][kk-N]+src[q][kk+N])/4;L[q][kk]=a*(1-.1*f)+m*.1*f;}
      const aa=samp(sa,bx,by),am=(sa[kk-1]+sa[kk+1]+sa[kk-N]+sa[kk+N])/4;let an=aa*(1-.1*f)+am*.1*f;if(an>.02&&an<1){const g2=Math.min(1,an*(1+.05*f));const rr=g2/an;for(let q=0;q<3;q++)L[q][kk]*=rr;an=g2;}A[kk]=an;}
    dirty=true;}
  /* how evenly blended is it? (0 = separate blobs, 1 = one even colour) */
  o.blend=()=>{let n=0,m=[0,0,0];for(let k=0;k<SZ;k+=3){if(A[k]>.7){n++;for(let q=0;q<3;q++)m[q]+=L[q][k]/A[k];}}if(n<30)return{n:0,sd:0,mean:null};
    for(let q=0;q<3;q++)m[q]/=n;let s=0;for(let k=0;k<SZ;k+=3){if(A[k]>.7){for(let q=0;q<3;q++){const d=(ex(L[q][k]/A[k])-ex(m[q]));s+=d*d;}}}
    return{n,sd:Math.sqrt(s/n/3),mean:toHex(m.map(ex))};};
  o.changed=()=>{o.onChange&&o.onChange();};
  function render(){const d=img.data;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,p=k*4,rr=Math.hypot(i-cx+.5,j-cx+.5);
      if(rr>cr+1){d[p+3]=0;continue;}
      let r,g,b;const a=Math.max(0,Math.min(1,A[k]));
      const sh=1-Math.max(0,(rr/cr-.8))*1.3; /* the bowl is darker towards its rim */
      const er=232*sh,eg=229*sh,eb=222*sh;
      if(a>.01){r=ex(L[0][k]/a);g=ex(L[1][k]/a);b=ex(L[2][k]/a);
        /* the paint is thick: its height comes from how much paint there is and how it is folded, and the light picks out the ridges */
        const hx=(h2(k+1)-h2(k-1)),hy=(h2(k+N)-h2(k-N));const sp=Math.max(0,-(hx*.9+hy*1.1))*3.8,dk=Math.max(0,(hx*.9+hy*1.1))*1.6;
        const gl=Math.min(1,sp)*135*a,dm=1-Math.min(.42,dk*.8);
        r=(r*dm)*sh+gl;g=(g*dm)*sh+gl;b=(b*dm)*sh+gl;
        r=r*a+er*(1-a);g=g*a+eg*(1-a);b=b*a+eb*(1-a);}
      else{r=er;g=eg;b=eb;}
      d[p]=Math.max(0,Math.min(255,r));d[p+1]=Math.max(0,Math.min(255,g));d[p+2]=Math.max(0,Math.min(255,b));d[p+3]=255;}
    ctx.putImageData(img,0,0);}
  function h2(k){if(k<0||k>=SZ)return 0;const a=A[k];return a*1.5+(.3*(ex(L[0][k]/Math.max(.02,a))*.3+ex(L[1][k]/Math.max(.02,a))*.59+ex(L[2][k]/Math.max(.02,a))*.11)/255)*a;}
  let seen=false;const loop=()=>{raf=requestAnimationFrame(loop);if(cv.isConnected)seen=true;else if(seen){cancelAnimationFrame(raf);return;}else return;if(moving>0)moving--;if(sndC&&moving===0)sndC.set(0);
    if(dirty){dirty=false;render();}};loop();
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*N,(e.clientY-r.top)/r.height*N,r.width/N];};
  const showSpat=(x,y,sc,dx,dy)=>{spat.style.opacity=1;const px=x*sc,py=y*sc;spat.style.transform='translate('+px+'px,'+py+'px) rotate('+(28+Math.max(-14,Math.min(14,dx*3)))+'deg)';};
  const hideSpat=()=>{spat.style.opacity=0;};
  let stain=null;const stirMove=(x,y,sc)=>{const dx=x-lastX,dy=y-lastY;lastX=x;lastY=y;if(Math.hypot(x-cx,y-cx)>cr+4)return;stirAt(x,y,dx,dy);showSpat(x,y,sc,dx,dy);
    {const k=Math.round(y)*N+Math.round(x);if(k>=0&&k<SZ&&A[k]>.25){const t=[0,1,2].map(q=>ex(L[q][k]/A[k]));stain=stain?stain.map((v,i)=>v+(t[i]-v)*.2):t;spat.style.setProperty('--st',toHex(stain));}}
    const sp=Math.min(1,Math.hypot(dx,dy)/6);moving=6;if(!sndC)sndC=Snd.thick();if(sndC){sndC.set(sp);const n=performance.now();if(sp>.35&&n-sndT>(160+Math.random()*240)){sndT=n;Snd.glop(sp);}}
    o.moved&&o.moved();};
  cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{if(autoT)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(x){}ptr=e.pointerId;const[x,y]=pos(e);lastX=x;lastY=y;});
  cv.addEventListener('pointermove',e=>{if(ptr!==e.pointerId||autoT)return;e.preventDefault();const[x,y,sc]=pos(e);stirMove(x,y,sc);});
  const up=e=>{if(ptr!==e.pointerId)return;ptr=null;hideSpat();if(sndC){sndC.set(0);}o.changed();};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  /* auto mix: the spatula goes round and round by itself */
  o.auto=(ms,done)=>{if(autoT||!drops.length){return;}const t0=performance.now(),dur=ms||4500;const r0=cv.getBoundingClientRect(),sc=r0.width/N;let px=cx+cr*.5,py=cx;lastX=px;lastY=py;autoT=1;
    const stp=now=>{if(!cv.isConnected){autoT=0;return;}const t=(now-t0)/dur;if(t>=1){autoT=0;hideSpat();if(sndC)sndC.set(0);o.changed();done&&done();return;}
      const ang=t*Math.PI*2*5.2,rad=cr*(.52-.3*Math.sin(t*Math.PI*3)*.7+.1*Math.sin(t*Math.PI*11)),x=cx+Math.cos(ang)*rad,y=cx+Math.sin(ang)*rad;stirMove(x,y,sc);requestAnimationFrame(stp);};requestAnimationFrame(stp);};
  o.autoRunning=()=>!!autoT;
  o.destroy=()=>{cancelAnimationFrame(raf);if(sndC){sndC.stop();sndC=null;}};
  return o;}


/* ---------------- the wall: white, black tiles, a few things ---------------- */
function defaultRoom(){
  const room={name:'My wall',size:'medium',width:6,depth:3.2,height:2.4,theme:{key:'lagos',wall:'#ffffff',floor:'#17171a'},categories:[],visibility:'private'};
  const f=(type,x,z,extra)=>Object.assign({id:'mx'+Math.random().toString(36).slice(2,9),kind:'furniture',type,x,y:0,z,rot:0,scale:1,color:null,z_index:0,props:{}},extra||{});
  return{room,items:[f('plant',-2.45,-1.25),f('plant',2.2,-1.3),f('floor_lamp',2.65,-1.2),f('floor_lamp',-2.75,-1.2)]};
}
const TS=1536,SLOTS=[0,-1.45,1.45,-2.7,2.7],SIDE=1,CY=1.25;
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
  const prevT=App.teardown;App.teardown=()=>{alive=false;cancelAnimationFrame(raf);if(st.bowl)try{st.bowl.destroy();}catch(e){}if(R)try{R.destroy();}catch(e){}if(prevT)try{prevT();}catch(e){}};
  const leave=()=>go(Auth.user&&!Auth.guest?'#/me':'#/');
  const sndBtn=()=>{const b=h('button',{class:'mx-ic','aria-label':'Sound'},Snd.on?'\u{1F50A}':'\u{1F507}');b.onclick=()=>{Snd.set(!Snd.on);b.textContent=Snd.on?'\u{1F50A}':'\u{1F507}';if(Snd.on)Snd.plop();};return b;};
  st.target=randomTarget();

  /* which paints can make the chosen colour: its real ingredients, plus a few others to choose from */
  function bestRecipe(hex){const ids=PAINTS.map(p=>p.id);let best=null,bs=-1;
    const tryc=(pick)=>{const rec=(i,left,parts)=>{if(i===pick.length){if(left!==0)return;const sc=pct(mix(parts),hex);if(sc>bs){bs=sc;best=Object.assign({},parts);}return;}for(let n=1;n<=left-(pick.length-i-1);n++){parts[pick[i]]=n;rec(i+1,left-n,parts);}delete parts[pick[i]];};
      for(let tot=pick.length;tot<=5;tot++)rec(0,tot,{});};
    for(let a=0;a<10;a++){tryc([ids[a]]);for(let b=a+1;b<10;b++){tryc([ids[a],ids[b]]);for(let c=b+1;c<10;c++)tryc([ids[a],ids[b],ids[c]]);}}
    return best||{};}
  function setPal(){const t=st.target;const need=Object.keys(t.parts||bestRecipe(t.hex));const rest=PAINTS.map(p=>p.id).filter(i=>!need.includes(i)).sort(()=>Math.random()-.5);
    const ids=need.concat(rest.slice(0,Math.max(0,5-need.length)));st.palIds=ids.sort(()=>Math.random()-.5);}
  /* ======================= page 1: mix ======================= */
  function mixPage(){
    page='mix';if(R){cancelAnimationFrame(raf);try{R.destroy();}catch(e){}R=null;}if(st.bowl){try{st.bowl.destroy();}catch(e){}}
    if(!st.palIds)setPal();
    const cur=()=>mix(st.parts),tot=()=>Object.values(st.parts).reduce((a,b)=>a+b,0);
    const tgtSw=h('div',{class:'mx-sw big'}),tgtHex=h('b',null),mixSw=h('div',{class:'mx-sw big'}),mixHex=h('b',null),pctEl=h('div',{class:'mx-pct'}),msg=h('div',{class:'mx-msg'}),recipe=h('div',{class:'mx-recipe'}),B=PaintBowl(),bowl=B.el,prog=h('div',{class:'mx-prog'},h('i')),progT=h('small',{class:'mx-progt'}),tray=h('div',{class:'mx-tray'}),go2=h('button',{class:'btn coral block',onclick:()=>wallPage()},'Go to the wall \u2192');go2.style.opacity=1;
    const grid=h('div',{class:'mx-grid'});let badges={};
    function buildGrid(){badges={};grid.replaceChildren();const ids=st.showAll?PAINTS.map(p=>p.id):st.palIds;
      ids.forEach(id=>{const p=P[id];const b=h('span',{class:'mx-bd'});badges[p.id]=b;const minus=h('i',{class:'mx-minus','aria-label':'Take one out',onclick:e=>{e.stopPropagation();if(st.parts[p.id]>0){st.parts[p.id]--;if(!st.parts[p.id])delete st.parts[p.id];st.done=false;rebuild();upd(false);}}},'\u2212');
        const pb=h('button',{class:'mx-p',onclick:()=>{st.parts[p.id]=(st.parts[p.id]||0)+1;st.done=false;Snd.plop();setTimeout(()=>Snd.glop(.6),90);B.drop(p.hex);st.sd0=Math.max(18,B.blend().sd);upd(true);}},h('span',{class:'mx-dot'}),h('span',{class:'mx-nm'},p.name),b,minus);pb.style.setProperty('--c',p.hex);grid.append(pb);});}
    st.bowl=B;function rebuild(){B.clear();Object.keys(st.parts).forEach(k=>{for(let i=0;i<st.parts[k];i++)B.drop(P[k].hex);});st.sd0=Math.max(18,B.blend().sd);}
    let upT=0;B.onChange=()=>{if(!upT)upT=setTimeout(()=>{upT=0;if(alive&&page==='mix')upd(false);},120);};B.moved=B.onChange;
    function renderTray(){tray.replaceChildren(...st.mine.map((m,i)=>h('button',{class:'mx-chip',style:{background:m.hex},title:m.hex,onclick:()=>{}},h('small',null,m.pct+'%'))));tray.parentElement&&(tray.parentElement.style.display=st.mine.length?'':'none');}
    function addMine(c,p){if(!c)return;if(st.mine.some(m=>m.hex===c))return;st.mine.push({hex:c,pct:p});renderTray();}
    function upd(anim){
      Object.keys(badges).forEach(id=>{const n=st.parts[id]||0;badges[id].textContent=n?'\u00d7'+n:'';badges[id].parentElement.classList.toggle('on',!!n);});
      const c=cur(),pc=c?pct(c,st.target.hex):0;
      tgtSw.style.background=st.target.hex;tgtHex.textContent=st.target.hex.toUpperCase();
      mixSw.style.background=c||'#eee';mixHex.textContent=c?c.toUpperCase():'\u2014';
      pctEl.textContent=c?pc+'%':'0%';pctEl.className='mx-pct'+(pc>=100?' ok':'');
      recipe.textContent=Object.keys(st.parts).length?Object.keys(st.parts).map(k=>P[k].name+' \u00d7'+st.parts[k]).join('  \u00b7  '):'Tap the paints below to add them to the bowl';
      const bl=B.blend(),kinds=Object.keys(st.parts).length,pg=!c?0:(kinds<2||bl.n===0?1:Math.max(0,Math.min(1,1-(bl.sd-5)/Math.max(8,(st.sd0||40)-5))));
      const ready=pg>=.92;prog.firstChild.style.width=Math.round(pg*100)+'%';prog.style.display=c&&kinds>1?'':'none';progT.textContent=c&&kinds>1?(ready?'Mixed all through':'Mixing '+Math.round(pg*100)+'%'):'';
      const goal=st.own?92:100;
      if(c&&pc>=goal&&!ready&&!st.done)msg.textContent='The colour is right. Keep stirring until it is mixed all through.';
      else if(c&&pc>=goal&&ready&&!st.done){st.done=true;sparkle(bowl);Snd.chime();msg.innerHTML='';msg.append(h('b',null,pc>=100?'Perfect match! ':'Great match! '),'This paint is saved. Mix more colours, or pick any colour you like and mix it, then take them to the wall.');addMine(c,pc);}
      else if(!st.done)msg.textContent=c?(pc>=80?'So close, keep adjusting.':'Keep mixing to match the colour.'):'Tap a paint to drop it in the bowl, then stir it with your finger.';
    }
    function setTarget(t,own){st.target=t;st.own=own;st.parts={};st.done=false;st.showAll=false;B.clear();setPal();buildGrid();upd(false);}
    const newBtn=h('button',{class:'btn small',onclick:()=>{setTarget(randomTarget(),false);}},'New colour');
    let pkT=0;const picker=h('input',{type:'color',value:st.target.hex,class:'mx-pick',oninput:e=>{const v=e.target.value;tgtSw.style.background=v;tgtHex.textContent=v.toUpperCase();clearTimeout(pkT);pkT=setTimeout(()=>setTarget({hex:v,parts:null},true),350);}});
    const own=h('label',{class:'btn small mx-own'},'Pick my own colour',picker);
    const clr=h('button',{class:'btn small ghost',onclick:()=>{st.parts={};st.done=false;B.clear();upd(false);}},'Empty bowl'),autoB=h('button',{class:'btn small',onclick:()=>{if(!B.has()){toast('Add some paint first');return;}Snd.glop(.5);B.auto(4800,()=>{upd(false);});}},'Auto mix');
    const addAny=h('button',{class:'btn small ghost',onclick:()=>{const c=cur();if(!c){toast('Add some paint first');return;}addMine(c,pct(c,st.target.hex));toast('Saved to your paints');}},'Keep this paint');
    root.replaceChildren(
      h('div',{class:'mx-top'},h('button',{class:'mx-ic','aria-label':'Back',onclick:leave},icon('back')),h('b',null,'Mix paint'),h('span',{class:'grow'}),sndBtn()),
      h('div',{class:'mx-scroll'},
        h('div',{class:'mx-card'},h('div',{class:'mx-lab'},'Match this colour'),
          h('div',{class:'mx-row'},h('div',{class:'mx-col'},tgtSw,h('small',null,'Target'),tgtHex),h('div',{class:'mx-col'},mixSw,h('small',null,'Your mix'),mixHex),h('div',{class:'mx-col grow'},pctEl,h('small',null,'match'))),
          h('div',{class:'mx-btns'},newBtn,own)),
        h('div',{class:'mx-card mx-mid'},bowl,h('small',{class:'mx-stirhint'},'Drag your finger in the bowl to stir'),prog,progT,recipe,msg,h('div',{class:'mx-btns'},autoB,clr,addAny)),
        h('div',{class:'mx-lab2'},'Paints that can make this colour (tap again to add more)'),grid,h('button',{class:'btn small ghost mx-allb',onclick:function(){st.showAll=!st.showAll;this.textContent=st.showAll?'Show fewer paints':'Show all paints';buildGrid();upd(false);}},st.showAll?'Show fewer paints':'Show all paints'),
        h('div',{class:'mx-card',style:{display:'none'}},h('div',{class:'mx-lab'},'Your mixed colours'),tray),
        h('div',{class:'mx-foot'},go2)));
    buildGrid();if(st.bowlState&&Object.keys(st.parts).length)B.import(st.bowlState);st.bowlState=null;renderTray();upd(false);
  }

  /* ======================= page 2: balloons at the spinning canvases ======================= */
  async function wallPage(){
    if(st.bowl){try{st.bowlState=st.bowl.export();st.bowl.destroy();}catch(e){}st.bowl=null;}
    if(R){cancelAnimationFrame(raf);try{R.destroy();}catch(e){}R=null;}st.mode='throw';st.sel=null;
    page='wall';const pal=()=>st.mine.length?st.mine:PAINTS.map(p=>({hex:p.hex,pct:0}));if(!st.cur||!pal().some(m=>m.hex===st.cur))st.cur=st.mine.length?pal()[pal().length-1].hex:pal()[0].hex;
    const host=h('div',{class:'mx-host'}),hint=h('div',{class:'mx-hint'},'Tap the wall to throw a balloon of paint at the canvas'),chips=h('div',{class:'mx-chips'}),speedBtns={};
    const mk=()=>{const mkc=(m,y)=>h('button',{class:'mx-chip'+(y?' mine':'')+(m.hex===st.cur?' on':''),style:{background:m.hex},'aria-label':(y?'Your colour ':'Paint ')+m.hex,onclick:()=>{st.cur=m.hex;mk();Snd.plop();}});
      chips.replaceChildren(...(st.mine.length?[h('span',{class:'mx-cl'},'Your colours'),...st.mine.map(m=>mkc(m,1))]:[]),h('span',{class:'mx-cl'},'Basic'),...PAINTS.map(p=>mkc({hex:p.hex},0)));};mk();
    const seg=h('div',{class:'mx-seg'},...['slow','medium','fast'].map(k=>speedBtns[k]=h('button',{class:st.speed===k?'on':'',onclick:()=>{st.speed=k;Object.keys(speedBtns).forEach(x=>speedBtns[x].classList.toggle('on',x===k));}},k[0].toUpperCase()+k.slice(1))));
    const panelBox=h('div',{class:'mx-panel'});
    const topBtn=h('button',{class:'rbtn dark',onclick:()=>{if(st.mode==='throw')finish(setMode);else{saveWall(true);toast(Auth.user&&!Auth.guest?'Wall saved':'Saved on this phone. Log in to keep it for good');if(!(Auth.user&&!Auth.guest))loginNudge();}}},'Done');
    function loginNudge(){try{if(typeof authSheet==='function')authSheet('signup','Log in or sign up to save your wall for good and make more walls');}catch(e){}}
    const dk=(ic,l,fn)=>h('button',{class:'dk',onclick:fn},icon(ic),h('span',null,l));
    const dockOf=(...b)=>h('div',{class:'mx-dockw'},h('div',{class:'bar'},...b));
    function setMode(m){st.mode=m;if(R){R.edit=(m==='arrange');R.select(null);}
      if(m==='arrange'){if(hint.parentNode)hint.remove();st.cans.forEach(c=>{c.spin.rotation.z=0;});st.omega=0;}
      if(m==='throw')selectCan(null);topBtn.textContent=m==='throw'?'Done':'Save';renderPanel();R&&R.markDirty(false);}
    function selectCan(c){st.sel=c;st.cans.forEach(x=>{if(x.edge)x.edge.visible=x===c;});if(R)R.markDirty(false);renderPanel();}
    const dlCanvas=c=>{c.cvs.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='openwalls-canvas-hd.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Saved to your phone');},'image/png');};
    const rmCanvas=c=>{if(!confirm('Remove this canvas from the wall?'))return;R.scene.remove(c.g);st.cans=st.cans.filter(x=>x!==c);st.sel=null;R.markDirty(true);renderPanel();saveSoon();};
    const addItem=()=>{const list=OW.FURN.filter(d=>d.cat==='decor'||d.cat==='living');sheet('Add an item',(body,close)=>{body.append(h('div',{class:'mx-items'},...list.map(d=>h('button',{class:'btn',onclick:()=>{close();try{R.select(null);R.addFurniture(d.id);R.markDirty(true);saveSoon();toast(d.name+' added. Drag it to place it');}catch(e){toast('Could not add that','err');}}},d.name))));});};
    const shareWall=async()=>{try{R.select(null);st.cans.forEach(x=>{if(x.edge)x.edge.visible=false;});R.markDirty(true);await new Promise(r=>setTimeout(r,60));const url=R.hiPhoto(1800);if(!url){toast('Could not make the picture','err');return;}const blob=await (await fetch(url)).blob();const file=new File([blob],'my-openwalls-wall.jpg',{type:'image/jpeg'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'My OpenWalls wall',text:'My wall on OpenWalls'});if(st.sel)selectCan(st.sel);return;}catch(e){if(e&&e.name==='AbortError')return;}}
      const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='my-openwalls-wall.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Wall picture saved to your phone');}catch(e){toast('Could not share','err');}};
    function renderPanel(){
      if(st.mode==='throw'){panelBox.replaceChildren(chips,seg,dockOf(dk(st.running?'pause':'play',st.running?'Stop':'Start',()=>{st.running=!st.running;renderPanel();}),dk('plus','Canvas',()=>addCanvas(true)),dk('palette','Mix paint',()=>{saveWall(true);mixPage();}),dk('move','Arrange',()=>setMode('arrange'))));return;}
      const c=st.sel;
      if(c){const rot=h('input',{type:'range',class:'mx-rng',min:-180,max:180,value:Math.round((c.rot||0)*180/Math.PI),oninput:e=>{c.rot=e.target.value*Math.PI/180;c.g.rotation.z=c.rot;R.markDirty(false);},onchange:saveSoon}),
        siz=h('input',{type:'range',class:'mx-rng',min:50,max:190,value:Math.round((c.sc||1)*100),oninput:e=>{c.sc=e.target.value/100;c.g.scale.set(c.sc,c.sc,1);const hs=SIDE*c.sc/2;c.g.position.x=Math.max(-W/2+hs+.03,Math.min(W/2-hs-.03,c.g.position.x));c.g.position.y=Math.max(hs+.12,Math.min(H-hs-.05,c.g.position.y));R.markDirty(false);},onchange:saveSoon});
        panelBox.replaceChildren(h('div',{class:'mx-ec'},h('div',{class:'mx-ech'},h('b',null,'Canvas'),h('span',{class:'grow'}),
          h('button',{class:'mx-eb','aria-label':'Move: drag the canvas on the wall',onclick:()=>toast('Drag the canvas on the wall to move it')},icon('move')),
          h('button',{class:'mx-eb','aria-label':'Download in HD',onclick:()=>dlCanvas(c)},icon('download')),
          h('button',{class:'mx-eb del','aria-label':'Delete canvas',onclick:()=>rmCanvas(c)},icon('trash')),
          h('button',{class:'mx-eb','aria-label':'Close',onclick:()=>selectCan(null)},icon('close'))),
          h('div',{class:'mx-erow'},h('label',null,'Rotate'),rot),h('div',{class:'mx-erow'},h('label',null,'Size'),siz)));return;}
      const signed=!!(Auth.user&&!Auth.guest),m=wallMeta();
      const walls=signed?h('div',{class:'mx-walls'},...m.list.map(w=>h('button',{class:'mx-wchip'+(w.id===st.wallId?' on':''),onclick:()=>{if(w.id===st.wallId)return;saveWall(true);m.cur=w.id;setMeta(m);wallPage();}},w.name)),h('button',{class:'mx-wchip add',onclick:()=>{saveWall(true);const id='w'+Date.now().toString(36);m.list.push({id,name:'Wall '+(m.list.length+1)});m.cur=id;setMeta(m);wallPage();}},'+ New wall')):
        h('div',{class:'mx-login'},h('span',null,'Log in to save your wall for good and make more walls. For now it stays on this phone.'),h('button',{class:'btn small coral',onclick:loginNudge},'Log in'));
      panelBox.replaceChildren(h('div',{class:'mx-sel'},'Touch a canvas to edit, move, download or delete it.'),walls,dockOf(dk('sofa','Items',addItem),dk('sparkle','Throw paint',()=>setMode('throw'))));}
    root.replaceChildren(
      h('div',{class:'mx-top over'},h('button',{class:'rbtn','aria-label':'Back to mixing',onclick:()=>{saveWall(true);mixPage();}},icon('back')),h('b',null,'Your wall'),h('span',{class:'grow'}),h('button',{class:'rbtn','aria-label':'Share your wall',onclick:shareWall},icon('share')),sndBtn(),topBtn),
      h('div',{class:'mx-stage'},host,hint),panelBox);renderPanel();
    if(!OWRoom.supported()){host.append(h('p',{class:'f-hint',style:{padding:'40px 20px',textAlign:'center'}},'The wall needs 3D graphics, which this phone is not giving the browser.'));return;}
    const meta0=wallMeta();st.wallId=meta0.cur;let src=null;try{src=await IDB.get(keyOf(st.wallId));}catch(e){}
    if(!src){try{src=JSON.parse(localStorage.getItem(keyOf(st.wallId))||'null');if(!src&&st.wallId==='w1')src=JSON.parse(localStorage.getItem(SAVEKEY)||'null');}catch(e){}}
    if(!alive||page!=='wall')return;
    const d=defaultRoom();const its=src&&src.items?src.items.map(i=>Object.assign({id:'mx'+Math.random().toString(36).slice(2,9),kind:'furniture',y:0,rot:0,scale:1,color:null,z_index:0,props:{}},i)):d.items;
    R=new OWRoom(host,{edit:false});R.load(d.room,its);try{await R.whenLoaded(8000);}catch(e){}if(!alive||page!=='wall')return;
    const W=R.W,D=R.D,H=R.H,z0=-D/2,WW=W+3,HH=H+1.8;st.dims={W,D,H,z0};
    /* the wall's own splash layer: paint flung off the canvases lands here and stays (it covers the whole visible wall) */
    const wc=document.createElement('canvas');wc.width=1792;wc.height=Math.round(1792*HH/WW);const wx=wc.getContext('2d'),wt=new T.CanvasTexture(wc);wt.encoding=T.sRGBEncoding;
    const wm=new T.Mesh(new T.PlaneGeometry(WW,HH),new T.MeshBasicMaterial({map:wt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));wm.position.set(0,HH/2,z0+.004);R.scene.add(wm);
    st.wall={cvs:wc,ctx:wx,tex:wt,mesh:wm,dirty:0,k:wc.width/WW,WW,HH};
    st.cans=[];st.omega=SPEEDS.medium;st.mode='throw';st.sel=null;
    const loadImg=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u;});
    const draw=async(ctx,o,w,hh)=>{if(!o)return false;let im=null;if(typeof Blob!=='undefined'&&o instanceof Blob){try{im=await createImageBitmap(o);}catch(e){}}else im=await loadImg(o);if(im){ctx.drawImage(im,0,0,w,hh);return true;}return false;};
    if(src&&src.cans&&src.cans.length){for(const c of src.cans){const cv=addCanvas(false,c.x!=null?{x:c.x,y:c.y,s:c.s,r:c.r}:{x:SLOTS[c.slot||0],y:CY});if(cv){if(await draw(cv.ctx,c.blob||c.img,TS,TS))cv.tex.needsUpdate=true;}}
      if(src.wall&&await draw(wx,src.wall,wc.width,wc.height))wt.needsUpdate=true;}
    else addCanvas(false);
    renderPanel();
    if(!alive||page!=='wall')return;
    R.markDirty(true);
    let last=performance.now(),acc=0;
    const tick=now=>{if(!alive||page!=='wall'||!R)return;raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;
      const target=(st.running&&st.mode==='throw')?SPEEDS[st.speed]:0;st.omega+=(target-st.omega)*Math.min(1,dt*3.2);const moving=Math.abs(st.omega)>.02;
      if(moving)st.cans.forEach(c=>{c.spin.rotation.z+=st.omega*dt;c.wet=Math.max(0,c.wet-dt*.35);
        if(c.wet>.05&&Math.abs(st.omega)>.2){acc+=dt*c.wet*Math.abs(st.omega)*5;while(acc>1){acc-=1;fling(c,1);}}});
      let upd=moving;if(st.wall.dirty&&now-(st.wall.t||0)>110){st.wall.tex.needsUpdate=true;st.wall.dirty=0;st.wall.t=now;upd=true;}
      if(balloons.length){balloons.forEach(b=>b.step(dt));upd=true;}
      if(upd)R.markDirty(false);};
    raf=requestAnimationFrame(tick);
    /* a quick tap throws a balloon; dragging and pinching still move the camera */
    {let pts=0,d0=null;
      host.addEventListener('pointerdown',e=>{pts++;if(st.mode!=='throw')return;d0=pts===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null;},true);
      host.addEventListener('pointerup',e=>{pts=Math.max(0,pts-1);const d=d0;d0=null;if(st.mode!=='throw'||!d)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||performance.now()-d.t>500)return;throwAt(e.clientX,e.clientY);},true);
      host.addEventListener('pointercancel',()=>{pts=Math.max(0,pts-1);d0=null;},true);host.addEventListener('contextmenu',e=>e.preventDefault());}
    /* arrange mode: drag a canvas anywhere on the wall */
    {const ndcOf=e=>{const r=host.getBoundingClientRect();return new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);};
      host.addEventListener('pointerdown',e=>{if(st.mode!=='arrange'||!R)return;const ray=new T.Raycaster();ray.setFromCamera(ndcOf(e),R.cam);const hits=ray.intersectObjects(st.cans.map(c=>c.spin),false);
        if(!hits.length){if(st.sel)selectCan(null);return;}const c=st.cans.find(x=>x.spin===hits[0].object);e.stopPropagation();e.preventDefault();if(st.sel!==c)selectCan(c);
        const pl=new T.Plane(new T.Vector3(0,0,1),-(z0+.03)),p0=new T.Vector3();ray.ray.intersectPlane(pl,p0);const off={x:c.g.position.x-p0.x,y:c.g.position.y-p0.y};let moved=false;
        const mv=ev=>{const r2=new T.Raycaster();r2.setFromCamera(ndcOf(ev),R.cam);const p=new T.Vector3();if(!r2.ray.intersectPlane(pl,p))return;moved=true;
          c.g.position.x=Math.max(-W/2+SIDE/2+.05,Math.min(W/2-SIDE/2-.05,p.x+off.x));c.g.position.y=Math.max(SIDE/2+.15,Math.min(H-SIDE/2-.08,p.y+off.y));R.markDirty(false);};
        const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(moved)saveWall(true);};
        window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);},true);}
    /* ------- canvases ------- */
    function addCanvas(user,pos){
      if(st.cans.length>=6){if(user)toast('The wall is full');return null;}
      if(!pos){let x=null;for(const sx of SLOTS){if(st.cans.every(c=>Math.abs(c.g.position.x-sx)>SIDE*1.05)){x=sx;break;}}if(x==null){if(user)toast('The wall is full');return null;}pos={x,y:CY};}
      const cvs=document.createElement('canvas');cvs.width=cvs.height=TS;const ctx=cvs.getContext('2d');
      const g=ctx.createLinearGradient(0,0,TS,TS);g.addColorStop(0,'#fbf9f4');g.addColorStop(1,'#f1ede4');ctx.fillStyle=g;ctx.fillRect(0,0,TS,TS);
      ctx.globalAlpha=.05;for(let i=0;i<TS;i+=4){ctx.fillStyle='#8a7f6a';ctx.fillRect(0,i,TS,1);ctx.fillRect(i,0,1,TS);}ctx.globalAlpha=1;
      const tex=new T.CanvasTexture(cvs);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
      const side=new T.MeshStandardMaterial({color:'#e9e3d6',roughness:.9}),face=new T.MeshStandardMaterial({map:tex,roughness:.85});
      const spin=new T.Mesh(new T.BoxGeometry(SIDE,SIDE,.05),[side,side,side,side,face,side]);
      const gp=new T.Group();gp.position.set(pos.x,pos.y,z0+.03);gp.rotation.z=pos.r||0;gp.scale.set(pos.s||1,pos.s||1,1);gp.add(spin);R.scene.add(gp);
      const edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(SIDE*1.02,SIDE*1.02,.06)),new T.LineBasicMaterial({color:'#ff5a3c'}));edge.visible=false;spin.add(edge);
      const c={g:gp,spin,tex,cvs,ctx,wet:0,col:'#888',edge,sc:pos.s||1,rot:pos.r||0};st.cans.push(c);R.markDirty(true);return c;}
    /* ------- paint flung off a spinning canvas onto the wall ------- */
    function fling(c,n){const k=st.wall.k,ctx=st.wall.ctx,cx=(c.g.position.x+WW/2)*k,cy=(HH-c.g.position.y)*k,half=SIDE/2*k*(c.sc||1),dir=st.omega>=0?1:-1;
      for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sx=cx+Math.cos(a)*half*rnd(.9,1.35),sy=cy+Math.sin(a)*half*rnd(.9,1.35),fa=a+dir*rnd(.4,1.1),len=half*rnd(.08,.6),ex=sx+Math.cos(fa)*len,ey=sy+Math.sin(fa)*len,r=rnd(2.5,9);
        ctx.fillStyle=jitter(c.col,16);ctx.strokeStyle=ctx.fillStyle;ctx.globalAlpha=.85;ctx.lineWidth=r*.9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ex,ey);ctx.stroke();ctx.globalAlpha=.95;ctx.beginPath();ctx.ellipse(ex,ey,r*1.3,r,fa,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;st.wall.dirty=1;}
    /* ------- balloons ------- */
    const balloons=[];
    function throwAt(cx,cy){
      if(!st.cur)return;const rect=host.getBoundingClientRect();const ndc=new T.Vector2((cx-rect.left)/rect.width*2-1,-((cy-rect.top)/rect.height)*2+1);
      const ray=new T.Raycaster();ray.setFromCamera(ndc,R.cam);const pl=new T.Plane(new T.Vector3(0,0,1),-(z0+.06)),end=new T.Vector3();if(!ray.ray.intersectPlane(pl,end))return;
      end.x=Math.max(-WW/2+.1,Math.min(WW/2-.1,end.x));end.y=Math.max(.1,Math.min(HH-.1,end.y));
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
      if(hit){const px=(hit.l.x/SIDE+.5)*TS,py=(.5-hit.l.y/SIDE)*TS;splash(hit.c.ctx,px,py,col,TS/1024);hit.c.tex.needsUpdate=true;hit.c.wet=1;hit.c.col=col;fling(hit.c,12);}
      else{const k=st.wall.k;splash(st.wall.ctx,(p.x+WW/2)*k,(HH-p.y)*k,col,.62*TS/1024);st.wall.dirty=1;}
      R.markDirty(false);}
    function burst(p,col){const n=16,ps=[];const geo=new T.SphereGeometry(.018,6,5);
      for(let i=0;i<n;i++){const mm=new T.Mesh(geo,new T.MeshBasicMaterial({color:jitter(col,18),transparent:true}));mm.position.copy(p);const a=Math.random()*Math.PI*2,s=rnd(.6,1.7);ps.push({m:mm,v:new T.Vector3(Math.cos(a)*s,Math.abs(Math.sin(a))*s*.8+.3,rnd(.1,.9)),life:rnd(.35,.65)});R.scene.add(mm);}
      let age=0;const b={step(dt){age+=dt;ps.forEach(q=>{q.v.y-=3.4*dt;q.m.position.addScaledVector(q.v,dt);q.m.material.opacity=Math.max(0,1-age/q.life);});
        if(age>.7){ps.forEach(q=>{R.scene.remove(q.m);q.m.material.dispose();});geo.dispose();const i=balloons.indexOf(b);if(i>=0)balloons.splice(i,1);}}};balloons.push(b);}
    st.addCanvas=addCanvas;
  }

  /* ------- keep or remove the splashes on the wall ------- */
  const uidOf=()=>(Auth.user&&!Auth.guest)?Auth.user.id:'guest';
  const keyOf=id=>SAVEKEY+':'+uidOf()+':'+id;
  function wallMeta(){try{const m=JSON.parse(localStorage.getItem('ow_mixwalls:'+uidOf())||'null');if(m&&m.list&&m.list.length)return m;}catch(e){}return{cur:'w1',list:[{id:'w1',name:'Wall 1'}]};}
  function setMeta(m){try{localStorage.setItem('ow_mixwalls:'+uidOf(),JSON.stringify(m));}catch(e){}}
  const IDB={db:null,open(){return new Promise(res=>{try{const r=indexedDB.open('owmix',1);r.onupgradeneeded=()=>r.result.createObjectStore('w');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);}catch(e){res(null);}});},
    async get(k){const db=this.db||(this.db=await this.open());if(!db)return null;return new Promise(res=>{try{const q=db.transaction('w').objectStore('w').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null);}catch(e){res(null);}});},
    async set(k,v){const db=this.db||(this.db=await this.open());if(!db)return false;return new Promise(res=>{try{const t=db.transaction('w','readwrite');t.objectStore('w').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>res(false);t.onabort=()=>res(false);}catch(e){res(false);}});}};
  let saveT=0;
  function saveSoon(){clearTimeout(saveT);saveT=setTimeout(()=>saveWall(true),900);}
  /* saving happens in the background (the pictures are encoded off the main thread), so nothing waits for it */
  async function saveWall(quiet){
    if(!st.wall||!st.cans.length||!R)return false;
    clearTimeout(saveT);
    const blob=(cv,w,hh)=>new Promise(r=>{let src=cv;if(w&&(cv.width!==w)){src=document.createElement('canvas');src.width=w;src.height=hh;src.getContext('2d').drawImage(cv,0,0,w,hh);}try{src.toBlob(r,'image/webp',.88);}catch(e){r(null);}});
    const key=keyOf(st.wallId||'w1'),items=R.items.map(i=>({type:i.type,x:i.x,z:i.z,rot:i.rot,scale:i.scale,color:i.color})),pos=st.cans.map(c=>({x:c.g.position.x,y:c.g.position.y,s:c.sc||1,r:c.rot||0}));
    const cp=st.cans.map(c=>blob(c.cvs)),wp=blob(st.wall.cvs);
    try{const cb=await Promise.all(cp),wb=await wp;const ok=await IDB.set(key,{cans:pos.map((p,i)=>Object.assign(p,{blob:cb[i]})),wall:wb,items});if(!ok&&!quiet)toast('Could not save the wall on this phone','err');return ok;}catch(e){if(!quiet)toast('Could not save the wall on this phone','err');return false;}}
  function finish(next){
    const ov=h('div',{class:'dlg-ov'});const close=()=>ov.remove();
    const guest=!Auth.user||Auth.guest;
    ov.append(h('div',{class:'dlg'},h('h3',null,'Keep the paint splashes on your wall?'),
      h('p',{class:'f-hint'},'The paint that flew off the spinning canvases is on your wall. You can keep it, or wipe the wall clean. Your canvases keep their paintings either way.'),
      guest?h('p',{class:'f-hint'},'You need to log in to save your wall for good. Until then it stays on this phone only.'):null,
      h('div',{class:'dlg-btns'},
        h('button',{class:'btn coral',onclick:()=>{close();saveWall(true);toast('Splashes kept');next&&next('arrange');}},'Keep the splashes'),
        h('button',{class:'btn',onclick:()=>{if(st.wall){st.wall.ctx.clearRect(0,0,st.wall.cvs.width,st.wall.cvs.height);st.wall.tex.needsUpdate=true;}close();saveWall(true);toast('Wall cleaned');next&&next('arrange');}},'Remove the splashes'),
        h('button',{class:'btn ghost',onclick:close},'Keep painting'))));
    document.body.append(ov);}
  let goWall=false;try{goWall=sessionStorage.getItem('ow_mix_go')==='wall';sessionStorage.removeItem('ow_mix_go');}catch(e){}
  if(goWall)wallPage();else mixPage();
}
/* sparkle: glitter flying out of the bowl */
function sparkle(el){const r=el.getBoundingClientRect(),box=h('div',{class:'mx-sparks'});document.body.append(box);const cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<38;i++){const s=h('i',null),a=Math.random()*Math.PI*2,d=60+Math.random()*130;s.style.cssText='left:'+cx+'px;top:'+cy+'px;--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;background:'+['#ffd84a','#fff','#ff9fd0','#8fd9ff','#b6ff9a'][i%5]+';animation-delay:'+Math.random()*.25+'s;width:'+(4+Math.random()*7)+'px;height:'+(4+Math.random()*7)+'px';box.append(s);}
  setTimeout(()=>box.remove(),1800);}
window.OWMix={view,allowed:()=>{try{return!!(Auth.user&&String(Auth.user.email||'').toLowerCase()===ADMIN);}catch(e){return false;}},_t:{mix,pct,randomTarget,splash}};
})();
