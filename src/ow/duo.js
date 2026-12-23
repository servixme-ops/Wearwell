/* ---------- OWDuo: "Draw with someone". Two people each draw one half of a picture, blind, in 30 seconds.
   Matching and the reveal are server-side (dw_* functions). Strokes are stored normalised (0..1) inside each person's own half. ---------- */
const OWDuo=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const COLORS=['#1d1a2b','#ff5a3c','#ffb02e','#1fae7a','#2f6bff','#8a4bff'],MORE=['#ffffff','#8c8c96','#7a4a2b','#f6c9a0','#ff8fb1','#d6246e','#ff8a1f','#ffe14a','#9be15d','#0b7a4b','#3fd0e0','#1a3a8f','#c9a7ff','#4b2a7a'],REACTS=['\u{1F602}','\u{1F480}','\u{1F525}','\u2764\uFE0F'];
  const READY=3500,DRAW=30000,AR=1.15; /* each half is wider than tall: 1 : 1.15 */ /* each half is 3 wide : 4 tall */
  /* split prompts look like Title::Draw the head::Draw the body; the dice gives each player one role (random, but opposite for the two players) */
  const sp=p=>{const a=String(p||'').split('::');return a.length===3?{t:a[0],r:[a[1],a[2]]}:{t:a[0],r:null};};
  const roleIx=(id,side)=>((parseInt(String(id).charAt(0),16)||0)%2)^(side==='a'?0:1);
  const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  const O=OWStranger;
  /* prompt language: only the prompt text is translated */
  let LANG=store.get('ow_dwlang')||'en';window.addEventListener('ow-lang',()=>{LANG=store.get('ow_dwlang')||'en';});
  const tp=p=>{const L=window.OWPromptLang;if(!L||LANG==='en'||!p)return p;const x=L.t[LANG]&&L.t[LANG][p];return x?x.charAt(0).toUpperCase()+x.slice(1):p;};
  const langPick=(after)=>{const L=window.OWPromptLang;if(!L)return;const all=Object.keys(L.names);const q=h('input',{class:'dw-lq',placeholder:'Search language',type:'search'});const list=h('div',{class:'dw-ll'});
    const ov=h('div',{class:'dw-lo',onclick:e=>{if(e.target===ov)ov.remove();}},h('div',{class:'dw-lb'},h('b',null,'Prompt language'),q,list));
    const draw=()=>{const t=q.value.trim().toLowerCase();list.replaceChildren(...all.filter(k=>!t||L.names[k].toLowerCase().includes(t)||k.includes(t)).map(k=>h('button',{class:k===LANG?'on':'',onclick:()=>{LANG=k;store.set('ow_dwlang',k);ov.remove();try{window.OWLang&&OWLang.apply();}catch(e){}after&&after();}},L.names[k])));};q.oninput=draw;draw();document.body.append(ov);};
  const langBtn=(after)=>h('button',{class:'dw-lang',onclick:()=>langPick(after)},'\u{1F310} '+((window.OWPromptLang&&OWPromptLang.names[LANG])||'English'));
  const paintStrokes=(ctx,strokes,ox,w,hgt)=>{(strokes||[]).forEach(s=>{if(s.f){ctx.fillStyle=s.f;ctx.fillRect(ox,0,w,hgt);return;}const p=s.p||[];if(!p.length)return;ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.lineWidth=s.w*w;ctx.lineCap='round';ctx.lineJoin='round';
    if(p.length===1){ctx.beginPath();ctx.arc(ox+p[0][0]*w,p[0][1]*hgt,s.w*w/2,0,7);ctx.fill();return;}
    ctx.beginPath();ctx.moveTo(ox+p[0][0]*w,p[0][1]*hgt);for(let i=1;i<p.length;i++)ctx.lineTo(ox+p[i][0]*w,p[i][1]*hgt);ctx.stroke();});};

  async function view(){
    const v=setView(true);v.classList.add('dw-view');document.title='OpenWalls · Draw with someone';
    let alive=true,timer=null,room=null,off=0,strokes=[],cur=null,done=false,reported=false;
    let timer2=null;const stop=()=>{clearInterval(timer);timer=null;clearInterval(timer2);timer2=null;};
    const prevT=App.teardown;App.teardown=()=>{alive=false;stop();try{rpc('dw_cancel');}catch(e){}if(prevT)try{prevT();}catch(e){}};
    const root=h('div',{class:'dw'});v.append(root);
    const top=()=>h('div',{class:'dw-top'},h('button',{class:'dw-x','aria-label':'Back',onclick:leave},icon('back')),h('b',null,'Draw with someone'));
    const show=(...c)=>{if(alive)root.replaceChildren(top(),...c);};
    const cc=async()=>{try{return O&&await O.detectCountry();}catch(e){return null;}};
    const fl=c=>O?O.flag(c):'\u{1F310}';

    /* ---- start: no landing page, the search for someone to draw with begins at once ---- */
    const leave=()=>go(Auth.user&&!Auth.guest?'#/me':'#/');
    async function intro(){
      stop();try{rpc('dw_cancel');}catch(e){}
      if(!Auth.user){let ok2=false;try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);ok2=true;}catch(e){}if(!ok2){authSheet('signup','Create a free account to draw with someone');leave();return;}}
      if(alive)find();
    }

    /* ---- find a partner ---- */
    async function find(){
      const c=await cc();let t0=Date.now(),fi=0;const flags=O?O.CODES:['NG'];
      const fe=h('span',{class:'dw-fl'},fl(c)),ge=h('span',{class:'dw-fl q'},'?'),msg=h('p',null,'Finding someone to draw with…');
      const rot=setInterval(()=>{if(!alive||!ge.isConnected){clearInterval(rot);return;}ge.textContent=fl(flags[(Math.random()*flags.length)|0]);},350);
      const onl=h('p',{class:'dw-online'},h('i'),h('span',null,'\u2026 online'));
      const hint=h('p',{class:'f-hint',style:{display:'none',textAlign:'center',margin:'8px 24px 0'}},'Most people online are in the middle of a drawing. You will be matched as soon as someone finishes.');
      const soloB=h('button',{class:'btn coral',style:{display:'none',marginTop:'10px'},onclick:()=>{clearInterval(rot);stop();try{rpc('dw_cancel');}catch(e){}go('#/challenge');}},'Send a painting prompt to someone');
      const loadOn=async()=>{if(!alive||!onl.isConnected)return;try{const n=await rpc('dw_online');onl.lastChild.textContent=Math.max(1,+n||0)+' online';soloB.style.display=(+n||0)<=1?'':'none';hint.style.display=(+n||0)>1?'':'none';}catch(e){}};const onT=setInterval(()=>{if(!alive||!onl.isConnected){clearInterval(onT);return;}loadOn();},6000);
      show(h('div',{class:'dw-wait'},h('div',{class:'dw-pair'},fe,h('i'),ge),msg,onl,hint,soloB,h('button',{class:'dw-ghost',onclick:()=>{clearInterval(rot);stop();try{rpc('dw_cancel');}catch(e){}leave();}},'Cancel')));loadOn();
      stop();
      const tick=async()=>{if(!alive||document.hidden)return;
        try{const r=await rpc('dw_find',{p_cc:c||''});
          if(r.status==='match'){stop();clearInterval(rot);begin(r.id);return;}
          if(Date.now()-t0>60000){stop();clearInterval(rot);show(h('div',{class:'dw-wait'},h('h2',null,'No one is around right now'),h('p',null,'No one is around to draw with right now. Send a painting prompt to someone while you wait, or try again in a moment.'),h('button',{class:'dw-go',onclick:()=>{go('#/challenge');}},'Send a painting prompt to someone'),h('button',{class:'dw-ghost',onclick:find},'Try again'),h('button',{class:'dw-ghost',onclick:leave},'Back')));try{rpc('dw_cancel');}catch(e){}}
        }catch(e){stop();clearInterval(rot);show(h('div',{class:'dw-wait'},h('h2',null,'Something went wrong'),h('p',null,friendlyError(e)),h('button',{class:'dw-go',onclick:find},'Try again')));}};
      const ph=()=>{try{rpc('dw_cancel');}catch(e){}};window.addEventListener('pagehide',ph);const prevS=stop;
      tick();timer=setInterval(tick,1500);
    }

    let lite=false;const sstate=async(light)=>{const s=await rpc('dw_state',light&&lite?{p_id:room,p_full:false}:{p_id:room});if(s){off=s.now-Date.now();}return s;};
    const srv=()=>Date.now()+off;

    /* ---- one round ---- */
    async function begin(id){lite=false;
      room=id;strokes=[];cur=null;done=false;reported=false;
      let s;try{s=await sstate();}catch(e){toast(friendlyError(e),'err');intro();return;}
      if(!s||!alive){intro();return;}
      const left=s.side==='a',ds=s.started+READY,de=ds+DRAW;
      const W=Math.min(window.innerWidth-36,440),H=Math.round(W*AR);
      const cv=h('canvas',{class:'dw-cv',width:W*2,height:H*2,style:{width:W+'px',height:H+'px'}});const ctx=cv.getContext('2d');ctx.scale(2,2);
      let color=COLORS[0],size=.022,erase=false,fillM=false;const redo=[];
      const redraw=()=>{ctx.clearRect(0,0,W,H);paintStrokes(ctx,strokes.concat(cur?[cur]:[]),0,W,H);};
      const pos=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))];};
      cv.addEventListener('pointerdown',e=>{if(done||srv()<ds||!rolled)return;e.preventDefault();if(fillM){strokes.push({f:color});redo.length=0;redraw();return;}try{cv.setPointerCapture(e.pointerId);}catch(x){}cur={c:erase?'#ffffff':color,w:erase?size*2.2:size,p:[pos(e)]};redraw();});
      cv.addEventListener('pointermove',e=>{if(!cur)return;e.preventDefault();const p=pos(e),l=cur.p[cur.p.length-1];if(Math.abs(p[0]-l[0])+Math.abs(p[1]-l[1])<.004)return;cur.p.push(p);redraw();});
      const up=()=>{if(!cur)return;strokes.push(cur);redo.length=0;cur=null;redraw();};
      cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
      const timeEl=h('b',{class:'dw-t'},'30'),ring=h('div',{class:'dw-ring'},timeEl);
      const sw=[];
      const pick=c=>{color=c;erase=false;sync();};
      const swRow=h('div',{class:'dw-row dw-sws'});
      const custom=h('input',{type:'color',value:'#ff5a3c','aria-label':'Pick your own colour',oninput:e=>{pick(e.target.value);}});
      const plus=h('label',{class:'dw-c dw-plus','aria-label':'More colours'},'+',custom);
      const build=()=>{sw.length=0;swRow.replaceChildren(plus);COLORS.concat(MORE).forEach(c=>{const b=h('button',{class:'dw-c',style:{background:c},'aria-label':'Colour',onclick:()=>pick(c)});b._c=c;sw.push(b);swRow.append(b);});sync();};
      const sizes=[['s',.012],['m',.022],['l',.04]].map(([k,z])=>h('button',{class:'dw-s '+k,'aria-label':'Brush size',onclick:()=>{size=z;fillM=false;erase=false;sync();}},h('i')));
      const er=h('button',{class:'dw-s er','aria-label':'Eraser',onclick:()=>{erase=!erase;fillM=false;sync();}},'\u232B');
      const fb=h('button',{class:'dw-s','aria-label':'Fill the whole canvas',onclick:()=>{fillM=!fillM;erase=false;sync();}},'\u{1FAA3}');
      const un=h('button',{class:'dw-s','aria-label':'Undo',onclick:()=>{if(done||!strokes.length)return;redo.push(strokes.pop());redraw();}},'\u21B6');
      const rd=h('button',{class:'dw-s','aria-label':'Redo',onclick:()=>{if(done||!redo.length)return;strokes.push(redo.pop());redraw();}},'\u21B7');
      const tr=h('button',{class:'dw-s','aria-label':'Clear everything',onclick:()=>{if(done||!strokes.length)return;if(!confirm('Delete everything you drew?'))return;fillM=false;strokes.length=0;redo.length=0;cur=null;redraw();}},'\u{1F5D1}');
      const sync=()=>{sw.forEach(b=>b.classList.toggle('on',!erase&&b._c===color));sizes.forEach((b,i)=>b.classList.toggle('on',[.012,.022,.04][i]===size));er.classList.toggle('on',erase);fb.classList.toggle('on',fillM);plus.classList.toggle('on',!COLORS.concat(MORE).includes(color)&&!erase);};build();
      const doneBtn=h('button',{class:'dw-done'},'Done');
      const P=sp(s.prompt),myIx=roleIx(id,s.side),myRole=P.r&&P.r[myIx];const rolePill=h('div',{class:'dw-role'},'');
      const prompt=h('h2',{class:'dw-pr'},tp(P.t));const lb=langBtn(()=>{prompt.textContent=tp(P.t);lb.textContent='\u{1F310} '+OWPromptLang.names[LANG];});
      const lcc=left?s.my_cc:s.their_cc,rcc=left?s.their_cc:s.my_cc;
      const mate=h('div',{class:'dw-lr'},h('span',{class:left?'me':''},fl(lcc),h('b',null,'Left'),left?h('i',null,'you'):null),h('em',null,'\u00B7'),h('span',{class:left?'':'me'},fl(rcc),h('b',null,'Right'),left?null:h('i',null,'you')));
      const stage=h('div',{class:'dw-stage'},h('div',{class:'dw-cvw'},cv,h('div',{class:'dw-join '+(left?'r':'l')},h('span',null,left?'Meets here \u2192':'\u2190 Meets here'))));
      let rolled=!P.r,rolling=false;const diceB=P.r?h('button',{class:'dw-dice','aria-label':'Roll the dice'},'\u{1F3B2}'):null,roleTx=P.r?h('div',{class:'dw-rtx'},'Tap the dice to get your side'):null,pairTx=P.r?h('div',{class:'dw-pair'}):null;
      const roll=()=>{if(rolled||rolling)return;rolling=true;diceB.classList.add('roll');let i=0;const iv=setInterval(()=>{roleTx.textContent=P.r[i++%2];},120);try{navigator.vibrate&&navigator.vibrate(20);}catch(e){}
        setTimeout(()=>{clearInterval(iv);rolled=true;rolling=false;diceB.classList.remove('roll');roleTx.textContent=myRole;roleTx.classList.add('got');const nm=x=>x.replace(/^Draw /i,''),th=P.r[1-myIx];pairTx.replaceChildren(h('span',{class:'me'},'You: '+nm(myRole)),h('span',null,'Them: '+nm(th)));rolePill.textContent='You: '+nm(myRole)+'  \u00B7  Them: '+nm(th);rolePill.classList.add('on');},950);};
      if(diceB)diceB.onclick=roll;
      const cover=h('div',{class:'dw-cover'},h('small',null,'Get ready'),h('b',null,'3'),diceB,roleTx,pairTx);
      const tools=h('div',{class:'dw-tools'},swRow,h('div',{class:'dw-row'},sizes,fb,er,un,rd,tr),h('div',{class:'dw-row'},doneBtn));
      show(h('div',{class:'dw-play'},h('div',{class:'dw-bar'},ring,h('div',{class:'dw-pt'},h('small',null,'Draw'),prompt,rolePill),lb),mate,h('div',{class:'dw-sw'},stage,cover),tools));
      let sent=false;
      const send=async()=>{if(sent)return;sent=true;done=true;cur=null;doneBtn.disabled=true;doneBtn.textContent='Done \u2713';doneBtn.classList.add('sent');tools.classList.add('dw-locked');stage.append(h('div',{class:'dw-wt'},h('i'),h('span',null,'Done. Waiting for them to finish\u2026')));try{navigator.vibrate&&navigator.vibrate(30);}catch(e){}
        try{await rpc('dw_submit',{p_id:id,p_strokes:strokes});}catch(e){console.warn(e);}waitReveal(true);};
      doneBtn.onclick=()=>{if(srv()>=ds&&rolled)send();};
      stop();
      timer=setInterval(()=>{if(!alive||!cv.isConnected){stop();return;}const n=srv();
        if(P.r&&!rolled&&!rolling&&n>=ds-1000)roll();
        if(n<ds||!rolled){cover.querySelector('b').textContent=String(Math.max(1,Math.ceil((ds-n)/1000)));if(n>=ds)cover.querySelector('b').style.visibility='hidden';timeEl.textContent='30';return;}
        if(cover.isConnected){cover.remove();}
        const rem=Math.max(0,de-n);timeEl.textContent=String(Math.ceil(rem/1000));ring.style.setProperty('--p',String(1-rem/DRAW));ring.classList.toggle('low',rem<5000);
        if(rem<=0)send();},100);
    }

    /* ---- wait for the other half, then reveal ---- */
    async function waitReveal(stay){
      if(!stay)stop();
      if(!stay)show(h('div',{class:'dw-wait'},h('div',{class:'dw-spin'}),h('p',null,'Waiting for the other half…')));
      let fin=false;const poll=async()=>{if(!alive||fin)return;try{const s=await sstate();if(s&&s.over){fin=true;stop();reveal(s);}}catch(e){}};
      poll();if(stay)timer2=setInterval(poll,1000);else timer=setInterval(poll,1000);
    }
    function compose(s,scale){
      const w=300*scale,hh=Math.round(300*AR)*scale,cv=document.createElement('canvas');cv.width=w*2;cv.height=hh;const c=cv.getContext('2d');
      c.fillStyle='#fff';c.fillRect(0,0,w*2,hh);paintStrokes(c,s.a,0,w,hh);paintStrokes(c,s.b,w,w,hh);
      return cv;
    }
    function reveal(s0){try{sb.rpc('ow_hit',{p_page:'play-draw'});}catch(e){}
      let s=s0,seen=new Set(),texts=[];
      const cv=compose(s,1);cv.className='dw-final';
      const out=compose(s,2);
      const blank=!(s.a&&s.a.length)&&!(s.b&&s.b.length);
      if(!blank&&s.my_cc&&!s.__cs){s.__cs=1;try{OWCountry.add('draw',10);}catch(e){}}
      const fa=s.side==='a'?s.my_cc:s.their_cc,fb=s.side==='a'?s.their_cc:s.my_cc;
      const dl=async(share)=>{const sc=document.createElement('canvas'),pad=48,hd=150;sc.width=out.width+pad*2;sc.height=out.height+hd+pad+60;const c=sc.getContext('2d');
        c.fillStyle='#fff';c.fillRect(0,0,sc.width,sc.height);
        c.fillStyle='#ff5a3c';c.font='700 30px system-ui,sans-serif';c.fillText('DRAW WITH SOMEONE',pad,70);c.fillStyle='#1d1a2b';c.font='800 54px system-ui,sans-serif';c.fillText(sp(s.prompt).t,pad,128);
        c.strokeStyle='rgba(29,26,43,.18)';c.lineWidth=3;c.strokeRect(pad,hd,out.width,out.height);c.drawImage(out,pad,hd);c.fillStyle='#1d1a2b';c.font='700 36px "Apple Color Emoji","Noto Color Emoji",system-ui,sans-serif';
        c.textAlign='right';c.fillStyle='rgba(29,26,43,.5)';c.font='600 28px system-ui,sans-serif';c.fillText('openwalls.app',sc.width-pad,hd+out.height+50);
        const blob=await new Promise(r=>sc.toBlob(r,'image/png'));if(!blob)return;
        const f=new File([blob],'openwalls-drawing.png',{type:'image/png'});
        if(share){try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Our drawing'});return;}}catch(e){if(e&&e.name==='AbortError')return;}}
        const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='openwalls-drawing.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);};
      const hangB=h('button',{class:'dw-go',style:{marginTop:'10px'}},'Add to gallery');
      hangB.onclick=()=>{
        
        OWGal.post({kind:'draw',getBlob:()=>{const sc=document.createElement('canvas');sc.width=out.width;sc.height=out.height;const c=sc.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,sc.width,sc.height);c.drawImage(out,0,0);return new Promise(r=>sc.toBlob(r,'image/jpeg',.9));}});};
      const wallB=h('button',{class:'dw-ghost',style:{marginTop:'8px'}},'Send my wall');
      wallB.onclick=async()=>{
        if(Auth.guest||!Auth.user||!Auth.profile||!Auth.profile.username){authSheet('signup','Create a free account to send your wall');return;}
        wallB.disabled=true;
        try{await rpc('dw_say',{p_id:room,p_kind:'wall',p_body:'wall'});wallB.textContent='Wall sent';await poll();}
        catch(e){wallB.disabled=false;toast(friendlyError(e),'err');}};
      const rep=h('button',{class:'dw-link'},'Report');rep.onclick=async()=>{if(reported)return;reported=true;try{await rpc('dw_report',{p_id:room});}catch(e){}rep.textContent='Reported';toast('Thanks, we will look at it','ok');};
      const note=h('div',{class:'dw-note'});
      const log=h('div',{class:'dw-log'});
      const reacts=h('div',{class:'dw-reacts'},REACTS.map(e=>h('button',{'aria-label':'React',onclick:()=>{rpc('dw_say',{p_id:room,p_kind:'react',p_body:e}).then(poll).catch(x=>toast(friendlyError(x),'err'));}},e)));
      const inp=h('input',{type:'text',maxlength:'140',placeholder:'Say something about the drawing…'}),send=h('button',{class:'dw-send'},'Send');
      const say=async()=>{const t=inp.value.trim();if(!t)return;send.disabled=true;try{await rpc('dw_say',{p_id:room,p_kind:'text',p_body:t});inp.value='';await poll();}catch(e){toast(friendlyError(e),'err');}send.disabled=false;};
      send.onclick=say;inp.addEventListener('keydown',e=>{if(e.key==='Enter')say();});
      const again=h('button',{class:'dw-ghost'},'Rematch'),next=h('button',{class:'dw-go'},'Next person');
      next.onclick=()=>find();
      again.onclick=async()=>{again.disabled=true;again.textContent='Waiting for them…';try{const n=await rpc('dw_rematch',{p_id:room});if(n){begin(n);return;}}catch(e){toast(friendlyError(e),'err');}};
      const paint=()=>{
        log.replaceChildren(...(s.msgs||[]).map(m=>m.kind==='react'?h('div',{class:'dw-m react '+(m.mine?'me':'them')},m.body):m.kind==='wall'?h('div',{class:'dw-m '+(m.mine?'me':'them')},(m.mine?'My wall: ':'Their wall: '),h('a',{href:m.body,target:'_blank',rel:'noopener',style:{color:'inherit',textDecoration:'underline'}},m.body.replace(/^https?:\/\//,''))):h('div',{class:'dw-m '+(m.mine?'me':'them')},m.body)));log.scrollTop=log.scrollHeight;
        const gone=!!s.gone;
        again.disabled=gone;if(gone)again.textContent='Partner left';else if(!again.disabled&&again.textContent==='Partner left')again.textContent='Rematch';
        if(!gone&&s.their_re&&again.textContent==='Rematch')again.textContent='Rematch (they want one)';
        const left=s.texts_left||0;inp.disabled=gone||left<=0;send.disabled=inp.disabled;
        inp.placeholder=gone?'Partner left':left<=0?'No messages left':'Say something about the drawing… ('+left+' left)';
        note.textContent=blank?'Neither of you drew anything this time.':'';};
      let busy=false;const poll=async()=>{if(!alive||busy||!root.contains(cv))return;busy=true;try{lite=true;const n=await sstate(true);if(n){s=Object.assign({},n,{a:s0.a,b:s0.b});if(n.next&&n.next!==room){busy=false;begin(n.next);return;}paint();}}catch(e){}busy=false;};
      show(h('div',{class:'dw-rev'},h('small',null,'The reveal'),h('h2',null,tp(sp(s.prompt).t)),(sp(s.prompt).r?h('p',{class:'dw-rr'},'You: '+sp(s.prompt).r[roleIx(room,s.side)].replace(/^Draw /i,'')+'  \u00B7  Them: '+sp(s.prompt).r[1-roleIx(room,s.side)].replace(/^Draw /i,'')):null),h('div',{class:'dw-frame'},cv),
        note,
        reacts,h('div',{class:'dw-acts'},again,next),hangB,(Auth.user&&!Auth.guest?wallB:null),OWCountry.moreBtn(),
        h('div',{class:'dw-sv'},h('button',{class:'dw-link',onclick:()=>dl(false)},'Download PNG'),h('button',{class:'dw-link',onclick:()=>OWCountry.shareMenu({text:'We drew this together on OpenWalls! Draw with someone from another country:',doShare:()=>dl(true)})},'Share'),h('button',{class:'dw-link',onclick:()=>OWGal.open({kind:'draw'})},'Gallery'),rep),
        log,h('div',{class:'dw-say'},inp,send),
        Auth.guest?h('div',{class:'dw-signup'},h('b',null,'Liked that?'),h('span',null,'Create a free account to hang your drawings on a wall of your own.'),h('button',{class:'dw-go',onclick:()=>authSheet('signup','Create your free account')},'Sign up')):null));
      try{rpc('dw_cancel');}catch(e){}
      paint();stop();timer=setInterval(poll,1500);
    }

    intro();
  }
  return{view};
})();
