/* ---------- OWDuo: "Draw with someone". Two people each draw one half of a picture, blind, in 20 seconds.
   Matching and the reveal are server-side (dw_* functions). Strokes are stored normalised (0..1) inside each person's own half. ---------- */
const OWDuo=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const COLORS=['#1b1730','#ff4f6d','#ffb02e','#2ec4b6','#4d7cff','#9b5cff'];
  const READY=3500,DRAW=20000,AR=4/3; /* each half is 3 wide : 4 tall */
  const store={get(k){try{return localStorage.getItem(k);}catch(e){return null;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  const O=window.OWStranger;
  const paintStrokes=(ctx,strokes,ox,w,hgt)=>{(strokes||[]).forEach(s=>{const p=s.p||[];if(!p.length)return;ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.lineWidth=s.w*w;ctx.lineCap='round';ctx.lineJoin='round';
    if(p.length===1){ctx.beginPath();ctx.arc(ox+p[0][0]*w,p[0][1]*hgt,s.w*w/2,0,7);ctx.fill();return;}
    ctx.beginPath();ctx.moveTo(ox+p[0][0]*w,p[0][1]*hgt);for(let i=1;i<p.length;i++)ctx.lineTo(ox+p[i][0]*w,p[i][1]*hgt);ctx.stroke();});};

  async function view(){
    const v=setView(true);v.classList.add('dw-view');document.title='OpenWalls · Draw with someone';
    let alive=true,timer=null,room=null,off=0,strokes=[],cur=null,done=false,reported=false;
    const stop=()=>{clearInterval(timer);timer=null;};
    const prevT=App.teardown;App.teardown=()=>{alive=false;stop();try{rpc('dw_cancel');}catch(e){}if(prevT)try{prevT();}catch(e){}};
    const root=h('div',{class:'dw'});v.append(root);
    const top=()=>h('div',{class:'dw-top'},h('button',{class:'dw-x','aria-label':'Back',onclick:()=>go('#/wall')},icon('back')),h('b',null,'Draw with someone'));
    const show=(...c)=>{if(alive)root.replaceChildren(top(),...c);};
    const cc=async()=>{try{return O&&await O.detectCountry();}catch(e){return null;}};
    const fl=c=>O?O.flag(c):'\u{1F310}';

    /* ---- intro ---- */
    function intro(){
      stop();try{rpc('dw_cancel');}catch(e){}
      const demo=h('div',{class:'dw-demo'},h('div',{class:'dw-half l'},h('i')),h('div',{class:'dw-seam'}),h('div',{class:'dw-half r'},h('span',null,'?')));
      const age=h('input',{type:'checkbox'}),ok=store.get('ow_18')==='1';age.checked=ok;
      const go1=h('button',{class:'dw-go'},'Start drawing');
      go1.onclick=async()=>{if(!age.checked){toast('Please confirm you are 18 or older','err');return;}store.set('ow_18','1');go1.disabled=true;
        if(!Auth.user){let ok2=false;try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);ok2=true;}catch(e){}if(!ok2){go1.disabled=false;authSheet('signup','Create a free account to draw with someone');return;}}
        find();};
      show(h('div',{class:'dw-hero'},h('h1',null,'Draw with someone.'),h('p',null,'You each get half a canvas and 20 seconds. Neither of you can see the other’s half until the reveal.'),demo,
        h('label',{class:'dw-age'},age,h('span',null,'I am 18 or older')),go1,h('small',null,'Only the country flag is shown. Drawings are deleted after a couple of hours.')));
    }

    /* ---- find a partner ---- */
    async function find(){
      const c=await cc();let t0=Date.now(),fi=0;const flags=O?O.CODES:['NG'];
      const fe=h('span',{class:'dw-fl'},fl(c)),ge=h('span',{class:'dw-fl q'},'?'),msg=h('p',null,'Finding someone to draw with…');
      const rot=setInterval(()=>{if(!alive||!ge.isConnected){clearInterval(rot);return;}ge.textContent=fl(flags[(Math.random()*flags.length)|0]);},350);
      show(h('div',{class:'dw-wait'},h('div',{class:'dw-pair'},fe,h('i'),ge),msg,h('button',{class:'dw-ghost',onclick:()=>{clearInterval(rot);intro();}},'Cancel')));
      stop();
      const tick=async()=>{if(!alive)return;
        try{const r=await rpc('dw_find',{p_cc:c||''});
          if(r.status==='match'){stop();clearInterval(rot);begin(r.id);return;}
          if(Date.now()-t0>60000){stop();clearInterval(rot);show(h('div',{class:'dw-wait'},h('h2',null,'No one is around right now'),h('p',null,'Try again in a moment, or share OpenWalls so more people are online.'),h('button',{class:'dw-go',onclick:find},'Try again'),h('button',{class:'dw-ghost',onclick:intro},'Back')));try{rpc('dw_cancel');}catch(e){}}
        }catch(e){stop();clearInterval(rot);show(h('div',{class:'dw-wait'},h('h2',null,'Something went wrong'),h('p',null,friendlyError(e)),h('button',{class:'dw-go',onclick:find},'Try again')));}};
      tick();timer=setInterval(tick,1500);
    }

    const sstate=async()=>{const s=await rpc('dw_state',{p_id:room});if(s){off=s.now-Date.now();}return s;};
    const srv=()=>Date.now()+off;

    /* ---- one round ---- */
    async function begin(id){
      room=id;strokes=[];cur=null;done=false;reported=false;
      let s;try{s=await sstate();}catch(e){toast(friendlyError(e),'err');intro();return;}
      if(!s||!alive){intro();return;}
      const left=s.side==='a',ds=s.started+READY,de=ds+DRAW;
      const W=Math.min(Math.floor(Math.min(window.innerWidth,430)*.62),300),H=Math.round(W*AR);
      const cv=h('canvas',{class:'dw-cv',width:W*2,height:H*2,style:{width:W+'px',height:H+'px'}});const ctx=cv.getContext('2d');ctx.scale(2,2);
      let color=COLORS[0],size=.022,erase=false;
      const redraw=()=>{ctx.clearRect(0,0,W,H);paintStrokes(ctx,strokes.concat(cur?[cur]:[]),0,W,H);};
      const pos=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))];};
      cv.addEventListener('pointerdown',e=>{if(done||srv()<ds)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId);}catch(x){}cur={c:erase?'#ffffff':color,w:erase?size*2.2:size,p:[pos(e)]};redraw();});
      cv.addEventListener('pointermove',e=>{if(!cur)return;e.preventDefault();const p=pos(e),l=cur.p[cur.p.length-1];if(Math.abs(p[0]-l[0])+Math.abs(p[1]-l[1])<.004)return;cur.p.push(p);redraw();});
      const up=()=>{if(!cur)return;strokes.push(cur);cur=null;redraw();};
      cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
      const timeEl=h('b',{class:'dw-t'},'20'),ring=h('div',{class:'dw-ring'},timeEl);
      const sw=COLORS.map(c=>{const b=h('button',{class:'dw-c'+(c===color?' on':''),style:{background:c},'aria-label':'Colour',onclick:()=>{color=c;erase=false;sync();}});b._c=c;return b;});
      const sizes=[['s',.012],['m',.022],['l',.04]].map(([k,z])=>h('button',{class:'dw-s '+k,'aria-label':'Brush size',onclick:()=>{size=z;sync();}},h('i')));
      const er=h('button',{class:'dw-s er','aria-label':'Eraser',onclick:()=>{erase=!erase;sync();}},'⌫'),un=h('button',{class:'dw-s','aria-label':'Undo',onclick:()=>{if(done)return;strokes.pop();redraw();}},'↶');
      const sync=()=>{sw.forEach(b=>b.classList.toggle('on',!erase&&b._c===color));sizes.forEach((b,i)=>b.classList.toggle('on',[.012,.022,.04][i]===size));er.classList.toggle('on',erase);};sync();
      const doneBtn=h('button',{class:'dw-done'},'Done');
      const prompt=h('h2',{class:'dw-pr'},s.prompt);
      const mate=h('div',{class:'dw-who'},h('span',null,fl(s.my_cc)),h('em',null,left?'You draw the left half':'You draw the right half'),h('span',null,fl(s.their_cc)));
      const stage=h('div',{class:'dw-stage '+(left?'l':'r')},left?null:h('div',{class:'dw-ghosthalf'},'Their half'),h('div',{class:'dw-cvw'},cv),left?h('div',{class:'dw-ghosthalf'},'Their half'):null);
      const cover=h('div',{class:'dw-cover'},h('small',null,'Get ready'),h('b',null,'3'));
      const tools=h('div',{class:'dw-tools'},h('div',{class:'dw-row'},sw),h('div',{class:'dw-row'},sizes,er,un,doneBtn));
      show(h('div',{class:'dw-play'},h('div',{class:'dw-bar'},ring,h('div',{class:'dw-pt'},h('small',null,'Draw'),prompt)),mate,h('div',{class:'dw-sw'},stage,cover),tools));
      let sent=false;
      const send=async()=>{if(sent)return;sent=true;done=true;cur=null;doneBtn.disabled=true;doneBtn.textContent='Waiting…';
        try{await rpc('dw_submit',{p_id:id,p_strokes:strokes});}catch(e){console.warn(e);}waitReveal();};
      doneBtn.onclick=()=>{if(srv()>=ds)send();};
      stop();
      timer=setInterval(()=>{if(!alive||!cv.isConnected){stop();return;}const n=srv();
        if(n<ds){cover.querySelector('b').textContent=String(Math.max(1,Math.ceil((ds-n)/1000)));timeEl.textContent='20';return;}
        if(cover.isConnected){cover.remove();}
        const rem=Math.max(0,de-n);timeEl.textContent=String(Math.ceil(rem/1000));ring.style.setProperty('--p',String(1-rem/DRAW));ring.classList.toggle('low',rem<5000);
        if(rem<=0)send();},100);
    }

    /* ---- wait for the other half, then reveal ---- */
    async function waitReveal(){
      stop();
      show(h('div',{class:'dw-wait'},h('div',{class:'dw-spin'}),h('p',null,'Waiting for the other half…')));
      const poll=async()=>{if(!alive)return;try{const s=await sstate();if(s&&s.over){stop();reveal(s);}}catch(e){}};
      poll();timer=setInterval(poll,1000);
    }
    function compose(s,scale){
      const w=300*scale,hh=Math.round(300*AR)*scale,cv=document.createElement('canvas');cv.width=w*2;cv.height=hh;const c=cv.getContext('2d');
      c.fillStyle='#fff';c.fillRect(0,0,w*2,hh);paintStrokes(c,s.a,0,w,hh);paintStrokes(c,s.b,w,w,hh);
      c.strokeStyle='rgba(27,23,48,.12)';c.setLineDash([8*scale,8*scale]);c.beginPath();c.moveTo(w,0);c.lineTo(w,hh);c.stroke();return cv;
    }
    function reveal(s){
      const cv=compose(s,1);cv.className='dw-final';
      const full=document.createElement('canvas');const out=compose(s,2);
      const blank=!(s.a&&s.a.length)&&!(s.b&&s.b.length);
      const fa=s.side==='a'?s.my_cc:s.their_cc,fb=s.side==='a'?s.their_cc:s.my_cc;
      const dl=async(share)=>{const sc=document.createElement('canvas'),pad=48,hd=150;sc.width=out.width+pad*2;sc.height=out.height+hd+pad+60;const c=sc.getContext('2d');
        const g=c.createLinearGradient(0,0,sc.width,sc.height);g.addColorStop(0,'#1d1740');g.addColorStop(1,'#3b2a7a');c.fillStyle=g;c.fillRect(0,0,sc.width,sc.height);
        c.fillStyle='#ffb02e';c.font='700 30px system-ui,sans-serif';c.fillText('DRAW WITH SOMEONE',pad,70);c.fillStyle='#fff';c.font='800 54px system-ui,sans-serif';c.fillText(s.prompt,pad,128);
        c.drawImage(out,pad,hd);c.fillStyle='#fff';c.font='700 36px "Apple Color Emoji","Noto Color Emoji",system-ui,sans-serif';c.fillText(fl(fa)+'   ·   '+fl(fb),pad,hd+out.height+50);
        c.textAlign='right';c.fillStyle='rgba(255,255,255,.6)';c.font='600 28px system-ui,sans-serif';c.fillText('openwalls.app',sc.width-pad,hd+out.height+50);
        const blob=await new Promise(r=>sc.toBlob(r,'image/png'));if(!blob)return;
        const f=new File([blob],'openwalls-drawing.png',{type:'image/png'});
        if(share){try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Our drawing'});return;}}catch(e){if(e&&e.name==='AbortError')return;}}
        const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='openwalls-drawing.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);};
      const rep=h('button',{class:'dw-link'},'Report');rep.onclick=async()=>{if(reported)return;reported=true;try{await rpc('dw_report',{p_id:room});}catch(e){}rep.textContent='Reported';toast('Thanks, we will look at it','ok');};
      show(h('div',{class:'dw-rev'},h('small',null,'The reveal'),h('h2',null,s.prompt),h('div',{class:'dw-frame'},cv),
        h('div',{class:'dw-flags'},h('span',null,fl(fa)),h('i',null,'+'),h('span',null,fl(fb))),
        blank?h('p',{class:'dw-note'},'Neither of you drew anything this time.'):null,
        h('div',{class:'dw-acts'},h('button',{class:'dw-go',onclick:find},'Draw again'),h('button',{class:'dw-ghost',onclick:()=>dl(true)},'Share'),h('button',{class:'dw-ghost',onclick:()=>dl(false)},'Save')),
        h('div',{class:'dw-foot'},rep),
        Auth.guest?h('div',{class:'dw-signup'},h('b',null,'Liked that?'),h('span',null,'Create a free account to get your own 3D room.'),h('button',{class:'dw-go',onclick:()=>authSheet('signup','Create your free account')},'Sign up')):null));
      try{rpc('dw_cancel');}catch(e){}
    }

    intro();
  }
  return{view};
})();
