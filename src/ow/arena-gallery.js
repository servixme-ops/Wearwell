/* ---------- OWArenaGallery: the clean 2D gallery (paintings only, no scores) and the tournament history page ---------- */
const OWArenaGallery=(()=>{
const MEDAL=['','🥇','🥈','🥉'];
const art=ops=>{const c=h('canvas',{width:512,height:640,class:'ag-cv'});try{const g=c.getContext('2d');g.fillStyle='#fffdf8';g.fillRect(0,0,512,640);const pc=new OWPaint.PC();pc.load(ops);g.drawImage(pc.cv,0,0);}catch(e){}return c;};

/* gallery overlay: pick a division, flip through twelve at a time, tap a painting to see it large */
function open(o){
  let div=null,off=0,total=0;
  const grid=h('div',{class:'ag-grid'}),tabs=h('div',{class:'ag-tabs'}),pg=h('div',{class:'ag-pg'});
  const ov=h('div',{class:'pt-ov ag-ov'},h('div',{class:'pt-top'},h('button',{class:'pt-done',onclick:()=>ov.remove()},'Close'),h('b',null,'Gallery'),h('span')),tabs,grid,pg);
  document.body.appendChild(ov);
  const mk=(id,l)=>h('button',{class:'ar-cam'+(div===id?' on':''),onclick:()=>{div=id;off=0;load();}},l);
  async function load(){
    tabs.replaceChildren(mk(null,'ALL'),...o.divisions.map(d=>mk(d.id,d.name.toUpperCase())));
    grid.replaceChildren(h('p',{class:'f-hint'},'Loading…'));
    const r=await sb.rpc('arena_gallery',{p_t:o.t,p_div:div,p_off:off});
    if(r.error){grid.replaceChildren(h('p',{class:'err-t'},r.error.message));return;}
    if(!r.data.open){grid.replaceChildren(h('p',{class:'f-hint'},'The gallery opens when the awards begin.'));pg.replaceChildren();return;}
    total=r.data.total;
    grid.replaceChildren(...(r.data.items.length?r.data.items.map(it=>h('button',{class:'ag-card',onclick:()=>big(it)},art(it.ops),it.medal?h('i',{class:'ag-medal'},MEDAL[it.medal]):null,h('b',null,it.name),h('span',null,it.division))):[h('p',{class:'f-hint'},'No paintings here yet.')]));
    pg.replaceChildren(h('button',{class:'ar-pg',disabled:off<=0,onclick:()=>{off=Math.max(0,off-12);load();}},icon('back')),h('b',null,total?(off+1)+'–'+Math.min(off+12,total)+' of '+total:'0'),h('button',{class:'ar-pg',disabled:off+12>=total,onclick:()=>{off+=12;load();}},icon('chevR')));
  }
  function big(it){const b=h('div',{class:'pt-sig',onclick:e=>{if(e.target===b)b.remove();}},h('div',{class:'pt-sigc',style:{width:'min(380px,100%)',maxHeight:'100%',overflow:'auto'}},
    art(it.ops),h('b',{style:{display:'block',margin:'8px 0 2px'}},(it.medal?MEDAL[it.medal]+' ':'')+it.name),h('span',{class:'f-hint'},it.division),h('button',{class:'btn block',style:{marginTop:'10px'},onclick:()=>b.remove()},'Close')));ov.append(b);}
  load();
}

/* history page (#/arena-history) */
async function historyView(){
  const v=setView(true);v.classList.add('ar-view');
  App.teardown=()=>{};
  v.append(h('div',{class:'ar-head'},h('button',{class:'ar-back','aria-label':'Back',onclick:()=>history_back()},icon('back')),h('b',null,'Past tournaments')));
  const box=h('div',{class:'ar-info'},h('p',{class:'f-hint'},'Loading…'));v.append(box);
  const r=await sb.rpc('arena_history');
  if(r.error){box.replaceChildren(h('p',{class:'err-t'},r.error.message));return;}
  if(!r.data.length){box.replaceChildren(h('p',{class:'f-hint'},'No finished tournaments yet.'));return;}
  box.replaceChildren(...r.data.map(t=>h('div',{class:'ar-box'},h('h2',{class:'ar-t'},t.title),
    h('span',{class:'f-hint'},new Date(t.starts_at).toLocaleDateString('en-NG',{day:'numeric',month:'long',year:'numeric'})+' · '+t.entrants+' painters'),
    ...t.divisions.map(d=>h('div',{class:'ar-res'},h('b',null,d.name),...(d.winners.length?d.winners.map(w=>h('div',{class:'ar-rr'},h('span',null,MEDAL[w.rank]||w.rank),h('span',null,w.name),h('em',null,''))):[h('span',{class:'f-hint'},'No winners recorded')]))),
    h('button',{class:'btn block',onclick:()=>go('#/arena/'+t.id)},'Open this tournament'))));
}
const history_back=()=>window.history.length>1?window.history.back():go('#/discover');
return{open,history:historyView};
})();
