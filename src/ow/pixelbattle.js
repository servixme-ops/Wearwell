/* ---------- OWPix: Pixel Art Battle. Two players from different countries recreate the same 16x16 picture in 2 minutes. ---------- */
const OWPix=(()=>{
  const N=16,PLAY=120,LEAD=3;
  const PAL=[['k','#1f2430'],['w','#ffffff'],['r','#e5322d'],['o','#ff8a1f'],['y','#ffd92e'],['g','#2fb84f'],['d','#167a36'],['b','#2b63e6'],['l','#7cc7ff'],['p','#ff7eb6'],['n','#8a5a2b'],['u','#8e4ad6'],['s','#9aa3b2']];
  const COL=Object.fromEntries(PAL);
  const pxr=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const Sx=(n,...a)=>{try{OWMix.Snd[n](...a);}catch(e){}};
  /* the four pictures, drawn from simple shapes */
  const mk=f=>{const g=Array.from({length:N},()=>Array(N).fill('.'));const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<N&&y>=0&&y<N)g[y][x]=c;};
    const ell=(cx,cy,rx,ry,fn)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<=1){const c=fn(x,y,d);if(c)g[y][x]=c;}}};
    const rect=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)set(x,y,c);};f({set,ell,rect});return g.map(r=>r.join(''));};
  const PICS=[
    {name:'Pineapple',g:mk(({set,ell})=>{ell(7.5,9.8,4.4,5.4,(x,y)=>((x+y)%4===0||(x-y+16)%4===0)?'y':'o');
      [[7,0],[8,0],[7,1],[8,1],[7,2],[8,2],[7,3],[8,3]].forEach(p=>set(p[0],p[1],'d'));[[5,1],[5,2],[6,2],[6,3],[10,1],[10,2],[9,2],[9,3],[4,2],[11,2]].forEach(p=>set(p[0],p[1],'g'));})},
    {name:'House',g:mk(({set,rect})=>{rect(3,7,12,13,'y');for(let y=2;y<=6;y++){const h=(y-1)*1.6;for(let x=8-h;x<=7+h;x++)set(x,y,'r');}rect(2,6,13,6,'r');rect(10,1,11,4,'n');rect(7,10,8,13,'n');rect(4,9,5,10,'l');rect(10,9,11,10,'l');rect(0,14,15,15,'g');})},
    {name:'Football',g:mk(({set,ell,rect})=>{ell(7.5,7.5,6.4,6.4,(x,y,d)=>d>.7?'k':'w');[[7,7],[8,7],[7,8],[8,8],[7,6],[8,6],[7,9],[8,9],[6,7],[9,7],[6,8],[9,8]].forEach(p=>set(p[0],p[1],'k'));[[7,3],[8,3],[3,6],[3,7],[12,6],[12,7],[4,11],[11,11]].forEach(p=>set(p[0],p[1],'k'));rect(0,14,15,15,'g');})},
    {name:'Flower',g:mk(({set,ell,rect})=>{[[8,2.6],[11,4.6],[10.3,7.6],[5.7,7.6],[5,4.6]].forEach(p=>ell(p[0]-.5,p[1],1.9,1.9,()=>'p'));ell(7.5,5.2,1.6,1.6,()=>'y');rect(7,8,8,13,'g');[[5,10],[6,11],[9,11],[10,10],[11,9]].forEach(p=>set(p[0],p[1],'g'));rect(4,13,11,15,'n');})}
,
    {name:"Heart",g:["................","................","................","....rr...rr.....","...rrrr.rrrr....","..rrrrrrrrrrr...","..rrrwrrrrrrr...","..rrwrrrrrrrr...","...rrrrrrrrr....","....rrrrrrr.....",".....rrrrr......","......rrr.......",".......r........","................","................","................"]},
    {name:"Star",g:["................","................","................",".......y........",".......y........","......yyy.......","..yyyyyyyyyyy...","...yyyyyyyyy....","....yyyyyyy.....","....yyyyyyy.....","...yyyyyyyyy....","...yyyy.yyyy....","...yyy...yyy....","................","................","................"]},
    {name:"Apple",g:["................","................","................",".........n......","........n.gg....","....rr..n.gg....","...rrrrrnrrr....","..rrrrrrrrrrr...","..rrwrrrrrrrr...","..rrwrrrrrrrr...","..rrrrrrrrrrr...","...rrrrrrrrr....","....rrr.rrr.....","................","................","................"]},
    {name:"Smiley",g:["................","................","................",".....yyyyy......","...yyyyyyyyy....","...yyyyyyyyy....","..yykkyyykkyy...","..yykkyyykkyy...","..yyyyyyyyyyy...","..ykyyyyyyyky...","..yykyyyyykyy...","...yykkkkkyy....","....yyyyyyy.....","................","................","................"]},
    {name:"Tree",g:["................","................",".......dd.......",".....dddddd.....","....dddddddd....","...dddgddddgd...","..dddddddddddd..","...dddddgdddd...","....dddddddd....",".....dddddd.....",".......nn.......",".......nn.......",".......nn.......","................","................","................"]},
    {name:"Fish",g:["................","................","................","................","................","....bbbb...b....","...bbbbbb.bbb...","..bbkbbbbbbbb...","..bbbbbbbbbbb...","...bbbbbb.bbb...","....bbbb...b....","................","................","................","................","................"]},
    {name:"Cat",g:["................","................","..k..........k..","..kk........kk..","..kkk......kkk..","..kkkkkkkkkkkk..","..kkkkkkkkkkkk..","..kgkkkkkkkgkk..","..kkkkkkkkkkkk..","..kkkkpkkkkkkk..","..kkkkkkkkkkkk..","...kkkkkkkkkk...","....kkkkkkkk....","................","................","................"]},
    {name:"Mushroom",g:["................","................","................",".....rrrrrr.....","...rrwrrrrwrr...","..rrwwrrrrrrrr..","..rrrrrrwwrrrr..","..rrwrrrwwrrwr..","..rrrrrrrrrrrr..","......wwww......","......wwww......","......wwww......",".....wwwwww.....","................","................","................"]},
    {name:"Ice cream",g:["................","................","......pppp......",".....pppppp.....","....pppppppp....","....pppppppp....",".....pppppp.....",".....oooooo.....","......oooo......","......oooo......",".......oo.......",".......oo.......",".......oo.......","................","................","................"]},
    {name:"Rocket",g:["................","................",".......rr.......","......rrrr......",".....rwwwwr.....",".....wwbbww.....",".....wwbbww.....",".....wwwwww.....","....rwwwwwwr....","...rrwwwwwwrr...","...rr.wwww.rr...","......oooo......",".......yy.......",".......yy.......","................","................"]},
    {name:"Sun",g:["................","................","................",".......y........","....y..y..y.....",".....yyyyy......","....yyyyy.......","..yyyyyyyyyyy...","...yyyyyyyyy....","..yyyyyyyyyyy...",".....yyyyy......","....y..y..y.....",".......y........","................","................","................"]},
    {name:"Cactus",g:["................","................",".......gg.......","...g...gg.......","...g...gg..g....","...gg..gg..g....","....ggggg.gg....","......ggggg.....",".......gg.......",".......gg.......",".......gg.......","....nnnnnnnn....","....nnnnnnnn....","................","................","................"]},
    {name:"Cherries",g:["................","................","................",".........dd.....","........d.d.....",".......d..d.....","......d...d.....",".....d....d.....","....rr...rr.....","...rrrr.rrrr....","...rrrr.rrrr....","....rr...rr.....","................","................","................","................"]},
    {name:"Umbrella",g:["................","................","......rrrr......","....rrrwwrrr....","...rrwwrrrwwr...","..rrrrrrrrrrrr..","..rwrrwrrwrrwr..",".......k........",".......k........",".......k........",".......k........","....k..k........",".....kk.........","................","................","................"]},
    {name:"Cupcake",g:["................","................","................","......r.........",".....ppp........","....pppppp......","...pppwpppp.....","....pppppp......","...rrrrrrrr.....","....nnnnnn......","....nnnnnn......",".....nnnn.......","................","................","................","................"]},
    {name:"Rainbow",g:["................","................","................","................","....rrrrrrrr....","..rrooooooorr...",".rroyyyyyyyyor..",".roygggggggyor..",".royglllllgyor..",".roygl....lgyor.",".roygl....lgyor.","................","................","................","................","................"]},
    {name:"Penguin",g:["................","................","......kkkk......",".....kkkkkk.....",".....kwkkwk.....",".....kkookk.....","....kkwwwwkk....","...kkwwwwwwkk...","...kkwwwwwwkk...","...kkwwwwwwkk...","....kwwwwwwk....",".....oo..oo.....",".....oo..oo.....","................","................","................"]},
    {name:"Butterfly",g:["................","................","................","...u........u...","..uuu..kk..uuu..","..uuuuukkuuuuu..","..uupuukkuupuu..","...uuuukkuuuu...","....uuukkuuu....","...uuuukkuuuu...","..uupuukkuupuu..","...uuu.kk.uuu...","....u..kk..u....","................","................","................"]},
    {name:"Car",g:["................","................","................","................","......rrrrr.....",".....rrllllr....","....rrrllllrr...","..rrrrrrrrrrrr..","..rrrrrrrrrrry..","..rkkrrrrrrkkr..","...kwk....kwk...","...kkk....kkk...","................","................","................","................"]},
    {name:"Boat",g:["................","................",".......k........",".......ky.......",".......kyy......",".......kyyy.....",".......kyyyy....",".......kyyyyy...","..rrrrrrrrrrrr..","...rrrrrrrrrr...","....rrrrrrrr....","..bbbbbbbbbbbb..","...bbbbbbbbbb...","................","................","................"]},
    {name:"Ghost",g:["................","................",".....wwwwww.....","....wwwwwwww....","...wwwwwwwwww...","...wwkkwwkkww...","...wwkkwwkkww...","...wwwwwwwwww...","...wwwwwkkwww...","...wwwwwwwwww...","...wwwwwwwwww...","...ww.www.www...","...w...w...w....","................","................","................"]},
    {name:"Crown",g:["................","................","................","................","..y....y....y...","..yy..yyy..yy...","..yyyyyyyyyyy...","..yyryyyyyryy...","..yyyyybyyyyy...","..yyyyyyyyyyy...","..yyyyyyyyyyy...","................","................","................","................","................"]},
    {name:"Strawberry",g:["................","................","................",".....gg.gg......","......gggg......","....rrrrrrrr....","...rrwrrrwrrr...","...rrrrrrrrrr...","....rrwrrrwr....","....rrrrrrrr....",".....rrwrrr.....","......rrrr......",".......rr.......","................","................","................"]},
    {name:"Snowman",g:["................","................","......kkk.......","......kkk.......",".....kkkkk......",".....wwwww......","....wkwwwkw.....","....wwwoowww....",".....wwwww......","....rrrrrrr.....","...wwwwwwwww....","...wwkwwwkww....","...wwwwwwwww....","....wwwwwww.....","................","................"]},
    {name:"Rain cloud",g:["................","................","................",".....sss........","...ssssssss.....","..sssssssssss...","..sssssssssss...","...sssssssss....","................","...l..l..l..l...","....l..l..l.....","...l..l..l..l...","................","................","................","................"]},
    {name:"Watermelon",g:["................","................","................","................","................","..rrrrrrrrrrrr..","..rrkrrrrkrrrr..","...rrrrkrrrrr...","....rrrrrrrr....",".....wwwwww.....","......dddd......","................","................","................","................","................"]},
    {name:"Lollipop",g:["................","................","......pppp......",".....pwwwpp.....","....pwppwwpp....","....pwpwpwpp....","....pwpppwpp....",".....pwwwpp.....","......pppp......",".......ww.......",".......ww.......",".......ww.......",".......ww.......","................","................","................"]},
    {name:"Duck",g:["................","................","......yyy.......",".....yyyyy......",".....ykyyoo.....",".....yyyyoo.....","......yyyy......","...yy.yyyy......","..yyyyyyyyyy....","..yyyyyyyyyyy...","...yyyyyyyyy....","....yyyyyyy.....",".......oo.......","................","................","................"]},
    {name:"Key",g:["................","................","................","...yyy..........","..yyyyy.........","..yy.yy.........","..yyyyy.........","...yyy..........","....y...........","....y...........","....yyy.........","....y...........","....yyy.........","................","................","................"]}
  ];
  /* scoring: similarity 50, creativity 30, completion 20 */
  function score(grid,ref){
    const nm=c=>c==='w'?'.':c,P=grid.replace(/./g,nm),Rf=ref.join('').replace(/./g,nm);let fp=0,fr=0,cov=0,u=0,ok=0,extra=0;const cols=new Set();
    for(let i=0;i<N*N;i++){const p=P[i]!=='.',r=Rf[i]!=='.';if(p){fp++;cols.add(P[i]);}if(r)fr++;if(p&&r)cov++;if(p&&!r)extra++;if(p||r){u++;ok+=(P[i]===Rf[i])?1:(p&&r?.4:0);}}
    if(fp<1)return{sim:0,cre:0,comp:0,total:0,fp};
    const sim=Math.round(ok/u*50),comp=Math.round(Math.min(1,cov/Math.max(1,fr))*20);
    let stray=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(P[y*N+x]==='.')continue;let nb=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const a=x+d[0],b=y+d[1];if(a>=0&&a<N&&b>=0&&b<N&&P[b*N+a]!=='.')nb++;});if(!nb)stray++;}
    let cre=Math.min(5,cols.size)/5*12+(sim>=15?Math.min(extra,24)/24*10:0)+(stray<=2?8:stray<=6?4:0);
    if(fp<8)cre=0;if(fp>170)cre*=.3;cre=Math.min(30,Math.round(cre));
    return{sim,cre,comp,total:sim+cre+comp,fp};}
  function drawGrid(cv,grid,size,o){o=o||{};const d=Math.min(2,window.devicePixelRatio||1);cv.width=cv.height=Math.round(size*d);cv.style.width=cv.style.height=size+'px';const g=cv.getContext('2d'),c=cv.width/N;
    g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=grid[y*N+x];if(k&&k!=='.'&&COL[k]){g.fillStyle=COL[k];g.fillRect(x*c,y*c,c+.5,c+.5);}else if(!o.plain){g.fillStyle=(x+y)%2?'#f4f2fb':'#fff';g.fillRect(x*c,y*c,c,c);}}
    if(o.lines){g.strokeStyle='rgba(60,50,120,.14)';g.lineWidth=1;g.beginPath();for(let i=0;i<=N;i++){g.moveTo(i*c,0);g.lineTo(i*c,cv.height);g.moveTo(0,i*c);g.lineTo(cv.width,i*c);}g.stroke();}}
  const fl=c=>{try{return OWCountry.flagOf(c);}catch(e){return '\u{1F310}';}},cn=c=>{try{return OWCountry.nameOf(c);}catch(e){return c||'Someone';}};

  function view(){
    const v=setView(true);v.classList.add('px-view');document.title='OpenWalls \u00b7 Pixel Art Battle';
    const exit=()=>go('#/');let alive=true,timers=[];const T=(f,ms)=>{const t=setInterval(f,ms);timers.push(t);return t;};
    const stopAll=()=>{timers.forEach(clearInterval);timers=[];};
    const root=h('div',{class:'px'});v.append(root);
    const chip=h('span',{style:{display:'none'}});
    const st={room:null,pic:0,grid:Array(N*N).fill('.'),hist:[],tool:'r',off:0,start:0,myCc:null,theirCc:null,over:false,submitted:false};
    const watch=()=>{const iv=setInterval(()=>{if(!v.isConnected){alive=false;stopAll();try{pxr('pxa_cancel');}catch(e){}clearInterval(iv);}},800);};watch();
    /* ---- find someone ---- */
    function intro(){
      let done=false,searching=false;const fe=h('span',{class:'dw-fl'},'\u{1F310}'),ge=h('span',{class:'dw-fl q'},'?'),msg=h('p',null,'Finding someone to battle\u2026'),onl=h('p',{class:'dw-online'},h('i'),h('span',null,'\u2026 online'));
      const flags=(window.OWStranger||typeof OWStranger!=='undefined')&&OWStranger.CODES?OWStranger.CODES:['NG','BR','US','JP'];
      const rot=T(()=>{ge.textContent=fl(flags[(Math.random()*flags.length)|0]);},350);
      const end=()=>{done=true;try{pxr('pxa_cancel');}catch(e){}};
      const alone=()=>{if(st.room||st.started)return;end();o.remove();solo();};const aloneB=h('button',{class:'btn coral block',onclick:alone});const cancelB=h('button',{class:'dw-ghost',style:{marginTop:'8px'},onclick:()=>{end();exit();}},'Cancel');
      const box=h('div',{class:'dw-wait'},h('div',{class:'dw-pair'},fe,h('i'),ge),msg,onl,cancelB);
      const o=h('div',{class:'px-ov dw-ov'},h('div',{class:'dw'},h('div',{class:'dw-top'},h('button',{class:'dw-x','aria-label':'Back',onclick:()=>{end();exit();}},icon('back')),h('b',null,'Pixel Art Battle')),box));
      root.append(o);
      let sf=false;try{sf=sessionStorage.getItem('ow_solo')==='1';sessionStorage.removeItem('ow_solo');}catch(e){}if(sf){OWCountry.myCountry().then(c=>{st.myCc=c;});alone();return;}
      (async()=>{let c=null;try{c=await OWCountry.myCountry();}catch(e){}if(done)return;fe.textContent=fl(c);st.myCc=c;
        if(!Auth.user){try{const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;await Auth._adopt(r.data.user||r.data.session.user);}catch(e){msg.textContent='Playing alone';setTimeout(alone,900);return;}}
        const t0=Date.now();
        const cnt=async()=>{if(done||!onl.isConnected)return;try{const n=await pxr('pxa_online');onl.lastChild.textContent=Math.max(1,+n||0)+' online';}catch(e){}};cnt();T(cnt,3000);
        const tick=async()=>{if(done||document.hidden||!alive)return;
          try{const r=await pxr('pxa_find',{p_cc:c||''});if(done)return;
            if(r.status==='match'){done=true;o.remove();return online(r.id);}
            if(Date.now()-t0>4000&&!aloneB.isConnected){msg.textContent='No one else online right now';aloneB.textContent='Play solo instead';box.insertBefore(aloneB,cancelB);}}
          catch(e){end();msg.textContent='Playing alone';setTimeout(alone,900);}};
        tick();T(tick,1000);window.addEventListener('pagehide',()=>{try{pxr('pxa_cancel');}catch(e){}},{once:true});})();}
    async function online(id){
      st.room=id;let s=null;try{s=await pxr('pxa_state',{p_id:id});}catch(e){}if(!s){solo();return;}
      st.pic=s.pic%PICS.length;st.off=s.now-Date.now();st.start=s.started;st.myCc=s.my_cc||st.myCc;st.theirCc=s.their_cc;
      round();}
    function solo(){st.room=null;{let rec=[];try{rec=JSON.parse(localStorage.getItem('ow_px_rec')||'[]');}catch(e){}let i,t=0;do{i=(Math.random()*PICS.length)|0;}while(rec.includes(i)&&++t<50);rec.push(i);try{localStorage.setItem('ow_px_rec',JSON.stringify(rec.slice(-12)));}catch(e){}st.pic=i;}st.off=0;st.start=Date.now()+LEAD*1000;round();}
    /* ---- the round ---- */
    function round(){
      const pic=PICS[st.pic],now=()=>Date.now()+st.off;
      const timer=h('div',{class:'px-time'},'2:00'),cv=h('canvas',{class:'px-cv'}),refc=h('canvas',{class:'px-ref'});
      const pal=h('div',{class:'px-pal'});const sw={};
      const sel=k=>{st.tool=k;Object.entries(sw).forEach(([a,b])=>b.classList.toggle('on',a===k));};
      PAL.forEach(([k,c])=>{const b=h('button',{class:'px-sw','aria-label':k},'');b.style.background=c;b.onclick=()=>{sel(k);Sx('click');};sw[k]=b;pal.append(b);});
      const er=h('button',{class:'px-sw px-er','aria-label':'Eraser',onclick:()=>{sel('.');Sx('click');}},'\u232B');sw['.']=er;pal.append(er);
      const undo=h('button',{class:'btn small ghost',onclick:()=>{const a=st.hist.pop();if(!a)return;a.forEach(([i,o])=>st.grid[i]=o);paint();Sx('click');}},'Undo');
      const clear=h('button',{class:'btn small ghost',onclick:()=>{const a=[];st.grid.forEach((c,i)=>{if(c!=='.'){a.push([i,c]);st.grid[i]='.';}});if(a.length)st.hist.push(a);paint();Sx('click');}},'Clear');
      const done=h('button',{class:'btn small coral',onclick:()=>finish()},'Done');
      const hdr=h('div',{class:'px-top'},h('button',{class:'rbtn','aria-label':'Leave',onclick:()=>{if(confirm('Leave this battle?')){stopAll();try{pxr('pxa_cancel');}catch(e){}exit();}}},icon('back')),h('div',{class:'px-ch'},h('small',null,'Draw this'),h('b',null,pic.name),h('div',{class:'px-vs'},st.theirCc?fl(st.myCc)+' vs '+fl(st.theirCc):'Playing alone')),refc,timer);
      const holder=h('div',{class:'px-hold'},cv);
      root.replaceChildren(hdr,holder,pal,h('div',{class:'px-act'},undo,clear,done),h('div',{class:'px-chip'},chip));
      const size=()=>Math.floor(Math.min(window.innerWidth-20,window.innerHeight-330,520));
      function paint(){drawGrid(cv,st.grid.join(''),size(),{lines:true});}
      drawGrid(refc,pic.g.join(''),84,{plain:true});sel('r');paint();
      let cur=null,last=-1;
      const cellAt=e=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);return x<0||y<0||x>=N||y>=N?-1:y*N+x;};
      const put=i=>{if(i<0||i===last)return;last=i;if(st.grid[i]===st.tool)return;cur.push([i,st.grid[i]]);st.grid[i]=st.tool;paint();Sx('beep',st.tool==='.'?300:520+((i*37)%5)*60,.04,'sine',.06);};
      cv.style.touchAction='none';
      cv.onpointerdown=e=>{if(st.over)return;e.preventDefault();cv.setPointerCapture(e.pointerId);cur=[];last=-1;put(cellAt(e));};
      cv.onpointermove=e=>{if(cur&&!st.over)put(cellAt(e));};
      const up=()=>{if(cur&&cur.length)st.hist.push(cur);cur=null;};cv.onpointerup=up;cv.onpointercancel=up;
      window.addEventListener('resize',paint);
      /* countdown, then 2 minutes */
      const cd=h('div',{class:'px-count'});root.append(cd);cv.style.pointerEvents='none';let lastN=null,ended=false;
      T(()=>{if(!alive||ended)return;const t=now(),pre=st.start-t;
        if(pre>0){const n=Math.ceil(pre/1000);cd.textContent=n>3?'':n;if(n!==lastN){lastN=n;Sx('count',n);}cv.style.pointerEvents='none';return;}
        if(cd.isConnected){cd.remove();Sx('count',0);cv.style.pointerEvents='';}
        const left=Math.max(0,Math.ceil((st.start+PLAY*1000-t)/1000));timer.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');timer.classList.toggle('low',left<=15);
        if(left<=0){ended=true;finish();}},200);
      st.finishRound=()=>{ended=true;};
    }
    async function finish(){
      if(st.submitted)return;st.submitted=true;st.over=true;if(st.finishRound)st.finishRound();stopAll();window.removeEventListener('resize',()=>{});
      st.took=Math.max(1000,Math.min(PLAY*1000,Date.now()+st.off-st.start));const mine=st.grid.join(''),box=h('div',{class:'px-wait'},h('h2',null,'Artwork sent!'),h('p',null,st.room?'Waiting for the other player\u2026':'Scoring\u2026'),chip);
      root.replaceChildren(box);Sx('chime');
      if(!st.room){results(mine,null);return;}
      try{await pxr('pxa_submit',{p_id:st.room,p_grid:mine});}catch(e){}
      const t0=Date.now();let fin=false;
      const poll=async()=>{if(fin||!alive)return;try{const s=await pxr('pxa_state',{p_id:st.room});if(!s)return;if(s.their_grid){fin=true;stopAll();results(mine,s.their_grid,s);}else if(s.over||s.gone||Date.now()-t0>70000){fin=true;stopAll();results(mine,null,s);}}catch(e){}};
      poll();T(poll,1500);}
    /* ---- results ---- */
    function results(mine,theirs,s){try{sb.rpc('ow_hit',{p_page:'play-pixel'});}catch(e){}
      const pic=PICS[st.pic],a=score(mine,pic.g),b=theirs?score(theirs,pic.g):null,cc=st.myCc;
      const win=b?(a.total>b.total?1:a.total<b.total?-1:0):null;
      const pts=a.total<=0?0:b?Math.round(a.total*.5)+(win>0?30:win<0?5:15):Math.round(a.total*.4);
      const ccName=cc?cn(cc):'your country';
      if(cc&&a.fp>0&&pts>0)OWCountry.add('pixel',pts);
      const title=b?(win>0?'You win!':win<0?'They win':'It\u2019s a draw!'):'Your artwork';
      const mkc=(g,sc,c,label)=>{const cv=h('canvas',{class:'px-rc'});drawGrid(cv,g,Math.min(160,Math.floor((window.innerWidth-60)/2)),{plain:true});
        return h('div',{class:'px-card'+(label==='You'&&win>0||label!=='You'&&win<0?' win':'')},h('div',{class:'px-who'},label==='You'?'You':'Them'),cv,h('div',{class:'px-sc'},sc.total,h('small',null,' / 100')),
          h('div',{class:'px-bk'},h('span',null,'Likeness '+sc.sim+'/50'),h('span',null,'Creativity '+sc.cre+'/30'),h('span',null,'Completion '+sc.comp+'/20')));};
      const refc=h('canvas',{class:'px-rc'});drawGrid(refc,pic.g.join(''),64,{plain:true});
      try{if(mine){const cv0=document.createElement('canvas');drawGrid(cv0,mine,640,{plain:true});cv0.toBlob(b0=>OWCountry.autoSave('px'+mine+st.pic,b0,'Pixel Art'),'image/png');}}catch(e){}
      const share=h('button',{class:'btn small',onclick:()=>OWCountry.shareMenu({text:'I scored '+(mine?score(mine,pic.g).total:0)+'/100 in Pixel Art Battle in '+OWCountry.fmtT(st.took||PLAY*1000)+' on OpenWalls! Can you beat my time?',doShare:()=>shareImg(mine,theirs,a,b,pic,title)})},'Share'),
        gal=h('button',{class:'btn small coral',onclick:async()=>{try{const cv=document.createElement('canvas');drawGrid(cv,mine,640,{plain:true});const bl=await new Promise(r=>cv.toBlob(r,'image/png'));OWGal.post({kind:'pixel',blob:bl});}catch(e){toast('Could not add it','err');}}},'Add to gallery');
      root.replaceChildren(h('div',{class:'px-res'},h('h1',null,title),h('div',{class:'px-refrow'},refc,h('span',null,'The picture was ',h('b',null,pic.name))),
        h('div',{class:'px-cards'},mkc(mine,a,cc,'You'),b?mkc(theirs,b,st.theirCc,'Them'):h('div',{class:'px-card none'},h('p',null,st.room?'The other player left before finishing.':'No opponent this time.'))),
        h('div',{class:'px-tm'},'\u23F1 Time '+OWCountry.fmtT(st.took||PLAY*1000)),h('div',{class:'px-cc'},(pts>0?'+'+pts+' points':'No points this time. Draw more of the picture.')+(win>0?' \u2014 winner bonus!':b&&win<0?' \u2014 thanks for playing':'')),chip,
        h('div',{class:'px-rb'},share,gal),h('div',{class:'px-rb'},h('button',{class:'btn coral',onclick:()=>{stopAll();view();}},'Play again'),h('button',{class:'btn ghost',onclick:exit},'Close')),OWCountry.moreBtn(),OWCountry.signupCard('pixel art')));
      Sx(win>0||!b?'fanfare':'click');setTimeout(()=>{try{chip.refresh&&chip.refresh();}catch(e){}},1500);}
    async function shareImg(mine,theirs,a,b,pic,title){
      const W=1080,H=theirs?1380:1360,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
      const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#5b2bd6');bg.addColorStop(1,'#ff5a3c');g.fillStyle=bg;g.fillRect(0,0,W,H);
      g.textAlign='center';g.fillStyle='#fff';g.font='900 64px system-ui,sans-serif';g.fillText('PIXEL ART BATTLE',W/2,100);g.font='700 40px system-ui,sans-serif';g.fillText(pic.name+' \u00b7 '+title+' \u00b7 \u23F1 '+OWCountry.fmtT(st.took||PLAY*1000),W/2,160);
      const one=(grid,sc,x,y,sz,label)=>{const t=document.createElement('canvas');drawGrid(t,grid,sz,{plain:true});g.fillStyle='#fff';g.fillRect(x-8,y-8,sz+16,sz+16);g.drawImage(t,x,y,sz,sz);g.fillStyle='#fff';g.font='800 44px system-ui,sans-serif';g.fillText(label,x+sz/2,y+sz+60);g.font='900 90px system-ui,sans-serif';g.fillText(sc.total,x+sz/2,y+sz+160);};
      g.imageSmoothingEnabled=false;
      if(theirs){one(mine,a,60,260,450,'You');one(theirs,b,570,260,450,'Them');}else one(mine,a,(W-700)/2,260,700,'Score');
      g.fillStyle='#ffd23f';g.beginPath();g.roundRect?g.roundRect(W/2-260,H-120,520,86,43):g.rect(W/2-260,H-120,520,86);g.fill();g.fillStyle='#1c1f2e';g.font='900 44px ui-monospace,monospace';g.fillText('openwalls.app',W/2,H-63);
      const bl=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([bl],'pixel-art-battle.png',{type:'image/png'});
      await OWCountry.sharePic(bl,'pixel-art-battle.png','Pixel Art Battle','I scored '+a.total+'/100 in Pixel Art Battle in '+OWCountry.fmtT(st.took||PLAY*1000)+' on OpenWalls! Can you beat my time?');}
    if(!OWMix.allowed()){toast('This is being tested');exit();return;}
    intro();
  }
  return{view,score,PICS};
})();
window.OWPix=OWPix;
