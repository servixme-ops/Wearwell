/* ---------- OWArena: the Art Arena page (venue + tournament details + registration) ---------- */
const OWArena=(()=>{
const naira=k=>'₦'+Math.round((k||0)/100).toLocaleString('en-NG');
const pad=n=>String(Math.max(0,n)).padStart(2,'0');
const mmss=s=>{s=Math.max(0,Math.floor(s));const hh=Math.floor(s/3600);return (hh?hh+':':'')+pad(Math.floor(s%3600/60))+':'+pad(s%60);};
const PHASES={waiting:'STARTS SOON',opening:'OPENING CEREMONY',judges:'JUDGES & THEME',painting:'LIVE PAINTING',finalising:'FINALISING',judging:'JUDGING',awards:'AWARDS CEREMONY',ended:'TOURNAMENT ENDED'};
const PHASE_NOTE={opening:'Welcome to the arena',judges:'Meet the judges · theme revealed',painting:'Everyone is painting now',finalising:'Painting is locked · finish up',judging:'Judges are scoring',awards:'Winners are announced',ended:'Thank you for painting'};

/* the next tournament people can enter or watch */
async function current(){
  if(!sb)return null;
  const r=await sb.from('arena_tournaments').select('id,title,starts_at,status,entry_fee_kobo').in('status',['open','done']).order('starts_at',{ascending:false}).limit(1);
  return r.error?null:(r.data&&r.data[0])||null;
}
/* a card for the Discover page (nothing if no tournament is running) */
async function card(){
  const t=await current();if(!t||t.status!=='open')return null;
  const when=new Date(t.starts_at).toLocaleString('en-NG',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  const st=new Date(t.starts_at).getTime(),now=Date.now(),el=Math.floor((now-st)/1000);
  const mmss=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
  let tag,live=false;
  if(el>=0&&el<7200){live=true;tag='LIVE \u00b7 '+mmss(7200-el)+' LEFT';}
  else if(el<0){const m=Math.ceil(-el/60),d=Math.floor(m/1440),hh=Math.floor((m%1440)/60);tag='STARTS IN '+(d?d+' DAY'+(d>1?'S ':' '):'')+(hh||!d?hh+' HR'+(hh===1?'':'S')+(d?'':' '+(m%60)+' MIN'):'');}
  else tag='ENDED \u00b7 SEE THE WINNERS';
  const prize=(t.prizes&&typeof t.prizes.gold==='string'&&t.prizes.gold)?' \u00b7 Gold '+t.prizes.gold:'';
  return h('button',{class:'ar-ban',onclick:()=>go('#/arena/'+t.id)},
    h('span',{class:'ar-ban-tr',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5v2a3 3 0 003 3M16 6h3v2a3 3 0 01-3 3M12 13v4M9 20h6M10 17h4"/></svg>'}),
    h('span',{class:'ar-ban-tag'+(live?' live':'')},live?h('i'):null,tag),h('b',{class:'ar-ban-t'},'Art Arena'),h('span',{class:'ar-ban-s'},t.title+prize+' \u00b7 '+when),
    h('span',{class:'ar-ban-go'},live?'Enter':(el<0?'Details':'Winners')));
}

async function view(id){
  const v=setView(true);v.classList.add('ar-view');
  let dead=false,CC=null,VC=null,V=null,S=null,off=0,div=null,pageKey='',cache={},offset=0,tickT=null,pollT=null,liveT=null,cerT=null,division=null,paged=0;
  App.teardown=()=>{dead=true;clearInterval(tickT);clearInterval(pollT);clearInterval(liveT);clearInterval(cerT);clearInterval(flatT);clearTimeout(hideT);try{seatCh&&(seatCh.untrack(),sb.removeChannel(seatCh));}catch(e){}try{V&&V.destroy();}catch(e){}try{VC&&VC.destroy();}catch(e){}try{CC&&CC.destroy();}catch(e){}};
  /* the screen belongs to the hall: only small, quiet controls float over it, and they fade away after a few seconds. Tap the hall to bring them back. */
  v.classList.add('ar-full');
  const back=h('button',{class:'ar-back','aria-label':'Back',onclick:()=>history.length>1?history.back():go('#/discover')},icon('back'));
  const clockChip=h('div',{class:'ar-chip'});
  const stage=h('div',{class:'ar-stage'});
  const camBar=h('div',{class:'ar-cams ar-side ar-ui'});
  const pager=h('div',{class:'ar-pager'});
  const info=h('div',{class:'ar-info'});
  const detB=h('button',{class:'ar-pill',onclick:()=>openSheet(true)},'Details');
  const myB=h('button',{class:'ar-pill gold',style:{display:'none'},onclick:e=>openCanvas(e.currentTarget)},'My canvas');
  const closeSheet=h('button',{class:'ar-sheet-x','aria-label':'Close',onclick:()=>openSheet(false)},icon('close'));
  const sheet=h('div',{class:'ar-sheet'},h('div',{class:'ar-grab'}),closeSheet,info);
  const veil=h('div',{class:'ar-veil',onclick:()=>openSheet(false)});
  const botBar=h('div',{class:'ar-bot'},h('div',{class:'ar-ui ar-bot-in'},pager,detB),myB);
  v.append(stage,h('div',{class:'ar-top ar-ui'},back,clockChip),camBar,botBar,veil,sheet);
  let hideT=null;
  const showUI=()=>{v.classList.remove('ui-hide');clearTimeout(hideT);hideT=setTimeout(()=>{if(!sheet.classList.contains('open'))v.classList.add('ui-hide');},5000);};
  function openSheet(on){try{V&&V.pause(on);}catch(e){}sheet.classList.toggle('open',on);veil.classList.toggle('open',on);if(on){clearTimeout(hideT);v.classList.remove('ui-hide');}else showUI();}
  stage.addEventListener('pointerdown',showUI);showUI();
  info.replaceChildren(h('p',{class:'f-hint'},'Loading the arena…'));
  try{
    if(!id){const c=await current();if(!c){info.replaceChildren(h('p',{class:'f-hint'},'No tournament is open right now. Check back soon.'));return;}id=c.id;}
    await load();
  }catch(e){info.replaceChildren(h('p',{class:'err-t'},friendlyError?friendlyError(e):String(e&&e.message||e)));return;}
  if(dead)return;
  const talkRow=h('div',{class:'ar-ui ar-talk'});botBar.insertBefore(talkRow,myB);
  try{if(Auth.user&&typeof OWArenaVoice!=='undefined'){VC=OWArenaVoice.create({t:id,myId:Auth.user.id,isPainter:!!S.mine});talkRow.append(VC.btn);v.append(VC.chip);}}catch(e){}
  try{if(Auth.user&&typeof OWArenaChat!=='undefined'){CC=OWArenaChat.create({t:id,myId:Auth.user.id,isHost:!!S.judge||!!Auth.isAdmin});talkRow.append(CC.btn);}}catch(e){}
  let myAv=null;try{if(typeof Store!=='undefined'&&Store.loadAvatar)myAv=await Store.loadAvatar();}catch(e){}
  if(dead)return;

  async function load(){
    const r=await sb.rpc('arena_state',{p_t:id});if(r.error)throw r.error;
    S=r.data;S._at=Date.now();S._srv=new Date(S.clock.now).getTime();
    try{const j=await sb.rpc('arena_judge_me',{p_t:id});S.judge=j.error?null:j.data;}catch(e){S.judge=null;}
    S.results=null;if(S.clock.elapsed>=6600){try{const q=await sb.rpc('arena_results',{p_t:id});if(!q.error&&q.data&&q.data.ready)S.results=q.data;}catch(e){}}
    if(!division&&S.mine)division=S.mine.division_id;
  }
  /* server time, corrected for this phone's clock */
  const elapsed=()=>S.clock.elapsed+(Date.now()-S._at)/1000;
  const PH=[[0,'opening'],[300,'judges'],[600,'painting'],[4800,'finalising'],[5400,'judging'],[6600,'awards'],[7200,'ended']];
  const phase=()=>{const e=elapsed();if(e<0)return['waiting',0];let p=PH[0];for(const x of PH)if(e>=x[0])p=x;const i=PH.indexOf(p);return[p[1],PH[i+1]?PH[i+1][0]-e:0];};
  let cerDiv=null;
  const hud=()=>{const[p,left]=phase(),e=elapsed();if(cerDiv&&p==='awards')return{title:S.tournament.title,line1:'AWARDS · '+cerDiv.name.toUpperCase(),line2:cerDiv.winners.map(w=>['','Gold','Silver','Bronze'][w.rank]+': '+w.name).join(' · '),clock:mmss(left)};return{title:S.tournament.title,line1:PHASES[p],line2:p==='waiting'?'Starts in '+mmss(-e):(S.tournament.theme&&e>=300?'Theme: '+S.tournament.theme:PHASE_NOTE[p]||''),clock:p==='waiting'?mmss(-e):(p==='ended'?'':mmss(left))};};

  /* ----- the 3D hall, or a simple 2D stage for phones that cannot (or should not) run 3D ----- */
  const sp=S.sponsors.map(s=>({name:s.name,url:s.image_path?publicUrl('room-images',s.image_path):null,px:s.px,py:s.py,wm:s.wm,frame:s.frame,aspect:s.aspect}));
  const can3D=OWVenue.supported();
  const lowEnd=(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2);
  let mode='';try{mode=localStorage.getItem('ow_arena_mode')||'';}catch(e){}
  mode='3d';
  const setMode=m=>{mode=m;try{localStorage.setItem('ow_arena_mode',m);}catch(e){}mount();};
  let flat=[],flatT=null;const cb={};
  /* seats: sit anywhere in the audience; other viewers see you there (live, over Realtime presence) */
  const sitB=h('button',{class:'ar-cam',onclick:()=>{if(!V)return;if(V.seat>=0)V.stand();else V.sit();}},'SIT');
  const updateSit=()=>{sitB.textContent=V&&V.seat>=0?'STAND':'SIT';};
  let seatCh=null,lastList=[],seatKey=(Auth.user&&Auth.user.id)||('g'+Math.random().toString(36).slice(2,8));
  function joinSeats(){
    try{if(!sb||!sb.channel||seatCh)return;seatCh=sb.channel('arena-seats:'+id,{config:{presence:{key:seatKey}}});
      seatCh.on('presence',{event:'sync'},()=>{const st=seatCh.presenceState(),list=[];Object.keys(st).forEach(k=>{if(k===seatKey)return;const m=st[k][0];if(m&&typeof m.seat==='number')list.push({seat:m.seat});});lastList=list;V&&V.setViewers(list);}).subscribe();}catch(e){seatCh=null;}}
  function trackSeat(k){try{if(!seatCh)return;if(k<0)seatCh.untrack();else seatCh.track({seat:k});}catch(e){}}
  function seatedSync(){V&&V.setViewers(lastList);trackSeat(-1);}

  const galB=h('button',{class:'ar-cam gal',onclick:()=>{if(elapsed()<6600){toast('The gallery opens when the awards begin','ok');return;}OWArenaGallery.open({t:id,divisions:S.divisions});}},'GALLERY');
  function build2D(){
    stage.classList.add('flat');
    const title=h('b',{class:'ar2-t'}),ph=h('span',{class:'ar2-ph'}),ln=h('span',{class:'ar2-ln'});
    const row=h('div',{class:'ar2-row'});flat=[];
    for(let i=0;i<5;i++){const cv=h('canvas',{width:512,height:640,class:'ar2-cv'}),nm=h('span',{class:'ar2-nm'});row.append(h('div',{class:'ar2-card'},cv,nm));flat.push({cv,nm});}
    stage.replaceChildren(h('div',{class:'ar2'},h('div',{class:'ar2-hud'},title,ph,ln),row,
      h('div',{class:'ar2-ft'},h('span',null,'Judges: '+S.judges.map(j=>j.name).join(' · ')),S.sponsors.length?h('span',null,'Partners: '+S.sponsors.map(x=>x.name).join(' · ')):null)));
    const upd=()=>{const d=hud();title.textContent=d.title;ph.textContent=d.line1+(d.clock?'  ·  '+d.clock:'');ln.textContent=d.line2||'';};upd();flatT=setInterval(upd,1000);
    flat.forEach(f=>blankFlat(f));}
  function blankFlat(f,msg){const c=f.cv.getContext('2d');c.fillStyle='#f4efe4';c.fillRect(0,0,512,640);c.fillStyle='#b9ad92';c.textAlign='center';c.font='600 30px Georgia,serif';c.fillText(msg||'Waiting for a painter',256,320);f.nm.textContent='';}
  function mount(){
    clearInterval(flatT);try{V&&V.destroy();}catch(e){}V=null;stage.classList.remove('flat');stage.replaceChildren();
    if(can3D&&mode!=='2d'){
      try{V=OWVenue.create(stage,{title:S.tournament.title,presenter:S.tournament.presenter,judges:S.judges,sponsors:sp,getHud:hud,myAvatar:myAv,myId:(Auth.user&&Auth.user.id)||'me',onToast:m=>toast(m),onSit:k=>{trackSeat(k);updateSit();}});seatedSync();
        V.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();});V.canvas.addEventListener('webglcontextrestored',()=>{mount();});}catch(e){console.error('arena 3D failed',e);V=null;}}
    if(!V)build2D();
    camBar.replaceChildren();
    if(V){(S&&S.judge?[['judge','MY VIEW'],['main','MAIN ARENA'],['painters','PAINTERS']]:[['main','MAIN ARENA'],['judges','JUDGES'],['painters','PAINTERS']]).forEach(([k,l])=>{cb[k]=h('button',{class:'ar-cam'+(k===(S&&S.judge?'judge':'main')?' on':''),onclick:()=>{V&&V.cam(k);Object.keys(cb).forEach(x=>cb[x].classList.toggle('on',x===k));}},l);camBar.append(cb[k]);});
      if(S&&S.judge){try{V.cam('judge');Object.keys(cb).forEach(x=>cb[x].classList.toggle('on',x==='judge'));}catch(e){}}}
    if(V&&!(S&&S.judge)){camBar.append(sitB);updateSit();}
    if(V){camBar.append(h('button',{class:'ar-cam',onclick:()=>V.zoom(2.2),'aria-label':'Zoom in'},'+'),h('button',{class:'ar-cam',onclick:()=>V.zoom(-2.2),'aria-label':'Zoom out'},'−'));}
    camBar.append(galB);
    if(cerDiv){showCeremony(cerDiv);}else if(S&&pgInfo.isConnected)showPage();
  }

  /* ----- five painters at a time (a viewing limit only: everyone paints at once) ----- */
  const pgInfo=h('b'),prev=h('button',{class:'ar-pg','aria-label':'Previous painters',onclick:()=>move(-5)},icon('back')),next=h('button',{class:'ar-pg','aria-label':'Next painters',onclick:()=>move(5)},icon('chevR'));
  pager.append(prev,pgInfo,next);
  let total=0;
  async function fetchPage(o){if(cache[o])return cache[o];const r=await sb.rpc('arena_page',{p_t:id,p_div:null,p_off:o});if(r.error)throw r.error;cache[o]=r.data;return r.data;}
  let stamps={};
  function drawEasel(i,it){
    let pc=null;try{pc=new OWPaint.PC();pc.load(it.ops);}catch(e){}
    if(!V){const f=flat[i];if(!f)return;const c=f.cv.getContext('2d');c.fillStyle='#fffdf8';c.fillRect(0,0,512,640);if(pc&&!pc.empty())c.drawImage(pc.cv,0,0);else{c.fillStyle='#b9ad92';c.textAlign='center';c.font='600 30px Georgia,serif';c.fillText('Blank canvas',256,320);}f.nm.textContent=it.name;return;}
    V.easel(i,{name:it.name,avatar:it.avatar,uid:it.user_id,draw:(c,w,h)=>{if(pc&&!pc.empty())c.drawImage(pc.cv,0,0,w,h);else{c.fillStyle='#fffdf8';c.fillRect(0,0,w,h);c.fillStyle='#b9ad92';c.textAlign='center';c.font='600 30px Georgia,serif';c.fillText('Blank canvas',w/2,h/2);}}});}
  /* every few seconds: ask (cheaply) whether the five visible canvases changed, and reload only then */
  async function liveTick(){
    if(dead||document.hidden||phase()[0]==='waiting')return;
    try{const r=await sb.rpc('arena_stamps',{p_t:id,p_div:null,p_off:offset});if(r.error||!r.data)return;
      const ch=r.data.some(x=>String(stamps[x.id]||'')!==String(x.at));
      if(ch){delete cache[offset];const d=await fetchPage(offset);if(dead)return;d.items.forEach((it,i)=>{if(String(stamps[it.id]||'')!==String(it.updated_at)){stamps[it.id]=it.updated_at;drawEasel(i,it);}});}
    }catch(e){}}
  async function showPage(){
    if(dead)return;
    try{const d=await fetchPage(offset);total=d.total;
      pgInfo.textContent=total?'PAINTERS '+(offset+1)+'–'+Math.min(offset+5,total)+' OF '+total:'PAINTERS 0 OF 0';
      prev.disabled=offset<=0;next.disabled=offset+5>=total;
      for(let i=0;i<5;i++){const it=d.items[i];if(it){drawEasel(i,it);}else if(V)V.clearEasel(i,total?'':'Waiting for a painter');else if(flat[i])blankFlat(flat[i],total?'':'Waiting for a painter');}
      stamps={};d.items.forEach(it=>{stamps[it.id]=it.updated_at;});
      if(offset+5<total)fetchPage(offset+5).catch(()=>{}); /* preload the next five */
    }catch(e){}
  }
  function move(n){const o=offset+n;if(o<0||o>=Math.max(total,1))return;offset=o;showPage();}
  mount();joinSeats();
  pollT=setInterval(()=>{cache={};load().then(()=>{renderInfo();showPage();}).catch(()=>{});},20000);
  tickT=tickT||setInterval(renderClock,1000);
  liveT=setInterval(liveTick,5000);

  /* ----- details and registration ----- */
  const clockEl=h('div',{class:'ar-clock'});
  function renderClock(){const d=hud();const t=d.line1+(d.clock?'  ·  '+d.clock:'');clockEl.textContent=t;clockChip.textContent=t;
    const pn=phase()[0];myB.style.display=(S.mine&&S.mine.status==='paid'&&pn==='painting')?'':'none';}
  function renderInfo(){
    const t=S.tournament,[p]=phase(),mine=S.mine&&S.mine.status==='paid',open=t.status==='open'&&elapsed()<600;
    const when=new Date(t.starts_at).toLocaleString('en-NG',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
    const prz=t.prizes||{};
    const divs=h('div',{class:'ar-divs'},...S.divisions.map(d=>{const b=h('button',{class:'ar-div'+(division===d.id?' on':''),disabled:!!S.mine,onclick:()=>{division=d.id;renderInfo();}},h('b',null,d.name),d.blurb?h('span',null,d.blurb):null);return b;}));
    let act;
    if(t.status==='cancelled')act=h('p',{class:'err-t'},'This tournament was cancelled. Entry fees were refunded to wallets.');
    else if(mine)act=h('div',{class:'ar-in'},h('b',null,"You're in"),h('span',null,'Division: '+((S.divisions.find(d=>d.id===S.mine.division_id)||{}).name||'')),p==='painting'?h('button',{class:'btn primary block',onclick:e=>openCanvas(e.currentTarget)},'Go to my canvas'):null);
    else if(open)act=h('button',{class:'btn primary block',onclick:e=>register(e.currentTarget)},t.entry_fee_kobo?'Enter for '+naira(t.entry_fee_kobo):'Enter free');
    else act=h('p',{class:'f-hint'},'Entries are closed. You can still watch from the audience.');
    info.replaceChildren(
      h('h2',{class:'ar-t'},t.title),clockEl,h('p',{class:'f-hint'},when+' · 2 hours, live'),
      h('div',{class:'ar-box'},h('h4',null,'Entry fee'),h('b',{class:'ar-fee'},t.entry_fee_kobo?naira(t.entry_fee_kobo):'Free'),h('span',{class:'f-hint'},S.entrants+' painter'+(S.entrants===1?'':'s')+' entered')),
      h('div',{class:'ar-box'},h('h4',null,'Prizes'),h('div',{class:'ar-prz'},['gold','silver','bronze'].map(k=>h('div',{class:'prz '+k},h('b',null,k[0].toUpperCase()+k.slice(1)),h('span',null,prz[k]||'To be announced'))))),
      h('div',{class:'ar-box'},h('h4',null,mine?'Your division':'Choose your division'),divs),
      h('div',{class:'ar-box'},h('h4',null,'The judges'),h('div',{class:'ar-judges'},S.judges.map(j=>h('div',null,h('b',null,j.name),h('span',null,j.title||'Judge'))))),
      t.rules?h('div',{class:'ar-box'},h('h4',null,'Rules'),h('p',{class:'ar-rules'},t.rules)):null,
      S.sponsors.length?h('div',{class:'ar-box'},h('h4',null,'Partners'),h('div',{class:'ar-sp'},S.sponsors.map(s=>h('span',null,s.name)))):null,
      S.judge?h('div',{class:'ar-box'},h('h4',null,'You are a judge'),h('p',{class:'f-hint',style:{margin:0}},'Your scores are private. Entries are anonymous.'),h('button',{class:'btn primary block',onclick:()=>OWArenaJudge.open({t:id})},'Open judge dashboard')):null,
      S.results?h('div',{class:'ar-box'},h('h4',null,'Results'),...S.results.divisions.map(d=>h('div',{class:'ar-res'},h('b',null,d.name),...d.ranks.slice(0,3).map(r=>h('div',{class:'ar-rr r'+r.rank},h('span',null,['','🥇','🥈','🥉'][r.rank]||r.rank),h('span',null,r.name),h('em',null,r.total!=null?r.total+' / 100':'')))))):null,
      h('button',{class:'btn block',onclick:()=>go('#/arena-history')},'Past tournaments'),
      h('div',{class:'ar-act'},act));
    renderClock();
  }
  async function openCanvas(btn){
    await guard(btn,async()=>{
      if(!S.mine||S.mine.status!=='paid'){toast('Enter the tournament first','err');return;}
      const r=await sb.rpc('arena_my_ops',{p_t:id});if(r.error)throw r.error;
      try{V&&V.pause(true);}catch(e){}
      OWArenaPaint.open({ops:r.data.ops||[],ref:r.data.ref||'',title:(S.divisions.find(d=>d.id===S.mine.division_id)||{}).name||'My canvas',
        locked:()=>!(elapsed()>=600&&elapsed()<4800),
        left:()=>4800-elapsed(),
        save:async ops=>{const x=await sb.rpc('arena_save',{p_t:id,p_ops:ops});if(x.error)throw x.error;if(x.data===false&&elapsed()<4790)throw new Error('not saved');},
        onClose:()=>{try{V&&V.pause(false);}catch(e){}cache={};showPage();}});
    });
  }
  /* the awards: one division at a time on the podium, spread across the 10-minute awards phase */
  let cerIdx=-2,cerBusy=false;
  function showCeremony(c){
    if(V){V.ceremony({division:c.name,winners:c.winners,burst:true});V.cam('awards');Object.keys(cb).forEach(x=>cb[x].classList.remove('on'));return;}
    flat.forEach((f,i)=>{const w=c.winners[i];if(!w){blankFlat(f,'');return;}const g=f.cv.getContext('2d');g.fillStyle='#fffdf8';g.fillRect(0,0,512,640);w.draw(g,512,640);f.nm.textContent=['','🥇 ','🥈 ','🥉 '][w.rank]+w.name;});}
  async function ceremonyTick(){
    if(dead||cerBusy)return;const[p]=phase();
    if(p!=='awards'||!S.results){if(cerDiv){cerDiv=null;cerIdx=-2;if(V)V.ceremony(null);else showPage();}return;}
    const ds=S.results.divisions.filter(d=>d.ranks.length);if(!ds.length)return;
    const idx=Math.min(ds.length-1,Math.floor((elapsed()-6600)/(600/ds.length)));if(idx===cerIdx)return;
    cerBusy=true;
    try{const d=ds[idx],r=await sb.rpc('arena_award_art',{p_t:id,p_div:d.id});if(r.error||dead)return;
      const ws=r.data.map(w=>{let pc=null;try{pc=new OWPaint.PC();pc.load(w.ops);}catch(e){}return{rank:w.rank,name:w.name,avatar:w.avatar,uid:w.user_id,draw:(c,W,H)=>{c.fillStyle='#fffdf8';c.fillRect(0,0,W,H);if(pc)c.drawImage(pc.cv,0,0,W,H);}};});
      cerIdx=idx;cerDiv={name:d.name,winners:ws};showCeremony(cerDiv);}
    catch(e){}finally{cerBusy=false;}}
  cerT=setInterval(()=>{ceremonyTick();},2000);
  async function register(btn){
    if(!division){toast('Pick a division first','err');return;}
    const fee=S.tournament.entry_fee_kobo;
    const ok=await confirmBox('Enter the Art Arena',fee?'The fee is '+naira(fee)+', taken from your wallet. If the tournament is cancelled it is refunded.':'Entry is free.','Enter');
    if(!ok)return;
    guard(btn,async()=>{
      const r=await sb.rpc('arena_register',{p_t:id,p_div:division});
      if(r.error){if(/PAYMENT_REQUIRED/.test(r.error.message)){toast('Top up your wallet to enter','err');typeof OWPlans!=='undefined'&&OWPlans.walletSheet&&OWPlans.walletSheet();return;}throw r.error;}
      toast("You're in the Art Arena!",'ok');await load();renderInfo();
    });
  }
  renderInfo();
}
return{view,card,current};
})();
