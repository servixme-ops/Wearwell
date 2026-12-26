/* ---------- OWHall: the sights and sounds of the Doodle Auction hall. Owl auctioneer, miniature audience with paddles, hall ambience, suspense music, gavel, applause, and a British gentleman's voice. ---------- */
const OWHall=(()=>{
  const LS=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},SV=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
  const on=()=>LS('ow_da_snd')!=='0';
  const mix=Object.assign({voice:1,amb:.55,sfx:.85,mus:.45},(()=>{try{return JSON.parse(LS('ow_da_mix')||'{}');}catch(e){return{};}})());
  const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
  /* ---- numbers as words, so the owl says what the screen shows ---- */
  const S1=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],S10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const b100=n=>n<20?S1[n]:S10[Math.floor(n/10)]+(n%10?'-'+S1[n%10]:'');
  const b1000=n=>n>=100?S1[Math.floor(n/100)]+' hundred'+(n%100?' and '+b100(n%100):''):b100(n);
  function words(n){n=Math.round(+n||0);if(n<=0)return 'nothing';const out=[];for(const[v,nm]of[[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']]){if(n>=v){const q=Math.floor(n/v);out.push(b1000(q)+' '+nm);n-=q*v;}}if(n>0)out.push(b1000(n));return out.join(' ');}
  /* ---- the audio engine: four volume groups ---- */
  const A={ctx:null,bus:{},nb:null,amb:null,mus:null,tension:0,
    init(){if(this.ctx){try{this.ctx.resume();}catch(e){}return this.ctx;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;const c=this.ctx=new AC(),M=c.createGain();M.connect(c.destination);this.master=M;
      ['amb','sfx','mus'].forEach(k=>{const g=c.createGain();g.connect(M);this.bus[k]=g;});
      const len=c.sampleRate*1.2,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4);}
      const cv=c.createConvolver();cv.buffer=ir;const wet=c.createGain();wet.gain.value=.28;cv.connect(wet);wet.connect(M);this.bus.sfx.connect(cv);this.bus.mus.connect(cv);
      const nl=c.sampleRate*2,nb=c.createBuffer(1,nl,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<nl;i++)d[i]=Math.random()*2-1;this.nb=nb;this.applyMix();return c;},
    applyMix(){if(!this.ctx)return;const t=this.ctx.currentTime,o=on()?1:0;this.master.gain.setTargetAtTime(o,t,.05);this.bus.amb.gain.setTargetAtTime(mix.amb,t,.05);this.bus.sfx.gain.setTargetAtTime(mix.sfx,t,.05);this.bus.mus.gain.setTargetAtTime(mix.mus,t,.05);},
    setMix(k,v){mix[k]=v;SV('ow_da_mix',JSON.stringify(mix));this.applyMix();},
    osc(f,dur,type,vol,delay,bus,slide){const c=this.ctx;if(!c)return;const t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(this.bus[bus||'sfx']);o.start(t);o.stop(t+dur+.05);return g;},
    nz(dur,ft,f,q,vol,delay,bus){const c=this.ctx;if(!c)return;const t=c.currentTime+(delay||0),s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;fl.type=ft;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(g);g.connect(this.bus[bus||'sfx']);s.start(t,Math.random());s.stop(t+dur+.05);},
    /* hall ambience: low room tone, murmuring, the odd whisper, rustle and cough */
    ambience(){if(this.amb||!this.init())return;const c=this.ctx,s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain(),lp=c.createBufferSource(),lf=c.createBiquadFilter(),g2=c.createGain();
      s.buffer=this.nb;s.loop=true;bp.type='bandpass';bp.frequency.value=520;bp.Q.value=.5;g.gain.value=.05;s.connect(bp);bp.connect(g);g.connect(this.bus.amb);s.start();
      lp.buffer=this.nb;lp.loop=true;lf.type='lowpass';lf.frequency.value=160;g2.gain.value=.05;lp.connect(lf);lf.connect(g2);g2.connect(this.bus.amb);lp.start();
      const sw=setInterval(()=>{try{g.gain.setTargetAtTime(.03+Math.random()*.045,c.currentTime,.6);bp.frequency.setTargetAtTime(380+Math.random()*320,c.currentTime,.8);}catch(e){}},900);
      const ev=()=>{if(!this.amb)return;const r=Math.random();if(r<.5)this.mumble();else if(r<.7)this.whisper();else if(r<.88)this.nz(.25,'bandpass',rnd(1500,3000),.7,.05,0,'amb');else this.cough();this.amb.t2=setTimeout(ev,rnd(700,2400));};
      this.amb={stop:()=>{clearInterval(sw);clearTimeout(this.amb&&this.amb.t2);try{s.stop();lp.stop();}catch(e){}},t2:setTimeout(ev,1200)};},
    mumble(){const c=this.ctx;if(!c)return;const male=Math.random()<.65,f0=male?rnd(90,130):rnd(180,250),t=c.currentTime+.02,n=Math.floor(rnd(2,5)),o=c.createOscillator(),b1=c.createBiquadFilter(),b2=c.createBiquadFilter(),g=c.createGain(),m=c.createGain();
      o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*rnd(.85,1.2),t+n*.2);b1.type='bandpass';b1.frequency.value=rnd(420,780);b1.Q.value=4;b2.type='bandpass';b2.frequency.value=rnd(1100,1800);b2.Q.value=5;
      o.connect(b1);o.connect(b2);b1.connect(g);b2.connect(g);g.connect(m);m.connect(this.bus.amb);g.gain.value=.9;m.gain.setValueAtTime(0,t);for(let i=0;i<n;i++){m.gain.linearRampToValueAtTime(rnd(.03,.06),t+i*.2+.06);m.gain.linearRampToValueAtTime(.004,t+i*.2+.17);}m.gain.linearRampToValueAtTime(0,t+n*.2+.1);o.start(t);o.stop(t+n*.2+.2);},
    whisper(){this.nz(rnd(.35,.7),'bandpass',rnd(2600,3800),1.2,.035,0,'amb');},
    cough(){const f=rnd(180,260);this.osc(f,.12,'sawtooth',.03,0,'amb',-60);this.nz(.15,'bandpass',900,.8,.05,0,'amb');},
    /* effects */
    chime(){if(!this.init())return;[1318.5,1568,1975.5,2637].forEach((f,i)=>this.osc(f,1.6,'sine',.12,i*.11,'sfx'));this.nz(.8,'highpass',6000,.7,.04,.1,'sfx');},
    paddle(){if(!this.init())return;this.nz(.07,'bandpass',1900,.9,.35,0,'sfx');this.osc(210,.09,'sine',.3,0,'sfx',-80);this.osc(988,.18,'sine',.05,.06,'sfx');this.osc(1480,.2,'sine',.035,.08,'sfx');},
    gavel(){if(!this.init())return;this.nz(.03,'lowpass',2600,.7,.95,0,'sfx');this.nz(.012,'highpass',3800,1,.45,0,'sfx');this.osc(185,.16,'sine',.85,0,'sfx',-110);this.osc(92,.24,'sine',.7,0,'sfx',-40);},
    applause(sec){if(!this.init())return;const n=Math.floor(sec*34);for(let i=0;i<n;i++){const x=i/n,env=Math.sin(Math.PI*Math.pow(x,.55)),t=x*sec;if(Math.random()<env)this.nz(.04,'bandpass',rnd(1400,3600),.8,.14*env+.02,t,'sfx');}},
    accent(){if(!this.init())return;[[523.3,0],[659.3,.1],[784,.2],[1046.5,.3]].forEach(([f,d])=>{this.osc(f,.7,'triangle',.14,d,'sfx');});this.osc(261.6,1.1,'sine',.12,.3,'sfx');},
    countdown(stage){if(!this.init())return;this.osc(78,.45,'sine',.55,0,'sfx',-30);this.osc(60,.5,'sine',.4,.02,'sfx',-15);if(stage>=2)this.osc(78,.45,'sine',.5,.38,'sfx',-30);if(stage>=3){this.osc(300,1.2,'sine',.03,0,'mus',260);}},
    /* suspense music: low drone and a plucked figure that tightens as the price climbs */
    music(){if(this.mus||!this.init())return;const c=this.ctx,pat=[146.8,174.6,220,174.6,196,174.6,146.8,130.8],st={i:0,run:true},drone=[73.4,110].map(f=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;g.gain.value=0;g.gain.setTargetAtTime(.05,c.currentTime,1.5);o.connect(g);g.connect(this.bus.mus);o.start();return{o,g};});
      const tick=()=>{if(!st.run)return;const k=this.tension,f=pat[st.i%8]*(k>.55&&st.i%4===3?2:1);this.osc(f,.55,'triangle',.05+.05*k,0,'mus');if(st.i%8===0)this.osc(f/2,1.8,'sine',.06,0,'mus');st.i++;st.t=setTimeout(tick,560-250*k);};tick();
      this.mus={stop:()=>{st.run=false;clearTimeout(st.t);drone.forEach(d=>{try{d.g.gain.setTargetAtTime(0,c.currentTime,.4);d.o.stop(c.currentTime+1.6);}catch(e){}});}};},
    stopMusic(){if(this.mus){this.mus.stop();this.mus=null;}},
    stopAll(){if(this.amb){this.amb.stop();this.amb=null;}this.stopMusic();},
    suspend(){try{this.ctx&&this.ctx.suspend();}catch(e){}},resume(){try{this.ctx&&this.ctx.resume();}catch(e){}}
  };
  /* ---- the owl's voice: a British gentleman, with a different manner for each moment ---- */
  const STYLE={intro:{rate:.86,pitch:.62,vol:.95},open:{rate:.95,pitch:.68,vol:1},bid:{rate:1.1,pitch:.72,vol:1},hot:{rate:1.18,pitch:.76,vol:1},final:{rate:.78,pitch:.58,vol:1},sold:{rate:.95,pitch:.66,vol:1},none:{rate:.88,pitch:.6,vol:.95},welcome:{rate:.86,pitch:.62,vol:.95}};
  const V={cur:null,prio:0,last:0,voice:null,ready:false,
    load(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices();if(!vs.length)return;const score=v=>{const n=(v.name+' '+v.voiceURI).toLowerCase(),l=(v.lang||'').replace('_','-').toLowerCase();let s=0;if(l==='en-gb')s+=50;else if(/^en-(au|ie|za|nz)/.test(l))s+=18;else if(l.startsWith('en'))s+=6;else return -1;
        if(/daniel|george|oliver|arthur|thomas|ryan|male|rjs|gbb|gbd|fis/.test(n))s+=30;if(/female|susan|serena|kate|hazel|libby|sonia|maisie|fiona|karen|samantha|zira|gbc|gba/.test(n))s-=40;if(/google|natural|enhanced|premium|neural/.test(n))s+=4;return s;};
      let best=null,bs=-1;vs.forEach(v=>{const s=score(v);if(s>bs){bs=s;best=v;}});this.voice=best;this.ready=true;},
    cancel(){this.cur=null;this.prio=0;try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}},
    /* one voice at a time; something more important replaces something less important */
    say(text,style,prio,done){if(!on()||!window.speechSynthesis||!mix.voice){done&&done();return false;}if(!this.ready)this.load();
      const busy=speechSynthesis.speaking||speechSynthesis.pending;if(busy&&this.prio>(prio||1))return false;
      const S=STYLE[style]||STYLE.open,go=()=>{try{const u=new SpeechSynthesisUtterance(text);if(this.voice){u.voice=this.voice;u.lang=this.voice.lang;}else u.lang='en-GB';u.rate=S.rate;u.pitch=S.pitch;u.volume=Math.min(1,S.vol*mix.voice);u.onend=u.onerror=()=>{if(this.cur===u){this.cur=null;this.prio=0;}done&&done();};this.cur=u;this.prio=prio||1;speechSynthesis.speak(u);}catch(e){}};
      if(busy){try{speechSynthesis.cancel();}catch(e){}setTimeout(go,90);}else go();return true;}
  };
  if(window.speechSynthesis){V.load();try{speechSynthesis.addEventListener('voiceschanged',()=>V.load());}catch(e){}}
  /* ---- the owl ---- */
  function owl(){const d=document.createElement('div');d.className='da-owl';
    d.innerHTML='<svg viewBox="0 0 220 240" aria-hidden="true"><g class="o-all"><g class="o-body">'+
      '<ellipse class="o-wl" cx="52" cy="140" rx="17" ry="46" fill="#6a4228"/><ellipse class="o-wr" cx="148" cy="140" rx="17" ry="46" fill="#6a4228"/>'+
      '<g class="o-head"><path d="M62 70 L56 34 L88 56 Z M138 70 L144 34 L112 56 Z" fill="#7a4d30"/>'+
      '<ellipse cx="100" cy="112" rx="55" ry="68" fill="#8a5a3c"/><ellipse cx="100" cy="138" rx="34" ry="44" fill="#f0dcb4"/>'+
      '<path d="M82 150q6 6 12 0M104 150q6 6 12 0M88 164q6 6 12 0" stroke="#d8c08c" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
      '<circle cx="74" cy="92" r="25" fill="#fff"/><circle cx="126" cy="92" r="25" fill="#fff"/>'+
      '<g class="o-pup"><circle cx="76" cy="94" r="11" fill="#1b1b1b"/><circle cx="124" cy="94" r="11" fill="#1b1b1b"/><circle cx="79" cy="90" r="3.4" fill="#fff"/><circle cx="127" cy="90" r="3.4" fill="#fff"/></g>'+
      '<g class="o-lids"><rect x="46" y="64" width="56" height="30" fill="#8a5a3c"/><rect x="98" y="64" width="56" height="30" fill="#8a5a3c"/></g>'+
      '<path class="o-beak" d="M91 106 L109 106 L100 126 Z" fill="#f2b13a"/><path class="o-beaklo" d="M94 119 L106 119 L100 130 Z" fill="#d99a28"/></g>'+
      '<path d="M82 160 L100 170 L82 182 Z M118 160 L100 170 L118 182 Z" fill="#b3202f"/><circle cx="100" cy="171" r="6.5" fill="#8c1824"/></g>'+
      '<g class="o-gavel"><rect x="153" y="190" width="9" height="34" rx="3" fill="#8a5a2a" transform="rotate(35 157 207)"/><rect x="150" y="186" width="30" height="14" rx="4" fill="#a8703a" transform="rotate(35 165 193)"/></g>'+
      '</g><path d="M6 196h208l-14 44H20z" fill="#6b3f1d"/><rect x="0" y="184" width="220" height="18" rx="5" fill="#e3b23c"/><rect x="0" y="184" width="220" height="6" rx="3" fill="#f6d36c"/><rect x="10" y="212" width="200" height="4" fill="#4e2c12"/></svg>';
    const api={el:d,say(ms){d.classList.add('talk');clearTimeout(api._t);api._t=setTimeout(()=>d.classList.remove('talk'),ms||1500);},
      mood(m,ms){['excited','cheer','sad'].forEach(c=>d.classList.remove(c));if(m){d.classList.add(m);clearTimeout(api._m);if(ms)api._m=setTimeout(()=>d.classList.remove(m),ms);}}};return api;}
  /* ---- the audience: flat little people in packed rows ---- */
  const CLOTH=['#ef7b62','#f4a98a','#e3b83e','#4cc4b0','#8fdcb5','#2f9a9a','#e8934a','#f3e3c3','#a5304a'],SKIN=['#f6d2b4','#e8b48e','#c98c64','#8d5a3b'],HAIR=['#6a1f33','#2b1a14','#7a4a24','#d7a53a','#1d1d1d'];
  function crowd(cv){const F=[],rows=[{y:46,n:15,s:.82,d:2},{y:82,n:12,s:.98,d:1},{y:120,n:10,s:1.14,d:0}];
    rows.forEach((r,ri)=>{for(let k=0;k<r.n;k++){F.push({r:ri,x:(k+.5+(ri===1?.3:ri===2?-.2:0))/r.n,y:r.y+rnd(-3,3),s:r.s*rnd(.93,1.07),c:pick(CLOTH),sk:pick(SKIN),hr:pick(HAIR),ht:Math.floor(rnd(0,5)),ph:rnd(0,6.28),na:rnd(0,6),ae:0,lk:rnd(-1,1),seat:Math.random()});}});
    let count=30,pad=[],clap=0,raf=0;
    const api={setCount(n){count=n;},
      raise(no){const c=F.filter(f=>f.r>=1&&f.seat<=Math.min(1,count/40+.15));const f=c.length?pick(c):pick(F);pad=pad.filter(p=>p.f!==f);pad.push({f,t:performance.now()/1000,no,hold:rnd(1.5,2.2)});},
      applaud(sec){clap=performance.now()/1000+sec;},
      start(alive){const g=cv.getContext('2d');const loop=()=>{if(!alive()){return;}raf=requestAnimationFrame(loop);const w=cv.clientWidth||360;if(cv.width!==w)cv.width=w;const W=cv.width,H=cv.height,t=performance.now()/1000,cl=t<clap;g.clearRect(0,0,W,H);
          const seatShow=f=>f.seat<=Math.min(1,count/40+.15);
          for(let ri=0;ri<3;ri++){F.forEach(f=>{if(f.r!==ri)return;const x=f.x*W,s=f.s*(W/360>1.2?1.2:Math.max(.85,W/360)),away=!seatShow(f);if(t>f.na){f.ae=t;f.na=t+rnd(3,11);f.lk=rnd(-1,1);}const k=t-f.ae,bob=k<.55?Math.sin(k/.55*Math.PI)*3*s:0,ab=cl?Math.abs(Math.sin(t*9+f.ph))*5*s:0,y=f.y-bob-ab,lx=Math.sin(t*.35+f.ph)*1.6*s+f.lk*1.2*s;
            const dark=ri===0||away,body=dark?(ri===0?'#4a1626':'#3a1220'):(ri===1?shade(f.c,.78):f.c),head=dark?body:(ri===1?shade(f.sk,.82):f.sk),hair=dark?body:(ri===1?shade(f.hr,.9):f.hr);
            g.fillStyle=body;g.beginPath();g.moveTo(x-16*s,y+34*s);g.lineTo(x-16*s,y+10*s);g.quadraticCurveTo(x-16*s,y-1*s,x-7*s,y-1*s);g.lineTo(x+7*s,y-1*s);g.quadraticCurveTo(x+16*s,y-1*s,x+16*s,y+10*s);g.lineTo(x+16*s,y+34*s);g.closePath();g.fill();
            const hx=x+lx,hy=y-12*s;g.fillStyle=hair;
            if(f.ht===1){g.beginPath();g.ellipse(hx,hy+2*s,12.5*s,13*s,0,0,7);g.fill();}else if(f.ht===2){g.beginPath();g.arc(hx,hy-12*s,5.5*s,0,7);g.fill();}else if(f.ht===3){g.beginPath();for(let q=0;q<5;q++){g.moveTo(hx-10*s+q*5*s,hy-6*s);g.lineTo(hx-8*s+q*5*s,hy-17*s);g.lineTo(hx-5*s+q*5*s,hy-6*s);}g.fill();}
            g.fillStyle=head;g.beginPath();g.arc(hx,hy,10.5*s,0,7);g.fill();g.fillStyle=hair;if(f.ht===0||f.ht===3||f.ht===4){g.beginPath();g.arc(hx,hy-1*s,10.8*s,Math.PI*1.02,Math.PI*1.98);g.fill();}else if(f.ht===1){g.beginPath();g.arc(hx,hy-2*s,11*s,Math.PI*1.0,Math.PI*2);g.fill();}else{g.beginPath();g.arc(hx,hy-2*s,10.6*s,Math.PI*1.1,Math.PI*1.9);g.fill();}
            if(cl&&!dark){g.fillStyle=head;const o=2+(1+Math.sin(t*14+f.ph))*5;[-1,1].forEach(sg=>{g.beginPath();g.arc(x+sg*o*s,y+9*s-ab*.3,4*s,0,7);g.fill();});}});}
          /* raised paddles go on top of everything */
          pad=pad.filter(p=>t-p.t<p.hold+.7);pad.forEach(p=>{const a=t-p.t,e=a<.25?1-Math.pow(1-a/.25,3):a>p.hold?Math.max(0,1-(a-p.hold)/.35):1,f=p.f,s=f.s,x=f.x*W,y=f.y-e*(40*s),bw=30*s,bh=24*s;
            g.fillStyle='#8a5a2a';g.fillRect(x-1.6*s,y+bh-4,3.2*s,e*(40*s)+8*s);g.fillStyle='#f6ecd9';g.strokeStyle='#d9a62e';g.lineWidth=2.4;g.beginPath();g.roundRect?g.roundRect(x-bw/2,y,bw,bh,4):g.rect(x-bw/2,y,bw,bh);g.fill();g.stroke();g.fillStyle='#7a1428';g.font='900 '+Math.round(14*s)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(p.no||''),x,y+bh/2+1);g.textBaseline='alphabetic';
            g.fillStyle=f.sk;g.beginPath();g.arc(x,y+bh+2*s+e*(40*s)*.5,4*s,0,7);g.fill();});
        };loop();},
      stop(){cancelAnimationFrame(raf);}};
    return api;}
  function shade(hex,k){const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);if(!m)return hex;return'#'+[1,2,3].map(i=>Math.round(parseInt(m[i],16)*k).toString(16).padStart(2,'0')).join('');}
  return{A,V,mix,words,owl,crowd,on};
})();
window.OWHall=OWHall;
