/* ---------- OWDoodle: the drawing canvas for Doodle Auction. Layers, two pens with their own opacity, eraser, bucket, lasso, colour picker, mirror, smoothing, zoom, clear all, and a draft that is kept on the phone. ---------- */
const OWDoodle=(()=>{
  const W=1024,H=1024,KS=W/720,PAPER='#fffdf6',DK='ow_da_draft3';
  const PAL=['#fffdf6','#8fd6f0','#1d1d1d','#b6e08c','#ff8a2a','#ffffff','#8c8c8c','#7a4a24','#e53b3b','#ffd23f','#3aa655','#3b7fdc','#7b45b5','#ff9cc2','#ffd9bd','#1c3a73','#6a1020','#0f6e5c','#c99a2a'];
  const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
  const copy=c=>{const n=mk();n.getContext('2d').drawImage(c,0,0);return n;};
  const E=(t,a,...k)=>{const e=document.createElement(t);if(a)for(const x in a){if(x==='class')e.className=a[x];else if(x.startsWith('on'))e[x]=a[x];else e.setAttribute(x,a[x]);}k.flat().forEach(c=>c!=null&&e.append(c.nodeType?c:document.createTextNode(c)));return e;};
  const hex=c=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c);return m?[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)]:[0,0,0];};
  const draft={get(){try{return localStorage.getItem(DK)||null;}catch(e){return null;}},set(u){try{localStorage.setItem(DK,u);}catch(e){}},clear(){try{localStorage.removeItem(DK);}catch(e){}}};
  function open(o){
    const layers=[{id:1,name:'Line',cv:mk(),vis:true},{id:2,name:'Paint',cv:mk(),vis:true}];let nid=3,act=0;
    if(o.base){const img=new Image();img.onload=()=>{layers[1].cv.getContext('2d').drawImage(img,0,0,W,H);render();};img.src=o.base;}
    let tool='p1',prevTool='p1',color='#1d1d1d',prevColor='#ffffff',size=8,sm=1,mirror=false,op={p1:1,p2:1},z=1,px=0,py=0,dirty=false,closed=false,full=false;
    const hist=[],redo=[];
    const view=mk(),vg=view.getContext('2d'),sc=mk(),sg=sc.getContext('2d');view.className='dd-cv';
    const stack=E('div',{class:'dd-stack'},view),stage=E('div',{class:'dd-stage'},stack);
    const ov=E('div',{class:'dd-ov'});
    let s0=1,sw=1,sh=1;
    const place=()=>{sw=stage.clientWidth||360;sh=stage.clientHeight||480;s0=Math.min(sw/W,sh/H);const s=s0*z;if(z<=1.001){px=0;py=0;}const l=(sw-W*s)/2+px,t=(sh-H*s)/2+py;stack.style.cssText='width:'+W+'px;height:'+H+'px;transform:translate('+l+'px,'+t+'px) scale('+s+')';};
    const comp=(skipLive)=>{const c=mk(),g=c.getContext('2d');g.fillStyle=PAPER;g.fillRect(0,0,W,H);for(let i=layers.length-1;i>=0;i--)if(layers[i].vis)g.drawImage(layers[i].cv,0,0);return c;};
    let lassoPath=null;
    function render(){vg.fillStyle=PAPER;vg.fillRect(0,0,W,H);for(let i=layers.length-1;i>=0;i--)if(layers[i].vis)vg.drawImage(layers[i].cv,0,0);
      if(lassoPath&&lassoPath.length>1){vg.save();vg.setLineDash([10,8]);vg.lineWidth=3;vg.strokeStyle='#222';vg.beginPath();lassoPath.forEach((p,i)=>i?vg.lineTo(p[0],p[1]):vg.moveTo(p[0],p[1]));vg.stroke();vg.restore();}}
    const touch=()=>{dirty=true;};
    const push=(ls)=>{hist.push(ls.map(l=>({id:l.id,snap:copy(l.cv)})));if(hist.length>25)hist.shift();redo.length=0;syncBtns();touch();};
    const restore=(from,to)=>{const e=from.pop();if(!e)return;const back=[];e.forEach(x=>{const l=layers.find(q=>q.id===x.id);if(!l)return;back.push({id:l.id,snap:copy(l.cv)});const g=l.cv.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(x.snap,0,0);});to.push(back);render();syncBtns();touch();};
    /* strokes */
    let ptrs=new Map(),stroke=null,gest=null,base=null;
    const pt=e=>{const r=view.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};
    const lyr=()=>layers[act];
    function seg(g,a,b,c){g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(b[0],b[1],c[0],c[1]);g.stroke();}
    function style(g,eraser){g.lineCap='round';g.lineJoin='round';g.strokeStyle=eraser?'#000':color;g.fillStyle=eraser?'#000':color;g.lineWidth=(tool==='p2'?size*1.7:size)*KS;if(tool==='p2'&&!eraser){g.shadowColor=color;g.shadowBlur=size*.7*KS;}else g.shadowBlur=0;}
    function dab(g,p){g.beginPath();g.arc(p[0],p[1],g.lineWidth/2,0,7);g.fill();}
    function applyLive(){const l=lyr(),g=l.cv.getContext('2d');g.save();g.globalCompositeOperation='copy';g.drawImage(base,0,0);g.restore();g.save();if(tool==='er'){g.globalCompositeOperation='destination-out';g.drawImage(sc,0,0);}else{g.globalAlpha=op[tool]||1;g.drawImage(sc,0,0);}g.restore();render();}
    function down(e){
      ptrs.set(e.pointerId,[e.clientX,e.clientY]);try{stage.setPointerCapture(e.pointerId);}catch(_){}
      if(ptrs.size===2){if(stroke){cancel();}startGest();return;}
      if(ptrs.size>2)return;
      const p=pt(e);
      if(tool==='pick'){const c=comp(),d=c.getContext('2d').getImageData(Math.max(0,Math.min(W-1,p[0]|0)),Math.max(0,Math.min(H-1,p[1]|0)),1,1).data;prevColor=color;color='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');tool=prevTool==='pick'?'p1':prevTool;sync();return;}
      if(!lyr().vis){tip('This layer is hidden');return;}
      if(tool==='bucket'){fill(p);return;}
      if(tool==='lasso'){lassoPath=[p];stroke={lasso:true};return;}
      push([lyr()]);base=copy(lyr().cv);sg.clearRect(0,0,W,H);style(sg,tool==='er');
      if(tool==='line'||tool==='circle'){stroke={shape:true,a:p};return;}
      stroke={pts:[p,p],raw:p};dab(sg,p);if(mirror)dab(sg,[W-p[0],p[1]]);applyLive();
    }
    function move(e){
      if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);
      if(gest&&ptrs.size>=2){doGest();return;}
      if(!stroke)return;const p=pt(e);
      if(stroke.lasso){lassoPath.push(p);render();return;}
      if(stroke.shape){sg.clearRect(0,0,W,H);style(sg,false);const one=(a,b)=>{sg.beginPath();if(tool==='line'){sg.moveTo(a[0],a[1]);sg.lineTo(b[0],b[1]);}else{sg.arc(a[0],a[1],Math.hypot(b[0]-a[0],b[1]-a[1]),0,Math.PI*2);}sg.stroke();};one(stroke.a,p);if(mirror)one([W-stroke.a[0],stroke.a[1]],[W-p[0],p[1]]);applyLive();return;}
      const f=[1,.55,.34,.2][sm],last=stroke.pts[stroke.pts.length-1],q=[last[0]+(p[0]-last[0])*f,last[1]+(p[1]-last[1])*f];
      const a=stroke.pts[stroke.pts.length-2],b=last,m1=[(a[0]+b[0])/2,(a[1]+b[1])/2],m2=[(b[0]+q[0])/2,(b[1]+q[1])/2];
      stroke.pts.push(q);style(sg,tool==='er');seg(sg,m1,b,m2);
      if(mirror){const M=x=>[W-x[0],x[1]];seg(sg,M(m1),M(b),M(m2));}
      applyLive();
    }
    function up(e){
      ptrs.delete(e.pointerId);
      if(gest&&ptrs.size<2){gest=null;}
      if(!stroke)return;
      if(stroke.lasso){const P=lassoPath;lassoPath=null;stroke=null;if(P&&P.length>3){push([lyr()]);const g=lyr().cv.getContext('2d');g.save();g.globalAlpha=op.p1;g.fillStyle=color;g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.restore();}render();return;}
      if(stroke.shape){stroke=null;base=null;return;}
      /* finish the last bit of the line */
      const s=stroke.pts,l=s[s.length-1],a=s[s.length-2];style(sg,tool==='er');sg.beginPath();sg.moveTo((a[0]+l[0])/2,(a[1]+l[1])/2);sg.lineTo(l[0],l[1]);sg.stroke();if(mirror){sg.beginPath();sg.moveTo(W-(a[0]+l[0])/2,(a[1]+l[1])/2);sg.lineTo(W-l[0],l[1]);sg.stroke();}
      applyLive();stroke=null;base=null;
    }
    function cancel(){if(stroke&&!stroke.lasso&&base){const g=lyr().cv.getContext('2d');g.save();g.globalCompositeOperation='copy';g.drawImage(base,0,0);g.restore();hist.pop();}stroke=null;base=null;lassoPath=null;render();syncBtns();}
    /* pinch to zoom and pan */
    function startGest(){const a=[...ptrs.values()],s=s0*z,r=stage.getBoundingClientRect(),c=[(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top],l=(sw-W*s)/2+px,t=(sh-H*s)/2+py;gest={d:Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1,z0:z,q:[(c[0]-l)/s,(c[1]-t)/s]};}
    function doGest(){const a=[...ptrs.values()],r=stage.getBoundingClientRect(),c=[(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])||1;z=Math.max(1,Math.min(8,gest.z0*d/gest.d));const s=s0*z;px=c[0]-gest.q[0]*s-(sw-W*s)/2;py=c[1]-gest.q[1]*s-(sh-H*s)/2;place();}
    function zoomBy(k){const s=s0*z,cx=sw/2,cy=sh/2,l=(sw-W*s)/2+px,t=(sh-H*s)/2+py,q=[(cx-l)/s,(cy-t)/s];z=Math.max(1,Math.min(8,z*k));const n=s0*z;px=cx-q[0]*n-(sw-W*n)/2;py=cy-q[1]*n-(sh-H*n)/2;place();}
    /* bucket fill: the area is found on what you can see, the colour goes on the layer you are drawing on */
    function fill(p){
      const x0=p[0]|0,y0=p[1]|0;if(x0<0||y0<0||x0>=W||y0>=H)return;const src=comp().getContext('2d').getImageData(0,0,W,H).data,i0=(y0*W+x0)*4,t=[src[i0],src[i0+1],src[i0+2],src[i0+3]],tol=60;
      const near=i=>Math.abs(src[i]-t[0])+Math.abs(src[i+1]-t[1])+Math.abs(src[i+2]-t[2])<=tol;
      const mask=new Uint8Array(W*H),st=[x0,y0];
      while(st.length){const y=st.pop(),x=st.pop();let xx=x;while(xx>=0&&!mask[y*W+xx]&&near((y*W+xx)*4))xx--;xx++;let up=false,dn=false;
        while(xx<W&&!mask[y*W+xx]&&near((y*W+xx)*4)){mask[y*W+xx]=1;if(y>0){const k=(y-1)*W+xx,ok=!mask[k]&&near(k*4);if(ok&&!up){st.push(xx,y-1);up=true;}else if(!ok)up=false;}
          if(y<H-1){const k=(y+1)*W+xx,ok=!mask[k]&&near(k*4);if(ok&&!dn){st.push(xx,y+1);dn=true;}else if(!ok)dn=false;}xx++;}}
      push([lyr()]);const g=lyr().cv.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data,c=hex(color),m2=new Uint8Array(mask);
      for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x;if(mask[k]){m2[k-1]=m2[k+1]=m2[k-W]=m2[k+W]=1;}}
      for(let k=0;k<W*H;k++)if(m2[k]){const j=k*4;d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=255;}
      g.putImageData(im,0,0);render();}
    /* ---- chrome ---- */
    const tipEl=E('div',{class:'dd-tip'});let tipT=0;
    function tip(t,sub){tipEl.replaceChildren(E('b',null,t),sub?E('span',null,sub):null);tipEl.classList.add('on');clearTimeout(tipT);tipT=setTimeout(()=>tipEl.classList.remove('on'),3600);}
    const btn=(cls,label,fn,title)=>E('button',{class:cls,onclick:fn,'aria-label':title||label},label);
    const bUndo=btn('dd-b','\u21b6',()=>restore(hist,redo),'Undo'),bRedo=btn('dd-b','\u21b7',()=>restore(redo,hist),'Redo');
    const bLayer=btn('dd-b wide','Line',()=>layerDlg(),'Layers');
    function syncBtns(){bUndo.disabled=!hist.length;bRedo.disabled=!redo.length;bLayer.textContent='\u2630 '+lyr().name;}
    const tools=[['p1','Pen 1'],['p2','Pen 2'],['er','Eraser'],['bucket','Bucket'],['lasso','Lasso'],['pick','Pick color'],['line','Line'],['circle','Circle'],['mirror','Mirror'],['sm','Smooth 1']];
const IC={p1:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',p2:'<path d="M4 20l4-1 11-11-3-3L5 16z" fill="currentColor" fill-opacity=".25"/><path d="M14 7l3 3"/>',er:'<path d="M8 20h11M5 15l9-9 5 5-6 6H8z"/><path d="M9 10l5 5"/>',bucket:'<path d="M5 12l7-7 7 7-6 6a2 2 0 0 1-3 0z"/><path d="M19 15c1.5 2 1.5 3 0 4-1.500-1-1.500-2 0-4z" fill="currentColor"/>',lasso:'<ellipse cx="12" cy="9" rx="8" ry="5" stroke-dasharray="3 2.500"/><path d="M8 13c-1 3 0 5 3 6"/>',pick:'<path d="M14 5l5 5M5 19l1-4 9-9 3 3-9 9z"/><path d="M15 4l5 5"/>',line:'<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.800" fill="currentColor"/><circle cx="19" cy="5" r="1.800" fill="currentColor"/>',circle:'<circle cx="12" cy="12" r="8"/>',mirror:'<path d="M12 3v18" stroke-dasharray="2 2.500"/><path d="M9 7L4 12l5 5zM15 7l5 5-5 5z"/>',sm:'<path d="M3 15c3-8 6-8 9 0s6 8 9 0"/>'};
    const ico=id=>{const sp=document.createElementNS('http://www.w3.org/2000/svg','svg');sp.setAttribute('viewBox','0 0 24 24');sp.setAttribute('width','22');sp.setAttribute('height','22');sp.setAttribute('fill','none');sp.setAttribute('stroke','currentColor');sp.setAttribute('stroke-width','1.8');sp.setAttribute('stroke-linecap','round');sp.setAttribute('stroke-linejoin','round');sp.innerHTML=IC[id]||'';return sp;};
    const tb={};const grid=E('div',{class:'dd-tools'});
    tools.forEach(([id,name])=>{const b=E('button',{class:'dd-t',onclick:()=>choose(id)},ico(id),E('span',{class:'dd-tl'},name));tb[id]=b;grid.append(b);});
    const EXPL={p1:['Pen 1','Draws a smooth line. Tap again to change how solid it is.'],p2:['Pen 2','A second pen with its own solidity. Tap again to change it.'],er:['Eraser','Rub out parts of your drawing.'],bucket:['Bucket','Tap an area to fill it with the colour.'],lasso:['Lasso','Draw around something to pick it up. Then move it, resize it or turn it.'],pick:['Pick color','Tap your drawing to copy a colour from it.'],line:['Line','Drag your finger to draw a straight line.'],circle:['Circle','Drag outwards from the middle to draw a circle.'],mirror:['Mirror','Everything you draw is copied on the other side too. Tap again to turn it off.'],sm:['Smoothing','Makes shaky lines smoother. Tap to change how strong it is.']};
    const seenT=id=>{try{return localStorage.getItem('ow_dd_tip_'+id)==='1';}catch(e){return true;}},markT=id=>{try{localStorage.setItem('ow_dd_tip_'+id,'1');}catch(e){}};
    const explain=id=>{if(seenT(id)||!EXPL[id])return;markT(id);tip(EXPL[id][0],EXPL[id][1]);};
    function choose(id){
      explain(id);
      if(id==='mirror'){mirror=!mirror;sync();return;}
      if(id==='sm'){sm=(sm+1)%4;sync();return;}
      if((id==='p1'||id==='p2')&&tool===id){opDlg(id);return;}
      if(id!=='pick')prevTool=tool==='pick'?prevTool:tool;if(id==='pick')prevTool=tool;
      tool=id;sync();}
    const sw0=E('button',{class:'dd-cur','aria-label':'Pick any colour'}),cin=E('input',{type:'color',class:'dd-cin',value:'#1d1d1d'});
    cin.oninput=()=>{prevColor=color;color=cin.value;sync();};sw0.append(cin);
    const sizes=[4,9,16].map(n=>E('button',{class:'dd-sz',onclick:()=>{size=n;sl.value=n;sync();}},E('i',{style:'width:'+(5+n*.9)+'px;height:'+(5+n*.9)+'px'})));
    const sl=E('input',{type:'range',min:'2',max:'48',value:String(size),'aria-label':'Brush size'});sl.oninput=()=>{size=+sl.value;sync();};
    const bZi=btn('dd-b','+',()=>zoomBy(1.4),'Zoom in'),bZo=btn('dd-b','\u2212',()=>zoomBy(1/1.4),'Zoom out');
    const sws=E('div',{class:'dd-pal'});PAL.forEach(c=>sws.append(E('button',{class:'dd-c','data-c':c,style:'background:'+c,'aria-label':c,onclick:()=>{prevColor=color;color=c;sync();}})));
    sws.append(E('button',{class:'dd-c rainbow','aria-label':'More colours',onclick:()=>cin.click()}));
    function sync(){tools.forEach(([id])=>{const on=id===tool||(id==='mirror'&&mirror)||(id==='sm'&&sm>0);tb[id].classList.toggle('on',on);});tb.sm.lastChild.textContent='Smooth '+sm;
      sw0.style.background=color;[...sws.children].forEach(b=>b.classList.toggle('on',b.dataset.c===color));sizes.forEach((b,i)=>b.classList.toggle('on',size===[4,9,16][i]));cin.value=/^#[0-9a-f]{6}$/i.test(color)?color:'#1d1d1d';syncBtns();}
    /* dialogs */
    const dlg=(title,...body)=>{const d=E('div',{class:'dd-dlg'},E('div',{class:'dd-card'},E('h3',null,title),...body));ov.append(d);return d;};
    function opDlg(id){const cur=op[id],d=dlg('Line opacity');const row=E('div',{class:'dd-ops'});[1,.7,.4,.2].forEach(v=>row.append(E('button',{class:'dd-op'+(v===cur?' on':''),onclick:()=>{op[id]=v;d.remove();}},E('i',{style:'opacity:'+v}),Math.round(v*100)+'%')));d.firstChild.append(row,E('button',{class:'dd-sm',onclick:()=>d.remove()},'Close'));}
    function layerDlg(){const d=dlg('Layers',E('p',null,'Layers higher in the list appear in front.'));const list=E('div',{class:'dd-ll'});d.firstChild.append(list);
      const draw=()=>{list.replaceChildren(...layers.map((l,i)=>{const th=E('canvas',{width:60,height:75});const g=th.getContext('2d');g.fillStyle=PAPER;g.fillRect(0,0,60,75);g.drawImage(l.cv,0,0,60,75);
        return E('div',{class:'dd-lr'},E('button',{class:'dd-ln'+(i===act?' on':''),onclick:()=>{act=i;syncBtns();draw();}},th,E('b',null,l.name)),E('button',{class:'dd-lv',onclick:()=>{l.vis=!l.vis;render();draw();}},l.vis?'Shown':'Hidden'));}));};
      draw();
      const row=E('div',{class:'dd-ops'},
        E('button',{class:'dd-sm',onclick:()=>{if(layers.length>=5){tip('Up to 5 layers');return;}layers.splice(act,0,{id:nid++,name:'Layer '+(nid-2),cv:mk(),vis:true});hist.length=0;redo.length=0;syncBtns();draw();}},'Add'),
        E('button',{class:'dd-sm',onclick:()=>{if(layers.length<2){tip('Keep at least one layer');return;}layers.splice(act,1);act=Math.min(act,layers.length-1);hist.length=0;redo.length=0;render();syncBtns();draw();touch();}},'Delete'),
        E('button',{class:'dd-sm',onclick:()=>{if(act>0){[layers[act-1],layers[act]]=[layers[act],layers[act-1]];act--;render();draw();}}},'Up'),
        E('button',{class:'dd-sm',onclick:()=>{if(act<layers.length-1){[layers[act+1],layers[act]]=[layers[act],layers[act+1]];act++;render();draw();}}},'Down'));
      d.firstChild.append(row,E('button',{class:'dd-big',onclick:()=>d.remove()},'Close'));}
    const ask=(msg,yes,no,fn)=>{const d=dlg(msg);d.firstChild.append(E('div',{class:'dd-ops'},E('button',{class:'dd-sm',onclick:()=>d.remove()},no),E('button',{class:'dd-sm gold',onclick:()=>{d.remove();fn();}},yes)));};
    const clearAll=()=>ask('Clear everything?','Clear all','Cancel',()=>{push(layers);layers.forEach(l=>l.cv.getContext('2d').clearRect(0,0,W,H));render();});
    const saveDraft=()=>{if(!dirty)return;try{draft.set(comp().toDataURL('image/jpeg',.8));}catch(e){}dirty=false;};
    const timer=setInterval(saveDraft,12000);
    const vis=()=>{if(document.hidden)saveDraft();};document.addEventListener('visibilitychange',vis);
    const shut=()=>{if(closed)return;closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',vis);removeEventListener('resize',place);ov.remove();};
    const top=E('div',{class:'dd-top'},
      btn('dd-b','\u2039',()=>{if(!dirty&&!hist.length){shut();o.onClose&&o.onClose(false);return;}ask('Leave? We keep your drawing so you can come back to it.','Leave','Stay',()=>{dirty=true;saveDraft();shut();o.onClose&&o.onClose(true);});},'Back'),
      btn('dd-b','\u21c4',()=>{const t=color;color=prevColor;prevColor=t;sync();},'Swap colours'),bUndo,bRedo,btn('dd-b','\u2715',clearAll,'Clear all'),bLayer,
      btn('dd-b on','\u26f6',()=>{full=!full;ov.classList.toggle('dd-fs',full);requestAnimationFrame(place);},'Bigger canvas'),
      btn('dd-done','Done',()=>{const c=comp();let blank=true;const d=c.getContext('2d').getImageData(0,0,W,H).data;for(let i=0;i<d.length;i+=16){if(Math.abs(d[i]-255)>6||Math.abs(d[i+1]-253)>6||Math.abs(d[i+2]-246)>6){blank=false;break;}}if(blank){tip('Draw something first');return;}saveDraft();draft.clear();shut();o.onDone&&o.onDone(c);}));
    const panel=E('div',{class:'dd-panel'},grid,E('div',{class:'dd-row2'},sw0,...sizes,sl,bZo,bZi),sws);
    ov.append(top,stage,panel,tipEl);document.body.append(ov);
    stage.addEventListener('pointerdown',down);stage.addEventListener('pointermove',move);stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
    addEventListener('resize',place);requestAnimationFrame(()=>{place();});setTimeout(place,200);
    render();sync();tip('Pen 1','Tap again to change how solid the line is');
  }
  return{open,draft,W,H};
})();
window.OWDoodle=OWDoodle;
