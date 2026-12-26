/* ---------- OWDoodleGen: makes a new hand-drawn looking doodle every time. Every picture mixes a random animal or creature, colours, face, extras and wobble, and carries a one-off key so the same picture is never listed twice. ---------- */
const OWDoodleGen=(()=>{
  const W=640,H=800,INK='#1d1d1d';
  const rngOf=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const hsl=(h,s,l)=>'hsl('+Math.round(h)+','+Math.round(s)+'%,'+Math.round(l)+'%)';
  function make(){
    const seeds=crypto.getRandomValues?crypto.getRandomValues(new Uint32Array(2)):[Math.random()*4e9>>>0,Math.random()*4e9>>>0];
    const R=rngOf(seeds[0]^(seeds[1]*2654435761)),r=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)],chance=p=>R()<p;
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    /* background */
    const bgKind=pick(['cream','cream','pastel','pastel','dark','split','tint']);let bg='#fffdf6',dark=false;
    const hue=r(0,360);
    if(bgKind==='pastel'){bg=hsl(r(0,360),r(60,90),r(82,90));}else if(bgKind==='dark'){bg=pick(['#222','#17202e','#2b1b2f','#102b25']);dark=true;}else if(bgKind==='tint')bg=hsl(hue,r(40,80),r(90,95));
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    if(bgKind==='split'){g.fillStyle=hsl(r(0,360),r(55,85),r(72,84));g.beginPath();g.moveTo(0,r(380,520));g.lineTo(W,r(300,520));g.lineTo(W,H);g.lineTo(0,H);g.fill();}
    if(chance(.45)){const col=hsl(r(0,360),r(60,90),dark?r(35,50):r(75,88));for(let i=0;i<r(5,16);i++){g.fillStyle=col;g.beginPath();g.arc(r(20,W-20),r(20,H-20),r(4,18),0,7);g.fill();}}
    const ink=dark?'#f4f1e8':INK;
    const J=(n)=>r(-n,n);
    const line=(w)=>{g.lineWidth=w||r(5,8);g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink;};
    /* a wobbly blob: an ellipse made of jittered points */
    function blob(cx,cy,rx,ry,fill,opt){opt=opt||{};const n=22,j=opt.j==null?4:opt.j;g.beginPath();const P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push([cx+Math.cos(a)*rx*(1+(opt.sq||0)*Math.cos(a*2))+J(j),cy+Math.sin(a)*ry+J(j)]);}
      g.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(opt.stroke!==false){line(opt.w);g.stroke();}}
    function stroke(pts,w){line(w);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]+J(1.5),p[1]+J(1.5)):g.moveTo(p[0],p[1]));g.stroke();}
    function poly(pts,fill){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]+J(2),p[1]+J(2)):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();line();g.stroke();}
    /* faces */
    function eyes(cx,cy,gap,sz,kind){const L=cx-gap,Rr=cx+gap;
      if(kind==='dot'){g.fillStyle=ink;[L,Rr].forEach(x=>{g.beginPath();g.arc(x+J(1),cy,sz*.45,0,7);g.fill();});}
      else if(kind==='oval'){[L,Rr].forEach(x=>{blob(x,cy,sz*.8,sz*1.1,'#fff',{j:1.5,w:4});g.fillStyle=ink;g.beginPath();g.arc(x,cy+sz*.1,sz*.55,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+sz*.2,cy-sz*.2,sz*.2,0,7);g.fill();});}
      else if(kind==='happy'){line(6);[L,Rr].forEach(x=>{g.beginPath();g.arc(x,cy+sz*.3,sz*.7,Math.PI*1.1,Math.PI*1.9);g.stroke();});}
      else if(kind==='x'){line(6);[L,Rr].forEach(x=>{stroke([[x-sz*.5,cy-sz*.5],[x+sz*.5,cy+sz*.5]],6);stroke([[x+sz*.5,cy-sz*.5],[x-sz*.5,cy+sz*.5]],6);});}
      else{line(6);[L,Rr].forEach((x,i)=>{stroke(i?[[x+sz*.6,cy-sz*.5],[x-sz*.2,cy],[x+sz*.6,cy+sz*.5]]:[[x-sz*.6,cy-sz*.5],[x+sz*.2,cy],[x-sz*.6,cy+sz*.5]],6);});}}
    function mouth(cx,cy,w,kind){line(5);if(kind==='smile'){g.beginPath();g.arc(cx,cy-w*.2,w*.6,Math.PI*.15,Math.PI*.85);g.stroke();}else if(kind==='cat'){g.beginPath();g.arc(cx-w*.3,cy,w*.3,0,Math.PI);g.arc(cx+w*.3,cy,w*.3,0,Math.PI);g.stroke();}else if(kind==='open'){blob(cx,cy+w*.15,w*.4,w*.45,'#d9455e',{j:1,w:4});}else if(kind==='flat'){stroke([[cx-w*.4,cy],[cx+w*.4,cy+J(3)]],5);}else{g.beginPath();g.arc(cx,cy+w*.5,w*.3,Math.PI*1.15,Math.PI*1.85);g.stroke();}}
    function blush(cx,cy,gap,sz,col){g.globalAlpha=.7;g.fillStyle=col;[cx-gap,cx+gap].forEach(x=>{g.beginPath();g.ellipse(x,cy,sz,sz*.6,0,0,7);g.fill();});g.globalAlpha=1;}
    function face(cx,cy,gap,sz,pal){eyes(cx,cy,gap,sz,pick(['dot','dot','oval','happy','x','arrow']));if(chance(.7))blush(cx,cy+sz*1.4,gap+sz*.8,sz*.7,pal.cheek);mouth(cx,cy+sz*1.5,sz*1.6,pick(['smile','cat','open','flat','small']));}
    const base=hsl(hue,r(45,85),dark?r(55,72):r(58,76)),belly=hsl(hue,r(30,70),r(86,95)),pal={cheek:hsl(r(335,360),85,76),a:base,b:belly,acc:hsl(r(0,360),r(65,90),r(50,65))};
    const cx=W/2+J(30),cy=H/2+J(30),sc=r(.9,1.15);g.save();g.translate(cx,cy);g.scale(sc,sc);g.translate(-cx,-cy);
    const sp=pick(['cat','bunny','bear','frog','chick','penguin','ghost','monster','robot','fish','mushroom','blobcat','owl']);
    const names={cat:['Whiskers','Sir Meow','Mochi Cat','Tiny Tiger'],bunny:['Bun Bun','Hoppy','Snow Bunny','Carrot Boy'],bear:['Honey Bear','Teddy','Grumble','Bear Hug'],frog:['Froggy','Lily Pad','Ribbit','Sir Hops'],chick:['Peep','Fluffy Chick','Sunny','Egg Friend'],penguin:['Waddles','Pingu Jr','Ice Buddy','Tux'],ghost:['Boo','Sleepy Ghost','Casper Jr','Spooky'],monster:['Blobby','Mr Fuzz','Gloop','Snaggle'],robot:['Beep Boop','Robo Pal','Bolt','Gizmo'],fish:['Bubbles','Goldie','Fin','Blub'],mushroom:['Shroomy','Toadstool','Cap','Spore'],blobcat:['Loaf','Bread Cat','Mochi','Pudding'],owl:['Hootie','Night Owl','Wise Guy','Owlbert']};
    const title=pick(names[sp]);
    const ear=(x,y,dx)=>poly([[x,y],[x+dx*50,y-95],[x+dx*105,y+12]],pal.a);
    if(sp==='cat'||sp==='blobcat'){const wide=sp==='blobcat';if(!wide){stroke([[cx+130,cy+150],[cx+200,cy+120],[cx+215,cy+50]],16);}
      ear(cx-105,cy-120,-.7);ear(cx+105,cy-120,.7);blob(cx,cy+(wide?40:110),wide?170:105,wide?120:120,pal.a,{sq:.04});if(!wide)blob(cx,cy+130,60,80,pal.b,{j:3,w:4});blob(cx,cy-60,wide?170:130,wide?120:100,pal.a,{sq:.05});
      if(chance(.5)){stroke([[cx-30,cy-150],[cx-30,cy-120]],8);stroke([[cx+30,cy-150],[cx+30,cy-120]],8);}face(cx,cy-60,52,16,pal);poly([[cx-9,cy-30],[cx+9,cy-30],[cx,cy-18]],pal.cheek);
      [-1,1].forEach(s=>{stroke([[cx+s*95,cy-35],[cx+s*170,cy-50]],3);stroke([[cx+s*95,cy-22],[cx+s*170,cy-12]],3);});}
    else if(sp==='bunny'){[-1,1].forEach(s=>{blob(cx+s*52,cy-190,34,125,pal.a,{j:3});blob(cx+s*52,cy-185,16,85,pal.cheek,{j:2,stroke:false});});blob(cx,cy+105,115,135,pal.a);blob(cx,cy+130,70,85,pal.b,{j:3,w:4});blob(cx,cy-35,125,100,pal.a);face(cx,cy-35,52,15,pal);
      blob(cx+120,cy+100,26,26,pal.a,{j:2});}
    else if(sp==='bear'){[-1,1].forEach(s=>{blob(cx+s*100,cy-135,45,45,pal.a);blob(cx+s*100,cy-135,22,22,pal.b,{j:2,w:3});});blob(cx,cy+120,125,135,pal.a);blob(cx,cy+140,75,80,pal.b,{j:3,w:4});[-1,1].forEach(s=>blob(cx+s*105,cy+60,30,48,pal.a,{j:3}));blob(cx,cy-35,135,110,pal.a);blob(cx,cy-5,50,38,pal.b,{j:2,w:4});face(cx,cy-55,56,16,pal);g.fillStyle=ink;g.beginPath();g.ellipse(cx,cy-18,12,8,0,0,7);g.fill();}
    else if(sp==='frog'){blob(cx,cy+80,160,130,pal.a,{sq:.03});blob(cx,cy+120,100,80,pal.b,{j:3,w:4});[-1,1].forEach(s=>{blob(cx+s*85,cy-70,48,48,pal.a);eyes(cx+s*85,cy-70,0,22,'oval');});stroke([[cx-90,cy+10],[cx,cy+45],[cx+90,cy+10]],6);if(chance(.6))blush(cx,cy+15,115,22,pal.cheek);[-1,1].forEach(s=>blob(cx+s*135,cy+195,48,30,pal.a,{j:3}));}
    else if(sp==='chick'){const y=hsl(r(40,55),r(90,100),r(62,72));blob(cx,cy+40,150,150,y);g.fillStyle=y;[-1,1].forEach(s=>{blob(cx+s*130,cy+60,38,60,y,{j:3});});poly([[cx-24,cy-10],[cx+24,cy-10],[cx,cy+22]],'#ff9a2e');stroke([[cx-30,cy+185],[cx-30,cy+230],[cx-55,cy+235]],6);stroke([[cx+30,cy+185],[cx+30,cy+230],[cx+55,cy+235]],6);eyes(cx,cy-40,50,15,pick(['dot','oval','happy']));blush(cx,cy+5,88,16,pal.cheek);stroke([[cx-8,cy-130],[cx,cy-165],[cx+8,cy-130]],6);}
    else if(sp==='penguin'){blob(cx,cy+30,135,175,'#2a3a55');blob(cx,cy+60,88,135,'#fff',{j:3,w:4});[-1,1].forEach(s=>blob(cx+s*140,cy+50,28,80,'#2a3a55',{j:3}));poly([[cx-26,cy-30],[cx+26,cy-30],[cx,cy+6]],'#ff9a2e');eyes(cx,cy-65,48,13,'oval');blush(cx,cy-25,86,15,pal.cheek);[-1,1].forEach(s=>blob(cx+s*50,cy+215,42,17,'#ff9a2e',{j:2}));}
    else if(sp==='ghost'){g.beginPath();g.moveTo(cx-130,cy+180);g.lineTo(cx-130,cy-30);g.bezierCurveTo(cx-130,cy-190,cx+130,cy-190,cx+130,cy-30);g.lineTo(cx+130,cy+180);for(let i=0;i<4;i++)g.quadraticCurveTo(cx+130-i*65-32,cy+235,cx+130-i*65-65,cy+180);g.closePath();g.fillStyle=dark?'#e9f0ff':'#fff';g.fill();line();g.stroke();face(cx,cy-30,50,16,pal);[-1,1].forEach(s=>stroke([[cx+s*130,cy+10],[cx+s*185,cy+40]],7));}
    else if(sp==='monster'){const sp2=Math.floor(r(3,6));for(let i=0;i<sp2;i++){const a=-Math.PI*.9+i*(Math.PI*.8/(sp2-1));poly([[cx+Math.cos(a-.12)*150,cy-20+Math.sin(a-.12)*160],[cx+Math.cos(a)*215,cy-20+Math.sin(a)*225],[cx+Math.cos(a+.12)*150,cy-20+Math.sin(a+.12)*160]],pal.acc);}
      blob(cx,cy+30,165,170,pal.a,{sq:.04});blob(cx,cy+80,100,90,pal.b,{j:3,w:4});const n=pick([1,2,3]);if(n===1)eyes(cx,cy-30,0,38,'oval');else eyes(cx,cy-35,n===2?55:70,24,'oval');if(n===3)eyes(cx,cy-80,0,18,'oval');mouth(cx,cy+40,70,pick(['open','smile']));if(chance(.7)){poly([[cx-20,cy+40],[cx-8,cy+40],[cx-14,cy+58]],'#fff');poly([[cx+8,cy+40],[cx+20,cy+40],[cx+14,cy+58]],'#fff');}[-1,1].forEach(s=>stroke([[cx+s*100,cy+190],[cx+s*100,cy+235]],8));}
    else if(sp==='robot'){stroke([[cx,cy-195],[cx,cy-150]],7);g.fillStyle=pal.acc;g.beginPath();g.arc(cx,cy-205,16,0,7);g.fill();line();g.stroke();
      const f=hsl(r(180,230),r(15,35),r(70,82));blob(cx,cy+140,105,90,f,{j:2,sq:.0});g.clearRect(0,0,0,0);
      g.beginPath();g.roundRect?g.roundRect(cx-140,cy-150,280,215,30):g.rect(cx-140,cy-150,280,215);g.fillStyle=f;g.fill();line();g.stroke();
      g.beginPath();g.roundRect?g.roundRect(cx-105,cy-110,210,125,22):g.rect(cx-105,cy-110,210,125);g.fillStyle=dark?'#0f1d2b':'#1d2b3b';g.fill();stroke([[cx-105,cy-110],[cx-105,cy-110]],1);
      g.fillStyle=pal.acc;[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*48,cy-55,20,0,7);g.fill();});stroke([[cx-50,cy-5],[cx-25,cy-18],[cx,cy-5],[cx+25,cy-18],[cx+50,cy-5]],6);g.strokeStyle='#fff';g.stroke();
      [-1,1].forEach(s=>{blob(cx+s*148,cy-30,12,30,f,{j:2});});}
    else if(sp==='fish'){const d=r(-.1,.1);poly([[cx+120,cy],[cx+230,cy-85],[cx+215,cy+85]],pal.acc);blob(cx,cy,155,105,pal.a);for(let i=0;i<3;i++)stroke([[cx-20+i*45,cy-60],[cx+i*45,cy-35],[cx-20+i*45,cy-10]],4);poly([[cx-30,cy-95],[cx+30,cy-170],[cx+60,cy-90]],pal.acc);eyes(cx-85,cy-20,0,20,'oval');mouth(cx-120,cy+30,40,'small');g.fillStyle='#fff';g.globalAlpha=.8;[[cx-200,cy-120,12],[cx-230,cy-170,8],[cx-185,cy-200,16]].forEach(b=>{g.beginPath();g.arc(b[0],b[1],b[2],0,7);g.stroke();});g.globalAlpha=1;}
    else if(sp==='mushroom'){blob(cx,cy+90,70,130,'#fff3dc',{sq:.03});g.beginPath();g.moveTo(cx-190,cy-20);g.bezierCurveTo(cx-190,cy-230,cx+190,cy-230,cx+190,cy-20);g.quadraticCurveTo(cx,cy+40,cx-190,cy-20);g.fillStyle=pal.acc;g.fill();line();g.stroke();[[-95,-110,26],[10,-165,30],[105,-95,24],[-20,-70,18]].forEach(d=>{g.fillStyle='#fff';g.beginPath();g.arc(cx+d[0]+J(4),cy+d[1]+J(4),d[2],0,7);g.fill();g.stroke();});face(cx,cy+70,40,13,pal);}
    else{/* owl */blob(cx,cy+40,150,185,pal.a);blob(cx,cy+90,95,120,pal.b,{j:3,w:4});for(let i=0;i<3;i++)for(let j=0;j<2;j++)stroke([[cx-40+j*60,cy+30+i*45],[cx-25+j*60,cy+45+i*45],[cx-10+j*60,cy+30+i*45]],4);ear(cx-95,cy-110,-.5);ear(cx+95,cy-110,.5);blob(cx-55,cy-40,52,52,'#fff');blob(cx+55,cy-40,52,52,'#fff');eyes(cx,cy-38,55,22,'oval');poly([[cx-16,cy-5],[cx+16,cy-5],[cx,cy+28]],'#ff9a2e');[-1,1].forEach(s=>blob(cx+s*150,cy+60,30,95,pal.a,{j:3}));}
    /* extras */
    const hatY=sp==='cat'?cy-170:sp==='bunny'?cy-115:cy-170;
    const ex=pick(['bow','hat','party','scarf','glasses','crown','none','none','flower']);
    if(ex==='bow'){const x=cx+pick([-1,1])*85,y=cy-105;poly([[x,y],[x-45,y-30],[x-45,y+30]],pal.acc);poly([[x,y],[x+45,y-30],[x+45,y+30]],pal.acc);g.fillStyle=pal.acc;blob(x,y,14,14,pal.acc,{j:1});}
    else if(ex==='hat'){const y=hatY+10;blob(cx,y+40,115,24,pal.acc,{j:2});g.beginPath();g.rect(cx-62,y-60,124,100);g.fillStyle=pal.acc;g.fill();line();g.stroke();g.fillStyle=dark?'#fff':ink;g.fillRect(cx-62,y+10,124,18);}
    else if(ex==='party'){const y=hatY+20;poly([[cx-55,y+50],[cx+55,y+50],[cx+8,y-95]],pal.acc);for(let i=0;i<3;i++){g.fillStyle='#fff';g.beginPath();g.arc(cx-20+i*22,y+12,6,0,7);g.fill();}g.fillStyle=pal.cheek;g.beginPath();g.arc(cx+8,y-100,13,0,7);g.fill();}
    else if(ex==='crown'){const y=hatY+30;poly([[cx-70,y+30],[cx-70,y-45],[cx-35,y-5],[cx,y-60],[cx+35,y-5],[cx+70,y-45],[cx+70,y+30]],'#ffd23f');}
    else if(ex==='scarf'){const y=cy+55;g.lineWidth=26;g.strokeStyle=pal.acc;g.lineCap='round';g.beginPath();g.moveTo(cx-100,y);g.quadraticCurveTo(cx,y+50,cx+100,y);g.stroke();g.beginPath();g.moveTo(cx+60,y+20);g.lineTo(cx+75,y+105);g.stroke();}
    else if(ex==='glasses'){const y=sp==='fish'?cy-20:sp==='mushroom'?cy+70:sp==='robot'?cy-55:cy-(sp==='chick'?40:sp==='penguin'?65:60);line(5);[-1,1].forEach(s=>{g.beginPath();g.arc(cx+s*52,y,28,0,7);g.stroke();});stroke([[cx-24,y],[cx+24,y]],5);}
    else if(ex==='flower'){const x=cx+pick([-1,1])*90,y=cy-130;for(let i=0;i<5;i++){const a=i/5*Math.PI*2;blob(x+Math.cos(a)*20,y+Math.sin(a)*20,14,14,pal.cheek,{j:1,w:3});}blob(x,y,11,11,'#ffd23f',{j:1,w:3});}
    g.restore();
    /* sparkles, hearts, stars around it */
    const bits=pick(['heart','star','spark','none','heart']),col=dark?'#ffd23f':pal.cheek;
    if(bits!=='none')for(let i=0;i<Math.floor(r(2,6));i++){const x=chance(.5)?r(30,150):r(W-150,W-30),y=r(60,H-80),s=r(14,30);g.fillStyle=col;g.strokeStyle=ink;g.lineWidth=4;g.beginPath();
      if(bits==='heart'){g.moveTo(x,y+s*.6);g.bezierCurveTo(x-s,y-s*.2,x-s*.4,y-s,x,y-s*.3);g.bezierCurveTo(x+s*.4,y-s,x+s,y-s*.2,x,y+s*.6);}
      else if(bits==='star'){for(let k=0;k<10;k++){const rr=k%2?s*.45:s,a=k/10*Math.PI*2-Math.PI/2;g[k?'lineTo':'moveTo'](x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();}
      else{g.moveTo(x,y-s);g.quadraticCurveTo(x,y,x+s,y);g.quadraticCurveTo(x,y,x,y+s);g.quadraticCurveTo(x,y,x-s,y);g.quadraticCurveTo(x,y,x,y-s);}
      g.fill();g.stroke();}
    if(chance(.25)){g.fillStyle=ink;g.font='700 '+Math.floor(r(38,56))+'px "Segoe Script","Comic Sans MS",cursive';g.textAlign='center';g.fillText(pick(['hi!','yay','uwu','boop','hehe','wow','zzz','mew']),r(130,W-130),H-r(40,80));}
    const key=seeds[0].toString(36)+seeds[1].toString(36)+'-'+sp+'-'+Math.round(hue);
    return{canvas:c,title,key};
  }
  return{make};
})();
window.OWDoodleGen=OWDoodleGen;
