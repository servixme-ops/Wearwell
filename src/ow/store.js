/* ---------- room storage: Supabase tables rooms + room_items, pictures in the room-images bucket ---------- */
const ITEM_COLS=['id','kind','type','x','y','z','rot','scale','width','height','wall','frame','color','image_path','title','description','link','props','z_index'];
const Store={
  /* the ceiling light is switched off only while the owner hosts a Chat and paint session (it comes back by itself after 35 minutes) */
  async hostLight(off){
    try{if(!Auth.user)return;const r=await sb.from('rooms').select('id,theme').eq('owner_id',Auth.user.id).is('community_id',null).maybeSingle();if(r.error||!r.data)return;
      const th=Object.assign({},r.data.theme),hide=Object.assign({},th.hide);
      if(off){hide.light=1;hide.until=Date.now()+35*60000;}else{delete hide.light;delete hide.until;}
      th.hide=hide;await sb.from('rooms').update({theme:th}).eq('id',r.data.id);}catch(e){}
  },
  /* the owner's speaker queue is remembered, so the same songs are ready next time and play in their Chat and paint sessions */
  savePlaylist(q){
    clearTimeout(this._plT);this._plT=setTimeout(async()=>{
      try{if(!Auth.user)return;const r=await sb.from('rooms').select('id,theme').eq('owner_id',Auth.user.id).is('community_id',null).maybeSingle();if(r.error||!r.data)return;
        const list=(q||[]).slice(0,50).map(x=>({k:x.k,id:x.id,u:x.u,t:String(x.t||'').slice(0,120)}));
        const th=Object.assign({},r.data.theme,{playlist:list});await sb.from('rooms').update({theme:th}).eq('id',r.data.id);}catch(e){}
    },1500);
  },
  async hostNeon(c){
    try{if(!Auth.user||!/^#[0-9a-f]{6}$/i.test(c))return;const r=await sb.from('rooms').select('id,theme').eq('owner_id',Auth.user.id).is('community_id',null).maybeSingle();if(r.error||!r.data)return;
      const th=Object.assign({},r.data.theme,{neon:c});await sb.from('rooms').update({theme:th}).eq('id',r.data.id);}catch(e){}
  },
  async communityRoom(slug){const r=await sb.rpc('community_room_get',{p_slug:slug});if(r.error)throw r.error;return r.data;},
  async communityRoomEnsure(id){const r=await sb.rpc('community_room_ensure',{p_id:id});if(r.error)throw r.error;return r.data;},
  async mine(){
    if(!Auth.user)return null;
    const r=await sb.from('rooms').select('*').eq('owner_id',Auth.user.id).is('community_id',null).maybeSingle();if(r.error)throw r.error;if(!r.data)return null;
    const i=await sb.from('room_items').select('*').eq('room_id',r.data.id).order('z_index').order('created_at');if(i.error)throw i.error;
    return{room:r.data,items:i.data||[]};
  },
  async saveHousePlaylist(list){try{const r=await sb.rpc('ow_house_set_playlist',{p_playlist:Array.isArray(list)?list.slice(0,60):[]});if(r.error)throw r.error;}catch(e){}},
  async roomByCode(code){const r=await sb.rpc('ow_room_by_code',{p_code:code});if(r.error)throw r.error;return r.data;},
  async inviteCode(reset){const r=await sb.rpc('ow_invite_get',{p_reset:!!reset});if(r.error)throw r.error;return r.data;},
  async byUsername(u,code){const r=await sb.rpc('ow_room_by_username',{p_username:u,p_code:code||null});if(r.error)throw r.error;return r.data;},
  async feed(limit,offset,seed){const r=await sb.rpc('ow_wall_feed',{p_limit:limit||24,p_offset:offset||0,p_seed:seed||''});if(r.error)throw r.error;return r.data||[];},
  async createRoom(room,items){
    const row={owner_id:Auth.user.id,name:room.name||'Open room',size:room.size,width:room.width,depth:room.depth,height:room.height,theme:room.theme||{},categories:room.categories||[],visibility:room.visibility||'public'};
    const r=await sb.from('rooms').insert(row).select().single();if(r.error)throw r.error;
    const out=Object.assign({},r.data);await this.saveItems(out.id,items,[]);return out;
  },
  async saveRoom(room){
    const patch={name:room.name,size:room.size,width:room.width,depth:room.depth,height:room.height,theme:room.theme||{},categories:room.categories||[],visibility:room.visibility,updated_at:new Date().toISOString()};
    const r=await sb.from('rooms').update(patch).eq('id',room.id);if(r.error)throw r.error;
  },
  async saveItems(roomId,items,removed){
    if(removed&&removed.length){const d=await sb.from('room_items').delete().eq('room_id',roomId).in('id',removed);if(d.error)throw d.error;}
    if(!items.length)return;
    const rows=items.map(i=>{const o={room_id:roomId};ITEM_COLS.forEach(k=>{if(i[k]!==undefined)o[k]=i[k];});['x','y','z','rot','scale'].forEach(k=>{o[k]=Number(o[k])||(k==='scale'?1:0);});return o;});
    for(let k=0;k<rows.length;k+=100){const r=await sb.from('room_items').upsert(rows.slice(k,k+100),{onConflict:'id'});if(r.error)throw r.error;}
  },
  async uploadPreview(dataUrl){
    const blob=await (await fetch(dataUrl)).blob();const path=Auth.user.id+'/preview.jpg';
    const r=await sb.storage.from('room-images').upload(path,blob,{contentType:'image/jpeg',upsert:true,cacheControl:'600'});if(r.error)throw r.error;return path;
  },
  async uploadPicture(file,o){const p=await prepareImage(file,{max:1024,quality:.8,maxMB:12,keepAlpha:!!(o&&o.alpha)});const path=await uploadFile('room-images',p.blob,p.ext,p.type);return{path,width:p.width,height:p.height,alpha:!!p.alpha};},
  previewUrl(theme,key){return theme&&theme.preview&&theme.pvv===7?publicUrl('room-images',theme.preview)+'?v='+(theme.pv||key||1):null;},
  async visit(id){let k=null;try{k=localStorage.getItem('ow_dev');if(!k){k=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));localStorage.setItem('ow_dev',k);}}catch(e){k=null;}try{await sb.rpc('ow_visit',{p_room:id,p_key:k});}catch(e){}},
  async trending(n){const r=await sb.rpc('ow_trending',{p_limit:n||8});if(r.error)throw r.error;return r.data||[];},
  async featured(){const r=await sb.rpc('ow_featured');if(r.error)throw r.error;return r.data||[];},
  async setFeatured(id,on){const r=await sb.rpc('ow_set_featured',{p_room:id,p_on:on});if(r.error)throw r.error;},
  async followList(uid,kind){const r=await sb.rpc('ow_follow_list',{p_user:uid,p_kind:kind});if(r.error)throw r.error;return r.data||[];},
  async follow(ownerId,on){const r=on?await sb.from('follows').insert({follower_id:Auth.user.id,followee_id:ownerId}):await sb.from('follows').delete().eq('follower_id',Auth.user.id).eq('followee_id',ownerId);if(r.error)throw r.error;},
  async counts(uid){const [a,b,c]=await Promise.all([sb.from('follows').select('*',{count:'exact',head:true}).eq('followee_id',uid),sb.from('follows').select('*',{count:'exact',head:true}).eq('follower_id',uid),Auth.user?sb.from('follows').select('*',{count:'exact',head:true}).eq('followee_id',uid).eq('follower_id',Auth.user.id):Promise.resolve({count:0})]);return{followers:a.count||0,following:b.count||0,iFollow:(c.count||0)>0};},
  /* ----- social ----- */
  async social(room){const r=await sb.rpc('ow_room_social',{p_room:room});if(r.error)throw r.error;return r.data||{counts:{},mine:null,comments:0};},
  async react(room,kind){if(!kind){const r=await sb.from('room_reactions').delete().eq('room_id',room).eq('user_id',Auth.user.id);if(r.error)throw r.error;return;}
    const r=await sb.from('room_reactions').upsert({room_id:room,user_id:Auth.user.id,kind},{onConflict:'room_id,user_id'});if(r.error)throw r.error;},
  async comments(room){const r=await sb.rpc('ow_comments',{p_room:room});if(r.error)throw r.error;return r.data||[];},
  async comment(room,body){const r=await sb.from('room_comments').insert({room_id:room,user_id:Auth.user.id,body});if(r.error)throw r.error;},
  async videoComments(room,vid){const r=await sb.rpc('ow_video_comments',{p_room:room,p_video:vid});if(r.error)throw r.error;return r.data||[];},
  async videoComment(room,vid,body){const r=await sb.from('video_comments').insert({room_id:room,video_id:vid,user_id:Auth.user.id,body});if(r.error)throw r.error;},
  async delComment(id){const r=await sb.from('room_comments').delete().eq('id',id);if(r.error)throw r.error;},
  async conversations(){const r=await sb.rpc('ow_conversations');if(r.error)throw r.error;return r.data||[];},
  async thread(peer){const r=await sb.rpc('ow_thread',{p_peer:peer});if(r.error)throw r.error;return r.data||[];},
  async send(peer,body,reply){const r=await sb.rpc('ow_msg_send',{p_peer:peer,p_body:body,p_reply:reply||null});if(r.error)throw r.error;return r.data;},
  async msgEdit(id,body){const r=await sb.rpc('ow_msg_edit',{p_id:id,p_body:body});if(r.error)throw r.error;},
  async msgUnsend(id){const r=await sb.rpc('ow_msg_unsend',{p_id:id});if(r.error)throw r.error;},
  async msgHide(id){const r=await sb.rpc('ow_msg_hide',{p_id:id});if(r.error)throw r.error;},
  async markRead(peer){Store._urT=0;await sb.from('messages').update({read_at:new Date().toISOString()}).eq('sender_id',peer).eq('recipient_id',Auth.user.id).is('read_at',null);},
  async notifs(){const r=await sb.from('notifications').select('*').eq('user_id',Auth.user.id).eq('app','openwalls').order('created_at',{ascending:false}).limit(60);if(r.error)throw r.error;return r.data||[];},
  async readNotifs(){Store._urT=0;await sb.from('notifications').update({read:true}).eq('user_id',Auth.user.id).eq('app','openwalls').eq('read',false);},
  async unreadParts(){if(!Auth.user)return{msgs:0,notes:0};
    const now=Date.now();if(Store._ur&&Store._urU===Auth.user.id&&now-Store._urT<3000)return Store._ur;
    try{
      let v=null;
      if(!Store._noUr){try{const r=await sb.rpc('ow_unread');if(r.error)throw r.error;v={msgs:+(r.data&&r.data.msgs)||0,notes:+(r.data&&r.data.notes)||0};}catch(e){Store._noUr=true;}}
      if(!v){const [a,b]=await Promise.all([sb.from('notifications').select('*',{count:'exact',head:true}).eq('user_id',Auth.user.id).eq('app','openwalls').eq('read',false),sb.from('messages').select('*',{count:'exact',head:true}).eq('recipient_id',Auth.user.id).is('read_at',null)]);v={msgs:b.count||0,notes:a.count||0};}
      Store._ur=v;Store._urT=Date.now();Store._urU=Auth.user.id;return v;
    }catch(e){return{msgs:0,notes:0};}},
  async unread(){const u=await Store.unreadParts();return u.msgs+u.notes;}
};
