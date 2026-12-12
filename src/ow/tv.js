/* ---------- Room TV: a shared video player ----------
   Everyone in the same room sees the same video at the same moment. Play, pause, seek, +/-10s,
   next and the playlist are shared over a Supabase Realtime broadcast channel (tv:<roomId>).
   Nothing is stored in the database: the state lives with the people watching, and a newcomer
   asks "hello" and whoever is watching answers. Live emoji reactions use the same channel. */
const OWTv=(()=>{
  const EM=['❤️','🔥','😮','👏'];
  let ytP=null;const cur={};
  const loadYT=()=>ytP||(ytP=new Promise((res,rej)=>{
    if(window.YT&&YT.Player)return res();
    const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res();};
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{ytP=null;rej(new Error('YouTube could not load'));};document.head.appendChild(s);
  }));
  const fmt=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
  /* ----- what links can play: YouTube, Vimeo, direct video files / HLS streams, and a few embeddable sites ----- */
  const h36=t=>{let a=5381,b=52711;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=(((a<<5)+a)^c)>>>0;b=(((b<<5)+b)^c)>>>0;}return a.toString(36)+b.toString(36);};
  const EMBED_HOSTS=['www.dailymotion.com','streamable.com','player.twitch.tv','www.loom.com','audiomack.com','open.spotify.com'];
  const FILE_RE=/\.(mp4|m4v|webm|ogv|mov|m3u8|mp3|m4a|aac|ogg|oga|wav|flac|opus)$/i;
  function parse(u){
    try{
      const x=new URL(String(u).trim());if(!/^https?:$/.test(x.protocol))return null;
      const host=x.hostname.replace(/^(www|m)\./,'');let m;
      const yid=typeof ytId==='function'?ytId(x.href):null;if(yid&&/^[\w-]{11}$/.test(yid))return{k:'yt',id:yid,u:yid,n:'YouTube video'};
      if((host==='vimeo.com'&&(m=x.pathname.match(/^\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d+)/)))||(host==='player.vimeo.com'&&(m=x.pathname.match(/^\/video\/(\d+)/))))return{k:'vm',id:'vm_'+m[1],u:m[1],n:'Vimeo video'};
      if((host==='youtube.com'||host==='music.youtube.com')&&/^\/playlist/.test(x.pathname)&&/^[\w-]{10,64}$/.test(x.searchParams.get('list')||''))return{k:'ytl',id:'ytl_'+x.searchParams.get('list'),u:x.searchParams.get('list'),n:'YouTube playlist'};
      if(x.protocol!=='https:')return null;
      if(host==='on.soundcloud.com'&&(m=x.pathname.match(/^\/([A-Za-z0-9]{5,30})\/?$/))){const u0='https://on.soundcloud.com/'+m[1];return{k:'sc',id:'sc_'+h36(u0),u:u0,n:'SoundCloud track'};}
      let e=null,nm='';
      if(host==='dailymotion.com'&&(m=x.pathname.match(/^\/video\/([A-Za-z0-9]+)/))){e='https://www.dailymotion.com/embed/video/'+m[1]+'?autoplay=1';nm='Dailymotion video';}
      else if(host==='dai.ly'&&(m=x.pathname.match(/^\/([A-Za-z0-9]+)/))){e='https://www.dailymotion.com/embed/video/'+m[1]+'?autoplay=1';nm='Dailymotion video';}
      else if(host==='streamable.com'&&(m=x.pathname.match(/^\/(?:e\/)?([a-z0-9]+)$/i))){e='https://streamable.com/e/'+m[1]+'?autoplay=1';nm='Streamable video';}
      else if(host==='twitch.tv'&&(m=x.pathname.match(/^\/videos\/(\d+)/))){e='https://player.twitch.tv/?video=v'+m[1]+'&parent='+location.hostname+'&autoplay=true';nm='Twitch video';}
      else if(host==='twitch.tv'&&(m=x.pathname.match(/^\/([A-Za-z0-9_]{3,25})$/))){e='https://player.twitch.tv/?channel='+m[1]+'&parent='+location.hostname+'&autoplay=true';nm='Twitch stream';}
      else if(host==='loom.com'&&(m=x.pathname.match(/^\/(?:share|embed)\/([a-f0-9]+)/))){e='https://www.loom.com/embed/'+m[1]+'?autoplay=1';nm='Loom video';}
      else if(host==='audiomack.com'&&(m=x.pathname.match(/^\/([\w.-]+)\/(song|album)\/([\w.-]+)/))){e='https://audiomack.com/embed/'+m[2]+'/'+m[1]+'/'+m[3];nm='Audiomack '+m[2];}
      else if(host==='open.spotify.com'&&(m=x.pathname.match(/^\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]{22})/))){e='https://open.spotify.com/embed/'+m[1]+'/'+m[2];nm='Spotify '+m[1];}
      else if(host==='soundcloud.com'&&(m=x.pathname.match(/^\/([\w-]+)\/sets\/([\w-]+)(?:\/(s-[\w-]+))?\/?$/))){const u0='https://soundcloud.com/'+m[1]+'/sets/'+m[2]+(m[3]?'/'+m[3]:'');return{k:'scs',id:'scs_'+h36(u0),u:u0,n:'SoundCloud playlist'};}
      else if(host==='soundcloud.com'&&(m=x.pathname.match(/^\/([\w-]+)\/([\w-]+)(?:\/(s-[\w-]+))?\/?$/))&&!['you','discover','stream','search','upload','pages','charts','tags','settings','notifications','messages','feed','people'].includes(m[1])){const u0='https://soundcloud.com/'+m[1]+'/'+m[2]+(m[3]?'/'+m[3]:'');return{k:'sc',id:'sc_'+h36(u0),u:u0,n:'SoundCloud track'};}
      if(e)return{k:'em',id:'em_'+h36(e),u:e,n:nm};
      if(FILE_RE.test(x.pathname)){const f=decodeURIComponent(x.pathname.split('/').pop()||'').replace(FILE_RE,'');return{k:'fl',id:'fl_'+h36(x.href),u:x.href,n:f||x.hostname};}
    }catch(e){}
    return null;
  }
  /* queue items can arrive from other people's phones, so every one is re-checked before it touches the page */
  function valid(v){
    if(!v||typeof v.id!=='string'||typeof v.u!=='string')return false;const k=v.k||'yt';
    if(k==='yt')return/^[\w-]{11}$/.test(v.u);
    if(k==='scs')return false;
    if(k==='ytl')return/^[\w-]{10,64}$/.test(v.u);
    if(k==='vm')return/^\d{1,12}$/.test(v.u);
    try{const x=new URL(v.u);if(x.protocol!=='https:')return false;
      if(k==='fl')return FILE_RE.test(x.pathname);
      if(k==='em')return EMBED_HOSTS.includes(x.hostname);
      if(k==='sc')return(x.hostname==='soundcloud.com'&&/^\/[\w-]+\/[\w-]+(\/s-[\w-]+)?$/.test(x.pathname))||(x.hostname==='on.soundcloud.com'&&/^\/[A-Za-z0-9]{5,30}\/?$/.test(x.pathname))||(x.hostname==='api.soundcloud.com'&&/^\/(tracks|playlists)\/\d+$/.test(x.pathname));}catch(e){}
    return false;
  }
  const norm=v=>v.k?v:Object.assign({},v,{k:'yt',u:v.u||v.id});
  async function titleOf(src){
    try{
      if(src.k==='yt'){const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://youtu.be/'+src.u));if(r.ok){const j=await r.json();if(j.title)return j.title;}}
      if(src.k==='vm'){const r=await fetch('https://vimeo.com/api/oembed.json?url='+encodeURIComponent('https://vimeo.com/'+src.u));if(r.ok){const j=await r.json();if(j.title)return j.title;}}
    }catch(e){}
    return src.n||'Video';
  }
  const scripts={};
  const loadScript=(src,ok)=>scripts[src]||(scripts[src]=new Promise((res,rej)=>{if(ok())return res();const t=document.createElement('script');t.src=src;t.onload=()=>res();t.onerror=()=>{delete scripts[src];rej(new Error('script'));};document.head.appendChild(t);}));
  const mount=slot=>{const d=h('div',{class:'tv-fill'});slot.append(d);return d;};

  /* one small adapter per kind of video, all with the same handful of methods */
  async function A_yt(slot,evt,isPl){
    await loadYT();const d=mount(slot),el=h('div',{id:'tv-yt-'+Math.random().toString(36).slice(2,8)});d.append(el);let p,rd;const ready=new Promise(r=>rd=r);
    p=new YT.Player(el.id,{host:'https://www.youtube-nocookie.com',width:'100%',height:'100%',playerVars:{controls:0,disablekb:1,fs:0,playsinline:1,rel:0,modestbranding:1,iv_load_policy:3,autoplay:1},events:{
      onReady:()=>rd(),onStateChange:e=>{if(e.data===1)evt.state(true);else if(e.data===2)evt.state(false);else if(e.data===0){if(isPl){try{const l=p.getPlaylist(),i=p.getPlaylistIndex();if(l&&i<l.length-1)return;}catch(x){}}evt.end();}},onError:()=>evt.err()}});
    await ready;
    return{ctl:true,lowq(){try{p.setPlaybackQuality('tiny');}catch(e){}},vol(x){try{p.setVolume(Math.round(x*100));}catch(e){}},load(v,pos,play){if(isPl)p.loadPlaylist({list:v.u,listType:'playlist',index:0,startSeconds:pos||0});else p.loadVideoById(v.u,pos||0);if(!play)setTimeout(()=>{evt.busy();try{p.pauseVideo();}catch(e){}},700);},play(){p.playVideo();},pause(){p.pauseVideo();},seek(t){p.seekTo(t,true);},time(){return p.getCurrentTime()||0;},dur(){return p.getDuration()||0;},destroy(){try{p.destroy();}catch(e){}d.remove();}};
  }
  async function A_vm(slot,evt){
    await loadScript('https://player.vimeo.com/api/player.js',()=>window.Vimeo&&Vimeo.Player);const d=mount(slot);let p=null,t=0,du=0;
    const bind=()=>{p.on('play',()=>evt.state(true));p.on('pause',()=>evt.state(false));p.on('ended',()=>evt.end());p.on('error',()=>evt.err());p.on('timeupdate',e=>{t=e.seconds||0;du=e.duration||du;});};
    return{ctl:true,vol(x){try{p&&p.setVolume(x);}catch(e){}},
      load(v,pos,play){const go=()=>{Promise.resolve(p.setCurrentTime(pos||0)).catch(()=>{}).then(()=>play?p.play().catch(()=>evt.blocked(true)):p.pause());};
        if(!p){p=new Vimeo.Player(d,{id:+v.u,playsinline:true,autopause:false,byline:false,title:false,portrait:false,dnt:true});bind();p.ready().then(go).catch(()=>evt.err());}
        else p.loadVideo(+v.u).then(go).catch(()=>evt.err());},
      play(){p&&p.play().catch(()=>evt.blocked(true));},pause(){p&&p.pause();},seek(x){p&&p.setCurrentTime(x);t=x;},time(){return t;},dur(){return du;},destroy(){try{p&&p.destroy();}catch(e){}d.remove();}};
  }
  async function A_fl(slot,evt){
    const d=mount(slot),vd=h('video',{class:'tv-vid'});vd.setAttribute('playsinline','');vd.preload='auto';d.append(vd);let hls=null;
    vd.addEventListener('play',()=>evt.state(true));vd.addEventListener('pause',()=>evt.state(false));vd.addEventListener('ended',()=>evt.end());vd.addEventListener('error',()=>evt.err());
    const start=play=>{if(play)vd.play().then(()=>evt.blocked(false)).catch(()=>evt.blocked(true));};
    return{ctl:true,vol(x){try{vd.volume=Math.max(0,Math.min(1,x));}catch(e){}},
      async load(v,pos,play){
        if(hls){try{hls.destroy();}catch(e){}hls=null;}
        vd.addEventListener('loadedmetadata',()=>{if(pos)try{vd.currentTime=pos;}catch(e){}},{once:true});
        if(/\.m3u8$/i.test(new URL(v.u).pathname)&&!vd.canPlayType('application/vnd.apple.mpegurl')){
          try{await loadScript('https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.7/hls.min.js',()=>window.Hls);}catch(e){evt.err();return;}
          if(!Hls.isSupported()){evt.err();return;}
          hls=new Hls();hls.on(Hls.Events.ERROR,(_,e)=>{if(e&&e.fatal)evt.err();});hls.loadSource(v.u);hls.attachMedia(vd);
        }else vd.src=v.u;
        start(play);},
      play(){start(true);},pause(){vd.pause();},seek(x){try{vd.currentTime=x;}catch(e){}},time(){return vd.currentTime||0;},dur(){return isFinite(vd.duration)?vd.duration:0;},destroy(){if(hls){try{hls.destroy();}catch(e){}}vd.pause();vd.removeAttribute('src');d.remove();}};
  }
  async function A_em(slot,evt){
    const d=mount(slot),f=h('iframe',{allow:'autoplay; fullscreen; picture-in-picture',allowfullscreen:'',title:'Video'});d.append(f);
    return{ctl:false,load(v){f.src=v.u;},play(){},pause(){},seek(){},time(){return 0;},dur(){return 0;},destroy(){d.remove();}};
  }
  async function A_sc(slot,evt){
    await loadScript('https://w.soundcloud.com/player/api.js',()=>window.SC&&SC.Widget);const d=mount(slot);let w=null,t=0,du=0,rd=null,first=true;
    const url=v=>'https://w.soundcloud.com/player/?url='+encodeURIComponent(v.u)+'&auto_play=false&hide_related=true&show_comments=false&show_user=true&visual=false&color=%236c4bff';
    const mk=v=>{const f=h('iframe',{allow:'autoplay',title:'SoundCloud',src:url(v),style:{width:'100%',height:'100%',border:'0'}});d.append(f);w=SC.Widget(f);
      rd=new Promise(r=>w.bind(SC.Widget.Events.READY,()=>r()));
      w.bind(SC.Widget.Events.PLAY,()=>evt.state(true));w.bind(SC.Widget.Events.PAUSE,()=>evt.state(false));w.bind(SC.Widget.Events.FINISH,()=>{try{w.getDuration(x=>{if((x||0)/1000-t>20)toast('SoundCloud only allows a 30-second preview of this track here. Use a YouTube Music link for the full song.','err');evt.end();});}catch(e){evt.end();}});w.bind(SC.Widget.Events.ERROR,()=>evt.err());
      w.bind(SC.Widget.Events.PLAY_PROGRESS,e=>{t=(e.currentPosition||0)/1000;});};
    return{ctl:true,vol(x){try{w&&w.setVolume(Math.round(x*100));}catch(e){}},
      async load(v,pos,play){if(first){first=false;mk(v);}else{rd=new Promise(r=>w.load(v.u,{auto_play:false,hide_related:true,show_comments:false,visual:false,callback:()=>r()}));}
        await rd;try{w.getDuration(x=>{du=(x||0)/1000;});}catch(e){}
        if(pos){w.seekTo(pos*1000);t=pos;}if(play){w.play();setTimeout(()=>evt.blocked&&0,0);}else w.pause();},
      play(){w&&w.play();},pause(){w&&w.pause();},seek(x){w&&w.seekTo(x*1000);t=x;},time(){return t;},dur(){try{w&&w.getDuration(x=>{du=(x||0)/1000;});}catch(e){}return du;},destroy(){try{w&&w.unbind(SC.Widget.Events.PLAY);}catch(e){}d.remove();}};
  }
  const ADAPTERS={yt:A_yt,ytl:(sl,ev)=>A_yt(sl,ev,true),vm:A_vm,fl:A_fl,em:A_em,sc:A_sc};

  function open(o){
    const ck=(o.music?'m:':'')+o.roomId,old=cur[ck];if(old&&old.alive){old.addOrFocus(o.vid,o.title);if(o.music&&old.unpark)old.unpark();return old;}
    if(o.music){Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&k!==ck&&cur[k]&&cur[k].alive)cur[k].destroy();});o=Object.assign({},o,{host:musicHost()});}
    const me=o.uid||('g'+Math.random().toString(36).slice(2,8));
    let S={q:[],i:0,play:true,pos:0},ad=null,adP=null,applySeq=0,loadedId=null,busyUntil=0,lead=false,alive=true,got=false,ch=null,hb=0,tick=0,lastRx=0,seeking=false;
    const ro=!!(o.quiet&&!o.isOwner&&!o.house),noAdd=!!(o.quiet&&!o.isOwner);/* house gallery: visitors control playback on their own phone but cannot add or remove songs *//* in a Talk and paint session only the host controls the music */
    let stall=0,lastT=-1,tk=0,userOpened=false;
    let volLvl=o.vol!=null?o.vol:1,duckF=1,duckT=0,lastV=-1;
    let curV=-1;const applyVol=()=>{if(!(alive&&ad&&ad.vol))return;const t=volLvl*duckF;if(curV<0||!o.quiet)curV=t;else curV=t<curV?Math.max(t,curV-.12):Math.min(t,curV+.02);lastV=curV;try{ad.vol(curV);}catch(e){}};
    const ramp=o.quiet?setInterval(applyVol,100):0;
    const busy=(ms)=>{busyUntil=Date.now()+(ms||900);};
    const isBusy=()=>Date.now()<busyUntil;
    const pos=()=>{try{return ad?ad.time():S.pos;}catch(e){return S.pos;}};

    /* ----- UI ----- */
    const ic=(n)=>icon(n);
    const bdg=h('i',{class:'tv-badge'}),cmB=h('button',{class:'tv-b tv-cm','aria-label':'Comments'},ic('chat'),bdg),rot=h('button',{class:'tv-b','aria-label':'Rotate to landscape'},ic('rotate')),ex=h('button',{class:'tv-b','aria-label':'Expand'},ic('expand')),cl=h('button',{class:'tv-b','aria-label':'Close'},ic('close')),mn=h('button',{class:'tv-b tv-mn','aria-label':'Minimise'},ic('chevD')),mp=h('button',{class:'tv-b tv-mp','aria-label':'Play or pause'},ic('play'));
    const mpv=h('button',{class:'tv-b tv-mpv tv-mq','aria-label':'Previous song'},ic('next')),mnx=h('button',{class:'tv-b tv-mnx tv-mq','aria-label':'Next song'},ic('next'));
    const ttl=h('span',null,o.music?'Speaker':'TV');
    const slot=h('div',{class:'tv-slot'}),startB=h('button',{class:'tv-start'},'Tap to play');
    const fl=h('div',{class:'tv-float'});
    const tap=h('div',{class:'tv-tap'});
    const ping=h('div',{class:'tv-ping'});
    const screen=h('div',{class:'tv-screen'},slot,tap,startB,fl,ping,h('div',{class:'tv-msg'}));
    const bPlay=h('button',{class:'tv-c big','aria-label':'Play or pause'},ic('play')),bBack=h('button',{class:'tv-c','aria-label':'Back 10 seconds'},h('b',null,'-10')),bFwd=h('button',{class:'tv-c','aria-label':'Forward 10 seconds'},h('b',null,'+10')),bNext=h('button',{class:'tv-c','aria-label':'Next video'},ic('next')),bList=h('button',{class:'tv-b','aria-label':'Playlist'},ic('list')),ctlB=h('button',{class:'tv-b tv-pb-ctl','aria-label':'Playback controls'},ic('play')),rxB=h('button',{class:'tv-b tv-pb-rx','aria-label':'Reactions'},'\u2764\ufe0f');
    const rng=h('input',{type:'range',min:'0',max:'1000',value:'0',class:'tv-rng','aria-label':'Seek'}),tm=h('span',{class:'tv-tm'},'0:00');
    const ctr=h('div',{class:'tv-ctr'},bBack,bPlay,bFwd,bNext);
    const seekRow=h('div',{class:'tv-seek'},rng,tm);
    const rx=h('div',{class:'tv-rx'},h('span',null,'Live reactions'),...EM.map(e=>h('button',{'aria-label':'React '+e,onclick:()=>react(e)},e)));
    const urlIn=h('input',{type:'url',placeholder:'Paste a video link to queue',class:'tv-in'}),addB=h('button',{class:'tv-add'},'Add');
    const lst=h('div',{class:'tv-list'});
    const pl=h('div',{class:'tv-pl'},h('div',{class:'tv-add-row'},urlIn,addB),lst);
    const cList=h('div',{class:'tv-clist'}),cIn=h('input',{type:'text',maxlength:'300',placeholder:'Say something nice\u2026',class:'tv-in'}),cSend=h('button',{class:'tv-add'},'Post');
    const QUICK=['\ud83d\ude31 What happened?','\ud83d\ude28 This is scary','\ud83d\ude02 This is funny','\ud83e\udd14 This is interesting','\ud83d\udd25 Fire','\ud83d\udc4f Great one','\u2764\ufe0f Love this'];
    const cHead=h('div',{class:'tv-ch'},'Comments on this video'),cWrite=h('button',{class:'tv-add tv-wr'},'Write a comment');
    const cChips=h('div',{class:'tv-chips'},...QUICK.map(t=>h('button',{onclick:()=>postC(t)},t)),cWrite);
    const cRow=h('div',{class:'tv-add-row tv-typing'},cIn,cSend);
    const cmP=h('div',{class:'tv-cmp'},cHead,cList,cChips,cRow);
    const box=h('div',{class:'tvplayer'},h('div',{class:'tv-bar'},ttl,mpv,mp,mnx,ctlB,bList,rxB,cmB,rot,ex,mn,cl),screen,seekRow,ctr,rx,pl,cmP);
    if(o.quiet){const vr=h('input',{type:'range',min:'0',max:'60',value:String(Math.round(volLvl*100)),class:'tv-vol','aria-label':'Music volume'});vr.addEventListener('input',()=>{volLvl=vr.value/100;});vr.addEventListener('pointerdown',e=>e.stopPropagation());mn.before(vr);}
    o.host.append(box);
    /* anchored: the window sits on top of the TV item in the 3D room and follows it as the camera moves */
    if(o.anchor){let was=false,last='';const trk=()=>{if(!alive)return;
      const det=box.classList.contains('big')||box.classList.contains('rot')||box.classList.contains('pl-on')||box.classList.contains('cm-on');
      let r=null;if(!det){try{r=o.anchor();}catch(e){r=null;}}
      if(!r){if(was){was=false;last='';box.classList.remove('anchored');box.style.left=box.style.top=box.style.width=box.style.height='';}}
      else{if(!was){was=true;box.classList.add('anchored');}const k=[r.x,r.y,r.w,r.h].map(Math.round).join();if(k!==last){last=k;box.style.left=r.x+'px';box.style.top=r.y+'px';box.style.width=r.w+'px';box.style.height=r.h+'px';}}
      requestAnimationFrame(trk);};requestAnimationFrame(trk);}
    if(o.music){box.classList.add('tv-music');urlIn.placeholder='Paste a SoundCloud, YouTube, Spotify or Audiomack link';if(o.quiet){box.classList.add('tv-space');if(ro)box.classList.add('tv-ro');else if(noAdd)box.classList.add('tv-noadd');const goMini=()=>{try{if(userOpened)return;box.classList.add('mini');mn.replaceChildren(ic('chevU'));mn.setAttribute('aria-label','Open');box.classList.remove('cm-on','pl-on','rx-on');}catch(e){}};setTimeout(goMini,90);setTimeout(goMini,1800);setTimeout(goMini,5000);}else if(!o.vid)setTimeout(()=>{try{bList.click();}catch(e){}},60);}

    /* ----- messaging ----- */
    const send=(payload)=>{try{ch&&ch.send({type:'broadcast',event:'tv',payload});}catch(e){}};
    const snap=(seek)=>({k:'state',s:{q:S.q,i:S.i,play:S.play,pos:pos(),seek:!!seek}});
    const saveLocal=()=>{if(!o.music||!alive||ro||!S.q.length)return;try{localStorage.setItem('ow_music_state',JSON.stringify({roomId:o.roomId,uid:o.uid||null,isOwner:!!o.isOwner,q:S.q.map(x=>({k:x.k,id:x.id,u:x.u,t:x.t,by:x.by})),i:S.i,pos:pos(),play:S.play,at:Date.now()}));}catch(e){}};
    const announce=(seek)=>{lead=true;saveLocal();send(snap(seek));try{o.onQueue&&o.onQueue(S.q);}catch(e){}};
    function react(e){const t=Date.now();if(t-lastRx<250)return;lastRx=t;float(e);send({k:'react',e});}
    function float(e){const s=h('span',{class:'tv-fe',style:{left:(10+Math.random()*80)+'%'}},e);fl.append(s);setTimeout(()=>s.remove(),2200);while(fl.children.length>14)fl.firstChild.remove();}

    /* ----- applying state to the player ----- */
    const evt={
      busy:()=>busy(900),
      state:p=>{if(!alive||isBusy()||ro)return;if(p&&!S.play){S.play=true;render();announce();}else if(!p&&S.play){S.play=false;render();announce();}},
      end:()=>{if(!alive||isBusy()||(ro&&!o.house))return;if(S.i+1<S.q.length){const i=S.i+1;S.i=i;apply({q:S.q,i,play:true,pos:0});}else if(o.house&&S.q.length){S.i=0;apply({q:S.q,i:0,play:true,pos:0});}else{S.play=false;render();}},
      err:()=>{if(!alive)return;const m=box.querySelector('.tv-msg');m.textContent='This video cannot be played here. Skipping\u2026';setTimeout(()=>{m.textContent='';if(alive&&S.i+1<S.q.length)next();},1800);},
      blocked:on=>{startB.classList.toggle('on',!!on);box.classList.toggle('tv-blocked',!!on&&!!o.music);}
    };
    startB.onclick=()=>{startB.classList.remove('on');try{ad&&ad.play();}catch(e){}};
    function use(kind){
      if(adP&&adP.k===kind)return adP.p;
      if(adP){const old=adP;adP=null;ad=null;loadedId=null;old.p.then(a=>{try{a.destroy();}catch(e){}}).catch(()=>{});}
      const p=(ADAPTERS[kind]||A_yt)(slot,evt);adP={k:kind,p};p.then(a=>{if(adP&&adP.p===p)ad=a;}).catch(()=>{if(adP&&adP.p===p)adP=null;box.querySelector('.tv-msg').textContent='The player could not load. Check your connection.';});return p;
    }
    async function apply(s){
      const q=(s.q||[]).filter(valid).map(norm);
      S={q,i:Math.min(Math.max(0,s.i|0),Math.max(0,q.length-1)),play:!!s.play,pos:+s.pos||0};
      render();
      const v=S.q[S.i],my=++applySeq;
      if(!v){loadedId=null;if(ad){busy();try{ad.pause();}catch(e){}}return;}
      let a;try{a=await use(v.k);}catch(e){return;}
      if(!alive||my!==applySeq)return;
      busy(1200);startB.classList.remove('on');
      try{
        if(v.id!==loadedId){loadedId=v.id;lastV=-1;a.load(v,S.pos||0,S.play);if(o.music&&a.lowq){a.lowq();setTimeout(()=>{try{a.lowq();}catch(e){}},1500);}}
        else if(a.ctl){const d=Math.abs(a.time()-S.pos);if(s.seek||(S.play&&d>2.5)||(!S.play&&d>1))a.seek(S.pos);S.play?a.play():a.pause();}
      }catch(e){}
    }
    function onMsg(m){
      const p=m&&m.payload;if(!p||!alive)return;
      if(p.k==='hello'){if(got||S.q.length){setTimeout(()=>{if(alive)send(snap());},Math.random()*400);}}
      else if(p.k==='state'&&p.s){got=true;lead=false;apply(p.s);}
      else if(p.k==='react'&&EM.includes(p.e))float(p.e);
      else if(p.k==='cm'){const v=S.q[S.i];if(v&&p.v===v.id){if(box.classList.contains('cm-on'))loadC();else{cnt[v.id]=(cnt[v.id]||0)+1;badge();refreshCount();}}}
    }

    /* ----- actions (always shared) ----- */
    const toggle=()=>{if(ro)return;S.play=!S.play;busy();try{S.play?ad.play():ad.pause();}catch(e){}render();announce();};
    const seekBy=d=>{if(ro)return;const t=Math.max(0,pos()+d);S.pos=t;busy();try{ad.seek(t);}catch(e){}announce(true);};
    const playIndex=i=>{if(ro||i<0||i>=S.q.length)return;S.i=i;S.pos=0;S.play=true;apply({q:S.q,i,play:true,pos:0});announce(true);};
    const next=()=>{if(ro)return;if(S.i+1<S.q.length)playIndex(S.i+1);else toast('That was the last video in the queue');};
    async function add(src){
      if(noAdd)return;
      if(S.q.some(v=>v.id===src.id)){toast('Already in the queue');return;}
      const t=await titleOf(src);S.q=S.q.concat([Object.assign({},src,{t,by:me})]);
      if(S.q.length===1){S.i=0;S.pos=0;S.play=true;apply({q:S.q,i:0,play:true,pos:0});}else render();
      announce();toast('Added to the TV queue','ok');
    }
    function remove(i){
      if(noAdd)return;
      const was=i===S.i;S.q=S.q.filter((_,k)=>k!==i);
      if(i<S.i)S.i--;if(S.i>=S.q.length)S.i=Math.max(0,S.q.length-1);
      if(was)apply({q:S.q,i:S.i,play:S.play&&S.q.length>0,pos:0});else render();announce(was);
    }
    /* playlists are read once on this phone and added as separate queue items, so the room can follow exactly which song is playing */
    async function expandYT(list){
      await loadYT();
      return new Promise(res=>{const el=h('div',{id:'tv-x-'+Math.random().toString(36).slice(2,8)}),hold=h('div',{style:{position:'fixed',left:'-9999px',top:'0',width:'200px',height:'200px'}},el);document.body.append(hold);let done=false,p=null;
        const fin=ids=>{if(done)return;done=true;try{p&&p.destroy();}catch(e){}hold.remove();res(ids);};
        p=new YT.Player(el.id,{width:'200',height:'200',playerVars:{listType:'playlist',list,playsinline:1},events:{onReady:()=>{let n=0;const iv=setInterval(()=>{let l=null;try{l=p.getPlaylist();}catch(e){}if(l&&l.length){clearInterval(iv);fin(l.filter(x=>/^[\w-]{11}$/.test(x)).slice(0,50));}else if(++n>44){clearInterval(iv);fin([]);}},250);},onError:()=>fin([])}});
        setTimeout(()=>fin([]),14000);});
    }
    async function expandSC(url){
      await loadScript('https://w.soundcloud.com/player/api.js',()=>window.SC&&SC.Widget);
      return new Promise(res=>{const f=h('iframe',{allow:'autoplay',title:'SoundCloud',src:'https://w.soundcloud.com/player/?url='+encodeURIComponent(url)+'&auto_play=false',style:{position:'fixed',left:'-9999px',top:'0',width:'300px',height:'300px',border:'0'}});document.body.append(f);let done=false;
        const fin=a=>{if(done)return;done=true;try{f.remove();}catch(e){}res(a);};
        try{const w=SC.Widget(f);w.bind(SC.Widget.Events.READY,()=>{try{w.getSounds(arr=>fin((arr||[]).slice(0,50).map(x=>{const u=String(x.permalink_url||'').replace(/^http:/,'https:');return{k:'sc',id:'sc_'+h36(u),u,n:String(x.title||'SoundCloud track').slice(0,120),pre:1};}).filter(valid)));}catch(e){fin([]);}});}catch(e){fin([]);}
        setTimeout(()=>fin([]),14000);});
    }
    async function addMany(list){
      if(noAdd)return;
      list=list.filter(x=>valid(x)&&!S.q.some(v=>v.id===x.id));if(!list.length){toast('Those are already in the queue');return;}
      const ts=await Promise.all(list.map(x=>x.pre?Promise.resolve(x.n):titleOf(x).catch(()=>x.n)));
      const first=S.q.length===0;S.q=S.q.concat(list.map((x,i)=>({id:x.id,k:x.k,u:x.u,t:ts[i]||x.n,by:me})));
      if(first){S.i=0;S.pos=0;S.play=true;apply({q:S.q,i:0,play:true,pos:0});}else render();
      announce();toast('Added '+list.length+' to the queue','ok');
    }
    async function resolveSC(src){try{const c=window.AbortController?new AbortController():null;if(c)setTimeout(()=>c.abort(),5000);const r=await fetch('https://soundcloud.com/oembed?format=json&url='+encodeURIComponent(src.u),c?{signal:c.signal}:{}),j=await r.json(),m=/url=([^&"]+)/.exec(j.html||'');
      if(m){const u=decodeURIComponent(m[1]).replace(/[?&].*$/,'');if(/^https:\/\/api\.soundcloud\.com\/(tracks|playlists)\/\d+$/.test(u)){src.u=u;src.id='sc_'+h36(u);if(/\/playlists\//.test(u)){src.k='scs';src.id='scs_'+h36(u);}}}if(j.title)src.n=String(j.title).slice(0,120);}catch(e){}return src;}
    async function fromInput(){
      if(noAdd)return;
      const src=parse(urlIn.value);if(!src){toast(o.music?'That link cannot play on the speaker. Use SoundCloud, YouTube or YouTube Music, Spotify, Audiomack, or a direct .mp3 / .m4a link.':'That link cannot play on the TV. Use YouTube, Vimeo, Dailymotion, Streamable, Twitch, Loom, or a direct .mp4 / .webm / .m3u8 link.','err');return;}
      urlIn.value='';if(src.k==='sc'&&/on\.soundcloud\.com/.test(src.u))await resolveSC(src);
      try{
        if(src.k==='ytl'){toast('Reading the playlist\u2026');const ids=await expandYT(src.u);if(!ids.length){toast('Could not read that playlist. It may be private or not allowed to play outside YouTube.','err');return;}await addMany(ids.map(id=>({k:'yt',id,u:id,n:'YouTube video'})));return;}
        if(src.k==='scs'){toast('Reading the playlist\u2026');const a=await expandSC(src.u);if(!a.length){toast('Could not read that SoundCloud playlist. It may be private.','err');return;}await addMany(a);return;}
      }catch(e){toast('Could not read that playlist.','err');return;}
      add(src);
    }
    addB.onclick=fromInput;urlIn.addEventListener('keydown',e=>{if(e.key==='Enter')fromInput();});
    mn.onclick=()=>{userOpened=true;const m=box.classList.toggle('mini');mn.replaceChildren(ic(m?'chevU':'chevD'));mn.setAttribute('aria-label',m?'Open':'Minimise');if(m){box.classList.remove('cm-on','pl-on','rx-on');}};mp.onclick=()=>{if(box.classList.contains('tv-blocked')){box.classList.remove('tv-blocked');startB.onclick();return;}bPlay.click();};mnx.onclick=()=>next();mpv.onclick=()=>{if(pos()>4||S.i<1)seekBy(-pos());else playIndex(S.i-1);};
    bPlay.onclick=toggle;bBack.onclick=()=>seekBy(-10);bFwd.onclick=()=>seekBy(10);bNext.onclick=next;
    bList.onclick=()=>pp('pl-on');
    rng.addEventListener('input',()=>{seeking=true;});
    rng.addEventListener('change',()=>{seeking=false;try{const d=ad.dur()||0;if(d)seekBy(rng.value/1000*d-pos());}catch(e){}});
    ex.onclick=()=>{const big=box.classList.toggle('big');ex.setAttribute('aria-label',big?'Shrink':'Expand');box.style.left=box.style.top='';};
    rot.onclick=()=>{const on=box.classList.toggle('rot');box.style.left=box.style.top='';PP.forEach(c=>box.classList.remove(c));box.classList.remove('side-on');clearTimeout(uiT);box.classList.remove('ui-on');document.body.classList.toggle('tv-rotated',on);rot.setAttribute('aria-label',on?'Back to portrait':'Rotate to landscape');
      if(on){try{const e=document.documentElement;e.requestFullscreen&&e.requestFullscreen().catch(()=>{});}catch(_){}}else{try{document.fullscreenElement&&document.exitFullscreen();}catch(_){}}};

    /* full screen: only the video until you tap it; the controls fade in over the picture, then fade out */
    let uiT=0,shownVid=null;
    function showUi(){box.classList.add('ui-on');clearTimeout(uiT);uiT=setTimeout(()=>{if(!box.classList.contains('side-on'))box.classList.remove('ui-on');},3500);}
    let ctlT=0;
    tap.addEventListener('click',()=>{if(!box.classList.contains('rot')){clearTimeout(ctlT);if(PP.some(c=>box.classList.contains(c)))PP.forEach(c=>box.classList.remove(c));else{pp('pp-ctl');ctlT=setTimeout(()=>box.classList.remove('pp-ctl'),4000);}return;}if(box.classList.contains('side-on')){box.classList.remove('side-on','pl-on','cm-on');showUi();return;}if(box.classList.contains('ui-on')){box.classList.remove('ui-on');clearTimeout(uiT);}else showUi();});
    box.addEventListener('pointerdown',()=>{if(box.classList.contains('rot')&&box.classList.contains('ui-on')&&!box.classList.contains('side-on'))showUi();});
    let cT=0;
    async function loadC(){const v=S.q[S.i];if(!o.comments||!alive||!v){cList.replaceChildren(h('p',{class:'tv-none'},'Nothing is playing.'));return;}try{const cs=await o.comments.load(v.id);if(!S.q[S.i]||S.q[S.i].id!==v.id)return;cList.replaceChildren(...(cs.length?cs.slice(-40).map(c=>h('div',{class:'tv-c1'},h('b',null,'@'+c.username),' '+c.body)):[h('p',{class:'tv-none'},'No comments yet.')]));cList.scrollTop=cList.scrollHeight;cnt[v.id]=cs.length;seen[v.id]=cs.length;saveSeen();badge();}catch(e){}}
    cmB.style.display=o.comments?'':'none';
    /* unread count on the comment icon: comments on this video you have not opened yet */
    const cnt={};let seen={};try{seen=JSON.parse(localStorage.getItem('ow_cseen')||'{}')||{};}catch(e){seen={};}const saveSeen=()=>{try{const k=Object.keys(seen);if(k.length>300)k.slice(0,100).forEach(x=>delete seen[x]);localStorage.setItem('ow_cseen',JSON.stringify(seen));}catch(e){}};
    let prevN=0,pingT=0;
    function badge(){const v=S.q[S.i],n=v?Math.max(0,(cnt[v.id]||0)-(seen[v.id]||0)):0;if(n>prevN&&box.classList.contains('rot')&&!box.classList.contains('cm-on')){ping.textContent='\ud83d\udcac '+n+(n===1?' new comment':' new comments');ping.classList.add('on');clearTimeout(pingT);pingT=setTimeout(()=>ping.classList.remove('on'),4000);}prevN=n;bdg.textContent=n>99?'99+':String(n||'');bdg.classList.toggle('on',n>0);cmB.setAttribute('aria-label',n?'Comments, '+n+' new':'Comments');}
    async function refreshCount(){const v=S.q[S.i];if(!o.comments||!alive||!v||document.hidden)return;try{const cs=await o.comments.load(v.id);cnt[v.id]=cs.length;if(box.classList.contains('cm-on')){seen[v.id]=cs.length;saveSeen();}badge();}catch(e){}}
    const cI=setInterval(refreshCount,2500);setTimeout(refreshCount,1800);
    /* the icons in the title bar each open one panel over the video; tapping the icon again closes it */
    const PP=['pp-ctl','pp-rx','pl-on','cm-on'];
    const pp=k=>{const on=!box.classList.contains(k);PP.forEach(c=>box.classList.remove(c));if(on)box.classList.add(k);box.classList.toggle('side-on',box.classList.contains('cm-on')||box.classList.contains('pl-on'));
      clearInterval(cT);if(k==='cm-on'&&on){loadC();cT=setInterval(loadC,5000);}if(box.classList.contains('rot'))showUi();};
    cmB.onclick=()=>pp('cm-on');ctlB.onclick=()=>pp('pp-ctl');rxB.onclick=()=>pp('pp-rx');
    const postC=async(txt)=>{const t=(typeof txt==='string'?txt:cIn.value).trim();const v=S.q[S.i];if(!t||!o.comments||!v)return;try{await o.comments.post(v.id,t);if(typeof txt!=='string')cIn.value='';seen[v.id]=(cnt[v.id]||0)+1;cnt[v.id]=seen[v.id];saveSeen();badge();cIn.blur();PP.forEach(c=>box.classList.remove(c));box.classList.remove('side-on');clearInterval(cT);undodge();send({k:'cm',v:v.id});}catch(e){}};
    cSend.onclick=()=>postC();cIn.addEventListener('keydown',e=>{if(e.key==='Enter')postC();});
    /* typing needs the phone keyboard, which cannot share a sideways full screen. So "Write a comment" leaves full screen and
       puts the video in the top corner, with the comment box right under it, so the keyboard never covers the picture. */
    function typingMode(){if(box.classList.contains('rot')){rot.onclick();}PP.forEach(c=>box.classList.remove(c));box.classList.add('cm-on');loadC();clearInterval(cT);cT=setInterval(loadC,5000);setTimeout(()=>cIn.focus(),120);}
    /* the window keeps its size; if the keyboard would cover it, it just slides up out of the way */
    const vv=window.visualViewport;let savedTop=null;
    function dodge(){if(!alive||box.classList.contains('rot'))return;const lim=(vv?vv.height:innerHeight)-8,r=box.getBoundingClientRect();if(r.bottom>lim){const hr=o.host.getBoundingClientRect();if(savedTop===null)savedTop=box.style.top;box.style.top=Math.max(0,r.top-hr.top-(r.bottom-lim))+'px';}}
    function undodge(){if(savedTop!==null){box.style.top=savedTop;savedTop=null;}}
    if(vv)vv.addEventListener('resize',()=>{if(document.activeElement===cIn)dodge();else undodge();});
    cWrite.onclick=()=>{typingMode();};
    cIn.addEventListener('focus',()=>{setTimeout(dodge,350);});
    cIn.addEventListener('blur',()=>{setTimeout(()=>{if(document.activeElement!==cIn)undodge();},250);});

    /* draggable by its title bar (not while expanded or rotated) */
    (function(){const bar=box.querySelector('.tv-bar');let st=null;
      bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.target.closest('input')||box.classList.contains('rot'))return;if(o.house){box.style.right='auto';box.style.bottom='auto';const r1=box.getBoundingClientRect(),h1=o.host.getBoundingClientRect();if(!box.style.left){box.style.left=(r1.left-h1.left)+'px';box.style.top=(r1.top-h1.top)+'px';}}if(box.classList.contains('parked')){const r0=box.getBoundingClientRect(),h0=o.host.getBoundingClientRect();box.classList.remove('parked');box.style.left=(r0.left-h0.left)+'px';box.style.top=(r0.top-h0.top)+'px';}const r=box.getBoundingClientRect(),hr=o.host.getBoundingClientRect();st={dx:e.clientX-r.left,dy:e.clientY-r.top,hr};bar.setPointerCapture(e.pointerId);e.preventDefault();});
      bar.addEventListener('pointermove',e=>{if(!st)return;const w=box.offsetWidth,hh=box.offsetHeight;let x=e.clientX-st.dx-st.hr.left,y=e.clientY-st.dy-st.hr.top;x=Math.max(0,Math.min(st.hr.width-w,x));y=Math.max(0,Math.min(st.hr.height-hh,y));box.style.left=x+'px';box.style.top=y+'px';});
      const end=()=>{st=null;};bar.addEventListener('pointerup',end);bar.addEventListener('pointercancel',end);})();

    function render(){
      const v=S.q[S.i];ttl.textContent=v?v.t:(o.music?'Speaker':'TV');if((v&&v.id)!==shownVid){shownVid=v&&v.id;if(box.classList.contains('cm-on'))loadC();else if(typeof refreshCount==='function')setTimeout(refreshCount,300);if(typeof badge==='function')badge();}box.classList.toggle('empty',!v);box.classList.toggle('noctl',!!v&&v.k==='em');
      bPlay.replaceChildren(ic(S.play?'pause':'play'));mp.replaceChildren(ic(S.play?'pause':'play'));bNext.disabled=S.i+1>=S.q.length;
      lst.replaceChildren(...(S.q.length?S.q.map((q,k)=>h('div',{class:'tv-li'+(k===S.i?' on':'')},
        h('button',{class:'tv-th','aria-label':'Play '+q.t,onclick:()=>playIndex(k)},(q.k==='yt'?h('img',{src:'https://i.ytimg.com/vi/'+q.u+'/default.jpg',alt:'',loading:'lazy',width:'64',height:'36'}):h('span',{class:'tv-gth'},'\u25b6')),h('span',null,(k===S.i?'▶ ':'')+q.t)),
        (o.isOwner||q.by===me)?h('button',{class:'tv-x','aria-label':'Remove from queue',onclick:()=>remove(k)},ic('close')):null)):[h('p',{class:'tv-none'},'The queue is empty. Paste a video link above.')]));
    }
    /* keep playing when the tab is hidden / phone locked; resume on return */
    const onVis=()=>{if(!alive||!o.music)return;if(document.hidden){busy(10000);}else{busy(2500);if(S.play&&ad&&ad.play){setTimeout(()=>{try{ad.play();}catch(e){}},150);setTimeout(()=>{try{ad.play();}catch(e){}},1200);}}};
    document.addEventListener('visibilitychange',onVis);
    try{if(o.music&&navigator.mediaSession){navigator.mediaSession.metadata=new MediaMetadata({title:'OpenWalls music',artist:'Talk and paint'});navigator.mediaSession.setActionHandler('play',()=>{try{ad&&ad.play();}catch(e){}});navigator.mediaSession.setActionHandler('pause',()=>{});}}catch(e){}
    tick=setInterval(()=>{tk++;if(document.hidden&&o.music)busy(3000);if(o.music&&alive&&ad&&ad.ctl&&S.play&&S.q.length&&!seeking){let t0=0;try{t0=ad.time()||0;}catch(e){}if(Math.abs(t0-lastT)<.01)stall++;else{stall=0;if(box.classList.contains('tv-blocked')&&!startB.classList.contains('on'))box.classList.remove('tv-blocked');}lastT=t0;if(stall>=8)box.classList.add('tv-blocked');}else stall=0;if(tk%4===0)saveLocal();if(alive&&ad&&ad.vol&&!o.quiet){const v=volLvl*duckF;if(Math.abs(v-lastV)>.005){lastV=v;try{ad.vol(v);}catch(e){}}}if(!ad||!ad.ctl||!alive)return;try{const d=ad.dur()||0,t=ad.time()||0;tm.textContent=fmt(t)+(d?' / '+fmt(d):'');if(!seeking&&d)rng.value=Math.round(t/d*1000);}catch(e){}},500);
    let lastRep=0;const report=on=>{if(!o.isOwner||!o.roomId||!/^[0-9a-f-]{36}$/i.test(String(o.roomId)))return;try{sb.rpc('ow_activity_set',{p_room:o.roomId,p_kind:on?(o.music?'music':'movie'):null,p_title:on?((S.q[S.i]&&S.q[S.i].t)||null):null}).then(()=>{},()=>{});}catch(e){}};
    hb=setInterval(()=>{if(alive&&lead&&S.play&&S.q.length)send(snap());if(alive&&o.isOwner&&S.play&&S.q.length&&Date.now()-lastRep>45000){lastRep=Date.now();report(true);}},8000);

    /* ----- channel ----- */
    if(typeof sb!=='undefined'&&sb.channel&&!o.house){
      ch=sb.channel((o.music?'sp:':'tv:')+o.roomId,{config:{broadcast:{self:false}}});
      ch.on('broadcast',{event:'tv'},onMsg);
      ch.subscribe(s=>{if(s==='SUBSCRIBED'){send({k:'hello'});}});
    }
    /* nobody answered: this person starts the TV with the video they tapped */
    setTimeout(()=>{if(!alive)return;if(!got){got=true;const t=o.title;S={q:[],i:0,play:true,pos:0};if(o.vid&&valid(o.vid)){S.q=[Object.assign({},o.vid,{t:t||o.vid.n||'Video',by:me})];apply({q:S.q,i:0,play:true,pos:0});lead=true;if(!t)titleOf(o.vid).then(x=>{if(S.q[0])S.q[0].t=x;render();});}}
      else if(o.vid&&valid(o.vid)&&!S.q.some(v=>v.id===o.vid.id))add(o.vid);
      /* the owner's saved playlist fills an empty player (and starts by itself when asked to) */
      if(!S.q.length&&!ro){let st=o.restore||null;if(!st&&o.music){try{const j=JSON.parse(localStorage.getItem('ow_music_state')||'null');if(j&&String(j.roomId)===String(o.roomId)&&Date.now()-j.at<6*36e5)st=j;}catch(e){}}
        if(st&&Array.isArray(st.q)){const q=st.q.filter(valid).map(norm);if(q.length){const i=Math.min(st.i|0,q.length-1),pp=(+st.pos||0)+(st.play?(Date.now()-st.at)/1000:0);apply({q,i,play:o.autoplay?true:!!st.play,pos:pp});announce(true);}}}
      if(!S.q.length&&Array.isArray(o.seed)&&o.seed.length){const q=o.seed.filter(valid).map(norm).map(x=>Object.assign({},x,{by:me}));if(q.length){apply({q,i:0,play:!!o.autoplay,pos:0});announce(true);}}},1400);
    render();

    if(o.house){box.classList.add('tv-house','tv-away');}
    const api={alive:true,
      park(){if(!o.music||!alive)return;box.classList.add('parked');if(!box.classList.contains('mini'))mn.click();},
      unpark(){if(!box.classList.contains('parked'))return;box.classList.remove('parked');box.style.left='';box.style.top='';if(box.classList.contains('mini'))mn.click();},
      show(){box.classList.remove('tv-away');},
      toggle(){if(box.classList.contains('tv-away')){api.reopen();return true;}box.classList.add('tv-away');return false;}, /* music icon while the bar is open: tuck it away, the music keeps playing */
      /* gallery music: Close stops it and hides the bar; the music icon brings it back and plays again */
      away(){if(!alive)return;if(S.play){S.play=false;busy(1500);try{ad&&ad.pause();}catch(e){}render();}api._was=false;box.classList.add('tv-away');o.onAway&&o.onAway();},
      reopen(){if(!alive)return;box.classList.remove('tv-away');const r=box.getBoundingClientRect(),hr=o.host.getBoundingClientRect();if(r.right<hr.left+40||r.left>hr.right-40||r.bottom<hr.top+40||r.top>hr.bottom-40){box.style.left=box.style.top=box.style.right=box.style.bottom='';}
        if(S.q.length&&!S.play){S.play=true;busy(1500);try{ad&&ad.play();}catch(e){}render();}try{api.kick();}catch(e){}},
      /* the gallery pauses its music while someone plays an instrument, and picks it up again afterwards */
      hold(on){if(!alive)return;if(on){api._was=!!S.play;if(S.play){S.play=false;busy(1500);try{ad&&ad.pause();}catch(e){}render();}}else if(api._was){api._was=false;S.play=true;busy(1500);try{ad&&ad.play();}catch(e){}render();}},
      kick(){if(!alive||!S.play||!ad||!ad.play)return;if(box.classList.contains('tv-blocked')||stall>=2||startB.classList.contains('on')){try{ad.play();}catch(e){}box.classList.remove('tv-blocked');startB.classList.remove('on');stall=0;}},
      setVol(x){volLvl=Math.max(0,Math.min(1,x));},
      duck(on){clearTimeout(duckT);if(on)duckF=.3;else duckT=setTimeout(()=>{duckF=1;},2500);applyVol();},
      addOrFocus(src){if(ro||!src||!valid(src))return;if(!S.q.some(v=>v.id===src.id))add(src);else{const k=S.q.findIndex(v=>v.id===src.id);if(k!==S.i)playIndex(k);}},
      destroy(){if(!alive)return;alive=false;if(o.music){try{localStorage.removeItem('ow_music_state');}catch(e){}}if(lastRep)report(false);api.alive=false;clearInterval(tick);clearInterval(hb);clearInterval(ramp);document.removeEventListener('visibilitychange',onVis);clearInterval(cT);clearInterval(cI);clearTimeout(uiT);try{adP&&adP.p.then(a=>a.destroy()).catch(()=>{});}catch(e){}try{ch&&sb.removeChannel(ch);}catch(e){}box.remove();document.body.classList.remove('tv-rotated');try{document.fullscreenElement&&document.exitFullscreen();}catch(e){}delete cur[o.roomId];o.onClose&&o.onClose();}};
    cl.onclick=()=>{if(o.house){api.away();return;}if(o.quiet){box.classList.add('tv-away');return;}api.destroy();};
    cur[ck]=api;return api;
  }
  /* music outlives the room page: it lives in its own holder on the page and is parked as a small bar until the person stops it */
  function musicHost(){let m=document.getElementById('ow-music-host');if(!m){m=document.createElement('div');m.id='ow-music-host';document.body.appendChild(m);}return m;}
  /* after a page reload the speaker comes back where it was (parked as a small bar) */
  function restore(uid){try{const j=JSON.parse(localStorage.getItem('ow_music_state')||'null');if(!j||!Array.isArray(j.q)||!j.q.length||!uid||j.uid!==uid||Date.now()-j.at>6*36e5||String(j.roomId).startsWith('gp'))return false;
    const x=open({host:musicHost(),roomId:j.roomId,uid:j.uid,isOwner:!!j.isOwner,music:true,vid:null,restore:j,autoplay:!!j.play});if(x&&x.park)setTimeout(()=>x.park(),300);return true;}catch(e){return false;}}
  const showMusic=()=>{let n=0;Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&cur[k]&&cur[k].alive&&cur[k].show){cur[k].show();n++;}});return n>0;};
  const kickMusic=()=>{Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&cur[k]&&cur[k].alive&&cur[k].kick)cur[k].kick();});};
  const duckMusic=on=>{return;/* auto-ducking removed: music volume is set only by the slider */Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&cur[k]&&cur[k].alive&&cur[k].duck)cur[k].duck(on);});};
  const park=()=>{Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&cur[k]&&cur[k].alive&&cur[k].park)cur[k].park();});};
  const unpark=()=>{Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&cur[k]&&cur[k].alive&&cur[k].unpark)cur[k].unpark();});};
  return{open,parse,park,unpark,duckMusic,kickMusic,showMusic,restore,close:id=>{cur[id]&&cur[id].destroy();},stopMusic:()=>{Object.keys(cur).forEach(k=>{if(k.startsWith('m:')&&cur[k])cur[k].destroy();});},_state:()=>cur};
})();
