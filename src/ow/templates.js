/* ---------- ready-made rooms: one tap furnishes a room for an interest ---------- */
(function(){
if(typeof OW==='undefined')return;
const S=OW.SIZES.large;
const PI=Math.PI;
function build(def){
  const f=(type,x,z,rot,o)=>Object.assign({id:uuid(),kind:'furniture',type,x,y:0,z,rot:rot||0,scale:1,color:null,z_index:0,props:{}},o||{});
  const d=(type,wall,x,y,o)=>{const dd=OW.decor(type);return Object.assign({id:uuid(),kind:'decor',type,wall,x,y,z:0,rot:0,scale:1,width:dd.w,height:dd.h,frame:dd.frame||null,color:null,z_index:5,props:{}},o||{});};
  const items=def.items(f,d);
  /* every ready-made room also gets a hanging light, a real plant and a glow strip, placed where nothing stands */
  const free=(x,z,r)=>!items.some(i=>i.kind==='furniture'&&Math.abs(i.x-x)<r&&Math.abs(i.z-z)<r);
  const acc={midnight:'#7b4dff',forest:'#3ddc97',sunset:'#ff7a1a',studio:'#ff7ab8',lagos:'#ffd23f'}[def.theme]||'#7b4dff';
  items.push(f(def.theme==='midnight'?'chandelier_ring':'pendant_globe',0,0.2));
  [[3.7,-3.2],[-3.7,-3.2],[3.8,2.2],[-3.8,2.2]].some(([x,z])=>free(x,z,1.0)&&items.push(f(def.theme==='studio'||def.theme==='lagos'?'fiddle_fig':'monstera',x,z)));
  const pt={football:'sports_poster',sports:'sports_poster',basketball:'sports_poster',music:'music_poster',fashion:'fashion_poster',movies:'movie_poster',film:'movie_poster'}[def.key]||'poster';
  [-2.7,2.7].forEach(x=>{if(!items.some(i=>i.kind==='decor'&&(i.wall||'back')==='back'&&Math.abs(i.x-x)<.9))items.push(d(OW.decor(pt)?pt:'poster','back',x,1.55));});
  if(!items.some(i=>i.type==='led_strip'))items.push(d('led_strip','back',0,2.75,{color:acc,width:2.4}));
  return{room:{size:'large',width:S.w,depth:S.d,height:S.h,theme:Object.assign({key:def.theme,hide:{window:true}},def.floor?{floor:def.floor}:{}),categories:[def.tag]},items};
}
const neon=(d,text,color,x)=>d('neon','back',x||0,2.2,{title:text,color,width:Math.min(2.4,.4+text.length*.17),height:.36});
OW.TEMPLATES=[
 {key:'music',tag:'Music',name:'Music studio',theme:'midnight',items:(f,d)=>[f('rug_ivory',0,-1.2),f('guitar_acoustic',-1.4,-3.1,.12),f('guitar_electric',-.85,-3.15,-.1),f('drum_kit',1.35,-2.5),f('guitar_amp',-.2,-3.3),f('record_player',-.2,-3.3),f('mic_stand',.7,-1.9,-.3),f('keyboard_piano',-3.4,-1.2,PI/2),f('speaker',-3.9,-3.3),f('speaker',3.9,-3.3),f('beanbag',-1.7,-.9,0,{color:'#ff3d81'}),neon(d,'MUSIC','#ff3d81'),d('wall_light','back',-2.6,1.8),d('wall_light','back',2.6,1.8)]},
 {key:'sports',tag:'Sports',name:'Sports den',theme:'forest',items:(f,d)=>[f('rug_ivory',0,-1),f('trophy_shelf',-1.6,-3.3),f('dumbbell_rack',.9,-3.3),f('boxing_bag',2.2,-2.6),f('football',.2,-1.6),f('basketball',-.7,-1.2),f('jersey_stand',-3.4,-2.2,PI/2),f('bar_stool',1.4,-1.6),neon(d,'SPORTS','#3ddc97')]},
 {key:'football',tag:'Football',name:'Football fan',theme:'forest',floor:'#6f9a4b',items:(f,d)=>[f('rug_ivory',0,-1.4),f('goal_mini',0,-3.0),f('football',.5,-1.9),f('jersey_stand',-1.7,-3.2,0,{color:'#c4202f'}),f('jersey_stand',1.7,-3.2,0,{color:'#2f9e44'}),f('trophy_shelf',3.9,-1.4,-PI/2),f('tv_stand',-3.9,-.6,PI/2),f('tv',-3.9,-.6,PI/2),f('armchair',3.5,.5,-PI/2,{color:'#2f6b4f'}),neon(d,'FOOTBALL','#ffd23f')]},
 {key:'basketball',tag:'Basketball',name:'Basketball court',theme:'sunset',items:(f,d)=>[f('rug_ivory',0,-1.3),f('hoop',1.0,-3.1),f('basketball',-.3,-1.8),f('basketball',1.7,-1.4),f('jersey_stand',-1.7,-3.2,0,{color:'#ff7a1a'}),f('shoe_rack',-.4,-3.3),f('trophy_shelf',2.8,-3.3),f('bar_stool',-3.2,-1.4),neon(d,'BASKETBALL','#ff7a1a',-1.0)]},
 {key:'movies',tag:'Movies',name:'Home cinema',theme:'midnight',items:(f,d)=>[f('rug_ivory',0,-1),f('tv_stand',0,-3.3),f('tv',0,-3.3),f('clapperboard',.55,-3.3),f('popcorn_machine',-1.7,-3.1),f('director_chair',-.8,-1.6,.15),f('director_chair',.8,-1.6,-.15),f('coffee_table',2.0,-1.5),f('film_projector',2.0,-1.5),neon(d,'CINEMA','#ff3b30')]},
 {key:'anime',tag:'Anime',name:'Anime corner',theme:'studio',items:(f,d)=>[f('rug_ivory',0,-1.2),f('tv_stand',-1.1,-3.3),f('anime_figure',-1.5,-3.3,0,{color:'#3d7bff'}),f('anime_figure',-1.1,-3.3,0,{color:'#ff5e9c'}),f('anime_figure',-.7,-3.3,0,{color:'#ffd23f'}),f('katana_stand',-1.1,-2.95),f('gaming_desk',1.2,-3.2),f('monitor',1.2,-3.3),f('gaming_acc',1.2,-3.0),f('gaming_chair',1.2,-2.2,PI),f('beanbag',-1.4,-.8,0,{color:'#ff5e9c'}),f('beanbag',.7,-.9,0,{color:'#3d7bff'}),neon(d,'ANIME','#ff5e9c')]},
 {key:'gaming',tag:'Gaming',name:'Gaming den',theme:'midnight',items:(f,d)=>[f('rug_ivory',0,-1),f('gaming_desk',0,-3.2),f('monitor',-.4,-3.3),f('monitor',.4,-3.3),f('gaming_acc',0,-3.0),f('gaming_chair',0,-2.2,PI),f('arcade_machine',-1.55,-3.1),f('arcade_machine',-2.35,-3.1,.1,{color:'#ff3d81'}),f('beanbag',1.9,-1.2,0,{color:'#3ddc97'}),f('tv_stand',3.9,-.8,-PI/2),f('tv',3.9,-.8,-PI/2),f('console',3.9,-.2,-PI/2),neon(d,'GAME ON','#3ddc97')]},
 {key:'fashion',tag:'Fashion',name:'Fashion studio',theme:'studio',items:(f,d)=>[f('rug_ivory',0,-1.2),f('clothes_rack',-1.4,-3.2),f('mannequin',.2,-3.1,0,{color:'#c4202f'}),f('mannequin',.9,-3.0,-.2,{color:'#1d3557'}),f('shoe_rack',2.2,-3.3),f('dresser',-3.7,-1.4,PI/2),f('mirror_floor',3.8,-1.4,-PI/2),f('pouf',0,-1.2,0,{color:'#f4a1c0'}),neon(d,'FASHION','#ffd23f')]},
 {key:'travel',tag:'Travel',name:'Travel lounge',theme:'sunset',items:(f,d)=>[f('rug_ivory',0,-1),f('suitcase',-1.3,-3.2,.1,{color:'#2a9d8f'}),f('suitcase',-.7,-3.2,-.12,{color:'#e63946'}),f('sofa',1.8,-3.0),f('coffee_table',0,-1.2),f('globe',0,-1.2),f('backpack',.35,-1.2),f('plant',3.5,-3.2),f('plant',-3.5,-3.2),d('wall_shelf','back',-2.4,1.6),neon(d,'TRAVEL','#3ddc97')]},
 {key:'photography',tag:'Photography',name:'Photo studio',theme:'studio',items:(f,d)=>[f('rug_ivory',0,-1.4),f('armchair',0,-3.2,0,{color:'#2f6b4f'}),f('tripod_camera',-1.2,-1.6),f('ring_light',1.6,-2.6),f('softbox_light',2.8,-3.0),f('softbox_light',-2.6,-3.0),f('plant',-3.6,-3.2),f('floor_lamp',3.6,-1.2),neon(d,'STUDIO','#ffffff')]},
 {key:'books',tag:'Books',name:'Library',theme:'lagos',items:(f,d)=>[f('rug_ivory',0,-1),f('bookcase_tall',-1.3,-3.4),f('bookcase_tall',0,-3.4),f('bookcase_tall',1.3,-3.4),f('library_ladder',2.3,-3.3),f('armchair',-2.5,-1.4,.6,{color:'#8a5a34'}),f('floor_lamp',-3.4,-2.2),f('coffee_table',-1.2,-1.2),f('book_stack',-1.2,-1.2),f('plant',3.6,-2.0),d('neon','back',0,2.6,{title:'READ',color:'#ffd23f',width:.9,height:.34})]},
 {key:'technology',tag:'Technology',name:'Tech lab',theme:'midnight',items:(f,d)=>[f('rug_ivory',0,-1),f('server_rack',-2.1,-3.2),f('server_rack',-1.4,-3.2),f('gaming_desk',1.2,-3.2),f('laptop',.8,-3.2),f('printer_3d',1.6,-3.2),f('drone',1.2,-2.95),f('gaming_chair',1.2,-2.2,PI),f('robot_buddy',-.3,-1.5,.3),f('monitor',2.4,-3.3,0),neon(d,'TECH','#3b82f6')]},
 {key:'lifestyle',tag:'Lifestyle',name:'Wellness corner',theme:'forest',items:(f,d)=>[f('rug_ivory',0,-1),f('coffee_bar',-1.0,-3.3),f('yoga_set',1.5,-1.8),f('coffee_table',-.5,-1.0),f('candles',-.5,-1.0),f('plant',2.6,-3.2),f('plant',-3.6,-3.2),f('plant',3.6,-.5),f('pouf',-1.6,-1.0,0,{color:'#ffd23f'}),f('floor_lamp',3.5,-3.1),neon(d,'GOOD VIBES','#ff7a6b',.2)]},
 {key:'art',tag:'Art',name:'Art studio',theme:'studio',items:(f,d)=>[f('rug_ivory',0,-1.2),f('easel',-1.2,-2.7,.1),f('easel',.4,-3.0,-.15),f('art_table',2.3,-3.1),f('bar_stool',1.4,-2.0,0,{color:'#6c4bff'}),f('plant',-3.4,-3.2),f('floor_lamp',3.6,-1.5),neon(d,'ART','#6c4bff')]},
 {key:'food',tag:'Food',name:'Kitchen and grill',theme:'sunset',items:(f,d)=>[f('rug_ivory',0,-.8),f('kitchen_island',0,-2.7),f('fruit_bowl',-.4,-2.7),f('bar_stool',-.6,-1.7),f('bar_stool',0,-1.7),f('bar_stool',.6,-1.7),f('pizza_oven',-1.95,-3.0),f('bbq_grill',1.95,-3.0),f('plant',3.6,-1.4),neon(d,'FOOD','#ff7a1a',0)]}
];
OW.templateBuild=key=>{const t=OW.TEMPLATES.find(x=>x.key===key);return t?build(t):null;};
})();
