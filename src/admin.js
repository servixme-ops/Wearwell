/* ---------- OpenWalls Admin: standalone dashboard. Every action is enforced by Supabase RLS / admin-only functions. ---------- */
const app=document.getElementById('app');
const ADM_TABS=[['overview','Overview'],['members','Members'],['auction','Doodle Auction'],['visits','Visits'],['owads','Ads'],['house','OpenWalls Gallery']];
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
  ({overview,members,auction,visits,owads,house})[tab](main);
}
const sect=(main,title)=>{main.replaceChildren(h('h1',null,title));const box=h('div',{class:'tbl'});main.append(box);return box;};

/* ---- overview ---- */
async function overview(main){
  const box=sect(main,'Overview');box.append(spinner());
  let d={},u=0,ads=0;
  try{const r=await sb.rpc('admin_da_stats');if(r.error)throw r.error;d=r.data||{};}catch(e){box.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
  const n=(t,f)=>f(sb.from(t).select('id',{count:'exact',head:true})).then(r=>r.count||0,()=>0);
  [u,ads]=await Promise.all([n('profiles',x=>x),n('ad_campaigns',x=>x.eq('status','pending'))]);
  const fmtC=v=>{v=+v||0;const U=[[1e12,'T'],[1e9,'B'],[1e6,'M']];for(const [k,l] of U)if(v>=k)return (v/k).toFixed(v/k>=100?0:1).replace(/\.0$/,'')+l;return String(v);};
  const S=[['Players',d.players],['Signed-up accounts',u,'members'],['Drawings made',d.drawings,'auction'],['Waiting in line',d.queued],['On stage now',d.live],['Sold',d.sold],['Not sold',d.unsold],['Coins traded',fmtC(d.traded)],['Paid members',d.members,'auction'],['Reported drawings',d.reported,'auction'],['Ads waiting for review',ads,'owads']];
  box.replaceChildren(h('div',{class:'stat-grid'},S.map(s=>h(s[2]?'button':'div',{class:'stat'+(s[2]?' go':''),onclick:s[2]?()=>{tab=s[2];shell();}:null},h('b',null,String(s[1]==null?0:s[1])),h('span',null,s[0])))));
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
  const box=sect(main,'Visits');box.append(spinner());
  let d;try{const r=await sb.rpc('admin_visits');if(r.error)throw r.error;d=r.data;}catch(e){box.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
  const rows=d.rows||[],today=new Date().toISOString().slice(0,10),ago=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  const vis=p=>p==='_visit',page=p=>p!=='_visit'&&!p.startsWith('play-')&&!p.startsWith('game/');
  const sum=(f,from)=>rows.filter(r=>f(r.page)&&r.day>=from).reduce((a,r)=>a+r.n,0);
  const stat=(l,v)=>h('div',{class:'stat'},h('b',null,String(v)),h('span',null,l));
  const NAMES={auction:'Doodle Auction',home:'Home',gallery:'Gallery',edit:'Wall editor',me:'My profile',wallof:'Someone\u2019s wall',login:'Sign in'};
  const by={};rows.filter(r=>page(r.page)&&r.day>=ago(29)).forEach(r=>{by[r.page]=(by[r.page]||0)+r.n;});
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1]);
  const days=[...Array(14)].map((_,i)=>ago(13-i));
  box.replaceChildren(
    h('div',{class:'stat-grid'},stat('Visits today',sum(vis,today)),stat('Visits, 7 days',sum(vis,ago(6))),stat('Visits, 30 days',sum(vis,ago(29))),stat('Visits, 90 days',sum(vis,'0000'))),
    h('p',{class:'muted',style:{margin:'10px 0'}},'A visit is one browser session (guests included). Counting started '+(d.since||'today')+'.'),
    h('h3',null,'Pages opened, last 30 days'),
    ...(top.length?top.map(([p,n])=>h('div',{class:'rowc'},h('div',{class:'grow'},h('b',null,NAMES[p]||p)),h('b',null,String(n)))):[h('p',{class:'muted'},'No data yet.')]),
    h('h3',{style:{marginTop:'18px'}},'Visits per day'),
    ...days.map(dy=>h('div',{class:'rowc'},h('div',{class:'grow'},dy),h('b',null,String(rows.filter(r=>vis(r.page)&&r.day===dy).reduce((a,r)=>a+r.n,0))))));
}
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
/* ---- Doodle Auction: membership, reported drawings, suggestions ---- */
async function auction(main){
  const box=sect(main,'Doodle Auction');
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const day=x=>x?new Date(x).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'}):'';
  const sec=(t,sub)=>[h('h3',{style:{marginTop:'22px'}},t),sub?h('p',{class:'muted small-t',style:{margin:'0 0 8px'}},sub):null].filter(Boolean);
  /* payment chat */
  const chatBox=h('div',{class:'tbl'});
  const loadChats=async()=>{let th;try{th=await rpc('admin_pay_chat_threads');}catch(e){chatBox.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
    chatBox.replaceChildren(...(th.length?th.map(t=>h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,t.nick),t.email?h('span',{class:'muted small-t'},t.email+(t.x?' \u00b7 '+t.x:'')):null,t.waiting?h('span',{class:'chipS s-pending'},'Waiting for reply'):null,h('span',{class:'muted small-t'},day(t.at))),h('div',{class:'muted small-t'},String(t.last||'').slice(0,120))),h('div',{class:'acts'},h('button',{class:'btn primary',onclick:()=>openChat(t)},'Open')))):[empty('No payment chats yet.')]));};
  const openChat=t=>sheet('Chat with '+t.nick,(body,close)=>{const list=h('div',{style:{maxHeight:'45vh',overflow:'auto',display:'flex',flexDirection:'column',gap:'6px',marginBottom:'10px'}}),inp=h('input',{type:'text',maxlength:'500',placeholder:'Reply\u2026'});
    const paint=async()=>{try{const l=await rpc('admin_pay_chat_thread',{p_user:t.user});list.replaceChildren(...l.map(x=>h('div',{style:{alignSelf:x.admin?'flex-end':'flex-start',background:x.admin?'#ffd23f':'#e8ecf6',color:'#0e1b3a',padding:'6px 10px',borderRadius:'10px',maxWidth:'85%'}},x.body)));list.scrollTop=list.scrollHeight;}catch(e){}};
    const go_=async()=>{const v=inp.value.trim();if(!v)return;inp.value='';try{await rpc('admin_pay_chat_reply',{p_user:t.user,p_body:v});await paint();loadChats();}catch(e){toast(errMsg(e),'err');}};
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')go_();});const iv=setInterval(()=>{if(!list.isConnected){clearInterval(iv);return;}paint();},4000);
    body.append(list,inp,h('button',{class:'btn primary block',onclick:go_},'Send'));paint();});
  box.append(...sec('Payment chat','People who paid with crypto write here. Check the payment, then give them membership below.'),chatBox);loadChats();setInterval(()=>{if(chatBox.isConnected)loadChats();},15000);
  /* membership */
  const q=h('input',{type:'search',placeholder:'Auction name, paddle number or email',maxlength:'60'}),res=h('div',{class:'tbl'});
  const find=async()=>{res.replaceChildren(spinner());let rows;try{rows=await rpc('admin_da_find',{p_q:q.value.trim()||null});}catch(e){res.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
    res.replaceChildren(...(rows.length?rows.map(m=>{const on=m.member&&m.member_until;
      const give=mo=>e=>guard(e.currentTarget,async()=>{await rpc('admin_da_member',{p_user:m.user_id,p_months:mo});toast(mo?'Member for '+mo+' more month'+(mo>1?'s':''):'Membership ended','ok');find();});
      return h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,m.nick||'Player'),m.no?h('span',{class:'muted small-t'},'No. '+m.no):null,h('span',{class:'chipS s-'+(on?'approved':'pending')},on?'Member until '+day(m.member_until):'Not a member')),h('div',{class:'muted small-t'},m.email)),
        h('div',{class:'acts'},h('button',{class:'btn primary',onclick:give(1)},'Give 1 month'),h('button',{class:'btn',onclick:give(3)},'3 months'),h('button',{class:'btn',onclick:give(12)},'12 months'),on?h('button',{class:'btn danger',onclick:give(0)},'End'):null));}):[empty(q.value.trim()?'Nobody found':'No paid members yet. Search for a player to add one.')]));};
  let qt=null;q.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(find,350);});
  const out=[...sec('Membership','The $2 a month “Skip the long wait” plan: every 4th place in line, unlimited drawings waiting, and 300B coins each month. After you see a payment, find the player and tap Give 1 month.'),q,res];
  box.replaceChildren(...out);find();
  /* reports */
  let rp=[],fb=[];try{[rp,fb]=await Promise.all([rpc('admin_da_reports'),rpc('admin_feedback')]);}catch(e){out.push(h('p',{class:'err-t'},errMsg(e)));box.replaceChildren(...out);return;}
  out.push(...sec('Reported drawings','Three reports hide a drawing for everyone. Hide one yourself or bring it back.'));
  if(!rp.length)out.push(empty('No reports'));
  const grid=h('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:'12px'}});
  rp.forEach(a=>{const hid=a.reports>=3;grid.append(h('div',{class:'card',style:{padding:'8px'}},h('img',{src:publicUrl('room-images',a.path),alt:'',style:{width:'100%',aspectRatio:'1',objectFit:'cover',borderRadius:'8px',background:'#fffdf8'}}),
    h('div',{class:'small-t',style:{margin:'6px 0'}},h('b',null,a.title||'Drawing'),h('div',{class:'muted'},(a.artist||'?')+' \u00b7 '+a.reports+' report'+(a.reports>1?'s':'')+' \u00b7 '+a.status)),
    h('button',{class:'btn '+(hid?'primary':'danger'),style:{width:'100%'},onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_da_art_hide',{p_art:a.id,p_hide:!hid});box.replaceChildren(...[]);auction(main);})},hid?'Bring back':'Hide')));});
  out.push(grid);
  out.push(...sec('Suggestions & complaints'));
  if(!fb.length)out.push(empty('Nothing yet'));
  fb.forEach(f=>out.push(h('div',{class:'rowc'},h('div',{class:'grow'},h('div',{class:'row-flex'},h('b',null,f.kind==='complaint'?'Complaint':'Suggestion'),h('span',{class:'chipS s-'+(f.status==='open'?'pending':'approved')},f.status)),
    h('div',{style:{whiteSpace:'pre-wrap',margin:'4px 0'}},f.body),h('div',{class:'muted small-t'},'@'+(f.user||'?')+' \u00b7 '+timeAgo(f.created_at)+' ago')),
    h('div',{class:'acts'},f.status==='open'&&h('button',{class:'btn primary',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_feedback_set',{p_id:f.id,p_status:'reviewed'});auction(main);})},'Done'),
      h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_feedback_set',{p_id:f.id,p_status:'deleted'});auction(main);})},'Delete')))));
  box.replaceChildren(...out);
}
/* ---- ads ---- */
(async()=>{await Auth.init();start();Auth.on(ev=>{if(ev==='signout')loginView();});})();
