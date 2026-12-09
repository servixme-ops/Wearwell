/* ---------- OWPortrait: Photo to portrait. A photo becomes a complete Afrocentric retro-pop portrait of the same person that can be downloaded.
   No 3D room and no studio. Paid from the wallet (or a free Premium picture); painted in the background by the portrait-art function. ---------- */
const OWPortrait=(()=>{
const naira=k=>'₦'+Math.round((k||0)/100).toLocaleString('en-NG');
const SAMPLE='assets/discover/portrait-sample.jpg';
async function price(){try{const r=await sb.rpc('portrait_price');return Number(r.data)||200000;}catch(e){return 200000;}}
async function freeCount(){try{const r=await sb.rpc('photo_art_free_count');return Number(r.data)||0;}catch(e){return 0;}}
async function walletBal(){try{const r=await sb.rpc('wallet_balance');return r&&r.data!=null?Number(r.data):null;}catch(e){return null;}}
function fileName(){return 'openwalls-portrait-'+new Date().toISOString().slice(0,10)+'.jpg';}
async function download(path,btn){
  const url=publicUrl('room-images',path);
  try{
    const r=await fetch(url);if(!r.ok)throw new Error('x');const b=await r.blob();
    const u=URL.createObjectURL(b),a=h('a',{href:u,download:fileName(),style:{display:'none'}});document.body.append(a);a.click();
    setTimeout(()=>{a.remove();URL.revokeObjectURL(u);},4000);toast('Saved to your downloads');
  }catch(e){window.open(url,'_blank');}
}
async function prepare(f,maxPx){
  const u=URL.createObjectURL(f);
  const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Could not open that picture. Try a JPG or PNG.'));i.src=u;});
  const m=Math.min(1,maxPx/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',.9));if(!blob)throw new Error('Could not prepare the picture.');return blob;
}
function open(){
  if(!Auth.user){authSheet('signin','Sign in to make your portrait');return;}
  let dead=false,pollT=null;
  sheet('Photo to portrait',(body,close)=>{
    const stop=()=>{dead=true;clearTimeout(pollT);};
    const origClose=close;
    const view=n=>body.replaceChildren(...n.filter(Boolean));
    const resultView=(path)=>view([h('div',{class:'pr-res'},h('img',{src:publicUrl('room-images',path),alt:'Your portrait'})),
      h('div',{class:'pr-acts'},h('button',{class:'btn primary pr-btn',onclick:e=>guard(e.currentTarget,()=>download(path))},'Download'),h('button',{class:'btn pr-btn',onclick:()=>intro()},'Make another'))]);
    const workingView=()=>view([h('div',{class:'pr-wait'},spinner('Painting your portrait…'),h('p',{class:'f-hint',style:{textAlign:'center'}},'This takes about a minute. You can close this and keep using OpenWalls. We will tell you when it is ready, and you will find it here under Your portraits.'))]);
    const poll=(job)=>{
      const tick=async()=>{if(dead)return;
        let q;try{q=await sb.from('portrait_artworks').select('status,image_path,error').eq('id',job).maybeSingle();}catch(e){pollT=setTimeout(tick,5000);return;}
        const r=q&&q.data;
        if(r&&r.status==='done'){resultView(r.image_path);return;}
        if(r&&r.status==='failed'){view([h('p',{class:'err-t',style:{textAlign:'center'}},r.error||'We could not make that portrait.'),h('p',{class:'f-hint',style:{textAlign:'center'}},'You were not charged.'),h('button',{class:'btn primary block',onclick:()=>intro()},'Try again')]);return;}
        pollT=setTimeout(tick,4000);};
      pollT=setTimeout(tick,5000);};
    async function start(f){
      workingView();
      try{
        const blob=await prepare(f,1024);
        let r;try{r=await sb.functions.invoke('portrait-art',{body:blob});}catch(e){r={error:e};}
        let d=r.data;if(r.error&&r.error.context&&r.error.context.json){try{d=await r.error.context.json();}catch(e){}}
        if(d&&d.payment_required){toast('Your wallet balance is too low. Top up first.','err');intro();try{OWPlans.walletSheet();}catch(e){}return;}
        if(d&&d.error)throw new Error(d.error);
        if(!d||!d.job)throw new Error('Could not start your portrait. Try again.');
        poll(d.job);
      }catch(e){toast(e.message||'Could not start your portrait.','err');intro();}
    }
    let choosing=false;
    async function choose(){
      if(choosing)return;choosing=true;
      try{
        const [p,fc]=await Promise.all([price(),freeCount()]);
        const msg=fc?'This one is free. It uses 1 of your '+fc+' free picture'+(fc>1?'s':'')+' that came with your Premium Session.':'The fee is '+naira(p)+', taken from your wallet. If the portrait cannot be made, the money goes back to your wallet.';
        /* the person picks the photo, sees it, and confirms it together with the fee in one box */
        const f=await pickPhoto({title:'Use this photo?',text:msg,ok:fc?'Make my portrait':'Pay '+naira(p)});
        if(!f)return;
        closeDialogs();
        await start(f);
      }finally{choosing=false;}
    }
    async function intro(){
      const list=h('div',{class:'pr-list'});
      view([h('div',{class:'pr-hero'},h('img',{src:SAMPLE,alt:'A portrait in Afrocentric retro-pop style'})),
        h('p',{class:'pr-lead'},'Your own face, painted complete in Afrocentric Retro-Pop style. Download it and keep it.'),
        h('p',{class:'f-hint',style:{margin:'0 0 12px'}},'Use a clear photo of one person facing the camera, in good light.'),
        h('button',{class:'btn primary block pr-btn',onclick:()=>choose()},'Choose a photo'),
        h('div',{class:'f-label',style:{margin:'18px 0 8px'}},'Your portraits'),list]);
      try{
        const q=await sb.from('portrait_artworks').select('id,status,image_path,created_at').eq('user_id',Auth.user.id).in('status',['working','done']).order('created_at',{ascending:false}).limit(8);
        const rows=(q&&q.data)||[];
        if(dead)return;
        list.replaceChildren(...(rows.length?rows.map(r=>r.status==='done'
          ?h('button',{class:'pr-th',onclick:()=>resultView(r.image_path),'aria-label':'Open portrait'},h('img',{src:publicUrl('room-images',r.image_path),alt:''}))
          :h('button',{class:'pr-th work',onclick:()=>{workingView();poll(r.id);}},spinner())):[h('p',{class:'f-hint'},'Nothing here yet.')]));
      }catch(e){}
    }
    intro();
    const sheetEl=body.closest('.sheet-ov');if(sheetEl){new MutationObserver(()=>{if(!document.body.contains(sheetEl))stop();}).observe(document.body,{childList:true,subtree:true});}
  });
}
function card(){
  return h('div',{class:'pr-card',role:'button',tabindex:'0',onclick:open,onkeydown:e=>{if(e.key==='Enter'||e.key===' ')open();}},
    h('img',{class:'pr-card-img',src:SAMPLE,alt:'A portrait in Afrocentric retro-pop style',loading:'lazy'}),
    h('div',{class:'pr-card-tx'},h('b',null,'Photo to portrait'),h('span',null,'Your own face, painted complete in Afrocentric Retro-Pop style. Download it.'),h('span',{class:'pr-card-go'},'Make my portrait')));
}
/* Me page: every finished portrait and studio photo artwork the person has made, to look at again and download */
function mine(which){
  if(!Auth.user){authSheet('signin','Sign in to see your pictures');return;}
  sheet(which==='portraits'?'My portraits':which==='photo'?'Photo artworks':'My portraits and photo artworks',(body)=>{
    body.append(spinner());
    const remove=async(table,id,path)=>{
      if(!(await confirmBox('Delete this picture?','It will be deleted for good. If a painting session uses it as its reference picture, that picture goes too.','Delete',true)))return;
      try{
        const r=await sb.from(table).delete().eq('id',id).eq('user_id',Auth.user.id);if(r.error)throw r.error;
        try{await sb.storage.from('room-images').remove([path]);}catch(e){}
        toast('Deleted','ok');list();
      }catch(e){toast(friendlyError(e),'err');}
    };
    const show=(table,r)=>body.replaceChildren(h('div',{class:'pr-res'},h('img',{src:publicUrl('room-images',r.image_path),alt:'Your picture'})),
      h('div',{class:'pr-acts'},h('button',{class:'btn primary pr-btn',onclick:e=>guard(e.currentTarget,()=>download(r.image_path))},'Download'),h('button',{class:'btn pr-btn',onclick:()=>list()},'Back')),
      h('button',{class:'btn danger block',style:{marginTop:'10px'},onclick:()=>remove(table,r.id,r.image_path)},'Delete'));
    const list=async()=>{
      let a=[],b=[];
      try{const [x,y]=await Promise.all([
        sb.from('portrait_artworks').select('id,image_path,created_at').eq('user_id',Auth.user.id).eq('status','done').order('created_at',{ascending:false}).limit(60),
        sb.from('photo_artworks').select('id,image_path,created_at').eq('user_id',Auth.user.id).eq('status','done').order('created_at',{ascending:false}).limit(60)]);
        a=which==='photo'?[]:((x&&x.data)||[]);b=which==='portraits'?[]:((y&&y.data)||[]);}
      catch(e){body.replaceChildren(empty('Could not load',friendlyError(e)));return;}
      const grid=(rows,table)=>h('div',{class:'pr-grid'},rows.map(r=>h('button',{class:'pr-th big',onclick:()=>show(table,r),'aria-label':'Open picture'},h('img',{src:publicUrl('room-images',r.image_path),alt:'',loading:'lazy'}))));
      if(!a.length&&!b.length){body.replaceChildren(empty('Nothing here yet',which==='photo'?'Photo artworks you make show up here.':'Portraits you make show up here.',h('button',{class:'btn primary',onclick:()=>{open();}},'Make a portrait')));return;}
      body.replaceChildren(...[a.length&&!which?h('div',{class:'f-label',style:{margin:'0 0 8px'}},'Portraits'):null,a.length?grid(a,'portrait_artworks'):null,
        b.length&&!which?h('div',{class:'f-label',style:{margin:'16px 0 8px'}},'Photo artworks'):null,b.length?grid(b,'photo_artworks'):null].filter(Boolean));
    };
    list();
  });
}
return{open,card,mine};
})();
