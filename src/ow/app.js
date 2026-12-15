/* ---------- OPENWALLS app: Wall, Discover, Create, Inbox, Me, room editor and visitor view ---------- */
Object.assign(IC,{
  compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  sofa:'<path d="M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3"/><path d="M3 12a2 2 0 014 0v3h10v-3a2 2 0 014 0v5H3z"/><path d="M6 19v1.5M18 19v1.5"/>',
  frame:'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M7.5 16l3-4 2.5 3 2-2 2 3"/><circle cx="9" cy="9" r="1.2"/>',
  rotate:'<path d="M20 12a8 8 0 11-2.6-5.9"/><path d="M20 4v4h-4"/>',
  brush:'<path d="M19 3.5a2.1 2.1 0 013 3L12.5 16 9 12.5z"/><path d="M9 12.5C6.6 12.5 5 14 5 16c0 1.6-.9 2.7-2 3.5 3 .9 7.200-.3 7.800-3.800"/>',
  palette:'<path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.5-2-.6-1.2.1-2.5 1.5-2.5H17a4 4 0 004-4c0-5-4-9.500-9-9.500z"/><circle cx="8" cy="11" r="1.1"/><circle cx="11" cy="7.500" r="1.1"/><circle cx="15.500" cy="8.500" r="1.1"/>',
  cube:'<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9z"/><path d="M12 12l8-4.500M12 12v9M12 12L4 7.500"/>',
  house:'<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
  inbox:'<path d="M4 13l2-8h12l2 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/>',
  undo:'<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 010 12" transform="translate(0 -5)"/>',
  redo:'<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 000 12" transform="translate(0 -5)"/>',
  pencil:'<path d="M4 20l4-1 11-11a2.100 2.100 0 00-3-3L5 16z"/><path d="M14 7l3 3"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
  reset:'<path d="M4 12a8 8 0 108-8"/><path d="M4 4v5h5"/>',
  more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'
});
const $view=()=>document.getElementById('view'),$nav=()=>document.getElementById('nav');
const App={teardown:null,route:'',visited:{}};
const roomLabel=r=>((r&&r.name)||'').trim()||'Room';
const CATS=['Music','Sports','Football','Basketball','Movies','Anime','Gaming','Fashion','Travel','Photography','Books','Technology','Lifestyle','Art','Food'];
const EMOJI={love:'❤️',fire:'🔥',wow:'😮',clap:'👏'};
const needAuth=why=>{if(Auth.user)return true;authSheet('signin',why||'Sign in to do that');return false;};
function embedFor(u){
  try{const x=new URL(u),host=x.hostname.replace(/^www\./,'');
    const yt=ytId(u);if(yt)return{src:'https://www.youtube-nocookie.com/embed/'+yt,ratio:'16/9',kind:'video',name:'YouTube'};
    let m;if(host==='vimeo.com'&&(m=x.pathname.match(/\/(\d+)/)))return{src:'https://player.vimeo.com/video/'+m[1],ratio:'16/9',kind:'video',name:'Vimeo'};
    if(host==='open.spotify.com'&&(m=x.pathname.match(/\/(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/)))return{src:'https://open.spotify.com/embed/'+m[1]+'/'+m[2],height:m[1]==='track'||m[1]==='episode'?152:352,kind:'music',name:'Spotify'};
    if(host==='soundcloud.com')return{src:'https://w.soundcloud.com/player/?auto_play=false&url='+encodeURIComponent(u),height:166,kind:'music',name:'SoundCloud'};
    if(host==='music.apple.com')return{src:'https://embed.music.apple.com'+x.pathname+x.search,height:x.pathname.includes('/song/')||x.search.includes('i=')?175:352,kind:'music',name:'Apple Music'};
  }catch(e){}return null;}
const roomUrl=u=>CFG.pretty?CFG.site+'r/'+u:CFG.site+'#/@'+u;
const ytId=u=>{try{const x=new URL(u);if(/youtu\.be$/.test(x.hostname))return x.pathname.slice(1);if(/youtube\.com$/.test(x.hostname)){if(x.searchParams.get('v'))return x.searchParams.get('v');const m=x.pathname.match(/\/(embed|shorts)\/([\w-]+)/);if(m)return m[2];}}catch(e){}return null;};
const go=hash=>{if(location.hash===hash)route();else location.hash=hash;};
/* every page gets a brand new #view element: a slow page that finishes loading after you have moved on writes into the old, removed element, so two pages can never end up joined together */
function setView(full){const old=$view(),v=old.cloneNode(false);old.replaceWith(v);v.classList.toggle('full',!!full);[...v.classList].forEach(c=>{if(/^(sp-|pt-|intro-|ar-|bt-|ui-|lp-|ap-|st-)/.test(c))v.classList.remove(c);}); /* nothing from the previous page (a Chat and paint space, an intro, a painting end page) may stay on the new one */v.scrollTop=0;v.replaceChildren();$nav().classList.toggle('hide',!!full);return v;}
function teardown(){if(App.teardown){try{App.teardown();}catch(e){}App.teardown=null;}}

/* ---------- navigation ---------- */
const NAV=[['wall','Wall','compass'],['discover','Rooms','room'],['create','Create','plus'],['inbox','Inbox','inbox'],['me','Profile','user']];
let unreadN=0;
function drawNav(active){
  $nav().replaceChildren();$nav().classList.add('hide');return;
  $nav().replaceChildren(...NAV.map(([k,l,ic])=>h('button',{class:'nv'+(k==='create'?' plus':'')+(k===active?' on':''),'aria-label':l+(k==='inbox'&&unreadN?' ('+unreadN+' unread)':''),'aria-current':k===active?'page':null,onclick:()=>k==='create'?create():go('#/'+k)},icon(ic),k==='create'?null:h('span',{class:'l'},l),k==='inbox'&&unreadN?h('i',{class:'badge'},unreadN>9?'9+':String(unreadN)):null)));
}
let unreadReady=false;
/* the number on the installed app's icon follows the unread count (works in the installed app on phones that support icon badges) */
function setAppBadge(n){try{if(navigator.setAppBadge){if(n>0)navigator.setAppBadge(n);else navigator.clearAppBadge();}}catch(e){}
  try{if(navigator.serviceWorker&&navigator.serviceWorker.controller)navigator.serviceWorker.controller.postMessage({type:'badge',n});}catch(e){}}
async function refreshUnread(){const n=await Store.unread();setAppBadge(n);if(n>unreadN&&unreadReady&&!/^chat\//.test(App.route)&&window.OWSound)OWSound.play('note');unreadReady=true;if(n!==unreadN){unreadN=n;const m=App.route.split('/')[0];if(['wall','discover','inbox','me'].includes(m||'wall'))drawNav(m||'wall');}}
let lastAct=Date.now(),urTick=0;['pointerdown','keydown','touchstart','scroll'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now();},{passive:true,capture:true}));
/* every 20s while someone is using the app; once they have been idle for 2 minutes, only every minute */
setInterval(()=>{if(!Auth.user||document.hidden)return;urTick++;if(Date.now()-lastAct>120000&&urTick%3)return;refreshUnread();},20000);
async function startActivityPicker(){
  if(!Auth.user){authSheet('signin','Sign in to host an activity');return;}
  let me=null;try{me=await Store.mine();}catch(e){}
  if(me)return OWActivity.addFlow({owner:{id:Auth.user.id}},()=>OWActivity.personalSheet({id:Auth.user.id},true));
  sheet('You need a room first',(body,close)=>body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'Build your room, then host activities in it.'),h('button',{class:'btn coral block',onclick:()=>{close();go('#/edit');}},'Build my room')));
}
async function create(){
  if(!Auth.user){authSheet('signup','Create an account to build your room');return;}
  sheet('Create',(body,close)=>{
    const row=(ic,t,sub,fn)=>h('button',{class:'cr-row',onclick:()=>{close();fn();}},h('span',{class:'cr-ic'},icon(ic)),h('span',{class:'cr-tx'},h('b',null,t),h('span',null,sub)),h('span',{class:'cr-ar'},'\u203a'));
    body.append(h('div',{class:'cr-list'},
      row('house','Personal room','Build or edit your own room',()=>go('#/edit')),
      row('sparkle','Start an activity','Host something in your room',()=>startActivityPicker()),
      row('list','Create a list','Top 10s, favourites, collections',()=>OWFeed.listForm()),
      row('palette','Publish artwork','Share one of your paintings',()=>OWFeed.artForm()),
      row('topics','Discussion','Start a topic for an interest',()=>OWForum.newTopic(null))));
  });
}

/* ---------- sign in / account ---------- */
function authSheet(mode,why){
  mode=mode||'signin';
  sheet(mode==='signup'?'Create your account':mode==='reset'?'Reset password':'Welcome back',(body,close)=>{
    const err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}});
    const em=h('input',{type:'email',autocomplete:'email',placeholder:'you@email.com'});const pw=h('input',{type:'password',autocomplete:mode==='signup'?'new-password':'current-password',placeholder:'Password (8+ characters)'});
    const pw2=h('input',{type:'password',autocomplete:'new-password',placeholder:'Type the password again'}),name=h('input',{type:'text',maxlength:'60',placeholder:'Your name'}),user=h('input',{type:'text',maxlength:'24',autocapitalize:'none',placeholder:'username'}),hint=h('span',{class:'f-hint'},'3 to 24 letters, numbers or underscores.');
    let t;user.addEventListener('input',()=>{user.value=slugify(user.value);clearTimeout(t);if(user.value.length<3){hint.textContent='3 to 24 letters, numbers or underscores.';return;}t=setTimeout(async()=>{const r=await sb.rpc('username_available',{p_username:user.value});hint.textContent=r.error?'':(r.data?'✓ Available':'Already taken');},350);});
    const eye=h('button',{type:'button',class:'pw-eye','aria-label':'Show password'},icon('eye'));eye.onclick=()=>{const s=pw.type==='password';pw.type=s?'text':'password';eye.replaceChildren(icon(s?'eyeOff':'eye'));};
    const go1=h('button',{class:'btn primary block',type:'submit'},mode==='signup'?'Create account':mode==='reset'?'Send reset link':'Sign in');
    const form=h('form',{onsubmit:async e=>{e.preventDefault();err.textContent='';
      if(mode==='signup'&&user.value.length<3){err.textContent='Choose a username (3+ characters).';return;}
      if(mode!=='reset'&&pw.value.length<8){err.textContent='Password must be at least 8 characters.';return;}
      if(mode==='signup'&&pw.value!==pw2.value){err.textContent='The two passwords do not match.';return;}
      await guard(go1,async()=>{
        if(mode==='reset'){const r=await Auth.resetPassword(em.value.trim());if(r.error)throw r.error;toast('Check your email','ok');close();return;}
        if(mode==='signup'){const r=await Auth.signUp(em.value.trim(),pw.value,{username:user.value,display_name:name.value.trim()});if(r.error)throw r.error;if(r.exists){err.textContent='An account with this email already exists. Check your email for the confirmation message, or sign in or reset your password.';return;}if(r.needsConfirm){toast('Check your email to confirm your account','ok');close();return;}}
        else{const r=await Auth.signIn(em.value.trim(),pw.value);if(r.error)throw r.error;}
        close();toast('Welcome to OpenWalls','ok');
      });}},
      why?h('p',{class:'tag',style:{marginBottom:'12px'}},why):null,
      mode==='reset'?null:h('div',null,
        h('button',{type:'button',class:'btn block gbtn',onclick:async()=>{err.textContent='';const r=await Auth.signInGoogle();if(r&&r.error)err.textContent=r.error.message||'Google sign-in is not available right now.';}},
          h('span',{class:'gmark'},'G'),'Continue with Google'),
        h('div',{class:'or-line'},h('span',null,'or use email'))),
      mode==='signup'?[field('Name',name),h('label',{class:'field'},h('span',{class:'f-label'},'Username'),user,hint)]:null,
      field('Email',em),mode==='reset'?null:field('Password',h('div',{class:'pw-wrap'},pw,eye)),mode==='signup'?field('Confirm password',pw2):null,err,go1,
      h('div',{style:{display:'flex',justifyContent:'space-between',marginTop:'12px'}},
        mode==='signin'?h('button',{type:'button',class:'btn small',onclick:()=>{close();authSheet('reset');}},'Forgot password'):null,
        h('button',{type:'button',class:'btn small',onclick:()=>{close();authSheet(mode==='signup'?'signin':'signup');}},mode==='signup'?'I have an account':'Create account')));
    body.append(form);
  });
}
function editProfileSheet(){
  const p=Auth.profile||{};
  sheet('Edit profile',(body,close)=>{
    const dn=h('input',{type:'text',maxlength:'60',value:p.display_name||''}),un=h('input',{type:'text',maxlength:'24',value:p.username||'',autocapitalize:'none'}),bio=h('textarea',{maxlength:'240'});bio.value=p.bio||'';
    const hint=h('span',{class:'f-hint'});let t;un.addEventListener('input',()=>{un.value=slugify(un.value);clearTimeout(t);if(un.value===p.username||un.value.length<3){hint.textContent='';return;}t=setTimeout(async()=>{const r=await sb.rpc('username_available',{p_username:un.value});hint.textContent=r.error?'':(r.data?'✓ Available':'Already taken');},350);});
    const av=h('span',{class:'muted small-t'},'Your profile photo is your avatar. Change your avatar to change it.');
    const save=h('button',{class:'btn primary block',onclick:()=>guard(save,async()=>{const r=await Auth.saveProfile({display_name:dn.value.trim()||null,username:un.value,bio:bio.value.trim()||null});if(r.error)throw r.error;toast('Saved','ok');close();route();})},'Save');
    body.append(h('div',{style:{display:'flex',alignItems:'center',gap:'12px',marginBottom:'14px'}},avatarEl(p,'lg'),av),field('Name',dn),h('label',{class:'field'},h('span',{class:'f-label'},'Username'),un,hint),field('Bio',bio),save);
  });
}

/* ---------- MAIN WALL: an exhibition of everyone's rooms ---------- */
function rxBtn(r){
  const b=h('button',{class:'rx'+(r.mine?' on':''),'aria-label':'React to this room'});const paint=()=>{b.className='rx'+(r.mine?' on':'');b.replaceChildren(h('span',null,r.mine?EMOJI[r.mine]:'♡'),h('span',null,r.reactions?String(r.reactions):''));};paint();
  b.onclick=()=>{if(!needAuth('Sign in to react to rooms'))return;const was=r.mine;guard(b,async()=>{await Store.react(r.id,was?null:'love');r.mine=was?null:'love';r.reactions=Math.max(0,(+r.reactions||0)+(was?-1:1));paint();});};
  return b;}
const vfy=()=>h('span',{class:'vfy',title:'Verified by OpenWalls','aria-label':'Verified'},'\u2713');

/* like, comment and follow right on a room card */
function roomActions(r){
  const like=rxBtn(r),cm=h('button',{class:'rx','aria-label':'Comments'}),bar=h('div',{class:'rc-acts'});
  const paintCm=()=>cm.replaceChildren(icon('chat'),h('span',null,r.comments?String(r.comments):''));paintCm();
  cm.onclick=e=>{e.stopPropagation();roomComments(r,paintCm);};
  let fol=null;
  if(Auth.user&&r.owner_id&&r.owner_id!==Auth.user.id&&!r.house){fol=h('button',{class:'rc-fol'+(r.following?' on':'')},r.following?'Following':'Follow');
    fol.onclick=e=>{e.stopPropagation();guard(fol,async()=>{await Store.follow(r.owner_id,!r.following);r.following=!r.following;fol.textContent=r.following?'Following':'Follow';fol.className='rc-fol'+(r.following?' on':'');});};}
  bar.append(like,cm,fol);bar.onclick=e=>e.stopPropagation();return bar;
}
function roomComments(r,changed){
  sheet('Comments',(body,close)=>{
    const list=h('div',{class:'th-list',style:{paddingBottom:'8px'}}),inp=h('textarea',{rows:'2',maxlength:'400',placeholder:'Say something about this room'});
    const load=async()=>{try{const rows=await Store.comments(r.id);list.replaceChildren(...(rows.length?rows.map(c=>h('div',{class:'th-p'},h('div',{class:'th-h'},avatarEl(c,'xs'),h('b',null,('@'+c.username))),h('p',{class:'th-b'},c.body))):[empty('No comments yet','Be the first to say something.')]));}catch(e){list.replaceChildren(empty('Could not load',friendlyError(e)));}};
    const send=h('button',{class:'btn primary small'},'Send');send.onclick=()=>{if(!needAuth('Sign in to comment'))return;guard(send,async()=>{if(!inp.value.trim())return;await Store.comment(r.id,inp.value.trim());inp.value='';r.comments=(+r.comments||0)+1;changed&&changed();await load();});};
    body.append(list,h('div',{style:{display:'flex',gap:'8px',alignItems:'flex-end'}},inp,send));load();});
}
function roomPiece(r,i){
  const tag=(r.categories||[])[0],desc=(r.theme&&typeof r.theme.desc==='string')?r.theme.desc.trim():'';
  const visit=()=>go('#/@'+r.username);
  return h('div',{class:'rcard'},
    h('button',{class:'rc-img','aria-label':'Visit '+roomLabel(r)+' by @'+r.username,onclick:visit},OWPrev.node(r,'rc-shot',roomLabel(r)+' by @'+r.username)),
    r.house?h('span',{class:'star'},'\u2713 Verified'):(r.featured?h('span',{class:'star'},'\u2605 Featured'):null),
    h('div',{class:'rc-info',onclick:visit},
      tag?h('span',{class:'rc-tag'},tag):null,
      h('b',{class:'rc-t'},roomLabel(r)),
      desc?h('span',{class:'rc-d'},desc):null,
      h('div',{class:'rc-who'},avatarEl({avatar_url:r.avatar_url,display_name:r.display_name,username:r.username},'sm'),h('span',{class:'rc-u'},'@'+r.username,r.house?vfy():null),h('span',{class:'rc-v'},r.visits?r.visits+(r.visits===1?' visit':' visits'):''))),
    roomActions(r));
}
const WALL_SEED=Math.random().toString(36).slice(2,8);
async function adsView(){const v=setView(false);drawNav('me');App.teardown=()=>OWAds.stop();return OWAds.dashboard(v);}
/* creators: just their pictures, in a row at the top of the wall. A glowing ring means they are live. */
function creatorsStrip(){
  const box=h('div',{class:'wc-wrap'});let alive=true,act=[],fol=null,sug=[];
  const dp=(r,a)=>h('button',{class:'wc'+(a?' live':''),'aria-label':'@'+r.username+(a?' is live':''),onclick:()=>go(a&&a.kind==='space'?'#/space/'+a.target:'#/@'+r.username)},h('span',{class:'wc-ring'},avatarEl({avatar_url:r.avatar_url,display_name:r.display_name||r.username},'md')));
  const draw=()=>{
    if(fol===null){box.replaceChildren();return;}
    if(fol.length){const m={};act.forEach(a=>{m[a.username]=a;});
      box.replaceChildren(h('div',{class:'wc-strip'},fol.map(u=>dp(u,m[u.username]))));return;}
    const mine=Auth.user?Auth.user.id:null;
    box.replaceChildren(h('div',{class:'wc-sug'},h('b',null,'Follow creators'),h('span',null,'Follow people to see them here, with a ring when they go live.'),
      h('div',{class:'wc-strip'},sug.map(r=>{const bt=h('button',{class:'wc-f'},'Follow');bt.onclick=e=>{e.stopPropagation();if(!Auth.user){authSheet('signin','Sign in to follow '+r.username);return;}guard(bt,async()=>{const pr=await sb.from('profiles').select('id').eq('username',r.username).maybeSingle();if(!pr.data)throw new Error('Could not find that creator');await Store.follow(pr.data.id,true);bt.textContent='Following';bt.disabled=true;});};
        return h('div',{class:'wc-s'},h('button',{class:'wc',onclick:()=>go('#/@'+r.username),'aria-label':'@'+r.username},h('span',{class:'wc-ring'},avatarEl({avatar_url:r.avatar_url,display_name:r.display_name||r.username},'md'))),h('i',null,'@'+r.username),bt);}))));
  };
  const loadAct=async()=>{try{const r=await sb.rpc('ow_active_now');act=Array.isArray(r.data)?r.data:[];}catch(e){act=[];}if(alive)draw();};
  const init=async()=>{
    if(Auth.user){try{fol=await Store.followList(Auth.user.id,'following');}catch(e){fol=[];}}else fol=[];
    if(!fol.length){try{const f=await Store.feed(30,0,WALL_SEED),seen={};sug=(f||[]).sort((x,y)=>y.visits-x.visits).filter(r=>r.username&&!seen[r.username]&&(seen[r.username]=1)&&!r.mine).slice(0,10);}catch(e){}}
    draw();loadAct();};
  init();
  const iv=setInterval(()=>{if(!box.isConnected){clearInterval(iv);alive=false;return;}if(!document.hidden&&fol&&fol.length)loadAct();},30000);
  return box;
}
/* ---------- Discover feed: activities (real live and upcoming sessions) + topic chips ---------- */
const FEED_CHIPS=[['for','For you'],['act','Activities'],['rooms','Rooms'],['interests','Interests'],['lists','Lists'],['Art','Artwork',/art|paint|draw|design/i],['Music','Music',/music|afro|song|beat|dj/i],['Movies','Movies',/movie|film|nollywood|cinema|series|tv/i],['Football','Football',/football|soccer|chelsea|arsenal|premier|league/i],['Anime','Anime',/anime|manga|otaku/i],['Fashion','Fashion',/fashion|style|outfit|design/i],['Travel','Travel',/travel|trip|tour/i],['Technology','Technology',/tech|code|gadget|ai\b/i],['Food','Food',/food|cook|recipe|kitchen/i]];
const PRIM_CHIPS=['for','act','rooms','interests','lists','Art'],INT_CHIPS=['Music','Movies','Football','Anime','Fashion','Travel','Technology','Food'];
async function loadActs(kinds){
  const out=[];
  for(const k of kinds){try{const r=await sb.rpc('activity_feed',{p_filter:k,p_limit:30});if(Array.isArray(r.data))out.push(...r.data);}catch(e){}}
  const seen={};return out.filter(x=>!seen[x.id]&&(seen[x.id]=1));
}
async function wallView(){
  const v=setView(false);drawNav('wall');
  let chip='for',gen=0,shown=0;const adTop=h('div',{class:'ad-host'});try{OWAds.banner(adTop,null);}catch(e){}const chipsEl=h('div',{class:'fd-chipwrap'}),nowBox=h('div',{class:'fd-now'});
  const grid=h('div',{class:'ex-grid'}),more=h('div',{class:'ex-more'}),ex=h('div',{class:'exhibit'},h('div',{class:'pg-head wall'},h('div',{class:'wall-top'},h('div',{class:'brand'},h('button',{class:'ap-menu','aria-label':'Menu',style:{marginRight:'8px'},onclick:()=>OWHome.openMenu()},icon('menu')),h('b',null,'Wall')),h('button',{class:'rbtn dsc-ic','aria-label':'Search','data-ex':'1',onclick:()=>go('#/explore')},icon('search'))),creatorsStrip(),h('p',{class:'tag'},'See what people are building and doing.'),chipsEl),h('div',{class:'ex-body'},adTop,nowBox,grid,more));
  v.append(ex);let offset=0,done=false,busy=false,count=0,adPool=null,slots=0,nextAd=null;const PAGE=16;
  more.append(spinner());
  let foff=0,roomsDone=false,feedDone=false;
  const CFG=k=>k==='for'||k==='interests'?{rooms:1,feed:'all'}:k==='rooms'?{rooms:1}:k==='lists'?{feed:'lists'}:k==='Art'?{rooms:1,feed:'art'}:{rooms:1,feed:'all',cat:k};
  const load=async()=>{if(busy||done)return;busy=true;const g0=gen;
    try{const cfg=CFG(chip),T=FEED_CHIPS.find(c=>c[0]===chip);let rows=[],fi=[];
      if(cfg.rooms&&!roomsDone){const all=await Store.feed(PAGE,offset,WALL_SEED);if(g0!==gen)return;offset+=all.length;if(all.length<PAGE)roomsDone=true;rows=T&&T[2]?all.filter(r=>(r.categories||[]).some(c=>T[2].test(c))):all;}
      if(cfg.feed&&!feedDone){const FP=cfg.rooms?6:10;try{fi=await OWFeed.items(cfg.feed,cfg.cat,FP,foff);}catch(e){fi=[];feedDone=true;}if(g0!==gen)return;foff+=fi.length;if(fi.length<FP)feedDone=true;}
      done=(!cfg.rooms||roomsDone)&&(!cfg.feed||feedDone);
      const cf=await OWAds.cfg(),EVERY=Math.max(4,+cf.wall_every||7),MAXAD=Math.max(0,+cf.wall_max||3);
      if(!adPool){adPool=MAXAD?await OWAds.serve('wall',null,Math.min(6,MAXAD*2)):[];}
      /* ads are scattered: the first comes a few rooms in, and every next one comes a random number of rooms later (between EVERY and twice EVERY), so two ads are never together */
      if(nextAd==null)nextAd=3+Math.floor(Math.random()*4);
      let n=0;const fq=[...fi];
      for(const r of rows){grid.append(roomPiece(r,count++));n++;if(count>=nextAd&&adPool.length&&slots<Math.min(MAXAD,adPool.length)){grid.append(OWAds.wallSlot(adPool,slots*2));slots++;nextAd=count+EVERY+Math.floor(Math.random()*EVERY);}
        if(n%2===0&&fq.length)grid.append(OWFeed.post(fq.shift()));}
      fq.forEach(it=>{grid.append(OWFeed.post(it));n++;});
      shown+=rows.length+fi.length;
      if(!shown&&!done){busy=false;return load();}
      if(!shown){more.replaceChildren(empty(chip==='for'||chip==='rooms'?'The wall is empty':'Nothing here yet',chip==='lists'?'Be the first to share a list.':'Be the first to share something.',h('button',{class:'btn coral',onclick:()=>chip==='lists'?OWFeed.listForm():create()},chip==='lists'?'Create a list':'Build my open room')));busy=false;return;}
      more.replaceChildren(done?h('div',{class:'ex-end'},'You have seen everything'):h('div',{class:'ex-sent'}));
    }catch(e){more.replaceChildren(empty('Could not load the wall',friendlyError(e),h('button',{class:'btn',onclick:()=>{busy=false;more.replaceChildren(spinner());load();}},'Try again')));busy=false;return;}
    busy=false;watch();};
  let io=null;const watch=()=>{const s=more.querySelector('.ex-sent');if(!s)return;if('IntersectionObserver' in window){io&&io.disconnect();io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))load();},{root:v,rootMargin:'600px'});io.observe(s);}else{const b=h('button',{class:'btn',onclick:load},'Load more');more.replaceChildren(b);}};
  App.teardown=()=>{io&&io.disconnect();OWAds.stop();};
  const showNow=async()=>{
    if(chip!=='for'&&chip!=='act'){nowBox.replaceChildren();return;}
    if(chip==='act'){
      const SEC=[['Happening now','live'],['Upcoming','upcoming'],['From rooms you follow','following'],['Popular','popular'],['Recommended for you','recommended']];
      const res=await Promise.all(SEC.map(([,f])=>loadActs([f])));if(!nowBox.isConnected||chip!=='act')return;
      const seen=new Set(),out=[];
      SEC.forEach(([t,f],i)=>{let l=res[i].filter(x=>f==='live'||f==='upcoming'||f==='following'||!seen.has(x.id));
        if(f==='following')l=l.filter(x=>x.status!=='idle'||true);
        if(f==='live')l=l.filter(x=>x.status==='live');if(f==='upcoming')l=l.filter(x=>x.status==='upcoming'||x.status==='idle');
        if(!l.length)return;if(f==='popular'||f==='recommended')l.forEach(x=>seen.add(x.id));
        out.push(h('div',{class:'fd-h'},t),h('div',{class:'fd-strip'},l.slice(0,12).map(x=>OWActivity.card(x))));});
      nowBox.replaceChildren(...(out.length?out:[empty('Nothing on right now','Live sessions and scheduled activities show up here.',h('button',{class:'btn coral',onclick:()=>go('#/me')},'Start one in your room'))]));return;}
    const acts=await loadActs(['live']);if(!nowBox.isConnected)return;
    if(!acts.length){nowBox.replaceChildren();return;}
    nowBox.replaceChildren(h('div',{class:'fd-h'},'Happening now'),h('div',{class:'fd-strip'},acts.slice(0,8).map(x=>OWActivity.card(x))));
  };
  const setChip=k=>{chip=k;gen++;const isInt=k==='interests'||INT_CHIPS.includes(k);const mk=keys=>h('div',{class:'fd-chips scrollx'},keys.map(key=>{const l=FEED_CHIPS.find(c=>c[0]===key)[1];return h('button',{class:'fd-chip'+((key===k||(key==='interests'&&isInt))?' on':''),onclick:()=>{if(chip!==key)setChip(key);}},l);}));chipsEl.replaceChildren(mk(PRIM_CHIPS),...(isInt?[mk(['interests',...INT_CHIPS])]:[]));
    grid.replaceChildren();more.replaceChildren(spinner());offset=0;foff=0;roomsDone=false;feedDone=false;shown=0;done=false;busy=false;count=0;slots=0;nextAd=null;showNow();
    if(k==='act'){more.replaceChildren();return;}load();};
  setChip('for');
}
/* ---------- DISCOVER ---------- */
let FLAGS=null,FLAGS_AT=0;
async function appFlags(){if(FLAGS&&Date.now()-FLAGS_AT<60000)return FLAGS;try{const r=await sb.rpc('app_flags_get');FLAGS=(r.data&&typeof r.data==='object')?r.data:{};}catch(e){FLAGS=FLAGS||{};}FLAGS_AT=Date.now();return FLAGS;}
/* ---------- appearance: light or dark, remembered on this phone ---------- */
const Theme={
  get(){try{return localStorage.getItem('ow_theme')==='dark'?'dark':'light';}catch(e){return 'light';}},
  apply(t){document.documentElement.dataset.theme=t;try{const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',t==='dark'?'#0b0f1d':'#ffffff');}catch(e){}},
  set(t){try{localStorage.setItem('ow_theme',t);}catch(e){}this.apply(t);},
  toggle(){const t=this.get()==='dark'?'light':'dark';this.set(t);return t;}
};
Theme.apply(Theme.get());
const themeIcon=t=>h('span',{class:'ic',html:t==='dark'
  ?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>'
  :'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>'});
function themeButton(cls){const b=h('button',{class:cls||'dsc-ic','aria-label':'Switch light and dark'},themeIcon(Theme.get()==='dark'?'dark':'light'));
  b.onclick=()=>{const t=Theme.toggle();b.replaceChildren(themeIcon(t));b.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme');};return b;}

/* ---------- photo to artwork sample: slide to see the photo and the painting made from it; tap to make your own ---------- */
function photoArtCard(onStart){
  let pos=.5,drag=null;
  const photo=h('img',{class:'pa-img',src:'assets/discover/sample-photo.jpg',alt:'A photo',draggable:'false'}),art=h('img',{class:'pa-img pa-art',src:'assets/discover/sample-art.jpg',alt:'The same photo painted as pop art',draggable:'false'});
  const bar=h('div',{class:'pa-bar'},h('span',{class:'pa-knob'},h('span',{html:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6"/></svg>'})));
  const box=h('div',{class:'pa-box',role:'slider','aria-label':'Compare the photo and the painting','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'50',tabindex:'0'},photo,art,bar,h('span',{class:'pa-tag l'},'Photo'),h('span',{class:'pa-tag r'},'Artwork'));
  const set=x=>{pos=Math.max(.02,Math.min(.98,x));art.style.clipPath='inset(0 0 0 '+(pos*100)+'%)';bar.style.left=(pos*100)+'%';box.setAttribute('aria-valuenow',String(Math.round(pos*100)));};
  const at=e=>{const r=box.getBoundingClientRect();return(e.clientX-r.left)/r.width;};
  box.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,moved:false};try{box.setPointerCapture(e.pointerId);}catch(x){}});
  box.addEventListener('pointermove',e=>{if(!drag)return;if(Math.abs(e.clientX-drag.x)>6)drag.moved=true;if(drag.moved)set(at(e));});
  const end=e=>{if(!drag)return;const d=drag;drag=null;if(!d.moved&&e.type==='pointerup')onStart();};
  box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
  box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')set(pos-.05);else if(e.key==='ArrowRight')set(pos+.05);else if(e.key==='Enter')onStart();});
  set(.5);
  /* a little hint the first time it appears: the divider sweeps once so people see it moves */
  let hinted=false;try{const io=new IntersectionObserver(es=>{if(hinted||!es[0].isIntersecting)return;hinted=true;io.disconnect();let t0=null;const step=t=>{if(!box.isConnected||drag)return;t0=t0||t;const k=(t-t0)/1400;if(k>=1){set(.5);return;}set(.5+Math.sin(k*Math.PI*2)*.22*(1-k));requestAnimationFrame(step);};requestAnimationFrame(step);},{threshold:.6});io.observe(box);}catch(e){}
  return h('div',{class:'pa-card'},h('div',{class:'pa-head'},h('b',null,'Photo to artwork'),h('span',null,'Slide to compare. Turn your photo into Afrocentric Retro-Pop Art you can paint easily yourself.')),box,
    h('button',{class:'pa-cta',onclick:onStart},'Make my photo into artwork'));
}

async function exploreView(){
  const v=setView(false);drawNav('wall');let feed=[],trend=[],feat=[],cat=null;
  const FL=await appFlags();
  const chips=h('div',{class:'scrollx'}),sec=h('div',{class:'xp-sec'}),sr=h('div'),qi=h('input',{type:'search',class:'xp-input',placeholder:'Search rooms and creators','aria-label':'Search',maxlength:'60',autocomplete:'off'});let qv='',qt=null,qn=0;
  
  const ok=r=>!cat||(r.categories||[]).includes(cat);
  const tcard=r=>{return h('button',{class:'tcard',onclick:()=>go('#/@'+r.username)},OWPrev.node(r,'pshot',''),h('div',{class:'tb'},avatarEl({avatar_url:r.avatar_url,display_name:r.display_name,username:r.username},'sm'),h('div',null,h('b',null,roomLabel(r)),h('span',{class:'s'},'@'+r.username+' \u00b7 '+r.visits+' visits'))));};
  /* interests: tap one to show only rooms about it */
  const drawChips=()=>chips.replaceChildren(...[null,...CATS].map(c=>h('button',{class:'chip'+((c||null)===cat?' on':''),onclick:()=>{cat=c;paint();}},c||'All')));
  const paint=()=>{
    drawChips();
    if(!cat){sec.replaceChildren(chips,h('p',{class:'f-hint',style:{padding:'4px 18px'}},'Search for rooms and people, or pick an interest.'));return;}
    const f=feat.filter(ok),t=trend.filter(ok),rows=feed.filter(ok);
    if(!f.length&&!t.length&&!rows.length){sec.replaceChildren(chips,empty(cat?'No '+cat+' rooms yet':'No rooms yet',cat?'Rooms can pick interests in Room settings.':'Check back soon.'));return;}
        const fresh=[...rows].sort((a,b)=>new Date(b.created_at||b.updated_at)-new Date(a.created_at||a.updated_at));
    sec.replaceChildren(...[
      null,
      [h('h2',{class:'sec'},'Rooms'),h('p',{class:'sec-sub'},'Walk into someone\u2019s room and look around.'),chips],
      f.length?[h('h2',{class:'sec'},'Featured rooms'),h('div',{class:'trend'},f.map(tcard))]:null,
      t.length?[h('h2',{class:'sec'},'People\u2019s rooms'),h('div',{class:'trend'},t.map(tcard))]:null,
      rows.length?[h('h2',{class:'sec'},'New rooms'),h('div',{class:'ex-grid',style:{background:'none'}},fresh.map(roomPiece))]:null].flat().filter(Boolean));
  };
  v.append(h('div',{class:'xp-head'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go('#/wall')},icon('back')),h('div',{class:'xp-field'},icon('search'),qi)),h('div',{style:{padding:'0 16px 8px'}},joinCodeRow()),sr,sec);
  const searchRun=async()=>{const q=qv.trim().toLowerCase(),my=++qn;
    if(q.length<2){sr.replaceChildren();sec.style.display='';return;}
    sec.style.display='none';
    const pool=[...feat,...trend,...feed],seenR={},hit=pool.filter(r=>!seenR[r.id||r.username+r.name]&&(seenR[r.id||r.username+r.name]=1)&&([r.name,r.username,r.display_name].join(' ').toLowerCase().includes(q)));
    const [sp,tp]=await Promise.all([Promise.resolve(null),FL.forum!==true?null:OWForum.search(q)]);if(my!==qn)return;
    sr.replaceChildren(...[sp,tp,h('h2',{class:'sec'},hit.length?'Results for \u201c'+qv.trim()+'\u201d':(tp?'No rooms match \u201c':'No rooms match \u201c')+qv.trim()+'\u201d'),hit.length?h('div',{class:'ex-grid',style:{background:'none'}},hit.map(roomPiece)):h('p',{class:'f-hint',style:{padding:'0 18px'}},'Try another word, or pick an interest above.')].filter(Boolean));};
  qi.addEventListener('input',()=>{qv=qi.value;clearTimeout(qt);qt=setTimeout(searchRun,300);});
  setTimeout(()=>{try{qi.focus({preventScroll:true});}catch(e){}},250);
  sec.replaceChildren(spinner());
  try{[feed,trend,feat]=await Promise.all([Store.feed(50,0,WALL_SEED),Store.trending(10).catch(()=>[]),Store.featured().catch(()=>[])]);paint();}catch(e){sec.replaceChildren(empty('Could not load rooms',friendlyError(e)));}
}
const tcard=r=>h('button',{class:'tcard',onclick:()=>go('#/@'+r.username)},OWPrev.node(r,'pshot',''),h('div',{class:'tb'},avatarEl({avatar_url:r.avatar_url,display_name:r.display_name,username:r.username},'sm'),h('div',null,h('b',null,roomLabel(r)),h('span',{class:'s'},'@'+r.username+(+r.people>0?' \u00b7 '+r.people+(+r.people===1?' person':' people')+' in the room':'')))));
async function discoverView(){
  const v=setView(false);drawNav('discover');
  const adHost=h('div',{class:'ad-host'}),arenaHost=h('div',{class:'arena-host'}),commHost=h('div',{class:'dsc-comm'}),mineHost=h('div',{class:'dsc-mine'}),trendHost=h('div',{class:'dsc-trend'});
  v.append(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{class:'brand'},h('b',null,'Rooms')),h('div',{style:{display:'flex',gap:'8px',alignItems:'center'}},h('button',{class:'rbtn dsc-ic','aria-label':'Search rooms',onclick:()=>go('#/explore')},icon('search')),themeButton('dsc-ic'))),
    h('p',{class:'tag'},'Explore community rooms and personal rooms.'),h('div',{class:'dsc-main'},adHost,arenaHost,mineHost,commHost,trendHost)));
  try{OWArena.card().then(c=>{if(c&&arenaHost.isConnected)arenaHost.replaceChildren(c);}).catch(()=>{});}catch(e){}
  if(Auth.user){
    OWCommunity.strip().then(n=>{if(n&&commHost.isConnected)commHost.replaceChildren(n);}).catch(()=>{});
    sb.rpc('community_list',{p_filter:'mine',p_limit:10}).then(r=>{const rows=r.data||[];if(!rows.length||!mineHost.isConnected)return;mineHost.replaceChildren(h('h2',{class:'sec'},'Communities'),h('div',{class:'cm-strip'},rows.map(OWCommunity.card)));}).catch(()=>{});
  }
  Store.trending(10).then(tr=>{if(!tr||!tr.length)return;trendHost.replaceChildren(h('h2',{class:'sec'},'Personal rooms'),h('div',{class:'trend'},tr.map(tcard)),h('button',{class:'btn block',style:{marginTop:'10px'},onclick:()=>go('#/explore')},'Explore all rooms'));}).catch(()=>{});
  App.teardown=()=>{OWAds.stop();};
  OWAds.banner(adHost,null);
}
async function soloView(){
  const v=setView(false);drawNav('discover');const FL=await appFlags();
  const so=FL.sip_paint===false?null:Spaces.soloBlock();
  if(so&&sessionStorage.getItem('ow_pa_go')){setTimeout(()=>{const b=so.querySelector('.ent2-go');if(b)b.click();},300);}
  v.append(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go('#/discover')},icon('back')),h('div',{class:'brand'},h('b',null,'Solo painting'))),themeButton('dsc-ic')),h('p',{class:'tag'},'Just you and a canvas. Your painting is saved as you go.'),h('div',{class:'dsc-main solo-pg'},so||empty('Solo painting is paused','Please check back soon.'))));
}
async function gistView(){
  const v=setView(false);drawNav('discover');const FL=await appFlags();
  const ps=FL.sip_paint===false?null:Spaces.paintSection({solo:false});
  v.append(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go('#/discover')},icon('back')),h('div',{class:'brand'},h('b',null,'Chat and paint'))),themeButton('dsc-ic')),h('p',{class:'tag'},'Host a session or join one to paint with friends.'),h('div',{class:'dsc-main'},ps||empty('Chat and paint is paused','Please check back soon.'))));
}
/* ---------- ME ---------- */
function interestSheet(room,done){
  sheet('Your room interest',(b,close)=>{
    let pick=(room.categories||[])[0]||null;const w=h('div',{class:'chips'});const pc=()=>w.replaceChildren(...CATS.map(c=>h('button',{class:'chip'+(c===pick?' on':''),onclick:()=>{pick=c;pc();}},c+' Room')));pc();
    const save=h('button',{class:'btn coral block',style:{marginTop:'14px'}},'Save');
    save.onclick=()=>guard(save,async()=>{if(!pick){toast('Pick one interest','err');return;}const r=await sb.from('rooms').update({categories:[pick]}).eq('id',room.id);if(r.error)throw r.error;room.categories=[pick];toast('Your room is now a '+pick+' Room','ok');close();done&&done();});
    b.append(h('p',{class:'f-hint',style:{margin:'0 0 10px'}},'Pick the one interest your room is about. It shows on your card on the Wall and in Discover, and you can change it any time.'),w,save);});
}
function updRow(){
  const hint=h('span',{class:'f-hint'},'Checking\u2026'),lab=h('span',{class:'grow'},'App version');let st='unknown';
  const b=h('button',{onclick:()=>{if(st==='current'){toast('You already have the latest version','ok');return;}PWA.refreshNow();}},icon('refresh'),lab,hint);
  PWA.versionInfo().then(i=>{st=i.state;
    if(st==='current'){lab.textContent='You have the latest version';hint.textContent=i.offline?'\u2713 Up to date \u00b7 opens offline':'\u2713 Up to date';b.classList.add('upd-ok');}
    else if(st==='old'){lab.textContent='A new version is available';hint.textContent='Tap to update';}
    else{lab.textContent='Get the latest version';hint.textContent='Reloads the app';}});
  return b;}

/* ---- Settings: suggestions, complaints, password, sign out everywhere ---- */
function settingsSheet(){
  sheet('Settings',(body,close)=>{
    const msg=(kind,title,ph)=>{
      sheet(title,(b,c)=>{
        const t=h('textarea',{maxlength:'2000',rows:'6',placeholder:ph,style:{width:'100%'}});
        b.append(t,h('button',{class:'btn primary',style:{marginTop:'10px',width:'100%'},onclick:e=>guard(e.currentTarget,async()=>{
          const v=t.value.trim();if(v.length<3){toast('Write a little more','err');return;}
          const r=await sb.rpc('feedback_submit',{p_kind:kind,p_body:v});if(r.error){toast(errMsg(r.error),'err');return;}
          toast('Thank you, we got it','ok');c();})},'Send'));
      });
    };
    const pw=()=>sheet('Change password',(b,c)=>{
      const a=h('input',{type:'password',autocomplete:'new-password',placeholder:'New password (6+ characters)'}),
            z=h('input',{type:'password',autocomplete:'new-password',placeholder:'Type it again'});
      b.append(field('New password',a),field('Confirm',z),h('button',{class:'btn primary',style:{marginTop:'10px',width:'100%'},onclick:e=>guard(e.currentTarget,async()=>{
        if(a.value.length<6){toast('Use at least 6 characters','err');return;}
        if(a.value!==z.value){toast('The two do not match','err');return;}
        const r=await sb.auth.updateUser({password:a.value});if(r.error){toast(errMsg(r.error),'err');return;}
        toast('Password changed','ok');c();})},'Save password'));
    });
    const del=()=>sheet('Delete my account',async(b,c)=>{
      let bal=0;try{const r=await sb.rpc('wallet_balance');bal=Number(r.data)||0;}catch(e){}
      const t=h('input',{type:'text',autocomplete:'off',autocapitalize:'characters',placeholder:'Type DELETE'});
      b.append(h('p',{class:'pl-p'},'This permanently deletes your account, your room, your pictures and artworks, your messages and your spaces. It cannot be undone.'),
        bal>0?h('p',{class:'pl-p',style:{color:'#b3261e'}},'Your wallet still has \u20a6'+Math.round(bal/100).toLocaleString('en-NG')+'. It cannot be withdrawn and will be lost.'):null,
        field('To confirm, type DELETE',t),
        h('button',{class:'btn danger block',style:{marginTop:'10px'},onclick:e=>guard(e.currentTarget,async()=>{
          if(t.value.trim()!=='DELETE'){toast('Type DELETE to confirm','err');return;}
          let r;try{r=await sb.functions.invoke('delete-account',{body:{confirm:'DELETE'}});}catch(x){r={error:x};}
          let d=r.data;if(r.error&&r.error.context&&r.error.context.json){try{d=await r.error.context.json();}catch(x){}}
          if(!d||!d.ok){toast((d&&d.error)||'We could not delete your account. Try again.','err');return;}
          c();try{await Auth.signOut();OWTv.stopMusic();}catch(x){}
          try{localStorage.clear();sessionStorage.clear();}catch(x){}
          toast('Your account has been deleted','ok');go('#/wall');})},'Delete my account forever'),
        h('button',{class:'btn ghost block',onclick:c},'Keep my account'));
    });
    body.append(h('div',{class:'list'},
      (()=>{const lab=h('span',{class:'grow'},'Appearance: '+(Theme.get()==='dark'?'Dark':'Light'));return h('button',{onclick:()=>{const t=Theme.toggle();lab.textContent='Appearance: '+(t==='dark'?'Dark':'Light');}},icon('sliders'),lab);})(),
      h('button',{onclick:()=>msg('suggestion','Suggestion','What would make OpenWalls better?')},icon('sliders'),h('span',{class:'grow'},'Suggestions')),
      h('button',{onclick:()=>msg('complaint','Complaint','Tell us what went wrong')},icon('lock'),h('span',{class:'grow'},'Complaint')),
      h('button',{onclick:()=>OWMod.blockedSheet()},icon('lock'),h('span',{class:'grow'},'Blocked people')),
      Auth.isAdmin?h('button',{onclick:()=>OWMod.adminSheet()},icon('lock'),h('span',{class:'grow'},'Reports (admin)')):null,
      h('button',{onclick:pw},icon('lock'),h('span',{class:'grow'},'Change password')),
      h('button',{onclick:del},icon('lock'),h('span',{class:'grow'},'Delete my account')),
      h('button',{onclick:async()=>{if(!await confirmBox('Log out of all devices?','You will be signed out here and on every other phone or computer.','Log out everywhere',true))return;
        try{await sb.auth.signOut({scope:'global'});}catch(e){}
        try{await Auth.signOut();OWTv.stopMusic();}catch(e){}close();toast('Signed out everywhere');go('#/wall');}},icon('lock'),h('span',{class:'grow'},'Log out of all devices'))));
  });
}
function artworksHub(){
  sheet('Artworks',(body,close)=>{
    const row=(ic,t,sub,fn)=>h('button',{onclick:()=>{close();setTimeout(fn,200);}},icon(ic),h('span',{class:'grow'},h('b',null,t),h('span',{style:{display:'block',fontSize:'12.5px',opacity:.7}},sub)));
    body.append(h('div',{class:'list'},
      row('palette','My artworks','Paintings from Chat and paint',()=>OWPaint.myArtworks()),
      row('frame','My portraits','Photos turned into portraits',()=>OWPortrait.mine('portraits')),
      row('brush','Photo artworks','Your photos painted in Afrocentric Retro-Pop style',()=>OWPortrait.mine('photo'))));
  });
}
async function meView(){
  const v=setView(false);drawNav('me');
  if(!Auth.user){v.append(h('div',{class:'pg-head'},h('div',{class:'brand'},logoEl(38),h('b',null,'OpenWalls'))),empty('Your room is waiting','Sign in to build your room and share it with everyone.',h('div',{style:{display:'flex',gap:'8px',justifyContent:'center'}},h('button',{class:'btn coral',onclick:()=>authSheet('signup')},'Create account'),h('button',{class:'btn',onclick:()=>authSheet('signin')},'Sign in'))));return;}
  v.append(spinner());if(!Auth.profile){try{await Auth._load(Auth.user);}catch(e){}}
  const p=Auth.profile||{};
  let mine=null,cn={followers:0,following:0};try{[mine,cn]=await Promise.all([Store.mine(),Store.counts(Auth.user.id)]);}catch(e){console.warn(e);}
  const room=mine&&mine.room,prev=room&&Store.previewUrl(room.theme,room.updated_at);
  v.replaceChildren(h('div',{class:'pg-head'},h('div',{class:'brand'},h('button',{class:'ap-menu','aria-label':'Menu',style:{marginRight:'8px'},onclick:()=>OWHome.openMenu()},icon('menu')),h('b',null,'Profile'))),
    h('div',{class:'me-card'},avatarEl(p,'lg'),h('h3',null,'@'+(p.username||'you')),h('div',{class:'un'},'@'+(p.username||'')),p.bio?h('p',null,p.bio):null,h('div',{class:'counts'},h('button',{onclick:()=>followSheet(Auth.user.id,'followers')},h('b',null,cn.followers),h('span',null,'followers')),h('button',{onclick:()=>followSheet(Auth.user.id,'following')},h('b',null,cn.following),h('span',null,'following')),h('div',null,h('b',null,room?room.visits:0),h('span',null,'room visits'))),h('button',{class:'btn small',onclick:editProfileSheet},'Edit profile')),
    h('div',{class:'roomcard'},room?OWPrev.node(Object.assign({},room,{id:room.id}),'pshot','Your room'):h('div',{class:'pshot ph'},'Your room is not built yet'),
      activeSpaces(Auth.user.id),h('div',{class:'row'},h('button',{class:'btn coral',onclick:()=>go('#/edit')},room?'Edit room':'Build my open room'),room?h('button',{class:'btn light',onclick:()=>go('#/@'+p.username)},'View'):null,room?h('button',{class:'btn light',onclick:()=>shareRoom(p.username,room.name,room.visibility)},'Share'):null)),
    h('div',{class:'list'},
      h('button',{onclick:()=>{App.avBack='#/me';go('#/avatar');}},icon('body'),h('span',{class:'grow'},'My avatar')),room?h('button',{onclick:()=>roomSettings(room,()=>meView())},icon('sliders'),h('span',{class:'grow'},'Room settings')):null,
      PWA.canInstall()?h('button',{onclick:()=>PWA.install()},icon('download'),h('span',{class:'grow'},'Install OpenWalls')):null,
      updRow(),
      h('button',{onclick:()=>artworksHub()},icon('cam'),h('span',{class:'grow'},'My artworks and portraits')),
      h('button',{onclick:()=>sheet('Lists and topics',b=>{b.append(OWFeed.mine());})},icon('list'),h('span',{class:'grow'},'Lists and topics')),
      Auth.isAdmin?h('button',{onclick:()=>{location.href='admin.html';}},icon('lock'),h('span',{class:'grow'},'Admin')):null,
    null));
}
function followSheet(uid,kind){
  sheet(kind==='followers'?'Followers':'Following',(body,close)=>{
    body.append(spinner());
    Store.followList(uid,kind).then(xs=>{body.replaceChildren(xs.length?h('div',{class:'list',style:{margin:0}},xs.map(u=>h('button',{onclick:()=>{close();go('#/@'+u.username);}},avatarEl(u,'sm'),h('span',{class:'grow'},h('b',null,'@'+(u.username||u.display_name)),h('div',{class:'f-hint'},'@'+u.username))))):empty(kind==='followers'?'No followers yet':'Not following anyone yet',''));}).catch(e=>body.replaceChildren(empty('Could not load',friendlyError(e))));
  });
}
function activeSpaces(uid,close){
  const box=h('div',{class:'list',style:{margin:'12px 0 0',display:'none'}});
  sb.rpc('ow_user_spaces',{p_user:uid}).then(r=>{const xs=(r.data||[]);if(!xs.length)return;box.style.display='';
    box.replaceChildren(h('div',{class:'f-label',style:{padding:'0 4px 6px'}},'Active spaces'),...xs.map(x=>h('button',{onclick:()=>{close&&close();go('#/space/'+x.id);}},icon(x.visibility==='private'?'lock':'mic'),h('span',{class:'grow'},x.title,h('small',{style:{display:'block',opacity:.65,fontWeight:600,fontSize:'11px'}},(x.solo?'Solo':x.visibility==='private'?'Private':'Public')+' · '+(x.category==='sipandpaint'?'Chat and paint':'Space'))),h('b',null,x.status==='live'?'Live now':'Soon'))));}).catch(()=>{});
  return box;
}
function photoSheet(R,name,hasMe){
  sheet('Take a photo',(body,close)=>{
    let withMe=hasMe,url='';const img=h('img',{style:{width:'100%',borderRadius:'12px',display:'block'},alt:'Photo preview'});
    const snap=()=>{try{url=R.photo(withMe);img.src=url;}catch(e){toast('Could not take the photo','err');}};
    const seg=h('div',{class:'seg'});
    const ps=()=>seg.replaceChildren(h('button',{class:withMe?'on':'',onclick:()=>{withMe=true;ps();snap();}},'With me'),h('button',{class:withMe?'':'on',onclick:()=>{withMe=false;ps();snap();}},'Room only'));
    if(hasMe)ps();
    const fname='openwalls-'+(name||'room').replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.png';
    const blob=()=>fetch(url).then(r=>r.blob());
    body.append(img,hasMe?h('div',{class:'field',style:{marginTop:'10px'}},seg):null,
      h('button',{class:'btn coral block',style:{marginTop:'10px'},onclick:()=>{const a=h('a',{href:url,download:fname});document.body.append(a);a.click();a.remove();toast('Photo saved','ok');}},'Save photo'),
      navigator.canShare?h('button',{class:'btn block',style:{marginTop:'8px'},onclick:async()=>{try{const f=new File([await blob()],fname,{type:'image/png'});if(navigator.canShare({files:[f]}))await navigator.share({files:[f],title:name||'OpenWalls'});else toast('Sharing images is not supported here');}catch(e){}}},'Share'):null);
    snap();
  });
}
function ownerSheet(o,cn){
  sheet('@'+o.username,(body,close)=>{
    body.append(h('div',{style:{textAlign:'center'}},h('div',{style:{display:'flex',justifyContent:'center'}},avatarEl(o,'lg')),h('h3',{style:{margin:'10px 0 2px',font:'800 22px var(--disp)'}},('@'+o.username)),o.display_name?h('div',{class:'muted'},'@'+o.username):null,o.bio?h('p',null,o.bio):null,
      h('div',{class:'counts'},h('button',{onclick:()=>{close();followSheet(o.id,'followers');}},h('b',null,cn.followers),h('span',null,'followers')),h('button',{onclick:()=>{close();followSheet(o.id,'following');}},h('b',null,cn.following),h('span',null,'following')))),activeSpaces(o.id,close));
  });
}

/* join a private room with a code the owner shared */
function joinCodeRow(){
  const inp=h('input',{type:'text',class:'code-in',maxlength:'24',placeholder:'Private room code',autocapitalize:'none',autocomplete:'off','aria-label':'Private room code',style:{}});
  const go2=h('button',{class:'btn coral'},'Join');
  const run=()=>guard(go2,async()=>{const c=inp.value.trim().toLowerCase();if(c.length<6){toast('Enter the full code','err');return;}if(!needAuth('Sign in to join a private room'))return;
    let u=null;try{u=await Store.roomByCode(c);}catch(e){toast(friendlyError(e),'err');return;}
    if(!u){toast('That code did not match a private room','err');return;}go('#/@'+u+'/'+encodeURIComponent(c));});
  go2.onclick=run;inp.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
  return h('div',{class:'code-row'},inp,go2);
}

/* the owner's invite code: show it, copy it, share the link, or make a new one */
function inviteField(room){
  const codeEl=h('div',{style:{font:'800 24px/1.1 ui-monospace,Menlo,monospace',letterSpacing:'.12em',padding:'12px 14px',borderRadius:'12px',background:'rgba(108,75,255,.1)',textAlign:'center',userSelect:'all',wordBreak:'break-all'}},'…');
  let code='';const isPriv=()=>(room.visibility||'public')==='private';
  const load=async(reset)=>{codeEl.style.fontSize='24px';
    for(let k=0;k<3;k++){try{code=await Store.inviteCode(!!reset);codeEl.textContent=code;return code;}catch(e){const m=String((e&&e.message)||'');if(/no room/i.test(m))break;await new Promise(r=>setTimeout(r,700));}}
    code='';codeEl.style.fontSize='15px';codeEl.textContent=room.id?'Could not load the code. Tap to try again':'Save your room once, then your code appears here';return '';};
  codeEl.onclick=()=>{if(!code)load(false);};load(false);
  const need=()=>{if(!isPriv())toast('The code works once the room is saved as Private','ok');return false;};
  return h('div',{class:'field'},h('span',{class:'f-label'},'Private room code'),codeEl,
    h('p',{class:'f-hint',style:{margin:'6px 0'}},'Share this code. People enter it under Discover > "Have a private room code?" to join your private room. Anyone with it can come in, so send it only to people you trust.'),
    h('div',{class:'row',style:{gap:'8px',flexWrap:'wrap'}},
      h('button',{class:'btn',onclick:async()=>{need();if(!code)await load(false);if(!code){toast('Could not load the code. Check your connection','err');return;}if(await copyText(code))toast('Code copied','ok');else dialog({title:'Your room code',body:code});}},'Copy code'),
      h('button',{class:'btn',onclick:()=>{if(need())return;shareRoom(Auth.profile.username,room.name,'private');}},'Share link'),
      h('button',{class:'btn light',onclick:async()=>{if(need())return;if(!(await confirmBox('Make a new code?','The old code and links stop working. People already inside can stay until they leave.','New code')))return;await load(true);toast('New code ready. The old one no longer works','ok');}},'New code')));
}
async function shareRoom(username,name,vis){
  let url=roomUrl(username);
  if(vis==='private'){try{url+='/'+await Store.inviteCode();}catch(e){toast('Could not make the invite link','err');return;}}
  const gal=String(username).toLowerCase()==='openwalls',mine=Auth.user&&Auth.profile&&Auth.profile.username===username;
  const ttl=gal?'The OpenWalls Gallery':(name||'An open room on OpenWalls'),txt=gal?'Walk the OpenWalls Gallery: Nigerian and African art, instruments you can play and objects to inspect in 3D.':vis==='private'?'Join my private room on OpenWalls with this link.':mine?'Come and see my open room on OpenWalls':'Have a look at this open room on OpenWalls';
  if(navigator.share){try{await navigator.share({title:ttl,text:txt,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  if(await copyText(url))toast('Room link copied','ok');else dialog({title:'Your room link',body:url});
}
/* choose paintings (from My artworks) to feature on the room card; at most 2 */
function featPicker(current,done){
  sheet('Choose paintings',async(body,close)=>{
    body.append(spinner());
    let r;try{r=await sb.from('paint_artworks').select('id,image_path,title').eq('user_id',Auth.user.id).order('created_at',{ascending:false}).limit(60);}catch(e){r={error:e};}
    if(r.error||!(r.data||[]).length){body.replaceChildren(empty('No paintings yet','Finish a Chat and paint painting and save it, then choose it here.'));return;}
    const sel=[...current];const g=h('div',{class:'pt-gg'}),cnt=h('p',{class:'f-hint',style:{margin:'0 0 8px'}});
    const paint=()=>{cnt.textContent=sel.length+' of 2 chosen';g.replaceChildren(...r.data.map(a=>{const on=sel.indexOf(a.image_path)>=0;return h('button',{class:'pt-gc ft-pick'+(on?' on':''),style:{padding:0},'aria-label':a.title||'Painting',onclick:()=>{const k=sel.indexOf(a.image_path);if(k>=0)sel.splice(k,1);else if(sel.length>=2){toast('You can pick up to 2','err');return;}else sel.push(a.image_path);paint();}},h('img',{src:publicUrl('room-images',a.image_path),alt:'',loading:'lazy'}),on?h('i',{class:'ft-n'},String(sel.indexOf(a.image_path)+1)):null);}));};paint();
    body.replaceChildren(cnt,g,h('button',{class:'btn primary block',style:{marginTop:'12px'},onclick:()=>{close();done(sel);}},'Done'));
  });
}
function roomSettings(room,done){
  sheet('Room settings',(body,close)=>{
    const nm=h('input',{type:'text',maxlength:'60',value:room.name||''});
    let vis=room.visibility==='private'?'private':'public';const vw=h('div',{class:'seg'});
    const pv=()=>vw.replaceChildren(...[['public','Public','Anyone can visit and see it on Discover'],['private','Private','Only you and people with your room code or link can enter. Hidden from Discover and the Wall']].map(([k,l,n])=>h('button',{class:k===vis?'on':'',onclick:()=>{vis=k;pv();}},h('b',null,l),h('span',null,n))));pv();
    const hide=Object.assign({},room.theme&&room.theme.hide);
    const ds=h('textarea',{maxlength:'120',rows:'2',placeholder:'A line about your room, shown on your card',value:''});ds.value=(room.theme&&room.theme.desc)||'';
    let pickCat=(room.categories||[])[0]||null;const cw=h('div',{class:'chips'});const pcat=()=>cw.replaceChildren(...CATS.map(c=>h('button',{type:'button',class:'chip'+(c===pickCat?' on':''),onclick:()=>{pickCat=pickCat===c?null:c;pcat();}},c)));pcat();
    const save=h('button',{class:'btn primary block',style:{marginTop:'14px'},onclick:()=>guard(save,async()=>{room.name=nm.value.trim()||'Open room';room.visibility=vis;room.categories=pickCat?[pickCat]:[];room.theme=Object.assign({},room.theme,{hide});{const dd=ds.value.trim().slice(0,120);if(dd)room.theme.desc=dd;else delete room.theme.desc;}delete room.theme.featured;await Store.saveRoom(room);toast('Saved','ok');close();done&&done();})},'Save');
    body.append(field('Room name',nm),field('Description',ds,'Shown on your room card in Discover and on the Wall.'),h('div',{class:'field'},h('span',{class:'f-label'},'Interest'),cw,h('p',{class:'f-hint',style:{margin:'6px 0 0'}},'Pick the one interest your room is about. People can filter rooms by it.')),h('div',{class:'field'},h('span',{class:'f-label'},'Who can visit'),vw),room.id?inviteField(room):null,save);
  });
}

/* ---------- starter room: an improved Lagos living room ---------- */
function starterRoom(){
  const S=OW.SIZES.large,kx=S.w/6,kz=S.d/5.4;
  const room={name:'Open room',size:'large',width:S.w,depth:S.d,height:S.h,theme:{key:'lagos',hide:{window:true}},categories:[],visibility:'public'};
  const f=(type,x,z,rot,extra)=>Object.assign({id:uuid(),kind:'furniture',type,x:x*kx,y:0,z:z*kz,rot:rot||0,scale:1,color:null,z_index:0,props:{}},extra||{});
  const d=(type,wall,x,y,extra)=>{const dd=OW.decor(type);return Object.assign({id:uuid(),kind:'decor',type,wall,x:x*(wall==='left'||wall==='right'?kz:kx),y,z:0,rot:0,scale:1,width:dd.w,height:dd.h,frame:dd.frame||null,color:null,z_index:0,props:{}},extra||{});};
  const items=[f('rug_persian',0,-.5),f('sofa',0,-2.15),f('coffee_table',0,-.6),f('bookshelf',-2.8,-1.2,Math.PI/2),f('plant',2.5,-2.2),f('floor_lamp',-2.5,-2.3),f('tv_stand',2.75,-.4,-Math.PI/2),f('tv',2.75,-.4,-Math.PI/2),
    d('wall_clock','back',-1.15,2.3,{z_index:5}),d('neon','left',-.4,1.9,{title:'OPEN WALLS',z_index:6})];
  return{room,items};
}

/* every account gets a room of its own the first time it signs in (it only reaches the Wall once a picture is hung) */
let ensuring=false;
async function ensureRoom(){if(ensuring||!Auth.user||Auth.guest||needsSetup())return;ensuring=true;try{const m=await Store.mine();if(!m){const st=starterRoom();await Store.createRoom(st.room,st.items);if(App.route==='me')route();}}catch(e){console.warn('ensureRoom',e);}ensuring=false;}
/* ---------- first-time setup: username (never generated), then avatar ---------- */
let onboarding=false;
const needsSetup=()=>!!(Auth.user&&!Auth.guest&&Auth.profile&&(!Auth.profile.username||/^lukks_/.test(Auth.profile.username)));
function setupSheet(done){
  sheet('Set up your profile',(body,close)=>{
    const p=Auth.profile||{};
    const dn=h('input',{type:'text',maxlength:'60',value:p.display_name||'',placeholder:'Your name'}),un=h('input',{type:'text',maxlength:'24',autocapitalize:'none',placeholder:'username',value:/^lukks_/.test(p.username||'')?'':(p.username||'')});
    const hint=h('span',{class:'f-hint'},'3 to 24 letters, numbers or underscores. This is what everyone sees.'),err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}});let t;
    un.addEventListener('input',()=>{un.value=slugify(un.value);clearTimeout(t);if(un.value.length<3){hint.textContent='3 to 24 letters, numbers or underscores. This is what everyone sees.';return;}t=setTimeout(async()=>{const r=await sb.rpc('username_available',{p_username:un.value});hint.textContent=r.error?'':(r.data?'\u2713 Available':'Already taken');},350);});
    const go1=h('button',{class:'btn primary block',onclick:()=>guard(go1,async()=>{err.textContent='';if(un.value.length<3){err.textContent='Choose a username (3+ characters).';return;}
      const r=await Auth.saveProfile({display_name:dn.value.trim()||null,username:un.value});if(r.error){err.textContent=/duplicate|unique/i.test(r.error.message||'')?'That username is taken.':(r.error.message||'Could not save.');return;}close();done&&done();})},'Continue');
    body.append(h('p',{class:'tag',style:{marginBottom:'12px'}},'Choose your username. Making an avatar comes next, and it is optional.'),field('Name',dn),h('label',{class:'field'},h('span',{class:'f-label'},'Username'),un,hint),err,go1);
  });
}
async function onboard(){
  if(onboarding||!Auth.user||Auth.guest||!Auth.profile)return;onboarding=true;
  try{
    const avatarStep=async()=>{await ensureRoom();return;const cfg=await Store.loadAvatar();if(cfg)return;
      /* an avatar is optional: ask once, never force it. They can make one later from Profile, or when they first want to walk in a room. */
      let skipped=false;try{skipped=!!localStorage.getItem('ow_av_skip_'+Auth.user.id);}catch(e){}if(skipped)return;
      sheet('Want an avatar?',(body,close)=>{
        const later=()=>{try{localStorage.setItem('ow_av_skip_'+Auth.user.id,'1');}catch(e){}close();};
        body.append(h('p',{class:'tag',style:{marginBottom:'14px'}},'An avatar lets you walk around rooms and sit with others. It is optional. You can browse, join and chat without one, and make one any time from Profile.'),
          h('button',{class:'btn primary block',onclick:()=>{later();App.avBack='#/discover';chooseAvatar();}},'Create my avatar'),
          h('button',{class:'btn ghost block',style:{marginTop:'8px'},onclick:later},'Skip for now'));
      });};
    if(needsSetup())setupSheet(()=>{onboarding=false;avatarStep();});else{await avatarStep();onboarding=false;}
  }catch(e){onboarding=false;}
}
/* ---------- ROOM EDITOR ---------- */
const TPL_FOR={football:'football',anime:'anime',music:'music',movie:'movies',art:'art',gaming:'gaming',book:'books'};
const NEEDS={watch_together:'tv',watch_recaps:'tv',match_highlights:'tv',listening_party:'speaker',gist_paint:'easel'};
function communityStart(R,CM,room,saved){
  sheet('Start your room',(body,close)=>{
    body.append(h('p',{class:'f-hint',style:{margin:'0 0 12px'}},'Pick a starting look. It is only a starting point: move, remove or add anything afterwards.'));
    const apply=key=>{close();let ok=false;if(key)ok=R.applyTemplate(key);
      /* make sure the room has what its activities need: a TV for videos, a speaker for music, a stand for talking, a paint table */
      try{const have=new Set((R.items||[]).map(i=>i.type));
        [...(CM.activity_keys||[]),...(CM.activity_types||[])].forEach(k=>{const t=NEEDS[k];if(t&&!have.has(t)){have.add(t);R.addFurniture(t);}});}catch(e){}
      saved&&saved();toast(ok?'Room furnished. Make it yours.':'Empty room ready. Add furniture from the dock.','ok');};
    const grid=h('div',{class:'tpl-grid'},...OW.TEMPLATES.map(t=>h('button',{class:'tpl-card'+(TPL_FOR[CM.template]===t.key?' on':''),onclick:()=>apply(t.key)},h('b',null,t.tag),h('span',null,t.name))));
    body.append(grid,h('button',{class:'btn block',style:{marginTop:'12px'},onclick:()=>apply(null)},'Start empty'));
  });
}
async function editorView(cslug){
  if(!Auth.user){go('#/me');authSheet('signin','Sign in to edit your room');return;}
  const v=setView(true);const host=h('div',{class:'room'});v.append(host);
  if(!OWRoom.supported()){host.append(empty('3D is not available on this device','Try another browser or device to build your room.',h('button',{class:'btn',onclick:()=>go('#/me')},'Back')));return;}
  host.append(spinner('Opening your room…'));
  /* cslug: building the 3D room of a community instead of your own room */
  let CM=null;const backTo=cslug?'#/c/'+cslug:'#/me';
  let data;try{
    if(cslug){let g=await Store.communityRoom(cslug);if(!g||!(g.is_me||g.can_build))throw new Error('Only the owner or a moderator can build this room');
      if(!g.room){await Store.communityRoomEnsure(g.community.id);g=await Store.communityRoom(cslug);}
      CM=g.community;data={room:g.room,items:g.items||[]};}
    else data=await Store.mine();
  }catch(e){host.replaceChildren(empty('Could not open your room',friendlyError(e),h('button',{class:'btn',onclick:()=>go(backTo)},'Back')));return;}
  let fresh=false;if(!data){const st=starterRoom();data={room:st.room,items:st.items};fresh=true;}
  host.replaceChildren();
  let room=data.room,dirty=fresh,saving=false,savedIds=new Set(fresh?[]:data.items.map(i=>i.id)),timer=0,panel=null,statusEl=h('span',{class:'save'},fresh?'Not saved yet':'Saved'),titleEl=h('b',null,room.name||'Open room');
  const R=new OWRoom(host,{edit:true,onHistory:()=>{try{hist();}catch(e){}},onSelect:it=>showPanel(it),onChange:()=>{dirty=true;statusEl.textContent='Unsaved changes';clearTimeout(timer);timer=setTimeout(()=>save(),2200);}});
  window.__room=R;
  R.load(room,data.items);
  /* brand-new accounts only: offer the interest rooms the first time they open their room (they can cancel and build their own) */
  try{const uid=Auth.user.id,seen=CM||localStorage.getItem('ow_intro_'+uid)||(room.theme&&room.theme.intro),isNew=Auth.user.created_at&&Auth.user.created_at>='2026-12-08';
    if(isNew&&!seen&&(fresh||data.items.length<=14))setTimeout(()=>{const mark=()=>{try{localStorage.setItem('ow_intro_'+uid,'1');}catch(e){}R.room.theme=Object.assign({},R.room.theme,{intro:1});};
      sheet('What is your room about?',(body,close)=>{
        body.append(h('p',{class:'f-hint',style:{margin:'0 0 12px'}},'Pick an interest and we will furnish your room for it. You can change anything afterwards, or skip this and build it your own way.'));
        const pick=t=>{mark();close();if(R.applyTemplate(t.key)){room.categories=[t.tag];R.room.categories=[t.tag];toast(t.name+' is ready. Add, move or remove anything.','ok');}};
        const grid=h('div',{class:'tpl-grid'},...OW.TEMPLATES.map(t=>t.key==='art'?null:h('button',{class:'tpl-card',onclick:()=>pick(t)},h('b',null,t.tag),h('span',null,t.name))).filter(Boolean));
        const artT=OW.TEMPLATES.find(t=>t.key==='art');
        const artCard=h('button',{class:'tpl-card tpl-art',onclick:()=>{mark();close();R.applyTemplate('art');room.categories=['Art'];R.room.categories=['Art'];
          sheet('Make your art wall',(b2,c2)=>{b2.append(h('p',{class:'f-hint',style:{margin:'0 0 12px'}},'Your art room is ready. Put your own work on the wall:'),
            h('button',{class:'btn block',onclick:()=>{c2();posterUpload();}},icon('image'),'Upload a poster'),
            h('button',{class:'btn ghost block',style:{marginTop:'8px'},onclick:()=>{c2();(async()=>{try{await save();}catch(e){}go('#/discover');setTimeout(()=>{const b=document.querySelector('.dt.solo');if(b)b.click();},900);})();}},icon('brush'),'Paint one in Solo painting'),
            h('p',{class:'f-hint',style:{margin:'12px 0 0'}},'Tip: add a Speaker from Music items to play music in your room, and a TV from Technology to show videos.'),
            h('button',{class:'btn ghost block',style:{marginTop:'6px'},onclick:c2},'Not now'));});}},h('b',null,'Art'),h('span',null,'Poster or Solo painting'));
        
        grid.append(artCard);body.append(grid,h('button',{class:'btn block',style:{marginTop:'12px'},onclick:()=>{mark();close();R.changed&&R.changed();}},'Skip, I will build my own'));
      });},900);}catch(e){console.warn(e);}
  try{const raw=localStorage.getItem('ow_pending_deco');if(raw){localStorage.removeItem('ow_pending_deco');const pd=JSON.parse(raw);
    if(pd&&pd.path&&Date.now()-pd.at<10*60*1000){const asp=pd.asp||.8,hh=+Math.sqrt(.63/asp).toFixed(3),w=+(hh*asp).toFixed(3);
      setTimeout(()=>{try{R.addDecor('artwork',{image_path:pd.path,width:w,height:hh,props:{art:true}});toast('Artwork added to your wall');}catch(e){toast('Could not add the artwork','err');}},700);}}}catch(e){}
  let previewTimer=0,stale=!room.theme||!room.theme.preview;
  async function persist(rm,items,withPreview,ui){
    const say=t=>{if(ui)statusEl.textContent=t;};
    try{
      if(!rm.id){const r=await Store.createRoom(rm,items);Object.assign(rm,r);if(R&&R.room)R.room.id=rm.id;room.id=rm.id;}
      else{if(rm.theme&&rm.theme.pvv)rm.theme=Object.assign({},rm.theme,{pvv:0});const ids=new Set(items.map(i=>i.id));const removed=[...savedIds].filter(i=>!ids.has(i));await Store.saveRoom(rm);await Store.saveItems(rm.id,items,removed);}
      savedIds=new Set(items.map(i=>i.id));
      if(withPreview&&items.length){say('Saving preview…');try{const url=await OWRoom.preview(rm,items,360,450);const path=await Store.uploadPreview(url);rm.theme=Object.assign({},rm.theme,{preview:path,pv:Date.now(),pvv:7});if(R&&R.alive)R.room.theme=rm.theme;room.theme=rm.theme;await Store.saveRoom(rm);stale=false;}catch(e){console.warn('preview',e);}}
      say('Saved');if(!ui){try{if(/^#\/(me|wall)?$/.test(location.hash||''))route();}catch(e){}}return true;
    }catch(e){console.error(e);say('Could not save');if(ui)toast(friendlyError(e),'err');return false;}
  }
  async function save(withPreview){
    clearTimeout(timer);if(saving){timer=setTimeout(()=>save(withPreview),800);return;}
    if(!dirty&&!withPreview)return;saving=true;statusEl.textContent='Saving…';
    room=Object.assign(room,R.room);const ok=await persist(room,R.items.map(i=>({...i})),withPreview,true);if(ok){dirty=false;if(!withPreview){stale=true;clearTimeout(previewTimer);previewTimer=setTimeout(()=>{if(R.alive&&!dirty)save(true);},12000);}}else dirty=true;
    saving=false;
  }
  const finish=async()=>{statusEl.textContent='Saving…';await save(true);go(backTo);};
  const onHide=()=>{if(document.visibilityState==='hidden'&&dirty)save();};document.addEventListener('visibilitychange',onHide);
  App.teardown=()=>{clearTimeout(timer);clearTimeout(previewTimer);document.removeEventListener('visibilitychange',onHide);clearInterval(loadIv);
    /* leaving any other way (browser back, a nav tab): still save the latest room and refresh its preview */
    const rm=Object.assign(room,R.room),items=R.items.map(i=>({...i})),need=dirty||stale;R.destroy();window.__room=null;if(need&&room.id!==undefined)persist(rm,items,true,false);else if(need)persist(rm,items,true,false);};
  /* a brand-new community room: start from a template (a starting point only, everything stays editable) */
  if(CM&&!data.items.length)setTimeout(()=>communityStart(R,CM,room,()=>{dirty=true;save();}),500);
  /* loading bar while pictures arrive */
  const lb=h('div',{class:'loadbar'},h('i'));host.append(lb);let loadIv=setInterval(()=>{lb.classList.toggle('on',R.loading>0);},250);
  const undoB=h('button',{class:'rbtn','aria-label':'Undo',onclick:()=>R.undo()},icon('undo')),redoB=h('button',{class:'rbtn','aria-label':'Redo',onclick:()=>R.redo()},icon('redo'));
  host.append(h('div',{class:'rtop'},h('button',{class:'rbtn','aria-label':'Back',onclick:finish},icon('back')),h('div',{class:'rtitle'},titleEl,statusEl),
    undoB,redoB,h('button',{class:'rbtn','aria-label':'Reset camera',onclick:()=>R.resetCamera()},icon('reset')),(!cslug&&Auth.user&&Auth.profile)?h('button',{class:'rbtn','aria-label':'Activities in this room',onclick:()=>OWActivity.personalSheet({id:Auth.user.id,username:Auth.profile.username},true)},icon('sparkle')):null,h('button',{class:'rbtn dark',onclick:finish},'Done')));
  const hist=()=>{undoB.disabled=!R.canUndo();redoB.disabled=!R.canRedo();};hist();
  const tabs={};let active=null;
  const dock=h('div',{class:'dock'},h('div',{class:'bar'},
    ...[['furn','Furniture','sofa',()=>catalogue('living')],['wall','Wall','frame',()=>wallSheet()],['room','Room','house',()=>roomSheet()],['share','Share','share',async()=>{await save();if(!room.id){toast('Save your room first','err');return;}shareRoom(Auth.profile.username,room.name,room.visibility);}]].map(([k,l,ic,fn])=>h('button',{class:'dk',onclick:fn},icon(ic),h('span',null,l)))));
  host.append(dock,h('div',{class:'hint'},'Drag to look around · pinch to zoom · tap an item to edit'));
  setTimeout(()=>{const x=host.querySelector('.hint');x&&x.remove();},6000);
  /* ----- catalogue ----- */
  function addDeco(def,extra){return R.addDecor(def.id,extra);}
  async function addFromCatalogue(def,close){
    if(!def.deco){close();R.addFurniture(def.id);return;}
    if(def.img){close();paintingPicker();return;}
    if(false){const f=await pickFile('image/jpeg,image/png,image/webp');if(!f)return;
      await guard(null,async()=>{toast('Uploading…');const up=await Store.uploadPicture(f);const asp=up.width/up.height;let w=def.w,hh=def.h;if(def.id!=='album'){const area=def.w*def.h;hh=Math.sqrt(area/asp);w=hh*asp;}else{hh=w=def.w;}
        close();R.addDecor(def.id,{image_path:up.path,width:+w.toFixed(3),height:+hh.toFixed(3)});});return;}
    close();R.addDecor(def.id);
  }
  /* only paintings made in Chat and paint can hang on a wall */
  /* posters: upload any picture from the phone and hang it as a poster (or swap the picture on one already hung) */
  async function posterUpload(swapId,type){
    const f=await pickPhoto({title:'Use this image as a poster?',text:'It will be shown on your wall to everyone who visits your room.',ok:'Use it'});if(!f)return;
    await guard(null,async()=>{toast('Uploading\u2026');const up=await Store.uploadPicture(f,{alpha:true});const asp=(up.width/up.height)||.7,hh=+Math.sqrt(.54/asp).toFixed(3),w=+(hh*asp).toFixed(3);
      if(swapId)R.update(swapId,{image_path:up.path,width:w,height:hh,props:Object.assign({},(R.get(swapId)||{}).props,{art:true,adj:undefined,alpha:up.alpha||undefined})});
      else R.addDecor(type||'poster',{image_path:up.path,width:w,height:hh,props:up.alpha?{art:true,alpha:true}:{art:true}});
      toast('Poster added. Drag it where you want it.','ok');});
  }
  function paintingPicker(swapId){
    sheet(swapId?'Choose another painting':'Hang a painting',async(body,close)=>{
      body.append(spinner());
      let r;try{r=await sb.from('paint_artworks').select('id,image_path,title,space_title,created_at').eq('user_id',Auth.user.id).order('created_at',{ascending:false}).limit(60);}catch(e){r={error:e};}
      if(r.error||!(r.data||[]).length){body.replaceChildren(empty('No paintings yet','Join a Chat and paint session, finish a painting and save it. Then you can hang it here.'),h('button',{class:'btn coral block',style:{marginTop:'12px'},onclick:()=>{close();go('#/discover');}},'Go to Chat and paint'));return;}
      const hang=a=>{const im=new Image();im.onload=()=>{const asp=(im.naturalWidth||4)/(im.naturalHeight||5),hh=+Math.sqrt(.63/asp).toFixed(3),w=+(hh*asp).toFixed(3);close();
          if(swapId)R.update(swapId,{image_path:a.image_path,width:w,height:hh,props:Object.assign({},(R.get(swapId)||{}).props,{art:true,adj:undefined})});else R.addDecor('artwork',{image_path:a.image_path,width:w,height:hh,props:{art:true}});};
        im.onerror=()=>toast('Could not load that painting','err');im.src=publicUrl('room-images',a.image_path);};
      body.replaceChildren(h('p',{class:'f-hint',style:{margin:'0 0 8px'}},'Tap a painting to hang it on the wall you are facing.'),h('div',{class:'pt-gg'},r.data.map(a=>h('button',{class:'pt-gc',style:{padding:0},'aria-label':a.title||'Painting',onclick:()=>hang(a)},h('img',{src:publicUrl('room-images',a.image_path),alt:a.title||'Painting',loading:'lazy'})))));
    });
  }
  function catalogue(start,only){
    sheet(only?'Wall decorations':'Add to your room',(body,close)=>{
      let cat=start;const tabsEl=h('div',{class:'scrollx',style:{padding:'0 0 10px'}}),grid=h('div',{class:'cat-grid'});
      const paint=()=>{
        if(!only)tabsEl.replaceChildren(...OW.CATS.map(([k,l])=>h('button',{class:'chip'+(k===cat?' on':''),onclick:()=>{cat=k;paint();}},l)));
        const noPic=d=>!(d.img||d.id==='collage'||d.id==='noticeboard');const list=[...OW.FURN,...OW.DECOR].filter(noPic).filter(d=>only?d.deco&&d.cat==='wall'||d.cat==='decor'&&d.deco:d.cat===cat||(d.deco&&d.cat===cat));
        const lst=only?list:cat==='activity'?['tv','speaker','easel'].map(id=>OW.FURN.find(d=>d.id===id)).filter(Boolean):[...OW.FURN,...OW.DECOR].filter(noPic).filter(d=>d.cat===cat&&!['tv','speaker','mic_stand','paint_table','easel'].includes(d.id));
        grid.replaceChildren(...lst.map(d=>{const im=h('img',{alt:'',width:112,height:112});const b=h('button',{class:'cat',onclick:()=>addFromCatalogue(d,close)},im,d.name,d.tag?h('span',{class:'cat-tag'},d.tag):null);
          {let tries=0;const go_=()=>{let u='';try{u=OWRoom.thumb(d.id);}catch(e){}if(u)im.src=u;else if(tries++<4)setTimeout(go_,250*tries);};setTimeout(go_,20);}return b;}));
      };
      paint();body.append(only?null:tabsEl,grid);
    });
  }
  function wallSheet(){
    sheet('Decorate a wall',(body,close)=>{
      body.append(h('p',{class:'tag',style:{margin:'0 0 8px'}},'Choose a wall to look at, then hang your paintings. Drag them around the wall.'),
        h('div',{class:'chips',style:{marginBottom:'14px'}},...[['back','Back wall'],['left','Left wall'],['right','Right wall'],['front','Front wall']].map(([k,l])=>h('button',{class:'chip',onclick:()=>{R.focusWall(k);}},l))),
        h('button',{class:'btn coral block',onclick:()=>{close();paintingPicker();}},icon('frame'),'Hang one of my paintings'),
        h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Posters (upload your own image)'),
        h('div',{class:'chips',style:{marginBottom:'6px'}},...[['poster','Poster'],['music_poster','Music'],['sports_poster','Sports'],['movie_poster','Movie / TV'],['fashion_poster','Fashion']].map(([k,l])=>h('button',{class:'chip',onclick:()=>{close();posterUpload(null,k);}},l))),
        h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>{close();catalogue('wall',true);}},'Add a decoration (clock, lights, curtains…)'),
        h('div',{class:'f-label',style:{margin:'18px 0 8px'}},'Tidy the wall you are facing'),
        (()=>{const gap=h('input',{type:'range',min:'3',max:'40',value:'12',style:{width:'100%',accentColor:'var(--violet)'}});const lab=h('span',{class:'f-hint'},'Spacing: 12 cm');gap.oninput=()=>{lab.textContent='Spacing: '+gap.value+' cm';};
          const run=mode=>{const w=R.facing(),n=R.arrangeWall(w,mode,gap.value/100);toast(n?'Arranged '+n+' on the '+w+' wall':'No pictures on the '+w+' wall to arrange',n?'ok':'err');};
          return h('div',null,lab,gap,h('div',{style:{display:'flex',gap:'8px',marginTop:'8px'}},h('button',{class:'btn',style:{flex:1},onclick:()=>{run('grid');}},'Grid'),h('button',{class:'btn',style:{flex:1},onclick:()=>{run('row');}},'Single row')),h('p',{class:'f-hint',style:{marginTop:'8px'}},'You can also pinch a selected picture to resize it.'));})());
    });
  }
  function roomSheet(){
    sheet('Your room',(body,close)=>{
      const sizes=h('div'),themes=h('div',{class:'themes'}),floors=h('div',{class:'fl-row'}),walls=h('div',{class:'fl-row'}),nm=h('input',{type:'text',maxlength:'60',value:room.name||''});
      const paint=()=>{
        sizes.replaceChildren(...Object.entries(OW.SIZES).map(([k,s])=>h('button',{class:'size-opt'+(R.room.size===k?' on':''),onclick:()=>{R.setSize(k);paint();}},h('i',{class:'box',style:{width:(26+s.w*3)+'px',height:(20+s.d*3)+'px'}}),h('div',null,h('b',null,s.label),h('span',null,s.w+' × '+s.d+' m, '+s.h+' m high')))));
        themes.replaceChildren(...Object.entries(OW.THEMES).map(([k,t])=>h('button',{class:'theme'+((R.room.theme&&R.room.theme.key||'lagos')===k?' on':''),onclick:()=>{R.setTheme(k);paint();}},h('i',{style:{background:t.wall,'--f':t.floor}}),t.name)));
        const cur=(R.room.theme&&R.room.theme.floor)||'',FC=[['','Style default'],['#ffffff','White'],['#111111','Black'],['#8a8f98','Grey'],['#f1e6d0','Cream'],['#d8b98a','Light wood'],['#7a5230','Dark wood'],['#c9a26b','Sand'],['#3b5bdb','Blue'],['#2f9e6f','Green'],['#e8749a','Pink'],['#c0392b','Red'],['#7b4dff','Purple']];
        floors.replaceChildren(...FC.map(([c,l])=>h('button',{class:'fl-sw'+(cur.toLowerCase()===c?' on':''),'aria-label':l,title:l,onclick:()=>{R.setFloor(c);paint();}},h('i',{style:{background:c||'repeating-linear-gradient(45deg,#e6dcc8,#e6dcc8 5px,#f6efe4 5px,#f6efe4 10px)'}}),h('span',null,l))),
          h('label',{class:'fl-sw fl-own'+(cur&&!FC.some(x=>x[0]===cur.toLowerCase())?' on':'')},h('i',{style:{background:'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'}}),h('span',null,'Your colour'),h('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(cur)?cur:'#ffffff',onchange:e=>{R.setFloor(e.target.value);paint();}})));
        const wc=(R.room.theme&&R.room.theme.wall)||'',WC=[['','Style default'],['#ffffff','White'],['#f1e6d0','Cream'],['#d9d2f0','Lilac'],['#f4a28c','Coral'],['#9bc4a8','Sage'],['#a9c7ee','Sky'],['#f2c94c','Yellow'],['#8a8f98','Grey'],['#232a4a','Navy'],['#111111','Black'],['#7b4dff','Purple']];
        walls.replaceChildren(...WC.map(([c,l])=>h('button',{class:'fl-sw'+(wc.toLowerCase()===c?' on':''),'aria-label':l,title:l,onclick:()=>{R.setWall(c);paint();}},h('i',{style:{background:c||'repeating-linear-gradient(45deg,#e6dcc8,#e6dcc8 5px,#f6efe4 5px,#f6efe4 10px)'}}),h('span',null,l))),
          h('label',{class:'fl-sw fl-own'+(wc&&!WC.some(x=>x[0]===wc.toLowerCase())?' on':'')},h('i',{style:{background:'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'}}),h('span',null,'Your colour'),h('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(wc)?wc:'#ffffff',onchange:e=>{R.setWall(e.target.value);paint();}})));
      };paint();
      nm.addEventListener('change',()=>{room.name=nm.value.trim()||'Open room';R.room.name=room.name;titleEl.textContent=room.name;R.changed();});
            const tplBox=h('div',null,h('div',{class:'f-label',style:{margin:'14px 0 8px'}},'Furnish for an interest'),h('div',{class:'chips'},...OW.TEMPLATES.map(t=>h('button',{class:'chip',onclick:async()=>{if(!(await confirmBox('Furnish as '+t.name+'?','This replaces the furniture and decorations in your room with a ready-made '+t.tag+' room. You can undo it right after.','Furnish')))return;close();if(R.applyTemplate(t.key)){room.categories=[t.tag];toast(t.name+' is ready. Tap Undo to go back.','ok');}}},t.tag))),h('p',{class:'f-hint',style:{margin:'6px 0 0'}},'One tap furnishes your whole room with matching items. Then move, add or remove anything you like.'));
      const hideBox=h('div',null);const drawHide=()=>{const hd=(R.room.theme&&R.room.theme.hide)||{};hideBox.replaceChildren(h('div',{class:'f-label',style:{margin:'14px 0 8px'}},'Built-in window and door'),h('div',{class:'chips'},...[['window','Window'],['door','Door']].map(([k,l])=>h('button',{class:'chip'+(hd[k]?'':' on'),onclick:()=>{R.setHide(k,!hd[k]);drawHide();}},l+(hd[k]?': removed':': shown')))),h('p',{class:'f-hint',style:{margin:'6px 0 0'}},'Remove the built-in window or door, then add a Window, Curtains or Door from Wall and place them wherever you like.'));};drawHide();
      body.append(field('Room name',nm),h('div',{class:'f-label',style:{margin:'4px 0 8px'}},'Room size'),sizes,h('div',{class:'f-label',style:{margin:'12px 0 8px'}},'Style'),themes,h('div',{class:'f-label',style:{margin:'14px 0 8px'}},'Floor tile colour'),floors,h('div',{class:'f-label',style:{margin:'14px 0 8px'}},'Wall colour'),walls,tplBox,hideBox,
        h('button',{class:'btn block',style:{marginTop:'14px'},onclick:()=>{close();roomSettings(Object.assign(room,{name:R.room.name||room.name,theme:R.room.theme}),()=>{R.room.categories=room.categories;R.room.theme=room.theme;R.buildShell();R.changed();});}},icon('sliders'),'Room name & card'));
    });
  }
  /* ----- selected item panel ----- */
  function showPanel(it){
    if(panel){panel.remove();panel=null;}R.setInset(0);const dk=host.querySelector('.dock');dk&&dk.classList.remove('off');if(!it)return;const def=OW.def(it.type);
    const rs=h('input',{type:'range',min:'-180',max:'180',step:'1',value:String(Math.round((it.rot||0)*180/Math.PI))});
    rs.addEventListener('input',()=>R.update(it.id,{rot:rs.value*Math.PI/180}));
    const sc=h('input',{type:'range',min:'40',max:'220',step:'1',value:String(Math.round((it.scale||1)*100))});sc.addEventListener('input',()=>R.update(it.id,{scale:sc.value/100}));
    const rows=h('div',{class:'rows'},h('label',null,'Rotate'),rs,h('label',null,'Size'),sc);
    const acts=h('div',{class:'acts'});
    if(it.kind==='decor'&&def.img){acts.append(h('button',{class:'btn',onclick:()=>paintingPicker(it.id)},icon('image'),'Choose another painting'));acts.append(h('button',{class:'btn',onclick:()=>posterUpload(it.id)},icon('image'),'Upload another image'));
      if(it.image_path){const ad=Object.assign({z:1,x:0,y:0},it.props&&it.props.adj);let raf=0;const ap=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>R.update(it.id,{props:Object.assign({},it.props,{adj:Object.assign({},ad)})}));};
        const sl=(l,k,mn,mx,st)=>{const i=h('input',{type:'range',min:mn,max:mx,step:st,value:String(ad[k])});i.addEventListener('input',()=>{ad[k]=+i.value;ap();});return[h('label',null,l),i];};
        const box=h('div',{class:'rows',style:{display:'none'}},...sl('Zoom','z','1','3','.05'),...sl('Left / right','x','-1','1','.05'),...sl('Up / down','y','-1','1','.05'),h('button',{class:'btn',onclick:()=>{ad.z=1;ad.x=0;ad.y=0;ap();box.querySelectorAll('input').forEach((i,n)=>i.value=[1,0,0][n]);}},'Reset'));
        acts.append(h('button',{class:'btn',onclick:()=>{box.style.display=box.style.display==='none'?'':'none';}},'Adjust picture'),box);}
      const fr=h('div',{class:'chips'});const pf=()=>fr.replaceChildren(...Object.entries(OW.FRAMES).map(([k,l])=>h('button',{class:'chip'+((it.frame||'none')===k?' on':''),onclick:()=>{R.update(it.id,{frame:k});pf();}},l)));pf();acts.append(fr);}
    if(it.type==='neon'||it.type==='curtains'||/^led_/.test(it.type)||it.kind==='furniture'&&def.col){const cols=['#ff3d81','#3ddc97','#ffd23f','#6c4bff','#ff5a3c','#2d7bff','#c4532d','#2f6b4f','#d9a441','#e8d5b9','#1c1f2e','#f4f1ea'];const sw=h('div',{class:'swatches'});const pc=()=>sw.replaceChildren(...cols.map(c=>h('button',{class:'sw'+((it.color||def.col)===c?' on':''),style:{background:c},'aria-label':'Colour '+c,onclick:()=>{R.update(it.id,{color:c});pc();}})));pc();acts.append(sw);}
    if(it.type==='collage'){acts.append(h('button',{class:'btn',onclick:async()=>{const have=((it.props&&it.props.images)||[]).length;if(have>=6){toast('The board holds 6 photos');return;}const fs=await pickFiles('image/jpeg,image/png,image/webp',6-have);if(!fs||!fs.length)return;await guard(null,async()=>{toast('Uploading…');const out=[...((it.props&&it.props.images)||[])];for(const f of fs.slice(0,6-have)){const up=await Store.uploadPicture(f);out.push(up.path);}R.update(it.id,{props:Object.assign({},it.props,{images:out})});});}},icon('image'),'Add photos'),((it.props&&it.props.images)||[]).length?h('button',{class:'btn',onclick:()=>R.update(it.id,{props:Object.assign({},it.props,{images:[]})})},'Clear photos'):null);}
    const ib=(ic,label,fn,cls)=>h('button',{class:'icon-btn'+(cls?' '+cls:''),'aria-label':label,title:label,onclick:fn},icon(ic));
    const hdr=h('div',{class:'ph'},h('b',null,def.name),
      ib('move','Move with arrows',()=>moveMode(it,def)),ib('copy','Duplicate',()=>R.duplicate(it.id)),(it.kind==='decor'&&def.img&&!def.ph)?null:ib(detailCfg(it,def).link?'link':'pencil',detailCfg(it,def).link?'Text and link':'Edit text',()=>detailsSheet(it,def)),
      ib('trash','Remove',async()=>{if(await confirmBox('Remove this?','It will be taken out of your room.','Remove',true)){R.remove(it.id);}},'danger'),
      ib('close','Close',()=>R.select(null)));
    panel=h('div',{class:'panel compact'},hdr,rows,acts.children.length?acts:null);
    host.append(panel);dk&&dk.classList.add('off');R.setInset((panel.offsetHeight+20)/2);
  }
  /* move with arrows: the arrows follow the way you are looking; Cancel puts it back, Done keeps it */
  function moveMode(it,def){
    const start={x:it.x,y:it.y,z:it.z};const STEP=.08;
    const stepBy=(dir)=>{
      const live=R.get(it.id);if(!live)return;const az=R.az;
      if(live.kind==='furniture'){
        const fx=-Math.sin(az),fz=-Math.cos(az),rx=Math.cos(az),rz=-Math.sin(az);
        const dx=dir==='u'?fx:dir==='d'?-fx:dir==='r'?rx:-rx,dz=dir==='u'?fz:dir==='d'?-fz:dir==='r'?rz:-rz;
        R.update(live.id,{x:+(live.x+dx*STEP).toFixed(3),z:+(live.z+dz*STEP).toFixed(3)});
      }else{
        if(dir==='u'||dir==='d'){R.update(live.id,{y:+(live.y+(dir==='u'?STEP:-STEP)).toFixed(3)});return;}
        const f=R.wf()[live.wall||'back'],rx=Math.cos(az),rz=-Math.sin(az),sg=(f&&(f.u[0]*rx+f.u[2]*rz)<0)?-1:1;
        R.update(live.id,{x:+(live.x+(dir==='r'?1:-1)*sg*STEP).toFixed(3)});
      }
    };
    const arrow=(d,ic,label)=>{let t=null;const stop=()=>{clearInterval(t);t=null;};const b=h('button',{class:'ar ar-'+d,'aria-label':label},icon(ic));
      b.addEventListener('pointerdown',e=>{e.preventDefault();stepBy(d);stop();t=setInterval(()=>stepBy(d),90);});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));return b;};
    const pad=h('div',{class:'pad'},arrow('u','arrU','Move up'),arrow('l','arrL','Move left'),h('span',{class:'pad-c'},icon('move')),arrow('r','arrR','Move right'),arrow('d','arrD','Move down'));
    const back=()=>showPanel(R.get(it.id)||null);
    const cancel=h('button',{class:'btn',onclick:()=>{R.update(it.id,{x:start.x,y:start.y,z:start.z});back();}},'Cancel'),done=h('button',{class:'btn coral',onclick:back},icon('check'),'Done');
    panel.replaceChildren(h('div',{class:'mv'},pad,h('div',{class:'mv-side'},h('b',null,def.name),h('span',{class:'f-hint'},it.kind==='decor'?'Slide it along the wall, or up and down.':'Nudge it across the floor. Hold to keep moving.'),h('div',{class:'mv-btns'},cancel,done))));
    R.setInset((panel.offsetHeight+20)/2);
  }
  function detailCfg(it,def){
    const t=it.type,C={link:false,tl:'Title',dl:'Description',tp:'Title',dp:'Tell visitors about it',lh:'',lp:'https://\u2026',sheet:'Details'};
    if(t==='jersey_stand')return Object.assign(C,{jersey:true,desc:false,tl:'Name on jersey',tp:'Name on jersey',sheet:'Edit jersey'});
    if(t==='neon')return Object.assign(C,{tl:'Sign text',tp:'Text on the sign',desc:false,sheet:'Edit sign'});
    if(t==='noticeboard')return Object.assign(C,{tl:'Heading',tp:'Notice board',dl:'Notes',dp:'One note per line',sheet:'Edit notice board'});
    if(t==='speaker')return Object.assign(C,{link:true,tl:'Playlist or vibe',tp:'Playlist or vibe',dp:'What visitors will hear',lh:'Paste a YouTube, Spotify, SoundCloud or Audiomack link. It plays right inside the room.',lp:'Music link',sheet:'Speaker'});
    if(t==='tv')return Object.assign(C,{link:true,tl:'What is on?',tp:'What is on?',dp:'About this video',lh:'Paste a YouTube or Vimeo link. It plays on the screen for everyone in the room.',lp:'Video link',sheet:'TV'});
    if(t==='record_player')return Object.assign(C,{link:true,tl:'Song or album',tp:'Song or album',dp:'Artist, and why it matters to you',lh:'Paste a Spotify, Apple Music, YouTube or SoundCloud link to play it.',lp:'Music link',sheet:'Record player'});
    if(t==='laptop')return Object.assign(C,{link:true,tl:'Project or site name',tp:'Project or site name',dp:'What visitors will find',lh:'Visitors who tap the laptop can open this link.',lp:'Your site or project link',sheet:'Laptop'});
    if(t==='book_stack')return Object.assign(C,{link:true,tl:'Book title',tp:'Book title',dp:'Author, and what you thought',lh:'Add a link to read or buy the book.',lp:'Link to read or buy',sheet:'Books'});
    if(it.kind==='decor'&&def.img)return Object.assign(C,{link:true,tl:'Title of the picture',tp:'Title',dl:'About this picture',dp:'What it is about',lh:'Tapping the picture opens the link you add.',lp:'Optional link',sheet:'Picture details'});
    return Object.assign(C,{sheet:'Edit '+(def.name||'item').toLowerCase()});
  }
  function detailsSheet(it,def){
    const C=detailCfg(it,def);
    if(C.jersey)return jerseySheet(it);
    sheet(C.sheet,(body,close)=>{
      const ti=h('input',{type:'text',maxlength:'80',value:it.title||'',placeholder:C.tp}),
        ds=h('textarea',{maxlength:'500',placeholder:C.dp}),li=h('input',{type:'url',maxlength:'500',value:it.link||'',placeholder:C.lp});ds.value=it.description||'';
      body.append(field(C.tl,ti),C.desc===false?null:field(C.dl,ds),C.link?field('Link',li,C.lh):null,
        h('button',{class:'btn primary block',onclick:()=>{let l=C.link?li.value.trim():(it.link||'');if(C.link&&l&&!safeUrl(l)){const s2=safeUrl('https://'+l);if(!s2){toast('That link does not look right','err');return;}l=s2;}R.update(it.id,{title:ti.value.trim()||null,description:C.desc===false?(it.description||null):(ds.value.trim()||null),link:l||null});close();}},'Save'));
    });
  }
  function jerseySheet(it){
    sheet('Edit jersey',(body,close)=>{
      const pr=it.props||{};
      const tx=h('input',{type:'text',maxlength:'12',placeholder:'OPENWALLS',value:pr.jtxt||''}),nm=h('input',{type:'text',inputmode:'numeric',maxlength:'3',placeholder:'10',value:pr.jnum||''});
      const col=/^#[0-9a-f]{6}$/i.test(it.color||'')?it.color:'#2f9e44';let cur=col;
      const ci=h('input',{type:'color',value:col,style:{width:'100%',height:'46px',border:'0',background:'none',padding:'0'}});ci.addEventListener('input',()=>{cur=ci.value;});
      const cols=['#d62828','#2f9e44','#2d7bff','#ffd23f','#ff7a1a','#6c4bff','#ff3d81','#1c1f2e','#f4f1ea'],sw=h('div',{class:'swatches'},cols.map(c=>h('button',{class:'sw',style:{background:c},'aria-label':'Colour '+c,onclick:()=>{cur=c;ci.value=c;}})));
      body.append(field('Name on jersey',tx),field('Number',nm),h('div',{class:'field'},h('label',null,'Jersey colour'),sw,ci),
        h('button',{class:'btn primary block',onclick:()=>{R.update(it.id,{color:cur,props:Object.assign({},it.props,{jtxt:tx.value.trim(),jnum:nm.value.trim()})});close();}},'Save'));
    });
  }
  if(fresh)save();
}

/* ---------- VISITOR VIEW ---------- */
async function visitView(hs0,cslug){
  const pp=hs0.split('/'),username=pp[0],code=(pp[1]||'').toLowerCase();
  const cm=!!cslug,selfHash=cm?'#/c/'+cslug+'/room':'#/@'+hs0;
  const v=setView(true);const host=h('div',{class:'room'});v.append(host,h('div',{class:'rtop'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>{if(history.length>1&&App.hadRoute)history.back();else go('#/wall');}},icon('back'))));host.append(spinner('Opening room…'));
  let d,ci;try{d=cm?await Store.communityRoom(cslug):await Store.byUsername(username,code);}catch(e){host.replaceChildren(empty('Could not open this room',friendlyError(e),h('button',{class:'btn',onclick:()=>go('#/wall')},'Back to the Wall')));return;}
  if(!d){host.replaceChildren(empty('Room not found','This room is private or does not exist. If you were given an invite code, enter it here.',h('div',{class:'row',style:{gap:'8px',justifyContent:'center',flexWrap:'wrap'}},ci=h('input',{type:'text',maxlength:'20',placeholder:'Invite code',autocapitalize:'none',style:{maxWidth:'180px'}}),h('button',{class:'btn coral',onclick:()=>{const c=ci.value.trim().toLowerCase();if(c)go('#/@'+username+'/'+encodeURIComponent(c));}},'Enter'),h('button',{class:'btn',onclick:()=>go('#/wall')},'Back to the Wall'))));return;}
  const o=d.owner;
  if(!d.room){host.replaceChildren(empty(cm?'This room has no 3D space yet':'@'+o.username+' has not built a room yet',d.is_me?(cm?'Build it from a template.':'Build yours now.'):'Check back soon.',d.is_me?h('button',{class:'btn coral',onclick:()=>go(cm?'#/c/'+cslug+'/edit':'#/edit')},cm?'Build the room':'Build my open room'):h('button',{class:'btn',onclick:()=>go('#/wall')},'Back to the Wall')));return;}
  host.replaceChildren();document.title=d.room.name+(cm?'':' · @'+o.username)+' · OpenWalls';if(!Auth.user||Auth.guest){const pc=h('div',{class:'vs-promo'},h('b',null,'Like this room?'),h('span',null,'Create a free account and build your own 3D room.'),h('div',{class:'row'},h('button',{class:'btn coral',onclick:()=>authSheet('signup','Create your free account to build your own room')},'Create my room'),h('button',{class:'btn light',onclick:()=>pc.remove()},'Not now')));setTimeout(()=>{if(v.isConnected)v.append(pc);},6000);}
  let R=null;
  let hud=null;
  if(OWRoom.supported()){R=new OWRoom(host,{edit:false,onOpen:openItem,onNear:n=>hud&&hud.setAction(n),onLook:()=>{App.avBack=selfHash;go('#/avatar');},onToast:t=>toast(t),onMusicHold:on=>{HM&&HM.hold&&HM.hold(on);}});R.load(d.room,d.items);try{OWTv.unpark();}catch(e){}App.teardown=()=>{OWTv.close(d.room.id);OWTv.park();hud&&hud.destroy();R.destroy();document.title="OpenWalls · Discover what's on everyone's walls";};
    R.liveStart({roomId:d.room.id,uid:Auth.user&&Auth.user.id,ownerId:o.id,cb:{onTap:info=>info.owner?ownerSheet(o,cn):sheet(info.name,(b,close)=>{b.append(info.username?h('button',{class:'btn coral block',onclick:()=>{close();go('#/@'+info.username);}},'View profile'):h('p',{class:'tag'},'Visiting this room'));})}});}
  else{host.append(fallback(d));}
  if(!App.visited[d.room.id]&&!d.is_me){App.visited[d.room.id]=1;Store.visit(d.room.id);}
  let cn={followers:0,following:0,iFollow:false};try{cn=await Store.counts(o.id);}catch(e){}
  if(!host.isConnected){try{R&&R.destroy();}catch(e){}return;} /* left the page while it was still loading */
  const fol=h('button',{class:'rbtn '+(cn.iFollow?'':'coral'),onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to follow '+o.username);return;}guard(fol,async()=>{await Store.follow(o.id,!cn.iFollow);cn.iFollow=!cn.iFollow;fol.textContent=cn.iFollow?'Following':'Follow';fol.classList.toggle('coral',!cn.iFollow);});}},cn.iFollow?'Following':'Follow');
  const cntPill=h('span',{class:'live-n',style:{display:'none'},'aria-label':'People in this room'});let liveN=0,pingN=0;const paintN=()=>{const n=Math.max(liveN,pingN);cntPill.style.display=n>0?'':'none';cntPill.replaceChildren(h('i'),String(n));cntPill.title=n>6?'Everyone is counted. Only the nearest avatars are drawn.':'';};if(R)R.onCount=n=>{liveN=n;paintN();};
  const top=h('div',{class:'rtop'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go(cm?'#/c/'+cslug:(d.is_me?'#/me':'#/wall'))},icon('back')),
    h('button',{class:'owner',onclick:()=>cm?go('#/c/'+cslug):ownerSheet(o,cn)},avatarEl(o,'sm'),h('div',{class:'who'},h('b',null,d.room.name,o.verified?vfy():null),h('span',{class:'s'},cm?'Community room · by @'+o.username:'@'+o.username+(cn.followers?' · '+cn.followers+' followers':'')))),
    cntPill,
    (d.is_me||d.can_build)?h('button',{class:'rbtn dark','aria-label':'Edit room',onclick:()=>go(cm?'#/c/'+cslug+'/edit':'#/edit')},icon('edit')):null,
    cm?null:h('button',{class:'rbtn','aria-label':'Activities in this room',onclick:()=>OWActivity.personalSheet({id:o.id||(d.is_me&&Auth.user?Auth.user.id:null),username:o.username},!!d.is_me)},icon('sparkle')),
    h('button',{class:'rbtn','aria-label':'Share room',onclick:()=>{if(d.room.visibility==='private'&&!d.is_me){toast('Only the owner can share a private room');return;}if(cm){(async()=>{const url=location.origin+'/#/c/'+cslug+'/room';try{if(navigator.share){await navigator.share({title:d.room.name,url});return;}}catch(e){return;}if(await copyText(url))toast('Link copied','ok');})();return;}shareRoom(o.username,d.room.name,d.room.visibility);}},icon('share')),
    R?h('button',{class:'rbtn','aria-label':'Take a photo',onclick:()=>photoSheet(R,d.room.name,!!R.me)},icon('cam')):null,
    R?h('button',{class:'rbtn walkbtn','aria-label':'Walk around or overview',onclick:()=>hud?leaveWalk():enterWalk(true)},icon('walk')):null);
  v.querySelector('.rtop').replaceWith(top);
  const walkBtn=()=>v.querySelector('.walkbtn');
  async function enterWalk(manual){if(!R||hud)return;const cfg=await Store.loadAvatar();if(!cfg){if(manual){App.avBack=selfHash;chooseAvatar();}return;}R.startWalk(cfg);hud=walkHud(host,R);if(Auth.user){const pf=Auth.profile||{};R.liveTrack({uid:Auth.user.id,name:pf.username||pf.display_name||'Guest',username:pf.username||'',cfg});}const b=walkBtn();b&&b.classList.add('on');host.classList.add('walking');
    const hn=host.querySelector('.hint');hn&&hn.remove();host.append(h('div',{class:'hint'},'Joystick to walk · tap the floor to go there · drag to look'));setTimeout(()=>{const x=host.querySelector('.hint');x&&x.remove();},6000);}
  function leaveWalk(){if(!hud)return;hud.destroy();hud=null;R.liveUntrack();R.stopWalk();const b=walkBtn();b&&b.classList.remove('on');host.classList.remove('walking');}
  /* the official gallery plays its own music for everyone; only admins can change it */
  let HM=null;
  if(R&&o.verified){const pl=(d.room.theme&&d.room.theme.playlist)||[],adm=!!Auth.isAdmin;if(pl.length||adm){HM=OWTv.open({host,roomId:d.room.id,uid:Auth.user&&Auth.user.id,isOwner:adm,music:true,quiet:true,house:true,autoplay:true,seed:pl,onAway:()=>{try{fab.classList.remove('on');}catch(e){}},onQueue:adm?(q=>Store.saveHousePlaylist(q)):null});const old0=App.teardown;App.teardown=()=>{try{HM&&HM.destroy();}catch(e){}old0&&old0();};
    const fab=h('button',{class:'ow-music-fab','aria-label':'Gallery music',onclick:()=>{const on=HM&&HM.toggle&&HM.toggle();fab.classList.toggle('on',!!on);}},h('span',{html:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>'}));host.append(fab);}}
  if(R)host.append(h('div',{class:'hint'},'Drag to look · pinch to zoom · tap the dots'));
  if(R)enterWalk();
  const SOC=socialBar(d,o);host.append(SOC);
  setTimeout(()=>{const x=host.querySelector('.hint');x&&x.remove();},6000);
  if(Auth.isAdmin&&!d.is_me){let on=!!d.room.featured;const fb=h('button',{class:'rbtn dark',style:{position:'absolute',left:'12px',top:'calc(64px + var(--sat))',zIndex:5},onclick:()=>guard(fb,async()=>{await Store.setFeatured(d.room.id,!on);on=!on;fb.textContent=on?'★ Featured (tap to remove)':'☆ Feature this room';})},on?'★ Featured (tap to remove)':'☆ Feature this room');host.append(fb);}
  let RP=null;const getRP=()=>RP||(RP=OWRoomPaint.create({room:d.room.id,isHost:!!(d.is_me||d.can_build)}));
  if(R&&Auth.user&&(d.room.visibility==='public'||d.is_me)){try{const stop=getRP().showOnEasels(R,host);const oE=App.teardown;App.teardown=()=>{try{stop();}catch(e){}oE&&oE();};}catch(e){}}
  let RV=null;const openVoice=()=>{if(!RV){RV=OWRoomVoice.create({room:d.room.id,isHost:!!(d.is_me||d.can_build),title:'Room audio'});host.append(RV.chip);const ot=App.teardown;App.teardown=()=>{try{RV.destroy();}catch(e){}ot&&ot();};}RV.open();};
  if(Auth.user&&(d.room.visibility==='public'||d.is_me)){const rid=d.room.id,ping=()=>{if(!document.hidden)sb.rpc('ow_room_ping',{p_room:rid}).then(r=>{if(r&&typeof r.data==='number'){pingN=r.data;paintN();}},()=>{});};ping();const pi=setInterval(ping,30000);const oT=App.teardown;App.teardown=()=>{clearInterval(pi);try{sb.rpc('ow_room_leave',{p_room:rid}).then(()=>{},()=>{});}catch(e){}oT&&oT();};
    const barUp=(first)=>sb.rpc('activity_in_room',{p_room:rid}).then(r=>{const L=(r.data||[]).filter(x=>x.status==='live');LIVE=L;if(!host.isConnected)return;
      const old=host.querySelector('.ac-live');if(old)old.remove();if(!L.length)return;
      const bar=h('button',{class:'ac-live',onclick:()=>roomActivities(L)},h('span',{class:'sp-live'},h('i'),'LIVE'),h('b',null,L[0].title+(L.length>1?' +'+(L.length-1):'')),h('span',{class:'ac-lv-go'},'Open'));host.append(bar);
      if(first&&App.joinAct&&L.some(x=>x.id===App.joinAct)){const a0=L.find(x=>x.id===App.joinAct);App.joinAct=null;if(a0&&a0.type==='gist_paint'){enterActivity(a0);if(d.is_me||d.can_build)getRP().table();else getRP().easel();}else if(a0&&['discussion','poll','trivia','ranking'].includes(a0.type))go('#/activity/'+a0.id);else if(a0)openActMedia(a0);}}).catch(()=>{});
    barUp(true);const bi=setInterval(()=>{if(!host.isConnected){clearInterval(bi);return;}if(!document.hidden)barUp(false);},10000);const onAct=()=>{if(host.isConnected)barUp(false);};addEventListener('ow-act',onAct);const oB=App.teardown;App.teardown=()=>{clearInterval(bi);removeEventListener('ow-act',onAct);oB&&oB();};}
  /* video activities play in the TV window on the room's TV; music activities play through the room's speaker */
  /* selecting an activity swaps the room's reactions and comments bar for that activity's own */
  let DOCK=null;
  function leaveActivity(){if(DOCK){const dk=DOCK;DOCK=null;try{dk.el.replaceWith(SOC);}catch(e){}dk.destroy();}}
  function enterActivity(x){if(!Auth.user){authSheet('signin','Sign in to join in');return;}
    if(DOCK&&DOCK.id===x.id)return;
    const old=DOCK;DOCK=null;const d2=OWActDock.create({activity:x,room:d.room,isHost:!!(d.is_me||d.can_build),onExit:leaveActivity,paint:getRP(),openVoice:()=>openVoice(),openMusic:()=>openActMedia(x,true)});d2.id=x.id;
    (old?old.el:SOC).replaceWith(d2.el);old&&old.destroy();DOCK=d2;
    const ot=App.teardown;App.teardown=()=>{try{d2.destroy();}catch(e){}ot&&ot();};}
  let LIVE=[];const VID=['watch_together','watch_recaps','match_highlights'],MUS=['listening_party'];
  const roomItems=()=>{const a=(R&&R.items)||[],b=d.items||[];return[...a,...b.filter(x=>!a.some(y=>y.id===x.id))];};
  /* the TV or speaker an activity needs: use the one in the room, or (for the owner) put one in the room without asking */
  async function needItem(type){let it=roomItems().find(i=>i.type===type);if(it)return it;if(!(d.is_me||d.can_build)||!R||!R.addFurniture)return null;
    try{R.addFurniture(type);it=R.items[R.items.length-1];if(it&&it.type===type){try{await Store.saveItems(d.room.id,[it],[]);}catch(e){}d.items=[...(d.items||[]),it];return it;}}catch(e){}return null;}
  function openSpeaker(it,act){const src=(act&&act.video&&OWTv.parse(act.video))||(it.link&&OWTv.parse(it.link));OWTv.open({host,roomId:d.room.id,uid:Auth.user&&Auth.user.id,isOwner:!!(d.is_me||d.can_build),vid:src||null,title:(act&&act.title)||it.title||null,music:true,seed:d.is_me?(d.room.theme&&d.room.theme.playlist):null,onQueue:d.is_me?(q=>Store.savePlaylist(q)):null});}
  async function openActMedia(x,noDock){
    if(!noDock&&x.type!=='gist_paint')enterActivity(x);
    if(VID.includes(x.type)){const tv=await needItem('tv');if(!tv)return;
      const src=(x.video&&OWTv.parse(x.video))||(tv.link&&OWTv.parse(tv.link));if(!src){toast(d.is_me?'Add a video link to this activity first':'The host has not chosen a video yet');return;}tvPlay(Object.assign({},tv,{title:x.title}),src);return;}
    if(MUS.includes(x.type)){const sp=await needItem('speaker');if(!sp)return;openSpeaker(sp,x);return;}
  }
  function roomActivities(L){sheet('Happening in this room',(body,close)=>{body.append(h('div',{class:'ac-list'},L.map(x=>{const row=h('div',null,OWActivity.card(x,{showRoom:false}));row.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();close();if(['discussion','poll','trivia','ranking'].includes(x.type))go('#/activity/'+x.id);else if(x.type==='gist_paint'){enterActivity(x);getRP().table();}else openActMedia(x);},true);return row;})));if(!L.length)body.append(empty('Nothing live','No activity is live in this room right now.'));});}
  if(R){const lb=h('div',{class:'loadbar'},h('i'));host.append(lb);const iv=setInterval(()=>{lb.classList.toggle('on',R.loading>0);},250);const old=App.teardown;App.teardown=()=>{clearInterval(iv);old&&old();};}
  /* YouTube links play on the room's shared TV (synced for everyone in the room) */
  /* where the TV item's screen is on the phone right now (null when it is out of view) */
  function tvRect(it){const n=R&&R.nodes&&R.nodes.get(it.id);if(!n||!R.cam||!R.r)return null;
    const bb=new THREE.Box3().setFromObject(n.group);if(bb.isEmpty())return null;
    const cr=R.r.domElement.getBoundingClientRect();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(let i=0;i<8;i++){const v=new THREE.Vector3(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,i&4?bb.max.z:bb.min.z).project(R.cam);if(v.z>1||v.z<-1)return null;
      const px=cr.left+(v.x+1)/2*cr.width,py=cr.top+(1-v.y)/2*cr.height;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);}
    let w=Math.min((x1-x0)*.9,(y1-y0)*.9*16/9);w=Math.max(w,170);const hh=w*9/16,cx=(x0+x1)/2,cy=(y0+y1)/2;
    if(cx<-w||cx>innerWidth+w||cy<-hh||cy>innerHeight+hh)return null;
    return{x:cx-w/2,y:cy-hh/2,w,h:hh};}
  function tvPlay(it,src){OWTv.open({host,roomId:d.room.id,anchor:it&&it.type==='tv'&&it.id?()=>tvRect(it):null,uid:Auth.user&&Auth.user.id,isOwner:!!(d.is_me||d.can_build),vid:src,title:it.title||null,comments:{load:v=>Store.videoComments(d.room.id,v),post:async(v,t)=>{if(!needAuth('Sign in to comment'))throw new Error('auth');try{await Store.videoComment(d.room.id,v,t);}catch(e){toast(friendlyError(e),'err');throw e;}}}});}
  function openItem(it){
    if(it&&it.kind==='gxinfo'){R&&R.gxInfo&&R.gxInfo(it.info);return;}
    if(it.type==='mic_stand'){toast('Join in through the activity chat');return;}
    if(it.type==='paint_table'||(it.type==='easel'&&(d.is_me||d.can_build))){getRP().table();return;}
    if(it.type==='easel'){getRP().easel();return;}
    if(it.type==='speaker'&&o.verified){if(HM&&Auth.isAdmin){HM.unpark&&HM.unpark();}else toast('The gallery music is chosen by OpenWalls');return;}
    if(it.type==='speaker'){openSpeaker(it,LIVE.find(x=>MUS.includes(x.type)));return;}
    if(it.type==='tv'){const lv=LIVE.find(x=>VID.includes(x.type)&&x.video),ls=lv&&OWTv.parse(lv.video);if(ls)return tvPlay(Object.assign({},it,{title:lv.title}),ls);}
    const src=it.link&&OWTv.parse(it.link);if(src)return tvPlay(it,src);
    const def=OW.def(it.type);const hasInfo=it.title||it.description||it.link||it.image_path||(it.props&&it.props.images&&it.props.images.length);if(!hasInfo)return;
    sheet(it.title||def.name,(body)=>{
      const wrap=h('div',{class:'viewer'});if(def.hint==='book_stack'&&it.title)wrap.append(h('div',{class:'bookcard'},h('b',null,it.title)));
      if(it.image_path)wrap.append(h('img',{src:publicUrl('room-images',it.image_path),alt:it.title||def.name}));
      const ci=it.type==='collage'&&it.props&&it.props.images;if(ci&&ci.length)wrap.append(h('div',{class:'cgrid'},ci.map(pth=>h('img',{src:publicUrl('room-images',pth),alt:'',loading:'lazy'}))));
      const em=it.link&&embedFor(it.link);if(em)wrap.append(h('iframe',{src:em.src,allow:'autoplay; encrypted-media; picture-in-picture; clipboard-write',allowfullscreen:'',title:it.title||em.name,loading:'lazy',style:em.height?{aspectRatio:'auto',height:em.height+'px'}:{aspectRatio:em.ratio}}));
      if(it.type==='noticeboard'&&it.description)wrap.append(h('div',{class:'chips',style:{marginBottom:'12px'}},it.description.split('\n').filter(Boolean).map(n=>h('span',{class:'chip'},n))));
      else if(it.description)wrap.append(h('p',null,it.description));
      if(it.link){const info=identifyLink(it.link);wrap.append(h('button',{class:'btn coral block',onclick:()=>openExternal(it.link)},icon('link'),(def.hint==='book_stack'?'Read or buy':info&&info.key!=='link'?'Open on '+info.name:'Open link')));}
      body.append(wrap);
    });
  }
}
function socialBar(d,o){
  let soc={counts:{},mine:null,comments:0};const room=d.room;
  const total=()=>Object.values(soc.counts).reduce((a,b)=>a+(+b||0),0);
  const rx=h('button',{class:'dk wide','aria-label':'React'}),cm=h('button',{class:'dk wide','aria-label':'Comments'}),ms=h('button',{class:'dk wide','aria-label':'Message'},icon('send'),h('span',null,'Message')),tp=h('button',{class:'dk wide','aria-label':'Topics'});let tpN=0;const paintTp=()=>tp.replaceChildren(icon('topics'),h('span',null,tpN?'Topics '+tpN:'Topics'));paintTp();
  tp.style.display='none';appFlags().then(F=>{if(F.forum!==true)return;tp.style.display='';OWForum.userData(room.owner_id).then(x=>{tpN=x.count||0;paintTp();});});
  const paint=()=>{rx.replaceChildren(h('span',{class:'em'},soc.mine?EMOJI[soc.mine]:'♡'),h('span',null,total()||'React'));rx.classList.toggle('on',!!soc.mine);cm.replaceChildren(icon('chat'),h('span',null,soc.comments?soc.comments+(soc.comments==1?' comment':' comments'):'Comment'));};
  paint();Store.social(room.id).then(x=>{soc=x;paint();}).catch(()=>{});
  const pick=async kind=>{if(!needAuth('Sign in to react'))return;const was=soc.mine;const next=was===kind?null:kind;await guard(rx,async()=>{await Store.react(room.id,next);if(was)soc.counts[was]=Math.max(0,(soc.counts[was]||0)-1);if(next)soc.counts[next]=(soc.counts[next]||0)+1;soc.mine=next;paint();});};
  rx.onclick=e=>{const old=document.querySelector('.pop');if(old){old.remove();return;}const pop=h('div',{class:'pop'},Object.entries(EMOJI).map(([k,em])=>h('button',{class:soc.mine===k?'on':'','aria-label':k,onclick:()=>{pop.remove();pick(k);}},em)));rx.parentElement.parentElement.append(pop);setTimeout(()=>document.addEventListener('pointerdown',function f(ev){if(!pop.contains(ev.target)){pop.remove();document.removeEventListener('pointerdown',f);}}),0);};
  cm.onclick=()=>commentsSheet(d,n=>{soc.comments=n;paint();});
  ms.onclick=()=>{if(d.is_me){toast('This is your own room');return;}if(!needAuth('Sign in to send a message'))return;go('#/chat/'+o.username);};
  tp.onclick=()=>OWForum.userSheet(room.owner_id,o.username,!!d.is_me,n=>{tpN=n;paintTp();});
  if(d.community)tp.style.display='none';
  if(d.is_me)ms.style.display='none';
  return h('div',{class:'dock social'},h('div',{class:'bar'},rx,cm,ms,tp));
}
function commentsSheet(d,onCount){
  sheet('Comments',(body)=>{
    const list=h('div',{style:{marginBottom:'10px'}},spinner()),inp=h('input',{type:'text',maxlength:'300',placeholder:Auth.user?'Say something nice…':'Sign in to comment',style:{flex:1,padding:'12px 14px',borderRadius:'99px',border:'1.5px solid var(--line)',background:'#fff'}});
    const send=h('button',{class:'btn coral small'},'Post');
    const load=async()=>{try{const cs=await Store.comments(d.room.id);onCount&&onCount(cs.length);
      list.replaceChildren(...(cs.length?cs.map(c=>h('div',{class:'cmt'},avatarEl(c,'sm'),h('div',{class:'cb'},h('b',null,'@'+c.username),h('span',{class:'t'},' '+timeAgo(c.created_at)),h('p',null,c.body),
        h('div',{class:'cact'},(Auth.user&&(c.user_id===Auth.user.id||d.is_me))?h('button',{onclick:()=>guard(null,async()=>{await Store.delComment(c.id);load();})},'Delete'):null)))):[h('p',{class:'tag',style:{textAlign:'center',padding:'18px'}},'No comments yet. Start the conversation.')]));}catch(e){list.replaceChildren(h('p',{class:'tag'},friendlyError(e)));}};
    const post=()=>{const t=inp.value.trim();if(!t)return;if(!needAuth('Sign in to comment'))return;guard(send,async()=>{await Store.comment(d.room.id,t);inp.value='';await load();});};
    send.onclick=post;inp.addEventListener('keydown',e=>{if(e.key==='Enter')post();});
    body.append(list,h('div',{style:{display:'flex',gap:'8px',alignItems:'center'}},inp,send));load();
  });
}
/* ---------- INBOX: messages + activity ---------- */
async function inboxView(){
  const v=setView(false);drawNav('inbox');let tab='msg';try{tab=sessionStorage.getItem('ow_inbox_tab')==='act'?'act':'msg';sessionStorage.removeItem('ow_inbox_tab');}catch(e){}
  if(!Auth.user){v.append(h('div',{class:'pg-head'},h('div',{class:'brand'},h('b',null,'Inbox'))),empty('Sign in to see your inbox','Messages, reactions and comments show up here.',h('button',{class:'btn coral',onclick:()=>authSheet('signin')},'Sign in')));return;}
  const tabs=h('div',{class:'scrollx'}),body=h('div');const snd=h('button',{class:'chip',style:{marginLeft:'auto'},onclick:()=>{OWSound.set(!OWSound.enabled());snd.textContent=OWSound.enabled()?'🔔 Sound on':'🔕 Sound off';if(OWSound.enabled())OWSound.play('note');}},OWSound.enabled()?'🔔 Sound on':'🔕 Sound off');v.append(h('div',{class:'pg-head',style:{display:'flex',alignItems:'center'}},h('div',{class:'brand'},h('button',{class:'rbtn',style:{position:'static',marginRight:'10px'},'aria-label':'Back',onclick:()=>go('#/')},icon('back')),h('b',null,tab==='act'?'Activity':'Inbox')),snd),body);
  const paint=async()=>{
    body.replaceChildren(spinner());
    try{
      if(tab==='msg'){const cs=await Store.conversations();body.replaceChildren(cs.length?h('div',{class:'list'},cs.map(c=>h('button',{onclick:()=>go('#/chat/'+c.username)},avatarEl(c),h('span',{class:'grow'},h('b',null,'@'+c.username),h('div',{class:'f-hint',style:{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',maxWidth:'60vw'}},(c.mine?'You: ':'')+c.body)),c.unread?h('i',{class:'badge on'},String(c.unread)):h('span',{class:'f-hint'},timeAgo(c.created_at))))):empty('No messages yet','Visit a room and tap Message to say hello.'));}
      else{const ns=await Store.notifs();body.replaceChildren(ns.length?h('div',{class:'list'},ns.map(n=>h('button',{onclick:()=>{const path=n.payload&&n.payload.path;if(path&&/^#\//.test(path))go(path);}},h('span',{class:'grow'},h('b',{style:{fontWeight:n.read?600:800}},n.title),n.body?h('div',{class:'f-hint'},n.body):null),n.read?null:h('i',{class:'badge on'},'•'),h('span',{class:'f-hint'},timeAgo(n.created_at))))):empty('Nothing yet','Reactions, comments and new followers appear here.'));Store.readNotifs().then(refreshUnread);}
    }catch(e){body.replaceChildren(empty('Could not load',friendlyError(e)));}
  };
  paint();
}
async function chatView(username){
  if(!Auth.user){go('#/inbox');authSheet('signin','Sign in to send messages');return;}
  const v=setView(true);const wrap=h('div',{class:'chat'});v.append(wrap);wrap.append(spinner());
  let d;try{d=await Store.byUsername(username);}catch(e){wrap.replaceChildren(empty('Could not open chat',friendlyError(e)));return;}
  if(!d||!d.owner){wrap.replaceChildren(empty('Person not found','',h('button',{class:'btn',onclick:()=>go('#/inbox')},'Back')));return;}
  const o=d.owner;const list=h('div',{class:'cl'}),inp=h('input',{type:'text',maxlength:'1000',placeholder:'Message @'+o.username}),send=h('button',{class:'btn coral small'},'Send');
    wrap.replaceChildren(h('div',{class:'rtop',style:{position:'relative',background:'var(--paper)',borderBottom:'1px solid var(--line)'}},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go('#/inbox')},icon('back')),h('button',{class:'owner',onclick:()=>go('#/@'+o.username)},avatarEl(o,'sm'),h('div',{class:'who'},h('b',null,'@'+(o.username||o.display_name)),h('span',{class:'s'},'@'+o.username)))),list,
    h('div',{class:'cin'},inp,send));
  let reply=null,editing=null,last='',cache=[];
  const bar=h('div',{class:'cbar',style:{display:'none'}});
  const hm=d=>new Date(d).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const dayLbl=d=>{const x=new Date(d),t=new Date(),y=new Date(Date.now()-864e5);return x.toDateString()===t.toDateString()?'Today':x.toDateString()===y.toDateString()?'Yesterday':x.toLocaleDateString([],{weekday:'short',day:'numeric',month:'short'});};
  const setBar=()=>{if(!reply&&!editing){bar.style.display='none';bar.replaceChildren();return;}bar.style.display='flex';const m=editing||reply;bar.replaceChildren(h('div',{class:'q'},h('b',null,editing?'Editing message':'Replying to '+(m.sender_id===Auth.user.id?'yourself':'@'+o.username)),h('span',null,(m.body||'').slice(0,80))),h('button',{class:'rbtn','aria-label':'Cancel',onclick:()=>{reply=editing=null;inp.value='';setBar();}},'✕'));};
  const menu=m=>{const mine=m.sender_id===Auth.user.id,gone=!!m.deleted_at;const items=[];
    if(!gone)items.push(['Reply',()=>{reply=m;editing=null;setBar();inp.focus();}]);
    if(!gone)items.push(['Copy',()=>{try{navigator.clipboard.writeText(m.body);toast('Copied','ok');}catch(e){}}]);
    if(mine&&!gone)items.push(['Edit',()=>{editing=m;reply=null;inp.value=m.body;setBar();inp.focus();}]);
    if(mine&&!gone)items.push(['Unsend for everyone',async()=>{if(!confirm('Unsend this message for everyone?'))return;try{await Store.msgUnsend(m.id);last='';load();}catch(e){toast(friendlyError(e),'err');}}]);
    items.push(['Delete for me',async()=>{try{await Store.msgHide(m.id);last='';load();}catch(e){toast(friendlyError(e),'err');}}]);
    const sh=h('div',{class:'sheetbg',onclick:e=>{if(e.target===sh)sh.remove();}},h('div',{class:'msheet'},items.map(([t,f])=>h('button',{class:'btn ghost'+(/Unsend|Delete/.test(t)?' danger':''),onclick:()=>{sh.remove();f();}},t)),h('button',{class:'btn ghost',onclick:()=>sh.remove()},'Cancel')));document.body.append(sh);};
  const bubble=m=>{const mine=m.sender_id===Auth.user.id,gone=!!m.deleted_at;const rp=m.reply;
    const b=h('div',{class:'bub '+(mine?'me':'them')+(gone?' gone':''),id:'m'+m.id},
      rp?h('div',{class:'quote',onclick:e=>{e.stopPropagation();const t=document.getElementById('m'+m.reply_to);if(t){t.scrollIntoView({block:'center'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),1200);}}},h('b',null,rp.mine?'You':'@'+o.username),h('span',null,rp.deleted?'Message unsent':(rp.body||''))):null,
      h('div',{class:'bt'},gone?'Message unsent':m.body),
      h('div',{class:'bm'},(m.edited_at&&!gone?'edited · ':'')+hm(m.created_at)+(mine&&!gone?(m.read_at?' ✓✓':' ✓'):'')));
    let tm=null;const stop=()=>clearTimeout(tm);
    b.addEventListener('touchstart',()=>{tm=setTimeout(()=>menu(m),450);},{passive:true});['touchend','touchmove','touchcancel'].forEach(ev=>b.addEventListener(ev,stop,{passive:true}));
    b.addEventListener('contextmenu',e=>{e.preventDefault();menu(m);});
    b.append(h('button',{class:'bdots','aria-label':'Message options',onclick:e=>{e.stopPropagation();menu(m);}},'⋯'));return b;};
  const render=ms=>{const out=[];let day='';ms.forEach(m=>{const dl=dayLbl(m.created_at);if(dl!==day){day=dl;out.push(h('div',{class:'dsep'},dl));}out.push(bubble(m));});return out;};
  const load=async()=>{try{const ms=await Store.thread(o.id);cache=ms;const key=ms.map(m=>m.id+(m.edited_at||'')+(m.deleted_at||'')+(m.read_at?1:0)).join('|');if(key===last)return;
    const fresh=last!==''&&ms.some(m=>m.sender_id!==Auth.user.id&&!m.read_at&&!m.deleted_at);last=key;const nearEnd=list.scrollHeight-list.scrollTop-list.clientHeight<80||!list.childNodes.length;
    list.replaceChildren(...(ms.length?render(ms):[h('p',{class:'tag',style:{textAlign:'center',padding:'20px'}},'Say hello to @'+o.username)]));if(nearEnd)list.scrollTop=list.scrollHeight;if(fresh&&window.OWSound)OWSound.play('msg');Store.markRead(o.id).then(refreshUnread);}catch(e){}};
  const post=()=>{const t=inp.value.trim();if(!t)return;guard(send,async()=>{if(editing){await Store.msgEdit(editing.id,t);}else{await Store.send(o.id,t,reply&&reply.id);if(window.OWSound)OWSound.play('sent');}inp.value='';reply=editing=null;setBar();last='';await load();list.scrollTop=list.scrollHeight;});};
  wrap.querySelector('.cin').before(bar);
  send.onclick=post;inp.addEventListener('keydown',e=>{if(e.key==='Enter')post();});
  await load();const iv=setInterval(()=>{if(!document.hidden)load();},6000);App.teardown=()=>clearInterval(iv);
}
/* simple flat view for devices without WebGL: every picture on the walls as a gallery */
function fallback(d){
  const pics=d.items.filter(i=>i.kind==='decor'&&i.image_path);
  return h('div',{style:{position:'absolute',inset:0,overflow:'auto'}},h('div',{class:'fallback'},pics.length?pics.map(i=>h('button',{class:'fb',onclick:()=>i.link?openExternal(i.link):null},h('img',{src:publicUrl('room-images',i.image_path),alt:i.title||'',loading:'lazy'}),h('div',null,i.title||'Picture'))):[h('p',{class:'tag'},'This device cannot show the 3D room, and there are no pictures on the walls yet.')]));
}

/* ---------- router ---------- */
/* ---------- welcome page for new visitors ---------- */
const introSeen=()=>{try{return localStorage.getItem('ow_intro')==='1';}catch(e){return false;}};
const introDone=()=>{try{localStorage.setItem('ow_intro','1');}catch(e){}};
function introView(){
  try{return introBuild();}catch(e){console.error(e);
    const v=setView(true);v.classList.add('intro-view');
    v.append(h('div',{class:'in-wrap'},h('div',{class:'in-hero',style:{marginTop:'20vh'}},logoEl(64),h('h1',null,'Your wall. Your passion.')),h('div',{class:'in-cta',style:{marginTop:'auto'}},h('button',{class:'btn coral block',onclick:()=>{introDone();authSheet('signup','Create an account to build your room');}},'Create account'),h('button',{class:'btn block',onclick:()=>{introDone();authSheet('signin');}},'Sign in'))));}
}
function introBuild(){
  document.title='Welcome to OpenWalls';
  const v=setView(true);v.classList.add('intro-view');
  const C={v:'#6c4bff',c:'#ff5a3c',s:'#ffd23f',m:'#3ddc97',i:'#1d1a2b',p:'#f6efe4',b:'#3b82f6',k:'#ff7ab8'};
  const av=(x,y,col,r)=>`<circle cx="${x}" cy="${y-r*1.5}" r="${r*.62}" fill="#f2c9a0"/><path d="M${x-r} ${y+r*1.1}q0-${r*1.5} ${r}-${r*1.5}t${r} ${r*1.5}z" fill="${col}"/>`;
  const S=[
    {t:'SHOW US YOUR WALL',d:'Everyone has a personality. What will be on your wall?',
     art:`<rect x="12" y="12" width="176" height="94" rx="6" fill="#d9d2f0"/><path d="M12 106h176l8 30H4z" fill="#b98556"/><rect x="28" y="26" width="40" height="50" rx="3" fill="${C.v}" stroke="#fff" stroke-width="4"/><circle cx="48" cy="44" r="8" fill="${C.s}"/><rect x="80" y="22" width="44" height="32" rx="3" fill="${C.c}" stroke="#fff" stroke-width="4"/><rect x="80" y="60" width="44" height="26" rx="3" fill="${C.m}" stroke="#fff" stroke-width="4"/><rect x="136" y="30" width="38" height="14" rx="4" fill="${C.i}"/><path d="M142 37h26" stroke="${C.k}" stroke-width="4" stroke-linecap="round"/><path d="M150 106c-12-4-14-26 0-34 14 8 12 30 0 34z" fill="#3a9d5d"/><rect x="142" y="104" width="16" height="14" rx="3" fill="#f2efe8"/>`},
    {t:'Represent what you love',d:'Fashion, sport, music, anime, art and more. Pick your interest and we set up the room for you, then make it yours. Share your wall with friends so they can walk in.',
     art:`${[[22,18,C.v],[74,18,C.c],[126,18,C.s],[22,70,C.m],[74,70,C.b],[126,70,C.k]].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="52" height="46" rx="10" fill="${c}"/><circle cx="${x+26}" cy="${y+23}" r="10" fill="#fff" opacity=".85"/>`).join('')}<rect x="22" y="124" width="156" height="10" rx="5" fill="${C.i}" opacity=".15"/>`},
    {t:'Room vs Room',d:'Two rooms side by side on one screen. The hosts talk, the audience chats and votes for the room they love most.',
     art:`<rect x="10" y="16" width="86" height="118" rx="8" fill="${C.v}"/><rect x="104" y="16" width="86" height="118" rx="8" fill="${C.c}"/><rect x="24" y="36" width="58" height="40" rx="3" fill="#fff" opacity=".85"/><rect x="118" y="36" width="58" height="40" rx="3" fill="#fff" opacity=".85"/><circle cx="100" cy="75" r="17" fill="${C.s}"/><text x="100" y="81" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="16" fill="${C.i}">VS</text><rect x="26" y="100" width="54" height="10" rx="5" fill="#fff"/><rect x="120" y="100" width="54" height="10" rx="5" fill="#fff"/>`},
    {t:'Live Spaces and Chat and paint',d:'Host a Chat and paint session and paint the same picture with friends in real time. Join from Discover and see who is on right now.',
     art:`<rect x="14" y="16" width="172" height="118" rx="10" fill="${C.i}"/><circle cx="100" cy="52" r="20" fill="${C.v}"/><rect x="94" y="38" width="12" height="22" rx="6" fill="#fff"/><path d="M86 56a14 14 0 0 0 28 0" stroke="#fff" stroke-width="3" fill="none"/>${[0,1,2,3].map(n=>av(40+n*40,128,[C.c,C.m,C.s,C.k][n],10)).join('')}`},
    {t:'Turn your photo into Afrocentric Retro-Pop Art',d:'Upload a photo and watch it become a bold Afrocentric Retro-Pop artwork. Then hang it on your wall.',
     art:`<rect x="14" y="16" width="86" height="108" rx="8" fill="#fffdf8" stroke="${C.i}" stroke-width="4"/><circle cx="57" cy="52" r="14" fill="#f2c9a0"/><path d="M30 118c4-26 20-32 27-32s23 6 27 32z" fill="${C.v}"/><path d="M108 70h22m-8-8l8 8-8 8" stroke="${C.i}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="138" y="30" width="50" height="80" rx="6" fill="${C.c}"/><circle cx="163" cy="62" r="14" fill="${C.s}"/><path d="M142 106c3-20 14-26 21-26s18 6 21 26z" fill="${C.m}"/><circle cx="148" cy="44" r="3" fill="${C.i}"/><circle cx="178" cy="44" r="3" fill="${C.i}"/>`},
    {t:'Anyone can make art',d:'No painting experience? No problem. Pick up a brush, explore your creativity and have fun. Making art has never been this easy.',
     art:`<rect x="26" y="14" width="148" height="104" rx="8" fill="#fffdf8" stroke="${C.i}" stroke-width="4"/><path d="M42 94c18-40 34 10 52-26s32 6 48-18" stroke="${C.c}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M44 62c20-22 32 12 54-10" stroke="${C.b}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="132" cy="94" r="12" fill="${C.s}"/><circle cx="62" cy="38" r="8" fill="${C.m}"/><path d="M150 138l26-46" stroke="#8a6b4a" stroke-width="9" stroke-linecap="round"/><path d="M146 146c-6 0-10-5-8-10 4-2 12 0 12 6z" fill="${C.k}"/>`},
    {t:'Hang it. Print it. Share it.',d:'Put your paintings and photos on your digital walls, print them for your real space, and share your room with a link anyone can open.',
     art:`<rect x="20" y="14" width="160" height="92" rx="6" fill="#efe4d2"/><path d="M20 106h160l14 34H6z" fill="#d9a066"/><rect x="38" y="28" width="38" height="30" rx="3" fill="${C.v}"/><circle cx="50" cy="40" r="6" fill="${C.s}"/><path d="M40 56l12-10 10 8 10-8" stroke="#fff" stroke-width="3" fill="none"/><rect x="92" y="26" width="26" height="36" rx="3" fill="${C.c}"/><rect x="128" y="32" width="34" height="24" rx="3" fill="${C.m}"/><rect x="52" y="78" width="96" height="14" rx="7" fill="#7c63f0"/><rect x="52" y="86" width="96" height="26" rx="10" fill="#5b3fd4"/><rect x="42" y="90" width="18" height="26" rx="8" fill="#4a31b8"/><rect x="140" y="90" width="18" height="26" rx="8" fill="#4a31b8"/><rect x="165" y="78" width="4" height="30" fill="#8a6b4a"/><path d="M157 78h20l-4-13h-12z" fill="${C.s}"/>`},
    {t:'Watch and listen together',d:'Play a video or music on your room’s TV in sync, so everyone inside sees and hears the same thing.',
     art:`<rect x="32" y="22" width="136" height="82" rx="8" fill="${C.i}"/><rect x="40" y="30" width="120" height="66" rx="4" fill="${C.v}"/><path d="M92 48l30 15-30 15z" fill="#fff"/><rect x="88" y="104" width="24" height="8" fill="${C.i}"/><rect x="60" y="112" width="80" height="6" rx="3" fill="${C.i}"/><path d="M22 52v-14l14-3v14" stroke="${C.c}" stroke-width="4" fill="none"/><circle cx="22" cy="54" r="5" fill="${C.c}"/><circle cx="36" cy="49" r="5" fill="${C.c}"/>${av(60,138,C.c,10)}${av(100,138,C.m,10)}${av(140,138,C.s,10)}`},
    {t:'Visit the OpenWalls Gallery',d:'Walk our official gallery of Nigerian and African art, play the instruments on the walls and turn the objects around in 3D.',
     art:`<rect x="10" y="12" width="180" height="104" rx="8" fill="#1b1410"/><path d="M10 100h180v16a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z" fill="#464952"/><g><rect x="24" y="30" width="38" height="50" fill="#f3e7d0"/><rect x="29" y="35" width="28" height="40" fill="#b3203a"/><rect x="81" y="24" width="38" height="58" fill="#f3e7d0"/><rect x="86" y="29" width="28" height="48" fill="#ffb347"/><circle cx="100" cy="46" r="7" fill="#2a1a4a"/><rect x="138" y="30" width="38" height="50" fill="#f3e7d0"/><rect x="143" y="35" width="28" height="40" fill="#0d7a74"/></g><path d="M34 52l18 10M34 66l18-8" stroke="#ffd23f" stroke-width="3"/><rect x="40" y="92" width="22" height="24" rx="2" fill="#e8b04a"/><ellipse cx="51" cy="86" rx="9" ry="5" fill="#8a4b2a"/><rect x="138" y="92" width="22" height="24" rx="2" fill="#e8b04a"/><circle cx="149" cy="84" r="8" fill="#c2410c"/><path d="M96 126l4-12 4 12" stroke="#e8b04a" stroke-width="3" fill="none"/>${av(100,114,C.v,9)}<circle cx="100" cy="132" r="0" fill="none"/>`},
  ];
  const track=h('div',{class:'in-track'},S.map(s=>{const art=h('div',{class:'in-art'});art.innerHTML='<svg viewBox="0 0 200 150" aria-hidden="true">'+s.art+'</svg>';return h('div',{class:'in-slide'},art,h('h2',null,s.t),h('p',null,s.d));}));
  const dots=h('div',{class:'in-dots'},S.map((_,i)=>h('button',{class:'in-dot','aria-label':'Slide '+(i+1),onclick:()=>show(i,true)})));
  let cur=0,timer=0,dx=0,sx=null;
  function show(i,user){cur=(i+S.length)%S.length;track.style.transform='translateX(-'+cur*100+'%)';track.style.transition='transform .35s ease';[...dots.children].forEach((d,k)=>d.classList.toggle('on',k===cur));if(user)restart();}
  function restart(){clearInterval(timer);timer=setInterval(()=>{if(!document.body.contains(track)){clearInterval(timer);return;}show(cur+1);},4800);}
  const view=h('div',{class:'in-view'},track);
  view.addEventListener('pointerdown',e=>{sx=e.clientX;dx=0;clearInterval(timer);track.style.transition='none';});
  view.addEventListener('pointermove',e=>{if(sx==null)return;dx=e.clientX-sx;track.style.transform='translateX(calc(-'+cur*100+'% + '+dx+'px))';});
  const end=()=>{if(sx==null)return;const d=dx;sx=null;if(d<-45)show(cur+1,true);else if(d>45)show(cur-1,true);else show(cur,true);};
  view.addEventListener('pointerup',end);view.addEventListener('pointercancel',end);
  v.append(h('div',{class:'in-wrap'},
    h('div',{class:'in-hero'},logoEl(52),h('h1',null,'Your wall. Your passion.')),
    view,dots,
    h('div',{class:'in-cta'},
      h('button',{class:'btn coral block',onclick:()=>{introDone();authSheet('signup','Create an account to build your room');}},'Create account'),
      h('button',{class:'btn block',onclick:()=>{introDone();authSheet('signin');}},'Sign in'))));
  show(0);restart();
}
/* a Chat and paint studio you tap away from is parked, not closed: it keeps running behind the other pages and you land back exactly where you were */
function killParked(){const P=App.parked;if(!P)return;App.parked=null;try{P.teardown&&P.teardown();}catch(e){}try{P.view.remove();}catch(e){}document.querySelectorAll('.sp-park').forEach(e=>e.remove());}
function parkPill(){
  document.querySelectorAll('.sp-park').forEach(e=>e.remove());const P=App.parked;if(!P)return;
  const pill=h('div',{class:'sp-park'},h('button',{class:'sp-park-go',onclick:()=>go('#/space/'+P.id)},h('i',{class:'ent-dot'}),'Back to your studio'),h('button',{class:'sp-park-x','aria-label':'Leave the studio',onclick:async()=>{if(await confirmBox('Leave the studio?','Your painting is saved. You can come back to it any time.','Leave',true)){const Q=App.parked;killParked();try{Q.leaveRpc&&Q.leaveRpc();}catch(e){}}}},icon('close')));
  document.body.appendChild(pill);
  const t=setInterval(()=>{if(!App.parked||!App.parked.alive()){clearInterval(t);if(App.parked&&!App.parked.alive())killParked();else pill.remove();}},2000);
}
function route(){
  /* remember the last page, so reopening the app returns to it */
  try{if(location.hash&&!/^#\/?(login|signin|reset|auth)/.test(location.hash))localStorage.setItem('ow_last',location.hash);}catch(e){}
  document.querySelectorAll('.sheet-ov,.dlg-ov,.sp-tip').forEach(e=>e.remove());const hs=decodeURIComponent(location.hash.replace(/^#\/?/,''));
  if(App.parked&&(!Auth.user||!App.parked.alive()))killParked();
  const K=App.keep;
  if(K&&App.teardown&&Auth.user&&K.alive()&&hs!=='space/'+K.id){App.parked=K;App.keep=null;App.teardown=null;try{K.pause();}catch(e){}parkPill();}
  else{teardown();App.keep=null;}
  if(App.parked&&hs.startsWith('space/')&&hs!=='space/'+App.parked.id)killParked();
  if(App.parked&&hs==='space/'+App.parked.id){const P=App.parked;App.parked=null;document.querySelectorAll('.sp-park').forEach(e=>e.remove());$view().replaceWith(P.view);$nav().classList.add('hide');App.route=hs;App.hadRoute=true;App.teardown=P.teardown;App.keep=P;try{P.resume();}catch(e){}requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));return;}
  App.hadRoute=App.route!=='';App.route=hs||'wall';
  document.title="OpenWalls · Discover what's on everyone's walls";
  if(hs==='draw'){App.route='draw';return OWDuo.view();}
  if(hs==='meet'||hs.startsWith('meet/')){App.route='meet';return OWStranger.view(hs.slice(5)?decodeURIComponent(hs.slice(5)):null);}
  try{if(Auth.user&&!Auth.guest)localStorage.setItem('ow_member','1');}catch(e){}
  if(Auth.guest&&hs.startsWith('@'))return visitView(hs.slice(1).toLowerCase());
  if(!Auth.user||Auth.guest){App.route='welcome';return OWHome.landing();}
  /* the old Wall, Rooms tab, communities, activities, forums, spaces and arena are hidden: the app is chat first */
  if(/^(welcome|discover|communities|spaces|scheduled|battles?|battle\/.*|arena.*|ads|c\/.*|plans|wallet)$/.test(hs)){history.replaceState(null,'','#/');App.route='';return OWHome.app();}
  if(hs==='')return OWHome.app();
  if(hs==='wall')return wallView();
  if(hs.startsWith('@'))return visitView(hs.slice(1).toLowerCase());
  if(hs.startsWith('chat/'))return chatView(hs.slice(5).toLowerCase());
  if(hs==='scheduled')return Spaces.scheduledPage();
  if(hs==='photo-art'){history.replaceState(null,'','#/discover');return route();}
  if(hs==='arena-history')return OWArenaGallery.history();
  if(hs==='arena'||hs.startsWith('arena/'))return OWArena.view(hs.slice(6));
  if(hs==='plans')return OWPlans.pricingPage();
  if(hs==='paint'||hs==='gist')return gistView();if(hs==='solo')return soloView();
  if(hs==='explore')return exploreView();
  if(hs==='communities')return OWCommunity.browse();
  if(hs.startsWith('list/'))return OWFeed.listView(hs.slice(5));
  if(hs.startsWith('art/'))return OWFeed.artView(hs.slice(4));
  if(hs.startsWith('activity/'))return OWActivity.thread(hs.slice(9));
  if(/^c\/[^/]+\/room$/.test(hs))return visitView('',hs.split('/')[1]);
  if(/^c\/[^/]+\/edit$/.test(hs))return editorView(hs.split('/')[1]);
  if(hs.startsWith('c/')){const m=hs.slice(2).split('/a/');return OWCommunity.view(m[0],m[1]);}
  if(hs==='battles')return OWBattle.list();
  if(hs.startsWith('battle/'))return OWBattle.view(hs.slice(7));
  if(hs.startsWith('space/'))return Spaces.room(hs.slice(6));
  if(hs==='forum'||hs.startsWith('forum/')||hs.startsWith('topic/')){appFlags().then(F=>{if(F.forum!==true){history.replaceState(null,'','#/discover');return discoverView();}return hs==='forum'?OWForum.boardView(null):hs.startsWith('forum/')?OWForum.boardView(hs.slice(6)):OWForum.topicView(hs.slice(6));});return;}
  if(hs==='forum')return OWForum.boardView(null);
  if(hs.startsWith('forum/'))return OWForum.boardView(hs.slice(6));
  if(hs.startsWith('topic/'))return OWForum.topicView(hs.slice(6));
  switch(hs){case'spaces':appFlags().then(F=>{if(F.live_spaces!==true){history.replaceState(null,'','#/discover');return discoverView();}return Spaces.discover();});return;case'discover':return discoverView();case'inbox':return inboxView();case'me':return meView();case'edit':return editorView();case'avatar':return avatarView();case'ads':return adsView();default:return OWHome.app();}
}
window.addEventListener('hashchange',route);
(function boot(){
  const ld=document.getElementById('ldlogo');if(ld)ld.append(logoEl(84));
  {const sp=new URLSearchParams(location.search),rf=sp.get('reference')||sp.get('trxref');if(rf&&/^OWAD-/.test(rf))history.replaceState(null,'',location.pathname+location.search+'#/ads');}
  /* coming back from Paystack: land on the session that was paid for (or Me for the monthly plan), not the homepage */
  {const sp=new URLSearchParams(location.search),rf=sp.get('reference')||sp.get('trxref');if(rf&&/^OW(P[SM]|WL)-/.test(rf)){let r=null;try{r=JSON.parse(sessionStorage.getItem(/^OWWL-/.test(rf)?'ow_pa_ret':'ow_plan_ret')||'null');}catch(e){}let back=null;try{back=localStorage.getItem('ow_last');}catch(e){}if(!(back&&/^#\/\S+/.test(back)))back=r&&r.space?'#/space/'+r.space:'#/me';history.replaceState(null,'',location.pathname+location.search+back);}}
  /* opened fresh (no page in the address): go back to where the person was */
  if(!location.hash||/^#\/?$/.test(location.hash)){try{const l=localStorage.getItem('ow_last');if(l&&/^#\/\S+/.test(l)&&!new URLSearchParams(location.search).get('room'))history.replaceState(null,'',location.pathname+location.search+l);}catch(e){}}
  const q=new URLSearchParams(location.search).get('room');if(q&&!location.hash)history.replaceState(null,'',location.pathname+'#/@'+q);
  Auth.on(ev=>{if((ev==='signin'||ev==='signout')&&!/^(edit|@|chat|meet|draw|space\/)/.test(App.route))route();});
  Auth.on(ev=>{if(ev==='signout')setAppBadge(0);});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshUnread();});
  Auth.init().then(()=>{route();setTimeout(()=>{try{OWPlans.checkReturn();}catch(e){}},400);setTimeout(()=>{try{OWPaint.photoArtReturn();}catch(e){}},700);try{if(Auth.user)OWTv.restore(Auth.user.id);}catch(e){}
    if(Auth.user&&window.OWA&&OWA.prefetch){let g='f';try{g=(JSON.parse(localStorage.getItem('ow_avatar')||'{}').g)||'f';}catch(e){}OWA.prefetch([g]);setTimeout(()=>OWA.prefetch(['m','f']),5000);}
    refreshUnread();onboard();setTimeout(()=>{try{OWPaint.photoArtCheck();}catch(e){}},1500);[25000,60000].forEach(ms=>setTimeout(()=>{try{if(Auth.user&&!onboarding&&!/^(space\/|edit|chat)/.test(App.route))PWA.nudge();}catch(e){}},ms));ensureRoom().then(()=>setTimeout(()=>OWPrev.ensureMine(),4000));}).catch(()=>route());
  Auth.on(ev=>{if(ev==='signin'){onboard();}if(ev==='signin')ensureRoom().then(()=>setTimeout(()=>OWPrev.ensureMine(),4000));});
  /* when the connection comes back, reload what is on screen by itself (never inside a room, editor, chat or space, where it would interrupt) */
  let wasOff=!navigator.onLine;
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){try{OWPaint.photoArtCheck();}catch(e){}}});
  window.addEventListener('offline',()=>{wasOff=true;});
  window.addEventListener('online',()=>{if(!wasOff&&!document.querySelector('.empty-state,.spin-wrap'))return;wasOff=false;
    setTimeout(()=>{if(!navigator.onLine)return;toast('Back online','ok');if(/^(edit|@|chat|space\/)/.test(App.route))return;try{route();refreshUnread();}catch(e){}},600);});
  window.__ready=true;const l=document.getElementById('loading');setTimeout(()=>l&&l.classList.add('gone'),250);
  try{sessionStorage.removeItem('ow_try');}catch(e){}
  PWA.init();
})();
