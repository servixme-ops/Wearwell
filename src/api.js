/* ---------- API: Supabase client, auth, local storage, media helpers ---------- */
let sb=null;
/* Durable session storage: mirrors to a second key and a cookie so a cleared/blocked store doesn't log people out. */
const DurableStore={
  getItem(k){return DurableStore.get(k);},setItem(k,v){return DurableStore.set(k,v);},removeItem(k){return DurableStore.remove(k);},
  get(k){try{const v=localStorage.getItem(k);if(v)return v;}catch(e){}
    try{const b=localStorage.getItem(k+'.bak');if(b)return b;}catch(e){}
    try{const m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)'));if(m)return decodeURIComponent(m[1]);}catch(e){}
    return DurableStore._mem[k]||null;},
  set(k,v){DurableStore._mem[k]=v;try{localStorage.setItem(k,v);localStorage.setItem(k+'.bak',v);}catch(e){}
    try{const s=JSON.parse(v);const small=JSON.stringify({access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at,expires_in:s.expires_in,token_type:s.token_type,user:{id:s.user&&s.user.id,email:s.user&&s.user.email}});
      if(small.length<3800)document.cookie=k+'='+encodeURIComponent(small)+'; max-age=31536000; path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');}catch(e){}},
  remove(k){delete DurableStore._mem[k];try{localStorage.removeItem(k);localStorage.removeItem(k+'.bak');}catch(e){}try{document.cookie=k+'=; max-age=0; path=/';}catch(e){}},
  _mem:{}
};
try{if(window.supabase&&window.supabase.createClient)sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'lukks-auth',storage:DurableStore},global:{fetch:(u,o)=>{const c=new AbortController();const t=setTimeout(()=>c.abort(),/\/(auth|storage)\/v1\//.test(String(u))?90000:20000);const sg=o&&o.signal;if(sg){if(sg.aborted)c.abort();else sg.addEventListener('abort',()=>c.abort());}return fetch(u,Object.assign({},o,{signal:c.signal})).finally(()=>clearTimeout(t));}}});}catch(e){console.warn('Supabase unavailable',e);}

const Local={
  get(k,d){try{const v=localStorage.getItem('lukks_'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},
  set(k,v){try{localStorage.setItem('lukks_'+k,JSON.stringify(v));}catch(e){}},
  del(k){try{localStorage.removeItem('lukks_'+k);}catch(e){}}
};

/* IndexedDB for guest wallpapers (too large for localStorage) */
const Media={
  _db:null,
  open(){
    if(this._db)return this._db;
    this._db=new Promise((res,rej)=>{try{const r=indexedDB.open('lukks',1);r.onupgradeneeded=()=>r.result.createObjectStore('media');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}});
    return this._db;
  },
  async put(k,blob){try{const db=await this.open();return await new Promise((res,rej)=>{const t=db.transaction('media','readwrite');t.objectStore('media').put(blob,k);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error);});}catch(e){return false;}},
  async get(k){try{const db=await this.open();return await new Promise((res)=>{const q=db.transaction('media').objectStore('media').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null);});}catch(e){return null;}},
  async del(k){try{const db=await this.open();return await new Promise((res)=>{const t=db.transaction('media','readwrite');t.objectStore('media').delete(k);t.oncomplete=()=>res(true);t.onerror=()=>res(false);});}catch(e){return false;}}
};

/* ---------- Auth ---------- */
const Auth={
  user:null,profile:null,settings:null,isAdmin:false,ready:false,_ls:[],
  on(fn){this._ls.push(fn);return()=>{this._ls=this._ls.filter(f=>f!==fn);};},
  emit(ev){this._ls.forEach(f=>{try{f(ev);}catch(e){console.error(e);}});},
  get signedIn(){return !!this.user;},
  get guest(){return !!(this.user&&this.user.is_anonymous);},
  async init(){
    if(!sb){this.ready=true;return;}
    try{
      let data=(await sb.auth.getSession()).data;
      if(!data||!data.session){await new Promise(r=>setTimeout(r,400));data=(await sb.auth.getSession()).data;}
      if(data&&data.session){this.user=data.session.user;try{await this._load(data.session.user);}catch(e){console.warn(e);}}
    }catch(e){console.warn(e);}
    this.ready=true;
    sb.auth.onAuthStateChange((ev,session)=>{
      if(ev==='INITIAL_SESSION')return;
      if(ev==='PASSWORD_RECOVERY'){this.recovery=true;setTimeout(()=>this.emit('recovery'),50);}
      // Never call Supabase inside this callback (it deadlocks the client): defer to the next tick.
      setTimeout(async()=>{
        try{
          if(session&&session.user){
            if(this.user&&this.user.id===session.user.id&&ev!=='USER_UPDATED'){this.user=session.user;return;}
            const was=this.user&&this.user.id;await this._load(session.user);await this._claimGuest(session.user);if(was!==session.user.id)this.emit('signin');else this.emit('refresh');
          }else if(ev==='SIGNED_OUT'){this.user=null;this.profile=null;this.settings=null;this.isAdmin=false;this.emit('signout');}
        }catch(e){console.warn(e);}
      },0);
    });
  },
  async _load(user){
    this.user=user;
    /* a slow or missing network must never look like a different, empty account */
    const T=(q)=>Promise.race([Promise.resolve(q).catch(e=>({data:null,error:e||{message:'failed'}})),new Promise(r=>setTimeout(()=>r({data:null,error:{message:'timeout'}}),7000))]);
    const [p,s,a]=await Promise.all([
      T(sb.from('profiles').select('*').eq('id',user.id).maybeSingle()),
      T(sb.from('user_settings').select('*').eq('user_id',user.id).maybeSingle()),
      T(sb.rpc('am_i_admin'))
    ]);
    this.loadFailed=!!p.error;
    if(p.data)this.profile=p.data;else if(!p.error)this.profile=null;
    if(s.data||!s.error)this.settings=s.data||null;
    if(!a.error)this.isAdmin=a.data===true;
    if(this.loadFailed)this._retryLoad(); else this._retrying=false;
  },
  _retryLoad(){
    if(this._retrying)return;this._retrying=true;let n=0;
    const go=async()=>{
      if(!this._retrying||!this.user)return;n++;
      try{await this._load(this.user);}catch(e){}
      if(!this.loadFailed){this._retrying=false;this.emit('refresh');this.emit('reconnected');return;}
      setTimeout(go,Math.min(8000,1500+n*1000));
    };
    setTimeout(go,1500);
  },
  async _stashGuest(){try{if(!this.guest||!sb)return;const r=await sb.auth.getSession();const x=r&&r.data&&r.data.session;if(x)localStorage.setItem('ow_guest_tok',JSON.stringify({a:x.access_token,r:x.refresh_token,u:x.user.id,t:Date.now()}));}catch(e){}},
  async _claimGuest(user){try{if(!user||user.is_anonymous)return;const raw=localStorage.getItem('ow_guest_tok');if(!raw)return;localStorage.removeItem('ow_guest_tok');const o=JSON.parse(raw);if(!o||o.u===user.id||Date.now()-o.t>30*864e5)return;await sb.functions.invoke('claim-guest',{body:{access_token:o.a,refresh_token:o.r}});}catch(e){}},
  async _adopt(user){const was=this.user&&this.user.id;await this._load(user);await this._claimGuest(user);if(was!==user.id)this.emit('signin');else this.emit('refresh');},
  async signUp(email,password,meta){
    if(!sb)return{error:{message:'The server is not reachable right now.'}};
    await this._stashGuest();
    const r=await sb.auth.signUp({email,password,options:{data:meta,emailRedirectTo:CFG.site}});
    if(!r.error&&r.data&&r.data.session)await this._adopt(r.data.session.user);
    const exists=!r.error&&r.data&&r.data.user&&Array.isArray(r.data.user.identities)&&r.data.user.identities.length===0;
    return{error:r.error,exists,needsConfirm:!r.error&&!exists&&r.data&&!r.data.session};
  },
  async signIn(email,password){
    if(!sb)return{error:{message:'The server is not reachable right now.'}};
    await this._stashGuest();
    const r=await sb.auth.signInWithPassword({email,password});
    if(!r.error&&r.data&&r.data.session)await this._adopt(r.data.session.user);
    return{error:r.error};
  },
  async signInGoogle(){
    if(!sb)return{error:{message:'The server is not reachable right now.'}};
    await this._stashGuest();
    const r=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:CFG.site}});
    return{error:r.error};
  },
  async signOut(){if(sb)await sb.auth.signOut();this.user=null;this.profile=null;this.settings=null;this.isAdmin=false;this.emit('signout');},
  async resetPassword(email){if(!sb)return{error:{message:'The server is not reachable right now.'}};const r=await sb.auth.resetPasswordForEmail(email,{redirectTo:CFG.site});return{error:r.error};},
  async refresh(){if(this.user)await this._load(this.user);this.emit('refresh');},
  async saveProfile(patch){
    if(!this.user)return{error:{message:'Sign in first.'}};
    const r=await sb.from('profiles').update(patch).eq('id',this.user.id).select().maybeSingle();
    if(!r.error&&r.data)this.profile=r.data;
    return{error:r.error,data:r.data};
  },
  async saveSettings(patch){
    if(!this.user)return{error:{message:'Sign in first.'}};
    const r=await sb.from('user_settings').upsert(Object.assign({user_id:this.user.id},patch)).select().maybeSingle();
    if(!r.error&&r.data)this.settings=r.data;
    return{error:r.error,data:r.data};
  }
};
const friendlyError=e=>{
  const m=(e&&e.message)||String(e||'Something went wrong.');
  if(/abort/i.test(m))return 'The connection was too slow. Please try again.';
  if(/duplicate key.*username|profiles_username_key/i.test(m))return 'That username is already taken.';
  if(/magazine_submissions_hash/i.test(m))return 'This photo has already been submitted.';
  if(/Invalid login/i.test(m))return 'Email or password is not right.';
  if(/already registered/i.test(m))return 'That email already has an account. Try signing in.';
  if(/PLAN_LIMIT/.test(m))return 'Your plan has reached its painter limit.';
  if(/row-level security|permission denied/i.test(m))return 'You do not have permission to do that.';
  if(/Failed to fetch|NetworkError|network/i.test(m))return 'No connection. Check your internet and try again.';
  if(/Payload too large|exceeded the maximum/i.test(m))return 'That file is too large.';
  if(/mime type|not supported/i.test(m))return 'That file type is not allowed.';
  if(/Edge Function|functions\/v1|FunctionsFetchError|FunctionsHttpError|FunctionsRelayError/i.test(m))return 'Could not connect right now. Check your internet and try again.';
  if(/JWT|jwt|token.*expired|not authenticated/i.test(m))return 'Please sign in again.';
  if(/timeout|timed out|AbortError/i.test(m))return 'That took too long. Please try again.';
  if(/non-2xx|status code|500|502|503|504/i.test(m))return 'Something went wrong on our side. Please try again in a moment.';
  if(/TypeError|undefined|null|is not a function|cannot read/i.test(m))return 'Something went wrong. Please try again.';
  return m.replace(/^P0001:\s*/,'');
};

/* ---------- Images ---------- */
const IMG_TYPES=['image/jpeg','image/png','image/webp'];
async function prepareImage(file,{max=1600,quality=.85,keepAlpha=false,allowGif=false,maxMB=CFG.limits.imageMB,gifMB=CFG.limits.gifMB}={}){
  if(!file)throw new Error('No file selected.');
  const isGif=file.type==='image/gif';
  if(!IMG_TYPES.includes(file.type)&&!(allowGif&&isGif))throw new Error(allowGif?'Use a JPG, PNG, WebP or GIF image.':'Use a JPG, PNG or WebP image.');
  if(file.size>maxMB*1048576)throw new Error(`That file is over ${maxMB} MB.`);
  if(isGif){if(file.size>gifMB*1048576)throw new Error(`GIFs must be ${gifMB} MB or smaller.`);return{blob:file,type:'image/gif',ext:'gif'};}
  const bmp=await loadBitmap(file);
  const r=Math.min(1,max/Math.max(bmp.width,bmp.height));
  const w=Math.max(1,Math.round(bmp.width*r)),hh=Math.max(1,Math.round(bmp.height*r));
  const c=document.createElement('canvas');c.width=w;c.height=hh;
  const g=c.getContext('2d');
  if(keepAlpha&&file.type!=='image/jpeg'){
    g.drawImage(bmp,0,0,w,hh);let clear=false;
    try{const d=g.getImageData(0,0,w,hh).data;for(let i=3;i<d.length;i+=16)if(d[i]<250){clear=true;break;}}catch(e){}
    if(clear){const png=await new Promise(res=>c.toBlob(res,'image/png'));if(png&&png.size<3.8*1048576)return{blob:png,type:'image/png',ext:'png',width:w,height:hh,alpha:true};}
    g.clearRect(0,0,w,hh);
  }
  g.fillStyle='#fff';g.fillRect(0,0,w,hh);g.drawImage(bmp,0,0,w,hh);
  const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',quality));
  if(!blob)throw new Error('Could not process that image.');
  return{blob,type:'image/jpeg',ext:'jpg',width:w,height:hh};
}
async function loadBitmap(file){
  if('createImageBitmap' in window){try{return await createImageBitmap(file,{imageOrientation:'from-image'});}catch(e){}}
  return await new Promise((res,rej)=>{const u=URL.createObjectURL(file);const i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res(i);};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Could not read that image.'));};i.src=u;});
}
async function sha256(blob){
  const buf=await blob.arrayBuffer();
  const d=await crypto.subtle.digest('SHA-256',buf);
  return Array.from(new Uint8Array(d)).map(b=>b.toString(16).padStart(2,'0')).join('');
}
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16);});
async function uploadFile(bucket,blob,ext,type){
  if(!Auth.user)throw new Error('Sign in first.');
  const path=`${Auth.user.id}/${uuid()}.${ext}`;
  let r=await sb.storage.from(bucket).upload(path,blob,{contentType:type,cacheControl:'31536000',upsert:false});
  if(r.error&&/abort|network|fetch/i.test(String(r.error.message||r.error)))r=await sb.storage.from(bucket).upload(path,blob,{contentType:type,cacheControl:'31536000',upsert:true});
  if(r.error)throw r.error;
  return path;
}
const removeFile=async(bucket,path)=>{try{await sb.storage.from(bucket).remove([path]);}catch(e){}};
const publicUrl=(bucket,path)=>path&&sb?sb.storage.from(bucket).getPublicUrl(path).data.publicUrl:null;
const _signed={};
async function signedUrl(bucket,path,secs=3600){
  const k=bucket+'/'+path;if(_signed[k]&&_signed[k].exp>Date.now())return _signed[k].url;
  const r=await sb.storage.from(bucket).createSignedUrl(path,secs);
  if(r.error||!r.data)return null;_signed[k]={url:r.data.signedUrl,exp:Date.now()+secs*900};return r.data.signedUrl;
}
function pickFiles(accept){
  return new Promise(res=>{
    const i=h('input',{type:'file',accept,multiple:(typeof Auth!=='undefined'&&!!Auth.user),style:{display:'none'}});
    window.__picking=true;const done=()=>{setTimeout(()=>{window.__picking=false;},1500);};const guardT=setTimeout(()=>{window.__picking=false;},180000);
    i.addEventListener('change',()=>{clearTimeout(guardT);done();res(Array.from(i.files||[]));i.remove();});
    i.addEventListener('cancel',()=>{clearTimeout(guardT);done();res([]);i.remove();});
    document.body.appendChild(i);i.click();
  });
}
function pickFile(accept,capture){
  return new Promise(res=>{
    const i=h('input',{type:'file',accept,capture:capture||null,style:{display:'none'}});
    window.__picking=true;const done=()=>{setTimeout(()=>{window.__picking=false;},1500);};const guardT=setTimeout(()=>{window.__picking=false;},180000);
    i.addEventListener('change',()=>{clearTimeout(guardT);done();res(i.files&&i.files[0]||null);i.remove();});
    i.addEventListener('cancel',()=>{clearTimeout(guardT);done();res(null);i.remove();});
    document.body.appendChild(i);i.click();
  });
}

/* ---------- Link identification: which site is this link from? ---------- */
const LINK_SITES=[
  ['instagram','Instagram',/(^|\.)(instagram\.com|instagr\.am)$/,'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)'],
  ['tiktok','TikTok',/(^|\.)tiktok\.com$/,'linear-gradient(135deg,#111,#25f4ee 140%,#fe2c55)'],
  ['linktree','Linktree',/(^|\.)(linktr\.ee|linktree\.com)$/,'#43e660'],
  ['x','X',/(^|\.)(x\.com|twitter\.com)$/,'#111'],
  ['youtube','YouTube',/(^|\.)(youtube\.com|youtu\.be)$/,'#ff0033'],
  ['facebook','Facebook',/(^|\.)(facebook\.com|fb\.com|fb\.me|fb\.watch)$/,'#1877f2'],
  ['snapchat','Snapchat',/(^|\.)snapchat\.com$/,'#fffc00'],
  ['pinterest','Pinterest',/(^|\.)(pinterest\.[a-z.]+|pin\.it)$/,'#e60023'],
  ['threads','Threads',/(^|\.)threads\.(net|com)$/,'#111'],
  ['whatsapp','WhatsApp',/(^|\.)(whatsapp\.com|wa\.me)$/,'#25d366'],
  ['telegram','Telegram',/(^|\.)(t\.me|telegram\.me)$/,'#2aabee'],
  ['linkedin','LinkedIn',/(^|\.)linkedin\.com$/,'#0a66c2'],
  ['spotify','Spotify',/(^|\.)spotify\.com$/,'#1db954'],
  ['behance','Behance',/(^|\.)behance\.net$/,'#0057ff'],
  ['etsy','Etsy',/(^|\.)etsy\.com$/,'#f1641e'],
  ['shopify','Shop',/(^|\.)(myshopify\.com|shopify\.com)$/,'#5a863e']
];
function identifyLink(raw){
  let t=String(raw||'').trim();if(!t)return null;
  if(!/^https?:\/\//i.test(t)){if(/\s/.test(t)||!/\./.test(t))return null;t='https://'+t;}
  const url=(typeof safeUrl==='function'?safeUrl(t):t);if(!url)return null;
  let host='';try{host=new URL(url).hostname.replace(/^www\./,'').toLowerCase();}catch(e){return null;}
  const m=LINK_SITES.find(x=>x[2].test(host));
  return m?{url,host,key:m[0],name:m[1],bg:m[3],dark:m[0]==='snapchat'}:{url,host,key:'link',name:host,bg:'#6e6e73',dark:false};
}
/* small round "site" badge: a coloured chip with the site name, no external images */
function linkChip(info,opts){
  opts=opts||{};if(!info)return null;
  return h('span',{class:'lk-chip'+(opts.small?' small':''),style:{background:info.bg,color:info.dark?'#111':'#fff'},title:info.url},info.name);
}
/* ---------- Generated fashion art (placeholder photography) ---------- */
let _looksReady=false;
function ensureLooks(){if(_looksReady)return;[0,1,2].forEach(crateMags);_looksReady=true;}
const _art={};
function artImage(ref,w,hh){
  ensureLooks();
  const k=ref+'|'+(w||300);if(_art[k])return _art[k];
  const look=LOOKS[ref];if(!look)return null;
  const c=thumb(look,w||300,hh||Math.round((w||300)*1.33));
  return _art[k]=c.toDataURL('image/jpeg',.82);
}
const issueCover=(mi,ci,w)=>{ensureLooks();const m=crateMags(ci)[mi];return m?drawCover(m,w||240,Math.round((w||240)*1.32)).toDataURL('image/jpeg',.82):null;};

/* ---------- Saved looks (crate wardrobe) sync ---------- */
async function syncSavedLooks(){
  if(!Auth.user||!sb)return;
  try{
    const r=await sb.from('saved_looks').select('look_id,kind');
    if(r.error)return;
    const have={saved:new Set(),wardrobe:new Set()};
    (r.data||[]).forEach(x=>have[x.kind]&&have[x.kind].add(x.look_id));
    const add=[];
    ['saved','wardrobe'].forEach(kind=>{
      const loc=kind==='saved'?saved:wardrobe;
      loc.forEach(id=>{if(!have[kind].has(id))add.push({user_id:Auth.user.id,look_id:id,kind});});
      have[kind].forEach(id=>loc.add(id));
      store.set(kind,[...loc]);
    });
    if(add.length)await sb.from('saved_looks').upsert(add,{onConflict:'user_id,look_id,kind',ignoreDuplicates:true});
  }catch(e){console.warn('saved sync',e);}
}
async function pushSaved(kind,id,on){
  if(!Auth.user||!sb)return;
  try{
    if(on)await sb.from('saved_looks').upsert({user_id:Auth.user.id,look_id:id,kind},{onConflict:'user_id,look_id,kind',ignoreDuplicates:true});
    else await sb.from('saved_looks').delete().eq('user_id',Auth.user.id).eq('look_id',id).eq('kind',kind);
  }catch(e){}
}
