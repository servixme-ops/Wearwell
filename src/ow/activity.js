/* ---------- OWActivity: activities inside rooms (modular library, owner dashboard, join) ----------
   Live types run on the existing Spaces engine (voice, chat, hands, music, painting); a discussion is a native thread.
   Adding a new type = one entry in LIB (plus a server-side type check). */
const OWActivity=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const LIB={
    discussion:{name:'Discussion room',blurb:'A topic with a thread of replies',ic:'topics',mode:'thread'},
    gist_paint:{name:'Gist & Paint',blurb:'Paint the same picture together, then see every painting',ic:'palette',mode:'space',cat:'sipandpaint'},
    watch_together:{name:'Watch together',blurb:'Hang out live with chat, voice and host controls',ic:'people',mode:'space',cat:'movies'},
    watch_recaps:{name:'Watch recaps',blurb:'Anime, movie and series recaps with live chat',ic:'cam',mode:'space',cat:'movies'},
    match_highlights:{name:'Match highlights',blurb:'Discuss the match with fans, live',ic:'play',mode:'space',cat:'football'},
    listening_party:{name:'Listening party',blurb:'Share music together with live chat',ic:'mic',mode:'space',cat:'music'},
    debate:{name:'Debate room',blurb:'Raise a hand, take the mic, hear both sides',ic:'people',mode:'space',cat:'talk'},
    open_hangout:{name:'Open hangout',blurb:'A relaxed room: chat, voice and presence',ic:'mic',mode:'space',cat:'chill'}
  };
  const KEYS=Object.keys(LIB);
  const nm=u=>(u&&(u.display_name||(u.username&&'@'+u.username)))||'Someone';
  const fmtWhen=t=>t?new Date(t).toLocaleString([], {weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
  const hueOf=s=>[...String(s)].reduce((a,c)=>a+c.charCodeAt(0),0)%360;
  const statusEl=a=>a.status==='live'?h('span',{class:'sp-live'},h('i'),'LIVE'):a.status==='upcoming'?h('span',{class:'sp-when'},fmtWhen(a.scheduled_start)):a.status==='ended'?h('span',{class:'sp-when'},'Ended'):h('span',{class:'sp-when'},'Not started');
  const roomName=a=>a.room?a.room.name:'';
  const thumbUrl=a=>a.thumb?publicUrl('room-images',a.thumb):(a.room&&a.room.cover_url?publicUrl('room-images',a.room.cover_url):null);

  /* card: used on the room page and in the Discover feed */
  function card(a,o){
    o=o||{};const L=LIB[a.type]||{name:a.type,ic:'people'},u=thumbUrl(a),hue=hueOf(a.type+(a.room?a.room.name:''));
    const bg=u?'#000 center/cover no-repeat url("'+u+'")':'linear-gradient(145deg,hsl('+hue+' 65% 38%),hsl('+(hue+50)+' 60% 24%))';
    const n=+a.participants||0,live=a.status==='live';
    const btn=h('span',{class:'fd-go'},live?'Join':a.status==='upcoming'?'Upcoming':a.status==='ended'?'Ended':(a.manage?'Start':'Not live'));
    return h('div',{class:'ac-card'+(a.pinned?' pin':''),role:'button',tabindex:'0',onclick:()=>open(a),onkeydown:e=>{if(e.key==='Enter')e.currentTarget.click();}},
      h('div',{class:'ac-img',style:{background:bg}},h('div',{class:'ac-shade'}),h('div',{class:'ac-top'},statusEl(a),a.pinned?h('span',{class:'ac-pin'},'Pinned'):null,h('span',{class:'fd-cat'},L.name))),
      h('div',{class:'ac-bd'},o.showRoom!==false&&a.room?h('span',{class:'ac-room'},roomName(a)):null,h('b',{class:'ac-t'},a.title),a.description?h('span',{class:'ac-d'},a.description):null,
        h('div',{class:'fd-foot ac-ft'},h('span',{class:'fd-host'},avatarEl(a.host||{},'xs'),nm(a.host)),
          live&&n?h('span',{class:'fd-n'},icon('people'),String(n)):(a.type==='discussion'&&a.replies?h('span',{class:'fd-n'},a.replies+(a.replies===1?' reply':' replies')):null),btn)));
  }

  /* open an activity: the live session, the thread, or (for the owner) start it */
  async function open(a){
    try{
      if(a.status==='live'||a.status==='upcoming'&&a.manage){
        if(a.type==='discussion'){go('#/activity/'+a.id);return;}
        if(a.space_id&&a.status==='live'){go('#/space/'+a.space_id);return;}
      }
      if(a.status==='upcoming'&&a.manage&&a.space_id){go('#/space/'+a.space_id);return;}
      if(a.status==='upcoming'&&!a.manage){toast('This starts '+fmtWhen(a.scheduled_start)+'.');return;}
      if(a.manage&&a.status!=='live'){await startSheet(a);return;}
      toast(a.status==='ended'?'This activity has ended.':'This activity has not started yet.');
    }catch(e){toast(friendlyError(e),'err');}
  }
  function startSheet(a,done){
    return new Promise(res=>{
      const L=LIB[a.type];
      if(L.mode==='thread'){guard(null,async()=>{await rpc('activity_open',{p_id:a.id});go('#/activity/'+a.id);res();}).catch(()=>{});return;}
      sheet('Start '+a.title,(body,close)=>{
        const st=h('input',{type:'datetime-local'}),en=h('input',{type:'datetime-local'});
        let live=true;const later=h('div',{style:{display:'none'}},field('Starts',st),field('Ends (optional)',en));
        const seg=h('div',{class:'seg'}),draw=()=>{seg.replaceChildren(h('button',{type:'button',class:live?'on':'',onclick:()=>{live=true;later.style.display='none';draw();}},'Go live now'),h('button',{type:'button',class:live?'':'on',onclick:()=>{live=false;later.style.display='block';draw();}},'Schedule'));};draw();
        const go1=h('button',{class:'btn coral block'},'Start');
        go1.onclick=()=>guard(go1,async()=>{
          if(!live&&!st.value){toast('Pick a start time.','err');return;}
          let vis='public';if(a.audience==='members')vis='private';
          try{if(a.community_id){const cm=await rpc('community_get',{p_key:a.community_id});if(cm&&cm.privacy==='private')vis='private';}}catch(e){}
          const sid=await rpc('space_create',{p_title:a.title,p_desc:a.description||'',p_category:L.cat,p_visibility:vis,p_start:live?null:new Date(st.value).toISOString(),p_end:!live&&en.value?new Date(en.value).toISOString():null,p_go_live:live,p_chat:true});
          await rpc('activity_link_space',{p_id:a.id,p_space:sid});
          close();if(live)go('#/space/'+sid);else{toast('Scheduled','ok');done&&done();}res();});
        body.append(h('p',{class:'f-hint',style:{margin:'0 0 10px'}},LIB[a.type].blurb+'.'),seg,later,go1);
      });
    });
  }

  /* ----- the activities block on a room page ----- */
  async function panel(box,c,mod){
    box.replaceChildren(h('div',{class:'cm-sh'},h('h3',null,'Activities'),mod?h('button',{class:'cm-see',onclick:()=>dashboard({community:c},()=>panel(box,c,mod))},'Manage'):null),h('div',{class:'ac-list'},spinner()));
    const list=box.querySelector('.ac-list');
    try{const rows=await rpc('activity_list',{p_community:c.id});if(!list.isConnected)return;
      list.replaceChildren(...(rows.length?rows.map(a=>card(a,{showRoom:false})):[empty('No activities yet',mod?'Add one so people have something to join.':'The owner has not added any activities yet.',mod?h('button',{class:'btn coral',onclick:()=>addFlow({community:c},()=>panel(box,c,mod))},'Add an activity'):null)]));
    }catch(e){list.replaceChildren(empty('Could not load activities',friendlyError(e),h('button',{class:'btn',onclick:()=>panel(box,c,mod)},'Try again')));}
  }
  /* activities in a personal room (shown from the visitor view) */
  async function personalSheet(owner,isMe){
    sheet('Activities',(body,close)=>{
      const list=h('div',{class:'ac-list'},spinner());
      const load=async()=>{try{const rows=await rpc('activity_list',{p_owner:owner.id});list.replaceChildren(...(rows.length?rows.map(a=>h('div',{onclick:()=>close()},card(a,{showRoom:false}))):[empty('No activities yet',isMe?'Add one so friends can join you.':'This room has no activities yet.')]));}catch(e){list.replaceChildren(empty('Could not load',friendlyError(e)));}};
      if(isMe)body.append(h('div',{class:'row',style:{display:'flex',gap:'8px',marginBottom:'10px'}},h('button',{class:'btn coral small',onclick:()=>{close();addFlow({owner},()=>personalSheet(owner,true));}},icon('plus'),' Add'),h('button',{class:'btn small',onclick:()=>{close();dashboard({owner},()=>personalSheet(owner,true));}},'Manage')));
      body.append(list);load();
    });
  }

  /* ----- add: pick from the library, then fill in the details ----- */
  function addFlow(ctx,done,existing){
    const pick=()=>sheet('Add an activity',(body,close)=>{
      body.append(h('div',{class:'cr-list'},KEYS.map(k=>h('button',{class:'cr-row',onclick:()=>{close();form(k);}},h('span',{class:'cr-ic'},icon(LIB[k].ic)),h('span',{class:'cr-tx'},h('b',null,LIB[k].name),h('span',null,LIB[k].blurb)),h('span',{class:'cr-ar'},'›')))));});
    const form=(type,E)=>sheet(E?'Edit activity':LIB[type].name,(body,close)=>{
      let thumb=null,aud=E?E.audience:'everyone';
      const title=h('input',{type:'text',maxlength:'80',placeholder:'Activity title',value:E?E.title:LIB[type].name}),desc=h('textarea',{maxlength:'300',rows:'3',placeholder:'What is happening? (optional)'},E&&E.description||'');
      const when=h('input',{type:'datetime-local',value:E&&E.scheduled_start?new Date(new Date(E.scheduled_start).getTime()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16):''});
      const tb=h('button',{class:'btn small',type:'button'},E&&E.thumb?'Change thumbnail':'Add a thumbnail');tb.onclick=()=>guard(tb,async()=>{const f=await pickFile('image/jpeg,image/png,image/webp');if(!f)return;const r=await Store.uploadPicture(f);thumb=r.path;tb.textContent='Thumbnail added';});
      const seg=h('div',{class:'seg'}),dr=()=>{seg.replaceChildren(h('button',{type:'button',class:aud==='everyone'?'on':'',onclick:()=>{aud='everyone';dr();}},'Everyone'),h('button',{type:'button',class:aud==='members'?'on':'',onclick:()=>{aud='members';dr();}},ctx.community?'Members only':'Only me'));};dr();
      const err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}}),save=h('button',{class:'btn primary block',type:'button'},E?'Save':'Add activity');
      save.onclick=()=>guard(save,async()=>{err.textContent='';try{
        await rpc('activity_save',{p_id:E?E.id:null,p_community:ctx.community?ctx.community.id:null,p_type:E?E.type:type,p_title:title.value,p_desc:desc.value,p_audience:aud,p_start:when.value?new Date(when.value).toISOString():null,p_thumb:thumb,p_config:null});
        close();toast(E?'Saved':'Activity added','ok');done&&done();}catch(e){err.textContent=friendlyError(e);}});
      body.append(field('Title',title),field('Description',desc),field('Schedule (optional)',when),h('div',{class:'f-label',style:{margin:'10px 0 6px'}},'Who can take part'),seg,h('div',{style:{margin:'12px 0'}},tb),err,save);
    });
    if(existing)form(existing.type,existing);else pick();
  }

  /* ----- owner dashboard ----- */
  async function dashboard(ctx,done){
    let rows=[];
    const render=async(body,close)=>{
      try{rows=await rpc('activity_list',{p_community:ctx.community?ctx.community.id:null,p_owner:ctx.owner?ctx.owner.id:null});}catch(e){body.replaceChildren(empty('Could not load',friendlyError(e)));return;}
      const refresh=()=>render(body,close);
      body.replaceChildren(h('button',{class:'btn coral block',style:{marginBottom:'12px'},onclick:()=>{close();addFlow(ctx,()=>dashboard(ctx,done));}},icon('plus'),' Add an activity'),
        ...(rows.length?rows.map((a,i)=>{
          const mv=d=>guard(null,async()=>{const ids=rows.map(x=>x.id);const j=i+d;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];await rpc('activity_reorder',{p_ids:ids});refresh();});
          return h('div',{class:'ac-row'},h('div',{class:'ac-rt'},h('b',null,a.title),h('span',{class:'f-hint'},LIB[a.type].name+' · '+(a.status==='live'?'Live':a.status==='upcoming'?'Scheduled':a.status==='ended'?'Ended':'Not started')+(a.audience==='members'?' · Members':''))),
            h('div',{class:'ac-ra'},
              h('button',{class:'btn small','aria-label':'Move up',disabled:i===0,onclick:()=>mv(-1)},'↑'),h('button',{class:'btn small','aria-label':'Move down',disabled:i===rows.length-1,onclick:()=>mv(1)},'↓'),
              h('button',{class:'btn small'+(a.pinned?' coral':''),onclick:e=>guard(e.currentTarget,async()=>{await rpc('activity_pin',{p_id:a.id,p_on:!a.pinned});refresh();})},a.pinned?'Unpin':'Pin'),
              h('button',{class:'btn small',onclick:()=>{close();addFlow(ctx,()=>dashboard(ctx,done),a);}},'Edit'),
              a.status==='live'?h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{try{if(a.space_id)await rpc('space_end',{p_space:a.space_id});}catch(x){}await rpc('activity_end',{p_id:a.id});refresh();})},'End'):h('button',{class:'btn small coral',onclick:()=>{close();startSheet(a,()=>dashboard(ctx,done));}},a.status==='ended'?'Restart':'Start'),
              h('button',{class:'btn small',style:{color:'#b3261e'},onclick:async()=>{if(!(await confirmBox('Remove this activity?','It disappears from the room.','Remove')))return;await guard(null,async()=>{await rpc('activity_remove',{p_id:a.id});refresh();});}},'Remove')));}):[empty('No activities yet','Add one from the library.')]));
    };
    sheet('Manage activities',(body,close)=>{render(body,close);if(done)setTimeout(()=>{const ov=body.closest('.sheet-ov');if(!ov||!ov.isConnected)return;let fired=false;const mo=new MutationObserver(()=>{if(fired||ov.isConnected)return;fired=true;mo.disconnect();setTimeout(done,0);});mo.observe(document.body,{childList:true});},60);});
  }

  /* ----- a discussion thread page ----- */
  async function thread(id){
    const v=setView(false);drawNav('discover');v.append(h('div',{class:'cm-load'},spinner()));
    let a;try{a=await rpc('activity_get',{p_id:id});}catch(e){v.replaceChildren(empty('Could not open this',friendlyError(e)));return;}
    if(!a){v.replaceChildren(empty('Not available','It may be private or removed.',h('button',{class:'btn',onclick:()=>go('#/wall')},'Back')));return;}
    const list=h('div',{class:'th-list'}),inp=h('textarea',{rows:'2',maxlength:'1000',placeholder:'Write a reply'}),replyTo={id:null},rt=h('div',{class:'f-hint'});
    const toRoom=()=>{if(a.room&&a.room.kind==='community')go('#/c/'+a.room.slug);else if(a.room)go('#/@'+a.room.username);else go('#/wall');};
    let posts=[];
    const draw=()=>{const by={};posts.forEach(p=>{(by[p.parent_id||'root']=by[p.parent_id||'root']||[]).push(p);});
      const item=(p,depth)=>h('div',{class:'th-p',style:{marginLeft:Math.min(depth,2)*18+'px'}},h('div',{class:'th-h'},avatarEl(p.user,'xs'),h('b',null,nm(p.user)),h('span',{class:'f-hint'},new Date(p.created_at).toLocaleString([], {day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))),
        h('p',{class:'th-b'},p.body),h('div',{class:'th-a'},h('button',{onclick:()=>{replyTo.id=p.id;rt.textContent='Replying to '+nm(p.user);inp.focus();}},'Reply'),(p.mine||a.manage)?h('button',{onclick:()=>guard(null,async()=>{await rpc('activity_post_delete',{p_id:p.id});await load();})},'Delete'):null,null),
        ...(by[p.id]||[]).map(c=>item(c,depth+1)));
      list.replaceChildren(...((by.root||[]).length?by.root.map(p=>item(p,0)):[empty('No replies yet','Start the conversation.')]));};
    const load=async()=>{try{posts=await rpc('activity_posts_list',{p_id:id});draw();}catch(e){list.replaceChildren(empty('Could not load',friendlyError(e)));}};
    const send=h('button',{class:'btn primary'},'Send');send.onclick=()=>{if(!Auth.user){authSheet('signin','Sign in to reply');return;}guard(send,async()=>{try{await rpc('activity_post',{p_id:id,p_body:inp.value,p_parent:replyTo.id});inp.value='';replyTo.id=null;rt.textContent='';await load();}catch(e){toast(friendlyError(e),'err');}});};
    v.replaceChildren(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},h('button',{class:'fm-back','aria-label':'Back',onclick:toRoom},'‹'),h('div',{class:'brand'},h('b',null,a.title)))),
      h('p',{class:'tag'},(a.room?a.room.name+' · ':'')+'hosted by '+nm(a.host)),a.description?h('p',{class:'cm-desc',style:{padding:'0 14px'}},a.description):null),
      h('div',{class:'cm-body'},list),h('div',{class:'th-in'},rt,inp,send));
    App.teardown=()=>{clearInterval(iv);};const iv=setInterval(()=>{if(!list.isConnected){clearInterval(iv);return;}if(!document.hidden)load();},15000);
    load();
  }
  return{LIB,KEYS,card,open,panel,personalSheet,addFlow,dashboard,thread,startSheet};
})();
