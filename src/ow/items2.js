/* ---------- interest items: things that make a room feel like football, music, art and so on ----------
   Built from simple shapes, but with real proportions, materials and small details. Origin = floor centre, front faces +z. */
(function(){
if(typeof THREE==='undefined'||typeof OW==='undefined'||!OW.G)return;
const T=THREE,{bx,cy,sp,glow,mat,tex,canvas}=OW.G;
const rnd=seed=>{let s=seed||7;return()=>(s=(s*16807)%2147483647)/2147483647;};
const CH='#cfd4da',DK='#1c1d22';
const chrome=()=>mat(CH,.3,.55);
const put=(g,m,x,y,z,rx,ry,rz)=>{m.position.set(x||0,y||0,z||0);if(rx||ry||rz)m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
const bxr=(g,w,h,d,c,x,y,z,rx,ry,rz,o)=>{const m=bx(g,w,h,d,c,x,y,z,o);m.rotation.set(rx||0,ry||0,rz||0);return m;};
const cyr=(g,rt,rb,len,c,x,y,z,rx,ry,rz,o)=>{const m=cy(g,rt,rb,len,c,x,y,z,o);m.rotation.set(rx||0,ry||0,rz||0);return m;};
const tor=(g,R,t,c,x,y,z,rx,ry,rz,arc,o)=>{o=o||{};return put(g,new T.Mesh(new T.TorusGeometry(R,t,10,o.seg||32,arc||Math.PI*2),o.mat||mat(c,o.r,o.m)),x,y,z,rx,ry,rz);};
const lathe=(g,pts,c,x,y,z,o)=>{o=o||{};const m=new T.MeshStandardMaterial({color:c,roughness:o.r==null?.7:o.r,metalness:o.m||0,side:T.DoubleSide});return put(g,new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o.seg||32),o.mat||m),x,y,z);};
const flat=(g,w,h,c,x,y,z,rx,ry,rz,o)=>{o=o||{};const m=new T.Mesh(new T.PlaneGeometry(w,h),o.mat||new T.MeshStandardMaterial({color:c,roughness:o.r==null?.8:o.r,side:T.DoubleSide}));return put(g,m,x,y,z,rx,ry,rz);};
const tmat=(c,o)=>new T.MeshStandardMaterial(Object.assign({map:tex(c),roughness:.7},o||{}));
/* a flat shape (right half given, mirrored) pushed out to a thickness: guitar bodies, shoes, and so on */
const outline=(half,depth,bev)=>{const sh=new T.Shape(),R=half.map(p=>new T.Vector2(p[0],p[1])),L=half.slice().reverse().map(p=>new T.Vector2(-p[0],p[1]));
  sh.moveTo(0,R[0].y);sh.splineThru(R.slice(1));sh.splineThru(L.slice(0).concat([new T.Vector2(0,R[R.length-1].y)]).filter((v,i,a)=>true));sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:true,bevelThickness:bev||.006,bevelSize:bev||.006,bevelSegments:2,curveSegments:14});g.translate(0,0,-depth/2);return g;};
const lamp=(g,c,x,y,z,r)=>{const m=new T.Mesh(new T.SphereGeometry(r||.012,8,6),glow(c));m.position.set(x,y,z);g.add(m);return m;};
/* a hanging/standing label painted on a canvas */
const label=(w,h,draw)=>{const c=canvas(w,h),g=c.getContext('2d');draw(g,w,h);return c;};

/* ===== MUSIC ===== */
function guitarStand(g){/* A-frame stand with a cradle */
  const m=mat('#26272c',.6,.3);
  for(const a of[0,2.094,4.188]){const x=Math.sin(a)*.17,z=Math.cos(a)*.17;cyr(g,.012,.012,.42,'#26272c',x/2,.2,z/2,Math.cos(a)*.42,0,-Math.sin(a)*.42,{mat:m});}
  cy(g,.014,.014,.5,'#26272c',0,.45,0,{mat:m});bx(g,.2,.03,.1,'#26272c',0,.62,.02,{mat:m});
  bx(g,.04,.12,.03,'#3a2a22',-.09,.7,.05);bx(g,.04,.12,.03,'#3a2a22',.09,.7,.05);
}
function strings(g,x0,y0,y1,z,n){for(let i=0;i<n;i++)bx(g,.0035,y1-y0,.004,'#d9dde2',x0+i*.0075-(n-1)*.00375,(y0+y1)/2,z,{cast:false,m:.5,r:.3});}
function acoustic(g,col){col=col||'#c98a3b';
  guitarStand(g);const G=new T.Group();G.position.set(0,.28,.04);G.rotation.x=-.07;g.add(G);
  const top=mat(col,.45),rim=mat('#6e3f18',.6),neck=mat('#5b3a22',.55),fb=mat('#241a14',.5);
  /* body: figure-eight outline, soundboard on the front, darker sides */
  const ob=outline([[.001,0],[.09,.004],[.17,.05],[.19,.14],[.165,.23],[.12,.29],[.108,.34],[.135,.4],[.145,.47],[.115,.54],[.06,.575],[.001,.58]],.09,.008);
  put(G,new T.Mesh(ob,[mat(col,.4),mat('#6e3f18',.6)]),0,.0,0);
  tor(G,.052,.007,'#3a2410',0,.34,.0585,0,0,0);put(G,new T.Mesh(new T.CircleGeometry(.05,24),mat('#120d0a',.95)),0,.34,.0575);
  bx(G,.2,.1,.004,'#e8e2d2',.0,.2,.0595,{mat:new T.MeshStandardMaterial({color:'#3a2410',roughness:.4,transparent:true,opacity:0})});
  bx(G,.18,.04,.01,'#2a1d14',0,.1,.063);bx(G,.12,.006,.012,'#eee',0,.1,.069);
  /* neck, fretboard, frets, headstock, tuners */
  bx(G,.046,.62,.026,'#5b3a22',0,.73,.0);bx(G,.042,.6,.008,'#241a14',0,.74,.016,{mat:fb});
  for(let i=0;i<12;i++){const y=.5+i*.045-i*i*.0008;bx(G,.044,.003,.01,'#cfcfcf',0,y,.021,{cast:false,m:.6,r:.3});}
  bx(G,.062,.15,.024,'#2a1d14',0,1.115,-.002);
  for(let i=0;i<3;i++){cyr(G,.008,.008,.035,'#c8c8c8',-.045,1.09+i*.04,-.002,0,0,Math.PI/2);cyr(G,.008,.008,.035,'#c8c8c8',.045,1.09+i*.04,-.002,0,0,Math.PI/2);}
  strings(G,0,.1,1.045,.03,6);
}
function electric(g,col){col=col||'#c4202f';guitarStand(g);const G=new T.Group();G.position.set(0,.3,.04);G.rotation.x=-.07;g.add(G);
  const body=mat(col,.3,.1),pg=mat('#f4f1e8',.4),neck=mat('#d9b676',.5);
  /* double cutaway body with horns */
  const eb=outline([[.001,0],[.11,.008],[.17,.07],[.175,.16],[.14,.25],[.12,.31],[.145,.37],[.16,.44],[.13,.5],[.1,.56],[.072,.55],[.066,.5],[.05,.46],[.001,.455]],.045,.006);
  put(G,new T.Mesh(eb,body),0,0,0);
  put(G,new T.Mesh(new T.ShapeGeometry(new T.Shape(eb.parameters.shapes.getPoints?eb.parameters.shapes.getPoints(20):eb.parameters.shapes.extractPoints(20).shape)),mat('#f4f1e8',.4)),0,0,.0235);
  G.children[G.children.length-1].visible=false;
  bx(G,.2,.13,.004,'#f4f1e8',0,.13,.0275,{mat:pg});
  for(const y of[.2,.3])bx(G,.1,.026,.012,'#15151a',0,y,.034);
  for(const y of[.2,.3])for(const x of[-.03,0,.03])cyr(G,.004,.004,.014,'#c8c8c8',x,y,.04,Math.PI/2,0,0,{seg:8});
  bx(G,.1,.014,.014,'#c8c8c8',0,.1,.034,{m:.6,r:.3});bx(G,.07,.02,.012,'#c8c8c8',0,.4,.03,{m:.6,r:.3});
  for(const [x,y] of[[.09,.06],[.115,.1],[.09,.14]])cyr(G,.014,.014,.02,'#15151a',x,y,.034,Math.PI/2,0,0);
  cyr(G,.01,.01,.02,'#c8c8c8',-.12,.04,.03,Math.PI/2,0,0);
  bx(G,.044,.64,.024,'#d9b676',0,.77,0,{mat:neck});bx(G,.04,.62,.006,'#4a2e1a',0,.78,.014);
  for(let i=0;i<14;i++){const y=.5+i*.04-i*i*.0006;bx(G,.042,.003,.008,'#d0d0d0',0,y,.02,{cast:false,m:.6,r:.3});}
  bx(G,.055,.13,.022,'#d9b676',0,1.13,-.002,{mat:neck});for(let i=0;i<6;i++)cyr(G,.007,.007,.03,'#cfcfcf',i<3?-.04:.04,1.1+(i%3)*.035,-.002,0,0,Math.PI/2);
  strings(G,0,.1,1.08,.019,6);
}
function drums(g,col){col=col||'#b8202a';const shell=mat(col,.35,.1),hd=mat('#f3efe4',.6),cr=chrome(),gold=mat('#d4a83a',.35,.7);
  const drum=(r,len,x,y,z,rx,ry,rz,opts)=>{const D=new T.Group();D.position.set(x,y,z);D.rotation.set(rx||0,ry||0,rz||0);g.add(D);
    put(D,new T.Mesh(new T.CylinderGeometry(r,r,len,32,1,true),new T.MeshStandardMaterial({color:col,roughness:.35,metalness:.1,side:T.DoubleSide})),0,0,0);
    for(const s of[-1,1]){put(D,new T.Mesh(new T.CylinderGeometry(r*1.01,r*1.01,.012,32),cr),0,s*len/2,0);put(D,new T.Mesh(new T.CylinderGeometry(r*.97,r*.97,.006,32),hd),0,s*(len/2+.004),0);
      const lugs=Math.max(5,Math.round(r*28));for(let i=0;i<lugs;i++){const a=i/lugs*6.283;put(D,new T.Mesh(new T.BoxGeometry(.012,.03,.012),cr),Math.cos(a)*r*1.04,s*(len/2-.03),Math.sin(a)*r*1.04);}}
    return D;};
  /* bass drum faces the front (+z) */
  drum(.28,.4,0,.32,.05,Math.PI/2,0,0);
  const logo=new T.Mesh(new T.CircleGeometry(.14,24),mat('#15151a',.7));put(g,logo,0,.32,.25);
  tor(g,.145,.012,'#d4a83a',0,.32,.252,0,0,0);
  for(const s of[-1,1]){cyr(g,.01,.01,.14,CH,s*.2,.1,.2,0,0,s*.4,{mat:cr});bx(g,.05,.02,.1,DK,s*.28,.012,.2);}
  /* rack toms */
  drum(.13,.2,-.16,.78,-.05,.22,0,.12);drum(.15,.22,.16,.78,-.05,.22,0,-.12);
  cy(g,.012,.012,.3,CH,0,.66,-.08,{mat:cr});
  /* floor tom with legs */
  drum(.2,.34,.46,.5,-.18,0,0,0);for(const a of[.6,2.7,4.8]){cy(g,.008,.008,.34,CH,.46+Math.cos(a)*.2,.17,-.18+Math.sin(a)*.2,{mat:cr});}
  /* snare and stand */
  drum(.17,.15,-.5,.62,.1,0,0,0);for(const a of[0,2.094,4.188])cyr(g,.007,.007,.4,CH,-.5+Math.sin(a)*.1,.3,.1+Math.cos(a)*.1,Math.cos(a)*.3,0,-Math.sin(a)*.3,{mat:cr});
  /* hi-hat */
  cy(g,.008,.008,.8,CH,-.72,.42,-.12,{mat:cr});for(const y of[.82,.845])cy(g,.14,.14,.006,'#d4a83a',-.72,y,-.12,{mat:gold});cy(g,.015,.015,.012,CH,-.72,.86,-.12,{mat:cr});
  for(const a of[0,2.094,4.188])cyr(g,.006,.006,.3,CH,-.72+Math.sin(a)*.11,.06,-.12+Math.cos(a)*.11,Math.cos(a)*.5,0,-Math.sin(a)*.5,{mat:cr});
  /* crash cymbals on tall stands */
  for(const [x,z,h,r] of[[-.3,-.3,1.15,.2],[.62,-.35,1.0,.22]]){cy(g,.007,.007,h,CH,x,h/2,z,{mat:cr});cy(g,r,r*.96,.008,'#d4a83a',x,h+.01,z,{mat:gold}).rotation.z=.12;cy(g,.025,.012,.02,'#b8892a',x,h+.02,z,{mat:gold});}
  /* stool */
  const sx=.1,sz=.72;cy(g,.17,.17,.07,'#26272c',sx,.5,sz,{r:.6});cy(g,.15,.15,.03,'#3a3b42',sx,.545,sz);cy(g,.014,.014,.4,CH,sx,.28,sz,{mat:cr});
  for(const a of[0,2.094,4.188])cyr(g,.008,.008,.3,CH,sx+Math.sin(a)*.12,.08,sz+Math.cos(a)*.12,Math.cos(a)*.7,0,-Math.sin(a)*.7,{mat:cr});
}
function keyboardPiano(g,col){
  /* stage keyboard on an X stand */
  const body=mat('#1c1d22',.5,.1),metal=mat('#3a3b42',.4,.5);
  for(const s of[-1,1]){cyr(g,.014,.014,.9,CH,s*.0,.42,0,0,0,s*.45,{mat:metal});}
  bx(g,1.18,.07,.3,'#16171b',0,.82,0,{mat:body});
  bx(g,1.18,.03,.12,'#25262c',0,.875,-.09);
  for(const x of[-.5,-.4,-.3,.3,.4,.5])cy(g,.014,.014,.02,'#9aa0aa',x,.9,-.1,{seg:10});for(let i=0;i<4;i++)bx(g,.04,.006,.012,'#7ee7ff',.12+i*.08-.2,.893,-.13,{mat:glow('#5ad7ff')});
  bx(g,.12,.01,.05,'#101216',-.06,.895,-.09,{mat:glow('#1b6f8e')});
  const nW=29,kw=1.1/nW;
  for(let i=0;i<nW;i++)bx(g,kw*.92,.022,.2,'#f6f3ea',-.55+kw*(i+.5),.848,.045,{r:.5});
  const bk=[1,1,0,1,1,1,0];for(let i=0;i<nW-1;i++){if(bk[i%7])bx(g,kw*.55,.026,.12,'#15161a',-.55+kw*(i+1),.865,.0,{r:.5});}
  for(const s of[-1,1])bx(g,.03,.07,.3,'#101216',s*.6,.82,0);
  /* sustain pedal on a cable */
  bx(g,.1,.03,.2,'#15161a',.45,.015,.45);cyr(g,.004,.004,.55,'#111',.3,.04,.2,0,0,0);
}
function micStand(g){const m=mat('#222328',.5,.3),cr=chrome();
  cy(g,.19,.21,.03,'#222328',0,.015,0,{mat:m});cy(g,.012,.012,1.3,CH,0,.68,0,{mat:cr});
  cyr(g,.01,.01,.5,CH,.2,1.36,0,0,0,Math.PI/2-.22,{mat:cr});
  /* condenser mic in a shock mount, pop filter */
  const mx=.43;cyr(g,.03,.03,.2,'#2b2c31',mx,1.3,.0,0,0,.05,{mat:mat('#2b2c31',.35,.5)});
  const grille=new T.Mesh(new T.SphereGeometry(.032,16,12),mat('#b9bec6',.4,.6));put(g,grille,mx+.005,1.405,0);
  tor(g,.045,.004,'#15151a',mx,1.3,0,Math.PI/2,0,0);tor(g,.045,.004,'#15151a',mx,1.36,0,Math.PI/2,0,0);
  tor(g,.085,.006,'#15151a',mx,1.32,.12,0,0,0);put(g,new T.Mesh(new T.CircleGeometry(.082,24),new T.MeshStandardMaterial({color:'#111',transparent:true,opacity:.35,side:T.DoubleSide})),mx,1.32,.12);
  cyr(g,.006,.006,.3,'#222',mx,1.32,.06,Math.PI/2,0,0);
  const cable=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.43,1.28,0),new T.Vector3(.2,1.3,0),new T.Vector3(0,.9,0),new T.Vector3(.05,.1,.05),new T.Vector3(.3,.01,.25)]),20,.004,6),mat('#111',.8));put(g,cable,0,0,0);
}
function guitarAmp(g,col){col=col||'#1e1f24';const tolex=mat(col,.85),grille=tex(label(64,64,(c,w,h)=>{c.fillStyle='#8a7a5a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;for(let i=0;i<w;i+=3){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}}));grille.repeat.set(6,5);grille.wrapS=grille.wrapT=T.RepeatWrapping;
  bx(g,.62,.5,.28,col,0,.25,0,{mat:tolex});
  const gm=new T.Mesh(new T.PlaneGeometry(.54,.28),new T.MeshStandardMaterial({map:grille,roughness:.95}));put(g,gm,0,.19,.142);
  bx(g,.6,.09,.01,'#c8c8c8',0,.44,.143,{m:.6,r:.35});for(let i=0;i<7;i++)cy(g,.014,.014,.025,'#14141a',-.22+i*.075,.44,.158,{seg:12}).rotation.x=Math.PI/2;
  for(let i=0;i<7;i++)bx(g,.004,.012,.004,'#fff',-.22+i*.075,.455,.172);lamp(g,'#ff3b30',.26,.44,.16,.008);
  for(const [x,y] of[[-.3,.01],[.3,.01]])bx(g,.04,.03,.04,'#222',x,y,.12);
  for(const [x,z] of[[-.3,.13],[.3,.13],[-.3,-.13],[.3,-.13]])bx(g,.03,.03,.03,'#c8c8c8',x,.5,z,{m:.6,r:.3});
  bx(g,.12,.02,.02,'#222',0,.51,0);
}
/* ===== SPORTS ===== */
function trophy(g,x,y,z,s,col){const gold=mat(col||'#e3b230',.25,.8);const prof=[[.001,0],[.05,0],[.05,.02],[.025,.03],[.012,.08],[.02,.1],[.04,.13],[.06,.19],[.07,.26],[.05,.28],[.04,.26]];
  const m=lathe(g,prof.map(p=>[p[0]*s,p[1]*s]),col||'#e3b230',x,y,z,{mat:new T.MeshStandardMaterial({color:col||'#e3b230',roughness:.25,metalness:.8,side:T.DoubleSide})});
  for(const sd of[-1,1])tor(g,.035*s,.006*s,col||'#e3b230',x+sd*.07*s,y+.2*s,z,0,0,sd>0?-Math.PI/2:Math.PI/2,Math.PI,{mat:gold,seg:14});
  bx(g,.12*s,.03*s,.12*s,'#1c1d22',x,y-.0,z,{});m.position.y+=.03*s;bx(g,.1*s,.012*s,.1*s,'#d4a83a',x,y+.0,z+0,{mat:gold});
}
function trophyShelf(g,col){col=col||'#7a4b26';const wood=mat(col,.55),glass=new T.MeshStandardMaterial({color:'#bfe3f2',roughness:.1,transparent:true,opacity:.22});
  bx(g,.9,.04,.32,col,0,.02,0,{mat:wood});bx(g,.04,1.3,.32,col,-.43,.65,0,{mat:wood});bx(g,.04,1.3,.32,col,.43,.65,0,{mat:wood});bx(g,.9,.05,.34,col,0,1.3,0,{mat:wood});
  bx(g,.84,1.2,.02,'#2a1c12',0,.64,-.15);for(const y of[.3,.6,.9])bx(g,.82,.02,.3,col,0,y,0,{mat:wood});
  bx(g,.82,1.2,.012,'#bfe3f2',0,.64,.158,{mat:glass,cast:false});
  trophy(g,-.2,.32,0,1.3,'#e3b230');trophy(g,.15,.32,0,1.0,'#c9ccd1');trophy(g,.0,.62,0,.9,'#cd7f32');trophy(g,-.25,.62,0,1.0,'#e3b230');trophy(g,.25,.62,0,.9,'#e3b230');
  /* medals on the top shelf */
  for(let i=0;i<4;i++){bx(g,.012,.12,.004,['#d62828','#1d4ed8','#e3b230','#2f9e44'][i],-.25+i*.15,.99,.0);cy(g,.032,.032,.008,['#e3b230','#c9ccd1','#cd7f32','#e3b230'][i],-.25+i*.15,.91,.0,{r:.3,m:.8}).rotation.x=Math.PI/2;}
  const ball=new T.Mesh(new T.SphereGeometry(.07,16,12),mat('#fff',.5));put(g,ball,.25,1.0+.0,0);
}
function dumbbellRack(g){const m=mat('#2a2b30',.4,.6),cr=chrome();
  for(const x of[-.52,.52]){bx(g,.05,.74,.05,'#2a2b30',x,.37,.14,{mat:m});bx(g,.05,.74,.05,'#2a2b30',x,.37,-.14,{mat:m});bx(g,.05,.04,.4,'#2a2b30',x,.02,0,{mat:m});}
  for(const y of[.3,.62]){bx(g,1.12,.03,.32,'#3a3b42',0,y,0,{mat:m});bx(g,1.12,.05,.02,'#3a3b42',0,y+.04,.15,{mat:m});}
  const rr=[.045,.052,.06,.068,.076,.084];
  for(let t=0;t<2;t++)for(let i=0;i<6;i++){const x=-.45+i*.18,y=(t?.62:.3)+.015,r=rr[i]+(t?.012:0);const cyc=y+r;
    cyr(g,.014,.014,.24,CH,x,cyc,0,Math.PI/2,0,0,{mat:cr});
    for(const s2 of[-1,1]){cyr(g,r,r,.075,'#1c1d22',x,cyc,s2*.095,Math.PI/2,0,0,{seg:6,r:.4,m:.45});cyr(g,r*.55,r*.55,.082,'#9aa0aa',x,cyc,s2*.095,Math.PI/2,0,0,{seg:6,r:.3,m:.8});}
    bx(g,.03,.02,.004,'#fff',x,cyc+r*.3,.134);}
}
function boxingBag(g,col){col=col||'#c4202f';const rd=mat(col,.55),ch=chrome();
  bx(g,.8,.04,.8,'#1c1d22',0,.02,0);cyr(g,.04,.04,.1,'#1c1d22',0,.1,0,0,0,0);
  bx(g,.07,1.9,.07,'#2a2b30',0,.97,-.3);bxr(g,.06,.06,.8,'#2a2b30',0,1.92,-.0);bxr(g,.05,.05,.3,'#2a2b30',0,1.65,-.2,.7,0,0);
  for(const x of[-.14,.14])bx(g,.01,.34,.01,CH,x,1.7,.0,{mat:ch});
  cy(g,.18,.18,.75,col,0,1.0,.2,{mat:rd,seg:28});cy(g,.19,.19,.04,'#1c1d22',0,1.4,.2);cy(g,.19,.19,.04,'#1c1d22',0,.62,.2);
  tor(g,.18,.012,'#f4f1e8',0,1.05,.2,Math.PI/2,0,0);tor(g,.18,.012,'#f4f1e8',0,.95,.2,Math.PI/2,0,0);
  for(const a of[0,1.57,3.14,4.71])bx(g,.008,.34,.008,CH,Math.sin(a)*.12,1.58,.2+Math.cos(a)*.12,{mat:ch});
  cy(g,.012,.012,.2,CH,0,1.5,.2,{mat:ch});
}
/* ===== FOOTBALL ===== */
function ballTex(kind){return label(256,128,(c,w,h)=>{
  if(kind==='foot'){c.fillStyle='#f7f5ef';c.fillRect(0,0,w,h);c.fillStyle='#17181c';
    const pent=(x,y,r)=>{c.beginPath();for(let i=0;i<5;i++){const a=i/5*6.283-1.57;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();c.fill();};
    for(let i=0;i<5;i++)pent(w*(i/5+.1),h*.5,15);for(let i=0;i<5;i++)pent(w*(i/5),h*.12,11);for(let i=0;i<5;i++)pent(w*(i/5+.1),h*.9,11);pent(10,h*.5,13);
    c.strokeStyle='#9a9a96';c.lineWidth=1.5;for(let i=0;i<10;i++){const x=w*(i/10);c.beginPath();c.moveTo(x,h*.2);c.lineTo(x+14,h*.4);c.stroke();c.beginPath();c.moveTo(x,h*.8);c.lineTo(x+14,h*.6);c.stroke();}
  }else{c.fillStyle='#e0702a';c.fillRect(0,0,w,h);c.strokeStyle='#17181c';c.lineWidth=3;
    c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();for(const x of[0,w/2,w]){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
    for(const x of[w*.25,w*.75]){c.beginPath();c.arc(x,h*.5,h*.5,-1.2,1.2);c.stroke();c.beginPath();c.arc(x+(x<w/2?-w*.0:0),h*.5,h*.5,Math.PI-1.2,Math.PI+1.2);c.stroke();}}
});}
function football(g,col){const m=tmat(ballTex('foot'),{roughness:.55});const b=new T.Mesh(new T.SphereGeometry(.11,32,22),m);put(g,b,0,.11,0,0,.6,0);}
function basketball(g,col){const m=tmat(ballTex('bask'),{roughness:.85});put(g,new T.Mesh(new T.SphereGeometry(.12,32,22),m),0,.12,0,0,.6,0);}
function goal(g){const wh=mat('#f6f6f2',.4),netT=tex(label(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;for(let i=0;i<=w;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}}));
  const net=(w,h,x,y,z,rx,ry)=>{const t=netT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w*8,h*8);const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3,side:T.DoubleSide}));put(g,m,x,y,z,rx||0,ry||0,0);m.castShadow=false;};
  const W=1.7,H=1.05,D=.65;
  cy(g,.03,.03,H,'#f6f6f2',-W/2,H/2,.2,{mat:wh});cy(g,.03,.03,H,'#f6f6f2',W/2,H/2,.2,{mat:wh});cyr(g,.03,.03,W,'#f6f6f2',0,H,.2,0,0,Math.PI/2,{mat:wh});
  for(const s of[-1,1]){cyr(g,.022,.022,D+.05,'#f6f6f2',s*W/2,.03,.2-D/2,Math.PI/2,0,0,{mat:wh});cyr(g,.022,.022,Math.hypot(D,.6),'#f6f6f2',s*W/2,.6,.2-D/2-.0,Math.atan2(D,.6)*-1+0,0,0,{mat:wh}).rotation.x=Math.atan2(.6,D)*-1+Math.PI/2*0;}
  cyr(g,.02,.02,W,'#f6f6f2',0,.62,.2-D,0,0,Math.PI/2,{mat:wh});
  net(W,.62,0,.31,.2-D,0,0);net(D,H*.9,-W/2,.5,.2-D/2,0,Math.PI/2);net(D,H*.9,W/2,.5,.2-D/2,0,Math.PI/2);
  const top=new T.Mesh(new T.PlaneGeometry(W,Math.hypot(D,.45)),new T.MeshBasicMaterial({map:netT,transparent:true,alphaTest:.3,side:T.DoubleSide}));put(g,top,0,.82,.2-D/2,-1.1,0,0);top.castShadow=false;
  cyr(g,.014,.014,W,'#cfcfcf',0,.01,.2,0,0,Math.PI/2);
}
function jerseyStand(g,col,th,pr){col=col||'#2f9e44';pr=pr||{};const jNum=String(pr.jnum!=null&&pr.jnum!==''?pr.jnum:'10').slice(0,3),jTxt=String(pr.jtxt!=null&&pr.jtxt!==''?pr.jtxt:'OPENWALLS').slice(0,12).toUpperCase();const stand=mat('#7a5230',.6);
  bx(g,.34,.03,.28,'#7a5230',0,.015,0,{mat:stand});cy(g,.02,.02,1.3,'#7a5230',0,.68,0,{mat:stand});
  bx(g,.5,.02,.02,'#7a5230',0,1.3,0,{mat:stand});
  const front=tex(label(128,160,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.9)';c.fillRect(0,0,w,18);c.fillRect(0,h-14,w,14);
    c.fillStyle='#fff';c.font='bold 72px sans-serif';c.textAlign='center';c.fillText(jNum,w/2,h*.62);c.font='bold '+(jTxt.length>8?12:16)+'px sans-serif';c.fillText(jTxt,w/2,h*.28);}));
  const body=new T.Mesh(new T.BoxGeometry(.46,.62,.03),[mat(col,.8),mat(col,.8),mat(col,.8),mat(col,.8),new T.MeshStandardMaterial({map:front,roughness:.8}),mat(col,.8)]);put(g,body,0,.95,0);
  for(const s of[-1,1]){bxr(g,.22,.16,.03,col,s*.31,1.17,0,0,0,s*-.5,{mat:mat(col,.8)});bx(g,.2,.03,.032,'#fff',s*.34,1.115,0,{rot:0});}
  bx(g,.16,.03,.034,'#16171b',0,1.28,.0);
  bx(g,.46,.03,.034,'#ffffff',0,.66,0);
}
/* ===== BASKETBALL ===== */
function hoop(g){const base=mat('#1c1d22',.6),pole=mat('#c9ccd1',.35,.5);
  bx(g,.7,.18,.6,'#1c1d22',0,.09,0,{mat:base});for(const s of[-1,1])cy(g,.05,.05,.06,'#111',s*.25,.03,.34,{}).rotation.z=Math.PI/2;
  cy(g,.05,.05,2.0,'#c9ccd1',0,1.1,-.12,{mat:pole});bxr(g,.06,.06,.5,'#c9ccd1',0,2.07,.08,0,0,0,{mat:pole});
  bx(g,.95,.6,.04,'#fafafa',0,2.12,.34,{r:.2});
  const frame=new T.Mesh(new T.BoxGeometry(.95,.6,.045),new T.MeshStandardMaterial({color:'#e8f2f6',transparent:true,opacity:.55,roughness:.1}));put(g,frame,0,2.12,.34);
  bx(g,.4,.3,.05,'#c4202f',0,2.0,.355,{});bx(g,.36,.26,.056,'#e8f2f6',0,2.0,.356,{mat:new T.MeshStandardMaterial({color:'#e8f2f6',transparent:true,opacity:.55})});
  tor(g,.23,.012,'#ff5a1f',0,1.95,.58,Math.PI/2,0,0,Math.PI*2,{r:.4});bx(g,.06,.02,.12,'#ff5a1f',0,1.95,.4);
  const netT=tex(label(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=3;for(let i=-w;i<w*2;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+h,h);c.stroke();c.beginPath();c.moveTo(i+h,0);c.lineTo(i,h);c.stroke();}}));netT.wrapS=netT.wrapT=T.RepeatWrapping;netT.repeat.set(4,1);
  const net=new T.Mesh(new T.CylinderGeometry(.225,.13,.4,18,1,true),new T.MeshBasicMaterial({map:netT,transparent:true,alphaTest:.3,side:T.DoubleSide}));put(g,net,0,1.75,.58);net.castShadow=false;
}
/* ===== MOVIES ===== */
function directorChair(g,col){col=col||'#c4202f';const wood=mat('#8a5a34',.6),cv=mat(col,.9);
  for(const s of[-1,1]){bx(g,.04,.04,.46,'#8a5a34',s*.27,.45,0,{mat:wood});for(const z of[-.2,.2]){bxr(g,.035,.5,.035,'#8a5a34',s*.27,.22,z,0,0,0,{mat:wood});}bx(g,.04,.04,.04,'#8a5a34',s*.27,.72,-.22,{mat:wood});bxr(g,.035,.5,.035,'#8a5a34',s*.27,.5,-.22,0,0,0,{mat:wood});}
  bx(g,.54,.03,.04,'#8a5a34',0,.72,-.22,{mat:wood});
  bx(g,.54,.03,.4,col,0,.47,.0,{mat:cv});bxr(g,.5,.2,.02,col,0,.82,-.22,-.08,0,0,{mat:cv});
  const word=tex(label(160,48,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('DIRECTOR',w/2,32);}));
  put(g,new T.Mesh(new T.PlaneGeometry(.46,.14),new T.MeshStandardMaterial({map:word,roughness:.9})),0,.86,-.208,-.08,Math.PI,0);
  for(const [x,z] of[[-.27,.2],[.27,.2],[-.27,-.2],[.27,-.2]])bx(g,.045,.02,.045,'#8a5a34',x,.01,z,{mat:wood});
  bxr(g,.5,.03,.03,'#8a5a34',0,.23,.2,0,0,0,{mat:wood});bxr(g,.03,.03,.4,'#8a5a34',-.27,.23,0,0,0,0,{mat:wood});bxr(g,.03,.03,.4,'#8a5a34',.27,.23,0,0,0,0,{mat:wood});
}
function popcorn(g){const red=mat('#c4202f',.4),cr=chrome(),yel=mat('#ffd23f',.6);
  bx(g,.6,.7,.44,'#c4202f',0,.4,0,{mat:red});bx(g,.64,.05,.48,'#f4f1ea',0,.06,0);bx(g,.64,.04,.48,'#f4f1ea',0,.745,0);
  for(const [x,z] of[[-.26,.18],[.26,.18],[-.26,-.18],[.26,-.18]]){cy(g,.03,.03,.06,'#222',x,.03,z,{seg:12}).rotation.z=Math.PI/2;}
  const door=tex(label(128,128,(c,w,h)=>{c.fillStyle='#8a1620';c.fillRect(0,0,w,h);c.fillStyle='#ffd23f';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('FRESH',w/2,48);c.fillText('HOT',w/2,78);c.fillStyle='#fff';for(let i=0;i<9;i++)c.fillRect(8+i*14,100,8,14);}));
  put(g,new T.Mesh(new T.PlaneGeometry(.5,.4),new T.MeshStandardMaterial({map:door,roughness:.6})),0,.4,.222);
  /* glass cabinet with popcorn */
  const gl=new T.MeshStandardMaterial({color:'#dff1f7',transparent:true,opacity:.3,roughness:.05});
  bx(g,.6,.55,.44,'#fff',0,1.0,0,{mat:gl,cast:false});
  for(const [x,z] of[[-.29,.2],[.29,.2],[-.29,-.2],[.29,-.2]])bx(g,.025,.58,.025,'#c9ccd1',x,1.0,z,{mat:cr});
  const r=rnd(3);for(let i=0;i<46;i++){const m=new T.Mesh(new T.IcosahedronGeometry(.032+r()*.016,0),mat(r()>.3?'#fff3c2':'#f6d97a',.9));put(g,m,(r()-.5)*.46,.76+r()*.18+(i%3)*.02,(r()-.5)*.32,r()*3,r()*3,0);}
  bx(g,.62,.04,.46,'#c4202f',0,1.29,0,{mat:red});
  const roof=new T.Mesh(new T.CylinderGeometry(.25,.25,.64,28,1,false,0,Math.PI),new T.MeshStandardMaterial({color:'#c4202f',roughness:.4,side:T.DoubleSide}));put(g,roof,0,1.31,0,0,0,Math.PI/2);
  for(const s2 of[-1,1])put(g,new T.Mesh(new T.CircleGeometry(.25,28,0,Math.PI),new T.MeshStandardMaterial({color:'#c4202f',roughness:.4,side:T.DoubleSide})),s2*.32,1.31,0,0,Math.PI/2,Math.PI/2);
  cy(g,.012,.012,.1,CH,0,1.58,0,{mat:chrome()});put(g,new T.Mesh(new T.SphereGeometry(.03,10,8),mat('#ffd23f',.4)),0,1.62,0);
  const sign=tex(label(256,64,(c,w,h)=>{c.fillStyle='#ffd23f';c.fillRect(0,0,w,h);c.fillStyle='#c4202f';c.font='bold 40px sans-serif';c.textAlign='center';c.fillText('POPCORN',w/2,46);}));
  put(g,new T.Mesh(new T.PlaneGeometry(.52,.11),new T.MeshStandardMaterial({map:sign,emissive:'#ffd23f',emissiveMap:sign,emissiveIntensity:.35})),0,1.1,.223);
  bx(g,.16,.12,.14,'#f4f1ea',.14,.77,.2,{}); bx(g,.14,.1,.03,'#c4202f',.14,.77,.265,{});
  const tub=lathe(g,[[.001,0],[.05,0],[.07,.12],[.073,.13]],'#ffffff',-.14,.745,.2,{});tub.scale.set(1,1,1);
  for(let i=0;i<9;i++)put(g,new T.Mesh(new T.IcosahedronGeometry(.026,0),mat('#fff3c2',.9)),-.14+(rnd(i+9)()-.5)*.08,.88+(i%3)*.01,.2+(rnd(i+4)()-.5)*.06);
}
function projector(g,col){const m=mat('#2a2b30',.5,.3);
  for(const [x,z] of[[-.12,.08],[.12,.08],[0,-.1]])cyr(g,.01,.01,.2,'#2a2b30',x,.06,z,0,0,0,{mat:m});
  bx(g,.3,.12,.2,'#3a3b42',0,.2,0,{mat:m});bx(g,.1,.08,.1,'#26272c',-.08,.28,-.0);
  for(const [x,y] of[[-.1,.36],[.06,.36]]){const rl=cy(g,.09,.09,.02,'#d9d9d9',x,y,-.03,{r:.3,m:.7,seg:28});rl.rotation.x=Math.PI/2;const hub=cy(g,.025,.025,.03,'#555',x,y,-.03);hub.rotation.x=Math.PI/2;
    for(let i=0;i<5;i++){const a=i/5*6.283;const h=cy(g,.012,.012,.03,'#222',x+Math.cos(a)*.05,y+Math.sin(a)*.05,-.03);h.rotation.x=Math.PI/2;}}
  const lens=cy(g,.045,.04,.14,'#15151a',0,.2,.15,{r:.3,m:.4});lens.rotation.x=Math.PI/2;const glass=cy(g,.035,.035,.004,'#9ad7ff',0,.2,.222,{r:.1,m:.8});glass.rotation.x=Math.PI/2;
  tor(g,.05,.008,'#c9ccd1',0,.2,.15,0,0,0);
  const film=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.1,.28,-.03),new T.Vector3(-.0,.22,.03),new T.Vector3(.06,.28,-.03)]),12,.004,4),mat('#111',.8));g.add(film);
  lamp(g,'#ffd23f',.12,.25,.101,.014);
}
function clapper(g,col){const board=tex(label(128,96,(c,w,h)=>{c.fillStyle='#17181c';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=2;c.font='12px sans-serif';c.fillStyle='#fff';
  const rows=['ROLL','SCENE','TAKE'];c.strokeRect(4,4,w-8,h-8);for(let i=0;i<3;i++){c.beginPath();c.moveTo(4,h*(i+1)/4+6);c.lineTo(w-4,h*(i+1)/4+6);c.stroke();c.fillText(rows[i],10,h*(i+1)/4);}c.beginPath();c.moveTo(w/2,26);c.lineTo(w/2,h-4);c.stroke();}));
  const bm=new T.MeshStandardMaterial({map:board,roughness:.6});
  const stripes=tex(label(128,24,(c,w,h)=>{c.fillStyle='#17181c';c.fillRect(0,0,w,h);c.fillStyle='#fff';for(let i=-2;i<10;i++){c.beginPath();c.moveTo(i*20,h);c.lineTo(i*20+10,h);c.lineTo(i*20+24,0);c.lineTo(i*20+14,0);c.closePath();c.fill();}}));
  const sm=new T.MeshStandardMaterial({map:stripes,roughness:.6});
  put(g,new T.Mesh(new T.BoxGeometry(.3,.2,.02),[mat('#17181c'),mat('#17181c'),mat('#17181c'),mat('#17181c'),bm,mat('#17181c')]),0,.1,0,-.12,0,0);
  put(g,new T.Mesh(new T.BoxGeometry(.3,.045,.02),[mat('#17181c'),mat('#17181c'),mat('#17181c'),mat('#17181c'),sm,mat('#17181c')]),-.0,.235,.02,-.12,0,-.0);
  const arm=new T.Mesh(new T.BoxGeometry(.3,.045,.02),[mat('#17181c'),mat('#17181c'),mat('#17181c'),mat('#17181c'),sm,mat('#17181c')]);put(g,arm,.0,.27,.05,-.6,0,0);
  bx(g,.34,.02,.14,'#3a3b42',0,.005,.0,{});
}

/* ===== ANIME ===== */
function figure(g,col){col=col||'#3d7bff';const skin=mat('#f4d9c2',.6),hair=mat(col,.55),cloth=mat('#f4f1ea',.7),skirt=mat('#2b2f55',.8);
  cy(g,.07,.075,.012,'#1c1d22',0,.006,0,{seg:24});cy(g,.06,.06,.006,'#d4a83a',0,.016,0,{seg:24,m:.6,r:.3});
  for(const s2 of[-1,1]){cy(g,.012,.014,.12,'#f4d9c2',s2*.022,.09,0,{mat:skin,seg:10});bx(g,.028,.024,.05,'#2b2f55',s2*.022,.03,.01,{});}
  cy(g,.032,.052,.07,'#2b2f55',0,.17,0,{mat:skirt,seg:20});cy(g,.032,.03,.07,'#f4f1ea',0,.225,0,{mat:cloth,seg:14});
  bx(g,.07,.012,.004,'#c4202f',0,.245,.03);
  for(const s2 of[-1,1]){cyr(g,.009,.009,.09,'#f4d9c2',s2*.045,.215,.0,0,0,s2*.25,{mat:skin,seg:8});}
  cy(g,.01,.011,.02,'#f4d9c2',0,.268,0,{mat:skin,seg:8});
  const head=new T.Mesh(new T.SphereGeometry(.05,22,16),skin);head.scale.set(1,1.02,.97);put(g,head,0,.315,0);
  const h1=new T.Mesh(new T.SphereGeometry(.056,22,14,0,6.283,0,1.75),hair);put(g,h1,0,.325,-.004);
  const eyeT=tex(label(64,32,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.ellipse(16,16,12,14,0,0,6.283);c.ellipse(48,16,12,14,0,0,6.283);c.fill();c.fillStyle='#3a6df0';c.beginPath();c.ellipse(16,17,9,12,0,0,6.283);c.ellipse(48,17,9,12,0,0,6.283);c.fill();c.fillStyle='#111';c.beginPath();c.ellipse(16,18,4,6,0,0,6.283);c.ellipse(48,18,4,6,0,0,6.283);c.fill();c.fillStyle='#fff';c.fillRect(11,10,5,5);c.fillRect(43,10,5,5);}));
  put(g,new T.Mesh(new T.PlaneGeometry(.075,.037),new T.MeshStandardMaterial({map:eyeT,transparent:true,roughness:.6})),0,.31,.0485);
  for(const [x,y,z,rz,l] of[[-.06,.31,-.02,.12,.1],[.06,.31,-.02,-.12,.1],[-.03,.37,.0,.5,.05],[.03,.37,.0,-.5,.05],[0,.375,.02,0,.05]])cyr(g,.004,.012,l,col,x,y-.03,z,0,0,rz,{mat:hair,seg:8});
  const tail1=new T.Mesh(new T.ConeGeometry(.022,.2,10),hair);put(g,tail1,-.07,.27,-.04,.1,0,.14);const tail2=new T.Mesh(new T.ConeGeometry(.022,.2,10),hair);put(g,tail2,.07,.27,-.04,.1,0,-.14);
}
function katana(g){const lac=mat('#14120f',.35,.2),wood=mat('#5a3a22',.55),steel=mat('#dfe4ea',.15,.9);
  bx(g,.52,.03,.13,'#5a3a22',0,.015,0,{mat:wood});bx(g,.04,.12,.04,'#5a3a22',-.17,.075,.0,{mat:wood});bx(g,.04,.12,.04,'#5a3a22',.17,.075,0,{mat:wood});
  bx(g,.04,.04,.03,'#7a4b26',-.17,.14,0,{mat:wood});bx(g,.04,.04,.03,'#7a4b26',.17,.14,0,{mat:wood});
  /* katana: scabbard, guard, handle with wrap, blade tip peeking */
  cyr(g,.012,.011,.52,'#14120f',.1,.185,0,0,0,Math.PI/2,{mat:lac,seg:10});
  cyr(g,.013,.013,.14,'#141414',-.26,.185,0,0,0,Math.PI/2,{seg:10});for(let i=0;i<6;i++)bx(g,.006,.03,.03,'#c4202f',-.31+i*.02,.185,0,{});
  cy(g,.032,.032,.006,'#d4a83a',-.19,.185,0,{r:.3,m:.8,seg:18}).rotation.z=Math.PI/2;
  cyr(g,.014,.014,.012,'#d4a83a',-.0,.185,0,0,0,Math.PI/2,{r:.3,m:.8});
  bxr(g,.025,.006,.003,'#dfe4ea',.35,.185,0,0,0,0,{mat:steel});
  /* short wakizashi on the lower tier */
  cyr(g,.01,.009,.34,'#14120f',.0,.12,.0,0,0,Math.PI/2,{mat:lac,seg:10});
}
function beanbag(g,col){col=col||'#e8742a';const m=new T.MeshStandardMaterial({color:col,roughness:.9});
  const b=new T.Mesh(new T.SphereGeometry(.42,28,20),m);b.scale.set(1,.72,1);put(g,b,0,.26,0);
  const t=new T.Mesh(new T.SphereGeometry(.34,24,16),m);t.scale.set(1,.6,1);put(g,t,.0,.47,-.14);
  const seam=new T.Mesh(new T.TorusGeometry(.4,.006,6,40),new T.MeshStandardMaterial({color:'#000'}));seam.rotation.x=Math.PI/2;put(g,seam,0,.19,0);seam.material=new T.MeshStandardMaterial({color:'#000',transparent:true,opacity:.18});
  const dent=new T.Mesh(new T.SphereGeometry(.2,16,10),new T.MeshStandardMaterial({color:col,roughness:.95}));dent.scale.set(1,.5,1);put(g,dent,0,.5,.12);
}
/* ===== GAMING ===== */
function arcade(g,col){col=col||'#7a3cff';const body=mat(col,.45),blk=mat('#15161b',.5);
  const side=tex(label(128,256,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,col);gr.addColorStop(1,'#1a0f3a');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.18)';for(let i=0;i<6;i++){c.beginPath();c.moveTo(0,40+i*36);c.lineTo(w,10+i*36);c.lineTo(w,24+i*36);c.lineTo(0,54+i*36);c.fill();}c.fillStyle='#ffd23f';c.beginPath();c.arc(w/2,h*.78,22,0,6.283);c.fill();c.fillStyle='#ff3d81';c.fillRect(w/2-4,h*.7,8,20);}));
  const sm=new T.MeshStandardMaterial({map:side,roughness:.5});
  for(const s2 of[-1,1]){const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(.8,0);sh.lineTo(.8,1.0);sh.lineTo(.68,1.14);sh.lineTo(.62,1.56);sh.lineTo(.7,1.86);sh.lineTo(.0,1.86);sh.closePath();
    const gm=new T.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false});const m=new T.Mesh(gm,[sm,body]);m.rotation.y=-Math.PI/2;m.position.set(s2>0?.36:-.30,0,-.4);m.castShadow=true;g.add(m);}
  bx(g,.68,1.2,.02,'#15161b',0,.7,-.38,{mat:blk});bx(g,.68,.04,.7,'#15161b',0,.02,0,{mat:blk});
  /* screen, bezel and the glowing marquee */
  const scr=tex(label(128,96,(c,w,h)=>{c.fillStyle='#08142e';c.fillRect(0,0,w,h);for(let i=0;i<5;i++)for(let j=0;j<3;j++){c.fillStyle=['#3ddc97','#ff3d81','#ffd23f'][(i+j)%3];c.fillRect(14+i*22,10+j*14,14,8);}c.fillStyle='#fff';c.fillRect(58,76,12,10);c.fillStyle='#ff5a3c';c.fillRect(60,68,8,6);}));
  bxr(g,.62,.46,.05,'#15161b',0,1.2,.3,-.28,0,0,{mat:blk});
  put(g,new T.Mesh(new T.PlaneGeometry(.54,.39),new T.MeshBasicMaterial({map:scr})),0,1.205,.329,-.28,0,0);
  const mq=tex(label(256,64,(c,w,h)=>{c.fillStyle='#ff3d81';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 38px sans-serif';c.textAlign='center';c.fillText('ARCADE',w/2,46);}));
  put(g,new T.Mesh(new T.PlaneGeometry(.68,.17),new T.MeshBasicMaterial({map:mq})),0,1.75,.23,.0,0,0);bx(g,.7,.02,.28,'#15161b',0,1.85,.1,{mat:blk});
  /* control panel with joystick and buttons */
  bxr(g,.68,.06,.3,'#2b2d36',0,.97,.34,.2,0,0,{mat:mat('#2b2d36',.5)});
  cyr(g,.008,.008,.07,CH,-.16,1.03,.34,.2,0,0,{mat:chrome()});put(g,new T.Mesh(new T.SphereGeometry(.026,14,10),mat('#d62828',.3)),-.16,1.075,.352);
  [['#ff3d81',-.02],['#ffd23f',.07],['#3ddc97',.16],['#3b82f6',.25]].forEach(([c,x],i)=>{cyr(g,.024,.024,.018,c,x,1.008+((i%2)*.012),.33-(i%2)*.04,.2,0,0,{mat:new T.MeshStandardMaterial({color:c,roughness:.3,emissive:c,emissiveIntensity:.25})});});
  bx(g,.18,.1,.01,'#c4202f',0,.5,.401,{});bx(g,.04,.006,.012,'#111',0,.5,.408,{});bx(g,.64,.03,.02,'#ffd23f',0,.28,.398,{});
}
/* ===== FASHION ===== */
function garment(g,x,y,z,col,kind,ry){const G=new T.Group();G.position.set(x,y,z);G.rotation.y=ry||0;g.add(G);const m=mat(col,.85);
  bx(G,.04,.02,.01,'#cfd4da',0,.03,0,{mat:chrome()});bxr(G,.2,.01,.012,'#9a6b3a',-.05,.0,0,0,0,.12,{});bxr(G,.2,.01,.012,'#9a6b3a',.05,.0,0,0,0,-.12,{});
  if(kind==='dress'){bx(G,.2,.22,.03,col,0,-.12,0,{mat:m});const sk=cy(G,.1,.18,.5,col,0,-.45,0,{mat:m,seg:16});sk.scale.z=.35;}
  else if(kind==='shirt'){bx(G,.32,.4,.03,col,0,-.2,0,{mat:m});bxr(G,.1,.22,.03,col,-.2,-.1,0,0,0,.5,{mat:m});bxr(G,.1,.22,.03,col,.2,-.1,0,0,0,-.5,{mat:m});}
  else{bx(G,.3,.56,.03,col,0,-.3,0,{mat:m});bx(G,.3,.04,.032,'#17181c',0,-.07,0,{});}
  return G;}
function clothesRack(g){const cr=chrome();
  for(const s2 of[-1,1]){bx(g,.05,.04,.5,'#cfd4da',s2*.58,.02,0,{mat:cr});cy(g,.014,.014,1.55,CH,s2*.58,.8,-.0,{mat:cr});for(const z of[-.24,.24])cy(g,.02,.02,.04,'#222',s2*.58,.02,z,{});}
  cyr(g,.014,.014,1.2,CH,0,1.55,0,0,0,Math.PI/2,{mat:cr});
  const cols=['#e63946','#2a9d8f','#ffd23f','#6c4bff','#ff7a1a','#1d3557','#f4f1e8','#c9184a','#3ddc97'],kinds=['shirt','dress','pants','shirt','dress','shirt','pants','dress','shirt'];
  for(let i=0;i<9;i++)garment(g,-.5+i*.125,1.55,0,cols[i],kinds[i],.0);
  bx(g,.5,.02,.3,'#9a6b3a',0,.18,0,{});
  for(const [x,c] of[[-.2,'#e63946'],[0,'#f4f1e8'],[.2,'#1d3557']]){const b=bx(g,.14,.1,.1,c,x,.24,0,{});}
}
function mannequin(g,col){col=col||'#c4202f';const skin=mat('#efe6dc',.45),cl=mat(col,.8);
  cy(g,.2,.22,.03,'#2a2b30',0,.015,0,{seg:28,m:.4,r:.4});cy(g,.014,.014,.8,CH,0,.43,0,{mat:chrome()});
  for(const s2 of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.045,.035,.78,14),skin);put(g,l,s2*.07,.58,0);}
  const torso=lathe(g,[[.001,.86],[.09,.88],[.13,.98],[.14,1.08],[.115,1.18],[.125,1.28],[.15,1.4],[.15,1.47],[.12,1.52],[.05,1.55],[.001,1.56]],'#efe6dc',0,0,0,{mat:skin,seg:24});torso.scale.z=.7;
  const dress=lathe(g,[[.001,.7],[.19,.72],[.2,.8],[.15,.95],[.13,1.1],[.12,1.2],[.14,1.3],[.158,1.4],[.152,1.47],[.12,1.52],[.001,1.53]],col,0,0,0,{mat:cl,seg:24});dress.scale.z=.72;
  cy(g,.035,.04,.12,'#efe6dc',0,1.58,0,{mat:skin});const head=new T.Mesh(new T.SphereGeometry(.075,18,14),skin);head.scale.set(.85,1.1,.95);put(g,head,0,1.7,0);
  for(const s2 of[-1,1]){cyr(g,.025,.02,.46,'#efe6dc',s2*.2,1.3,0,0,0,s2*.18,{mat:skin,seg:10});}
}
function shoeRack(g){const wood=mat('#9a6b3a',.55),sh=(x,y,z,c,ry)=>{const G=new T.Group();G.position.set(x,y,z);G.rotation.y=ry||0;g.add(G);
    bx(G,.1,.016,.26,'#f4f1e8',0,.008,0,{});const up=new T.Mesh(new T.CylinderGeometry(.05,.052,.07,14,1,false),mat(c,.7));up.scale.set(1,1,1.7);put(G,up,0,.05,.01);
    const toe=new T.Mesh(new T.SphereGeometry(.05,14,10,0,6.283,0,1.57),mat(c,.7));toe.scale.set(1,.7,1.3);put(G,toe,0,.025,.1);bx(G,.07,.012,.1,'#fff',0,.075,.0,{});bx(G,.01,.07,.1,'#f4f1e8',0,.06,.04,{});
    bx(G,.1,.02,.1,'#fff',0,.016,.09,{});return G;};
  for(const x of[-.43,.43]){bx(g,.035,.78,.3,'#9a6b3a',x,.39,0,{mat:wood});}
  for(const y of[.04,.28,.52,.76])bx(g,.88,.025,.3,'#9a6b3a',0,y,0,{mat:wood});
  const cs=['#e63946','#1d3557','#f4f1e8','#ffd23f','#2a9d8f','#6c4bff','#ff7a1a','#17181c','#f4a1c0'];
  let k=0;for(const y of[.05,.29,.53])for(let i=0;i<4;i++){sh(-.3+i*.2,y+.012,0,cs[k++%cs.length],0);}
}
/* ===== TRAVEL ===== */
function suitcase(g,col){col=col||'#2a9d8f';const sh=mat(col,.35,.1),ct=mat('#1c1d22',.5);
  bx(g,.46,.64,.26,col,0,.42,0,{mat:sh});
  for(let i=-3;i<=3;i++)bx(g,.016,.58,.008,col,i*.055,.42,.132,{mat:mat(col,.3,.15)});
  for(const [x,y] of[[-.23,.1],[.23,.1],[-.23,.74],[.23,.74]])bx(g,.04,.04,.28,'#c9ccd1',x,y,0,{mat:mat('#c9ccd1',.3,.7)});
  for(const x of[-.18,.18]){cy(g,.03,.03,.03,'#17181c',x,.04,.08,{seg:14}).rotation.z=Math.PI/2;cy(g,.03,.03,.03,'#17181c',x,.04,-.08,{seg:14}).rotation.z=Math.PI/2;bx(g,.02,.05,.04,'#17181c',x,.08,.0);}
  for(const x of[-.1,.1])cy(g,.008,.008,.2,CH,x,.84,-.08,{mat:chrome()});bx(g,.26,.025,.03,'#17181c',0,.94,-.08,{});
  bx(g,.12,.04,.012,'#17181c',0,.7,.13,{});
  /* stickers */
  [['#ffd23f',-.12,.55,.14],['#e63946',.08,.35,.1],['#3b82f6',.12,.62,.1],['#fff',-.08,.28,.12]].forEach(([c,x,y,s2])=>{put(g,new T.Mesh(new T.CircleGeometry(s2*.5,16),new T.MeshStandardMaterial({color:c,roughness:.5})),x,y,.1325);});
  bx(g,.3,.02,.004,'#f4f1e8',0,.14,.133,{});
}
function globeTex(){return label(512,256,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2d6fb8');gr.addColorStop(1,'#1d5a9a');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='#4aa267';
  const blob=(pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]*w,p[1]*h):c.moveTo(p[0]*w,p[1]*h));c.closePath();c.fill();};
  blob([[.08,.2],[.2,.15],[.3,.22],[.28,.4],[.22,.5],[.16,.38],[.1,.3]]);blob([[.24,.55],[.3,.55],[.33,.72],[.28,.9],[.24,.78]]);
  blob([[.44,.22],[.52,.18],[.62,.2],[.7,.22],[.82,.25],[.85,.38],[.74,.45],[.64,.42],[.56,.5],[.5,.45],[.46,.32]]);blob([[.47,.5],[.56,.52],[.6,.68],[.55,.82],[.5,.7]]);blob([[.8,.65],[.88,.65],[.9,.76],[.82,.78]]);
  c.fillStyle='#fff';c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10);c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;for(let i=1;i<8;i++){c.beginPath();c.moveTo(0,i*h/8);c.lineTo(w,i*h/8);c.stroke();c.beginPath();c.moveTo(i*w/8,0);c.lineTo(i*w/8,h);c.stroke();}});}
function globe(g,col){const wood=mat('#6b4423',.4);cy(g,.1,.12,.025,'#6b4423',0,.0125,0,{mat:wood});cy(g,.015,.02,.12,'#6b4423',0,.085,0,{mat:wood});
  const arm=new T.Mesh(new T.TorusGeometry(.18,.008,8,40,Math.PI*1.1),mat('#d4a83a',.3,.8));put(g,arm,0,.3,0,0,0,Math.PI*.5+.4-.2);
  const gl=new T.Mesh(new T.SphereGeometry(.17,36,24),new T.MeshStandardMaterial({map:tex(globeTex()),roughness:.4}));put(g,gl,0,.3,0,0,.4,.4);
  bx(g,.02,.02,.02,'#d4a83a',0,.14,0,{});
}
function backpack(g,col){col=col||'#e8742a';const m=mat(col,.8),dk=mat('#1c1d22',.8);
  const body=new T.Mesh(outline([[.001,0],[.13,.01],[.16,.08],[.165,.25],[.15,.38],[.1,.45],[.001,.47]],.17,.03),m);put(g,body,0,0,0);
  const pocket=new T.Mesh(outline([[.001,0],[.11,.005],[.125,.06],[.12,.17],[.08,.2],[.001,.2]],.07,.02),mat('#c95f1a',.8));put(g,pocket,0,.03,.1);
  bx(g,.16,.012,.004,'#1c1d22',0,.2,.138);bx(g,.02,.04,.006,'#c9ccd1',0,.19,.14,{});
  const flap=new T.Mesh(outline([[.001,.0],[.14,.0],[.15,.05],[.12,.11],[.001,.12]],.02,.01),mat(col,.75));put(g,flap,0,.33,.095,-.12,0,0);
  for(const s2 of[-1,1]){bx(g,.035,.34,.018,'#1c1d22',s2*.07,.25,-.095,{mat:dk});}
  bx(g,.1,.03,.025,'#1c1d22',0,.48,0,{mat:dk});
  for(const s2 of[-1,1])bx(g,.04,.12,.07,col,s2*.17,.08,.0,{mat:m});
  bx(g,.16,.02,.004,'#f4f1e8',0,.31,.108,{});
}
/* ===== PHOTOGRAPHY ===== */
function camera(g,x,y,z,s){const G=new T.Group();G.position.set(x,y,z);G.scale.setScalar(s||1);g.add(G);
  bx(G,.16,.1,.08,'#1c1d22',0,0,0,{r:.6});bx(G,.17,.04,.081,'#2a2b30',0,.04,0,{});bx(G,.04,.03,.04,'#1c1d22',.03,.065,0,{});
  const grip=bx(G,.04,.1,.07,'#17181c',-.065,0,.015,{r:.9});
  const lens=cy(G,.04,.04,.1,'#17181c',0,0,.085,{r:.4,m:.3});lens.rotation.x=Math.PI/2;
  const lens2=cy(G,.034,.034,.05,'#26272c',0,0,.15,{r:.4,m:.4});lens2.rotation.x=Math.PI/2;tor(G,.04,.006,'#c9ccd1',0,0,.12,0,0,0);
  const gl=cy(G,.028,.028,.004,'#3a5a8a',0,0,.178,{r:.05,m:.9});gl.rotation.x=Math.PI/2;
  cy(G,.012,.012,.012,'#c9ccd1',.05,.075,0,{r:.3,m:.7});lamp(G,'#ff3b30',-.06,.045,.04,.005);
}
function tripod(g,col){const bl=mat('#26272c',.5,.3),cr=mat('#9aa0aa',.35,.6);
  for(const a of[0,2.094,4.188]){const x=Math.sin(a)*.28,z=Math.cos(a)*.28;cyr(g,.014,.01,.98,'#26272c',x*.55,.5,z*.55,Math.cos(a)*.3,0,-Math.sin(a)*.3,{mat:bl});cy(g,.018,.018,.04,'#17181c',x,.02,z,{});}
  cy(g,.03,.03,.08,'#26272c',0,1.0,0,{mat:bl});cy(g,.016,.016,.22,'#9aa0aa',0,1.12,0,{mat:cr});bx(g,.1,.03,.07,'#26272c',0,1.25,0,{mat:bl});cyr(g,.006,.006,.2,'#26272c',.1,1.22,0,0,0,Math.PI/2+.4);
  camera(g,0,1.34,0,1.2);
}
function ringLight(g){const bl=mat('#26272c',.5,.3);
  for(const a of[0,2.094,4.188]){const x=Math.sin(a)*.26,z=Math.cos(a)*.26;cyr(g,.012,.01,.5,'#26272c',x*.5,.22,z*.5,Math.cos(a)*.5,0,-Math.sin(a)*.5,{mat:bl});}
  cy(g,.016,.016,1.1,'#9aa0aa',0,.9,0,{mat:mat('#9aa0aa',.3,.6)});
  const ring=new T.Mesh(new T.TorusGeometry(.22,.026,12,48),new T.MeshStandardMaterial({color:'#fff',emissive:'#fff4dd',emissiveIntensity:.9,roughness:.4}));put(g,ring,0,1.5,0);
  tor(g,.22,.03,'#26272c',0,1.5,-.012,0,0,0,Math.PI*2,{mat:bl,seg:48});
  bx(g,.07,.14,.02,'#17181c',0,1.5,-.0,{});
  bx(g,.1,.04,.06,'#26272c',0,1.52,-.04,{});
  const ph=bx(g,.075,.15,.01,'#101216',0,1.5,.035,{r:.2,m:.4});bx(g,.065,.14,.004,'#1b2a4a',0,1.5,.042,{});cy(g,.004,.004,.003,'#111',0,1.56,.045,{});
}
function softbox(g){const bl=mat('#26272c',.5,.3);
  for(const a of[0,2.094,4.188]){const x=Math.sin(a)*.3,z=Math.cos(a)*.3;cyr(g,.012,.01,.5,'#26272c',x*.5,.22,z*.5,Math.cos(a)*.5,0,-Math.sin(a)*.5,{mat:bl});}
  cy(g,.018,.018,1.4,'#9aa0aa',0,.95,0,{mat:mat('#9aa0aa',.3,.6)});
  const sb=new T.Mesh(new T.CylinderGeometry(.18,.32,.45,4,1,true),new T.MeshStandardMaterial({color:'#17181c',roughness:.7,side:T.DoubleSide}));sb.rotation.y=Math.PI/4;sb.rotation.x=Math.PI/2;put(g,sb,0,1.8,.2);
  const face=new T.Mesh(new T.PlaneGeometry(.42,.42),new T.MeshStandardMaterial({color:'#fff',emissive:'#fff6e0',emissiveIntensity:.9}));put(g,face,0,1.8,.43);
  bx(g,.1,.1,.2,'#17181c',0,1.8,-.05,{});
}
window.OW_ITEMS2_B={figure,katana,beanbag,arcade,clothesRack,mannequin,shoeRack,suitcase,globe,backpack,tripod,ringLight,softbox};

/* ===== BOOKS ===== */
function books(g,x0,y,w,h,seed,maxH){const r=rnd(seed);let x=x0;const cols=['#c4202f','#1d3557','#2a9d8f','#e9c46a','#6c4bff','#264653','#e76f51','#f4f1e8','#8a5a34','#3d7bff','#f4a1c0','#2f9e44'];
  while(x<x0+w-.04){const bw=.022+r()*.03,bh=(maxH||.28)*(.72+r()*.28),c=cols[Math.floor(r()*cols.length)];
    if(r()>.9){bxr(g,.03,bh,.2,c,x+.18,y+bh/2-.0,.0,0,0,.35,{});x+=.12;continue;}
    bx(g,bw,bh,.2,c,x+bw/2,y+bh/2,0,{});bx(g,bw+.002,.006,.201,'#f4e9c8',x+bw/2,y+bh*.7,0,{cast:false});x+=bw+.002;}}
function bookcase(g,col){col=col||'#5a3a22';const wood=mat(col,.55);
  bx(g,.05,2.1,.34,col,-.53,1.05,0,{mat:wood});bx(g,.05,2.1,.34,col,.53,1.05,0,{mat:wood});bx(g,1.16,.05,.34,col,0,.03,0,{mat:wood});bx(g,1.2,.06,.36,col,0,2.13,0,{mat:wood});bx(g,1.24,.04,.38,col,0,2.18,0,{mat:wood});bx(g,1.06,2.0,.02,'#3a2616',0,1.05,-.16,{});
  const ys=[.06,.46,.86,1.26,1.66];ys.forEach((y,i)=>{bx(g,1.06,.035,.33,col,0,y+.0,0,{mat:wood});if(i<4)books(g,-.5,y+.02,1.0,.34,i+3,.34);});
  books(g,-.5,1.7,.62,.3,11,.3);
  const gl=new T.Mesh(new T.SphereGeometry(.07,16,12),new T.MeshStandardMaterial({color:'#2d6fb8',roughness:.4}));put(g,gl,.3,1.78,0);cy(g,.008,.008,.04,'#d4a83a',.3,1.7,0,{});
  const vase=lathe(g,[[.001,0],[.04,0],[.05,.06],[.03,.12],[.03,.15],[.045,.17]],'#e8d5b9',.38,1.69,0,{});
  for(let i=0;i<3;i++)cyr(g,.003,.003,.14,'#2f9e44',.38+(i-1)*.02,1.88,0,0,0,(i-1)*.3);
}
function ladder(g){const wood=mat('#9a6b3a',.55),cr=chrome(),tilt=-.175;
  for(const s2 of[-1,1])bxr(g,.04,2.02,.03,'#9a6b3a',s2*.21,1.0,-.18,tilt,0,0,{mat:wood});
  for(let i=0;i<8;i++){const y=.25+i*.24;bxr(g,.4,.03,.035,'#9a6b3a',0,y,-(y/2.0)*.35,0,0,0,{mat:wood});}
  bx(g,.5,.035,.05,'#cfd4da',0,1.98,-.355,{mat:cr});for(const s2 of[-1,1])cy(g,.03,.03,.04,'#17181c',s2*.25,1.98,-.355,{}).rotation.z=Math.PI/2;
  for(const s2 of[-1,1])bx(g,.05,.02,.06,'#17181c',s2*.21,.01,.0,{});
}
/* ===== TECHNOLOGY ===== */
function serverRack(g){const bl=mat('#17181c',.5,.3);
  bx(g,.6,1.9,.8,'#17181c',0,.95,0,{mat:bl});bx(g,.5,1.8,.02,'#0b0c0f',0,.95,.41,{});
  const r=rnd(5);for(let i=0;i<14;i++){const y=.22+i*.115;bx(g,.54,.095,.02,'#2a2b30',0,y,.415,{mat:mat('#2a2b30',.45,.5)});
    for(let k=0;k<6;k++)lamp(g,r()>.35?'#3ddc97':(r()>.5?'#3b82f6':'#ffb020'),-.2+k*.026,y+.02,.428,.007);
    bx(g,.2,.04,.004,'#0b0c0f',.12,y-.012,.426,{});for(let k=0;k<8;k++)bx(g,.016,.03,.004,'#6b6f78',.04+k*.02,y-.012,.428,{});}
  bx(g,.62,.04,.82,'#26272c',0,1.92,0,{});bx(g,.5,.02,.5,'#101216',0,.03,0,{});
  const cab=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.3,1.5,.41),new T.Vector3(.36,1.3,.5),new T.Vector3(.34,.4,.45),new T.Vector3(.2,.02,.6)]),20,.01,6),mat('#3b82f6',.6));put(g,cab,0,0,0);
}
function robot(g,col){col=col||'#f4f1ea';const body=mat(col,.35),dk=mat('#2a2b30',.5,.3),eye=new T.MeshStandardMaterial({color:'#7ee7ff',emissive:'#4fd4ff',emissiveIntensity:1.3});
  for(const s2 of[-1,1]){cy(g,.05,.05,.06,'#2a2b30',s2*.12,.06,0,{mat:dk}).rotation.z=Math.PI/2;bx(g,.06,.18,.08,'#cfd4da',s2*.12,.19,0,{mat:mat('#cfd4da',.3,.6)});}
  const bd=new T.Mesh(new T.CylinderGeometry(.14,.17,.34,24),body);bd.scale.z=.8;put(g,bd,0,.46,0);
  put(g,new T.Mesh(new T.CircleGeometry(.07,18),new T.MeshStandardMaterial({color:'#7ee7ff',emissive:'#4fd4ff',emissiveIntensity:.8})),0,.5,.139);tor(g,.075,.008,'#2a2b30',0,.5,.14,0,0,0);
  for(const s2 of[-1,1]){const ar=cy(g,.025,.025,.3,col,s2*.2,.44,0,{mat:body,seg:12});ar.rotation.z=s2*.15;put(g,new T.Mesh(new T.SphereGeometry(.035,12,10),dk),s2*.22,.28,0);put(g,new T.Mesh(new T.SphereGeometry(.04,12,10),dk),s2*.18,.6,0);}
  put(g,new T.Mesh(new T.CylinderGeometry(.04,.05,.04,14),dk),0,.66,0);
  const head=new T.Mesh(new T.SphereGeometry(.14,26,18),body);head.scale.set(1.15,.9,.95);put(g,head,0,.8,0);
  const visor=new T.Mesh(new T.SphereGeometry(.11,22,14,-1.2,2.4,.7,1.1),dk);visor.scale.set(1.2,.9,1);put(g,visor,0,.8,.04);
  for(const s2 of[-1,1])put(g,new T.Mesh(new T.CircleGeometry(.022,14),eye),s2*.05,.81,.134);
  cy(g,.004,.004,.1,'#cfd4da',.0,.96,0,{});put(g,new T.Mesh(new T.SphereGeometry(.014,10,8),new T.MeshStandardMaterial({color:'#ff3d81',emissive:'#ff3d81',emissiveIntensity:1})),0,1.02,0);
  for(const s2 of[-1,1])put(g,new T.Mesh(new T.CylinderGeometry(.03,.03,.04,12),dk),s2*.16,.8,0,0,0,Math.PI/2);
}
function printer3d(g){const bl=mat('#26272c',.5,.3);
  bx(g,.34,.03,.34,'#17181c',0,.015,0,{mat:bl});for(const [x,z] of[[-.15,-.15],[.15,-.15]])bx(g,.03,.4,.03,'#26272c',x,.23,z,{mat:bl});
  bx(g,.36,.03,.03,'#26272c',0,.44,-.15,{mat:bl});bx(g,.3,.012,.3,'#3a3b42',0,.1,.02,{mat:mat('#3a3b42',.4,.4)});
  bx(g,.04,.03,.04,'#ff5a1f',0.0,.34,.0,{});bx(g,.07,.05,.05,'#26272c',0,.37,-.02,{mat:bl});bx(g,.006,.03,.006,'#cfd4da',0,.31,0.0,{});
  /* part being printed */
  const part=new T.Mesh(new T.CylinderGeometry(.04,.05,.14,6),new T.MeshStandardMaterial({color:'#ff5a1f',roughness:.5}));put(g,part,0,.18,.02);
  const spool=new T.Mesh(new T.CylinderGeometry(.08,.08,.05,24),mat('#ff5a1f',.5));put(g,spool,.0,.5,-.15,0,0,Math.PI/2);tor(g,.08,.004,'#26272c',.0,.5,-.15,0,Math.PI/2,0);tor(g,.08,.004,'#26272c',.03,.5,-.15,0,Math.PI/2,0);
  const tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.5,-.15),new T.Vector3(.05,.45,-.1),new T.Vector3(0,.4,-.04)]),10,.003,4),mat('#ff5a1f'));put(g,tube,0,0,0);
}
function drone(g,col){col=col||'#26272c';const bl=mat(col,.4,.3);
  bx(g,.14,.045,.2,col,0,.09,0,{mat:bl});bx(g,.1,.02,.12,'#3a3b42',0,.115,.0,{});
  for(const [x,z] of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]]){bxr(g,.03,.015,.26,col,x/2,.09,z/2,0,Math.atan2(x,z)*0+Math.atan2(-x,-z)*0+Math.atan2(x,z),0,{mat:bl});
    cy(g,.025,.025,.04,'#17181c',x,.09,z,{});cy(g,.11,.11,.004,'#cfd4da',x,.125,z,{}).material=new T.MeshStandardMaterial({color:'#e8eef4',transparent:true,opacity:.5});
    for(const s2 of[-1,1])bxr(g,.2,.004,.012,'#17181c',x,.123,z,0,s2*.5,0,{});}
  const cam=new T.Mesh(new T.SphereGeometry(.035,12,10),mat('#17181c',.4));put(g,cam,0,.07,.11);put(g,new T.Mesh(new T.CircleGeometry(.014,12),new T.MeshStandardMaterial({color:'#3a5a8a',metalness:.8,roughness:.1})),0,.07,.1455);
  lamp(g,'#3ddc97',-.05,.075,-.1,.008);lamp(g,'#ff3b30',.05,.075,-.1,.008);
  for(const s2 of[-1,1])cyr(g,.004,.004,.14,'#17181c',s2*.06,.03,.0,0,0,0,{});
}
/* ===== LIFESTYLE ===== */
function yoga(g,col){col=col||'#7c5cff';const mm=mat(col,.9);
  bx(g,.62,.012,1.7,col,0,.006,0,{mat:mm,cast:false});
  const roll=cy(g,.06,.06,.62,'#f4a1c0',.0,.06,-1.0,{mat:mat('#f4a1c0',.9),seg:22});roll.rotation.z=Math.PI/2;tor(g,.0,0,'#fff',0,0,0);
  put(g,new T.Mesh(new T.SphereGeometry(.3,26,18),new T.MeshStandardMaterial({color:'#3ddc97',roughness:.5})),.58,.3,.45);
  bx(g,.23,.075,.15,'#ffd23f',.55,.04,-.3,{r:.9});bx(g,.23,.075,.15,'#ffd23f',.55,.12,-.3,{r:.9});
}
function coffeeBar(g){const wood=mat('#8a5a34',.55),steel=mat('#cfd4da',.3,.6);
  bx(g,1.1,.9,.5,'#3a2a22',0,.45,0,{});bx(g,1.14,.04,.54,'#e8d5b9',0,.92,0,{});
  for(const x of[-.28,.28]){bx(g,.5,.7,.01,'#4a362b',x,.45,.255,{});bx(g,.05,.012,.014,'#d4a83a',x+(x<0?.18:-.18),.65,.262,{});}
  /* espresso machine */
  bx(g,.46,.3,.3,'#8a1620',-.25,1.09,-.03,{mat:mat('#c4202f',.25,.4)});bx(g,.48,.02,.32,'#cfd4da',-.25,1.25,-.03,{mat:steel});bx(g,.46,.04,.12,'#26272c',-.25,.945,.1,{});
  for(const x of[-.34,-.16]){cy(g,.03,.03,.04,'#26272c',x,1.06,.09,{});bx(g,.012,.012,.1,'#26272c',x,1.06,.15,{});}
  for(const x of[-.34,-.16])cy(g,.022,.022,.04,'#fff',x,.985,.1,{});
  cy(g,.012,.012,.1,CH,-.4,1.12,.14,{mat:steel});for(const y of[1.13,1.19]){cy(g,.012,.012,.012,'#ddd',-.1,y,.1,{});}
  lamp(g,'#ffb020',-.33,1.2,.122,.01);lamp(g,'#3ddc97',-.17,1.2,.122,.01);
  /* grinder, cups, beans */
  const gr=lathe(g,[[.001,.0],[.06,.0],[.06,.2],[.09,.3],[.09,.35],[.1,.36],[.001,.36]],'#2a2b30',.28,.94,-.05,{r:.4,m:.3});bx(g,.09,.2,.08,'#26272c',.28,1.04,-.05,{});
  const beans=new T.Mesh(new T.CylinderGeometry(.085,.06,.14,16),new T.MeshStandardMaterial({color:'#4a2e1a',roughness:.7}));put(g,beans,.28,1.21,-.05);
  for(const [x,z] of[[.0,.15],[.08,.1],[.4,.14]]){const cup=lathe(g,[[.001,0],[.025,0],[.035,.06],[.038,.065]],'#fff',x,.94,z,{r:.4});}
  /* chalk menu board on the wall behind */
  const mb=tex(label(128,160,(c,w,h)=>{c.fillStyle='#1c1d22';c.fillRect(0,0,w,h);c.fillStyle='#f4f1e8';c.font='bold 18px sans-serif';c.textAlign='center';c.fillText('MENU',w/2,26);c.font='13px sans-serif';c.textAlign='left';['Espresso','Latte','Cappuccino','Mocha','Cold brew'].forEach((t,i)=>{c.fillText(t,14,56+i*20);c.fillText('•',w-26,56+i*20);});}));
  bx(g,.62,.78,.03,'#6b4423',0,1.62,-.24,{});put(g,new T.Mesh(new T.PlaneGeometry(.55,.7),new T.MeshStandardMaterial({map:mb,roughness:.9})),0,1.62,-.222);
}
function candles(g,col){const wax=['#f4f1e8','#f4a1c0','#e9c46a'],hs=[.16,.1,.07];
  [[-.07,0,0],[.04,.03,1],[.08,-.04,2]].forEach(([x,z,i])=>{cy(g,.03,.03,hs[i],wax[i],x,hs[i]/2,z,{seg:18,r:.6});
    cy(g,.002,.002,.015,'#222',x,hs[i]+.007,z,{});
    const fl=new T.Mesh(new T.SphereGeometry(.011,10,8),new T.MeshStandardMaterial({color:'#ffd27a',emissive:'#ffae42',emissiveIntensity:1.6}));fl.scale.set(.8,1.6,.8);put(g,fl,x,hs[i]+.03,z);fl.castShadow=false;});
  const tray=lathe(g,[[.001,0],[.11,0],[.12,.012],[.125,.016]],'#d4a83a',0,0,0,{r:.3,m:.8});
}
/* ===== ART ===== */
function easel(g,col){const wood=mat('#a8743d',.55),r=rnd(9);
  for(const s2 of[-1,1])bxr(g,.04,1.8,.04,'#a8743d',s2*.28,.88,.08,-.2,0,s2*-.06,{mat:wood});
  bxr(g,.04,1.7,.04,'#a8743d',0,.82,-.28,.32,0,0,{mat:wood});
  bx(g,.62,.03,.04,'#a8743d',0,1.52,.0,{mat:wood}).rotation.x=-.2;bx(g,.62,.03,.05,'#a8743d',0,.55,.17,{mat:wood});
  const paint=tex(label(256,320,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#ffb347');gr.addColorStop(.5,'#ff5e62');gr.addColorStop(1,'#6c4bff');c.fillStyle=gr;c.fillRect(0,0,w,h);
    for(let i=0;i<14;i++){c.fillStyle=['#fff3','#1d355788','#ffd23faa','#3ddc97aa','#fff8'][i%5];c.beginPath();c.ellipse(r()*w,r()*h,20+r()*50,10+r()*30,r()*3,0,6.283);c.fill();}
    c.strokeStyle='#ffffffaa';c.lineWidth=8;c.beginPath();c.moveTo(20,h*.8);c.bezierCurveTo(w*.3,h*.5,w*.6,h*1.0,w-20,h*.4);c.stroke();}));
  const cv=new T.Mesh(new T.BoxGeometry(.52,.66,.025),[mat('#f4f1e8'),mat('#f4f1e8'),mat('#f4f1e8'),mat('#f4f1e8'),new T.MeshStandardMaterial({map:paint,roughness:.7}),mat('#f4f1e8')]);put(g,cv,0,.9,.1,-.2,0,0);
  const pal=new T.Mesh(new T.CylinderGeometry(.07,.07,.008,18),mat('#e8d5b9',.5));pal.scale.set(1.4,1,1);put(g,pal,.0,.585,.19);
  for(const [x,c] of[[-.05,'#e63946'],[0,'#ffd23f'],[.05,'#3b82f6'],[.1,'#2f9e44']])put(g,new T.Mesh(new T.SphereGeometry(.012,8,6),mat(c,.4)),x,.595,.19);
}
function artTable(g){const wood=mat('#a8743d',.55);
  bx(g,.92,.04,.55,'#d8b88a',0,.8,0,{});for(const x of[-.4,.4])for(const z of[-.22,.22])bx(g,.05,.78,.05,'#a8743d',x,.39,z,{mat:wood});bx(g,.84,.03,.48,'#a8743d',0,.2,0,{mat:wood});
  /* palette, brush jar, paint tubes, small canvas */
  const pal=new T.Mesh(new T.CylinderGeometry(.12,.12,.01,22),mat('#f0e1c8',.5));pal.scale.set(1.3,1,.9);put(g,pal,-.22,.825,.05,0,.3,0);
  [['#e63946',-.3],['#ffd23f',-.25],['#3b82f6',-.2],['#2f9e44',-.15],['#fff',-.1]].forEach(([c,x],i)=>put(g,new T.Mesh(new T.SphereGeometry(.018,8,6),mat(c,.35)),x,.835,.0+(i%2)*.06));
  const jar=lathe(g,[[.001,0],[.045,0],[.05,.02],[.05,.13],[.045,.135]],'#bfe3f2',.28,.82,-.12,{r:.1});jar.material=new T.MeshStandardMaterial({color:'#bfe3f2',transparent:true,opacity:.45,roughness:.1,side:T.DoubleSide});
  for(let i=0;i<5;i++){cyr(g,.004,.004,.24,'#8a5a34',.28+(i-2)*.012,.95,-.12,(i-2)*.05,0,(i-2)*.08);const tip=cyr(g,.007,.003,.04,['#e63946','#3b82f6','#ffd23f','#2f9e44','#fff'][i],.28+(i-2)*.012+(i-2)*.016,1.07,-.12,0,0,0);}
  for(const [x,z,c] of[[.05,.2,'#e63946'],[.1,.22,'#ffd23f'],[.15,.2,'#3b82f6']]){cyr(g,.012,.012,.1,c,x,.826,z,0,0,Math.PI/2,{});}
  const cv=bx(g,.3,.4,.02,'#f4f1e8',.15,.99,-.2,{});cv.rotation.x=-.2;
  bx(g,.27,.37,.005,'#ffb347',.15,.99,-.19,{}).rotation.x=-.2;
}
/* ===== FOOD ===== */
function bowl(g,x,y,z,col,s){const b=lathe(g,[[.001,0],[.06*s,0],[.1*s,.04*s],[.14*s,.09*s],[.15*s,.1*s],[.147*s,.102*s]],col,x,y,z,{r:.45});return b;}
function fruit(g,x,y,z,kind){const cols={apple:'#d62828',orange:'#ff8c1a',lemon:'#ffd23f',lime:'#7ac143',pear:'#b5d65a'};const f=new T.Mesh(new T.SphereGeometry(kind==='lemon'?.04:.047,16,12),new T.MeshStandardMaterial({color:cols[kind]||'#d62828',roughness:.4}));if(kind==='lemon')f.scale.set(1.2,.9,.9);put(g,f,x,y,z);cy(g,.002,.002,.015,'#4a2e1a',x,y+.045,z,{seg:5});}
function fruitBowl(g,col){bowl(g,0,0,0,'#8a5a34',1);
  [[0,.07,0,'apple'],[.07,.06,.04,'orange'],[-.06,.06,.05,'lemon'],[-.02,.1,-.05,'apple'],[.06,.1,-.04,'orange'],[.0,.13,.02,'lime']].forEach(a=>fruit(g,...a));
  const ba=new T.Mesh(new T.TorusGeometry(.07,.016,8,20,2.2),new T.MeshStandardMaterial({color:'#ffd23f',roughness:.5}));put(g,ba,-.0,.14,-.0,1.2,0,.3);
}
function kitchenIsland(g,col){col=col||'#2f6b4f';const base=mat(col,.55);
  bx(g,1.4,.84,.66,col,0,.42,0,{mat:base});for(const x of[-.35,.35]){bx(g,.6,.66,.01,'#f4f1e8',x,.44,.335,{});bx(g,.5,.56,.004,'#e6e1d6',x,.44,.338,{cast:false});bx(g,.2,.014,.02,'#d4a83a',x,.7,.345,{mat:mat('#d4a83a',.3,.8)});}
  bx(g,.04,.84,.7,'#1c1d22',-.72,.42,0,{});bx(g,.04,.84,.7,'#1c1d22',.72,.42,0,{});
  const top=tex(label(256,128,(c,w,h)=>{c.fillStyle='#f2efe9';c.fillRect(0,0,w,h);c.strokeStyle='#bdb7ad';c.lineWidth=1.5;const r=rnd(4);for(let i=0;i<9;i++){c.beginPath();c.moveTo(r()*w,0);c.bezierCurveTo(r()*w,h*.3,r()*w,h*.7,r()*w,h);c.stroke();}}));
  put(g,new T.Mesh(new T.BoxGeometry(1.52,.05,.82),[mat('#f2efe9'),mat('#f2efe9'),new T.MeshStandardMaterial({map:top,roughness:.25}),mat('#f2efe9'),mat('#f2efe9'),mat('#f2efe9')]),0,.865,.04);
  bowl(g,-.4,.89,.05,'#e8d5b9',.9);fruit(g,-.4,.97,.05,'apple');fruit(g,-.35,.965,.0,'orange');fruit(g,-.45,.965,.1,'lemon');
  bx(g,.34,.02,.22,'#a8743d',.25,.9,.1,{});bx(g,.2,.07,.1,'#d9a441',.25,.945,.1,{}).material=new T.MeshStandardMaterial({color:'#d9a441',roughness:.9});
  bxr(g,.2,.012,.04,'#cfd4da',.25,.99,.2,0,.4,0,{mat:chrome()});bx(g,.08,.012,.03,'#2a2b30',.35,.99,.24).rotation.y=.4;
  lathe(g,[[.001,0],[.04,0],[.05,.02],[.045,.1],[.05,.14],[.06,.15]],'#e8f2f6',.55,.89,-.2,{r:.2}).material=new T.MeshStandardMaterial({color:'#e8f2f6',transparent:true,opacity:.6,roughness:.1,side:T.DoubleSide});
  for(let i=0;i<3;i++)cyr(g,.003,.003,.16,'#2f9e44',.55+(i-1)*.02,1.05,-.2,0,0,(i-1)*.3);
}
function barStool(g,col){col=col||'#c4202f';const cr=chrome();
  cy(g,.19,.19,.07,col,0,.66,0,{r:.5,seg:24});cy(g,.17,.19,.03,'#17181c',0,.615,0,{});cy(g,.015,.015,.6,CH,0,.3,0,{mat:cr});
  for(const a of[0,2.094,4.188])cyr(g,.01,.01,.34,CH,Math.sin(a)*.14,.3,Math.cos(a)*.14,Math.cos(a)*.18,0,-Math.sin(a)*.18,{mat:cr});
  tor(g,.15,.008,'#cfd4da',0,.24,0,Math.PI/2,0,0,Math.PI*2,{mat:cr});cy(g,.19,.2,.03,'#c9ccd1',0,.02,0,{mat:mat('#c9ccd1',.45,.15)});
}
function grill(g,col){col=col||'#17181c';const blk=mat(col,.35,.2),cr=chrome();
  const bowlM=lathe(g,[[.001,.0],[.14,.01],[.26,.08],[.31,.2],[.3,.26],[.3,.28]],col,0,.62,0,{mat:new T.MeshStandardMaterial({color:col,roughness:.3,metalness:.2,side:T.DoubleSide}),seg:32});
  const lid=lathe(g,[[.3,.0],[.3,.02],[.28,.12],[.2,.2],[.1,.24],[.001,.255]],col,0,.9,0,{mat:new T.MeshStandardMaterial({color:'#b8202a',roughness:.25,metalness:.3,side:T.DoubleSide}),seg:32});lid.rotation.x=-.05;
  cy(g,.3,.3,.01,'#9aa0aa',0,.86,0,{m:.5,r:.4,mat:mat('#9aa0aa',.4,.5)});
  tor(g,.2,.006,'#cfd4da',0,.865,0,Math.PI/2,0,0,Math.PI*2,{mat:cr});tor(g,.1,.006,'#cfd4da',0,.865,0,Math.PI/2,0,0,Math.PI*2,{mat:cr});for(const a of[0,.785,1.57,2.356])bxr(g,.4,.006,.006,'#cfd4da',0,.865,0,0,a,0,{mat:cr});
  cy(g,.012,.012,.12,'#17181c',0,1.13,.0,{});put(g,new T.Mesh(new T.SphereGeometry(.02,10,8),blk),0,1.17,0);bx(g,.03,.03,.1,'#17181c',.0,1.08,.33,{}).rotation.x=.3;cy(g,.04,.04,.02,'#d4a83a',.0,1.03,.3,{}).rotation.x=Math.PI/2;
  for(const a of[.5,2.6,4.7]){cyr(g,.014,.01,.62,CH,Math.sin(a)*.2,.31,Math.cos(a)*.2,Math.cos(a)*.15,0,-Math.sin(a)*.15,{mat:cr});}
  
}
function pizzaOven(g){const brick=tex(label(128,128,(c,w,h)=>{c.fillStyle='#b5492d';c.fillRect(0,0,w,h);c.strokeStyle='#e8d5b9';c.lineWidth=2;for(let y=0;y<h;y+=16){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();for(let x=(y/16%2)*16;x<w;x+=32){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+16);c.stroke();}}}));brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(2,2);
  const bm=new T.MeshStandardMaterial({map:brick,roughness:.9,side:T.DoubleSide});
  bx(g,.9,.8,.8,'#8a8f98',0,.4,0,{mat:bm});for(let i=0;i<2;i++)for(let j=0;j<4;j++)bx(g,.2,.06,.04,'#b5492d',-.3+j*.2+(i%2)*.1,.82,.0,{}).visible=false;
  bx(g,.34,.3,.04,'#26272c',-.2,.4,.4,{});bx(g,.24,.2,.02,'#101216',-.2,.4,.415,{});bx(g,.3,.015,.4,'#8a5a34',.3,.78,.2,{}).visible=false;
  bx(g,.94,.06,.84,'#d8d2c4',0,.83,0,{r:.7});
  const dome=new T.Mesh(new T.SphereGeometry(.4,32,20,0,6.283,0,Math.PI/2),bm);dome.scale.set(1.05,.85,1);put(g,dome,0,.86,0);
  const arch=new T.Mesh(new T.CircleGeometry(.17,24,0,Math.PI),new T.MeshStandardMaterial({color:'#17110c',roughness:.9,side:T.DoubleSide}));put(g,arch,0,.86,.388);bx(g,.34,.18,.02,'#17110c',0,.95,.392,{}).visible=false;
  put(g,new T.Mesh(new T.CircleGeometry(.12,20,0,Math.PI),new T.MeshStandardMaterial({color:'#ff7a1a',emissive:'#ff5a1f',emissiveIntensity:1.2,side:T.DoubleSide})),0,.865,.392);
  tor(g,.18,.018,'#d8d2c4',0,.86,.385,0,0,0,Math.PI);
  cy(g,.07,.06,.34,'#8a8f98',-.18,1.25,-.1,{r:.8});cy(g,.085,.085,.03,'#6b6f78',-.18,1.43,-.1,{});
  bx(g,.26,.02,.5,'#c9a77c',.0,.0+.84,.52,{}).visible=false;
  const pz=new T.Mesh(new T.CylinderGeometry(.11,.11,.012,28),new T.MeshStandardMaterial({color:'#e8b04a',roughness:.8}));put(g,pz,.3,.9,.2);put(g,new T.Mesh(new T.CylinderGeometry(.09,.09,.004,28),new T.MeshStandardMaterial({color:'#d62828',roughness:.6})),.3,.909,.2);
  for(let i=0;i<6;i++)put(g,new T.Mesh(new T.CylinderGeometry(.012,.012,.004,10),mat('#f4f1e8')),.3+Math.cos(i)*.05,.913,.2+Math.sin(i)*.05);
}
window.OW_ITEMS2_C={bookcase,ladder,serverRack,robot,printer3d,drone,yoga,coffeeBar,candles,easel,artTable,fruitBowl,kitchenIsland,barStool,grill,pizzaOven};
/* ---------- register everything in the furniture catalogue (Interests tab) ---------- */
const reg=(id,name,tag,w,d,h,fn,o)=>OW.FURN.push(Object.assign({id,cat:'interest',name,tag,w,d,h,fn},o||{}));
reg('guitar_acoustic','Acoustic guitar','Music',.5,.45,1.3,acoustic,{col:'#c98a3b'});
reg('guitar_electric','Electric guitar','Music',.5,.45,1.3,electric,{col:'#c4202f'});
reg('drum_kit','Drum kit','Music',1.6,1.4,1.3,drums,{col:'#b8202a'});
reg('keyboard_piano','Keyboard piano','Music',1.3,.9,.95,keyboardPiano);
reg('mic_stand','Studio mic','Music',.5,.45,1.7,micStand);
reg('guitar_amp','Guitar amp','Music',.64,.3,.52,guitarAmp,{col:'#1e1f24',top:.52});
reg('trophy_shelf','Trophy cabinet','Sports',.95,.36,1.35,trophyShelf,{col:'#7a4b26'});
reg('dumbbell_rack','Dumbbell rack','Sports',1.2,.45,.8,dumbbellRack,{top:.8});
reg('boxing_bag','Boxing bag','Sports',.8,.8,1.95,boxingBag,{col:'#c4202f'});
reg('football','Football','Football',.26,.26,.26,football,{surface:true});
reg('goal_mini','Football goal','Football',1.8,.8,1.1,goal);
reg('jersey_stand','Jersey on stand','Football',.55,.3,1.4,jerseyStand,{col:'#2f9e44'});
reg('basketball','Basketball','Basketball',.28,.28,.28,basketball,{surface:true});
reg('hoop','Basketball hoop','Basketball',.9,.9,2.45,hoop);
reg('director_chair','Director chair','Movies',.6,.5,1.0,directorChair,{col:'#c4202f'});
reg('popcorn_machine','Popcorn machine','Movies',.66,.5,1.65,popcorn);
reg('film_projector','Film projector','Movies',.4,.3,.4,projector,{surface:true});
reg('clapperboard','Clapperboard','Movies',.34,.16,.3,clapper,{surface:true});
reg('anime_figure','Anime figure','Anime',.18,.18,.38,figure,{surface:true,col:'#3d7bff'});
reg('katana_stand','Katana stand','Anime',.55,.14,.3,katana,{surface:true});
reg('beanbag','Bean bag','Anime',.9,.9,.7,beanbag,{col:'#e8742a'});
reg('arcade_machine','Arcade machine','Gaming',.75,.85,1.9,arcade,{col:'#7a3cff'});
reg('clothes_rack','Clothes rack','Fashion',1.25,.5,1.7,clothesRack);
reg('mannequin','Mannequin','Fashion',.5,.4,1.8,mannequin,{col:'#c4202f'});
reg('shoe_rack','Sneaker shelf','Fashion',.9,.3,.8,shoeRack,{top:.8});
reg('suitcase','Suitcase','Travel',.5,.28,.95,suitcase,{col:'#2a9d8f'});
reg('globe','Globe','Travel',.36,.36,.5,globe,{surface:true});
reg('backpack','Backpack','Travel',.36,.24,.48,backpack,{surface:true,col:'#e8742a'});
reg('tripod_camera','Camera on tripod','Photography',.6,.6,1.5,tripod);
reg('ring_light','Ring light','Photography',.6,.6,1.75,ringLight);
reg('softbox_light','Studio light','Photography',.6,.6,2.0,softbox);
reg('bookcase_tall','Tall bookcase','Books',1.24,.38,2.2,bookcase,{col:'#5a3a22'});
reg('library_ladder','Library ladder','Books',.55,.7,2.1,ladder);
reg('server_rack','Server rack','Technology',.62,.82,1.95,serverRack);
reg('robot_buddy','Robot buddy','Technology',.45,.35,1.05,robot,{col:'#f4f1ea'});
reg('printer_3d','3D printer','Technology',.4,.4,.55,printer3d,{surface:true});
reg('drone','Drone','Technology',.46,.46,.14,drone,{surface:true,col:'#26272c'});
reg('yoga_set','Yoga set','Lifestyle',1.3,1.8,.6,yoga,{col:'#7c5cff'});
reg('coffee_bar','Coffee bar','Lifestyle',1.15,.55,2.05,coffeeBar,{top:.94});
reg('candles','Candles','Lifestyle',.3,.3,.2,candles,{surface:true});
reg('easel','Painting easel','Art',.7,.7,1.8,easel);
reg('art_table','Art table','Art',.95,.58,1.1,artTable,{top:.82});
reg('fruit_bowl','Fruit bowl','Food',.32,.32,.2,fruitBowl,{surface:true});
reg('kitchen_island','Kitchen island','Food',1.55,.85,1.2,kitchenIsland,{col:'#2f6b4f',top:.89});
reg('bar_stool','Bar stool','Food',.4,.4,.7,barStool,{col:'#c4202f'});
reg('bbq_grill','Barbecue grill','Food',.7,.7,1.2,grill,{col:'#17181c'});
reg('pizza_oven','Pizza oven','Food',.95,.85,1.5,pizzaOven,{top:.9});
})();
