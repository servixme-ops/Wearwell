/* ---------- Admin: Art Arena. Every call is an admin-only database function. ---------- */
const ARENA_REFS=[['','No reference picture'],['sunset','Palm sunset'],['flowers','Flower vase'],['mountains','Mountain lake'],['city','City at night'],['abstract','Colour circles'],['cat','Sleepy cat'],['sunflower','Sunflower'],['fish','Goldfish bowl'],['house','Cosy house'],['rocket','Rocket in space'],['moonsea','Moonlit sea'],['dunes','Desert dunes'],['fluid','Fluid colour'],['monstera','Monstera leaves'],['deco','Art-deco sunrise'],['vinyl','Vinyl night'],['pines','Misty pines'],['neonrain','Neon rain street'],['bridge','Lagoon bridge dusk'],['aelephant','Elephant at sunset'],['afox','Fox under the moon'],['astag','Stag and moon'],['alion','Lion mane'],['aflamingo','Flamingo'],['awhale','Whale tail']];
const aNaira=k=>'₦'+Math.round((k||0)/100).toLocaleString('en-NG');
const toLocalInput=iso=>{const d=new Date(iso),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());};
const rpcOk=async(name,args,msg)=>{const r=await sb.rpc(name,args);if(r.error){toast(r.error.message,'err');return null;}if(msg)toast(msg,'ok');return r;};

/* wall editor: a flat picture of the judges' wall. Drag posters, set size and frame colour, then Save. */
function wallEditor(list,done){
  const W=16,H=8,auto=(i,n)=>{const cols=Math.min(n,4),row=Math.floor(i/cols),inRow=Math.min(cols,n-row*cols),col=i%cols;return{px:(col+.5)/inRow,py:n>cols?(row?.3:.65):.5};};
  const items=list.map((s,i)=>{const a=auto(i,list.length);return{id:s.id,name:s.name,url:s.image_path?publicUrl('room-images',s.image_path):null,px:s.px==null?a.px:s.px,py:s.py==null?a.py:s.py,wm:s.wm||3,frame:s.frame||'#d4af37',aspect:s.aspect||1.3,dirty:s.px==null};});
  let sel=0;
  const wall=h('div',{style:{position:'relative',width:'100%',aspectRatio:'2/1',background:'linear-gradient(135deg,#0a1a4a,#050c26)',border:'4px solid #d4af37',borderRadius:'6px',overflow:'hidden',touchAction:'none'}});
  const ctl=h('div',{style:{display:'grid',gap:'8px',marginTop:'10px'}});
  const els=items.map((it,i)=>{
    const e=h('div',{style:{position:'absolute',boxSizing:'border-box',cursor:'grab',background:it.url?'#15204a url('+it.url+') center/cover':'#15204a',color:'#fff',font:'700 11px Georgia,serif',display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center'}},it.url?null:it.name);
    e.onpointerdown=ev=>{sel=i;ev.preventDefault();e.setPointerCapture(ev.pointerId);const r=wall.getBoundingClientRect();
      const mv=m=>{it.px=Math.max(.03,Math.min(.97,(m.clientX-r.left)/r.width));it.py=Math.max(.03,Math.min(.97,1-(m.clientY-r.top)/r.height));it.dirty=true;place();};
      const up=()=>{e.removeEventListener('pointermove',mv);e.removeEventListener('pointerup',up);e.removeEventListener('pointercancel',up);};
      e.addEventListener('pointermove',mv);e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);place();controls();};
    wall.append(e);return e;});
  function place(){items.forEach((it,i)=>{const e=els[i],w=it.wm/W*100;e.style.width=w+'%';e.style.aspectRatio=String(it.aspect);e.style.left=(it.px*100)+'%';e.style.top=((1-it.py)*100)+'%';e.style.transform='translate(-50%,-50%)';e.style.border=Math.max(3,w*.18)+'px solid '+it.frame;e.style.outline=i===sel?'2px dashed #fff':'none';e.style.zIndex=i===sel?'2':'1';});}
  const sw=['#d4af37','#c0c0c0','#111111','#ffffff','#8b1a1a','#1e4fd8','#0f7a4f','#7a2fb5','#e0701f'];
  function controls(){
    const it=items[sel];if(!it){ctl.replaceChildren();return;}
    const size=h('input',{type:'range',min:'1',max:'8',step:'.1',value:String(it.wm),oninput:()=>{it.wm=+size.value;it.dirty=true;place();}});
    const col=h('input',{type:'color',value:it.frame,oninput:()=>{it.frame=col.value;it.dirty=true;place();}});
    ctl.replaceChildren(h('b',null,it.name+' ('+(sel+1)+' of '+items.length+')'),h('label',null,'Size ',size),
      h('div',{style:{display:'flex',gap:'6px',alignItems:'center',flexWrap:'wrap'}},'Frame ',col,...sw.map(c=>h('button',{style:{width:'26px',height:'26px',borderRadius:'50%',background:c,border:'2px solid #888',padding:0},'aria-label':'Frame '+c,onclick:()=>{it.frame=c;it.dirty=true;col.value=c;place();}}))));
  }
  const save=h('button',{class:'btn primary',onclick:async()=>{
    save.disabled=true;let ok=true;
    for(const it of items){if(!it.dirty)continue;const r=await sb.rpc('arena_admin_sponsor',{p:{id:it.id,px:it.px,py:it.py,wm:it.wm,frame:it.frame}});if(r.error){toast(r.error.message,'err');ok=false;break;}}
    save.disabled=false;if(ok){toast('Wall saved','ok');ov.remove();done();}}},'Save');
  const ov=h('div',{style:{position:'fixed',inset:'0',zIndex:'200',background:'rgba(0,0,0,.6)',display:'flex',alignItems:'center',justifyContent:'center',padding:'12px'}},
    h('div',{style:{background:'#fff',borderRadius:'10px',padding:'14px',width:'min(900px,100%)',maxHeight:'100%',overflow:'auto'}},
      h('h3',{style:{margin:'0 0 4px'}},'Arrange the judges wall'),h('p',{class:'muted',style:{margin:'0 0 8px'}},'This is the wall behind the judges, as the audience sees it. Drag a poster to move it. Tap one to change its size and frame colour.'),
      wall,ctl,h('div',{style:{display:'flex',gap:'8px',marginTop:'12px'}},save,h('button',{class:'btn',onclick:()=>ov.remove()},'Cancel'))));
  document.body.appendChild(ov);place();controls();
}

async function arena(main,openId){
  const box=sect(main,'Art Arena');
  const top=h('div',{class:'row',style:{gap:'8px',marginBottom:'12px'}});box.append(top);
  const body=h('div');box.append(body);
  async function list(){
    body.replaceChildren(h('p',{class:'muted'},'Loading…'));
    const r=await sb.rpc('arena_admin_list');if(r.error){body.replaceChildren(h('p',{class:'err-t'},r.error.message));return;}
    top.replaceChildren(h('button',{class:'btn primary',onclick:create},'New tournament'));
    body.replaceChildren(r.data.length?h('table',null,h('thead',null,h('tr',null,...['Title','Starts','Status','Phase','Fee','Painters',''].map(x=>h('th',null,x)))),
      h('tbody',null,...r.data.map(t=>h('tr',null,h('td',null,t.title),h('td',null,new Date(t.starts_at).toLocaleString('en-NG')),h('td',null,t.status),h('td',null,t.phase),h('td',null,aNaira(t.fee)),h('td',null,String(t.entrants)),h('td',null,h('button',{class:'btn small',onclick:()=>detail(t.id)},'Open')))))):h('p',{class:'muted'},'No tournaments yet.'));
  }
  async function create(){
    const start=new Date(Date.now()+86400000);start.setMinutes(0,0,0);
    const id=await rpcOk('arena_admin_save',{p:{title:'New Art Arena tournament',starts_at:start.toISOString(),entry_fee_kobo:500000,status:'draft',rules:'Original work only. Paint within the 70-minute painting window.',prizes:{gold:'',silver:'',bronze:''}}},'Created as a draft');
    if(id)detail(id.data);
  }
  async function detail(id){
    const r=await sb.rpc('arena_admin_detail',{p_t:id});if(r.error){toast(r.error.message,'err');return;}
    const D=r.data,T=D.tournament;
    const inp=(v,ph,type)=>h('input',{value:v==null?'':v,placeholder:ph||'',type:type||'text',style:{width:'100%'}});
    const f={title:inp(T.title),start:inp(toLocalInput(T.starts_at),'','datetime-local'),fee:inp(Math.round(T.entry_fee_kobo/100),'','number'),theme:inp(T.theme,'Theme (shown after the opening)'),presenter:inp(T.presenter,'Presented by (shown on the sponsor wall)'),
      gold:inp((T.prizes||{}).gold,'Gold prize'),silver:inp((T.prizes||{}).silver,'Silver prize'),bronze:inp((T.prizes||{}).bronze,'Bronze prize')};
    const rules=h('textarea',{rows:4,style:{width:'100%'}},T.rules||'');
    const status=h('select',null,...['draft','open','cancelled','done'].map(s=>h('option',{value:s,selected:T.status===s},s)));
    const saveB=h('button',{class:'btn primary',onclick:async()=>{
      saveB.disabled=true;const x=await rpcOk('arena_admin_save',{p:{id,title:f.title.value,starts_at:new Date(f.start.value).toISOString(),entry_fee_kobo:Math.round((+f.fee.value||0)*100),status:status.value,theme:f.theme.value,presenter:f.presenter.value,rules:rules.value,prizes:{gold:f.gold.value,silver:f.silver.value,bronze:f.bronze.value}}},'Saved');saveB.disabled=false;if(x)detail(id);}},'Save details');
    const row=(l,el)=>h('label',{style:{display:'block',marginBottom:'8px'}},h('span',{class:'muted',style:{display:'block',fontSize:'12px'}},l),el);
    const sec=(t,...c)=>h('section',{style:{border:'1px solid #ddd',borderRadius:'10px',padding:'12px',margin:'0 0 14px'}},h('h3',{style:{margin:'0 0 8px'}},t),...c);

    /* divisions with reference artwork */
    const divs=D.divisions.map(d=>{const nm=inp(d.name),bl=inp(d.blurb,'Short description'),act=h('input',{type:'checkbox',checked:d.active}),
      rf=h('select',null,...(()=>{const o=ARENA_REFS.slice();if(d.ref&&/^img:/.test(d.ref))o.push([d.ref,'Uploaded picture']);return o.map(([k,l])=>h('option',{value:k?(/^img:/.test(k)?k:'ref:'+k):'',selected:(d.ref||'')===(k?(/^img:/.test(k)?k:'ref:'+k):'')},l));})());
      const up=h('button',{class:'btn small',onclick:async()=>{const file=await pickFile('image/jpeg,image/png,image/webp');if(!file)return;const p=await prepareImage(file,{max:1600,quality:.85,maxMB:12});const path=await uploadFile('room-images',p.blob,'jpg','image/jpeg');const o=h('option',{value:'img:'+path,selected:true},'Uploaded picture');rf.append(o);toast('Picture added. Save the division.','ok');}},'Upload picture');
      const sv=h('button',{class:'btn small primary',onclick:async()=>{if(await rpcOk('arena_admin_div',{p_div:d.id,p:{name:nm.value,blurb:bl.value,active:act.checked,ref:rf.value}},'Division saved'))detail(id);}},'Save');
      return h('div',{style:{display:'grid',gap:'6px',padding:'8px 0',borderTop:'1px solid #eee'}},h('div',{class:'row',style:{gap:'8px'}},nm,h('label',null,act,' Active')),bl,h('div',{class:'row',style:{gap:'8px'}},rf,up,sv));});

    /* judges: exactly four, each linked to an OpenWalls account by username */
    const jn=inp('','Judge display name'),jt=inp('','Title, e.g. Curator'),ju=inp('','OpenWalls username');
    const judges=D.judges.map(j=>h('div',{class:'row',style:{gap:'8px',padding:'6px 0',borderTop:'1px solid #eee',alignItems:'center'}},h('b',null,j.name),h('span',{class:'muted'},(j.title||'')+' · @'+(j.username||'unlinked')+' · '+j.scored+' scored'),h('span',{class:'sp'}),
      h('button',{class:'btn small',onclick:async()=>{if(!confirm('Remove this judge?'))return;if(await rpcOk('arena_admin_judge_del',{p_id:j.id},'Removed'))detail(id);}},'Remove')));
    const addJ=h('button',{class:'btn small primary',onclick:async()=>{if(!ju.value.trim()||!jn.value.trim()){toast('Name and username needed','err');return;}if(await rpcOk('arena_admin_add_judge',{p_t:id,p_username:ju.value.trim().replace(/^@/,''),p_name:jn.value.trim(),p_title:jt.value.trim()},'Judge added'))detail(id);}},'Add judge');

    /* sponsors: framed posters on the judges' wall */
    const sn=inp('','Poster name (e.g. the sponsor)');
    const imgAspect=blob=>new Promise(res=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{res(im.naturalWidth/im.naturalHeight||1.3);URL.revokeObjectURL(u);};im.onerror=()=>res(1.3);im.src=u;});
    const sUp=h('button',{class:'btn small primary',onclick:async()=>{
      const file=await pickFile('image/jpeg,image/png,image/webp');if(!file)return;
      sUp.disabled=true;sUp.textContent='Uploading…';
      try{const p=await prepareImage(file,{max:1600,quality:.9,maxMB:15});const path=await uploadFile('room-images',p.blob,'jpg','image/jpeg');const asp=await imgAspect(p.blob);
        const nm=sn.value.trim()||String(file.name||'Poster').replace(/\.[a-z0-9]+$/i,'').slice(0,40)||'Poster';
        if(await rpcOk('arena_admin_sponsor',{p:{tournament_id:id,name:nm,image_path:path,aspect:asp}},'Poster added')){detail(id);return;}
      }catch(e){toast(e.message||'Upload failed','err');}
      sUp.disabled=false;sUp.textContent='Upload a poster';}},'Upload a poster');
    const sponsors=D.sponsors.map(s=>h('div',{class:'row',style:{gap:'8px',padding:'6px 0',borderTop:'1px solid #eee',alignItems:'center'}},
      s.image_path?h('img',{src:publicUrl('room-images',s.image_path),style:{height:'44px',borderRadius:'4px',border:'3px solid '+(s.frame||'#d4af37')}}):null,h('b',null,s.name),h('span',{class:'muted'},s.active?'':'hidden'),h('span',{class:'sp'}),
      h('button',{class:'btn small',onclick:async()=>{if(await rpcOk('arena_admin_sponsor',{p:{id:s.id,active:!s.active}}))detail(id);}},s.active?'Hide':'Show'),
      h('button',{class:'btn small',onclick:async()=>{if(confirm('Delete this poster?')&&await rpcOk('arena_admin_sponsor_del',{p_id:s.id}))detail(id);}},'Delete')));
    const arrange=h('button',{class:'btn small',disabled:!D.sponsors.length,onclick:()=>wallEditor(D.sponsors.filter(x=>x.active),()=>detail(id))},'Arrange the wall');
    const addS=null;

    /* participants and payment */
    const ents=h('table',null,h('thead',null,h('tr',null,...['Painter','Division','Payment','Entered','Strokes','Avg (/100)',''].map(x=>h('th',null,x)))),
      h('tbody',null,...D.entries.map(e=>h('tr',null,h('td',null,e.name+(e.username?' @'+e.username:'')),h('td',null,e.division),h('td',null,e.status==='paid'?(T.entry_fee_kobo?'Paid '+aNaira(T.entry_fee_kobo):'Free'):'Refunded'),h('td',null,new Date(e.at).toLocaleString('en-NG')),h('td',null,String(e.strokes)),h('td',null,e.avg==null?'':String(e.avg)),
        h('td',null,e.status==='paid'?h('button',{class:'btn small',onclick:async()=>{if(confirm('Refund this entry to their wallet?')&&await rpcOk('arena_admin_refund_entry',{p_entry:e.id},'Refunded'))detail(id);}},'Refund'):null)))));

    /* results: every judge's locked scores, with audited corrections */
    const res=h('div',null,...D.entries.filter(e=>e.scores.length).map(e=>h('div',{style:{padding:'6px 0',borderTop:'1px solid #eee'}},h('b',null,e.name+' · '+e.division+' · avg '+(e.avg==null?'-':e.avg)),
      ...e.scores.map(s=>h('div',{class:'row',style:{gap:'8px',alignItems:'center'}},h('span',null,s.judge+': C'+s.c+' T'+s.th+' Te'+s.te+' P'+s.p+(s.locked?'':' (draft)')),h('span',{class:'sp'}),
        h('button',{class:'btn small',onclick:async()=>{
          const v=prompt('New scores for '+s.judge+' as creativity,theme,technique,presentation (each 0-25)',[s.c,s.th,s.te,s.p].join(','));if(!v)return;const n=v.split(',').map(x=>parseInt(x,10));if(n.length!==4||n.some(x=>isNaN(x)||x<0||x>25)){toast('Four numbers, 0 to 25','err');return;}
          const why=prompt('Reason for the correction (recorded)');if(!why||why.trim().length<5){toast('A reason is required','err');return;}
          if(await rpcOk('arena_admin_correct',{p_entry:e.id,p_judge:s.judge_id,p_c:n[0],p_th:n[1],p_te:n[2],p_p:n[3],p_reason:why.trim()},'Score corrected'))detail(id);}},'Correct'))))));
    const audit=D.audit.length?h('table',null,h('thead',null,h('tr',null,h('th',null,'When'),h('th',null,'Reason'),h('th',null,'Before'),h('th',null,'After'))),h('tbody',null,...D.audit.map(a=>h('tr',null,h('td',null,new Date(a.at).toLocaleString('en-NG')),h('td',null,a.reason),h('td',null,[a.old.creativity,a.old.theme,a.old.technique,a.old.presentation].join('/')),h('td',null,[a.new.creativity,a.new.theme,a.new.technique,a.new.presentation].join('/')))))):h('p',{class:'muted'},'No corrections.');

    const link=location.origin.replace(/\/admin.*/,'')+'/#/arena/'+id;
    body.replaceChildren(
      h('div',{class:'row',style:{gap:'8px',marginBottom:'10px'}},h('button',{class:'btn',onclick:list},'← All tournaments'),h('span',{class:'muted'},'Phase now: '+D.clock.phase+' · '+D.entries.filter(e=>e.status==='paid').length+' painters · link: '+link)),
      sec('Details',row('Title',f.title),row('Starts',f.start),row('Entry fee (₦, 0 for free)',f.fee),row('Status (set "open" to publish and allow entries)',status),row('Theme',f.theme),row('Presented by',f.presenter),row('Gold prize',f.gold),row('Silver prize',f.silver),row('Bronze prize',f.bronze),row('Rules',rules),saveB),
      sec('Divisions and reference artworks',h('p',{class:'muted',style:{margin:'0 0 6px'}},'A division with a reference picture shows it (with guide lines and numbers) to its painters once painting starts.'),...divs),
      sec('Judges ('+D.judges.length+' of 4)',...judges,D.judges.length<4?h('div',{style:{display:'grid',gap:'6px',marginTop:'8px'}},jn,jt,ju,addJ):h('p',{class:'muted'},'Four judges added.')),
      sec('Sponsor posters on the judges wall',h('p',{class:'muted',style:{margin:'0 0 6px'}},'Upload as many posters as you like. Each hangs in a coloured frame behind the judges. Use Arrange the wall to drag, resize and colour them.'),...sponsors,h('div',{style:{display:'grid',gap:'6px',marginTop:'8px'}},sn,sUp,arrange)),
      sec('Participants and payments',D.entries.length?ents:h('p',{class:'muted'},'Nobody has entered yet.')),
      sec('Results and corrections',D.entries.some(e=>e.scores.length)?res:h('p',{class:'muted'},'No scores yet.'),h('h4',{style:{margin:'10px 0 4px'}},'Correction audit trail'),audit),
      sec('Danger zone',h('div',{class:'row',style:{gap:'8px'}},
        h('button',{class:'btn',onclick:async()=>{if(!confirm('Cancel this tournament and refund every paid entry to wallets?'))return;const x=await rpcOk('arena_admin_cancel',{p_t:id});if(x){toast(x.data+' entries refunded','ok');detail(id);}}},'Cancel and refund all'),
        h('button',{class:'btn',onclick:async()=>{if(confirm('Delete this tournament for good?')&&await rpcOk('arena_admin_delete',{p_t:id},'Deleted'))list();}},'Delete'))));
  }
  if(openId)detail(openId);else list();
}
