/* ---------- OWGlobe: a slowly turning dotted earth with red arcs between countries ---------- */
const OWGlobe=(()=>{
  const MASK="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAf/+AAAAAAAAAAAAAAAAA//+AAAAAAEAAAAAAAAAAP/+AAAAAD/wAAAAeAAPgD/+AAEAH////8AB////wA/wAAPv///////D////gAfDgAP////////B///+AAOAAAH///////8AQH/+D4AAAAP/////+AgAAD//j8AADEf/////8AAAAB//3+AAH///////+AAAAA///8AAA///////+AAAAAf//4AAB///////8AAAAAf//gAAHw//////xAAAAAf//AAAHAX/////gAAAAAf/+AAAHAH////8iAAAAAP/8AAAD8A////8MAAAAAH/4AAAH/B////8QAAAAAB+AAAAP/+9///8AAAAAAA8AAAAf//+v//8AAAAAAAcEAAAf//fx//4AAAAAAAcgAAA///vg8fAAAAAAAADgAAA///vA4OCAAAAAAAAQAAA///wAQHCAAAAAAAAB8AAf//+AQBDAAAAAAAAH+AAP//+AAAAAAAAAAAAD/gAEH/+AAEIAAAAAAAAD/gAAH/+AAAcAAAAAAAAH/4AAH/4AAAYAAAAAAAAH//AAD/wAAAAHAAAAAAAH//AAD/wAAAwDgAAAAAAD//AAD/gAAAAAAAAAAAAB//AAD/iAAAAfAAAAAAAA/+AAD/mAAAB/AAAAAAAAf+AAD/EAAAD/gAAAAAAAf8AAB/EAAAP/wAAAAAAA/wAAB+AAAAP/4AAAAAAA/gAAA+AAAAP/4AAAAAAA/gAAA8AAAAPvwAAAAAAA/AAAAQAAAAAHwAAAAAAA+AAAAAAAAAABAGAAAAAA4AAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",W=120,H=60;
  const LL={NG:[9,8],GH:[8,-1],KE:[0,38],ZA:[-29,24],EG:[27,30],MA:[32,-6],SN:[14,-14],ET:[9,40],TZ:[-6,35],UG:[1,32],DZ:[28,2],CM:[6,12],CI:[7,-5],US:[39,-98],CA:[57,-100],MX:[23,-102],BR:[-10,-52],AR:[-35,-65],CO:[4,-73],CL:[-33,-71],PE:[-10,-75],GB:[54,-2],IE:[53,-8],FR:[46,2],DE:[51,10],ES:[40,-4],IT:[42,12],PT:[39,-8],NL:[52,5],SE:[62,15],NO:[61,9],PL:[52,19],UA:[49,32],TR:[39,35],RU:[60,90],IN:[22,79],PK:[30,70],BD:[24,90],CN:[35,103],JP:[36,138],KR:[36,128],ID:[-2,115],PH:[13,122],VN:[16,107],TH:[15,101],MY:[4,102],SG:[1,104],AU:[-25,134],NZ:[-42,172],SA:[24,45],AE:[24,54],IL:[31,35],IR:[32,53],IQ:[33,44],JM:[18,-77],CU:[21,-79],DO:[19,-70],TT:[10,-61],ZW:[-19,30],ZM:[-14,28],RW:[-2,30],LR:[6,-9],SL:[8,-12],GM:[13,-15],TN:[34,9],LY:[27,17],SD:[15,30]};
  const KEYS=Object.keys(LL);
  let land=null;
  function cells(){
    if(land)return land;land=[];const bin=atob(MASK);
    for(let i=0;i<W*H;i++){if((bin.charCodeAt(i>>3)>>(7-(i&7)))&1){const x=i%W,y=(i/W)|0;land.push([90-(y+.5)*180/H,-180+(x+.5)*360/W]);}}
    return land;
  }
  const rad=d=>d*Math.PI/180;
  const vec=(lat,lon)=>[Math.cos(rad(lat))*Math.sin(rad(lon)),Math.sin(rad(lat)),Math.cos(rad(lat))*Math.cos(rad(lon))];
  const slerp=(a,b,t)=>{const d=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),w=Math.acos(d)||1e-6,s=Math.sin(w);const k1=Math.sin((1-t)*w)/s,k2=Math.sin(t*w)/s;return[k1*a[0]+k2*b[0],k1*a[1]+k2*b[1],k1*a[2]+k2*b[2]];};
  function create(o){
    o=o||{};const size=o.size||300,dpr=Math.min(2,window.devicePixelRatio||1);
    const cv=document.createElement('canvas');cv.className='globe';cv.width=size*dpr;cv.height=size*dpr;cv.style.width='100%';cv.style.maxWidth=size+'px';cv.style.aspectRatio='1';cv.setAttribute('role','img');cv.setAttribute('aria-label','A turning globe with lines between countries');
    const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);const R=size*.46,cx=size/2,cy=size/2;
    const pts=cells().map(([la,lo])=>vec(la,lo));
    const home=o.me&&LL[o.me]?o.me:null;
    const arcs=[];const mk=()=>{const a=home&&Math.random()<.55?home:KEYS[(Math.random()*KEYS.length)|0];let b=KEYS[(Math.random()*KEYS.length)|0];if(b===a)b=KEYS[(KEYS.indexOf(a)+7)%KEYS.length];
      arcs.push({a:vec(...LL[a]),b:vec(...LL[b]),t:0,sp:.004+Math.random()*.006,hold:0});};
    for(let i=0;i<9;i++){mk();arcs[i].t=Math.random();}
    let drag=null,sel=null,rot=home?-rad(LL[home][1])+.4:0,raf=0,last=0;const light=()=>document.documentElement.dataset.theme!=='dark'||o.light;
    function proj(v,lift){const c=Math.cos(rot),s=Math.sin(rot);let x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c,y=v[1];const tilt=.35,ct=Math.cos(tilt),st=Math.sin(tilt);const y2=y*ct-z*st,z2=y*st+z*ct;const k=1+(lift||0);return[cx+x*R*k,cy-y2*R*k,z2];}
    function frame(ts){
      if(!cv.isConnected){cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',vis);return;}
      if(document.hidden){raf=0;return;}
      raf=requestAnimationFrame(frame);if(ts-last<33)return;last=ts;if(!drag)rot+=.0035;
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,size);ctx.lineCap='round';ctx.lineWidth=1;
      const dark=!light();
      ctx.strokeStyle=dark?'rgba(255,255,255,.22)':'rgba(21,22,31,.18)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
      for(const v of pts){const p=proj(v);if(p[2]<=0)continue;ctx.fillStyle=dark?'rgba(255,255,255,'+(.15+.5*p[2])+')':'rgba(70,76,92,'+(.18+.55*p[2])+')';ctx.fillRect(p[0]-1.2,p[1]-1.2,2.4,2.4);}
      for(let i=0;i<arcs.length;i++){const A=arcs[i];A.t+=A.sp;if(A.t>1.25){arcs.splice(i,1);mk();i--;continue;}
        const head=Math.min(1,A.t),tail=Math.max(0,A.t-.5);ctx.beginPath();let on=false;
        for(let k=0;k<=30;k++){const u=tail+(head-tail)*k/30;const v=slerp(A.a,A.b,u),lift=.28*Math.sin(Math.PI*u);const p=proj(v,lift);
          if(p[2]<-.05){on=false;continue;}if(!on){ctx.moveTo(p[0],p[1]);on=true;}else ctx.lineTo(p[0],p[1]);}
        ctx.strokeStyle='rgba(229,38,43,'+(A.t>1?Math.max(0,1.25-A.t)*4:.9)+')';ctx.lineWidth=1.6;ctx.stroke();
        if(A.t<=1){const p=proj(slerp(A.a,A.b,A.t),.28*Math.sin(Math.PI*A.t));if(p[2]>0){ctx.fillStyle='#e5262b';ctx.beginPath();ctx.arc(p[0],p[1],2.6,0,7);ctx.fill();}}}
      if(sel&&Date.now()<sel.until){const p=proj(vec(...LL[sel.c]),0);if(p[2]>0){ctx.fillStyle='#e5262b';ctx.beginPath();ctx.arc(p[0],p[1],5,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();const t=sel.t;ctx.font='700 15px sans-serif';const w=ctx.measureText(t).width+20,x=Math.max(4,Math.min(size-w-4,p[0]-w/2)),y=Math.max(4,p[1]-40);ctx.fillStyle=dark?'#f1f2f7':'#15161f';ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,28,14):ctx.rect(x,y,w,28);ctx.fill();ctx.fillStyle=dark?'#15161f':'#fff';ctx.fillText(t,x+10,y+19);}}else sel=null;
    }
    function vis(){if(!document.hidden&&!raf)raf=requestAnimationFrame(frame);}document.addEventListener('visibilitychange',vis);
    cv.style.touchAction='pan-y';cv.style.cursor='grab';
    const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*size/r.width,(e.clientY-r.top)*size/r.height];};
    const pick=(px,py)=>{const x=(px-cx)/R,y2=-(py-cy)/R,q=1-x*x-y2*y2;if(q<0)return;const z2=Math.sqrt(q),tilt=.35,ct=Math.cos(tilt),st=Math.sin(tilt);const y=y2*ct+z2*st,z=-y2*st+z2*ct,c=Math.cos(rot),sn=Math.sin(rot);const v0=x*c-z*sn,v2=x*sn+z*c;
      let best=null,bd=1e9;for(const k of KEYS){const a=vec(...LL[k]),d=Math.acos(Math.max(-1,Math.min(1,a[0]*v0+a[1]*y+a[2]*v2)));if(d<bd){bd=d;best=k;}}
      if(best&&bd<.32)sel={c:best,t:(o.label?o.label(best):best),until:Date.now()+3500};else sel=null;};
    cv.addEventListener('pointerdown',e=>{const q=pt(e);drag={x:q[0],rot,moved:0,id:e.pointerId};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(!drag)return;const q=pt(e),dx=q[0]-drag.x;drag.moved=Math.max(drag.moved,Math.abs(dx));rot=drag.rot+dx/R*.9;});
    const up=e=>{if(!drag)return;const d=drag;drag=null;if(d.moved<6){const q=pt(e);pick(q[0],q[1]);}};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;});
    raf=requestAnimationFrame(frame);
    return cv;
  }
  return{create,LL};
})();
