/* ---------- OWHall: the sights and sounds of the Doodle Auction hall. Owl auctioneer, miniature audience with paddles, hall ambience, suspense music, gavel, applause, and a British gentleman's voice. ---------- */
const OWHall=(()=>{
  const LS=k=>{try{return localStorage.getItem(k);}catch(e){return null;}},SV=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
  const on=()=>LS('ow_da_snd')!=='0';
  const mix=Object.assign({voice:1,amb:.45,sfx:.85,mus:.45},(()=>{try{return JSON.parse(LS('ow_da_mix')||'{}');}catch(e){return{};}})());
  const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
  /* ---- numbers as words, so the owl says what the screen shows ---- */
  const S1=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],S10=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const b100=n=>n<20?S1[n]:S10[Math.floor(n/10)]+(n%10?'-'+S1[n%10]:'');
  const b1000=n=>n>=100?S1[Math.floor(n/100)]+' hundred'+(n%100?' and '+b100(n%100):''):b100(n);
  const DG=['zero','one','two','three','four','five','six','seven','eight','nine'];
  function words(n){n=Math.round(+n||0);if(n<=0)return 'nothing';const out=[];
    for(const[v,nm]of[[1e12,'trillion'],[1e9,'billion'],[1e6,'million']]){if(n>=v){if(n%v!==0&&n%(v/1000)===0){const q=Math.floor(n/v),fr=String(Math.round((n-q*v)/(v/1000))).padStart(3,'0').replace(/0+$/,'');return b1000(q)+' point '+fr.split('').map(d=>DG[+d]).join(' ')+' '+nm;}break;}}
    for(const[v,nm]of[[1e12,'trillion'],[1e9,'billion'],[1e6,'million'],[1e3,'thousand']]){if(n>=v){const q=Math.floor(n/v);out.push(b1000(q)+' '+nm);n-=q*v;}}if(n>0)out.push(b1000(n));return out.join(' ');}

  /* ---- the auctioneer's script, in English, Japanese (loud and energetic) and French ---- */
  const jaW=n=>{n=Math.round(+n||0);const o=[];for(const[v,u]of[[1e12,'\u5146'],[1e8,'\u5104'],[1e4,'\u4e07']]){if(n>=v){const q=Math.floor(n/v);o.push(q+u);n-=q*v;}}if(n>0||!o.length)o.push(String(n));return o.join('');};
  const FO=['z\u00e9ro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],FT=['','','vingt','trente','quarante','cinquante','soixante'];
  const fr100=n=>{if(n<20)return FO[n];if(n<70){const t=Math.floor(n/10),u=n%10;return FT[t]+(u===1?' et un':u?'-'+FO[u]:'');}if(n<80){return 'soixante'+(n===71?' et onze':'-'+FO[n-60]);}return 'quatre-vingt'+(n===80?'s':'-'+FO[n-80]);};
  const fr1000=(n,last)=>{const h=Math.floor(n/100),r=n%100;let t='';if(h===1)t='cent';else if(h>1)t=FO[h]+' cent'+(r===0&&last?'s':'');if(r)t+=(t?' ':'')+fr100(r);return t;};
  const frW=n=>{n=Math.round(+n||0);if(n<=0)return 'z\u00e9ro';const o=[];for(const[v,nm]of[[1e12,'billion'],[1e9,'milliard'],[1e6,'million'],[1e3,'mille']]){if(n>=v){const q=Math.floor(n/v);if(nm==='mille')o.push(q===1?'mille':fr1000(q,false)+' mille');else o.push(fr1000(q,true)+' '+nm+(q>1?'s':''));n-=q*v;}}if(n>0)o.push(fr1000(n,true));return o.join(' ');};
  const SC={
    en:{w:words,welcome:['Ladies and gentlemen, welcome to the OpenWalls auction! Are you ready for some bidding?!','Ladies and gentlemen, welcome!'],moveOn:'Let us move on to our next lot.',
      line2:['Our next lot is now ready for your consideration. And here we have a rather remarkable piece.','A rather remarkable piece\u2026'],begin:['Let the bidding begin! Who will start us off?!','Let the bidding begin!'],
      nobid:['Come on, ladies and gentlemen! Somebody give me an opening bid!','Come on! An opening bid!'],last:'Last chance, ladies and gentlemen! Do not miss it!',twice:['Going twice!','Going twice!'],
      once:(w,f)=>[w+'! Going once!',f+'! Going once!'],sold:'SOLD!',soldB:(no,f)=>'SOLD! No. '+no+', '+f+'!',
      who:(no,me,pk)=>'paddle number '+no+(me?', and that is you':', '+pk([ 'the gentleman in the front row','the lady in the middle row','the distinguished bidder at the back'])),detail:(who,w)=>'To '+who+', for '+w+' coins! Congratulations!',
      unsold:['No bids at this time. We shall move on to our next lot. Thank you, ladies and gentlemen.','No bids at this time. We shall move on to our next lot.'],
      first:(w)=>'We have an opening bid of '+w+'! Wonderful!',
      norm:[(w,p,n)=>w(p)+'! Do I hear '+w(n)+'?!',(w,p)=>w(p)+'! Excellent!',(w,p)=>w(p)+'! Thank you!',(w,p,n)=>w(p)+'! Do we have '+w(n)+'?!'],
      hot:[(w,p,n)=>w(p)+'! Do we have '+w(n)+'?!',(w,p)=>w(p)+'! Fantastic!',(w,p)=>'This is hot! '+w(p)+'!',(w,p)=>w(p)+'! A splendid offer!']},
    ja:{w:jaW,welcome:['\u307f\u306a\u3055\u3093\u3001\u3088\u3046\u3053\u305d\uff01\u4eca\u65e5\u3082\u6700\u9ad8\u306e\u4f5c\u54c1\u3092\u63c3\u3048\u3066\u304a\u5f85\u3061\u3057\u3066\u304a\u308a\u307e\u3057\u305f\uff01','\u307f\u306a\u3055\u3093\u3001\u3088\u3046\u3053\u305d\uff01'],
      moveOn:'\u3055\u3042\u3001\u6b21\u306e\u30ed\u30c3\u30c8\u306b\u53c2\u308a\u307e\u3057\u3087\u3046\uff01',
      line2:['\u6b21\u306e\u4f5c\u54c1\u306e\u3054\u7d39\u4ecb\u3067\u3059\uff01\u3053\u308c\u306f\u3068\u3093\u3067\u3082\u306a\u3044\u4e00\u54c1\u3067\u3059\u3088\uff01','\u3068\u3093\u3067\u3082\u306a\u3044\u4f5c\u54c1\u3067\u3059\uff01'],
      begin:['\u305d\u308c\u3067\u306f\u5165\u672d\u3092\u59cb\u3081\u307e\u3059\uff01\u6700\u521d\u306b\u624b\u3092\u6319\u3052\u308b\u306e\u306f\u8ab0\u3060\uff01','\u5165\u672d\u30b9\u30bf\u30fc\u30c8\uff01'],
      nobid:['\u307e\u3060\u6700\u521d\u306e\u5165\u672d\u304c\u3042\u308a\u307e\u305b\u3093\u3088\uff01\u3069\u306a\u305f\u304b\u3001\u304a\u9858\u3044\u3057\u307e\u3059\uff01','\u3069\u306a\u305f\u304b\u3001\u6700\u521d\u306e\u5165\u672d\u3092\uff01'],
      last:'\u6700\u5f8c\u306e\u30c1\u30e3\u30f3\u30b9\u3067\u3059\u3088\u3001\u307f\u306a\u3055\u3093\uff01',twice:['\u4e8c\u56de\uff01','\u4e8c\u56de\uff01'],
      once:(w,f)=>[w+'\u3001\u307e\u305a\u4e00\u56de\uff01',f+'\u3001\u4e00\u56de\uff01'],sold:'\u843d\u672d\uff01',soldB:(no,f)=>'\u843d\u672d\uff01 '+no+'\u756a\u3001'+f+'\uff01',
      who:(no,me)=>'\u30d1\u30c9\u30eb'+no+'\u756a\u306e'+(me?'\u3042\u306a\u305f':'\u304a\u5ba2\u69d8'),detail:(who,w)=>who+'\u3001'+w+'\u30b3\u30a4\u30f3\u3067\u843d\u672d\u3067\u3059\uff01\u304a\u3081\u3067\u3068\u3046\u3054\u3056\u3044\u307e\u3059\uff01',
      unsold:['\u5165\u672d\u306f\u3042\u308a\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u6b21\u306e\u30ed\u30c3\u30c8\u306b\u53c2\u308a\u307e\u3057\u3087\u3046\u3002\u3042\u308a\u304c\u3068\u3046\u3054\u3056\u3044\u307e\u3057\u305f\uff01','\u5165\u672d\u306f\u3042\u308a\u307e\u305b\u3093\u3067\u3057\u305f\u3002\u6b21\u306e\u30ed\u30c3\u30c8\u3078\uff01'],
      first:(w)=>w+'\u3001\u3044\u305f\u3060\u304d\u307e\u3057\u305f\uff01\u3042\u308a\u304c\u3068\u3046\u3054\u3056\u3044\u307e\u3059\uff01',
      norm:[(w,p,n)=>w(p)+'\uff01\u6b21\u306f'+w(n)+'\u3001\u3044\u304b\u304c\u3067\u3059\u304b\uff01',(w,p)=>w(p)+'\uff01\u3044\u3044\u306d\u3001\u3044\u3044\u306d\uff01',(w,p)=>w(p)+'\u3001\u3042\u308a\u304c\u3068\u3046\u3054\u3056\u3044\u307e\u3059\uff01',(w,p)=>w(p)+'\uff01\u7d20\u6674\u3089\u3057\u3044\u5165\u672d\u3067\u3059\uff01'],
      hot:[(w,p,n)=>w(p)+'\uff01\u3055\u3042'+w(n)+'\u306f\u3044\u307e\u305b\u3093\u304b\uff01',(w,p)=>w(p)+'\uff01\u3059\u3054\u3044\u3001\u3059\u3054\u3044\uff01',(w,p)=>w(p)+'\uff01\u3053\u308c\u306f\u767d\u71b1\u3057\u3066\u304d\u307e\u3057\u305f\uff01',(w,p)=>w(p)+'\uff01\u3068\u3093\u3067\u3082\u306a\u3044\u5165\u672d\u3067\u3059\uff01']},
    fr:{w:frW,welcome:['Mesdames et messieurs, bienvenue ! Nous sommes ravis de vous accueillir aujourd\u2019hui.','Mesdames et messieurs, bienvenue !'],moveOn:'Passons au lot suivant.',
      line2:['Le lot suivant est pr\u00eat. Et voici une pi\u00e8ce tout \u00e0 fait remarquable.','Une pi\u00e8ce remarquable\u2026'],begin:['Commen\u00e7ons les ench\u00e8res. Qui nous lance ?','Commen\u00e7ons les ench\u00e8res !'],
      nobid:['Je n\u2019ai pas encore d\u2019offre. Quelqu\u2019un voudrait-il lancer les ench\u00e8res ?','Quelqu\u2019un pour lancer les ench\u00e8res ?'],last:'Derni\u00e8re chance, mesdames et messieurs !',twice:['Deux fois.','Deux fois\u2026'],
      once:(w,f)=>[w+' ! Une fois.',f+' ! Une fois\u2026'],sold:'Adjug\u00e9 !',soldB:(no,f)=>'Adjug\u00e9 ! N\u00b0 '+no+', '+f+' !',
      who:(no,me)=>'paddle num\u00e9ro '+no+(me?', et c\u2019est vous':''),detail:(who,w)=>'Au '+who+', pour '+w+' pi\u00e8ces !',
      unsold:['Aucune ench\u00e8re pour ce lot. Passons au lot suivant. Merci, mesdames et messieurs.','Aucune ench\u00e8re. Lot suivant.'],
      first:(w)=>'Nous avons une premi\u00e8re ench\u00e8re de '+w+'. Merci !',
      norm:[(w,p,n)=>w(p)+'. Entendons-nous une offre de '+w(n)+' ?',(w,p)=>w(p)+' ! Excellent !',(w,p)=>w(p)+'. Merci !',(w,p,n)=>w(p)+'. Avons-nous une offre de '+w(n)+' ?'],
      hot:[(w,p,n)=>w(p)+' ! Avons-nous une offre de '+w(n)+' ?',(w,p)=>w(p)+' ! Tr\u00e8s bien, merci !',(w,p)=>'Nous voyons un int\u00e9r\u00eat formidable pour cette pi\u00e8ce. '+w(p)+' !',(w,p)=>w(p)+'. Une offre splendide !']}};
  const LSv=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
  /* very short introduction (names the artwork) and the follow-up words said after a price when no quick bid follows */
  SC.en.intro=(t,w,f)=>['Next lot'+(t?': '+t:'')+'! Starting at '+w+' coins!','Next lot'+(t?': '+t:'')+' \u00b7 Starting at '+f+' coins'];
  SC.en.fu=[(w,n)=>'Do I hear '+w(n)+'?!','Excellent!','Anyone else with an offer?!','Thank you for the bid!',(w,n)=>'Do we have '+w(n)+'?!','Very good bid!','A splendid offer!','Such excellent interest in this piece!'];
  SC.ja.intro=(t,w,f)=>['\u6b21\u306e\u4f5c\u54c1\u306f'+(t||'')+'\u3067\u3059\uff01\u30b9\u30bf\u30fc\u30c8\u306f'+w+'\u30b3\u30a4\u30f3\uff01','\u6b21\u306e\u4f5c\u54c1'+(t?'\uff1a'+t:'')+' \u00b7 '+f+'\u30b3\u30a4\u30f3\u304b\u3089'];
  SC.ja.fu=[(w,n)=>'\u6b21\u306f'+w(n)+'\u3001\u3044\u304b\u304c\u3067\u3059\u304b\uff01','\u3044\u3044\u306d\u3001\u3044\u3044\u306d\uff01\u5165\u672d\u3042\u308a\u304c\u3068\u3046\uff01','\u307b\u304b\u306b\u3044\u304b\u304c\u3067\u3059\u304b\uff1f\u5165\u672d\u3092\u304a\u5f85\u3061\u3057\u3066\u3044\u307e\u3059\uff01','\u7d20\u6674\u3089\u3057\u3044\u5165\u672d\u3067\u3059\uff01',(w,n)=>w(n)+'\u306f\u3044\u304b\u304c\u3067\u3059\u304b\uff01'];
  SC.fr.intro=(t,w,f)=>['Notre prochain lot'+(t?' : '+t:'')+'. Mise \u00e0 prix : '+w+' pi\u00e8ces.','Prochain lot'+(t?' : '+t:'')+' \u00b7 '+f+' pi\u00e8ces'];
  SC.fr.fu=[(w,n)=>'Entendons-nous une offre de '+w(n)+' ?','Excellente offre !','Quelqu\u2019un d\u2019autre ? Une autre offre ?','Merci pour cette offre !',(w,n)=>'Avons-nous une offre de '+w(n)+' ?','Tr\u00e8s belle offre !'];
  const vlang=()=>{const v=LSv('ow_da_vlang');if(v==='en'||v==='ja'||v==='fr')return v;let c='en';try{c=OWLang.get();}catch(e){}return c==='ja'||c==='fr'?c:'en';};
  const script=()=>SC[vlang()];
  /* ---- the audio engine: real recordings, four volume groups, automatic mixing ---- */
  const DIR='assets/audio/auction/',FILES={amb:'crowd-ambience.mp3',clap:'crowd-applause.mp3',gavel:'gavel-hit-1.mp3',reveal:'artwork-reveal.mp3',paddle:'paddle-raise.mp3',sus:'suspense.mp3'};
  const A={ctx:null,bus:{},buf:{},ready:null,tension:0,ambOn:false,active:{},mus:null,
    init(){if(this.ctx){try{this.ctx.resume();}catch(e){}return this.ctx;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;const c=this.ctx=new AC(),M=c.createGain(),lim=c.createDynamicsCompressor();lim.threshold.value=-8;lim.knee.value=10;lim.ratio.value=8;M.connect(lim);lim.connect(c.destination);this.master=M;
      ['amb','sfx','mus','voice'].forEach(k=>{const g=c.createGain();g.connect(M);this.bus[k]=g;});
      this.duck=c.createGain();this.moodG=c.createGain();this.duck.connect(this.moodG);this.moodG.connect(this.bus.amb);
      this.an=c.createAnalyser();this.an.fftSize=512;this.bus.voice.connect(this.an);
      this.applyMix();this.ready=this.load();return c;},
    /* every file is fetched and decoded once; a file that is missing is simply skipped */
    async load(){const c=this.ctx;await Promise.all(Object.keys(FILES).map(async k=>{try{const r=await fetch(DIR+FILES[k]);if(!r.ok)return;this.buf[k]=await c.decodeAudioData(await r.arrayBuffer());}catch(e){}}));},
    applyMix(){if(!this.ctx)return;const t=this.ctx.currentTime,o=on()?1:0;this.master.gain.setTargetAtTime(o,t,.05);this.bus.amb.gain.setTargetAtTime(mix.amb,t,.05);this.bus.sfx.gain.setTargetAtTime(mix.sfx,t,.05);this.bus.mus.gain.setTargetAtTime(mix.mus,t,.05);this.bus.voice.gain.setTargetAtTime(mix.voice,t,.05);},
    setMix(k,v){mix[k]=v;SV('ow_da_mix',JSON.stringify(mix));this.applyMix();},
    /* the hall murmur loops forever: overlapping pieces cross-fade into each other, each starting from a different place */
    async ambience(){if(this.ambOn||document.hidden||!this.init())return;this.ambOn=true;await this.ready;const b=this.buf.amb,c=this.ctx;if(!b||!this.ambOn)return;const X=Math.min(3,b.duration/5);let first=true;
      const piece=t0=>{if(!this.ambOn)return;const off=first?0:rnd(0,Math.min(10,b.duration*.25)),len=b.duration-off,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.connect(g);g.connect(this.duck);
        if(first){g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(1,t0+1.5);}else{g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(1,t0+X);}
        g.gain.setValueAtTime(1,t0+len-X);g.gain.linearRampToValueAtTime(0,t0+len);s.start(t0,off);s.stop(t0+len+.05);first=false;this.ambEnd=t0+len;
        const next=t0+len-X;this.ambT=setTimeout(()=>piece(Math.max(next,c.currentTime+.05)),Math.max(100,(next-c.currentTime-2)*1000));};
      piece(c.currentTime+.05);},
    /* the owl speaking pushes the crowd back; hot bidding brings it forward */
    setDuck(on_){if(!this.ctx)return;this.duck.gain.setTargetAtTime(on_?.4:1,this.ctx.currentTime,on_?.25:.9);},
    setHot(h_){if(!this.ctx)return;this.moodG.gain.setTargetAtTime(h_?1.35:1,this.ctx.currentTime,1.2);},
    /* one-shot recordings: the same effect never overlaps itself */
    play(k,o){o=o||{};const b=this.buf[k];if(!b||!this.init()||this.active[k])return null;const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+.01,off=o.offset||0,dur=Math.min(o.dur||b.duration-off,b.duration-off),vol=o.gain==null?1:o.gain,fi=o.fadeIn||.01,fo=o.fadeOut||.05;
      s.buffer=b;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+fi);g.gain.setValueAtTime(vol,t+Math.max(fi,dur-fo));g.gain.linearRampToValueAtTime(0,t+dur);s.connect(g);g.connect(this.bus[o.bus||'sfx']);s.start(t,off,dur);this.active[k]=1;s.onended=()=>{delete this.active[k];};return s;},
    gavel(){return this.play('gavel',{gain:.95,fadeOut:.08});},
    applause(){const b=this.buf.clap;if(!b)return;this.play('clap',{gain:.7,fadeIn:.3,fadeOut:2.4});},
    reaction(){const b=this.buf.clap;if(!b||this.active.react)return;const o=rnd(.8,Math.max(1,b.duration-2.4));const s=this.play('clap',{gain:.16,offset:o,dur:1.4,fadeIn:.25,fadeOut:.7});if(s){this.active.react=1;setTimeout(()=>{delete this.active.react;},1500);}},
    chime(){this.play('reveal',{gain:.8});},paddle(){this.play('paddle',{gain:.7});},accent(){},
    countdown(){this.tension=Math.max(this.tension,.8);this.music();},
    /* suspense music, only if a recording has been supplied, and only while bidding is competitive */
    music(){if(this.tension>=.5)this.susOn();else this.susOff();this.setHot(this.tension>=.35);},
    susOn(){const b=this.buf.sus;if(!b||this.mus||!this.init())return;const c=this.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.6,c.currentTime+2.5);s.connect(g);g.connect(this.bus.mus);s.start();this.mus={s,g};},
    susOff(){if(!this.mus||!this.ctx)return;const m=this.mus,c=this.ctx;this.mus=null;try{m.g.gain.cancelScheduledValues(c.currentTime);m.g.gain.setValueAtTime(m.g.gain.value,c.currentTime);m.g.gain.linearRampToValueAtTime(0,c.currentTime+1.6);m.s.stop(c.currentTime+1.7);}catch(e){}},
    stopMusic(){this.susOff();this.setHot(false);},
    stopAll(){this.ambOn=false;clearTimeout(this.ambT);this.susOff();try{this.ctx&&this.ctx.close();}catch(e){}this.ctx=null;this.buf={};this.active={};this.ready=null;V.cache.clear();},
    suspend(){try{this.ctx&&this.ctx.suspend();}catch(e){}},resume(){try{this.ctx&&this.ctx.resume();}catch(e){}},
    /* called every few seconds while the hall is open: wakes a sleeping audio engine and revives the crowd murmur if it has stopped */
    keepAlive(){if(!on()||!this.hallOn||document.hidden)return;try{if(!this.ctx||this.ctx.state==='closed'){this.ambOn=false;clearTimeout(this.ambT);this.ctx=null;this.buf={};this.init();}
      else if(this.ctx.state!=='running')this.ctx.resume();
      const dead=this.ambOn&&this.ctx&&this.ambEnd&&this.ctx.state==='running'&&this.ctx.currentTime>this.ambEnd+1.5;
      if(dead){this.ambOn=false;clearTimeout(this.ambT);}
      if(!this.ambOn)this.ambience();}catch(e){}},
    level(){if(!this.an)return 0;const d=new Uint8Array(this.an.fftSize);this.an.getByteTimeDomainData(d);let m=0;for(let i=0;i<d.length;i+=2)m=Math.max(m,Math.abs(d[i]-128));return Math.min(1,m/70);}
  };
  /* ---- the owl's voice: ElevenLabs (British gentleman) through our own server, with the phone's own voice as the fallback ---- */
  const STYLE={intro:{rate:.92,pitch:.86,vol:.95},open:{rate:.98,pitch:.9,vol:1},bid:{rate:1.06,pitch:.92,vol:1},hot:{rate:1.12,pitch:.95,vol:1},final:{rate:.86,pitch:.82,vol:1},sold:{rate:.98,pitch:.88,vol:1},none:{rate:.92,pitch:.84,vol:.95},welcome:{rate:.92,pitch:.86,vol:.95}};
  const V={prio:0,voice:null,ready:false,remoteOK:null,offUntil:0,fails:0,cache:new Map(),pend:new Map(),tok:0,active:false,src:null,hooks:{},
    load(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices();if(!vs.length)return;const score=v=>{const n=(v.name+' '+v.voiceURI).toLowerCase(),l=(v.lang||'').replace('_','-').toLowerCase();let s=0;if(l==='en-gb')s+=50;else if(/^en-(au|ie|za|nz)/.test(l))s+=18;else if(l.startsWith('en'))s+=6;else return -1;
        if(/daniel|george|oliver|arthur|thomas|ryan|male|rjs|gbb|gbd|fis/.test(n))s+=30;if(/female|susan|serena|kate|hazel|libby|sonia|maisie|fiona|karen|samantha|zira|gbc|gba/.test(n))s-=40;if(/google|natural|enhanced|premium|neural/.test(n))s+=4;return s;};
      let best=null,bs=-1;vs.forEach(v=>{const s=score(v);if(s>bs){bs=s;best=v;}});const chosen=LS('ow_da_voice');const pickd=chosen&&vs.find(v=>v.voiceURI===chosen);this.voice=pickd||best;this.ready=true;},
    list(){return window.speechSynthesis?speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)):[];},
    choose(uri){SV('ow_da_voice',uri||'');this.ready=false;this.load();},
    speaking(on_,wave){this.hooks.speak&&this.hooks.speak(on_,wave);A.setDuck(on_);},
    halt(){try{this.src&&this.src.stop();}catch(e){}this.src=null;try{window.speechSynthesis&&speechSynthesis.cancel();}catch(e){}},
    dropLow(min){min=min||3;this.q=(this.q||[]).filter(n=>(n.prio||1)>=min);},
    cancel(){this.q=[];this.tok++;this.halt();this.active=false;this.prio=0;this.speaking(false);},
    /* a line is fetched once, decoded, and kept for the rest of the visit */
    down(){if(this.remoteOK===false&&Date.now()>this.offUntil){this.remoteOK=null;this.fails=0;}return this.remoteOK===false;},
    fetchRemote(text,style0){const style=style0==='fast'?'bid':style0,lang=vlang(),vo=LSv('ow_da_v_'+lang)||({en:'en-GB-Ollie:DragonHDLatestNeural',ja:'ja-JP-Masaru:DragonHDLatestNeural',fr:'fr-FR-Remy:DragonHDLatestNeural'})[lang],key=lang+'|'+vo+'|'+style+'|'+text;if(this.cache.has(key))return Promise.resolve(this.cache.get(key));if(this.pend.has(key))return this.pend.get(key);
      const p=(async()=>{if(this.down()||typeof sb==="undefined"||!sb||!sb.functions||!A.ctx)return null;
        try{try{if(A.ctx.state==='suspended')A.ctx.resume();}catch(e){}const ss=await sb.auth.getSession();const tk=ss&&ss.data&&ss.data.session?ss.data.session.access_token:sb.supabaseKey;
          let rs=null;for(let tr=0;tr<3;tr++){rs=await fetch(sb.supabaseUrl+'/functions/v1/owl-voice',{method:'POST',headers:{'Content-Type':'application/json',apikey:sb.supabaseKey,Authorization:'Bearer '+tk},body:JSON.stringify({text,style,lang,voice:vo})});if(rs.status!==429)break;await new Promise(r=>setTimeout(r,700+tr*600));}
          if(!rs.ok){if(rs.status===429){return null;}if(rs.status===501||rs.status===401||rs.status===403){this.remoteOK=false;this.offUntil=Date.now()+300000;}else if(++this.fails>=3){this.remoteOK=false;this.offUntil=Date.now()+12000;}return null;}
          const ab=await rs.arrayBuffer();if(!ab||ab.byteLength<500)return null;const buf=await A.ctx.decodeAudioData(ab);this.cache.set(key,buf);if(this.cache.size>90)this.cache.delete(this.cache.keys().next().value);this.remoteOK=true;this.fails=0;return buf;}
        catch(e){if(++this.fails>=3){this.remoteOK=false;this.offUntil=Date.now()+12000;}return null;}})();
      this.pend.set(key,p);p.finally(()=>this.pend.delete(key));return p;},
    prefetch(list){if(this.down())return;let i=0;const next=()=>{if(i>=list.length||this.down())return;const[t,st]=list[i++];this.fetchRemote(t,st).then(()=>setTimeout(next,150));};next();},
    /* one voice at a time; a more important line replaces a less important one; valid() drops a line that is out of date by the time it is ready */
    say(text,style,prio,done,valid){if(!on()||!mix.voice){done&&done();return false;}if(!this.ready)this.load();
      if(this.active&&(this.prio>(prio||1)||((prio||1)>=3&&this.prio===(prio||1)))){/* a more important line is speaking: wait for it instead of losing this one */
        const q=this.q||(this.q=[]);q.push({text,style,prio,done,valid,at:Date.now()});while(q.length>8)q.shift();return true;}
      this.halt();this.since=Date.now();const tok=++this.tok;this.prio=prio||1;this.active=true;this.speaking(false);
      const finish=()=>{if(tok!==this.tok)return;this.active=false;this.prio=0;this.src=null;this.speaking(false);done&&done();const q=this.q;while(q&&q.length){const n=q.shift();if(Date.now()-n.at>15000){n.done&&n.done();continue;}if(n.valid&&!n.valid()){n.done&&n.done();continue;}this.say(n.text,n.style,n.prio,n.done,n.valid);break;}};
      /* no robot voice: if the ElevenLabs voice is not available the owl stays quiet (the speech bubble still shows the words) */
      const tts=()=>{finish();};
      if(this.down()||!A.ctx){tts();return true;}
      let late=false;const to=setTimeout(()=>{late=true;tts();},(prio||1)>=3?13000:7000);
      this.fetchRemote(text,style).then(buf=>{if(late||tok!==this.tok)return;clearTimeout(to);if(valid&&!valid()){finish();return;}if(!buf){tts();return;}
        const play=()=>{try{const s=A.ctx.createBufferSource();s.buffer=buf;s.connect(A.bus.voice);s.onended=finish;this.src=s;s.start();this.speaking(true,true);setTimeout(finish,Math.min(30000,(buf.duration||4)*1000+2500));}catch(e){tts();}};
        /* a phone keeps sound locked until the first tap: say the line as soon as it is unlocked instead of losing it */
        if(A.ctx.state==='running'){play();return;}
        let done1=false;const evs=['pointerdown','touchend','click','keydown'];
        const go1=()=>{if(done1)return;done1=true;evs.forEach(e=>document.removeEventListener(e,wake,true));clearTimeout(gt);if(tok!==this.tok)return;if(valid&&!valid()){finish();return;}play();};
        const wake=()=>{try{const r=A.ctx.resume();r&&r.then?r.then(go1,go1):go1();}catch(e){go1();}};
        evs.forEach(e=>document.addEventListener(e,wake,true));
        const gt=setTimeout(()=>{if(done1)return;done1=true;evs.forEach(e=>document.removeEventListener(e,wake,true));finish();},25000);
        try{const r=A.ctx.resume();r&&r.then&&r.then(()=>{if(A.ctx.state==='running')go1();},()=>{});}catch(e){}});
      return true;}
  };
  if(window.speechSynthesis){V.load();try{speechSynthesis.addEventListener('voiceschanged',()=>V.load());}catch(e){}}
  /* ---- the owl ---- */
  const LSG=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
  const animal=()=>'fox';
  const FOX='<svg viewBox="0 0 220 240" aria-hidden="true"><g class="o-all">'+
    '<path d="M146 176 Q218 168 206 96 Q192 132 144 142 Z" fill="#e0702f"/><path d="M206 96 Q199 118 186 128 Q200 124 207 108 Z" fill="#fbf1e0"/>'+
    '<g class="o-body">'+
      '<ellipse class="o-wl" cx="52" cy="140" rx="17" ry="46" fill="#d9622b"/><ellipse class="o-wr" cx="148" cy="140" rx="17" ry="46" fill="#d9622b"/>'+
      '<ellipse cx="52" cy="176" rx="11" ry="9" fill="#3a1f14"/><ellipse cx="148" cy="176" rx="11" ry="9" fill="#3a1f14"/>'+
      '<ellipse cx="100" cy="168" rx="46" ry="52" fill="#e0702f"/><ellipse cx="100" cy="172" rx="25" ry="36" fill="#fbf1e0"/>'+
      '<g class="o-head"><path d="M50 84 L44 22 L92 56 Z M150 84 L156 22 L108 56 Z" fill="#e0702f"/><path d="M57 70 L54 40 L80 57 Z M143 70 L146 40 L120 57 Z" fill="#3a1f14"/>'+
      '<path d="M44 100 Q44 52 100 50 Q156 52 156 100 Q152 142 100 158 Q48 142 44 100Z" fill="#e8742c"/>'+
      '<path d="M44 104 Q72 100 100 126 Q128 100 156 104 Q152 142 100 158 Q48 142 44 104Z" fill="#fbf1e0"/>'+
      '<ellipse cx="74" cy="90" rx="13" ry="12" fill="#fff"/><ellipse cx="126" cy="90" rx="13" ry="12" fill="#fff"/>'+
      '<g class="o-pup"><circle cx="76" cy="92" r="6.5" fill="#1b1b1b"/><circle cx="124" cy="92" r="6.5" fill="#1b1b1b"/><circle cx="78" cy="89.5" r="2" fill="#fff"/><circle cx="126" cy="89.5" r="2" fill="#fff"/></g>'+
      '<g class="o-lids"><rect x="60" y="76" width="28" height="14" fill="#e8742c"/><rect x="112" y="76" width="28" height="14" fill="#e8742c"/></g>'+
      '<path d="M62 74 Q74 68 86 76M114 76 Q126 68 138 74" stroke="#3a1f14" stroke-width="3" fill="none" stroke-linecap="round"/>'+
      '<circle cx="126" cy="90" r="16" fill="none" stroke="#e3b23c" stroke-width="3"/><path d="M140 100 Q152 130 144 164" stroke="#e3b23c" stroke-width="1.6" fill="none"/>'+
      '<path d="M88 130 Q100 148 112 130Z" fill="#5a1f1f"/>'+
      '<path class="o-beaklo" d="M86 131 Q100 154 114 131 Q100 137 86 131Z" fill="#fbf1e0" stroke="#3a1f14" stroke-width="1.6" stroke-linejoin="round"/>'+
      '<ellipse cx="100" cy="121" rx="17" ry="11" fill="#fbf1e0"/><path d="M86 128 Q100 138 114 128" stroke="#3a1f14" stroke-width="2" fill="none" stroke-linecap="round"/>'+
      '<path d="M92 113 Q100 108 108 113 Q106 121 100 122 Q94 121 92 113Z" fill="#2a1710"/>'+
      '<path d="M40 108 L20 102M40 116 L18 118M160 108 L180 102M160 116 L182 118" stroke="#3a1f14" stroke-width="1.6" stroke-linecap="round"/></g>'+
      '<path d="M82 160 L100 170 L82 182 Z M118 160 L100 170 L118 182 Z" fill="#b3202f"/><circle cx="100" cy="171" r="6.5" fill="#8c1824"/></g>'+
    '<g class="o-gavel"><rect x="142" y="186" width="8" height="26" rx="3" fill="#8a5a2a" transform="rotate(35 146 199)"/><rect x="146" y="180" width="26" height="12" rx="4" fill="#a8703a" transform="rotate(35 159 186)"/></g>'+
    '</g><path d="M38 196h144l-12 44H50z" fill="#6b3f1d"/><rect x="26" y="184" width="168" height="16" rx="5" fill="#e3b23c"/><rect x="26" y="184" width="168" height="6" rx="3" fill="#f6d36c"/></svg>';
  function owl(){const d=document.createElement('div');d.className='da-owl';
    if(animal()==='fox')d.innerHTML=FOX;else d.innerHTML='<svg viewBox="0 0 220 240" aria-hidden="true"><g class="o-all"><g class="o-body">'+
      '<ellipse class="o-wl" cx="52" cy="140" rx="17" ry="46" fill="#6a4228"/><ellipse class="o-wr" cx="148" cy="140" rx="17" ry="46" fill="#6a4228"/>'+
      '<g class="o-head"><path d="M62 70 L56 34 L88 56 Z M138 70 L144 34 L112 56 Z" fill="#7a4d30"/>'+
      '<ellipse cx="100" cy="112" rx="55" ry="68" fill="#8a5a3c"/><ellipse cx="100" cy="138" rx="34" ry="44" fill="#f0dcb4"/>'+
      '<path d="M82 150q6 6 12 0M104 150q6 6 12 0M88 164q6 6 12 0" stroke="#d8c08c" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
      '<circle cx="74" cy="92" r="25" fill="#fff"/><circle cx="126" cy="92" r="25" fill="#fff"/>'+
      '<g class="o-pup"><circle cx="76" cy="94" r="11" fill="#1b1b1b"/><circle cx="124" cy="94" r="11" fill="#1b1b1b"/><circle cx="79" cy="90" r="3.4" fill="#fff"/><circle cx="127" cy="90" r="3.4" fill="#fff"/></g>'+
      '<g class="o-lids"><rect x="46" y="64" width="56" height="30" fill="#8a5a3c"/><rect x="98" y="64" width="56" height="30" fill="#8a5a3c"/></g>'+
      '<path class="o-beak" d="M91 106 L109 106 L100 126 Z" fill="#f2b13a"/><path class="o-beaklo" d="M94 119 L106 119 L100 130 Z" fill="#d99a28"/></g>'+
      '<path d="M82 160 L100 170 L82 182 Z M118 160 L100 170 L118 182 Z" fill="#b3202f"/><circle cx="100" cy="171" r="6.5" fill="#8c1824"/></g>'+
      '<g class="o-gavel"><rect x="142" y="186" width="8" height="26" rx="3" fill="#8a5a2a" transform="rotate(35 146 199)"/><rect x="146" y="180" width="26" height="12" rx="4" fill="#a8703a" transform="rotate(35 159 186)"/></g>'+
      '</g><path d="M38 196h144l-12 44H50z" fill="#6b3f1d"/><rect x="26" y="184" width="168" height="16" rx="5" fill="#e3b23c"/><rect x="26" y="184" width="168" height="6" rx="3" fill="#f6d36c"/></svg>';
    const api={el:d,say(ms){if(V.active)return;d.classList.add('talk');clearTimeout(api._t);api._t=setTimeout(()=>d.classList.remove('talk'),ms||1500);},
      speak(on_,wave){clearTimeout(api._t);d.classList.toggle('talk',!!on_&&!wave);d.classList.toggle('wave',!!on_&&!!wave);cancelAnimationFrame(api._r);if(on_&&wave){const f=()=>{d.style.setProperty('--m',A.level().toFixed(2));api._r=requestAnimationFrame(f);};f();}else d.style.setProperty('--m',0);},
      mood(m,ms){['excited','cheer','sad'].forEach(c=>d.classList.remove(c));if(m){d.classList.add(m);clearTimeout(api._m);if(ms)api._m=setTimeout(()=>d.classList.remove(m),ms);}}};return api;}
  /* ---- the audience: flat little people in packed rows ---- */
  const COL=['#f4a07a','#e6c653','#6fd1b5','#f08ca0','#e9967a','#c9c24a','#58c3b0','#f2b27a'];
  function crowd(cv){const rows=[{y:26,n:15,s:.78},{y:50,n:14,s:.86},{y:74,n:13,s:.95},{y:98,n:12,s:1.04},{y:122,n:11,s:1.14}],F=[];
    rows.forEach((r,ri)=>{for(let k=0;k<r.n;k++){F.push({r:ri,x:(k+.5+(ri%2?.5:0)*.0)/r.n,y:r.y,s:r.s,t:Math.floor(rnd(0,5)),c:pick(COL),sc:0,ph:rnd(0,6.28),na:rnd(0,6),ae:0,occ:false});}});
    F.forEach(f=>{f.sc=Math.abs(f.x-.5)*1.3+(4-f.r)*.16+Math.random()*.55;});
    const order=[...F].sort((a,b)=>a.sc-b.sc);let count=-1,pad=[],clap=0,raf=0;let me=null;
    /* the hall's friendly house bidders each sit as their own figure, with a fixed look, so you can see them in the audience */
    let hl=[],hk='',hf={};F.forEach(f=>{f.t0=f.t;f.c0=f.c;});
    const assign=()=>{F.forEach(f=>{f.t=f.t0;f.c=f.c0;f.hb=0;});hf={};if(!hl.length)return;let c=F.filter(f=>f.occ&&f!==me&&f.r>=1);if(c.length<hl.length)c=F.filter(f=>f.occ);c.sort((a,b)=>a.x-b.x);const used=new Set();hl.forEach((q,i)=>{if(!c.length)return;let k=Math.min(c.length-1,Math.floor((i+.5)*c.length/hl.length));for(let d=0;d<c.length;d++){const j=(k+d)%c.length;if(!used.has(c[j])){k=j;break;}}const f=c[k];if(used.has(f))return;used.add(f);const lk=q.look||{};if(lk.t!=null)f.t=lk.t%5;if(lk.c)f.c=lk.c;f.hb=q.no;hf[q.no]=f;});};
    const set=n=>{n=Math.max(0,Math.min(F.length,Math.round(n)));if(n===count)return;count=n;F.forEach(f=>f.occ=false);order.slice(0,n).forEach(f=>f.occ=true);me=F.filter(f=>f.occ&&f.r===3).sort((a,b)=>Math.abs(a.x-.5)-Math.abs(b.x-.5))[0]||order[0]||null;assign();};
    const api={setCount:set,setHouse(list){list=Array.isArray(list)?list:[];const k=list.map(q=>q.no).join(',');if(k===hk)return;hk=k;hl=list;assign();},
      raise(no){const hx=hf[no];if(hx&&hx.occ){pad=pad.filter(p=>p.f!==hx);pad.push({f:hx,t:performance.now()/1000,no,hold:rnd(1.5,2.2)});return;}const c=F.filter(f=>f.occ&&f.r>=2);const f=c.length?pick(c):pick(F.filter(q=>q.occ)||F);if(!f)return;pad=pad.filter(p=>p.f!==f);pad.push({f,t:performance.now()/1000,no,hold:rnd(1.5,2.2)});},
      applaud(sec){clap=performance.now()/1000+sec;},
      start(alive){const g=cv.getContext('2d');const body=(x,y,s,t)=>{g.beginPath();g.moveTo(x-12*s,y+34*s);g.lineTo(x-12*s,y+9*s);g.arc(x,y+9*s,12*s,Math.PI,0);g.lineTo(x+12*s,y+34*s);g.closePath();g.fill();
          if(t===1){[-1,1].forEach(q=>{g.beginPath();g.arc(x+q*9*s,y-1.5*s,4.6*s,0,7);g.fill();});}
          else if(t===2){[-1,1].forEach(q=>{g.beginPath();g.moveTo(x+q*3*s,y-3*s);g.lineTo(x+q*8*s,y-12*s);g.lineTo(x+q*12*s,y+2*s);g.closePath();g.fill();});}
          else if(t===3){g.fillRect(x-8*s,y-8*s,16*s,9*s);g.fillRect(x-12*s,y-1.5*s,24*s,3.4*s);}
          else if(t===4){g.beginPath();g.arc(x,y-4*s,5*s,0,7);g.fill();}};
        const loop=()=>{if(!alive())return;raf=requestAnimationFrame(loop);const w=cv.clientWidth||360,hh=Math.max(60,cv.clientHeight||150);if(cv.width!==w)cv.width=w;if(cv.height!==hh)cv.height=hh;const W=cv.width,H=cv.height,t=performance.now()/1000,cl=t<clap;g.clearRect(0,0,W,H);
          const sc=Math.max(.85,Math.min(1.25,W/380))*Math.max(.62,Math.min(1,H/150)),frontY=H-34*1.14*sc+3,backY=13*.78*sc+1;
          for(let ri=0;ri<5;ri++){F.forEach(f=>{if(f.r!==ri)return;if(t>f.na){f.ae=t;f.na=t+rnd(3,10);}const k=t-f.ae,bob=f.occ&&k<.5?Math.sin(k/.5*Math.PI)*2.6:0,ab=f.occ&&cl?Math.abs(Math.sin(t*9+f.ph))*5:0,x=f.x*W,y0=backY+(f.r/4)*(frontY-backY),y=y0-bob-ab,s=f.s*sc;f.yy=y0;
            g.globalAlpha=f.occ?1:.2;g.fillStyle=f.c;if(f===me&&f.occ){g.shadowColor='#ffd23f';g.shadowBlur=16*s;}body(x,y,s,f.t);g.shadowBlur=0;g.shadowColor='transparent';g.globalAlpha=1;});}
          pad=pad.filter(p=>t-p.t<p.hold+.7);pad.forEach(p=>{const a=t-p.t,e=a<.25?1-Math.pow(1-a/.25,3):a>p.hold?Math.max(0,1-(a-p.hold)/.35):1,f=p.f,s=f.s*Math.max(.85,Math.min(1.25,W/380)),x=f.x*W,H0=34*f.s*sc,y=(f.yy||f.y)-e*H0-14*s,bw=30*s,bh=24*s;
            g.fillStyle='#8a5a2a';g.fillRect(x-1.6*s,y+bh-3,3.2*s,e*H0+10*s);g.fillStyle='#f6ecd9';g.strokeStyle='#d9a62e';g.lineWidth=2.4;g.beginPath();g.roundRect?g.roundRect(x-bw/2,y,bw,bh,4):g.rect(x-bw/2,y,bw,bh);g.fill();g.stroke();g.fillStyle='#7a1428';g.font='900 '+Math.round(14*s)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(p.no||''),x,y+bh/2+1);g.textBaseline='alphabetic';});};
        loop();},
      stop(){cancelAnimationFrame(raf);}};
    return api;}
  function shade(hex,k){const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);if(!m)return hex;return'#'+[1,2,3].map(i=>Math.round(parseInt(m[i],16)*k).toString(16).padStart(2,'0')).join('');}
  return{A,V,mix,words,owl,crowd,on,animal,script,vlang};
})();
window.OWHall=OWHall;
