/* ---------- OWCountry: every activity earns points for the player's country, with a ranking page for each ---------- */
const OWCountry=(()=>{
  const ACTS=[
    {id:'draw',name:'Draw with someone',ic:'\u{1F3A8}',route:'#/draw',line:'Draw half a canvas each with a stranger from another country.',short:'Draw half a picture with a stranger from another country.',how:['You are matched with someone from another country.','Each of you draws half of one picture.','See both halves come together as one.'],pts:'10 points for your country every time you finish a drawing.',live:true},
    {id:'colormix',name:'Colour mixing',ic:'\u{1F9EA}',route:'#/mix',line:'Mix paint to match the same colour as a player from another country. The closest match wins.',short:'Mix paint to match a colour. Closest wins.',how:['You are paired with a player from another country, or you play alone.','You both get the same colour and 60 seconds. Each of you mixes on your own page.','The closest match wins the points for its country.'],pts:'Winner\u2019s country: 50 points plus the match %. The other country: 20 for taking part.',gated:true},    {id:'pixel',name:'Pixel Art Battle',ic:'\u{1F7E6}',route:'#/pixel',line:'Recreate the same picture as a player from another country on a 16\u00d716 canvas. The better artwork wins.',short:'Copy the same picture in pixels in 2 minutes.',how:['You are paired with a player from another country, or you play alone.','You both get the same picture and 2 minutes to recreate it with coloured pixels.','Likeness, creativity and completion give up to 100 points. The winning country gets the bonus.'],pts:'Winner\u2019s country: 50 points plus the score. The other country: 20 participation points.',gated:true},    {id:'dodge',name:'Dodge the Darts',ic:'\u{1F3AF}',route:'#/dodge',line:'Be the balloon. Dodge the darts and paint the thrower.',short:'Be the balloon. Dodge the darts.',how:[]},
    {id:'slice',name:'Slice & Guess',ic:'\u{1F52A}',route:'#/slice',line:'A jelly block is sliced and takes the colours of a hidden picture. Guess it before a player from another country. 3 pictures, 30 seconds.',short:'Guess the sliced picture in 30 seconds.',how:['You are matched with a player from another country.','Watch the block get sliced into smaller and smaller pieces that take the colours of a hidden flag, cocktail, animal or more.','Pick the right answer before they do. Faster means more points.'],pts:'Your score goes to your country, plus 25 if you win. Playing alone adds up to 60.',gated:true},
    {id:'wordduel',name:'Word Duel',ic:'\u{1F524}',route:'#/wordduel',line:'Same challenge, 45 seconds. Find more words than a player from another country, or play alone.',short:'Find more words in 45 seconds.',how:['You are matched with a player from another country.','You both get the same challenge, like FOOD or FRUITS, and 45 seconds.','Common word 1 point, less common 2, and +3 for each word the other player missed.'],pts:'Winner\u2019s country: 25 points plus the score. The other country: 8 for taking part. Repeat matches between the same two players stop counting after 3 a day.',gated:true}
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
  async function add(act,pts){try{const c=await myCountry();if(!c||!(pts>0)||typeof sb==='undefined'||!sb)return;if(!Auth.user){return;}await sb.rpc('cs_add',{p_country:c,p_activity:act,p_pts:Math.round(pts)});}catch(e){}}
  async function myRank(c,act){try{const r=await sb.rpc('cs_rank',{p_cc:c,p_activity:act||null});const d=r.data&&r.data[0];return d?{rank:+d.rank,score:+d.score}:{rank:null,score:0};}catch(e){return{rank:null,score:0};}}
  async function board(act){try{const r=await sb.rpc('cs_board',{p_activity:act||null});return r.error?[]:(r.data||[]);}catch(e){return[];}}
  /* a small bar that shows my country's overall score while someone plays */
  function chip(){
    const f=h('span',{class:'cp-f'},'\u{1F310}'),nm=h('b',null,''),sc=h('em',null,''),el=h('button',{class:'cp-chip','aria-label':'Country ranking',onclick:()=>go('#/play')},f,nm,sc);
    el.style.display='none';
    async function refresh(){const c=await myCountry();if(!c)return;const b=await board(null);const i=b.findIndex(x=>x.country===c),row=b[i];f.textContent=flagOf(c);nm.textContent=nameOf(c);sc.textContent=fmt(row?row.score:0)+' pts'+(i>=0?' \u00b7 #'+(i+1):'');el.style.display='';}
    el.refresh=refresh;refresh();return el;}
  function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Saved to your phone');}
  async function saveArt(blob,title){if(!Auth.user||Auth.guest){toast('Log in to save to My artworks');return false;}
    try{const path=await uploadFile('room-images',blob,'png','image/png');const x=await sb.rpc('paint_artwork_save',{p_path:path,p_title:title,p_space_title:''});if(x.error)throw x.error;toast('Saved to My artworks','ok');return true;}catch(e){toast('Could not save it','err');return false;}}
  /* time shown on result cards: m:ss */
  const fmtT=ms=>{const t=Math.max(0,Math.round(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
  /* finished pixel pictures and drawn challenges go into My artworks by themselves (once each, signed-in only) */
  const autoSeen=new Set();
  async function autoSave(key,blob,title){if(!Auth.user||Auth.guest||!blob||autoSeen.has(key))return;autoSeen.add(key);
    try{const path=await uploadFile('room-images',blob,blob.type==='image/jpeg'?'jpg':'png',blob.type||'image/png');await sb.rpc('paint_artwork_save',{p_path:path,p_title:title,p_space_title:''});}catch(e){autoSeen.delete(key);}}
  /* the X on a painting tile: asks, then removes the row and its file */
  function delArt(a,onGone){confirmBox('Delete this painting?','It will be removed from your paintings and from any wall it hangs on.','Delete',true).then(async ok=>{if(!ok)return;
    try{const r=await sb.from('paint_artworks').delete().eq('id',a.id).eq('user_id',Auth.user.id).select('id');if(r.error||!(r.data||[]).length)throw r.error||new Error('x');try{await sb.storage.from('room-images').remove([a.image_path]);}catch(e){}toast('Deleted','ok');onGone&&onGone();}catch(e){toast('Could not delete it','err');}});}
  function xTile(a,onGone){return h('span',{class:'pt-x',role:'button','aria-label':'Delete painting',onclick:ev=>{ev.stopPropagation();ev.preventDefault();delArt(a,onGone);}},'\u00d7');}
  /* the two buttons every finished game can show: save to My artworks (login only) and download */
  /* every game shares its own link card: /g/<game> is answered by the Worker with that game's picture and words */
  function shareUrl(){const h=location.hash||'';const m=[[/^#\/draw/,'draw'],[/^#\/mix/,'colormix'],[/^#\/pixel/,'pixel'],[/^#\/dodge/,'dodge'],[/^#\/wordduel/,'wordduel'],[/^#\/slice/,'slice'],[/^#\/challenge/,'challenge']].find(x=>x[0].test(h));return m?'https://openwalls.app/g/'+m[1]:'https://openwalls.app/?c=5';}
  function xBtn(text){return h('button',{class:'btn small ghost x-btn',onclick:()=>{const u='https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(shareUrl());window.open(u,'_blank','noopener');}},'Share on X');}
  function shareMenu(o){sheet('Share',(body,close)=>{body.append(h('button',{class:'btn block',onclick:()=>{close();o.doShare();}},'Share picture'),
    h('button',{class:'btn block x-btn',style:{marginTop:'10px'},onclick:()=>{close();window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(o.text)+'&url='+encodeURIComponent(shareUrl()),'_blank','noopener');}},'Share on X'));});}
  /* send a picture with its words and the game link; where the phone cannot share files, save it and copy the words */
  async function sharePic(blob,file,title,text){const f=new File([blob],file,{type:blob.type||'image/png'}),msg=text+' '+shareUrl();
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title,text:msg});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    download(blob,file);try{await navigator.clipboard.writeText(msg);toast('Picture saved. The words and link are copied.');}catch(e){}}
  /* the same last button on every game's result card */
  function signupCard(what){return Auth.guest?h('div',{class:'dw-signup'},h('b',null,'Liked that?'),h('span',null,'Create a free account to hang your '+(what||'drawings')+' on a wall of your own.'),h('button',{class:'dw-go',onclick:()=>authSheet('signup','Create your free account')},'Sign up')):null;}
  function moreBtn(){return h('button',{class:'btn block pc-more',style:{marginTop:'10px'},onclick:()=>go('#/')},'Play other games');}
  function backBtn(fn){return h('button',{class:'bk-btn','aria-label':'Back',onclick:fn},icon('back'));}
  function artBtns(getBlob,title,file){const wrap=h('div',{class:'px-rb'});
    if(Auth.user&&!Auth.guest){const s=h('button',{class:'btn small',onclick:async()=>{s.disabled=true;const b=await getBlob();if(b&&await saveArt(b,title)){s.textContent='Saved';}else s.disabled=false;}},'Save to My artworks');wrap.append(s);}
    wrap.append(h('button',{class:'btn small ghost',onclick:async()=>{const b=await getBlob();if(b)download(b,file);else toast('Could not get the picture','err');}},'Download'));return wrap;}
  function rows(b,me,n){if(!b.length)return h('p',{class:'cp-none'},'No scores yet. Be the first to put your country on the board.');
    return h('div',{class:'cp-rows'},...b.slice(0,n||10).map((r,i)=>h('div',{class:'cp-row'+(r.country===me?' me':'')},h('span',{class:'cp-n'},i+1),h('span',{class:'cp-fl'},flagOf(r.country)),h('span',{class:'cp-nm'},h('b',null,nameOf(r.country)),h('small',null,fmt(r.plays)+(+r.plays===1?' game':' games')),h('span',{class:'cp-bar'},h('i',{style:{width:Math.max(4,Math.round(r.score/Math.max(1,b[0].score)*100))+'%'}}))),h('em',null,fmt(r.score)))));}
  function shell(title,back){const v=setView(true);v.classList.add('cp-view');document.title='OpenWalls \u00b7 '+title;const box=h('div',{class:'cp'});v.append(box);
    box.append(h('div',{class:'cp-top'},h('button',{class:'rbtn','aria-label':'Back',onclick:()=>go(back)},icon('back')),h('b',null,title)));return box;}

  /* small looping pictures for the activity cards */
  const DEMO={
    draw:()=>{const d=h('div',{class:'fy-dm fy-draw'});d.innerHTML='<i class="a"></i><i class="b"></i><svg viewBox="0 0 100 60"><path class="l1" d="M10 44 L30 20 L50 44 Z M18 44 V54 H42 V44" pathLength="1"/><path class="l2" d="M56 44 L76 20 L96 44 Z M64 44 V54 H88 V44" pathLength="1"/></svg>';return d;},
    colormix:()=>{const d=h('div',{class:'fy-dm fy-mix'});d.innerHTML='<i class="a"></i><i class="b"></i><i class="c"></i>';return d;},
    pixel:()=>{const d=h('div',{class:'fy-dm fy-px'});for(let i=0;i<25;i++){const c=h('i');c.style.animationDelay=((i*37)%25)*.12+'s';c.dataset.k=[1,0,1,1,0,1,1,1,0,1,1,1,1,1,1,0,1,1,1,0,0,0,1,0,0][i];d.append(c);}return d;},
    dodge:()=>{const d=h('div',{class:'fy-dm fy-dg'});d.innerHTML='<i class="bl"></i><u class="dt"></u><b class="mn"></b>';return d;},
    balloon:()=>{const d=h('div',{class:'fy-dm fy-bal'});d.innerHTML='<i class="b1"></i><i class="b2"></i><i class="b3"></i><u></u>';return d;},
    slice:()=>{const d=h('div',{class:'fy-dm fy-sl'});d.innerHTML='<i></i><i></i><i></i><i></i><u></u>';return d;},
    wordduel:()=>{const d=h('div',{class:'fy-dm fy-wd'});['FRUITS','apple','mango','banana','+3'].forEach((w,i)=>{const e=h('span',{class:i===0?'hd':''},w);e.style.animationDelay=i*.5+'s';d.append(e);});return d;}
  };
  const soloOK=a=>a.id!=='draw';
  /* the Fly your flag home: every activity, the ranking, then the same bottom as the OpenWalls homepage */
  function home(){
    const v=setView(true);v.classList.add('lp-view');document.title='OpenWalls \u00b7 Can you beat the clock?';
    const sec=(cls,...k)=>h('section',{class:'lp-sec '+cls},...k);
    const flag=h('span',{class:'lp-flag','aria-label':'Your country'},'\u{1F310}');myCountry().then(c=>{if(c)flag.textContent=flagOf(c);});
    const me=Auth.user&&!Auth.guest?h('button',{class:'lp-me','aria-label':'Your profile',onclick:()=>go('#/me')},avatarEl(Auth.profile||{})):null;
    const mine=h('div',{class:'cp-me fy-mine'});
    const cards=h('div',{class:'fy-grid'},...ACTS.map(a=>h('button',{class:'fy-card',onclick:()=>go('#/game/'+a.id)},DEMO[a.id](),h('b',null,a.name),h('small',null,a.short||a.line))));
    const box=h('div',{class:'cp-lp'});
    setTimeout(()=>{try{const x=v.querySelector('.xm-host');window.OWAuction&&x&&OWAuction.xmas(x);}catch(e){}},0);
    v.append(h('div',{class:'lp'},
      h('header',{class:'lp-nav'},h('div',{class:'lp-logo'},logoEl(30),h('b',null,'OpenWalls')),h('div',{class:'lp-langtop'},window.OWLang?OWLang.btn():null),h('div',{class:'lp-acts'},h('button',{class:'lp-gal',onclick:()=>go('#/gallery')},icon('frame'),'Gallery'),flag,themeButton('dsc-ic'),me||h('button',{class:'lp-link',onclick:()=>{try{authSheet('signin');}catch(e){}}},'Login'))),
      sec('lp-hero fy-hero xm-host',h('h1',null,'Can you beat the clock?'),h('p',{class:'lp-sub'},'Race the timer, then challenge someone to beat your time. Every game earns points for your country.'),mine,h('button',{class:'da-homecard',onclick:()=>go('#/auction')},h('span',{class:'da-hc-t'},h('small',null,'Christmas special'),h('b',null,'Doodle Auction'),h('em',null,'Draw it. The owl sells it. Win art for your wall.')),h('span',{class:'da-hc-p'},'300B coins free')),cards),
      (()=>{const s2=sec('lp-alt',h('h2',null,'Country ranking'),h('p',{class:'lp-lead'},'See where your country stands overall.'),box,h('button',{class:'lp-pill dark',onclick:()=>go('#/play/all')},'Full ranking'));return s2;})(),
      sec('lp-alt',h('h2',null,'Paint Challenge'),h('p',{class:'lp-lead'},'Send a picture to a stranger or a friend. They paint it in 5 minutes and you see the result. No sign-up needed.'),h('button',{class:'lp-pill dark',onclick:()=>go('#/challenge')},'Start a challenge')),
      h('footer',{class:'lp-foot'},h('div',null,h('a',{href:'privacy.html'},'Privacy Policy'),h('a',{href:'terms.html'},'Terms'),h('a',{href:'mailto:hello@openwalls.app'},'Contact')),h('small',null,'\u00a9 OpenWalls'))));
    (async()=>{try{const c=await myCountry(),b=await board(null);if(!b.length){box.remove();}else box.append(...b.slice(0,5).map((r,i)=>h('div',{class:'cp-row'+(r.country===c?' me':'')},h('span',{class:'cp-n'},i+1),h('span',{class:'cp-fl'},flagOf(r.country)),h('b',null,nameOf(r.country)),h('em',null,fmt(r.score)))));
      if(c){const rk0=await myRank(c);mine.replaceChildren(h('span',{class:'cp-bf'},flagOf(c)),h('div',null,h('small',null,'You are playing for'),h('b',null,nameOf(c))),h('div',{class:'cp-rt'},h('b',null,rk0.rank?'#'+rk0.rank:'\u2014'),h('small',null,fmt(rk0.score)+' pts')));}}catch(e){}})();}
  /* the hub: "Fly your flag" */
  /* the full table: overall and one tab per activity, every country */
  function ranking(){
    const box=shell('Country ranking',window.OWMix&&OWMix.allowed()?'#/':Auth.user&&!Auth.guest?'#/me':'#/');
    const tabs=h('div',{class:'cp-tabs'}),out=h('div',null),me=h('div',{class:'cp-me'});let cc=null,cur='all';
    const list=[{id:'all',name:'Overall'},...ACTS.filter(a=>a.id!=='wordduel'||true).map(a=>({id:a.id,name:a.name}))];
    async function load(id){cur=id;[...tabs.children].forEach((t,i)=>t.classList.toggle('on',list[i].id===id));out.replaceChildren(h('div',{class:'cp-spin'},'\u2026'));
      const b=await board(id==='all'?null:id);if(cur!==id)return;out.replaceChildren(rows(b,cc,50));
      if(cc){const rk0=await myRank(cc,id==='all'?null:id);me.replaceChildren(h('span',{class:'cp-bf'},flagOf(cc)),h('div',null,h('small',null,'You are playing for'),h('b',null,nameOf(cc))),h('div',{class:'cp-rt'},h('b',null,rk0.rank?'#'+rk0.rank:'\u2014'),h('small',null,fmt(rk0.score)+' pts')));}}
    list.forEach(t=>tabs.append(h('button',{onclick:()=>load(t.id)},t.name)));
    box.append(h('p',{class:'cp-sub'},'Every country, ranked by the points its players have won.'),me,tabs,out);
    myCountry().then(c=>{cc=c;load(cur);});load('all');
    return box;}
  function hub(){
    const box=shell('Can you beat the clock?',window.OWMix&&OWMix.allowed()?'#/':Auth.user&&!Auth.guest?'#/me':'#/');
    const mine=h('div',{class:'cp-me'}),list=h('div',{class:'cp-acts'}),rk=h('div',null,h('div',{class:'cp-spin'},'\u2026'));
    box.append(h('p',{class:'cp-sub'},'Play, win and lift your country up the table. Every activity earns points for the country you play from.'),mine,h('h2',null,'Play'),list,h('h2',null,'Overall ranking'),rk);
    list.append(...ACTS.map(a=>h('button',{class:'cp-act',onclick:()=>go('#/play/'+a.id)},h('span',{class:'cp-ai'},a.ic),h('span',{class:'cp-at'},h('b',null,a.name),h('small',null,a.line)),a.soon?h('i',{class:'cp-soon'},'Soon'):icon('chevR'))));
    (async()=>{const c=await myCountry(),b=await board(null);rk.replaceChildren(rows(b,c,15));if(c){const rk0=await myRank(c);mine.replaceChildren(h('span',{class:'cp-bf'},flagOf(c)),h('div',null,h('small',null,'You are playing for'),h('b',null,nameOf(c))),h('div',{class:'cp-rt'},h('b',null,rk0.rank?'#'+rk0.rank:'\u2014'),h('small',null,fmt(rk0.score)+' pts')));}})();}
  /* one landing page per activity: kept as simple as Draw with someone */
  function page(id){
    const a=byId[id];if(!a){go('#/play');return;}
    const box=shell(a.name,'#/play'),can=allowed(a)&&!a.soon;
    const fe=h('span',{class:'dw-fl'},'\u{1F310}'),ge=h('span',{class:'dw-fl q'},'?'),rk=h('div',{class:'cp-top3'});
    myCountry().then(c=>{if(c)fe.textContent=flagOf(c);});
    const flags=typeof OWStranger!=='undefined'&&OWStranger.CODES?OWStranger.CODES:['NG','BR','US','JP'];
    const rot=setInterval(()=>{if(!ge.isConnected){clearInterval(rot);return;}ge.textContent=flagOf(flags[(Math.random()*flags.length)|0]);},900);
    box.append(h('div',{class:'cp-land'},h('div',{class:'dw-pair'},fe,h('i'),ge),h('h1',null,a.name),h('p',null,a.short||a.line),
      !can?h('button',{class:'btn block',disabled:true},'Coming soon'):h('div',{class:'cp-play'},h('button',{class:'btn coral block',onclick:()=>go(a.route)},soloOK(a)?'Play another country':'Play'),soloOK(a)?h('button',{class:'btn block ghost',onclick:()=>{try{sessionStorage.setItem('ow_solo','1');}catch(e){}go(a.route);}},'Play solo'):null)),rk);
    (async()=>{const c=await myCountry(),b=await board(a.id);if(b.length)rk.append(rows(b,c,3));
      const i=b.findIndex(x=>x.country===c);if(c&&b.length&&i>2)rk.append(h('p',{class:'cp-none'},nameOf(c)+' is #'+(i+1)));})();}
  return{signupCard,sharePic,fmtT,autoSave,delArt,xTile,moreBtn,DEMO,shareUrl,shareMenu,xBtn,backBtn,ranking,download,saveArt,artBtns,ACTS,add,board,chip,hub,page,home,myCountry,flagOf,nameOf};
})();
window.OWCountry=OWCountry;
