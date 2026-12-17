/* ---------- Live Spaces: audio rooms on LiveKit. Rules live in Supabase (RPCs + RLS); audio via livekit-client ---------- */
const Spaces=(()=>{
const CATS=[['talk','Talk'],['music','Music'],['sports','Sports'],['football','Football'],['basketball','Basketball'],['movies','Movies & TV'],['anime','Anime'],['gaming','Gaming'],['fashion','Fashion'],['art','Art & Design'],['sipandpaint','Chat and paint'],['travel','Travel'],['photography','Photography'],['books','Books'],['tech','Tech'],['food','Food'],['lifestyle','Lifestyle'],['wellness','Wellness'],['business','Business'],['learning','Learning'],['chill','Just chatting']];
const LCATS=CATS.filter(c=>c[0]!=='sipandpaint'); /* Chat and paint is its own thing, not a Live Spaces category */
const catLabel=id=>(CATS.find(c=>c[0]===id)||[0,'Talk'])[1];
const REACTS=['👏','❤️','🔥','😂','😮','🎉'];
const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
const tipShown=new Set();
function hostTip(){
  const k=location.hash;if(tipShown.has(k))return;tipShown.add(k);
  const d=h('div',{class:'sp-tip',role:'status'},h('span',null,'Tip: you control the music. Lower or pause it whenever anyone in the room is speaking, so they can be heard.'),h('button',{onclick:()=>d.remove()},'Got it'));
  document.body.appendChild(d);setTimeout(()=>{try{d.remove();}catch(e){}},30000);
}
async function fn(name,body){
  const r=await sb.functions.invoke(name,{body});
  if(r.error){let m=r.error.message;try{const j=await r.error.context.json();m=j.error||m;}catch(e){}const e=new Error(m);throw e;}
  if(r.data&&r.data.error)throw new Error(r.data.error);return r.data;
}
const adm=(action,space,extra)=>fn('space-admin',Object.assign({action,space_id:space},extra||{}));
const person=p=>(p&&p.username?'@'+p.username:(p&&p.display_name))||'Someone';
const sp_av=(p,cls)=>h('span',{class:'sp-av '+(cls||'')},avatarEl(p));
const when=t=>{const d=new Date(t),n=new Date(),same=d.toDateString()===n.toDateString();return(same?'Today':d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}))+' · '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});};

/* ================= LiveKit wrapper ================= */
class Audio{
  constructor(ev){this.ev=ev;this.room=null;this.box=h('div',{style:{display:'none'}});document.body.appendChild(this.box);this.blocked=new Set();this.state='idle';}
  static ready(){return !!window.LivekitClient;}
  async connect(spaceId){
    if(!Audio.ready())throw new Error('The audio engine did not load. Check your connection and reload.');
    const t=await fn('livekit-token',{space_id:spaceId});
    const L=window.LivekitClient;
    await this.close(true);
    const room=new L.Room({adaptiveStream:false,dynacast:true,audioCaptureDefaults:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    this.room=room;this.role=t.role;
    room.on(L.RoomEvent.TrackSubscribed,(tr,pub,p)=>{if(tr.kind!=='audio')return;if(this.blocked.has(p.identity)){try{pub.setSubscribed(false);}catch(e){}return;}const el=tr.attach();el.dataset.uid=p.identity;try{el.volume=this.voiceVol();}catch(e){}this.box.appendChild(el);});
    room.on(L.RoomEvent.TrackUnsubscribed,(tr)=>{try{tr.detach().forEach(e=>e.remove());}catch(e){}});
    room.on(L.RoomEvent.ActiveSpeakersChanged,s=>this.ev('speaking',new Set(s.map(x=>x.identity))));
    room.on(L.RoomEvent.TrackMuted,()=>this.ev('mics'));room.on(L.RoomEvent.TrackUnmuted,()=>this.ev('mics'));
    room.on(L.RoomEvent.LocalTrackPublished,()=>this.ev('mics'));room.on(L.RoomEvent.LocalTrackUnpublished,()=>this.ev('mics'));
    room.on(L.RoomEvent.ParticipantPermissionsChanged,()=>this.ev('perm'));
    room.on(L.RoomEvent.AudioPlaybackStatusChanged,()=>this.ev('playback',room.canPlaybackAudio));
    room.on(L.RoomEvent.Reconnecting,()=>{this.state='reconnecting';this.ev('state','reconnecting');});
    room.on(L.RoomEvent.Reconnected,()=>{this.state='connected';this.ev('state','connected');});
    room.on(L.RoomEvent.Disconnected,r=>{if(this.room!==room)return;this.state='disconnected';this.ev('state','disconnected',r);});
    await room.connect(t.url,t.token);
    this.state='connected';this.ev('state','connected');this.ev('playback',room.canPlaybackAudio);
    return t;
  }
  voiceVol(){let v=1;try{const x=parseFloat(localStorage.getItem('ow_voice_vol'));if(x>=0&&x<=1)v=x;}catch(e){}return v;}
  setVoiceVol(v){v=Math.max(0,Math.min(1,v));try{localStorage.setItem('ow_voice_vol',String(v));}catch(e){}this.box.querySelectorAll('audio,video').forEach(e=>{try{e.volume=v;}catch(x){}});}
  get canPublish(){const p=this.room&&this.room.localParticipant;return !!(p&&p.permissions&&p.permissions.canPublish);}
  get micOn(){const p=this.room&&this.room.localParticipant;return !!(p&&p.isMicrophoneEnabled);}
  isMicOn(uid){const r=this.room;if(!r)return false;const p=r.localParticipant&&r.localParticipant.identity===uid?r.localParticipant:(r.remoteParticipants||r.participants||new Map()).get(uid);return !!(p&&p.isMicrophoneEnabled);}
  async mic(on){
    const p=this.room&&this.room.localParticipant;if(!p)return false;
    try{await p.setMicrophoneEnabled(on);return true;}
    catch(e){if(on){const n=(e&&e.name)||'';const err=new Error(/NotAllowed|Permission|Security/i.test(n+(e.message||''))?'mic-denied':/NotFound|Devices/i.test(n+(e.message||''))?'mic-missing':(e.message||'mic-failed'));throw err;}throw e;}
  }
  /* Local voice detector: ducks the shared music the instant you start talking (no waiting for the server's speaker list) */
  async startPlayback(){try{await this.room.startAudio();}catch(e){}}
  setBlocked(ids){
    this.blocked=new Set(ids);const r=this.room;if(!r)return;
    (r.remoteParticipants||r.participants||new Map()).forEach(p=>{const bl=this.blocked.has(p.identity);(p.audioTrackPublications||p.audioTracks||new Map()).forEach(pub=>{try{pub.setSubscribed(!bl);}catch(e){}});});
  }
  async close(silent){
    const r=this.room;this.room=null;
    if(r){try{if(r.localParticipant)await r.localParticipant.setMicrophoneEnabled(false);}catch(e){}
      try{(r.remoteParticipants||new Map()).forEach(p=>(p.audioTrackPublications||new Map()).forEach(pub=>{if(pub.track)try{pub.track.detach().forEach(e=>e.remove());}catch(e){}}));}catch(e){}
      try{r.removeAllListeners&&r.removeAllListeners();}catch(e){}try{await r.disconnect();}catch(e){}}
    this.box.replaceChildren();if(!silent)this.box.remove();
  }
}

/* ================= sheets ================= */
function reportSheet(spaceId,user){
  sheet(user?'Report '+person(user):'Report this space',(b,close)=>{
    let reason='harassment';const det=h('textarea',{rows:'3',maxlength:'500',placeholder:'Add details (optional)'});
    const opts=[['harassment','Harassment or bullying'],['hate','Hate speech'],['sexual','Sexual content'],['violence','Violence or threats'],['spam','Spam or scams'],['other','Something else']];
    const sel=h('div',{class:'sp-opts'},opts.map(([k,l])=>h('button',{class:'chip'+(k===reason?' on':''),onclick:e=>{reason=k;sel.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));e.currentTarget.classList.add('on');}},l)));
    const go=h('button',{class:'btn coral block'},'Send report');
    go.onclick=()=>guard(go,async()=>{await rpc('space_report',{p_space:spaceId,p_user:user?user.id:null,p_reason:reason,p_details:det.value});toast('Thanks. Our team will review it.');close();});
    b.append(h('p',{class:'tag',style:{marginBottom:'10px'}},'Reports are private. The host cannot see who sent it.'),sel,field('Details',det),go);
  });
}
async function blockUser(user,on){
  const ok=!on||await confirmBox('Block '+person(user)+'?','You will not hear or see them in Spaces, and they cannot join your spaces.','Block',true);
  if(!ok)return false;await rpc('user_block',{p_user:user.id,p_on:on});toast(on?'Blocked '+person(user):'Unblocked');return true;
}
function createSheet(onDone,preset){
  if(!Auth.user){authSheet('signup','Create an account to host a space');return;}
  sheet('Start a space',(b,close)=>{
    const title=h('input',{type:'text',maxlength:'80',placeholder:'What do you want to talk about?'});
    const desc=h('textarea',{rows:'3',maxlength:'400',placeholder:'Tell people what this space is about'});
    const cat=h('select',null,(preset==='sipandpaint'?CATS:LCATS).map(([k,l])=>h('option',{value:k},l)));
    if(preset){cat.value=preset;if(preset==='sipandpaint'){title.placeholder='Name your painting session';title.value='';}}
    let vis='public',live=true,chat=true,solo=false;
    const mk=(opts,get,set)=>{const w=h('div',{class:'sp-seg'});const paint=()=>w.replaceChildren(...opts.map(([k,l])=>h('button',{class:get()===k?'on':'',onclick:()=>{set(k);paint();}},l)));paint();return w;};
    const st=h('input',{type:'datetime-local'}),en=h('input',{type:'datetime-local'});
    const sched=h('div',{style:{display:'none'}},field('Starts',st),field('Ends (optional)',en));
    const timing=mk([['now','Go live now'],['later','Schedule']],()=>live?'now':'later',k=>{live=k==='now';sched.style.display=live?'none':'block';});
    const visw=mk([['public','Public'],['private','Private']],()=>vis,k=>vis=k);
    const goB=h('button',{class:'btn coral block'},'Create space');
    const grp=[];const soloRow=null,soloHint=null;
    goB.onclick=()=>guard(goB,async()=>{
      if(title.value.trim().length<3){toast('Give your space a title.','err');return;}
      if(!solo&&!live&&!st.value){toast('Pick a start time.','err');return;}
      if(navigator.onLine===false){toast('No network. Connect to the internet and try again.','err');return;}
      const id=await rpc('space_create',{p_title:title.value,p_desc:desc.value,p_category:cat.value,p_visibility:solo?'private':vis,p_start:live?null:new Date(st.value).toISOString(),p_end:!live&&en.value?new Date(en.value).toISOString():null,p_go_live:live,p_chat:solo?false:chat});
      if(solo){try{await rpc('space_make_solo',{p_space:id});}catch(e){toast('Could not make this solo. It was made as a normal private session.','err');}}
      if(cat.value==='sipandpaint'||preset==='sipandpaint'){if(live)Store.hostLight(true);}
      close();if(live){if(!solo&&vis==='private'){try{sessionStorage.setItem('ow_inv_open',id);}catch(e){}}go('#/space/'+id);}else{toast('Space scheduled');if(!solo&&vis==='private')setTimeout(()=>inviteSheet({id,visibility:'private',solo:false,category:cat.value||preset||'sipandpaint'}),400);try{pushReady().then(ok=>{if(ok)toast('We will remind you 10 minutes before it starts','ok');});}catch(e){}onDone&&onDone('upcoming');}
    });
    const fW=field('Who can join',visw,'Private spaces are only visible to people you invite.'),fT=field('When',timing),cR=h('div',{class:'sp-row'},h('span',null,'Allow text chat'),toggleEl(true,v=>chat=v,'Allow text chat'));
    grp.push(fW,fT,cR);
    b.append(field('Title',title),field('Description',desc),preset==='sipandpaint'?null:field('Category',cat),
      soloRow,soloHint,
      fW,
      fT,sched,
      cR,h('p',{class:'f-hint',style:{margin:'4px 0 10px'}},'Free spaces last 30 minutes from the moment they go live; Premium spaces last 2 hours. You can start another one afterwards.'),goB);
  });
}
function inviteSheet(space){
  sheet('Invite people',(b)=>{
    let role='listener',paint=false;const q=h('input',{type:'search',placeholder:'Search by name or @username'}),res=h('div',{class:'sp-list'});
    const seg=h('div',{class:'sp-seg'});const paintSeg=()=>seg.replaceChildren(...[['listener','As listener'],['speaker','As speaker']].map(([k,l])=>h('button',{class:role===k?'on':'',onclick:()=>{role=k;paintSeg();}},l)));paintSeg();
    const pnt=h('button',{class:'sp-seg-one'+(paint?' on':''),onclick:()=>{paint=!paint;pnt.classList.toggle('on',paint);pnt.textContent=(paint?'\u2713 ':'')+'Take a canvas (paint and speak)';}},'Take a canvas (paint and speak)');
    let t;q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(async()=>{const s=q.value.trim().replace(/^@/,'');if(s.length<2){res.replaceChildren();return;}
      try{const rows=(await rpc('space_find_people',{p_q:s}))||[];res.replaceChildren(...(rows.length?rows.map(p=>{const bt=h('button',{class:'btn small'},'Invite');bt.onclick=()=>guard(bt,async()=>{try{await rpc('space_invite',{p_space:space.id,p_user:p.id,p_role:role,p_paint:paint});}catch(e){if(OWPlans.isLimit(e)){OWPlans.limitSheet(space.id);return;}throw e;}bt.textContent='Invited';bt.disabled=true;});return h('div',{class:'sp-person'},sp_av(p,'sm'),h('div',{class:'who'},h('b',null,person(p)),h('span',null,'@'+p.username)),bt);}):[h('p',{class:'tag'},'No one found.')]));}catch(e){toast(friendlyError(e),'err');}},250);});
    let codeBox=null;
    if(space.visibility==='private'&&!space.solo){
      let code='';const ce=h('div',{style:{font:'800 24px/1.1 ui-monospace,Menlo,monospace',letterSpacing:'.12em',padding:'12px 14px',borderRadius:'12px',background:'rgba(108,75,255,.1)',textAlign:'center',userSelect:'all',wordBreak:'break-all'}},'…');
      const ld=async reset=>{try{code=await rpc('space_code_get',{p_space:space.id,p_reset:!!reset});ce.style.fontSize='24px';ce.textContent=code;}catch(e){code='';ce.style.fontSize='15px';ce.textContent='Could not load the code. Tap to try again';}};
      ce.onclick=()=>{if(!code)ld(false);};ld(false);
      codeBox=field('Private session code',h('div',null,ce,h('p',{class:'f-hint',style:{margin:'6px 0'}},'Share this code. People enter it on the Chat and paint page under "Have a private session code?" to join. Anyone with it can come in, so send it only to people you trust.'),
        h('div',{class:'row',style:{gap:'8px',flexWrap:'wrap'}},
          h('button',{class:'btn',onclick:async()=>{if(!code)await ld(false);if(!code){toast('Could not load the code','err');return;}if(await copyText(code))toast('Code copied','ok');else dialog({title:'Session code',body:code});}},'Copy code'),
          h('button',{class:'btn light',onclick:async()=>{if(!(await confirmBox('Make a new code?','The old code stops working. People already inside can stay.','New code')))return;await ld(true);toast('New code ready','ok');}},'New code'))));
    }
    b.append(...(codeBox?[codeBox]:[]),seg,...(space.category==='sipandpaint'?[pnt]:[]),field('Find people',q),res);
  });
}

/* ================= discovery ================= */
async function discover(){
  const v=setView(false);drawNav('discover');let tab='live',cat='';
  const tabs=h('div',{class:'sp-tabs'}),chips=h('div',{class:'scrollx'}),list=h('div',{class:'sp-cards'}),inv=h('div');
  const startBtn=h('button',{class:'btn coral small',onclick:()=>createSheet(t=>{tab=t;load();})},icon('plus'),' Start');
  const bk=h('button',{class:'fm-back','aria-label':'Back',onclick:()=>{if(history.length>1&&App.hadRoute)history.back();else go('#/discover');}},'\u2039');
  v.append(h('div',{class:'pg-head sp-head'},h('div',{class:'row-flex'},bk,h('div',null,h('div',{class:'brand'},h('b',null,'Live Spaces')),h('p',{class:'tag'},'Drop in on conversations happening now.'))),startBtn),inv,tabs,chips,list);
  const T=[['live','Live now'],['popular','Popular'],['following','Following'],['upcoming','Upcoming']];
  const leftTxt=(t,mn)=>{const ms=new Date(t).getTime()+(mn||30)*60000-Date.now();if(ms<=0)return 'Ending';const m=Math.ceil(ms/60000);return m>=90?Math.floor(m/60)+'h '+(m%60)+'m left':m+' min left';};
  const card=s=>{
    const live=s.status==='live',mine=Auth.user&&s.host.id===Auth.user.id;
    const act=live?h('span',{class:'sp-live'},h('i'),'LIVE'):h('span',{class:'sp-when'},s.scheduled_start?when(s.scheduled_start):'Not scheduled');
    const right=!live&&mine?h('button',{class:'btn small coral',onclick:e=>{e.stopPropagation();guard(e.currentTarget,async()=>{await rpc('space_start',{p_space:s.id});go('#/space/'+s.id);});}},'Start now'):null;
    return h('div',{class:'sp-card',role:'button',tabindex:'0',onclick:()=>live||mine?go('#/space/'+s.id):toast('This space starts '+(s.scheduled_start?when(s.scheduled_start):'soon')+'.'),onkeydown:e=>{if(e.key==='Enter')e.currentTarget.click();}},
      h('div',{class:'sp-top'},act,live&&s.started_at?h('span',{class:'sp-left'},leftTxt(s.started_at,s.minutes)):null,h('span',{class:'sp-cat'},catLabel(s.category)),s.visibility==='private'&&h('span',{class:'sp-lock','aria-label':'Private'},icon('lock')),s.followed&&h('span',{class:'sp-fol'},'Following')),
      h('h3',null,s.title),s.description&&h('p',{class:'sp-desc'},s.description),
      h('div',{class:'sp-foot'},h('button',{class:'sp-host',onclick:e=>{e.stopPropagation();go('#/@'+s.host.username);}},sp_av(s.host,'xs'),h('span',null,'Hosted by ',h('b',null,person(s.host)))),
        h('span',{class:'sp-count'},icon('mic'),String(s.speakers),' · ',icon('people'),String(s.listeners)),right));
  };
  const load=async()=>{
    tabs.replaceChildren(...T.map(([k,l])=>h('button',{class:tab===k?'on':'',onclick:()=>{tab=k;load();}},l)));
    chips.replaceChildren(...[['','All'],...LCATS].map(([k,l])=>h('button',{class:'chip'+(k===cat?' on':''),onclick:()=>{cat=k;load();}},l)));
    if(!Auth.user){list.replaceChildren(empty('Sign in to join Live Spaces','Listen in, raise your hand, or host your own.',h('button',{class:'btn coral',onclick:()=>authSheet('signin','Sign in to join Live Spaces')},'Sign in')));return;}
    list.replaceChildren(spinner());
    try{
      const [rows0,invs0]=await Promise.all([rpc('space_discover',{p_filter:tab,p_category:cat||null}),tab==='live'?rpc('space_my_invites'):Promise.resolve([])]);
      const rows=(rows0||[]).filter(r=>r.category!=='sipandpaint'),invs=invs0||[];
      inv.replaceChildren(...invs.map(i=>h('div',{class:'sp-invite'},h('div',null,h('b',null,(i.host||('@'+(i.host_username||'someone')))+' invited you '),h('span',null,(i.paint?'to paint in ':i.role==='speaker'?'to speak in ':'to join ')+i.title)),
        h('div',{class:'sp-iacts'},h('button',{class:'btn small',onclick:async()=>{await rpc('space_respond_invite',{p_invite:i.id,p_accept:false});load();}},'Decline'),h('button',{class:'btn small coral',onclick:()=>guard(null,async()=>{const sid=await rpc('space_respond_invite',{p_invite:i.id,p_accept:true});go('#/space/'+sid);})},'Join')))));
      list.replaceChildren(...(rows.length?rows.map(card):[empty(tab==='upcoming'?'Nothing scheduled':tab==='following'?'No one you follow is live':'No live spaces yet',tab==='following'?'Follow people to see their spaces here.':'Be the first. Start a space and invite people in.',h('button',{class:'btn coral',onclick:()=>createSheet(t=>{tab=t;load();})},'Start a space'))]));
    }catch(e){list.replaceChildren(empty('Could not load spaces',friendlyError(e),h('button',{class:'btn',onclick:load},'Try again')));}
  };
  const iv=setInterval(()=>{if(!document.hidden&&Auth.user&&!document.querySelector('.sheet-ov'))load();},15000);App.teardown=()=>clearInterval(iv);
  load();
}

/* ================= live room ================= */
async function room(id){
  if(!Auth.user){authSheet('signin','Sign in to join Live Spaces');go('#/spaces');return;}
  const v=setView(true);v.classList.add('sp-view');
  let solo=false,musicOn=false,startMusic=null,D=null,audio=null,speaking=new Set(),dead=false,lastMsg=0,connecting=false,micErr=null,chatOpen=false,chatSeen=0,playbackOk=true,connState='connecting',lastRole=null,reqBusy=false,gone=false,pollT,hbT,chatT;
  /* registered at the very start, so pressing Back while the space is still joining or loading its 3D room cleans everything up */
  App.teardown=()=>{gone=true;try{OWTv.stopMusic();}catch(e){}document.querySelectorAll('.sp-tip').forEach(e=>e.remove());if(dead)return;dead=true;clearInterval(pollT);clearInterval(hbT);clearInterval(chatT);killStage();try{audio&&audio.close();}catch(e){}rpc('space_leave',{p_space:id}).catch(()=>{});};
  /* tapping to another tab parks the studio instead of closing it: voice, timers and the painting keep running, and coming back shows it exactly as it was */
  App.keep={id,view:v,full:true,alive:()=>!dead&&!gone&&!solo,pause:()=>{try{R&&R.setPaused&&R.setPaused(true);}catch(e){}},resume:()=>{try{R&&R.setPaused&&R.setPaused(false);}catch(e){}},teardown:App.teardown};
  const stage=h('div',{class:'sp-stage'}),crowd=h('div',{class:'sp-crowd'}),reqBox=h('div'),banner=h('div'),floats=h('div',{class:'sp-floats'});
  const titleEl=h('h2'),metaEl=h('div',{class:'sp-meta'}),bar=h('div',{class:'sp-bar'}),timerEl=h('div',{class:'sp-timer'}),nowEl=h('div',{class:'sp-now'}),tbox=h('div',{class:'sp-titlebox'},titleEl,metaEl,timerEl,nowEl);let voiceKey='';let R=null,camAuto=true,PT=null;const paintMode=()=>D&&D.space&&D.space.category==='sipandpaint';
  const msgs=h('div',{class:'sp-msgs'}),inp=h('input',{type:'text',maxlength:'300',placeholder:'Say something…'}),sendB=h('button',{class:'btn coral small'},icon('send'));
  const chatX=h('button',{class:'sp-chat-x','aria-label':'Close comments',onclick:()=>{chatOpen=false;chatBox.classList.remove('open');paintBar();}},icon('close'));
  const chatBox=h('div',{class:'sp-chat'},chatX,msgs,h('div',{class:'cin'},inp,sendB));
  const top=h('div',{class:'sp-topbar'});
  v.append(top,banner,tbox,h('div',{class:'sp-scroll'},reqBox,h('h4',{class:'sp-h sp-hstage'},'On stage'),stage,h('h4',{class:'sp-h',id:'sp-lh'},'Listening'),crowd),floats,chatBox,bar);
  const me=()=>D&&D.me;const role=()=>(me()&&me().role)||'listener';const isHost=()=>role()==='host';const isMgr=()=>isHost()||!!(me()&&me().cohost);const onStage=()=>role()==='host'||role()==='speaker';
  const user=u=>({id:u.id,username:u.username,display_name:u.display_name,avatar_url:u.avatar_url});

  const ev=(k,a,b)=>{
    if(dead)return;
    if(k==='speaking'){speaking=a;paintSpeaking();R&&R.stageSpeaking(a);}
    else if(k==='mics')paintStage();
    else if(k==='playback'){playbackOk=a;paintBanner();}
    else if(k==='state'){connState=a;paintBanner();if(a==='disconnected'&&!dead&&!connecting&&D&&D.space.status==='live'&&me()&&me().status==='active')setTimeout(()=>reconnect(),1500);}
    else if(k==='perm')syncMic();
  };
  audio=new Audio(ev);

  async function reconnect(){
    if(dead||connecting)return;connecting=true;connState='reconnecting';paintBanner();
    try{await audio.connect(id);connState='connected';lastRole=null;await syncMic();}
    catch(e){connState='failed';paintBanner(e.message);}
    finally{connecting=false;}
  }
  async function syncMic(){
    if(dead||!audio.room)return;
    const want=onStage();
    if(!want&&audio.micOn){try{await audio.mic(false);}catch(e){}}
    if(want&&!audio.canPublish){if(lastRole!==role()){lastRole=role();await reconnect();}return;}
    /* every space starts with the mic muted: you tap the mic yourself when you want to speak */
    if(me()&&me().muted&&audio.micOn){try{await audio.mic(false);}catch(e){}}
    paintBar();paintStage();
  }
  function micSheet(kind){
    sheet(kind==='mic-missing'?'No microphone found':'Microphone is blocked',(b,close)=>{
      b.append(h('p',{class:'tag',style:{marginBottom:'12px'}},kind==='mic-missing'?'Connect a microphone or headset, then try again. You can keep listening in the meantime.':'To speak, allow microphone access for this site. On Android Chrome: tap the lock icon in the address bar, choose Permissions, and set Microphone to Allow. Then tap Try again.'),
        h('button',{class:'btn coral block',onclick:()=>{micErr=null;lastRole=null;close();toggleMic();}},'Try again'),h('button',{class:'btn block',style:{marginTop:'8px'},onclick:close},'Keep listening'));
    });
  }
  async function toggleMic(){
    if(!audio.room||!onStage())return;if(me().muted){toast('The host muted you.');return;}
    try{micErr=null;await audio.mic(!audio.micOn);}catch(e){if(e.message==='mic-denied'||e.message==='mic-missing')micSheet(e.message);else toast(friendlyError(e),'err');}
    paintBar();paintStage();
  }

  function paintBanner(extra){
    const parts=[];
    if(connState==='reconnecting'||connState==='connecting')parts.push(h('div',{class:'sp-ban warn'},connState==='connecting'?'Connecting to audio…':'Reconnecting…'));
    if(connState==='failed')parts.push(h('div',{class:'sp-ban err'},(extra||'Audio could not connect.')+' ',h('button',{onclick:reconnect},'Retry')));
    if(!playbackOk&&connState==='connected')parts.push(h('button',{class:'sp-ban act',onclick:()=>audio.startPlayback()},icon('speaker'),' Tap to turn on sound'));
    banner.replaceChildren(...parts);
  }
  function tile(p,big){
    const lkOn=audio.room?audio.isMicOn(p.id):false;
    const mic=p.muted?'mute':lkOn?'mic':'mute';
    const t=h('button',{class:'sp-tile'+(big?' big':''),'data-uid':p.id,onclick:()=>personSheet(p)},
      h('span',{class:'sp-ring'+(speaking.has(p.id)?' on':'')},sp_av(p)),
      h('span',{class:'sp-name'},person(p)+(p.id===Auth.user.id?' (you)':'')),
      h('span',{class:'sp-role'},p.role==='host'?'Host':p.cohost?'Co-host':'Speaker',h('span',{class:'sp-mic '+(mic==='mute'?'off':'on')},icon(mic==='mute'?'micoff':'mic'))));
    return t;
  }
  function paintStage(){
    if(!D)return;const ps=D.participants.filter(p=>!p.blocked||p.role==='host');
    let on=ps.filter(p=>p.role==='host'||p.role==='speaker'),ls=ps.filter(p=>p.role==='listener');
    if(paintMode()){const all=[...ps].sort((a,b)=>(b.role==='host')-(a.role==='host')||new Date(a.joined_at||0)-new Date(b.joined_at||0));const seat=all.filter(p=>p.role==='host'||p.painter).sort((a,b)=>(b.role==='host')-(a.role==='host')||(!!b.cohost-!!a.cohost)).slice(0,20);on=seat;ls=all.filter(p=>p.role!=='host'&&!p.painter).sort((a,b)=>(speaking.has(b.id)-speaking.has(a.id))||((b.role==='speaker')-(a.role==='speaker'))||(!!b.hand-!!a.hand));}
    paintVoice();
    if(R)syncStage(on);else stage.replaceChildren(...on.map(p=>tile(p,true)));
    crowd.replaceChildren(...(ls.length?ls.map(p=>h('button',{class:'sp-lis','data-uid':p.id,onclick:()=>personSheet(p)},h('span',{class:'sp-ring'+(speaking.has(p.id)?' on':'')},sp_av(p,'sm'),p.role==='speaker'?h('i',{class:'sp-vm'+(p.muted?' off':'')},icon(p.muted?'micoff':'mic')):null),h('span',{class:'sp-name'},person(p).split(' ')[0]),p.hand&&h('span',{class:'sp-hand'},'✋'))):[h('p',{class:'tag'},paintMode()?'No viewers yet. Share the link to invite people.':'No listeners yet. Share the link to invite people.')]));const lh=v.querySelector('#sp-lh');if(lh)lh.textContent=paintMode()?'Viewing':'Listening';
    const sc=crowd.parentNode;if(sc&&sc.classList)sc.classList.toggle('nol',!ls.length);
    metaEl.replaceChildren(...[h('span',{class:'sp-live'},h('i'),'LIVE'),h('span',{class:'sp-cat'},catLabel(D.space.category)),D.space.visibility==='private'&&h('span',{class:'sp-lock'},icon('lock')),solo?h('span',{class:'sp-cat'},'Solo'):h('span',{class:'sp-count'},icon('mic'),String(on.length),' · ',icon('people'),String(ls.length))].filter(Boolean));
  }
  const avCfg=p=>{try{if(p.avatar)return OWA.migrate(p.avatar);}catch(e){}let n=0;for(const c of p.id)n=(n*31+c.charCodeAt(0))|0;return OWA.def(n&1?'m':'f');};
  function syncStage(on){
    const seated=on.slice(0,20),ids=new Set(seated.map(p=>p.id));
    {const n=seated.length,tier=n<=4?4:n<=8?8:n<=14?14:20;if(tier>(R.stage.lay?R.stage.lay.cap:4)){try{R.stageLayout(tier);PT&&PT.relayout&&PT.relayout();applyLook(true);}catch(e){}}}
    R.stage.map.forEach((e,u)=>{if(!ids.has(u))R.stageRemove(u);});
    seated.forEach(p=>{R.stageAdd(p.id,avCfg(p));R.stageInfo(p.id,{name:person(p).split(' ')[0]+(p.id===Auth.user.id?' (you)':''),role:p.role==='host'?'Host':p.cohost?'Co-host':'',mic:!(p.muted||(audio.room&&!audio.isMicOn(p.id)))});});
    PT&&PT.seatSync();
  }
  async function initStage(){
    if(solo){
      /* painting solo: a plain page, no 3D scene at all */
      try{
        v.classList.add('sp-solo-plain');
        if(typeof OWPaint!=='undefined'){PT=OWPaint.attach(null,{id,solo:true,exit:()=>go(Auth.guest?'#/':'#/me'),isHost,participants:()=>D.participants,refresh:()=>tick()});PT.update(D);}
        const press=lab=>{const b=[...PT.hud.querySelectorAll('button')].find(x=>x.textContent.trim()===lab);if(b)b.click();};
        const item=(lab,txt)=>h('div',{class:'sps-item'},h('button',{class:'sps-btn',onclick:()=>press(lab)},lab),h('p',null,txt));
        PT.hud.style.display='none';
        {let n=0;const tryOpen=()=>{if(dead||gone||++n>12)return;try{if(PT.open())return;}catch(e){}setTimeout(tryOpen,400);};setTimeout(tryOpen,100);}
        v.appendChild(h('div',{class:'sp-solo-page'},
          h('button',{class:'sps-back',onclick:()=>go(Auth.guest?'#/':'#/me')},'\u2190 Back'),
          h('h1',null,'Paint solo'),
          h('p',{class:'sps-lead'},'Paint at your own pace. Your painting saves as you go, so you can come back and continue any time.'),
          PT.hud,
          item('Canvas','Opens your drawing board. Pick a brush and colour, paint, then save it to My artworks and hang it on your wall.'),
          item('Reference','Shows the picture you are copying from, like a flower or a face. It stays beside your canvas while you paint.'),
          item('Studio','Pick an artwork to paint from. It shows on your canvas as a guide.'),
          item('Gallery','See your painting as a picture. Save it to My artworks or download it.')));
      }catch(e){console.error(e);}
      return;
    }
    if(!OWRoom.supported())return;
    try{
      let d=null;try{d=await Store.byUsername(D.host.username);}catch(e){}
      if(dead||gone)return;
      const box=stageBox=h('div',{class:'room sp-3d'});v.insertBefore(box,v.firstChild);
      const r=new OWRoom(box,{edit:false});const rm=d&&d.room?Object.assign({},d.room):{name:'Studio',size:'medium',width:6,depth:5.4,height:2.9,theme:{}};if(paintMode()){const th=Object.assign({},rm.theme),hd=Object.assign({},th.hide);hd.light=1;delete hd.until;th.hide=hd;rm.theme=th;}r.load(rm,d&&d.room?d.items:[]);
      if(paintMode()&&typeof OWTv!=='undefined'&&!musicOn){musicOn=true;try{if(isHost())hostTip();}catch(e){}startMusic=()=>{try{if(isHost())hostTip();}catch(e){}try{OWTv.open({host:document.body,roomId:'gp'+id,uid:Auth.user&&Auth.user.id,isOwner:isHost(),music:true,quiet:true,vol:.2,vid:null,autoplay:true,seed:null,onQueue:isHost()?(q=>Store.savePlaylist(q)):null});}catch(e){}};const kick=()=>{if(dead){document.removeEventListener('pointerdown',kick,true);return;}try{OWTv.kickMusic();}catch(e){}};document.addEventListener('pointerdown',kick,true);try{OWTv.open({host:document.body,roomId:'gp'+id,uid:Auth.user&&Auth.user.id,isOwner:isHost(),music:true,quiet:true,vol:.3,vid:null,autoplay:true,seed:isHost()?((rm.theme&&rm.theme.playlist&&rm.theme.playlist.length)?rm.theme.playlist:((d&&d.items)||[]).filter(it=>it.type==='speaker'&&it.link).map(it=>OWTv.parse(it.link)).filter(Boolean)):null,onQueue:isHost()?(q=>Store.savePlaylist(q)):null});}catch(e){}}
      await r.whenLoaded(3500);if(dead){r.destroy();return;}
      r.stageStart({onTap:u=>{const p=D.participants.find(x=>x.id===u);p&&personSheet(p);}},{paint:paintMode()});R=r;v.classList.add('sp-has3d');v.classList.toggle('sp-paintroom',!!paintMode());
      /* painting solo is not a studio: no room, no music. You land straight on your canvas. */
      if(paintMode()&&typeof OWPaint!=='undefined'){PT=OWPaint.attach(r,{id,solo,isHost,participants:()=>D.participants,refresh:()=>tick()});v.appendChild(PT.hud);PT.update(D);}
      
      applyLook(true);
      paintStage();R.stageSpeaking(speaking);
    }catch(e){console.error(e);R=null;}
  }
  function killStage(){if(PT){try{PT.destroy();}catch(e){}PT=null;}if(R){try{R.stageStop();R.destroy();}catch(e){}R=null;}}
  function paintVoice(){
    if(!paintMode()||!D){nowEl.replaceChildren();return;}
    const all=D.participants.filter(p=>!p.blocked||p.role==='host'),sp1=all.find(p=>speaking.has(p.id)&&(p.role==='host'||p.role==='speaker'||p.painter));
    const key=(sp1?sp1.id:'');if(key===voiceKey)return;voiceKey=key;
    nowEl.replaceChildren(...(sp1?[h('span',{class:'sp-ring on'},sp_av(sp1,'xs')),h('span',{class:'sp-now-t'},h('i',null,'Now speaking'),h('b',null,person(sp1)+(sp1.id===Auth.user.id?' (you)':'')))]:[]));
  }
  function paintSpeaking(){
    paintVoice();
    document.querySelectorAll('.sp-view [data-uid]').forEach(el=>{const r=el.querySelector('.sp-ring');if(r)r.classList.toggle('on',speaking.has(el.dataset.uid));});
  }
  let lastLook='';let stageBox=null;
  const BGC=[['','Default'],['#4b3a8f','Plum'],['#1f5f8f','Ocean'],['#1f6b4a','Forest'],['#8f2f4f','Wine'],['#8f6a2f','Bronze'],['#2b2f3a','Charcoal'],['#d8cfc0','Cream']];
  const CHC=[['','Purple'],['#e8503a','Coral'],['#1f9d6b','Green'],['#2d6cdf','Blue'],['#f0b429','Gold'],['#d94f9a','Pink'],['#1a1a1f','Black'],['#f5f5f5','White']];
  const PLC=[['bush','Leafy bush'],['tulip','Tulips'],['sunflower','Sunflowers'],['rose','Roses'],['cactus','Cactus'],['fern','Fern'],['lavender','Lavender']];
  const SCC=[['','Violet'],['#e8503a','Coral'],['#1f9d6b','Green'],['#2d6cdf','Blue'],['#d98a00','Amber'],['#d94f9a','Pink'],['#2b2f45','Slate'],['#0e8f8f','Teal']];
  function applyLook(force){
    if(!D||!D.space)return;const l=D.space.look||{};const k=JSON.stringify(l);if(!force&&k===lastLook)return;lastLook=k;
    try{PT&&PT.setBackdrop&&PT.setBackdrop(l.bg||null);PT&&PT.setSignText&&PT.setSignText(l.sign,l.tag);PT&&PT.setPlant&&PT.setPlant(l.plant||'bush');}catch(e){}
    try{R&&R.stageChairColor&&R.stageChairColor(l.chair||null);}catch(e){}
    try{PT&&PT.setScreen&&PT.setScreen(l.screen||null);}catch(e){}
  }
  function lookSheet(){
    if(!isHost())return;const cur=D.space.look||{};let bg=cur.bg||'',chair=cur.chair||'',screen=cur.screen||'',plant=cur.plant||'bush';
    sheet('Chat and paint look',(b,close)=>{
      const sw=(list,get,set,lab)=>{const w=h('div',{class:'chips'});const draw=()=>w.replaceChildren(...list.map(([c,n])=>h('button',{class:'sp-sw'+(get()===c?' on':''),style:{background:c||'linear-gradient(135deg,#ddd,#999)'},'aria-label':lab+' '+n,title:n,onclick:()=>{set(c);draw();}})));draw();return w;};
      const tt=h('input',{type:'text',maxlength:'80',value:D.space.title||'','aria-label':'Space title'});
      const dd=h('textarea',{rows:'3',maxlength:'400','aria-label':'Space description'});dd.value=D.space.description||'';
      const lim=(inp,max,msg)=>{const n=h('div',{class:'f-hint',style:{color:'#d33',margin:'4px 0 0',display:'none'}},msg);let was=false;const chk=()=>{const at=inp.value.length>=max;n.style.display=at?'':'none';if(at&&!was)toast(msg,'err');was=at;};inp.addEventListener('input',chk);return n;};
      const sg=h('input',{type:'text',maxlength:'30',value:cur.sign||'',placeholder:'Chat and paint','aria-label':'Neon sign text'});
      const tg=h('input',{type:'text',maxlength:'32',value:cur.tag||'',placeholder:'Create \u00b7 Talk \u00b7 Connect','aria-label':'Neon sign description'});
      b.append(h('p',{class:'tag',style:{marginBottom:'10px'}},'Premium look for this Chat and paint space. Everyone in the space sees it.'),
        h('div',{class:'f-label'},'Neon sign text'),sg,lim(sg,30,'That is the most the sign can show (30 letters). You cannot add more.'),h('div',{class:'f-label',style:{marginTop:'10px'}},'Neon sign description'),tg,lim(tg,32,'That is the most the description can show (32 letters). You cannot add more.'),h('div',{class:'f-hint',style:{margin:'4px 0 10px'}},'Leave blank to keep the default words.'),
        h('div',{class:'f-label'},'Space title'),tt,h('div',{class:'f-label',style:{marginTop:'10px'}},'Description'),dd,
        h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Plants'),(()=>{const w=h('div',{class:'chips'});const dr=()=>w.replaceChildren(...PLC.map(([k,n])=>h('button',{class:'chip'+(plant===k?' on':''),onclick:()=>{plant=k;dr();}},n)));dr();return w;})(),
        h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Background colour'),sw(BGC,()=>bg,v=>bg=v,'Background'),
        h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Chair colour'),sw(CHC,()=>chair,v=>chair=v,'Chair'),
        h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'"What to Paint" screen colour'),sw(SCC,()=>screen,v=>screen=v,'Screen'),
        h('button',{class:'btn coral block',style:{marginTop:'14px'},onclick:e=>guard(e.currentTarget,async()=>{
          if(!tt.value.trim()){toast('Add a title','err');return;}
          const look={};if(sg.value.trim())look.sign=sg.value.trim();if(tg.value.trim())look.tag=tg.value.trim();if(plant&&plant!=='bush')look.plant=plant;if(bg)look.bg=bg;if(chair)look.chair=chair;if(screen)look.screen=screen;
          try{await rpc('space_set_look',{p_space:id,p_look:look,p_title:tt.value.trim(),p_desc:dd.value.trim()});}catch(er){if(/PREMIUM_REQUIRED/.test(String(er&&er.message||er))){close();OWPlans.limitSheet(id);return;}throw er;}
          close();toast('Look updated');await tick();})},'Apply'),
        h('button',{class:'btn light block',style:{marginTop:'8px'},onclick:e=>guard(e.currentTarget,async()=>{try{await rpc('space_set_look',{p_space:id,p_look:{},p_title:D.space.title,p_desc:D.space.description||''});}catch(er){if(/PREMIUM_REQUIRED/.test(String(er&&er.message||er))){close();OWPlans.limitSheet(id);return;}throw er;}close();toast('Colours reset');await tick();})},'Reset sign and colours'));
    });
  }
  function paintReq(){
    if(!isMgr()||!D.requests.length){reqBox.replaceChildren();return;}
    reqBox.replaceChildren(h('div',{class:'sp-reqs'},h('h4',{class:'sp-h'},'✋ Wants to speak ('+D.requests.length+')'),...D.requests.map(q=>h('div',{class:'sp-person'},sp_av(q,'sm'),h('div',{class:'who'},h('b',null,person(q)),h('span',null,'@'+q.username)),
      h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{await adm('deny',id,{request_id:q.id});tick();})},'Deny'),
      h('button',{class:'btn small coral',onclick:e=>guard(e.currentTarget,async()=>{await adm('approve',id,{request_id:q.id});tick();})},'Allow')))));
  }
  function paintBar(){
    if(!D)return;const r=role(),muted=me()&&me().muted;
    const btns=[];
    if(solo){}else if(onStage())btns.push(h('button',{class:'sp-mic-btn'+(audio.micOn?' live':''),disabled:!!muted||connState!=='connected','aria-label':audio.micOn?'Mute microphone':'Unmute microphone',onclick:toggleMic},icon(audio.micOn?'mic':'micoff'),h('span',null,muted?'Muted by host':audio.micOn?'Mute':'Unmute')));
    else{const pend=D.my_request==='pending';btns.push(h('button',{class:'sp-hand-btn'+(pend?' on':''),disabled:reqBusy,'aria-label':pend?'Cancel your request to speak':'Raise your hand to ask the host to let you speak',onclick:async e=>{reqBusy=true;try{if(pend){await rpc('space_cancel_request',{p_space:id});toast('Hand lowered');}else{await rpc('space_request_speak',{p_space:id});toast('Hand raised. The host can now let you speak.');}await tick();}catch(er){toast(friendlyError(er),'err');}finally{reqBusy=false;paintBar();}}},'✋',h('span',null,pend?'Cancel request':'Ask to speak')));}
    btns.push(h('button',{class:'sp-round','aria-label':'React',onclick:reactSheet},'😊'));
    if(D.space.chat_enabled)btns.push(h('button',{class:'sp-round'+(chatOpen?' on':''),'aria-label':'Chat',onclick:()=>{chatOpen=!chatOpen;chatBox.classList.toggle('open',chatOpen);if(chatOpen){chatSeen=lastMsg;msgs.scrollTop=msgs.scrollHeight;}paintBar();}},icon('chat'),(!chatOpen&&unread>0)?h('i',{class:'sp-dot'},unread>99?'99+':String(unread)):null));
    btns.push(h('button',{class:'sp-leave',onclick:askLeave},isHost()?'Leave':'Leave quietly'));
    bar.replaceChildren(...btns);
  }
  function paintTop(){
    top.replaceChildren(
      h('button',{class:'sp-hostline',onclick:()=>go('#/@'+D.host.username)},sp_av(D.host,'xs'),h('span',null,'Hosted by ',h('b',null,person(D.host)))),
      h('button',{class:'rbtn','aria-label':'More',onclick:menu},icon('more')));
    titleEl.textContent=D.space.title;
  }
  function menu(){
    sheet('Space options',(b,close)=>{
      const row=(l,ic,cb,danger)=>h('button',{class:'sp-menu'+(danger?' danger':''),onclick:()=>{close();cb();}},icon(ic),l);
      const vs=h('input',{type:'range',min:'0',max:'100',value:String(Math.round(audio.voiceVol()*100)),'aria-label':'Voices volume',style:{width:'100%'}});vs.addEventListener('input',()=>audio.setVoiceVol(vs.value/100));
      b.append(...[solo?null:h('div',{class:'sp-vv'},h('b',null,'Voices volume'),h('span',{class:'muted small-t',style:{display:'block',margin:'2px 0 6px'}},'Only changes how loud people speaking sound. Music has its own volume in the music player.'),vs),D.space.description?h('p',{class:'tag',style:{marginBottom:'12px'}},D.space.description):null,
        solo||D.space.visibility==='private'?null:row('Share link','share',async()=>{const u=CFG.pretty?CFG.site+'s/'+id:CFG.site+'#/space/'+id;try{if(navigator.share)await navigator.share({title:D.space.title,text:(D.space.category==='sipandpaint'?'Join my Chat and paint session':'Join my live space')+' "'+D.space.title+'" on OpenWalls'+(D.space.category==='sipandpaint'?' and paint along.':'.'),url:u});else{await navigator.clipboard.writeText(u);toast('Link copied');}}catch(e){}}),
        paintMode()&&!solo&&typeof OWTv!=='undefined'?row('Music','music',()=>{if(!OWTv.showMusic()&&startMusic)startMusic();}):null,
        R?row(camAuto?'Camera: stay wide':'Camera: follow speaker','eye',()=>{camAuto=!camAuto;R.stageAuto(camAuto);}):null,
        paintMode()&&isHost()?row('Chat and paint look: text and colours','palette',lookSheet):null,
        isMgr()&&!solo?row(D.space.visibility==='private'?'Session code and invite people':'Invite people','people',()=>inviteSheet(D.space)):null,
        isHost()&&!solo?row('End space for everyone','close',endSpace,true):null,
        !isHost()?row('Report this space','flag',()=>reportSheet(id,null),true):null].filter(Boolean));
    });
  }
  function personSheet(p){
    const mine=p.id===Auth.user.id;const mg=isMgr()&&(isHost()||!(p.role==='host'||p.cohost));
    sheet(person(p),(b,close)=>{
      const row=(l,ic,cb,danger)=>h('button',{class:'sp-menu'+(danger?' danger':''),onclick:async()=>{close();try{await cb();}catch(e){toast(friendlyError(e),'err');}}},icon(ic),l);
      const act=(a,extra)=>async()=>{await adm(a,id,Object.assign({user_id:p.id},extra||{}));await tick();};
      b.append(...[h('div',{class:'sp-pcard'},sp_av(p,'lg'),h('b',null,person(p)),h('span',null,'@'+p.username+' · '+(p.role==='host'?'Host':p.cohost?'Co-host':paintMode()?[p.painter?'Painter':'Viewer',p.role==='speaker'?'can speak':null].filter(Boolean).join(' · '):p.role==='speaker'?'Speaker':'Listener'))),
        row('View profile','user',()=>go('#/@'+p.username)),
        mg&&!mine&&p.role==='listener'?row('Invite to speak','mic',act('promote')):null,
        mg&&!mine&&paintMode()?row(p.painter?'Take off canvas':'Invite to paint','palette',async()=>{try{await rpc('space_set_painter',{p_space:id,p_user:p.id,p_on:!p.painter});}catch(e){if(OWPlans.isLimit(e)){OWPlans.limitSheet(id);return;}throw e;}toast(p.painter?'Off the canvas. They can still speak.':'On a canvas. They can paint and speak.');await tick();}):null,
        isHost()&&!mine&&paintMode()?row(p.cohost?'Remove as co-host':'Make co-host','people',async()=>{try{await rpc('space_set_cohost',{p_space:id,p_user:p.id,p_on:!p.cohost});}catch(e){if(/PREMIUM_REQUIRED|PLAN_LIMIT/.test(String(e&&e.message||e))){OWPlans.limitSheet(id);return;}throw e;}toast(p.cohost?'No longer a co-host.':'Now a co-host. They can run the room with you.');await tick();}):null,
        mg&&!mine&&p.role==='speaker'?row(p.muted?'Allow to unmute':'Mute','micoff',act(p.muted?'unmute':'mute')):null,
        mg&&!mine&&p.role==='speaker'?row(paintMode()?'Stop speaking':'Move to listeners','people',act('demote')):null,
        mg&&!mine?row('Remove from space','close',async()=>{if(await confirmBox('Remove '+person(p)+'?','They will not be able to rejoin this space.','Remove',true))await act('remove')();},true):null,
        !mine?row(p.blocked?'Unblock':'Block','lock',async()=>{if(await blockUser(user(p),!p.blocked)){await tick();}},true):null,
        !mine?row('Report','flag',()=>reportSheet(id,user(p)),true):null].filter(Boolean));
    });
  }
  function reactSheet(){
    sheet('React',(b,close)=>{b.append(h('div',{class:'sp-reacts'},REACTS.map(e=>h('button',{onclick:()=>{close();rpc('space_message',{p_space:id,p_kind:'reaction',p_body:e}).catch(er=>toast(friendlyError(er),'err'));pop(e);}},e))));
      if(onStage()&&R&&R.stageReact){b.append(h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'On stage'),h('div',{class:'sp-reacts'},[['smile','🙂','Smile'],['angry','😠','Angry'],['quiet','🤫','Quiet'],['fold','🙏','Fold hands'],['clap','👏','Clap'],['cheek','🤔','Hand on cheek'],['drink','💧','Drink water']].map(([k,em,l])=>h('button',{title:l,'aria-label':l,onclick:()=>{close();R.stageReact(Auth.user.id,k);rpc('space_message',{p_space:id,p_kind:'reaction',p_body:'host:'+k}).catch(er=>toast(friendlyError(er),'err'));}},h('span',null,em),h('small',{style:{display:'block',font:'600 10px var(--body)'}},l)))));}
    });
  }
  function pop(e){const s=h('span',{class:'sp-float',style:{left:(10+Math.random()*70)+'%'}},e);floats.appendChild(s);setTimeout(()=>s.remove(),2400);}
  async function endSpace(){
    if(!await confirmBox('End this space?','Everyone will be disconnected.','End space',true))return;
    await guard(null,async()=>{await adm('end',id);await finish('You ended the space.');});
  }
  async function askLeave(){
    const ok=await confirmBox(isHost()?'Heading out?':'Leave this room?',solo?'Your painting is saved. Come back any time from Solo painting and carry on.':isHost()?'Your painting stays saved. Make sure everyone has finished before you go.':'You can hop back in from Discover while the room is still live.','Yes, leave',false);
    if(ok)leave();
  }
  async function leave(){
    dead=true;clearInterval(pollT);clearInterval(hbT);clearInterval(chatT);
    if(PT){try{await PT.finalSave();}catch(e){}}killStage();try{await audio.close();}catch(e){}
    try{OWTv.stopMusic();}catch(e){}
    try{await rpc('space_leave',{p_space:id});}catch(e){}
    if(paintMode()&&isHost())Store.hostLight(false);
    /* replace the room's history entry so Back from the list never drops you into the session again */
    location.replace(paintMode()?'#/discover':'#/spaces');
  }
  async function finish(msg){
    if(gone)return;
    const wasPaint=paintMode(),title=D&&D.space&&D.space.title;
    dead=true;clearInterval(pollT);clearInterval(hbT);clearInterval(chatT);if(PT){try{await PT.finalSave();}catch(e){}}killStage();try{await audio.close();}catch(e){}
    try{OWTv.stopMusic();}catch(e){}
    if(wasPaint&&isHost())Store.hostLight(false);
    const end=h('div',{class:'sp-ended'},h('h2',null,'This space has ended'),h('p',{class:'tag'},msg||'Thanks for listening.'),h('button',{class:'btn coral',onclick:()=>go('#/me')},'Back to my profile'));
    v.replaceChildren(end);
  }

  let unread=0,total=0;
  async function chat(){
    try{
      const rows=await rpc('space_chat',{p_space:id,p_after:lastMsg});if(!rows.length)return;
      const first=lastMsg===0;
      rows.forEach(m=>{lastMsg=Math.max(lastMsg,m.id);
        if(m.kind==='reaction'){if(m.body.startsWith('host:')){if(!first&&m.user_id!==Auth.user.id&&R&&R.stageReact)R.stageReact(m.user_id,m.body.slice(5));return;}if(!first&&m.user_id!==Auth.user.id)pop(m.body);return;}
        total++;msgs.appendChild(h('div',{class:'sp-msg'+(m.user_id===Auth.user.id?' me':'')},h('b',null,m.name),h('span',null,m.body)));if(m.user_id!==Auth.user.id&&!chatOpen)unread++;});
      while(msgs.childNodes.length>80)msgs.firstChild.remove();
      if(chatOpen){chatSeen=lastMsg;unread=0;msgs.scrollTop=msgs.scrollHeight;}paintBar();
    }catch(e){}
  }
  const sendMsg=()=>{const t=inp.value.trim();if(!t)return;guard(sendB,async()=>{await rpc('space_message',{p_space:id,p_kind:'text',p_body:t});inp.value='';await chat();});};
  sendB.onclick=sendMsg;inp.addEventListener('keydown',e=>{if(e.key==='Enter')sendMsg();});

  /* free spaces last 30 minutes, Premium 2 hours from the moment it goes live */
  let warned={};
  function paintTimer(){
    if(solo){timerEl.textContent='';return;}
    const e=D&&D.space&&D.space.ends_at&&D.space.status==='live'?new Date(D.space.ends_at).getTime():0;
    if(!e){timerEl.textContent='';return;}
    const ms=Math.max(0,e-Date.now()),m=Math.floor(ms/60000),sc=Math.floor(ms/1000)%60;
    timerEl.textContent='\u23f1 '+m+':'+String(sc).padStart(2,'0')+' left';timerEl.classList.toggle('low',ms<=5*60000);
    if(ms<=5*60000&&ms>60000&&!warned.five){warned.five=1;toast('5 minutes left in this space');}
    if(ms<=60000&&ms>0&&!warned.one){warned.one=1;toast('1 minute left');}
    if(ms===0&&!dead)tick();
  }
  const timerT=setInterval(()=>{if(dead)clearInterval(timerT);else paintTimer();},1000);
  async function tick(){
    if(dead)return;
    try{
      const d=await rpc('space_get',{p_space:id});if(dead)return;D=d;
      if(d.space.status==='ended')return finish(d.space.ends_at&&new Date(d.space.ends_at)<=new Date()?'This space reached its time limit.':'The host ended this space.');
      if(d.me&&d.me.status==='removed'){toast('You were removed from this space.','err');return finish('You were removed by the host.');}
            applyLook();paintTop();paintTimer();paintStage();PT&&PT.update(D);paintReq();paintBar();
      if(audio.room)audio.setBlocked(d.participants.filter(p=>p.blocked).map(p=>p.id));
      if(role()!==lastRole&&audio.room&&connState==='connected')syncMic();
    }catch(e){if(/not found/i.test(e.message||'')){finish('This space is no longer available.');}}
  }
  const hb=()=>{if(!dead&&D&&me()&&me().status==='active')rpc('space_heartbeat',{p_space:id}).catch(()=>{});};
  window.addEventListener('pagehide',()=>{if(!dead){try{rpc('space_leave',{p_space:id});}catch(e){}}},{once:true});

  /* join */
  v.append(h('div',{class:'sp-joining'},spinner('')));
  try{
    connecting=true;
    try{const pre=await rpc('space_get',{p_space:id});solo=!!(pre&&pre.space&&pre.space.solo);}catch(e){}
    if(!solo){const jn0=v.querySelector('.sp-joining');if(jn0)jn0.replaceChildren(spinner('Joining…'));}
    if(gone){try{await audio.close();}catch(e){}return;}
    if(solo){v.classList.add('sp-solo');await rpc('space_join',{p_space:id}).catch(()=>{});}else await audio.connect(id);
    if(gone){try{await audio.close();}catch(e){}if(solo)rpc('space_leave',{p_space:id}).catch(()=>{});return;}
    connecting=false;connState='connected';
    await tick();if(gone)return;{const jn=v.querySelector('.sp-joining');if(jn&&OWRoom.supported())jn.replaceChildren(spinner(solo?'':paintMode()?'Opening the studio\u2026':'Joining\u2026'));}await initStage();if(gone)return;v.querySelector('.sp-joining')&&v.querySelector('.sp-joining').remove();try{if(sessionStorage.getItem('ow_inv_open')===id){sessionStorage.removeItem('ow_inv_open');if(isMgr()&&!solo&&D.space.visibility==='private')setTimeout(()=>inviteSheet(D.space),500);}}catch(e){}
    pollT=setInterval(()=>{if(!document.hidden)tick();},3000);hbT=setInterval(hb,15000);chatT=setInterval(()=>{if(!document.hidden)chat();},3000);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dead){tick();chat();hb();if(audio.room)audio.startPlayback();}});
    await chat();await syncMic();paintBanner();
  }catch(e){
    connecting=false;dead=true;try{await audio.close();}catch(er){}
    if(gone)return;
    const m=friendlyError(e);
    v.replaceChildren(h('div',{class:'sp-ended'},h('h2',null,/not configured/i.test(m)?'Live audio is not set up yet':'Could not join'),h('p',{class:'tag'},/not configured/i.test(m)?m:friendlyError({message:m})),h('button',{class:'btn coral',onclick:()=>go('#/discover')},'Back to Discover')));
    return;
  }

}

/* Chat and paint lives inside Discover: a banner to host, and the sessions that are live now */
/* ================= scheduled Chat and paint sessions (own page) ================= */
  const icsFor=r=>{const st=new Date(r.scheduled_start),en=new Date(st.getTime()+45*60000),f=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const t=(r.title||'Chat and paint').replace(/[\r\n,;]/g,' ');
    const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//OpenWalls//Chat and paint//EN','BEGIN:VEVENT','UID:'+r.id+'@openwalls','DTSTAMP:'+f(new Date()),'DTSTART:'+f(st),'DTEND:'+f(en),'SUMMARY:Chat and paint - '+t,'DESCRIPTION:Join the painting session: '+(CFG.pretty?CFG.site+'s/':CFG.site+'#/space/')+r.id,'URL:'+(CFG.pretty?CFG.site+'s/':CFG.site+'#/space/')+r.id,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Chat and paint starts soon','TRIGGER:-PT10M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    return new Blob([txt],{type:'text/calendar'});};
  const dayLabel=t=>{const d=new Date(t),n=new Date(),tm=new Date(n.getTime()+86400000);return d.toDateString()===n.toDateString()?'Today':d.toDateString()===tm.toDateString()?'Tomorrow':d.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'});};
  const sr=r=>{const hs=r.host&&typeof r.host==='object'?r.host:null,mine=Auth.user&&hs&&hs.id===Auth.user.id,t=new Date(r.scheduled_start);
    const btn=mine?h('button',{class:'sc-btn go',onclick:e=>{e.stopPropagation();go('#/space/'+r.id);}},'Open'):remindBtn(r);
    return h('div',{class:'sc-row',onclick:()=>{if(mine)go('#/space/'+r.id);else toast('Starts '+when(r.scheduled_start)+'.');}},
      h('span',{class:'sc-time'},t.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})),
      h('span',{class:'sc-mid'},h('b',null,r.title),h('span',null,(hs?'@'+hs.username:'a creator')+' hosts')),btn);};
/* ---- push notifications: a real reminder that reaches the phone even when the app is closed ---- */
const REM=new Set();
const u8=b=>{const p='='.repeat((4-b.length%4)%4),r=(b+p).replace(/-/g,'+').replace(/_/g,'/'),a=atob(r);return Uint8Array.from(a,c=>c.charCodeAt(0));};
async function pushReady(){
  if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return false;
  const perm=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
  if(perm!=='granted')return false;
  const key=await rpc('push_public_key');if(!key)return false;
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(key)});
  const j=sub.toJSON();await rpc('push_subscribe',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});return true;
}
function remindBtn(r){
  const set=()=>REM.has(r.id);
  const b=h('button',{class:'sc-btn'});
  const paint=()=>b.replaceChildren(icon('bell'),set()?'Reminder on':'Remind me');
  const on=()=>b.classList.toggle('on',set());paint();on();
  b.onclick=e=>{e.stopPropagation();guard(b,async()=>{
    if(!Auth.user){authSheet('signin','Sign in to get reminders');return;}
    if(set()){await rpc('space_remind',{p_space:r.id,p_on:false});REM.delete(r.id);paint();on();toast('Reminder removed');return;}
    let ok=false;try{ok=await pushReady();}catch(x){ok=false;}
    if(ok){await rpc('space_remind',{p_space:r.id,p_on:true});REM.add(r.id);paint();on();toast('We will notify you 10 minutes before it starts','ok');}
    else{download(icsFor(r),'gist-and-paint.ics');toast('Notifications are off on this phone, so a calendar reminder was added instead');}
  });};
  return b;
}
function scheduledPage(){
  const v=setView(false);drawNav('discover');
  const list=h('div',{class:'sc-list',style:{padding:'0 18px'}},spinner());
  const bk=h('button',{class:'fm-back','aria-label':'Back',onclick:()=>{if(history.length>1&&App.hadRoute)history.back();else go('#/discover');}},'\u2039');
  const add=h('button',{class:'btn coral small',onclick:()=>{if(!needAuth('Sign in to host a Chat and paint'))return;createSheet(()=>load(),'sipandpaint');}},icon('plus'),' Schedule');
  v.append(h('div',{class:'pg-head sp-head'},h('div',{class:'row-flex'},bk,h('div',null,h('div',{class:'brand'},h('b',null,'Scheduled')),h('p',{class:'tag'},'Chat and paint sessions coming up.'))),add),list);
  function load(){return rpc('space_discover',{p_filter:'upcoming',p_category:'sipandpaint'}).then(rows0=>{const rows=(rows0||[]).filter(r=>r.scheduled_start).sort((a,b)=>new Date(a.scheduled_start)-new Date(b.scheduled_start));
    const out=[];let last='';rows.forEach(r=>{const d=dayLabel(r.scheduled_start);if(d!==last){last=d;out.push(h('div',{class:'sc-day'},d));}out.push(sr(r));});
    list.replaceChildren(...(out.length?out:[empty('Nothing scheduled','Tap Schedule to plan a painting session with friends.')]));}).catch(e=>list.replaceChildren(empty('Could not load sessions',friendlyError(e))));}
  rpc('space_my_reminders').then(a=>{(a||[]).forEach(x=>REM.add(x));}).catch(()=>{}).then(load);
}
const leftTxt=(t,mn)=>{const ms=new Date(t).getTime()+(mn||30)*60000-Date.now();if(ms<=0)return 'Ending';const m=Math.ceil(ms/60000);return m>=90?Math.floor(m/60)+'h '+(m%60)+'m left':m+' min left';};
function soloBlock(){
  const wrap=h('div',{class:'gp-solo'}),list=h('div',{class:'solo-list'});
  const ago=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t).getTime())/60000));return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago';};
  async function load(){
    if(!Auth.user){list.replaceChildren();return;}
    let rows=[];try{rows=await rpc('solo_list')||[];}catch(e){}
    list.replaceChildren(...rows.map(r=>h('div',{class:'solo-card'},
      h('button',{class:'solo-open',onclick:()=>go('#/space/'+r.id)},h('span',{class:'solo-ic'},icon('brush')),h('span',{class:'solo-tx'},h('b',{class:'pn-t'},r.title),h('span',{class:'f-hint'},(r.done?'Finished \u00b7 ':'')+'Last painted '+ago(r.updated_at)))),
      h('div',{class:'solo-act'},h('button',{class:'btn coral small',onclick:()=>go('#/space/'+r.id)},'Continue'),
      h('button',{class:'btn small',onclick:async()=>{if(!await confirmBox('Delete this painting?','It will be removed from My solo paintings. Paintings you already saved to your gallery stay there.','Delete',true))return;try{await rpc('solo_remove',{p_space:r.id});toast('Deleted');load();}catch(e){toast(friendlyError(e),'err');}}},'Delete')))));
  }
  const start=()=>{if(!needAuth('Sign in to start a solo painting'))return;
    sheet('New solo painting',(b,close)=>{const t=h('input',{type:'text',maxlength:'80',placeholder:'Name your painting (optional)'}),go1=h('button',{class:'btn coral block'},'Start painting');
      go1.onclick=()=>guard(go1,async()=>{const id=await rpc('solo_create',{p_title:t.value});Store.hostLight&&Store.hostLight(true);close();go('#/space/'+id);});
      b.append(field('Title',t),h('p',{class:'f-hint',style:{margin:'4px 0 10px'}},'Just you. No timer and no one else in the room. Your painting is saved as you go, so you can come back and continue any time.'),go1);});};
  wrap.append(h('div',{class:'ent2 solo gp-banner'},h('span',{class:'ent2-ic'},icon('brush')),h('span',{class:'ent2-tx'},h('b',null,'Solo painting'),h('span',null,'Paint on your own and continue any time')),h('button',{class:'ent2-go',onclick:start},'Start')),list);
  load();return wrap;
}
function paintSection(o){o=o||{};
  const list=h('div',{class:'sp-list'},spinner()),inviteBox=h('div',{class:'gp-inv'});
  const liveH=h('h3',{class:'gp-h'},'Live now'),schCnt=h('span',{class:'gp-cnt calm'},'0'),schLink=h('button',{class:'sc-link',onclick:()=>go('#/scheduled')},icon('bell'),h('span',null,'Scheduled sessions'),schCnt,h('i',{class:'sc-arr'},'\u203a'));
  const el=h('div',{class:'gp-sec'},
    h('div',{class:'ent2 paint gp-banner'},h('span',{class:'ent2-ic'},icon('palette')),h('span',{class:'ent2-tx'},h('b',null,'Chat and paint'),h('span',null,'Paint the same picture with friends, then hang it on your wall')),
      h('button',{class:'ent2-go',onclick:()=>{if(!needAuth('Sign in to host a Chat and paint'))return;createSheet(()=>{load();loadSched();},'sipandpaint');}},'Host')),
    (()=>{const inp=h('input',{type:'text',class:'code-in',maxlength:'24',placeholder:'Private session code',autocapitalize:'none',autocomplete:'off','aria-label':'Private session code',style:{}}),jb=h('button',{class:'btn coral'},'Join');
      const run=()=>guard(jb,async()=>{const c=inp.value.trim().toLowerCase();if(c.length<6){toast('Enter the full code','err');return;}if(!needAuth('Sign in to join a private session'))return;
        let sid=null;try{sid=await rpc('space_join_by_code',{p_code:c});}catch(e){toast(friendlyError(e),'err');return;}
        if(!sid){toast('That code did not match a live private session','err');return;}go('#/space/'+sid);});
      jb.onclick=run;inp.addEventListener('keydown',e=>{if(e.key==='Enter')run();});return h('div',{class:'code-row'},inp,jb);})(),
    inviteBox,liveH,list,schLink,o.solo===false?null:soloBlock());
  const pc=r=>{const hs=r.host&&typeof r.host==='object'?r.host:null,n=(r.speakers||0)+(r.listeners||0);
    return h('button',{class:'pn-card',onclick:()=>go('#/space/'+r.id)},
      h('div',{class:'pn-art'},h('span',{class:'pn-live'},h('i'),'LIVE'),h('span',{class:'pn-ic'},icon('palette')),h('span',{class:'pn-n'},icon('people'),String(n||1)+' in the room'),r.started_at?h('span',{class:'pn-left'},'\u23f1 '+leftTxt(r.started_at,r.minutes)):null),
      h('div',{class:'pn-body'},h('b',{class:'pn-t'},r.title),
        h('div',{class:'pn-host'},hs?sp_av(hs,'xs'):null,h('span',null,'Hosted by ',h('b',null,hs?person(hs):(r.host||'a creator')))),
        h('span',{class:'pn-join'},'Join and paint')));};
  function loadInv(){
    return rpc('space_my_invites').then(invs=>{inviteBox.replaceChildren(...(invs||[]).map(i=>h('div',{class:'sp-invite'},h('div',null,h('b',null,(i.host||('@'+(i.host_username||'someone')))+' invited you '),h('span',null,(i.paint?'to paint in ':i.role==='speaker'?'to speak in ':'to join ')+i.title)),
      h('div',{class:'sp-iacts'},h('button',{class:'btn small',onclick:async()=>{try{await rpc('space_respond_invite',{p_invite:i.id,p_accept:false});}catch(e){}loadInv();}},'Decline'),h('button',{class:'btn small coral',onclick:()=>guard(null,async()=>{const sid=await rpc('space_respond_invite',{p_invite:i.id,p_accept:true});go('#/space/'+sid);})},'Join')))));}).catch(()=>{});
  }
  function load(){
    loadInv();
    return rpc('space_discover',{p_filter:'live',p_category:'sipandpaint'}).then(rows0=>{const rows=rows0||[];
      liveH.replaceChildren('Live now',h('span',{class:'gp-cnt'},String(rows.length)));
      list.replaceChildren(...(rows.length?rows.map(pc):[h('div',{class:'pn-none'},h('span',{class:'pn-ic'},icon('palette')),h('b',null,'No sessions live right now'),h('span',null,'Tap Host and invite friends to paint with you.'))]));
    }).catch(e=>list.replaceChildren(empty('Could not load sessions',friendlyError(e))));
  }
  function loadSched(){
    return rpc('space_discover',{p_filter:'upcoming',p_category:'sipandpaint'}).then(rows0=>{const n=(rows0||[]).filter(r=>r.scheduled_start).length;schCnt.textContent=String(n);}).catch(()=>{});
  }
  load();loadSched();
  const iv=setInterval(()=>{if(!document.body.contains(el)){clearInterval(iv);return;}load();loadSched();},20000);
  return el;
}
/* the old Chat and paint page is gone: send people to Discover */
function paintPage(){history.replaceState(null,'','#/discover');return null;}
function paintHub(){go('#/discover');}
return{discover,room,createSheet,paintHub,paintPage,paintSection,soloBlock,scheduledPage,Voice:Audio,fn};
})();
