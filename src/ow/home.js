/* ---------- OWHome: the public homepage (signed out) and the ChatGPT-style home (signed in) ---------- */
const OWHome=(()=>{
  const GAMES_LIVE=true; /* the games section on the public page is shown only once the games work */
  const GAMES=[['Question','Ask and answer, one at a time'],['Word Duel','Guess the hidden word'],['Draw It','Draw it, they guess it'],['Would You Rather','Pick one, then compare'],['Mind Meld','Think of the same word'],['Connect 4','Four in a row wins'],['Tic-Tac-Toe','Three in a row wins'],['Memory','Find the matching pairs'],['Rock Paper Scissors','Reveal together']];
  const TOPICS=['Music','Movies','Football','Sports','Fashion','Art','Travel','Technology','Books','Photography','Food','Culture','Lifestyle'];
  const meet=t=>go('#/meet'+(t?'/'+encodeURIComponent(t):''));

  /* ===== public homepage ===== */
  function lpLine(){
    const left=h('span',{class:'st-fl'},'\u{1F310}');
    OWStranger.detectCountry().then(c=>{if(c){left.textContent=OWStranger.flag(c);}}).catch(()=>{});
    const c=h('span',{class:'lp-cv'});c.innerHTML='<svg viewBox="0 0 300 60" preserveAspectRatio="none" width="100%" height="100%"><path d="M4 12 C 80 70, 220 70, 296 12" fill="none" stroke="#e5262b" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
    return h('div',{class:'lp-line'},left,c,OWStranger.rotFlag(null));
  }
  function landing(){
    const v=setView(true);v.classList.add('lp-view');document.title='OpenWalls · Meet someone new';
    const sec=(cls,...k)=>h('section',{class:'lp-sec '+cls},...k);
    const step=(n,t,d)=>h('div',{class:'lp-step'},h('span',null,n),h('b',null,t),h('p',null,d));
    const lsg=k=>{try{return localStorage.getItem(k)==='1';}catch(e){return false;}},member=lsg('ow_member'),chatted=lsg('ow_chatted');
    const how=()=>sec('',h('div',{id:'lp-how'}),h('h2',null,'How OpenWalls works'),h('div',{class:'lp-steps'},
        step('1','Meet someone','Connect with another real person from anywhere in the world.'),
        step('2','Enjoy the conversation','Chat and share your interests together.'),
        step('3','Open your world','Create a personal room, showcase your interests and invite people you’ve met to explore.')));
    let picked=[];try{picked=JSON.parse(localStorage.getItem('ow_interests')||'[]');}catch(e){}
    const nearRow=()=>{let on=false;try{on=localStorage.getItem('ow_near_chat')==='1';}catch(e){}const t=h('button',{type:'button',class:'st-tog'+(on?' on':''),role:'switch','aria-checked':String(on)},h('i'));t.onclick=()=>{on=!on;try{localStorage.setItem('ow_near_chat',on?'1':'0');}catch(e){}t.classList.toggle('on',on);t.setAttribute('aria-checked',String(on));};return h('div',{class:'lp-near'},t,h('span',null,'People near me'));};
    const metLink=()=>{let c0=null;try{const v=localStorage.getItem('ow_cc_n');if(v!==null&&v!=='')c0=+v;}catch(e){}
      const lbl=n=>n+(n===1?' country':' countries')+' so far';
      const b=h('button',{class:'lp-met',onclick:()=>OWStranger.countriesSheet()},c0===null?'Countries so far':lbl(c0));
      let tries=0;
      const retry=()=>{if(tries++<6)setTimeout(load,2500);};
      const load=()=>{try{if(typeof Auth!=="undefined"&&Auth.user){sb.rpc('st_countries').then(r=>{if(r.error||!Array.isArray(r.data)){retry();return;}const n=r.data.length;b.textContent=lbl(n);try{localStorage.setItem('ow_cc_n',String(n));}catch(e){}}).catch(retry);return;}}catch(e){}if(tries++<20)setTimeout(load,800);};
      load();try{Auth.on&&Auth.on(ev=>{if(ev==="signin")load();});}catch(e){}return b;};
    const toTop=id=>()=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth'});};
    v.append(h('div',{class:'lp'},
      h('header',{class:'lp-nav'},h('div',{class:'lp-logo'},logoEl(30),h('b',null,'OpenWalls')),
        member?h('nav',null,h('button',{onclick:()=>window.scrollTo({top:0,behavior:'smooth'})},'Home'),h('button',{onclick:toTop('lp-about')},'About'),h('button',{onclick:toTop('lp-how')},'How it works')):null,
        h('div',{class:'lp-acts'},themeButton('dsc-ic'),member?h('button',{class:'lp-link',onclick:()=>authSheet('signin')},'Login'):null,member?h('button',{class:'lp-pill',onclick:()=>authSheet('signup')},'Sign up'):null)),
      sec('lp-hero',h('h1',null,'There’s someone out there you’d enjoy talking to.'),
        h('p',null,'Meet new people, discover shared interests, play games together and enjoy conversations beyond your usual circle.'),
        h('p',{class:'lp-ask'},'Anything you\u2019re into? (optional)'),
        h('div',{class:'lp-chips'},TOPICS.map(t=>{const b=h('button',{class:picked.includes(t)?'on':'',onclick:()=>{const i=picked.indexOf(t);if(i>=0)picked.splice(i,1);else if(picked.length<6)picked.push(t);b.classList.toggle('on',picked.includes(t));try{localStorage.setItem('ow_interests',JSON.stringify(picked));}catch(e){}}},t);return b;})),
        nearRow(),
        h('div',{class:'lp-ctas'},h('button',{class:'lp-big',onclick:()=>meet()},'MEET SOMEONE')),metLink(),h('button',{class:'lp-draw',onclick:()=>go('#/draw')},h('span',{class:'lp-draw-i'},'\u270E'),h('span',null,h('b',null,'Don\u2019t feel like chatting?'),h('i',null,'Draw with someone instead'))),
        lpLine(),OWGlobe.create({size:320,light:true,label:c=>OWStranger.flag(c)+' '+OWStranger.cname(c)}),
        h('small',null,'No sign-up needed. You must be 18 or older.')),
      chatted?null:how(),
      GAMES_LIVE?sec('lp-alt',h('h2',null,'Play inside the conversation'),h('p',{class:'lp-lead'},'Games are played with the person you are chatting with. No separate app, no lobby.'),
        h('div',{class:'lp-games'},GAMES.map(([t,d])=>h('div',{class:'lp-game'},h('b',null,t),h('span',null,d))))):null,
      sec('lp-alt',h('div',{id:'lp-about'}),h('h2',null,'Your world deserves a space.'),
        h('p',{class:'lp-lead'},'Create your own room, showcase your artwork, favourite music, videos and interests, and invite people you’ve met to explore. Rooms are optional and you can make one any time after you join.'),
        h('div',{class:'lp-room'},h('span',null,'\u{1F6CB}️'),h('span',null,'\u{1F5BC}️'),h('span',null,'\u{1F4FA}'),h('span',null,'\u{1F3B5}'),h('span',null,'\u{1F6CF}️')),
        member?h('button',{class:'lp-pill dark',onclick:()=>authSheet('signup')},'Create a free account'):null),
      chatted?how():null,
      sec('lp-final',h('h2',null,'Ready to meet someone?'),h('button',{class:'lp-big',onclick:()=>meet()},'MEET SOMEONE')),
      h('footer',{class:'lp-foot'},h('div',null,h('a',{href:'privacy.html'},'Privacy Policy'),h('a',{href:'terms.html'},'Terms'),h('a',{href:'mailto:hello@openwalls.app'},'Contact'),h('button',{onclick:()=>safetySheet()},'Safety')),h('small',null,'© OpenWalls. Meet people. Discover interests. Open your world.'))));
  }

  function safetySheet(){
    sheet('Safety',(body)=>{body.append(h('p',null,'Everyone you meet is a real person. You can skip, report or block at any moment, and blocked people are never matched with you again.'),
      h('p',null,'People only see your country, never a precise location. Never share passwords, money or contact details with someone you have just met.'),
      h('p',null,'OpenWalls is for adults, 18 and older. Reports are reviewed and repeat offenders are banned.'));});
  }

  /* ===== menu drawer and Rooms sheet (shared by every page) ===== */
  let drawer=null;
  const closeD=()=>{if(drawer){drawer.remove();drawer=null;}};
  const bdg={};
  const item=(ic,t,fn,k)=>{const w=h('span',{class:'ap-ic'},icon(ic));const b=h('button',{class:'ap-mi',onclick:()=>{closeD();fn();}},w,h('span',{class:'grow'},t));if(k){const n=h('i',{class:'ap-cnt',style:{display:'none'}});bdg[k]=n;w.append(n);}return b;};
  const fillBadges=()=>{Store.unreadParts().then(u=>{[['msgs',u.msgs],['notes',u.notes]].forEach(([k,n])=>{const e=bdg[k];if(e&&n>0){e.textContent=n>99?'99+':String(n);e.style.display='';}});}).catch(()=>{});};
  const row=(ic,t,sub,fn)=>h('button',{class:'cr-row',onclick:fn},h('span',{class:'cr-ic'},icon(ic)),h('span',{class:'cr-tx'},h('b',null,t),h('span',null,sub)));
  function soloSheet(){
    sheet('New solo painting',(b,close)=>{const t=h('input',{type:'text',maxlength:'80',placeholder:'Name your painting (optional)'}),go1=h('button',{class:'btn coral block'},'Start painting');
      go1.onclick=()=>guard(go1,async()=>{const id=await rpc('solo_create',{p_title:t.value});Store.hostLight&&Store.hostLight(true);close();go('#/space/'+id);});
      b.append(field('Title',t),h('p',{class:'f-hint',style:{margin:'4px 0 10px'}},'Just you. No timer and no one else in the room. Your painting is saved as you go, so you can come back and continue any time.'),go1);});
  }
  function roomsSheet(){
    const prof=Auth.profile||{};
    sheet('Rooms',async(body,close)=>{
      body.append(spinner());let m=null;try{m=await Store.mine();}catch(e){}
      const has=m&&m.room,c=fn=>()=>{close();setTimeout(fn,180);};
      body.replaceChildren(has?h('div',{class:'cr-list'},
        row('room','Enter my room','See it the way visitors do',c(()=>go('#/@'+prof.username))),
        row('edit','Customize my room','Furniture, walls, colours and artwork',c(()=>go('#/edit')))
        )
        :h('div',{style:{textAlign:'center'}},h('h3',{style:{font:'800 22px var(--disp)',margin:'4px 0 6px'}},'Your world deserves a space.'),
          h('p',{class:'f-hint',style:{marginBottom:'14px'}},'Create your personal room, showcase your artwork, music, videos and interests, and invite people you\u2019ve met to explore.'),
          h('button',{class:'btn coral block',onclick:()=>{close();go('#/edit');}},'CREATE MY ROOM'),h('button',{class:'btn block',style:{marginTop:'8px'},onclick:close},'MAYBE LATER')));
    });
  }
  function musicVideoSheet(prof){
    sheet('Music and video',(body,close)=>{const c=fn=>()=>{close();setTimeout(fn,180);};
      body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'Music plays from a speaker in your room and videos play on its TV. Add them from Activity items, then tap them in your room to play a link.'),
        h('div',{class:'cr-list'},row('edit','Add a speaker or TV','Open the room editor, Activity items tab',c(()=>go('#/edit'))),row('room','Play in my room','Tap the speaker or TV to play',c(()=>go('#/@'+prof.username)))));});
  }
  function openMenu(){
    closeD();const prof=Auth.profile||{};
    if(!Auth.user||Auth.guest){go('#/');return;}
    const recent=h('div',{class:'ap-rec'},h('p',{class:'ap-none'},'Loading...'));
    Store.conversations().then(cs=>{cs=(cs||[]).slice(0,8);recent.replaceChildren(...(cs.length?cs.map(c=>h('button',{class:'ap-it',onclick:()=>{closeD();go('#/chat/'+c.username);}},avatarEl(c,'sm'),h('span',{class:'grow'},'@'+c.username),c.unread?h('i',{class:'badge on'},String(c.unread)):null)):[h('p',{class:'ap-none'},'Chats with other signed-in people show here. Chats with strangers are never stored.')]));}).catch(()=>recent.replaceChildren(h('p',{class:'ap-none'},'Could not load chats.')));
    drawer=h('div',{class:'ap-dov',onclick:e=>{if(e.target===drawer)closeD();}},h('aside',{class:'ap-dr'},
      h('div',{class:'ap-dh'},logoEl(28),h('b',null,'OpenWalls'),h('button',{'aria-label':'Close menu',onclick:closeD},icon('close'))),
      item('plus','New chat',()=>meet()),
      item('palette','Draw with someone',()=>go('#/draw')),
      item('compass','Wall',()=>go('#/wall')),
      item('chat','Inbox',()=>{try{sessionStorage.setItem('ow_inbox_tab','msg');}catch(e){}go('#/inbox');},'msgs'),
      item('sparkle','Activities',()=>{try{sessionStorage.setItem('ow_inbox_tab','act');}catch(e){}go('#/inbox');},'notes'),
      item('plus','Create',()=>create()),
      item('user','Profile',()=>go('#/me')),
      h('div',{class:'ap-sec'},'Recent'),recent,
      h('div',{class:'ap-sp'}),
      item('sliders','Settings',()=>settingsSheet()),
      item('lock','Help and safety',()=>safetySheet()),
      item('lock','Privacy Policy',()=>{location.href='privacy.html';}),
      item('frame','Terms',()=>{location.href='terms.html';}),
      item('lock','Sign out',async()=>{await Auth.signOut();try{OWTv.stopMusic();}catch(e){}toast('Signed out');go('#/');})));
    document.body.append(drawer);fillBadges();
  }

  /* ===== signed-in home, chat first ===== */
  function app(){
    const v=setView(true);v.classList.add('ap-view');document.title='OpenWalls';
    const prof=Auth.profile||{};
    const menu=openMenu;
    const first=h('input',{type:'text',class:'ap-in',maxlength:'500',placeholder:'Say hello to start meeting someone','aria-label':'Message'});
    const go1=()=>{const t=first.value.trim();try{if(t)sessionStorage.setItem('ow_first',t);}catch(e){}meet();};
    first.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go1();}});
    const SUG=[['Meet someone new',null],['Talk about music','Music'],['Let’s talk about movies','Movies'],['Find someone who loves football','Football'],['Discuss fashion and style','Fashion'],['Talk about travel','Travel'],['Play a game together',null],['Ask an interesting question',null]];
    v.append(h('div',{class:'ap'},
      h('div',{class:'ap-top'},h('button',{class:'ap-menu','aria-label':'Menu',onclick:menu},icon('menu')||'☰'),h('b',null,'OpenWalls'),h('span',{class:'grow'}),themeButton('ap-menu'),
        h('button',{class:'ap-me',style:{marginLeft:'8px'},'aria-label':'Profile',onclick:()=>go('#/me')},avatarEl(prof,'sm'))),
      h('div',{class:'ap-mid'},h('h1',null,'Who would you like to meet today?'),h('p',null,'Start a conversation, discover shared interests and enjoy meeting someone new.'),
        h('div',{class:'ap-sug'},SUG.map(([t,topic])=>h('button',{onclick:()=>meet(topic)},t)))),
      h('div',{class:'ap-comp'},h('div',{class:'ap-box'},first,h('button',{class:'ap-meet',onclick:go1},'Meet'))),
      h('p',{class:'ap-fine'},'Everyone you meet here is a real person.')));
  }
  return{landing,app,safetySheet,openMenu,roomsSheet};
})();
