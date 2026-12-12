/* ---------- OWCommunity: interest/community rooms (browse, create from a template, join, follow, manage) ---------- */
const OWCommunity=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const ACTS={match_highlights:'Match highlights',watch_recaps:'Watch recaps',discussion:'Discussion room',watch_together:'Watch together',listening_party:'Listening party',trivia:'Trivia and games',gist_paint:'Talk and paint',debate:'Debate room',rankings:'Lists and rankings',open_hangout:'Open hangout'};
  const ACCENTS=['#1fa35c','#e0457b','#7a4bff','#e8a21b','#ff5a3c','#2a8cff','#8a5a3b','#16b8c4','#6b6477'];
  let TPL=null;
  async function templates(){if(TPL)return TPL;try{TPL=await rpc('community_templates');}catch(e){TPL=[];}return TPL;}
  const accentOf=c=>(c&&c.theme&&c.theme.accent)||'#6c4bff';
  const coverUrl=c=>c&&c.cover_url?publicUrl('room-images',c.cover_url):null;
  function cover(c,cls){
    const u=coverUrl(c),a=accentOf(c),el=h('div',{class:'cm-cover '+(cls||''),style:{background:u?'#000 center/cover no-repeat url("'+u+'")':'linear-gradient(145deg,'+a+',#12142a)'}});
    if(!u)el.append(h('span',{class:'cm-init'},(c.name||'?').trim().slice(0,1).toUpperCase()));return el;}
  const nfmt=n=>{n=+n||0;return n>=1000?(n/1000).toFixed(n>=10000?0:1)+'k':String(n);};
  const meOf=c=>{const m=(c.me||'').split(':');return{role:m[0]||'',status:m[1]||''};};
  const back=to=>h('button',{class:'fm-back','aria-label':'Back',onclick:()=>{if(to)go(to);else if(history.length>1)history.back();else go('#/discover');}},'‹');

  /* one community card */
  function card(c){
    const me=meOf(c);
    return h('button',{class:'cm-card',onclick:()=>go('#/c/'+c.slug)},cover(c),
      h('div',{class:'cm-info'},h('b',{class:'cm-n'},c.name),
        h('span',{class:'cm-meta'},[c.category,nfmt(c.members)+(+c.members===1?' member':' members'),c.privacy==='private'?'Private':null].filter(Boolean).join(' · ')),
        me.status==='active'?h('span',{class:'cm-pill on'},me.role==='owner'?'Yours':'Joined'):me.status==='pending'?h('span',{class:'cm-pill'},'Requested'):null));
  }
  const grid=list=>h('div',{class:'cm-grid'},list.map(card));

  /* ----- browse all communities ----- */
  async function browse(){
    const v=setView(false);drawNav('discover');let tab='discover',cat='',q='',t0=0;
    const tabs=h('div',{class:'fd-chips scrollx'}),chips=h('div',{class:'fd-chips scrollx'}),list=h('div'),
      search=h('input',{type:'search',placeholder:'Search rooms',class:'cm-search',oninput:e=>{q=e.target.value;clearTimeout(t0);t0=setTimeout(load,300);}});
    v.append(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{class:'row-flex',style:{display:'flex',alignItems:'center',gap:'10px'}},back('#/discover'),h('div',{class:'brand'},h('b',null,'Community rooms'))),
      h('button',{class:'btn coral small',onclick:()=>createFlow()},icon('plus'),' Create')),search,tabs,chips),h('div',{class:'cm-body'},list));
    const T=[['discover','Discover'],['mine','My rooms'],['following','Following']];
    const drawTabs=()=>tabs.replaceChildren(...T.map(([k,l])=>h('button',{class:'fd-chip'+(k===tab?' on':''),onclick:()=>{tab=k;drawTabs();load();}},l)));
    const CATS=['','Football','Anime','Music','Movies','Art','Gaming','Books','Hangout'];
    const drawChips=()=>chips.replaceChildren(...CATS.map(k=>h('button',{class:'fd-chip'+(k===cat?' on':''),onclick:()=>{cat=k;drawChips();load();}},k||'All')));
    drawTabs();drawChips();
    async function load(){
      list.replaceChildren(spinner());
      try{const rows=await rpc('community_list',{p_filter:tab,p_q:q||null,p_category:cat||null,p_limit:40});if(!list.isConnected)return;
        list.replaceChildren(rows.length?grid(rows):empty(tab==='mine'?'You have no community rooms yet':tab==='following'?'You are not following any rooms':'No rooms here yet',tab==='discover'?'Be the first to start one.':'Join or create a room to see it here.',h('button',{class:'btn coral',onclick:()=>createFlow()},'Create a community room')));
      }catch(e){list.replaceChildren(empty('Could not load rooms',friendlyError(e),h('button',{class:'btn',onclick:load},'Try again')));}
    }
    load();
  }

  /* ----- create: template first, then customise ----- */
  async function createFlow(){
    if(!Auth.user){authSheet('signup','Create an account to start a room');return;}
    const T=await templates();
    sheet('Choose a starting point',(body,close)=>{
      body.append(h('p',{class:'f-hint',style:{margin:'0 0 12px'}},'A template is only a start. You can change everything after.'),
        h('div',{class:'cm-tpls'},T.map(t=>h('button',{class:'cm-tpl',style:{'--a':t.accent},onclick:()=>{close();customise(t);}},h('b',null,t.name),h('span',null,t.blurb)))));
    });
  }
  function customise(t,existing,done){
    const E=existing||null,theme0=(E&&E.theme)||{};
    let accent=theme0.accent||t.accent,acts=new Set((E?E.activity_keys:t.activities)||[]),coverPath=null,privacy=E?E.privacy:'public',join=E?E.join_mode:'open';
    sheet(E?'Manage room':t.name,(body,close)=>{
      const name=h('input',{type:'text',maxlength:'60',placeholder:'Room name',value:E?E.name:''}),desc=h('textarea',{maxlength:'500',rows:'3',placeholder:'What is this room about?'},E&&E.description||''),
        catIn=h('input',{type:'text',maxlength:'40',placeholder:'Category',value:E?E.category||'':t.category});
      const prev=h('div',{class:'cm-prev'}),paintPrev=()=>{const u=coverPath?publicUrl('room-images',coverPath):(E&&!coverPath?coverUrl(E):null);prev.style.background=u?'#000 center/cover url("'+u+'")':'linear-gradient(145deg,'+accent+',#12142a)';};paintPrev();
      const coverBtn=h('button',{class:'btn small',type:'button'},'Add a cover image');
      coverBtn.onclick=()=>guard(coverBtn,async()=>{const f=await pickFile('image/jpeg,image/png,image/webp');if(!f)return;const r=await Store.uploadPicture(f);coverPath=r.path;paintPrev();coverBtn.textContent='Change cover image';});
      const sw=h('div',{class:'cm-sw'}),drawSw=()=>sw.replaceChildren(...ACCENTS.map(a=>h('button',{type:'button','aria-label':'Theme colour '+a,class:a===accent?'on':'',style:{background:a},onclick:()=>{accent=a;drawSw();paintPrev();}})));drawSw();
      const actBox=h('div',{class:'chips'}),drawActs=()=>actBox.replaceChildren(...Object.keys(ACTS).map(k=>h('button',{type:'button',class:'chip'+(acts.has(k)?' on':''),onclick:()=>{acts.has(k)?acts.delete(k):acts.add(k);drawActs();}},ACTS[k])));drawActs();
      const pv=h('div',{class:'seg'}),drawPv=()=>{pv.replaceChildren(h('button',{type:'button',class:privacy==='public'?'on':'',onclick:()=>{privacy='public';drawPv();}},'Public'),h('button',{type:'button',class:privacy==='private'?'on':'',onclick:()=>{privacy='private';join='approval';drawPv();}},'Private'));
        jm.replaceChildren(h('button',{type:'button',class:join==='open'&&privacy==='public'?'on':'',disabled:privacy==='private',onclick:()=>{join='open';drawPv();}},'Anyone can join'),h('button',{type:'button',class:join==='approval'||privacy==='private'?'on':'',onclick:()=>{join='approval';drawPv();}},'Owner approves'));};
      const jm=h('div',{class:'seg'});drawPv();
      const err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}});
      const save=h('button',{class:'btn primary block',type:'button'},E?'Save changes':'Create room');
      save.onclick=()=>guard(save,async()=>{err.textContent='';
        try{const args={p_name:name.value,p_desc:desc.value,p_category:catIn.value,p_privacy:privacy,p_join:join,p_theme:{...theme0,accent},p_activities:[...acts],p_cover:coverPath};
          if(E){await rpc('community_update',{p_id:E.id,...args});close();toast('Saved','ok');done&&done();}
          else{const r=await rpc('community_create',{...args,p_template:t.key});close();toast('Room created','ok');go('#/c/'+r.slug);}
        }catch(e){err.textContent=friendlyError(e);}});
      body.append(field('Room name',name),field('Description',desc),field('Category',catIn),h('div',{class:'f-label',style:{margin:'4px 0 6px'}},'Cover image'),prev,coverBtn,
        h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Theme colour'),sw,
        h('div',{class:'f-label',style:{margin:'14px 0 2px'}},'Activities'),h('p',{class:'f-hint',style:{margin:'0 0 8px'}},'Suggested for this room. Add or remove any of them, now or later.'),actBox,
        h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Who can see it'),pv,h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Membership'),jm,err,save);
    });
  }

  /* ----- one community room ----- */
  async function view(key,actId){
    const v=setView(false);drawNav('discover');v.append(h('div',{class:'cm-load'},spinner()));
    let c;try{c=await rpc('community_get',{p_key:key});}catch(e){v.replaceChildren(empty('Could not open this room',friendlyError(e),h('button',{class:'btn',onclick:()=>view(key)},'Try again')));return;}
    if(!c){v.replaceChildren(empty('Room not found','It may have been deleted.',h('button',{class:'btn',onclick:()=>go('#/communities')},'Browse rooms')));return;}
    const render=async()=>{
      const me=meOf(c),owner=me.role==='owner',mod=owner||me.role==='mod';
      const acts=h('div',{class:'cm-acts'});
      const btn=h('div',{class:'cm-btns'});
      const join=h('button',{class:'btn '+(me.status==='active'?'':'coral')},me.status==='active'?'Joined':me.status==='pending'?'Requested':c.join_mode==='approval'?'Request to join':'Join');
      join.onclick=()=>{if(!Auth.user){authSheet('signin','Sign in to join');return;}
        if(me.status==='active'&&!owner){confirmBox('Leave this room?','You can join again later.','Leave').then(ok=>{if(ok)guard(join,async()=>{await rpc('community_leave',{p_id:c.id});c=await rpc('community_get',{p_key:key});render();});});return;}
        if(me.status==='pending'){guard(join,async()=>{await rpc('community_leave',{p_id:c.id});c=await rpc('community_get',{p_key:key});render();});return;}
        if(owner)return;
        guard(join,async()=>{const s=await rpc('community_join',{p_id:c.id});toast(s==='active'?'You joined':'Request sent','ok');c=await rpc('community_get',{p_key:key});render();});};
      if(!owner)btn.append(join);
      if(!c.locked){const fol=h('button',{class:'btn'+(c.following?'':' ghost')},c.following?'Following':'Follow');
        fol.onclick=()=>{if(!Auth.user){authSheet('signin','Sign in to follow');return;}guard(fol,async()=>{await rpc('community_follow',{p_id:c.id,p_on:!c.following});c=await rpc('community_get',{p_key:key});render();});};btn.append(fol);}
      if(!c.locked&&c.room_id)btn.append(h('button',{class:'btn coral',onclick:()=>go('#/c/'+c.slug+'/room')},icon('room'),'Enter the room'));
      if(mod&&me.status==='active')btn.append(h('button',{class:'btn'+(c.room_id?'':' coral'),onclick:()=>go('#/c/'+c.slug+'/edit')},icon('room'),c.room_id?'Edit the 3D room':'Build the 3D room'));
      if(owner)btn.append(h('button',{class:'btn coral',onclick:()=>manage(c,async()=>{c=await rpc('community_get',{p_key:key});render();})},'Manage'));
      if(!owner)btn.append(h('button',{class:'btn ghost',onclick:()=>OWMod.report('community',c.id,c.owner?{user:c.owner}:null)},'Report'));
      const share=h('button',{class:'btn ghost','aria-label':'Share this room',onclick:async()=>{const url=location.origin+'/#/c/'+c.slug;try{if(navigator.share){await navigator.share({title:c.name,url});return;}}catch(e){return;}if(await copyText(url))toast('Link copied','ok');}},icon('share')||'Share');btn.append(share);
      const ppl=(c.people||[]).map(p=>h('button',{class:'cm-p',title:'@'+p.username,onclick:()=>go('#/@'+p.username)},avatarEl(p,'sm')));
      v.replaceChildren(h('div',{class:'cm-hero'},cover(c,'big'),h('div',{class:'cm-top'},back('#/communities'))),
        h('div',{class:'cm-main'},h('h1',{class:'cm-h'},c.name,c.privacy==='private'?h('span',{class:'cm-lock'},icon('lock')):null),
          h('div',{class:'cm-meta'},[c.category,c.locked?null:nfmt(c.members)+(+c.members===1?' member':' members'),c.locked?null:nfmt(c.followers)+(+c.followers===1?' follower':' followers'),c.privacy==='private'?'Private':'Public'].filter(Boolean).join(' · ')),
          c.owner?h('button',{class:'cm-owner',onclick:()=>go('#/@'+c.owner.username)},avatarEl(c.owner,'xs'),h('span',null,'Run by ',h('b',null,c.owner.display_name||('@'+c.owner.username)))):null,
          c.locked?h('p',{class:'cm-desc'},'This is a private room. Request to join and the owner will decide.'):(c.description?h('p',{class:'cm-desc'},c.description):null),
          btn,
          c.locked?null:h('div',{class:'cm-sec'},h('h3',null,'People'),h('div',{class:'cm-people'},ppl)),
          acts));
      if(!c.locked)drawActivities(acts,c,mod);
    };
    render();
    App.teardown=()=>{};
    if(actId&&!c.locked){try{const a=await rpc('activity_get',{p_id:actId});if(a)OWActivity.open(a);}catch(e){}}
  }
  /* activities area: filled in by OWActivity once it loads */
  function drawActivities(box,c,mod){try{if(typeof OWActivity!=='undefined'){OWActivity.panel(box,c,mod);return;}}catch(e){}}

  /* ----- owner tools: edit, approve requests, delete ----- */
  function manage(c,done){
    sheet('Manage '+c.name,(body,close)=>{
      const reqBox=h('div');
      const venue=h('button',{class:'btn block',style:{marginTop:'8px'},onclick:e=>guard(e.currentTarget,async()=>{await rpc('community_set_venue',{p_id:c.id,p_on:!c.venue});c.venue=!c.venue;e.currentTarget.textContent=c.venue?'Activities happen in my room (on)':'Hold activities in my room';toast(c.venue?'Activities will happen in your room':'Turned off');})},c.venue?'Activities happen in my room (on)':'Hold activities in my room');
      body.append(h('button',{class:'btn block',onclick:()=>{close();customise({key:c.template||'custom',name:c.name,accent:accentOf(c),category:c.category||'',activities:c.activity_keys||[]},c,done);}},'Edit room details'),venue,h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>OWMod.membersSheet(c)},'Members: remove or ban'),
        h('div',{class:'f-label',style:{margin:'16px 0 6px'}},'Requests to join'),reqBox,
        h('button',{class:'btn block',style:{marginTop:'18px',color:'#b3261e'},onclick:async()=>{if(!(await confirmBox('Delete this room?','Members, followers and activities are removed for everyone. This cannot be undone.','Delete forever')))return;try{await rpc('community_delete',{p_id:c.id});close();toast('Room deleted');go('#/communities');}catch(e){toast(friendlyError(e),'err');}}},'Delete room'));
      (async()=>{try{const rq=await rpc('community_requests',{p_id:c.id});
        reqBox.replaceChildren(...(rq.length?rq.map(p=>{const row=h('div',{class:'cm-rq'},avatarEl(p,'sm'),h('span',{class:'grow'},p.display_name||('@'+p.username)),
          h('button',{class:'btn small coral',onclick:e=>guard(e.currentTarget,async()=>{await rpc('community_respond',{p_id:c.id,p_user:p.id,p_accept:true});row.remove();})},'Accept'),
          h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{await rpc('community_respond',{p_id:c.id,p_user:p.id,p_accept:false});row.remove();})},'Decline'));return row;}):[h('p',{class:'f-hint'},'No one is waiting.')]));
      }catch(e){reqBox.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));}})();
    });
  }

  /* a strip for the Rooms page */
  async function strip(){
    try{const rows=await rpc('community_list',{p_filter:'discover',p_limit:12});
      return h('div',null,h('div',{class:'cm-sh'},h('h2',{class:'sec'},'Community rooms'),h('button',{class:'cm-see',onclick:()=>go('#/communities')},'See all')),
        rows.length?h('div',{class:'cm-strip'},rows.map(card)):empty('No community rooms yet','Start the first one for your favourite interest.',h('button',{class:'btn coral',onclick:()=>createFlow()},'Create a community room')));
    }catch(e){return null;}
  }
  return{browse,view,createFlow,card,strip,cover,templates,ACTS,manage};
})();
