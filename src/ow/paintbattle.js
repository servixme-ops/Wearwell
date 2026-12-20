/* ---------- OWTPB: Target Paint Battle. Shoot paint balloons at targets on the wall, the spinning canvases and the furniture. 60 seconds. ---------- */
const OWTPB=(()=>{
  const S=(f,...a)=>{try{const s=window.OWMix&&OWMix.Snd;if(s&&s[f])s[f](...a);}catch(e){}};
  const RANKS=[[900,['Paint Legend','Balloon Boss','Dart Master']],[700,['Splash King','Pop Champion','Bullseye Boss']],[500,['Wall Wrecker','Colour Crusher','Sharp Shooter']],[320,['Paint Slinger','Dart Pro','Pop Star']],[180,['Balloon Buddy','Steady Hand','Colour Catcher']],[60,['Splash Rookie','Warming Up','Getting There']],[0,['Nice Try','Dart Newbie','Next Time!']]],rankOf=n=>{const a=RANKS.find(r=>n>=r[0])[1];return a[(Math.random()*a.length)|0];};
  const TY={wall:{pts:10,r:.42,life:5.5},furn:{pts:20,r:.3,life:5.5},canvas:{pts:40,r:.17,life:6.5},float:{pts:30,r:.2,life:4.2},move:{pts:50,r:.26,life:7},gold:{pts:100,r:.24,life:3.6}};
  const BEST='ow_tpb_best';
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const COLS=['#ff3d6e','#ffb02e','#2dd4a0','#3b82f6','#a855f7','#ff7a1a','#ef4444','#22c55e','#ec4899'];
  /* a shiny paint balloon with its points on it */
  function tex(col,pts,gold){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    g.strokeStyle='rgba(60,60,70,.75)';g.lineWidth=3;g.beginPath();g.moveTo(128,196);g.bezierCurveTo(112,214,146,228,126,252);g.stroke();
    g.fillStyle=col;g.beginPath();g.moveTo(128,196);g.lineTo(116,212);g.lineTo(140,212);g.closePath();g.fill();
    g.save();g.beginPath();g.ellipse(128,112,88,100,0,0,7);g.clip();g.fillStyle=col;g.fillRect(0,0,256,256);
    const sh=g.createRadialGradient(170,170,10,150,150,150);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=sh;g.fillRect(0,0,256,256);
    const hl=g.createRadialGradient(92,60,2,92,60,60);hl.addColorStop(0,'rgba(255,255,255,.95)');hl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=hl;g.fillRect(0,0,256,256);g.restore();
    if(gold){g.strokeStyle='#fff3b0';g.lineWidth=6;g.beginPath();g.ellipse(128,112,88,100,0,0,7);g.stroke();}
    g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=7;g.font='900 56px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.strokeText(pts,128,118);g.fillText(pts,128,118);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
  const texC={};const texOf=(col,p,gold)=>{const k=col+p;return texC[k]||(texC[k]=tex(col,p,gold));};

  function start(api){const TIME=window.__TPB_TIME||60;
    const T=THREE,{R,host,st}=api,stage=host.parentNode,ov=(cls)=>{const d=document.createElement('div');d.className='tpb-ov '+(cls||'');stage.append(d);return d;};
    const g={players:1,pi:0,res:[],targets:[],t:0,score:0,shots:0,hits:0,gone:0,colors:new Set(),playing:false,dead:false,spawn:0,gold:[18,42],lastTap:0};
    const hud=document.createElement('div');hud.className='tpb-hud';hud.innerHTML='<div class="tpb-s"><small>POINTS</small><b>0</b></div><div class="tpb-t"><b>60</b></div><div class="tpb-o" style="display:none"><small></small><b>0</b></div><button class="tpb-x" aria-label="Quit">\u2715</button><div class="tpb-bar"><i></i></div>';
    const oBox=hud.querySelector('.tpb-o'),oEl=oBox.querySelector('b'),sEl=hud.querySelector('.tpb-s b'),tEl=hud.querySelector('.tpb-t b'),bar=hud.querySelector('.tpb-bar i');hud.querySelector('.tpb-x').onclick=()=>{if(confirm('Stop the game?')){quit();api.exit&&api.exit();}};
    const ticker=dt=>tick(dt);api.st.ticks.push(ticker);
    function quit(){stopFind();clearInterval(g.poll);try{if(searching)rpc('tpb_cancel');}catch(e){}api.st.mode='throw';g.dead=true;g.playing=false;clearTargets();api.st.ticks=api.st.ticks.filter(f=>f!==ticker);hud.remove();stage.querySelectorAll('.tpb-ov,.tpb-pop').forEach(x=>x.remove());api.setGame(false);}
    /* ----- start sheet ----- */
    /* ----- find someone from another country; nobody online means you play alone ----- */
    const O={flag:c=>{try{return OWCountry.flagOf(c);}catch(e){return '';}}};let findTimer=0,searching=false;
    const stopFind=()=>{clearInterval(findTimer);findTimer=0;searching=false;};
    function intro(){
      const o=ov('tpb-find');let done=false;const fl=c=>{try{return OWCountry.flagOf(c);}catch(e){return '\u{1F310}';}},flags=(typeof OWStranger!=='undefined'&&OWStranger.CODES)?OWStranger.CODES:['NG','BR','US','JP'];
      const fe=h('span',{class:'dw-fl'},'\u{1F310}'),ge=h('span',{class:'dw-fl q'},'?'),msg=h('h2',null,'Finding someone to battle\u2026'),onl=h('p',{class:'dw-online'},h('i'),h('span',null,'\u2026 online'));
      const rot=setInterval(()=>{if(!ge.isConnected){clearInterval(rot);return;}ge.textContent=fl(flags[(Math.random()*flags.length)|0]);},350);
      const end=()=>{done=true;stopFind();clearInterval(rot);try{rpc('tpb_cancel');}catch(e){}};
      const alone=()=>{if(done)return;end();o.remove();g.players=1;round();};const aloneB=h('button',{class:'btn coral block',onclick:alone});const cancelB=h('button',{class:'dw-ghost',style:{marginTop:'8px'},onclick:()=>{end();o.remove();quit();api.exit&&api.exit();}},'Cancel');
      const friends=()=>{end();o.remove();local();};
      o.append(h('div',{class:'tpb-box'},h('div',{class:'dw-pair'},fe,h('i'),ge),msg,
        onl,cancelB,window.OWLang?OWLang.btn():null));const box=o.firstChild;
      let sf=false;try{sf=sessionStorage.getItem('ow_solo')==='1';sessionStorage.removeItem('ow_solo');}catch(e){}if(sf){OWCountry.myCountry().then(c=>{g.myCc=c;alone();});return;}
      (async()=>{let c=null;try{c=await OWCountry.myCountry();}catch(e){}if(done)return;fe.textContent=fl(c);g.myCc=c;
        if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){msg.textContent='Playing alone';setTimeout(alone,900);return;}}
        const t0=Date.now();searching=true;
        const cnt=async()=>{if(done||!onl.isConnected){clearInterval(onT);return;}try{const n=await rpc('tpb_online');onl.lastChild.textContent=Math.max(1,+n||0)+' online';}catch(e){}};const onT=setInterval(cnt,3000);cnt();
        const tick=async()=>{if(done||document.hidden)return;
          try{const r=await rpc('tpb_find',{p_cc:c||''});if(done)return;
            if(r.status==='match'){end();clearInterval(onT);o.remove();return online(r.id);}
            if(Date.now()-t0>12000&&!aloneB.isConnected){msg.textContent='No one else online right now';aloneB.textContent='Play solo instead';box.insertBefore(aloneB,cancelB);}}
          catch(e){end();msg.textContent='Playing alone';setTimeout(alone,900);}};
        tick();findTimer=setInterval(tick,1000);window.addEventListener('pagehide',()=>{try{rpc('tpb_cancel');}catch(e){}},{once:true});
      })();}
    /* friends on one phone: take turns */
    function local(){const o=ov();const sel=h('div',{class:'tpb-pl'});g.players=2;const mk=()=>sel.replaceChildren(...[2,3,4].map(n=>h('button',{class:n===g.players?'on':'',onclick:()=>{g.players=n;mk();S('click');}},String(n))));mk();
      o.append(h('div',{class:'tpb-box'},h('div',{class:'tpb-em'},'\u{1F4F1}'),h('h2',null,'Pass the phone'),h('div',{class:'tpb-lab'},'Players'),sel,h('button',{class:'btn coral block',onclick:()=>{o.remove();round();}},'Start'),h('button',{class:'btn block ghost',style:{marginTop:'6px'},onclick:()=>{o.remove();quit();}},'Cancel')));}
    /* online: both phones get the same balloons at the same time and the server keeps the scores */
    async function online(id){
      try{const s=await rpc('tpb_state',{p_id:id});if(!s)throw 0;g.online={id,off:s.now-Date.now(),started:s.started,theirCc:s.their_cc,myCc:s.my_cc,side:s.side};g.rng=mulberry(s.seed);g.players=1;round();}
      catch(e){g.players=1;round();}}
    let busyP=false;const pollOnline=async(done)=>{const on=g.online;if(!on||busyP)return null;busyP=true;try{await rpc('tpb_score',{p_id:on.id,p_score:g.score,p_hits:g.hits,p_done:!!done});const s=await rpc('tpb_state',{p_id:on.id});if(s){on.off=s.now-Date.now();on.their=s;oEl.textContent=s.their_score;}return s;}catch(e){return null;}finally{busyP=false;}};
    function round(){g.score=0;g.shots=0;g.hits=0;g.gone=0;g.colors=new Set();g.t=0;g.spawn=.4;g.gold=[srnd(14,20),srnd(38,46)];
      const o=ov('tpb-cd'),on=g.online;const who=on?'You vs '+(O&&O.flag?O.flag(on.theirCc):''):(g.players>1?'Player '+(g.pi+1):'');o.append(h('div',{class:'tpb-who'},who));const n=h('div',{class:'tpb-n'});o.append(n);
      const pop=txt=>{n.textContent=txt;n.style.animation='none';void n.offsetWidth;n.style.animation='';};
      if(on){let last=-1,tm=setInterval(()=>{if(g.dead){clearInterval(tm);return;}const ms=on.started-(Date.now()+on.off),sec=Math.ceil(ms/1000);
          if(ms<=0){clearInterval(tm);g.t=Math.min(12,-ms/1000);pop('GO!');S('count',0);setTimeout(()=>{o.remove();play();},350);return;}
          if(sec!==last){last=sec;pop(sec>3?'':sec);if(sec<=3)S('count',Math.max(sec,1));}},80);return;}
      let k=3;const step=()=>{if(g.dead)return;if(k>0){pop(k);S('count',k);k--;setTimeout(step,850);}else{pop('GO!');S('count',0);setTimeout(()=>{o.remove();play();},600);}};step();}
    function play(){g.playing=true;api.setGame(true);stage.append(hud);if(g.online&&O&&O.flag&&!hud.querySelector('.tpb-vs')){const vs=document.createElement('div');vs.className='tpb-vs';vs.textContent=O.flag(g.online.myCc)+' vs '+O.flag(g.online.theirCc);hud.append(vs);}api.st.mode='game';api.st.running=true;upHud();
      if(g.online){oBox.style.display='';oBox.querySelector('small').textContent=(O&&O.flag?O.flag(g.online.theirCc):'')+' THEM';oEl.textContent='0';clearInterval(g.poll);g.poll=setInterval(()=>pollOnline(false),1200);}else oBox.style.display='none';}
    /* ----- targets ----- */
    const camP=new T.Vector3();
    function screenOf(v){const r=host.getBoundingClientRect();camP.copy(v).project(R.cam);return{x:r.left+(camP.x+1)/2*r.width,y:r.top+(1-camP.y)/2*r.height,ok:camP.z<1};}
    function onPlane(fx,fy,zp){const r=host.getBoundingClientRect(),ndc=new T.Vector2(fx*2-1,-(fy*2-1)),ray=new T.Raycaster();ray.setFromCamera(ndc,R.cam);const pl=new T.Plane(new T.Vector3(0,0,1),-zp),p=new T.Vector3();return ray.ray.intersectPlane(pl,p)?p:null;}
    function mkMesh(kind,r,col){const pts=TY[kind].pts,m=new T.Mesh(new T.PlaneGeometry(r*2.3,r*2.3),new T.MeshBasicMaterial({map:texOf(col,pts,kind==='gold'),transparent:true,depthWrite:false}));m.userData.nohit=true;m.renderOrder=20;return m;}
    const pickCol=()=>COLS[Math.floor(Math.random()*COLS.length)];
    function free(p){return g.targets.every(t=>t.dead||!t.pos||t.pos.distanceTo(p)>.9);}
    function spawnOne(kind){
      const z0=api.z0;let t=null;
      if(kind==='canvas'){const cs=api.st.cans;if(!cs.length)return spawnOne('wall');const c=cs[Math.floor(Math.random()*cs.length)];if(g.targets.some(x=>x.c===c&&!x.dead))return false;
        const col=pickCol(),m=mkMesh('canvas',TY.canvas.r*(c.sc||1),col),p=new T.Vector3(c.g.position.x+rnd(-.2,.2),c.g.position.y+rnd(-.2,.2),z0+.35);m.position.copy(p);R.scene.add(m);t={kind,m,c,col,pos:p,r:TY.canvas.r*(c.sc||1),bill:1,y0:p.y,ph:Math.random()*6,bob:1};}
      else if(kind==='furn'){const its=R.items.filter(i=>i.kind==='furniture');let best=null;
        for(let k=0;k<8&&!best&&its.length;k++){const it=its[Math.floor(Math.random()*its.length)],pt=new T.Vector3(it.x,rnd(.3,.7)*(it.scale||1),it.z),ray=new T.Raycaster(),dir=pt.clone().sub(R.cam.position).normalize();ray.set(R.cam.position,dir);
          const objs=[];R.scene.traverse(o=>{if(o.isMesh&&o.visible&&!(function(x){while(x){if(x.userData&&x.userData.nohit)return true;x=x.parent;}return false;})(o))objs.push(o);});const hs=ray.intersectObjects(objs,false);
          if(hs.length){const hh=hs[0],n=hh.face?hh.face.normal.clone().transformDirection(hh.object.matrixWorld):new T.Vector3(0,0,1);if(n.dot(dir)>0)n.negate();if(hh.point.y>.2&&hh.point.z>z0+.25&&hh.point.distanceTo(pt)<1.1){const p=hh.point.clone().addScaledVector(n,.2);if(free(p))best=p;}}}
        if(!best)return spawnOne(Math.random()<.5?'wall':'float');const col=pickCol(),m=mkMesh('furn',TY.furn.r,col);m.position.copy(best);R.scene.add(m);t={kind,m,col,pos:best,r:TY.furn.r,bill:1,y0:best.y,ph:Math.random()*6,bob:1};}
      else{const zp=kind==='wall'?z0+rnd(.3,.55):kind==='move'?z0+.45:z0+rnd(.7,1.3);let p=null;
        let vmv=null;if(kind==='move'){try{const q=new T.Vector3(0,1.25,zp).project(R.cam);vmv=Math.min(.7,Math.max(.15,(1-q.y)/2+rnd(-.07,.07)));}catch(e){vmv=null;}}
        for(let k=0;k<8&&!p;k++){const q=onPlane(rnd(.12,.88),vmv!=null?vmv:rnd(.13,.6),zp);if(q&&free(q))p=q;}if(!p)return false;
        const ty=TY[kind],col=kind==='gold'?'#ffc928':pickCol(),m=mkMesh(kind,ty.r,col);m.position.copy(p);R.scene.add(m);t={kind,m,col,pos:p,r:ty.r,bill:1,y0:p.y,ph:Math.random()*6,bob:kind==='wall'||kind==='float'};
        if(kind==='move'){const a=onPlane(.08,vmv!=null?vmv:.3,zp),b=onPlane(.92,vmv!=null?vmv:.3,zp);t.xa=a?a.x:-2;t.xb=b?b.x:2;t.vx=(Math.random()<.5?-1:1)*rnd(1,1.5);}
        if(kind==='gold'){const a=onPlane(.1,.15,zp),b=onPlane(.9,.6,zp);t.xa=a.x;t.xb=b.x;t.ya=b.y;t.yb=a.y;t.vx=(Math.random()<.5?-1:1)*rnd(1.4,2);t.vy=rnd(.8,1.3);}}
      t.life=TY[kind].life;t.age=0;t.pts=TY[kind].pts;t.s=.01;g.targets.push(t);S('spawn',kind==='gold');return true;}
    function worldPos(t){const v=new T.Vector3();t.m.updateWorldMatrix(true,false);t.m.getWorldPosition(v);return v;}
    function kill(t,fast){t.dead=true;t.fade=fast?.12:.25;t.fk=0;}
    function clearTargets(){darts.forEach(d=>R.scene.remove(d.m));darts.length=0;g.targets.forEach(t=>{if(t.m.parent)t.m.parent.remove(t.m);t.m.material.dispose();t.m.geometry.dispose();});g.targets=[];}
    const rr=()=>g.rng?g.rng():Math.random(),srnd=(a,b)=>a+rr()*(b-a);
    function chooseKind(){const r=rr();return r<.2?'wall':r<.38?'furn':r<.5?'canvas':r<.66?'float':'move';}
    /* ----- taps ----- */
    function tap(x,y){if(!g.playing||g.dead)return;const now=performance.now();if(now-g.lastTap<140)return;g.lastTap=now;
      let hit=null,bs=-1;g.targets.forEach(t=>{if(t.dead||t.locked)return;const wp=worldPos(t),c=screenOf(wp);if(!c.ok)return;const e=screenOf(wp.clone().addScaledVector(new T.Vector3().setFromMatrixColumn(R.cam.matrixWorld,0),t.r)),pr=Math.hypot(e.x-c.x,e.y-c.y)*1.12+12,d=Math.hypot(x-c.x,y-c.y);if(d<=pr&&t.pts>bs){bs=t.pts;hit={t,c};}});
      g.shots++;
      const aim=hit?hit.c:{x,y};const pk=api.pick(aim.x,aim.y)||api.pick(x,y);if(!pk)return;
      if(hit)hit.t.locked=true;
      const goal=hit?worldPos(hit.t):pk.p.clone();S('dart');
      dart(goal,()=>{
        if(g.dead)return;
        if(hit){const t=hit.t;g.hits++;g.score+=t.pts;g.colors.add(t.col);kill(t,true);api.burstAt(goal,t.col);api.landed(pk,t.col);const c=screenOf(goal);popup('+'+t.pts,c.x,c.y,t.kind==='gold'?'gold':'hit');S(t.kind==='gold'?'gold':'hit',t.pts);upHud(true);}
        else{const c=screenOf(pk.p);popup('Miss',c.x,c.y,'miss');S('miss');stick(pk.p,goal);}});}
    /* the dart: thrown from the bottom of the screen, it spins a little and sticks where it lands */
    const darts=[];
    function dartMesh(){const gp=new T.Group(),sh=new T.Mesh(new T.CylinderGeometry(.006,.006,.2,6),new T.MeshBasicMaterial({color:'#2b2f3a'})),tip=new T.Mesh(new T.ConeGeometry(.012,.05,8),new T.MeshBasicMaterial({color:'#c9ccd6'}));tip.position.y=.125;
      const fm=new T.MeshBasicMaterial({color:'#ff3d6e',side:T.DoubleSide});[0,Math.PI/2].forEach(r=>{const f=new T.Mesh(new T.PlaneGeometry(.07,.08),fm);f.position.y=-.1;f.rotation.y=r;gp.add(f);});gp.add(sh,tip);gp.traverse(o=>{o.userData.nohit=true;});return gp;}
    function dart(goal,cb){const m=dartMesh(),from=R.cam.localToWorld(new T.Vector3(rnd(-.12,.12),-.32,-.7)),dir=goal.clone().sub(from).normalize();m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);m.position.copy(from);R.scene.add(m);darts.push({m,from,goal,dir,t:0,T0:.2,cb,stuck:0});}
    function stick(p,goal){const d=darts.find(x=>x.m.position.distanceTo(goal)<.05&&x.done);if(d){d.stuck=1.4;}}
    function stepDarts(dt){for(let i=darts.length-1;i>=0;i--){const d=darts[i];if(!d.done){d.t+=dt;const k=Math.min(1,d.t/d.T0);d.m.position.lerpVectors(d.from,d.goal,k);d.m.rotateY(dt*20);if(k>=1){d.done=true;const cb=d.cb;d.cb=null;if(cb)cb();if(!d.stuck){R.scene.remove(d.m);darts.splice(i,1);}}}else{d.stuck-=dt;if(d.stuck<=0){R.scene.remove(d.m);darts.splice(i,1);}}}}
    function popup(txt,x,y,cls){const r=stage.getBoundingClientRect(),d=document.createElement('div');d.className='tpb-pop '+cls;d.textContent=txt;d.style.left=(x-r.left)+'px';d.style.top=(y-r.top)+'px';stage.append(d);setTimeout(()=>d.remove(),1000);}
    function upHud(bump){sEl.textContent=g.score;if(bump){sEl.parentNode.classList.remove('bump');void sEl.offsetWidth;sEl.parentNode.classList.add('bump');}}
    /* ----- the game loop ----- */
    let lastSec=-1;
    function tick(dt){
      stepDarts(dt);
      g.targets.forEach(t=>{
        if(t.dead){t.fk+=dt;const k=Math.min(1,t.fk/t.fade);t.m.scale.setScalar(1+k*.8);t.m.material.opacity=1-k;if(k>=1){if(t.m.parent)t.m.parent.remove(t.m);t.m.material.dispose();t.m.geometry.dispose();t.gone=true;}return;}
        if(t.locked)return;
        t.age+=dt;t.s=Math.min(1,t.s+dt*6);t.m.scale.setScalar(t.s);
        if(t.bob){t.m.position.y=t.y0+Math.sin(t.age*2+t.ph)*.1;t.pos=t.m.position;}
        if(t.kind==='move'){t.m.position.x+=t.vx*dt;if(t.m.position.x<t.xa){t.m.position.x=t.xa;t.vx=Math.abs(t.vx);}if(t.m.position.x>t.xb){t.m.position.x=t.xb;t.vx=-Math.abs(t.vx);}t.pos=t.m.position;}
        if(t.kind==='gold'){const p=t.m.position;p.x+=t.vx*dt;p.y+=t.vy*dt;if(p.x<t.xa){p.x=t.xa;t.vx=Math.abs(t.vx);}if(p.x>t.xb){p.x=t.xb;t.vx=-Math.abs(t.vx);}if(p.y<t.ya){p.y=t.ya;t.vy=Math.abs(t.vy);}if(p.y>t.yb){p.y=t.yb;t.vy=-Math.abs(t.vy);}t.pos=p;}
        if(t.bill&&t.kind!=='gold')t.m.quaternion.copy(R.cam.quaternion);else if(t.bill)t.m.quaternion.copy(R.cam.quaternion);
        const left=t.life-t.age;t.m.material.opacity=left<.8?(Math.sin(left*24)>0?1:.35):1;
        if(left<=0){g.gone++;kill(t,true);}});
      g.targets=g.targets.filter(t=>!t.gone);
      if(!g.playing)return;
      g.t=g.online?Math.max(0,(Date.now()+g.online.off-g.online.started)/1000):g.t+dt;const left=Math.max(0,TIME-g.t);tEl.textContent=Math.ceil(left);bar.style.width=(left/TIME*100)+'%';hud.classList.toggle('low',left<=10);
      const sec=Math.ceil(left);if(sec!==lastSec){lastSec=sec;if(sec<=10&&sec>0)S('tick',sec<=3);}
      g.spawn-=dt;const live=g.targets.filter(t=>!t.dead).length;
      if(g.spawn<=0&&live<4){g.spawn=srnd(.55,1.1);if(g.gold.length&&g.t>=g.gold[0]){g.gold.shift();spawnOne('gold');}else spawnOne(chooseKind());}
      if(left<=0){g.playing=false;finishRound();}}
    /* ----- end of a round ----- */
    function finishRound(){S('horn');g.res.push({name:g.online?'You':'Player '+(g.pi+1),score:g.score,hits:g.hits,shots:g.shots,gone:g.gone,colors:g.colors.size});
      popup('Time!',stage.getBoundingClientRect().left+stage.clientWidth/2,stage.getBoundingClientRect().top+stage.clientHeight/2,'time');
      if(g.online){clearInterval(g.poll);setTimeout(async()=>{if(g.dead)return;const o=ov();o.append(h('div',{class:'tpb-box'},h('div',{class:'tpb-em'},'\u23F3'),h('h2',null,'Waiting for your opponent\u2026'),h('p',{class:'f-hint'},'You scored '+g.score+'.')));
          let s=null;const t0=Date.now();for(let i=0;i<60;i++){s=await pollOnline(true);if(g.dead)return;if(s&&(s.their_done||s.over||s.gone))break;await new Promise(r=>setTimeout(r,500));}
          o.remove();g.online.final=s||g.online.their;results();},400);return;}
      setTimeout(()=>{if(g.dead)return;if(g.pi+1<g.players){g.pi++;clearTargets();const o=ov();o.append(h('div',{class:'tpb-box'},h('div',{class:'tpb-em'},'\u{1F4F1}'),h('h2',null,'Pass the phone'),h('p',{class:'f-hint'},'Player '+g.pi+' scored '+g.res[g.pi-1].score+'.'),h('button',{class:'btn coral block',onclick:()=>{o.remove();round();}},'Player '+(g.pi+1)+', start')));return;}results();},1300);}
    async function results(){clearTargets();hud.remove();api.setGame(false);api.st.mode='throw';
      await new Promise(r=>setTimeout(r,120));let art=null;try{art=api.R.hiPhoto(900);}catch(e){}
      if(g.online){const f=g.online.final||{},cf=c=>c||'';g.res[0].name='You '+(O&&O.flag?O.flag(g.online.myCc):'');g.res.push({name:'Opponent '+(O&&O.flag?O.flag(g.online.theirCc):''),score:+f.their_score||0,hits:+f.their_hits||0,shots:0,gone:0,colors:0,them:1});}
      const multi=g.players>1||!!g.online,sorted=g.res.slice().sort((a,b)=>b.score-a.score),top=sorted[0];const mineR=g.res[0];let prev=0;try{prev=+localStorage.getItem(BEST)||0;}catch(e){}
      const isBest=mineR.score>prev&&mineR.score>0;if(isBest)try{localStorage.setItem(BEST,String(mineR.score));}catch(e){}
      const best=Math.max(prev,mineR.score),acc=r=>r.shots?Math.round(r.hits/r.shots*100):0;
      S(isBest?'best':'fanfare');
      let cc=null,bpts=0;if(g.players===1&&window.OWCountry&&mineR.score>0&&g.myCc){const th=g.online?g.res[1]:null,bw=th?(mineR.score>th.score?1:mineR.score<th.score?-1:0):null;bpts=th?Math.min(120,Math.round(mineR.score/12)+(bw>0?30:bw<0?5:15)):Math.min(60,Math.round(mineR.score/12));if(bpts>0){cc={flag:OWCountry.flagOf(g.myCc),name:OWCountry.nameOf(g.myCc)};OWCountry.add('balloon',bpts);}}
      const o=ov('tpb-res'),tile=(l,v)=>h('div',{class:'tpb-tl'},h('small',null,l),h('b',null,v));
      const body=multi?h('div',{class:'tpb-rank-l'},...sorted.map((r,i)=>h('div',{class:'tpb-rr'+(i===0?' w':'')},h('span',null,i+1),h('b',null,r.name),h('em',null,r.them?'':acc(r)+'%'),h('strong',null,r.score)))):
        h('div',{class:'tpb-stats'},tile('Targets hit',top.hits),tile('Accuracy',acc(top)+'%'),tile('Missed shots',top.shots-top.hits),tile('Paint colours',top.colors));
      const title=g.online?(g.res[0].score>g.res[1].score?'You win!':g.res[0].score<g.res[1].score?'They win':'It\u2019s a draw!'):multi?top.name+' wins!':rankOf(top.score);
      const img=art?h('img',{class:'tpb-art',src:art,alt:'Your room artwork'}):null;
      const share=h('button',{class:'tpb-sh'},'\u{1F4E3} Share'),again=h('button',{class:'tpb-ag'},'Play again'),gal=h('button',{class:'tpb-gl'},'Add my wall to the gallery'),cl=h('button',{class:'tpb-cl'},'Close');
      o.append(h('div',{class:'tpb-card'},h('div',{class:'tpb-rk'},title),img,h('small',{class:'tpb-sm'},multi?'Top score':'Total points'),h('div',{class:'tpb-big'},top.score),cc?h('div',{class:'tpb-cc'},cc.flag+' +'+bpts+' points for '+cc.name):null,isBest?h('div',{class:'tpb-new'},'New best!'):null,body,
        h('div',{class:'tpb-bs'},'Best '+best+(multi?'':' \u00b7 targets that got away: '+top.gone)),share,again,gal,cl));
      const blobOf=async()=>{const c=await shareCanvas({title,score:top.score,tiles:multi?null:[['Hits',top.hits],['Accuracy',acc(top)+'%'],['Missed',top.shots-top.hits],['Colours',top.colors]],rank:multi?sorted:null,best,art});return new Promise(r=>c.toBlob(r,'image/png'));};
      const doShare=async()=>{try{const b=await blobOf(),f=new File([b],'target-paint-battle.png',{type:'image/png'});
        if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Target Paint Battle',text:'I scored '+mineR.score+' on OpenWalls! openwalls.app'});return;}catch(e){if(e&&e.name==='AbortError')return;}}
        const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='target-paint-battle.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Picture saved to your phone');}catch(e){toast('Could not make the picture','err');}};
      share.onclick=()=>OWCountry.shareMenu({text:'I scored '+mineR.score+' in Balloon Paint Battle on OpenWalls! Can your country beat me?',doShare});
      again.onclick=()=>{o.remove();quit();setTimeout(()=>api.restart(),50);};
      gal.onclick=async()=>{try{let u=null;try{u=api.R.hiPhoto(1600);}catch(e){}u=u||art;const b=await (await fetch(u)).blob();OWGal.post({kind:'splash',blob:b});}catch(e){toast('Could not get the picture','err');}};
      cl.onclick=()=>{o.remove();quit();api.exit&&api.exit();};}
    api.st.gameTap=tap;const prevQ=quit;OWTPB._pts=()=>g.targets.filter(t=>!t.dead).map(t=>screenOf(worldPos(t)));intro();
    return{quit,tap};}

  /* the picture people share: dark card, the room artwork, the score and the stats */
  async function shareCanvas(o){const W=1080,Hh=o.rank?1500:1440,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');
    const bg=g.createLinearGradient(0,0,0,Hh);bg.addColorStop(0,'#2b1d5a');bg.addColorStop(1,'#0d0f1a');g.fillStyle=bg;g.fillRect(0,0,W,Hh);
    const rr=(x,y,w,h2,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h2,r);g.arcTo(x+w,y+h2,x,y+h2,r);g.arcTo(x,y+h2,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
    g.textAlign='center';g.fillStyle='#fff';g.font='900 64px system-ui,sans-serif';g.fillText('TARGET PAINT BATTLE',W/2,110);
    g.fillStyle='#ffd23f';g.font='900 92px system-ui,sans-serif';g.fillText(o.title,W/2,235);
    let y=290;
    if(o.art){try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=o.art;});const w=900,hh=Math.min(520,w*im.height/im.width);g.save();rr(90,y,w,hh,36);g.clip();g.drawImage(im,90,y,w,hh);g.restore();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=4;rr(90,y,w,hh,36);g.stroke();y+=hh+50;}catch(e){}}
    g.fillStyle='rgba(255,255,255,.7)';g.font='600 40px system-ui,sans-serif';g.fillText(o.rank?'Top score':'Total points',W/2,y+40);
    g.fillStyle='#fff';g.font='900 190px system-ui,sans-serif';g.fillText(String(o.score),W/2,y+205);y+=250;
    if(o.tiles){const tw=225,gap=14,x0=(W-(tw*4+gap*3))/2;o.tiles.forEach((t,i)=>{const x=x0+i*(tw+gap);g.fillStyle='rgba(255,255,255,.1)';rr(x,y,tw,150,24);g.fill();g.fillStyle='rgba(255,255,255,.65)';g.font='600 30px system-ui,sans-serif';g.fillText(t[0],x+tw/2,y+50);g.fillStyle='#fff';g.font='900 58px system-ui,sans-serif';g.fillText(String(t[1]),x+tw/2,y+118);});y+=190;}
    else if(o.rank){o.rank.slice(0,4).forEach((r,i)=>{g.fillStyle=i===0?'rgba(255,210,63,.22)':'rgba(255,255,255,.1)';rr(120,y,840,84,22);g.fill();g.fillStyle='#fff';g.textAlign='left';g.font='800 40px system-ui,sans-serif';g.fillText((i+1)+'.  '+r.name,150,y+57);g.textAlign='right';g.fillText(String(r.score),930,y+57);g.textAlign='center';y+=98;});y+=10;}
    g.fillStyle='#ffd23f';g.font='700 38px system-ui,sans-serif';g.fillText('Best '+o.best,W/2,y+20);
    g.fillStyle='#ffd23f';rr(W/2-260,Hh-150,520,86,43);g.fill();g.fillStyle='#1c1f2e';g.font='900 44px ui-monospace,monospace';g.fillText('openwalls.app',W/2,Hh-93);
    return c;}
  return{start};
})();
