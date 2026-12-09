/* ---------- Room vs Room: two hosts, two rooms, one split screen; the audience votes ---------- */
const OWBattle=(()=>{
const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
const who=p=>p?(p.display_name||'@'+p.username):'Waiting…';
function side(p){return p?'@'+p.username:'open slot';}
const left=ends=>{const ms=Math.max(0,new Date(ends)-Date.now()),m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);return m+':'+String(s).padStart(2,'0');};

function list(){
  const v=setView(false);drawNav('discover');
  const box=h('div',{class:'bt-list'},spinner());
  const host=h('button',{class:'btn coral block',onclick:()=>{if(!needAuth('Sign in to host a Room vs Room'))return;
    sheet('Host a Room vs Room',(b,close)=>{const t=h('input',{type:'text',maxlength:'60',placeholder:'e.g. Best gaming den'}),go1=h('button',{class:'btn coral block'},'Open the battle');
      go1.onclick=()=>guard(go1,async()=>{try{const id=await rpc('battle_create',{p_title:t.value});close();go('#/battle/'+id);}catch(e){toast(friendlyError(e),'err');}});
      b.append(field('Title',t),h('p',{class:'f-hint',style:{margin:'4px 0 10px'}},'Your open room goes on one half of the screen. Another host joins with theirs on the other half. Hosts can talk to each other and the audience can chat and vote. A battle lasts 30 minutes. The host can make it longer once it starts.'),go1);});}},icon('people'),'Host a Room vs Room');
  v.append(h('div',{class:'page'},h('div',{class:'row',style:{alignItems:'center',gap:'8px',marginBottom:'6px'}},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go('#/discover')},icon('back')),h('h1',{style:{margin:0}},'Room vs Room')),
    h('p',{class:'tag',style:{marginBottom:'12px'}},'Two rooms on one screen. Join one as a host, or watch and vote.'),host,h('h3',{class:'gp-h',style:{margin:'16px 0 8px'}},'Open and live'),box));
  const load=()=>Promise.race([Promise.resolve().then(()=>rpc('battle_list')),new Promise((_,rj)=>setTimeout(()=>rj(new Error('Taking too long. Check your connection and try again.')),9000))]).then(rows=>{rows=rows||[];box.replaceChildren(...(rows.length?rows.map(b=>h('button',{class:'bt-card',onclick:()=>go('#/battle/'+b.id)},
    h('b',null,b.title),h('span',{class:'bt-vs'},side(b.a),' vs ',b.b?side(b.b):'waiting for a challenger'),h('span',{class:'bt-st '+b.status},b.status==='live'?'LIVE · '+(b.ends_at?left(b.ends_at)+' left':''):'Open: tap to join')))
    :[empty('No battles right now','Host one and invite a friend to take the other side.')]));}).catch(e=>box.replaceChildren(empty('Could not load battles',friendlyError(e))));
  load();const iv=setInterval(()=>{if(!box.isConnected){clearInterval(iv);return;}load();},8000);App.teardown=()=>clearInterval(iv);
}

async function view(id){
  const v=setView(true);v.classList.add('bt-view');
  const stage=h('div',{class:'bt-stage'}),paneA=h('div',{class:'bt-pane a'}),paneB=h('div',{class:'bt-pane b'});
  stage.append(paneA,paneB);
  const title=h('b',{class:'bt-title'},'Room vs Room'),clock=h('span',{class:'bt-clock'},''),
    audB=h('button',{class:'bt-aud',onclick:()=>audio()},'🎧 Audio'),top=h('div',{class:'bt-top'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go('#/battles')},icon('back')),title,audB,clock);
  const bar=h('div',{class:'bt-bar'}),mid=h('div',{class:'bt-mid'});
  const chatList=h('div',{class:'bt-chat-l'}),chatIn=h('input',{type:'text',maxlength:'200',placeholder:'Say something…','aria-label':'Chat message'}),
    chatSend=()=>{const t=chatIn.value.trim();if(!t)return;if(!needAuth('Sign in to chat'))return;chatIn.value='';rpc('battle_message',{p_battle:id,p_body:t}).then(pollChat).catch(e=>toast(friendlyError(e),'err'));},
    chat=h('div',{class:'bt-chat'},chatList,h('div',{class:'bt-chat-i'},chatIn,h('button',{class:'btn coral small',onclick:chatSend},'Send')));
  chatIn.addEventListener('keydown',e=>{if(e.key==='Enter')chatSend();});
  v.append(top,stage,mid,chat,bar);
  let lastChat=0,room_=null,micOn=false,speakers=new Set();
  async function pollChat(){try{const rows=await rpc('battle_chat',{p_battle:id,p_after:lastChat});if(!alive||!rows||!rows.length)return;rows.forEach(m=>{lastChat=Math.max(lastChat,m.id);chatList.append(h('div',{class:'bt-msg'},h('b',null,m.name+': '),m.body));});while(chatList.children.length>40)chatList.firstChild.remove();chatList.scrollTop=chatList.scrollHeight;}catch(e){}}
  async function audio(){
    if(!Auth.user){authSheet('signin','Sign in to join the audio');return;}
    if(room_){if(D&&D.i_host){try{micOn=!micOn;await room_.localParticipant.setMicrophoneEnabled(micOn);}catch(e){micOn=false;toast('Allow the microphone to speak.','err');}audB.textContent=micOn?'🎙 Mic on':'🎙 Mic off';audB.classList.toggle('on',micOn);}return;}
    audB.textContent='Connecting…';
    try{
      if(!window.LivekitClient)throw new Error('The audio engine did not load. Check your connection and reload.');
      const t=await Spaces.fn('battle-livekit-token',{battle_id:id});const L=window.LivekitClient;
      const rm=new L.Room({adaptiveStream:false,dynacast:true,audioCaptureDefaults:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      const box=h('div',{style:{display:'none'}});v.append(box);
      rm.on(L.RoomEvent.TrackSubscribed,(tr)=>{if(tr.kind==='audio'){const el=tr.attach();box.appendChild(el);}});
      rm.on(L.RoomEvent.TrackUnsubscribed,tr=>{try{tr.detach().forEach(e=>e.remove());}catch(e){}});
      rm.on(L.RoomEvent.ActiveSpeakersChanged,s=>{speakers=new Set(s.map(x=>x.identity));audB.classList.toggle('talk',speakers.size>0&&!micOn);});
      await rm.connect(t.url,t.token);try{await rm.startAudio();}catch(e){}
      room_=rm;
      if(t.role==='host'){micOn=true;try{await rm.localParticipant.setMicrophoneEnabled(true);}catch(e){micOn=false;toast('Allow the microphone to speak.','err');}audB.textContent=micOn?'🎙 Mic on':'🎙 Mic off';audB.classList.toggle('on',micOn);}
      else audB.textContent='🎧 Listening';
    }catch(e){audB.textContent='🎧 Audio';toast(e.message||'Could not join the audio.','err');}
  }

  const Rs={a:null,b:null},loaded={a:null,b:null},rot={a:0,b:0},touched={a:false,b:false};paneA.addEventListener('pointerdown',()=>{touched.a=true;},true);paneB.addEventListener('pointerdown',()=>{touched.b=true;},true);let D=null,alive=true,iv=0,spin=0,MI=null;
  const lab=(who_,votes,sd)=>h('div',{class:'bt-lab'},avatarEl(who_||{username:'?'},'sm'),h('b',null,who_?who(who_):'Waiting for a challenger'),h('span',{class:'bt-v'},String(votes||0)+' votes'));
  async function mount(sd,p){
    if(!p||loaded[sd]===p.id)return;loaded[sd]=p.id;const pane=sd==='a'?paneA:paneB;
    pane.replaceChildren(h('div',{class:'bt-spin'},spinner('Loading '+side(p))));
    try{const d=await Store.byUsername(p.username);if(!alive)return;pane.replaceChildren();
      if(!d||!d.room){pane.append(h('div',{class:'bt-empty'},'This room is not available'));return;}
      if(!OWRoom.supported()){pane.append(h('div',{class:'bt-empty'},'3D is not available on this device'));return;}
      const R=new OWRoom(pane,{edit:false});R.load(d.room,d.items);Rs[sd]=R;
      try{R.setCam(sd==='a'?-.5:.5,.5,R.fitDist()*.85);}catch(e){}
    }catch(e){pane.replaceChildren(h('div',{class:'bt-empty'},friendlyError(e)));}
  }
  function inviteSheet(){
    sheet('Invite a challenger',(body)=>{
      const inp=h('input',{type:'text',placeholder:'Search by username',maxlength:'30',autocapitalize:'off',autocomplete:'off'}),res=h('div',{class:'list'}),sent=h('div',{class:'list',style:{marginTop:'12px'}});
      const loadSent=async()=>{try{const rows=await rpc('battle_invites_of',{p_battle:id});const els=[];if(rows&&rows.length){els.push(h('p',{class:'f-hint'},'Invites sent'));rows.forEach(x=>els.push(h('div',{style:{display:'flex',justifyContent:'space-between',padding:'8px 4px'}},h('span',null,'@'+x.username),h('b',null,x.status==='accepted'?'Accepted':x.status==='declined'?'Declined':'Waiting'))));}sent.replaceChildren(...els);}catch(e){}};
      let tm=0;inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(async()=>{const q=inp.value.trim().replace(/^@/,'');if(q.length<2){res.replaceChildren();return;}
        try{const rows=await rpc('battle_find_user',{p_q:q});res.replaceChildren(...(rows&&rows.length?rows.map(u=>h('button',{onclick:e=>guard(e.currentTarget,async()=>{try{await rpc('battle_invite',{p_battle:id,p_username:u.username});toast('Invite sent to @'+u.username,'ok');inp.value='';res.replaceChildren();loadSent();}catch(er){toast(friendlyError(er),'err');}})},avatarEl(u,'sm'),h('span',{class:'grow'},'@'+u.username,u.display_name?' · '+u.display_name:''),h('b',null,'Invite'))):[h('p',{class:'f-hint',style:{padding:'8px 4px'}},'No one with an open room matches that username.')]));}catch(er){res.replaceChildren(h('p',{class:'f-hint'},friendlyError(er)));}},300);});
      body.append(h('p',{class:'f-hint',style:{margin:'0 0 8px'}},'Type a username. The person gets an invite and joins only after they accept.'),inp,res,sent);loadSent();setTimeout(()=>inp.focus(),200);
    });
  }
  function extBtn(){const kobo=D.price_kobo||300000,naira='₦'+(kobo/100).toLocaleString();
    return h('button',{class:'btn light small bt-ext',onclick:e=>guard(e.currentTarget,async()=>{
      if(!await confirmBox('Make this battle 2 hours?',naira+' is taken from your wallet. Both rooms keep going for 2 hours from the start.','Pay '+naira))return;
      try{await rpc('battle_extend',{p_battle:id});toast('Battle extended to 2 hours','ok');refresh();}
      catch(er){if(/LOW_BALANCE/.test(String(er&&er.message||er))){toast('Your wallet balance is too low. Top up first.','err');if(window.OWPlans&&OWPlans.walletSheet)OWPlans.walletSheet();}else toast(friendlyError(er),'err');}})},'Make it longer');}
  function paint(){
    if(!D)return;title.textContent=D.title;
    const live=D.status==='live',ended=D.status==='ended',va=D.a?D.a.votes:0,vb=D.b?D.b.votes:0,tot=va+vb;
    clock.textContent=live?left(D.ends_at):ended?'Finished':'Waiting';clock.className='bt-clock '+D.status;
    mount('a',D.a);mount('b',D.b);
    [['a',paneA,D.a,va],['b',paneB,D.b,vb]].forEach(([sd,pane,p,vv])=>{let l=pane.querySelector('.bt-lab');const nl=lab(p,vv,sd);if(l)l.replaceWith(nl);else pane.append(nl);
      pane.classList.toggle('win',ended&&tot>0&&vv>(sd==='a'?vb:va));pane.classList.toggle('mine',D.my_vote===sd);});
    mid.replaceChildren(h('div',{class:'bt-meter'},h('i',{class:'a',style:{width:(tot?Math.round(va/tot*100):50)+'%'}}),h('i',{class:'b'})));
    bar.replaceChildren();
    if(D.status==='open'){
      if(D.i_host&&!D.extended)bar.append(extBtn());
      if(D.i_host)bar.append(h('div',{class:'bt-wait'},h('b',null,'Waiting for a challenger'),h('span',null,'Invite a host by username. They must accept before their room joins.')),h('div',{class:'bt-acts'},h('button',{class:'btn coral',onclick:inviteSheet},'Invite a challenger'),h('button',{class:'btn',onclick:async()=>{try{await rpc('battle_end',{p_battle:id});}catch(e){}go('#/battles');}},'Cancel')));
      else if(MI&&MI.status==='pending')bar.append(h('div',{class:'bt-wait'},h('b',null,'@'+MI.by+' invited you'),h('span',null,'Accept to join this battle with your open room.')),h('div',{class:'bt-acts'},h('button',{class:'btn coral',onclick:e=>guard(e.currentTarget,async()=>{try{await rpc('battle_invite_respond',{p_battle:id,p_accept:true});MI=null;refresh();}catch(er){toast(friendlyError(er),'err');}})},'Accept'),h('button',{class:'btn',onclick:e=>guard(e.currentTarget,async()=>{try{await rpc('battle_invite_respond',{p_battle:id,p_accept:false});MI=null;refresh();}catch(er){toast(friendlyError(er),'err');}})},'Decline')));
      else bar.append(h('button',{class:'btn coral block',onclick:e=>guard(e.currentTarget,async()=>{if(!needAuth('Sign in to join this battle'))return;try{await rpc('battle_join',{p_battle:id});refresh();}catch(er){toast(friendlyError(er),'err');}})},'Join with my room'));
    }else if(live){
      if(D.i_host&&!D.extended)bar.append(extBtn());
      if(D.i_host)bar.append(h('span',{class:'tag'},'You are in this battle. Votes come from the audience.'),h('button',{class:'btn',onclick:async()=>{if(!await confirmBox('End the battle?','The result is counted now.','End'))return;try{await rpc('battle_end',{p_battle:id});refresh();}catch(e){}}},'End'));
      else bar.append(...['a','b'].map(sd=>{const p=sd==='a'?D.a:D.b;return h('button',{class:'btn block '+(D.my_vote===sd?'coral':''),onclick:e=>guard(e.currentTarget,async()=>{if(!needAuth('Sign in to vote'))return;try{await rpc('battle_vote',{p_battle:id,p_side:sd});refresh();}catch(er){toast(friendlyError(er),'err');}})},(D.my_vote===sd?'Voted · ':'Vote ')+side(p));}));
    }else{
      const w=va===vb?'It is a tie':'@'+(va>vb?D.a:D.b).username+' wins';bar.append(h('b',{class:'bt-win'},tot?w:'No votes were cast'),h('button',{class:'btn',onclick:()=>go('#/battles')},'More battles'));
    }
  }
  async function refresh(){try{const d=await rpc('battle_get',{p_battle:id});if(!alive)return;try{if(Auth.user&&d&&d.status==='open'&&!d.i_host)MI=await rpc('battle_my_invite',{p_battle:id});}catch(e){}if(!d){v.replaceChildren(empty('Battle not found','It may have ended.',h('button',{class:'btn',onclick:()=>go('#/battles')},'Back')));return;}D=d;paint();}catch(e){}}
  await refresh();pollChat();
  const ct=setInterval(()=>{if(v.isConnected)pollChat();},3000);
  iv=setInterval(()=>{if(!v.isConnected){return;}refresh();if(D&&D.status==='live')clock.textContent=left(D.ends_at);},3000);
  const tk=setInterval(()=>{if(D&&D.status==='live'&&clock.isConnected)clock.textContent=left(D.ends_at);},1000);
  spin=setInterval(()=>{['a','b'].forEach(sd=>{const R=Rs[sd];if(R&&R.setCam&&!touched[sd]){rot[sd]+=.012*(sd==='a'?1:-1);try{R.setCam((sd==='a'?-.5:.5)+Math.sin(rot[sd])*.6,.5,R.fitDist()*.85);}catch(e){}}});},70);
  App.teardown=()=>{alive=false;clearInterval(iv);clearInterval(tk);clearInterval(spin);clearInterval(ct);try{room_&&room_.disconnect();}catch(e){}['a','b'].forEach(sd=>{try{Rs[sd]&&Rs[sd].destroy();}catch(e){}});};
}
return{list,view};
})();
