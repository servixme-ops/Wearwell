/* ---------- OWFeed: curated lists, published artwork and discussion cards for Discover, with likes, saves and comments ---------- */
const OWFeed=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const CATS=['Art','Music','Movies','Football','Anime','Other'];
  const nm=u=>(u&&u.username?'@'+u.username:(u&&u.display_name)||'Someone');
  const img=p=>p?publicUrl('room-images',p):null;
  const cnt=n=>{n=+n||0;return n>=1000?(n/1000).toFixed(n>=10000?0:1)+'k':String(n);};
  const need=why=>{if(Auth.user)return true;authSheet('signin',why||'Sign in to continue');return false;};
  const back=to=>h('button',{class:'fm-back','aria-label':'Back',onclick:()=>{if(to)go(to);else if(history.length>1)history.back();else go('#/wall');}},'‹');
  const linkOf=it=>location.origin+'/#/'+(it.kind==='list'?'list/':it.kind==='art'?'art/':'topic/')+it.id;

  /* like / comment / save / share row */
  function actions(it,o){
    o=o||{};
    const like=h('button',{class:'fa'+(it.liked?' on':''),'aria-label':'Like'}),cm=h('button',{class:'fa','aria-label':'Comments'}),sv=h('button',{class:'fa'+(it.saved?' on':''),'aria-label':'Save'}),sh=h('button',{class:'fa','aria-label':'Share'});
    const paint=()=>{like.className='fa'+(it.liked?' on':'');like.replaceChildren(h('span',null,it.liked?'♥':'♡'),h('span',null,cnt(it.likes)));
      cm.replaceChildren(icon('chat')||'',h('span',null,cnt(it.comments||it.replies)));sv.className='fa'+(it.saved?' on':'');sv.replaceChildren(h('span',null,it.saved?'★':'☆'),h('span',null,'Save'));sh.replaceChildren(icon('share'));};
    paint();
    like.onclick=e=>{e.stopPropagation();if(!need('Sign in to like'))return;const on=!it.liked;guard(like,async()=>{await rpc('feed_toggle',{p_kind:it.kind,p_id:it.id,p_what:'like',p_on:on});it.liked=on;it.likes=Math.max(0,(+it.likes||0)+(on?1:-1));paint();});};
    cm.onclick=e=>{e.stopPropagation();if(it.kind==='topic'){go('#/topic/'+it.id);return;}commentsSheet(it,()=>{paint();});};
    sv.onclick=e=>{e.stopPropagation();if(!need('Sign in to save'))return;const on=!it.saved;guard(sv,async()=>{await rpc('feed_toggle',{p_kind:it.kind,p_id:it.id,p_what:'save',p_on:on});it.saved=on;paint();toast(on?'Saved':'Removed from saved');});};
    sh.onclick=async e=>{e.stopPropagation();const url=linkOf(it);try{if(navigator.share){await navigator.share({title:it.title||'OpenWalls',url});return;}}catch(x){return;}if(await copyText(url))toast('Link copied','ok');};
    return h('div',{class:'fa-bar'},like,cm,it.kind==='topic'?null:sv,sh);
  }
  function ownerRow(it,withFollow){
    const o=it.owner||{};let fol=null;
    if(withFollow&&!it.mine){fol=h('button',{class:'btn small'+(it.following?'':' coral')},it.following?'Following':'Follow');
      fol.onclick=e=>{e.stopPropagation();if(!need('Sign in to follow'))return;guard(fol,async()=>{await Store.follow(o.id,!it.following);it.following=!it.following;fol.textContent=it.following?'Following':'Follow';fol.className='btn small'+(it.following?'':' coral');});};}
    return h('div',{class:'fo-row'},h('button',{class:'fo-who',onclick:e=>{e.stopPropagation();go('#/@'+o.username);}},avatarEl(o,'sm'),h('span',null,h('b',null,nm(o)),h('i',null,(it.category?it.category+' · ':'')+ago(it.created_at)))),fol);
  }
  const ago=t=>{const s=(Date.now()-new Date(t).getTime())/1000;return s<3600?Math.max(1,Math.round(s/60))+'m':s<86400?Math.round(s/3600)+'h':Math.round(s/86400)+'d';};

  /* cards in the feed */
  function listCard(it){
    const c=img(it.cover),hue=[...String(it.title)].reduce((a,x)=>a+x.charCodeAt(0),0)%360;
    return h('div',{class:'fd-post'},ownerRow(it,true),
      h('button',{class:'fp-cover',onclick:()=>go('#/list/'+it.id),style:{background:c?'#000 center/cover no-repeat url("'+c+'")':'linear-gradient(145deg,hsl('+hue+' 60% 40%),hsl('+(hue+60)+' 60% 22%))'}},h('span',{class:'fp-badge'},'List · '+it.count+(+it.count===1?' item':' items')),h('b',{class:'fp-t'},it.title)),
      it.description?h('p',{class:'fp-d'},it.description):null,actions(it),
      h('button',{class:'fp-open',onclick:()=>go('#/list/'+it.id)},'Open full list'));
  }
  function artCard(it){
    return h('div',{class:'fd-post'},ownerRow(it,true),
      h('button',{class:'fp-art',onclick:()=>go('#/art/'+it.id)},h('img',{src:img(it.image),alt:it.title||'Artwork',loading:'lazy'})),
      it.title||it.caption?h('p',{class:'fp-d'},it.title?h('b',null,it.title+' '):null,it.caption||''):null,actions(it),
      h('button',{class:'fp-open',onclick:()=>go('#/@'+it.owner.username)},'Visit '+(it.owner.display_name||('@'+it.owner.username))+'’s room'));
  }
  function topicCard(it){
    return h('div',{class:'fd-post topic'},ownerRow(it,false),h('button',{class:'fp-topic',onclick:()=>go('#/topic/'+it.id)},h('span',{class:'fd-cat'},it.category||'Discussion'),h('b',null,it.title),it.body?h('span',null,it.body):null),actions(it));
  }
  const post=it=>it.kind==='list'?listCard(it):it.kind==='art'?artCard(it):topicCard(it);

  /* ----- comments (with replies) ----- */
  function commentsSheet(it,changed){
    sheet('Comments',(body,close)=>{
      const list=h('div',{class:'th-list',style:{paddingBottom:'8px'}}),inp=h('textarea',{rows:'2',maxlength:'600',placeholder:'Add a comment'}),rt=h('div',{class:'f-hint'}),rep={id:null};let rows=[];
      const draw=()=>{const by={};rows.forEach(p=>{(by[p.parent_id||'root']=by[p.parent_id||'root']||[]).push(p);});
        const item=(p,d)=>h('div',{class:'th-p',style:{marginLeft:Math.min(d,2)*16+'px'}},h('div',{class:'th-h'},avatarEl(p.user,'xs'),h('b',null,nm(p.user)),h('span',{class:'f-hint'},ago(p.created_at))),h('p',{class:'th-b'},p.body),
          h('div',{class:'th-a'},h('button',{onclick:()=>{rep.id=p.id;rt.textContent='Replying to '+nm(p.user);inp.focus();}},'Reply'),(p.mine||it.mine)?h('button',{onclick:()=>guard(null,async()=>{await rpc('feed_comment_delete',{p_id:p.id});it.comments=Math.max(0,(+it.comments||0)-1);changed&&changed();await load();})},'Delete'):null,p.mine?null:OWMod.link(it.kind+'_comment',p.id,p.user)),...(by[p.id]||[]).map(c=>item(c,d+1)));
        list.replaceChildren(...((by.root||[]).length?by.root.map(p=>item(p,0)):[empty('No comments yet','Be the first to say something.')]));};
      const load=async()=>{try{rows=await rpc('feed_comments_list',{p_kind:it.kind,p_id:it.id});draw();}catch(e){list.replaceChildren(empty('Could not load',friendlyError(e)));}};
      const send=h('button',{class:'btn primary small'},'Send');send.onclick=()=>{if(!need('Sign in to comment'))return;guard(send,async()=>{await rpc('feed_comment',{p_kind:it.kind,p_id:it.id,p_body:inp.value,p_parent:rep.id});inp.value='';rep.id=null;rt.textContent='';it.comments=(+it.comments||0)+1;changed&&changed();await load();});};
      body.append(list,rt,h('div',{style:{display:'flex',gap:'8px',alignItems:'flex-end'}},inp,send));load();});
  }

  /* ----- list page ----- */
  async function listView(id){
    const v=setView(false);drawNav('wall');v.append(h('div',{class:'cm-load'},spinner()));
    let L;try{L=await rpc('list_get',{p_id:id});}catch(e){v.replaceChildren(empty('Could not open this list',friendlyError(e)));return;}
    if(!L){v.replaceChildren(empty('List not found','It may have been deleted.',h('button',{class:'btn',onclick:()=>go('#/wall')},'Back')));return;}
    L.kind='list';
    const items=h('div',{class:'li-items'},L.items.map((x,i)=>h('div',{class:'li-it'},h('span',{class:'li-n'},String(i+1)),x.image?h('img',{src:img(x.image),alt:x.title,loading:'lazy'}):null,h('div',{class:'li-tx'},h('b',null,x.title),x.note?h('span',null,x.note):null))));
    v.replaceChildren(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},back('#/wall'),h('div',{class:'brand'},h('b',null,'List')))),
      h('h1',{class:'cm-h',style:{padding:'0 16px'}},L.title),L.description?h('p',{class:'cm-desc',style:{padding:'0 16px'}},L.description):null,h('div',{style:{padding:'0 16px'}},ownerRow(L,true))),
      h('div',{class:'cm-body'},actions(L),h('button',{class:'btn block',style:{margin:'10px 0'},onclick:()=>go('#/@'+L.owner.username)},'Visit '+(L.owner.display_name||('@'+L.owner.username))+'’s room'),
        L.mine?null:h('div',{style:{marginBottom:'6px'}},OWMod.link('list',L.id,L.owner,'Report this list')),L.mine?h('div',{style:{display:'flex',gap:'8px',marginBottom:'10px'}},h('button',{class:'btn small',onclick:()=>listForm(L)},'Edit'),h('button',{class:'btn small',style:{color:'#b3261e'},onclick:async()=>{if(!(await confirmBox('Delete this list?','Likes and comments go with it.','Delete')))return;await guard(null,async()=>{await rpc('list_delete',{p_id:L.id});toast('Deleted');go('#/wall');});}},'Delete')):null,items));
  }
  async function artView(id){
    const v=setView(false);drawNav('wall');v.append(h('div',{class:'cm-load'},spinner()));
    let A;try{A=await rpc('art_get',{p_id:id});}catch(e){v.replaceChildren(empty('Could not open this',friendlyError(e)));return;}
    if(!A){v.replaceChildren(empty('Not found','It may have been removed.',h('button',{class:'btn',onclick:()=>go('#/wall')},'Back')));return;}
    v.replaceChildren(h('div',{class:'pg-head dsc'},h('div',{class:'dsc-top'},h('div',{style:{display:'flex',alignItems:'center',gap:'10px'}},back('#/wall'),h('div',{class:'brand'},h('b',null,A.title||'Artwork')))),h('div',{style:{padding:'0 16px'}},ownerRow(A,true))),
      h('div',{class:'cm-body'},h('img',{class:'art-big',src:img(A.image),alt:A.title||'Artwork'}),A.caption?h('p',{class:'cm-desc'},A.caption):null,actions(A),
        h('button',{class:'btn block',style:{margin:'10px 0'},onclick:()=>go('#/@'+A.owner.username)},'Visit '+(A.owner.display_name||('@'+A.owner.username))+'’s room'),
        A.mine?null:OWMod.link('art',A.id,A.owner,'Report this artwork'),A.mine?h('button',{class:'btn small',style:{color:'#b3261e'},onclick:async()=>{if(!(await confirmBox('Delete this post?','','Delete')))return;await guard(null,async()=>{await rpc('art_delete',{p_id:A.id});toast('Deleted');go('#/wall');});}},'Delete'):null));
  }

  /* ----- create a list ----- */
  function listForm(E){
    if(!need('Sign in to create a list'))return;
    sheet(E?'Edit list':'Create a list',(body,close)=>{
      let cat=E&&E.category||'Other',cover=null;const items=E?E.items.map(x=>({title:x.title,note:x.note||'',image:x.image||''})):[{title:'',note:'',image:''},{title:'',note:'',image:''},{title:'',note:'',image:''}];
      const title=h('input',{type:'text',maxlength:'80',placeholder:'e.g. My Top 10 Anime',value:E?E.title:''}),desc=h('textarea',{rows:'2',maxlength:'500',placeholder:'Say what this list is about'},E&&E.description||'');
      const chips=h('div',{class:'chips'}),dc=()=>chips.replaceChildren(...CATS.map(k=>h('button',{type:'button',class:'chip'+(k===cat?' on':''),onclick:()=>{cat=k;dc();}},k)));dc();
      const box=h('div',{class:'lf-items'});
      const draw=()=>box.replaceChildren(...items.map((x,i)=>{
        const t=h('input',{type:'text',maxlength:'120',placeholder:'Item '+(i+1),value:x.title,oninput:e=>{x.title=e.target.value;}}),n=h('input',{type:'text',maxlength:'300',placeholder:'A note (optional)',value:x.note,oninput:e=>{x.note=e.target.value;}});
        const ib=h('button',{type:'button',class:'btn small'},x.image?'Change picture':'Add picture');ib.onclick=()=>guard(ib,async()=>{const f=await pickFile('image/jpeg,image/png,image/webp');if(!f)return;const r=await Store.uploadPicture(f);x.image=r.path;draw();});
        return h('div',{class:'lf-it'},h('span',{class:'li-n'},String(i+1)),h('div',{class:'lf-f'},t,n,h('div',{class:'lf-b'},x.image?h('img',{src:img(x.image),alt:''}):null,ib,
          h('button',{type:'button',class:'btn small','aria-label':'Move up',disabled:i===0,onclick:()=>{[items[i-1],items[i]]=[items[i],items[i-1]];draw();}},'↑'),
          h('button',{type:'button',class:'btn small','aria-label':'Move down',disabled:i===items.length-1,onclick:()=>{[items[i+1],items[i]]=[items[i],items[i+1]];draw();}},'↓'),
          h('button',{type:'button',class:'btn small','aria-label':'Remove',onclick:()=>{items.splice(i,1);draw();}},'×'))));}));draw();
      const add=h('button',{type:'button',class:'btn block',onclick:()=>{if(items.length>=100){toast('A list holds 100 items');return;}items.push({title:'',note:'',image:''});draw();}},icon('plus'),' Add item');
      const cb=h('button',{type:'button',class:'btn small'},'Add a cover picture');cb.onclick=()=>guard(cb,async()=>{const f=await pickFile('image/jpeg,image/png,image/webp');if(!f)return;const r=await Store.uploadPicture(f);cover=r.path;cb.textContent='Cover added';});
      const err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}}),save=h('button',{class:'btn primary block',type:'button'},E?'Save list':'Publish list');
      save.onclick=()=>guard(save,async()=>{err.textContent='';try{const its=items.filter(x=>x.title.trim());const id=await rpc('list_save',{p_id:E?E.id:null,p_title:title.value,p_desc:desc.value,p_category:cat,p_cover:cover,p_items:its});close();toast(E?'Saved':'List published','ok');go('#/list/'+id);if(E)route&&route();}catch(e){err.textContent=friendlyError(e);}});
      body.append(field('Title',title),field('Description',desc),h('div',{class:'f-label',style:{margin:'4px 0 6px'}},'Category'),chips,h('div',{style:{margin:'12px 0'}},cb),h('div',{class:'f-label',style:{margin:'4px 0 6px'}},'Items'),box,add,err,save);
    });
  }

  /* ----- publish artwork ----- */
  async function artForm(){
    if(!need('Sign in to publish'))return;
    let mine=[];try{
      const me=Auth.user.id,[p,f,q]=await Promise.all([sb.from('paint_artworks').select('image_path,title').eq('user_id',me).order('created_at',{ascending:false}).limit(12),
        sb.from('photo_artworks').select('image_path').eq('user_id',me).eq('status','done').order('created_at',{ascending:false}).limit(12),
        sb.from('portrait_artworks').select('image_path').eq('user_id',me).eq('status','done').order('created_at',{ascending:false}).limit(12)]);
      mine=[...(p.data||[]),...(f.data||[]),...(q.data||[])].filter(x=>x.image_path);}catch(e){}
    sheet('Publish artwork',(body,close)=>{
      let src=null,cat='Art';const prev=h('div',{class:'ap-prev'}),title=h('input',{type:'text',maxlength:'80',placeholder:'Title (optional)'}),cap=h('textarea',{rows:'2',maxlength:'500',placeholder:'Say something about it (optional)'});
      const setPrev=()=>{prev.replaceChildren(src?h('img',{src:src.url,alt:'Preview'}):h('span',{class:'f-hint'},'Pick one of your paintings below'));};setPrev();
      const grid=mine.length?h('div',{class:'ap-grid'},mine.map(x=>h('button',{type:'button',onclick:()=>{src={copy:x.image_path,url:img(x.image_path)};setPrev();}},h('img',{src:img(x.image_path),alt:'',loading:'lazy'})))):null;
      const chips=h('div',{class:'chips'}),dc=()=>chips.replaceChildren(...CATS.map(k=>h('button',{type:'button',class:'chip'+(k===cat?' on':''),onclick:()=>{cat=k;dc();}},k)));dc();
      const err=h('p',{class:'f-hint',style:{color:'#b3261e',minHeight:'18px'}}),go1=h('button',{class:'btn primary block',type:'button'},'Publish');
      go1.onclick=()=>guard(go1,async()=>{err.textContent='';try{if(!src)throw new Error('Pick a painting first');let path=src.path;
        if(src.copy){const b=await (await fetch(src.url)).blob();path=await uploadFile('room-images',b,(b.type.split('/')[1]||'jpg').replace('jpeg','jpg'),b.type||'image/jpeg');}
        const id=await rpc('art_publish',{p_image:path,p_title:title.value,p_caption:cap.value,p_category:cat});close();toast('Published','ok');go('#/art/'+id);}catch(e){err.textContent=friendlyError(e);}});
      body.append(prev,grid?h('div',null,h('div',{class:'f-label',style:{margin:'12px 0 6px'}},'Your paintings and artworks'),grid):h('p',{class:'f-hint',style:{margin:'10px 0'}},'You have no paintings yet. Paint one in the Paint studio (or turn a photo into art), then come back to publish it.'),field('Title',title),field('Caption',cap),h('div',{class:'f-label',style:{margin:'4px 0 6px'}},'Category'),chips,err,go1);
    });
  }
  async function items(filter,cat,limit,offset){return rpc('feed_items',{p_filter:filter||'all',p_category:cat||null,p_limit:limit||6,p_offset:offset||0});}
  /* the person's own published content, for the Profile page: lists, artwork and discussions */
  function mine(){
    const box=h('div',{class:'pub'}),tabs=h('div',{class:'seg'}),body=h('div',{class:'pub-body'});
    let D=null,tab='lists';
    const tile=(it,to)=>{const c=img(it.cover||it.image),hue=[...String(it.title||'x')].reduce((a,x)=>a+x.charCodeAt(0),0)%360;
      return h('button',{class:'pub-t',onclick:()=>go(to)},h('span',{class:'pub-i',style:{background:c?'#000 center/cover no-repeat url("'+c+'")':'linear-gradient(145deg,hsl('+hue+' 60% 40%),hsl('+(hue+60)+' 60% 28%))'}}),h('b',null,it.title||'Untitled'),h('i',null,'\u2665 '+cnt(it.likes)+' \u00b7 '+cnt(it.comments||it.replies||0)+' comments'));};
    const draw=()=>{
      tabs.replaceChildren(...[['lists','Lists'],['art','Artwork'],['topics','Discussions'],['saved','Saved']].map(([k,l])=>h('button',{class:tab===k?'on':'',onclick:()=>{tab=k;draw();}},l+(D?' '+(D[k]||[]).length:''))));
      if(!D){body.replaceChildren(spinner());return;}
      const xs=D[tab]||[];
      const add=tab==='saved'?null:tab==='lists'?h('button',{class:'btn small coral',onclick:()=>listForm()},'Create a list'):tab==='art'?h('button',{class:'btn small coral',onclick:()=>artForm()},'Publish artwork'):h('button',{class:'btn small coral',onclick:()=>OWForum.newTopic(null)},'Start a discussion');
      body.replaceChildren(xs.length?h('div',{class:'pub-grid'},xs.map(x=>tile(x,tab==='saved'?(x.kind==='list'?'#/list/':'#/art/')+x.id:tab==='lists'?'#/list/'+x.id:tab==='art'?'#/art/'+x.id:'#/topic/'+x.id))):h('p',{class:'f-hint',style:{margin:'4px 0 10px'}},tab==='saved'?'Nothing saved yet. Tap the star on a list or artwork to keep it here.':tab==='lists'?'No lists published yet.':tab==='art'?'No artwork published yet.':'No discussions started yet.'),add);};
    box.append(h('h2',{class:'sec',style:{margin:'18px 0 8px'}},'Published'),tabs,body);draw();
    (async()=>{try{const r=await rpc('my_published');D={lists:r.lists||[],art:r.art||[],topics:[],saved:[]};try{D.saved=(await rpc('feed_items',{p_filter:'saved',p_limit:40,p_offset:0}))||[];}catch(e){}
      try{const t=await rpc('forum_user_topics',{p_user:Auth.user.id,p_limit:40});D.topics=(t&&t.topics||[]).map(x=>({id:x.id,title:x.title,likes:0,comments:x.replies||x.reply_count||0}));}catch(e){}}catch(e){D={lists:[],art:[],topics:[],saved:[]};}
      if(box.isConnected)draw();})();
    return box;
  }
  return{post,listView,artView,listForm,artForm,items,commentsSheet,mine};
})();
