/* ---------- Admin: Art Arena. Every call is an admin-only database function. ---------- */
const ARENA_REFS=[['','No reference picture'],['sunset','Palm sunset'],['flowers','Flower vase'],['mountains','Mountain lake'],['city','City at night'],['abstract','Colour circles'],['cat','Sleepy cat'],['sunflower','Sunflower'],['fish','Goldfish bowl'],['house','Cosy house'],['rocket','Rocket in space'],['moonsea','Moonlit sea'],['dunes','Desert dunes'],['fluid','Fluid colour'],['monstera','Monstera leaves'],['deco','Art-deco sunrise'],['vinyl','Vinyl night'],['pines','Misty pines'],['neonrain','Neon rain street'],['bridge','Lagoon bridge dusk'],['aelephant','Elephant at sunset'],['afox','Fox under the moon'],['astag','Stag and moon'],['alion','Lion mane'],['aflamingo','Flamingo'],['awhale','Whale tail']];
const aNaira=k=>'₦'+Math.round((k||0)/100).toLocaleString('en-NG');
const toLocalInput=iso=>{const d=new Date(iso),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());};
const rpcOk=async(name,args,msg)=>{const r=await sb.rpc(name,args);if(r.error){toast(r.error.message,'err');return null;}if(msg)toast(msg,'ok');return r;};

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

    /* sponsors */
    const sn=inp('','Sponsor name');let spPath=null;
    const sUp=h('button',{class:'btn small',onclick:async()=>{const file=await pickFile('image/jpeg,image/png,image/webp');if(!file)return;const p=await prepareImage(file,{max:900,quality:.9,maxMB:12});spPath=await uploadFile('room-images',p.blob,'jpg','image/jpeg');sUp.textContent='Logo added';}},'Upload logo');
    const sponsors=D.sponsors.map(s=>h('div',{class:'row',style:{gap:'8px',padding:'6px 0',borderTop:'1px solid #eee',alignItems:'center'}},
      s.image_path?h('img',{src:publicUrl('room-images',s.image_path),style:{height:'36px',borderRadius:'4px'}}):null,h('b',null,s.name),h('span',{class:'muted'},'slot '+s.slot+(s.active?'':' · hidden')),h('span',{class:'sp'}),
      h('button',{class:'btn small',onclick:async()=>{if(await rpcOk('arena_admin_sponsor',{p:{id:s.id,slot:Math.max(0,s.slot-1)}}))detail(id);}},'Up'),
      h('button',{class:'btn small',onclick:async()=>{if(await rpcOk('arena_admin_sponsor',{p:{id:s.id,slot:s.slot+1}}))detail(id);}},'Down'),
      h('button',{class:'btn small',onclick:async()=>{if(await rpcOk('arena_admin_sponsor',{p:{id:s.id,active:!s.active}}))detail(id);}},s.active?'Hide':'Show'),
      h('button',{class:'btn small',onclick:async()=>{if(confirm('Delete sponsor?')&&await rpcOk('arena_admin_sponsor_del',{p_id:s.id}))detail(id);}},'Delete')));
    const addS=h('button',{class:'btn small primary',onclick:async()=>{if(!sn.value.trim()){toast('Sponsor name needed','err');return;}if(await rpcOk('arena_admin_sponsor',{p:{tournament_id:id,name:sn.value.trim(),image_path:spPath}},'Sponsor added'))detail(id);}},'Add sponsor');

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
      sec('Sponsors and backdrop',...sponsors,h('div',{style:{display:'grid',gap:'6px',marginTop:'8px'}},sn,sUp,addS)),
      sec('Participants and payments',D.entries.length?ents:h('p',{class:'muted'},'Nobody has entered yet.')),
      sec('Results and corrections',D.entries.some(e=>e.scores.length)?res:h('p',{class:'muted'},'No scores yet.'),h('h4',{style:{margin:'10px 0 4px'}},'Correction audit trail'),audit),
      sec('Danger zone',h('div',{class:'row',style:{gap:'8px'}},
        h('button',{class:'btn',onclick:async()=>{if(!confirm('Cancel this tournament and refund every paid entry to wallets?'))return;const x=await rpcOk('arena_admin_cancel',{p_t:id});if(x){toast(x.data+' entries refunded','ok');detail(id);}}},'Cancel and refund all'),
        h('button',{class:'btn',onclick:async()=>{if(confirm('Delete this tournament for good?')&&await rpcOk('arena_admin_delete',{p_t:id},'Deleted'))list();}},'Delete'))));
  }
  if(openId)detail(openId);else list();
}
