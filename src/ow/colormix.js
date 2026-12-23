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
function pct(a,b){if(!a||!b)return 0;const A=lab(hex2(a)),B=lab(hex2(b));const d=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);return d<=2?100:Math.max(0,Math.min(99,Math.round(100-(d-2)*1.8)));}
function randomTarget(rnd){rnd=rnd||Math.random;const ids=['red','orange','yellow','green','blue','purple','pink','brown','white','black'];
  for(let t=0;t<40;t++){const k=2+(rnd()<.45?1:0);const pick=[];while(pick.length<k){const id=ids[Math.floor(rnd()*ids.length)];if(!pick.includes(id))pick.push(id);}
    if(pick.every(x=>x==='white'||x==='black'))continue;const parts={};let tot=0;pick.forEach(id=>{parts[id]=1+Math.floor(rnd()*2);tot+=parts[id];});if(tot>5)continue;return{hex:mix(parts),parts};}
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
/* wet, sticky paint: slurpy squelches and little bubbles, not a scraping surface */
Snd.squelch=function(v){const c=this.c();if(!c)return;const t=c.currentTime,s=this.noise(c,.3),f=c.createBiquadFilter(),g=c.createGain(),lo=300+Math.random()*250;f.type='bandpass';f.Q.value=7;f.frequency.setValueAtTime(lo,t);f.frequency.exponentialRampToValueAtTime(lo*(2.2+Math.random()*1.2),t+.13);s.connect(f);f.connect(g);g.connect(c.destination);this.env(c,g,t,.012,.22+.3*(v||0),.15);s.start(t);s.stop(t+.3);
  const o=c.createOscillator(),og=c.createGain();o.type='sine';o.frequency.setValueAtTime(130+Math.random()*50,t);o.frequency.exponentialRampToValueAtTime(70,t+.12);o.connect(og);og.connect(c.destination);this.env(c,og,t,.01,.1,.12);o.start(t);o.stop(t+.2);};
Snd.bubble=function(){const c=this.c();if(!c)return;const t=c.currentTime+Math.random()*.05,o=c.createOscillator(),g=c.createGain(),f0=380+Math.random()*520;o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*1.9,t+.055);o.connect(g);g.connect(c.destination);this.env(c,g,t,.004,.16,.07);o.start(t);o.stop(t+.12);};
Snd.beep=function(f,d,type,v,f2,at){const c=this.c();if(!c)return;const t=c.currentTime+(at||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(g);g.connect(c.destination);this.env(c,g,t,.006,v||.25,d);o.start(t);o.stop(t+d+.05);};
Snd.dart=function(){this.beep(1400,.12,'sine',.1,500);};
Snd.click=function(){this.beep(660,.05,'triangle',.18);};
Snd.count=function(n){if(n>0)this.beep(440,.16,'square',.16);else{this.beep(880,.35,'square',.18);this.beep(1320,.4,'triangle',.18,0,.08);}};
Snd.spawn=function(gold){if(gold){[1175,1568,2093].forEach((f,i)=>this.beep(f,.12,'triangle',.14,0,i*.07));}else this.beep(900,.07,'sine',.08,1300);};
Snd.hit=function(p){const b=480+Math.min(p,100)*3;this.beep(b,.12,'triangle',.28,b*1.5);this.beep(b*1.5,.18,'triangle',.24,b*2,.09);this.glop(.8);};
Snd.gold=function(){[784,988,1175,1568,1976,2349].forEach((f,i)=>this.beep(f,.28,'triangle',.22,0,i*.06));const c=this.c();if(!c)return;const t=c.currentTime,s=this.noise(c,.5),hp=c.createBiquadFilter(),g=c.createGain();hp.type='highpass';hp.frequency.value=5000;s.connect(hp);hp.connect(g);g.connect(c.destination);this.env(c,g,t,.01,.25,.4);s.start(t);s.stop(t+.5);};
Snd.miss=function(){this.beep(260,.28,'sawtooth',.14,90);};
Snd.tick=function(hi){this.beep(hi?1500:1000,.05,'square',hi?.14:.08);};
Snd.horn=function(){this.beep(220,.5,'sawtooth',.2);this.beep(165,.7,'sawtooth',.2,0,.35);};
Snd.fanfare=function(){[523,659,784,1047].forEach((f,i)=>this.beep(f,.3,'triangle',.22,0,i*.13));};
Snd.best=function(){[523,659,784,1047,1319,1568,2093].forEach((f,i)=>this.beep(f,.34,'triangle',.24,0,i*.1));this.chime();};
Snd.init();
/* ---------------- the paint bowl: thick, glossy paint that really swirls and blends when you stir it ---------------- */
function PaintBowl(){
  const N=150,cx=N/2,cr=N/2-5,SZ=N*N;
  const M=300,SC=M/N,cv=document.createElement('canvas');cv.width=cv.height=M;cv.className='mx-bcv';
  const ctx=cv.getContext('2d'),img=ctx.createImageData(M,M);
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
  o.import=st0=>{if(!st0)return;for(let q=0;q<3;q++)L[q].set(st0.L[q]);A.set(st0.A);drops.length=0;st0.drops.forEach(d=>drops.push(d.slice()));drops.base=st0.base;dirty=true;o.mass=total();};
  o.mass=0;o.drop=hex=>{const c=hex2(hex),r=cr*.28;let best;const n=drops.length;
    if(n<6){const a0=drops.base==null?(drops.base=Math.random()*6.28):drops.base,a=a0+n*(Math.PI*2/6)*1;best=[cx+Math.cos(a)*cr*.5,cx+Math.sin(a)*cr*.5];}
    else{let bd=-1;for(let t=0;t<14;t++){const a=Math.random()*Math.PI*2,d=Math.random()*cr*.55,x=cx+Math.cos(a)*d,y=cx+Math.sin(a)*d;let m=1e9;drops.forEach(q=>{m=Math.min(m,Math.hypot(q[0]-x,q[1]-y));});if(m>bd){bd=m;best=[x,y];}}}
    drops.push(best);const[px,py]=best;
    for(let j=Math.max(0,Math.floor(py-r-2));j<Math.min(N,py+r+2);j++)for(let i=Math.max(0,Math.floor(px-r-2));i<Math.min(N,px+r+2);i++){const d=Math.hypot(i-px,j-py);if(d>r+1)continue;
      let t=Math.max(0,Math.min(1,(r-d)/(r*.28)));if(t<=0)continue;const k=idx(i,j);for(let q=0;q<3;q++)L[q][k]=L[q][k]*(1-t)+lg(c[q])*t;A[k]=A[k]*(1-t)+t;}
    dirty=true;o.mass=total();o.changed(0);};
  /* stir: pull the paint along the movement, with a little swirl and a little blending */
  function stirAt(x,y,dx,dy){const sr=cr*.36,sp=Math.hypot(dx,dy);if(sp<.04)return;const tw=Math.min(.34,sp*.1),tr=Math.min(1.1,sp*.45);
    const src=[L[0].slice(),L[1].slice(),L[2].slice()],sa=A.slice();
    const i0=Math.max(1,Math.floor(x-sr)),i1=Math.min(N-2,Math.ceil(x+sr)),j0=Math.max(1,Math.floor(y-sr)),j1=Math.min(N-2,Math.ceil(y+sr));
    const inside=(px,py)=>Math.hypot(px-cx,py-cx)<=cr-1;
    const samp=(arr,fx,fy)=>{if(!inside(fx,fy)){const a=Math.atan2(fy-cx,fx-cx);fx=cx+Math.cos(a)*(cr-1.2);fy=cx+Math.sin(a)*(cr-1.2);}fx=Math.max(0,Math.min(N-1.001,fx));fy=Math.max(0,Math.min(N-1.001,fy));const i=fx|0,j=fy|0,u=fx-i,v=fy-j,a=j*N+i;return arr[a]*(1-u)*(1-v)+arr[a+1]*u*(1-v)+arr[a+N]*(1-u)*v+arr[a+N+1]*u*v;};
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const rx=i-x,ry=j-y,d=Math.hypot(rx,ry);if(d>=sr)continue;if(Math.hypot(i-cx,j-cx)>cr-1)continue;const f=Math.pow(1-d/sr,1.3);
      /* the paint twists around the spatula (this never loses paint) and is carried a little along with it */
      const ang=tw*f,ca=Math.cos(ang),sa2=Math.sin(ang),bx=x+rx*ca-ry*sa2-dx*f*tr,by=y+rx*sa2+ry*ca-dy*f*tr,kk=j*N+i;
      for(let q=0;q<3;q++){const a=samp(src[q],bx,by),m=(src[q][kk-1]+src[q][kk+1]+src[q][kk-N]+src[q][kk+N])/4;L[q][kk]=a*(1-.025*f)+m*.025*f;}
      const aa=samp(sa,bx,by),am=(sa[kk-1]+sa[kk+1]+sa[kk-N]+sa[kk+N])/4;A[kk]=aa*(1-.025*f)+am*.025*f;}
    dirty=true;}
  const total=()=>{let t=0;for(let k=0;k<SZ;k++)t+=A[k];return t;};
  o.keepMass=m0=>{const t=total();if(m0>0&&t>1&&t<m0*.97){const fct=m0/t;for(let k=0;k<SZ;k++){const a=A[k];if(a>.004){const n2=Math.min(1,a*fct),r=n2/a;L[0][k]*=r;L[1][k]*=r;L[2][k]*=r;A[k]=n2;}}dirty=true;}};
  /* how evenly blended is it? (0 = separate blobs, 1 = one even colour) */
  o.blend=()=>{let n=0,m=[0,0,0];for(let k=0;k<SZ;k+=3){if(A[k]>.7){n++;for(let q=0;q<3;q++)m[q]+=L[q][k]/A[k];}}if(n<30)return{n:0,sd:0,mean:null};
    for(let q=0;q<3;q++)m[q]/=n;let s=0;for(let k=0;k<SZ;k+=3){if(A[k]>.7){for(let q=0;q<3;q++){const d=(ex(L[q][k]/A[k])-ex(m[q]));s+=d*d;}}}
    return{n,sd:Math.sqrt(s/n/3),mean:toHex(m.map(ex))};};
  o.changed=()=>{o.onChange&&o.onChange();};
  const Hh=new Float32Array(SZ),Hs=new Float32Array(SZ),LX=-.45,LY=-.6,LZ=.66,LN=Math.hypot(LX,LY,LZ),lx=LX/LN,ly=LY/LN,lz=LZ/LN,hzv=lz+1,hn=Math.hypot(lx,ly,hzv),hx0=lx/hn,hy0=ly/hn,hz0=hzv/hn;
  /* the colour a paint shows once it is in the bowl: the paint buttons use the same, so a button looks like its drop */
  window.__bowlCol=hex=>{const c=hex2(hex),m=(c[0]+c[1]+c[2])/3,fl=Math.pow(hz0,8)*.5*.18*255;return toHex(c.map(v=>{v=m+(v-m)*1.18+8;v=v*(.84+.24*lz)+fl;return Math.max(0,Math.min(255,v));}));};
  const FL2=.5*Math.pow(hz0,8),bil=(arr,x,y)=>{if(x<0)x=0;else if(x>N-1.001)x=N-1.001;if(y<0)y=0;else if(y>N-1.001)y=N-1.001;const i=x|0,j=y|0,u=x-i,v=y-j,k=j*N+i;return arr[k]*(1-u)*(1-v)+arr[k+1]*u*(1-v)+arr[k+N]*(1-u)*v+arr[k+N+1]*u*v;};
  /* drawn at twice the size of the simulation, with a crisp edge: thick paint, sharp where colours meet, lit like a real blob */
  function render(){const d=img.data;
    for(let k=0;k<SZ;k++)Hh[k]=Math.min(1.5,A[k]);
    for(let pass=0;pass<2;pass++){for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=j*N+i;Hs[k]=(Hh[k]*4+Hh[k-1]+Hh[k+1]+Hh[k-N]+Hh[k+N]+(Hh[k-N-1]+Hh[k-N+1]+Hh[k+N-1]+Hh[k+N+1])*.5)/8;}Hh.set(Hs);}
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const p=(j*M+i)*4,fx=(i+.5)/SC-.5,fy=(j+.5)/SC-.5,rr=Math.hypot(fx+.5-cx,fy+.5-cx);
      if(rr>cr+1){d[p+3]=0;continue;}
      const sh=1,a0=bil(A,fx,fy);
      let t=(a0-.1)/.16;t=t<0?0:t>1?1:t;const op=t*t*(3-2*t);
      const shd=Math.min(1,bil(Hs,fx-2,fy-2.6)*.8),bgk=sh*(1-.25*shd*(1-op));
      let r=255*bgk,g=255*bgk,b=255*bgk;
      if(op>0){const as=Math.max(.06,a0);r=ex(bil(L[0],fx,fy)/as);g=ex(bil(L[1],fx,fy)/as);b=ex(bil(L[2],fx,fy)/as);
        {const m=(r+g+b)/3;r=m+(r-m)*1.18+8;g=m+(g-m)*1.18+8;b=m+(b-m)*1.18+8;}
                const gx=bil(Hs,fx+.7,fy)-bil(Hs,fx-.7,fy),gy=bil(Hs,fx,fy+.7)-bil(Hs,fx,fy-.7);let nx=-gx*1.9,ny=-gy*1.9,nz=1;const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
        const df=Math.max(0,nx*lx+ny*ly+nz*lz),hd=Math.max(0,nx*hx0+ny*hy0+nz*hz0);let q=hd*hd;q*=q;q*=q;const sp2=q*.5;q*=q;q*=q;const sp=q;
        const lit=.84+.24*df,gl=(sp*.5+sp2*.1)*255;
        r=r*lit+gl;g=g*lit+gl;b=b*lit+gl;
        r=r*op+(255*bgk)*(1-op);g=g*op+(255*bgk)*(1-op);b=b*op+(255*bgk)*(1-op);}
      d[p]=r<0?0:r>255?255:r;d[p+1]=g<0?0:g>255?255:g;d[p+2]=b<0?0:b>255?255:b;d[p+3]=255;}
    ctx.putImageData(img,0,0);}
  function h2(k){if(k<0||k>=SZ)return 0;const a=A[k];return a*1.5+(.3*(ex(L[0][k]/Math.max(.02,a))*.3+ex(L[1][k]/Math.max(.02,a))*.59+ex(L[2][k]/Math.max(.02,a))*.11)/255)*a;}
  let seen=false;const loop=()=>{raf=requestAnimationFrame(loop);if(cv.isConnected)seen=true;else if(seen){cancelAnimationFrame(raf);return;}else return;if(moving>0)moving--;if(sndC&&moving===0)sndC.set(0);
    if(dirty){dirty=false;render();}};loop();
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*N,(e.clientY-r.top)/r.height*N,r.width/N];};
  const showSpat=(x,y,sc,dx,dy)=>{spat.style.opacity=1;const px=x*sc,py=y*sc;spat.style.transform='translate('+px+'px,'+py+'px) rotate('+(28+Math.max(-14,Math.min(14,dx*3)))+'deg)';};
  const hideSpat=()=>{spat.style.opacity=0;};
  let stain=null;const stirMove=(x,y,sc)=>{const dx=x-lastX,dy=y-lastY,x0=lastX,y0=lastY;lastX=x;lastY=y;if(Math.hypot(x-cx,y-cx)>cr+4)return;{const ns=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2.2));for(let q=1;q<=ns;q++)stirAt(x0+dx*q/ns,y0+dy*q/ns,dx/ns,dy/ns);o.keepMass(o.mass);}showSpat(x,y,sc,dx,dy);
    {const k=Math.round(y)*N+Math.round(x);if(k>=0&&k<SZ&&A[k]>.25){const t=[0,1,2].map(q=>ex(L[q][k]/A[k]));stain=stain?stain.map((v,i)=>v+(t[i]-v)*.2):t;spat.style.setProperty('--st',toHex(stain));}}
    const sp=Math.min(1,Math.hypot(dx,dy)/6);moving=6;/* stirring is silent */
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
/* every game starts on a fresh wall: a chair, a table, a TV, flowers and a few other things in a new order */
function freshRoom(){
  const d=defaultRoom(),f=(type,x,z,rot,o)=>Object.assign({id:'mx'+Math.random().toString(36).slice(2,9),kind:'furniture',type,x,y:0,z,rot:rot||0,scale:1,color:null,z_index:0,props:{}},o||{});
  const pick=a=>a[(Math.random()*a.length)|0],shuf=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  const W='#ffffff',xs=shuf([-2.5,-1.7,-.9,0,.9,1.7,2.5]);
  const items=[];
  const tx=xs.pop();items.push(f('hangout_table',tx,-1.05),f('tv',tx,-1.05,0,{y:.78}));
  items.push(f(pick(['armchair','sofa']),xs.pop(),-.5,pick([0,.35,-.35]),{color:W}));
  items.push(f(pick(['armchair','sofa']),xs.pop(),-.5,pick([0,.35,-.35]),{color:W}));
  items.push(f('plant',xs.pop(),-1.25),f('plant',xs.pop(),-1.25));
  shuf(['pouf','floor_lamp','bookshelf','floor_vase','record_player','table_lamp']).slice(0,Math.min(2,xs.length)).forEach(t=>items.push(f(t,xs.pop(),-1.2)));
  items.push(f(pick(['rug','rug_round']),0,.15,0,{color:W}));
  return{room:d.room,items};
}
const TS=1536,SLOTS=[0,-1.45,1.45,-2.7,2.7],SIDE=1,CY=1.25;
const SPEEDS={slow:.5,medium:1.4,fast:3.2};
const SAVEKEY='ow_mixwall';
const rnd=(a,b)=>a+Math.random()*(b-a);
function jitter(hex){return hex;}

/* a splash of liquid paint: a wobbly blob, flung drops and thin streaks */
function splash(ctx,x,y,col,sc,rng,dn){
  rng=rng||Math.random;sc=sc||1;const R_=(a,b)=>a+rng()*(b-a),PI2=Math.PI*2;dn=dn||{x:0,y:1};
  ctx.save();ctx.fillStyle=col;ctx.strokeStyle=col;ctx.globalAlpha=1;ctx.lineCap='round';
  const r=R_(66,86)*sc;
  /* thin tapered spikes shooting out from the middle */
  const ns=Math.floor(R_(80,115));
  for(let i=0;i<ns;i++){const a=rng()*PI2,ca=Math.cos(a),sa=Math.sin(a),len=r*(.3+Math.pow(rng(),1.9)*2.25),w=r*R_(.03,.1)*(len>r*1.4?.65:1),r0=r*.78,nx=-sa,ny=ca,tx=x+ca*(r0+len),ty=y+sa*(r0+len);
    ctx.beginPath();ctx.moveTo(x+ca*r0+nx*w,y+sa*r0+ny*w);ctx.lineTo(tx,ty);ctx.lineTo(x+ca*r0-nx*w,y+sa*r0-ny*w);ctx.closePath();ctx.fill();
    if(rng()<.3){ctx.beginPath();ctx.arc(tx+ca*w,ty+sa*w,w*R_(.6,1.2),0,PI2);ctx.fill();}}
  /* long thin streaks that came loose */
  for(let i=0;i<16;i++){const a=rng()*PI2,d0=r*R_(1.35,2.3),l=r*R_(.18,.7);ctx.lineWidth=Math.max(1,r*R_(.018,.05));ctx.beginPath();ctx.moveTo(x+Math.cos(a)*d0,y+Math.sin(a)*d0);ctx.lineTo(x+Math.cos(a)*(d0+l),y+Math.sin(a)*(d0+l));ctx.stroke();}
  /* the solid middle */
  {const n=36,p1=rng()*PI2,p2=rng()*PI2,pts=[];for(let i=0;i<n;i++){const a=i/n*PI2,rr=r*(1+.07*Math.sin(3*a+p1)+.05*Math.sin(5*a+p2)+R_(-.025,.025));pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}
    ctx.beginPath();ctx.moveTo((pts[0][0]+pts[n-1][0])/2,(pts[0][1]+pts[n-1][1])/2);for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];ctx.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}ctx.closePath();ctx.fill();}
  /* fine spray and a few bigger flecks */
  for(let i=0;i<110;i++){const a=rng()*PI2,d=r*(1.25+Math.pow(rng(),.8)*2.6);ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,Math.max(.7,sc*R_(.7,3)),0,PI2);ctx.fill();}
  for(let i=0;i<7;i++){const a=rng()*PI2,d=r*R_(1.45,2.5);ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*R_(.045,.1),0,PI2);ctx.fill();}
  ctx.restore();
  /* paint that runs down from the bottom of the splash */
  const drips=[],base=Math.atan2(dn.y,dn.x),nd=Math.floor(R_(2,5));
  for(let i=0;i<nd;i++){const a=base+R_(-.85,.85),w=r*R_(.05,.1);drips.push({x:x+Math.cos(a)*r*.92,y:y+Math.sin(a)*r*.92,w,max:r*R_(.7,2.6),len:0,dx:dn.x,dy:dn.y,col});}
  return drips;}
/* running drips: they creep down, slow down and end in a round bead */
function dripSeg(ctx,d,from,to){ctx.save();ctx.strokeStyle=ctx.fillStyle=d.col;ctx.lineCap='round';const k=1-to/d.max;ctx.lineWidth=d.w*(.62+.38*k);
  ctx.beginPath();ctx.moveTo(d.x+d.dx*from,d.y+d.dy*from);ctx.lineTo(d.x+d.dx*to,d.y+d.dy*to);ctx.stroke();ctx.restore();}
function dripBead(ctx,d){ctx.save();ctx.fillStyle=d.col;ctx.beginPath();ctx.arc(d.x+d.dx*d.len,d.y+d.dy*d.len,d.w*.78,0,Math.PI*2);ctx.fill();ctx.restore();}
function dripFinish(ctx,drips){drips.forEach(d=>{dripSeg(ctx,d,0,d.max);d.len=d.max;dripBead(ctx,d);});}

function view(){
  const v=setView(true);v.classList.add('mx-view');document.title='OpenWalls · Mix paint';
  if(!OWMix.allowed()){toast('This is being tested');go(Auth.user&&!Auth.guest?'#/me':'#/');return;}
  let alive=true,page='mix',R=null,raf=0;
  const st={target:null,own:false,parts:{},mine:[],cur:null,running:true,speed:'medium',cans:[],wall:null,hintWall:true,done:false};
  try{st.mine=JSON.parse(localStorage.getItem('ow_mymix')||'[]')||[];}catch(e){st.mine=[];}
  const saveMine=()=>{try{localStorage.setItem('ow_mymix',JSON.stringify(st.mine.slice(0,40)));}catch(e){}};
  const root=h('div',{class:'mx'});v.append(root);
  const prevT=App.teardown;App.teardown=()=>{alive=false;cancelAnimationFrame(raf);if(st.bowl)try{st.bowl.destroy();}catch(e){}if(R)try{R.destroy();}catch(e){}if(prevT)try{prevT();}catch(e){}};
  const leave=()=>go('#/');
  const sndBtn=()=>{const b=h('button',{class:'mx-ic','aria-label':'Sound'},Snd.on?'\u{1F50A}':'\u{1F507}');b.onclick=()=>{Snd.set(!Snd.on);b.textContent=Snd.on?'\u{1F50A}':'\u{1F507}';if(Snd.on)Snd.plop();};return b;};
  st.target=randomTarget();

  /* ======================= page 1: mix ======================= */
  function mixPage(duel){
    page='mix';if(R){cancelAnimationFrame(raf);try{R.destroy();}catch(e){}R=null;}if(st.bowl){try{st.bowl.destroy();}catch(e){}}
    const cur=()=>mix(st.parts);
    const tgtHex=h('code',{class:'mx-hex'}),mixHex=h('code',{class:'mx-hex'}),tgtSw=h('div',{class:'mx-sw'}),mixSw=h('div',{class:'mx-sw'}),pctEl=h('div',{class:'mx-pct'}),B=PaintBowl(),bowl=B.el,prog=h('div',{class:'mx-prog'},h('i'));
    const grid=h('div',{class:'mx-grid'});let badges={};
    function buildGrid(){badges={};grid.replaceChildren();
      PAINTS.forEach(p=>{const b=h('span',{class:'mx-bd'});badges[p.id]=b;const minus=h('i',{class:'mx-minus','aria-label':'Take one out',onclick:e=>{e.stopPropagation();if(st.parts[p.id]>0){st.parts[p.id]--;if(!st.parts[p.id])delete st.parts[p.id];st.done=false;rebuild();upd();}}},'\u2212');
        const pb=h('button',{class:'mx-p','aria-label':p.name,onclick:()=>{st.parts[p.id]=(st.parts[p.id]||0)+1;st.done=false;Snd.plop();setTimeout(()=>Snd.glop(.6),90);B.drop(p.hex);st.sd0=Math.max(18,B.blend().sd);upd();}},h('span',{class:'mx-dot puck'}),h('span',{class:'mx-nm'},p.name),b,minus);pb.style.setProperty('--c',window.__bowlCol(p.hex));grid.append(pb);});}
    st.bowl=B;function rebuild(){B.clear();Object.keys(st.parts).forEach(k=>{for(let i=0;i<st.parts[k];i++)B.drop(P[k].hex);});st.sd0=Math.max(18,B.blend().sd);}
    let upT=0;B.onChange=()=>{if(!upT)upT=setTimeout(()=>{upT=0;if(alive&&page==='mix')upd();},120);};B.moved=B.onChange;
    function addMine(c,p){if(!c||st.mine.some(m=>m.hex===c))return;st.mine.unshift({hex:c,pct:p});saveMine();}
    function upd(){
      Object.keys(badges).forEach(id=>{const n=st.parts[id]||0;badges[id].textContent=n?'\u00d7'+n:'';badges[id].parentElement.classList.toggle('on',!!n);});
      const c=cur(),pc=c?pct(c,st.target.hex):0;
      tgtSw.style.background=st.target.hex;mixSw.style.background=c||'#eee';tgtHex.textContent=st.target.hex.toUpperCase();mixHex.textContent=c?c.toUpperCase():'\u2014';
      pctEl.textContent=c?pc+'%':'0%';pctEl.className='mx-pct'+(pc>=100?' ok':'');
      const bl=B.blend(),kinds=Object.keys(st.parts).length,pg=!c?0:(kinds<2||bl.n===0?1:Math.max(0,Math.min(1,1-(bl.sd-5)/Math.max(8,(st.sd0||40)-5))));
      const ready=pg>=.92;prog.firstChild.style.width=Math.round(pg*100)+'%';prog.style.visibility=c&&kinds>1?'visible':'hidden';
      const goal=st.own?92:100;
      if(c&&pc>=goal&&ready&&!st.done&&duel){st.done=true;sparkle(bowl);Snd.chime();}
      else if(c&&pc>=goal&&ready&&!st.done){st.done=true;sparkle(bowl);Snd.chime();if(!st.scored){st.scored=true;toast((pc>=100?'Perfect match! ':'Great match! ')+'+'+pc+' points for your country');OWCountry.add('colormix',pc).then(()=>{if(cpChip.refresh)cpChip.refresh();});}}
    }
    function setTarget(t,own){st.scored=false;st.target=t;st.own=own;st.parts={};st.done=false;B.clear();buildGrid();upd();}
    const newBtn=h('button',{class:'btn small',onclick:()=>{setTarget(randomTarget(),false);}},'New colour');
    let pkT=0;const picker=h('input',{type:'color',value:st.target.hex,class:'mx-pick',oninput:e=>{const v=e.target.value;tgtSw.style.background=v;clearTimeout(pkT);pkT=setTimeout(()=>setTarget({hex:v,parts:null},true),350);}});
    const own=h('label',{class:'btn small mx-own'},'My colour',picker);
    const clr=h('button',{class:'btn small ghost',onclick:()=>{st.parts={};st.done=false;B.clear();upd();}},'Empty'),autoB=h('button',{class:'btn small',onclick:()=>{if(!B.has()){toast('Add some paint first');return;}Snd.glop(.5);B.auto(4800,()=>{upd();});}},'Auto mix');
    const cpChip=h('span',{style:{display:'none'}});
    let tmEl=null,doneB=null;
    if(duel){tmEl=h('div',{class:'mx-time'},'1:00');doneB=h('button',{class:'btn small coral',onclick:()=>duel.finish()},'Done');}
    root.replaceChildren(
      h('div',{class:'mx-top'},h('button',{class:'mx-ic','aria-label':'Back',onclick:leave},icon('back')),h('b',null,duel?'Match this colour':'Mix paint'),h('span',{class:'grow'}),tmEl,sndBtn()),duel&&duel.vs?h('div',{class:'mx-vsrow'},duel.vs):null,
      h('div',{class:'mx-cmp'},h('div',{class:'mx-col'},tgtSw,h('small',null,'Target'),tgtHex),h('div',{class:'mx-col'},mixSw,h('small',null,'Yours'),mixHex),h('div',{class:'mx-col grow'},pctEl,h('small',null,'match')),duel?null:h('div',{class:'mx-cbt'},newBtn,own)),
      h('div',{class:'mx-mid2'},bowl),prog,
      h('div',{class:'mx-btns'},autoB,duel?doneB:null,clr),
      grid,
      h('div',{class:'mx-foot'},cpChip));
    buildGrid();if(st.bowlState&&Object.keys(st.parts).length)B.import(st.bowlState);st.bowlState=null;
    if(duel){st.target=duel.target;st.own=false;st.parts={};st.done=false;B.clear();buildGrid();duel.setTime=t=>{tmEl.textContent=t;};duel.current=()=>cur();duel.snap=()=>{const c=bowl.querySelector('canvas');if(!c)return null;const o=document.createElement('canvas');o.width=o.height=900;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,900,900);g.imageSmoothingQuality='high';g.drawImage(c,0,0,900,900);return o;};duel.pctNow=()=>{const c=cur();return c?pct(c,st.target.hex):0;};}
    upd();
  }

  /* ======================= page 2: balloons at the spinning canvases ======================= */
  async function wallPage(){
    if(st.bowl){try{st.bowlState=st.bowl.export();st.bowl.destroy();}catch(e){}st.bowl=null;}
    if(R){cancelAnimationFrame(raf);try{R.destroy();}catch(e){}R=null;}st.mode='throw';st.sel=null;
    page='wall';const pal=()=>st.mine.length?st.mine:PAINTS.map(p=>({hex:p.hex,pct:0}));if(!st.cur||!pal().some(m=>m.hex===st.cur))st.cur=st.mine.length?pal()[pal().length-1].hex:pal()[0].hex;
    const host=h('div',{class:'mx-host'}),hint=h('div',{class:'mx-hint'}),chips=h('div',{class:'mx-chips'}),speedBtns={};
    const mk=()=>{const mkc=(m,y)=>{const bt=h('button',{class:'mx-chip blob'+(y?' mine':'')+(m.hex===st.cur?' on':''),'aria-label':(y?'Your colour ':'Paint ')+m.hex,onclick:()=>{st.cur=m.hex;mk();Snd.plop();}});bt.style.setProperty('--c',m.hex);return bt;};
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
    function selectCan(c){st.sel=c;if(c&&R&&R.sel)R.select(null);st.cans.forEach(x=>{if(x.edge)x.edge.visible=x===c;});if(R)R.markDirty(false);renderPanel();}
    const dlCanvas=c=>{c.cvs.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='openwalls-canvas-hd.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Saved to your phone');},'image/png');};
    const rmCanvas=c=>{if(!confirm('Remove this canvas from the wall?'))return;R.scene.remove(c.g);st.cans=st.cans.filter(x=>x!==c);st.sel=null;R.markDirty(true);renderPanel();saveSoon();};
    const addItem=()=>{sheet('Add to your wall',(body,close)=>{
      let cat='living';const tabsEl=h('div',{class:'scrollx',style:{padding:'0 0 10px'}}),grid=h('div',{class:'cat-grid'});
      const paint=()=>{tabsEl.replaceChildren(...OW.CATS.filter(([k])=>!HIDE_CATS.includes(k)).map(([k,l])=>h('button',{class:'chip'+(k===cat?' on':''),onclick:()=>{cat=k;paint();}},l)));
        const noPic=d=>!(d.img||d.id==='collage'||d.id==='noticeboard');
        const lst=[...OW.FURN,...OW.DECOR].filter(noPic).filter(d=>d.cat===cat&&!['tv','speaker','mic_stand','paint_table','easel'].includes(d.id)).concat(cat==='decor'?OW.FURN.filter(d=>d.id==='speaker'):[]);
        grid.replaceChildren(...lst.filter(d=>!HIDE_TYPES.includes(d.id)).map(d=>{const im=h('img',{alt:'',width:112,height:112});const bt=h('button',{class:'cat',onclick:()=>{close();try{R.select(null);if(d.deco)R.addDecor(d.id);else R.addFurniture(d.id);R.markDirty(true);saveSoon();}catch(e){toast('Could not add that','err');}}},im,d.name,d.tag?h('span',{class:'cat-tag'},d.tag):null);
          {let tries=0;const go_=()=>{let u='';try{u=OWRoom.thumb(d.id);}catch(e){}if(u)im.src=u;else if(tries++<4)setTimeout(go_,250*tries);};setTimeout(go_,20);}return bt;}));};
      paint();body.append(tabsEl,grid);});};
    /* the panel for a selected item: same tools as the wall editor */
    function itemPanel(it){
      if(!it){if(st.mode==='arrange'&&!st.sel)renderPanel();return;}
      if(st.sel){st.sel=null;st.cans.forEach(x=>{if(x.edge)x.edge.visible=false;});}
      const def=OW.def(it.type)||{name:'Item'};
      const rs=h('input',{type:'range',class:'mx-rng',min:-180,max:180,value:Math.round((it.rot||0)*180/Math.PI),oninput:e=>R.update(it.id,{rot:e.target.value*Math.PI/180}),onchange:saveSoon}),
        sc=h('input',{type:'range',class:'mx-rng',min:40,max:220,value:Math.round((it.scale||1)*100),oninput:e=>R.update(it.id,{scale:e.target.value/100}),onchange:saveSoon});
      const eb=(ic,l,fn,cls)=>h('button',{class:'mx-eb'+(cls?' '+cls:''),'aria-label':l,onclick:fn},icon(ic));
      const cols=['#ff3d81','#3ddc97','#ffd23f','#6c4bff','#ff5a3c','#2d7bff','#c4532d','#2f6b4f','#d9a441','#e8d5b9','#1c1f2e','#f4f1ea'];
      const sw=(it.kind==='furniture'&&def.col)?h('div',{class:'mx-sw2'},...cols.map(c=>h('button',{style:{background:c},'aria-label':c,onclick:()=>{R.update(it.id,{color:c});saveSoon();}}))):null;
      panelBox.replaceChildren(h('div',{class:'mx-ec'},h('div',{class:'mx-ech'},h('b',null,def.name),h('span',{class:'grow'}),
        eb('move','Move: drag the item',()=>toast('Drag the item to move it')),eb('copy','Duplicate',()=>{R.duplicate(it.id);saveSoon();}),
        eb('trash','Remove',()=>{if(confirm('Remove this?')){R.remove(it.id);saveSoon();}},'del'),eb('close','Close',()=>{try{R.select(null);}catch(e){}R.sel=null;renderPanel();})),
        h('div',{class:'mx-erow'},h('label',null,'Rotate'),rs),h('div',{class:'mx-erow'},h('label',null,'Size'),sc),sw));}
    const shareWall=async()=>{try{R.select(null);st.cans.forEach(x=>{if(x.edge)x.edge.visible=false;});R.markDirty(true);await new Promise(r=>setTimeout(r,60));const url=R.hiPhoto(1800);if(!url){toast('Could not make the picture','err');return;}const blob=await (await fetch(url)).blob();const file=new File([blob],'my-openwalls-wall.jpg',{type:'image/jpeg'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'My OpenWalls wall',text:'My wall on OpenWalls'});if(st.sel)selectCan(st.sel);return;}catch(e){if(e&&e.name==='AbortError')return;}}
      const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='my-openwalls-wall.jpg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Wall picture saved to your phone');}catch(e){toast('Could not share','err');}};
    const wallBlob=async()=>{R.select(null);st.cans.forEach(x=>{if(x.edge)x.edge.visible=false;});R.markDirty(true);await new Promise(r=>setTimeout(r,60));const url=R.hiPhoto(1400);if(!url)throw 0;return await (await fetch(url)).blob();};
    const canvasBlob=()=>new Promise((res,rej)=>{const cs=st.cans;if(!cs.length)return rej();const n=Math.min(cs.length,4),cols=n===1?1:2,rows=Math.ceil(n/cols),cell=n===1?1200:700,cv=document.createElement('canvas');cv.width=cell*cols;cv.height=cell*rows;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);for(let i=0;i<n;i++)x.drawImage(cs[i].cvs,(i%cols)*cell,Math.floor(i/cols)*cell,cell,cell);cv.toBlob(b=>b?res(b):rej(),'image/jpeg',.9);});
    const shareMenu=()=>sheet('Your wall',(body,close)=>{const row=(ic,t,fn)=>h('button',{class:'cr-row',onclick:()=>{close();setTimeout(fn,150);}},h('span',{class:'cr-ic'},icon(ic)),h('span',{class:'cr-tx'},h('b',null,t)));
      body.append(h('div',{class:'cr-list'},row('share','Share the picture',shareWall),row('frame','Add my canvas to the OpenWalls gallery',()=>OWGal.post({kind:'splash',getBlob:canvasBlob})),row('palette','Open the gallery',()=>OWGal.open({kind:'splash',post:{kind:'splash',getBlob:canvasBlob}}))));});
    function renderPanel(){panelBox.replaceChildren();return;
      if(st.mode==='throw'){panelBox.replaceChildren(chips,h('div',{class:'mx-row2'},seg,h('button',{class:'mx-battle',onclick:battle},'\u{1F3AF} Battle')),dockOf(dk(st.running?'pause':'play',st.running?'Stop':'Start',()=>{st.running=!st.running;renderPanel();}),dk('plus','Canvas',()=>addCanvas(true)),dk('palette','Mix paint',()=>{saveWall(true);mixPage();}),dk('move','Arrange',()=>setMode('arrange'))));return;}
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
      h('div',{class:'mx-top over'},h('button',{class:'rbtn','aria-label':'Back to mixing',onclick:leave},icon('back')),h('b',null,'Balloon Paint Battle'),h('span',{class:'grow'}),sndBtn()),
      h('div',{class:'mx-stage'},host),panelBox);renderPanel();
    if(!OWRoom.supported()){host.append(h('p',{class:'f-hint',style:{padding:'40px 20px',textAlign:'center'}},'The wall needs 3D graphics, which this phone is not giving the browser.'));return;}
    const meta0=wallMeta();st.wallId=meta0.cur;let src=null;try{src=await IDB.get(keyOf(st.wallId));}catch(e){}
    if(!src){try{src=JSON.parse(localStorage.getItem(keyOf(st.wallId))||'null');if(!src&&st.wallId==='w1')src=JSON.parse(localStorage.getItem(SAVEKEY)||'null');}catch(e){}}
    if(!alive||page!=='wall')return;
    src=null;const d=freshRoom();const its=src&&src.items?src.items.map(i=>Object.assign({id:'mx'+Math.random().toString(36).slice(2,9),kind:'furniture',y:0,rot:0,scale:1,color:null,z_index:0,props:{}},i,i.id?{}:{})):d.items;
    R=new OWRoom(host,{edit:false,onSelect:itemPanel,onChange:()=>saveSoon()});R.load(d.room,its);try{await R.whenLoaded(8000);}catch(e){}if(!alive||page!=='wall')return;
    const W=R.W,D=R.D,H=R.H,z0=-D/2,WW=W+3,HH=H+1.8;st.dims={W,D,H,z0};
    /* the wall's own splash layer: paint flung off the canvases lands here and stays (it covers the whole visible wall) */
    const wc=document.createElement('canvas');wc.width=1792;wc.height=Math.round(1792*HH/WW);const wx=wc.getContext('2d'),wt=new T.CanvasTexture(wc);wt.encoding=T.sRGBEncoding;
    const wm=new T.Mesh(new T.PlaneGeometry(WW,HH),new T.MeshBasicMaterial({map:wt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));wm.position.set(0,HH/2,z0+.004);R.scene.add(wm);
    wm.userData.nohit=true;st.wall={cvs:wc,ctx:wx,tex:wt,mesh:wm,dirty:0,k:wc.width/WW,WW,HH};st.decals=[];st.drips=[];st.slowT=0;st.ticks=[];
    st.cans=[];st.omega=SPEEDS.medium;st.mode='throw';st.sel=null;
    const loadImg=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u;});
    const draw=async(ctx,o,w,hh)=>{if(!o)return false;let im=null;if(typeof Blob!=='undefined'&&o instanceof Blob){try{im=await createImageBitmap(o);}catch(e){}}else im=await loadImg(o);if(im){ctx.drawImage(im,0,0,w,hh);return true;}return false;};
    if(src&&src.cans&&src.cans.length){for(const c of src.cans){const cv=addCanvas(false,c.x!=null?{x:c.x,y:c.y,s:c.s,r:c.r}:{x:SLOTS[c.slot||0],y:CY});if(cv){if(await draw(cv.ctx,c.blob||c.img,TS,TS))cv.tex.needsUpdate=true;}}
      if(src.wall&&await draw(wx,src.wall,wc.width,wc.height))wt.needsUpdate=true;
      if(src.decals)src.decals.forEach(d=>{try{makeDecal(d,false);}catch(e){}});}
    else{addCanvas(false);addCanvas(false);addCanvas(false);}
    renderPanel();
    if(!alive||page!=='wall')return;
    R.markDirty(true);
    let last=performance.now(),acc=0;
    const tick=now=>{if(!alive||page!=='wall'||!R)return;raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;
      const target=(st.running&&(st.mode==='throw'||st.mode==='game'))?SPEEDS[st.speed]:0;st.omega+=(target-st.omega)*Math.min(1,dt*3.2);const moving=Math.abs(st.omega)>.02;
      if(moving)st.cans.forEach(c=>{c.spin.rotation.z+=st.omega*dt;c.wet=Math.max(0,c.wet-dt*.35);
        if(c.wet>.05&&Math.abs(st.omega)>.2){acc+=dt*c.wet*Math.abs(st.omega)*5;while(acc>1){acc-=1;fling(c,1);}}});
      let upd=moving;if(st.wall.dirty&&now-(st.wall.t||0)>110){st.wall.tex.needsUpdate=true;st.wall.dirty=0;st.wall.t=now;upd=true;}
      const dts=dt*(st.slowT>0?.22:1);st.slowT=Math.max(0,st.slowT-dt);
      if(balloons.length){balloons.slice().forEach(b=>b.step(b.slow?dts:dt));upd=true;}
      if(st.ticks.length){st.ticks.slice().forEach(f=>f(dt));upd=true;}
      if(st.drips.length){st.drips=st.drips.filter(g=>{let live=false;g.list.forEach(d=>{if(d.len>=d.max)return;live=true;const v=d.max*(.55*Math.pow(1-d.len/d.max,.6)+.04),nl=Math.min(d.max,d.len+v*dts);dripSeg(g.ctx,d,d.len,nl);d.len=nl;if(nl>=d.max)dripBead(g.ctx,d);});g.touch();return live;});upd=true;}
      if(upd)R.markDirty(false);};
    raf=requestAnimationFrame(tick);
    /* a quick tap throws a balloon; dragging and pinching still move the camera */
    {let pts=0,d0=null;
      host.addEventListener('pointerdown',e=>{pts++;if(st.mode!=='game')return;d0=pts===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null;},true);
      host.addEventListener('pointerup',e=>{pts=Math.max(0,pts-1);const d=d0;d0=null;if((st.mode!=='game')||!d)return;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>12||performance.now()-d.t>500)return;if(st.mode==='game'){st.gameTap&&st.gameTap(e.clientX,e.clientY);return;}throwAt(e.clientX,e.clientY);},true);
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
        ctx.fillStyle=jitter(c.col,16);ctx.strokeStyle=ctx.fillStyle;ctx.globalAlpha=1;ctx.lineWidth=r*.9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ex,ey);ctx.stroke();ctx.globalAlpha=.95;ctx.beginPath();ctx.ellipse(ex,ey,r*1.3,r,fa,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;st.wall.dirty=1;}
    /* ------- balloons ------- */
    const balloons=[];
    const noHit=o=>{while(o){if(o.userData&&o.userData.nohit)return true;o=o.parent;}return false;},vis=o=>{while(o){if(!o.visible)return false;o=o.parent;}return true;};
    /* what is under this tap: the wall, a canvas, the floor or a piece of furniture */
    function pick(cx,cy){const rect=host.getBoundingClientRect(),ndc=new T.Vector2((cx-rect.left)/rect.width*2-1,-((cy-rect.top)/rect.height)*2+1),ray=new T.Raycaster();ray.setFromCamera(ndc,R.cam);
      const objs=[];R.scene.traverse(o=>{if(o.isMesh&&!noHit(o)&&vis(o))objs.push(o);});const hs=ray.intersectObjects(objs,false);
      if(hs.length){const hit=hs[0],n=hit.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld):new T.Vector3(0,0,1);if(n.dot(ray.ray.direction)>0)n.negate();return{p:hit.point.clone(),n,obj:hit.object};}
      const pl=new T.Plane(new T.Vector3(0,0,1),-(z0+.06)),end=new T.Vector3();if(!ray.ray.intersectPlane(pl,end))return null;
      end.x=Math.max(-WW/2+.1,Math.min(WW/2-.1,end.x));end.y=Math.max(.1,Math.min(HH-.1,end.y));return{p:end,n:new T.Vector3(0,0,1),obj:null};}
    st.pick=pick;OWMix._R=R;OWMix._st=st;
    function setGame(on){root.classList.toggle('gaming',!!on);}
    function battle(){if(!R||!st.wall)return;if(!st.cans.length)addCanvas(false);selectCan(null);st.mode='throw';st.running=true;st.omega=SPEEDS[st.speed];OWTPB.start({exit:leave,R,host,st,z0,W,H,pick,throwAt,setGame,restart:battle,burstAt:burst,landed,canvasBlob});}
    setTimeout(()=>{if(alive&&page==='wall'&&R)battle();},350);
    function throwAt(cx,cy,pk,cb){
      if(!st.cur)return null;pk=pk||pick(cx,cy);if(!pk)return null;
      const end=pk.p.clone().addScaledVector(pk.n,.04);
      const col=st.cur;Snd.whoosh();
      const start=R.cam.localToWorld(new T.Vector3((Math.random()-.5)*.3,-.34,-.9));
      const geo=new T.SphereGeometry(.13,22,16),mat=new T.MeshStandardMaterial({color:col,roughness:.18,metalness:0,emissive:col,emissiveIntensity:.18});
      const m=new T.Mesh(geo,mat);m.userData.nohit=true;m.scale.set(1,1.18,1);const knot=new T.Mesh(new T.ConeGeometry(.02,.04,8),mat);knot.position.y=-.17;knot.rotation.x=Math.PI;m.add(knot);
      const gl=new T.Mesh(new T.SphereGeometry(.03,8,6),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.6}));gl.position.set(-.05,.08,.1);m.add(gl);
      m.position.copy(start);R.scene.add(m);const T0=.5;let t=0,dead=false;
      const b={step(dt){if(dead)return;t+=dt;const k=Math.min(1,t/T0),e=k*k*(3-2*k);m.position.lerpVectors(start,end,e);m.position.y+=Math.sin(Math.PI*k)*.2;m.rotation.z=Math.sin(t*9)*.25;m.rotation.x+=dt*2;
        if(k>=1){dead=true;R.scene.remove(m);geo.dispose();mat.dispose();landed(pk,col,cb);const i=balloons.indexOf(b);if(i>=0)balloons.splice(i,1);}}};balloons.push(b);return pk;}
    st.throwAt=throwAt;
    function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
    /* paint that follows the real shape: every triangle of the room near the hit point gets a copy that carries the splash,
       each one laid out on its own face, so the paint turns corners and runs round the sides of furniture */
    function wrapGeo(pv,z0n,sz,seed){
      const up=new T.Vector3(0,1,0),camP=R.cam.position,RAD=sz*.62,pos=[],uvs=[],A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),tmp=new T.Vector3(),tri=new T.Triangle(),e1=new T.Vector3(),e2=new T.Vector3(),nf=new T.Vector3(),cc=new T.Vector3(),bx=new T.Vector3(),by=new T.Vector3(),ref=new T.Vector3(),q=new T.Vector3();
      const basis=n=>{if(Math.abs(n.y)<.6)by.copy(up).addScaledVector(n,-up.dot(n)).normalize();else{ref.set(Math.abs(n.z)<.9?0:1,0,Math.abs(n.z)<.9?1:0);by.copy(ref).addScaledVector(n,-ref.dot(n)).normalize();by.applyAxisAngle(n,(seed%628)/100);}bx.crossVectors(by,n);};
      let count=0;
      R.scene.traverse(o=>{if(count>9000||!o.isMesh||o.isSkinnedMesh||noHit(o)||!vis(o)||!o.geometry)return;const g=o.geometry,P=g.attributes&&g.attributes.position;if(!P)return;
        o.updateWorldMatrix(true,false);if(!g.boundingSphere)g.computeBoundingSphere();const bs=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(bs.distanceToPoint(pv)>RAD)return;
        const M=o.matrixWorld,flip=M.determinant()<0,idx=g.index,N=idx?idx.count:P.count,dbl=o.material&&o.material.side===T.DoubleSide;
        for(let i=0;i<N&&count<9000;i+=3){const ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2;
          A.fromBufferAttribute(P,ia).applyMatrix4(M);B.fromBufferAttribute(P,flip?ic:ib).applyMatrix4(M);C.fromBufferAttribute(P,flip?ib:ic).applyMatrix4(M);
          if(Math.min(A.x,B.x,C.x)>pv.x+RAD||Math.max(A.x,B.x,C.x)<pv.x-RAD||Math.min(A.y,B.y,C.y)>pv.y+RAD||Math.max(A.y,B.y,C.y)<pv.y-RAD||Math.min(A.z,B.z,C.z)>pv.z+RAD||Math.max(A.z,B.z,C.z)<pv.z-RAD)continue;
          tri.set(A,B,C);tri.closestPointToPoint(pv,tmp);if(tmp.distanceTo(pv)>RAD)continue;
          e1.subVectors(B,A);e2.subVectors(C,A);nf.crossVectors(e1,e2);if(nf.lengthSq()<1e-12)continue;nf.normalize();
          cc.copy(A).add(B).add(C).multiplyScalar(1/3);let sw=false;
          if(nf.dot(tmp.subVectors(camP,cc))<-.15){if(!dbl)continue;nf.negate();sw=true;}
          /* on a flat floor or wall use the hit direction so the splash stays round; on other faces lay it out on that face */
          const nn=nf.dot(z0n)>.97?z0n:nf;basis(nn);cc.copy(pv).addScaledVector(nn,-(pv.clone().sub(A).dot(nn)));
          const vs=sw?[A,C,B]:[A,B,C];for(const V of vs){q.copy(V).addScaledVector(nf,.006);pos.push(q.x,q.y,q.z);tmp.subVectors(V,cc);uvs.push(tmp.dot(bx)/sz+.5,tmp.dot(by)/sz+.5);}
          count++;}});
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));return geo;}
    /* paint on a piece of furniture or the floor */
    function makeDecal(d,grow){
      const cv=document.createElement('canvas');cv.width=cv.height=512;const c2=cv.getContext('2d'),n=new T.Vector3().fromArray(d.n),vertical=Math.abs(n.y)<.6;
      const drips=splash(c2,256,256,d.col,1,mulberry(d.seed),{x:0,y:1});const list=vertical?drips:[];
      const tex=new T.CanvasTexture(cv);tex.encoding=T.sRGBEncoding;
      const z=n.clone().normalize(),pv=new T.Vector3().fromArray(d.p);
      const geo=wrapGeo(pv,z,d.sz,d.seed);
      const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));mesh.userData.nohit=true;mesh.frustumCulled=false;mesh.renderOrder=3;R.scene.add(mesh);
      if(grow)st.drips.push({ctx:c2,list,touch:()=>{tex.needsUpdate=true;}});else{dripFinish(c2,list);}
      tex.needsUpdate=true;const rec={d,mesh};st.decals.push(rec);R.markDirty(false);return rec;}
    function landed(pk,col,cb){
      const p=pk.p;Snd.pop();burst(p.clone().addScaledVector(pk.n,.03),col);st.slowT=.7;
      const can=st.cans.find(c=>c.spin===pk.obj);
      if(can){const l=can.spin.worldToLocal(p.clone()),px=(l.x/SIDE+.5)*TS,py=(.5-l.y/SIDE)*TS,th=can.spin.rotation.z+(can.rot||0);
        const dr=splash(can.ctx,px,py,col,2.6,null,{x:-Math.sin(th),y:Math.cos(th)});can.tex.needsUpdate=true;can.wet=1;can.col=col;fling(can,12);st.drips.push({ctx:can.ctx,list:dr,touch:()=>{can.tex.needsUpdate=true;}});}
      else if(!pk.obj||(p.z<z0+.14&&Math.abs(pk.n.z)>.7)){const k=st.wall.k,dr=splash(st.wall.ctx,(p.x+WW/2)*k,(HH-p.y)*k,col,.58,null,{x:0,y:1});st.wall.dirty=1;st.drips.push({ctx:st.wall.ctx,list:dr,touch:()=>{st.wall.dirty=1;}});}
      else{const onFloor=pk.n.y>.6;makeDecal({p:p.toArray(),n:pk.n.toArray(),col,seed:Math.floor(Math.random()*1e9),sz:onFloor?1.5:1.1},true);}
      R.markDirty(false);if(cb)try{cb(pk);}catch(e){}}
    function burst(p,col){const n=28,ps=[],geo=new T.SphereGeometry(.016,6,5),mats=[];
      const blob=new T.Mesh(new T.SphereGeometry(.12,14,10),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false}));blob.position.copy(p);blob.userData.nohit=true;R.scene.add(blob);
      for(let i=0;i<n;i++){const mt=new T.MeshBasicMaterial({color:col,transparent:true});mats.push(mt);const mm=new T.Mesh(geo,mt);mm.userData.nohit=true;mm.position.copy(p);mm.scale.setScalar(rnd(.7,1.8));const a=Math.random()*Math.PI*2,sp=rnd(.5,2);ps.push({m:mm,v:new T.Vector3(Math.cos(a)*sp,Math.abs(Math.sin(a))*sp*.8+.2,rnd(.1,1)),life:rnd(.5,1.1)});R.scene.add(mm);}
      let age=0;const b={slow:true,step(dt){age+=dt;const k=Math.min(1,age/.35);blob.scale.setScalar(.7+k*2.4);blob.material.opacity=.85*(1-k);ps.forEach(q=>{q.v.y-=3.2*dt;q.m.position.addScaledVector(q.v,dt);q.m.material.opacity=Math.max(0,1-age/q.life);});
        if(age>1.2){ps.forEach(q=>R.scene.remove(q.m));mats.forEach(x=>x.dispose());geo.dispose();R.scene.remove(blob);blob.geometry.dispose();blob.material.dispose();const i=balloons.indexOf(b);if(i>=0)balloons.splice(i,1);}}};balloons.push(b);}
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
    const key=keyOf(st.wallId||'w1'),items=R.items.map(i=>JSON.parse(JSON.stringify(i))),pos=st.cans.map(c=>({x:c.g.position.x,y:c.g.position.y,s:c.sc||1,r:c.rot||0}));
    const cp=st.cans.map(c=>blob(c.cvs)),wp=blob(st.wall.cvs);
    try{const cb=await Promise.all(cp),wb=await wp;const ok=await IDB.set(key,{cans:pos.map((p,i)=>Object.assign(p,{blob:cb[i]})),wall:wb,items,decals:st.decals.map(r=>r.d)});if(!ok&&!quiet)toast('Could not save the wall on this phone','err');return ok;}catch(e){if(!quiet)toast('Could not save the wall on this phone','err');return false;}}
  function finish(next){
    const ov=h('div',{class:'dlg-ov'});const close=()=>ov.remove();
    const guest=!Auth.user||Auth.guest;
    ov.append(h('div',{class:'dlg'},h('h3',null,'Keep the paint splashes on your wall?'),
      h('p',{class:'f-hint'},'The paint that flew off the spinning canvases is on your wall. You can keep it, or wipe the wall clean. Your canvases keep their paintings either way.'),
      guest?h('p',{class:'f-hint'},'You need to log in to save your wall for good. Until then it stays on this phone only.'):null,
      h('div',{class:'dlg-btns'},
        h('button',{class:'btn coral',onclick:()=>{close();saveWall(true);toast('Splashes kept');next&&next('arrange');}},'Keep the splashes'),
        h('button',{class:'btn',onclick:()=>{if(st.wall){st.wall.ctx.clearRect(0,0,st.wall.cvs.width,st.wall.cvs.height);st.wall.tex.needsUpdate=true;}if(R&&st.decals){st.decals.forEach(r=>{R.scene.remove(r.mesh);r.mesh.material.map.dispose();r.mesh.material.dispose();r.mesh.geometry.dispose();});st.decals=[];st.drips=[];R.markDirty(false);}close();saveWall(true);toast('Wall cleaned');next&&next('arrange');}},'Remove the splashes'),
        h('button',{class:'btn ghost',onclick:close},'Keep painting'))));
    document.body.append(ov);}
  let goWall=false;try{goWall=sessionStorage.getItem('ow_mix_go')==='wall';sessionStorage.removeItem('ow_mix_go');}catch(e){}
  const rpcw=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const flg=c=>{try{return OWCountry.flagOf(c);}catch(e){return '\u{1F310}';}},cnm=c=>{try{return OWCountry.nameOf(c);}catch(e){return c||'Someone';}};
  const mulb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  /* ======================= Colour Duel: same colour for two countries, 60 seconds, each mixes on their own page ======================= */
  function duelFlow(){
    const exit=()=>go('#/');let timers=[];const T=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t;};const stopAll=()=>{timers.forEach(clearInterval);timers=[];};
    const prev=App.teardown;App.teardown=()=>{stopAll();try{rpcw('cmx_cancel');}catch(e){}if(prev)try{prev();}catch(e){}};
    const S={room:null,myCc:null,theirCc:null,off:0,start:0,seed:0,sent:false};
    function intro(){
      let done=false;const fe=h('span',{class:'dw-fl'},'\u{1F310}'),ge=h('span',{class:'dw-fl q'},'?'),msg=h('p',null,'Finding someone to battle\u2026'),onl=h('p',{class:'dw-online'},h('i'),h('span',null,'\u2026 online'));
      const flags=typeof OWStranger!=='undefined'&&OWStranger.CODES?OWStranger.CODES:['NG','BR','US','JP'];T(()=>{ge.textContent=flg(flags[(Math.random()*flags.length)|0]);},350);
      const end=()=>{done=true;try{rpcw('cmx_cancel');}catch(e){}};
      const alone=()=>{if(S.room)return;end();stopAll();o.remove();solo();};const aloneB=h('button',{class:'btn coral block',onclick:alone});const cancelB=h('button',{class:'dw-ghost',style:{marginTop:'8px'},onclick:()=>{end();exit();}},'Cancel');
      const box=h('div',{class:'dw-wait'},h('div',{class:'dw-pair'},fe,h('i'),ge),msg,onl,cancelB);
      const o=h('div',{class:'px-ov dw-ov'},h('div',{class:'dw'},h('div',{class:'dw-top'},h('button',{class:'dw-x','aria-label':'Back',onclick:()=>{end();stopAll();exit();}},icon('back')),h('b',null,'Colour Mixing')),box));
      root.replaceChildren(o);
      let sf=false;try{sf=sessionStorage.getItem('ow_solo')==='1';sessionStorage.removeItem('ow_solo');}catch(e){}if(sf){OWCountry.myCountry().then(c=>{S.myCc=c;});alone();return;}
      (async()=>{let c=null;try{c=await OWCountry.myCountry();}catch(e){}if(done)return;fe.textContent=flg(c);S.myCc=c;
        if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){msg.textContent='Playing alone';setTimeout(alone,900);return;}}
        const t0=Date.now();const cnt=async()=>{if(done||!onl.isConnected)return;try{const n=await rpcw('cmx_online');onl.lastChild.textContent=Math.max(1,+n||0)+' online';}catch(e){}};cnt();T(cnt,3000);
        const tick=async()=>{if(done||document.hidden||!alive)return;try{const r=await rpcw('cmx_find',{p_cc:c||''});if(done)return;
          if(r.status==='match'){done=true;stopAll();return online(r.id);}
          if(Date.now()-t0>4000&&!aloneB.isConnected){msg.textContent='No one else online right now';aloneB.textContent='Play solo instead';box.insertBefore(aloneB,cancelB);}}catch(e){end();msg.textContent='Playing alone';setTimeout(alone,900);}};
        tick();T(tick,1000);window.addEventListener('pagehide',()=>{try{rpcw('cmx_cancel');}catch(e){}},{once:true});})();}
    async function online(id){S.room=id;let s=null;try{s=await rpcw('cmx_state',{p_id:id});}catch(e){}if(!s){solo();return;}S.off=s.now-Date.now();S.start=s.started;S.seed=s.seed;S.myCc=s.my_cc||S.myCc;S.theirCc=s.their_cc;go1();}
    function solo(){S.room=null;S.off=0;S.seed=(Math.random()*2e9)|0;S.start=Date.now()+3500;go1();}
    function go1(){
      const target=randomTarget(mulb(S.seed)),now=()=>Date.now()+S.off,cd=h('div',{class:'px-count'});
      st.target=target;try{mixPage({target,finish:()=>{},vs:S.theirCc?flg(S.myCc)+' vs '+flg(S.theirCc):''});}catch(e){root.replaceChildren();}cd.style.pointerEvents='auto';root.append(cd);let last=null,begun=false;
      T(()=>{if(!alive)return;const pre=S.start-now(),n=Math.ceil(pre/1000);if(pre>0){cd.textContent=n>3?'':n;if(n!==last){last=n;Snd.beep(n>0?440:880,.14,'square',.16);}return;}
        if(begun)return;begun=true;stopAll();cd.remove();round(target);},150);}
    function round(target){
      const now=()=>Date.now()+S.off,end=S.start+60000;let over=false;
      const duel={target,finish:()=>fin(),vs:S.theirCc?flg(S.myCc)+' vs '+flg(S.theirCc):''};st.target=target;mixPage(duel);
      T(()=>{if(!alive)return;const left=Math.max(0,Math.ceil((end-now())/1000));if(duel.setTime)duel.setTime(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'));const tm=root.querySelector('.mx-time');if(tm)tm.classList.toggle('low',left<=10);if(left<=0)fin();},250);
      async function fin(){if(over)return;over=true;S.took=Math.max(1000,Math.min(60000,now()-S.start));stopAll();const hex=(duel.current&&duel.current())||'#ffffff',p=pct(hex,target.hex);try{S.snap=duel.snap&&duel.snap();}catch(e){S.snap=null;}Snd.chime();
        root.replaceChildren(h('div',{class:'px-wait'},h('h2',null,'Colour sent!'),h('p',null,S.room?'Waiting for the other player\u2026':'Scoring\u2026')));
        if(!S.room){results(target,hex,null);return;}
        try{await rpcw('cmx_submit',{p_id:S.room,p_hex:hex});}catch(e){}
        const t0=Date.now();let fd=false;const poll=async()=>{if(fd||!alive)return;try{const s=await rpcw('cmx_state',{p_id:S.room});if(!s)return;if(s.their_hex){fd=true;stopAll();results(target,hex,s.their_hex);}else if(s.over||s.gone||Date.now()-t0>70000){fd=true;stopAll();results(target,hex,null);}}catch(e){}};poll();T(poll,1500);}}
    function results(target,mine,theirs){try{sb.rpc('ow_hit',{p_page:'play-colormix'});}catch(e){}
      const a=pct(mine,target.hex),b=theirs?pct(theirs,target.hex):null,win=b==null?null:a>b?1:a<b?-1:0;
      const pts=a<=0?0:b==null?Math.round(a*.4):Math.round(a*.5)+(win>0?30:win<0?5:15),cc=S.myCc;if(cc&&pts>0)OWCountry.add('colormix',pts);
      const card=(hex,p,c,label,w)=>h('div',{class:'px-card'+(w?' win':'')},h('div',{class:'px-who'},label==='You'?'You':'Them'),h('div',{class:'mx-rsw',style:{background:hex}}),h('div',{class:'px-sc'},p+'%',h('small',null,' match')),h('code',{class:'mx-hex'},hex.toUpperCase()));
      const cp2=h('span',{style:{display:'none'}});
      root.replaceChildren(h('div',{class:'px-res'},h('h1',null,win==null?'Your mix':win>0?'You win!':win<0?'They win':'It\u2019s a draw!'),
        h('div',{class:'px-refrow'},h('div',{class:'mx-rsw s',style:{background:target.hex}}),h('span',null,'The colour was ',h('b',null,target.hex.toUpperCase()))),
        h('div',{class:'px-cards'},card(mine,a,cc,'You',win>0),b==null?h('div',{class:'px-card none'},h('p',null,S.room?'The other player left before finishing.':'No opponent this time.')):card(theirs,b,S.theirCc,'Them',win<0)),
        h('div',{class:'px-tm'},'\u23F1 Time '+OWCountry.fmtT(S.took||60000)),h('div',{class:'px-cc'},(pts>0?'+'+pts+' points':'No points this time. Try to get closer.')+(win>0?' \u2014 winner bonus!':'')),cp2,
        h('div',{class:'px-rb'},h('button',{class:'btn',onclick:()=>{const t='I matched a colour '+a+'% in '+OWCountry.fmtT(S.took||60000)+' on OpenWalls Colour Mixing! Can you beat my time?';OWCountry.shareMenu({text:t,doShare:async()=>{try{const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1fae7a');bg.addColorStop(1,'#2f6bff');g.fillStyle=bg;g.fillRect(0,0,W,H);g.textAlign='center';g.fillStyle='#fff';g.font='900 72px system-ui,sans-serif';g.fillText('COLOUR MIXING',W/2,120);g.font='700 40px system-ui,sans-serif';g.fillText('\u23F1 '+OWCountry.fmtT(S.took||60000),W/2,185);const rr=(x,y,w,h2,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h2,r):g.rect(x,y,w,h2);};const sw=(x,y,w,h2,col,lab,sub)=>{g.fillStyle='rgba(255,255,255,.95)';rr(x-14,y-14,w+28,h2+170,36);g.fill();g.fillStyle=col;rr(x,y,w,h2,26);g.fill();g.fillStyle='#1c1f2e';g.font='800 40px system-ui,sans-serif';g.fillText(lab,x+w/2,y+h2+56);g.font='900 64px system-ui,sans-serif';g.fillText(sub,x+w/2,y+h2+126);};sw(110,260,380,380,target.hex,'The colour',target.hex.toUpperCase());sw(590,260,380,380,mine,'You',a+'% match');g.fillStyle='#fff';g.font='900 56px system-ui,sans-serif';g.fillText(pts>0?'+'+pts+' points':'Can you do better?',W/2,1010);g.font='800 46px system-ui,sans-serif';g.fillText('Can you beat the clock?',W/2,1110);g.fillStyle='#ffd23f';rr(W/2-260,1180,520,96,48);g.fill();g.fillStyle='#1c1f2e';g.font='900 44px ui-monospace,monospace';g.fillText('openwalls.app',W/2,1244);const bl=await new Promise(r=>c.toBlob(r,'image/png'));await OWCountry.sharePic(bl,'colour-mixing.png','Colour Mixing',t);}catch(e){toast('Could not make the picture','err');}}});}},'Share'),h('button',{class:'btn coral',onclick:()=>{S.room=null;S.sent=false;intro();}},'Play again'),h('button',{class:'btn ghost',onclick:exit},'Close')),OWCountry.moreBtn()));
      Snd[win>0||win==null?'fanfare':'click']&&Snd[win>0||win==null?'fanfare':'click']();setTimeout(()=>{try{cp2.refresh&&cp2.refresh();}catch(e){}},1500);}
    intro();
  }
  if(goWall)wallPage();else duelFlow();
}
/* sparkle: glitter flying out of the bowl */
function sparkle(el){const r=el.getBoundingClientRect(),box=h('div',{class:'mx-sparks'});document.body.append(box);const cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<38;i++){const s=h('i',null),a=Math.random()*Math.PI*2,d=60+Math.random()*130;s.style.cssText='left:'+cx+'px;top:'+cy+'px;--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;background:'+['#ffd84a','#fff','#ff9fd0','#8fd9ff','#b6ff9a'][i%5]+';animation-delay:'+Math.random()*.25+'s;width:'+(4+Math.random()*7)+'px;height:'+(4+Math.random()*7)+'px';box.append(s);}
  setTimeout(()=>box.remove(),1800);}
window.OWMix={Snd,view,allowed:()=>true,_t:{mix,pct,randomTarget,splash}};
})();
