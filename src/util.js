/* ---------- Shared helpers for apps ---------- */
const errMsg=e=>friendlyError(e);
async function guard(btn,fn){
  if(btn){if(btn.disabled)return;btn.disabled=true;}
  try{return await fn();}catch(e){console.error(e);toast(errMsg(e),'err');}finally{if(btn)btn.disabled=false;}
}
function download(blob,name){const u=URL.createObjectURL(blob);const a=h('a',{href:u,download:name});document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}
function openExternal(url){const u=safeUrl(url);if(!u){toast('That link is not valid.','err');return;}window.open(u,'_blank','noopener,noreferrer');}
const toggleEl=(on,cb,label)=>{const b=h('button',{class:'switch',role:'switch','aria-checked':String(!!on),'aria-label':label||'Toggle',onclick:()=>{const v=b.getAttribute('aria-checked')!=='true';b.setAttribute('aria-checked',String(v));cb(v);}});return b;};
const AV_COL=['#f4a07a','#e6c653','#6fd1b5','#f08ca0','#e9967a','#c9c24a','#58c3b0','#f2b27a'];
/* the default picture: one of the little coloured people from the auction hall audience, picked from the name */
const audienceAvatar=nm=>{let k=0;const t=String(nm||'x');for(let i=0;i<t.length;i++)k=(k*31+t.charCodeAt(i))>>>0;const c=AV_COL[k%AV_COL.length],ty=Math.floor(k/8)%5;
  const f=[ '', '<circle cx="21" cy="21" r="6"/><circle cx="43" cy="21" r="6"/>','<path d="M17 28L19 10L30 20ZM47 28L45 10L34 20Z"/>','<rect x="22" y="10" width="20" height="12"/><rect x="16" y="20" width="32" height="5"/>','<circle cx="32" cy="15" r="7"/>'][ty];
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#34121f"/><g fill="'+c+'"><path d="M12 70V42A20 20 0 0 1 52 42V70Z"/>'+f+'</g></svg>';
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';};
const avatarEl=(p,cls)=>{const url=null;/* everyone uses the coloured audience person */const nm=(p&&(p.username||p.display_name))||'';return h('span',{class:'avatar '+(cls||''),style:{backgroundImage:url?`url("${url}")`:audienceAvatar(nm),backgroundSize:'cover',backgroundPosition:'center'},'aria-hidden':'true'});};
const dataUrlBlob=async u=>(await fetch(u)).blob();
function imgFromSrc(src){return new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=()=>rej(new Error('Image failed to load'));i.src=src;});}
const slugify=s=>String(s||'').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,24);
