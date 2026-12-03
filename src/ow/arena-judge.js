/* ---------- OWArenaJudge: a judge's private dashboard. Entries are anonymous (numbered). Scores are never public. ----------
   OWArenaJudge.open({t:tournamentId, elapsed:()=>seconds}) */
const OWArenaJudge=(()=>{
const CR=[['creativity','Creativity'],['theme','Theme'],['technique','Technique'],['presentation','Presentation']];
const tot=s=>s?CR.reduce((a,[k])=>a+(+s[k]||0),0):0;

function open(o){
  let items=[],isOpen=false,theme='',cur=null,dead=false;
  const list=h('div',{class:'aj-list'}),status=h('div',{class:'aj-status'});
  const ov=h('div',{class:'pt-ov aj-ov'},
    h('div',{class:'pt-top'},h('button',{class:'pt-done',onclick:close},'Close'),h('b',null,'Judge dashboard'),h('span')),status,list);
  document.body.appendChild(ov);
  function close(){dead=true;clearInterval(tm);ov.remove();}
  const thumb=it=>{const c=h('canvas',{width:512,height:640,class:'aj-th'});try{const pc=new OWPaint.PC();pc.load(it.ops);c.getContext('2d').fillStyle='#fffdf8';c.getContext('2d').fillRect(0,0,512,640);c.getContext('2d').drawImage(pc.cv,0,0);}catch(e){}return c;};

  async function load(){
    const r=await sb.rpc('arena_judge_list',{p_t:o.t});if(r.error){status.textContent=r.error.message;return;}
    items=r.data.items||[];isOpen=!!r.data.open;theme=r.data.theme||'';paintList();
  }
  function paintList(){
    const done=items.filter(i=>i.score&&i.score.locked).length;
    status.textContent=!items.length?'Entries appear here when painting ends.':(isOpen?('Scoring is open. '+done+' of '+items.length+' submitted. Scores are private and locked once submitted.'):'Scoring is closed.');
    list.replaceChildren(...items.map(it=>h('button',{class:'aj-card',onclick:()=>score(it)},thumb(it),h('b',null,'Entry '+it.n),h('span',null,it.division),
      h('em',{class:it.score&&it.score.locked?'ok':''},it.score?(it.score.locked?'Submitted · '+tot(it.score)+'/100':'Draft · '+tot(it.score)+'/100'):'Not scored'))));
  }
  function score(it){
    const sc=it.score||{},v={};CR.forEach(([k])=>{v[k]=sc[k]==null?12:+sc[k];});
    const locked=!!sc.locked;
    const sum=h('b',{class:'aj-sum'}),rows=CR.map(([k,l])=>{const n=h('b',null,String(v[k])),r=h('input',{type:'range',min:'0',max:'25',value:String(v[k]),disabled:locked||!isOpen,'aria-label':l,oninput:()=>{v[k]=+r.value;n.textContent=v[k];up();}});return h('label',{class:'aj-row'},h('span',null,l),r,n);});
    function up(){sum.textContent='Total '+CR.reduce((a,[k])=>a+v[k],0)+' / 100';}
    up();
    const msg=h('p',{class:'f-hint'},locked?'Submitted and locked. Only an admin can correct it, with a recorded reason.':(isOpen?'Each score is out of 25.':'Scoring is closed.'));
    async function send(lock,btn){
      if(lock&&!(await confirmBox('Submit this score?','After you submit, it is locked and cannot be changed.','Submit')))return;
      btn.disabled=true;
      const r=await sb.rpc('arena_judge_score',{p_entry:it.id,p_c:v.creativity,p_th:v.theme,p_te:v.technique,p_p:v.presentation,p_lock:lock});
      btn.disabled=false;if(r.error){toast(r.error.message,'err');return;}
      it.score={...v,locked:lock};toast(lock?'Score submitted':'Draft saved','ok');if(lock){box.remove();}paintList();}
    const box=h('div',{class:'pt-ov aj-ov2'},
      h('div',{class:'pt-top'},h('button',{class:'pt-done',onclick:()=>box.remove()},'Back'),h('b',null,'Entry '+it.n+' · '+it.division),h('span')),
      h('div',{class:'aj-big'},thumb(it)),
      h('div',{class:'pt-dock'},theme?h('p',{class:'f-hint',style:{margin:'0'}},'Theme: '+theme):null,...rows,sum,msg,
        locked||!isOpen?null:h('div',{class:'pt-hc'},h('button',{class:'btn small',onclick:e=>send(false,e.currentTarget)},'Save draft'),h('button',{class:'btn primary small',onclick:e=>send(true,e.currentTarget)},'Submit and lock'))));
    document.body.appendChild(box);
  }
  load();const tm=setInterval(()=>{if(!dead&&!cur&&!document.querySelector('.aj-ov2'))load();},15000);
  return{close};
}
return{open};
})();
