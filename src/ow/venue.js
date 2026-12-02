/* ---------- OWVenue: the Art Arena hall (3D). Pure rendering: it knows nothing about payments or the database. ----------
   const v=OWVenue.create(host,{title,judges:[{name,title}],sponsors:[{name,url}],getHud:()=>({line1,line2,clock})})
   v.cam('main'|'judges'|'painters')   v.easel(i,{name,draw(ctx,w,h)})   v.clearEasel(i)   v.touchEasel(i)   v.destroy()   */
const OWVenue=(()=>{
const T=()=>window.THREE;
const GOLD=0xd4af37,NAVY=0x07122b,INK=0x05070d;
const CAMS={main:{p:[0,5.2,15],t:[0,3,-9]},judges:{p:[-2.2,2.5,-7],t:[-11,1.6,-7]},painters:{p:[0,2.3,-3.5],t:[0,2.3,-10]}};
const EASEL_X=[-6.4,-3.2,0,3.2,6.4],EASEL_Z=-10.2;

function supported(){try{if(!T())return false;const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}}
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(c){const t=new (T().CanvasTexture)(c);t.encoding=T().sRGBEncoding;t.anisotropy=4;return t;}
function wrap(ctx,text,x,y,mw,lh,max){const w=String(text||'').split(' ');let l='',n=0;for(const k of w){const t=l?l+' '+k:k;if(ctx.measureText(t).width>mw&&l){ctx.fillText(l,x,y+n*lh);l=k;n++;if(n>=max)return;}else l=t;}if(l)ctx.fillText(l,x,y+n*lh);}

function create(host,o){
  const THREE=T();o=o||{};
  const low=(navigator.hardwareConcurrency||4)<=4;
  const canvas=document.createElement('canvas');canvas.className='arena-canvas';
  const r=new THREE.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio||1,low?1.5:2));r.outputEncoding=THREE.sRGBEncoding;
  const scene=new THREE.Scene();scene.background=new THREE.Color(INK);scene.fog=new THREE.Fog(INK,26,60);
  const cam=new THREE.PerspectiveCamera(55,1,.1,90);
  host.appendChild(canvas);
  const M=(c,rough,met,em)=>new THREE.MeshStandardMaterial({color:c,roughness:rough==null?.6:rough,metalness:met||0,emissive:em||0x000000});
  const disposables=[];const keep=x=>{disposables.push(x);return x;};
  const box=(w,h,d,m,x,y,z,par)=>{const b=new THREE.Mesh(keep(new THREE.BoxGeometry(w,h,d)),m);b.position.set(x,y,z);(par||scene).add(b);return b;};

  /* ----- hall shell ----- */
  const mFloor=M(0x0a0f1c,.28,.55),mWall=M(NAVY,.8,.1),mGold=M(GOLD,.3,.9,0x2a2008),mDark=M(0x0c0f18,.5,.4);
  box(44,.2,40,mFloor,0,-.1,-4);
  box(44,14,.4,mWall,0,7,-17);box(.4,14,40,mWall,-18,7,-4);box(.4,14,40,mWall,18,7,-4);box(44,.3,40,M(0x04060c,.9),0,14,-4);
  [-17.7,17.7].forEach(x=>{box(.1,.18,40,mGold,x,.4,-4);box(.1,.18,40,mGold,x,8.5,-4);});
  box(44,.18,.1,mGold,0,.4,-16.8);box(44,.18,.1,mGold,0,8.5,-16.8);

  /* ----- audience seating ----- */
  const seatN=5*14,seats=new THREE.InstancedMesh(keep(new THREE.BoxGeometry(.8,.55,.8)),M(0x141c33,.7,.1),seatN);
  let k=0;const mt=new THREE.Matrix4();for(let row=0;row<5;row++)for(let i=0;i<14;i++){mt.setPosition((i-6.5)*1.25,.3+row*.12,6+row*1.5);seats.setMatrixAt(k++,mt);}scene.add(seats);

  /* ----- stage ----- */
  box(20,.7,9,M(0x0a0e1a,.35,.5),0,.35,-11.5);box(20.2,.1,.1,mGold,0,.72,-7);box(20.2,.1,9.2,M(GOLD,.4,.8,0x1a1405),0,.04,-11.5).scale.y=.4;
  const stageTop=box(19.6,.04,8.6,M(0x111a30,.2,.6),0,.72,-11.5);

  /* ----- LED screens ----- */
  const hudC=cvs(1024,448),hudT=tex(hudC);
  const led=(w,h,x,y,z,map)=>{const m=new THREE.Mesh(keep(new THREE.PlaneGeometry(w,h)),new THREE.MeshBasicMaterial({map}));m.position.set(x,y,z);scene.add(m);box(w+.3,h+.3,.15,mGold,x,y,z-.1);return m;};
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

  /* ----- light rig (real lights kept few for phones; beams are cheap additive cones) ----- */
  scene.add(new THREE.HemisphereLight(0x8fa8ff,0x120a1e,.55));
  const keyL=new THREE.SpotLight(0xfff0cf,1.4,40,.7,.5);keyL.position.set(0,11,-3);keyL.target.position.set(0,0,-11);scene.add(keyL,keyL.target);
  const jL=new THREE.SpotLight(0xffe2a8,1.1,30,.8,.5);jL.position.set(-4,9,-7);jL.target.position.set(-10,1,-7);scene.add(jL,jL.target);
  box(24,.25,.25,mDark,0,10.5,-11);box(24,.25,.25,mDark,0,10.5,-6);[-12,-6,0,6,12].forEach(x=>box(.2,.2,5.2,mDark,x,10.5,-8.5));
  const beams=[],beamM=()=>new THREE.MeshBasicMaterial({color:0x9bb6ff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<9;i++){const x=-10+i*2.5,col=i%2?0xffd27a:0x7fa0ff;
    const lamp=box(.5,.5,.5,M(0x222222,.4,.6,col),x,10.2,-11);
    const cone=new THREE.Mesh(keep(new THREE.ConeGeometry(2,10,20,1,true)),Object.assign(beamM(),{}));cone.material.color.setHex(col);cone.position.set(x,5.2,-11);cone.rotation.z=(i-4)*.04;scene.add(cone);beams.push(cone);}

  /* ----- sponsor backdrop (behind the judges) ----- */
  const spC=cvs(1536,768),spT=tex(spC);
  const bd=new THREE.Mesh(keep(new THREE.PlaneGeometry(16,8)),new THREE.MeshBasicMaterial({map:spT}));bd.position.set(-17.6,4.6,-7);bd.rotation.y=Math.PI/2;scene.add(bd);
  box(.2,8.3,16.3,mGold,-17.75,4.6,-7);
  const logos=[];let logoReady=0;
  function drawSponsors(){
    const c=spC.getContext('2d');const g=c.createLinearGradient(0,0,1536,768);g.addColorStop(0,'#0a1a4a');g.addColorStop(1,'#050c26');c.fillStyle=g;c.fillRect(0,0,1536,768);
    c.fillStyle='#d4af37';c.textAlign='center';c.font='700 54px Georgia,serif';c.fillText('OFFICIAL PARTNERS',768,100);
    const list=(o.sponsors||[]);const n=Math.max(list.length,1),cols=Math.min(n,3),rows=Math.ceil(n/cols);
    const cw=1536/cols,ch=(768-170)/rows;
    for(let i=0;i<n;i++){const s=list[i],x=(i%cols)*cw+cw/2,y=170+Math.floor(i/cols)*ch+ch/2;
      c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x-cw/2+30,y-ch/2+14,cw-60,ch-28);
      const im=logos[i];
      if(im&&im.complete&&im.naturalWidth){const sc=Math.min((cw-120)/im.naturalWidth,(ch-80)/im.naturalHeight);c.drawImage(im,x-im.naturalWidth*sc/2,y-im.naturalHeight*sc/2,im.naturalWidth*sc,im.naturalHeight*sc);}
      else{c.fillStyle='#fff';c.font='700 46px Georgia,serif';c.fillText(s?s.name:'YOUR BRAND HERE',x,y+16);}}
    spT.needsUpdate=true;
  }
  (o.sponsors||[]).forEach((s,i)=>{if(!s.url)return;const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{drawSponsors();};im.src=s.url;logos[i]=im;});
  drawSponsors();

  /* ----- judges' counter: a curved desk with four judges ----- */
  const CC=[0,0,-7],R=11,A0=Math.PI-.52,A1=Math.PI+.52;
  const polar=(a,rad)=>[CC[0]+Math.cos(a)*rad,CC[2]+Math.sin(a)*rad];
  const SEG=18;
  for(let i=0;i<SEG;i++){const a=A0+(A1-A0)*(i+.5)/SEG,len=(A1-A0)*R/SEG+.05,[x,z]=polar(a,R);
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-a+Math.PI/2*0;g.rotation.y=Math.PI/2-a; /* local +x runs along the arc */
    scene.add(g);box(.8,1.05,len,M(0x0b1230,.4,.3),0,.52,0,g);box(.86,.08,len,mGold,0,1.08,0,g);box(.82,.06,len,mGold,0,.08,0,g);}
  const bodyCols=[0x1a2340,0x2a1a3a,0x14283a,0x2a2118],skin=[0x8d5a3b,0xc68b60,0x5a3a26,0xe0b48a],names=(o.judges||[]);
  for(let j=0;j<4;j++){const a=A0+(A1-A0)*(j+.5)/4,[bx,bz]=polar(a,R+.95),[cx,cz]=polar(a,R-.05),jg=names[j]||{name:'Judge '+(j+1),title:'Judge'};
    const g=new THREE.Group();g.position.set(bx,0,bz);g.rotation.y=-Math.PI/2-a+Math.PI;scene.add(g);g.rotation.y=Math.atan2(CC[0]-bx,CC[2]-bz);
    box(.9,1.0,.5,M(bodyCols[j],.7),0,1.05,0,g);
    const head=new THREE.Mesh(keep(new THREE.SphereGeometry(.26,20,16)),M(skin[j],.6));head.position.set(0,1.82,0);g.add(head);
    const hair=new THREE.Mesh(keep(new THREE.SphereGeometry(.275,20,10,0,Math.PI*2,0,Math.PI/2)),M(0x0a0a0a,.9));hair.position.set(0,1.86,-.02);g.add(hair);
    box(.5,.55,.3,M(0xffffff,.6),0,1.2,.18,g).scale.set(.5,.8,.2);
    /* desk items sit on the counter, in front of the judge */
    const it=new THREE.Group();it.position.set(cx,1.12,cz);it.rotation.y=g.rotation.y;scene.add(it);
    const np=cvs(512,128),c=np.getContext('2d');c.fillStyle='#0b1230';c.fillRect(0,0,512,128);c.strokeStyle='#d4af37';c.lineWidth=5;c.strokeRect(4,4,504,120);c.textAlign='center';c.fillStyle='#ffe08a';c.font='700 46px Georgia,serif';c.fillText(String(jg.name).slice(0,16),256,62);c.fillStyle='#9fb4e8';c.font='600 26px system-ui';c.fillText(String(jg.title||'Judge').slice(0,28),256,104);
    const plate=new THREE.Mesh(keep(new THREE.PlaneGeometry(.7,.175)),new THREE.MeshBasicMaterial({map:tex(np)}));plate.position.set(0,.1,.1);plate.rotation.x=-.25;it.add(plate);
    const mic=new THREE.Mesh(keep(new THREE.CylinderGeometry(.012,.012,.32,8)),M(0x999999,.3,.9));mic.position.set(-.38,.16,-.05);it.add(mic);
    const mh=new THREE.Mesh(keep(new THREE.SphereGeometry(.04,12,10)),M(0x222222,.4,.6));mh.position.set(-.38,.34,-.05);it.add(mh);
    const bt=new THREE.Mesh(keep(new THREE.CylinderGeometry(.04,.04,.24,12)),new THREE.MeshStandardMaterial({color:0x9fd6ff,transparent:true,opacity:.55,roughness:.1}));bt.position.set(.4,.12,0);it.add(bt);
    const tb=new THREE.Mesh(keep(new THREE.BoxGeometry(.3,.02,.2)),M(0x111111,.3,.5,0x113355));tb.position.set(.15,.015,-.1);tb.rotation.x=.18;it.add(tb);}

  /* ----- easels with painters' canvases ----- */
  const easels=EASEL_X.map((x,i)=>{
    const g=new THREE.Group();g.position.set(x,.72,EASEL_Z);scene.add(g);
    [[-.7,0],[.7,0],[0,-.5]].forEach((l,n)=>{const leg=box(.08,3.2,.08,M(0x3a2a1a,.7),l[0],1.6,l[1],g);if(n<2)leg.rotation.z=l[0]>0?-.12:.12;else leg.rotation.x=-.2;});
    box(2.2,.1,.1,M(0x3a2a1a,.7),0,.55,.1,g);
    const c=cvs(512,640),t=tex(c),m=new THREE.Mesh(keep(new THREE.PlaneGeometry(1.92,2.4)),new THREE.MeshBasicMaterial({map:t}));m.position.set(0,1.95,.1);g.add(m);box(1.9,2.5,.05,mGold,0,1.95,.06,g);
    const nc=cvs(512,96),nt=tex(nc),np=new THREE.Mesh(keep(new THREE.PlaneGeometry(1.6,.3)),new THREE.MeshBasicMaterial({map:nt}));np.position.set(0,.3,.16);g.add(np);
    const e={g,c,t,nc,nt,name:'',glow:0};blank(e);return e;});
  function blank(e,msg){const c=e.c.getContext('2d');c.fillStyle='#f4efe4';c.fillRect(0,0,512,640);c.fillStyle='#b9ad92';c.textAlign='center';c.font='600 30px Georgia,serif';c.fillText(msg||'Waiting for a painter',256,320);e.t.needsUpdate=true;plate(e,'');}
  function plate(e,name){const c=e.nc.getContext('2d');c.fillStyle='#0b1230';c.fillRect(0,0,512,96);c.strokeStyle='#d4af37';c.lineWidth=5;c.strokeRect(4,4,504,88);c.fillStyle='#ffe08a';c.textAlign='center';c.font='700 44px Georgia,serif';c.fillText(String(name||'').slice(0,18),256,64);e.nt.needsUpdate=true;}

  /* ----- camera: smooth glide between three presets plus a gentle drag-look ----- */
  const cur={p:new THREE.Vector3(...CAMS.main.p),t:new THREE.Vector3(...CAMS.main.t)},goal={p:cur.p.clone(),t:cur.t.clone()};let look={x:0,y:0},which='main';
  function setCam(n,snap){if(!CAMS[n])return;which=n;const pp=CAMS[n].p.slice();if(n==='painters'&&cam.aspect<1.2)pp[2]=cam.aspect<.8?4:2;goal.p.set(...pp);if(snap)cur.p.copy(goal.p);goal.t.set(...CAMS[n].t);look={x:0,y:0};}
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lx:look.x,ly:look.y};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;look.x=Math.max(-.9,Math.min(.9,drag.lx+(e.clientX-drag.x)/300));look.y=Math.max(-.35,Math.min(.35,drag.ly+(e.clientY-drag.y)/400));});
  canvas.addEventListener('pointerup',()=>{drag=null;});canvas.addEventListener('pointercancel',()=>{drag=null;});

  function resize(){const w=host.clientWidth||300,h=host.clientHeight||300;r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1.2?80:55;cam.updateProjectionMatrix();setCam(which,true);}
  const ro=new ResizeObserver(resize);ro.observe(host);resize();

  let alive=true,last=0,hudAt=0;
  function loop(t){if(!alive)return;requestAnimationFrame(loop);if(document.hidden)return;if(t-last<(low?32:16))return;const dt=Math.min((t-last)/1000,.1);last=t;
    const k=1-Math.pow(.0015,dt);cur.p.lerp(goal.p,k);cur.t.lerp(goal.t,k);
    cam.position.copy(cur.p);const dir=cur.t.clone().sub(cur.p);const yaw=Math.atan2(dir.x,dir.z)+look.x*-1;const len=dir.length();
    cam.lookAt(cur.p.x+Math.sin(yaw)*len*Math.cos(0),cur.t.y+look.y*len*-1,cur.p.z+Math.cos(yaw)*len);
    if(t-hudAt>1000){hudAt=t;drawHud();}
    beams.forEach((b,i)=>{b.material.opacity=.08+.04*Math.sin(t/900+i);});
    easels.forEach(e=>{if(e.glow>0){e.glow=Math.max(0,e.glow-dt);}});
    r.render(scene,cam);}
  drawHud();requestAnimationFrame(loop);

  return{
    cam:setCam,get current(){return which;},
    easel(i,d){const e=easels[i];if(!e)return;e.name=d.name||'';plate(e,e.name);if(d.draw){const c=e.c.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,512,640);d.draw(c,512,640);e.t.needsUpdate=true;}},
    clearEasel(i,msg){const e=easels[i];e&&blank(e,msg);},
    redrawSponsors:drawSponsors,
    destroy(){alive=false;ro.disconnect();try{disposables.forEach(x=>x.dispose&&x.dispose());r.dispose();r.forceContextLoss();}catch(e){}canvas.remove();},
    canvas};
}
return{create,supported,CAMS};
})();
