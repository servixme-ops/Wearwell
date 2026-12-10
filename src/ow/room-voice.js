/* ---------- OWRoomVoice: voice inside a room. The host puts a Speaker stand in the room; visitors listen, raise a hand, and the host lets them speak.
   Same engine as the Arena (LiveKit via Spaces.Voice). Mics always start muted. OWRoomVoice.create({room, isHost, title}) -> {open, destroy} ---------- */
const OWRoomVoice=(()=>{
function create(o){
  let st={host:!!o.isHost,stand:true,me:null,list:[],people:0},au=null,dead=false,busy=false,speaking=new Set(),pollT=null,panel=null,connecting=false;
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a);if(r.error)throw r.error;return r.data;};
  const chip=h('div',{class:'aa-chip',style:{display:'none'},'aria-live':'polite'});
  const closeP=()=>{if(panel){panel.remove();panel=null;}};
  async function poll(){
    if(dead||!au)return;
    try{const d=await rpc('room_voice_state',{p_room:o.room});const was=st.me;st=d;
      if(au&&!d.host&&(was==='speaker')!==(d.me==='speaker')){await connect();}
      if(panel)draw();}catch(e){}
  }
  async function connect(){
    if(dead||connecting)return;connecting=true;
    try{
      if(!window.LivekitClient)throw new Error('The audio engine did not load. Check your connection and reload.');
      const t=await Spaces.fn('room-livekit-token',{room_id:o.room});
      const L=window.LivekitClient;
      if(au){try{await au.close(true);}catch(e){}}else au=new Spaces.Voice(()=>{});
      const room=new L.Room({adaptiveStream:false,dynacast:true,audioCaptureDefaults:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      au.room=room;au.role=t.role;
      room.on(L.RoomEvent.TrackSubscribed,(tr,pub,p)=>{if(tr.kind!=='audio')return;const el=tr.attach();el.dataset.uid=p.identity;try{el.volume=au.voiceVol();}catch(e){}au.box.appendChild(el);});
      room.on(L.RoomEvent.TrackUnsubscribed,tr=>{try{tr.detach().forEach(e=>e.remove());}catch(e){}});
      room.on(L.RoomEvent.ActiveSpeakersChanged,s=>{speaking=new Set(s.map(x=>x.identity));if(panel)draw();
        const nm=s.map(x=>(st.list.find(q=>q.id===x.identity)||{}).name||x.name||'Someone').filter((v,i,a)=>a.indexOf(v)===i);
        chip.textContent=nm.length?'🎙 '+(nm.length>2?nm.slice(0,2).join(', ')+' +'+(nm.length-2):nm.join(', '))+' speaking':'';chip.style.display=nm.length?'':'none';});
      const rd=()=>{if(panel)draw();};
      [L.RoomEvent.TrackMuted,L.RoomEvent.TrackUnmuted,L.RoomEvent.LocalTrackPublished,L.RoomEvent.LocalTrackUnpublished].forEach(e=>room.on(e,rd));
      await room.connect(t.url,t.token);
      try{await room.startAudio();}catch(e){}
    }catch(e){if(!dead&&!/initiat|disconnect/i.test(String(e&&e.message)))toast(friendlyError(e),'err');if(!au||!au.room)au=null;}
    connecting=false;if(dead){try{au&&au.close();}catch(e){}return;}if(panel)draw();
  }
  async function act(p,on){try{await rpc('room_voice_speak',{p_room:o.room,p_user:p.id,p_on:on});await poll();}catch(e){toast(friendlyError(e),'err');}}
  const row=(p,acts)=>h('div',{class:'aa-row'},h('span',{class:'aa-n'+(speaking.has(p.id)?' on':'')},(p.state==='hand'?'✋ ':'🎙 ')+p.name),h('span',{class:'aa-a'},...acts));
  function draw(){
    if(!panel)return;const body=panel.querySelector('.aa-body');if(!body)return;const kids=[];
    if(!au){kids.push(h('p',{class:'f-hint'},connecting?'Connecting…':'Not connected yet.'),h('button',{class:'btn block primary',disabled:connecting,onclick:()=>join()},'Join the audio'));body.replaceChildren(...kids);return;}
    const micOn=!!au.micOn,canPub=!!au.canPublish;
    if(st.host||st.me==='speaker'){
      kids.push(h('button',{class:'btn block'+(micOn?' coral':' primary'),disabled:!canPub,onclick:async()=>{try{await au.mic(!micOn);}catch(er){toast(er.message==='mic-denied'?'Allow the microphone to speak.':er.message==='mic-missing'?'No microphone found.':friendlyError(er),'err');}draw();}},micOn?'🎙 Mic on. Tap to mute':'🎙 Mic is off. Tap to speak'));
      if(!canPub)kids.push(h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>connect()},'Reconnect audio'));
      if(!st.host)kids.push(h('p',{class:'f-hint'},'The host let you speak. They can take you off at any time.'));
    }else{
      const pend=st.me==='hand';
      kids.push(h('button',{class:'btn block'+(pend?'':' primary'),disabled:busy,onclick:async()=>{busy=true;try{await rpc('room_voice_hand',{p_room:o.room,p_on:!pend});toast(pend?'Hand lowered':'Hand raised. The host can now let you speak.');await poll();}catch(er){toast(friendlyError(er),'err');}busy=false;draw();}},pend?'✋ Lower hand':'✋ Ask to speak'));
      kids.push(h('p',{class:'f-hint',style:{marginTop:'6px'}},'You are listening. Your mic stays off until the host lets you speak.'));
    }
    if(st.host){
      const hands=st.list.filter(p=>p.state==='hand'),sp=st.list.filter(p=>p.state==='speaker');
      kids.push(h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Hands raised ('+hands.length+')'));
      kids.push(...(hands.length?hands.map(p=>row(p,[h('button',{class:'btn small primary',onclick:()=>act(p,true)},'Let speak'),h('button',{class:'btn small',onclick:()=>act(p,false)},'Dismiss')])):[h('p',{class:'f-hint'},'Nobody has a hand up.')]));
      if(sp.length){kids.push(h('div',{class:'f-label',style:{margin:'14px 0 6px'}},'Allowed to speak'));kids.push(...sp.map(p=>row(p,[h('button',{class:'btn small',onclick:()=>act(p,false)},'Take off stage')])));}
    }
    if(+st.people>0)kids.push(h('p',{class:'f-hint',style:{marginTop:'12px'}},st.people+(+st.people===1?' person':' people')+' in the audio'));
    body.replaceChildren(...kids);
  }
  async function join(){
    if(!Auth.user){authSheet('signin','Sign in to join the audio');return;}
    try{const d=await rpc('room_voice_state',{p_room:o.room});st=d;if(!d.stand){toast(d.host?'Place a Speaker stand in your room first, then people can speak.':'The host has not put a speaker stand in this room yet.');return;}}catch(e){toast(friendlyError(e),'err');return;}
    await connect();await poll();
  }
  async function open(){
    if(!Auth.user){authSheet('signin','Sign in to join the audio');return;}
    if(!panel){
      panel=h('div',{class:'aa-ov',onclick:e=>{if(e.target===panel)closeP();}},h('div',{class:'aa-card'},h('div',{class:'aa-top'},h('b',null,st.host?'Your room audio':(o.title||'Room audio')),h('button',{class:'ar-sheet-x','aria-label':'Close',style:{position:'static'},onclick:closeP},'×')),h('div',{class:'aa-body'})));
      document.body.appendChild(panel);
    }
    draw();if(!au)await join();draw();
    if(!pollT)pollT=setInterval(poll,4000);
  }
  const kick=()=>{if(dead){document.removeEventListener('pointerdown',kick,true);return;}try{au&&au.room&&au.room.startAudio();}catch(e){}};
  document.addEventListener('pointerdown',kick,true);
  return{chip,open,isOn:()=>!!au,destroy(){dead=true;clearInterval(pollT);document.removeEventListener('pointerdown',kick,true);closeP();try{au&&au.close();}catch(e){}try{rpc('room_voice_leave',{p_room:o.room}).catch(()=>{});}catch(e){}}};
}
return{create};
})();
