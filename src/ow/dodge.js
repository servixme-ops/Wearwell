/* ---------- OWDodge: you are the balloon. A 3D dart thrower fires at you. Dodge, clear stages, paint his face. ---------- */
const OWDodge=(()=>{
  const LIFE_COL=[0xe5322d,0x2b63e6,0xffd92e],LIFE_CSS=['#e5322d','#2b63e6','#ffd92e'];
  const PAINT=['#e5322d','#2b63e6','#ffd92e','#2fb84f','#ff7eb6','#8e4ad6','#ff8a1f'];
  const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
  const PZ=0;                      /* the plane the balloon lives on */
  const MAN_Z=-7,MAN_S=2.6,MAN_Y=-1.3;
  const MAX_STAGE_THROWS=12;

  /* ---------- sound ---------- */
  let AC=null;
  const ac=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}return AC;};
  function noise(dur,fq,type,vol,sweep){const a=ac();if(!a)return;try{const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=fq;if(sweep)f.frequency.exponentialRampToValueAtTime(sweep,a.currentTime+dur);const g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);s.start();}catch(e){}}
  function tone(fq,dur,vol,type,to){const a=ac();if(!a)return;try{const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.value=fq;if(to)o.frequency.exponentialRampToValueAtTime(to,a.currentTime+dur);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur);}catch(e){}}
  const SFX={
    throw:()=>noise(.14,1800,'bandpass',.18,500),
    whoosh:()=>noise(.35,1200,'bandpass',.22,260),
    pop:()=>{noise(.2,2600,'highpass',.5);tone(240,.14,.3,'sine',60);},
    splat:()=>{noise(.35,600,'lowpass',.8,110);},
    dodge:()=>tone(640,.09,.14,'triangle',980),
    clear:()=>{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.2,.22,'triangle'),i*90));},
    over:()=>{[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,.28,.25,'sawtooth'),i*170));},
    grr:()=>{tone(90,.4,.18,'sawtooth',70);}
  };
  const S=n=>{try{SFX[n]();}catch(e){}};

  /* ---------- 2D paint that looks wet: blobs, flying droplets and drips ---------- */
  function PaintLayer(cv){
    const c=cv.getContext('2d'),drips=[];
    const rand=Math.random;
    function blobPath(x,y,R){const n=26,pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;let r=R*(.6+.4*rand());if(rand()<.2)r*=1.35+rand()*.5;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}
      c.beginPath();for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(i===0)c.moveTo(mx,my);else c.quadraticCurveTo(p[0],p[1],mx,my);}c.closePath();}
    function splat(x,y,col,R){
      const a=c.globalAlpha;
      /* soft shadow below the paint so it sits on the glass */
      c.save();c.globalAlpha=.25;c.fillStyle='#000';blobPath(x+R*.05,y+R*.09,R*1.02);c.fill();c.restore();
      c.save();c.globalAlpha=.94;c.fillStyle=col;blobPath(x,y,R);c.fill();
      /* depth: darker rim, brighter middle */
      const g=c.createRadialGradient(x-R*.2,y-R*.25,R*.05,x,y,R*1.1);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.35)');
      c.globalAlpha=1;c.fillStyle=g;blobPath(x,y,R);c.fill();
      c.restore();
      /* wet highlights */
      c.save();c.globalAlpha=.55;c.fillStyle='#fff';c.beginPath();c.ellipse(x-R*.28,y-R*.32,R*.22,R*.09,-.6,0,7);c.fill();c.globalAlpha=.35;c.beginPath();c.ellipse(x+R*.25,y+R*.2,R*.1,R*.04,.5,0,7);c.fill();c.restore();
      /* flying droplets */
      const nd=16+Math.floor(rand()*14);
      for(let i=0;i<nd;i++){const ang=rand()*Math.PI*2,d=R*(1.15+rand()*1.6),rr=R*(.03+rand()*rand()*.14),px=x+Math.cos(ang)*d,py=y+Math.sin(ang)*d;
        c.save();c.globalAlpha=.92;c.fillStyle=col;c.translate(px,py);c.rotate(ang);c.beginPath();c.ellipse(0,0,rr*(1.5+rand()),rr,0,0,7);c.fill();c.globalAlpha=.4;c.fillStyle='#fff';c.beginPath();c.arc(-rr*.3,-rr*.3,rr*.28,0,7);c.fill();c.restore();}
      /* streaks */
      c.save();c.strokeStyle=col;c.lineCap='round';for(let i=0;i<7;i++){const ang=rand()*Math.PI*2,r0=R*.8,r1=R*(1.4+rand()*.9);c.lineWidth=R*(.03+rand()*.05);c.globalAlpha=.9;c.beginPath();c.moveTo(x+Math.cos(ang)*r0,y+Math.sin(ang)*r0);c.lineTo(x+Math.cos(ang)*r1,y+Math.sin(ang)*r1);c.stroke();}c.restore();
      /* drips run down */
      const nd2=3+Math.floor(rand()*4);for(let i=0;i<nd2;i++){const dx=x+(rand()-.5)*R*1.3;drips.push({x:dx,y:y+R*(.35+rand()*.4),w:R*(.05+rand()*.07),len:R*(.5+rand()*1.9),v:R*(.35+rand()*.5),col,done:0});}
    }
    function tick(dt){let moved=false;for(let i=drips.length-1;i>=0;i--){const d=drips[i],step=d.v*dt*Math.max(.15,1-d.done/d.len);d.done+=step;const y0=d.y,y1=d.y+step;
        c.save();c.strokeStyle=d.col;c.lineCap='round';c.lineWidth=d.w;c.globalAlpha=.95;c.beginPath();c.moveTo(d.x,y0);c.lineTo(d.x,y1);c.stroke();
        c.fillStyle=d.col;c.beginPath();c.arc(d.x,y1,d.w*.75,0,7);c.fill();c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.arc(d.x-d.w*.2,y1-d.w*.2,d.w*.22,0,7);c.fill();c.restore();
        d.y=y1;moved=true;if(d.done>=d.len)drips.splice(i,1);}return moved;}
    function wipe(a){c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=a;c.fillRect(0,0,cv.width,cv.height);c.restore();}
    function clear(){c.clearRect(0,0,cv.width,cv.height);drips.length=0;}
    return{splat,tick,wipe,clear,c};
  }

  /* ---------- 3D pieces ---------- */
  const mat=(col,o)=>new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.6,metalness:.05},o||{}));
  function makeDart(){
    const g=new THREE.Group(),steel=mat(0xc9ced8,{metalness:.9,roughness:.25}),dark=mat(0x16161c,{roughness:.5}),fl=mat(0xffd92e,{roughness:.5,side:THREE.DoubleSide});
    const add=(geo,m,z,rx)=>{const me=new THREE.Mesh(geo,m);me.position.z=z;if(rx)me.rotation.x=Math.PI/2;g.add(me);return me;};
    add(new THREE.CylinderGeometry(.012,.012,.1,8),steel,.2,true);                    /* tip */
    const cone=new THREE.Mesh(new THREE.ConeGeometry(.012,.09,8),steel);cone.rotation.x=Math.PI/2;cone.position.z=.29;g.add(cone);
    add(new THREE.CylinderGeometry(.03,.03,.22,10),dark,.1,true);                      /* barrel */
    add(new THREE.CylinderGeometry(.011,.011,.1,6),steel,-.05,true);                   /* shaft */
    for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.PlaneGeometry(.1,.11),fl);f.position.set(0,0,-.13);f.rotation.z=i*Math.PI/2;const w=new THREE.Group();w.add(f);f.position.set(.05,0,0);w.rotation.z=i*Math.PI/2;w.position.z=-.13;f.rotation.set(0,Math.PI/2,0);g.add(w);}
    g.scale.setScalar(3.2);return g;
  }
  function makeBalloon(col){
    const g=new THREE.Group();
    const m=new THREE.MeshPhysicalMaterial({color:col,roughness:.12,metalness:0,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:.92});
    const b=new THREE.Mesh(new THREE.SphereGeometry(.66,36,28),m);b.scale.set(1,1.16,1);g.add(b);
    const knot=new THREE.Mesh(new THREE.ConeGeometry(.09,.16,12),m);knot.position.y=-.82;knot.rotation.x=Math.PI;g.add(knot);
    const hl=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5}));hl.position.set(-.26,.42,.52);hl.scale.set(1,1.6,.4);g.add(hl);
    const pts=[];for(let i=0;i<=16;i++){pts.push(new THREE.Vector3(Math.sin(i*.5)*.05*(i/16),-.9-i*.09,0));}
    const str=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xf2f2f2}));g.add(str);g.userData={body:b,str,m};
    return g;
  }

  function makeMan(){
    const man=new THREE.Group(),skin=0xd69a6f,yellow=0xe9b80a,black=0x15151b;
    const skinM=mat(skin,{roughness:.7}),yelM=mat(yellow,{roughness:.55}),blkM=mat(black,{roughness:.6});
    const P={};
    const add=(parent,geo,m,x,y,z)=>{const me=new THREE.Mesh(geo,m);me.position.set(x||0,y||0,z||0);parent.add(me);return me;};
    /* legs and shoes */
    [-1,1].forEach(s=>{add(man,new THREE.CylinderGeometry(.11,.095,.95,14),blkM,s*.14,.55,0);add(man,new THREE.BoxGeometry(.17,.1,.34),mat(0x0b0b0f),s*.14,.06,.07);});
    /* torso */
    const torso=add(man,new THREE.CylinderGeometry(.33,.27,.78,24),yelM,0,1.3,0);torso.scale.z=.78;const chest=add(man,new THREE.SphereGeometry(.3,20,14),yelM,0,1.5,0);chest.scale.set(1.12,.75,.8);P.torso=torso;
    for(let i=0;i<4;i++){const st=add(man,new THREE.BoxGeometry(.5,.035,.02),blkM,.02*i-.02,1.1+i*.12,.215);st.rotation.z=-.5;}
    [-1,1].forEach(s=>{const side=add(man,new THREE.BoxGeometry(.05,.7,.3),blkM,s*.33,1.28,0);side.rotation.z=s*.06;});
    add(man,new THREE.CylinderGeometry(.34,.36,.06,20),blkM,0,.93,0).scale.z=.72;
    const col=add(man,new THREE.TorusGeometry(.12,.03,8,16),blkM,0,1.66,.05);col.rotation.x=Math.PI/2;
    add(man,new THREE.CylinderGeometry(.09,.1,.16,12),skinM,0,1.73,0);
    /* head */
    const head=new THREE.Group();head.position.set(0,2.0,0);head.scale.setScalar(1.28);man.add(head);P.head=head;
    const hm=mat(skin,{roughness:.65});P.skinM=hm;
    const sk=add(head,new THREE.SphereGeometry(.21,28,20),hm);sk.scale.set(1,1.16,1.02);P.skull=sk;
    const hair=add(head,new THREE.SphereGeometry(.222,28,14,0,Math.PI*2,0,Math.PI*.5),mat(0x2a2118,{roughness:.9}),0,.035,-.01);hair.scale.set(1,1.1,1.04);
    for(let i=0;i<9;i++){const sp=add(head,new THREE.ConeGeometry(.032,.09,6),mat(0x2a2118,{roughness:.9}),Math.sin(i*.9-3.6)*.15,.25+Math.cos(i*.9-3.6)*.04,.03+Math.cos(i*.9-3.6)*.07);sp.rotation.x=.35;sp.rotation.z=-(i-4)*.12;}
    [-1,1].forEach(s=>add(head,new THREE.SphereGeometry(.045,10,8),hm,s*.205,-.01,0).scale.set(.6,1,1));
    const nose=add(head,new THREE.ConeGeometry(.04,.1,10),hm,0,-.02,.215);nose.rotation.x=Math.PI/2;
    /* eyes */
    P.pupil=[];P.brow=[];P.lid=[];
    [-1,1].forEach(s=>{
      const w=add(head,new THREE.SphereGeometry(.048,14,10),mat(0xffffff,{roughness:.3}),s*.08,.05,.18);w.scale.set(1.15,1,.7);P['eye'+s]=w;
      const pu=add(head,new THREE.SphereGeometry(.024,10,8),mat(0x14161c,{roughness:.3}),s*.08,.05,.215);P.pupil.push(pu);
      const lid=add(head,new THREE.BoxGeometry(.1,.035,.03),hm,s*.08,.092,.2);P.lid.push(lid);
      const br=add(head,new THREE.BoxGeometry(.11,.026,.03),mat(0x2a2118,{roughness:.9}),s*.08,.125,.205);P.brow.push(br);
    });
    /* mouth */
    const mouth=new THREE.Group();mouth.position.set(0,-.1,.19);head.add(mouth);P.mouth=mouth;
    P.smile=add(mouth,new THREE.TorusGeometry(.06,.012,8,16,Math.PI),mat(0x5a1c1c),0,0,0);
    P.teeth=add(mouth,new THREE.BoxGeometry(.11,.03,.012),mat(0xffffff,{roughness:.3}),0,-.005,.01);
    P.oh=add(mouth,new THREE.SphereGeometry(.04,12,10),mat(0x2b0b0b),0,-.02,-.005);P.oh.scale.set(1,1.2,.4);
    /* face paint overlay */
    const fc=document.createElement('canvas');fc.width=1024;fc.height=512;const tex=new THREE.CanvasTexture(fc);
    const ov=add(head,new THREE.SphereGeometry(.2175,32,22),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));ov.scale.set(1,1.16,1.02);ov.renderOrder=3;
    P.faceCv=fc;P.faceTex=tex;
    /* arms: throwing arm on the left of the picture, other arm hangs and can shake */
    function arm(s,sleeveCol){const sh=new THREE.Group();sh.position.set(s*.4,1.55,0);man.add(sh);
      add(sh,new THREE.SphereGeometry(.1,12,10),yelM);
      add(sh,new THREE.CylinderGeometry(.085,.075,.3,12),yelM,0,-.15,0);
      add(sh,new THREE.CylinderGeometry(.07,.06,.14,12),skinM,0,-.37,0);
      const el=new THREE.Group();el.position.set(0,-.42,0);sh.add(el);
      add(el,new THREE.CylinderGeometry(.062,.052,.4,12),skinM,0,-.2,0);
      const hand=add(el,new THREE.SphereGeometry(.062,12,10),skinM,0,-.43,0);
      return{sh,el,hand};}
    P.R=arm(-1);P.L=arm(1);
    P.handDart=makeDart();P.handDart.scale.setScalar(1.8);P.handDart.position.set(0,-.03,.06);P.R.hand.add(P.handDart);
    man.userData=P;return man;
  }

  /* ---------- levels ---------- */
  function stageDef(n){
    const speed=Math.min(17,5.4+1.15*(n-1)),lead=n<4?0:Math.min(.95,(n-3)*.22);
    const kinds=['single'];if(n>=3)kinds.push('double');if(n>=5)kinds.push('triple');if(n>=6)kinds.push('curve','curve');if(n>=7)kinds.push('rapid');if(n>=8)kinds.push('fake');
    if(n<=2)kinds.splice(0,kinds.length,'single');
    return{n,speed,lead,throws:Math.min(MAX_STAGE_THROWS,4+n),kinds,gap:Math.max(.5,1.55-.1*n),wind:Math.max(.28,.5-.03*n)};
  }

  /* ---------- the game ---------- */
  function view(){
    const v=setView(true);v.classList.add('dg-view');document.title='OpenWalls \u00b7 Dodge the Darts';
    const root=h('div',{class:'dg'});v.append(root);
    const exit=()=>{go('#/');};
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}
    catch(e){root.append(h('div',{class:'dg-ov'},h('div',{class:'dg-card'},h('h2',null,'This phone cannot show the 3D game'),h('button',{class:'btn coral block',onclick:exit},'Back to games'))));return;}
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    const cv3=renderer.domElement;cv3.className='dg-3d';root.append(cv3);
    const fxCv=h('canvas',{class:'dg-fx'});root.append(fxCv);
    const fx=PaintLayer(fxCv);

    /* HUD */
    const lives=h('div',{class:'dg-lives'}),stageEl=h('div',{class:'dg-stage'},'Stage 1'),scoreEl=h('div',{class:'dg-score'},'0'),prevEl=h('small',{class:'dg-prev'});
    const hud=h('div',{class:'dg-hud'},OWCountry.backBtn(exit),h('div',{class:'dg-mid'},lives,stageEl),h('div',{class:'dg-sw'},scoreEl,prevEl));root.append(hud);
    const banner=h('div',{class:'dg-banner'});root.append(banner);
    const note=h('div',{class:'dg-note'});root.append(note);
    const showBanner=(t,sub,ms)=>{banner.replaceChildren(h('b',null,t),sub?h('small',null,sub):null);banner.classList.remove('on');void banner.offsetWidth;banner.classList.add('on');clearTimeout(showBanner.t);showBanner.t=setTimeout(()=>banner.classList.remove('on'),ms||1400);};
    const flash=(txt)=>{note.textContent=txt;note.classList.remove('on');void note.offsetWidth;note.classList.add('on');};

    /* scene */
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x100c1f);scene.fog=new THREE.Fog(0x100c1f,14,40);
    const cam=new THREE.PerspectiveCamera(55,1,.1,80);cam.position.set(0,.8,7);cam.lookAt(0,.2,0);
    scene.add(new THREE.HemisphereLight(0xcfd6ff,0x2b1a3f,.55));
    const key=new THREE.DirectionalLight(0xffffff,.6);key.position.set(3,6,9);scene.add(key);
    const spot=new THREE.SpotLight(0xfff1c4,1.5,40,.42,.5,1);spot.position.set(0,9,-2);spot.target.position.set(0,0,MAN_Z);scene.add(spot,spot.target);
    const rimA=new THREE.PointLight(0xff2fa0,1.3,22),rimB=new THREE.PointLight(0x2fd0ff,1.3,22);rimA.position.set(-6,3,-9);rimB.position.set(6,3,-9);scene.add(rimA,rimB);
    /* arena */
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,27),mat(0x171229,{roughness:.35,metalness:.3}));floor.rotation.x=-Math.PI/2;floor.position.set(0,-3.3,-17);scene.add(floor);const near=new THREE.Mesh(new THREE.PlaneGeometry(60,30),mat(0x120e22,{roughness:.4,metalness:.3}));near.rotation.x=-Math.PI/2;near.position.set(0,-3.3,12);scene.add(near);
    const wall=new THREE.Mesh(new THREE.PlaneGeometry(40,22),mat(0x1a1330,{roughness:.9}));wall.position.set(0,6,-15);scene.add(wall);
    const panels=[];for(let i=0;i<9;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(2.2,9,.2),new THREE.MeshBasicMaterial({color:0x7a2fd0}));p.position.set((i-4)*2.6,4,-14.7);scene.add(p);panels.push(p);}
    const board=new THREE.Group();[[3.2,0x14141a],[2.7,0xf2e8c8],[2.2,0x14141a],[1.75,0xc9342b],[1.25,0x14141a],[.55,0x2fb84f],[.22,0xc9342b]].forEach((r,i)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(r[0],48),new THREE.MeshBasicMaterial({color:r[1]}));d.position.z=i*.004;board.add(d);});board.position.set(0,4.2,-14.5);scene.add(board);
    const stage=new THREE.Mesh(new THREE.BoxGeometry(6.4,2.0,4.4),mat(0x23193d,{roughness:.4,metalness:.3}));stage.position.set(0,MAN_Y-1.02,MAN_Z);scene.add(stage);const edge=new THREE.Mesh(new THREE.BoxGeometry(6.5,.1,.08),new THREE.MeshBasicMaterial({color:0xffd92e}));edge.position.set(0,MAN_Y+.005,MAN_Z+2.2);scene.add(edge);
    
    const beam=new THREE.Mesh(new THREE.ConeGeometry(2.6,12,32,1,true),new THREE.MeshBasicMaterial({color:0xfff1c4,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));beam.position.set(0,MAN_Y+6,MAN_Z);scene.add(beam);

    /* thrower */
    const man=makeMan();man.position.set(0,MAN_Y,MAN_Z);man.scale.setScalar(MAN_S);scene.add(man);const MP=man.userData;
    const skinCol=new THREE.Color(0xd69a6f),redCol=new THREE.Color(0xe2553a),tmpC=new THREE.Color();
    const faceFx=PaintLayer(MP.faceCv);

    /* player balloon */
    let balloon=null,balloonCol=0;
    const setBalloon=i=>{if(balloon)scene.remove(balloon);balloonCol=i;balloon=makeBalloon(LIFE_COL[i%3]);balloon.scale.setScalar(.8);scene.add(balloon);};
    const bal={x:0,y:-1.6,vx:0,vy:0,tx:0,ty:-1.6,alive:false,inv:0,t:0};

    /* particles */
    const parts=[];const partGeo=new THREE.SphereGeometry(.06,8,6);
    function burst(pos,cssCol,n,spd,size){const col=new THREE.Color(cssCol);for(let i=0;i<n;i++){const m=new THREE.Mesh(partGeo,new THREE.MeshStandardMaterial({color:col,roughness:.3}));m.position.copy(pos);const s=(size||1)*rnd(.5,1.6);m.scale.setScalar(s);scene.add(m);const a=rnd(0,6.28),e=rnd(-.4,1),sp=rnd(.4,1)*spd;parts.push({m,vx:Math.cos(a)*sp*(1-Math.abs(e)*.3),vy:e*sp+1,vz:Math.sin(a)*sp,life:rnd(.7,1.4)});}}

    /* state */
    const G={phase:'intro',stage:1,def:null,lives:3,score:0,dodged:0,throwsLeft:0,cool:1.2,darts:[],pending:[],anger:0,mood:null,moodT:0,clearT:0,facePaints:0,flying:null,shake:0,time:0,respawn:0,over:false,hit:false,best:0};
    try{G.best=+localStorage.getItem('ow_dg_best')||0;G.last=+localStorage.getItem('ow_dg_last')||0;}catch(e){}
    const drawLives=()=>{lives.replaceChildren(...[0,1,2].map(i=>h('i',{class:'dg-life'+(i<G.lives?'':' gone'),style:{background:LIFE_CSS[i]}})));};
    const setScore=()=>{scoreEl.textContent=G.score;prevEl.textContent=(G.last?'Last '+G.last+' · ':'')+'Best '+Math.max(G.best,G.score);};setScore();

    /* man animation: idle -> wind -> throw -> recover */
    const A={phase:'idle',t:0,dur:.4,cb:null,fake:false};
    function manThrow(def,cb,fake){A.phase='wind';A.t=0;A.dur=def.wind;A.cb=cb;A.fake=!!fake;S('throw');}
    const ease=t=>t*t*(3-2*t);
    function poseArm(dt){
      const R=MP.R,e=ease(clamp(A.t/A.dur,0,1));let sh=-.12,el=-.45;
      if(A.phase==='wind'){sh=lerp(-.12,-1.15,e);el=lerp(-.45,-2.1,e);}
      else if(A.phase==='throw'){sh=lerp(-1.15,-1.62,e);el=lerp(-2.1,-.12,e);}
      else if(A.phase==='recover'){sh=lerp(-1.62,-.12,e);el=lerp(-.12,-.45,e);}
      R.sh.rotation.x=sh;R.el.rotation.x=el;R.sh.rotation.z=.08;
      A.t+=dt;
      if(A.phase==='wind'&&A.t>=A.dur){A.phase='throw';A.t=0;A.dur=.11;}
      else if(A.phase==='throw'){if(A.t>=A.dur*.55&&A.cb){const f=A.cb;A.cb=null;f();}if(A.t>=A.dur){A.phase='recover';A.t=0;A.dur=.3;}}
      else if(A.phase==='recover'&&A.t>=A.dur){A.phase='idle';A.t=0;}
      MP.handDart.visible=A.phase!=='throw'||A.t<A.dur*.55;
    }
    function face(dt){
      const an=G.anger;let m=lerp(.55,-1,an),browA=lerp(.1,.62,an),mouthO=0,browY=0,teeth=an>.65?1:0,wide=1;
      if(G.mood){G.moodT-=dt;if(G.moodT<=0)G.mood=null;else if(G.mood==='smirk'){m=1;browA=-.1;teeth=1;}else if(G.mood==='shock'){mouthO=1;browA=-.35;browY=.03;m=0;teeth=0;wide=1.25;}else if(G.mood==='rage'){m=-1;browA=.75;teeth=1;}}
      const rs=MP.brow;rs[0].rotation.z=-browA;rs[1].rotation.z=browA;rs[0].position.y=rs[1].position.y=.125+browY-an*.012;
      MP.lid[0].rotation.z=-browA*.5;MP.lid[1].rotation.z=browA*.5;MP.lid.forEach(l=>{l.position.y=.1+browY*.5-an*.03;l.scale.y=1+an*.7;});
      MP.smile.visible=!mouthO;MP.smile.rotation.z=m>=0?Math.PI:0;MP.smile.scale.set(1+Math.abs(m)*.25,Math.max(.25,Math.abs(m)),1);MP.smile.position.y=m>=0?.01:-.012;
      MP.teeth.visible=!mouthO&&teeth>0;MP.teeth.scale.y=.6+an;MP.teeth.position.y=m>=0?-.012:-.02;
      MP.oh.visible=!!mouthO;MP.mouth.position.y=-.1;
      MP['eye-1'].scale.set(1.15*wide,wide,.7);MP['eye1'].scale.set(1.15*wide,wide,.7);
      /* pupils follow the balloon */
      const lx=clamp((bal.x-0)*.006,-.012,.012),ly=clamp((bal.y-.6)*.004,-.01,.01);MP.pupil.forEach((p,i)=>{p.position.x=(i?.08:-.08)+lx;p.position.y=.05+ly;});
      tmpC.copy(skinCol).lerp(redCol,clamp(an*.85+(G.mood==='rage'?.2:0),0,1));MP.skinM.color.copy(tmpC);
      /* body language */
      const L=MP.L;man.rotation.z=0;let shake=an>.55?(an-.55)/.45:0;
      man.position.x=Math.sin(G.time*45)*.012*shake*shake;
      L.sh.rotation.x=lerp(.05,-.35,shake)+(an>.5?Math.sin(G.time*14)*.5*shake:0);L.sh.rotation.z=-.08-shake*.1;L.el.rotation.x=lerp(-.25,-1.5,shake);
      head_bob();
      function head_bob(){MP.head.rotation.x=Math.sin(G.time*(2+an*8))*.03*(1+an*2);MP.head.rotation.z=Math.sin(G.time*1.3)*.02*(an+.3);man.position.y=MAN_Y+(G.mood==='smirk'?Math.abs(Math.sin(G.time*10))*.12:0);}
    }

    /* throwing */
    function spawnDart(aimX,aimY,def,opt){
      const hp=new THREE.Vector3();MP.R.hand.getWorldPosition(hp);hp.z+=.2;
      const d=makeDart();scene.add(d);
      const dist=Math.abs(PZ-hp.z);const time=dist/def.speed;
      G.darts.push({m:d,sx:hp.x,sy:hp.y,sz:hp.z,ex:aimX,ey:aimY,t:0,T:time,off:0,amp:opt.curve||0,ph:rnd(0,6.28),done:false,hitChecked:false,prog:0,prev:0});
    }
    function aimPoint(def,T){const lead=def.lead*T;return{x:clamp(bal.x+bal.vx*lead,-X_MAX,X_MAX),y:clamp(bal.y+bal.vy*lead,Y_MIN,Y_MAX)};}
    function doThrow(def){
      const kind=def.kinds[Math.floor(Math.random()*def.kinds.length)];
      const fake=kind==='fake';
      const release=()=>{
        const hp=new THREE.Vector3();MP.R.hand.getWorldPosition(hp);const T=Math.abs(PZ-hp.z)/def.speed;const a=aimPoint(def,T);
        const mk=(dx,dy,opt)=>spawnDart(clamp(a.x+dx,-X_MAX-.3,X_MAX+.3),clamp(a.y+dy,Y_MIN-.3,Y_MAX+.3),def,opt||{});
        if(kind==='double'){mk(-.85,0);mk(.85,.0);}
        else if(kind==='triple'){mk(-1.15,0);mk(0,0);mk(1.15,0);}
        else if(kind==='curve'){mk(0,0,{curve:rnd(.9,1.5)*(Math.random()<.5?-1:1)});}
        else if(kind==='rapid'){mk(0,0);G.pending.push({t:.26,fn:()=>{const b=aimPoint(def,T);spawnDart(b.x,b.y,def,{});S('throw');}},{t:.52,fn:()=>{const b=aimPoint(def,T);spawnDart(b.x,b.y,def,{});S('throw');}});}
        else if(kind==='fake'){G.pending.push({t:.45,fn:()=>{const b=aimPoint(def,T);spawnDart(b.x,b.y,def,{});S('whoosh');}});}
        else mk(0,0);
      };
      manThrow(def,release,fake);
    }

    /* effects when something happens */
    const screenPos=(w)=>{const p=w.clone().project(cam);return{x:(p.x*.5+.5)*fxCv.clientWidth,y:(-p.y*.5+.5)*fxCv.clientHeight};};
    function popBalloon(){
      const wp=new THREE.Vector3(bal.x,bal.y,PZ);burst(wp,LIFE_CSS[balloonCol%3],36,5,1.1);S('pop');setTimeout(()=>S('splat'),60);
      scene.remove(balloon);balloon=null;bal.alive=false;
      const sp=screenPos(wp),W=fxCv.clientWidth,H=fxCv.clientHeight,k=Math.min(W,H),col=LIFE_CSS[balloonCol%3];
      const dpr=fxCv.width/W;fx.splat(sp.x*dpr,sp.y*dpr,col,k*.15*dpr);
      setTimeout(()=>fx.splat((sp.x+rnd(-.28,.28)*W)*dpr,(sp.y+rnd(-.18,.18)*H)*dpr,col,k*.08*dpr),90);setTimeout(()=>fx.splat((sp.x+rnd(-.3,.3)*W)*dpr,(sp.y+rnd(-.2,.2)*H)*dpr,col,k*.06*dpr),170);
      G.shake=.5;G.mood='smirk';G.moodT=1.6;G.anger=Math.max(0,G.anger-.12);
      G.lives--;drawLives();flash('POP!');
      if(G.lives<=0){G.phase='dying';G.clearT=1.5;}else{G.respawn=1.1;}
    }
    function paintFace(){
      const col=PAINT[(G.stage-1)%PAINT.length];
      if(G.facePaints>=3){MP.faceCv.getContext('2d').clearRect(0,0,1024,512);G.facePaints=0;}
      const cx=512*.5/1+0,x=1024*.25+rnd(-26,26),y=256+rnd(-34,18);faceFx.splat(x,y,col,rnd(46,64));
      G.facePaints++;MP.faceTex.needsUpdate=true;
      const hp=new THREE.Vector3();MP.head.getWorldPosition(hp);hp.z+=.35;burst(hp,col,44,4.2,1);burst(hp,'#ffffff',8,2.5,.6);
      G.mood='shock';G.moodT=1.2;G.anger=Math.min(1,G.anger+.14);S('splat');S('grr');G.shake=.25;
    }
    function startStage(n){
      G.stage=n;G.def=stageDef(n);G.throwsLeft=G.def.throws;G.cool=1.4;G.phase='play';stageEl.textContent='Stage '+n;
      showBanner('Stage '+n,n===1?'Drag to move':(G.def.kinds.includes('fake')&&n===8?'Watch for fakes':null),1500);
    }

    /* update */
    let X_MAX=1.5,Y_MIN=-2.4,Y_MAX=2.6;
    function layout(){const w=root.clientWidth||window.innerWidth,hh=root.clientHeight||window.innerHeight;renderer.setSize(w,hh,false);cv3.style.width=w+'px';cv3.style.height=hh+'px';cam.aspect=w/hh;cam.updateProjectionMatrix();
      const dpr=Math.min(2,window.devicePixelRatio||1);fxCv.style.width=w+'px';fxCv.style.height=hh+'px';
      if(fxCv.width!==Math.round(w*dpr)||fxCv.height!==Math.round(hh*dpr)){const keep=document.createElement('canvas');keep.width=fxCv.width;keep.height=fxCv.height;if(keep.width)keep.getContext('2d').drawImage(fxCv,0,0);fxCv.width=Math.round(w*dpr);fxCv.height=Math.round(hh*dpr);if(keep.width)fx.c.drawImage(keep,0,0,fxCv.width,fxCv.height);}
      const dz=cam.position.z-PZ,hy=Math.tan(cam.fov*Math.PI/360)*dz,hx=Math.min(hy*cam.aspect,3.6);X_MAX=hx*.84;Y_MIN=-hy*.5+.2;Y_MAX=hy*.78;}
    layout();
    const onResize=()=>layout();window.addEventListener('resize',onResize);

    /* input: the balloon follows your finger, a little above it */
    const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
    function pointTo(ev){const r=cv3.getBoundingClientRect();ndc.set(((ev.clientX-r.left)/r.width)*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);const d=ray.ray.direction,t=(PZ-ray.ray.origin.z)/d.z;const px=ray.ray.origin.x+d.x*t,py=ray.ray.origin.y+d.y*t;bal.tx=clamp(px,-X_MAX,X_MAX);bal.ty=clamp(py+.9,Y_MIN,Y_MAX);}
    let down=false;
    root.addEventListener('pointerdown',e=>{if(e.target.closest('button,.dg-ov'))return;down=true;ac();try{root.setPointerCapture(e.pointerId);}catch(_){}pointTo(e);});
    root.addEventListener('pointermove',e=>{if(down)pointTo(e);});
    const up=()=>{down=false;};root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
    const keys={};const kd=e=>{keys[e.key]=true;};const ku=e=>{keys[e.key]=false;};window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);

    function resolveDart(d){
      /* the dart crosses the balloon plane */
      const px=d.ex+d.off,py=d.ey;const dx=(px-bal.x)/(.53+.07),dy=(py-bal.y)/(.62+.07);const hit=bal.alive&&bal.inv<=0&&dx*dx+dy*dy<1;
      if(hit){d.done=true;scene.remove(d.m);popBalloon();return;}
      if(bal.alive){G.dodged++;G.score+=10*Math.min(5,G.stage);setScore();S('dodge');G.anger=Math.min(1,G.anger+.028);
        if(Math.hypot(px-bal.x,py-bal.y)<1.05)flash('Close!');
        if(G.anger>.5&&Math.random()<.35){G.mood='rage';G.moodT=.5;}
        if(G.anger>.45&&Math.random()<.12)S('grr');}
      S('whoosh');
    }
    function update(dt){
      G.time+=dt;
      /* balloon */
      if(keys.ArrowLeft||keys.a)bal.tx-=7*dt;if(keys.ArrowRight||keys.d)bal.tx+=7*dt;if(keys.ArrowUp||keys.w)bal.ty+=7*dt;if(keys.ArrowDown||keys.s)bal.ty-=7*dt;
      bal.tx=clamp(bal.tx,-X_MAX,X_MAX);bal.ty=clamp(bal.ty,Y_MIN,Y_MAX);
      if(bal.alive&&balloon){const sp=7.5,dx=bal.tx-bal.x,dy=bal.ty-bal.y,d=Math.hypot(dx,dy)||1,st=Math.min(d,sp*dt);const nx=bal.x+dx/d*st,ny=bal.y+dy/d*st;bal.vx=(nx-bal.x)/dt;bal.vy=(ny-bal.y)/dt;bal.x=nx;bal.y=ny;bal.t+=dt;
        balloon.position.set(bal.x+Math.sin(bal.t*2)*.03,bal.y+Math.sin(bal.t*1.7)*.05,PZ);balloon.rotation.z=-bal.vx*.02+Math.sin(bal.t*1.5)*.04;balloon.rotation.x=bal.vy*.01;balloon.userData.str.rotation.z=bal.vx*.03;
        bal.inv=Math.max(0,bal.inv-dt);balloon.visible=bal.inv<=0||Math.floor(bal.t*12)%2===0;}
      /* flow */
      if(G.phase==='intro'){bal.x=bal.tx=0;bal.y=-1.1;bal.ty=-1.1;if(balloon)balloon.position.set(0,-1.1+Math.sin(G.time*1.7)*.08,PZ);}
      if(G.phase==='play'){
        if(!bal.alive){G.respawn-=dt;if(G.respawn<=0){setBalloon(3-G.lives);bal.alive=true;bal.x=bal.tx=0;bal.y=bal.ty=-1.8;bal.inv=1.8;bal.t=0;}}
        else{G.cool-=dt;if(G.cool<=0&&G.throwsLeft>0&&A.phase==='idle'&&!G.pending.length){G.throwsLeft--;G.cool=G.def.gap+rnd(0,.35);doThrow(G.def);}
          if(G.throwsLeft===0&&A.phase==='idle'&&!G.darts.length&&!G.pending.length){G.phase='clear';G.clearT=0;G.flying=null;}}
      }else if(G.phase==='clear'){
        G.clearT+=dt;
        if(!G.flying&&G.clearT>.5){const col=PAINT[(G.stage-1)%PAINT.length];const m=new THREE.Mesh(new THREE.SphereGeometry(.3,20,16),new THREE.MeshPhysicalMaterial({color:new THREE.Color(col),roughness:.12,clearcoat:1,transparent:true,opacity:.95}));m.scale.y=1.15;scene.add(m);G.flying={m,t:0,sx:bal.x,sy:bal.y,sz:PZ};S('whoosh');}
        if(G.flying){const f=G.flying;f.t+=dt/.85;const hp=new THREE.Vector3();MP.head.getWorldPosition(hp);hp.z+=.3;const k=clamp(f.t,0,1);f.m.position.set(lerp(f.sx,hp.x,k),lerp(f.sy,hp.y,k)+Math.sin(k*Math.PI)*1.3,lerp(f.sz,hp.z,k));f.m.rotation.z+=dt*7;
          if(f.t>=1){scene.remove(f.m);G.flying=null;paintFace();G.score+=100*G.stage;setScore();flash('STAGE CLEAR  +'+100*G.stage);S('clear');showBanner('Stage '+G.stage+' clear!',null,1600);G.phase='after';G.clearT=0;}}
      }else if(G.phase==='after'){G.clearT+=dt;fx.wipe(.04);if(G.clearT>2.1)startStage(G.stage+1);}
      else if(G.phase==='dying'){G.clearT-=dt;if(G.clearT<=0)finish();}
      /* queued throws */
      for(let i=G.pending.length-1;i>=0;i--){G.pending[i].t-=dt;if(G.pending[i].t<=0){const p=G.pending.splice(i,1)[0];p.fn();}}
      /* darts */
      for(let i=G.darts.length-1;i>=0;i--){const d=G.darts[i];d.t+=dt;const p=d.t/d.T;d.prog=p;
        const off=d.amp?d.amp*Math.sin(Math.min(1,p)*Math.PI*1.6+d.ph)*(1-Math.min(1,p))*1.2:0;d.off=off;
        const sx=d.sx,sy=d.sy,sz=d.sz,ex=d.ex,ey=d.ey,pz=PZ;
        const x=lerp(sx,ex,p)+off,y=lerp(sy,ey,p)+(p<1?Math.sin(p*Math.PI)*.15:0),z=lerp(sz,pz,p);
        const nx=lerp(sx,ex,p+.02)+(d.amp?d.amp*Math.sin(Math.min(1,p+.02)*Math.PI*1.6+d.ph)*(1-Math.min(1,p+.02))*1.2:0),ny=lerp(sy,ey,p+.02),nz=lerp(sz,pz,p+.02);
        d.m.position.set(x,y,z);d.m.lookAt(nx,ny,nz);d.m.rotateZ(G.time*12);
        if(!d.hitChecked&&d.prev<1&&p>=1){d.hitChecked=true;d.off=0;resolveDart(d);}
        d.prev=p;
        if(d.done||z>5.5){scene.remove(d.m);G.darts.splice(i,1);}}
      /* particles */
      for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.life-=dt;q.vy-=9*dt;q.m.position.x+=q.vx*dt;q.m.position.y+=q.vy*dt;q.m.position.z+=q.vz*dt;q.m.scale.multiplyScalar(1-dt*.5);if(q.life<=0){scene.remove(q.m);q.m.material.dispose();parts.splice(i,1);}}
      /* arena life */
      panels.forEach((p,i)=>{p.material.color.setHSL((.72+i*.04+G.time*.03+G.anger*.28)%1,.7,.3);});
      rimA.intensity=1.1+Math.sin(G.time*3)*.3+G.anger*1.2;
      const hot=new THREE.Color(0xfff1c4).lerp(new THREE.Color(0xff6a4a),G.anger*.7);spot.color.copy(hot);
      poseArm(dt);face(dt);
      /* camera shake */
      G.shake=Math.max(0,G.shake-dt*1.4);cam.position.set(rnd(-1,1)*G.shake*.12,.8+rnd(-1,1)*G.shake*.12,7);cam.lookAt(0,.2,0);
      /* paint */
      fx.tick(dt);if(faceFx.tick(dt))MP.faceTex.needsUpdate=true;
    }

    /* results */
    let sharePic=null;
    async function finish(){try{sb.rpc('ow_hit',{p_page:'play-dodge'});}catch(e){}
      G.phase='over';S('over');
      let cc=null;try{cc=await OWCountry.myCountry();}catch(e){}
      const pts=Math.min(150,Math.round(G.score/9)+(G.stage-1)*8);let shown=0;
      if(cc&&pts>0&&G.score>0){try{await OWCountry.add('dodge',pts);shown=pts;}catch(e){}}
      const best=G.score>G.best;try{localStorage.setItem('ow_dg_last',G.score);G.last=G.score;if(best)localStorage.setItem('ow_dg_best',G.score);}catch(e){}if(best)G.best=G.score;
      const took=OWCountry.fmtT(Date.now()-(G.t0||Date.now()));const text='I survived '+took+' and dodged '+G.dodged+' dart'+(G.dodged===1?'':'s')+' in Dodge the Darts on OpenWalls. Can you beat my time?';
      const flag=cc?OWCountry.flagOf(cc):'\u{1F3F3}\uFE0F';
      const ov=h('div',{class:'dg-ov'},h('div',{class:'dg-card'},
        h('div',{class:'dg-big'},'Stage '+G.stage),h('h2',null,best?'New best!':'Game over'),
        h('div',{class:'dg-row'},h('div',null,h('b',null,String(G.score)),h('small',null,'Score')),h('div',null,h('b',null,took),h('small',null,'Time')),h('div',null,h('b',null,String(G.dodged)),h('small',null,'Darts dodged')),h('div',null,h('b',null,String(G.best)),h('small',null,'Best'))),
        shown?h('p',{class:'dg-pts'},'+'+shown+' points'):null,
        h('div',{class:'dg-btns'},h('button',{class:'btn small',onclick:()=>OWCountry.shareMenu({text,doShare:shareIt})},'Share'),h('button',{class:'btn small coral',onclick:()=>{ov.remove();reset();}},'Play again'),h('button',{class:'btn small',onclick:exit},'Close')),OWCountry.moreBtn()));
      root.append(ov);
      async function shareIt(){try{renderer.render(scene,cam);const out=document.createElement('canvas');out.width=cv3.width;out.height=cv3.height;const x=out.getContext('2d');x.drawImage(cv3,0,0);x.drawImage(fxCv,0,0,out.width,out.height);
          const u=out.width/400;x.fillStyle='rgba(15,10,30,.72)';x.fillRect(0,out.height-170*u,out.width,170*u);x.fillStyle='#fff';x.textAlign='center';x.font='800 '+(26*u)+'px Poppins, sans-serif';x.fillText('Survived '+took+' \u00b7 '+G.dodged+' dart'+(G.dodged===1?'':'s')+' dodged',out.width/2,out.height-110*u);x.font='600 '+(17*u)+'px Poppins, sans-serif';x.fillText('Dodge the Darts \u00b7 openwalls.app',out.width/2,out.height-62*u);
          const blob=await new Promise(r=>out.toBlob(r,'image/png'));const file=new File([blob],'dodge-the-darts.png',{type:'image/png'});
          await OWCountry.sharePic(blob,'dodge-the-darts.png','Dodge the Darts',text);}catch(e){}}
    }
    function reset(){
      fx.clear();MP.faceCv.getContext('2d').clearRect(0,0,1024,512);MP.faceTex.needsUpdate=true;G.facePaints=0;
      G.darts.forEach(d=>scene.remove(d.m));G.darts=[];G.pending=[];G.lives=3;G.t0=Date.now();G.score=0;G.dodged=0;G.anger=0;G.mood=null;G.respawn=0;setScore();drawLives();
      setBalloon(0);bal.alive=true;bal.x=bal.tx=0;bal.y=bal.ty=-1.5;bal.inv=1.2;startStage(1);
    }

    /* intro */
    drawLives();setBalloon(0);bal.alive=true;
    const intro=h('div',{class:'dg-ov'},h('div',{class:'dg-card'},h('div',{class:'dg-big'},'\u{1F3AF}'),h('h2',null,'Dodge the Darts'),h('p',null,'You are the balloon. Drag to move.'),
      h('button',{class:'btn coral block',onclick:()=>{ac();intro.remove();reset();}},'Start')));
    root.append(intro);

    /* loop */
    let last=performance.now(),raf=0,alive=true;
    function cleanup(){alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',onResize);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);try{renderer.dispose();}catch(e){}}
    function frame(now){if(!alive)return;if(!v.isConnected){cleanup();return;}raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;update(dt);renderer.render(scene,cam);}
    raf=requestAnimationFrame(frame);
    window.__dg={G,bal,fx,popBalloon,paintFace,reset,startStage,cam,man,A,finish,update};
  }
  return{view};
})();
window.OWDodge=OWDodge;
