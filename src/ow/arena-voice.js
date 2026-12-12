/* ---------- OWArenaVoice: raise hand, judge-granted speaking and judge-run music for the Art Arena.
   Same engines as Talk and paint (LiveKit voice, OWTv music). Judges (and admins) are the hosts: they control the music and who may speak.
   OWArenaVoice.create({t, myId, isPainter}) -> {btn, destroy} ---------- */
const OWArenaVoice=(()=>{
function create(o){
  const chip=h('div',{class:'aa-chip',style:{display:'none'},'aria-live':'polite'});
  let st={host:false,me:null,list:[]},au=null,dead=false,busy=false,musicOn=false,speaking=new Set(),pollT=null,panel=null,connecting=false;
  const btn=h('button',{class:'ar-pill',onclick:()=>toggle()},'Audio');
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a);if(r.error)throw r.error;return r.data;};
  const label=()=>{btn.textContent=st.host?'🎙 Judges mic':(st.me==='speaker'?'🎙 You may speak':(st.me==='hand'?'✋ Hand raised':(o.isPainter?'✋ Ask to speak':'🎧 Audio')));btn.classList.toggle('gold',!!st.me||st.host);};
  async function poll(){
    if(dead)return;
    try{const d=await rpc('arena_voice_state',{p_t:o.t});const was=st.me;st=d;label();
      if(au&&!d.host&&(was==='speaker')!==(d.me==='speaker')){await connectRoom();}
      if(panel)draw();
    }catch(e){}
  }
  /* join the arena's voice room with the arena token (the database decides the role) */
  async function connectRoom(){
    if(dead||connecting)return;connecting=true;
    try{
      if(!window.LivekitClient)throw new Error('The audio engine did not load. Check your connection and reload.');
      const t=await Spaces.fn('arena-livekit-token',{tournament_id:o.t});
      const L=window.LivekitClient;
      if(au){try{await au.close(true);}catch(e){}}
      else au=new Spaces.Voice(()=>{});
      const room=new L.Room({adaptiveStream:false,dynacast:true,audioCaptureDefaults:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      au.room=room;au.role=t.role;
      room.on(L.RoomEvent.TrackSubscribed,(tr,pub,p)=>{if(tr.kind!=='audio')return;const el=tr.attach();el.dataset.uid=p.identity;try{el.volume=au.voiceVol();}catch(e){}au.box.appendChild(el);});
      room.on(L.RoomEvent.TrackUnsubscribed,tr=>{try{tr.detach().forEach(e=>e.remove());}catch(e){}});
      room.on(L.RoomEvent.ActiveSpeakersChanged,s=>{speaking=new Set(s.map(x=>x.identity));if(panel)draw();
        const nm=s.map(x=>(st.list.find(q=>q.id===x.identity)||{}).name||x.name||'Someone').filter((v,i,a)=>a.indexOf(v)===i);
        chip.textContent=nm.length?'\uD83C\uDF99 '+(nm.length>2?nm.slice(0,2).join(', ')+' +'+(nm.length-2):nm.join(', '))+' speaking':'';chip.style.display=nm.length?'':'none';});
      const rd=()=>{if(panel)draw();};
      [L.RoomEvent.TrackMuted,L.RoomEvent.TrackUnmuted,L.RoomEvent.LocalTrackPublished,L.RoomEvent.LocalTrackUnpublished].forEach(e=>room.on(e,rd));
      await room.connect(t.url,t.token);
      try{await room.startAudio();}catch(e){}
    }catch(e){if(!dead&&!/initiat|disconnect/i.test(String(e&&e.message)))toast(e.message||'Could not join the audio.','err');}
    connecting=false;if(dead){try{au&&au.close();}catch(e){}return;}if(panel)draw();
  }
  function startMusic(){
    if(typeof OWTv==='undefined')return;
    try{OWTv.open({host:document.body,roomId:'ar'+o.t,uid:o.myId,isOwner:st.host,music:true,quiet:true,vol:.25,vid:null,autoplay:true,seed:null});musicOn=true;}catch(e){}
  }
  async function toggle(){
    if(!Auth.user){authSheet('signin','Sign in to join the audio');return;}
    if(!au)await connectRoom();
    if(!musicOn)startMusic();
    openPanel();
  }
  const mkRow=(p,acts)=>h('div',{class:'aa-row'},h('span',{class:'aa-n'+(speaking.has(p.id)?' on':'')},(p.state==='hand'?'✋ ':'🎙 ')+p.name),h('span',{class:'aa-a'},...acts));
  const closeP=()=>{if(panel){panel.remove();panel=null;}};
  function draw(){
    if(!panel)return;const body=panel.querySelector('.aa-body');if(!body)return;
    const kids=[];
    const micOn=!!(au&&au.micOn),canPub=!!(au&&au.canPublish);
    if(st.host||st.me==='speaker'){
      kids.push(h('button',{class:'btn block'+(micOn?' coral':' primary'),disabled:!canPub,onclick:async()=>{try{await au.mic(!micOn);}catch(er){toast(er.message==='mic-denied'?'Allow the microphone to speak.':er.message==='mic-missing'?'No microphone found.':'Could not use the microphone.','err');}draw();}},micOn?'Mute my mic':(canPub?'Unmute my mic':'Connecting your mic…')));
      if(!canPub)kids.push(h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>connectRoom()},'Reconnect audio'));
    }else if(o.isPainter){
      const pend=st.me==='hand';
      kids.push(h('button',{class:'btn block'+(pend?'':' primary'),disabled:busy,onclick:async()=>{busy=true;try{await rpc('arena_hand',{p_t:o.t,p_on:!pend});toast(pend?'Hand lowered':'Hand raised. A judge can now let you speak.');await poll();}catch(er){toast(er.message||'Could not do that','err');}busy=false;draw();}},pend?'✋ Lower my hand':'✋ Raise my hand'));
    }else kids.push(h('p',{class:'f-hint'},'You are listening to the judges and the music.'));
    if(st.host){
      const hands=st.list.filter(p=>p.state==='hand'),sp=st.list.filter(p=>p.state==='speaker');
      kids.push(h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Hands raised ('+hands.length+')'));
      kids.push(...(hands.length?hands.map(p=>mkRow(p,[h('button',{class:'btn small primary',onclick:()=>act(p,true)},'Let speak'),h('button',{class:'btn small',onclick:()=>act(p,false)},'Dismiss')])):[h('p',{class:'f-hint'},'Nobody has a hand up.')]));
      if(sp.length){kids.push(h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Allowed to speak'));kids.push(...sp.map(p=>mkRow(p,[h('button',{class:'btn small',onclick:()=>act(p,false)},'Take off stage')])));}
    }else if(st.me==='speaker')kids.push(h('p',{class:'f-hint'},'A judge has let you speak. Tap Unmute. They can take you off at any time.'));
    kids.push(h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Music'));
    kids.push(h('button',{class:'btn block',onclick:()=>{if(typeof OWTv==='undefined')return;if(!OWTv.showMusic()){startMusic();setTimeout(()=>{try{OWTv.showMusic();}catch(e){}},400);}closeP();}},st.host?'Open music player (you control it)':'Open music player'));
    if(!st.host)kids.push(h('p',{class:'f-hint',style:{marginTop:'6px'}},'The judges choose the music.'));
    body.replaceChildren(...kids);
  }
  async function act(p,on){try{await rpc('arena_speak',{p_t:o.t,p_user:p.id,p_on:on});await poll();}catch(e){toast(e.message||'Could not do that','err');}}
  function openPanel(){
    if(panel){draw();return;}
    panel=h('div',{class:'aa-ov',onclick:e=>{if(e.target===panel)closeP();}},h('div',{class:'aa-card'},h('div',{class:'aa-top'},h('b',null,st.host?'Judges audio':'Arena audio'),h('button',{class:'ar-sheet-x','aria-label':'Close',style:{position:'static'},onclick:closeP},icon('close'))),h('div',{class:'aa-body'})));
    document.body.appendChild(panel);draw();poll();
  }
  pollT=setInterval(poll,4000);poll();
  const kick=()=>{if(dead){document.removeEventListener('pointerdown',kick,true);return;}try{OWTv.kickMusic();}catch(e){}try{au&&au.room&&au.room.startAudio();}catch(e){}};
  document.addEventListener('pointerdown',kick,true);
  /* everyone joins the arena audio on entry (viewers listen only; the database decides who may speak) */
  if(o.myId)setTimeout(async()=>{if(dead||au)return;await connectRoom();if(!dead&&!musicOn)startMusic();},1200);
  return{btn,chip,destroy(){dead=true;clearInterval(pollT);document.removeEventListener('pointerdown',kick,true);closeP();try{au&&au.close();}catch(e){}try{OWTv.stopMusic();}catch(e){}}};
}
return{create};
})();
