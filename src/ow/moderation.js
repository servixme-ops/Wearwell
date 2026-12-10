/* OpenWalls moderation: report content, blocked people, member moderation, admin reports */
const OWMod=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const REASONS=['Spam or scam','Harassment or hate','Nudity or sexual content','Violence or dangerous','Copyright or fake','Something else'];
  const KIND_NAME={community:'room',activity:'activity',list:'list',art:'artwork',list_comment:'comment',art_comment:'comment',thread_reply:'reply',room:'room'};
  /* open the report sheet for one thing */
  function report(kind,id,opts){
    if(!Auth.user){authSheet('signin','Sign in to report');return;}
    sheet('Report this '+(KIND_NAME[kind]||'content'),(body,close)=>{
      let pick=null;const more=h('textarea',{maxlength:'250',rows:'3',placeholder:'Add details (optional)',style:{width:'100%',marginTop:'8px'}});
      const chips=h('div',{class:'chips'});const draw=()=>chips.replaceChildren(...REASONS.map(r=>h('button',{type:'button',class:'chip'+(pick===r?' on':''),onclick:()=>{pick=r;draw();}},r)));draw();
      const send=h('button',{class:'btn primary block',style:{marginTop:'12px'}},'Send report');
      send.onclick=()=>guard(send,async()=>{if(!pick){toast('Pick a reason','err');return;}
        try{await rpc('report_content',{p_kind:kind,p_id:id,p_reason:(pick+(more.value.trim()?': '+more.value.trim():'')).slice(0,300)});close();toast('Thanks, we will review it','ok');}catch(e){toast(friendlyError(e),'err');}});
      body.append(h('p',{class:'f-hint'},'Tell us what is wrong. Reports are private and an admin will review them.'),chips,more,send);
      if(opts&&opts.user)body.append(h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>{close();blockUser(opts.user);}},'Also block '+(opts.user.display_name||('@'+opts.user.username))));
    });
  }
  /* block / unblock a person: user={id,username,display_name} */
  async function blockUser(u,on){
    if(!Auth.user){authSheet('signin','Sign in first');return false;}
    if(on===undefined){if(!(await confirmBox('Block '+(u.display_name||('@'+u.username))+'?','You will not see each other in messages and chats.','Block',true)))return false;on=true;}
    try{await rpc('user_block',{p_user:u.id,p_on:on});toast(on?'Blocked':'Unblocked','ok');return true;}catch(e){toast(friendlyError(e),'err');return false;}
  }
  /* small "Report" link button */
  function link(kind,id,user,label){return h('button',{class:'mod-rep',onclick:e=>{e.stopPropagation();report(kind,id,user?{user}:null);}},label||'Report');}
  /* settings: blocked people */
  function blockedSheet(){
    sheet('Blocked people',async(body)=>{
      const box=h('div',null,spinner());body.append(box);
      const draw=async()=>{let l=[];try{l=await rpc('user_blocks_list');}catch(e){box.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
        box.replaceChildren(...(l.length?l.map(p=>{const row=h('div',{class:'cm-rq'},avatarEl(p,'sm'),h('span',{class:'grow'},p.display_name||('@'+p.username)),h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{if(await blockUser(p,false))row.remove();})},'Unblock'));return row;}):[h('p',{class:'f-hint'},'You have not blocked anyone.')]));};
      draw();});
  }
  /* community owner/mod: members list */
  function membersSheet(c){
    sheet('Members',async(body)=>{
      const box=h('div',null,spinner());body.append(box);
      let l=[];try{l=await rpc('community_members_list',{p_id:c.id});}catch(e){box.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
      box.replaceChildren(...(l.length?l.map(p=>{const row=h('div',{class:'cm-rq'},avatarEl(p,'sm'),h('span',{class:'grow'},(p.display_name||('@'+p.username))+(p.role==='owner'?' · owner':p.status==='banned'?' · banned':'')));
        if(p.role!=='owner'){
          if(p.status==='banned')row.append(h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{await rpc('community_remove_member',{p_id:c.id,p_user:p.id,p_ban:false});row.remove();toast('Unbanned');})},'Unban'));
          else row.append(h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{if(!(await confirmBox('Remove this member?','They can join again later.','Remove')))return;await rpc('community_remove_member',{p_id:c.id,p_user:p.id,p_ban:false});row.remove();})},'Remove'),
            h('button',{class:'btn small',style:{color:'#b3261e'},onclick:e=>guard(e.currentTarget,async()=>{if(!(await confirmBox('Ban this member?','They are removed and cannot join again.','Ban')))return;await rpc('community_remove_member',{p_id:c.id,p_user:p.id,p_ban:true});row.remove();})},'Ban'));}
        return row;}):[h('p',{class:'f-hint'},'No members yet.')]));
    });
  }
  /* admin: reports queue */
  function adminSheet(){
    if(!Auth.isAdmin)return;
    sheet('Reports',async(body)=>{
      const box=h('div',null,spinner());body.append(box);
      const draw=async()=>{let l=[];try{l=await rpc('admin_reports');}catch(e){box.replaceChildren(h('p',{class:'f-hint'},friendlyError(e)));return;}
        box.replaceChildren(...(l.length?l.map(r=>{const t=r.target;
          const row=h('div',{class:'mod-row'+(r.status==='done'?' done':'')},
            h('b',null,(KIND_NAME[r.kind]||r.kind)+(t&&t.title?': '+t.title:' (already removed)')),
            h('p',{class:'f-hint',style:{margin:'2px 0 6px'}},'"'+r.reason+'" · by @'+(r.reporter||'?')+' · '+new Date(r.created_at).toLocaleDateString()),
            r.status==='open'?h('div',{style:{display:'flex',gap:'6px',flexWrap:'wrap'}},
              t&&t.path?h('button',{class:'btn small',onclick:()=>{document.querySelector('.sheet-x,.sheet .close')&&0;go(t.path);}},'View'):null,
              h('button',{class:'btn small',onclick:e=>guard(e.currentTarget,async()=>{await rpc('admin_report_resolve',{p_id:r.id,p_remove:false});draw();})},'Dismiss'),
              t?h('button',{class:'btn small',style:{color:'#b3261e'},onclick:e=>guard(e.currentTarget,async()=>{if(!(await confirmBox('Remove this '+(KIND_NAME[r.kind]||'content')+'?','It is deleted for everyone.','Remove')))return;await rpc('admin_report_resolve',{p_id:r.id,p_remove:true});draw();toast('Removed');})},'Remove content'):null):h('span',{class:'f-hint'},'Resolved'));
          return row;}):[h('p',{class:'f-hint'},'No reports. All clear.')]));};
      draw();});
  }
  return{report,blockUser,link,blockedSheet,membersSheet,adminSheet};
})();
