/* ---------- fine centrepiece rugs: woven-look textures drawn in code ---------- */
(function(){
if(typeof THREE==='undefined'||typeof OW==='undefined'||!OW.G)return;
const T=THREE,{canvas,tex}=OW.G;
const fringe=(g,w,h,c,len)=>{g.strokeStyle=c;g.lineWidth=2;for(let x=6;x<w;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,len);g.moveTo(x,h);g.lineTo(x,h-len);g.stroke();}};
const grain=(g,w,h)=>{for(let i=0;i<2600;i++){g.fillStyle='rgba('+(i%2?'255,255,255':'0,0,0')+','+(.02+Math.random()*.05)+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1);}};
function star(g,x,y,R,r,n,c){g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*Math.PI*2-Math.PI/2,k=i%2?r:R;g.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}g.closePath();g.fill();}
function persian(){const w=512,h=360,c=canvas(w,h),g=c.getContext('2d');
  g.fillStyle='#7b1e2b';g.fillRect(0,0,w,h);
  g.strokeStyle='#d8b45c';g.lineWidth=5;g.strokeRect(16,16,w-32,h-32);g.strokeStyle='#f3e6c4';g.lineWidth=2;g.strokeRect(26,26,w-52,h-52);g.strokeStyle='#d8b45c';g.lineWidth=3;g.strokeRect(54,54,w-108,h-108);
  g.fillStyle='#17294f';g.fillRect(60,60,w-120,h-120);
  for(let x=70;x<w-70;x+=22){star(g,x,41,7,3,4,'#f3e6c4');star(g,x,h-41,7,3,4,'#f3e6c4');}
  for(let y=70;y<h-70;y+=22){star(g,41,y,7,3,4,'#f3e6c4');star(g,w-41,y,7,3,4,'#f3e6c4');}
  /* medallion */
  g.save();g.translate(w/2,h/2);for(const[r,col]of[[110,'#d8b45c'],[92,'#7b1e2b'],[74,'#f3e6c4'],[58,'#17294f'],[40,'#7b1e2b']]){g.fillStyle=col;g.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,k=i%2?r*.78:r;g.lineTo(Math.cos(a)*k*1.35,Math.sin(a)*k*.9);}g.closePath();g.fill();}
  star(g,0,0,30,12,8,'#d8b45c');g.fillStyle='#17294f';g.beginPath();g.arc(0,0,8,0,7);g.fill();g.restore();
  /* corner motifs and vines */
  for(const[x,y]of[[100,100],[w-100,100],[100,h-100],[w-100,h-100]]){star(g,x,y,26,10,8,'#7b1e2b');star(g,x,y,16,6,8,'#d8b45c');}
  g.strokeStyle='#d8b45c';g.lineWidth=2;for(const sx of[-1,1])for(let k=0;k<5;k++){g.beginPath();g.arc(w/2+sx*(150+k*14),h/2,38,0,7);g.globalAlpha=.35;g.stroke();g.globalAlpha=1;}
  grain(g,w,h);fringe(g,w,h,'#f3e6c4',10);return c;}
function royalRound(){const s=400,c=canvas(s,s),g=c.getContext('2d'),m=s/2;
  g.clearRect(0,0,s,s);const ring=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(m,m,r,0,7);g.fill();};
  ring(198,'#16324f');ring(188,'#d8b45c');ring(180,'#0f6b63');
  for(let i=0;i<36;i++){const a=i/36*Math.PI*2;star(g,m+Math.cos(a)*160,m+Math.sin(a)*160,12,5,6,i%2?'#f3e6c4':'#d8b45c');}
  ring(138,'#d8b45c');ring(132,'#7b1e2b');
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.save();g.translate(m+Math.cos(a)*92,m+Math.sin(a)*92);g.rotate(a);g.fillStyle='#d8b45c';g.beginPath();g.ellipse(0,0,26,12,0,0,7);g.fill();g.fillStyle='#f3e6c4';g.beginPath();g.ellipse(0,0,14,5,0,0,7);g.fill();g.restore();}
  ring(64,'#16324f');star(g,m,m,60,24,12,'#d8b45c');star(g,m,m,36,14,12,'#7b1e2b');ring(10,'#f3e6c4');grain(g,s,s);return c;}
function moroccan(){const w=512,h=360,c=canvas(w,h),g=c.getContext('2d');g.fillStyle='#f3ead8';g.fillRect(0,0,w,h);
  const cols=['#0f6b63','#c4532d','#1b2a49','#d9a441'];
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){const x=40+i*72,y=36+j*72;g.fillStyle=cols[(i+j)%4];g.beginPath();g.moveTo(x,y-34);g.lineTo(x+34,y);g.lineTo(x,y+34);g.lineTo(x-34,y);g.closePath();g.fill();g.fillStyle='#f3ead8';g.beginPath();g.moveTo(x,y-18);g.lineTo(x+18,y);g.lineTo(x,y+18);g.lineTo(x-18,y);g.closePath();g.fill();g.fillStyle=cols[(i+j+2)%4];g.beginPath();g.arc(x,y,6,0,7);g.fill();}
  g.strokeStyle='#1b2a49';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);g.strokeStyle='#d9a441';g.lineWidth=3;g.strokeRect(16,16,w-32,h-32);grain(g,w,h);fringe(g,w,h,'#f3ead8',9);return c;}
function kente(){const w=512,h=360,c=canvas(w,h),g=c.getContext('2d');
  const bands=[['#d62828',26],['#f4c20d',16],['#0b6b3a',30],['#111',12],['#f4c20d',16],['#d62828',26],['#0b6b3a',16],['#f4c20d',12]];
  let y=0,k=0;while(y<h){const[b,hh]=bands[k%bands.length];g.fillStyle=b;g.fillRect(0,y,w,hh);if(hh>=24){for(let x=0;x<w;x+=26){g.fillStyle=k%2?'#f4c20d':'#111';g.fillRect(x+4,y+hh/2-5,10,10);g.fillStyle='#fff';g.fillRect(x+7,y+hh/2-2,4,4);}}y+=hh;k++;}
  for(let x=0;x<w;x+=16){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(x,0,2,h);}
  g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);grain(g,w,h);fringe(g,w,h,'#f4efe2',10);return c;}
function ivory(){const w=512,h=360,c=canvas(w,h),g=c.getContext('2d');g.fillStyle='#efe6d3';g.fillRect(0,0,w,h);
  g.strokeStyle='#bda168';g.lineWidth=4;g.strokeRect(18,18,w-36,h-36);g.lineWidth=1.5;g.strokeRect(30,30,w-60,h-60);
  g.save();g.translate(w/2,h/2);g.strokeStyle='#bda168';for(let r=30;r<150;r+=18){g.lineWidth=r%36?1.5:3;g.beginPath();g.ellipse(0,0,r*1.45,r*.95,0,0,7);g.stroke();}
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;g.save();g.rotate(a);g.fillStyle=i%2?'#bda168':'#9aa68a';g.beginPath();g.ellipse(120,0,22,7,0,0,7);g.fill();g.restore();}
  star(g,0,0,26,10,8,'#bda168');g.restore();
  for(const[x,y]of[[60,60],[w-60,60],[60,h-60],[w-60,h-60]]){star(g,x,y,18,7,6,'#bda168');}
  grain(g,w,h);fringe(g,w,h,'#d9ccb0',10);return c;}
const rect=(fn,w,d)=>(g)=>{const m=new T.Mesh(new T.BoxGeometry(w,.025,d),new T.MeshStandardMaterial({map:tex(fn()),roughness:1}));m.position.y=.0125;m.receiveShadow=true;g.add(m);};
const round=(fn,r)=>(g)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,.025,56),[new T.MeshStandardMaterial({map:tex(fn()),roughness:1}),new T.MeshStandardMaterial({color:'#7b1e2b',roughness:1}),new T.MeshStandardMaterial({color:'#7b1e2b',roughness:1})]);
  /* cylinder top uses planar uv so the circle texture fits */m.position.y=.0125;m.receiveShadow=true;g.add(m);};

const tint=(col,k)=>{const o=new T.Color(col);o.multiplyScalar(k);return '#'+o.getHexString();};
function plainTex(col){const c=canvas(256,256),g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,256,256);g.strokeStyle=tint(col,.78);g.lineWidth=5;g.strokeRect(12,12,232,232);g.strokeStyle=tint(col,1.18);g.lineWidth=2;g.strokeRect(22,22,212,212);grain(g,256,256);return c;}
function modernTex(col){const c=canvas(256,256),g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,256,256);g.strokeStyle=tint(col,1.35);g.lineWidth=2;for(let i=-4;i<12;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+128,256);g.stroke();g.beginPath();g.moveTo(i*32+128,0);g.lineTo(i*32,256);g.stroke();}
  g.strokeStyle=tint(col,.7);g.lineWidth=8;g.strokeRect(6,6,244,244);grain(g,256,256);return c;}
function shaggyTex(col){const c=canvas(256,256),g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,256,256);const r=(()=>{let s=3;return()=>(s=(s*16807)%2147483647)/2147483647;})();
  for(let i=0;i<5000;i++){const x=r()*256,y=r()*256,a=r()*6.28,l=4+r()*8;g.strokeStyle=r()<.5?tint(col,1.12):tint(col,.86);g.globalAlpha=.55;g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}g.globalAlpha=1;return c;}
function juteTex(){const c=canvas(256,256),g=c.getContext('2d'),m=128;g.fillStyle='#d8c29a';g.fillRect(0,0,256,256);const cols=['#c9a96a','#e6d4ae','#a77f45','#d8c29a'];
  for(let k=0;k<9;k++){g.strokeStyle=cols[k%4];g.lineWidth=14;g.beginPath();g.arc(m,m,120-k*13,0,7);g.stroke();}
  for(let i=0;i<1800;i++){g.fillStyle='rgba(90,60,20,'+(.04+Math.random()*.08)+')';const a=Math.random()*6.28,r2=Math.random()*125;g.fillRect(m+Math.cos(a)*r2,m+Math.sin(a)*r2,3,1);}return c;}
function stripedTex(){const c=canvas(256,256),g=c.getContext('2d');g.fillStyle='#efe9dc';g.fillRect(0,0,256,256);for(let i=0;i<14;i++){g.fillStyle=i%3===0?'#2c2c30':i%3===1?'#8a8a8e':'#efe9dc';g.fillRect(0,i*18.3,256,i%3===0?12:5);}
  g.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<256;x+=3)g.fillRect(x,0,1,256);g.fillStyle='#efe9dc';fringe(g,256,256,'#efe9dc',0);return c;}
function starryTex(){const c=canvas(256,256),g=c.getContext('2d');g.fillStyle='#12295c';g.fillRect(0,0,256,256);const r=(()=>{let s=9;return()=>(s=(s*16807)%2147483647)/2147483647;})();
  for(let i=0;i<70;i++){star(g,r()*256,r()*256,3+r()*6,1.5,5,r()<.5?'#ffd86a':'#fff');}g.strokeStyle='#ffd86a';g.lineWidth=3;g.strokeRect(8,8,240,240);return c;}
function medallion(){const w=512,h=360,c=canvas(w,h),g=c.getContext('2d');g.fillStyle='#4a2a1c';g.fillRect(0,0,w,h);g.strokeStyle='#c9a24a';g.lineWidth=6;g.strokeRect(16,16,w-32,h-32);g.strokeStyle='#e8d6a8';g.lineWidth=2;g.strokeRect(28,28,w-56,h-56);g.fillStyle='#7a3a22';g.fillRect(40,40,w-80,h-80);
  g.save();g.translate(w/2,h/2);for(const[rx,ry,col]of[[190,110,'#c9a24a'],[160,92,'#2a3a52'],[120,70,'#d8c08a'],[80,46,'#7a3a22']]){g.fillStyle=col;g.beginPath();g.ellipse(0,0,rx,ry,0,0,7);g.fill();}
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;star(g,Math.cos(a)*135,Math.sin(a)*78,10,4,6,'#e8d6a8');}star(g,0,0,36,14,12,'#c9a24a');g.restore();
  for(const[x,y]of[[80,80],[w-80,80],[80,h-80],[w-80,h-80]])star(g,x,y,22,9,8,'#c9a24a');grain(g,w,h);fringe(g,w,h,'#e8d6a8',10);return c;}
function runnerTex(){const w=512,h=170,c=canvas(w,h),g=c.getContext('2d');g.fillStyle='#8a1a22';g.fillRect(0,0,w,h);g.strokeStyle='#d8b45c';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#17294f';g.fillRect(18,18,w-36,h-36);
  for(let i=0;i<4;i++){const x=64+i*128;g.fillStyle=i%2?'#d8b45c':'#8a1a22';g.beginPath();g.moveTo(x,24);g.lineTo(x+46,h/2);g.lineTo(x,h-24);g.lineTo(x-46,h/2);g.closePath();g.fill();star(g,x,h/2,16,6,8,'#f3e6c4');}
  grain(g,w,h);fringe(g,w,h,'#f3e6c4',8);return c;}
const reg=(id,name,w,d,fn,o)=>{const e=OW.FURN.find(f=>f.id===id);if(e){e.fn=fn;Object.assign(e,{name,w,d},o||{});return;}OW.FURN.push(Object.assign({id,cat:'decor',name,w,d,h:.025,fn,floor:true,tag:'Rugs'},o||{}));};
const rectC=(texFn,w,d)=>(g,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,.025,d),new T.MeshStandardMaterial({map:tex(texFn(col||'#8a9a8a')),roughness:1}));m.position.y=.0125;m.receiveShadow=true;g.add(m);};
const roundC=(texFn,r,pile)=>(g,col)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,pile||.03,56),[new T.MeshStandardMaterial({color:col||'#d8d2c8',roughness:1}),new T.MeshStandardMaterial({map:tex(texFn(col||'#d8d2c8')),roughness:1}),new T.MeshStandardMaterial({color:col||'#d8d2c8',roughness:1})]);m.position.y=(pile||.03)/2;m.receiveShadow=true;g.add(m);};

reg('rug_persian','Persian centrepiece rug',2.8,1.95,rect(persian,2.8,1.95));
reg('rug_royal_round','Royal round rug',2.2,2.2,(g)=>{const m=new T.Mesh(new T.CylinderGeometry(1.1,1.1,.025,56),new T.MeshStandardMaterial({map:tex(royalRound()),roughness:1,transparent:true,alphaTest:.5}));m.position.y=.0125;m.receiveShadow=true;g.add(m);});
reg('rug_moroccan','Moroccan diamond rug',2.6,1.8,rect(moroccan,2.6,1.8));
reg('rug_kente','Kente stripe rug',2.6,1.8,rect(kente,2.6,1.8));
reg('rug_ivory','Ivory and gold rug',2.8,1.95,rect(ivory,2.8,1.95));
reg('rug_modern','Modern area rug',2.4,1.7,rectC(modernTex,2.4,1.7),{col:'#4a5a6a'});
reg('rug_plain','Plain square rug',2.0,2.0,rectC(plainTex,2.0,2.0),{col:'#d8d2c4'});
reg('rug_shaggy_round','Shaggy round rug',1.8,1.8,roundC(shaggyTex,.9,.05),{col:'#efe9de'});
reg('rug_shaggy','Shaggy rug',2.4,1.7,(g,col)=>{const m=new T.Mesh(new T.BoxGeometry(2.4,.05,1.7),new T.MeshStandardMaterial({map:tex(shaggyTex(col||'#efe9de')),roughness:1}));m.position.y=.025;m.receiveShadow=true;g.add(m);},{col:'#efe9de'});
reg('rug_jute','Round jute rug',2.2,2.2,(g)=>{const m=new T.Mesh(new T.CylinderGeometry(1.1,1.1,.03,56),[new T.MeshStandardMaterial({color:'#c9a96a',roughness:1}),new T.MeshStandardMaterial({map:tex(juteTex()),roughness:1}),new T.MeshStandardMaterial({color:'#c9a96a',roughness:1})]);m.position.y=.015;m.receiveShadow=true;g.add(m);});
reg('rug_striped_runner','Striped runner rug',1.0,2.4,rect(stripedTex,1.0,2.4));
reg('rug_persian_runner','Persian runner rug',2.8,.95,rect(runnerTex,2.8,.95));
reg('rug_medallion','Medallion rug',2.8,1.95,rect(medallion,2.8,1.95));
reg('rug_starry','Starry play mat',2.0,2.0,rect(starryTex,2.0,2.0));
})();
