/* ---------- OWChallenge: Paint Challenge. Send a drawing request (your own words or one of ours) to a stranger or a friend. They have 5 minutes to draw it free hand or paint it from a numbered guide. You get it in your inbox. ---------- */
window.OWChallenge=(()=>{
  const RX=[['love','\u2764\uFE0F'],['fire','\uD83D\uDD25'],['wow','\uD83D\uDE2E'],['clap','\uD83D\uDC4F'],['laugh','\uD83D\uDE02']];
  const COLS=['#1d1a2b','#ffffff','#ff5a3c','#ffb02e','#ffe14a','#1fae7a','#2f6bff','#8a4bff','#ff8fb1','#7a4a2b','#f6c9a0','#8c8c96'];
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  async function ensureSession(){if(Auth.user)return true;try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);return true;}catch(e){return false;}}
  const fm=n=>{n=Math.max(0,Math.round(n));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
  const linkOf=c=>'https://openwalls.app/#/challenge/join/'+c;
  const imgOf=p=>publicUrl('room-images',p);
  const ago=t=>{const m=Math.round((Date.now()-new Date(t).getTime())/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'});};
  const mins=c=>Math.max(1,Math.round((new Date(c.done_at)-new Date(c.created_at))/60000));
  const shell=cls=>{const v=setView(true);v.classList.add('pc-view');document.title='OpenWalls: Paint Challenge';const w=h('div',{class:'pc-page '+(cls||'')});v.append(w);return w;};
  const head=(w,title,back)=>{w.append(h('div',{class:'pc-head'},h('button',{class:'bk-btn','aria-label':'Back',onclick:back||(()=>go('#/challenge'))},icon('back')),h('b',{class:'grow'},title),window.OWLang?OWLang.btn():null));};
  const card=(emoji,t,sub,fn,cls)=>h('button',{class:'pc-card '+(cls||''),onclick:fn},h('span',{class:'pc-ce'},emoji),h('b',null,t),h('small',null,sub));
  const row=(emoji,t,sub,fn,badge)=>h('button',{class:'pc-rowb',onclick:fn},h('span',{class:'pc-re'},emoji),h('span',{class:'grow'},h('b',null,t),h('small',null,sub)),badge?h('i',{class:'pc-badge'},String(badge)):null,h('span',{class:'pc-chev'},'\u203A'));
  const STX={open:['Waiting','wait'],offered:['Someone is looking','wait'],painting:['Drawing now','go'],done:['Completed','ok'],expired:['Ended','bad']};
  async function saveImg(c){try{const r=await fetch(imgOf(c.result_path));const b=await r.blob();OWCountry.download?OWCountry.download(b,'openwalls-'+c.id.slice(0,6)+'.jpg'):download(b,'openwalls-drawing.jpg');}catch(e){toast('Could not save the picture','err');}}
  function toGallery(c,blob){OWGal.post({kind:c.style==='guide'?'paint':'draw',getBlob:()=>blob?Promise.resolve(blob):fetch(imgOf(c.result_path)).then(r=>r.blob())});}
  function shareX(c){window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent('I asked someone on OpenWalls to draw "'+(c.prompt||'something')+'" and got this back in '+mins(c)+' min. Try it:')+'&url='+encodeURIComponent('https://openwalls.app/g/challenge'),'_blank','noopener');}

  /* ---------------- home ---------------- */
  function home(){
    const w=shell();head(w,'Paint Challenge',()=>go('#/'));
    const waitEl=h('small',null,'Draw someone\u2019s request in 5 minutes'),inB=h('div'),sentBox=h('div',{class:'pc-list'});
    w.append(h('p',{class:'pc-sub'},'Send in a request and someone will draw it and send it back to you in 5 minutes.'),
      h('div',{class:'pc-two'},card('\u2709\uFE0F','Send a request','Write what you want drawn',()=>go('#/challenge/send'),'red'),card('\uD83D\uDD8D\uFE0F','Draw','',()=>go('#/challenge/draw'),'blue')),
      inB,row('\uD83C\uDFA8','The pictures I drew','Look back at what you made',()=>go('#/challenge/drawn')),
      h('h3',{class:'pc-h3'},'Requests sent'),sentBox,OWGames.chrome().foot);
    w.querySelector('.pc-card.blue small').replaceWith(waitEl);
    (async()=>{try{await ensureSession();const [n,l]=await Promise.all([rpc('pc_counts'),rpc('pc_list',{p_kind:'sent'})]);
      if(!w.isConnected)return;waitEl.textContent=n.waiting?n.waiting+(n.waiting===1?' request is':' requests are')+' waiting for you':'Draw someone\u2019s request in 5 minutes';
      inB.replaceWith(row('\uD83D\uDCEC','Inbox',n.inbox?n.inbox+' new '+(n.inbox===1?'picture arrived':'pictures arrived'):'Drawings people made for you',()=>go('#/challenge/inbox'),n.inbox||0));
      sentBox.replaceChildren(...(l.length?l.slice(0,6).map(c=>{const s=STX[c.status]||STX.open;return h('button',{class:'pc-sent',onclick:()=>go('#/challenge/my/'+c.id)},h('span',{class:'pc-st '+s[1]},s[0]),h('span',{class:'grow'},c.prompt||'Request'));}):[h('p',{class:'pc-sub'},'Nothing sent yet.')]));}catch(e){}})();
  }

  /* ---------------- send a request ---------------- */
  function send(){
    const w=shell();head(w,'Send a request');
    let ref=null,mode='stranger';
    const ta=h('textarea',{maxlength:'50',rows:'3',placeholder:'Example: A girl with cat ears eating jollof rice'}),cnt=h('small',{class:'pc-cnt'},'0 out of 50 characters');
    const go1=h('button',{class:'btn coral block',disabled:true},'Send!');
    const upd=()=>{cnt.textContent=ta.value.length+' out of 50 characters';go1.disabled=ta.value.trim().length<2;};ta.oninput=()=>{ref=null;w.querySelectorAll('.pc-chip').forEach(b=>b.classList.remove('on'));upd();};
    const seg=h('div',{class:'pc-seg'}),paintSeg=()=>seg.replaceChildren(...[['stranger','Someone random'],['friend','A friend (link)']].map(([k,l])=>h('button',{class:k===mode?'on':'',onclick:()=>{mode=k;paintSeg();}},l)));paintSeg();
    const up=h('button',{class:'pc-up'},icon('cam'),h('span',null,h('b',null,'Use my own picture'),h('small',null,'It becomes a numbered painting guide for your painter. You will not see the guide.')));
    up.onclick=async()=>{if(!await ensureSession()){toast('Could not start right now','err');return;}try{await OWPaint.uploadPhoto(async path=>{ref='img:'+path;if(ta.value.trim().length<2)ta.value='Paint my picture';upd();toast('Picture ready','ok');});}catch(e){toast(friendlyError(e),'err');}};
    w.append(h('div',{class:'pc-box'},h('h3',null,'What would you like drawn?'),ta,cnt,h('ul',{class:'pc-ul'},h('li',null,'Delivered to one person.'),h('li',null,'Your picture arrives in your inbox, usually within 5 minutes.')),h('div',{class:'pc-lbl'},'Send it to'),seg,go1),
      h('h3',{class:'pc-h3'},'If you are unsure, tap'),
      up,...OWPaint.refGroups().map(([t,items])=>h('div',{class:'pc-grp'},h('h4',null,t),h('div',{class:'pc-chips'},...items.map(r=>h('button',{class:'pc-chip',onclick:e=>{ta.value=r[1];ref='ref:'+r[0];upd();w.querySelectorAll('.pc-chip').forEach(b=>b.classList.remove('on'));e.currentTarget.classList.add('on');}},r[1]))))));
    go1.onclick=()=>guard(go1,async()=>{if(!await ensureSession())throw new Error('Could not start right now');const c=await rpc('pc_send',{p_prompt:ta.value,p_ref:ref,p_mode:mode});go('#/challenge/my/'+c.id);});
  }

  /* ---------------- the person who draws: see the topic, pick free hand or guide, pass or draw ---------------- */
  async function offer(code){
    const w=shell();head(w,'Draw');const box=h('div',{class:'pc-mine'},h('div',{class:'pc-spin'}));w.append(box);
    const next=async()=>{
      box.replaceChildren(h('div',{class:'pc-spin'}));
      let c;try{if(!await ensureSession())throw new Error('Could not open right now');c=await rpc('pc_claim',code?{p_code:code}:{});}catch(e){box.replaceChildren(h('h2',null,'Could not open this request'),h('p',{class:'pc-sub'},friendlyError(e)),h('button',{class:'btn block',onclick:()=>go('#/challenge')},'Back'));return;}
      if(!c){box.replaceChildren(h('div',{class:'pc-emoji'},'\uD83D\uDCED'),h('h2',null,'No requests right now'),h('p',{class:'pc-sub'},'Nobody is waiting for a drawing at the moment. Send one yourself and check back soon.'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge/send')},'Send a request'),h('button',{class:'btn block',onclick:()=>next()},'Try again'));return;}
      if(c.status==='painting'){go('#/challenge/play/'+c.id);return;}
      let style=c.ref?'guide':'free';
      const opts=h('div',{class:'pc-two'}),pO=()=>opts.replaceChildren(card('\u270F\uFE0F','Free hand','Draw it your way',()=>{style='free';pO();},style==='free'?'on':''),card('\uD83C\uDFA8','Paint with a guide','Numbered lines and colours',()=>{style='guide';pO();},style==='guide'?'on':''));pO();
      const draw=h('button',{class:'btn coral block pc-draw'},'Draw!');draw.onclick=()=>guard(draw,async()=>{await rpc('pc_start',{p_id:c.id,p_style:style});go('#/challenge/play/'+c.id);});
      box.replaceChildren(h('div',{class:'pc-topic'},h('small',null,'Topic from '+c.sender_name),h('h2',null,c.prompt||'Draw anything'),h('p',null,'Pressing \u201CDraw\u201D starts a 5-minute timer. Once you start drawing you cannot skip.')),
        h('div',{class:'pc-lbl'},'How do you want to do it?'),c.ref?opts:h('p',{class:'pc-sub'},'Free hand: draw it your way with pens, colours and fill.'),draw,
        c.mode==='stranger'||!code?h('button',{class:'btn block',onclick:async()=>{try{await rpc('pc_pass',{p_id:c.id});}catch(e){}code=null;next();}},'Pass (change the topic)'):null,
        h('button',{class:'dw-link',onclick:()=>go('#/challenge')},'Back'));
    };next();
  }

  /* ---------------- the person who sent it: waiting, then the reveal ---------------- */
  async function mine(id){
    const w=shell();head(w,'Your request');
    const box=h('div',{class:'pc-mine'});w.append(box);let alive=true,t=null,off=0,last=null,revealed=false;const t0=Date.now();
    const stop=()=>{alive=false;clearTimeout(t);};
    const again=h('button',{class:'btn coral block',onclick:()=>{stop();go('#/challenge/send');}},'Send another request'),inb=h('button',{class:'btn block',onclick:()=>{stop();go('#/challenge/inbox');}},'Open inbox');
    const linkBox=c=>{const u=linkOf(c.code);return h('div',{class:'pc-link'},h('small',null,'Invitation link'),h('input',{readonly:true,value:u,onclick:e=>e.target.select()}),
      h('div',{class:'pc-row'},h('button',{class:'btn coral',onclick:async()=>{try{if(navigator.share){await navigator.share({title:'Draw this for me',text:'Can you draw "'+(c.prompt||'this')+'" in 5 minutes? Open this on OpenWalls:',url:u});return;}}catch(e){if(e&&e.name==='AbortError')return;}try{await navigator.clipboard.writeText(u);toast('Link copied','ok');}catch(e){toast(u);}}},'Send link'),
        h('button',{class:'btn',onclick:async()=>{try{await navigator.clipboard.writeText(u);toast('Link copied','ok');}catch(e){toast(u);}}},'Copy')));};
    const rxBar=h('div',{class:'pc-rx'});
    const paintRx=c=>rxBar.replaceChildren(...RX.map(([k,e])=>h('button',{class:'pc-r'+(c.reaction===k?' on':''),'aria-label':k,onclick:async()=>{try{const r=await rpc('pc_react',{p_id:id,p_key:k});last=r;paintRx(r);}catch(x){toast(friendlyError(x),'err');}}},e)));
    const draw=c=>{
      const title=h('p',{class:'pc-ptxt'},'\u201C'+(c.prompt||'Request')+'\u201D');
      if(c.status==='open'||c.status==='offered'){const old=Date.now()-t0>45000;box.replaceChildren(h('div',{class:'pc-spin'}),h('h2',null,c.mode==='friend'?'Waiting for your friend':'Finding someone to draw it\u2026'),title,
        h('p',{class:'pc-sub'},c.mode==='friend'?'Send them the link. Their 5 minutes start when they press Draw.':c.status==='offered'?'Someone is looking at your request.':'Someone who is online will pick it up. You can leave this page. It will wait in your inbox.'),
        c.mode==='friend'||old?linkBox(c):null,old&&c.mode!=='friend'?h('p',{class:'pc-sub'},'Taking a while. You can also send this link to a friend.'):null,
        h('button',{class:'dw-link',onclick:async()=>{stop();try{await rpc('pc_cancel',{p_id:id});}catch(e){}go('#/challenge');}},'Cancel request'));}
      else if(c.status==='painting'){const left=(new Date(c.deadline).getTime()-(Date.now()+off))/1000;box.replaceChildren(h('div',{class:'pc-brush'},'\uD83D\uDD8C\uFE0F'),h('h2',null,(c.painter_name||'Someone')+' is drawing it'),title,h('div',{class:'pc-clock'},fm(left)),h('p',{class:'pc-sub'},'Your picture arrives here when they finish it.'));}
      else if(c.status==='done'){if(!revealed){revealed=true;reveal(c);}}
      else{box.replaceChildren(h('div',{class:'pc-emoji'},'\u231B'),h('h2',null,'This request ended'),title,h('p',{class:'pc-sub'},'Nobody finished it in time. Try again.'),again);stop();}
    };
    const reveal=c=>{rpc('pc_mark',{p_id:id,p_action:'seen'}).catch(()=>{});
      const cur=h('div',{class:'pc-curtain'},h('b',null,'Reveal'));
      box.replaceChildren(h('h2',null,(c.painter_name||'Someone')+' drew it'),h('p',{class:'pc-ptxt'},'\u201C'+(c.prompt||'')+'\u201D'),h('div',{class:'pc-stage'},h('img',{class:'pc-res',alt:'The drawing',src:imgOf(c.result_path)}),cur),rxBar,
        h('div',{class:'pc-row'},h('button',{class:'btn coral',onclick:()=>shareX(c)},'Share on X'),h('button',{class:'btn',onclick:()=>saveImg(c)},'Save image')),again,inb,OWCountry.signupCard());
      paintRx(c);setTimeout(()=>cur.classList.add('open'),500);setTimeout(()=>cur.remove(),1700);};
    const tick=async()=>{if(!alive||!w.isConnected){stop();return;}
      try{const c=await rpc('pc_status',{p_id:id});off=c.now-Date.now();last=c;draw(c);if(c.status==='done')return;}catch(e){if(!last){box.replaceChildren(h('p',{class:'pc-sub'},friendlyError(e)),h('button',{class:'btn block',onclick:()=>go('#/challenge')},'Back'));stop();return;}}
      t=setTimeout(tick,last&&last.status==='painting'?1000:1500);};
    tick();
  }

  /* ---------------- inbox and my drawings ---------------- */
  async function inbox(){
    const w=shell();head(w,'Inbox');const box=h('div',{class:'pc-list'},h('div',{class:'pc-spin'}));w.append(box);
    let L=[];try{await ensureSession();L=await rpc('pc_list',{p_kind:'inbox'});}catch(e){box.replaceChildren(h('p',{class:'pc-sub'},friendlyError(e)));return;}
    if(!L.length){box.replaceChildren(h('div',{class:'pc-emoji'},'\uD83D\uDCEC'),h('p',{class:'pc-sub'},'No pictures yet. Send a request and your drawing arrives here.'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge/send')},'Send a request'));return;}
    box.replaceChildren(...L.map(c=>{const el=h('div',{class:'pc-item'});
      const rx=h('div',{class:'pc-rx small'}),pRx=()=>rx.replaceChildren(...RX.map(([k,e])=>h('button',{class:'pc-r'+(c.reaction===k?' on':''),onclick:async()=>{try{const r=await rpc('pc_react',{p_id:c.id,p_key:k});c.reaction=r.reaction;pRx();}catch(x){toast(friendlyError(x),'err');}}},e)));pRx();
      el.append(h('div',{class:'pc-ih'},!c.seen?h('span',{class:'pc-new'},'NEW'):null,h('b',null,'\u201C'+(c.prompt||'')+'\u201D')),h('img',{src:imgOf(c.result_path),alt:'Drawing',loading:'lazy'}),
        h('div',{class:'pc-im'},h('span',null,ago(c.done_at)+' \u00B7 by '+(c.painter_name||'Someone')),h('span',null,'Arrived in '+mins(c)+' min')),rx,
        h('div',{class:'pc-ia'},h('button',{class:'btn coral small',onclick:()=>shareX(c)},'Share on X'),h('button',{class:'btn small',onclick:()=>saveImg(c)},'Save image'),
          h('button',{class:'dw-link',onclick:async()=>{if(!await confirmBox('Hide this picture?','It will be removed from your inbox.','Hide',true))return;try{await rpc('pc_mark',{p_id:c.id,p_action:'hide'});el.remove();toast('Hidden');}catch(e){toast(friendlyError(e),'err');}}},'Hide'),
          h('button',{class:'dw-link',onclick:async()=>{if(!await confirmBox('Report this picture?','We hide it from you and our team can review it.','Report',true))return;try{await rpc('pc_mark',{p_id:c.id,p_action:'report'});el.remove();toast('Reported. Thank you.');}catch(e){toast(friendlyError(e),'err');}}},'Report')));
      if(!c.seen)rpc('pc_mark',{p_id:c.id,p_action:'seen'}).catch(()=>{});return el;}));
  }
  async function drawn(){
    const w=shell();head(w,'The pictures I drew');const box=h('div',{class:'pc-grid2'},h('div',{class:'pc-spin'}));w.append(box);
    let L=[];try{await ensureSession();L=await rpc('pc_list',{p_kind:'drawn'});}catch(e){box.replaceChildren(h('p',{class:'pc-sub'},friendlyError(e)));return;}
    if(!L.length){box.replaceChildren(h('p',{class:'pc-sub'},'You have not finished a drawing yet. Tap Draw to start one.'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge/draw')},'Draw'));return;}
    box.replaceChildren(...L.map(c=>h('div',{class:'pc-gi'},h('img',{src:imgOf(c.result_path),alt:'My drawing',loading:'lazy'}),h('small',null,'\u201C'+(c.prompt||'')+'\u201D'),h('div',{class:'pc-ia'},h('button',{class:'btn small coral',onclick:()=>toGallery(c)},'Add to gallery'),h('button',{class:'btn small',onclick:()=>saveImg(c)},'Save'),h('button',{class:'btn small',onclick:()=>shareX(c)},'Share on X')))));
  }

  /* ---------------- the canvas: free hand tools or the numbered guide ---------------- */
  async function play(id){
    const v=setView(true);v.classList.add('pc-view');document.title='OpenWalls: Paint Challenge';
    const root=h('div',{class:'pc-paint'});v.append(root);root.append(h('div',{class:'pc-spin',style:{margin:'40vh auto'}}));
    let c;try{if(!await ensureSession())throw new Error('Could not open the request');c=await rpc('pc_status',{p_id:id});}catch(e){root.replaceChildren(h('div',{class:'pc-mine'},h('h2',null,'Could not open this request'),h('p',{class:'pc-sub'},friendlyError(e)),h('button',{class:'btn block',onclick:()=>go('#/challenge')},'Back')));return;}
    if(c.role!=='painter'){go('#/challenge/my/'+id);return;}
    if(c.status==='done'){finish(root,c);return;}
    if(c.status==='offered'||c.status==='open'){go('#/challenge/draw');return;}
    if(c.status!=='painting'){root.replaceChildren(h('div',{class:'pc-mine'},h('div',{class:'pc-emoji'},'\u231B'),h('h2',null,'Time ran out'),h('p',{class:'pc-sub'},'This request has ended.'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge/draw')},'Draw another')));return;}
    const guided=c.style==='guide'&&!!c.ref,ref=c.ref,CW=OWPaint.CW,CH=OWPaint.CH,off=c.now-Date.now(),end=new Date(c.deadline).getTime(),total=Math.max(1,end-(new Date(c.accepted_at).getTime()||end-300000));
    const pc=new OWPaint.PC();let pal=guided?OWPaint.refPalette(ref):COLS.map((x,i)=>['Colour '+(i+1),x]),color=guided?pal[0][1]:COLS[0],tool='b',size=guided?16:10,guideOn=true,numOn=true,alive=true,sent=false;
    const timer=h('div',{class:'pc-timer'},'5:00'),bar=h('i'),prog=h('div',{class:'pc-prog'},bar);
    const give=h('button',{class:'pc-give'},'Give up'),done=h('button',{class:'pc-submit'},'Finished! Sending');
    const stack=h('div',{class:'pc-stack'});pc.cv.className='pc-cv';stack.append(pc.cv);
    const clip=h('div',{class:'pc-clip'},stack),mid=h('div',{class:'pc-mid'},clip);
    if(guided){
      const gcv=h('canvas',{class:'pc-guide',width:CW,height:CH});stack.append(gcv);
      const drawGuide=()=>{const g=gcv.getContext('2d');g.clearRect(0,0,CW,CH);if(guideOn)g.drawImage(OWPaint.guideCanvas(ref,drawGuide),0,0);if(numOn)g.drawImage(OWPaint.numberCanvas(ref,drawGuide),0,0);};drawGuide();
      const mini=h('button',{class:'pc-mini','aria-label':'Reference picture. Tap to enlarge.'});const mg=h('canvas',{width:120,height:150});mini.append(mg);
      const drawMini=()=>{const g=mg.getContext('2d');g.fillStyle='#eee';g.fillRect(0,0,120,150);g.drawImage(OWPaint.refCanvas(ref,drawMini),0,0,120,150);};drawMini();
      mini.onclick=()=>{const big=h('canvas',{width:400,height:500,style:{width:'100%',height:'auto',borderRadius:'12px',display:'block'}});const g=big.getContext('2d');const pn=()=>g.drawImage(OWPaint.refCanvas(ref,pn),0,0);pn();const ov=h('div',{class:'pc-refov',onclick:()=>ov.remove()},h('div',null,h('b',null,'Reference'),big,h('button',{class:'btn block',style:{marginTop:'10px'}},'Back to drawing')));root.append(ov);};
      mid.append(mini);
      stack._tg=()=>[h('button',{class:'pc-t'+(numOn?' on':''),onclick:()=>{numOn=!numOn;drawGuide();paintTools();}},'Numbers'),h('button',{class:'pc-t'+(guideOn?' on':''),onclick:()=>{guideOn=!guideOn;drawGuide();paintTools();}},'Lines')];
    }
    function fit(){const vh=window.innerHeight,vw=window.innerWidth,maxH=vh-(guided?250:268),w=Math.min(vw-14,maxH*CW/CH);stack.style.width=clip.style.width=Math.round(w)+'px';stack.style.height=clip.style.height=Math.round(w*CH/CW)+'px';applyZ();}
    let cur=null,Z=1,PX=0,PY=0,gA=false,gLock=false,g0=null,strokeT=0;const ptrs=new Map();
    const pos=e=>{const r=stack.getBoundingClientRect();return[Math.max(0,Math.min(CW,(e.clientX-r.left)/r.width*CW)),Math.max(0,Math.min(CH,(e.clientY-r.top)/r.height*CH))];};
    const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)||1,ZS=[1,1.5,2,3,4],zl=h('b',{class:'pc-zl'},'1x');
    function applyZ(){const w=stack.offsetWidth,hh=stack.offsetHeight,mx=(Z-1)*w/2,my=(Z-1)*hh/2;PX=Math.max(-mx,Math.min(mx,PX));PY=Math.max(-my,Math.min(my,PY));stack.style.transform=Z===1?'':'translate('+PX+'px,'+PY+'px) scale('+Z+')';zl.textContent=(Math.round(Z*10)/10)+'x';}
    function stepZ(d){const nz=d>0?(ZS.find(q=>q>Z+.01)||4):([...ZS].reverse().find(q=>q<Z-.01)||1);PX=PX*nz/Z;PY=PY*nz/Z;Z=nz;if(Z===1){PX=PY=0;}applyZ();}
    fit();window.addEventListener('resize',fit);
    function startG(){if(cur){if(Date.now()-strokeT<350)pc.undo();cur=null;}const ps=[...ptrs.values()],a=ps[0],b=ps[1],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,r=stack.getBoundingClientRect(),cx=r.left+r.width/2-PX,cy=r.top+r.height/2-PY;g0={d:dist(a,b),Z,cx,cy,ux:(mx-cx-PX)/Z,uy:(my-cy-PY)/Z};gA=true;gLock=true;}
    function moveG(){const ps=[...ptrs.values()];if(ps.length<2||!g0)return;const a=ps[0],b=ps[1],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;Z=Math.max(1,Math.min(4,g0.Z*dist(a,b)/g0.d));PX=mx-g0.cx-Z*g0.ux;PY=my-g0.cy-Z*g0.uy;if(Z<1.03)Z=1;applyZ();}
    stack.addEventListener('pointerdown',e=>{if(sent)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{stack.setPointerCapture(e.pointerId);}catch(x){}
      if(ptrs.size>=2){e.preventDefault();if(ptrs.size===2)startG();return;}if(gLock)return;e.preventDefault();const [x,y]=pos(e);
      if(tool==='f'){pc.ops.push({k:'s',t:'b',c:color,z:1500,p:[Math.round(CW/2),Math.round(CH/2)]});pc.redo=[];pc.render();return;}
      strokeT=Date.now();cur=pc.start(tool==='e'?'e':'b',color,tool==='e'?size*1.6:size,x,y,e.pointerId);});
    stack.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(gA){e.preventDefault();moveG();return;}if(gLock||!cur)return;e.preventDefault();const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];(ev.length?ev:[e]).forEach(q=>{const [x,y]=pos(q);pc.extend(cur,x,y);});});
    const up=e=>{ptrs.delete(e.pointerId);if(gLock){if(ptrs.size<2)gA=false;if(ptrs.size===0)gLock=false;return;}cur=null;};stack.addEventListener('pointerup',up);stack.addEventListener('pointercancel',up);stack.addEventListener('contextmenu',e=>e.preventDefault());
    const sw=h('div',{class:'pc-sw'}),pick=h('input',{type:'color',value:'#ff5a3c','aria-label':'More colours',class:'pc-pick'});pick.oninput=()=>{color=pick.value;tool=tool==='e'?'b':tool;paintSw();paintTools();};
    const lum=hex=>{const n=parseInt(hex.slice(1),16);return(n>>16)*.299+((n>>8)&255)*.587+(n&255)*.114;};
    const paintSw=()=>sw.replaceChildren(...pal.map(([n,hex],i)=>h('button',{class:'pc-c'+(hex===color&&tool!=='e'?' on':''),'aria-label':n,style:{background:hex},onclick:()=>{color=hex;if(tool==='e')tool='b';paintSw();paintTools();}},guided?h('i',{style:{color:lum(hex)>150?'#111':'#fff'}},String(i+1)):null)),guided?null:pick);paintSw();
    const sl=h('input',{type:'range',min:'3',max:'44',value:String(size),'aria-label':'Brush size'});sl.oninput=()=>{size=+sl.value;};
    const tb=h('div',{class:'pc-tools'});
    const paintTools=()=>tb.replaceChildren(h('button',{class:'pc-t'+(tool==='b'?' on':''),onclick:()=>{tool='b';paintTools();}},icon('brush'),'Pen'),h('button',{class:'pc-t'+(tool==='e'?' on':''),onclick:()=>{tool='e';paintTools();}},'Eraser'),guided?null:h('button',{class:'pc-t'+(tool==='f'?' on':''),onclick:()=>{tool='f';paintTools();}},'Fill'),
      h('button',{class:'pc-t',onclick:()=>pc.undo()},'\u21A9 Undo'),h('button',{class:'pc-t',onclick:()=>pc.redoOp()},'\u21AA Redo'),h('button',{class:'pc-t',onclick:()=>stepZ(-1)},'Zoom \u2212'),zl,h('button',{class:'pc-t',onclick:()=>stepZ(1)},'Zoom +'),...(stack._tg?stack._tg():[]));paintTools();
    root.replaceChildren(h('div',{class:'pc-top'},h('div',{class:'pc-tm'},timer),h('div',{class:'pc-topic2'},h('small',null,guided?'Topic':'Topic'),h('b',null,c.prompt||'Draw anything'))),prog,mid,h('div',{class:'pc-bot'},sw,h('div',{class:'pc-sizerow'},sl),tb,h('div',{class:'pc-act'},give,done)));
    /* leaving: first back press shows a notice, the second asks Leave or Cancel */
    let stage=0,dlg=null;const guard_=()=>{try{history.pushState({pcg:1},'');}catch(e){}};guard_();
    window.onbeforeunload=e=>{if(sent)return;e.preventDefault();e.returnValue='';return '';};
    const notice=()=>{root.querySelector('.pc-note')&&root.querySelector('.pc-note').remove();const n=h('div',{class:'pc-note'},'I\u2019m still drawing. If you want to stop, please press \u201CGive up\u201D.');root.append(n);setTimeout(()=>n.remove(),3500);};
    const leave=()=>{cleanup();go('#/challenge');};
    const ask=()=>{if(dlg)return;root.querySelector('.pc-note')&&root.querySelector('.pc-note').remove();dlg=h('div',{class:'pc-leave'},h('div',null,h('h3',null,'Leave site?'),h('p',null,'Changes that you made may not be saved.'),h('div',{class:'pc-la'},h('button',{onclick:()=>{dlg.remove();dlg=null;stage=0;}},'Cancel'),h('button',{onclick:()=>{dlg.remove();dlg=null;leave();}},'Leave'))));root.append(dlg);};
    const onPop=()=>{if(!root.isConnected||sent){cleanup();return;}guard_();if(dlg)return;if(stage===0){stage=1;notice();}else{ask();}};
    window.addEventListener('popstate',onPop);
    function cleanup(){alive=false;window.removeEventListener('popstate',onPop);window.removeEventListener('resize',fit);window.onbeforeunload=null;}
    give.onclick=async()=>{if(!await confirmBox('Give up?','Your drawing will not be sent.','Give up',true))return;cleanup();toast('Request dropped');go('#/challenge');};
    const sendIt=async(auto)=>{if(sent)return;if(!auto&&pc.empty()&&!await confirmBox('Send an empty canvas?','You have not drawn anything yet.','Send',false))return;sent=true;done.disabled=true;done.textContent='Sending\u2026';
      try{const blob=await new Promise(res=>pc.hires(1.4).toBlob(res,'image/jpeg',.9));if(!blob)throw new Error('Could not save your drawing');const path=await uploadFile('room-images',blob,'jpg','image/jpeg');const r=await rpc('pc_submit',{p_id:id,p_path:path});cleanup();OWCountry.autoSave('pc'+id,blob,'Paint Challenge');finish(root,r,URL.createObjectURL(blob),blob);}
      catch(e){sent=false;done.disabled=false;done.textContent='Finished! Sending';toast(friendlyError(e),'err');if(auto)setTimeout(()=>sendIt(true),2500);}};
    done.onclick=()=>sendIt(false);
    const tick=()=>{if(!root.isConnected){cleanup();return;}if(!alive&&!sent)return;const left=(end-(Date.now()+off))/1000;timer.textContent=fm(left);timer.classList.toggle('low',left<30);bar.style.width=Math.max(0,Math.min(100,left*1000/total*100))+'%';if(left<=0&&!sent){timer.textContent='0:00';toast('Time is up. Sending your drawing\u2026');sendIt(true);}if(!sent||left>0)setTimeout(tick,250);};tick();
  }
  function finish(root,c,url,blob){
    root.replaceChildren(h('div',{class:'pc-mine'},h('div',{class:'pc-emoji'},'\uD83C\uDF89'),h('h2',null,'Sent!'),url?h('img',{class:'pc-res',src:url,alt:'Your drawing'}):null,
      h('p',{class:'pc-sub'},c.sender_name+' will find it in their inbox.'),
      blob?h('button',{class:'btn block',onclick:()=>toGallery(c,blob)},'Add to OpenWalls gallery'):null,
      h('button',{class:'btn coral block',onclick:()=>go('#/challenge/draw')},'Draw another'),h('button',{class:'btn block',onclick:()=>go('#/challenge/send')},'Send a request'),h('button',{class:'btn block',onclick:()=>go('#/challenge')},'Paint Challenge'),OWCountry.signupCard()));
  }

  function view(sub){
    sub=sub||'';let m;
    if((m=/^join\/([a-z0-9]+)/i.exec(sub)))return offer(m[1]);
    if((m=/^my\/([0-9a-f-]{36})/i.exec(sub)))return mine(m[1]);
    if((m=/^play\/([0-9a-f-]{36})/i.exec(sub)))return play(m[1]);
    if(sub==='send'||sub==='pick')return send();
    if(sub==='draw')return offer(null);
    if(sub==='inbox')return inbox();
    if(sub==='drawn')return drawn();
    return home();
  }
  return{view,pick:send};
})();
