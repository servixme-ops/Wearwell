/* ---------- OWRoomPaint: Talk and paint inside a room. The host sets the paint table, friends sit at the easels and paint the same picture. ---------- */
const OWRoomPaint=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const MINS=[[0,'No limit'],[15,'15 min'],[30,'30 min'],[60,'1 hour']];
  function create(o){
    const room=o.room;
    async function state(){return rpc('paint_room_state',{p_room:room});}
    /* ----- paint at an easel ----- */
    async function paint(sess){
      const r=await rpc('paint_room_open',{p_session:sess.id});
      const skew=new Date(r.now).getTime()-Date.now(),end=r.ends_at?new Date(r.ends_at).getTime():0;
      const left=()=>end?Math.max(0,(end-(Date.now()+skew))/1000):0,locked=()=>!r.open||(end&&left()<=0)||locked.ended;
      if(typeof OWArenaPaint==='undefined'||typeof OWPaint==='undefined'){toast('Painting is not ready yet. Reload and try again.','err');return;}
      OWArenaPaint.open({ops:r.ops||[],ref:r.ref||'',title:r.title||'Talk and paint',locked,left,
        save:async ops=>{const ok=await rpc('paint_room_save',{p_session:sess.id,p_ops:ops});if(ok===false&&!locked())throw new Error('not saved');},
        onClose:()=>{}});
      if(!end){const t=document.querySelector('.ap-ov .ap-timer');if(t)t.style.display='none';}
    }
    /* ----- the finished paintings ----- */
    async function gallery(sess){
      sheet('Paintings',async(body)=>{
        body.append(spinner());let g;try{g=await rpc('paint_room_gallery',{p_session:sess.id});}catch(e){body.replaceChildren(empty('Could not load',friendlyError(e)));return;}
        const rows=g.rows||[];if(!rows.length){body.replaceChildren(empty('No paintings yet','Paintings appear here once people have painted something.'));return;}
        const grid=h('div',{class:'pt-gg'});
        const top=Math.max(0,...rows.map(r=>+r.votes||0));let myVote=g.my_vote;
        const refresh=async()=>{try{const n=await rpc('paint_room_gallery',{p_session:sess.id});g=n;body.replaceChildren(spinner());sheetRedraw(n);}catch(e){}};
        const sheetRedraw=n=>{rows.forEach(r=>{const m=n.rows.find(x=>x.user_id===r.user_id);if(m)r.votes=m.votes;});myVote=n.my_vote;paintAll();};
        const paintAll=()=>{grid.replaceChildren();draw();body.replaceChildren(grid);};
        const draw=()=>{const tp=Math.max(0,...rows.map(r=>+r.votes||0));
        rows.forEach(r=>{const pc=new OWPaint.PC();pc.load(r.ops);const url=pc.cv.toDataURL('image/jpeg',.88),mine=Auth.user&&r.user_id===Auth.user.id;
          const dl=h('button',{class:'btn small'},'Download HD');dl.onclick=()=>guard(dl,async()=>{const blob=await new Promise(res=>pc.hires(4).toBlob(res,'image/png'));download(blob,'openwalls-painting-'+(r.username||'art')+'.png');});
          const sv=mine?h('button',{class:'btn small coral'},'Save to my artworks'):null;
          if(sv)sv.onclick=()=>guard(sv,async()=>{const blob=await new Promise(res=>pc.hires(2).toBlob(res,'image/jpeg',.95));const path=await uploadFile('room-images',blob,'jpg','image/jpeg');await rpc('paint_artwork_save',{p_path:path,p_title:'Painting by @'+r.username,p_space_title:g.title||''});sv.textContent='Saved';sv.disabled=true;});
          const lead=tp>0&&(+r.votes||0)===tp;
          const vb=mine?h('span',{class:'f-hint'},(r.votes||0)+' votes'):h('button',{class:'btn small'+(myVote===r.user_id?' coral':'')},(myVote===r.user_id?'Voted · ':'Vote · ')+(r.votes||0));
          if(!mine)vb.onclick=()=>{if(!Auth.user){authSheet('signin','Sign in to vote');return;}guard(vb,async()=>{try{await rpc('paint_room_vote',{p_session:sess.id,p_painter:r.user_id});await refresh();}catch(e){toast(friendlyError(e),'err');}});};
          grid.append(h('div',{class:'pt-gc'},lead?h('div',{class:'pt-win'},g.ended?'\u{1F451} Winner':'\u{1F451} Leading'):null,g.fastest===r.user_id?h('div',{class:'pt-win'},'\u26A1 Fastest painter'+(r.secs!=null?' · '+Math.floor(r.secs/60)+'m '+(r.secs%60)+'s':'')):null,h('img',{src:url,alt:'Painting by @'+r.username}),h('div',{class:'pt-gw'},avatarEl(r,'sm'),h('div',null,h('b',null,'@'+r.username),h('span',null,g.title||'Talk and paint'))),h('div',{style:{display:'flex',gap:'6px',flexWrap:'wrap'}},vb,sv,dl)));});};
        paintAll();
      });
    }
    /* ----- the studio: pick any picture to paint, or make a new one from a photo ----- */
    const refLabel=r=>!r?'Free painting':String(r).startsWith('img:')?'Your artwork':((((OWPaint&&OWPaint.REFS)||[]).find(x=>'ref:'+x[0]===r)||[])[1]||'Picture');
    function studio(current,onPick){
      sheet('Studio',(body,close)=>{
        let tab='lib';const seg=h('div',{class:'seg',style:{marginBottom:'10px'}}),box=h('div');
        const pick=(r)=>{close();onPick(r);};
        const tabs=[['lib','Art library'],['mine','My artworks'],['new','Make new']];
        const drawSeg=()=>seg.replaceChildren(...tabs.map(([k,l])=>h('button',{type:'button',class:k===tab?'on':'',onclick:()=>{tab=k;drawSeg();show();}},l)));
        const show=async()=>{
          if(tab==='lib'){
            const REFS=(OWPaint&&OWPaint.REFS)||[];const grid=h('div',{class:'pt-refs'});
            grid.append(h('button',{class:'pt-rb'+(!current?' on':''),onclick:()=>pick('')},h('span',{style:{display:'block',padding:'30px 6px',fontSize:'12px'}},'Free painting')));
            box.replaceChildren(grid);let i=0;
            const more=()=>{REFS.slice(i,i+10).forEach(([id,n])=>{const c=OWPaint.refCanvas('ref:'+id),t=h('canvas',{width:100,height:125});try{t.getContext('2d').drawImage(c,0,0,100,125);}catch(e){}
              grid.append(h('button',{class:'pt-rb'+(current==='ref:'+id?' on':''),onclick:()=>pick('ref:'+id)},t,h('span',null,n)));});i+=10;if(i<REFS.length&&box.isConnected)setTimeout(more,30);};more();
          }else if(tab==='mine'){
            box.replaceChildren(spinner());let a=[],b=[];
            try{const [x,y]=await Promise.all([sb.from('photo_artworks').select('image_path').eq('user_id',Auth.user.id).eq('status','done').order('created_at',{ascending:false}).limit(30),sb.from('portrait_artworks').select('image_path').eq('user_id',Auth.user.id).eq('status','done').order('created_at',{ascending:false}).limit(30)]);a=(x&&x.data)||[];b=(y&&y.data)||[];}catch(e){box.replaceChildren(empty('Could not load',friendlyError(e)));return;}
            const all=[...a.map(r=>[r,'Artwork']),...b.map(r=>[r,'Portrait'])];
            box.replaceChildren(all.length?h('div',{class:'pt-refs'},all.map(([r,k])=>h('button',{class:'pt-rb'+(current==='img:'+r.image_path?' on':''),onclick:()=>pick('img:'+r.image_path)},h('img',{src:publicUrl('room-images',r.image_path),alt:k,loading:'lazy'}),h('span',null,k),h('em',{class:'pt-use'},'Use as reference')))):empty('Nothing here yet','Make an artwork or portrait from a photo and it will show up here.'));
          }else{
            box.replaceChildren(h('p',{class:'f-hint'},'Turn a photo into a picture you can paint. It is made in the background, then it appears under My artworks.'),
              h('button',{class:'btn coral block',style:{marginBottom:'8px'},onclick:()=>{try{OWPaint.photoArtFlow();}catch(e){toast('Photo to artwork is not available right now','err');}}},'Photo to artwork'),
              h('button',{class:'btn block',onclick:()=>{close();try{OWPortrait.open();}catch(e){toast('Photo to portrait is not available right now','err');}}},'Photo to portrait'));
          }};
        drawSeg();body.append(seg,box);show();
      });
    }
    /* ----- the paint table ----- */
    let tblAt=0;
    async function table(){
      if(Date.now()-tblAt<1500)return;tblAt=Date.now();
      if(!Auth.user){authSheet('signin','Sign in to paint');return;}
      let st;try{st=await state();}catch(e){toast(friendlyError(e),'err');return;}
      const s=st.session,open=s&&s.state==='open';
      sheet('Talk and paint canvas',(body,close)=>{
        if(!st.easels)body.append(h('p',{class:'f-hint'},st.host?'Place at least one Canvas in your room so friends have somewhere to paint.':'The host has not put any canvases in this room yet.'));
        if(st.host&&!open){
          let title='',ref='',mins=0,inv=false;
          const ti=h('input',{type:'text',maxlength:'80',placeholder:'Session title',value:'Talk and paint'}),rf=h('div',{style:{display:'flex',alignItems:'center',flexWrap:'wrap'}}),tm=h('div',{class:'chips'}),iv=h('div',{class:'seg'});
          const dr=()=>{rf.replaceChildren(h('button',{type:'button',class:'btn small coral',onclick:()=>studio(ref,r=>{ref=r;dr();})},'Open the studio'),h('span',{class:'f-hint',style:{marginLeft:'8px'}},'Picture: '+refLabel(ref)));
            tm.replaceChildren(...MINS.map(([m,l])=>h('button',{type:'button',class:'chip'+(m===mins?' on':''),onclick:()=>{mins=m;dr();}},l)));
            iv.replaceChildren(h('button',{type:'button',class:!inv?'on':'',onclick:()=>{inv=false;dr();}},'Anyone in the room'),h('button',{type:'button',class:inv?'on':'',onclick:()=>{inv=true;dr();}},'Invited friends'));};dr();
          const go1=h('button',{class:'btn coral block',disabled:!st.easels},'Start painting session');
          go1.onclick=()=>guard(go1,async()=>{await rpc('paint_room_start',{p_room:room,p_title:ti.value,p_ref:ref,p_minutes:mins,p_invited:inv});close();toast('Session started. Go to a canvas to paint.','ok');tblAt=0;table();});
          body.append(field('Title',ti),h('div',{class:'f-label',style:{margin:'10px 0 6px'}},'Picture to paint together'),rf,h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Time'),tm,h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Who can paint'),iv,h('p',{class:'f-hint'},'There are '+st.easels+(st.easels===1?' canvas':' canvases')+' in your room. Each canvas holds one painter.'),go1);
          if(s)body.append(h('button',{class:'btn block',style:{marginTop:'10px'},onclick:()=>{close();gallery(s);}},'See the last session’s paintings'));
          return;
        }
        if(!s){body.append(empty('No painting session right now','When the host starts one, you can join a canvas and paint.'));return;}
        body.append(h('div',null,h('b',{style:{fontSize:'18px'}},s.title),h('p',{class:'f-hint'},(open?'Open now':'Ended')+' · '+s.painters+' of '+st.easels+' canvases used'+(s.invited_only?' · invited friends only':''))));
        if(open&&st.can)body.append(h('button',{class:'btn coral block',style:{margin:'8px 0'},onclick:()=>{close();paint(s).catch(e=>toast(friendlyError(e),'err'));}},st.mine?'Continue painting':'Join and paint'));
        if(open&&st.mine)body.append(h('button',{class:'btn block',style:{margin:'8px 0'},onclick:e=>guard(e.currentTarget,async()=>{try{await rpc('paint_room_done',{p_session:s.id});toast('Marked as finished. The fastest painter gets an award.','ok');}catch(x){toast(friendlyError(x),'err');}})},'I am finished painting'));
        if(open&&st.can);
        else if(open&&st.full)body.append(h('p',{class:'f-hint'},'All the canvases are taken right now.'));
        else if(open&&s.invited_only)body.append(h('p',{class:'f-hint'},'This session is for invited friends.'));
        body.append(h('button',{class:'btn block',style:{margin:'8px 0'},onclick:()=>{close();gallery(s);}},'See the paintings'));
        if(st.host&&open)body.append(h('button',{class:'btn block',style:{margin:'8px 0'},onclick:()=>studio(s.ref||'',async r=>{try{await rpc('paint_room_set_ref',{p_session:s.id,p_ref:r});toast('Picture changed. Painters see it next time they open their canvas.','ok');}catch(e){toast(friendlyError(e),'err');}})},'Change the picture (Studio)'));
        if(st.host&&open){
          const un=h('input',{type:'text',placeholder:'Friend’s username',autocapitalize:'none'}),ib=h('button',{class:'btn small coral'},'Invite');
          ib.onclick=()=>guard(ib,async()=>{if(!un.value.trim())return;await rpc('paint_room_invite',{p_session:s.id,p_username:un.value});toast('Invited','ok');un.value='';});
          body.append(h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Invite a friend'),h('div',{style:{display:'flex',gap:'8px'}},un,ib),
            h('button',{class:'btn block',style:{marginTop:'14px',color:'#b3261e'},onclick:async()=>{if(!(await confirmBox('End this session?','Painting stops for everyone. The paintings stay in the gallery.','End session')))return;await guard(null,async()=>{await rpc('paint_room_end',{p_session:s.id});close();toast('Session ended');gallery(s);});}},'End session'));
        }
      });
    }
    /* ----- an easel ----- */
    async function easel(){
      if(Date.now()-tblAt<1500)return;tblAt=Date.now();
      if(!Auth.user){authSheet('signin','Sign in to paint');return;}
      let st;try{st=await state();}catch(e){toast(friendlyError(e),'err');return;}
      const s=st.session;
      if(!s||s.state!=='open'){toast(st.host?'Start a session from the Canvas button first.':'No painting session right now.');return;}
      if(!st.can){toast(st.full?'All the canvases are taken right now.':s.invited_only?'This session is for invited friends.':'You cannot paint in this session.');return;}
      try{await paint(s);}catch(e){toast(friendlyError(e),'err');}
    }
    /* ----- show the paintings on the 3D easels (painters fill easels in the order they sat down) ----- */
    let sync=null;
    function showOnEasels(R,host){
      const tex=new Map();
      const canvasMesh=it=>{const n=R.nodes&&R.nodes.get(it.id);if(!n)return null;let m=null;n.group.traverse(o=>{const p=o.geometry&&o.geometry.parameters;if(!m&&p&&p.depth<.05&&((Math.abs(p.width-.62)<.01&&Math.abs(p.height-.8)<.01)||(Math.abs(p.width-.52)<.01&&Math.abs(p.height-.66)<.01)))m=o;});return m;};
      const tick=async()=>{
        if(!host.isConnected){clearInterval(sync);tex.forEach(t=>t.dispose());return;}
        if(document.hidden)return;
        let g;try{const st=await state();if(!st.session)return;g=await rpc('paint_room_gallery',{p_session:st.session.id});}catch(e){return;}
        const easels=(R.items||[]).filter(i=>i.type==='easel').sort((p,q)=>(+p.x-+q.x)||(+p.z-+q.z));
        (g.rows||[]).slice(0,easels.length).forEach((r,i)=>{const m=canvasMesh(easels[i]);if(!m)return;
          const pc=new OWPaint.PC();pc.load(r.ops);let t=tex.get(easels[i].id);if(t)t.dispose();
          t=new THREE.CanvasTexture(pc.cv);t.needsUpdate=true;tex.set(easels[i].id,t);
          const arr=Array.isArray(m.material);
          if(!m.userData.own){const nm=new THREE.MeshBasicMaterial({map:t});if(arr){m.material=m.material.slice();m.material[4]=nm;}else m.material=nm;m.userData.own=nm;}else{m.userData.own.map=t;m.userData.own.needsUpdate=true;}
          R.markDirty&&R.markDirty(false);});};
      tick();sync=setInterval(tick,8000);
      return()=>{clearInterval(sync);};
    }
    async function galleryNow(){let st;try{st=await state();}catch(e){toast(friendlyError(e),'err');return;}if(!st.session){toast('No painting session in this room yet');return;}gallery(st.session);}
    async function finish(){let st;try{st=await state();}catch(e){toast(friendlyError(e),'err');return;}const s=st.session;if(!s||s.state!=='open'){toast('No painting session is open');return;}
      try{await rpc('paint_room_done',{p_session:s.id});toast('Marked as finished. The fastest painter gets an award.','ok');}catch(e){toast(friendlyError(e),'err');}}
    return{table,easel,gallery,galleryNow,finish,showOnEasels};
  }
  return{create};
})();
