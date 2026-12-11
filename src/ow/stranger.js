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
  const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  async function detectCountry(){
    const saved=store.get('ow_country');if(saved&&/^[A-Z]{2}$/.test(saved))return saved;
    try{const t=await (await fetch('/cdn-cgi/trace',{cache:'no-store'})).text();const m=t.match(/^loc=([A-Z]{2})$/m);if(m&&m[1]!=='XX'&&m[1]!=='T1'){return m[1];}}catch(e){}
    try{const z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(TZ[z])return TZ[z];}catch(e){}
    return null;
  }
  /* guests: a temporary account made only for this device. Needs "Allow anonymous sign-ins" in Supabase. */
  async function ensureSession(){
    if(Auth.user)return true;
    try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);return true;}
    catch(e){console.warn(e);return false;}
  }
  const curve=(cls,vb,d,w)=>{const e=h('span',{class:cls});e.innerHTML='<svg viewBox="'+vb+'" preserveAspectRatio="none" width="100%" height="100%"><path d="'+d+'" fill="none" stroke="#e5262b" stroke-width="'+w+'" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';return e;};
  const ago=t=>{const s=Math.max(0,Math.round((Date.now()-new Date(t))/1000));return s<60?s+'s':s<3600?Math.floor(s/60)+'m':Math.floor(s/3600)+'h';};

  async function view(preset){
    const v=setView(true);document.title='OpenWalls · Meet someone';
    let country=await detectCountry(),interests=(()=>{try{return JSON.parse(store.get('ow_interests')||'[]');}catch(e){return[];}})(),topic=preset||null;
    if(topic&&!interests.includes(topic))interests=[topic,...interests].slice(0,6);
    let S=null,lastId=0,timer=null,mode='start',online=0,alive=true,sending=false,msgs=[];
    const root=h('div',{class:'st'});v.append(root);
    const prevT=App.teardown;App.teardown=()=>{alive=false;clearInterval(timer);try{S&&!S.ended&&rpc('st_skip',{p_session:S.id});}catch(e){}try{rpc('st_leave_queue');}catch(e){}prevT&&prevT();};
    const head=()=>h('div',{class:'st-top'},h('button',{class:'st-brand',onclick:()=>{go(Auth.user&&!Auth.guest?'#/wall':'#/');}},'OpenWalls'),
      h('span',{class:'st-on'},h('i'),(online>0?online.toLocaleString():'')+(online>0?' online':'')),h('span',{class:'grow'}));
    const pickCountry=cb=>sheet('Where are you?',(body,close)=>{
      const sel=h('select',{class:'st-sel'},h('option',{value:''},'Choose your country'),...CODES.map(c=>({c,n:cname(c)})).sort((a,b)=>a.n.localeCompare(b.n)).map(x=>h('option',{value:x.c,selected:x.c===country},flag(x.c)+'  '+x.n)));
      sel.onchange=()=>{if(!sel.value)return;country=sel.value;store.set('ow_country',country);close();cb&&cb();};
      body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'People you meet only see your country. Nothing more precise.'),sel);});
    /* ---- start screen ---- */
    function drawStart(){
      mode='start';
      const age=h('input',{type:'checkbox',id:'st-age'});
      const chips=h('div',{class:'st-chips'});
      const dc=()=>chips.replaceChildren(...INTERESTS.map(k=>h('button',{type:'button',class:'st-chip'+(interests.includes(k)?' on':''),onclick:()=>{interests=interests.includes(k)?interests.filter(x=>x!==k):[...interests,k].slice(0,6);store.set('ow_interests',JSON.stringify(interests));dc();}},k)));dc();
      const go1=h('button',{class:'st-go'},'Start chatting');
      go1.onclick=async()=>{
        if(!age.checked){toast('Please confirm you are 18 or older');return;}
        if(!country){pickCountry(()=>go1.onclick());return;}
        go1.disabled=true;if(!await ensureSession()){go1.disabled=false;toast('Could not start. Check your connection and try again.','err');return;}
        store.set('ow_18','1');search();};
      if(store.get('ow_18')==='1')age.checked=true;
      root.replaceChildren(head(),h('div',{class:'st-body'},
        h('h1',{class:'st-h1'},preset?'Let’s find someone to talk about '+preset.toLowerCase()+' with':'Meet someone new'),
        h('p',{class:'st-sub'},'You get paired with a real person somewhere in the world, and you talk. Not feeling it? Skip to the next one.'),
        h('div',{class:'st-line'},h('span',{class:'st-fl',onclick:()=>pickCountry(drawStart)},flag(country)),curve('st-curve','0 0 300 60','M4 12 C 80 70, 220 70, 296 12',3.5),h('span',{class:'st-fl dim'},'?')),
        h('div',{class:'f-label',style:{margin:'4px 0 6px'}},'Interests (optional)'),chips,
        go1,
        h('label',{class:'st-age'},age,h('span',null,'I am 18 or older')),
        h('p',{class:'st-fine'},'No account needed. They see what country you are in and nothing else. People who get reported a lot are banned.')));
    }
    /* ---- searching ---- */
    async function search(){
      mode='search';S=null;lastId=0;msgs=[];
      root.replaceChildren(head(),h('div',{class:'st-chatwrap'},topLine(null),h('div',{class:'st-msgs'}),h('div',{class:'st-status'},'Looking for someone to talk to…')),composer(true));
      try{const r=await rpc('st_find',{p_country:country,p_interests:interests.map(x=>x.toLowerCase())});if(r.session){open(r.session);return;}}catch(e){toast(friendlyError(e),'err');drawStart();return;}
      clearInterval(timer);timer=setInterval(poll,1500);
    }
    function open(s){
      S=s;mode='chat';lastId=0;msgs=[];
      const shared=(s.shared||[]).map(x=>x.charAt(0).toUpperCase()+x.slice(1));
      root.replaceChildren(head(),h('div',{class:'st-chatwrap'},topLine(s),h('div',{class:'st-msgs',id:'st-msgs'},
        shared.length?h('div',{class:'st-note'},'You both enjoy '+(shared.length>1?shared.slice(0,-1).join(', ')+' and '+shared[shared.length-1]:shared[0])+'.'):null)),composer(false));
      clearInterval(timer);timer=setInterval(poll,1200);poll();
      try{const f=sessionStorage.getItem('ow_first');if(f){sessionStorage.removeItem('ow_first');rpc('st_send',{p_session:s.id,p_kind:'text',p_body:f}).catch(()=>{});}}catch(e){}
    }
    const topLine=s=>h('div',{class:'st-vs'},h('div',{class:'st-p'},h('span',{class:'st-fl'},flag(country)),h('b',null,'You')),
      curve('st-curve2','0 0 300 40','M2 10 C 90 40, 210 40, 298 10',3),
      h('div',{class:'st-p'},h('span',{class:'st-fl'+(s?'':' dim')},s?flag(s.them_country):''),s?h('b',null,cname(s.them_country)):null,s?h('button',{class:'st-rep',onclick:reportSheet},'Report'):null));
    let inp=null,sendBtn=null,skipBtn=null;
    function composer(disabled){
      inp=h('input',{type:'text',class:'st-in',maxlength:'2000',placeholder:disabled?'One moment':'Say something','aria-label':'Message',disabled:!!disabled,autocomplete:'off'});
      sendBtn=h('button',{class:'st-send','aria-label':'Send',disabled:!!disabled},'↑');
      skipBtn=h('button',{class:'st-skip'},'Skip');
      skipBtn.onclick=async()=>{skipBtn.disabled=true;try{if(S&&!S.ended)await rpc('st_skip',{p_session:S.id});else await rpc('st_leave_queue');}catch(e){}await search();};
      const doSend=async()=>{const t=inp.value.trim();if(!t||sending||!S||S.ended)return;sending=true;inp.value='';
        try{await rpc('st_send',{p_session:S.id,p_kind:'text',p_body:t});poll();}catch(e){toast(friendlyError(e),'err');inp.value=t;}sending=false;inp.focus();};
      sendBtn.onclick=doSend;inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doSend();}});
      return h('div',{class:'st-comp'},skipBtn,inp,sendBtn);
    }
    function addMsgs(list){
      const box=document.getElementById('st-msgs');if(!box)return;const stick=box.scrollHeight-box.scrollTop-box.clientHeight<80;
      list.forEach(m=>{lastId=Math.max(lastId,m.id);
        if(m.kind==='text')box.append(h('div',{class:'st-m '+(m.mine?'me':'them')},m.body));
        else if(m.kind==='room')box.append(roomCard(m));
        else if(m.kind==='system')box.append(h('div',{class:'st-note'},m.body));});
      if(stick||list.some(m=>m.mine))box.scrollTop=box.scrollHeight;
    }
    const roomCard=m=>{let d={};try{d=JSON.parse(m.body);}catch(e){}return h('button',{class:'st-m st-room '+(m.mine?'me':'them'),onclick:()=>{if(d.u)window.open(location.origin+'/#/@'+d.u,'_blank');}},h('b',null,m.mine?'You shared your room':'Shared a room'),h('span',null,d.n||('@'+d.u)));};
    async function poll(){
      if(!alive)return;
      try{
        const st=await rpc('st_state');online=st.online||0;const on=root.querySelector('.st-on');if(on)on.replaceChildren(h('i'),online.toLocaleString()+' online');
        if(mode==='search'&&st.session&&!st.session.ended){open(st.session);return;}
        if(mode==='chat'&&S){
          if(st.session&&st.session.id===S.id&&st.session.ended&&!S.ended){S.ended=true;ended(true);}
          else if(!st.session&&!S.ended){S.ended=true;ended(true);}
          if(!S.ended||true){const ms=await rpc('st_messages_since',{p_session:S.id,p_after:lastId});if(ms.length)addMsgs(ms);}
        }
      }catch(e){}
    }
    function ended(byThem){
      clearInterval(timer);const box=document.getElementById('st-msgs');
      if(box){box.append(h('div',{class:'st-note'},byThem?'They left the chat.':'Chat ended.'),h('button',{class:'st-next',onclick:()=>search()},'Meet someone else'));box.scrollTop=box.scrollHeight;}
      if(inp){inp.disabled=true;sendBtn.disabled=true;inp.placeholder='This chat has ended';}
    }
    function reportSheet(){
      if(!S)return;
      sheet('Report or block',(body,close)=>{
        const why=h('select',{class:'st-sel'},...['Spam or ads','Harassment or abuse','Sexual content','Under 18','Something else'].map(x=>h('option',null,x)));
        body.append(h('p',{class:'f-hint',style:{marginBottom:'10px'}},'You will not be matched with this person again. Reports are reviewed.'),why,
          h('button',{class:'btn coral block',style:{marginTop:'12px'},onclick:()=>guard(null,async()=>{await rpc('st_report',{p_session:S.id,p_reason:why.value});await rpc('st_block',{p_session:S.id});close();toast('Reported and blocked','ok');await search();})},'Report and block'),
          h('button',{class:'btn block',style:{marginTop:'8px'},onclick:()=>guard(null,async()=>{await rpc('st_block',{p_session:S.id});close();toast('Blocked','ok');await search();})},'Just block'));});
    }
    drawStart();
    if(preset&&store.get('ow_18')==='1'&&country&&Auth.user){/* suggestion tapped by a signed-in person: go straight in */search();}
  }
  return{view,flag,cname,INTERESTS};
})();
