/* ---------- OWHome: the public homepage (signed out) and the ChatGPT-style home (signed in) ---------- */
const OWHome=(()=>{
  const GAMES_LIVE=true; /* the games section on the public page is shown only once the games work */
  const GAMES=[['Question','Ask and answer, one at a time'],['Word Duel','Guess the hidden word'],['Draw It','Draw it, they guess it'],['Would You Rather','Pick one, then compare'],['Mind Meld','Think of the same word'],['Connect 4','Four in a row wins'],['Tic-Tac-Toe','Three in a row wins'],['Memory','Find the matching pairs'],['Rock Paper Scissors','Reveal together']];
  const TOPICS=['Music','Movies','Football','Sports','Fashion','Art','Travel','Technology','Books','Photography','Food','Culture','Lifestyle'];
  const meet=t=>go('#/meet'+(t?'/'+encodeURIComponent(t):''));

  /* ===== public homepage ===== */
  /* the room in one picture: a facing wall with paintings, a floor, a sofa and a lamp */
  function wallArt(){
    const d=document.createElement('div');d.className='lp-wall';
    d.innerHTML='<svg viewBox="0 0 520 330" role="img" aria-label="A wall with paintings, a sofa and a lamp"><defs><radialGradient id="lg" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs><rect x="40" y="10" width="440" height="215" rx="14" fill="#efe4d3"/><polygon points="12,215 508,215 540,320 -20,320" fill="#d4a066"/><rect x="95" y="45" width="118" height="82" rx="6" fill="#6c4bff"/><circle cx="130" cy="72" r="13" fill="#ffd23f"/><path d="M104 115 L140 90 L168 106 L200 84" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="250" y="38" width="76" height="106" rx="6" fill="#ff5a3c"/><rect x="356" y="62" width="96" height="62" rx="6" fill="#3ddc97"/><polygon points="420,150 500,150 520,226 400,226" fill="url(#lg)"/><ellipse cx="190" cy="292" rx="150" ry="12" fill="#000" opacity=".14"/><rect x="78" y="176" width="224" height="84" rx="26" fill="#4a5fd1"/><rect x="58" y="206" width="58" height="76" rx="22" fill="#3a4cb5"/><rect x="264" y="206" width="58" height="76" rx="22" fill="#3a4cb5"/><rect x="104" y="218" width="82" height="50" rx="14" fill="#6478e6"/><rect x="194" y="218" width="82" height="50" rx="14" fill="#6478e6"/><rect x="82" y="280" width="10" height="14" rx="3" fill="#6b4a2f"/><rect x="288" y="280" width="10" height="14" rx="3" fill="#6b4a2f"/><ellipse cx="458" cy="296" rx="34" ry="7" fill="#000" opacity=".16"/><ellipse cx="458" cy="290" rx="24" ry="7" fill="#6b4a2f"/><rect x="455" y="146" width="7" height="144" rx="3" fill="#6b4a2f"/><polygon points="430,146 486,146 474,106 442,106" fill="#ffd23f"/><ellipse cx="458" cy="146" rx="28" ry="5" fill="#ffe9a8"/></svg>';
    return d;
  }
  /* the split canvas: your half on the left, a stranger\u2019s flag and a question mark on the right */
  function drawDemo(){
    const me=h('span',{class:'zp-fl'},'\u{1F310}');
    try{OWStranger.detectCountry().then(c=>{if(c)me.textContent=OWStranger.flag(c);}).catch(()=>{});}catch(e){}
    const them=h('span',{class:'zp-fl'},'\u{1F1E7}\u{1F1F7}');
    const fl=['\u{1F1E7}\u{1F1F7}','\u{1F1EC}\u{1F1E7}','\u{1F1EF}\u{1F1F5}','\u{1F1FA}\u{1F1F8}','\u{1F1EE}\u{1F1F3}','\u{1F1E9}\u{1F1EA}','\u{1F1FF}\u{1F1E6}','\u{1F1E8}\u{1F1E6}'];let k=0;
    const tm=setInterval(()=>{if(!them.isConnected){clearInterval(tm);return;}k=(k+1)%fl.length;them.textContent=fl[k];},3600);
    const L=h('div',{class:'zp-c zp-l'},h('div',{class:'zp-t'},me,h('em',null,'You')));
    L.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 110" aria-hidden="true"><circle cx="24" cy="22" r="10" fill="none" stroke="#ffb020" stroke-width="5" pathLength="1" class="zp-p p3"/><path d="M100 28 L10 66 M20 60 V104 H100" fill="none" stroke="#ff5a3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="zp-p p1"/></svg>');
    const R=h('div',{class:'zp-c zp-r'},h('div',{class:'zp-t'},h('em',null,'Them'),them));
    R.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M0 28 L90 66 M80 60 V104 H0 M26 70 h24 v22 h-24z" fill="none" stroke="#2b7de9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="zp-p p2"/></svg>');
    return h('div',{class:'dw-zip lp-demo'},L,R,h('div',{class:'zp-b'},'25s'));
  }
  /* "N countries so far": the countries you have drawn with. Kept on this device so it never flashes back to zero. */
  function metLink(){
    const b=h('button',{class:'lp-met',onclick:()=>{try{OWStranger.countriesSheet();}catch(e){}}});
    const show=n=>{b.textContent=n+(n===1?' country so far':' countries so far');};
    let c=0;try{c=+localStorage.getItem('ow_cc_n')||0;}catch(e){}show(c);
    (async()=>{for(let k=0;k<6;k++){
      if(!b.isConnected&&k>0)return;
      try{
        if(Auth.user){const r=await sb.rpc('st_countries');if(!r.error&&Array.isArray(r.data)){const n=r.data.length;try{localStorage.setItem('ow_cc_n',String(n));}catch(e){}show(n);return;}}
        else return;
      }catch(e){}
      await new Promise(r=>setTimeout(r,1500*(k+1)));}})();
    return b;
  }
  function myFlag(){
    const e=h('span',{class:'lp-flag','aria-label':'Your country'},'\u{1F310}');
    try{OWStranger.detectCountry().then(c=>{if(c)e.textContent=OWStranger.flag(c);}).catch(()=>{});}catch(x){}
    return e;
  }
  function landing(){
    const v=setView(true);v.classList.add('lp-view');document.title='OpenWalls · Draw with someone';
    const sec=(cls,...k)=>h('section',{class:'lp-sec '+cls},...k);
    const step=(n,t,d)=>h('div',{class:'lp-step'},h('span',null,n),h('b',null,t),h('p',null,d));
    const lsg=k=>{try{return localStorage.getItem(k)==='1';}catch(e){return false;}},member=lsg('ow_member');
    const solo=()=>soloSheet();
    const toTop=id=>()=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth'});};
    v.append(h('div',{class:'lp'},
      h('header',{class:'lp-nav'},h('div',{class:'lp-logo'},logoEl(30),h('b',null,'OpenWalls')),
        member?h('nav',null,h('button',{onclick:()=>window.scrollTo({top:0,behavior:'smooth'})},'Home'),h('button',{onclick:toTop('lp-how')},'How it works')):null,
        h('div',{class:'lp-acts'},h('button',{class:'lp-gal',onclick:()=>go('#/gallery')},icon('frame'),'Gallery'),myFlag(),themeButton('dsc-ic'),member?h('button',{class:'lp-link',onclick:()=>authSheet('signin')},'Login'):null,member?h('button',{class:'lp-pill',onclick:()=>authSheet('signup')},'Sign up'):null)),
      sec('lp-hero',h('h1',null,'Who will you draw',h('br'),'with today?'),
        h('p',{class:'lp-sub'},'Get matched with someone, draw your part and see the reveal.'),
        drawDemo(),
        h('div',{class:'lp-ctas'},h('button',{class:'lp-big',onclick:()=>go('#/draw')},'DRAW WITH SOMEONE')),
        h('small',null,'No sign-up \u00b7 Instant'),metLink()),
      sec('lp-alt',h('h2',null,'Paint Challenge'),h('p',{class:'lp-lead'},'Send a picture to a stranger or a friend. They paint it in 5 minutes and you see the result. No sign-up needed.'),
        h('button',{class:'lp-pill dark',onclick:()=>go('#/challenge')},'Start a challenge')),
      (()=>{const box=h('div',{class:'cp-lp'}),s2=sec('lp-alt',h('h2',null,'Can you beat the clock?'),h('p',{class:'lp-lead'},'Every game you play earns points for your country. See where it stands.'),box,h('button',{class:'lp-pill dark',onclick:()=>go('#/play')},'See all activities'));
        (async()=>{try{const c=await OWCountry.myCountry(),b=await OWCountry.board(null);if(!b.length){box.remove();return;}box.append(...b.slice(0,5).map((r,i)=>h('div',{class:'cp-row'+(r.country===c?' me':'')},h('span',{class:'cp-n'},i+1),h('span',{class:'cp-fl'},OWCountry.flagOf(r.country)),h('b',null,OWCountry.nameOf(r.country)),h('em',null,(+r.score).toLocaleString('en-US')))));}catch(e){}})();return s2;})(),
      h('footer',{class:'lp-foot'},h('div',null,h('a',{href:'privacy.html'},'Privacy Policy'),h('a',{href:'terms.html'},'Terms'),h('a',{href:'mailto:hello@openwalls.app'},'Contact')),h('small',null,'\u00a9 OpenWalls'))));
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
      go1.onclick=()=>guard(go1,async()=>{if(!Auth.user){const r1=await sb.auth.signInAnonymously();if(r1.error)throw r1.error;await Auth._adopt(r1.data.user||r1.data.session.user);}const r0=await sb.rpc('solo_create',{p_title:t.value});if(r0.error)throw r0.error;const id=r0.data;Store.hostLight&&Store.hostLight(true);close();go('#/space/'+id);});
      b.append(field('Title',t),h('p',{class:'f-hint',style:{margin:'4px 0 10px'}},'No sign-up needed. Your painting is saved as you go, so you can come back and continue any time.'),go1);
      if(Auth.user&&!Auth.guest&&typeof artworksHub==='function')b.append(h('button',{class:'btn block',style:{marginTop:'10px'},onclick:()=>{close();setTimeout(artworksHub,180);}},icon('cam'),'My artworks and portraits'));
      if(Auth.user){const box=h('div',{style:{marginTop:'18px'}});b.append(box);
        sb.from('spaces').select('id,title,created_at').eq('solo',true).eq('host_id',Auth.user.id).order('created_at',{ascending:false}).limit(20).then(r=>{const L=r.data||[];if(!L.length)return;
          if(Auth.guest)box.append(h('div',{class:'f-hint',style:{margin:'0 0 12px',padding:'10px 12px',border:'1px solid rgba(128,128,128,.3)',borderRadius:'12px'}},h('b',null,'Your paintings are saved on this phone only. '),'Log in or sign up to keep them safe. Your existing paintings move to your account when you do.',h('div',{style:{display:'flex',gap:'8px',marginTop:'8px'}},h('button',{class:'btn small coral',onclick:()=>{close();authSheet('signup');}},'Sign up'),h('button',{class:'btn small',onclick:()=>{close();authSheet('signin');}},'Log in'))));
          const list=h('div',{class:'list solo-hist'+(L.length>3?' scroll':'')});
          const paint=arr=>{list.classList.toggle('scroll',arr.length>3);list.replaceChildren(...arr.map(x=>{const rm=h('button',{class:'solo-x','aria-label':'Delete painting'},'\u00d7');
            rm.onclick=async e=>{e.stopPropagation();if(!(await confirmBox('Delete this painting?','This removes it for good. Paintings you saved to My artworks stay.')))return;try{const d=await sb.rpc('solo_delete',{p_id:x.id});if(d.error)throw d.error;toast('Deleted','ok');const i=L.indexOf(x);if(i>=0)L.splice(i,1);paint(L);if(!L.length)box.querySelector('.f-label')&&box.querySelector('.f-label').remove();}catch(err){toast('Could not delete','err');}};
            return h('div',{class:'solo-row'},h('button',{class:'solo-go',onclick:()=>{close();go('#/space/'+x.id);}},icon('palette'),h('span',{class:'grow'},h('b',null,x.title||'Untitled'),h('span',{style:{display:'block',fontSize:'12.5px',opacity:.7}},new Date(x.created_at).toLocaleDateString(undefined,{day:'numeric',month:'short'})))),rm);}));};
          paint(L);box.append(h('div',{class:'f-label',style:{margin:'0 0 6px'}},'Continue a painting'),list);}).catch(()=>{});}
    });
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
  function openMenu(){}
  function app(){go('#/me');}
  return{landing,app,openMenu,soloSheet};
})();
