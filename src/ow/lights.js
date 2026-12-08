/* ---------- lights: chandeliers, pendants, designer floor/table lamps (furniture) ---------- 
   Ceiling pieces hang from the ceiling (def.ceil). Origin = floor centre (or ceiling drop point). */
(function(){
if(typeof THREE==='undefined'||typeof OW==='undefined'||!OW.G)return;
const T=THREE,{bx,cy,sp,glow,mat}=OW.G;
const BR='#c9a24a',put=(g,m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=false;g.add(m);return m;};
const gl=(c)=>glow(c||'#ffe2a8');
const bulb=(g,c,x,y,z,r)=>put(g,new T.Mesh(new T.SphereGeometry(r||.035,10,8),gl(c)),x,y,z);
const brass=()=>mat(BR,.3,.8);
/* chain from the top of the piece (y=h) down to y0 */
const chain=(g,h,y0)=>{cy(g,.008,.008,h-y0,'#222',0,(h+y0)/2,0);cy(g,.05,.05,.03,BR,0,h-.015,0,{mat:brass()});};
function crystalChandelier(g,col){const h=1.3;chain(g,h,.7);
  cy(g,.05,.05,.12,BR,0,.66,0,{mat:brass()});
  for(let t=0;t<3;t++){const R=.18+t*.17,y=.6-t*.12;
    const ring=new T.Mesh(new T.TorusGeometry(R,.012,8,36),brass());ring.rotation.x=Math.PI/2;put(g,ring,0,y,0);
    const n=6+t*3;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*R,z=Math.sin(a)*R;
      cy(g,.012,.012,.07,'#f6f2e6',x,y+.045,z);bulb(g,col,x,y+.1,z,.028);
      const cr=new T.Mesh(new T.OctahedronGeometry(.03,0),new T.MeshStandardMaterial({color:'#e8f4ff',roughness:.05,metalness:.2,transparent:true,opacity:.75}));cr.scale.set(.6,1.6,.6);put(g,cr,x,y-.06,z);
      const c2=cr.clone();c2.scale.set(.5,1.1,.5);c2.position.set(x*.96,y-.15,z*.96);g.add(c2);}
    if(t<2){for(let i=0;i<4;i++){const a=i/4*Math.PI*2;const arm=new T.Mesh(new T.CylinderGeometry(.007,.007,.2,6),brass());arm.position.set(Math.cos(a)*(R+.08)/2,y-.06+.0,Math.sin(a)*(R+.08)/2);arm.rotation.z=Math.PI/2;arm.rotation.y=-a;arm.scale.y=(R+.1)/.2;g.add(arm);}}}
  const dr=new T.Mesh(new T.OctahedronGeometry(.07,0),new T.MeshStandardMaterial({color:'#e8f4ff',roughness:.05,transparent:true,opacity:.8}));dr.scale.set(.7,2,.7);put(g,dr,0,.1,0);}
function ringChandelier(g,col){const h=1.0;
  for(const a of[0,2.1,4.2]){const x=Math.cos(a)*.35,z=Math.sin(a)*.35;cy(g,.004,.004,h-.4,'#222',x,(h+.4)/2,z);}
  cy(g,.07,.07,.02,'#222',0,h-.01,0);
  for(const[R,y]of[[.45,.42],[.3,.3]]){const r=new T.Mesh(new T.TorusGeometry(R,.015,8,40),gl(col));r.rotation.x=Math.PI/2;put(g,r,0,y,0);
    const r2=new T.Mesh(new T.TorusGeometry(R,.025,8,40),mat('#1b1c20',.4,.6));r2.rotation.x=Math.PI/2;put(g,r2,0,y+.03,0);}
}
function pendantTrio(g,col){const h=1.2;
  cy(g,.2,.2,.03,'#222',0,h-.015,0);
  [[-.28,.5],[0,.7],[.28,.4]].forEach(([x,y])=>{cy(g,.004,.004,h-y-.1,'#222',x,(h+y+.1)/2,0);
    const sh=new T.Mesh(new T.SphereGeometry(.12,20,14,0,Math.PI*2,0,Math.PI*.62),new T.MeshStandardMaterial({color:'#f4efe4',roughness:.4,side:T.DoubleSide}));put(g,sh,x,y+.05,0);
    bulb(g,col,x,y-.02,0,.06);});}
function globePendant(g,col){const h=1.0;cy(g,.004,.004,h-.3,'#222',0,(h+.3)/2,0);cy(g,.04,.04,.03,BR,0,h-.01,0,{mat:brass()});
  const s=new T.Mesh(new T.SphereGeometry(.2,24,18),new T.MeshStandardMaterial({color:'#fff7e6',emissive:col||'#ffe2a8',emissiveIntensity:.9,roughness:.3,transparent:true,opacity:.92}));put(g,s,0,.3,0);
  const cap=new T.Mesh(new T.CylinderGeometry(.05,.05,.05,14),brass());put(g,cap,0,.5,0);}
function arcLamp(g,col){cy(g,.2,.22,.04,'#222',.0,.02,0);cy(g,.012,.012,1.9,'#ccc',-.0,.97,0);
  const arc=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,1.92,0),new T.Vector3(.75,2.3,0),new T.Vector3(1.26,1.75,0)),20,.012,6),mat('#ccc',.2,.8));put(g,arc,0,0,0);
  const sh=new T.Mesh(new T.SphereGeometry(.17,20,14,0,Math.PI*2,0,Math.PI*.6),new T.MeshStandardMaterial({color:'#f2ede1',roughness:.4,side:T.DoubleSide}));put(g,sh,1.26,1.62,0);bulb(g,col,1.26,1.6,0,.05);}
function brassFloor(g,col){cy(g,.16,.18,.03,BR,0,.015,0,{mat:brass()});cy(g,.014,.014,1.5,BR,0,.78,0,{mat:brass()});
  const sh=new T.Mesh(new T.CylinderGeometry(.12,.2,.28,22,1,true),new T.MeshStandardMaterial({color:'#f6ecd4',emissive:col||'#ffe2a8',emissiveIntensity:.5,side:T.DoubleSide,roughness:.5}));put(g,sh,0,1.62,0);bulb(g,col,0,1.6,0,.05);}
function crystalTable(g,col){cy(g,.09,.11,.04,BR,0,.02,0,{mat:brass()});
  const v=new T.Mesh(new T.SphereGeometry(.09,16,12),new T.MeshStandardMaterial({color:'#dff0ff',roughness:.05,metalness:.1,transparent:true,opacity:.7}));v.scale.y=1.5;put(g,v,0,.16,0);
  cy(g,.07,.12,.15,'#f6efe0',0,.37,0,{mat:new T.MeshStandardMaterial({color:'#fff4dc',emissive:col||'#ffe2a8',emissiveIntensity:.45,roughness:.5})});}
const reg=(id,name,w,d,h,fn,o)=>OW.FURN.push(Object.assign({id,cat:'light',name,tag:'Lights',w,d,h,fn,col:'#ffe2a8'},o||{}));
reg('chandelier_crystal','Crystal chandelier',1.0,1.0,1.3,crystalChandelier,{ceil:true,floor:true});
reg('chandelier_ring','Modern ring chandelier',1.0,1.0,1.0,ringChandelier,{ceil:true,floor:true});
reg('pendant_trio','Pendant trio',.8,.4,1.2,pendantTrio,{ceil:true,floor:true});
reg('pendant_globe','Globe pendant',.45,.45,1.0,globePendant,{ceil:true,floor:true});
reg('arc_lamp','Arc floor lamp',1.5,.4,1.95,arcLamp);
reg('brass_floor_lamp','Brass floor lamp',.4,.4,1.75,brassFloor);
reg('crystal_lamp','Crystal table lamp',.26,.26,.5,crystalTable,{surface:true,floor:false});
if(!OW.CATS.some(c=>c[0]==='light'))OW.CATS.splice(4,0,['light','Lights']);
/* wall pieces */
const D=(id,name,w,h)=>OW.DECOR.push({id,cat:'wall',name,w,h,deco:true});
D('led_strip','LED strip light',1.6,.06);D('led_strip_tall','Vertical LED strip',.06,1.6);D('wall_sconce','Brass wall sconce',.2,.3);D('led_frame','LED panel frame',.9,.6);
})();
