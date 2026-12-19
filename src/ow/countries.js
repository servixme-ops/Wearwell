/* ---------- OWCountry: every activity earns points for the player's country, with a ranking page for each ---------- */
const OWCountry=(()=>{
  const ACTS=[
    {id:'draw',name:'Draw with someone',ic:'\u{1F3A8}',route:'#/draw',line:'Draw half a canvas each with a stranger from another country.',how:['You are matched with someone from another country.','Each of you draws half of one picture.','See both halves come together as one.'],pts:'10 points for your country every time you finish a drawing.',live:true},
    {id:'colormix',name:'Colour mixing',ic:'\u{1F9EA}',route:'#/mix',line:'Mix paint to match the same colour as a player from another country. The closest match wins.',how:['You are paired with a player from another country, or you play alone.','You both get the same colour and 60 seconds. Each of you mixes on your own page.','The closest match wins the points for its country.'],pts:'Winner\u2019s country: 50 points plus the match %. The other country: 20 for taking part.',gated:true},    {id:'pixel',name:'Pixel Art Battle',ic:'\u{1F7E6}',route:'#/pixel',line:'Recreate the same picture as a player from another country on a 16\u00d716 canvas. The better artwork wins.',how:['You are paired with a player from another country, or you play alone.','You both get the same picture and 2 minutes to recreate it with coloured pixels.','Likeness, creativity and completion give up to 100 points. The winning country gets the bonus.'],pts:'Winner\u2019s country: 50 points plus the score. The other country: 20 participation points.',gated:true},    {id:'balloon',name:'Balloon Paint Battle',ic:'\u{1F388}',route:'#/battle',line:'Throw darts at paint balloons for 60 seconds. Pair up with another country and shoot more balloons than they do.',how:['You are paired with a player from another country, or you play alone.','Pop paint balloons with darts. Big and moving ones are worth more.','Your points go to your country.'],pts:'Every point you score goes to your country.',gated:true},
    {id:'wordduel',name:'Word Duel',ic:'\u{1F524}',route:'#/wordduel',line:'Same challenge, 45 seconds. Find more words than a player from another country, or play alone.',how:['You are matched with a player from another country.','You both get the same challenge, like FOOD or FRUITS, and 45 seconds.','Common word 1 point, less common 2, and +3 for each word the other player missed.'],pts:'Winner\u2019s country: 25 points plus the score. The other country: 8 for taking part. Repeat matches between the same two players stop counting after 3 a day.',gated:true}
  ];
  const byId=Object.fromEntries(ACTS.map(a=>[a.id,a]));
  const S=()=>(typeof OWStranger!=='undefined'?OWStranger:{});
  const fmt=n=>(+n||0).toLocaleString('en-US');
  let cc=null;
  async function myCountry(){if(cc)return cc;try{cc=await S().detectCountry();}catch(e){}return cc||null;}
  const flagOf=c=>{try{return S().flag(c)||'\u{1F310}';}catch(e){return '\u{1F310}';}};
  const nameOf=c=>{try{return S().cname(c)||c;}catch(e){return c;}};
  const allowed=a=>!a.gated||(window.OWMix&&OWMix.allowed());
  /* add points for my country (silent: never gets in the way of a game) */
  async function add(act,pts){try{const c=await myCountry();if(!c||!(pts>0)||!window.sb)return;if(!Auth.user){return;}await sb.rpc('cs_add',{p_country:c,p_activity:act,p_pts:Math.round(pts)});}catch(e){}}
  async function board(act){try{const r=await sb.rpc('cs_board',{p_activity:act||null});return r.error?[]:(r.data||[]);}catch(e){return[];}}
  /* a small bar that shows my country's overall score while someone plays */
  function chip(){
    const f=h('span',{class:'cp-f'},'\u{1F310}'),nm=h('b',null,''),sc=h('em',null,''),el=h('button',{class:'cp-chip','aria-label':'Country ranking',onclick:()=>go('#/play')},f,nm,sc);
    el.style.display='none';
    async function refresh(){const c=await myCountry();if(!c)return;const b=await board(null);const i=b.findIndex(x=>x.country===c),row=b[i];f.textContent=flagOf(c);nm.textContent=nameOf(c);sc.textContent=fmt(row?row.score:0)+' pts'+(i>=0?' \u00b7 #'+(i+1):'');el.style.display='';}
    el.refresh=refresh;refresh();return el;}
  function rows(b,me,n){if(!b.length)return h('p',{class:'cp-none'},'No scores yet. Be the first to put your country on the board.');
    return h('div',{class:'cp-rows'},...b.slice(0,n||10).map((r,i)=>h('div',{class:'cp-row'+(r.country===me?' me':'')},h('span',{class:'cp-n'},i+1),h('span',{class:'cp-fl'},flagOf(r.country)),h('b',null,nameOf(r.country)),h('em',null,fmt(r.score)))));}
  function shell(title,back){const v=setView(true);v.classList.add('cp-view');document.title='OpenWalls \u00b7 '+title;const box=h('div',{class:'cp'});v.append(box);
    box.append(h('div',{class:'cp-top'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go(back)},icon('back')),h('b',null,title)));return box;}
  /* the hub: "Fly your flag" */
  function hub(){
    const box=shell('Fly your flag',Auth.user&&!Auth.guest?'#/me':'#/');
    const mine=h('div',{class:'cp-me'}),list=h('div',{class:'cp-acts'}),rk=h('div',null,h('div',{class:'cp-spin'},'\u2026'));
    box.append(h('p',{class:'cp-sub'},'Play, win and lift your country up the table. Every activity earns points for the country you play from.'),mine,h('h2',null,'Play'),list,h('h2',null,'Overall ranking'),rk);
    list.append(...ACTS.map(a=>h('button',{class:'cp-act',onclick:()=>go('#/play/'+a.id)},h('span',{class:'cp-ai'},a.ic),h('span',{class:'cp-at'},h('b',null,a.name),h('small',null,a.line)),a.soon?h('i',{class:'cp-soon'},'Soon'):icon('chevR'))));
    (async()=>{const c=await myCountry(),b=await board(null);rk.replaceChildren(rows(b,c,15));if(c){const i=b.findIndex(x=>x.country===c);mine.replaceChildren(h('span',{class:'cp-bf'},flagOf(c)),h('div',null,h('small',null,'You are playing for'),h('b',null,nameOf(c))),h('div',{class:'cp-rt'},h('b',null,i>=0?'#'+(i+1):'\u2014'),h('small',null,fmt(i>=0?b[i].score:0)+' pts')));}})();}
  /* one landing page per activity */
  function page(id){
    const a=byId[id];if(!a){go('#/play');return;}
    const box=shell(a.name,'#/play'),can=allowed(a)&&!a.soon;
    const mine=h('div',{class:'cp-me'}),rk=h('div',null,h('div',{class:'cp-spin'},'\u2026'));
    box.append(h('div',{class:'cp-hero'},h('span',null,a.ic),h('h1',null,a.name),h('p',null,a.line)),
      h('h2',null,'How it works'),h('ol',{class:'cp-how'},...a.how.map(x=>h('li',null,x))),h('p',{class:'cp-pts'},a.pts),
      a.soon?h('button',{class:'btn block',disabled:true},'Coming soon'):can?h('button',{class:'btn coral block',onclick:()=>go(a.route)},'Play'):h('button',{class:'btn block',disabled:true},'Coming soon'),
      mine,h('h2',null,a.name+' ranking'),rk);
    (async()=>{const c=await myCountry(),b=await board(a.id);rk.replaceChildren(rows(b,c,10));if(c){const i=b.findIndex(x=>x.country===c);mine.replaceChildren(h('span',{class:'cp-bf'},flagOf(c)),h('div',null,h('small',null,'Your country here'),h('b',null,nameOf(c))),h('div',{class:'cp-rt'},h('b',null,i>=0?'#'+(i+1):'\u2014'),h('small',null,fmt(i>=0?b[i].score:0)+' pts')));}})();}
  return{ACTS,add,board,chip,hub,page,myCountry,flagOf,nameOf};
})();
window.OWCountry=OWCountry;
