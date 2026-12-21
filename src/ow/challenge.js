/* ---------- OWChallenge: Paint Challenge. Pick a prompt, send it to a stranger or a friend, they have 5 minutes to paint it on the guided canvas, you see the reveal and react. ---------- */
window.OWChallenge=(()=>{
  const MIN=5*60;
  const RX=[['love','\u2764\uFE0F'],['fire','\uD83D\uDD25'],['wow','\uD83D\uDE2E'],['clap','\uD83D\uDC4F'],['laugh','\uD83D\uDE02']];
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  async function ensureSession(){if(Auth.user)return true;try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);return true;}catch(e){return false;}}
  const fm=n=>{n=Math.max(0,Math.round(n));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
  const linkOf=c=>'https://openwalls.app/#/challenge/join/'+c;
  const shell=(cls)=>{const v=setView(true);v.classList.add('pc-view');document.title='OpenWalls: Paint Challenge';const w=h('div',{class:'pc-page '+(cls||'')});v.append(w);return w;};
  const head=(w,title,back)=>{w.append(h('div',{class:'pc-head'},h('button',{class:'bk-btn','aria-label':'Back',onclick:back||(()=>go('#/'))},icon('back')),h('b',null,title)));};

  /* ---------------- home ---------------- */
  function home(){
    const w=shell();head(w,'Paint Challenge');
    const waitEl=h('small',{class:'pc-wait'});
    const find=h('button',{class:'pc-big alt'},h('b',null,'Paint a stranger\u2019s challenge'),h('span',null,'Get a picture from someone online. You have 5 minutes.'));
    find.onclick=async()=>{find.disabled=true;try{if(!await ensureSession())throw new Error('Could not start right now');const r=await rpc('pc_claim');if(!r){toast('No one has sent a challenge yet. Send one yourself!');return;}go('#/challenge/play/'+r.id);}catch(e){toast(friendlyError(e),'err');}finally{find.disabled=false;}};
    w.append(h('div',{class:'pc-hero'},h('div',{class:'pc-emoji'},'\uD83C\uDFA8'),h('h1',null,'Paint Challenge'),h('p',null,'Pick a picture. Send it to a stranger or a friend. They paint it from the numbered guide in 5 minutes. Then you see what they made.')),
      h('button',{class:'pc-big',onclick:()=>pick()},h('b',null,'Send a painting challenge'),h('span',null,'Choose a prompt. Only your painter sees the guide.')),find,waitEl,
      h('ol',{class:'pc-how'},...['Pick a prompt (or add your own picture)','Find a stranger or send a link to a friend','They paint it in 5 minutes, finger friendly','You get the finished painting and react to it'].map(t=>h('li',null,t))));
    (async()=>{try{await ensureSession();const n=await rpc('pc_waiting');if(waitEl.isConnected)waitEl.textContent=n?n+(n===1?' challenge is':' challenges are')+' waiting to be painted':'';}catch(e){}})();
  }

  /* ---------------- step 1: pick a prompt (names only: the sender never sees the guide) ---------------- */
  function pick(){
    const w=shell();head(w,'Choose a prompt',()=>go('#/challenge'));
    let chosen=null,label='';
    const go1=h('button',{class:'btn coral block',disabled:true},'Continue');
    const mark=(l)=>{label=l;go1.disabled=!chosen;go1.textContent=chosen?'Continue with '+l:'Continue';w.querySelectorAll('.pc-chip').forEach(b=>b.classList.toggle('on',b.dataset.ref===chosen));};
    const up=h('button',{class:'pc-up'},icon('cam'),h('span',null,h('b',null,'Use my own picture'),h('small',null,'It turns into a numbered painting guide. You will not see the guide, only your painter does.')));
    up.onclick=async()=>{if(!await ensureSession()){toast('Could not start right now','err');return;}
      try{await OWPaint.uploadPhoto(async path=>{chosen='img:'+path;mark('your picture');toast('Picture ready','ok');});}catch(e){toast(friendlyError(e),'err');}};
    const groups=OWPaint.refGroups();
    w.append(h('p',{class:'pc-sub'},'Your painter gets the picture as a numbered guide with a colour palette. You only see the name.'),up,
      ...groups.map(([t,items])=>h('div',{class:'pc-grp'},h('h3',null,t),h('div',{class:'pc-chips'},...items.map(r=>h('button',{class:'pc-chip','data-ref':'ref:'+r[0],onclick:()=>{chosen='ref:'+r[0];mark(r[1]);}},r[1]))))),
      h('div',{class:'pc-foot'},go1));
    go1.onclick=()=>{if(chosen)who(chosen);};
  }

  /* ---------------- step 2: stranger or friend ---------------- */
  function who(ref){
    const w=shell();head(w,'Who will paint it?',()=>pick());
    const mk=mode=>async(e)=>{const b=e.currentTarget;b.disabled=true;try{if(!await ensureSession())throw new Error('Could not start right now');const c=await rpc('pc_create',{p_ref:ref,p_mode:mode});go('#/challenge/my/'+c.id);}catch(x){toast(friendlyError(x),'err');b.disabled=false;}};
    w.append(h('button',{class:'pc-big',onclick:mk('stranger')},h('b',null,'Find a Stranger'),h('span',null,'A random person who is online paints it. No sign in needed.')),
      h('button',{class:'pc-big alt',onclick:mk('friend')},h('b',null,'Challenge a Friend'),h('span',null,'Get an invitation link to send them.')));
  }

  /* ---------------- sender: waiting, watching, reveal ---------------- */
  async function mine(id){
    const w=shell();head(w,'Your challenge',()=>go('#/challenge'));
    const box=h('div',{class:'pc-mine'});w.append(box);let alive=true,t=null,off=0,last=null,revealed=false;
    const stop=()=>{alive=false;clearTimeout(t);};
    const again=h('button',{class:'btn coral block',onclick:()=>{stop();pick();}},'Send another challenge');
    const home_=h('button',{class:'btn block',onclick:()=>{stop();go('#/');}},'Back to home');
    const linkBox=c=>{const u=linkOf(c.code);return h('div',{class:'pc-link'},h('small',null,'Invitation link'),h('input',{readonly:true,value:u,onclick:e=>e.target.select()}),
      h('div',{class:'pc-row'},h('button',{class:'btn coral',onclick:async()=>{try{if(navigator.share){await navigator.share({title:'Paint Challenge',text:'I challenge you to paint this in 5 minutes on OpenWalls!',url:u});return;}}catch(e){if(e&&e.name==='AbortError')return;}try{await navigator.clipboard.writeText(u);toast('Link copied','ok');}catch(e){toast(u);}}},'Send link'),
        h('button',{class:'btn',onclick:async()=>{try{await navigator.clipboard.writeText(u);toast('Link copied','ok');}catch(e){toast(u);}}},'Copy')));};
    const draw=c=>{
      if(c.status==='open'){const age=Date.now()-t0;box.replaceChildren(h('div',{class:'pc-spin'}),h('h2',null,c.mode==='friend'?'Waiting for your friend':'Finding someone to paint it\u2026'),
        h('p',{class:'pc-sub'},c.mode==='friend'?'Send them the link. When they open it, their 5 minutes start.':'Someone who is online will pick it up. Keep this page open.'),
        c.mode==='friend'||age>45000?linkBox(c):null,age>45000&&c.mode!=='friend'?h('p',{class:'pc-sub'},'Taking a while. You can also send this link to a friend.'):null,
        h('button',{class:'dw-link',onclick:async()=>{stop();try{await rpc('pc_cancel',{p_id:id});}catch(e){}go('#/challenge');}},'Cancel'));}
      else if(c.status==='painting'){const left=(new Date(c.deadline).getTime()-(Date.now()+off))/1000;box.replaceChildren(h('div',{class:'pc-brush'},'\uD83D\uDD8C\uFE0F'),h('h2',null,(c.painter_name||'Someone')+' is painting it'),h('div',{class:'pc-clock'},fm(left)),h('p',{class:'pc-sub'},'Your painting arrives here the moment they submit it.'));}
      else if(c.status==='done'){if(revealed){paintRx(c);return;}revealed=true;reveal(c);}
      else{box.replaceChildren(h('div',{class:'pc-emoji'},'\u231B'),h('h2',null,'This challenge ended'),h('p',{class:'pc-sub'},'Nobody finished it in time. Try another one.'),again,home_);stop();}
    };
    const reveal=c=>{
      const img=h('img',{class:'pc-res',alt:'Finished painting',src:publicUrl('room-images',c.result_path)});
      const cur=h('div',{class:'pc-curtain'},h('b',null,'Reveal'));
      box.replaceChildren(h('h2',null,(c.painter_name||'Someone')+' finished it'),h('div',{class:'pc-stage'},img,cur),h('div',{class:'pc-rx'}),again,home_);
      paintRx(c);setTimeout(()=>cur.classList.add('open'),500);setTimeout(()=>cur.remove(),1700);
    };
    const paintRx=c=>{const bar=box.querySelector('.pc-rx');if(!bar)return;bar.replaceChildren(...RX.map(([k,e])=>h('button',{class:'pc-r'+(c.reaction===k?' on':''),'aria-label':k,onclick:async()=>{try{const r=await rpc('pc_react',{p_id:id,p_key:k});last=r;paintRx(r);}catch(x){toast(friendlyError(x),'err');}}},e)));};
    const t0=Date.now();
    const tick=async()=>{if(!alive||!w.isConnected){stop();return;}
      try{if(!document.hidden||!last){const c=await rpc('pc_status',{p_id:id});off=c.now-Date.now();last=c;draw(c);if(c.status==='done')return;}}catch(e){if(!last){box.replaceChildren(h('p',{class:'pc-sub'},friendlyError(e)),home_);stop();return;}}
      t=setTimeout(tick,last&&last.status==='painting'?1000:1500);};
    tick();
  }

  /* ---------------- painter: join by link ---------------- */
  async function join(code){
    const w=shell();head(w,'Painting challenge',()=>go('#/'));const box=h('div',{class:'pc-mine'},h('div',{class:'pc-spin'}));w.append(box);
    try{
      if(!await ensureSession())throw new Error('Could not open the challenge right now');
      const c=await rpc('pc_peek',{p_code:code});
      if(c.role==='sender'){box.replaceChildren(h('h2',null,'This is your challenge'),h('p',{class:'pc-sub'},'Send the link to a friend.'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge/my/'+c.id)},'See my challenge'));return;}
      if(c.role==='painter'&&c.status==='painting'){go('#/challenge/play/'+c.id);return;}
      if(c.status!=='open'){box.replaceChildren(h('div',{class:'pc-emoji'},'\u231B'),h('h2',null,'This challenge is no longer open'),h('p',{class:'pc-sub'},'It was taken or it ended. Send your own!'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge')},'Open Paint Challenge'));return;}
      const go1=h('button',{class:'btn coral block'},'Start painting');
      go1.onclick=async()=>{go1.disabled=true;try{const r=await rpc('pc_claim',{p_code:code});go('#/challenge/play/'+r.id);}catch(e){toast(friendlyError(e),'err');go1.disabled=false;}};
      box.replaceChildren(h('div',{class:'pc-emoji'},'\uD83C\uDFA8'),h('h2',null,c.sender_name+' sent you a painting challenge'),h('p',{class:'pc-sub'},'You will get a numbered guide and a colour palette. You have 5 minutes once you start. Paint with your finger, then submit.'),go1);
    }catch(e){box.replaceChildren(h('h2',null,'Could not open this challenge'),h('p',{class:'pc-sub'},friendlyError(e)),h('button',{class:'btn block',onclick:()=>go('#/')},'Back to home'));}
  }

  /* ---------------- painter: the guided canvas ---------------- */
  async function play(id){
    const v=setView(true);v.classList.add('pc-view');document.title='OpenWalls: Paint Challenge';
    const root=h('div',{class:'pc-paint'});v.append(root);root.append(h('div',{class:'pc-spin',style:{margin:'40vh auto'}}));
    let c;try{if(!await ensureSession())throw new Error('Could not open the challenge');c=await rpc('pc_status',{p_id:id});}catch(e){root.replaceChildren(h('div',{class:'pc-mine'},h('h2',null,'Could not open this challenge'),h('p',{class:'pc-sub'},friendlyError(e)),h('button',{class:'btn block',onclick:()=>go('#/')},'Back to home')));return;}
    if(c.role!=='painter'){go('#/challenge/my/'+id);return;}
    if(c.status==='done'){finish(root,c);return;}
    if(c.status!=='painting'){root.replaceChildren(h('div',{class:'pc-mine'},h('div',{class:'pc-emoji'},'\u231B'),h('h2',null,'Time ran out'),h('p',{class:'pc-sub'},'This challenge has ended.'),h('button',{class:'btn coral block',onclick:()=>go('#/challenge')},'Paint Challenge')));return;}
    const ref=c.ref,CW=OWPaint.CW,CH=OWPaint.CH,off=c.now-Date.now(),end=new Date(c.deadline).getTime();
    const pc=new OWPaint.PC();let pal=OWPaint.refPalette(ref),color=pal[0][1],tool='b',size=16,guideOn=true,numOn=true,alive=true,sent=false;
    const timer=h('div',{class:'pc-timer'},'5:00');
    const submit=h('button',{class:'pc-submit'},'Submit');
    const mini=h('button',{class:'pc-mini','aria-label':'Reference picture. Tap to enlarge.'});const mg=h('canvas',{width:120,height:150});mini.append(mg);
    const drawMini=()=>{const g=mg.getContext('2d');g.fillStyle='#eee';g.fillRect(0,0,120,150);g.drawImage(OWPaint.refCanvas(ref,drawMini),0,0,120,150);};drawMini();
    mini.onclick=()=>{const big=h('canvas',{width:400,height:500,style:{width:'100%',height:'auto',borderRadius:'12px',display:'block'}});const g=big.getContext('2d');const pn=()=>g.drawImage(OWPaint.refCanvas(ref,pn),0,0);pn();const ov=h('div',{class:'pc-refov',onclick:()=>ov.remove()},h('div',null,h('b',null,'Reference'),big,h('button',{class:'btn block',style:{marginTop:'10px'}},'Back to painting')));root.append(ov);};
    const gcv=h('canvas',{class:'pc-guide',width:CW,height:CH});
    const drawGuide=()=>{const g=gcv.getContext('2d');g.clearRect(0,0,CW,CH);if(guideOn)g.drawImage(OWPaint.guideCanvas(ref,drawGuide),0,0);if(numOn)g.drawImage(OWPaint.numberCanvas(ref,drawGuide),0,0);};drawGuide();
    pc.cv.className='pc-cv';const stack=h('div',{class:'pc-stack'},pc.cv,gcv);
    const fit=()=>{const vh=window.innerHeight,vw=window.innerWidth,maxH=vh-210,w=Math.min(vw-12,maxH*CW/CH);stack.style.width=Math.round(w)+'px';stack.style.height=Math.round(w*CH/CW)+'px';};fit();window.addEventListener('resize',fit);
    /* finger painting */
    let cur=null;const pos=e=>{const r=stack.getBoundingClientRect();return[Math.max(0,Math.min(CW,(e.clientX-r.left)/r.width*CW)),Math.max(0,Math.min(CH,(e.clientY-r.top)/r.height*CH))];};
    const sz=()=>tool==='e'?size*1.6:size;
    stack.addEventListener('pointerdown',e=>{if(sent)return;e.preventDefault();try{stack.setPointerCapture(e.pointerId);}catch(x){}const [x,y]=pos(e);cur=pc.start(tool,color,sz(),x,y,e.pointerId);});
    stack.addEventListener('pointermove',e=>{if(!cur)return;e.preventDefault();const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];(ev.length?ev:[e]).forEach(q=>{const [x,y]=pos(q);pc.extend(cur,x,y);});});
    const up=()=>{cur=null;};stack.addEventListener('pointerup',up);stack.addEventListener('pointercancel',up);stack.addEventListener('contextmenu',e=>e.preventDefault());
    /* palette and tools */
    const sw=h('div',{class:'pc-sw'}),paintSw=()=>sw.replaceChildren(...pal.map(([n,hex],i)=>h('button',{class:'pc-c'+(hex===color&&tool==='b'?' on':''),'aria-label':n,style:{background:hex},onclick:()=>{color=hex;tool='b';paintSw();paintTools();}},h('i',{style:{color:((parseInt(hex.slice(1),16)>>16)*.299+((parseInt(hex.slice(1),16)>>8)&255)*.587+(parseInt(hex.slice(1),16)&255)*.114)>150?'#111':'#fff'}},String(i+1)))));paintSw();
    const tb=h('div',{class:'pc-tools'}),sl=h('input',{type:'range',min:'4',max:'40',value:String(size),'aria-label':'Brush size'});sl.oninput=()=>{size=+sl.value;};
    const paintTools=()=>tb.replaceChildren(h('button',{class:'pc-t'+(tool==='b'?' on':''),onclick:()=>{tool='b';paintSw();paintTools();}},icon('brush'),'Brush'),h('button',{class:'pc-t'+(tool==='e'?' on':''),onclick:()=>{tool='e';paintSw();paintTools();}},'Eraser'),h('button',{class:'pc-t',onclick:()=>pc.undo()},icon('back'),'Undo'),h('button',{class:'pc-t'+(numOn?' on':''),onclick:()=>{numOn=!numOn;drawGuide();paintTools();}},'Numbers'),h('button',{class:'pc-t'+(guideOn?' on':''),onclick:()=>{guideOn=!guideOn;drawGuide();paintTools();}},'Lines'));paintTools();
    root.replaceChildren(h('div',{class:'pc-top'},h('div',{class:'pc-from'},'Challenge from ',h('b',null,c.sender_name)),timer,submit),h('div',{class:'pc-mid'},stack,mini),h('div',{class:'pc-bot'},sw,h('div',{class:'pc-sizerow'},sl),tb));
    /* submit: save the picture, send it, show the finish screen */
    const send=async(auto)=>{if(sent)return;if(!auto&&pc.empty()&&!await confirmBox('Submit an empty canvas?','You have not painted anything yet.','Submit',false))return;sent=true;alive=false;submit.disabled=true;submit.textContent='Sending\u2026';
      try{const blob=await new Promise(res=>pc.hires(1.4).toBlob(res,'image/jpeg',.9));if(!blob)throw new Error('Could not save your painting');const path=await uploadFile('room-images',blob,'jpg','image/jpeg');const r=await rpc('pc_submit',{p_id:id,p_path:path});window.removeEventListener('resize',fit);finish(root,r,URL.createObjectURL(blob));}
      catch(e){sent=false;alive=true;submit.disabled=false;submit.textContent='Submit';toast(friendlyError(e),'err');if(auto)setTimeout(()=>send(true),2500);}};
    submit.onclick=()=>send(false);
    const tick=()=>{if(!alive||!root.isConnected){window.removeEventListener('resize',fit);return;}const left=(end-(Date.now()+off))/1000;timer.textContent=fm(left);timer.classList.toggle('low',left<30);if(left<=0&&!sent){timer.textContent='0:00';toast('Time is up. Sending your painting\u2026');send(true);return;}setTimeout(tick,250);};tick();
  }
  function finish(root,c,url){
    root.replaceChildren(h('div',{class:'pc-mine'},h('div',{class:'pc-emoji'},'\uD83C\uDF89'),h('h2',null,'Submitted!'),url?h('img',{class:'pc-res',src:url,alt:'Your painting'}):null,
      h('p',{class:'pc-sub'},c.sender_name+' will see your painting and can react to it.'),
      h('button',{class:'btn coral block',onclick:()=>pick()},'Send a challenge back'),h('button',{class:'btn block',onclick:()=>go('#/challenge')},'Paint another'),h('button',{class:'btn block',onclick:()=>go('#/')},'Home')));
  }

  function view(sub){
    sub=sub||'';let m;
    if((m=/^join\/([a-z0-9]+)/i.exec(sub)))return join(m[1]);
    if((m=/^my\/([0-9a-f-]{36})/i.exec(sub)))return mine(m[1]);
    if((m=/^play\/([0-9a-f-]{36})/i.exec(sub)))return play(m[1]);
    if(sub==='pick')return pick();
    return home();
  }
  return{view,pick};
})();
