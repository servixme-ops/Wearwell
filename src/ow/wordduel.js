/* ---------- OWWord: Word Duel. Two players from different countries get the same challenge and race for 45 seconds. ---------- */
const OWWord=(()=>{
  const DUR=45;
  const wr=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const Sx=(n,...a)=>{try{OWMix.Snd[n](...a);}catch(e){}};
  const fl=c=>{try{return OWCountry.flagOf(c);}catch(e){return '\u{1F310}';}},cn=c=>{try{return OWCountry.nameOf(c);}catch(e){return c||'Someone';}};
  const KEY='ow_wd_room';
  function view(){
    const v=setView(true);v.classList.add('wd-view');document.title='OpenWalls \u00b7 Word Duel';
    const exit=()=>go('#/');let alive=true,timers=[];const T=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t;};const stopAll=()=>{timers.forEach(clearInterval);timers=[];};
    const root=h('div',{class:'wdl'});v.append(root);
    function bar(){return h('div',{class:'wd-topb'},OWCountry.backBtn(()=>{stopAll();try{wr('wd_cancel');}catch(e){}exit();}),h('b',null,'Word Duel'),window.OWLang?OWLang.btn():null);}const chip=h('span',{style:{display:'none'}});
    const watch=setInterval(()=>{if(!v.isConnected){alive=false;stopAll();clearInterval(watch);try{wr('wd_cancel');}catch(e){}}},800);
    if(!OWMix.allowed()){toast('This is being tested');exit();return;}
    let mode='assoc',myCc=null;
    /* ---- pick a mode ---- */
    function pick(){
      root.replaceChildren(h('div',{class:'wd-top'},h('button',{class:'rbtn','aria-label':'Back',onclick:exit},icon('back')),h('b',null,'Word Duel')),
        h('p',{class:'wd-sub'},'Same challenge, 45 seconds. Beat a player from another country, or play alone.'),
        h('button',{class:'wd-mode a',onclick:()=>{mode='assoc';search();}},h('span',null,'\u{1F4AC}'),h('div',null,h('b',null,'Word Association'),h('small',null,'One word, like FOOD. Type everything related to it.'))),
        h('button',{class:'wd-mode b',onclick:()=>{mode='cat';search();}},h('span',null,'\u{1F4DA}'),h('div',null,h('b',null,'Category Battle'),h('small',null,'Name real things in a group, like FRUITS or SPORTS.'))),
        h('div',{class:'wd-rules'},h('b',null,'Scoring'),h('span',null,'Common word 1 point'),h('span',null,'Less common word 2 points'),h('span',null,'Word only you found: +3 bonus')),chip);}
    /* ---- matchmaking (keeps looking until someone arrives) ---- */
    function search(){
      let done=false;const fe=h('span',{class:'dw-fl'},'\u{1F310}'),ge=h('span',{class:'dw-fl q'},'?'),onl=h('p',{class:'dw-online'},h('i'),h('span',null,'\u2026 online'));
      const flags=typeof OWStranger!=='undefined'&&OWStranger.CODES?OWStranger.CODES:['NG','BR','US','JP'];
      T(()=>{ge.textContent=fl(flags[(Math.random()*flags.length)|0]);},350);
      const end=()=>{done=true;try{wr('wd_cancel');}catch(e){}};
      const alone=async()=>{if(done)return;end();stopAll();try{const r=await wr('wd_solo',{p_cc:myCc||'',p_mode:mode});begin(r.id);}catch(e){toast('Could not start','err');search();}};
      const msgEl=h('h2',null,'Finding a player from another country\u2026');const aloneB=h('button',{class:'btn coral block',style:{display:'none'},onclick:alone},'Play solo instead');
      root.replaceChildren(bar(),h('div',{class:'wd-find'},h('div',{class:'dw-pair'},fe,h('i'),ge),msgEl,onl,
        h('small',{class:'wd-pick'},'Choose a mode'),h('div',{class:'wd-seg'},...[['assoc','Word Association'],['cat','Category Battle']].map(([k,l])=>h('button',{class:mode===k?'on':'',onclick:()=>{if(mode===k)return;end();stopAll();mode=k;search();}},l,h('span',{class:'wd-mc','data-m':k},'0')))),h('p',{class:'wd-sub'},mode==='cat'?'Name real things in a group, like FRUITS.':'Type words related to one word, like FOOD.'),aloneB,h('button',{class:'btn ghost',style:{marginTop:'8px'},onclick:()=>{end();stopAll();exit();}},'Cancel')));
      let sf=false;try{sf=sessionStorage.getItem('ow_solo')==='1';sessionStorage.removeItem('ow_solo');}catch(e){}if(sf){OWCountry.myCountry().then(c=>{myCc=c;alone();});return;}
      (async()=>{try{myCc=await OWCountry.myCountry();}catch(e){}if(done)return;fe.textContent=fl(myCc);
        if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){toast('Could not sign in','err');exit();return;}}
        const cnt=async()=>{if(done)return;try{const n=await wr('wd_online'),m=await wr('wd_online_modes');onl.lastChild.textContent=Math.max(1,+n||0)+' online';if(m)root.querySelectorAll('.wd-mc').forEach(e=>{e.textContent=String(+m[e.dataset.m]||0);});}catch(e){}};cnt();T(cnt,3000);
        const t0=Date.now();const tick=async()=>{if(done||document.hidden||!alive)return;try{const r=await wr('wd_find',{p_cc:myCc||'',p_mode:mode});if(done)return;if(r.status==='match'){end();stopAll();begin(r.id);return;}if(Date.now()-t0>12000){msgEl.textContent='No one else online right now';aloneB.style.display='';}}catch(e){}};
        tick();T(tick,1000);window.addEventListener('pagehide',()=>{try{wr('wd_cancel');}catch(e){}},{once:true});})();}
    /* ---- VS screen, countdown, play ---- */
    async function begin(id){
      let s=null;try{s=await wr('wd_state',{p_id:id});}catch(e){}if(!s){toast('Could not join','err');search();return;}
      try{sessionStorage.setItem(KEY,id);}catch(e){}
      const off=s.now-Date.now(),start=s.started;myCc=s.my_cc||myCc;const theirCc=s.their_cc;
      const me=(Auth.profile&&Auth.profile.username)?'@'+Auth.profile.username:'You';
      if(s.solo){root.replaceChildren(bar(),h('div',{class:'wd-find'},h('div',{class:'wd-pl'},h('div',{class:'wd-av'},h('span',{class:'wd-fl2'},fl(myCc))),h('b',null,'Solo challenge')),h('p',{class:'wd-sub'},'Get ready\u2026'),(()=>{window.__cd=h('div',{class:'wd-cd'});return window.__cd;})(),chip));const cd0=window.__cd;let l0=null;Sx('beep',523,.12,'triangle',.2);T(()=>{if(!alive)return;const pre=start-(Date.now()+off),n=Math.ceil(pre/1000);if(pre<=0){stopAll();play(id,s,off);return;}cd0.textContent=n;if(n!==l0){l0=n;Sx('count',n);}},150);return;}
      const side=(cc,name,av)=>h('div',{class:'wd-pl'},h('div',{class:'wd-av'},av?avatarEl({avatar_url:av.url,display_name:name}):h('span',{class:'wd-fl2'},fl(cc))),h('b',null,name||cn(cc)));
      const mineAv=Auth.profile&&Auth.profile.avatar_url?{url:Auth.profile.avatar_url}:null;
      const cd=h('div',{class:'wd-cd'});
      root.replaceChildren(bar(),h('div',{class:'wd-vs'},side(myCc,me,mineAv),h('div',{class:'wd-vsb'},'VS'),side(theirCc,s.their_user?'@'+s.their_user:cn(theirCc),s.their_avatar?{url:s.their_avatar}:null)),h('p',{class:'wd-sub'},'Get ready\u2026 you both start together'),cd,chip);
      Sx('beep',523,.12,'triangle',.2);let last=null;
      T(()=>{if(!alive)return;const pre=start-(Date.now()+off),n=Math.ceil(pre/1000);if(pre<=0){stopAll();play(id,s,off);return;}if(n<=3){cd.textContent=n;if(n!==last){last=n;Sx('count',n);}}},150);}
    function play(id,s,off){
      const now=()=>Date.now()+off,start=s.started,end=start+DUR*1000;
      const words=[],seen=new Set();let total=0,busy=false,over=false;
      const timer=h('div',{class:'wd-time'},DUR),cntEl=h('b',null,'0'),list=h('div',{class:'wd-list'}),msg=h('div',{class:'wd-msg'},'\u00a0');
      const inp=h('input',{class:'wd-in',type:'text',placeholder:'Type a word\u2026',autocomplete:'off',autocapitalize:'off',autocorrect:'off',spellcheck:false,enterkeyhint:'send'});
      const sub=h('button',{class:'btn coral wd-go'},'Submit');
      const flash=(t,bad)=>{msg.textContent=t;msg.className='wd-msg '+(bad?'bad':'ok');};
      (s.my_words||[]).forEach(w=>{words.push(w);seen.add(w.word);});
      const draw=()=>{list.replaceChildren(...words.slice().reverse().map(w=>h('span',{class:'wd-w p'+w.pts},w.word,h('i',null,'+'+w.pts))));cntEl.textContent=words.length;};
      async function send(){if(over||busy)return;const w=inp.value.trim();if(!w){flash('Type a word first',true);return;}
        if(seen.has(w.toLowerCase())){flash('You already used that',true);Sx('beep',200,.12,'square',.12);inp.value='';return;}
        busy=true;inp.value='';try{const r=await wr('wd_answer',{p_id:id,p_word:w});
          if(r.ok){seen.add(r.word);words.push({word:r.word,pts:r.pts});draw();flash('+'+r.pts+(r.pts>1?' nice find!':''),false);Sx('beep',r.pts>1?880:660,.1,'triangle',.2);}
          else if(r.reason==='dup'){flash('You already used that',true);}
          else if(r.reason==='time'){flash('Time is up',true);}
          else flash('Not a '+(s.mode==='cat'?s.title.toLowerCase()+' answer':'word for '+s.title.toLowerCase())+' we know',true);}
        catch(e){flash('Connection problem, try again',true);inp.value=w;}busy=false;if(!over)inp.focus();}
      sub.onclick=send;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send();}};
      root.replaceChildren(bar(),h('div',{class:'wd-prog'},h('i')),h('div',{class:'wd-bar'},h('span',{class:'wd-f'},fl(myCc)),h('div',{class:'wd-tm'},timer),h('span',{class:'wd-f'},s.solo?'\u{1F3AF}':fl(s.their_cc))),
        h('div',{class:'wd-ch'},h('small',null,s.mode==='cat'?'CATEGORY':'CHALLENGE'),h('h1',null,s.title),h('p',null,s.prompt)),
        h('div',{class:'wd-row'},inp,sub),msg,(window.OWLang&&OWLang.get()!=='en'?h('p',{class:'wd-sub wd-en'},'Type your words in English.'):null),h('div',{class:'wd-cnt'},cntEl,' valid words'),list,h('div',{class:'wd-chipw'},chip));
      draw();setTimeout(()=>inp.focus(),50);
      T(()=>{const left=Math.max(0,Math.ceil((end-now())/1000));timer.textContent=left;timer.parentNode.classList.toggle('low',left<=10);{const pg=root.querySelector('.wd-prog i');if(pg)pg.style.width=(left/DUR*100)+'%';}
        if(left<=0&&!over){over=true;inp.disabled=true;sub.disabled=true;inp.blur();flash('Time!',true);Sx('chime');stopAll();setTimeout(()=>finish(id),900);}},200);}
    /* ---- results ---- */
    function finish(id){
      root.replaceChildren(bar(),h('div',{class:'wd-find'},h('h2',null,'Counting the points\u2026'),h('p',{class:'wd-sub'},'Waiting for the final scores'),chip));
      let tries=0;const poll=async()=>{if(!alive)return;tries++;try{const s=await wr('wd_state',{p_id:id});if(s&&s.over){stopAll();results(s);return;}if(!s&&tries>3){stopAll();search();}}catch(e){}if(tries>40){stopAll();toast('Could not load the result','err');exit();}};
      poll();T(poll,1200);}
    const RK=[[0,'\u{1F331} Warming up'],[6,'\u{1F4AA} Word Rookie'],[12,'\u{1F50D} Word Hunter'],[20,'\u{1F9E0} Word Master'],[32,'\u{1F451} Dictionary Legend']];
    const rkOf=t=>{let r=RK[0][1];RK.forEach(x=>{if(t>=x[0])r=x[1];});return r;};
    const countUp=(el,to)=>{let n=0;const st=Math.max(1,Math.ceil(to/25));const iv=setInterval(()=>{n=Math.min(to,n+st);el.textContent=n;if(n>=to)clearInterval(iv);},35);};
    async function shareCard(s,win){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
      const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a1f3f');gr.addColorStop(1,'#0b0f1d');g.fillStyle=gr;g.fillRect(0,0,W,H);g.textAlign='center';
      g.fillStyle='#ffd23f';g.font='900 64px system-ui,sans-serif';g.fillText('WORD DUEL',W/2,120);
      g.fillStyle='#fff';g.font='900 96px system-ui,sans-serif';g.fillText(s.solo?rkOf(s.my_total||0).replace(/^\S+\s/,''):win>0?'I WON!':win<0?'GOOD FIGHT':'DRAW',W/2,260);
      g.font='800 40px system-ui,sans-serif';g.fillStyle='#b4b9cc';g.fillText((s.mode==='cat'?'Category Battle':'Word Association')+' \u00b7 '+s.title,W/2,330);
      const side=(x,cc,t,words,lab)=>{g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.roundRect(x-240,400,480,720,36);g.fill();g.fillStyle='#fff';g.font='80px system-ui,sans-serif';g.fillText(fl(cc),x,510);g.font='800 34px system-ui,sans-serif';g.fillStyle='#b4b9cc';g.fillText(lab,x,565);g.fillStyle='#ffd23f';g.font='900 140px system-ui,sans-serif';g.fillText(t,x,700);g.fillStyle='#fff';g.font='700 34px system-ui,sans-serif';(words||[]).slice(0,9).forEach((w,i)=>g.fillText(w.word,x,770+i*38));};
      if(s.solo){g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.roundRect(W/2-300,400,600,720,36);g.fill();g.font='100px system-ui,sans-serif';g.fillStyle='#fff';g.fillText(fl(s.my_cc),W/2,540);g.fillStyle='#ffd23f';g.font='900 220px system-ui,sans-serif';g.fillText(s.my_total||0,W/2,760);g.fillStyle='#fff';g.font='800 44px system-ui,sans-serif';g.fillText('POINTS',W/2,820);g.font='700 34px system-ui,sans-serif';(s.my_words||[]).slice(0,7).forEach((w,i)=>g.fillText(w.word,W/2,890+i*38));}
      else{side(W/2-270,s.my_cc,s.my_total||0,s.my_words,cn(s.my_cc));side(W/2+270,s.their_cc,s.their_total||0,s.their_words,cn(s.their_cc));}
      g.fillStyle='#ff5a3c';g.font='900 46px system-ui,sans-serif';g.fillText('Fly your flag on openwalls.app',W/2,1240);return new Promise(r=>c.toBlob(r,'image/png'));}
    function results(s){
      try{sessionStorage.removeItem(KEY);}catch(e){}
      const solo=!!s.solo,mt=s.my_total||0,tt=s.their_total||0,win=solo?1:mt>tt?1:mt<tt?-1:0,mp=s.my_pts||0;
      const meN=(Auth.profile&&Auth.profile.username)?'@'+Auth.profile.username:'You',thN=s.their_user?'@'+s.their_user:cn(s.their_cc);
      const ws=(arr)=>h('div',{class:'wd-rw'},...(arr&&arr.length?arr.map(w=>h('span',{class:'wd-w p'+w.pts+(w.uniq?' u':'')},w.word,h('i',null,w.uniq?'+'+(w.pts+3):'+'+w.pts))):[h('em',null,'No words')]));
      const num=h('b',{class:'wd-bn'},'0');
      const col=(cc,name,tot,arr,cls,isMe)=>{const n=isMe?num:h('b',{class:'wd-bn'},'0');if(!isMe)setTimeout(()=>countUp(n,tot),300);return h('div',{class:'wd-rc '+cls},h('div',{class:'wd-rh'},h('span',{class:'wd-f'},fl(cc)),h('b',null,name)),h('div',{class:'wd-pt'},n,h('small',null,' pts')),
        h('div',{class:'wd-rs'},(arr||[]).length+' words'+(solo?'':' \u00b7 '+(arr||[]).filter(x=>x.uniq).length+(isMe?' only you found':' only they found'))),ws(arr));};
      const ban=h('div',{class:'wd-ban '+(win>0?'win':win<0?'lose':'draw')},solo?rkOf(mt):win>0?'\u{1F3C6} You win!':win<0?'\u{1F4AA} They win':'\u{1F91D} It\u2019s a draw!');
      const nobody=!solo&&!(s.their_words&&s.their_words.length)&&s.gone;
      const best=(()=>{let b=0;try{b=+localStorage.getItem('ow_wd_best')||0;if(mt>b){localStorage.setItem('ow_wd_best',mt);}}catch(e){}return b;})();
      const shareT='I scored '+mt+' in Word Duel on OpenWalls'+(solo?'':win>0?' and won for '+cn(s.my_cc)+'!':'!')+' Can your country beat me?';
      const doShare=async()=>{try{const b=await shareCard(s,win),f=new File([b],'word-duel.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Word Duel',text:shareT});return;}catch(e){if(e&&e.name==='AbortError')return;}}OWCountry.download(b,'word-duel.png');}catch(e){toast('Could not make the picture','err');}};
      const shareB=h('button',{class:'btn small',onclick:()=>OWCountry.shareMenu({text:shareT,doShare})},'\u{1F4E3} Share');
      root.replaceChildren(bar(),h('div',{class:'wd-res'},ban,
        h('div',{class:'wd-medal'},solo?'\u{1F3AF}':win>0?'\u{1F947}':win<0?'\u{1F948}':'\u{1F91D}'),
        h('div',{class:'wd-chl'},h('small',null,s.mode==='cat'?'Category Battle':'Word Association'),h('b',null,s.title),h('span',null,s.mode==='cat'?'Name as many as you can':'Words related to it')),
        nobody?h('p',{class:'wd-sub'},'The other player left, so no country points were awarded.'):null,
        solo?h('div',{class:'wd-cols one'},col(s.my_cc,meN,mt,s.my_words,'win',true)):h('div',{class:'wd-cols'},col(s.my_cc,meN,mt,s.my_words,win>0?'win':'',true),col(s.their_cc,thN,tt,s.their_words,win<0?'win':'',false)),
        h('div',{class:'wd-cc'},mp>0?fl(s.my_cc)+' +'+mp+' points for '+cn(s.my_cc):'No country points this time'),
        best&&mt>best?h('div',{class:'tpb-new'},'\u2B50 New personal best!'):null,chip,
        h('div',{class:'wd-rb'},h('button',{class:'btn coral',onclick:()=>{stopAll();search();}},solo?'Play again':'Rematch'),shareB),
        h('div',{class:'wd-rb'},h('button',{class:'btn ghost',onclick:exit},'Back to games'))));
      setTimeout(()=>countUp(num,mt),300);
      Sx(win>0?'fanfare':'click');setTimeout(()=>{try{chip.refresh&&chip.refresh();}catch(e){}},1200);}
    /* ---- resume after a reload ---- */
    root.replaceChildren(h('div',{class:'wd-find'},h('h2',null,'Loading\u2026')));
    (async()=>{let id=null;try{id=sessionStorage.getItem(KEY);}catch(e){}
      if(id&&Auth.user){try{const s=await Promise.race([wr('wd_state',{p_id:id}),new Promise(r=>setTimeout(()=>r(null),4000))]);if(s&&!s.over&&Date.now()+(s.now-Date.now())<s.started+DUR*1000){myCc=s.my_cc;const off=s.now-Date.now();if(s.started-(Date.now()+off)>0)return begin(id);return play(id,s,off);}if(s&&s.over)return results(s);}catch(e){try{sessionStorage.removeItem(KEY);}catch(_){}}}
      search();})();
  }
  return{view};
})();
window.OWWord=OWWord;
