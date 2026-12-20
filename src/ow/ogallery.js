/* ---------- OWGal: the OpenWalls gallery, where everyone shares their drawings, paintings and paint splashes ---------- */
const OWGal=(()=>{
  const KEYS=[['heart','\u2764\uFE0F'],['fire','\u{1F525}'],['love','\u{1F60D}'],['clap','\u{1F44F}'],['laugh','\u{1F602}']],EM={};KEYS.forEach(k=>EM[k[0]]=k[1]);
  const KINDS=[['all','All'],['draw','Draw'],['paint','Paint'],['splash','Splash'],['pixel','Pixel']],KL={draw:'Draw',paint:'Paint',splash:'Splash',pixel:'Pixel art'};
  const src=p=>publicUrl('room-images',p),cnt=n=>{n=+n||0;return n>=1000?(n/1000).toFixed(n>=10000?0:1)+'k':String(n);};
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const signed=()=>!!(Auth.user&&!Auth.guest);
  async function ensureSession(){if(Auth.user)return true;try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);return true;}catch(e){return false;}}
  const linkOf=id=>location.origin+'/#/gallery/'+id;

  /* ===== add a picture to the gallery ===== */
  function post(o){
    sheet('Add to the gallery',(body,close)=>{
      const guest=!signed();let saved='';try{saved=localStorage.getItem('ow_og_name')||'';}catch(e){}
      const nameIn=guest?h('input',{class:'og-name',maxlength:'24',placeholder:'Your name (shown with your art)',value:saved,autocomplete:'nickname'}):null;
      const prev=h('img',{class:'og-prev',alt:'Your picture'}),cap=h('textarea',{maxlength:'140',rows:'2',placeholder:'Write a little about your art (optional)'}),n=h('small',{class:'og-n'},'0/140'),go1=h('button',{class:'btn coral block'},'Add to the gallery');
      let blob=null,url=null;
      (async()=>{try{blob=o.blob||await o.getBlob();if(!blob)throw 0;url=URL.createObjectURL(blob);prev.src=url;}catch(e){toast('Could not get your picture','err');close();}})();
      cap.oninput=()=>{n.textContent=cap.value.length+'/140';};
      go1.onclick=()=>guard(go1,async()=>{if(!blob)return;
        let nm='';if(guest){nm=nameIn.value.trim();if(nm.length<2){toast('Add a name to show with your art','err');nameIn.focus();return;}try{localStorage.setItem('ow_og_name',nm);}catch(e){}if(!(await ensureSession())){toast('Could not start. Check your connection.','err');return;}}
        const p=await Store.uploadPicture(new File([blob],'art.jpg',{type:blob.type||'image/jpeg'}));
        const id=await rpc('og_post',{p_kind:o.kind,p_caption:cap.value.trim(),p_path:p.path,p_author:guest?nm:null});
        if(url)URL.revokeObjectURL(url);
        body.replaceChildren(h('div',{class:'og-done'},h('div',{class:'og-tick'},'\u2713'),h('h3',null,'Added to the gallery'),h('p',{class:'f-hint'},'People can now react to it. The three most liked pieces are featured on the OpenWalls home page.'),
          h('button',{class:'btn coral block',onclick:()=>{close();setTimeout(()=>open({id}),150);}},'See it in the gallery'),h('button',{class:'btn block',style:{marginTop:'8px'},onclick:close},'Close')));
        try{if(o.done)o.done(id);}catch(e){}});
      body.append(h('div',{class:'og-pw'},prev),h('div',{class:'og-kind'},'Shared as: ',h('b',null,KL[o.kind]||'Art')),nameIn,cap,n,go1);
    });
  }

  /* ===== one picture, big ===== */
  function detail(it,list,onGone){
    const ov=h('div',{class:'og-det'});const close=()=>ov.remove();
    const rxBar=h('div',{class:'og-rx'});
    const paint=()=>{rxBar.replaceChildren(...KEYS.map(([k,e])=>{const c=(it.rx||{})[k]||0,b=h('button',{class:'og-r'+(it.mine===k?' on':''),'aria-label':k,onclick:async()=>{
        if(!await ensureSession()){toast('Could not react right now','err');return;}
        const prev={rx:Object.assign({},it.rx),mine:it.mine,likes:it.likes};
        const rx=it.rx=Object.assign({},it.rx);if(it.mine)rx[it.mine]=Math.max(0,(rx[it.mine]||0)-1);
        if(it.mine===k){it.mine=null;}else{it.mine=k;rx[k]=(rx[k]||0)+1;}
        it.likes=Object.values(rx).reduce((a,b)=>a+b,0);paint();if(it._card)it._card();
        try{await rpc('og_react',{p_post:it.id,p_key:k});}catch(e){Object.assign(it,prev);paint();if(it._card)it._card();toast(friendlyError?friendlyError(e):'Could not react','err');}}},h('span',null,e),h('i',null,c?cnt(c):''));return b;}));};
    paint();
    const who=h('button',{class:'og-who',onclick:()=>{if(it.username){close();document.querySelectorAll('.og-ov').forEach(x=>x.remove());go('#/@'+it.username);}}},avatarEl({avatar_url:it.avatar_url,display_name:it.display_name,username:it.username},'sm'),h('div',null,h('b',null,it.username?'@'+it.username:(it.author||it.display_name||'Someone')),h('small',null,KL[it.kind]+' \u00b7 '+new Date(it.created_at).toLocaleDateString())),h('span',{class:'og-visit'},it.username?'Visit wall \u203a':''));
    const mine=Auth.user&&Auth.user.id===it.user_id;
    const share=async()=>{const u=linkOf(it.id);try{if(navigator.share){await navigator.share({title:'OpenWalls gallery',text:it.caption||'Art on OpenWalls',url:u});return;}}catch(e){if(e&&e.name==='AbortError')return;}try{await navigator.clipboard.writeText(u);toast('Link copied','ok');}catch(e){toast(u);}};
    ov.append(h('div',{class:'og-dh'},h('button',{class:'rbtn','aria-label':'Close',onclick:close},icon('back')),h('span',{class:'grow'}),h('button',{class:'rbtn','aria-label':'Share',onclick:share},icon('share'))),
      h('div',{class:'og-big'},h('img',{src:src(it.image_path),alt:it.caption||'Art'})),
      h('div',{class:'og-info'},who,it.caption?h('p',{class:'og-cap'},it.caption):null,rxBar,
        h('div',{class:'og-more'},mine?h('button',{class:'dw-link',onclick:async()=>{if(!confirm('Remove this from the gallery?'))return;try{await rpc('og_delete',{p_id:it.id});close();onGone&&onGone(it);toast('Removed');}catch(e){toast('Could not remove','err');}}},'Remove'):h('button',{class:'dw-link',onclick:async()=>{if(!await ensureSession())return;try{await rpc('og_report',{p_post:it.id});toast('Thanks, we will look at it','ok');}catch(e){}}},'Report'))));
    document.body.append(ov);}

  /* ===== the gallery feed ===== */
  function feed(host,o){
    o=o||{};let kind=o.kind||'all',sort='top',off=0,done=false,busy=false,gen=0;
    const grid=h('div',{class:'og-grid'}),more=h('div',{class:'og-moreb'});
    const tabs=h('div',{class:'og-tabs'}),seg=h('div',{class:'og-seg'});
    const card=it=>{const rc=h('span',{class:'og-c'}),paintC=()=>{rc.textContent='\u2764\uFE0F '+cnt(it.likes);};paintC();it._card=paintC;
      const b=h('button',{class:'og-card',onclick:()=>detail(it,null,()=>b.remove())},h('div',{class:'og-im'},h('img',{src:src(it.image_path),loading:'lazy',alt:it.caption||'Art'}),h('em',null,KL[it.kind])),
        h('div',{class:'og-meta'},avatarEl({avatar_url:it.avatar_url,display_name:it.display_name,username:it.username},'xs'),h('span',{class:'og-u'},it.username?'@'+it.username:(it.author||'Someone')),rc),it.caption?h('p',null,it.caption):null);return b;};
    const mkTabs=()=>{tabs.replaceChildren(...KINDS.map(([k,l])=>h('button',{class:'chip'+(k===kind?' on':''),onclick:()=>{kind=k;mkTabs();reset();}},l)));
      seg.replaceChildren(...[['top','Top'],['new','New']].map(([k,l])=>h('button',{class:k===sort?'on':'',onclick:()=>{sort=k;mkTabs();reset();}},l)));};
    async function load(){if(busy||done)return;busy=true;const g=gen;more.replaceChildren(spinner());
      try{const rows=await rpc('og_list',{p_kind:kind,p_sort:sort,p_limit:24,p_off:off});if(g!==gen)return;off+=rows.length;if(rows.length<24)done=true;grid.append(...rows.map(card));
        more.replaceChildren(...(done?(grid.children.length?[]:[h('div',{class:'og-empty'},h('b',null,'Nothing here yet'),h('span',null,'Be the first to add your art. Finish a drawing, painting, splash wall or pixel art and tap Add to gallery.'))]):[h('button',{class:'btn',onclick:load},'Show more')]));}
      catch(e){if(g===gen)more.replaceChildren(h('button',{class:'btn',onclick:()=>{busy=false;load();}},'Try again'));}busy=false;}
    function reset(){gen++;off=0;done=false;busy=false;grid.replaceChildren();load();}
    host.append(tabs,seg,grid,more);mkTabs();load();
    if(o.id){rpc('og_list',{p_id:o.id,p_limit:1}).then(r=>{if(r&&r[0])detail(r[0]);else toast('That picture is not in the gallery any more');}).catch(()=>{});}}

  const head=(close)=>h('div',{class:'og-top'},h('button',{class:'rbtn','aria-label':'Back',onclick:close},icon('back')),h('div',null,h('b',null,'OpenWalls Gallery'),h('small',null,'Everyone\u2019s creativity')));
  /* a full page (deep links and the home page) */
  function view(id){const v=setView(true);v.classList.add('og-view');document.title='OpenWalls \u00b7 Gallery';const wrap=h('div',{class:'og-page'});v.append(wrap);
    wrap.append(head(()=>{if(history.length>1)history.back();else go(Auth.user&&!Auth.guest?'#/me':'#/');}));feed(wrap,{id});}
  /* on top of whatever you are doing (paint, draw, splash), so nothing is lost */
  function open(o){o=o||{};const ov=h('div',{class:'og-ov'}),wrap=h('div',{class:'og-page'});ov.append(wrap);
    const close=()=>ov.remove();wrap.append(head(close));if(o.post)wrap.append(h('button',{class:'btn coral block og-addb',onclick:()=>post(o.post)},'Add my art to the gallery'));feed(wrap,o);document.body.append(ov);}
  /* the three most liked, for the home page */
  async function featured(host,opt){opt=opt||{};
    try{const rows=await rpc('og_list',{p_kind:'all',p_sort:'top',p_limit:3,p_off:0,p_min:1});
      host.replaceChildren(rows.length?h('div',{class:'og-feat'},...rows.map((it,i)=>h('button',{class:'og-fc',onclick:()=>go('#/gallery/'+it.id)},h('div',{class:'og-fi'},h('img',{src:src(it.image_path),loading:'lazy',alt:it.caption||'Art'}),h('span',{class:'og-rk'},'#'+(i+1))),
        h('div',{class:'og-fm'},avatarEl({avatar_url:it.avatar_url,display_name:it.display_name,username:it.username},'xs'),h('span',null,it.username?'@'+it.username:(it.author||'Someone')),h('b',null,'\u2764\uFE0F '+cnt(it.likes)))))):h('span'));
      if(opt.after)opt.after(rows.length);}catch(e){}}
  return{view,open,post,featured};
})();
