/* ---------- OWActivity: activities inside rooms (modular library, owner dashboard, join) ----------
   Live types run on the existing Spaces engine (voice, chat, hands, music, painting); a discussion is a native thread.
   Adding a new type = one entry in LIB (plus a server-side type check). */
const OWActivity=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const LIB={
    poll:{name:'Poll',blurb:'Ask a question and let people vote',ic:'people',mode:'thread',cat:'talk'},
    trivia:{name:'Trivia quiz',blurb:'Multiple-choice questions with a leaderboard',ic:'star',mode:'thread',cat:'games'},
    discussion:{name:'Discussion room',blurb:'A topic with a thread of replies',ic:'topics',mode:'thread'},
    gist_paint:{name:'Talk and paint',blurb:'Friends paint on canvases in your room and paint the same picture',ic:'palette',mode:'room'},
    watch_together:{name:'Watch together',blurb:'Watch together in the room while you chat',ic:'people',mode:'room',cat:'movies'},
    watch_recaps:{name:'Watch recaps',blurb:'Anime, movie and series recaps with chat',ic:'cam',mode:'room',cat:'movies'},
    match_highlights:{name:'Match highlights',blurb:'Discuss the match with fans, with chat',ic:'play',mode:'room',cat:'football'},
    listening_party:{name:'Listening party',blurb:'Share music together in the room while you chat',ic:'music',mode:'room',cat:'music'}
  };
  const KEYS=Object.keys(LIB);
  /* activities that no longer exist as choices: old ones still render so nothing crashes, and they can be removed */
  LIB.ranking={name:'List & ranking',blurb:'',ic:'star',mode:'thread',cat:'talk'};LIB.debate={name:'Debate room',blurb:'',ic:'people',mode:'thread',cat:'talk'};LIB.open_hangout={name:'Open hangout',blurb:'',ic:'people',mode:'thread',cat:'chill'};
  const threadish=a=>LIB[a.type]&&LIB[a.type].mode==='thread';
  const WATCH=['watch_together','watch_recaps','match_highlights'],MUSIC=['listening_party'];
  const ytId=u=>{u=String(u||'').trim();if(!u)return null;const m=u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/)||(/^[A-Za-z0-9_-]{11}$/.test(u)?[0,u]:null);return m?m[1]:null;};
  const nm=u=>(u&&u.username?'@'+u.username:(u&&u.display_name)||'Someone');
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
    return h('div',{class:'act-card'+(a.pinned?' pin':''),role:'button',tabindex:'0',onclick:()=>open(a),onkeydown:e=>{if(e.key==='Enter')e.currentTarget.click();}},
      h('div',{class:'ac-img',style:{background:bg}},h('div',{class:'ac-shade'}),h('div',{class:'ac-top'},statusEl(a),a.pinned?h('span',{class:'ac-pin'},'Pinned'):null,h('span',{class:'fd-cat'},L.name))),
      h('div',{class:'ac-bd'},o.showRoom!==false&&a.room?h('span',{class:'ac-room'},roomName(a)):null,h('b',{class:'ac-t'},a.title),a.description?h('span',{class:'ac-d'},a.description):null,
        h('div',{class:'fd-foot ac-ft'},h('span',{class:'fd-host'},avatarEl(a.host||{},'xs'),nm(a.host)),
          (live||a.status==='upcoming')?h('span',{class:'fd-n'},icon('people'),String(n)):(a.type==='discussion'&&a.replies?h('span',{class:'fd-n'},a.replies+(a.replies===1?' reply':' replies')):null),btn)));
  }

  /* open an activity: the live session, the thread, or (for the owner) start it */
  let openBusy=0;
  async function open(a){
    if(Date.now()-openBusy<1500)return;openBusy=Date.now();
    try{
      if(a.status==='live'||a.status==='upcoming'&&a.manage){
        if(threadish(a)){go('#/activity/'+a.id);return;}
        if(a.space_id&&a.status==='live'){go('#/space/'+a.space_id);return;}
        if((a.venue_slug||a.venue_username)&&a.status==='live'){App.joinAct=a.id;go(a.venue_slug?'#/c/'+a.venue_slug+'/room':'#/@'+a.venue_username);return;}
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
      const finish=async()=>{
        const g=await rpc('activity_get',{p_id:a.id});
        if(g&&(g.venue_slug||g.venue_username)){App.joinAct=a.id;toast('Started. People can join in the room.','ok');go(g.venue_slug?'#/c/'+g.venue_slug+'/room':'#/@'+g.venue_username);}else{toast('Started','ok');done&&done();}
        res();};
      guard(null,async()=>{
        try{
          if(threadish(a))await rpc('activity_open',{p_id:a.id});
          else if(L.mode==='space'&&!a.video){const sid=await rpc('space_create',{p_title:a.title,p_desc:a.description||'',p_category:L.cat,p_visibility:a.audience==='members'?'private':'public',p_start:null,p_end:null,p_go_live:true,p_chat:true});await rpc('activity_link_space',{p_id:a.id,p_space:sid});go('#/space/'+sid);res();return;}
          else await rpc('activity_start_inroom',{p_id:a.id});
        }catch(e){
          if(/Choose the room/i.test(String(e&&e.message))&&a.community_id){
            if(await confirmBox('Where does it happen?','Activities run inside a room. Use your own room as the place for this community?','Use my room')){await rpc('community_set_venue',{p_id:a.community_id,p_on:true});await rpc('activity_start_inroom',{p_id:a.id});}
            else{res();return;}
          }else throw e;
        }
        if(threadish(a)){go('#/activity/'+a.id);res();return;}
        await finish();
      }).catch(()=>res());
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
      const isTrivia=(E?E.type:type)==='trivia';
      const SAMPLE=[['Which planet is closest to the sun?','Mercury','Venus','Earth','Mars'],['How many legs does a spider have?','6','8','10','12'],['Which animal is the tallest?','Elephant','Giraffe','Horse','Bear']];
      let Qs=((E&&E.config&&E.config.questions)||[]).map(q=>({q:q.q,o:q.o.slice(),a:q.a}));if(!Qs.length)Qs=[{q:'',o:['','']  ,a:0}];
      const qb=h('div',{class:'tq-list'});
      const drawQ=()=>{qb.replaceChildren(...[...Qs.map((Q,qi)=>{const sm=SAMPLE[qi%SAMPLE.length];
        const qi_=h('input',{type:'text',maxlength:'140',placeholder:'e.g. '+sm[0],value:Q.q,oninput:e=>{Q.q=e.target.value;}});
        const rows=Q.o.map((o,oi)=>h('label',{class:'tq-a'+(Q.a===oi?' ok':'')},h('input',{type:'radio',name:'tq'+qi,checked:Q.a===oi,onchange:()=>{Q.a=oi;drawQ();}}),h('input',{type:'text',maxlength:'60',placeholder:(oi===0?'e.g. ':'')+(sm[oi+1]||'Another answer'),value:o,oninput:e=>{Q.o[oi]=e.target.value;}}),Q.o.length>2?h('button',{type:'button',class:'tq-x','aria-label':'Remove answer',onclick:()=>{Q.o.splice(oi,1);if(Q.a>=Q.o.length)Q.a=0;else if(Q.a>oi)Q.a--;drawQ();}},'×'):null));
        return h('div',{class:'tq'},h('div',{class:'tq-h'},h('b',null,'Question '+(qi+1)),Qs.length>1?h('button',{type:'button',class:'tq-x','aria-label':'Remove question',onclick:()=>{Qs.splice(qi,1);drawQ();}},'Remove'):null),qi_,h('div',{class:'tq-lab'},'Answers. Tap the circle next to the right one.'),...rows,Q.o.length<4?h('button',{type:'button',class:'tq-more',onclick:()=>{Q.o.push('');drawQ();}},'+ Add another answer'):null);}),
        Qs.length<15?h('button',{type:'button',class:'btn small',style:{marginTop:'8px'},onclick:()=>{Qs.push({q:'',o:['',''],a:0});drawQ();}},'+ Add another question'):null].filter(Boolean));};drawQ();
      const qs=qb;
      const triviaCfg=()=>{const out=[];Qs.forEach((Q,n)=>{const q=Q.q.trim(),filled=Q.o.map((x,i)=>({t:x.trim(),i})).filter(x=>x.t);if(!q&&!filled.length)return;
        if(!q)throw new Error('Question '+(n+1)+' needs the question text');
        if(filled.length<2)throw new Error('Question '+(n+1)+' needs at least two answers');
        const ai=filled.findIndex(x=>x.i===Q.a);if(ai<0)throw new Error('Question '+(n+1)+': tap the circle next to the right answer');
        out.push({q:q.slice(0,140),o:filled.map(x=>x.t.slice(0,60)),a:ai});});
        if(!out.length){if(E)return null;throw new Error('Add at least one question');}return{questions:out.slice(0,15)};};
      const isWatch=WATCH.includes(E?E.type:type)||MUSIC.includes(E?E.type:type);
      const isMusic=MUSIC.includes(E?E.type:type);
      const vid=h('input',{type:'text',placeholder:isMusic?'Music link (optional, plays through the speaker)':'Video link (YouTube or Vimeo, plays on the TV)',value:E&&E.video?E.video:''});
      const watchCfg=()=>{const v=vid.value.trim();if(!v)return E?{video:null}:null;if(!(typeof OWTv!=='undefined'&&OWTv.parse(v)))throw new Error('That link cannot be played. Try a YouTube, Vimeo or SoundCloud link.');return{video:v};};
      const isPoll=(E?E.type:type)==='poll';
      const opts=h('textarea',{rows:'5',maxlength:'400',placeholder:'One option per line (2 to 10)'},((E&&E.config&&E.config.options)||[]).join('\n'));
      const seg=h('div',{class:'seg'}),dr=()=>{seg.replaceChildren(h('button',{type:'button',class:aud==='everyone'?'on':'',onclick:()=>{aud='everyone';dr();}},'Everyone'),h('button',{type:'button',class:aud==='members'?'on':'',onclick:()=>{aud='members';dr();}},ctx.community?'Members only':'Only me'));};dr();
      const err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}}),save=h('button',{class:'btn primary block',type:'button'},E?'Save':'Add activity');
      const pollCfg=()=>{if(E&&!opts.value.trim())return null;const o=opts.value.split('\n').map(x=>x.trim().slice(0,60)).filter(Boolean).slice(0,10);if(o.length<2)throw new Error('Add at least two options');return{options:o};};
      save.onclick=()=>guard(save,async()=>{err.textContent='';try{
        const newId=await rpc('activity_save',{p_id:E?E.id:null,p_community:ctx.community?ctx.community.id:null,p_type:E?E.type:type,p_title:title.value,p_desc:desc.value,p_audience:aud,p_start:when.value?new Date(when.value).toISOString():null,p_thumb:thumb,p_config:isPoll?pollCfg():isTrivia?triviaCfg():isWatch?watchCfg():null});
        if(!E&&!when.value&&!ctx.community&&LIB[type]&&LIB[type].mode==='room'&&newId){try{await rpc('activity_start_inroom',{p_id:newId});}catch(e){}}
        close();try{dispatchEvent(new Event('ow-act'));}catch(e){}toast(E?'Saved':(LIB[type]&&LIB[type].mode==='room'&&!when.value?'Activity is live in your room':'Activity added'),'ok');done&&setTimeout(done,320);}catch(e){err.textContent=friendlyError(e);}});
      body.append(field(isPoll?'Question':'Title',title),field('Description',desc),isPoll?field('Options',opts):null,isTrivia?field('Questions',qs):null,isWatch?field(MUSIC.includes(E?E.type:type)?'Music':'Video',vid):null,isWatch?h('p',{class:'f-hint'},MUSIC.includes(E?E.type:type)?'Needs a Speaker item in your room.':'Needs a TV item in your room. The video plays in a TV window.'):null,field('Schedule (optional)',when),h('div',{class:'f-label',style:{margin:'10px 0 6px'}},'Who can take part'),seg,h('div',{style:{margin:'12px 0'}},tb),err,save);
    });
    if(existing)form(existing.type,existing);else pick();
  }

  /* ----- owner dashboard ----- */
  async function dashboard(ctx,done){
    let rows=[];
    const render=async(body,close)=>{
      try{rows=await rpc('activity_list',{p_community:ctx.community?ctx.community.id:null,p_owner:ctx.owner?ctx.owner.id:null});}catch(e){body.replaceChildren(empty('Could not load',friendlyError(e)));return;}
      const refresh=()=>{try{dispatchEvent(new Event('ow-act'));}catch(e){}return render(body,close);};
      body.replaceChildren(h('button',{class:'btn coral block',style:{marginBottom:'12px'},onclick:()=>{close();setTimeout(()=>addFlow(ctx,()=>dashboard(ctx,done)),300);}},icon('plus'),' Add an activity'),
        ...(rows.length?rows.map((a,i)=>{
          const mv=d=>guard(null,async()=>{const ids=rows.map(x=>x.id);const j=i+d;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];await rpc('activity_reorder',{p_ids:ids});refresh();});
          return h('div',{class:'ac-row'},h('div',{class:'ac-rt'},h('b',null,a.title),h('span',{class:'f-hint'},LIB[a.type].name+' · '+(a.status==='live'?'Live':a.status==='upcoming'?'Scheduled':a.status==='ended'?'Ended':'Not started')+(a.audience==='members'?' · Members':''))),
            h('div',{class:'ac-ra'},
              h('button',{class:'btn small','aria-label':'Move up',disabled:i===0,onclick:()=>mv(-1)},'↑'),h('button',{class:'btn small','aria-label':'Move down',disabled:i===rows.length-1,onclick:()=>mv(1)},'↓'),
              h('button',{class:'btn small'+(a.pinned?' coral':''),onclick:e=>guard(e.currentTarget,async()=>{await rpc('activity_pin',{p_id:a.id,p_on:!a.pinned});refresh();})},a.pinned?'Unpin':'Pin'),
              h('button',{class:'btn small',onclick:()=>{close();setTimeout(()=>addFlow(ctx,()=>dashboard(ctx,done),a),300);}},'Edit'),
              a.status==='live'?h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{try{if(a.space_id)await rpc('space_end',{p_space:a.space_id});}catch(x){}await rpc('activity_end',{p_id:a.id});refresh();})},'End'):h('button',{class:'btn small coral',onclick:()=>{close();setTimeout(()=>startSheet(a,()=>dashboard(ctx,done)),300);}},a.status==='ended'?'Restart':'Start'),
              h('button',{class:'btn small',style:{color:'#b3261e'},onclick:async()=>{if(!(await confirmBox('Remove this activity?','It disappears from the room.','Remove')))return;await guard(null,async()=>{await rpc('activity_remove',{p_id:a.id});refresh();});}},'Remove')));}):[empty('No activities yet','Add one from the library.')]));
    };
    sheet('Manage activities',(body,close)=>{render(body,close);if(done)setTimeout(()=>{const ov=body.closest('.sheet-ov');if(!ov||!ov.isConnected)return;let fired=false;const mo=new MutationObserver(()=>{if(fired||ov.isConnected)return;fired=true;mo.disconnect();setTimeout(done,0);});mo.observe(document.body,{childList:true});},60);});
  }

  /* ----- a discussion thread page ----- */
  async function thread(id){
    const v=setView(false);drawNav('discover');v.append(h('div',{class:'cm-load'},spinner()));
    let a;try{a=await rpc('activity_get',{p_id:id});}catch(e){v.replaceChildren(empty('Could not open this',friendlyError(e)));return;}
    if(!a){v.replaceChildren(empty('Not available','It may be private or removed.',h('button',{class:'btn',onclick:()=>go('#/wall')},'Back')));return;}
    const reactBtn=()=>{const fl=h('div',{class:'ad-float'});document.body.append(fl);let ch=null;
      const float=e=>{const x=h('span',{class:'tv-fe',style:{left:(8+Math.random()*84)+'%'}},e);fl.append(x);setTimeout(()=>x.remove(),2200);};
      try{ch=sb.channel('ar:'+id,{config:{broadcast:{self:true}}});ch.on('broadcast',{event:'rx'},m=>{if(m.payload&&m.payload.e)float(m.payload.e);}).subscribe();}catch(e){}
      const b=h('div',{class:'th-rx'},...['❤️','🔥','😮','👏','😂'].map(e=>h('button',{'aria-label':'React '+e,onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to react');return;}try{ch&&ch.send({type:'broadcast',event:'rx',payload:{e}});}catch(x){float(e);}}},e)));
      const prevT=App.teardown;App.teardown=()=>{try{ch&&sb.removeChannel(ch);}catch(e){}fl.remove();prevT&&prevT();};return b;};
    const list=h('div',{class:'th-list'}),inp=h('textarea',{rows:'2',maxlength:'1000',placeholder:'Write a reply'}),replyTo={id:null},rt=h('div',{class:'f-hint'});
    const toRoom=()=>{if(a.room&&a.room.kind==='community')go('#/c/'+a.room.slug);else if(a.room)go('#/@'+a.room.username);else go('#/wall');};
    const pollBox=h('div',{class:'poll-box'});
    const drawPoll=async()=>{if(a.type!=='poll')return;let st;try{st=await rpc('poll_state',{p_id:id});}catch(e){return;}if(!st)return;
      const can=!st.ended&&a.status==='live';
      pollBox.replaceChildren(...st.options.map(o=>{const pc=st.total?Math.round(100*o.votes/st.total):0;
        return h('button',{class:'poll-o'+(st.mine===o.i?' on':''),disabled:!can,onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to vote');return;}guard(null,async()=>{try{await rpc('poll_vote',{p_id:id,p_choice:o.i});await drawPoll();}catch(e){toast(friendlyError(e),'err');}});}},
          h('i',{style:{width:pc+'%'}}),h('span',{class:'poll-l'},o.label),h('span',{class:'poll-p'},pc+'% · '+o.votes));}),
        h('p',{class:'f-hint'},st.total+(st.total===1?' vote':' votes')+(can?'':a.status==='ended'||st.ended?' · Poll closed':' · Voting not open yet')));};
    const rkBox=h('div',{class:'poll-box'});let rkSort='host';
    const drawRank=async()=>{if(a.type!=='ranking')return;let st;try{st=await rpc('rank_state',{p_id:id});}catch(e){return;}if(!st)return;
      let items=st.items.slice();if(rkSort==='votes')items.sort((p,q)=>q.votes-p.votes||p.pos-q.pos);
      const ids=()=>st.items.map(x=>x.id);
      const mv=(i,dd)=>guard(null,async()=>{const l=ids(),j=i+dd;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];try{await rpc('rank_move',{p_id:id,p_ids:l});await drawRank();}catch(e){toast(friendlyError(e),'err');}});
      const row=(x,i)=>h('div',{class:'rk-row'},h('span',{class:'li-n'},String(i+1)),h('div',{class:'li-tx',style:{flex:1}},h('b',null,x.title),x.note?h('span',null,x.note):null,h('span',{class:'f-hint'},'added by @'+x.by)),
        h('button',{class:'btn small'+(x.voted?' coral':''),'aria-label':'Vote',onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to vote');return;}guard(null,async()=>{try{await rpc('rank_vote',{p_item:x.id,p_on:!x.voted});await drawRank();}catch(e){toast(friendlyError(e),'err');}});}},'\u25B2 '+x.votes),
        st.manage&&rkSort==='host'?h('span',{class:'ac-ra'},h('button',{class:'btn small',onclick:()=>mv(i,-1)},'\u2191'),h('button',{class:'btn small',onclick:()=>mv(i,1)},'\u2193')):null,
        (st.manage||x.mine)?h('button',{class:'btn small','aria-label':'Remove',style:{color:'#b3261e'},onclick:()=>guard(null,async()=>{await rpc('rank_remove',{p_item:x.id});await drawRank();})},'\u2715'):null);
      const ti=h('input',{type:'text',maxlength:'80',placeholder:'Add an item'}),no=h('input',{type:'text',maxlength:'200',placeholder:'Why? (optional)'}),ad=h('button',{class:'btn coral small'},'Add');
      ad.onclick=()=>{if(!Auth.user){authSheet('signin','Sign in to add');return;}guard(ad,async()=>{try{await rpc('rank_add',{p_id:id,p_title:ti.value,p_note:no.value});ti.value=no.value='';await drawRank();}catch(e){toast(friendlyError(e),'err');}});};
      rkBox.replaceChildren(h('div',{class:'seg',style:{marginBottom:'8px'}},h('button',{type:'button',class:rkSort==='host'?'on':'',onclick:()=>{rkSort='host';drawRank();}},'Host ranking'),h('button',{type:'button',class:rkSort==='votes'?'on':'',onclick:()=>{rkSort='votes';drawRank();}},'Community votes')),
        ...(items.length?items.map(row):[h('p',{class:'f-hint'},'No items yet. Add the first one.')]),
        st.live?h('div',{style:{display:'flex',gap:'6px',margin:'10px 0',flexWrap:'wrap'}},ti,no,ad):h('p',{class:'f-hint'},'Not open for new items.'));};
    const triBox=h('div',{class:'poll-box'});
    const drawTrivia=async()=>{if(a.type!=='trivia')return;let st;try{st=await rpc('trivia_state',{p_id:id});}catch(e){return;}if(!st)return;
      const kids=st.questions.map(q=>h('div',{class:'tri-q'},h('b',null,(q.i+1)+'. '+q.q),...q.o.map((t,k)=>{const done=q.mine!=null;
        const cls='poll-o'+(done&&k===q.right?' good':'')+(done&&k===q.mine&&q.mine!==q.right?' bad':'');
        return h('button',{class:cls,disabled:done||!st.open,onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to play');return;}guard(null,async()=>{try{await rpc('trivia_answer',{p_id:id,p_qi:q.i,p_choice:k});await drawTrivia();}catch(e){toast(friendlyError(e),'err');}});}},h('span',{class:'poll-l'},t));})));
      kids.push(h('p',{class:'f-hint'},st.open?'Your score: '+st.score+' / '+st.total:'This quiz is not open'+(a.status==='ended'?' (finished)':' yet')+'. Your score: '+st.score+' / '+st.total));
      if(st.board.length)kids.push(h('div',{class:'tri-b'},h('b',null,'Leaderboard'),...st.board.map((r,i)=>h('div',{class:'cm-rq'},h('span',null,(i+1)+'.'),avatarEl(r,'xs'),h('span',{class:'grow'},nm(r)),h('b',null,String(r.score))))));
      triBox.replaceChildren(...kids);};
    const vidBox=h('div',{class:'wt-box'});
    const drawVideo=()=>{if(!a.video)return;const host=!!a.manage;let P=null,ready=false,last=null;
      const holder=h('div',{id:'wt-yt'});const ctl=h('div',{class:'wt-ctl'});vidBox.replaceChildren(h('div',{class:'wt-frame'},holder),ctl);
      const st=h('span',{class:'f-hint'},host?'You control playback for everyone':'Synced with the host');
      const send=async pl=>{try{await rpc('watch_set',{p_id:id,p_playing:pl,p_pos:P.getCurrentTime()});}catch(e){toast(friendlyError(e),'err');}};
      if(host)ctl.append(h('button',{class:'btn small coral',onclick:()=>ready&&(P.playVideo(),send(true))},'Play for all'),h('button',{class:'btn small',onclick:()=>ready&&(P.pauseVideo(),send(false))},'Pause for all'),h('button',{class:'btn small',onclick:()=>ready&&send(P.getPlayerState()===1)},'Sync everyone here'));
      ctl.append(st);
      const apply=async()=>{if(!ready||!vidBox.isConnected)return;let w;try{w=await rpc('watch_get',{p_id:id});}catch(e){return;}if(!w)return;
        if(host){if(last===null){last=1;P.seekTo(w.pos,true);}return;}
        const cur=P.getCurrentTime(),ps=P.getPlayerState();
        if(!w.live){st.textContent='Waiting for the host to start';P.pauseVideo();return;}
        st.textContent=w.playing?'Playing in sync with the host':'Paused by the host';
        if(Math.abs(cur-w.pos)>3)P.seekTo(w.pos,true);
        if(w.playing&&ps!==1)P.playVideo();else if(!w.playing&&ps===1)P.pauseVideo();};
      const mk=()=>{P=new YT.Player('wt-yt',{videoId:a.video,width:'100%',playerVars:{playsinline:1,rel:0,controls:host?1:0,disablekb:host?0:1},events:{onReady:()=>{ready=true;apply();},onStateChange:()=>{}}});};
      if(window.YT&&YT.Player)mk();else{const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();mk();};if(!document.getElementById('yt-api')){const sc=document.createElement('script');sc.id='yt-api';sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc);}}
      const iv2=setInterval(()=>{if(!vidBox.isConnected){clearInterval(iv2);try{P&&P.destroy();}catch(e){}return;}apply();},3000);};
    let posts=[];
    const draw=()=>{const by={};posts.forEach(p=>{(by[p.parent_id||'root']=by[p.parent_id||'root']||[]).push(p);});
      const item=(p,depth)=>h('div',{class:'th-p',style:{marginLeft:Math.min(depth,2)*18+'px'}},h('div',{class:'th-h'},avatarEl(p.user,'xs'),h('b',null,nm(p.user)),h('span',{class:'f-hint'},new Date(p.created_at).toLocaleString([], {day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}))),
        h('p',{class:'th-b'},p.body),h('div',{class:'th-a'},h('button',{onclick:()=>{replyTo.id=p.id;rt.textContent='Replying to '+nm(p.user);inp.focus();}},'Reply'),(p.mine||a.manage)?h('button',{onclick:()=>guard(null,async()=>{await rpc('activity_post_delete',{p_id:p.id});await load();})},'Delete'):null,p.mine?null:OWMod.link('thread_reply',p.id,p.user)),
        ...(by[p.id]||[]).map(c=>item(c,depth+1)));
      list.replaceChildren(...((by.root||[]).length?by.root.map(p=>item(p,0)):[empty('No replies yet','Start the conversation.')]));};
    const load=async()=>{try{posts=await rpc('activity_posts_list',{p_id:id});draw();}catch(e){list.replaceChildren(empty('Could not load',friendlyError(e)));}};
    const send=h('button',{class:'btn primary'},'Send');send.onclick=()=>{if(!Auth.user){authSheet('signin','Sign in to reply');return;}guard(send,async()=>{try{await rpc('activity_post',{p_id:id,p_body:inp.value,p_parent:replyTo.id});inp.value='';replyTo.id=null;rt.textContent='';await load();}catch(e){toast(friendlyError(e),'err');}});};
    v.replaceChildren(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},h('button',{class:'fm-back','aria-label':'Back',onclick:toRoom},'‹'),h('div',{class:'brand'},h('b',null,a.title)))),
      h('p',{class:'tag'},(a.room?a.room.name+' · ':'')+'hosted by '+nm(a.host),' · ',OWMod.link('activity',a.id,a.host)),
      h('div',{class:'th-tools'},reactBtn(),h('button',{class:'btn small',onclick:()=>sheet('Who is here',async(body)=>{body.append(spinner());let l=[];try{l=await rpc('activity_people',{p_id:id});}catch(e){body.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}body.replaceChildren(...(l.length?l.map(p=>h('button',{class:'cm-rq',style:{width:'100%',textAlign:'left'},onclick:()=>go('#/@'+p.username)},avatarEl(p,'sm'),h('span',{class:'grow'},nm(p)+(p.host?' \u00b7 host':'')))):[h('p',{class:'f-hint'},'Nobody else is here yet.')]));})},'People')),a.description?h('p',{class:'cm-desc',style:{padding:'0 14px'}},a.description):null),
      h('div',{class:'cm-body'},vidBox,pollBox,triBox,rkBox,list),h('div',{class:'th-in'},rt,inp,send));
    drawPoll();drawTrivia();drawVideo();drawRank();
    App.teardown=()=>{clearInterval(iv);};const iv=setInterval(()=>{if(!list.isConnected){clearInterval(iv);return;}if(!document.hidden){load();drawPoll();drawTrivia();drawRank();}},15000);
    load();
  }
  return{LIB,KEYS,card,open,panel,personalSheet,addFlow,dashboard,thread,startSheet};
})();
