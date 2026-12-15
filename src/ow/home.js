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
    d.innerHTML='<svg viewBox="0 0 520 330" role="img" aria-label="A wall with paintings, a sofa and a lamp"><rect x="40" y="10" width="440" height="215" rx="14" fill="#efe4d3"/><polygon points="12,215 508,215 540,320 -20,320" fill="#d4a066"/><rect x="95" y="45" width="118" height="82" rx="6" fill="#6c4bff"/><circle cx="130" cy="72" r="13" fill="#ffd23f"/><path d="M104 115 L140 90 L168 106 L200 84" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="250" y="38" width="76" height="106" rx="6" fill="#ff5a3c"/><rect x="356" y="62" width="96" height="62" rx="6" fill="#3ddc97"/><rect x="85" y="196" width="290" height="86" rx="30" fill="#f0f2fb"/><rect x="62" y="206" width="56" height="74" rx="22" fill="#f0f2fb"/><rect x="340" y="206" width="56" height="74" rx="22" fill="#f0f2fb"/><rect x="438" y="130" width="7" height="146" fill="#8a6a4a"/><polygon points="424,130 460,130 468,104 416,104" fill="#ffd23f"/></svg>';
    return d;
  }
  function landing(){
    const v=setView(true);v.classList.add('lp-view');document.title='OpenWalls · Paint with someone, hang it on your wall';
    const sec=(cls,...k)=>h('section',{class:'lp-sec '+cls},...k);
    const step=(n,t,d)=>h('div',{class:'lp-step'},h('span',null,n),h('b',null,t),h('p',null,d));
    const lsg=k=>{try{return localStorage.getItem(k)==='1';}catch(e){return false;}},member=lsg('ow_member');
    const solo=()=>{if(Auth.user&&!Auth.guest){go('#/me');setTimeout(()=>soloSheet(),400);}else authSheet('signup','Create a free account to paint solo and keep your paintings');};
    const toTop=id=>()=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:'smooth'});};
    v.append(h('div',{class:'lp'},
      h('header',{class:'lp-nav'},h('div',{class:'lp-logo'},logoEl(30),h('b',null,'OpenWalls')),
        member?h('nav',null,h('button',{onclick:()=>window.scrollTo({top:0,behavior:'smooth'})},'Home'),h('button',{onclick:toTop('lp-how')},'How it works')):null,
        h('div',{class:'lp-acts'},themeButton('dsc-ic'),member?h('button',{class:'lp-link',onclick:()=>authSheet('signin')},'Login'):null,member?h('button',{class:'lp-pill',onclick:()=>authSheet('signup')},'Sign up'):null)),
      sec('lp-hero',h('h1',null,'Paint something. Hang it on your wall.'),
        h('p',null,'Draw with someone new, or paint on your own. Keep your paintings on a wall that is yours, and share it with anyone.'),
        h('div',{class:'lp-ctas'},h('button',{class:'lp-big',onclick:()=>go('#/draw')},'DRAW WITH SOMEONE')),
        h('button',{class:'lp-draw',onclick:solo},h('span',{class:'lp-draw-i'},'\u270E'),h('span',null,h('b',null,'Prefer to paint alone?'),h('i',null,'Paint solo'))),
        wallArt(),
        h('small',null,'No sign-up needed to draw with someone.')),
      sec('',h('div',{id:'lp-how'}),h('h2',null,'How OpenWalls works'),h('div',{class:'lp-steps'},
        step('1','Paint','Draw with someone new in a shared canvas, or paint solo at your own pace.'),
        step('2','Hang it','Put your favourite paintings on your wall.'),
        step('3','Share your wall','Send the link so anyone can see your paintings.'))),
      sec('lp-final',h('h2',null,'Ready to paint?'),h('button',{class:'lp-big',onclick:()=>go('#/draw')},'DRAW WITH SOMEONE')),
      h('footer',{class:'lp-foot'},h('div',null,h('a',{href:'privacy.html'},'Privacy Policy'),h('a',{href:'terms.html'},'Terms'),h('a',{href:'mailto:hello@openwalls.app'},'Contact')),h('small',null,'\u00a9 OpenWalls. Paint. Hang it on your wall. Share it.'))));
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
  function openMenu(){}
  function app(){go('#/me');}
  return{landing,app,openMenu,soloSheet};
})();
