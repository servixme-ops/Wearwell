/* ---------- realistic plants, flowers and soft seating ----------
   Leaves are real curved, folded and veined surfaces; sofas and chairs have rounded, puffy cushions, piping, tufting and tapered legs.
   Replaces the old blob plants/sofas everywhere (rooms and Chat and paint spaces). Origin = floor centre, front faces +z. */
(function(){
if(typeof THREE==='undefined'||typeof OW==='undefined'||!OW.G)return;
const T=THREE,{bx,cy,mat,canvas}=OW.G;
const rnd=seed=>{let s=seed||5;return()=>(s=(s*16807)%2147483647)/2147483647;};
const CapG=(r,len)=>{const pts=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new T.Vector2(Math.cos(a)*r,-len/2-Math.sin(a)*r));}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new T.Vector2(Math.cos(Math.PI/2-a)*r,len/2+Math.sin(Math.PI/2-a)*r));}pts.reverse();pts.sort((a,b)=>a.y-b.y);return new T.LatheGeometry(pts,14);};
const hex=c=>new T.Color(c);
const shade=(c,k)=>{const o=hex(c);o.multiplyScalar(k);return '#'+o.getHexString();};
const mix=(a,b,t)=>'#'+hex(a).lerp(hex(b),t).getHexString();
const add=(g,m,x,y,z)=>{m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};

/* ===== leaves ===== */
const _lt={};
function leafTex(c1,c2,o){o=o||{};const k=c1+c2+(o.holes?'h':'')+(o.stripe?'s':'')+(o.vein===0?'n':'');if(_lt[k])return _lt[k];
  const w=128,h=256,c=canvas(w,h),g=c.getContext('2d');
  const gr=g.createLinearGradient(0,h,0,0);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,w,h);
  /* soft mottling */
  const r=rnd(9);for(let i=0;i<120;i++){g.fillStyle='rgba('+(r()<.5?'255,255,255':'0,0,0')+','+(.015+r()*.03)+')';g.beginPath();g.arc(r()*w,r()*h,3+r()*10,0,7);g.fill();}
  if(o.stripe){g.fillStyle=o.stripe;for(let i=0;i<9;i++){const y=h*.92-i*h*.1;g.globalAlpha=.55;g.beginPath();g.moveTo(w/2,y);g.lineTo(w*.1,y-h*.07);g.lineTo(w*.14,y-h*.09);g.lineTo(w/2,y-h*.015);g.lineTo(w*.86,y-h*.09);g.lineTo(w*.9,y-h*.07);g.closePath();g.fill();}g.globalAlpha=1;}
  if(o.vein!==0){g.strokeStyle='rgba(255,255,230,.45)';g.lineWidth=3;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,0);g.stroke();
    g.lineWidth=1.1;g.strokeStyle='rgba(255,255,230,.26)';for(let i=0;i<14;i++){const y=h-i*(h/14)-8;g.beginPath();g.moveTo(w/2,y);g.quadraticCurveTo(w*.3,y-h*.03,w*.04,y-h*.1);g.moveTo(w/2,y);g.quadraticCurveTo(w*.7,y-h*.03,w*.96,y-h*.1);g.stroke();}}
  if(o.holes){/* monstera splits: transparent wedges cut in from the edge */
    g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(let i=0;i<5;i++){const y=h*.2+i*h*.14;for(const s of[-1,1]){g.beginPath();g.moveTo(w/2+s*w*.5,y-7);g.lineTo(w/2+s*w*.2,y+10);g.lineTo(w/2+s*w*.5,y+14);g.closePath();g.fill();}}
    for(const[x,y]of[[.3,.45],[.7,.45],[.32,.7],[.68,.7]]){g.beginPath();g.ellipse(w*x,h*y,6,11,0,0,7);g.fill();}g.globalCompositeOperation='source-over';}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return _lt[k]=t;}
const _lm={};
function leafMat(c1,c2,o){o=o||{};const k=c1+c2+JSON.stringify(o);return _lm[k]||(_lm[k]=new T.MeshStandardMaterial({map:leafTex(c1,c2,o),roughness:o.rough==null?.42:o.rough,metalness:0,side:T.DoubleSide,alphaTest:o.holes?.5:0,transparent:false}));}
/* a curved, folded leaf growing along +Y, face toward +Z. prof(t) 0..1 width factor */
const PROF={
  oval:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.75),
  lance:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.9),
  blade:t=>t>.86?Math.max(0,(1-t)/.14):Math.min(1,.55+t*2.2),
  heart:t=>t<.12?.55+t*3.5:Math.pow(Math.sin(Math.PI*Math.pow(t,.9)),.6)*1.05,
  fig:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.62)),.8)*(.85+.3*t),
  strap:t=>t>.9?Math.max(0,(1-t)/.1):1,
};
const _lg={};
function leafGeo(L,W,o){o=o||{};const key=[L,W,o.prof,o.curl,o.fold,o.twist].join('|');if(_lg[key])return _lg[key];
  const nu=14,nv=6,pos=[],uv=[],idx=[],pf=PROF[o.prof||'oval'],curl=o.curl==null?1.2:o.curl,fold=o.fold==null?.18:o.fold,tw=o.twist||0;
  for(let i=0;i<=nu;i++){const t=i/nu,k=curl/L||1e-6;const y=curl?Math.sin(curl*t)/k:L*t,xc=curl?(1-Math.cos(curl*t))/k:0;
    const w=W*pf(t);for(let j=0;j<=nv;j++){const s=j/nv*2-1;const z=s*w/2,x=xc-Math.abs(s)*w*fold*.5*(1-.3*t)+Math.sin(s*3+t*5)*.004;
      pos.push(x,y,z);uv.push((s+1)/2,t);}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return _lg[key]=g;}
/* place a leaf: pivot at (x,y,z), yaw around Y, tilt from vertical */
function leaf(g,geo,m,x,y,z,yaw,tilt,sc,roll){const p=new T.Group();p.position.set(x,y,z);p.rotation.y=yaw;const me=new T.Mesh(geo,m);me.rotation.z=-tilt;me.rotation.y=roll||0;me.scale.setScalar(sc||1);me.castShadow=true;me.receiveShadow=true;p.add(me);g.add(p);return p;}
/* curved stem from a to b */
function stem(g,a,b,r0,r1,c,bend){const v0=new T.Vector3(...a),v1=new T.Vector3(...b),mid=v0.clone().lerp(v1,.5);mid.x+=(bend||0);
  const cu=new T.QuadraticBezierCurve3(v0,mid,v1);const m=new T.Mesh(new T.TubeGeometry(cu,10,r0,6),mat(c||'#5c8a3a',.7));m.castShadow=true;g.add(m);
  if(r1!=null&&r1!==r0){const gm=m.geometry,p=gm.attributes.position,nrm=new T.Vector3();/* taper */for(let i=0;i<p.count;i++){const ring=Math.floor(i/7),f=ring/10;const pt=cu.getPoint(f);const dx=p.getX(i)-pt.x,dy=p.getY(i)-pt.y,dz=p.getZ(i)-pt.z,k=(r0+(r1-r0)*f)/r0;p.setXYZ(i,pt.x+dx*k,pt.y+dy*k,pt.z+dz*k);}p.needsUpdate=true;gm.computeVertexNormals();}return m;}

/* ===== pots ===== */
function pot(g,o){o=o||{};const r=o.r||.15,h=o.h||.3,col=o.col||'#f2efe8',pts=o.pts||[[0,0],[r*.7,0],[r*.82,.012],[r*.95,h*.55],[r,h*.97],[r*.93,h],[r*.84,h*.95],[r*.8,h*.9]];
  const lm=new T.MeshStandardMaterial({color:col,roughness:o.rough==null?.38:o.rough,metalness:o.metal||0,side:T.DoubleSide});
  const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),28),lm);m.castShadow=true;m.receiveShadow=true;g.add(m);
  const soil=new T.Mesh(new T.CircleGeometry(r*.84,20),mat('#2a1c14',1));soil.rotation.x=-Math.PI/2;soil.position.y=h*.9;g.add(soil);
  if(o.ribs){for(let i=0;i<o.ribs;i++){const a=i/o.ribs*Math.PI*2;const rb=new T.Mesh(new T.BoxGeometry(.012,h*.7,.012),new T.MeshStandardMaterial({color:shade(col,.9),roughness:.5}));rb.position.set(Math.cos(a)*r*.93,h*.45,Math.sin(a)*r*.93);rb.rotation.y=-a;g.add(rb);}}
  return h*.9;}

/* ===== plants ===== */
function fiddleFig(g,col){col=col||'#f2efe8';const top=pot(g,{r:.17,h:.32,col,ribs:12});
  const tr=new T.Mesh(new T.CylinderGeometry(.018,.03,1.0,8),mat('#7a5a3c',.9));add(g,tr,0,top+.5,0);
  const lg=leafGeo(.34,.24,{prof:'fig',curl:.9,fold:.12}),m=leafMat('#1f5a2a','#3f8a3a'),r=rnd(3);
  for(let i=0;i<22;i++){const t=i/22,y=top+.35+t*.85,a=i*2.4+r(),tilt=1.05-t*.35+r()*.2;leaf(g,lg,m,0,y,0,a,tilt,.8+t*.35-r()*.1,0);}
  const lg2=leafGeo(.2,.14,{prof:'fig',curl:.7});leaf(g,lg2,leafMat('#4f9a45','#8ac060'),0,top+1.18,0,0,.25,.8);leaf(g,lg2,leafMat('#4f9a45','#8ac060'),0,top+1.18,0,2.5,.5,.7);}
function monstera(g,col){col=col||'#c9a98a';const top=pot(g,{r:.2,h:.32,col,rough:.7,pts:[[0,0],[.14,0],[.19,.02],[.2,.3],[.205,.32],[.18,.32]]});
  const lg=leafGeo(.42,.4,{prof:'heart',curl:.8,fold:.1}),m=leafMat('#14522e','#2f8a4a',{holes:1}),r=rnd(11);
  for(let i=0;i<11;i++){const a=i*2.1+r()*.5,tilt=.5+r()*.5,len=.35+r()*.45,h0=top+.02;const dx=Math.sin(a)*Math.sin(tilt)*len,dz=Math.cos(a)*Math.sin(tilt)*len,dy=Math.cos(tilt)*len;
    stem(g,[Math.sin(a)*.02,h0,Math.cos(a)*.02],[dx,h0+dy,dz],.01,.007,'#3f7a3a',0);
    const p=leaf(g,lg,m,dx,h0+dy,dz,a+Math.PI,1.7+r()*.3,.75+r()*.45,0);}}
function snake(g,col){col=col||'#f2efe8';const top=pot(g,{r:.15,h:.3,col,pts:[[0,0],[.1,0],[.14,.02],[.15,.28],[.14,.3]]});
  const m=leafMat('#27572a','#6f9a3a',{stripe:'#8ab04a'}),r=rnd(4);
  for(let i=0;i<13;i++){const L=.5+r()*.6,lg=leafGeo(L,.075+r()*.03,{prof:'blade',curl:.3+r()*.2,fold:.25});const a=i*2.4;leaf(g,lg,leafMat('#245a30','#5a8a3a',{stripe:'#9ab850'}),Math.sin(a)*.04,top,Math.cos(a)*.04,a,.05+r()*.28,1);}
  /* yellow edging */}
function peaceLily(g,col){col=col||'#f2efe8';const top=pot(g,{r:.17,h:.26,col,pts:[[0,0],[.13,0],[.17,.02],[.18,.24],[.17,.26]]});
  const m=leafMat('#14502a','#3a8a48',{rough:.3}),r=rnd(8);
  for(let i=0;i<14;i++){const lg=leafGeo(.34+r()*.12,.15,{prof:'lance',curl:1.0,fold:.3});const a=i*2.4;const tl=.6+r()*.5;stem(g,[0,top,0],[Math.sin(a)*Math.sin(tl)*.22,top+Math.cos(tl)*.22,Math.cos(a)*Math.sin(tl)*.22],.006,.005,'#2f6a36');leaf(g,lg,m,Math.sin(a)*Math.sin(tl)*.22,top+Math.cos(tl)*.22,Math.cos(a)*Math.sin(tl)*.22,a,tl*.8+.15,1);}
  for(let i=0;i<4;i++){const a=i*1.6+.3,x=Math.sin(a)*.05,z=Math.cos(a)*.05,hh=.5+i*.07;stem(g,[x,top,z],[x*2.2,top+hh,z*2.2],.005,.004,'#4a8a3a',.01);
    const sp=new T.Mesh(leafGeo(.15,.09,{prof:'lance',curl:.7,fold:.55}),new T.MeshStandardMaterial({color:'#fbfaf4',roughness:.35,side:T.DoubleSide}));
    const p=new T.Group();p.position.set(x*2.2,top+hh,z*2.2);p.rotation.y=a;sp.rotation.z=-.3;sp.rotation.x=.15;p.add(sp);g.add(p);
    cy(p,.006,.006,.07,'#f1e08a',0,.04,.01).castShadow=false;}}
function zz(g,col){col=col||'#f2efe8';const top=pot(g,{r:.16,h:.28,col,pts:[[0,0],[.11,0],[.15,.02],[.16,.26],[.15,.28]]});
  const m=leafMat('#134a22','#2f7a3a',{rough:.25,vein:0}),r=rnd(6),lg=leafGeo(.08,.055,{prof:'oval',curl:.3,fold:.1});
  for(let i=0;i<7;i++){const a=i*.9,tl=.2+r()*.5,L=.45+r()*.35;const ex=Math.sin(a)*Math.sin(tl)*L,ez=Math.cos(a)*Math.sin(tl)*L,ey=top+Math.cos(tl)*L;stem(g,[0,top,0],[ex,ey,ez],.014,.006,'#3a6a2a',0);
    for(let k=0;k<9;k++){const f=.15+k*.095,px=ex*f,pz=ez*f,py=top+(ey-top)*f;for(const s of[-1,1])leaf(g,lg,m,px,py,pz,a+s*Math.PI/2,1.0-f*.25,1.1-f*.3);}
    leaf(g,lg,m,ex,ey,ez,a,.2,.9);}}
function bananaPalm(g,col){col=col||'#f2efe8';const top=pot(g,{r:.2,h:.38,col,pts:[[0,0],[.14,0],[.19,.02],[.205,.36],[.19,.38]]});
  const m=leafMat('#1b6a2e','#59a845',{rough:.35}),r=rnd(2);
  for(let i=0;i<9;i++){const a=i*2.4,tl=.15+i*.07+r()*.1,L=.7+i*.1,lg=leafGeo(.8+r()*.3,.4,{prof:'lance',curl:1.1,fold:.28});const ex=Math.sin(a)*Math.sin(tl)*L,ez=Math.cos(a)*Math.sin(tl)*L,ey=top+Math.cos(tl)*L;
    stem(g,[Math.sin(a)*.03,top,Math.cos(a)*.03],[ex,ey,ez],.012,.007,'#6a9a40');leaf(g,lg,m,ex,ey,ez,a,.9+r()*.3,1);}}
function bird(g,col){col=col||'#f2efe8';const top=pot(g,{r:.19,h:.34,col,pts:[[0,0],[.13,0],[.18,.02],[.19,.32],[.18,.34]]});
  const m=leafMat('#164f26','#3f8f3e',{rough:.3}),r=rnd(15);
  for(let i=0;i<8;i++){const a=i*2.2+.4,tl=.1+r()*.35,L=.9+r()*.5,lg=leafGeo(.6,.28,{prof:'oval',curl:.8,fold:.3});const ex=Math.sin(a)*Math.sin(tl)*L,ez=Math.cos(a)*Math.sin(tl)*L,ey=top+Math.cos(tl)*L;
    stem(g,[Math.sin(a)*.03,top,Math.cos(a)*.03],[ex,ey,ez],.013,.008,'#5a8a3a');leaf(g,lg,m,ex,ey,ez,a,.5+r()*.5,1);}}
function topiary(g,col){col=col||'#f2efe8';const top=pot(g,{r:.2,h:.32,col,pts:[[0,0],[.14,0],[.19,.02],[.2,.3],[.19,.32]]});
  cy(g,.022,.03,.4,'#6a4a2c',0,top+.2,0);
  const tx=(()=>{const c=canvas(128,128),x=c.getContext('2d');x.fillStyle='#1c5a2a';x.fillRect(0,0,128,128);const r=rnd(4);for(let i=0;i<500;i++){x.fillStyle=r()<.5?'rgba(120,200,90,'+(.1+r()*.3)+')':'rgba(0,30,10,'+(.15+r()*.3)+')';x.beginPath();x.ellipse(r()*128,r()*128,2+r()*5,1+r()*3,r()*6,0,7);x.fill();}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return t;})();
  const lm=new T.MeshStandardMaterial({map:tx,roughness:.8,bumpMap:tx,bumpScale:1.5});
  /* spiral: stacked tapering discs offset to wind round */
  for(let i=0;i<10;i++){const f=i/9,rr=.25*(1-f)+.05;const m=new T.Mesh(new T.SphereGeometry(rr,18,12),lm);m.scale.set(1,.55,1);add(g,m,Math.sin(i*1.25)*.03*(1-f),top+.45+f*.9,Math.cos(i*1.25)*.03*(1-f));}}
let _hm=null;
function hedgeMat(){if(_hm)return _hm;const c=canvas(128,128),x=c.getContext('2d');x.fillStyle='#2a6a2e';x.fillRect(0,0,128,128);const r=rnd(7);for(let i=0;i<700;i++){x.fillStyle=r()<.5?'rgba(150,215,100,'+(.12+r()*.3)+')':'rgba(0,30,10,'+(.15+r()*.3)+')';x.beginPath();x.ellipse(r()*128,r()*128,2+r()*5,1+r()*3,r()*6,0,7);x.fill();}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);return _hm=new T.MeshStandardMaterial({map:t,roughness:.85,bumpMap:t,bumpScale:2});}
function boxHedge(g){add(g,rbox(.52,.5,.52,.09,hedgeMat()),0,.25,0);}
function trough(g){const pm=new T.MeshStandardMaterial({color:'#f4f1ea',roughness:.4});add(g,new T.Mesh(new T.BoxGeometry(1.7,.4,.42),pm),0,.2,0);add(g,rbox(1.6,.45,.34,.07,hedgeMat()),0,.58,0);}
/* ===== flowers ===== */
function vase(g,col,o){o=o||{};const pts=o.pts||[[0,0],[.045,0],[.07,.03],[.08,.14],[.05,.26],[.032,.32],[.045,.36],[.04,.37]];
  const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),24),new T.MeshStandardMaterial({color:col,roughness:o.rough==null?.15:o.rough,metalness:o.metal||0,transparent:!!o.glass,opacity:o.glass?.45:1,side:T.DoubleSide}));m.castShadow=true;g.add(m);return pts[pts.length-1][1];}
function tulip(g,x,y,z,col,h,lean){const sm=stem(g,[x,y,z],[x+lean,y+h,z],.006,.0045,'#4a8a3a',lean*.3);
  const pm=new T.MeshStandardMaterial({color:col,roughness:.35,side:T.DoubleSide});
  const pts=[[.002,0],[.018,.012],[.03,.04],[.032,.07],[.024,.1],[.012,.105]];const lm=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),12);const tp=new T.Mesh(lm,pm);tp.position.set(x+lean,y+h-.004,z);tp.rotation.z=-lean*.5;g.add(tp);
  const lf=leafGeo(.3,.05,{prof:'blade',curl:.5});}
function rose(g,x,y,z,col,h,lean){stem(g,[x,y,z],[x+lean,y+h,z],.005,.004,'#2f6a30',lean*.4);
  const c=new T.Group();c.position.set(x+lean,y+h,z);g.add(c);const pm=new T.MeshStandardMaterial({color:col,roughness:.45,side:T.DoubleSide});
  for(let i=0;i<5;i++){const r=.012+i*.007,hh=.026+i*.004;const pts=[[.002,0],[r*.8,.004],[r,hh*.5],[r*.9,hh]];const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),9),new T.MeshStandardMaterial({color:shade(col,1.05-i*.05),roughness:.45,side:T.DoubleSide}));m.position.y=-.01+i*.002;m.rotation.y=i*.7;c.add(m);}
  const sw=leafGeo(.045,.02,{prof:'lance',curl:.9});for(let i=0;i<4;i++)leaf(c,sw,mat('#2f6a30',.6),0,-.02,0,i*1.57,1.3,1);}
function sunflower(g,x,y,z,h,lean){stem(g,[x,y,z],[x+lean,y+h,z],.008,.006,'#4a7a2a',lean*.4);const c=new T.Group();c.position.set(x+lean,y+h,z);c.rotation.x=-.5;g.add(c);
  const dm=new T.Mesh(new T.CylinderGeometry(.04,.04,.014,18),new T.MeshStandardMaterial({color:'#4a2c14',roughness:.9}));dm.rotation.x=Math.PI/2;c.add(dm);
  for(let k=0;k<18;k++){const a=k/18*Math.PI*2;const pe=new T.Mesh(leafGeo(.05,.022,{prof:'lance',curl:.2,fold:.1}),new T.MeshStandardMaterial({color:'#f6b81a',roughness:.45,side:T.DoubleSide}));const p=new T.Group();p.rotation.z=a;pe.position.y=.03;pe.rotation.x=0;p.add(pe);c.add(p);}
  const lf=leafGeo(.1,.07,{prof:'oval'});leaf(g,lf,leafMat('#2f6a2a','#5f9a3a'),x+lean*.4,y+h*.5,z,.5,1.0,1);leaf(g,lf,leafMat('#2f6a2a','#5f9a3a'),x+lean*.4,y+h*.35,z,-2.6,1.0,1);}
function bouquetIn(g,kind,topY,cols){const r=rnd(5);const n=kind==='rose'?11:kind==='tulip'?7:9;
  for(let i=0;i<n;i++){const a=i*2.4,rr=.012+r()*.03,x=Math.sin(a)*rr,z=Math.cos(a)*rr,h=.2+r()*.18,lean=Math.sin(a)*(.025+r()*.06);const col=cols[i%cols.length];
    if(kind==='rose')rose(g,x,topY,z,col,h,lean);else tulip(g,x,topY,z,col,h*1.1,lean);}
  const lf=leafGeo(.2,.04,{prof:'blade',curl:.6});for(let i=0;i<5;i++)leaf(g,lf,leafMat('#2f7a35','#5fa048'),0,topY,0,i*1.3,.4,1);}
function pampasVase(g,col){const t=vase(g,'#efe9de',{rough:.55,pts:[[0,0],[.06,0],[.1,.04],[.1,.16],[.05,.3],[.03,.4],[.045,.44]]});
  const r=rnd(3);for(let i=0;i<14;i++){const a=i*2.4+r(),lean=.03+r()*.1,L=.55+r()*.35;const dx=Math.sin(a)*lean,dz=Math.cos(a)*lean;
    stem(g,[0,t-.03,0],[dx,t+L,dz],.003,.002,'#b8a07a');
    /* feathery plume: fan of thin tapering strands */
    const pm=new T.MeshStandardMaterial({color:i%3?'#d9c196':'#ecdcba',roughness:.9,side:T.DoubleSide,transparent:true,opacity:.92});
    for(let k=0;k<7;k++){const q=new T.Mesh(leafGeo(.26+r()*.14,.07,{prof:'lance',curl:.35,fold:.2}),pm);const p=new T.Group();p.position.set(dx,t+L-.12,dz);p.rotation.y=a+k*.9;q.rotation.z=-(.05+r()*.2);p.add(q);g.add(p);}}}
function sunflowerVase(g){const t=vase(g,'#cfe3ee',{glass:1});const r=rnd(9);for(let i=0;i<5;i++){const a=i*1.3;sunflower(g,Math.sin(a)*.015,t-.05,Math.cos(a)*.015,.35+r()*.2,Math.sin(a)*.08);}}
function lavender(g){const t=pot(g,{r:.16,h:.26,col:'#b9a98c',rough:.8,pts:[[0,0],[.11,0],[.15,.02],[.16,.24],[.15,.26]]});const r=rnd(12);
  for(let i=0;i<40;i++){const a=r()*6.28,rr=r()*.12,x=Math.sin(a)*rr,z=Math.cos(a)*rr,h=.3+r()*.25,lean=(r()-.5)*.06;stem(g,[x,t,z],[x+lean,t+h,z],.003,.002,'#6a8a5a');
    for(let k=0;k<7;k++){const m=new T.Mesh(new T.SphereGeometry(.009,6,5),mat(k%2?'#8a5fd0':'#6f45b8',.6));m.scale.y=1.5;add(g,m,x+lean+Math.sin(k*2)*.005,t+h-.01+k*.012,z+Math.cos(k*2)*.005);}}}
function cactus(g){const t=pot(g,{r:.15,h:.24,col:'#c4532d',rough:.8,pts:[[0,0],[.1,0],[.14,.02],[.15,.22],[.14,.24]]});
  const gm=new T.MeshStandardMaterial({color:'#3f8a4f',roughness:.7});const body=new T.Mesh(CapG(.07,.5),gm);add(g,body,0,t+.3,0);
  for(const[x,y,s]of[[.14,.3,1],[-.13,.22,-1]]){const arm=new T.Mesh(CapG(.04,.14),gm);add(g,arm,x,t+y+.1,0);const hz=new T.Mesh(CapG(.035,.08),gm);hz.rotation.z=Math.PI/2;add(g,hz,x/2,t+y,0);}
  const fm=mat('#ff7aa8',.5);add(g,new T.Mesh(new T.SphereGeometry(.03,10,8),fm),0,t+.62,0);}
function fern(g){const t=pot(g,{r:.18,h:.26,col:'#6a4a32',rough:.85,pts:[[0,0],[.12,0],[.16,.02],[.18,.24],[.17,.26]]});const r=rnd(21);
  const m=leafMat('#1f6a2a','#6aa84a',{rough:.5});for(let i=0;i<20;i++){const a=i*2.4,tl=.7+r()*.8;leaf(g,leafGeo(.5+r()*.25,.13,{prof:'lance',curl:1.2,fold:.15}),m,0,t,0,a,tl,1);}}

/* ===== soft seating ===== */
/* a box with rounded edges (radius r), built by pushing a subdivided box's corners onto a sphere */
function rbox(w,h,d,r,m){const g=new T.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position,v=new T.Vector3(),hx=w/2-r,hy=h/2-r,hz=d/2-r;
  for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i));const c=new T.Vector3(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z)));const o=v.clone().sub(c);if(o.length()>1e-6)o.setLength(r);p.setXYZ(i,c.x+o.x,c.y+o.y,c.z+o.z);}
  g.computeVertexNormals();const me=new T.Mesh(g,m);me.castShadow=true;me.receiveShadow=true;return me;}
const _fm={};
OW.clearReal=()=>{[_lt,_lm,_lg,_fm].forEach(o=>{for(const k in o){const v=o[k];try{if(v&&v.dispose)v.dispose();if(v&&v.map&&v.map.dispose)v.map.dispose();}catch(e){}delete o[k];}});};
function fabric(col,o){o=o||{};const k=col+JSON.stringify(o);if(_fm[k])return _fm[k];
  const c=canvas(128,128),x=c.getContext('2d');x.fillStyle=col;x.fillRect(0,0,128,128);const r=rnd(5);
  if(o.leather){for(let i=0;i<700;i++){x.fillStyle='rgba(0,0,0,'+(.03+r()*.05)+')';x.beginPath();x.arc(r()*128,r()*128,.6+r()*1.6,0,7);x.fill();}}
  else if(o.velvet){for(let i=0;i<500;i++){x.fillStyle='rgba(255,255,255,'+(.02+r()*.03)+')';x.fillRect(r()*128,r()*128,1,2);}}
  else{for(let y=0;y<128;y+=2){x.fillStyle='rgba(0,0,0,'+(.035+r()*.03)+')';x.fillRect(0,y,128,1);}for(let xx=0;xx<128;xx+=2){x.fillStyle='rgba(255,255,255,'+(.03+r()*.03)+')';x.fillRect(xx,0,1,128);}if(o.boucle)for(let i=0;i<900;i++){x.fillStyle='rgba('+(r()<.7?'255,255,255':'120,110,100')+','+(.05+r()*.08)+')';x.beginPath();x.arc(r()*128,r()*128,1+r()*1.8,0,7);x.fill();}}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);t.anisotropy=4;
  return _fm[k]=new T.MeshStandardMaterial({map:t,roughness:o.leather?.45:o.velvet?.85:.92,metalness:o.leather?.05:0,bumpMap:o.boucle?t:null,bumpScale:o.boucle?.25:0});}
function legs(g,w,d,col,y,h,o){o=o||{};const m=mat(col||'#4a3222',.45);for(const sx of[-1,1])for(const sz of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(o.top||.03,o.bot||.016,h,10),m);l.castShadow=true;l.position.set(sx*(w/2-.1),h/2,sz*(d/2-.1));l.rotation.z=sx*.06*(o.splay==null?1:o.splay);l.rotation.x=-sz*.06*(o.splay==null?1:o.splay);g.add(l);}}
function buttons(g,pts,c){const m=mat(c||'#2a1a12',.4,.2);pts.forEach(p=>{const b=new T.Mesh(new T.SphereGeometry(.013,8,6),m);b.position.set(p[0],p[1],p[2]);g.add(b);});}
/* generic sofa: width w, with options */
function sofa(w,o){o=o||{};return(g,col)=>{col=col||o.col||'#7a8a6a';const f=fabric(col,o),D=o.d||.92,legH=o.legH==null?.14:o.legH,aw=o.armW||.2,sh=o.seatH||.2,lc=o.leg||'#4a3222';
  if(!o.noLegs)legs(g,w,D,lc,0,legH,{top:.03,bot:.017,splay:o.splay});
  /* plinth */
  add(g,rbox(w-.02,.2,D-.04,.05,f),0,legH+.1,0);
  /* arms */
  const ah=o.armH||.62;for(const s of[-1,1]){const a=rbox(aw,ah-legH,D-.02,o.roll?aw*.48:.05,f);add(g,a,s*(w/2-aw/2),legH+(ah-legH)/2,0);
    if(o.roll){const rl=new T.Mesh(new T.CylinderGeometry(aw*.52,aw*.52,D-.04,16),f);rl.rotation.x=Math.PI/2;add(g,rl,s*(w/2-aw/2),ah-.01,0);}}
  /* back */
  const bh=o.backH||.95,bk=rbox(w-aw*1.1,bh-legH-.1,.22,.07,f);bk.rotation.x=-.09;add(g,bk,0,legH+.1+(bh-legH-.1)/2,-D/2+.14);
  if(o.tuft){const rows=3,cols=Math.max(2,Math.round((w-aw*2)/.2)),pts=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=-(w-aw*2-.2)/2+c*((w-aw*2-.2)/(cols-1))+(r%2?.07:0),y=legH+.3+r*.17;pts.push([x,y,-D/2+.255-r*.0]);}buttons(g,pts,o.btn);
    const tl=mat(shade(col,.7),.9);for(let r=0;r<rows;r++){const ln=new T.Mesh(new T.BoxGeometry(w-aw*2.2,.004,.004),tl);ln.position.set(0,legH+.3+r*.17,-D/2+.255);g.add(ln);}}
  /* seat cushions */
  const n=o.seats||(w>2.3?3:w>1.5?2:1),cw=(w-aw*2-.03)/n;
  for(let i=0;i<n;i++){const c=rbox(cw-.012,sh,D-.28,.065,f);c.scale.y=1.0;add(g,c,-(w-aw*2)/2+cw*(i+.5)+.0,legH+.2+sh/2-.01,.1);
    if(o.piping){const pm=mat(shade(col,.78),.85);const p1=new T.Mesh(new T.CylinderGeometry(.007,.007,cw-.04,6),pm);p1.rotation.z=Math.PI/2;add(g,p1,-(w-aw*2)/2+cw*(i+.5),legH+.2+sh-.01,D/2-.18);}
    /* back cushion */
    if(!o.noBackCush){const b=rbox(cw-.02,.5,.2,.075,f);b.rotation.x=-.2;add(g,b,-(w-aw*2)/2+cw*(i+.5),legH+.2+sh+.22,-D/2+.34);}}
  if(o.pillow){const pl=rbox(.38,.34,.12,.05,fabric(o.pillow));pl.rotation.set(-.2,.25,.1);add(g,pl,-(w/2-aw-.25),legH+.2+sh+.17,-D/2+.52);}
};}
function chair(o){o=o||{};return(g,col)=>{col=col||o.col||'#9a8a7a';const f=fabric(col,o),w=o.w||.9,D=o.d||.9,legH=o.legH==null?.2:o.legH,lc=o.leg||'#4a3222';
  if(o.kind==='swivel'||o.kind==='barrel'){const sw=o.kind==='swivel';
    const pts=sw?[[.001,.2],[.3,.2],[.42,.3],[.5,.5],[.48,.72],[.4,.86],[.36,.88]]:[[.001,.16],[.36,.16],[.44,.3],[.46,.5],[.44,.72],[.41,.78]];
    const sh=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),32,Math.PI*.28,Math.PI*1.44),new T.MeshStandardMaterial({map:f.map,roughness:.92,side:T.DoubleSide,bumpMap:f.bumpMap,bumpScale:f.bumpScale}));add(g,sh,0,0,0);
    const sc=rbox(sw?.74:.7,.2,sw?.7:.66,.09,f);add(g,sc,0,sw?.34:.34,.08);
    if(sw){cy(g,.3,.34,.05,'#2b2b2e',0,.025,0);cy(g,.05,.05,.14,'#444',0,.12,0);const pi=rbox(.36,.32,.14,.07,fabric(o.pillow||'#e8c4b8'));pi.rotation.x=-.25;add(g,pi,0,.58,-.2);}
    else{cy(g,.3,.34,.15,lc,0,.075,0);for(const sx of[-1,1])for(const sz of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.025,.014,.16,8),mat(lc,.4));add(g,l,sx*.26,.08,sz*.22);}}
    return;}
  /* wingback / channel / classic armchair */
  legs(g,w,D,lc,0,legH,{top:.03,bot:.016});
  add(g,rbox(w-.04,.2,D-.06,.05,f),0,legH+.1,0);
  const seat=rbox(w-.34,.2,D-.3,.07,f);add(g,seat,0,legH+.28,.1);
  for(const s of[-1,1]){const a=rbox(.17,.52,D-.06,o.roll?.08:.05,f);add(g,a,s*(w/2-.1),legH+.34,0);}
  const bh=o.backH||1.0;const bk=rbox(w-.04,bh-legH-.12,.2,.08,f);bk.rotation.x=-.1;add(g,bk,0,legH+.1+(bh-legH-.1)/2,-D/2+.12);
  if(o.wing){for(const s of[-1,1]){const wg=rbox(.16,.5,.46,.05,f);wg.rotation.y=s*-.22;add(g,wg,s*(w/2-.1),legH+.62+.14,-D/2+.3);}
    buttons(g,[[-.18,.9,-D/2+.234],[0,.9,-D/2+.234],[.18,.9,-D/2+.234],[-.09,.78,-D/2+.234],[.09,.78,-D/2+.234],[-.18,.66,-D/2+.234],[0,.66,-D/2+.234],[.18,.66,-D/2+.234]].map(p=>[p[0],p[1],p[2]]),o.btn);}
  if(o.scallop){for(let i=-5;i<=5;i++){const L=bh-legH-.5,r=new T.Mesh(new T.CylinderGeometry(.022,.022,L,8),f);r.position.set(i*.065,legH+.42+L/2,-D/2+.225);g.add(r);}
    const cap=new T.Mesh(new T.CylinderGeometry(.4,.4,.2,24,1,false,Math.PI*.1,Math.PI*.8),f);cap.rotation.x=Math.PI/2;cap.rotation.z=Math.PI/2;}
  const cu=rbox(w-.38,.14,D-.4,.06,f);add(g,cu,0,legH+.42,.12);};}
function chaise(g,col){col=col||'#1f6a52';const f=fabric(col,{velvet:1});legs(g,1.9,.82,'#7a5a2a',0,.14,{top:.025,bot:.015});
  add(g,rbox(1.88,.2,.8,.05,f),0,.24,0);add(g,rbox(1.0,.2,.78,.07,f),.4,.44,.0);add(g,rbox(.9,.18,.78,.07,f),-.45,.42,.0);
  const bk=rbox(.95,.5,.22,.08,f);bk.rotation.x=-.2;add(g,bk,-.4,.68,-.28);const ar=rbox(.2,.5,.8,.09,f);add(g,ar,-.9,.45,0);const hd=rbox(.22,.42,.7,.09,f);hd.rotation.z=-.15;add(g,hd,.9,.52,0);
  const hd2=rbox(.3,.3,.7,.14,f);add(g,hd2,.82,.5,0);}

/* ===== register: replace the old ones and add the new ones ===== */
const put=(id,fn,extra)=>{const d=OW.FURN.find(f=>f.id===id);if(d){d.fn=fn;if(extra)Object.assign(d,extra);}};
const reg=(id,cat,name,w,d,h,fn,o)=>{if(OW.FURN.find(f=>f.id===id))return;OW.FURN.push(Object.assign({id,cat,name,w,d,h,fn,tag:cat==='plants'?'Plants':'Seating'},o||{}));};
put('plant',(g,c)=>fiddleFig(g,'#f2efe8'),{name:'Fiddle-leaf fig',w:.6,d:.6,h:1.6,col:null});
put('sofa',sofa(2.0,{piping:1,pillow:'#e8d2a8'}),{col:'#7a8a6a'});
put('armchair',chair({w:.9,roll:1,piping:1}),{col:'#8a6a5a'});
/* plants for the Chat and paint spaces: same realistic builders, scaled for the room */
const spaceKinds={bush:g=>fiddleFig(g,'#f2efe8'),tulip:g=>{const t=vase(g,'#e9f2f6',{glass:1});bouquetIn(g,'tulip',t-.06,['#e63946','#ffd23f','#ff7aa8','#fff']);g.scale.setScalar(1.9);},
  sunflower:g=>{sunflowerVase(g);g.scale.setScalar(1.7);},rose:g=>{const t=vase(g,'#e9f2f6',{glass:1});bouquetIn(g,'rose',t-.06,['#b11226','#d4213d','#e63946']);g.scale.setScalar(1.9);},
  cactus:g=>{cactus(g);g.scale.setScalar(1.3);},fern:g=>{fern(g);g.scale.setScalar(1.2);},lavender:g=>{lavender(g);g.scale.setScalar(1.2);}};
OW.REAL={spaceKind:(k,g)=>{const f=spaceKinds[k]||spaceKinds.bush;f(g);return g;},fiddleFig,monstera,snake,peaceLily,zz,bananaPalm,bird,topiary,lavender,cactus,fern,sunflowerVase,pampasVase,bouquetIn,vase,rbox};
const potted=(fn)=>(g,col)=>fn(g,col);
reg('fiddle_fig','plants','Grand fiddle-leaf fig',.6,.6,1.7,potted(fiddleFig),{col:'#f2efe8'});
reg('monstera','plants','Big monstera',.8,.8,1.1,potted(monstera),{col:'#c9a98a'});
reg('snake_plant','plants','Tall snake plant',.45,.45,1.2,potted(snake),{col:'#f2efe8'});
reg('peace_lily','plants','Peace lily',.55,.55,.85,potted(peaceLily),{col:'#f2efe8'});
reg('zz_plant','plants','ZZ plant',.6,.6,.95,potted(zz),{col:'#f2efe8'});
reg('banana_palm','plants','Tall banana palm',1.1,1.1,2.1,potted(bananaPalm),{col:'#f2efe8'});
reg('bird_paradise','plants','Bird of paradise',1.0,1.0,1.9,potted(bird),{col:'#f2efe8'});
reg('topiary','plants','Spiral topiary',.5,.5,1.4,potted(topiary),{col:'#f2efe8'});
reg('box_hedge','plants','Clipped box hedge',.55,.55,.55,boxHedge);
reg('trough_planter','plants','Ivory trough planter',1.7,.45,.85,trough);
reg('fern','plants','Boston fern',.7,.7,.7,fern);
reg('lavender','plants','Lavender pot',.5,.5,.7,lavender);
reg('cactus','plants','Cactus',.4,.4,.9,cactus);
const tabletop=(fn,h)=>(g)=>fn(g);
reg('pampas_vase','plants','Pampas grass vase',.4,.4,1.2,pampasVase,{col:null});
reg('tulip_vase','plants','Tulips in a vase',.3,.3,.65,(g)=>{const t=vase(g,'#e9f2f6',{glass:1});bouquetIn(g,'tulip',t-.06,['#e63946','#ffd23f','#ff7aa8','#fff']);},{surface:true});
reg('rose_vase','plants','12 roses in a vase',.3,.3,.7,(g)=>{const t=vase(g,'#e9f2f6',{glass:1});bouquetIn(g,'rose',t-.06,['#b11226','#d4213d','#e63946']);},{surface:true});
reg('sunflower_vase','plants','Sunflower jar',.35,.35,.8,sunflowerVase,{surface:true});
if(!OW.CATS.some(c=>c[0]==='plants'))OW.CATS.splice(4,0,['plants','Plants & flowers']);
reg('sofa_velvet','living','Velvet sofa',2.0,.95,.95,sofa(2.0,{velvet:1,piping:1,pillow:'#e8c27a'}),{col:'#1f6a52'});
reg('sofa_family','living','3-seater family sofa',2.6,.95,.95,sofa(2.6,{piping:1,pillow:'#f0e6d6',seats:3}),{col:'#c98a4a'});
reg('sofa_leather','living','Italian leather sofa',2.2,.95,.9,sofa(2.2,{leather:1,tuft:0,noBackCush:0,legH:.12,leg:'#2a2a2a'}),{col:'#1c1c1e'});
reg('sofa_chesterfield','living','Chesterfield sofa',2.1,.95,.85,sofa(2.1,{leather:1,tuft:1,roll:1,armH:.7,backH:.78,noBackCush:1,legH:.1,seats:2}),{col:'#7a1520'});
reg('chaise','living','Chaise longue',1.9,.85,.8,chaise,{col:'#1f6a52'});
reg('chair_wingback','living','Wingback velvet chair',.85,.85,1.15,chair({wing:1,velvet:1,backH:1.1,btn:'#d8b45c',w:.85}),{col:'#1f3a8a'});
reg('chair_boucle','living','Bouclé lounge chair',.9,.9,.95,chair({boucle:1,roll:1,w:.9,backH:.9}),{col:'#d8d4cc'});
reg('chair_barrel','living','Barrel lounge chair',.9,.9,.85,chair({kind:'barrel',velvet:1}),{col:'#d6612e'});
reg('chair_swivel','living','Swivel round chair',.9,.9,.85,chair({kind:'swivel',boucle:1,pillow:'#e8c4b8'}),{col:'#f0b8c4'});
reg('chair_channel','living','Channel-tufted accent chair',.85,.85,1.0,chair({scallop:1,velvet:1,backH:.95,w:.85}),{col:'#1f7a52'});
})();
