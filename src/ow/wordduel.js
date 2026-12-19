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
    const root=h('div',{class:'wdl'});v.append(root);const chip=OWCountry.chip();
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
      const msgEl=h('h2',null,'Finding a player from another country\u2026');
      root.replaceChildren(h('div',{class:'wd-find'},h('div',{class:'dw-pair'},fe,h('i'),ge),msgEl,onl,
        h('div',{class:'wd-seg'},...[['assoc','Word Association'],['cat','Category Battle']].map(([k,l])=>h('button',{class:mode===k?'on':'',onclick:()=>{if(mode===k)return;end();stopAll();mode=k;search();}},l))),h('p',{class:'wd-sub'},mode==='cat'?'Name real things in a group, like FRUITS.':'Type words related to one word, like FOOD.'),h('button',{class:'btn coral block',onclick:alone},'Play alone now'),h('button',{class:'btn ghost',style:{marginTop:'8px'},onclick:()=>{end();stopAll();exit();}},'Cancel')));
      let sf=false;try{sf=sessionStorage.getItem('ow_solo')==='1';sessionStorage.removeItem('ow_solo');}catch(e){}if(sf){OWCountry.myCountry().then(c=>{myCc=c;alone();});return;}
      (async()=>{try{myCc=await OWCountry.myCountry();}catch(e){}if(done)return;fe.textContent=fl(myCc);
        if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){toast('Could not sign in','err');exit();return;}}
        T(async()=>{if(done)return;try{const n=await wr('wd_online');onl.lastChild.textContent=Math.max(1,+n||0)+' online';}catch(e){}},3000);
        const t0=Date.now();const tick=async()=>{if(done||document.hidden||!alive)return;try{const r=await wr('wd_find',{p_cc:myCc||'',p_mode:mode});if(done)return;if(r.status==='match'){end();stopAll();begin(r.id);return;}if(Date.now()-t0>20000){msgEl.textContent='No one is online right now. You will play alone.';timers.forEach(clearInterval);timers=[];setTimeout(()=>{if(alive&&!done)alone();},1500);}}catch(e){}};
        tick();T(tick,1500);window.addEventListener('pagehide',()=>{try{wr('wd_cancel');}catch(e){}},{once:true});})();}
    /* ---- VS screen, countdown, play ---- */
    async function begin(id){
      let s=null;try{s=await wr('wd_state',{p_id:id});}catch(e){}if(!s){toast('Could not join','err');search();return;}
      try{sessionStorage.setItem(KEY,id);}catch(e){}
      const off=s.now-Date.now(),start=s.started;myCc=s.my_cc||myCc;const theirCc=s.their_cc;
      const me=(Auth.profile&&(Auth.profile.display_name||Auth.profile.username))||'You';
      if(s.solo){root.replaceChildren(h('div',{class:'wd-find'},h('div',{class:'wd-pl'},h('div',{class:'wd-av'},h('span',{class:'wd-fl2'},fl(myCc))),h('b',null,'Solo challenge')),h('p',{class:'wd-sub'},'Get ready\u2026'),(()=>{window.__cd=h('div',{class:'wd-cd'});return window.__cd;})(),chip));const cd0=window.__cd;let l0=null;Sx('beep',523,.12,'triangle',.2);T(()=>{if(!alive)return;const pre=start-(Date.now()+off),n=Math.ceil(pre/1000);if(pre<=0){stopAll();play(id,s,off);return;}cd0.textContent=n;if(n!==l0){l0=n;Sx('count',n);}},150);return;}
      const side=(cc,name,av)=>h('div',{class:'wd-pl'},h('div',{class:'wd-av'},av?avatarEl({avatar_url:av.url,display_name:name}):h('span',{class:'wd-fl2'},fl(cc))),h('div',{class:'wd-fb'},fl(cc)),h('b',null,name||cn(cc)));
      const mineAv=Auth.profile&&Auth.profile.avatar_url?{url:Auth.profile.avatar_url}:null;
      const cd=h('div',{class:'wd-cd'});
      root.replaceChildren(h('div',{class:'wd-vs'},side(myCc,me,mineAv),h('div',{class:'wd-vsb'},'VS'),side(theirCc,s.their_name||cn(theirCc),s.their_avatar?{url:s.their_avatar}:null)),h('p',{class:'wd-sub'},'Get ready\u2026 you both start together'),cd,chip);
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
      root.replaceChildren(h('div',{class:'wd-bar'},h('span',{class:'wd-f'},fl(myCc)),h('div',{class:'wd-tm'},timer),h('span',{class:'wd-f'},s.solo?'\u{1F3AF}':fl(s.their_cc))),
        h('div',{class:'wd-ch'},h('small',null,s.mode==='cat'?'CATEGORY':'CHALLENGE'),h('h1',null,s.title),h('p',null,s.prompt)),
        h('div',{class:'wd-row'},inp,sub),msg,h('div',{class:'wd-cnt'},cntEl,' valid words'),list,h('div',{class:'wd-chipw'},chip));
      draw();setTimeout(()=>inp.focus(),50);
      T(()=>{const left=Math.max(0,Math.ceil((end-now())/1000));timer.textContent=left;timer.parentNode.classList.toggle('low',left<=10);
        if(left<=0&&!over){over=true;inp.disabled=true;sub.disabled=true;inp.blur();flash('Time!',true);Sx('chime');stopAll();setTimeout(()=>finish(id),900);}},200);}
    /* ---- results ---- */
    function finish(id){
      root.replaceChildren(h('div',{class:'wd-find'},h('h2',null,'Counting the points\u2026'),h('p',{class:'wd-sub'},'Waiting for the final scores'),chip));
      let tries=0;const poll=async()=>{if(!alive)return;tries++;try{const s=await wr('wd_state',{p_id:id});if(s&&s.over){stopAll();results(s);return;}if(!s&&tries>3){stopAll();search();}}catch(e){}if(tries>40){stopAll();toast('Could not load the result','err');exit();}};
      poll();T(poll,1200);}
    function results(s){
      try{sessionStorage.removeItem(KEY);}catch(e){}
      if(s.solo){const mt0=s.my_total||0,mp0=s.my_pts||0,ws0=(s.my_words||[]);
        root.replaceChildren(h('div',{class:'wd-res'},h('div',{class:'wd-ban win'},mt0>=20?'\u{1F3C6} Brilliant!':mt0>=10?'Nice work!':'Good try!'),
          h('div',{class:'wd-score'},h('div',null,fl(s.my_cc),' ',h('b',null,mt0+' POINTS'))),
          h('div',{class:'wd-rc'},h('div',{class:'wd-rs'},ws0.length+' valid words'),h('div',{class:'wd-rw'},...(ws0.length?ws0.map(w=>h('span',{class:'wd-w p'+w.pts},w.word,h('i',null,'+'+w.pts))):[h('em',null,'No words')]))),
          h('div',{class:'wd-cc'},mp0>0?fl(s.my_cc)+' +'+mp0+' points for '+cn(s.my_cc):'No country points this time'),chip,
          h('p',{class:'wd-how'},'Playing alone: 1 point for a common word, 2 for a less common one. Country points are capped at 60 a game and 10 solo games a day.'),
          h('div',{class:'wd-rb'},h('button',{class:'btn coral',onclick:()=>{stopAll();search();}},'Play again'),h('button',{class:'btn ghost',onclick:exit},'Back to games'))));
        Sx('fanfare');setTimeout(()=>{try{chip.refresh&&chip.refresh();}catch(e){}},1200);return;}
      const mt=s.my_total||0,tt=s.their_total||0,win=mt>tt?1:mt<tt?-1:0,mp=s.my_pts||0;
      const ws=(arr)=>h('div',{class:'wd-rw'},...(arr&&arr.length?arr.map(w=>h('span',{class:'wd-w p'+w.pts+(w.uniq?' u':'')},w.word,h('i',null,w.uniq?'+'+(w.pts+3):'+'+w.pts))):[h('em',null,'No words')]));
      const col=(who,cc,name,tot,arr,cls)=>h('div',{class:'wd-rc '+cls},h('div',{class:'wd-rh'},h('span',{class:'wd-f'},fl(cc)),h('b',null,name)),h('div',{class:'wd-pt'},tot,h('small',null,' pts')),
        h('div',{class:'wd-rs'},(arr||[]).length+' valid \u00b7 '+(arr||[]).filter(x=>x.uniq).length+' unique (+3 each)'),ws(arr));
      const meN=(Auth.profile&&(Auth.profile.display_name||Auth.profile.username))||'You',thN=s.their_name||cn(s.their_cc);
      const nobody=!(s.their_words&&s.their_words.length)&&s.gone;
      const ban=h('div',{class:'wd-ban '+(win>0?'win':win<0?'lose':'draw')},win>0?'\u{1F3C6} You win!':win<0?'They win':'It\u2019s a draw!');
      root.replaceChildren(h('div',{class:'wd-res'},ban,
        h('div',{class:'wd-score'},h('div',null,fl(s.my_cc),' ',cn(s.my_cc).toUpperCase(),' \u2013 ',h('b',null,mt+' POINTS')),h('div',null,fl(s.their_cc),' ',cn(s.their_cc).toUpperCase(),' \u2013 ',h('b',null,tt+' POINTS'))),
        nobody?h('p',{class:'wd-sub'},'The other player left, so no country points were awarded.'):null,
        h('div',{class:'wd-cols'},col('me',s.my_cc,meN,mt,s.my_words,win>0?'win':''),col('them',s.their_cc,thN,tt,s.their_words,win<0?'win':'')),
        h('div',{class:'wd-cc'},mp>0?fl(s.my_cc)+' +'+mp+' points for '+cn(s.my_cc):'No country points for this match'),chip,
        h('p',{class:'wd-how'},'1 point for a common word, 2 for a less common one, +3 for every word the other player did not find.'),
        h('div',{class:'wd-rb'},h('button',{class:'btn coral',onclick:()=>{stopAll();search();}},'Rematch'),h('button',{class:'btn ghost',onclick:exit},'Back to games'))));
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
