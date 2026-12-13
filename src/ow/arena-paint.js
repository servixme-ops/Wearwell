/* ---------- OWArenaPaint: the painting overlay inside the Art Arena ----------
   Uses the same canvas engine (OWPaint.PC) and the same look (pt-* styles) as Talk and paint.
   Each painter has their own canvas; it autosaves to the server, and the server clock locks it.
   OWArenaPaint.open({ops, title, locked:()=>bool, left:()=>seconds, save:async ops=>void, onClose}) */
const OWArenaPaint=(()=>{
const CW=512,CH=640;
const COLORS=['#1a1a1f','#ffffff','#e63946','#ff8a1f','#ffd23f','#2bb673','#0f7b6c','#2d6cdf','#1b2a6b','#7b4dff','#ff6fae','#8b5a3c','#d9b38c','#9aa0a6','#f4a6a0','#7fd6e8'];
const mmss=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};

function open(o){
  const pc=new OWPaint.PC();pc.load(o.ops||[]);
  const ref=o.ref||'';const PL=ref&&OWPaint.refPalette?OWPaint.refPalette(ref):null;const PAL=PL&&PL.length?PL.map(x=>x[1]):COLORS;
  let guideOn=true,numOn=true;
  let tool='b',color=PAL[Math.min(2,PAL.length-1)],size=14,drawing=null,cur=null,dirty=false,saving=false,closed=false,Z=1,PX=0,PY=0,saveFail=0,lastSaved=0,g0=null,gA=false,gLock=false,strokeT=0;
  const ptrs=new Map();
  const cv=pc.cv;cv.className='pt-cv';cv.style.touchAction='none';
  const gcv=h('canvas',{class:'pt-guide',width:CW,height:CH});
  const stack=h('div',{class:'pt-stack'},cv,gcv),frame=h('div',{class:'pt-frame'},stack);
  const banner=h('div',{class:'pt-ban'}),timer=h('b',{class:'ap-timer'}),savedEl=h('span',{class:'ap-saved'},'Saved');
  const sw=h('div',{class:'pt-sw'}),tools=h('div',{class:'pt-tools'}),size_=h('input',{type:'range',min:'3',max:'44',value:String(size),'aria-label':'Brush size'});

  /* ---- saving: every few seconds when something changed, and again when leaving ---- */
  function mark(){dirty=true;savedEl.textContent='Saving…';}
  async function flush(force){
    if(saving||(!dirty&&!force))return;
    saving=true;const snap=pc.ops.slice();dirty=false;
    try{await o.save(snap);saveFail=0;lastSaved=Date.now();if(!dirty)savedEl.textContent='Saved';}
    catch(e){dirty=true;saveFail++;savedEl.textContent='';if(saveFail===2)toast('Not saved. Check your connection','err');}
    finally{saving=false;}
  }
  const saveT=setInterval(()=>flush(false),3000);
  const vis=()=>{if(document.visibilityState==='hidden'){endStroke();flush(true);}else{try{pc.ensure();}catch(e){}}};
  document.addEventListener('visibilitychange',vis);window.addEventListener('pagehide',vis);

  /* ---- drawing ---- */
  const allowed=()=>!o.locked();
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*CW,(e.clientY-r.top)/r.height*CH];};
  const sz=()=>tool==='e'?size*1.2:size;
  function endStroke(){if(drawing===null)return;drawing=null;cur=null;mark();flush(false);}
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)||1;
  function startG(){
    if(drawing!==null){if(cur&&Date.now()-strokeT<350){drawing=null;cur=null;pc.undo();}else endStroke();}
    const ps=[...ptrs.values()],a=ps[0],b=ps[1],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,r=cv.getBoundingClientRect(),cx=r.left+r.width/2-PX,cy=r.top+r.height/2-PY;
    g0={d:dist(a,b),Z,cx,cy,ux:(mx-cx-PX)/Z,uy:(my-cy-PY)/Z};gA=true;gLock=true;}
  function moveG(){const ps=[...ptrs.values()];if(ps.length<2||!g0)return;const a=ps[0],b=ps[1],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    Z=Math.max(1,Math.min(4,g0.Z*dist(a,b)/g0.d));PX=mx-g0.cx-Z*g0.ux;PY=my-g0.cy-Z*g0.uy;if(Z<1.03)Z=1;applyZ();}
  function applyZ(){const w=cv.offsetWidth,hh=cv.offsetHeight,mx=(Z-1)*w/2,my=(Z-1)*hh/2;PX=Math.max(-mx,Math.min(mx,PX));PY=Math.max(-my,Math.min(my,PY));stack.style.transform=Z===1?'':'translate('+PX+'px,'+PY+'px) scale('+Z+')';}
  const down=e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(x){}
    if(ptrs.size>=2){e.preventDefault();if(ptrs.size===2)startG();return;}
    if(gLock||!allowed())return;e.preventDefault();drawing=e.pointerId;strokeT=Date.now();
    const[x,y]=pos(e);cur=pc.start(tool,tool==='e'?'#fffdf8':color,sz(),x,y,Math.random().toString(36).slice(2,8));};
  const move=e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(gA){e.preventDefault();moveG();return;}if(gLock||drawing!==e.pointerId||!cur)return;e.preventDefault();
    const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];(ev.length?ev:[e]).forEach(q=>{const[x,y]=pos(q);pc.extend(cur,x,y);});};
  const up=e=>{ptrs.delete(e.pointerId);if(gLock){if(ptrs.size<2)gA=false;if(ptrs.size===0)gLock=false;return;}if(drawing!==e.pointerId)return;endStroke();};
  const ac=new AbortController(),sg={signal:ac.signal};
  cv.addEventListener('pointerdown',down,sg);cv.addEventListener('pointermove',move,sg);cv.addEventListener('pointerup',up,sg);cv.addEventListener('pointercancel',up,sg);cv.addEventListener('lostpointercapture',up,sg);

  /* ---- reference artwork: guide lines, numbers, full picture, small corner picture ---- */
  function drawGuide(){const g=gcv.getContext('2d');g.clearRect(0,0,CW,CH);gcv.style.display=(guideOn||numOn)&&ref?'':'none';
    if(ref){if(guideOn)g.drawImage(OWPaint.guideCanvas(ref,drawGuide),0,0);if(numOn)g.drawImage(OWPaint.numberCanvas(ref,drawGuide),0,0);}}
  const mini=h('button',{class:'pt-mini','aria-label':'Reference picture. Tap to open it.',onclick:()=>showRef()});const mg=h('canvas',{width:120,height:150});mini.append(mg);
  function drawMini(){const g=mg.getContext('2d');g.fillStyle='#eee';g.fillRect(0,0,120,150);if(ref)g.drawImage(OWPaint.refCanvas(ref,drawMini),0,0,120,150);}
  function showRef(){
    ov.querySelector('.pt-refbox')&&ov.querySelector('.pt-refbox').remove();
    const c=h('canvas',{width:400,height:500,class:'pt-view',style:{width:'100%',height:'auto',borderRadius:'12px',display:'block'}}),g=c.getContext('2d');
    const paint=()=>{if(ref)g.drawImage(OWPaint.refCanvas(ref,paint),0,0);};paint();
    const box=h('div',{class:'pt-sig pt-refbox',onclick:e=>{if(e.target===box)box.remove();}},h('div',{class:'pt-sigc',style:{width:'min(360px,100%)',maxHeight:'100%',overflow:'auto'}},
      h('b',null,'Reference'),h('div',{style:{margin:'8px 0'}},ref?c:h('p',{class:'f-hint'},'No reference picture for this division.')),h('button',{class:'btn block',onclick:()=>box.remove()},'Close')));
    ov.append(box);}
  /* the small picture never blocks painting: a plain tap opens the full reference, a stroke starting under it simply fades it */
  function miniFade(e){if(!mini.isConnected)return;const r=mini.getBoundingClientRect();if(e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-6&&e.clientY<=r.bottom+6){mini.classList.add('away');clearTimeout(miniFade.t);miniFade.t=setTimeout(()=>mini.classList.remove('away'),2500);}}
  frame.addEventListener('pointermove',miniFade,{signal:ac.signal});

  /* ---- signature: drawn on a small pad, stamped small in the bottom-right corner as ordinary strokes ---- */
  function signPad(){
    ov.querySelector('.pt-sig:not(.pt-refbox)')&&ov.querySelector('.pt-sig:not(.pt-refbox)').remove();
    const W=320,H=120,pad=h('canvas',{width:W,height:H,class:'pt-sigpad'}),g=pad.getContext('2d');let strokes=[],cs=null,pid=null;
    const paint=()=>{g.clearRect(0,0,W,H);g.fillStyle='#fffdf8';g.fillRect(0,0,W,H);g.strokeStyle='#e3d9c8';g.lineWidth=2;g.beginPath();g.moveTo(16,H-30);g.lineTo(W-16,H-30);g.stroke();
      g.strokeStyle='#1d1a2b';g.lineWidth=3;g.lineCap=g.lineJoin='round';strokes.forEach(st=>{g.beginPath();st.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(st.length===1)g.lineTo(st[0][0]+.1,st[0][1]);g.stroke();});};
    const pt=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};
    pad.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{pad.setPointerCapture(pid);}catch(x){}cs=[pt(e)];strokes.push(cs);paint();});
    pad.addEventListener('pointermove',e=>{if(pid!==e.pointerId||!cs)return;e.preventDefault();cs.push(pt(e));paint();});
    const upS=e=>{if(pid===e.pointerId){cs=null;pid=null;}};pad.addEventListener('pointerup',upS);pad.addEventListener('pointercancel',upS);
    const box=h('div',{class:'pt-sig'}),closeS=()=>box.remove();
    const stamp=()=>{const pts=strokes.flat();if(!pts.length){toast('Draw your signature first');return;}
      const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),bw=Math.max(1,x1-x0),bh=Math.max(1,y1-y0);
      const sc=Math.min(170/bw,60/bh,1.4),ox=CW-24-bw*sc,oy=CH-26-bh*sc;
      pc.ops=pc.ops.filter(x=>!x.sig);
      const conv=st=>st.reduce((a,q)=>{a.push(Math.round(ox+(q[0]-x0)*sc),Math.round(oy+(q[1]-y0)*sc));return a;},[]);
      strokes.forEach(st=>{const c=conv(st);if(c.length<4)c.push(c[0]+1,c[1]);pc.ops.push({k:'s',t:'p',c:'#ffffff',z:20,p:c,id:null,sig:1});});
      strokes.forEach(st=>{const c=conv(st);if(c.length<4)c.push(c[0]+1,c[1]);pc.ops.push({k:'s',t:'p',c:'#1d1a2b',z:11,p:c,id:null,sig:1});});
      pc.render();mark();closeS();toast('Signed');};
    box.append(h('div',{class:'pt-sigc'},h('b',null,'Sign your artwork'),h('p',{class:'f-hint',style:{margin:'4px 0 8px'}},'Draw your signature with your finger. It goes small in the bottom-right corner.'),pad,
      h('div',{class:'pt-hc',style:{marginTop:'10px'}},h('button',{class:'btn small',onclick:()=>{strokes.pop();paint();}},'Undo last'),h('button',{class:'btn small',onclick:()=>{strokes=[];paint();}},'Clear all'),h('button',{class:'btn small',onclick:()=>{pc.ops=pc.ops.filter(x=>!x.sig);pc.render();mark();closeS();}},'Remove signature'),h('button',{class:'btn small',onclick:closeS},'Cancel'),h('button',{class:'btn primary small',onclick:stamp},'Add signature'))));
    ov.append(box);paint();}

  /* ---- tools ---- */
  const T3=[['b','Brush'],['p','Pencil'],['e','Eraser']];
  const act=(l,fn)=>h('button',{class:'pt-b',onclick:fn},l);
  function paintTools(){tools.replaceChildren(...T3.map(([k,l])=>h('button',{class:'pt-b'+(tool===k?' on':''),onclick:()=>{tool=k;paintTools();}},l)),
    act('Undo',()=>{if(allowed()&&pc.undo())mark();}),act('Redo',()=>{if(allowed()&&pc.redoOp())mark();}),
    ...(ref?[h('button',{class:'pt-b'+(guideOn?' on':''),onclick:()=>{guideOn=!guideOn;drawGuide();paintTools();}},'Guide'),h('button',{class:'pt-b'+(numOn?' on':''),onclick:()=>{numOn=!numOn;drawGuide();paintTools();}},'Numbers')]:[]),act('Sign',()=>{if(allowed())signPad();else toast('Painting is locked');}),
    act('Clear all',()=>{if(!allowed()){toast('Painting is locked');return;}if(pc.empty())return;if(!confirm('Clear your whole canvas?'))return;pc.clear();mark();}));}
  function paintSw(){sw.replaceChildren(...PAL.map((c,i)=>h('button',{class:'pt-c'+(c===color?' on':''),style:{background:c,color:ref?(((parseInt(c.slice(1,3),16)*299+parseInt(c.slice(3,5),16)*587+parseInt(c.slice(5,7),16)*114)/1000)<140?'#fff':'#111'):''},'aria-label':'Colour '+(i+1),onclick:()=>{color=c;if(tool==='e')tool='b';paintTools();paintSw();}},ref?String(i+1):null)));}
  size_.oninput=()=>{size=+size_.value;};

  function fit(){const w=frame.clientWidth,hh=frame.clientHeight;if(!w||!hh)return;const s=Math.min(w/CW,hh/CH);cv.style.width=Math.floor(CW*s)+'px';cv.style.height=Math.floor(CH*s)+'px';applyZ();}
  const ro=window.ResizeObserver?new ResizeObserver(fit):null;

  /* ---- clock: banner and timer follow the server ---- */
  function tick(){
    const L=o.left();timer.textContent=L>0?mmss(L):'00:00';
    const lk=o.locked();banner.style.display=lk?'':'none';banner.textContent=lk?"Painting is locked. Your painting is saved. Watch the judging from the arena.":'';
    if(lk&&!closed&&!tick.done){tick.done=true;endStroke();flush(true);}
  }
  const clockT=setInterval(tick,500);

  function close(){
    if(closed)return;closed=true;endStroke();clearInterval(clockT);clearInterval(saveT);document.removeEventListener('visibilitychange',vis);window.removeEventListener('pagehide',vis);
    try{ac.abort();}catch(e){}ro&&ro.disconnect();
    flush(true).finally(()=>{ov.remove();o.onClose&&o.onClose();});
  }
  const zp=h('div',{class:'ap-zp',hidden:true},h('button',{class:'pt-b',onclick:()=>{Z=Math.max(1,Z>3?3:Z>2?2:Z>1.5?1.5:1);if(Z===1)PX=PY=0;applyZ();}},'Zoom \u2212'),h('button',{class:'pt-b',onclick:()=>{Z=Math.min(4,Z<1.5?1.5:Z<2?2:Z<3?3:4);applyZ();}},'Zoom +'),h('button',{class:'pt-b',onclick:()=>{Z=1;PX=PY=0;applyZ();}},'Reset'));
  const ov=h('div',{class:'pt-ov ap-ov'},
    h('div',{class:'pt-top'},h('button',{class:'pt-done',onclick:close},'Done'),h('span',{class:'ap-mid'},h('b',null,'My canvas')),h('span',{class:'pt-topr'},h('button',{class:'pt-ref',onclick:()=>{zp.hidden=!zp.hidden;}},'Zoom'),ref?h('button',{class:'pt-ref',onclick:()=>showRef()},'Reference'):null),timer),zp,
    banner,frame,mini,h('div',{class:'pt-dock'},tools,h('div',{class:'pt-sz'},h('span',null,'Size'),size_),sw));
  document.body.appendChild(ov);ro&&ro.observe(frame);fit();paintTools();paintSw();tick();mini.style.display=ref?'':'none';drawMini();drawGuide();
  return{close,flush:()=>flush(true)};
}
return{open};
})();
