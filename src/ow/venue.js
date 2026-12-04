/* ---------- OWVenue: the Art Arena hall (3D). Pure rendering: it knows nothing about payments or the database. ----------
   const v=OWVenue.create(host,{title,judges:[{name,title}],sponsors:[{name,url}],getHud:()=>({line1,line2,clock})})
   v.cam('main'|'judges'|'painters')   v.easel(i,{name,draw(ctx,w,h)})   v.clearEasel(i)   v.touchEasel(i)   v.destroy()   */
const OWVenue=(()=>{
const T=()=>window.THREE;
const GOLD=0xd4af37,NAVY=0x07122b,INK=0x05070d;
const CAMS={main:{p:[0,5.2,15],t:[0,3,-9]},judges:{p:[-5.6,2.1,-7],t:[-11,1.7,-7]},painters:{p:[0,2.3,-3.5],t:[0,2.3,-10]},awards:{p:[0,3.0,-1.2],t:[0,2.5,-9]}};
const EASEL_X=[-6.4,-3.2,0,3.2,6.4],EASEL_Z=-10.2;

function supported(){try{if(!T())return false;const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c){const t=new (T().CanvasTexture)(c);t.encoding=T().sRGBEncoding;t.anisotropy=4;return t;}
function wrap(ctx,text,x,y,mw,lh,max){const w=String(text||'').split(' ');let l='',n=0;for(const k of w){const t=l?l+' '+k:k;if(ctx.measureText(t).width>mw&&l){ctx.fillText(l,x,y+n*lh);l=k;n++;if(n>=max)return;}else l=t;}if(l)ctx.fillText(l,x,y+n*lh);}

function create(host,o){
  const THREE=T();o=o||{};
  const touch=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  const mob=false;
  const low=touch||(navigator.hardwareConcurrency||4)<=4;/* touch phones: no shadows or antialiasing, three key lights; the rest of the lights are glow only */
  const canvas=document.createElement('canvas');canvas.className='arena-canvas';
  const r=new THREE.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
  const baseDpr=touch?1:Math.min(devicePixelRatio||1,low?1.5:1.75);let curDpr=baseDpr;r.setPixelRatio(baseDpr);const setDpr=v=>{if(Math.abs(v-curDpr)<.01)return;curDpr=v;r.setPixelRatio(v);r.setSize(host.clientWidth||300,host.clientHeight||300,false);};r.outputEncoding=THREE.sRGBEncoding;
  r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.0;if(!low){r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;}
  const scene=new THREE.Scene();scene.background=new THREE.Color(INK);scene.fog=new THREE.Fog(INK,26,60);
  const cam=new THREE.PerspectiveCamera(55,1,.1,90);
  host.appendChild(canvas);
  const M=(c,rough,met,em)=>new THREE.MeshStandardMaterial({color:c,roughness:rough==null?.6:rough,metalness:met||0,emissive:em||0x000000,envMapIntensity:.28});
  try{const es=new THREE.Scene(),pm=new THREE.PMREMGenerator(r),pn=(w,h,x,y,z,c,rx)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);if(rx)m.rotation.x=rx;es.add(m);};
    es.background=new THREE.Color(0x05070d);pn(30,6,0,12,-6,0xfff0d0,Math.PI/2);pn(12,5,-14,6,-6,0x9bb6ff);pn(12,5,14,6,-6,0xffd9a0);pn(20,4,0,5,-16,0xaac4ff);pn(8,3,0,4,16,0x886644);
    scene.environment=pm.fromScene(es,0,.1,100).texture;pm.dispose();}catch(e){}
  const disposables=[];const keep=x=>{disposables.push(x);return x;};
  /* OpenWalls avatars (the same rigged characters as the rooms) for painters, judges and winners. Falls back to a simple figure if they cannot load. */
  const avs=[];
  const defCfg=seed=>{try{let n=0;String(seed||'x').split('').forEach(c=>{n=(n*31+c.charCodeAt(0))|0;});return OWA.def(n&1?'m':'f');}catch(e){return null;}};
  function avatarAt(cfg,seed,pose,seat){
    try{if(!window.OWA||!OWA.build)return null;const av=OWA.build(cfg?OWA.migrate(cfg):defCfg(seed));if(seat!=null)av.seatTop=seat;av.setPose(pose||'stand');avs.push(av);av.ready&&av.ready.catch&&av.ready.catch(()=>{});return av;}catch(e){return null;}}
  function dropAv(av){if(!av)return;const i=avs.indexOf(av);if(i>=0)avs.splice(i,1);try{av.group.parent&&av.group.parent.remove(av.group);av.dispose();}catch(e){}}
  const box=(w,h,d,m,x,y,z,par)=>{const b=new THREE.Mesh(keep(new THREE.BoxGeometry(w,h,d)),m);b.position.set(x,y,z);(par||scene).add(b);return b;};

  /* ----- hall shell ----- */
  const mFloor=M(0x05070f,.3,.4),mWall=M(NAVY,.8,.1),mGold=M(GOLD,.3,.9,0x2a2008),mDark=M(0x0c0f18,.5,.4);
  box(44,.2,40,mFloor,0,-.1,-4);
  box(44,14,.4,mWall,0,7,-17);box(.4,14,40,mWall,-18,7,-4);box(.4,14,40,mWall,18,7,-4);box(44,.3,40,M(0x04060c,.9),0,14,-4);
  [-17.7,17.7].forEach(x=>{box(.1,.18,40,mGold,x,.4,-4);box(.1,.18,40,mGold,x,8.5,-4);});
  box(44,.18,.1,mGold,0,.4,-16.8);box(44,.18,.1,mGold,0,8.5,-16.8);

  /* ----- audience seating: raised rows of real seats viewers can sit in ----- */
  const ROWS=5,COLS=14,seatN=ROWS*COLS,seatPos=[];
  for(let row=0;row<ROWS;row++){const top=.22+row*.12;box(19,top,1.3,M(0x0a0e1a,.7,.2),0,top/2,6+row*1.5);box(19.1,.04,.05,mGold,0,top,5.35+row*1.5);
    for(let i=0;i<COLS;i++)seatPos.push({x:(i-(COLS-1)/2)*1.25,y:top,z:6+row*1.5,row,i});}
  const seatMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6,metalness:.1,envMapIntensity:.3});
  const seats=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(.8,.18,.78)),seatMat,seatN),backs=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(.8,.62,.1)),seatMat,seatN);
  const SEAT_FREE=new THREE.Color(0x1b2a55),SEAT_TAKEN=new THREE.Color(0x5a4a1a),SEAT_ME=new THREE.Color(0xd4af37);
  {const mt=new THREE.Matrix4();seatPos.forEach((q,k)=>{mt.makeTranslation(q.x,q.y+.2,q.z);seats.setMatrixAt(k,mt);mt.makeTranslation(q.x,q.y+.55,q.z+.4);backs.setMatrixAt(k,mt);seats.setColorAt(k,SEAT_FREE);backs.setColorAt(k,SEAT_FREE);});}
  scene.add(seats,backs);
  const taken=new Set();let mySeat=-1,myAv=null,viewerG=new THREE.Group();scene.add(viewerG);
  function paintSeats(){seatPos.forEach((q,k)=>{const c=k===mySeat?SEAT_ME:taken.has(k)?SEAT_TAKEN:SEAT_FREE;seats.setColorAt(k,c);backs.setColorAt(k,c);});seats.instanceColor.needsUpdate=true;backs.instanceColor.needsUpdate=true;}
  paintSeats();

  /* ----- stage ----- */
  box(20,.7,9,M(0x0a0e1a,.35,.5),0,.35,-11.5);box(20.2,.1,.1,mGold,0,.72,-7);box(20.2,.1,9.2,M(GOLD,.4,.8,0x1a1405),0,.04,-11.5).scale.y=.4;
  /* polished black stage: glossy, with faint gold seams between large tiles */
  const tileC=cvs(512,512),tg=tileC.getContext('2d');tg.fillStyle='#07090f';tg.fillRect(0,0,512,512);
  const tgr=tg.createLinearGradient(0,0,512,512);tgr.addColorStop(0,'rgba(60,80,140,.18)');tgr.addColorStop(.5,'rgba(0,0,0,0)');tgr.addColorStop(1,'rgba(60,80,140,.12)');tg.fillStyle=tgr;tg.fillRect(0,0,512,512);
  tg.strokeStyle='rgba(212,175,55,.35)';tg.lineWidth=3;tg.strokeRect(1.5,1.5,509,509);
  const tileT=tex(tileC);tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping;tileT.repeat.set(8,4);
  const stageTop=box(19.6,.04,8.6,new THREE.MeshStandardMaterial({map:tileT,color:0x4a5468,roughness:.18,metalness:.4,envMapIntensity:.55}),0,.72,-11.5);stageTop.receiveShadow=true;
  box(20.2,.07,.07,M(0x66ccff,.3,0,0x66ccff),0,.62,-7.02).material.emissiveIntensity=1.2;
  [0,1,2].forEach(n=>box(4.4-n*.5,.2,.5,M(0x0a0e1a,.35,.5),0,.1+n*.2,-6.55+n*.28*-1));
  /* soft contact shadow used under easels, stools, tables and chairs */
  const shC=cvs(128,128),sg2=shC.getContext('2d'),sgr=sg2.createRadialGradient(64,64,4,64,64,62);sgr.addColorStop(0,'rgba(0,0,0,.6)');sgr.addColorStop(1,'rgba(0,0,0,0)');sg2.fillStyle=sgr;sg2.fillRect(0,0,128,128);
  const shT=new THREE.CanvasTexture(shC),shM=new THREE.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,toneMapped:false});
  const blob=(w,d,x,y,z,par)=>{const m=new THREE.Mesh(keep(new THREE.PlaneGeometry(w,d)),shM);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);(par||scene).add(m);return m;};

  /* ----- LED screens ----- */
  const hudC=cvs(1024,448),hudT=tex(hudC);
  const led=(w,h,x,y,z,map)=>{const m=new THREE.Mesh(keep(new THREE.PlaneGeometry(w,h)),new THREE.MeshBasicMaterial({map,toneMapped:false}));m.position.set(x,y,z);scene.add(m);box(w+.3,h+.3,.15,mGold,x,y,z-.1);return m;};
  led(11,4.8,0,6,-16.5,hudT);
  const sideC=cvs(256,448),sideT=tex(sideC);led(2.6,4.8,-8.6,6,-16.5,sideT);led(2.6,4.8,8.6,6,-16.5,sideT);
  function drawHud(){
    const d=o.getHud?o.getHud():{};const c=hudC.getContext('2d');
    const g=c.createLinearGradient(0,0,1024,448);g.addColorStop(0,'#08153a');g.addColorStop(1,'#14082e');c.fillStyle=g;c.fillRect(0,0,1024,448);
    c.strokeStyle='#d4af37';c.lineWidth=6;c.strokeRect(14,14,996,420);
    c.textAlign='center';c.fillStyle='#d4af37';c.font='700 34px Georgia,serif';c.fillText('OPENWALLS ART ARENA',512,78);
    c.fillStyle='#fff';c.font='700 62px Georgia,serif';c.fillText(String(d.title||o.title||'').slice(0,28),512,170);
    c.fillStyle='#8fb0ff';c.font='600 38px system-ui,sans-serif';c.fillText(d.line1||'',512,235);
    c.fillStyle='#ffe08a';c.font='700 120px ui-monospace,Menlo,monospace';c.fillText(d.clock||'',512,370);
    hudT.needsUpdate=true;
    const s=sideC.getContext('2d');s.fillStyle='#08153a';s.fillRect(0,0,256,448);s.strokeStyle='#d4af37';s.lineWidth=5;s.strokeRect(8,8,240,432);
    s.fillStyle='#d4af37';s.textAlign='center';s.font='700 30px Georgia,serif';s.fillText('LIVE',128,70);s.fillStyle='#fff';s.font='600 24px system-ui';wrap(s,d.line2||'',128,130,210,32,6);sideT.needsUpdate=true;
  }

  /* ----- light rig: real spotlights on a truss. Each fixture is a lamp with a lit lens and a real SpotLight; a faint haze cone shows the beam. ----- */
  scene.add(new THREE.HemisphereLight(0x8fa8ff,0x120a1e,mob?.34:.22));
  box(24,.25,.25,mDark,0,10.5,-11);box(24,.25,.25,mDark,0,10.5,-6);[-12,-6,0,6,12].forEach(x=>box(.2,.2,5.2,mDark,x,10.5,-8.5));
  [-9,0,9].forEach(x=>{const ring=new THREE.Mesh(keep(new THREE.TorusGeometry(1.2,.05,8,32)),mDark);ring.position.set(x,9.4,-8.5);ring.rotation.x=Math.PI/2;scene.add(ring);});
  const beams=[],rigLights=[],lampMat=M(0x16181f,.35,.7),yokeMat=M(0x2a2d38,.4,.7);
  function fixture(pos,target,col,inten,ang,opt){
    opt=opt||{};
    const sl=new THREE.SpotLight(col,inten,opt.dist||34,ang,opt.pen==null?.55:opt.pen,1.4);sl.position.set(...pos);sl.target.position.set(...target);if(!opt.fake)scene.add(sl,sl.target);
    if(opt.shadow&&!low){sl.castShadow=true;sl.shadow.mapSize.set(1024,1024);sl.shadow.bias=-.0004;sl.shadow.camera.near=4;sl.shadow.camera.far=30;}
    const g=new THREE.Group();g.position.set(...pos);g.lookAt(new THREE.Vector3(...target));scene.add(g);
    const body=new THREE.CylinderGeometry(.2,.3,.62,18);body.rotateX(Math.PI/2);g.add(new THREE.Mesh(keep(body),lampMat));
    const lens=new THREE.Mesh(keep(new THREE.CircleGeometry(.26,20)),new THREE.MeshBasicMaterial({color:col,toneMapped:false}));lens.position.z=.32;g.add(lens);
    const fin=new THREE.Mesh(keep(new THREE.CylinderGeometry(.32,.32,.1,18)),yokeMat);fin.rotation.x=Math.PI/2;fin.position.z=-.34;g.add(fin);
    const yk=new THREE.Mesh(keep(new THREE.BoxGeometry(.06,.5,.06)),yokeMat);yk.position.set(0,.35,0);g.add(yk);
    const Ld=new THREE.Vector3(...pos).distanceTo(new THREE.Vector3(...target)),cg=new THREE.ConeGeometry(Ld*Math.tan(ang),Ld,24,1,true);cg.translate(0,-Ld/2,0);cg.rotateX(-Math.PI/2);
    const cone=new THREE.Mesh(keep(cg),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.02,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));if(!mob){g.add(cone);beams.push(cone);}rigLights.push({sl,base:target.slice(),ph:Math.random()*6});
    return sl;}
  const EZ=EASEL_Z;
  /* key lights on every easel (fewer on phones) */
  EASEL_X.forEach((x,i)=>{if(mob?(i!==1&&i!==3):(low&&i%2))return;fixture([x*.8,10.1,-5.2],[x,1.9,EZ],0xfff1d8,mob?2.3:(low?1.9:1.7),mob?.42:(low?.34:.26),{shadow:!low&&(i===1||i===3),pen:.5}).userData.ei=i;});
  /* coloured washes on the stage floor and back wall */
  [[-8.5,0x4a7dff],[-2.8,0xff4fa3],[2.8,0xffb347],[8.5,0x35d6c2]].forEach(([x,c],i)=>{fixture([x,10.1,-12.4],[x*.8,.8,-13.2],c,1.0,.4,{pen:.8,fake:low});});
  /* judges' desk and sponsor wall */
  fixture([-5.5,9.2,-3.5],[-10.4,1.5,-8.2],0xffe2a8,1.6,.36,{shadow:true});
  fixture([-5.5,9.2,-10.5],[-10.4,1.5,-5.8],0xffe2a8,1.3,.36,{fake:low});
  fixture([-9.5,9.6,-7],[-17.4,4.4,-7],0xcfe0ff,1.3,.5,{pen:.8,fake:low});

  /* ----- sponsor backdrop (behind the judges) ----- */
  const spC=cvs(1536,768),spT=tex(spC);
  const bd=new THREE.Mesh(keep(new THREE.PlaneGeometry(16,8)),new THREE.MeshBasicMaterial({map:spT}));bd.position.set(-17.6,4.6,-7);bd.rotation.y=Math.PI/2;scene.add(bd);
  box(.2,8.3,16.3,mGold,-17.75,4.6,-7);
  /* header on the wall: presenter line only. Sponsors hang as framed posters, placed by the admin. */
  function drawSponsors(){
    const c=spC.getContext('2d');const g=c.createLinearGradient(0,0,1536,768);g.addColorStop(0,'#0a1a4a');g.addColorStop(1,'#050c26');c.fillStyle=g;c.fillRect(0,0,1536,768);
    c.fillStyle='#d4af37';c.textAlign='center';c.font='700 54px Georgia,serif';c.fillText(o.presenter?('PRESENTED BY '+String(o.presenter).toUpperCase()).slice(0,34):'OFFICIAL PARTNERS',768,100);
    spT.needsUpdate=true;
  }
  drawSponsors();
  const posterG=new THREE.Group();scene.add(posterG);
  const WALL={x:-17.5,z:-7,w:16,h:8,y0:.6};
  /* default layout when the admin hasn't placed a poster yet: a tidy row/grid under the header */
  const autoPos=(i,n)=>{const cols=Math.min(n,4),row=Math.floor(i/cols),inRow=Math.min(cols,n-row*cols);const col=i%cols;return{px:(col+.5)/inRow*(1)||.5,py:n>cols?(row?.3:.65):.5};};
  function setSponsors(list){
    while(posterG.children.length){const g=posterG.children.pop();g.traverse(m=>{if(m.material){if(m.material.map)m.material.map.dispose();m.material.dispose();}if(m.geometry)m.geometry.dispose();});}
    list=list||[];
    list.forEach((sp,i)=>{
      const ap=autoPos(i,list.length),px=sp.px==null?ap.px:sp.px,py=sp.py==null?ap.py:sp.py;
      const wm=Math.max(.8,Math.min(8,+sp.wm||3)),asp=sp.aspect>0?sp.aspect:1.3;const hm=wm/asp;
      const g=new THREE.Group();g.position.set(WALL.x+.12,WALL.y0+py*WALL.h,WALL.z-(px-.5)*WALL.w);g.rotation.y=Math.PI/2;
      const fc=new THREE.Color(/^#[0-9a-f]{6}$/i.test(sp.frame||'')?sp.frame:'#d4af37');
      const fm=new THREE.Mesh(new THREE.BoxGeometry(wm+.36,hm+.36,.12),new THREE.MeshStandardMaterial({color:fc,roughness:.5,metalness:.15,emissive:fc,emissiveIntensity:.6}));g.add(fm);
      const pm=new THREE.MeshBasicMaterial({color:0x15204a});
      const pic=new THREE.Mesh(new THREE.PlaneGeometry(wm,hm),pm);pic.position.z=.07;g.add(pic);
      if(!sp.url){const c2=cvs(512,Math.max(64,Math.round(512/asp)));const x=c2.getContext('2d');x.fillStyle='#15204a';x.fillRect(0,0,c2.width,c2.height);x.fillStyle='#fff';x.textAlign='center';x.font='700 48px Georgia,serif';x.fillText((sp.name||'YOUR BRAND HERE').slice(0,18),c2.width/2,c2.height/2+16);pm.map=tex(c2);pm.color.set(0xffffff);}
      else{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(!alive)return;const t2=new THREE.Texture(im);t2.encoding=THREE.sRGBEncoding;t2.anisotropy=2;t2.needsUpdate=true;pm.map=t2;pm.color.set(0xffffff);pm.needsUpdate=true;};im.src=sp.url;}
      posterG.add(g);
    });
  }
  setSponsors(o.sponsors||[]);

  /* ----- judges' counter: a curved desk with four judges ----- */
  const CC=[0,0,-7],R=11,A0=Math.PI-.52,A1=Math.PI+.52;
  const polar=(a,rad)=>[CC[0]+Math.cos(a)*rad,CC[2]+Math.sin(a)*rad];
  const SEG=18;
  const mTop=new THREE.MeshStandardMaterial({color:0x120d0a,roughness:.18,metalness:.25,envMapIntensity:1}),mPanel=new THREE.MeshStandardMaterial({color:0x0b1230,roughness:.35,metalness:.35,envMapIntensity:.9}),mLed=M(0x4aa8ff,.3,0,0x4aa8ff);mLed.emissiveIntensity=1.3;
  for(let i=0;i<SEG;i++){const a=A0+(A1-A0)*(i+.5)/SEG,len=(A1-A0)*R/SEG+.05,[x,z]=polar(a,R);
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2-a; /* local +x runs along the arc */
    scene.add(g);box(.8,1.05,len,mPanel,0,.52,0,g);box(.95,.07,len,mTop,0,1.09,0,g);box(.87,.025,len,mGold,0,1.05,0,g);box(.02,.5,len-.04,mGold,-.405,.55,0,g);box(.06,.05,len,mLed,-.4,.07,0,g);}
  /* sign above the counter */
  {const sc=cvs(512,96),q=sc.getContext('2d');q.fillStyle='#0b1230';q.fillRect(0,0,512,96);q.strokeStyle='#d4af37';q.lineWidth=5;q.strokeRect(4,4,504,88);q.fillStyle='#d4af37';q.textAlign='center';q.font='700 50px Georgia,serif';q.fillText('THE JUDGES',256,66);
   const sm=new THREE.Mesh(keep(new THREE.PlaneGeometry(3,.56)),new THREE.MeshBasicMaterial({map:tex(sc),toneMapped:false}));sm.position.set(-12.9,2.9,-7);sm.rotation.y=Math.PI/2;scene.add(sm);}
  const bodyCols=[0x1a2340,0x3a1a3a,0x14283a,0x2a2118],skin=[0x8d5a3b,0xc68b60,0x5a3a26,0xe0b48a],hairC=[0x0a0a0a,0x1a0f08,0x050505,0x3a2a1a],names=(o.judges||[]);
  const faceTex=sk=>{const c=cvs(512,256),q=c.getContext('2d'),css='#'+sk.toString(16).padStart(6,'0');q.fillStyle=css;q.fillRect(0,0,512,256);
    q.fillStyle='rgba(0,0,0,.12)';q.beginPath();q.ellipse(128,150,10,18,0,0,7);q.fill();
    q.fillStyle='#f6f2ea';[108,148].forEach(x=>{q.beginPath();q.ellipse(x,118,12,7,0,0,7);q.fill();});q.fillStyle='#2a1a10';[108,148].forEach(x=>{q.beginPath();q.arc(x+1,118,5,0,7);q.fill();});
    q.strokeStyle='#150d08';q.lineWidth=4;q.lineCap='round';[108,148].forEach(x=>{q.beginPath();q.moveTo(x-13,100);q.quadraticCurveTo(x,94,x+13,100);q.stroke();});
    q.strokeStyle='rgba(60,25,15,.8)';q.lineWidth=4;q.beginPath();q.moveTo(114,170);q.quadraticCurveTo(128,178,142,170);q.stroke();return tex(c);};
  const jMats=[];
  for(let j=0;j<4;j++){const a=A0+(A1-A0)*(j+.5)/4,[bx,bz]=polar(a,R+.95),[cx,cz]=polar(a,R-.05),jg=names[j]||{name:'Judge '+(j+1),title:'Judge'};
    const g=new THREE.Group();g.position.set(bx,0,bz);g.rotation.y=Math.atan2(CC[0]-bx,CC[2]-bz);scene.add(g); /* local +z faces the stage */
    const suit=M(bodyCols[j],.6,.05),skinM=new THREE.MeshStandardMaterial({color:0xffffff,map:faceTex(skin[j]),roughness:.55}),plainSkin=M(skin[j],.55);
    /* chair */
    box(.7,.1,.62,M(0x15161c,.5,.2),0,.58,-.05,g);box(.7,.95,.1,M(0x15161c,.5,.2),0,1.02,-.4,g);
    const post=new THREE.Mesh(keep(new THREE.CylinderGeometry(.04,.04,.55,10)),M(0xaaaaaa,.25,.9));post.position.set(0,.3,-.05);g.add(post);
    const base=new THREE.Mesh(keep(new THREE.CylinderGeometry(.34,.34,.04,18)),M(0xaaaaaa,.25,.9));base.position.set(0,.03,-.05);g.add(base);blob(1.3,1.3,0,.012,-.05,g);
    const bodyG=new THREE.Group();g.add(bodyG);
    /* body: torso, shoulders, arms resting on the counter, neck, head with a face */
    const torso=new THREE.Mesh(keep(new THREE.CylinderGeometry(.27,.33,.78,20)),suit);torso.scale.z=.62;torso.position.set(0,1.15,0);bodyG.add(torso);
    const sh=new THREE.Mesh(keep(new THREE.SphereGeometry(.33,20,12)),suit);sh.scale.set(1.05,.34,.62);sh.position.set(0,1.5,0);bodyG.add(sh);
    [-1,1].forEach(s=>{const arm=new THREE.Mesh(keep(new THREE.CylinderGeometry(.07,.065,.72,12)),suit);arm.position.set(s*.34,1.28,.3);arm.rotation.x=1.15;bodyG.add(arm);
      const hand=new THREE.Mesh(keep(new THREE.SphereGeometry(.07,12,10)),plainSkin);hand.position.set(s*.34,1.14,.64);bodyG.add(hand);});
    const shirt=box(.2,.5,.04,M(0xf4f4f6,.6),0,1.22,.18,bodyG);
    if(j%2===0)box(.05,.42,.02,M(0xd4af37,.4,.6),0,1.2,.205,bodyG);else box(.16,.05,.03,M(0xaa2233,.5),0,1.46,.2,bodyG);
    const neck=new THREE.Mesh(keep(new THREE.CylinderGeometry(.07,.08,.12,12)),plainSkin);neck.position.set(0,1.6,0);bodyG.add(neck);
    const head=new THREE.Mesh(keep(new THREE.SphereGeometry(.24,28,20)),skinM);head.scale.set(.92,1.1,1);head.position.set(0,1.82,0);bodyG.add(head);
    [-1,1].forEach(s=>{const ear=new THREE.Mesh(keep(new THREE.SphereGeometry(.045,10,8)),plainSkin);ear.scale.z=.5;ear.position.set(s*.22,1.82,0);bodyG.add(ear);});
    const hair=new THREE.Mesh(keep(new THREE.SphereGeometry(.255,24,12,0,Math.PI*2,0,Math.PI*.52)),M(hairC[j],.85));hair.scale.set(.95,1.12,1.04);hair.position.set(0,1.85,-.03);bodyG.add(hair);
    if(j===1){const bun=new THREE.Mesh(keep(new THREE.SphereGeometry(.1,12,10)),M(hairC[j],.85));bun.position.set(0,2.08,-.12);bodyG.add(bun);}
    const jav=avatarAt(jg.avatar,jg.id||jg.name,'sit',.63);if(jav){bodyG.visible=false;jav.group.position.set(0,0,0);g.add(jav.group);}
    g.traverse(m=>{if(m.isMesh&&!low)m.castShadow=true;});
    /* desk items sit on the counter, in front of the judge */
    const it=new THREE.Group();it.position.set(cx,1.125,cz);it.rotation.y=g.rotation.y;scene.add(it);
    const np=cvs(512,128),c=np.getContext('2d');c.fillStyle='#0b1230';c.fillRect(0,0,512,128);c.strokeStyle='#d4af37';c.lineWidth=5;c.strokeRect(4,4,504,120);c.textAlign='center';c.fillStyle='#ffe08a';c.font='700 46px Georgia,serif';c.fillText(String(jg.name).slice(0,16),256,62);c.fillStyle='#9fb4e8';c.font='600 26px system-ui';c.fillText(String(jg.title||'Judge').slice(0,28),256,104);
    const plate=new THREE.Mesh(keep(new THREE.PlaneGeometry(.7,.175)),new THREE.MeshBasicMaterial({map:tex(np),toneMapped:false}));plate.position.set(0,.1,-.14);plate.rotation.x=-.25;plate.rotation.y=Math.PI;it.add(plate);
    const plateBase=box(.72,.02,.12,mGold,0,.01,-.14,it);
    const mic=new THREE.Mesh(keep(new THREE.CylinderGeometry(.012,.012,.32,8)),M(0x999999,.3,.9));mic.position.set(-.38,.16,.12);it.add(mic);
    const mh=new THREE.Mesh(keep(new THREE.SphereGeometry(.04,12,10)),M(0x222222,.4,.6));mh.position.set(-.38,.34,.12);it.add(mh);
    const bt=new THREE.Mesh(keep(new THREE.CylinderGeometry(.04,.04,.24,12)),new THREE.MeshStandardMaterial({color:0x9fd6ff,transparent:true,opacity:.55,roughness:.1,metalness:.1,envMapIntensity:1.2}));bt.position.set(.4,.12,.05);it.add(bt);
    const cap=new THREE.Mesh(keep(new THREE.CylinderGeometry(.02,.02,.03,10)),M(0xd4af37,.3,.8));cap.position.set(.4,.255,.05);it.add(cap);
    const tb=new THREE.Mesh(keep(new THREE.BoxGeometry(.3,.02,.2)),M(0x111111,.3,.5,0x113355));tb.position.set(.15,.015,.0);tb.rotation.x=-.18;it.add(tb);}

  /* ----- people: painters (behind their canvases) and winners (on the podium) ----- */
  const apronC=[0xd8402f,0x2d6cdf,0x2bb673,0xf2c230,0x7b4dff],skinAll=[0x8d5a3b,0xc68b60,0x5a3a26,0xe0b48a,0x6b4430],hairAll=[0x0a0a0a,0x1a0f08,0x050505,0x3a2a1a,0x0a0a0a];
  function person(n,o2){
    o2=o2||{};const g=new THREE.Group(),sk=skinAll[n%5],ap=o2.suit||M(apronC[n%5],.7),shirt=M(o2.shirt||0xe8e4da,.7),plain=M(sk,.55),pant=M(0x1c2030,.7);
    const faceM=new THREE.MeshStandardMaterial({color:0xffffff,map:faceTex(sk),roughness:.55});
    [-1,1].forEach(q=>{const l=new THREE.Mesh(keep(new THREE.CylinderGeometry(.09,.08,.85,10)),pant);l.position.set(q*.11,.43,0);g.add(l);const f=box(.13,.07,.26,M(0x15151a,.5),q*.11,.035,.05,g);});
    const tor=new THREE.Mesh(keep(new THREE.CylinderGeometry(.24,.28,.74,18)),shirt);tor.scale.z=.62;tor.position.y=1.25;g.add(tor);
    const apr=box(.42,.72,.05,ap,0,1.12,.19,g);box(.42,.1,.05,ap,0,1.62,.12,g).scale.x=.5;
    const sh=new THREE.Mesh(keep(new THREE.SphereGeometry(.3,18,10)),shirt);sh.scale.set(1.05,.32,.6);sh.position.y=1.58;g.add(sh);
    const neck=new THREE.Mesh(keep(new THREE.CylinderGeometry(.065,.075,.12,10)),plain);neck.position.y=1.68;g.add(neck);
    const head=new THREE.Mesh(keep(new THREE.SphereGeometry(.22,24,18)),faceM);head.scale.set(.92,1.1,1);head.position.y=1.88;g.add(head);
    const hair=new THREE.Mesh(keep(new THREE.SphereGeometry(.235,22,10,0,Math.PI*2,0,Math.PI*.52)),M(hairAll[n%5],.85));hair.scale.set(.95,1.12,1.04);hair.position.set(0,1.91,-.03);g.add(hair);
    if(n%2&&!o2.noHat){const be=new THREE.Mesh(keep(new THREE.SphereGeometry(.24,16,8,0,Math.PI*2,0,Math.PI*.5)),M(0x7a1f2a,.8));be.scale.set(1.15,.45,1.1);be.position.set(.03,2.04,-.01);be.rotation.z=-.15;g.add(be);}
    const mkArm=sd=>{const pv=new THREE.Group();pv.position.set(sd*.3,1.55,.02);g.add(pv);const arm=new THREE.Mesh(keep(new THREE.CylinderGeometry(.06,.055,.62,10)),shirt);arm.position.y=-.31;pv.add(arm);const hd=new THREE.Mesh(keep(new THREE.SphereGeometry(.06,10,8)),plain);hd.position.y=-.64;pv.add(hd);return pv;};
    const armL=mkArm(-1),armR=mkArm(1);armL.rotation.z=.12;
    g.traverse(m=>{if(m.isMesh&&!low)m.castShadow=true;});
    return{g,armL,armR};}
  /* ----- easels with painters' canvases ----- */
  const wood=new THREE.MeshStandardMaterial({color:0x8a5a34,roughness:.6,envMapIntensity:.4}),woodD=M(0x5a3a22,.65),canvasEdge=M(0xe6ddc8,.9),brass=M(0xb08d3a,.35,.85);
  const jarCols=[0xd8402f,0x2d6cdf,0xf2c230,0x2bb673,0xffffff,0x7b4dff],palC=cvs(256,160),pq=palC.getContext('2d');pq.fillStyle='#c9a06a';pq.beginPath();pq.ellipse(128,80,120,70,0,0,7);pq.fill();pq.fillStyle='#1a0f08';pq.beginPath();pq.arc(60,78,14,0,7);pq.fill();
  ['#d8402f','#2d6cdf','#f2c230','#2bb673','#ffffff','#ff8a1f','#7b4dff'].forEach((c,n)=>{pq.fillStyle=c;pq.beginPath();pq.ellipse(100+n*14,52+Math.sin(n)*22+28,10,8,0,0,7);pq.fill();});
  const palT=tex(palC);
  const easels=EASEL_X.map((x,i)=>{
    const g=new THREE.Group();g.position.set(x,.72,EASEL_Z);scene.add(g);
    /* tripod: two front legs and one back leg, round timber, with cross bars */
    const leg=(px,pz,rz,rx)=>{const m=new THREE.Mesh(keep(new THREE.CylinderGeometry(.032,.042,3.35,10)),wood);m.position.set(px,1.62,pz);m.rotation.z=rz;m.rotation.x=rx;m.castShadow=!low;g.add(m);return m;};
    leg(-.72,.18,.12,-.06);leg(.72,.18,-.12,-.06);leg(0,-.62,0,.2);
    box(1.5,.05,.05,woodD,0,1.1,.12,g);box(.06,.06,.7,woodD,0,1.0,-.2,g);
    /* canvas ledge, top clamp, stretched canvas with a visible edge, leaning back a touch */
    box(2.15,.07,.17,wood,0,.95,.22,g).castShadow=!low;
    const cg=new THREE.Group();cg.position.set(0,2.2,.2);cg.rotation.x=-.07;g.add(cg);
    box(1.96,2.44,.06,canvasEdge,0,0,0,cg).castShadow=!low;
    const c=cvs(512,640),t=tex(c),m=new THREE.Mesh(keep(new THREE.PlaneGeometry(1.92,2.4)),new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.32,roughness:.92,envMapIntensity:.15}));m.position.set(0,0,.032);cg.add(m);
    const clamp=box(.34,.1,.14,woodD,0,1.27,.06,cg);box(.05,.2,.05,brass,0,1.42,.06,cg);
    /* name plate on a brass stand on the ledge */
    const nc=cvs(512,96),nt=tex(nc),np=new THREE.Mesh(keep(new THREE.PlaneGeometry(1.4,.26)),new THREE.MeshBasicMaterial({map:nt,toneMapped:false}));np.position.set(0,.5,.4);np.rotation.x=-.5;g.add(np);box(1.46,.03,.04,brass,0,.37,.43,g);
    /* paint table with palette, jars and a brush cup (to the painter's right) */
    const tb=new THREE.Group();tb.position.set(1.65,0,.55);g.add(tb);
    box(.8,.05,.55,wood,0,.86,0,tb).castShadow=!low;[[-.34,-.22],[.34,-.22],[-.34,.22],[.34,.22]].forEach(q=>box(.04,.86,.04,woodD,q[0],.43,q[1],tb));
    const pal=new THREE.Mesh(keep(new THREE.PlaneGeometry(.5,.32)),new THREE.MeshStandardMaterial({map:palT,transparent:true,roughness:.7}));pal.rotation.x=-Math.PI/2;pal.position.set(-.08,.89,.02);pal.rotation.z=.3;tb.add(pal);
    for(let n=0;n<3;n++){const jr=new THREE.Mesh(keep(new THREE.CylinderGeometry(.05,.05,.1,12)),new THREE.MeshStandardMaterial({color:jarCols[(i+n*2)%6],roughness:.35,metalness:.1}));jr.position.set(.22,.94,-.14+n*.13);tb.add(jr);}
    const cup=new THREE.Mesh(keep(new THREE.CylinderGeometry(.06,.05,.14,12)),M(0xdddddd,.3,.6));cup.position.set(.3,.96,.18);tb.add(cup);
    for(let n=0;n<4;n++){const br=new THREE.Mesh(keep(new THREE.CylinderGeometry(.006,.006,.3,6)),M(0x2a1a10,.6));br.position.set(.3+(n-1.5)*.018,1.12,.18);br.rotation.z=(n-1.5)*.12;tb.add(br);}
    blob(1.2,.9,1.65,.012,.55,g);
    /* stool on the painter's left */
    const st=new THREE.Group();st.position.set(-1.7,0,.7);g.add(st);
    const seat=new THREE.Mesh(keep(new THREE.CylinderGeometry(.24,.24,.07,18)),M(0x2a1a14,.55));seat.position.y=.68;st.add(seat);
    [0,2.1,4.2].forEach(a2=>{const lg=new THREE.Mesh(keep(new THREE.CylinderGeometry(.02,.02,.68,8)),M(0xaaaaaa,.25,.9));lg.position.set(Math.cos(a2)*.16,.34,Math.sin(a2)*.16);lg.rotation.z=Math.cos(a2)*.12;lg.rotation.x=-Math.sin(a2)*.12;st.add(lg);});
    blob(.9,.9,-1.7,.012,.7,g);blob(2.6,1.6,0,.012,0,g);
    /* the painter stands behind the canvas, a little to the side, brush arm raised to the back of the canvas */
    const pn=person(i);pn.g.position.set(1.12,0,-.62);pn.g.rotation.y=-.95;g.add(pn.g);pn.armR.rotation.x=-1.2;pn.armR.rotation.y=.55;
    const brush=new THREE.Mesh(keep(new THREE.CylinderGeometry(.008,.008,.3,6)),M(0x2a1a10,.6));brush.position.set(0,-.78,0);pn.armR.add(brush);
    pn.g.visible=false;
    const avG=new THREE.Group();avG.position.set(1.12,0,-.62);avG.rotation.y=-.95;g.add(avG);avG.visible=false;
    const e={g,c,t,nc,nt,name:'',glow:0,painter:pn,avG,av:null,avKey:''};blank(e);return e;});
  /* the painter at an easel: their own OpenWalls avatar if available, else the simple figure */
  function setPainter(e,d){
    if(cer.on){e.painter.g.visible=false;e.avG.visible=false;return;}
    const key=String(d.uid||d.name||'')+'|'+(d.avatar?JSON.stringify(d.avatar).length:0);
    if(e.avKey!==key){e.avKey=key;if(e.av){dropAv(e.av);e.av=null;}const av=avatarAt(d.avatar,d.uid||d.name,'stand');if(av){e.av=av;e.avG.add(av.group);}}
    e.avG.visible=!!e.av;e.painter.g.visible=!e.av;}
  function hidePainter(e){e.painter.g.visible=false;e.avG.visible=false;}
  function blank(e,msg){const c=e.c.getContext('2d');c.fillStyle='#f4efe4';c.fillRect(0,0,512,640);c.fillStyle='#b9ad92';c.textAlign='center';c.font='600 30px Georgia,serif';c.fillText(msg||'Waiting for a painter',256,320);e.t.needsUpdate=true;plate(e,'');}
  function plate(e,name){const c=e.nc.getContext('2d');c.fillStyle='#0b1230';c.fillRect(0,0,512,96);c.strokeStyle='#d4af37';c.lineWidth=5;c.strokeRect(4,4,504,88);c.fillStyle='#ffe08a';c.textAlign='center';c.font='700 44px Georgia,serif';c.fillText(String(name||'').slice(0,18),256,64);e.nt.needsUpdate=true;}

  /* ----- awards ceremony: a podium with winners, trophies and medals, spotlights and confetti ----- */
  const cer={on:false,pod:new THREE.Group(),conf:null,confT:0,saved:null};cer.pod.visible=false;cer.pod.position.set(0,.72,-7.9);scene.add(cer.pod);
  const cupPts=[[.001,0],[.16,0],[.16,.04],[.07,.07],[.05,.2],[.09,.24],[.2,.5],[.22,.62],[.19,.62],[.14,.45],[.001,.3]].map(q=>new THREE.Vector2(q[0],q[1]));
  const cupG=keep(new THREE.LatheGeometry(cupPts,24)),handleG=keep(new THREE.TorusGeometry(.13,.015,8,16,Math.PI));
  const metals={1:M(0xe6b422,.18,1,0x2a1c00),2:M(0xd6dbe4,.18,1,0x101214),3:M(0xc27a3a,.22,1,0x200e00)};Object.values(metals).forEach(m=>m.envMapIntensity=1.6);
  const trophy=rk=>{const g=new THREE.Group();g.add(new THREE.Mesh(cupG,metals[rk]));[-1,1].forEach(q=>{const h2=new THREE.Mesh(handleG,metals[rk]);h2.position.set(q*.2,.44,0);h2.rotation.z=q>0?-Math.PI/2:Math.PI/2;g.add(h2);});g.scale.setScalar(1.3);return g;};
  const medal=rk=>{const g=new THREE.Group();const d=new THREE.Mesh(keep(new THREE.CylinderGeometry(.09,.09,.015,24)),metals[rk]);d.rotation.x=Math.PI/2;g.add(d);const rb=box(.06,.34,.008,M(rk===1?0xb8231f:rk===2?0x2a4bd7:0x2a8a4a,.6),0,.2,-.01,g);return g;};
  const podSpec=[[2,-2.1,.7],[1,0,1.05],[3,2.1,.45]];cer.slots=[];
  podSpec.forEach(([rk,x,hh],ix)=>{
    const b=box(1.8,hh,1.4,M(0x0b1230,.3,.4),x,hh/2,0,cer.pod);box(1.86,.06,1.46,mGold,x,hh,0,cer.pod);
    const pc=cvs(256,256),q=pc.getContext('2d');q.fillStyle='#0b1230';q.fillRect(0,0,256,256);q.fillStyle=['','#ffd24a','#dfe3ea','#d08a4e'][rk];q.font='700 190px Georgia,serif';q.textAlign='center';q.fillText(rk,128,200);
    const face=new THREE.Mesh(keep(new THREE.PlaneGeometry(.9,.9)),new THREE.MeshBasicMaterial({map:tex(pc),toneMapped:false}));face.position.set(x,hh/2,.71);cer.pod.add(face);
    const nc=cvs(512,96),nt=tex(nc),np=new THREE.Mesh(keep(new THREE.PlaneGeometry(1.7,.32)),new THREE.MeshBasicMaterial({map:nt,toneMapped:false}));np.position.set(x,hh+.4,.82);np.rotation.x=-.45;cer.pod.add(np);
    const wp=person(rk===1?0:rk===2?3:2,{suit:M([0x1a2340,0x3a1a3a,0x14283a][ix],.6),shirt:0xf4f4f6,noHat:true});wp.g.position.set(x-.2,hh,-.05);wp.g.rotation.y=0;cer.pod.add(wp.g);
    wp.armL.rotation.z=.15;wp.armR.rotation.z=-.15;wp.armR.rotation.x=-.5;
    const tr=trophy(rk);tr.position.set(x+.5,hh+.03,.2);cer.pod.add(tr);
    const md=medal(rk);md.position.set(x-.2,hh+1.3,.2);cer.pod.add(md);
    cer.slots.push({rk,np,nt,nc,wp,tr,md,x,hh,av:null});});
  const confN=360;
  function startConfetti(){
    if(!cer.conf){const geo=new THREE.BufferGeometry(),pos=new Float32Array(confN*3),col=new Float32Array(confN*3),pal=[[1,.82,.2],[.3,.5,1],[1,.3,.6],[.2,.85,.7],[1,1,1]];
      for(let i=0;i<confN;i++){const c=pal[i%5];col[i*3]=c[0];col[i*3+1]=c[1];col[i*3+2]=c[2];}
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
      cer.conf=new THREE.Points(geo,new THREE.PointsMaterial({size:.12,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false}));cer.conf.frustumCulled=false;cer.vel=new Float32Array(confN*3);scene.add(cer.conf);}
    const pos=cer.conf.geometry.attributes.position.array;
    for(let i=0;i<confN;i++){pos[i*3]=(Math.random()-.5)*16;pos[i*3+1]=9+Math.random()*3;pos[i*3+2]=-12+Math.random()*7;cer.vel[i*3]=(Math.random()-.5)*.8;cer.vel[i*3+1]=-(1.2+Math.random()*1.6);cer.vel[i*3+2]=(Math.random()-.5)*.6;}
    cer.conf.visible=true;cer.confT=7;}
  function stepCeremony(t,dt){
    if(!cer.conf||!cer.conf.visible)return;cer.confT-=dt;const pos=cer.conf.geometry.attributes.position.array;
    for(let i=0;i<confN;i++){pos[i*3]+=cer.vel[i*3]*dt+Math.sin(t/500+i)*.01;pos[i*3+1]+=cer.vel[i*3+1]*dt;pos[i*3+2]+=cer.vel[i*3+2]*dt;if(pos[i*3+1]<.7){pos[i*3+1]=cer.confT>0?10:-50;}}
    cer.conf.geometry.attributes.position.needsUpdate=true;if(cer.confT<-1)cer.conf.visible=false;}
  /* ceremony({division,winners:[{rank,name,draw}]}) shows that division's podium; ceremony(null) goes back to the painting stage */
  function ceremony(d){
    if(!d){if(cer.on){cer.on=false;cer.pod.visible=false;easels.forEach(e=>{e.g.visible=true;if(e.name){e.avG.visible=!!e.av;e.painter.g.visible=!e.av;}});rigLights.forEach(q=>{if(q.orig){q.base=q.orig.slice();q.sl.target.position.set(...q.base);}});if(cer.conf)cer.conf.visible=false;}return;}
    const first=!cer.on;cer.on=true;cer.pod.visible=true;
    easels.forEach((e,i)=>{e.g.visible=(i>=1&&i<=3);hidePainter(e);});
    const ord={2:1,1:2,3:3}; /* easel 1 shows silver, 2 gold, 3 bronze, matching the podium */
    cer.slots.forEach(sl=>{const w=(d.winners||[]).find(x=>x.rank===sl.rk);sl.wp.g.visible=sl.tr.visible=sl.md.visible=!!w;if(sl.av){dropAv(sl.av);sl.av=null;}if(w){const av=avatarAt(w.avatar,w.uid||w.name,'wave');if(av){sl.av=av;av.group.position.set(sl.x-.2,sl.hh,-.05);cer.pod.add(av.group);sl.wp.g.visible=false;}}const c=sl.nc.getContext('2d');c.fillStyle='#0b1230';c.fillRect(0,0,512,96);c.strokeStyle='#d4af37';c.lineWidth=5;c.strokeRect(4,4,504,88);c.fillStyle='#ffe08a';c.textAlign='center';c.font='700 44px Georgia,serif';c.fillText(String(w?w.name:'').slice(0,18),256,64);sl.nt.needsUpdate=true;
      const ei=sl.rk===1?2:sl.rk===2?1:3;if(w){easels[ei].name=w.name;plate(easels[ei],w.name);if(w.draw){const c2=easels[ei].c.getContext('2d');c2.fillStyle='#fff';c2.fillRect(0,0,512,640);w.draw(c2,512,640);easels[ei].t.needsUpdate=true;}}else blank(easels[ei],'');});
    rigLights.forEach(q=>{if(!q.orig)q.orig=q.base.slice();});
    rigLights.forEach(q=>{const ei=q.sl.userData.ei;if(ei!=null){const sl=cer.slots.find(z=>z.rk===(ei===2?1:ei===1?2:ei===3?3:1))||cer.slots[1];q.base=[sl.x,2.6,-7.9];q.sl.target.position.set(...q.base);}});
    if(first||d.burst)startConfetti();}
  /* ----- camera: the three buttons glide you to a good spot, then you are free: drag to look around, pinch / scroll / + - to move in and out, two fingers to slide ----- */
  const V3=THREE.Vector3,cur={p:new V3(),yaw:0,pitch:0},goal={p:new V3(),yaw:0,pitch:0};let which='main',moved=false;
  const aim=(p,t)=>{const d=new V3(...t).sub(new V3(...p));return{yaw:Math.atan2(d.x,d.z),pitch:Math.atan2(d.y,Math.hypot(d.x,d.z))};};
  const clampP=v=>{v.x=Math.max(-16.5,Math.min(16.5,v.x));v.y=Math.max(.9,Math.min(12.5,v.y));v.z=Math.max(-15.5,Math.min(17.5,v.z));};
  function setCam(n,snap){if(!CAMS[n])return;which=n;const pp=CAMS[n].p.slice();if(n==='painters'&&cam.aspect<1.2)pp[2]=cam.aspect<.8?4:2;if(n==='awards'&&cam.aspect<1.2)pp[2]=cam.aspect<.8?3.5:1.5;
    goal.p.set(...pp);const a=aim(pp,CAMS[n].t);goal.yaw=a.yaw;goal.pitch=a.pitch;if(snap){cur.p.copy(goal.p);cur.yaw=goal.yaw;cur.pitch=goal.pitch;}else moved=false;}
  const fwd=(yaw,pitch)=>new V3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  function dolly(d){lastMove=performance.now();const f=fwd(goal.yaw,goal.pitch);goal.p.addScaledVector(f,d);clampP(goal.p);moved=true;}
  function slide(dx,dy){lastMove=performance.now();const r=new V3(-Math.cos(goal.yaw),0,Math.sin(goal.yaw));goal.p.addScaledVector(r,dx);goal.p.y+=dy;clampP(goal.p);moved=true;}
  const ptr=new Map();let pinch=null;
  let tap=null;const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
  canvas.addEventListener('pointerdown',e=>{tap=ptr.size===0?{x:e.clientX,y:e.clientY,t:performance.now()}:null;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});try{canvas.setPointerCapture(e.pointerId);}catch(x){}
    if(ptr.size===2){const [a,b2]=[...ptr.values()];pinch={d:Math.hypot(a.x-b2.x,a.y-b2.y),mx:(a.x+b2.x)/2,my:(a.y+b2.y)/2};}});
  canvas.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;lastMove=performance.now();const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
    if(ptr.size===1){goal.yaw+=dx*.006;goal.pitch=Math.max(-1.1,Math.min(1.1,goal.pitch+dy*.004));moved=true;}
    else if(ptr.size===2&&pinch){const [a,b2]=[...ptr.values()],d=Math.hypot(a.x-b2.x,a.y-b2.y),mx=(a.x+b2.x)/2,my=(a.y+b2.y)/2;
      dolly((d-pinch.d)*.045);slide(-(mx-pinch.mx)*.02,(my-pinch.my)*.02);pinch={d,mx,my};}});
  function tapSeat(e){const r2=canvas.getBoundingClientRect();mv.set(((e.clientX-r2.left)/r2.width)*2-1,-((e.clientY-r2.top)/r2.height)*2+1);ray.setFromCamera(mv,cam);
    const hit=ray.intersectObjects([seats,backs])[0];if(!hit||hit.instanceId==null)return;const k=hit.instanceId;if(taken.has(k)&&k!==mySeat){o.onToast&&o.onToast('That seat is taken');return;}sit(k);}
  const up=e=>{if(tap&&e.type==='pointerup'&&performance.now()-tap.t<450&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8&&ptr.size===1)tapSeat(e);tap=null;ptr.delete(e.pointerId);pinch=null;};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
  canvas.addEventListener('wheel',e=>{e.preventDefault();dolly(-e.deltaY*.012);},{passive:false});
  canvas.addEventListener('dblclick',()=>setCam(which));

  function resize(){const w=host.clientWidth||300,h=host.clientHeight||300;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.2?80:55;cam.updateProjectionMatrix();if(!moved)setCam(which,true);}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();

  /* sit: your view moves to the seat and your own avatar sits there for everyone else to see */
  function sit(k,cfg){
    const q=seatPos[k];if(!q)return;mySeat=k;vSig='';if(vPend)applyViewers(vPend);
    if(myAv){dropAv(myAv);myAv=null;}
    const av=avatarAt(cfg||o.myAvatar,o.myId||'me','sit',.29);if(av){av.group.position.set(q.x,q.y,q.z+.05);av.group.rotation.y=Math.PI;scene.add(av.group);myAv=av;}
    const eye=[q.x,q.y+1.3,q.z+.05],a=aim(eye,[q.x*.4,3.4,-10]);goal.p.set(...eye);goal.yaw=a.yaw;goal.pitch=a.pitch;moved=true;
    paintSeats();o.onSit&&o.onSit(k);}
  function stand(){if(mySeat<0)return;mySeat=-1;vSig='';if(vPend)applyViewers(vPend);if(myAv){dropAv(myAv);myAv=null;}paintSeats();setCam('main');o.onSit&&o.onSit(-1);}
  /* other viewers: light figures at their seats (full avatars for 50 people would be too heavy for a phone) */
  const vBody=new THREE.CylinderGeometry(.2,.26,.62,10),vHead=new THREE.SphereGeometry(.15,12,10);
  const vBodies=new THREE.InstancedMesh(vBody,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),seatN),vHeads=new THREE.InstancedMesh(vHead,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6}),seatN);
  vBodies.setColorAt(0,new THREE.Color(0xffffff));vHeads.setColorAt(0,new THREE.Color(0xffffff));/* create the colour buffers up front so the shader is built with per-instance colour */vBodies.count=0;vHeads.count=0;vBodies.frustumCulled=false;vHeads.frustumCulled=false;viewerG.add(vBodies,vHeads);
  const SKIN=[0x8d5a3b,0xc68b60,0x5a3a26,0xe0b48a,0x6b4430].map(c=>new THREE.Color(c)),CLO=[0x2d6cdf,0xd8402f,0x2bb673,0x7b4dff,0xf2c230,0x1c9a6a].map(c=>new THREE.Color(c));
  let vSig='',vPend=null,vTimer=0;
  function applyViewers(list){
    const seatsNow=(list||[]).map(v=>v.seat).filter(k=>k>=0&&k<seatN&&k!==mySeat).sort((x,y)=>x-y);
    const sig=seatsNow.join(',')+'|'+mySeat;if(sig===vSig)return;vSig=sig;
    taken.clear();const m=new THREE.Matrix4();let n=0;
    seatsNow.forEach(k=>{taken.add(k);const q=seatPos[k],c=(k*7+3);
      m.makeTranslation(q.x,q.y+.7,q.z+.05);vBodies.setMatrixAt(n,m);vBodies.setColorAt(n,CLO[c%6]);
      m.makeTranslation(q.x,q.y+1.18,q.z+.05);vHeads.setMatrixAt(n,m);vHeads.setColorAt(n,SKIN[c%5]);n++;});
    vBodies.count=n;vHeads.count=n;vBodies.instanceMatrix.needsUpdate=true;vHeads.instanceMatrix.needsUpdate=true;
    if(vBodies.instanceColor){vBodies.instanceColor.needsUpdate=true;vHeads.instanceColor.needsUpdate=true;}
    if(mySeat>=0)taken.add(mySeat);paintSeats();}
  /* viewers come and go all the time: batch the changes so the hall rebuilds at most every 1.5 seconds */
  function setViewers(list){vPend=list||[];if(vTimer)return;vTimer=setTimeout(()=>{vTimer=0;if(alive&&vPend)applyViewers(vPend);},vSig===''?0:1500);}
  function bestSeat(){const order=seatPos.map((q,k)=>k).sort((a,b2)=>Math.abs(seatPos[a].x)+seatPos[a].row*1.5-(Math.abs(seatPos[b2].x)+seatPos[b2].row*1.5));return order.find(k=>!taken.has(k));}

  let alive=true,last=0,hudAt=0,paused=false,lastMove=0;
  /* Rendering works like the gallery: the camera moves smoothly with only the cheap work (no shadow passes, no avatar skinning),
     and when the camera is still the hall ticks slowly just to keep the painters and avatars alive. */
  r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
  let still=0,moveEnd=0;const fr=new THREE.Frustum(),pm4=new THREE.Matrix4(),wp=new THREE.Vector3(),sph=new THREE.Sphere(new THREE.Vector3(),1.6);
  function loop(t){if(!alive)return;requestAnimationFrame(loop);if(document.hidden||paused)return;
    let dy2=goal.yaw-cur.yaw;dy2=Math.atan2(Math.sin(dy2),Math.cos(dy2));
    const moving=ptr.size>0||t-lastMove<250||cur.p.distanceToSquared(goal.p)>2e-4||Math.abs(dy2)>2e-3||Math.abs(goal.pitch-cur.pitch)>2e-3;
    if(moving){still=0;setDpr(baseDpr*.62);moveEnd=t;}else if(curDpr<baseDpr&&t-moveEnd>400)setDpr(baseDpr);
    if(t-last<(moving?(low?28:16):180))return;
    const dt=Math.min((t-last)/1000,.1);last=t;
    const k=1-Math.pow(.0015,dt);cur.p.lerp(goal.p,k);cur.yaw+=dy2*k;cur.pitch+=(goal.pitch-cur.pitch)*k;
    cam.position.copy(cur.p);cam.lookAt(cur.p.clone().add(fwd(cur.yaw,cur.pitch)));
    if(!moving){
      if(t-hudAt>1000){hudAt=t;drawHud();}
      beams.forEach((b,i)=>{b.material.opacity=.02+.008*Math.sin(t/1100+i);});
      rigLights.forEach((q,i)=>{q.sl.target.position.x=q.base[0]+Math.sin(t/2600+q.ph)*(i<5?.12:.9);});
      easels.forEach((e,i)=>{if(e.painter.g.visible){const q=e.painter;q.armR.rotation.x=-1.15+Math.sin(t/380+i*1.7)*.22;q.armR.rotation.y=.55+Math.sin(t/760+i)*.18;q.g.position.x=1.12+Math.sin(t/1700+i)*.03;}});
      easels.forEach((e,i)=>{if(e.av&&e.avG.visible)e.avG.rotation.y=-.95+Math.sin(t/900+i)*.05;});
      fr.setFromProjectionMatrix(pm4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      avs.forEach(a=>{try{a.group.getWorldPosition(wp);sph.center.copy(wp);if(fr.intersectsSphere(sph))a.update(dt,0);}catch(x){}});/* only avatars you can see are animated */
      stepCeremony(t,dt);
      if(++still%4===1)r.shadowMap.needsUpdate=true;
    }else if(still===0&&dt>0){/* first moving frame after a still period keeps the existing shadows */}
    r.render(scene,cam);}
  drawHud();requestAnimationFrame(loop);

  return{
    cam:setCam,zoom:d=>dolly(d),sit:k=>sit(k==null?bestSeat():k),stand,setViewers,get seat(){return mySeat;},get current(){return which;},
    easel(i,d){const e=easels[i];if(!e)return;e.name=d.name||'';setPainter(e,d);plate(e,e.name);if(d.draw){const c=e.c.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,512,640);d.draw(c,512,640);e.t.needsUpdate=true;}},
    clearEasel(i,msg){const e=easels[i];if(e){blank(e,msg);e.name='';hidePainter(e);}},
    redrawSponsors:()=>setSponsors(o.sponsors||[]),setSponsors,pause:on=>{paused=!!on;if(!on)lastMove=performance.now();},ceremony,
    destroy(){alive=false;ro.disconnect();try{disposables.forEach(x=>x.dispose&&x.dispose());r.dispose();r.forceContextLoss();}catch(e){}canvas.remove();},
    canvas};
}
return{create,supported,CAMS};
})();
