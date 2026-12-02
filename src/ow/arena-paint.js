/* ---------- OWArenaPaint: the painting overlay inside the Art Arena ----------
   Uses the same canvas engine (OWPaint.PC) and the same look (pt-* styles) as Gist & Paint.
   Each painter has their own canvas; it autosaves to the server, and the server clock locks it.
   OWArenaPaint.open({ops, title, locked:()=>bool, left:()=>seconds, save:async ops=>void, onClose}) */
const OWArenaPaint=(()=>{
const CW=512,CH=640;
const COLORS=['#1a1a1f','#ffffff','#e63946','#ff8a1f','#ffd23f','#2bb673','#0f7b6c','#2d6cdf','#1b2a6b','#7b4dff','#ff6fae','#8b5a3c','#d9b38c','#9aa0a6','#f4a6a0','#7fd6e8'];
const mmss=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');};

function open(o){
  const pc=new OWPaint.PC();pc.load(o.ops||[]);
  let tool='b',color=COLORS[2],size=14,drawing=null,cur=null,dirty=false,saving=false,closed=false,Z=1,PX=0,PY=0,saveFail=0,lastSaved=0,g0=null,gA=false,gLock=false,strokeT=0;
  const ptrs=new Map();
  const cv=pc.cv;cv.className='pt-cv';cv.style.touchAction='none';
  const stack=h('div',{class:'pt-stack'},cv),frame=h('div',{class:'pt-frame'},stack);
  const banner=h('div',{class:'pt-ban'}),timer=h('b',{class:'ap-timer'}),savedEl=h('span',{class:'ap-saved'},'Saved');
  const sw=h('div',{class:'pt-sw'}),tools=h('div',{class:'pt-tools'}),size_=h('input',{type:'range',min:'3',max:'44',value:String(size),'aria-label':'Brush size'});

  /* ---- saving: every few seconds when something changed, and again when leaving ---- */
  function mark(){dirty=true;savedEl.textContent='Saving…';}
  async function flush(force){
    if(saving||(!dirty&&!force))return;
    saving=true;const snap=pc.ops.slice();dirty=false;
    try{await o.save(snap);saveFail=0;lastSaved=Date.now();if(!dirty)savedEl.textContent='Saved';}
    catch(e){dirty=true;saveFail++;savedEl.textContent=saveFail>1?'Not saved. Check your connection':'Saving…';}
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

  /* ---- tools ---- */
  const T3=[['b','Brush'],['p','Pencil'],['e','Eraser']];
  const act=(l,fn)=>h('button',{class:'pt-b',onclick:fn},l);
  function paintTools(){tools.replaceChildren(...T3.map(([k,l])=>h('button',{class:'pt-b'+(tool===k?' on':''),onclick:()=>{tool=k;paintTools();}},l)),
    act('Undo',()=>{if(allowed()&&pc.undo())mark();}),act('Redo',()=>{if(allowed()&&pc.redoOp())mark();}),
    act('Zoom +',()=>{Z=Math.min(4,Z<1.5?1.5:Z<2?2:Z<3?3:4);applyZ();}),act('Zoom −',()=>{Z=Math.max(1,Z>3?3:Z>2?2:Z>1.5?1.5:1);if(Z===1)PX=PY=0;applyZ();}));}
  function paintSw(){sw.replaceChildren(...COLORS.map(c=>h('button',{class:'pt-c'+(c===color?' on':''),style:{background:c},'aria-label':'Colour '+c,onclick:()=>{color=c;if(tool==='e')tool='b';paintTools();paintSw();}})));}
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
  const ov=h('div',{class:'pt-ov ap-ov'},
    h('div',{class:'pt-top'},h('button',{class:'pt-done',onclick:close},'Done'),h('span',{class:'ap-mid'},h('b',null,o.title||'My canvas'),savedEl),timer),
    banner,frame,h('div',{class:'pt-dock'},tools,h('div',{class:'pt-sz'},h('span',null,'Size'),size_),sw));
  document.body.appendChild(ov);ro&&ro.observe(frame);fit();paintTools();paintSw();tick();
  return{close,flush:()=>flush(true)};
}
return{open};
})();
