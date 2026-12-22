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

const roomUrl=u=>CFG.pretty?CFG.site+'r/'+u:CFG.site+'#/@'+u;
const ytId=u=>{try{const x=new URL(u);if(/youtu\.be$/.test(x.hostname))return x.pathname.slice(1);if(/youtube\.com$/.test(x.hostname)){if(x.searchParams.get('v'))return x.searchParams.get('v');const m=x.pathname.match(/\/(embed|shorts)\/([\w-]+)/);if(m)return m[2];}}catch(e){}return null;};
const go=hash=>{if(location.hash===hash)route();else location.hash=hash;};
/* every page gets a brand new #view element: a slow page that finishes loading after you have moved on writes into the old, removed element, so two pages can never end up joined together */
function setView(full){const old=$view(),v=old.cloneNode(false);old.replaceWith(v);v.classList.toggle('full',!!full);[...v.classList].forEach(c=>{if(/^(sp-|pt-|intro-|ar-|bt-|ui-|lp-|ap-|st-|px-|wd-|cp-|og-|mx-|dw-)/.test(c))v.classList.remove(c);}); /* nothing from the previous page (a Chat and paint space, an intro, a painting end page) may stay on the new one */v.scrollTop=0;v.replaceChildren();$nav().classList.toggle('hide',!!full);return v;}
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
async function refreshUnread(){return;const n=await Store.unread();setAppBadge(n);if(n>unreadN&&unreadReady&&!/^chat\//.test(App.route)&&window.OWSound)OWSound.play('note');unreadReady=true;if(n!==unreadN){unreadN=n;const m=App.route.split('/')[0];if(['wall','discover','inbox','me'].includes(m||'wall'))drawNav(m||'wall');}}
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
  if(!Auth.user){authSheet('signup','Create an account to build your wall');return;}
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
    const eye2=h('button',{type:'button',class:'pw-eye','aria-label':'Show password'},icon('eye'));eye2.onclick=()=>{const s=pw2.type==='password';pw2.type=s?'text':'password';eye2.replaceChildren(icon(s?'eyeOff':'eye'));};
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
      field('Email',em),mode==='reset'?null:field('Password',h('div',{class:'pw-wrap'},pw,eye)),mode==='signup'?field('Confirm password',h('div',{class:'pw-wrap'},pw2,eye2)):null,err,go1,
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
    const av=h('span',{class:'muted small-t'},'Your name and username are shown on your wall.');
    const save=h('button',{class:'btn primary block',onclick:()=>guard(save,async()=>{const r=await Auth.saveProfile({display_name:dn.value.trim()||null,username:un.value,bio:bio.value.trim()||null});if(r.error)throw r.error;toast('Saved','ok');close();route();})},'Save');
    body.append(h('div',{style:{display:'flex',alignItems:'center',gap:'12px',marginBottom:'14px'}},avatarEl(p,'lg'),av),field('Name',dn),h('label',{class:'field'},h('span',{class:'f-label'},'Username'),un,hint),field('Bio',bio),save);
  });
}

/* ---------- MAIN WALL: an exhibition of everyone's rooms ---------- */

const vfy=()=>h('span',{class:'vfy',title:'Verified by OpenWalls','aria-label':'Verified'},'\u2713');

/* like, comment and follow right on a room card */



const WALL_SEED=Math.random().toString(36).slice(2,8);

/* creators: just their pictures, in a row at the top of the wall. A glowing ring means they are live. */

/* ---------- Discover feed: activities (real live and upcoming sessions) + topic chips ---------- */
const FEED_CHIPS=[['for','For you'],['act','Activities'],['rooms','Rooms'],['interests','Interests'],['lists','Lists'],['Art','Artwork',/art|paint|draw|design/i],['Music','Music',/music|afro|song|beat|dj/i],['Movies','Movies',/movie|film|nollywood|cinema|series|tv/i],['Football','Football',/football|soccer|chelsea|arsenal|premier|league/i],['Anime','Anime',/anime|manga|otaku/i],['Fashion','Fashion',/fashion|style|outfit|design/i],['Travel','Travel',/travel|trip|tour/i],['Technology','Technology',/tech|code|gadget|ai\b/i],['Food','Food',/food|cook|recipe|kitchen/i]];
const PRIM_CHIPS=['for','act','rooms','interests','lists','Art'],INT_CHIPS=['Music','Movies','Football','Anime','Fashion','Travel','Technology','Food'];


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



const tcard=r=>h('button',{class:'tcard',onclick:()=>go('#/@'+r.username)},OWPrev.node(r,'pshot',''),h('div',{class:'tb'},avatarEl({avatar_url:r.avatar_url,display_name:r.display_name,username:r.username},'sm'),h('div',null,h('b',null,roomLabel(r)),h('span',{class:'s'},'@'+r.username+(+r.people>0?' \u00b7 '+r.people+(+r.people===1?' person':' people')+' in the room':'')))));



/* ---------- ME ---------- */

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
      b.append(h('p',{class:'pl-p'},'This permanently deletes your account, your wall, your pictures and artworks, your messages and your spaces. It cannot be undone.'),
        bal>0?h('p',{class:'pl-p',style:{color:'#b3261e'}},'Your wallet still has \u20a6'+Math.round(bal/100).toLocaleString('en-NG')+'. It cannot be withdrawn and will be lost.'):null,
        field('To confirm, type DELETE',t),
        h('button',{class:'btn danger block',style:{marginTop:'10px'},onclick:e=>guard(e.currentTarget,async()=>{
          if(t.value.trim()!=='DELETE'){toast('Type DELETE to confirm','err');return;}
          let r;try{r=await sb.functions.invoke('delete-account',{body:{confirm:'DELETE'}});}catch(x){r={error:x};}
          let d=r.data;if(r.error&&r.error.context&&r.error.context.json){try{d=await r.error.context.json();}catch(x){}}
          if(!d||!d.ok){toast((d&&d.error)||'We could not delete your account. Try again.','err');return;}
          c();try{await Auth.signOut();OWTv.stopMusic();}catch(x){}
          try{localStorage.clear();sessionStorage.clear();}catch(x){}
          toast('Your account has been deleted','ok');go('#/');})},'Delete my account forever'),
        h('button',{class:'btn ghost block',onclick:c},'Keep my account'));
    });
    body.append(h('div',{class:'list'},
      (()=>{const lab=h('span',{class:'grow'},'Appearance: '+(Theme.get()==='dark'?'Dark':'Light'));return h('button',{onclick:()=>{const t=Theme.toggle();lab.textContent='Appearance: '+(t==='dark'?'Dark':'Light');}},icon('sliders'),lab);})(),
      h('button',{onclick:()=>msg('suggestion','Suggestion','What would make OpenWalls better?')},icon('sliders'),h('span',{class:'grow'},'Suggestions')),
      h('button',{onclick:()=>msg('complaint','Complaint','Tell us what went wrong')},icon('lock'),h('span',{class:'grow'},'Complaint')),
      Auth.isAdmin?h('button',{onclick:()=>OWMod.adminSheet()},icon('lock'),h('span',{class:'grow'},'Reports (admin)')):null,
      h('button',{onclick:pw},icon('lock'),h('span',{class:'grow'},'Change password')),
      h('button',{onclick:del},icon('lock'),h('span',{class:'grow'},'Delete my account')),
      h('button',{onclick:async()=>{if(!await confirmBox('Log out of all devices?','You will be signed out here and on every other phone or computer.','Log out everywhere',true))return;
        try{await sb.auth.signOut({scope:'global'});}catch(e){}
        try{await Auth.signOut();OWTv.stopMusic();}catch(e){}close();toast('Signed out everywhere');go('#/');}},icon('lock'),h('span',{class:'grow'},'Log out of all devices')),
      null));
  });
}

function artworksHub(){
  sheet('Artworks',(body,close)=>{
    const row=(ic,t,sub,fn)=>h('button',{onclick:()=>{close();setTimeout(()=>{try{fn();}catch(e){toast('Not available right now','err');}},200);}},icon(ic),h('span',{class:'grow'},h('b',null,t),h('span',{style:{display:'block',fontSize:'12.5px',opacity:.7}},sub)));
    body.append(h('div',{class:'list'},
      row('palette','My artworks','Your paintings, ready to hang on your wall',()=>OWPaint.myArtworks()),
            row('cam','My photo artworks','Your photos painted in Afrocentric Retro-Pop style',()=>OWPortrait.mine('photo'))));
  });
}
async function meView(){
  const v=setView(false);drawNav('me');
  if(!Auth.user){go('#/');return;}
  v.append(spinner());if(!Auth.profile){try{await Auth._load(Auth.user);}catch(e){}}
  const p=Auth.profile||{};
  let mine=null;try{mine=await Store.mine();}catch(e){console.warn(e);}
  const room=mine&&mine.room;
  let vis=0;try{const rv=await sb.rpc('ow_my_wall_visits');if(!rv.error)vis=+rv.data||0;}catch(e){}
  v.replaceChildren(h('div',{class:'pg-head'},h('div',{class:'brand'},logoEl(30),h('b',null,'OpenWalls')),themeButton('dsc-ic')),
    h('div',{class:'me-card'},avatarEl(p,'lg'),h('h3',null,'@'+(p.username||'you')),p.bio?h('p',null,p.bio):null,h('p',{class:'me-visits'},vis+(vis===1?' wall visit':' wall visits')),h('button',{class:'btn small',onclick:editProfileSheet},'Edit profile')),
    h('div',{class:'me-acts'},
      h('button',{class:'btn block coral',onclick:()=>go('#/challenge')},icon('brush'),'Paint Challenge')),
    h('div',{class:'me-games'},h('small',null,'Play for your country'),h('div',{class:'me-gr'},...OWCountry.ACTS.map(a=>h('button',{class:'me-g g-'+a.id,onclick:()=>go('#/play/'+a.id)},h('span',{class:'me-gi'},a.ic),h('b',null,({draw:'Draw',colormix:'Colour',pixel:'Pixel',balloon:'Balloons',dodge:'Dodge',wordduel:'Words'})[a.id]||a.name))))),
    h('div',{class:'roomcard'},room?OWPrev.node(Object.assign({},room,{id:room.id}),'pshot','Your wall'):h('div',{class:'pshot ph'},'Your wall is empty. Paint something, then hang it here.'),
      h('div',{class:'row'},h('button',{class:'btn coral',onclick:()=>go('#/edit')},'Hang on my wall'),room?h('button',{class:'btn light',onclick:()=>go('#/@'+p.username)},'View'):null,room?h('button',{class:'btn light',onclick:()=>shareRoom(p.username,room.name,room.visibility)},'Share'):null)),
    h('div',{class:'list'},
      h('button',{onclick:()=>settingsSheet()},icon('sliders'),h('span',{class:'grow'},'Settings')),
      h('button',{onclick:()=>go('#/gallery')},icon('frame'),h('span',{class:'grow'},'OpenWalls gallery')),
      PWA.canInstall()?h('button',{onclick:()=>PWA.install()},icon('download'),h('span',{class:'grow'},'Install OpenWalls')):null,
      updRow(),
      Auth.isAdmin?h('button',{onclick:()=>{location.href='admin.html';}},icon('lock'),h('span',{class:'grow'},'Admin')):null,
      h('button',{onclick:async()=>{try{await Auth.signOut();OWTv.stopMusic();}catch(e){}toast('Signed out');go('#/');}},icon('lock'),h('span',{class:'grow'},'Sign out')),
    null));
}


function photoSheet(R,name,hasMe){
  sheet('Take a photo',(body,close)=>{
    let withMe=hasMe,url='';const img=h('img',{style:{width:'100%',borderRadius:'12px',display:'block'},alt:'Photo preview'});
    const snap=()=>{try{url=(!withMe&&R.hiPhoto&&R.hiPhoto(2400))||R.photo(withMe);img.src=url;}catch(e){toast('Could not take the photo','err');}};
    const seg=h('div',{class:'seg'});
    const ps=()=>seg.replaceChildren(h('button',{class:withMe?'on':'',onclick:()=>{withMe=true;ps();snap();}},'With me'),h('button',{class:withMe?'':'on',onclick:()=>{withMe=false;ps();snap();}},'Room only'));
    if(hasMe)ps();
    const fname=()=>'openwalls-'+(name||'room').replace(/[^a-z0-9]+/gi,'-').toLowerCase()+(/^data:image\/jpeg/.test(url)?'.jpg':'.png'),ftype=()=>/^data:image\/jpeg/.test(url)?'image/jpeg':'image/png';
    const blob=()=>fetch(url).then(r=>r.blob());
    body.append(img,hasMe?h('div',{class:'field',style:{marginTop:'10px'}},seg):null,
      h('button',{class:'btn coral block',style:{marginTop:'10px'},onclick:()=>{const a=h('a',{href:url,download:fname()});document.body.append(a);a.click();a.remove();toast('Photo saved','ok');}},'Save photo'),
      navigator.canShare?h('button',{class:'btn block',style:{marginTop:'8px'},onclick:async()=>{try{const f=new File([await blob()],fname(),{type:ftype()});if(navigator.canShare({files:[f]}))await navigator.share({files:[f],title:name||'OpenWalls'});else toast('Sharing images is not supported here');}catch(e){}}},'Share'):null);
    snap();
  });
}


/* join a private room with a code the owner shared */


/* the owner's invite code: show it, copy it, share the link, or make a new one */

async function shareRoom(username,name,vis){
  let url=roomUrl(username);
  if(vis==='private'){try{url+='/'+await Store.inviteCode();}catch(e){toast('Could not make the invite link','err');return;}}
  const gal=String(username).toLowerCase()==='openwalls',mine=Auth.user&&Auth.profile&&Auth.profile.username===username;
  const ttl=gal?'The OpenWalls Gallery':'A wall on OpenWalls',txt=mine?'Come and see the paintings on my wall on OpenWalls':'Have a look at this wall on OpenWalls';
  if(navigator.share){try{await navigator.share({title:ttl,text:txt,url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
  if(await copyText(url))toast('Wall link copied','ok');else dialog({title:'Your wall link',body:url});
}
/* choose paintings (from My artworks) to feature on the room card; at most 2 */

function roomSettings(room,done){
  sheet('Wall settings',(body,close)=>{
    const nm=h('input',{type:'text',maxlength:'60',value:room.name||''});
    const ds=h('textarea',{maxlength:'120',rows:'2',placeholder:'A line about your wall',value:''});ds.value=(room.theme&&room.theme.desc)||'';
    const save=h('button',{class:'btn primary block',style:{marginTop:'14px'},onclick:()=>guard(save,async()=>{room.name=nm.value.trim()||'My wall';room.theme=Object.assign({},room.theme);{const dd=ds.value.trim().slice(0,120);if(dd)room.theme.desc=dd;else delete room.theme.desc;}delete room.theme.featured;await Store.saveRoom(room);toast('Saved','ok');close();done&&done();})},'Save');
    body.append(field('Wall name',nm),field('Description',ds),save);
  });
}

/* ---------- starter room: an improved Lagos living room ---------- */
function starterRoom(){
  const room={name:'My wall',size:'medium',width:6,depth:3.2,height:2.4,theme:{key:'lagos',wall:'#efe4d3',floor:'#d4a066'},categories:[],visibility:'public'};
  const f=(type,x,z,rot,extra)=>Object.assign({id:uuid(),kind:'furniture',type,x,y:0,z,rot:rot||0,scale:1,color:null,z_index:0,props:{}},extra||{});
  /* one facing wall, a floor, a sofa and a lamp: the paintings go on the wall */
  const items=[f('sofa',-.2,-1.1,0,{color:'#f0f2fb'}),f('floor_lamp',2.4,-1.25)];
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
  if(!Auth.user){go('#/me');authSheet('signin','Sign in to edit your wall');return;}
  const v=setView(true);const host=h('div',{class:'room'});v.append(host);
  if(!OWRoom.supported()){host.append(empty('3D is not available on this device','Try another browser or device to build your wall.',h('button',{class:'btn',onclick:()=>go('#/me')},'Back')));return;}
  host.append(spinner('Opening your wall…'));
  /* cslug: building the 3D room of a community instead of your own room */
  let CM=null;const backTo=cslug?'#/c/'+cslug:'#/me';
  let data;try{
    if(cslug){let g=await Store.communityRoom(cslug);if(!g||!(g.is_me||g.can_build))throw new Error('Only the owner or a moderator can build this room');
      if(!g.room){await Store.communityRoomEnsure(g.community.id);g=await Store.communityRoom(cslug);}
      CM=g.community;data={room:g.room,items:g.items||[]};}
    else data=await Store.mine();
  }catch(e){host.replaceChildren(empty('Could not open your wall',friendlyError(e),h('button',{class:'btn',onclick:()=>go(backTo)},'Back')));return;}
  let fresh=false;if(!data){const st=starterRoom();data={room:st.room,items:st.items};fresh=true;}
  host.replaceChildren();
  let room=data.room,dirty=fresh,saving=false,savedIds=new Set(fresh?[]:data.items.map(i=>i.id)),timer=0,panel=null,statusEl=h('span',{class:'save'},fresh?'Not saved yet':'Saved'),titleEl=h('b',null,'My wall');
  const card=h('div',{class:'room-card'});host.append(card);
  const R=new OWRoom(card,{edit:true,zoomUI:true,onHistory:()=>{try{hist();}catch(e){}},onSelect:it=>showPanel(it),onChange:()=>{dirty=true;statusEl.textContent='Unsaved changes';clearTimeout(timer);timer=setTimeout(()=>save(),2200);}});
  window.__room=R;
  R.load(room,data.items);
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
      if(withPreview&&items.length){say('Saving preview…');try{const url=await OWRoom.preview(rm,items,960,620);const path=await Store.uploadPreview(url);rm.theme=Object.assign({},rm.theme,{preview:path,pv:Date.now(),pvv:9});if(R&&R.alive)R.room.theme=rm.theme;room.theme=rm.theme;await Store.saveRoom(rm);stale=false;}catch(e){console.warn('preview',e);}}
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
    undoB,redoB,h('button',{class:'rbtn','aria-label':'Reset camera',onclick:()=>R.resetCamera()},icon('reset')),h('button',{class:'rbtn dark',onclick:finish},'Done')));
  const hist=()=>{undoB.disabled=!R.canUndo();redoB.disabled=!R.canRedo();};hist();
  const tabs={};let active=null;
  const dock=h('div',{class:'dock'},h('div',{class:'bar'},
    ...[['hang','Paintings','frame',()=>paintingPicker()],['furn','Furniture','sofa',()=>catalogue('living')],['col','Colours','palette',()=>colourSheet()],['share','Share','share',async()=>{await save();if(!room.id){toast('Save your wall first','err');return;}shareRoom(Auth.profile.username,room.name,room.visibility);}]].map(([k,l,ic,fn])=>h('button',{class:'dk',onclick:fn},icon(ic),h('span',null,l)))));
  host.append(dock,h('div',{class:'hint'},'Tap Paintings to hang one · drag it where you want it'));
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
    const f=await pickPhoto({title:'Use this image as a poster?',text:'It will be shown on your wall to everyone who visits your wall.',ok:'Use it'});if(!f)return;
    await guard(null,async()=>{toast('Uploading\u2026');const up=await Store.uploadPicture(f,{alpha:true});const asp=(up.width/up.height)||.7,hh=+Math.sqrt(.54/asp).toFixed(3),w=+(hh*asp).toFixed(3);
      if(swapId)R.update(swapId,{image_path:up.path,width:w,height:hh,props:Object.assign({},(R.get(swapId)||{}).props,{art:true,adj:undefined,alpha:up.alpha||undefined})});
      else R.addDecor(type||'poster',{image_path:up.path,width:w,height:hh,props:up.alpha?{art:true,alpha:true}:{art:true}});
      toast('Poster added. Drag it where you want it.','ok');});
  }
  function paintingPicker(swapId){
    sheet(swapId?'Choose another painting':'Hang a painting',async(body,close)=>{
      body.append(spinner());
      let r;try{r=await sb.from('paint_artworks').select('id,image_path,title,space_title,created_at').eq('user_id',Auth.user.id).order('created_at',{ascending:false}).limit(60);}catch(e){r={error:e};}
      if(r.error||!(r.data||[]).length){body.replaceChildren(empty('No paintings yet','Paint something first, then hang it here.'),h('button',{class:'btn coral block',style:{marginTop:'12px'},onclick:()=>{close();(async()=>{try{await save();}catch(e){}go('#/draw');})();}},'Draw with someone'),h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>{close();(async()=>{try{await save();}catch(e){}go('#/me');setTimeout(()=>OWHome.soloSheet(),500);})();}},'Paint solo'));return;}
      const hang=a=>{const im=new Image();im.onload=()=>{const asp=(im.naturalWidth||4)/(im.naturalHeight||5),hh=+Math.sqrt(.63/asp).toFixed(3),w=+(hh*asp).toFixed(3);close();
          if(swapId)R.update(swapId,{image_path:a.image_path,width:w,height:hh,props:Object.assign({},(R.get(swapId)||{}).props,{art:true,adj:undefined})});else R.addDecor('artwork',{image_path:a.image_path,width:w,height:hh,props:{art:true}});};
        im.onerror=()=>toast('Could not load that painting','err');im.src=publicUrl('room-images',a.image_path);};
      body.replaceChildren(h('p',{class:'f-hint',style:{margin:'0 0 8px'}},'Tap a painting to hang it on the wall you are facing.'),h('div',{class:'pt-gg pt-scroll'},r.data.map(a=>h('button',{class:'pt-gc',style:{padding:0,position:'relative'},'aria-label':a.title||'Painting',onclick:()=>hang(a)},h('img',{src:publicUrl('room-images',a.image_path),alt:a.title||'Painting',loading:'lazy'}),OWCountry.xTile(a,()=>{close();paintingPicker(swapId);})))));
    });
  }
  function catalogue(start,only){
    sheet(only?'Wall decorations':'Add to your wall',(body,close)=>{
      let cat=start;const tabsEl=h('div',{class:'scrollx',style:{padding:'0 0 10px'}}),grid=h('div',{class:'cat-grid'});
      const paint=()=>{
        if(!only)tabsEl.replaceChildren(...OW.CATS.filter(([k])=>!HIDE_CATS.includes(k)).map(([k,l])=>h('button',{class:'chip'+(k===cat?' on':''),onclick:()=>{cat=k;paint();}},l)));
        const noPic=d=>!(d.img||d.id==='collage'||d.id==='noticeboard');const list=[...OW.FURN,...OW.DECOR].filter(noPic).filter(d=>only?d.deco&&d.cat==='wall'||d.cat==='decor'&&d.deco:d.cat===cat||(d.deco&&d.cat===cat));
        const lst=only?list:[...OW.FURN,...OW.DECOR].filter(noPic).filter(d=>d.cat===cat&&!['tv','speaker','mic_stand','paint_table','easel'].includes(d.id)).concat(cat==='decor'?OW.FURN.filter(d=>d.id==='speaker'):[]);
        grid.replaceChildren(...lst.filter(d=>!HIDE_TYPES.includes(d.id)).map(d=>{const im=h('img',{alt:'',width:112,height:112});const b=h('button',{class:'cat',onclick:()=>addFromCatalogue(d,close)},im,d.name,d.tag?h('span',{class:'cat-tag'},d.tag):null);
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
  function colourSheet(){
    sheet('Wall and floor colours',(body)=>{
      const floors=h('div',{class:'fl-row'}),walls=h('div',{class:'fl-row'});
      const paint=()=>{
        const cur=(R.room.theme&&R.room.theme.floor)||'',FC=[['','Default'],['#ffffff','White'],['#111111','Black'],['#8a8f98','Grey'],['#f1e6d0','Cream'],['#d8b98a','Light wood'],['#7a5230','Dark wood'],['#c9a26b','Sand'],['#3b5bdb','Blue'],['#2f9e6f','Green'],['#e8749a','Pink'],['#c0392b','Red'],['#7b4dff','Purple']];
        floors.replaceChildren(...FC.map(([c,l])=>h('button',{class:'fl-sw'+(cur.toLowerCase()===c?' on':''),'aria-label':l,title:l,onclick:()=>{R.setFloor(c);paint();}},h('i',{style:{background:c||'repeating-linear-gradient(45deg,#e6dcc8,#e6dcc8 5px,#f6efe4 5px,#f6efe4 10px)'}}),h('span',null,l))),
          h('label',{class:'fl-sw fl-own'+(cur&&!FC.some(x=>x[0]===cur.toLowerCase())?' on':'')},h('i',{style:{background:'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'}}),h('span',null,'Your colour'),h('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(cur)?cur:'#ffffff',onchange:e=>{R.setFloor(e.target.value);paint();}})));
        const wc=(R.room.theme&&R.room.theme.wall)||'',WC=[['','Default'],['#ffffff','White'],['#f1e6d0','Cream'],['#d9d2f0','Lilac'],['#f4a28c','Coral'],['#9bc4a8','Sage'],['#a9c7ee','Sky'],['#f2c94c','Yellow'],['#8a8f98','Grey'],['#232a4a','Navy'],['#111111','Black'],['#7b4dff','Purple']];
        walls.replaceChildren(...WC.map(([c,l])=>h('button',{class:'fl-sw'+(wc.toLowerCase()===c?' on':''),'aria-label':l,title:l,onclick:()=>{R.setWall(c);paint();}},h('i',{style:{background:c||'repeating-linear-gradient(45deg,#e6dcc8,#e6dcc8 5px,#f6efe4 5px,#f6efe4 10px)'}}),h('span',null,l))),
          h('label',{class:'fl-sw fl-own'+(wc&&!WC.some(x=>x[0]===wc.toLowerCase())?' on':'')},h('i',{style:{background:'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'}}),h('span',null,'Your colour'),h('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(wc)?wc:'#ffffff',onchange:e=>{R.setWall(e.target.value);paint();}})));
      };paint();
      body.append(h('div',{class:'f-label',style:{margin:'4px 0 8px'}},'Wall colour'),walls,h('div',{class:'f-label',style:{margin:'14px 0 8px'}},'Floor tile colour'),floors);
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
      nm.addEventListener('change',()=>{room.name=nm.value.trim()||'Open room';R.room.name=room.name;R.changed();});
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
      ib('trash','Remove',async()=>{if(await confirmBox('Remove this?','It will be taken out of your wall.','Remove',true)){R.remove(it.id);}},'danger'),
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
    if(t==='speaker')return Object.assign(C,{link:false,tl:'Playlist or vibe',tp:'Playlist or vibe',dp:'What visitors will hear',lh:'Paste a YouTube, Spotify, SoundCloud or Audiomack link. It plays right inside the room.',lp:'Music link',sheet:'Speaker'});
    if(t==='tv')return Object.assign(C,{link:false,tl:'What is on?',tp:'What is on?',dp:'About this video',lh:'Paste a YouTube or Vimeo link. It plays on the screen for everyone in the room.',lp:'Video link',sheet:'TV'});
    if(t==='record_player')return Object.assign(C,{link:false,tl:'Song or album',tp:'Song or album',dp:'Artist, and why it matters to you',lh:'Paste a Spotify, Apple Music, YouTube or SoundCloud link to play it.',lp:'Music link',sheet:'Record player'});
    if(t==='laptop')return Object.assign(C,{link:false,tl:'Project or site name',tp:'Project or site name',dp:'What visitors will find',lh:'Visitors who tap the laptop can open this link.',lp:'Your site or project link',sheet:'Laptop'});
    if(t==='book_stack')return Object.assign(C,{link:false,tl:'Book title',tp:'Book title',dp:'Author, and what you thought',lh:'Add a link to read or buy the book.',lp:'Link to read or buy',sheet:'Books'});
    if(it.kind==='decor'&&def.img)return Object.assign(C,{link:false,tl:'Title of the picture',tp:'Title',dl:'About this picture',dp:'What it is about',lh:'Tapping the picture opens the link you add.',lp:'Optional link',sheet:'Picture details'});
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
  const home=()=>go(Auth.user&&!Auth.guest?'#/me':'#/');
  const v=setView(true);const host=h('div',{class:'room'});v.append(host,h('div',{class:'rtop'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>{if(history.length>1&&App.hadRoute)history.back();else home();}},icon('back'))));host.append(spinner('Opening wall…'));
  let d;try{d=await Store.byUsername(username,code);}catch(e){host.replaceChildren(empty('Could not open this wall',friendlyError(e),h('button',{class:'btn',onclick:home},'Back')));return;}
  if(!d||!d.room){host.replaceChildren(empty('Wall not found','This wall does not exist or has not been set up yet.',h('button',{class:'btn',onclick:home},'Back')));return;}
  const o=d.owner;
  host.replaceChildren();document.title='@'+o.username+' · OpenWalls';
  if(!Auth.user||Auth.guest){const pc=h('div',{class:'vs-promo'},h('b',null,'Like this wall?'),h('span',null,'Paint something and hang it on a wall of your own.'),h('div',{class:'row'},h('button',{class:'btn coral',onclick:()=>authSheet('signup','Create your free account to hang your paintings')},'Create my wall'),h('button',{class:'btn light',onclick:()=>pc.remove()},'Not now')));setTimeout(()=>{if(v.isConnected)v.append(pc);},6000);}
  let R=null;
  if(OWRoom.supported()){const card=h('div',{class:'room-card'});host.append(card);R=new OWRoom(card,{edit:false,zoomUI:true,onOpen:openItem,onToast:t=>toast(t)});R.load(d.room,d.items);App.teardown=()=>{R.destroy();document.title='OpenWalls';};}
  else{host.append(fallback(d));}
  if(!App.visited[d.room.id]&&!d.is_me){App.visited[d.room.id]=1;Store.visit(d.room.id);}
  if(!host.isConnected){try{R&&R.destroy();}catch(e){}return;} /* left the page while it was still loading */
  const top=h('div',{class:'rtop'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go(d.is_me?'#/me':'#/')},icon('back')),
    h('div',{class:'owner'},h('div',{class:'who'},h('b',null,'@'+o.username))),
    d.is_me?h('button',{class:'rbtn dark','aria-label':'Hang paintings',onclick:()=>go('#/edit')},icon('edit')):null,
    h('button',{class:'rbtn','aria-label':'Share wall',onclick:()=>shareRoom(o.username,'',d.room.visibility)},icon('share')),
    R?h('button',{class:'rbtn','aria-label':'Take a photo',onclick:()=>photoSheet(R,'@'+o.username,false)},icon('cam')):null);
  v.querySelector('.rtop').replaceWith(top);
  if(R){host.append(h('div',{class:'hint'},'Tap a painting to see it'));setTimeout(()=>{const x=host.querySelector('.hint');x&&x.remove();},6000);}
  host.append(socialBar(d,o));
  if(R){const lb=h('div',{class:'loadbar'},h('i'));host.append(lb);const iv=setInterval(()=>{lb.classList.toggle('on',R.loading>0);},250);const old=App.teardown;App.teardown=()=>{clearInterval(iv);old&&old();};}
  function openItem(it){
    if(!it||!it.image_path)return;
    /* a full-screen viewer: tap anywhere or press the cross to close */
    const lb=h('div',{class:'ow-lb',role:'dialog','aria-label':it.title||'Painting'});const close=()=>{lb.remove();document.removeEventListener('keydown',esc);};const t0=Date.now();const esc=e=>{if(e.key==='Escape')close();};
    const sp=spinner();const im=h('img',{alt:it.title||'Painting',style:{display:'none'}});im.crossOrigin='anonymous';im.decoding='async';im.onload=()=>{sp.remove();im.style.display='';};im.onerror=()=>{sp.remove();im.replaceWith(h('p',null,'This painting could not be loaded.'));};im.src=publicUrl('room-images',it.image_path);
    lb.append(h('button',{class:'ow-lb-x','aria-label':'Close',onclick:()=>{if(Date.now()-t0>=500)close();}},icon('close')),sp,im,it.title?h('b',null,it.title):null);lb.onclick=e=>{if(Date.now()-t0<500)return;if(e.target!==im)close();};
    document.addEventListener('keydown',esc);document.body.append(lb);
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
  return h('div',{class:'dock social'},h('div',{class:'bar'},rx,cm));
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


/* simple flat view for devices without WebGL: every picture on the walls as a gallery */
function fallback(d){
  const pics=d.items.filter(i=>i.kind==='decor'&&i.image_path);
  return h('div',{style:{position:'absolute',inset:0,overflow:'auto'}},h('div',{class:'fallback'},pics.length?pics.map(i=>h('button',{class:'fb',onclick:()=>i.link?openExternal(i.link):null},h('img',{src:publicUrl('room-images',i.image_path),alt:i.title||'',loading:'lazy'}),h('div',null,i.title||'Picture'))):[h('p',{class:'tag'},'This device cannot show the 3D room, and there are no pictures on the walls yet.')]));
}

/* ---------- router ---------- */
/* ---------- welcome page for new visitors ---------- */
const introSeen=()=>{try{return localStorage.getItem('ow_intro')==='1';}catch(e){return false;}};
const introDone=()=>{try{localStorage.setItem('ow_intro','1');}catch(e){}};


/* a Chat and paint studio you tap away from is parked, not closed: it keeps running behind the other pages and you land back exactly where you were */
function killParked(){const P=App.parked;if(!P)return;App.parked=null;try{P.teardown&&P.teardown();}catch(e){}try{P.view.remove();}catch(e){}document.querySelectorAll('.sp-park').forEach(e=>e.remove());}

function route(){
  /* remember the last page, so reopening the app returns to it */
  try{if(location.hash&&!/^#\/?(login|signin|reset|auth)/.test(location.hash))localStorage.setItem('ow_last',location.hash);}catch(e){}
  document.querySelectorAll('.sheet-ov,.dlg-ov,.sp-tip').forEach(e=>e.remove());const hs=decodeURIComponent(location.hash.replace(/^#\/?/,''));
  if(App.parked&&(!Auth.user||!App.parked.alive()))killParked();
  const K=App.keep;
  if(false){}
  else{teardown();App.keep=null;}
  if(App.parked&&hs.startsWith('space/')&&hs!=='space/'+App.parked.id)killParked();
  if(App.parked&&hs==='space/'+App.parked.id){const P=App.parked;App.parked=null;document.querySelectorAll('.sp-park').forEach(e=>e.remove());$view().replaceWith(P.view);$nav().classList.add('hide');App.route=hs;App.hadRoute=true;App.teardown=P.teardown;App.keep=P;try{P.resume();}catch(e){}requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));return;}
  App.hadRoute=App.route!=='';App.route=hs||'wall';
  document.title='OpenWalls: Can you beat the clock?';
  if(hs==='draw'){App.route='draw';return OWDuo.view();}
  if(hs==='gallery'||/^gallery\//.test(hs)){App.route='gallery';return OWGal.view(hs.split('/')[1]);}
  if(hs==='mix'){App.route='mix';return OWMix.view();}
  if(hs==='battle'){history.replaceState(null,'','#/dodge');return route();}
  if(hs==='wordduel'){App.route='play';return OWWord.view();}
  if(hs==='pixel'){App.route='play';return OWPix.view();}
  if(hs==='challenge'||hs.startsWith('challenge/')){App.route='play';return OWChallenge.view(hs.slice(10).replace(/^\//,''));}
  if(/^game\/[a-z]+$/.test(hs)){App.route='play';return OWGames.view(hs.slice(5));}
  if(hs==='dodge'){App.route='play';return OWDodge.view();}
  if(hs==='play'){App.route='play';return OWCountry.home();}
  if(hs==='play/all'){App.route='play';return OWCountry.ranking();}
  if(hs==='play/balloon'){history.replaceState(null,'','#/dodge');return route();}
  if(/^play\//.test(hs)){const a=OWCountry.ACTS.find(x=>x.id===hs.split('/')[1]);if(a&&a.route&&(!a.gated||OWMix.allowed())){history.replaceState(null,'',a.route);return route();}if(a)toast('Coming soon');history.replaceState(null,'','#/');return route();}/* colour mixing: testing, admin account only */
  /* chat with strangers is gone: the old meet links lead to drawing with someone */
  if(hs==='meet'||hs.startsWith('meet/')){history.replaceState(null,'','#/draw');App.route='draw';return OWDuo.view();}
  try{if(Auth.user&&!Auth.guest)localStorage.setItem('ow_member','1');}catch(e){}
  /* painting solo needs no account: only hanging a painting on a wall does */
  if(hs==='solo'){history.replaceState(null,'','#/challenge');return route();}
  if(hs.startsWith('space/')&&Auth.user)return Spaces.room(hs.slice(6));
  if(hs.startsWith('@'))return visitView(hs.slice(1).toLowerCase());/* anyone with the link can look at a wall, signed in or not */
  if(hs===''){App.route='home';return OWCountry.home();}
  if(!Auth.user||Auth.guest){history.replaceState(null,'','#/');App.route='home';return OWCountry.home();}
  /* signed in: the profile is home. Only the profile, drawing, solo painting, hanging paintings and walls exist */
  if(hs.startsWith('@'))return visitView(hs.slice(1).toLowerCase());
  if(hs==='edit')return editorView();
  if(hs.startsWith('space/'))return Spaces.room(hs.slice(6));
  if(Auth.loadFailed&&!Auth.profile){
    /* no connection yet: show a calm waiting screen, never an empty look-alike profile */
    App.route='me';
    const v=setView(false);drawNav('me');v.append(h('div',{style:{padding:'90px 24px',textAlign:'center'}},logoEl(56),h('h2',{style:{margin:'18px 0 6px'}},'Reconnecting\u2026'),h('p',{class:'tag'},'We are waiting for your connection. Your account will open as soon as it is back.'),h('button',{class:'btn',style:{marginTop:'14px'},onclick:()=>{Auth._retrying=false;Auth._retryLoad();toast('Trying again');}},'Try again')));
    return;
  }
  if(hs!=='me'){history.replaceState(null,'','#/');return route();}
  return meView();
}
window.addEventListener('hashchange',route);
(function boot(){
  const ld=document.getElementById('ldlogo');if(ld)ld.append(logoEl(84));
  {const sp=new URLSearchParams(location.search),rf=sp.get('reference')||sp.get('trxref');if(rf&&/^OWAD-/.test(rf))history.replaceState(null,'',location.pathname+location.search+'#/ads');}
  /* coming back from Paystack: land on the session that was paid for (or Me for the monthly plan), not the homepage */
  {const sp=new URLSearchParams(location.search),rf=sp.get('reference')||sp.get('trxref');if(rf&&/^OW(P[SM]|WL)-/.test(rf)){let r=null;try{r=JSON.parse(sessionStorage.getItem(/^OWWL-/.test(rf)?'ow_pa_ret':'ow_plan_ret')||'null');}catch(e){}let back=null;try{back=localStorage.getItem('ow_last');}catch(e){}if(!(back&&/^#\/\S+/.test(back)))back=r&&r.space?'#/space/'+r.space:'#/me';history.replaceState(null,'',location.pathname+location.search+back);}}
  /* opened fresh (no page in the address): go back to where the person was */
  if(false){try{const l=localStorage.getItem('ow_last');if(l&&/^#\/\S+/.test(l)&&!new URLSearchParams(location.search).get('room'))history.replaceState(null,'',location.pathname+location.search+l);}catch(e){}}
  const q=new URLSearchParams(location.search).get('room');if(q&&!location.hash)history.replaceState(null,'',location.pathname+'#/@'+q);
  Auth.on(ev=>{if((ev==='signin'||ev==='signout')&&!/^(edit|@|chat|meet|draw|space\/)/.test(App.route))route();});
  Auth.on(ev=>{if(ev==='signout')setAppBadge(0);});
  Auth.on(ev=>{if(ev==='reconnected'&&App.route==='me')route();});
  /* a password reset link: ask for a new password instead of just signing the person in */
  const newPwSheet=()=>{Auth.recovery=false;sheet('Set a new password',(b,c)=>{
    const a1=h('input',{type:'password',autocomplete:'new-password',placeholder:'New password (8+ characters)'}),z=h('input',{type:'password',autocomplete:'new-password',placeholder:'Type it again'});
    b.append(h('p',{class:'f-hint'},'Choose a new password for your account.'),field('New password',a1),field('Confirm',z),h('button',{class:'btn primary',style:{marginTop:'10px',width:'100%'},onclick:e=>guard(e.currentTarget,async()=>{
      if(a1.value.length<8){toast('Use at least 8 characters','err');return;}
      if(a1.value!==z.value){toast('The two do not match','err');return;}
      const r=await sb.auth.updateUser({password:a1.value});if(r.error){toast(errMsg(r.error),'err');return;}
      toast('Password changed','ok');c();go('#/me');})},'Save password'));});};
  Auth.on(ev=>{if(ev==='recovery')newPwSheet();});
  if(Auth.recovery)setTimeout(newPwSheet,300);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshUnread();});
  Auth.init().then(()=>{route();setTimeout(()=>{try{OWPlans.checkReturn();}catch(e){}},400);
    if(Auth.user&&window.OWA&&OWA.prefetch){let g='f';try{g=(JSON.parse(localStorage.getItem('ow_avatar')||'{}').g)||'f';}catch(e){}OWA.prefetch([g]);setTimeout(()=>OWA.prefetch(['m','f']),5000);}
    refreshUnread();onboard();}).catch(()=>route());
  Auth.on(ev=>{if(ev==='signin'){onboard();}});
  /* when the connection comes back, reload what is on screen by itself (never inside a room, editor, chat or space, where it would interrupt) */
  let wasOff=!navigator.onLine;
  
  window.addEventListener('offline',()=>{wasOff=true;});
  window.addEventListener('online',()=>{if(!wasOff&&!document.querySelector('.empty-state,.spin-wrap'))return;wasOff=false;
    setTimeout(()=>{if(!navigator.onLine)return;toast('Back online','ok');if(/^(edit|@|chat|space\/)/.test(App.route))return;try{route();refreshUnread();}catch(e){}},600);});
  window.__ready=true;const l=document.getElementById('loading');setTimeout(()=>l&&l.classList.add('gone'),250);
  try{sessionStorage.removeItem('ow_try');}catch(e){}
  PWA.init();
})();
