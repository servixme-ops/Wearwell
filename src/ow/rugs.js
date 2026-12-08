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
const reg=(id,name,w,d,fn)=>OW.FURN.push({id,cat:'decor',name,w,d,h:.025,fn,floor:true,tag:'Rugs'});
reg('rug_persian','Persian centrepiece rug',2.8,1.95,rect(persian,2.8,1.95));
reg('rug_royal_round','Royal round rug',2.2,2.2,(g)=>{const m=new T.Mesh(new T.CylinderGeometry(1.1,1.1,.025,56),new T.MeshStandardMaterial({map:tex(royalRound()),roughness:1,transparent:true,alphaTest:.5}));m.position.y=.0125;m.receiveShadow=true;g.add(m);});
reg('rug_moroccan','Moroccan diamond rug',2.6,1.8,rect(moroccan,2.6,1.8));
reg('rug_kente','Kente stripe rug',2.6,1.8,rect(kente,2.6,1.8));
reg('rug_ivory','Ivory and gold rug',2.8,1.95,rect(ivory,2.8,1.95));
})();
