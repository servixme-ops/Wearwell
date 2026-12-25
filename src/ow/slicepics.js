/* ---------- OWSlicePics: the pictures for Slice & Guess. Flags and cocktails are drawn with code, animals, food and things use emoji. ---------- */
window.OWSlicePics=(()=>{
  const star=(g,x,y,r,c,rot)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=(rot==null?-Math.PI/2:rot)+i*Math.PI/5,rr=i%2?r*.382:r;g[i?'lineTo':'moveTo'](x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();};
  /* flag drawing language: stripes, rectangles, circles, polygons and stars as fractions of the flag */
  const flag=spec=>(g,W,H)=>{spec.forEach(o=>{const k=o[0];
    if(k==='h'||k==='v'){const it=o.slice(1).map(x=>typeof x==='string'?[x,1]:x),tot=it.reduce((s,x)=>s+x[1],0);let p=0;it.forEach(([c,w])=>{g.fillStyle=c;if(k==='h')g.fillRect(0,p/tot*H-.5,W,w/tot*H+1);else g.fillRect(p/tot*W-.5,0,w/tot*W+1,H);p+=w;});}
    else if(k==='r'){g.fillStyle=o[5];g.fillRect(o[1]*W,o[2]*H,o[3]*W,o[4]*H);}
    else if(k==='c'){g.fillStyle=o[4];g.beginPath();g.arc(o[1]*W,o[2]*H,o[3]*H,0,7);g.fill();}
    else if(k==='p'){g.fillStyle=o[1];g.beginPath();for(let i=2;i<o.length;i+=2)g[i===2?'moveTo':'lineTo'](o[i]*W,o[i+1]*H);g.closePath();g.fill();}
    else if(k==='s')star(g,o[1]*W,o[2]*H,o[3]*H,o[4]);
    else if(k==='f')o[1](g,W,H);});};
  const cross=(bg,c,x,wv,hh,extra)=>[['r',0,0,1,1,bg],['r',x,0,wv,1,c],['r',0,.5-hh/2,1,hh,c],...(extra||[])];
  const FL=[
    ['Nigeria',[['v','#008751','#fff','#008751']]],['Ireland',[['v','#169b62','#fff','#ff883e']]],['France',[['v','#0055a4','#fff','#ef4135']]],
    ['Italy',[['v','#009246','#fff','#ce2b37']]],['Belgium',[['v','#000','#fae042','#ed2939']]],['Romania',[['v','#002b7f','#fcd116','#ce1126']]],
    ['Mali',[['v','#14b53a','#fcd116','#ce1126']]],['Guinea',[['v','#ce1126','#fcd116','#009460']]],['Peru',[['v','#d91023','#fff','#d91023']]],
    ['Germany',[['h','#000','#dd0000','#ffce00']]],['Netherlands',[['h','#ae1c28','#fff','#21468b']]],['Russia',[['h','#fff','#0039a6','#d52b1e']]],
    ['Hungary',[['h','#ce2939','#fff','#477050']]],['Bulgaria',[['h','#fff','#00966e','#d62612']]],['Austria',[['h','#ed2939','#fff','#ed2939']]],
    ['Estonia',[['h','#0072ce','#000','#fff']]],['Lithuania',[['h','#fdb913','#006a44','#c1272d']]],['Poland',[['h','#fff','#dc143c']]],
    ['Ukraine',[['h','#0057b7','#ffd700']]],['Indonesia',[['h','#e70011','#fff']]],['Yemen',[['h','#ce1126','#fff','#000']]],
    ['Sierra Leone',[['h','#1eb53a','#fff','#0072c6']]],['Gabon',[['h','#009e60','#fcd116','#3a75c4']]],
    ['Colombia',[['h',['#fcd116',2],'#003893','#ce1126']]],['Spain',[['h','#aa151b',['#f1bf00',2],'#aa151b']]],
    ['Argentina',[['h','#74acdf','#fff','#74acdf'],['c',.5,.5,.09,'#f6b40e']]],
    ['Japan',[['r',0,0,1,1,'#fff'],['c',.5,.5,.3,'#bc002d']]],
    ['Bangladesh',[['r',0,0,1,1,'#006a4e'],['c',.45,.5,.3,'#f42a41']]],
    ['Switzerland',[['r',0,0,1,1,'#da291c'],['r',.4,.2,.2,.6,'#fff'],['r',.25,.4,.5,.2,'#fff']]],
    ['Denmark',cross('#c8102e','#fff',.28,.13,.16)],['Sweden',cross('#006aa7','#fecc00',.28,.13,.16)],['Finland',cross('#fff','#003580',.28,.17,.18)],
    ['Norway',[...cross('#ba0c2f','#fff',.25,.18,.2),['r',.29,0,.1,1,'#00205b'],['r',0,.44,1,.12,'#00205b']]],
    ['Iceland',[...cross('#02529c','#fff',.25,.18,.2),['r',.29,0,.1,1,'#dc1e35'],['r',0,.44,1,.12,'#dc1e35']]],
    ['Greece',[['h','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf'],['r',0,0,.4,5/9,'#0d5eaf'],['r',.16,0,.08,5/9,'#fff'],['r',0,2/9,.4,1/9,'#fff']]],
    ['United Kingdom',[['f',(g,W,H)=>{g.fillStyle='#012169';g.fillRect(0,0,W,H);const ln=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke();};ln(H*.2,'#fff');ln(H*.07,'#c8102e');g.fillStyle='#fff';g.fillRect(W*.4,0,W*.2,H);g.fillRect(0,H*.35,W,H*.3);g.fillStyle='#c8102e';g.fillRect(W*.44,0,W*.12,H);g.fillRect(0,H*.4,W,H*.2);}]]],
    ['United States',[['f',(g,W,H)=>{for(let i=0;i<13;i++){g.fillStyle=i%2?'#fff':'#b22234';g.fillRect(0,i*H/13,W,H/13+1);}g.fillStyle='#3c3b6e';g.fillRect(0,0,W*.4,H*7/13);g.fillStyle='#fff';for(let r=0;r<5;r++)for(let c=0;c<6;c++){g.beginPath();g.arc(W*.4*(c+.6)/6.4,H*7/13*(r+.7)/5.4,H*.022,0,7);g.fill();}}]]],
    ['Brazil',[['r',0,0,1,1,'#009c3b'],['p','#ffdf00',.5,.12,.92,.5,.5,.88,.08,.5],['c',.5,.5,.22,'#002776'],['f',(g,W,H)=>{g.strokeStyle='#fff';g.lineWidth=H*.04;g.beginPath();g.moveTo(.3*W,.52*H);g.quadraticCurveTo(.5*W,.42*H,.7*W,.52*H);g.stroke();}]]],
    ['Turkey',[['r',0,0,1,1,'#e30a17'],['c',.38,.5,.25,'#fff'],['c',.43,.5,.2,'#e30a17'],['s',.58,.5,.11,'#fff',0]]],
    ['China',[['r',0,0,1,1,'#de2910'],['s',.17,.27,.2,'#ffde00'],['s',.34,.1,.05,'#ffde00'],['s',.4,.2,.05,'#ffde00'],['s',.4,.35,.05,'#ffde00'],['s',.34,.45,.05,'#ffde00']]],
    ['Vietnam',[['r',0,0,1,1,'#da251d'],['s',.5,.5,.3,'#ffff00']]],
    ['Cyprus',[['r',0,0,1,1,'#fff'],['p','#d57800',.28,.4,.34,.33,.45,.3,.55,.27,.66,.2,.76,.17,.72,.27,.66,.34,.6,.4,.55,.5,.46,.56,.36,.56,.28,.5],['f',(g,W,H)=>{g.strokeStyle='#4e5b31';g.lineWidth=H*.025;g.lineCap='round';g.beginPath();g.moveTo(.33*W,.7*H);g.quadraticCurveTo(.4*W,.84*H,.5*W,.86*H);g.moveTo(.67*W,.7*H);g.quadraticCurveTo(.6*W,.84*H,.5*W,.86*H);g.stroke();}]]],
    ['Jordan',[['h','#000','#fff','#007a3d'],['p','#ce1126',0,0,.4,.5,0,1],['s',.13,.5,.05,'#fff']]],
    ['Czechia',[['h','#fff','#d7141a'],['p','#11457e',0,0,.5,.5,0,1]]],
    ['Egypt',[['h','#ce1126','#fff','#000'],['c',.5,.5,.1,'#c09300']]],
    ['Ghana',[['h','#ce1126','#fcd116','#006b3f'],['s',.5,.5,.16,'#000']]],
    ['Senegal',[['v','#00853f','#fdef42','#e31b23'],['s',.5,.5,.15,'#00853f']]],
    ['Cameroon',[['v','#007a5e','#ce1126','#fcd116'],['s',.5,.5,.15,'#fcd116']]],
    ['Morocco',[['r',0,0,1,1,'#c1272d'],['f',(g,W,H)=>{g.strokeStyle='#006233';g.lineWidth=H*.03;g.lineJoin='miter';g.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*4*Math.PI/5;g[i?'lineTo':'moveTo'](W*.5+Math.cos(a)*H*.2,H*.5+Math.sin(a)*H*.2);}g.closePath();g.stroke();}]]],
    ['Algeria',[['v','#006233','#fff'],['f',(g,W,H)=>{g.fillStyle='#d21034';g.beginPath();g.arc(W*.5,H*.5,H*.26,0,7);g.arc(W*.57,H*.5,H*.21,0,7,true);g.fill('evenodd');}],['s',.56,.5,.09,'#d21034']]],
    ['Tunisia',[['r',0,0,1,1,'#e70013'],['c',.5,.5,.26,'#fff'],['c',.48,.5,.2,'#e70013'],['c',.53,.5,.16,'#fff'],['s',.54,.5,.09,'#e70013']]],
    ['India',[['h','#ff9933','#fff','#138808'],['f',(g,W,H)=>{g.strokeStyle='#000080';g.lineWidth=H*.012;g.beginPath();g.arc(W*.5,H*.5,H*.1,0,7);for(let i=0;i<24;i++){const a=i*Math.PI/12;g.moveTo(W*.5,H*.5);g.lineTo(W*.5+Math.cos(a)*H*.1,H*.5+Math.sin(a)*H*.1);}g.stroke();}]]],
    ['Israel',[['r',0,0,1,1,'#fff'],['r',0,.1,1,.1,'#0038b8'],['r',0,.8,1,.1,'#0038b8'],['f',(g,W,H)=>{g.strokeStyle='#0038b8';g.lineWidth=H*.018;[[-1],[1]].forEach(([d])=>{g.beginPath();for(let i=0;i<3;i++){const a=-Math.PI/2*d+i*2*Math.PI/3;g[i?'lineTo':'moveTo'](W*.5+Math.cos(a)*H*.17,H*.5+Math.sin(a)*H*.17);}g.closePath();g.stroke();});}]]],
    ['Mexico',[['v','#006847','#fff','#ce1126'],['c',.5,.5,.09,'#8c5a2b']]],
    ['Portugal',[['v',['#006600',2],['#ff0000',3]],['c',.4,.5,.16,'#ffcc00'],['c',.4,.5,.08,'#fff']]],
    ['Chile',[['h','#fff','#d52b1e'],['r',0,0,.33,.5,'#0039a6'],['s',.165,.25,.1,'#fff']]],
    ['Cuba',[['h','#002a8f','#fff','#002a8f','#fff','#002a8f'],['p','#cf142b',0,0,.43,.5,0,1],['s',.14,.5,.09,'#fff']]],
    ['Jamaica',[['r',0,0,1,1,'#000'],['p','#009b3a',0,0,1,0,.5,.5],['p','#009b3a',0,1,1,1,.5,.5],['f',(g,W,H)=>{g.strokeStyle='#fed100';g.lineWidth=H*.12;g.beginPath();g.moveTo(0,0);g.lineTo(W,H);g.moveTo(W,0);g.lineTo(0,H);g.stroke();}]]],
    ['Canada',[['v',['#d80621',1],['#fff',2],['#d80621',1],],['p','#d80621',.5,.2,.55,.32,.62,.28,.6,.42,.7,.38,.67,.5,.73,.53,.62,.62,.64,.68,.52,.66,.52,.8,.48,.8,.48,.66,.36,.68,.38,.62,.27,.53,.33,.5,.3,.38,.4,.42,.38,.28,.45,.32]]]
  ].map(([n,spec])=>({n,w:300,h:200,d:flag(spec)}));

  /* cocktails: a glass, the drink, and what sits on top */
  const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  const grad=(g,y0,y1,st)=>{const x=g.createLinearGradient(0,y0,0,y1);st.forEach((c,i)=>x.addColorStop(st.length>1?i/(st.length-1):0,c));return x;};
  const ice=(g,x,y,s)=>{g.save();g.translate(x,y);g.rotate(.2);g.fillStyle='rgba(255,255,255,.55)';rr(g,-s/2,-s/2,s,s,s*.18);g.fill();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2;g.stroke();g.restore();};
  const G={
    lime:(g,x,y)=>{g.fillStyle='#7cc242';g.beginPath();g.arc(x,y,36,Math.PI,0);g.closePath();g.fill();g.fillStyle='#d4ee8a';g.beginPath();g.arc(x,y,28,Math.PI,0);g.closePath();g.fill();g.strokeStyle='#8fcf4f';g.lineWidth=2;for(let i=1;i<4;i++){const a=Math.PI+i*Math.PI/4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*28,y+Math.sin(a)*28);g.stroke();}},
    orange:(g,x,y)=>{g.fillStyle='#f7931e';g.beginPath();g.arc(x,y,38,Math.PI,0);g.closePath();g.fill();g.fillStyle='#ffc266';g.beginPath();g.arc(x,y,30,Math.PI,0);g.closePath();g.fill();g.strokeStyle='#f7931e';g.lineWidth=2;for(let i=1;i<5;i++){const a=Math.PI+i*Math.PI/5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*30,y+Math.sin(a)*30);g.stroke();}},
    lemon:(g,x,y)=>{g.fillStyle='#f4d300';g.beginPath();g.arc(x,y,36,Math.PI,0);g.closePath();g.fill();g.fillStyle='#fff3a3';g.beginPath();g.arc(x,y,28,Math.PI,0);g.closePath();g.fill();},
    cherry:(g,x,y)=>{g.strokeStyle='#3a6b1e';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y-30,x+30,y-36);g.stroke();g.fillStyle='#c4112f';g.beginPath();g.arc(x,y,15,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x-5,y-5,4,0,7);g.fill();},
    mint:(g,x,y)=>{[[-22,-6,-.7],[0,-18,0],[22,-6,.7],[-8,-4,-.3],[10,-2,.3]].forEach(([dx,dy,a])=>{g.save();g.translate(x+dx,y+dy);g.rotate(a);g.fillStyle='#2f9e44';g.beginPath();g.ellipse(0,0,10,24,0,0,7);g.fill();g.strokeStyle='#8fd694';g.lineWidth=2;g.beginPath();g.moveTo(0,-20);g.lineTo(0,18);g.stroke();g.restore();});},
    celery:(g,x,y)=>{g.save();g.translate(x,y);g.rotate(.18);g.fillStyle='#8cc152';rr(g,-9,-85,18,165,8);g.fill();g.fillStyle='#5fa334';[[-14,-85],[0,-100],[14,-83]].forEach(([dx,dy])=>{g.beginPath();g.ellipse(dx,dy,9,20,dx/30,0,7);g.fill();});g.restore();},
    olive:(g,x,y)=>{g.strokeStyle='#c9ced3';g.lineWidth=4;g.beginPath();g.moveTo(x-70,y+90);g.lineTo(x+50,y-40);g.stroke();g.fillStyle='#7d8f2a';g.beginPath();g.ellipse(x+8,y+9,17,13,-.8,0,7);g.fill();g.fillStyle='#d63a2f';g.beginPath();g.arc(x+13,y+4,5,0,7);g.fill();},
    umbrella:(g,x,y)=>{g.strokeStyle='#6b4a2b';g.lineWidth=4;g.beginPath();g.moveTo(x-30,y+70);g.lineTo(x+10,y-30);g.stroke();['#ff4d6d','#ffd166','#06d6a0','#4cc9f0'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+10,y-30);g.arc(x+10,y-30,44,Math.PI+i*Math.PI/4-.1,Math.PI+(i+1)*Math.PI/4,false);g.closePath();g.fill();});},
    pine:(g,x,y)=>{g.fillStyle='#2f9e44';[[-18,-40,-.5],[0,-52,0],[18,-40,.5]].forEach(([dx,dy,a])=>{g.save();g.translate(x+dx,y+dy);g.rotate(a);g.beginPath();g.ellipse(0,0,8,26,0,0,7);g.fill();g.restore();});g.fillStyle='#ffd23f';g.beginPath();g.moveTo(x-40,y);g.lineTo(x+40,y);g.lineTo(x,y+50);g.closePath();g.fill();g.fillStyle='#f4a81d';g.fillRect(x-40,y-4,80,8);},
    twist:(g,x,y)=>{g.strokeStyle='#ff9a1f';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(x-30,y-5);for(let i=0;i<6;i++)g.quadraticCurveTo(x-30+i*12+6,y+(i%2?26:-30),x-30+i*12+12,y);g.stroke();},
    beans:(g,x,y)=>{[-26,0,26].forEach(dx=>{g.save();g.translate(x+dx,y);g.rotate(dx/60);g.fillStyle='#4a2c17';g.beginPath();g.ellipse(0,0,11,15,0,0,7);g.fill();g.strokeStyle='#2a170b';g.lineWidth=2;g.beginPath();g.moveTo(0,-13);g.quadraticCurveTo(6,0,0,13);g.stroke();g.restore();});},
    straw:(g,x,y,x2,y2,c)=>{g.strokeStyle=c||'#e63946';g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.setLineDash([8,12]);g.stroke();g.setLineDash([]);}
  };
  /* glass shapes. Each draws the glass, fills the drink and returns where the rim is */
  const glass=(g,path,top,bot,liq,extra)=>{path();g.fillStyle='rgba(255,255,255,.5)';g.fill();g.save();path();g.clip();g.fillStyle=grad(g,top,bot,liq);g.fillRect(0,top,300,bot-top+20);if(extra)extra();g.restore();path();g.strokeStyle='rgba(100,125,150,.75)';g.lineWidth=4;g.stroke();};
  const SH={
    high:(g,o)=>{const p=()=>{g.beginPath();g.moveTo(92,90);g.lineTo(208,90);g.lineTo(198,345);g.quadraticCurveTo(150,360,102,345);g.closePath();};
      if(o.straw)G.straw(g,170,60,142,300,o.straw);
      glass(g,p,o.top||125,350,o.liq,()=>{[[120,170,40],[175,215,42],[130,265,40],[172,300,38],[120,320,34]].forEach(a=>ice(g,...a));});
      if(o.straw)G.straw(g,170,60,160,130,o.straw);return{x:150,y:92};},
    rocks:(g,o)=>{const p=()=>{rr(g,78,190,144,150,14);};glass(g,p,215,340,o.liq,()=>{ice(g,150,270,78);ice(g,120,305,40);});return{x:150,y:192};},
    mart:(g,o)=>{g.strokeStyle='rgba(100,125,150,.8)';g.lineWidth=7;g.beginPath();g.moveTo(150,250);g.lineTo(150,340);g.stroke();g.fillStyle='rgba(100,125,150,.7)';g.beginPath();g.ellipse(150,346,52,9,0,0,7);g.fill();
      const p=()=>{g.beginPath();g.moveTo(52,115);g.lineTo(248,115);g.lineTo(150,258);g.closePath();};
      glass(g,p,128,260,o.liq,o.foam?()=>{g.fillStyle=o.foam;g.fillRect(0,125,300,26);}:null);return{x:150,y:115};},
    marg:(g,o)=>{g.strokeStyle='rgba(100,125,150,.8)';g.lineWidth=7;g.beginPath();g.moveTo(150,250);g.lineTo(150,340);g.stroke();g.fillStyle='rgba(100,125,150,.7)';g.beginPath();g.ellipse(150,346,52,9,0,0,7);g.fill();
      const p=()=>{g.beginPath();g.moveTo(48,118);g.lineTo(252,118);g.bezierCurveTo(252,190,200,250,150,255);g.bezierCurveTo(100,250,48,190,48,118);g.closePath();};
      glass(g,p,132,260,o.liq);g.fillStyle='#fff';for(let x=52;x<250;x+=7){g.beginPath();g.arc(x,116+(x%3),3.2,0,7);g.fill();}return{x:150,y:118};},
    wine:(g,o)=>{g.strokeStyle='rgba(100,125,150,.8)';g.lineWidth=7;g.beginPath();g.moveTo(150,250);g.lineTo(150,340);g.stroke();g.fillStyle='rgba(100,125,150,.7)';g.beginPath();g.ellipse(150,346,52,9,0,0,7);g.fill();
      const p=()=>{g.beginPath();g.moveTo(92,100);g.bezierCurveTo(88,200,115,254,150,254);g.bezierCurveTo(185,254,212,200,208,100);g.closePath();};
      glass(g,p,150,256,o.liq,()=>{ice(g,135,200,28);ice(g,168,210,26);});return{x:150,y:100};},
    hurr:(g,o)=>{g.strokeStyle='rgba(100,125,150,.8)';g.lineWidth=7;g.beginPath();g.moveTo(150,280);g.lineTo(150,340);g.stroke();g.fillStyle='rgba(100,125,150,.7)';g.beginPath();g.ellipse(150,346,50,9,0,0,7);g.fill();
      const p=()=>{g.beginPath();g.moveTo(98,92);g.bezierCurveTo(78,150,110,170,112,205);g.bezierCurveTo(115,250,100,262,150,282);g.bezierCurveTo(200,262,185,250,188,205);g.bezierCurveTo(190,170,222,150,202,92);g.closePath();};
      glass(g,p,110,285,o.liq);return{x:150,y:92};}
  };
  const COCK=[
    ['Mojito',{g:'high',liq:['#e8f6c8','#cfe9a0'],top:120,straw:'#2f9e44',gar:['mint@0,-8','lime@58,2']}],
    ['Tequila Sunrise',{g:'high',liq:['#ffd23f','#f5761a','#c8102e'],straw:'#fff',gar:['orange@58,2','cherry@-40,-4']}],
    ['Blue Lagoon',{g:'high',liq:['#7fd3ff','#1e7fe8'],straw:'#ff4d6d',gar:['lemon@58,2','cherry@-40,-4']}],
    ['Bloody Mary',{g:'high',liq:['#d6382a','#8c1a12'],gar:['celery@-10,40','lime@58,2']}],
    ['Piña Colada',{g:'hurr',liq:['#fff7e0','#ffe9a8'],gar:['pine@56,2','cherry@-30,-8','umbrella@-5,-20']}],
    ['Margarita',{g:'marg',liq:['#dff08a','#b8d94a'],gar:['lime@96,8']}],
    ['Martini',{g:'mart',liq:['rgba(235,246,250,.9)','rgba(215,235,242,.9)'],gar:['olive@-20,-6']}],
    ['Cosmopolitan',{g:'mart',liq:['#ff7aa8','#ff3d7f'],gar:['twist@60,-10']}],
    ['Old Fashioned',{g:'rocks',liq:['#d89040','#a8561a'],gar:['twist@40,-4']}],
    ['Aperol Spritz',{g:'wine',liq:['#ff9a3d','#ff6a1a'],gar:['orange@56,6']}],
    ['Negroni',{g:'rocks',liq:['#d4243c','#8f1228'],gar:['orange@60,0']}],
    ['Espresso Martini',{g:'mart',liq:['#4a2a16','#2a160a'],foam:'#e0c196',gar:['beans@0,14']}]
  ].map(([n,o])=>({n,w:300,h:400,d:(g,W,H)=>{
    g.fillStyle='#fdeedd';g.fillRect(0,0,W,H);g.fillStyle='#f3d9b8';g.fillRect(0,352,W,48);
    const rim=SH[o.g](g,o);
    (o.gar||[]).forEach(s=>{const [f,pos]=s.split('@'),[dx,dy]=pos.split(',').map(Number);G[f](g,rim.x+dx,rim.y+dy);});
  }}));

  /* emoji pictures */
  const BG=['#cfe8ff','#ffe0b8','#d8f5d0','#f9d6ec','#e3d8ff','#fff0a8'];
  const E=(list)=>list.map(([e,n],ix)=>({n,w:260,h:260,d:(g,W,H)=>{g.fillStyle=BG[ix%BG.length];g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';g.font=Math.round(H*.74)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.fillText(e,W/2,H*.54);}}));
  const ANIM=E([['\u{1F981}','Lion'],['\u{1F418}','Elephant'],['\u{1F992}','Giraffe'],['\u{1F993}','Zebra'],['\u{1F412}','Monkey'],['\u{1F427}','Penguin'],['\u{1F989}','Owl'],['\u{1F98A}','Fox'],['\u{1F43C}','Panda'],['\u{1F438}','Frog'],['\u{1F419}','Octopus'],['\u{1F422}','Turtle'],['\u{1F42C}','Dolphin'],['\u{1F98B}','Butterfly'],['\u{1F9A9}','Flamingo'],['\u{1F42F}','Tiger'],['\u{1F43B}','Bear'],['\u{1F42E}','Cow'],['\u{1F437}','Pig'],['\u{1F430}','Rabbit'],['\u{1F428}','Koala'],['\u{1F980}','Crab'],['\u{1F41D}','Bee'],['\u{1F988}','Shark']]);
  const FOOD=E([['\u{1F355}','Pizza'],['\u{1F354}','Burger'],['\u{1F32E}','Taco'],['\u{1F363}','Sushi'],['\u{1F369}','Donut'],['\u{1F34E}','Apple'],['\u{1F34C}','Banana'],['\u{1F349}','Watermelon'],['\u{1F353}','Strawberry'],['\u{1F34D}','Pineapple'],['\u{1F951}','Avocado'],['\u{1F347}','Grapes'],['\u{1F352}','Cherries'],['\u{1F955}','Carrot'],['\u{1F33D}','Corn'],['\u{1F36A}','Cookie'],['\u{1F366}','Ice cream'],['\u{1F9C1}','Cupcake'],['\u{1F950}','Croissant'],['\u{1F35F}','Fries']]);
  const THING=E([['\u{1F5FD}','Statue of Liberty'],['\u{1F5FC}','Tokyo Tower'],['\u{1F3F0}','Castle'],['\u{1F30B}','Volcano'],['\u{1F5FB}','Mount Fuji'],['\u26FA','Tent'],['\u{1F680}','Rocket'],['\u{1F697}','Car'],['\u{1F6B2}','Bike'],['\u{1F3B8}','Guitar'],['\u{1F3B9}','Piano'],['\u{1F941}','Drum'],['\u{1F388}','Balloon'],['\u{1F511}','Key'],['\u{1F4F7}','Camera'],['\u{1F451}','Crown'],['\u{1F3A9}','Top hat'],['\u2602\uFE0F','Umbrella'],['\u{1F6F6}','Canoe'],['\u{1F3E0}','House']]);
  const CATS={flags:{name:'Flags',ic:'\u{1F3F3}\uFE0F',items:FL},cocktails:{name:'Cocktails',ic:'\u{1F379}',items:COCK},animals:{name:'Animals',ic:'\u{1F981}',items:ANIM},food:{name:'Food',ic:'\u{1F355}',items:FOOD},things:{name:'Things and places',ic:'\u{1F5FC}',items:THING}};
  const paint=(it,scale)=>{const c=document.createElement('canvas');c.width=Math.round(it.w*(scale||1));c.height=Math.round(it.h*(scale||1));const g=c.getContext('2d');g.scale(c.width/it.w,c.height/it.h);it.d(g,it.w,it.h);return c;};
  return{CATS,paint};
})();
