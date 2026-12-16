/* ---------- OWStranger: meet a real person. Guests and signed-in people use the same chat. ----------
   Matching, messages and skipping are all server-side (st_* functions). The screen polls for changes. */
const OWStranger=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const INTERESTS=['Music','Movies','Football','Sports','Fashion','Art','Travel','Technology','Books','Photography','Food','Culture','Lifestyle'];
  const CODES='AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW'.split(' ');
  let dn=null;try{dn=new Intl.DisplayNames(['en'],{type:'region'});}catch(e){}
  const cname=c=>{try{return(dn&&dn.of(c))||c;}catch(e){return c;}};
  const flag=c=>/^[A-Z]{2}$/.test(c||'')&&c!=='XX'?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0))):'\u{1F310}';
  const TZ={'Africa/Lagos':'NG','Africa/Accra':'GH','Africa/Nairobi':'KE','Africa/Johannesburg':'ZA','Africa/Cairo':'EG','America/New_York':'US','America/Chicago':'US','America/Los_Angeles':'US','America/Toronto':'CA','Europe/London':'GB','Europe/Paris':'FR','Europe/Berlin':'DE','Asia/Kolkata':'IN','Asia/Dubai':'AE','Asia/Tokyo':'JP','Australia/Sydney':'AU','America/Sao_Paulo':'BR'};
  const LANGS=[['en','English'],['fr','Fran\u00e7ais'],['es','Espa\u00f1ol'],['pt','Portugu\u00eas'],['ar','\u0627\u0644\u0639\u0631\u0628\u064a\u0629'],['hi','\u0939\u093f\u0928\u094d\u0926\u0940'],['zh','\u4e2d\u6587'],['ru','\u0420\u0443\u0441\u0441\u043a\u0438\u0439'],['de','Deutsch'],['sw','Kiswahili'],['yo','Yor\u00f9b\u00e1'],['ha','Hausa'],['id','Indonesia'],['tr','T\u00fcrk\u00e7e']];
  const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  async function detectCountry(){
    /* where the connection is from right now (follows a VPN), then a country picked by hand, then the device time zone */
    try{const t=await (await fetch('/cdn-cgi/trace?t='+Date.now(),{cache:'no-store'})).text();const m=t.match(/^loc=([A-Z]{2})$/m);if(m&&m[1]!=='XX'&&m[1]!=='T1'){return m[1];}}catch(e){}
    const saved=store.get('ow_country');if(saved&&/^[A-Z]{2}$/.test(saved))return saved;
    try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(TZ[z])return TZ[z];}catch(e){}
    return null;
  }
  const myLang=()=>{const v=store.get('ow_lang');if(v&&LANGS.some(x=>x[0]===v))return v;try{const b=(navigator.language||'en').slice(0,2).toLowerCase();if(LANGS.some(x=>x[0]===b))return b;}catch(e){}return'en';};
  /* guests: a temporary account made only for this device. Needs "Allow anonymous sign-ins" in Supabase. */
  async function ensureSession(){
    if(Auth.user)return true;
    try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);return true;}
    catch(e){console.warn(e);return false;}
  }
  const curve=(cls,vb,d,w)=>{const e=h('span',{class:cls});e.innerHTML='<svg viewBox="'+vb+'" preserveAspectRatio="none" width="100%" height="100%"><path d="'+d+'" fill="none" stroke="#e5262b" stroke-width="'+w+'" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';return e;};
  const reach=()=>{const e=h('span',{class:'st-curve2 reach'});const D='M0 20 Q 25 4 50 20 T 100 20 T 150 20 T 200 20 T 250 20 T 300 20';e.innerHTML='<svg viewBox="0 0 300 40" preserveAspectRatio="none" width="100%" height="100%"><path class="stp" d="'+D+'" pathLength="100" fill="none" stroke="#e5262b" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path class="sdot" d="'+D+'" pathLength="100" fill="none" stroke="#e5262b" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';return e;};
  /* a flag that keeps changing: the people you could meet are anywhere */
  function rotFlag(mine,cls){
    const pool=CODES.filter(c=>c!==mine);const e=h('span',{class:'st-fl rotf '+(cls||'')});let n=0;
    const set=()=>{e.textContent=flag(pool[(Math.random()*pool.length)|0]);e.classList.remove('flp');void e.offsetWidth;e.classList.add('flp');};set();
    const iv=setInterval(()=>{if(!e.isConnected&&n++>2){clearInterval(iv);return;}set();},1500);
    return e;
  }
  const GEN=['You can ban one thing worldwide. What goes?','What is the best thing that happened to you this week?','If you could live anywhere for a year, where would it be?','What is a small thing that always makes your day better?','What skill would you love to learn overnight?','What is the best meal you have ever had?','Which place in your country should everyone see once?','What is something you changed your mind about recently?','If you could have dinner with anyone, who would it be?','What song do you never skip?','What is the most useful thing you own?','What would your perfect Saturday look like?','What is a hobby you wish more people knew about?','What is the kindest thing a stranger has done for you?'];
  const QS={music:['What song have you had on repeat lately?','Which artist should everyone listen to once?','What was the first concert or show you loved?','Which song takes you straight back to childhood?'],movies:['What movie can you watch again and again?','Which film ending surprised you most?','What is the best series you have watched this year?','Who is your favourite actor, and why?'],football:['Which club do you support, and how did that start?','Who is the best player you have ever watched?','What is the greatest match you remember?','Which team will surprise everyone this season?'],sports:['Which sport do you wish you were great at?','What is your best sports memory?','Which athlete inspires you most?','Would you rather win a medal or score the winning goal?'],fashion:['What is the one outfit you feel best in?','Which trend should never return?','Who has the best style you know of?','What is the best thing in your wardrobe?'],art:['What is the most beautiful thing you have seen made by hand?','Which artist do you admire most?','If you could paint one scene, what would it be?','Do you make anything creative yourself?'],travel:['What is the best trip you have ever taken?','Where is the next place on your list?','What is the best street food you have tried while travelling?','Mountains, beach or city?'],technology:['What gadget could you not live without?','Which app do you wish existed?','What will be normal in ten years that feels strange now?','Do you code, or would you like to learn?'],books:['What is the last book you could not put down?','Which book changed how you think?','Which character would you like to meet?','Paper, e-reader or audiobook?'],photography:['What is the best photo you have ever taken?','Which place would you most like to photograph?','Phone camera or real camera?','What makes a photo great to you?'],food:['What dish does your family make best?','What is the strangest food you have enjoyed?','Sweet or savoury?','What would your last meal be?'],culture:['What tradition from your culture do you love most?','What is a word from your language that is hard to translate?','Which festival should everyone experience?','What do people misunderstand about where you live?'],lifestyle:['What is your morning routine like?','What habit changed your life the most?','How do you relax after a hard day?','What does a good day look like for you?']};
  const hashS=t=>{let x=0;for(const c of String(t))x=(x*31+c.charCodeAt(0))>>>0;return x;};
  /* both people get the same questions: they depend only on the session and the shared interests */
  function questionsFor(s,n){const sh=(s.shared||[]).map(x=>String(x).toLowerCase()).filter(k=>QS[k]);const pool=sh.length?sh.flatMap(k=>QS[k]).concat(GEN.slice(0,3)):GEN;const base=hashS(s.id),out=[];for(let i=0;out.length<n&&i<pool.length*2;i++){const q=pool[(base+i*7)%pool.length];if(!out.includes(q))out.push(q);}return out;}
  async function countriesSheet(){
    let met=[],okMet=false;try{if(Auth.user){met=await rpc('st_countries');okMet=Array.isArray(met);}}catch(e){}
    if(!okMet)met=[];
    const seen=new Set(met.map(x=>x.c));
    if(okMet){try{localStorage.setItem('ow_cc_n',String(seen.size));}catch(e){}}
    const tile=(c,on)=>h('div',{class:'ct'+(on?' on':'')},h('span',{class:'ct-f'},flag(c)),h('span',{class:'ct-n'},cname(c)));
    sheet(seen.size?'You\u2019ve met people from '+seen.size+(seen.size===1?' country':' countries'):'Countries you\u2019ve met',(body)=>{
      const rest=CODES.filter(c=>!seen.has(c)).map(c=>({c,n:cname(c)})).sort((a,b)=>a.n.localeCompare(b.n));
      body.append(seen.size?h('div',{class:'ct-grid'},met.map(x=>tile(x.c,true))):h('p',{class:'f-hint',style:{marginBottom:'10px'}},'No one yet. Start a chat and the first country will light up here.'),
        h('div',{class:'f-label',style:{margin:'16px 0 8px'}},'Still to meet'),h('div',{class:'ct-grid'},rest.map(x=>tile(x.c,false))));
    });
  }
  const ago=t=>{const s=Math.max(0,Math.round((Date.now()-new Date(t))/1000));return s<60?s+'s':s<3600?Math.floor(s/60)+'m':Math.floor(s/3600)+'h';};

  async function view(preset){
    const v=setView(true);v.classList.add('st-view');document.title='OpenWalls · Meet someone';
    let country=await detectCountry(),interests=(()=>{try{return JSON.parse(store.get('ow_interests')||'[]');}catch(e){return[];}})(),topic=preset||null;
    if(topic&&!interests.includes(topic))interests=[topic,...interests].slice(0,6);
    let S=null,lastId=0,timer=null,mode='start',online=0,alive=true,sending=false,msgs=[],gver=0,gsince='1970-01-01T00:00:00Z';const G=new Map();
    /* ---- end-to-end encryption: ECDH P-256 key agreement, AES-GCM messages. The private key never leaves this device. ---- */
    const te=new TextEncoder(),td=new TextDecoder(),b64=u=>{let t='';u.forEach(c=>t+=String.fromCharCode(c));return btoa(t);},unb64=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
    let X=null,nText=0,lastTyp=0;const seenIds=new Set();const msgEls=new Map(),REACT=['\u2764\uFE0F','\u{1F44D}','\u{1F602}','\u{1F62E}','\u{1F525}'];
    function reactPicker(id,el){
      const old=document.querySelector('.st-rpick');if(old)old.remove();if(!S||S.ended)return;
      const pk=h('div',{class:'st-rpick'},REACT.map(e=>h('button',{type:'button',onclick:ev=>{ev.stopPropagation();pk.remove();rpc('st_send',{p_session:S.id,p_kind:'react',p_body:id+'|'+e}).then(()=>poll()).catch(x=>toast(friendlyError(x),'err'));}},e)));
      el.append(pk);setTimeout(()=>{const c=ev=>{if(!pk.contains(ev.target)){pk.remove();document.removeEventListener('click',c,true);}};document.addEventListener('click',c,true);},0);
    }const typEl=h('span',{class:'st-typ'});const plain=[];
    const lockChip=h('button',{type:'button',class:'st-lock wait',onclick:()=>lockSheet()},'\u{1F512} Securing\u2026');
    function lockUI(){const st=X?X.state:'wait';lockChip.className='st-lock '+st;lockChip.textContent=st==='on'?'\u{1F512} Encrypted':st==='off'?'Not encrypted':'\u{1F512} Securing\u2026';}
    async function secure(s){
      const x={state:'wait',peer:null,aes:null,code:'',sid:s.id};x.ready=new Promise(r=>{x.res=r;});X=x;plain.length=0;pend.length=0;nText=0;msgEls.clear();lockUI();
      if(!(window.crypto&&crypto.subtle)){x.state='off';x.res();lockUI();return;}
      try{
        const kp=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
        x.priv=kp.privateKey;x.pub=b64(new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey)));
        for(let k=0;k<3;k++){try{await rpc('st_set_key',{p_session:s.id,p_key:x.pub});break;}catch(e){if(k===2)throw e;await new Promise(r=>setTimeout(r,800*(k+1)));}}
        await peerKey(s.them_key);
      }catch(e){if(X===x&&x.state==='wait'){/* stays waiting for the other person's key */}}
    }
    async function peerKey(k){
      const x=X;if(!x||!x.priv||!k||k===x.peer||k===x.pub)return;
      try{
        const their=await crypto.subtle.importKey('raw',unb64(k),{name:'ECDH',namedCurve:'P-256'},false,[]);
        const bits=await crypto.subtle.deriveBits({name:'ECDH',public:their},x.priv,256);
        const hk=await crypto.subtle.importKey('raw',bits,'HKDF',false,['deriveKey']);
        x.aes=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:te.encode(x.sid),info:te.encode('openwalls-stranger-v1')},hk,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
        const two=[x.pub,k].sort().join('|'),dg=new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode(two)));
        x.code=[0,1,2,3,4].map(i=>String((dg[i*2]*256+dg[i*2+1])%10000).padStart(4,'0')).join(' ');
        x.peer=k;x.state='on';x.res();lockUI();
      }catch(e){}
    }
    const waitReady=async()=>{const x=X;if(x&&x.state==='wait')await Promise.race([x.ready,new Promise(r=>setTimeout(r,9000))]);return x;};
    async function sealText(t){const x=await waitReady();
      if(!x||x.state==='off')return{body:t,nonce:null};
      if(x.state!=='on'){if(S&&S.ended)throw new Error('The other person has left this chat.');throw new Error('Securing this chat took too long. Try again in a moment.');}
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(x.sid)},x.aes,te.encode(t));
      return{body:b64(new Uint8Array(ct)),nonce:b64(iv)};}
    async function openText(m){const x=await waitReady();
      if(!x||x.state!=='on')return'\u{1F512} Encrypted message';
      try{const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(m.nonce),additionalData:te.encode(x.sid)},x.aes,unb64(m.body));return td.decode(pt);}
      catch(e){return'\u{1F512} Earlier message that can\u2019t be shown on this device';}}
    async function sendText(t){
      if(/(https?:\/\/|www\.)/i.test(t)&&nText<6)throw new Error('Links unlock after a few messages');
      const c=await sealText(t);return rpc('st_send',{p_session:S.id,p_kind:'text',p_body:c.body,p_nonce:c.nonce});}
    /* messages typed before the chat is secured wait on this phone, then go out encrypted */
    const pend=[];let flushing=false;
    function failPend(p,why){try{p.el.style.opacity='1';p.el.classList.add('st-fail');const n=p.el.querySelector('small');if(n)n.textContent='Not sent. '+why;}catch(e){}}
    function queueText(t){
      if(/(https?:\/\/|www\.)/i.test(t)&&nText<6){toast('Links unlock after a few messages','err');return false;}
      const box=document.getElementById('st-msgs'),el=h('div',{class:'st-m me st-pend',style:{opacity:'.6'}},h('span',{class:'tx'},t),h('small',{style:{display:'block',fontSize:'11px',opacity:'.8',marginTop:'2px'}},'Securing the chat\u2026'));
      if(box){box.append(el);box.scrollTop=box.scrollHeight;}
      pend.push({t,el,at:Date.now()});flushPend();return true;}
    async function flushPend(){
      if(flushing)return;flushing=true;
      try{while(pend.length){
        const p=pend[0],x=X;
        if(S&&S.ended){pend.shift();failPend(p,'The other person left before the chat was secured.');continue;}
        if(x&&x.state==='wait'){
          if(Date.now()-p.at<25000){await Promise.race([x.ready,new Promise(r=>setTimeout(r,1000))]);continue;}
          pend.shift();failPend(p,'The chat could not be secured. Please try again.');continue;}
        pend.shift();
        try{await sendText(p.t);p.el.remove();poll();}catch(e){failPend(p,(e&&e.message&&!e.code)?e.message:'Please try again.');}
      }}finally{flushing=false;}}
    function lockSheet(){
      sheet('Private chat',(body)=>{const st=X?X.state:'wait';
        if(st==='on')body.append(h('p',null,'Your messages are locked on your device and can only be opened by you and the person you are chatting with. We cannot read them.'),
          h('p',{class:'f-hint',style:{margin:'10px 0 4px'}},'To check nobody is in the middle, you and the other person can compare this code. It should be the same on both screens:'),h('p',{style:{font:'800 20px var(--disp)',letterSpacing:'1px',margin:'4px 0 12px'}},X.code));
        else if(st==='wait')body.append(h('p',null,'Setting up a private lock with the other person. This takes a moment.'));
        else body.append(h('p',null,'This browser cannot lock messages, so this chat is not encrypted. Do not share private details.'));
        body.append(h('p',{class:'f-hint'},'Games and shared room cards are not locked. If you report someone, the last messages from this chat are sent to us so we can review the report.'));});
    }
    const root=h('div',{class:'st'});v.append(root);
    const prevT=App.teardown;App.teardown=()=>{alive=false;clearInterval(timer);try{OWAds.stop();}catch(e){}try{S&&!S.ended&&rpc('st_skip',{p_session:S.id});}catch(e){}try{rpc('st_leave_queue');}catch(e){}prevT&&prevT();};
    const home=()=>{if(location.hash==='#/'||location.hash===''||location.hash==='#'){route();}else go('#/');};
    const head=()=>h('div',{class:'st-top'},h('button',{class:'st-back','aria-label':'Back to home',onclick:home},icon('back')),h('button',{class:'st-brand',onclick:home},'OpenWalls'),
      h('span',{class:'st-on'},h('i'),(online>0?online.toLocaleString():'')+(online>0?' online':'')),h('span',{class:'grow'}),langBtn());
    function langBtn(){const b=h('button',{type:'button',class:'st-lang','aria-label':'Language'});const g=h('span');g.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19"/></svg>';b.append(g,h('b',null,myLang().toUpperCase()));
      b.onclick=()=>sheet('Chat language',(body,close)=>{body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'You will be matched with people who speak this language first. If no one is around, you will be matched with anyone.'),...LANGS.map(([c,n])=>h('button',{class:'btn block'+(myLang()===c?' coral':''),style:{marginBottom:'8px'},onclick:async()=>{store.set('ow_lang',c);close();b.querySelector('b').textContent=c.toUpperCase();if(mode==='search'){try{await rpc('st_leave_queue');}catch(e){}search();}}},n)));});
      return b;}
    const pickCountry=cb=>sheet('Where are you?',(body,close)=>{
      const sel=h('select',{class:'st-sel'},h('option',{value:''},'Choose your country'),...CODES.map(c=>({c,n:cname(c)})).sort((a,b)=>a.n.localeCompare(b.n)).map(x=>h('option',{value:x.c,selected:x.c===country},flag(x.c)+'  '+x.n)));
      sel.onchange=()=>{if(!sel.value)return;country=sel.value;store.set('ow_country',country);close();cb&&cb();};
      body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'People you meet only see your country. Nothing more precise.'),sel);});
    /* ---- start screen ---- */
    function drawStart(){
      mode='start';v.classList.add('st-start');
      const age=h('input',{type:'checkbox',id:'st-age'});
      const chips=h('div',{class:'st-chips'});
      const dc=()=>chips.replaceChildren(...INTERESTS.map(k=>h('button',{type:'button',class:'st-chip'+(interests.includes(k)?' on':''),onclick:()=>{interests=interests.includes(k)?interests.filter(x=>x!==k):[...interests,k].slice(0,6);store.set('ow_interests',JSON.stringify(interests));dc();}},k)));dc();
      let near=store.get('ow_near_chat')==='1';
      const nearT=h('button',{type:'button',class:'st-tog'+(near?' on':''),role:'switch','aria-checked':String(near),onclick:()=>{near=!near;store.set('ow_near_chat',near?'1':'0');nearT.classList.toggle('on',near);nearT.setAttribute('aria-checked',String(near));}},h('i'));
      const go1=h('button',{class:'st-go'},'Start chatting');
      const metLink=h('button',{class:'st-met',style:{display:'none'},onclick:countriesSheet});
      const statsLine=h('p',{class:'st-stats'});
      if(Auth.user&&!Auth.guest||Auth.guest)rpc('st_countries').then(m=>{if(m.length){metLink.textContent=m.length+(m.length===1?' country':' countries')+' so far';metLink.style.display='';}}).catch(()=>{});
      try{sb.rpc('st_stats').then(r=>{const d=r.data;if(d&&d.people>0&&statsLine.isConnected)statsLine.replaceChildren(h('b',null,String(d.people)),' '+(d.people===1?'person':'people')+' talking in ',h('b',null,String(d.countries||1)),(d.countries===1?' country':' countries')+' right now');}).catch(()=>{});}catch(e){}
      go1.onclick=async()=>{
        if(!age.checked){toast('Please confirm you are 18 or older');return;}
        if(!country){pickCountry(()=>go1.onclick());return;}
        go1.disabled=true;if(!await ensureSession()){go1.disabled=false;authSheet('signup','Create a free account to start chatting');return;}
        store.set('ow_18','1');search();};
      if(store.get('ow_18')==='1')age.checked=true;
      root.replaceChildren(head(),h('div',{class:'st-body'},
        h('h1',{class:'st-h1'},preset?'Let’s find someone to talk about '+preset.toLowerCase()+' with':'Meet someone new'),
        h('p',{class:'st-sub'},'You get paired with a real person somewhere in the world, and you talk. Not feeling it? Skip to the next one.'),
        h('div',{class:'st-line'},h('span',{class:'st-fl',onclick:()=>pickCountry(drawStart)},flag(country)),curve('st-curve','0 0 300 60','M4 12 C 80 70, 220 70, 296 12',3.5),rotFlag(country)),
        h('div',{class:'f-label',style:{margin:'4px 0 6px'}},'Interests (optional)'),chips,
        h('div',{class:'st-gorow'},go1,metLink),
        h('div',{class:'st-nearrow'},nearT,h('span',null,'People near me')),
        h('label',{class:'st-age'},age,h('span',null,'I am 18 or older')),
        h('p',{class:'st-fine'},'No account needed. They see what country you are in and nothing else. People near me only pairs you with someone in your country. People who get reported a lot are banned.'),
        OWGlobe.create({size:340,me:country,light:true,label:c=>flag(c)+' '+cname(c)}),statsLine));
    }
    /* ---- searching ---- */
    const nearRow=()=>{let on=store.get('ow_near_chat')==='1';const t=h('button',{type:'button',class:'st-tog'+(on?' on':''),role:'switch','aria-checked':String(on)},h('i'));
      t.onclick=async()=>{on=!on;store.set('ow_near_chat',on?'1':'0');t.classList.toggle('on',on);t.setAttribute('aria-checked',String(on));try{await rpc('st_leave_queue');}catch(e){}if(mode==='search')search();};
      return h('div',{class:'st-nearrow'},t,h('span',null,'People near me'));};
    async function search(){
      mode='search';v.classList.remove('st-start');S=null;lastId=0;seenIds.clear();gver=0;gsince='1970-01-01T00:00:00Z';G.clear();msgs=[];
      root.replaceChildren(head(),h('div',{class:'st-chatwrap'},topLine(null),h('div',{class:'st-msgs'}),h('div',{class:'st-statwrap'},h('div',{class:'st-status'},'Looking for someone to talk to…'))),composer(true));
      try{const r=await rpc('st_find',{p_country:country,p_interests:interests.map(x=>x.toLowerCase()),p_near:store.get('ow_near_chat')==='1',p_lang:myLang()});if(r.session){open(r.session);return;}}catch(e){try{const st=await rpc('st_state');if(st.session&&!st.session.ended){open(st.session);return;}}catch(x){}toast(friendlyError(e),'err');drawStart();return;}
      clearInterval(timer);timer=setInterval(poll,2500);
      const t0=Date.now(),wi=setInterval(()=>{const el=root.querySelector('.st-status');if(!alive||mode!=='search'||!el){clearInterval(wi);return;}const sec=(Date.now()-t0)/1000;if(sec>15)el.textContent=online>1?'Still looking. '+online+' people are online, so a match should come soon.':'No one else is online right now. Stay here and you will be matched as soon as someone joins.';},3000);
    }
    function open(s){
      S=s;mode='chat';v.classList.remove('st-start');lastId=0;seenIds.clear();gver=0;gsince='1970-01-01T00:00:00Z';G.clear();msgs=[];
      const shared=(s.shared||[]).map(x=>x.charAt(0).toUpperCase()+x.slice(1));
      root.replaceChildren(head(),h('div',{class:'st-chatwrap'},topLine(s),h('div',{class:'st-chiprow'},h('button',{class:'st-gchip',onclick:()=>gamesBtn()},'\u{1F3B2} Games'),lockChip,typEl),h('div',{class:'st-msgs',id:'st-msgs'},
        h('div',{class:'st-note'},'You found someone from '+cname(s.them_country)+'. Say hi, or start with this:'),h('div',{class:'st-qcard'},h('b',null,questionsFor(s,1)[0]),h('span',null,'You both see this question.')),
        shared.length?h('div',{class:'st-note'},'You both enjoy '+(shared.length>1?shared.slice(0,-1).join(', ')+' and '+shared[shared.length-1]:shared[0])+'.'):null)),composer(false));
      clearInterval(timer);timer=setInterval(poll,2000);poll();
      secure(s).then(()=>{try{const f=sessionStorage.getItem('ow_first');if(f){sessionStorage.removeItem('ow_first');sendText(f).catch(()=>{});}}catch(e){}});
    }
    const topLine=s=>h('div',{class:'st-vs'},h('div',{class:'st-p'},h('span',{class:'st-fl'},flag(country)),h('b',null,'You')),
      s?(()=>{const e=reach();e.classList.remove('reach');e.classList.add('done');return e;})():reach(),
      h('div',{class:'st-p'},s?h('span',{class:'st-fl flp2'},flag(s.them_country)):h('span',{class:'st-fl dim'}),s?h('b',null,cname(s.them_country)):null,s?h('button',{class:'st-rep',onclick:reportSheet},'Report'):null));
    let inp=null,sendBtn=null,skipBtn=null;
    const GL=[['mindmeld','Mind meld','\u{1F91D}'],['connect4','Connect 4','\u{1F534}'],['tictactoe','Tic-tac-toe','#'],['rps','Rock paper scissors','\u2702\uFE0F'],['wyr','Would you rather','\u2696\uFE0F'],['question','Question','\u2753'],['memory','Memory','\u{1F0CF}'],['wordduel','Word duel','\u{1F524}'],['drawit','Draw it','\u270F\uFE0F']];
    const READY=['mindmeld','connect4','tictactoe','rps','wyr','question','memory','wordduel','drawit'];
    const gamesBar=h('div',{class:'st-games',style:{display:store.get('ow_games_open')==='1'?'flex':'none'}},GL.map(([k,n,ic])=>h('button',{class:READY.includes(k)?'':'soon',onclick:()=>startGame(k)},h('i',null,ic),h('span',null,n))));
    const canRoom=()=>!!(Auth.user&&!Auth.guest&&Auth.profile&&Auth.profile.username);
    if(canRoom())gamesBar.append(h('button',{onclick:async()=>{if(!S||S.ended)return;const pr=Auth.profile;try{await rpc('st_send',{p_session:S.id,p_kind:'room',p_body:JSON.stringify({u:pr.username,n:(pr.display_name||pr.username)+'\u2019s room'})});poll();}catch(e){toast(friendlyError(e),'err');}}},h('i',null,'\u{1F3E0}'),h('span',null,'My room')));
    const gamesBtn=()=>{if(!S||S.ended)return;const on=gamesBar.style.display==='none';gamesBar.style.display=on?'flex':'none';store.set('ow_games_open',on?'1':'0');};
    async function startGame(k){
      if(!S||S.ended)return;if(!READY.includes(k)){toast('Coming soon');return;}
      try{const g=await rpc('st_game_start',{p_session:S.id,p_type:k});gver=Math.max(gver,g.ver);setGame(g);poll();}catch(e){toast(friendlyError(e),'err');}
    }
    /* ---- game cards in the timeline ---- */
    function gameSlot(id){const e=G.get(id)||{};if(!e.el){e.el=h('div',{class:'st-card'},h('p',{class:'st-cl'},'Loading game\u2026'));G.set(id,e);}if(e.data)paintGame(e);return e.el;}
    function setGame(g){const e=G.get(g.id)||{};if(e.data&&g.ver<e.data.ver)return;e.data=g;G.set(g.id,e);if(e.el)paintGame(e);}
    async function move(g,mv){try{const r=await rpc('st_game_move',{p_game:g.id,p_move:mv});gver=Math.max(gver,r.ver);setGame(r);}catch(e){toast(friendlyError(e),'err');poll();}}
    const btn=(t,fn,cls)=>h('button',{class:'st-gb '+(cls||''),onclick:fn},t);
    function paintGame(e){
      const g=e.data,st=g.state,me=g.role,opp=me==='a'?'b':'a',el=e.el;let kids=[];
      const again=lbl=>h('button',{class:'st-again',onclick:()=>move(g,{again:true})},lbl||'Play again');
      if(g.type==='tictactoe'){
        const mark=st.marks[me];
        const t=st.status==='play'?(st.turn===me?'Your turn. You\u2019re '+mark+'.':'Their turn.'):st.status==='won'?(st.winner===me?'You won!':'They won.'):'It\u2019s a draw.';
        kids=[h('h4',null,'Tic-tac-toe'),h('p',{class:'st-cl'},t),h('div',{class:'st-ttt'},st.board.map((c,i)=>h('button',{class:c==='X'?'x':c==='O'?'o':'',disabled:c!==''||st.status!=='play'||st.turn!==me,onclick:()=>move(g,{i})},c==='X'?'\u2715':c==='O'?'\u25EF':''))),st.status!=='play'?again():null];
      }else if(g.type==='connect4'){
        const mine=me==='a'?1:2,t=st.status==='play'?(st.turn===me?'Your turn. You\u2019re '+(mine===1?'red':'yellow')+'.':'Their turn.'):st.status==='won'?(st.winner===me?'You won!':'They won.'):'It\u2019s a draw.';
        const grid=h('div',{class:'st-c4'},st.board.map((c,i)=>h('button',{class:c===1?'r':c===2?'y':'','aria-label':'Column '+(i%7+1),disabled:st.status!=='play'||st.turn!==me,onclick:()=>move(g,{c:i%7})})));
        kids=[h('h4',null,'Connect 4'),h('p',{class:'st-cl'},t),grid,st.status!=='play'?again():null];
      }else if(g.type==='rps'){
        const L={r:'\u270A',p:'\u270B',s:'\u270C\uFE0F'};
        if(st.status==='pick'){const my=st[me];kids=[h('h4',null,'Rock paper scissors'),h('p',{class:'st-cl'},my?(st[opp]===true?'Revealing\u2026':'Waiting for them\u2026'):(st[opp]===true?'They have chosen. Your turn.':'Choose one')),
          h('div',{class:'st-rps'},['r','p','s'].map(k=>h('button',{class:my===k?'on':'',disabled:!!my,onclick:()=>move(g,{pick:k})},L[k])))];}
        else{const res=st.result==='draw'?'It\u2019s a draw.':st.result===me?'You win this round!':'They win this round.';
          kids=[h('h4',null,'Rock paper scissors'),h('div',{class:'st-rev'},h('span',null,L[st[me]]),h('i',null,'vs'),h('span',null,L[st[opp]])),h('p',{class:'st-cl'},res+' You '+st.score[me]+', them '+st.score[opp]+'.'),again('Another round')];}
      }else if(g.type==='wyr'){
        const my=st[me],th=st[opp],rev=st.status==='reveal';
        kids=[h('h4',null,'Would you rather'),h('div',{class:'st-wyr'},st.q.map((o,i)=>h('button',{class:(my===i?'mine ':'')+(rev&&th===i?'theirs':''),disabled:my!==null&&my!==undefined||rev,onclick:()=>move(g,{pick:i})},o,rev&&my===i&&th===i?h('em',null,'You both'):my===i?h('em',null,'You'):rev&&th===i?h('em',null,'Them'):null))),
          h('p',{class:'st-cl'},rev?(my===th?'You picked the same.':'You picked differently.'):(my!==null&&my!==undefined?'Waiting for them\u2026':'Pick one')),rev?again('Another one'):null];
      }else if(g.type==='mindmeld'){
        const my=st[me],hist=st.rounds||[];
        const lines=hist.map(r=>h('div',{class:'st-mm'},h('span',null,r[me==='a'?0:1]),h('i',null,'\u00B7'),h('span',null,r[me==='a'?1:0])));
        let body;
        if(st.status==='matched'){const w=hist[hist.length-1][0];body=[h('p',{class:'st-cl big'},'You both said \u201C'+w+'\u201D!'),again('Play again')];}
        else if(st.status==='reveal')body=[h('p',{class:'st-cl'},'Not the same. Try to meet in the middle.'),again('Next round')];
        else{const inp=h('input',{class:'st-gi',maxlength:'30',placeholder:my?'Waiting for them\u2026':'Your word',disabled:!!my});const send=h('button',{class:'st-gb',disabled:!!my,onclick:()=>{if(inp.value.trim())move(g,{word:inp.value.trim()});}},'Send a word');
          inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();send.onclick();}});body=[h('div',{class:'st-row'},inp,send)];}
        kids=[h('h4',null,'Mind meld'),h('p',{class:'st-cl'},'Both think of: '+st.prompt+'. Send a word, then meet in the middle until you send the same one.'),...lines,...body];
      }else if(g.type==='question'){
        const my=st[me],rev=st.status==='reveal';
        let body;
        if(rev)body=[h('div',{class:'st-qa'},h('b',null,'You'),h('p',null,st[me])),h('div',{class:'st-qa'},h('b',null,'Them'),h('p',null,st[opp])),again('Another question')];
        else{const ta=h('input',{class:'st-gi',maxlength:'300',placeholder:my?'Waiting for them\u2026':'Your answer',disabled:!!my});const send=h('button',{class:'st-gb',disabled:!!my,onclick:()=>{if(ta.value.trim())move(g,{text:ta.value.trim()});}},'Answer');
          ta.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();send.onclick();}});body=[h('div',{class:'st-row'},ta,send)];}
        kids=[h('h4',null,'Question'),h('p',{class:'st-cl big'},st.q),...body];
      }else if(g.type==='memory'){
        const mc=me==='a'?1:2,sc=st.score;
        const t=st.status==='play'?(st.turn===me?'Your turn. Flip two cards.':'Their turn.'):(sc[me]>sc[opp]?'You won!':sc[me]<sc[opp]?'They won.':'It’s a tie.');
        kids=[h('h4',null,'Memory'),h('p',{class:'st-cl'},t+' You '+sc[me]+', them '+sc[opp]+'.'),h('div',{class:'st-mem'},st.cards.map((c,i)=>h('button',{class:c?(st.matched[i]?'ok '+(st.matched[i]===mc?'mine':'theirs'):'up'):'',disabled:!!c||st.status!=='play'||st.turn!==me,onclick:()=>move(g,{i})},c||'?'))),st.status!=='play'?again():null];
      }else if(g.type==='wordduel'){
        const rows=(arr,cls)=>h('div',{class:'st-wd '+cls},Array.from({length:6},(_,r)=>h('div',{class:'row'},Array.from({length:5},(_,c)=>{const x=arr[r];return h('i',{class:x?x.p[c]:''},x&&x.w?x.w[c].toUpperCase():'');}))));
        const mine=st[me]||[],theirs=st[opp]||[],play=st.status==='play',solved=mine.some(x=>x.p==='ggggg'),left=6-mine.length;
        let t;if(play)t=solved?'You got it! Waiting to see if they do.':left<=0?'Out of guesses. Waiting for them.':'Guess the 5 letter word. First to get it wins. '+left+' left.';else t=st.winner===me?'You won!':st.winner===opp?'They won first.':'Nobody got it.';
        const kk=[h('h4',null,'Word duel'),h('p',{class:'st-cl'},t),rows(mine,'')];
        if(play&&!solved&&left>0){const wi=h('input',{class:'st-gi',maxlength:'5',placeholder:'5 letters',autocapitalize:'off',autocomplete:'off'});const go=()=>{const w=wi.value.trim().toLowerCase();if(/^[a-z]{5}$/.test(w))move(g,{w});else toast('Use a 5 letter word');};wi.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();go();}});kk.push(h('div',{class:'st-row'},wi,h('button',{class:'st-gb',onclick:go},'Guess')));}
        kk.push(h('p',{class:'st-cl sm'},'Their progress'),rows(theirs,'sm'));
        if(!play)kk.splice(2,0,h('p',{class:'st-cl big'},'The word was '+String(st.word||'').toUpperCase()));
        if(!play)kk.push(again('Next word'));
        kids=kk;
      }else if(g.type==='drawit'){
        const amD=st.drawer===me,draw=st.status==='draw';
        if(!e.cv){
          const cv=h('canvas',{class:'st-cv',width:'300',height:'220'});e.cv=cv;e.ns=-1;e.col='#1d1a2b';cv.style.touchAction='none';
          const cx=cv.getContext('2d');
          e.stroke=s=>{if(!s||!Array.isArray(s.p)||!s.p.length)return;cx.strokeStyle=/^#[0-9a-f]{3,6}$/i.test(s.c)?s.c:'#000';cx.lineWidth=Math.min(12,+s.w||3);cx.lineCap=cx.lineJoin='round';cx.beginPath();s.p.forEach((p,i)=>{const x=(+p[0]||0)*cv.width/1000,y=(+p[1]||0)*cv.height/1000;if(i)cx.lineTo(x,y);else{cx.moveTo(x,y);if(s.p.length===1)cx.lineTo(x+.1,y);}});cx.stroke();};
          e.redraw=()=>{cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);(e.data.state.strokes||[]).forEach(e.stroke);e.ns=(e.data.state.strokes||[]).length;};
          const pos=ev=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1000,Math.round((ev.clientX-r.left)/r.width*1000))),Math.max(0,Math.min(1000,Math.round((ev.clientY-r.top)/r.height*1000)))];};
          cv.addEventListener('pointerdown',ev=>{const d=e.data;if(!d||d.state.drawer!==d.role||d.state.status!=='draw')return;ev.preventDefault();e.drawing=true;e.cur={c:e.col,w:3,p:[pos(ev)]};try{cv.setPointerCapture(ev.pointerId);}catch(x){}e.stroke(e.cur);});
          cv.addEventListener('pointermove',ev=>{if(!e.drawing)return;const p=pos(ev),a=e.cur.p[e.cur.p.length-1];if(Math.abs(p[0]-a[0])+Math.abs(p[1]-a[1])<6||e.cur.p.length>=120)return;e.cur.p.push(p);e.stroke({c:e.cur.c,w:e.cur.w,p:[a,p]});});
          const up=()=>{if(!e.drawing)return;e.drawing=false;const s=e.cur;e.cur=null;e.busy=true;move(e.data,{strokes:[s]}).finally(()=>{e.busy=false;e.ns=(e.data.state.strokes||[]).length;});};
          cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
        }
        if(!e.drawing&&!e.busy&&e.ns!==(st.strokes||[]).length)e.redraw();
        let t;if(draw)t=amD?'Draw this: '+String(st.word).toUpperCase():'Guess what they are drawing.';else if(st.status==='won')t='Correct! It was '+String(st.word).toUpperCase()+'.';else t='Round over. It was '+String(st.word).toUpperCase()+'.';
        const kk=[h('h4',null,'Draw it'),h('p',{class:'st-cl'},t+' You '+st.score[me]+', them '+st.score[opp]+'.'),e.cv];
        if(draw&&amD){kk.push(h('div',{class:'st-pal'},['#1d1a2b','#e0452b','#2b7be0','#2ba24c','#e0a82b'].map(c=>h('button',{class:e.col===c?'on':'',style:{background:c},'aria-label':'Colour',onclick:()=>{e.col=c;paintGame(e);}})),h('button',{class:'st-gb',onclick:()=>move(g,{clear:true})},'Clear')));}
        if(draw&&!amD){const gi=h('input',{class:'st-gi',maxlength:'40',placeholder:'Your guess',autocomplete:'off'});const go=()=>{const w=gi.value.trim();if(w){gi.value='';move(g,{guess:w});}};gi.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();go();}});kk.push(h('div',{class:'st-row'},gi,h('button',{class:'st-gb',onclick:go},'Guess')));}
        if((st.guesses||[]).length)kk.push(h('div',{class:'st-gl'},st.guesses.map(x=>h('span',{class:x.r===me?'me':''},x.t))));
        if(draw)kk.push(h('button',{class:'st-again',onclick:()=>move(g,{giveup:true})},'Skip this word'));else kk.push(again('Swap and play again'));
        kids=kk;
      }
      el.replaceChildren(...kids.filter(Boolean));
    }
    function composer(disabled){
      inp=h('input',{type:'text',class:'st-in',maxlength:'2000',placeholder:disabled?'One moment':'Say something','aria-label':'Message',disabled:!!disabled,autocomplete:'off'});
      sendBtn=h('button',{class:'st-send','aria-label':'Send',disabled:!!disabled},'↑');
      skipBtn=h('button',{class:'st-skip'},'Skip');
      skipBtn.onclick=async()=>{skipBtn.disabled=true;try{if(S&&!S.ended){await rpc('st_skip',{p_session:S.id});if(nText>=2){S.ended=true;skipBtn.disabled=false;ended(false);return;}}else await rpc('st_leave_queue');}catch(e){}await search();};
      const doSend=async()=>{const t=inp.value.trim();if(!t||sending||!S||S.ended)return;if((X&&X.state==='wait')||pend.length){if(queueText(t)){inp.value='';const sg0=document.querySelector('.st-sugs');if(sg0)sg0.remove();}return;}sending=true;inp.value='';const sg=document.querySelector('.st-sugs');if(sg)sg.remove();
        try{await sendText(t);poll();}catch(e){toast(e&&e.message&&!e.code?e.message:friendlyError(e),'err');inp.value=t;}sending=false;inp.focus();};
      inp.addEventListener('input',()=>{if(S&&!S.ended&&Date.now()-lastTyp>2500){lastTyp=Date.now();rpc('st_typing',{p_session:S.id}).catch(()=>{});}});
      sendBtn.onclick=doSend;inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSend();}});
      const sugs=null;
      sendBtn.addEventListener('click',()=>{if(sugs&&inp.value==='')sugs.remove();});
      const EMO=['\u{1F600}','\u{1F602}','\u{1F60D}','\u{1F60A}','\u{1F609}','\u{1F618}','\u{1F60E}','\u{1F914}','\u{1F62E}','\u{1F622}','\u{1F62D}','\u{1F621}','\u{1F44D}','\u{1F44B}','\u{1F64F}','\u{1F44F}','\u{1F64C}','\u{1F4AA}','\u2764\uFE0F','\u{1F525}','\u{1F389}','\u{1F37F}','\u26BD','\u{1F3B5}','\u{1F30D}','\u{1F917}','\u{1F644}','\u{1F92D}','\u{1F973}','\u{1F4AF}','\u2728','\u{1F60B}'];
      const emoPanel=h('div',{class:'st-emopanel',style:{display:'none'}},EMO.map(e=>h('button',{type:'button',onclick:()=>{inp.value+=e;inp.focus();}},e)));
      const emoBtn=h('button',{type:'button',class:'st-emo','aria-label':'Emoji',onclick:()=>{emoPanel.style.display=emoPanel.style.display==='none'?'grid':'none';}},'\u{1F642}');
      return h('div',{class:'st-compwrap'},sugs,gamesBar,emoPanel,h('div',{class:'st-comp'},skipBtn,h('div',{class:'st-inwrap'},inp,emoBtn),sendBtn));
    }
    let sentOne=false,gotOne=false;
    function addMsgs(list){
      const box=document.getElementById('st-msgs');if(!box)return;const stick=box.scrollHeight-box.scrollTop-box.clientHeight<80;
      /* the moment their message arrives, the typing dots go */
      if(list.some(m=>!m.mine&&!seenIds.has(m.id))){const tb0=box.querySelector('.st-tbub');if(tb0)tb0.remove();}
      list.forEach(m=>{if(seenIds.has(m.id))return;seenIds.add(m.id);lastId=Math.max(lastId,m.id);
        if(m.kind==='text'){if(m.mine)sentOne=true;else gotOne=true;if(sentOne&&gotOne){try{localStorage.setItem('ow_chatted','1');}catch(e){}}}
        if(m.kind==='text'){nText++;const tx=h('span',{class:'tx'},m.nonce?'\u2026':m.body),el=h('div',{class:'st-m '+(m.mine?'me':'them')},tx);msgEls.set(m.id,el);el.addEventListener('click',()=>reactPicker(m.id,el));const sl={me:!!m.mine,t:m.nonce?'':m.body};plain.push(sl);if(plain.length>40)plain.shift();if(m.nonce)openText(m).then(t=>{tx.textContent=t;sl.t=t;});box.append(el);}
        else if(m.kind==='react'){const pr=String(m.body).split('|'),t=msgEls.get(+pr[0]);if(t&&REACT.includes(pr[1])){let r=t.querySelector('.st-rx');if(!r){r=h('span',{class:'st-rx'});t.append(r);}r.textContent+=pr[1];}}
        else if(m.kind==='game')box.append(gameSlot(m.body));
        else if(m.kind==='room')box.append(roomCard(m));
        else if(m.kind==='system')box.append(h('div',{class:'st-note'},m.body));});
      if(stick||list.some(m=>m.mine))box.scrollTop=box.scrollHeight;
    }
    const roomCard=m=>{let d={};try{d=JSON.parse(m.body);}catch(e){}return h('button',{class:'st-m st-room '+(m.mine?'me':'them'),onclick:()=>{if(d.u)window.open(location.origin+'/#/@'+d.u,'_blank');}},h('b',null,m.mine?'You shared your room':'Shared a room'),h('span',null,d.n||('@'+d.u)));};
    let noPoll=false;
    async function poll(){
      if(!alive)return;
      try{
        let st=null,bp=null;
        if(mode==='chat'&&S&&!S.ended&&!noPoll){try{bp=await rpc('st_poll',{p_session:S.id,p_after:lastId,p_since:gsince});st=bp&&bp.state;}catch(e){noPoll=true;bp=null;}}
        if(!st)st=await rpc('st_state');online=st.online||0;const on=root.querySelector('.st-on');if(on)on.replaceChildren(h('i'),online.toLocaleString()+' online');
        if(mode==='search'&&st.session&&!st.session.ended){open(st.session);return;}
        if(mode==='chat'&&S){
          if(st.session&&st.session.id===S.id&&st.session.ended&&!S.ended){S.ended=true;ended(true);}
          else if(!st.session&&!S.ended){S.ended=true;ended(true);}
          if(st.session&&st.session.id===S.id&&st.session.them_key)peerKey(st.session.them_key);
          if(X&&X.pub&&X.state==='wait'&&st.session&&st.session.id===S.id&&!st.session.me_key&&Date.now()-(X.rt||0)>4000){X.rt=Date.now();rpc('st_set_key',{p_session:S.id,p_key:X.pub}).catch(()=>{});}
          {const on=!!(st.session&&st.session.id===S.id&&st.session.them_typing&&!S.ended),bx=document.getElementById('st-msgs');let tb=bx&&bx.querySelector('.st-tbub');if(on&&bx&&!tb){tb=h('div',{class:'st-tbub','aria-label':'Typing'},h('i'),h('i'),h('i'));bx.append(tb);bx.scrollTop=bx.scrollHeight;}else if(on&&tb&&tb!==bx.lastElementChild){bx.append(tb);}else if(!on&&tb)tb.remove();typEl.textContent='';}
          const gr=bp&&bp.games?bp.games:await rpc('st_games_changed',{p_session:S.id,p_since:gsince});try{gsince=new Date(new Date(gr.now).getTime()-3000).toISOString();}catch(x){}(gr.games||[]).forEach(g=>{if(!(G.get(g.id)&&G.get(g.id).data&&G.get(g.id).data.ver===g.ver))setGame(g);});
          const ms=bp&&bp.msgs?bp.msgs:await rpc('st_messages_since',{p_session:S.id,p_after:lastId});if(ms.length)addMsgs(ms);
        }
      }catch(e){}
    }
    function ended(byThem){
      clearInterval(timer);const box=document.getElementById('st-msgs');
      if(box){box.append(h('div',{class:'st-note'},byThem?'They left the chat.':'Chat ended.'),nText>=2?h('div',{class:'st-cardrow'},h('button',{class:'st-next alt',onclick:()=>shareCard(false)},'Share card'),h('button',{class:'st-next alt',onclick:()=>shareCard(true)},'Download card')):null,h('button',{class:'st-next',onclick:()=>search()},'Meet someone else'),Auth.guest?h('div',{class:'st-signup'},h('b',null,'Enjoyed that?'),h('span',null,'Create a free account to get your own 3D room, keep a profile and find people again.'),h('button',{class:'st-next',onclick:()=>authSheet('signup','Create your free account')},'Sign up')):null);try{const ah=h('div',{class:'ad-host st-ad'});box.append(ah);OWAds.banner(ah,null);}catch(e){}box.scrollTop=box.scrollHeight;}
      if(inp){inp.disabled=true;sendBtn.disabled=true;inp.placeholder='This chat has ended';}
    }
    /* a picture with no message content: only the countries, time and shared interests */
    async function shareCard(download){
      if(!S)return;
      const W=1200,H=630,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
      const rr=(a,b,w,h2,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h2,r);x.arcTo(a+w,b+h2,a,b+h2,r);x.arcTo(a,b+h2,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();};
      x.fillStyle='#ffffff';x.fillRect(0,0,W,H);
      const gr=x.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#ff5a4f');gr.addColorStop(1,'#ffc93c');x.fillStyle=gr;x.fillRect(0,0,W,18);
      const F='system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',E='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      const circ=(cx,cy,r,code)=>{x.save();x.shadowColor='rgba(30,20,60,.22)';x.shadowBlur=24;x.shadowOffsetY=8;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.restore();x.save();x.beginPath();x.arc(cx,cy,r-6,0,Math.PI*2);x.clip();x.textAlign='center';x.textBaseline='middle';x.font=(r*1.8)+'px '+E;x.fillText(flag(code),cx,cy+r*.08);x.restore();};
      x.fillStyle='#8a86a0';x.textAlign='center';x.font='700 26px '+F;x.fillText('OPENWALLS',W/2,76);
      x.strokeStyle='#ff5a4f';x.lineWidth=6;x.lineCap='round';x.setLineDash([2,16]);x.beginPath();x.moveTo(440,190);x.quadraticCurveTo(W/2,110,760,190);x.stroke();x.setLineDash([]);
      circ(360,200,86,country);circ(840,200,86,S.them_country);
      x.textBaseline='alphabetic';x.fillStyle='#1d1a2b';x.font='800 52px '+F;x.fillText(cname(country)+' × '+cname(S.them_country),W/2,360);
      const mins=Math.max(1,Math.round((Date.now()-new Date(S.started_at||Date.now()))/60000)),dur=mins>=60?Math.floor(mins/60)+'h '+(mins%60)+'m':mins+' min';
      const gm=G.size,stats=[[dur,'talking','#ffe9e4','#d2431f'],[String(nText),nText===1?'message':'messages','#e6f0ff','#2b6be0'],[String(gm),gm===1?'game played':'games played','#e8f7ec','#1f8f46']];
      stats.forEach(([v,l,bg,fg],i)=>{const bx=90+i*340;x.fillStyle=bg;rr(bx,400,300,140,30);x.fill();x.fillStyle=fg;x.font='800 64px '+F;x.fillText(v,bx+150,470);x.fillStyle='#5a5670';x.font='600 28px '+F;x.fillText(l,bx+150,512);});
      const sh=(S.shared||[]).slice(0,3);if(sh.length){x.fillStyle='#8a86a0';x.font='500 26px '+F;x.fillText('Both into '+sh.join(', '),W/2,578);}
      x.fillStyle='#e5262b';x.font='800 32px '+F;x.fillText('Meet someone new at openwalls.app',W/2,sh.length?614:590);
      const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)return;const f=new File([blob],'openwalls-chat.png',{type:'image/png'});
      if(!download){try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:'Meet someone new at openwalls.app'});return;}}catch(e){if(e&&e.name==='AbortError')return;}}
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='openwalls-chat.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Card saved to your downloads','ok');
    }
    function reportSheet(){
      if(!S)return;
      sheet('Report or block',(body,close)=>{
        const why=h('select',{class:'st-sel'},...['Spam or ads','Harassment or abuse','Sexual content','Under 18','Something else'].map(x=>h('option',null,x)));
        body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'You will not be matched with this person again. Reports are reviewed. The last messages from this chat are sent with your report so we can check it.'),why,
          h('button',{class:'btn coral block',style:{marginTop:'12px'},onclick:()=>guard(null,async()=>{await rpc('st_report',{p_session:S.id,p_reason:why.value,p_evidence:{msgs:plain.filter(x=>x.t).slice(-30).map(x=>({mine:x.me,t:String(x.t).slice(0,500)}))}});await rpc('st_block',{p_session:S.id});close();toast('Reported and blocked','ok');await search();})},'Report and block'),
          h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>guard(null,async()=>{await rpc('st_block',{p_session:S.id});close();toast('Blocked','ok');await search();})},'Just block'));});
    }
    /* pressing Meet someone anywhere opens the chat straight away: no start page */
    async function begin(){
      if(!alive)return;
      if(!country){pickCountry(begin);return;}
      if(store.get('ow_18')!=='1'){
        let ok=false;
        sheet('Before you start',(body,close)=>{
          body.append(h('p',{style:{marginBottom:'14px'}},'OpenWalls connects you with real people. It is for adults only. Please confirm you are 18 or older.'),
            h('button',{class:'btn coral block',onclick:()=>{ok=true;store.set('ow_18','1');close();begin();}},'I am 18 or older'),
            h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>close()},'Go back'));
        },{onClose:()=>{if(!ok&&alive&&mode==='start')home();}});
        return;
      }
      if(!await ensureSession()){authSheet('signup','Create a free account to start chatting');drawStart();return;}
      try{const st=await rpc('st_state');if(st.session&&!st.session.ended){open(st.session);return;}}catch(e){}
      search();
    }
    mode='start';begin();
  }
  return{view,flag,cname,INTERESTS,detectCountry,rotFlag,CODES,countriesSheet};
})();
