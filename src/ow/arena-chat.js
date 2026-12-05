/* ---------- OWArenaChat: a live chat for everyone in the arena. Viewers can chat only (no voice); judges and admins can remove messages.
   OWArenaChat.create({t, myId, isHost}) -> {btn, destroy} ---------- */
const OWArenaChat=(()=>{
function create(o){
  let msgs=[],ch=null,dead=false,open=false,unread=0,loaded=false,busy=false,panel=null,list=null,inp=null;
  const badge=h('i',{class:'ac-badge',style:{display:'none'}});
  const btn=h('button',{class:'ar-pill',onclick:()=>toggle()},'Chat',badge);
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a);if(r.error)throw r.error;return r.data;};
  const show=()=>{badge.style.display=unread&&!open?'':'none';badge.textContent=unread>9?'9+':String(unread);};
  const row=m=>{const mine=m.uid===o.myId;
    return h('div',{class:'ac-row'+(mine?' me':''),'data-id':String(m.id)},h('b',null,mine?'You':m.name),h('span',null,m.body),
      (o.isHost||mine)?h('button',{class:'ac-del','aria-label':'Remove message',onclick:async()=>{try{await rpc('arena_chat_delete',{p_id:m.id});msgs=msgs.filter(x=>x.id!==m.id);draw();try{ch&&ch.send({type:'broadcast',event:'del',payload:{id:m.id}});}catch(e){}}catch(e){toast(e.message||'Could not remove','err');}}},icon('close')):null);};
  function draw(stick){
    if(!list)return;const near=list.scrollHeight-list.scrollTop-list.clientHeight<80;
    list.replaceChildren(...(msgs.length?msgs.map(row):[h('p',{class:'f-hint',style:{textAlign:'center',margin:'18px 0'}},'No messages yet. Say hello.')]));
    if(near||stick)list.scrollTop=list.scrollHeight;
  }
  function add(m){if(msgs.some(x=>x.id===m.id))return;msgs.push(m);if(msgs.length>120)msgs=msgs.slice(-120);if(open)draw();else{if(m.uid!==o.myId){unread++;show();}}}
  function join(){
    try{if(!sb||!sb.channel||ch)return;
      ch=sb.channel('arena-chat:'+o.t,{config:{broadcast:{self:false}}});
      ch.on('broadcast',{event:'msg'},e=>{if(e&&e.payload&&e.payload.id)add(e.payload);})
        .on('broadcast',{event:'del'},e=>{const id=e&&e.payload&&e.payload.id;if(id){msgs=msgs.filter(x=>x.id!==id);if(open)draw();}}).subscribe();
    }catch(e){}
  }
  async function load(){
    if(loaded)return;loaded=true;
    try{const d=await rpc('arena_chat_list',{p_t:o.t});const have=new Set(msgs.map(m=>m.id));msgs=[...d.filter(m=>!have.has(m.id)),...msgs].sort((a,b)=>a.id-b.id);}catch(e){loaded=false;}
  }
  async function send(){
    const v=inp.value.trim();if(!v||busy)return;
    if(!Auth.user){authSheet('signin','Sign in to chat');return;}
    busy=true;inp.value='';
    try{const m=await rpc('arena_chat_send',{p_t:o.t,p_body:v});add(m);try{ch&&ch.send({type:'broadcast',event:'msg',payload:m});}catch(e){}draw(true);}
    catch(e){toast(e.message||'Could not send','err');inp.value=v;}
    busy=false;inp.focus();
  }
  function closeP(){open=false;if(panel){panel.remove();panel=null;list=null;inp=null;}}
  async function toggle(){
    if(!Auth.user){authSheet('signin','Sign in to chat');return;}
    if(panel){closeP();return;}
    open=true;unread=0;show();
    list=h('div',{class:'ac-list'});inp=h('input',{type:'text',maxlength:'240',placeholder:'Say something nice',enterkeyhint:'send','aria-label':'Message',onkeydown:e=>{if(e.key==='Enter')send();}});
    panel=h('div',{class:'ac-ov',onclick:e=>{if(e.target===panel)closeP();}},h('div',{class:'ac-card'},
      h('div',{class:'aa-top'},h('b',null,'Arena chat'),h('button',{class:'ar-sheet-x','aria-label':'Close',style:{position:'static'},onclick:closeP},icon('close'))),
      list,h('div',{class:'ac-in'},inp,h('button',{class:'btn primary small',onclick:send},'Send'))));
    document.body.appendChild(panel);
    draw(true);await load();draw(true);
  }
  join();
  return{btn,destroy(){dead=true;closeP();try{ch&&sb.removeChannel(ch);}catch(e){}}};
}
return{create};
})();
