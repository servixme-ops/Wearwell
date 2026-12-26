/* ---------- OpenWalls Admin: standalone dashboard. Every action is enforced by Supabase RLS / admin-only functions. ---------- */
const app=document.getElementById('app');
const ADM_TABS=[['overview','Overview'],['members','Members'],['visits','Visits & games'],['owads','Ads'],['owctl','Spaces, Paint & Topics'],['house','OpenWalls Gallery']];
let tab='overview',counts={};try{const t0=localStorage.getItem('ow_adm_tab');if(t0&&ADM_TABS.some(x=>x[0]===t0))tab=t0;}catch(e){}
function loginView(msg){
  const em=h('input',{type:'email',placeholder:'Email',autocomplete:'email'}),pw=h('input',{type:'password',placeholder:'Password',autocomplete:'current-password'}),err=h('p',{class:'err-t'},msg||'');
  const go=h('button',{class:'btn primary block',onclick:async()=>{err.textContent='';go.disabled=true;const r=await Auth.signIn(em.value.trim(),pw.value);go.disabled=false;if(r.error){err.textContent=errMsg(r.error);return;}start();}},'Sign in');
  pw.addEventListener('keydown',e=>{if(e.key==='Enter')go.click();});
  app.replaceChildren(h('div',{class:'adm-login stack'},h('h1',null,'OpenWalls'),h('p',{class:'muted',style:{margin:0}},'Admin sign in'),em,pw,err,go));
}
async function start(){
  if(!Auth.user){loginView();return;}
  if(!Auth.isAdmin){app.replaceChildren(h('div',{class:'adm-login stack'},h('h1',null,'No access'),h('p',null,'This account is not an admin account.'),h('button',{class:'btn block',onclick:async()=>{await Auth.signOut();loginView();}},'Sign out')));return;}
  shell();
}
async function loadCounts(){counts={};}
function shell(){
  try{localStorage.setItem('ow_adm_tab',tab);}catch(e){}
  const nav=h('nav',null,h('h2',null,'OpenWalls'),...ADM_TABS.map(t=>h('button',{'data-t':t[0],class:tab===t[0]?'on':'',onclick:()=>{tab=t[0];shell();}},t[1],counts[t[0]]?h('span',{class:'cnt'},counts[t[0]]):null)),h('span',{class:'sp'}),h('a',{class:'btn ghost',href:'./'},'Open OpenWalls'),h('button',{onclick:async()=>{await Auth.signOut();loginView();}},'Sign out'));
  /* a bar above every page with a way back to the Overview, outside the page itself so a page can never remove it */
  const bar=tab==='overview'?null:h('div',{class:'adm-bar'},h('button',{class:'btn adm-back',onclick:()=>{tab='overview';shell();}},'\u2190 Overview'),h('span',{class:'muted'},(ADM_TABS.find(t=>t[0]===tab)||[])[1]||''));
  const main=h('main');app.replaceChildren(h('div',{class:'adm'},nav,h('div',{class:'adm-wrap'},bar,main)));
  const on=nav.querySelector('button.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({inline:'center',block:'nearest'});}catch(e){}
  window.scrollTo(0,0);
  ({overview,members,visits,owads,owctl,house})[tab](main);
}
const sect=(main,title)=>{main.replaceChildren(h('h1',null,title));const box=h('div',{class:'tbl'});main.append(box);return box;};

/* ---- overview ---- */
async function overview(main){
  const box=sect(main,'Overview');box.append(spinner());
  const n=(t,f)=>f(sb.from(t).select('id',{count:'exact',head:true})).then(r=>r.count||0,()=>0);
  const iso=new Date().toISOString();
  const [u,live,paint,ads]=await Promise.all([n('profiles',x=>x),n('spaces',x=>x.eq('status','live')),n('paint_artworks',x=>x),n('ad_campaigns',x=>x.eq('status','pending'))]);
  box.replaceChildren(h('div',{class:'stat-grid'},[['Members',u,'members'],['Live spaces now',live,'owctl'],['Paint artworks',paint,'owctl'],['Ads waiting for review',ads,'owads']].map(s=>h(s[2]?'button':'div',{class:'stat'+(s[2]?' go':''),onclick:s[2]?()=>{tab=s[2];shell();}:null},h('b',null,String(s[1])),h('span',null,s[0]),s[2]?h('i',{class:'stat-go'},'View \u2192'):null))));
}

/* ---- members: everyone who has an account, with email and the day they registered ---- */
async function members(main){
  const box=sect(main,'Members');
  const q=h('input',{type:'search',placeholder:'Search by name, @username or email',maxlength:'60'}),total=h('p',{class:'muted',style:{margin:'0 0 10px'}}),list=h('div',{class:'tbl'}),more=h('div',{style:{textAlign:'center',margin:'14px 0'}});
  box.append(q,total,list,more);
  const PAGE=50;let off=0,term='',busy=false,qt=null,all=false;
  const day=x=>x?new Date(x).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'}):'';
  const dt=x=>x?new Date(x).toLocaleString('en-NG',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Never';
  const row=m=>h('div',{class:'rowc mem'},h('div',{class:'mem-av'},m.avatar_url?h('img',{src:m.avatar_url,alt:'',loading:'lazy'}):h('span',null,((m.display_name||m.username||'?')[0]||'?').toUpperCase())),
    h('div',{class:'grow'},h('b',null,m.display_name||m.username||'No name'),h('div',{class:'muted small-t'},'@'+(m.username||'')),h('div',{class:'mem-em'},m.email||'No email'),
      h('div',{class:'muted small-t'},'Registered '+day(m.created_at)+' \u00b7 Last sign in '+dt(m.last_sign_in_at)+(m.confirmed===false?' \u00b7 Email not confirmed':'')),
      h('button',{class:'btn danger small',style:{marginTop:'8px'},onclick:e=>delMember(m,e.currentTarget)},'Delete account')));
  const delMember=async(m,btn)=>{
    const nm=m.display_name||m.username||m.email||'this member';
    if(!await confirmBox('Delete '+nm+'?','This permanently deletes the account of '+nm+(m.username?' (@'+m.username+')':'')+' with their room, posts, artworks, messages and files. It cannot be undone.','Delete forever',true))return;
    btn.disabled=true;
    let r;try{r=await sb.functions.invoke('admin-delete-user',{body:{user_id:m.id}});}catch(x){r={error:x};}
    let d=r.data;if(r.error&&r.error.context&&r.error.context.json){try{d=await r.error.context.json();}catch(x){}}
    if(!d||!d.ok){btn.disabled=false;toast((d&&d.error)||'Could not delete that account.','err');return;}
    toast('Account deleted','ok');load(true);
  };
  const load=async(reset)=>{if(busy)return;busy=true;
    if(reset){off=0;all=false;list.replaceChildren(spinner());}
    try{const r=await sb.rpc('admin_members',{p_q:term||null,p_limit:PAGE,p_offset:off});if(r.error)throw r.error;const d=r.data||{rows:[],total:0};
      if(reset)list.replaceChildren();
      total.textContent=d.total+' member'+(d.total===1?'':'s')+(term?' match':'');
      d.rows.forEach(m=>list.append(row(m)));off+=d.rows.length;all=off>=d.total;
      if(!d.rows.length&&reset)list.append(empty('No members found'));
      more.replaceChildren(all?null:h('button',{class:'btn',onclick:()=>load(false)},'Show more'));
    }catch(e){list.replaceChildren(h('p',{class:'err-t'},errMsg(e)));}
    busy=false;};
  q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{term=q.value.trim();load(true);},350);});
  load(true);
}
/* ---- visits: anonymous counters per day and page (guests included) ---- */
async function visits(main){
  const box=sect(main,'Visits & games');box.append(spinner());
  let d;try{const r=await sb.rpc('admin_visits');if(r.error)throw r.error;d=r.data;}catch(e){box.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
  const rows=d.rows||[],today=new Date().toISOString().slice(0,10),ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  const sum=(f,from)=>rows.filter(r=>f(r.page)&&r.day>=from).reduce((a,r)=>a+r.n,0);
  const vis=p=>p==='_visit',play=p=>p.startsWith('play-'),all=p=>p!=='_visit'&&!play(p);
  const stat=(l,v)=>h('div',{class:'stat'},h('b',null,String(v)),h('span',null,l));
  const NAMES={'game/draw':'Draw with someone','game/colormix':'Colour Mixing','game/pixel':'Pixel Art Battle','game/dodge':'Dodge the Darts','game/wordduel':'Word Duel','game/slice':'Slice & Guess',auction:'Doodle Auction',duo:'Draw with someone (play)',mix:'Colour Mixing (play)',pix:'Pixel Art Battle (play)',word:'Word Duel (play)',dodge:'Dodge the Darts (play)',challenge:'Challenge pages',home:'Home'};
  const by={};rows.filter(r=>all(r.page)&&r.day>=ago(29)).forEach(r=>{by[r.page]=(by[r.page]||0)+r.n;});
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1]);
  const PN={'play-draw':'Draw with someone','play-colormix':'Colour Mixing','play-pixel':'Pixel Art Battle','play-dodge':'Dodge the Darts','play-wordduel':'Word Duel','play-slice':'Slice & Guess'};
  const pl={};rows.filter(r=>play(r.page)&&r.day>=ago(29)).forEach(r=>{pl[r.page]=(pl[r.page]||0)+r.n;});const plays=Object.entries(pl).sort((a,b)=>b[1]-a[1]);
  const days=[...Array(14)].map((_,i)=>ago(13-i));
  const dayIn=h('input',{type:'date',value:today,max:today,min:ago(89),style:{maxWidth:'200px'}}),dayOut=h('div',{class:'tbl'});
  const showDay=()=>{const dy=dayIn.value;if(!dy){dayOut.replaceChildren();return;}const rs=rows.filter(r=>r.day===dy),v=rs.filter(r=>vis(r.page)).reduce((a,r)=>a+r.n,0);
    const lines=rs.filter(r=>!vis(r.page)).sort((a,b)=>b.n-a.n).map(r=>h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,play(r.page)?(PN[r.page]||r.page)+' (rounds finished)':(NAMES[r.page]||r.page))),h('b',null,String(r.n))));
    dayOut.replaceChildren(h('div',{class:'stat-grid'},stat('Visits on '+dy,v)),...(lines.length?lines:[h('p',{class:'muted'},'Nothing counted on this day.')]));};
  dayIn.onchange=showDay;
  box.replaceChildren(
    h('div',{class:'stat-grid'},stat('Visits today',sum(vis,today)),stat('Visits, 7 days',sum(vis,ago(6))),stat('Visits, 30 days',sum(vis,ago(29))),stat('Visits, 90 days',sum(vis,'0000')),stat('Rounds finished, 30 days',sum(play,ago(29)))),
    h('p',{class:'muted',style:{margin:'10px 0'}},'A visit is one browser session (guests included). Counting started '+(d.since||'today')+'.'),
    h('h3',null,'Pages and games opened, last 30 days'),
    ...(top.length?top.map(([p,n])=>h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,NAMES[p]||p),h('div',{class:'muted small-t'},p)),h('b',null,String(n)))):[h('p',{class:'muted'},'No data yet.')]),
    h('h3',{style:{marginTop:'18px'}},'Pick a day'),dayIn,dayOut,
    h('h3',{style:{marginTop:'18px'}},'Rounds finished, last 30 days'),
    ...(plays.length?plays.map(([p,n])=>h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,PN[p]||p)),h('b',null,String(n)))):[h('p',{class:'muted'},'No finished rounds counted yet.')]),
    h('h3',{style:{marginTop:'18px'}},'Visits per day'),
    ...days.map(dy=>h('div',{class:'rowc'},h('div',{class:'grow'},dy),h('b',null,String(rows.filter(r=>vis(r.page)&&r.day===dy).reduce((a,r)=>a+r.n,0))))));
  showDay();
}

/* ---- OpenWalls advertising ---- */
function owads(main){return OWAds.adminPanel(main,dialog);}

async function house(main){
  const box=sect(main,'OpenWalls Gallery');box.append(spinner());
  let st;try{const r=await sb.rpc('ow_house_status');if(r.error)throw r.error;st=r.data;}catch(e){box.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
  const again=()=>house(main),pub=st.visibility==='public';
  const nm=h('input',{type:'text',maxlength:'60',value:st.name||'OpenWalls Gallery'});
  box.replaceChildren(
    h('p',{class:'muted small-t'},'The official room. It carries the verified tick and stays first on the Wall once it is public. While hidden, only admins can open it.'),
    h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,st.name),h('span',{class:'chipS s-'+(pub?'approved':'rejected')},pub?'Public \u00b7 pinned first':'Hidden')),h('div',{class:'muted small-t'},'@'+st.username+' \u00b7 '+(st.songs||0)+' song'+(st.songs===1?'':'s')+' in the speaker playlist')),
      h('div',{class:'acts'},h('a',{class:'btn',href:'index.html#/@'+st.username,target:'_blank',rel:'noopener'},'Open room'),
        h('button',{class:'btn '+(pub?'danger':'primary'),onclick:e=>guard(e.currentTarget,async()=>{if(!pub&&!await confirmBox('Make the gallery public?','It appears first on the Wall for everyone. Make sure people have reloaded the app to get the new room.','Make public'))return;const r=await sb.rpc('ow_house_set_visibility',{p_public:!pub});if(r.error)throw r.error;toast(pub?'Gallery hidden':'Gallery is public','ok');again();})},pub?'Hide it':'Make public'))),
    h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,'Room name'),nm),h('div',{class:'acts'},h('button',{class:'btn primary',onclick:e=>guard(e.currentTarget,async()=>{const r=await sb.rpc('ow_house_rename',{p_name:nm.value});if(r.error)throw r.error;toast('Name saved','ok');again();})},'Save'))),
    h('p',{class:'muted small-t'},'Music: open the room while signed in as admin, tap the speaker (or the music button) and add songs. The playlist saves for every visitor.'));
}
async function owctl(main){
  const box=sect(main,'Spaces & Chat and paint');box.append(spinner());
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  let fl=[],sp=[],rp=[],bans=[],art=[],fb=[];
  try{[fl,sp,rp,bans,art,fb]=await Promise.all([rpc('admin_flags'),rpc('admin_spaces'),rpc('admin_space_reports'),rpc('admin_space_bans'),rpc('admin_paint_artworks'),rpc('admin_feedback')]);}
  catch(e){box.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
  const again=()=>owctl(main);
  const sec=(t,sub)=>[h('h3',{style:{marginTop:'22px'}},t),sub?h('p',{class:'muted small-t',style:{margin:'0 0 8px'}},sub):null].filter(Boolean);
  const out=[];
  out.push(...sec('Feature switches','Turn a feature off for everyone. Existing spaces keep running; nobody can start a new one while it is off, and its buttons disappear from Discover.'));
  fl.forEach(f=>out.push(h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,f.label),h('div',{class:'muted small-t'},f.enabled?'On':'Off — hidden from Discover, new spaces blocked')),
    h('div',{class:'acts'},h('button',{class:'btn '+(f.enabled?'danger':'primary'),onclick:e=>guard(e.currentTarget,async()=>{if(f.enabled&&!await confirmBox('Turn off '+f.label+'?','Nobody will be able to start a new one until you turn it back on.','Turn off',true))return;await rpc('admin_flag_set',{p_key:f.key,p_enabled:!f.enabled});toast(f.label+(f.enabled?' is off':' is on'),'ok');again();})},f.enabled?'Turn off':'Turn on')))));
  out.push(...sec('Spaces','Most recent 100. Live ones can be ended right now.'));
  if(!sp.length)out.push(empty('No spaces yet'));
  sp.forEach(s=>{const live=s.status==='live'||s.status==='scheduled';
    out.push(h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,s.title),h('span',{class:'chipS s-'+(live?'approved':'rejected')},s.status),s.category==='sipandpaint'?h('span',{class:'chipS s-pending'},'Chat and paint'):null,s.reports>0?h('span',{class:'chipS s-rejected'},s.reports+' report'+(s.reports>1?'s':'')):null),
      h('div',{class:'muted small-t'},'@'+(s.host||'?')+' · '+s.visibility+' · '+(live?s.people+' in the room · ':'')+timeAgo(s.created_at)+' ago')),
      h('div',{class:'acts'},live&&h('button',{class:'btn danger',onclick:e=>guard(e.currentTarget,async()=>{if(!await confirmBox('End “'+s.title+'” now?',null,'End space',true))return;await rpc('admin_space_end',{p_id:s.id});toast('Space ended','ok');again();})},'End now'),
        h('button',{class:'btn',onclick:async e=>{const t=h('textarea',{placeholder:'Reason (optional)',maxlength:'200'});const v=await dialog({title:'Stop @'+s.host+' from hosting spaces?',body:t,actions:[{label:'Cancel',value:false},{label:'Stop hosting',value:true,danger:true}]});if(!v)return;await guard(e.currentTarget,async()=>{await rpc('admin_space_ban',{p_user:s.host_id,p_on:true,p_reason:t.value.trim()||null});toast('Hosting switched off for @'+s.host,'ok');again();});}},'Block host'))));});
  out.push(...sec('Space reports'));
  if(!rp.length)out.push(empty('No reports'));
  rp.forEach(r=>out.push(h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,r.space||'Removed space'),h('span',{class:'chipS s-'+(r.status==='open'?'pending':'approved')},r.status)),
    h('div',{class:'muted small-t'},(r.reason||'')+(r.details?' — '+r.details:'')+' · by @'+(r.reporter||'?')+(r.reported?' · about @'+r.reported:'')+' · '+timeAgo(r.created_at)+' ago')),
    h('div',{class:'acts'},r.status==='open'&&h('button',{class:'btn primary',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_space_report_set',{p_id:r.id,p_status:'reviewed'});again();})},'Mark reviewed'),r.status==='open'&&h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_space_report_set',{p_id:r.id,p_status:'dismissed'});again();})},'Dismiss')))));
  out.push(...sec('Suggestions & complaints'));
  if(!fb.length)out.push(empty('Nothing yet'));
  fb.forEach(f=>out.push(h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,f.kind==='complaint'?'Complaint':'Suggestion'),h('span',{class:'chipS s-'+(f.status==='open'?'pending':'approved')},f.status)),
    h('div',{style:{whiteSpace:'pre-wrap',margin:'4px 0'}},f.body),h('div',{class:'muted small-t'},'@'+(f.user||'?')+' · '+timeAgo(f.created_at)+' ago')),
    h('div',{class:'acts'},f.status==='open'&&h('button',{class:'btn primary',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_feedback_set',{p_id:f.id,p_status:'reviewed'});again();})},'Done'),
      h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_feedback_set',{p_id:f.id,p_status:'deleted'});again();})},'Delete')))));
  out.push(...sec('Blocked hosts'));
  if(!bans.length)out.push(empty('Nobody is blocked'));
  bans.forEach(b=>out.push(h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,'@'+(b.username||b.user_id.slice(0,8))),h('div',{class:'muted small-t'},(b.reason||'No reason given')+' · '+timeAgo(b.created_at)+' ago')),
    h('div',{class:'acts'},h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_space_ban',{p_user:b.user_id,p_on:false});toast('Hosting allowed again','ok');again();})},'Allow again')))));
  const fbox=h('div');out.push(...sec('Topics & discussions','Pin, lock or hide topics. “Reported” shows topics or replies that people flagged.'),fbox);forumAdmin(fbox,rpc);
  out.push(...sec('Chat and paint artworks','Paintings people saved to “My artworks”. Delete anything inappropriate.'));
  if(!art.length)out.push(empty('No artworks yet'));
  const grid=h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:'12px'}});
  art.forEach(a=>grid.append(h('div',{class:'card',style:{padding:'8px'}},h('img',{src:publicUrl('room-images',a.image_path),alt:'',style:{width:'100%',aspectRatio:'4/5',objectFit:'cover',borderRadius:'8px',background:'#fffdf8'}}),
    h('div',{class:'small-t',style:{margin:'6px 0'}},h('b',null,a.space_title||'Artwork'),h('div',{class:'muted'},'@'+(a.username||'?')+' · '+timeAgo(a.created_at)+' ago')),
    h('button',{class:'btn danger',style:{width:'100%'},onclick:e=>guard(e.currentTarget,async()=>{if(!await confirmBox('Delete this artwork?','It disappears from the owner’s My artworks.','Delete',true))return;await rpc('admin_paint_artwork_delete',{p_id:a.id});again();})},'Delete'))));
  out.push(grid);
  box.replaceChildren(...out);
}

async function forumAdmin(box,rpc){
  let filter='reported';
  const draw=async()=>{
    box.replaceChildren(h('div',{class:'row-flex',style:{gap:'6px',margin:'0 0 8px'}},...[['reported','Reported'],['all','Latest'],['hidden','Hidden']].map(([k,l])=>h('button',{class:'btn'+(k===filter?' primary':''),onclick:()=>{filter=k;draw();}},l))),spinner());
    let rows=[];try{rows=await rpc('admin_forum',{p_filter:filter})||[];}catch(e){box.append(h('p',{class:'err-t'},errMsg(e)));return;}
    box.lastChild.remove();
    if(!rows.length){box.append(empty(filter==='reported'?'Nothing reported':'No topics'));return;}
    rows.forEach(t=>box.append(h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,t.title),h('span',{class:'chipS s-pending'},t.interest),t.pinned?h('span',{class:'chipS s-approved'},'pinned'):null,t.locked?h('span',{class:'chipS s-rejected'},'locked'):null,t.hidden?h('span',{class:'chipS s-rejected'},'hidden'):null,t.reports>0?h('span',{class:'chipS s-rejected'},t.reports+' report'+(t.reports>1?'s':'')):null),
      h('div',{class:'muted small-t'},t.body),h('div',{class:'muted small-t'},'@'+(t.author||'?')+' · '+t.replies+' replies · '+t.views+' views · '+timeAgo(t.created_at)+' ago')),
      h('div',{class:'acts'},
        h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_forum_set',{p_id:t.id,p_pinned:!t.pinned});draw();})},t.pinned?'Unpin':'Pin'),
        h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_forum_set',{p_id:t.id,p_locked:!t.locked});draw();})},t.locked?'Unlock':'Lock'),
        t.reports>0?h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_forum_clear_reports',{p_id:t.id});draw();})},'Dismiss reports'):null,
        h('button',{class:'btn '+(t.hidden?'primary':'danger'),onclick:e=>guard(e.currentTarget,async()=>{if(!t.hidden&&!await confirmBox('Hide this topic?','It disappears for everyone.','Hide',true))return;await rpc('admin_forum_set',{p_id:t.id,p_hidden:!t.hidden});draw();})},t.hidden?'Restore':'Hide')))));
  };
  draw();
}
/* ---- ads ---- */
(async()=>{await Auth.init();start();Auth.on(ev=>{if(ev==='signout')loginView();});})();
