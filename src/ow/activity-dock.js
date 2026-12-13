/* ---------- OWActDock: the bottom bar of a room while an activity is selected.
   It replaces the room's own reactions / comments bar with that activity's chat, reactions and extras. ---------- */
const OWActDock=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const EM=['❤️','🔥','😮','👏','😂','🙌'];
  const nm=u=>(u&&u.username?'@'+u.username:(u&&u.display_name)||'Someone');
  /* what each activity type offers: chat channels and extras */
  const CFG={
    watch_recaps:{tabs:[['chat','Comments']]},
    match_highlights:{tabs:[['match','Match'],['players','Players'],['chat','Comments']],polls:true},
    watch_together:{tabs:[['chat','Chat']],people:true},
    listening_party:{tabs:[['chat','Chat']],track:true},
    debate:{tabs:[['for','For'],['against','Against'],['chat','Comments']],voice:true,polls:true,vote:true},
    open_hangout:{tabs:[['chat','Chat']],people:true,voice:true,music:true},
    gist_paint:{tabs:[['chat','Chat']],people:true,paint:true},
    discussion:{tabs:[['chat','Thread']],voice:true}
  };
  const TIPS={match:'Talk about the match',players:'Talk about the players',for:'Make the case for',against:'Make the case against',chat:'Say something'};
  function create(o){
    const a=o.activity,cfg=CFG[a.type]||{tabs:[['chat','Chat']]};
    let alive=true,count=0,here=0,ch=null;
    const bar=h('div',{class:'bar'});
    const status=h('div',{class:'ad-st'},h('span',{class:'sp-live'},h('i'),'LIVE'),h('b',null,a.title),h('span',{class:'ad-n'}));
    const el=h('div',{class:'dock social actdock'},status,bar);
    /* floating reactions seen by everyone in the activity */
    const fl=h('div',{class:'ad-float'});document.body.append(fl);
    const float=e=>{const s=h('span',{class:'tv-fe',style:{left:(8+Math.random()*84)+'%'}},e);fl.append(s);setTimeout(()=>s.remove(),2200);while(fl.children.length>16)fl.firstChild.remove();};
    try{ch=sb.channel('ar:'+a.id,{config:{broadcast:{self:true}}});ch.on('broadcast',{event:'rx'},m=>{if(alive&&m.payload&&EM.includes(m.payload.e))float(m.payload.e);}).subscribe();}catch(e){ch=null;}
    const react=e=>{if(!Auth.user){authSheet('signin','Sign in to react');return;}try{ch&&ch.send({type:'broadcast',event:'rx',payload:{e}});}catch(x){float(e);}};
    const rx=h('button',{class:'dk wide','aria-label':'React'},h('span',{class:'em'},'♡'),h('span',null,'React'));
    rx.onclick=()=>{const old=document.querySelector('.pop');if(old){old.remove();return;}const pop=h('div',{class:'pop'},EM.map(e=>h('button',{'aria-label':e,onclick:()=>{pop.remove();react(e);}},e)));el.append(pop);setTimeout(()=>document.addEventListener('pointerdown',function f(ev){if(!pop.contains(ev.target)){pop.remove();document.removeEventListener('pointerdown',f);}}),0);};
    const cm=h('button',{class:'dk wide','aria-label':'Chat'});const paintCm=()=>cm.replaceChildren(icon('chat'),h('span',null,count?count+(count==1?' message':' messages'):(cfg.tabs[0][1])));paintCm();
    cm.onclick=()=>chatSheet();
    bar.append(rx,cm);
    /* extras */
    let ppl=null;
    if(cfg.people){ppl=h('button',{class:'dk wide','aria-label':'People'});ppl.onclick=()=>peopleSheet();bar.append(ppl);}
    if(cfg.vote){const vt=h('button',{class:'dk wide','aria-label':'Vote'},icon('star'),h('span',null,'Vote'));vt.onclick=()=>voteSheet();bar.append(vt);}
    if(cfg.polls){const pb=h('button',{class:'dk wide','aria-label':'Polls'},icon('sliders'),h('span',null,'Polls'));pb.onclick=()=>pollsSheet();bar.append(pb);}
    if(cfg.paint&&o.paint){
      const tb=h('button',{class:'dk wide','aria-label':'Canvas'},icon('palette'),h('span',null,'Canvas'));tb.onclick=()=>o.paint.table();
      const gb=h('button',{class:'dk wide','aria-label':'Paintings and votes'},icon('star'),h('span',null,'Vote'));gb.onclick=()=>o.paint.galleryNow();
      const fb=h('button',{class:'dk wide','aria-label':'I am finished'},icon('play'),h('span',null,'Finished'));fb.onclick=()=>o.paint.finish();
      bar.append(tb,gb,fb);}
    if(cfg.track){const tr=h('button',{class:'dk wide','aria-label':'Track'},icon('mic'),h('span',null,'Track'));tr.onclick=()=>trackSheet();bar.append(tr);}
    if(false&&cfg.voice&&o.openVoice){const vb=h('button',{class:'dk wide','aria-label':'Voice'},icon('mic'),h('span',null,'Voice'));vb.onclick=()=>o.openVoice();bar.append(vb);}
    if(cfg.music&&o.openMusic){const mb=h('button',{class:'dk wide','aria-label':'Music'},icon('play'),h('span',null,'Music'));mb.onclick=()=>o.openMusic();bar.append(mb);}
    const ex=h('button',{class:'dk wide','aria-label':'Back to the room'},h('span',null,'Room'));ex.onclick=()=>o.onExit&&o.onExit();bar.append(ex);
    const paintSt=()=>{const n=status.querySelector('.ad-n');n.textContent=cfg.people?here+(here===1?' person here':' people here'):'';if(ppl)ppl.replaceChildren(icon('people'),h('span',null,'People '+here));};paintSt();
    /* keep the counts fresh and notice when the host ends the activity */
    const tick=async()=>{if(!alive||!el.isConnected)return;
      try{const p=await rpc('activity_posts_list',{p_id:a.id});count=p.length;paintCm();}catch(e){}
      if(cfg.people){try{const l=await rpc('activity_people',{p_id:a.id});here=l.length;paintSt();}catch(e){}}
      try{const g=await rpc('activity_get',{p_id:a.id});if(g&&g.status!=='live'){toast('This activity has ended');o.onExit&&o.onExit();}}catch(e){}};
    tick();const iv=setInterval(tick,15000);
    /* chat */
    function chatSheet(){
      sheet(a.title,(body)=>{
        let tab=cfg.tabs[0][0],replyTo=null;
        const seg=cfg.tabs.length>1?h('div',{class:'seg',style:{marginBottom:'10px'}}):null;
        const list=h('div',{class:'th-list'},spinner()),inp=h('input',{type:'text',maxlength:'500',placeholder:Auth.user?TIPS[tab]:'Sign in to join in',style:{flex:1,padding:'12px 14px',borderRadius:'99px',border:'1.5px solid var(--line)',background:'#fff'}}),send=h('button',{class:'btn coral small'},'Send'),rt=h('div',{class:'f-hint'});
        const drawSeg=()=>seg&&seg.replaceChildren(...cfg.tabs.map(([k,l])=>h('button',{type:'button',class:k===tab?'on':'',onclick:()=>{tab=k;replyTo=null;rt.textContent='';inp.placeholder=TIPS[k];drawSeg();load();}},l)));drawSeg();
        const load=async()=>{if(!body.isConnected)return;let ps;try{ps=await rpc('activity_posts_list',{p_id:a.id,p_channel:tab});}catch(e){list.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
          const by={};ps.forEach(p=>{(by[p.parent_id||'root']=by[p.parent_id||'root']||[]).push(p);});
          const item=(p,d)=>h('div',{class:'th-p',style:{marginLeft:Math.min(d,1)*18+'px'}},h('div',{class:'th-h'},avatarEl(p.user,'xs'),h('b',null,nm(p.user)),h('span',{class:'f-hint'},new Date(p.created_at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}))),h('p',{class:'th-b'},p.body),
            h('div',{class:'th-a'},a.type==='discussion'&&d===0?h('button',{onclick:()=>{replyTo=p.id;rt.textContent='Replying to '+nm(p.user);inp.focus();}},'Reply'):null,p.mine||o.isHost?h('button',{onclick:()=>guard(null,async()=>{await rpc('activity_post_delete',{p_id:p.id});load();})},'Delete'):null,p.mine?null:OWMod.link('thread_reply',p.id,p.user))
            ,...(by[p.id]||[]).map(c=>item(c,d+1)));
          list.replaceChildren(...((by.root||[]).length?by.root.map(p=>item(p,0)):[h('p',{class:'f-hint',style:{textAlign:'center',padding:'18px'}},'No messages yet. Start the conversation.')]));
          if(tab==='chat'||cfg.tabs.length===1){count=ps.length;paintCm();}};
        const post=()=>{const t=inp.value.trim();if(!t)return;if(!Auth.user){authSheet('signin','Sign in to join in');return;}guard(send,async()=>{try{await rpc('activity_post',{p_id:a.id,p_body:t,p_parent:replyTo,p_channel:tab});inp.value='';replyTo=null;rt.textContent='';await load();}catch(e){toast(friendlyError(e),'err');}});};
        send.onclick=post;inp.addEventListener('keydown',e=>{if(e.key==='Enter')post();});
        body.append(...(seg?[seg]:[]),list,rt,h('div',{style:{display:'flex',gap:'8px',alignItems:'center'}},inp,send));
        load();const iv2=setInterval(()=>{if(!body.isConnected){clearInterval(iv2);return;}load();},6000);
      });
    }
    function voteSheet(){
      sheet('Who is winning?',async(body)=>{const box=h('div',null,spinner());body.append(box);
        const draw=async()=>{if(!box.isConnected)return;let t;try{t=await rpc('debate_tally',{p_id:a.id});}catch(e){box.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
          const tot=(+t.for||0)+(+t.against||0),pc=k=>tot?Math.round(100*t[k]/tot):0;
          const side=(k,l)=>h('button',{class:'poll-o'+(t.mine===k?' on':''),onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to vote');return;}guard(null,async()=>{try{await rpc('debate_vote',{p_id:a.id,p_side:k});await draw();}catch(e){toast(friendlyError(e),'err');}});}},h('i',{style:{width:pc(k)+'%'}}),h('span',{class:'poll-l'},l),h('span',{class:'poll-p'},pc(k)+'% · '+t[k]));
          box.replaceChildren(h('p',{class:'f-hint'},'Vote for the side that made the better case. You can change your vote while the debate is live.'),side('for','For'),side('against','Against'),h('p',{class:'f-hint'},tot+(tot===1?' vote':' votes')));};
        draw();const iv3=setInterval(()=>{if(!box.isConnected){clearInterval(iv3);return;}draw();},8000);});
    }
    function pollsSheet(){
      sheet('Polls',async(body)=>{const box=h('div',null,spinner());
        const draw=async()=>{if(!box.isConnected)return;let l;try{l=await rpc('act_poll_list',{p_activity:a.id});}catch(e){box.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
          box.replaceChildren(...(l.length?l.map(q=>h('div',{style:{marginBottom:'14px'}},h('b',null,q.question),...q.options.map(op=>{const pc=q.total?Math.round(100*op.votes/q.total):0;
            return h('button',{class:'poll-o'+(q.mine===op.i?' on':''),disabled:q.closed,onclick:()=>{if(!Auth.user){authSheet('signin','Sign in to vote');return;}guard(null,async()=>{try{await rpc('act_poll_vote',{p_poll:q.id,p_choice:op.i});await draw();}catch(e){toast(friendlyError(e),'err');}});}},h('i',{style:{width:pc+'%'}}),h('span',{class:'poll-l'},op.label),h('span',{class:'poll-p'},pc+'% · '+op.votes));}),
            h('p',{class:'f-hint'},q.total+(q.total===1?' vote':' votes')+(q.closed?' · Closed':'')+' ',o.isHost?h('button',{class:'mod-rep',onclick:()=>guard(null,async()=>{await rpc('act_poll_close',{p_poll:q.id,p_closed:!q.closed});draw();})},q.closed?'Reopen':'Close poll'):null))):[h('p',{class:'f-hint'},o.isHost?'No polls yet. Start one for the room.':'No polls yet. The host can start one.')]));};
        const nw=o.isHost?h('button',{class:'btn coral block',style:{marginBottom:'12px'},onclick:()=>newPoll(draw)},'Start a poll'):null;
        body.append(...(nw?[nw]:[]),box);draw();const iv4=setInterval(()=>{if(!box.isConnected){clearInterval(iv4);return;}draw();},8000);});
    }
    function newPoll(done){
      sheet('New poll',(body,close)=>{const q=h('input',{type:'text',maxlength:'140',placeholder:'Your question'}),op=h('textarea',{rows:'5',maxlength:'400',placeholder:'One option per line (2 to 8)'});
        const go1=h('button',{class:'btn primary block',style:{marginTop:'10px'}},'Start poll');
        go1.onclick=()=>guard(go1,async()=>{const o2=op.value.split('\n').map(x=>x.trim().slice(0,60)).filter(Boolean).slice(0,8);if(o2.length<2){toast('Add at least two options','err');return;}
          try{await rpc('act_poll_create',{p_activity:a.id,p_question:q.value,p_options:o2});close();toast('Poll started','ok');done&&done();}catch(e){toast(friendlyError(e),'err');}});
        body.append(field('Question',q),field('Options',op),go1);});
    }
    function peopleSheet(){
      sheet('Who is here',async(body)=>{body.append(spinner());let l=[];try{l=await rpc('activity_people',{p_id:a.id});}catch(e){body.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
        body.replaceChildren(...(l.length?l.map(p=>h('button',{class:'cm-rq',style:{width:'100%',textAlign:'left'},onclick:()=>go('#/@'+p.username)},avatarEl(p,'sm'),h('span',{class:'grow'},nm(p)+(p.host?' · host':''))) ):[h('p',{class:'f-hint'},'Nobody else is here yet.')]));});
    }
    function trackSheet(){
      sheet('Now playing',(body)=>{const src=a.video&&typeof OWTv!=='undefined'?OWTv.parse(a.video):null;
        body.append(h('b',{style:{fontSize:'18px'}},a.title),a.description?h('p',{class:'cm-desc'},a.description):null,
          h('p',{class:'f-hint'},src?src.n+' shared by the host':'The host plays music through the room speaker.'),
          o.openMusic?h('button',{class:'btn coral block',style:{marginTop:'10px'},onclick:()=>o.openMusic()},'Open the player'):null);});
    }
    return{el,destroy(){alive=false;clearInterval(iv);try{ch&&sb.removeChannel(ch);}catch(e){}fl.remove();el.remove();}};
  }
  return{create};
})();
