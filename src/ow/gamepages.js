/* ---------- OWGames: one page per game that says what it is, how it works and how it earns points, then sends people to play ---------- */
window.OWGames=(()=>{
  const G={
    draw:{tag:'Draw half a picture with a stranger from another country, then see the reveal.',hue:'#ff5a3c',solo:false,play:'Draw with someone',
      steps:[['\u{1F30D}','Get matched','You are paired with a player from another country who is online right now.'],['\u270F\uFE0F','Draw your half','Each of you draws one half of the same canvas. You cannot see the other half.'],['\u2728','See the reveal','The two halves come together as one picture. Save it or share it.'],['\u{1F3C1}','Points for your flag','Every picture you finish earns points for your country.']]},
    colormix:{tag:'Mix paint to match a colour. The closest match wins.',hue:'#1fae7a',solo:true,play:'Play with another country',
      steps:[['\u{1F3AF}','Same target colour','You and a player from another country get the same colour to copy.'],['\u{1F9EA}','Mix your paint','Add drops of paint until your mix looks like the target.'],['\u{1F4CF}','Get your match score','You see how close you got in percent. Closer means more points.'],['\u{1F3C6}','Win for your country','The closest mix wins the round. Points go to your flag.']]},
    pixel:{tag:'Recreate the same picture in pixels in 2 minutes against another country.',hue:'#2f6bff',solo:true,play:'Play with another country',
      steps:[['\u{1F5BC}\uFE0F','One picture for both','You both get the same picture to recreate on a 16 by 16 canvas.'],['\u23F1\uFE0F','2 minutes','Pick colours and fill in the squares. You only see your own canvas.'],['\u{1F4AF}','Up to 100 points','Likeness 50, creativity 30 and completion 20.'],['\u{1F3C6}','Points for your flag','The better pixel artist wins. Your score goes to your country.']]},
    dodge:{tag:'You are the balloon. Dodge the darts as the thrower gets angrier.',hue:'#1b8bff',solo:false,play:'Play',
      steps:[['\u{1F388}','You are the balloon','Drag your finger to move. You start with three balloons.'],['\u{1F3AF}','Darts get harder','Each stage the thrower throws faster, curves and fakes you out.'],['\u{1F4A5}','A hit splashes paint','If a dart hits, a balloon pops and paint splashes across your screen.'],['\u{1F3C1}','Clear the stage','Survive all the darts and your paint balloon hits his face. Then the next stage.']]},
    slice:{tag:'Watch a jelly block get sliced into colourful pieces and guess the hidden picture before the other player.',hue:'#e9a23b',solo:true,play:'Play with another country',
      steps:[['\u{1F52A}','The knife starts slicing','A jelly block is cut again and again. Every piece takes the colour of a hidden picture, like a flag, a cocktail or an animal.'],['\u{1F440}','Squint and guess','At first it is only a blur. With every cut the picture gets sharper. Pick your answer from four choices.'],['\u26A1','Faster is better','The earlier you answer correctly, the more points you get. A wrong answer scores nothing.'],['\u{1F3C6}','3 pictures, 30 seconds','Most points wins. Your score goes to your country.']]},
    wordduel:{tag:'Find more words than a player from another country in 45 seconds.',hue:'#ffb02e',solo:true,play:'Play with another country',
      steps:[['\u{1F524}','Same challenge','You both get one word to associate or one group to fill, like FRUITS.'],['\u2328\uFE0F','45 seconds','Type as many real words as you can. Each valid word counts.'],['\u{1F9E0}','Two modes','Word Association and Category Battle. Switch any time before you start.'],['\u{1F3C6}','More words wins','The winner earns more for their country.']]}
  };
  const ORDER=['draw','colormix','pixel','dodge','wordduel','slice'];
  /* one big animated scene per game for the top of its page (own art, not the small home tiles) */
  function scene(id){
    const d=h('div',{class:'gm-sc gm-sc-'+id});let x='';
    if(id==='pixel'){const heart=[0,1,1,0,0,1,1,0, 1,1,1,1,1,1,1,1, 1,1,1,1,1,1,1,1, 0,1,1,1,1,1,1,0, 0,0,1,1,1,1,0,0, 0,0,0,1,1,0,0,0],cols=['#ff5a3c','#ffb020','#2bb673','#2f7de1','#8b5cf6'];
      const grid=(cls,fill)=>'<div class="g '+cls+'">'+heart.map((v,i)=>'<i style="'+(v?'--c:'+cols[(i*7)%5]+';':'')+(fill&&v?'animation-delay:'+(((i*13)%40)*.09).toFixed(2)+'s':'')+'" class="'+(v?'on':'')+'"></i>').join('')+'</div>';
      x='<div class="pxs">'+grid('ref',false)+'<span class="vs">VS</span>'+grid('me',true)+'</div><b class="pxt">Copy it in 2:00</b>';}
    else if(id==='dodge'){x='<s class="c1"></s><s class="c2"></s><svg class="bal" viewBox="0 0 80 130"><defs><radialGradient id="gb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff8a7a"/><stop offset=".6" stop-color="#e5242b"/><stop offset="1" stop-color="#a5121a"/></radialGradient></defs><ellipse cx="40" cy="42" rx="32" ry="38" fill="url(#gb)"/><path d="M36 79l4 7 4-7z" fill="#b3141c"/><path d="M40 86c-8 10 8 18 0 28s6 10 0 16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><ellipse cx="28" cy="28" rx="7" ry="11" fill="#fff" opacity=".35" transform="rotate(25 28 28)"/></svg>'
      +'<svg class="dtx d1" viewBox="0 0 90 20"><path d="M0 10h60" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M60 3l30 7-30 7z" fill="#e9eef5"/><path d="M8 10L0 2h12zM8 10L0 18h12z" fill="#ffd23f"/></svg><svg class="dtx d2" viewBox="0 0 90 20"><path d="M60 3l30 7-30 7z" fill="#e9eef5"/><path d="M8 10L0 2h12zM8 10L0 18h12z" fill="#ffd23f"/></svg><b class="dgs">+1 dodged!</b>';}
    else if(id==='slice'){const cs=['#ff5a3c','#ffb020','#2bb673','#2f7de1','#8b5cf6','#ff7ab0','#14b8a6','#f97316'];x='<div class="sls">'+cs.map((c,i)=>'<i style="--c:'+c+';--d:'+(i*.18).toFixed(2)+'s"></i>').join('')+'</div><s class="slk"></s><b class="slt">Which flag?</b>';}
    else if(id==='colormix'){x='<i class="a"></i><i class="b"></i><i class="m"></i><b class="cmt">Red + Blue = ?</b>';}
    else if(id==='draw'){x='<svg viewBox="0 0 300 190"><g class="dl"><path d="M150 32A63 63 0 0 0 150 158" pathLength="1"/><path d="M150 72A23 23 0 0 0 150 118" pathLength="1"/><path d="M150 48A47 47 0 0 0 150 142" pathLength="1" class="ic"/><path d="M104 62l9 5M92 96l11 1M108 128l9-4M126 52l3 9M122 142l3-9" pathLength="1" class="sp"/></g><g class="dr"><path d="M150 32A63 63 0 0 1 150 158" pathLength="1"/><path d="M150 72A23 23 0 0 1 150 118" pathLength="1"/><path d="M150 48A47 47 0 0 1 150 142" pathLength="1" class="ic"/><path d="M196 62l-9 5M208 96l-11 1M192 128l-9-4M174 52l-3 9M178 142l-3-9" pathLength="1" class="sp"/></g><path class="mid" d="M150 20V172" /></svg><b class="dwl">You</b><b class="dwr">Them</b><b class="dwm">Meets here</b>';}
    else{x='<span class="w w0">FRUITS</span><span class="w w1">apple</span><span class="w w2">mango</span><span class="w w3">banana</span><span class="w w4">grape</span><span class="w w5">orange</span>';}
    d.innerHTML=x;return d;}
  function view(id){
    const g=G[id],act=OWCountry.ACTS.find(a=>a.id===id);if(!g||!act){go('#/');return;}
    const v=setView(true);v.classList.add('lp-view','gm-view');document.title='OpenWalls: '+act.name;
    const play=()=>{try{sessionStorage.removeItem('ow_solo');}catch(e){}go(act.route);},solo=()=>{try{sessionStorage.setItem('ow_solo','1');}catch(e){}go(act.route);};
    const sec=(cls,...k)=>h('section',{class:'lp-sec '+cls},...k);
    const art=h('div',{class:'gm-art'},scene(id));
    const steps=h('div',{class:'gm-steps'},...g.steps.map((s,i)=>h('div',{class:'gm-step',style:{'--d':i*.12+'s'}},h('span',{class:'gm-n'},String(i+1)),h('span',{class:'gm-e'},s[0]),h('div',null,h('b',null,s[1]),h('p',null,s[2])))));
    const more=h('div',{class:'fy-grid gm-more'},...ORDER.filter(k=>k!==id).map(k=>{const a=OWCountry.ACTS.find(x=>x.id===k);return h('button',{class:'fy-card',onclick:()=>go('#/game/'+k)},OWCountry.DEMO[k](),h('b',null,a.name),h('small',null,a.short||a.line));}),
      h('button',{class:'fy-card',onclick:()=>go('#/challenge')},h('div',{class:'fy-dm gm-pc'},'\u{1F58C}\uFE0F'),h('b',null,'Paint Challenge'),h('small',null,'Send a picture to paint in 5 minutes.')));
    const btns=h('div',{class:'gm-btns'},h('button',{class:'gm-play',onclick:play},g.play),g.solo?h('button',{class:'gm-solo',onclick:solo},'Play solo'):null);
    v.append(h('div',{class:'lp gm',style:{'--gh':g.hue}},
      h('header',{class:'gm-top'},OWCountry.backBtn(()=>go('#/')),h('b',null,act.name),window.OWLang?OWLang.btn():null),
      sec('lp-hero gm-hero',art,h('h1',null,act.name),h('p',{class:'lp-sub'},g.tag),h('div',{class:'gm-time'},'\u23F1 '+({draw:'Takes 30 seconds',colormix:'Takes 1 minute',pixel:'Takes 2 minutes',dodge:'Lasts as long as you survive',wordduel:'Takes 45 seconds',slice:'Takes 30 seconds'}[id]||'')),btns),
      sec('lp-alt',h('h2',null,'How it works'),steps),
      sec('lp-alt',h('h2',null,'Play for your country'),h('p',{class:'lp-lead'},'Every game earns points for your flag. See where your country stands.'),h('button',{class:'lp-pill dark',onclick:()=>go('#/play/'+id)},'See the ranking')),
      sec('lp-alt',h('h2',null,'More games'),more),
      h('footer',{class:'lp-foot'},h('div',null,h('a',{href:'privacy.html'},'Privacy Policy'),h('a',{href:'terms.html'},'Terms'),h('a',{href:'mailto:hello@openwalls.app'},'Contact')),h('small',null,'\u00a9 OpenWalls'))));
    /* steps slide in as they scroll into view */
    try{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.2});v.querySelectorAll('.gm-step').forEach(x=>io.observe(x));}catch(e){v.querySelectorAll('.gm-step').forEach(x=>x.classList.add('in'));}
  }
  /* the bottom of the page for pages that are not games (Paint Challenge) */
  function chrome(w){
    const foot=h('footer',{class:'lp-foot',style:{marginTop:'28px'}},h('div',null,h('a',{href:'privacy.html'},'Privacy Policy'),h('a',{href:'terms.html'},'Terms'),h('a',{href:'mailto:hello@openwalls.app'},'Contact')),h('small',null,'\u00a9 OpenWalls'));return{foot};}
  return{view,chrome};
})();
