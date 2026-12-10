const photograph='https://drive.google.com/file/d/1CnhtrNuhil5xUS38YMSBtFyT7mm7hmXo/view';
const facadeEngineer='https://www.kub-fassadentechnik.at/referenzen/rbz-realschule-mit-bildungszentrum';
const engineer='https://www.fischer-leisering.de/projekte/detail/neubau-realschule-dollinger-ganztageszentrum-und-sporthalle/';
const maker='https://metalltech.nl/project/raumliches-bildungszentrum/';
const installation='https://metalltech-expandedmetal.com/services/';
const floorHeight=3.85,sideLength=(835-451)*.143,pitch=sideLength/Math.round(sideLength/2.45),screenWidth=pitch*.37;
const estimated=(size,source=installation)=>({basis:'estimated',size,source});
function box(g,n,x0,x1,y0,y1,d0,d1,c){g.box(n,[(x1+x0)/2,(y1+y0)/2,(d1+d0)/2],[x1-x0,y1-y0,d1-d0],c);}
function diamonds(g,x0,x1,y0,y1){
 const cols=8,p=(x1-x0)/cols,rows=Math.round((y1-y0)/(.27*p)),h=(y1-y0)/rows;
 const points=[],ids=new Map(),skin=[],boundary=new Map();
 const vertex=([x,y])=>{
  const key=[x,y].map(n=>Math.round(n*1e7)).join(',');
  if(!ids.has(key)){ids.set(key,points.length);points.push([x,y,-.079+.0025*Math.cos(Math.PI*(y-y0)/h)]);}
  return ids.get(key);
 };
 function trim(poly,axis,value,sign){
  const out=[];
  for(let j=0;j<poly.length;j++){
   const a=poly[j],b=poly[(j+1)%poly.length],da=(a[axis]-value)*sign,db=(b[axis]-value)*sign;
   if(da>=0)out.push(a);
   if(da*db<0)out.push(a.map((v,i)=>v+(b[i]-v)*da/(da-db)));
  }return out;
 }
 for(let j=0;j<=rows;j++)for(let k=-1;k<=cols;k++){
   const x=x0+(k+(j%2?.5:0))*p,y=y0+j*h;
   const ring=[[x+p/2,y],[x,y+h],[x-p/2,y],[x,y-h]];
   const inner=ring.map(([u,v])=>[x+.78*(u-x),y+.78*(v-y)]);
   for(let i=0;i<4;i++){
    const n=(i+1)%4;let poly=[ring[i],ring[n],inner[n],inner[i]];
    for(const [axis,val,sign] of [[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]])poly=trim(poly,axis,val,sign);
    const f=[...new Set(poly.map(vertex))];if(f.length<3)continue;skin.push(f);
    for(let k=0;k<f.length;k++){
     const a=f[k],b=f[(k+1)%f.length],key=a<b?a+':'+b:b+':'+a;
     if(!boundary.delete(key))boundary.set(key,[a,b]);
    }
   }
 }
 const count=points.length,vertices=[...points,...points.map(([x,y,z])=>[x,y,z-.0023])];
 const faces=[...skin,...skin.map(f=>f.map(i=>i+count).reverse())];
 for(const [a,b] of boundary.values())faces.push([a,a+count,b+count,b]);
 g.mesh('Open expanded-metal sheet',vertices,faces,'#abbb6b');
}
function frame(z,x,u,level,index){
 const y=level*floorHeight,top=y+floorHeight-.055,bt=y+.10,s=x+screenWidth,unit='E '+(index+1)+' / level '+(level+2),scr=unit+' mesh',gl=unit+' window';
 z.part('panel',scr,'Expanded metal · open strands',estimated('Eight diamond openings across this proportioned panel, traced from close-up. Strand gauge and relief estimated.',photograph),g=>diamonds(g,x+.042,s-.042,bt+.03,top-.03));
 z.part('finish',scr,'Orange blades at both edges of green screen',estimated('Blade depths proportional to the photograph. Metal stock gauge estimated at 3 mm.',photograph),g=>{
  for(const e of [x+.020,s-.020]){
   box(g,'Projecting vertical blade',e-.002,e+.002,bt,top,-.32,.004,'#dd8a38');
   box(g,'Folded rear return',e+.002,e+.032,bt,top,-.32,-.317,'#c27c3d');
  }
 });
 z.part('joint',scr,'Frame retaining each expanded-metal sheet',estimated('Estimated 30 mm wide folded frame; head and sill profiles simplified. Outer edge visible in the photo.'),g=>{
  for(const yy of [bt+.015,top-.015])box(g,'Horizontal edge flange',x+.042,s-.042,yy-.015,yy+.015,-.11,-.080,'#78836d');
  for(const xx of [x+.032,s-.032])box(g,'Side flange at orange blade',xx-.010,xx+.010,bt,top,-.11,-.080,'#78836d');
 });
 z.part('backing',scr,'Opaque weather enclosure behind the screen',estimated('KuB identifies the opaque backing. A 160 mm assembly envelope is shown; its material sequence and thickness are unresolved.',facadeEngineer),g=>
  box(g,'Opaque wall construction envelope',x+.018,s-.018,bt,top,-.50,-.34,'#aaa89d'));
 z.part('panel',gl,'Glazed bay and openable sash',estimated('Glazing and operable inserts documented by KuB. Glass and frame depths are proportional.',facadeEngineer),g=>{
  box(g,'Glass extent',s+.047,u-.047,bt+.046,top-.046,-.351,-.335,'#76959d');
  for(const xx of [s+.025,u-.025])box(g,'Window jamb',xx-.022,xx+.022,bt,top,-.396,-.325,'#4c585a');
  for(const yy of [bt+.024,top-.024])box(g,'Horizontal sash member',s+.047,u-.047,yy-.022,yy+.022,-.396,-.325,'#4c585a');
 });
 if(index===1 || level===1){
  const bid=unit+' blind',bottomSlat=bt+(index?1.1:2.25);
  z.part('support',bid,'Blind head housing below the horizontal floor band',estimated('The close-up shows a dark continuous head cover over the blind. Fold, depth and sheet gauge are proportional. The concealed fixing to the band is unresolved.',photograph),g=>{
   const left=s+.037,right=u-.037,base=top-.16;
   box(g,'Metal head cover · face',left,right,base,top+.035,-.153,-.151,'#59616a');
   box(g,'Metal head cover · upper return',left,right,top+.033,top+.035,-.230,-.153,'#69727c');
   box(g,'Metal head cover · underside return',left,right,base,base+.002,-.204,-.153,'#68717b');
  });
  z.part('support',bid,'Blind suspension lines',estimated('Vertical ladder lines and the head cover are visible in the façade photograph. Cord material, gauge and the concealed lift mechanism are unresolved.',photograph),g=>{
   for(const fraction of [.26,.74]){
    const x=s+(u-s)*fraction;
    g.tube('Suspension line behind the slats',[x,bottomSlat,-.178],[x,top+.033,-.178],.0015,'#646b71');
   }
  });
  z.part('finish',unit+' blind','External blind on the glazed bay',estimated('Dark horizontal outside blinds documented in the facade photograph. Blade gauge and deployment are illustrative.',photograph),g=>{
   for(let yy=top-.09;yy>bt+(index?1.1:2.25);yy-=.089){
    g.plate('Formed blind slat',[[s+.047,yy,-.155],[u-.047,yy,-.155],[u-.047,yy-.031,-.211],[s+.047,yy-.031,-.211]],[0,-.0015,0],'#505b60');
   }
  });
 }
 for(const [j,xx] of [x+.085,s-.085].entries()){
  z.part('fixing',scr,'Mesh frame to rail · teaching fixing',estimated('Estimated 6 mm fixing through lower and upper frame flanges. Actual fastener and quantity unresolved.'),g=>{
   for(const yy of [bt+.018,top-.017])g.tube('Estimated fixing shaft',[xx,yy,-.076],[xx,yy,-.157],.003,'#88908b');
  });
 }
}
export default {captions:{
  3:"An orange blade separates the green expanded-metal sheet from the neighboring window and blind. At the floor band, the upper and lower screens terminate in separate horizontal edge frames.",
  4:"Cut across the blade to see its projection beyond the open mesh. The mesh stands off the opaque backing while the neighboring blind sits in front of the glazing.",
  5:"Follow the mesh edge frame to the horizontal rail and back to the concrete slab. The engineer confirms the suspended screen system, although the rail section, bracket and anchor dimensions remain unresolved."
 },
 label:'East classroom wing · two screen-and-window units over two floors',
 origin:[(397-200)*.143,3.85,(451-405)*.143+7*pitch],along:[0,1],outward:[1,0],
 extent:[0,2*pitch,0,2*floorHeight],skin:[-.51,.02],focus:[screenWidth,3.85],detail:[2.10,2.05],source:photograph,
 note:'The east teaching wing is registered to its upper-floor plan and horizontal floor bands. Each mesh sheet has a real open section alongside a glazed bay. KuB confirms a suspended outer screen. The internal bracket and fixing geometry is a labeled teaching estimate. Metalltech reports 5.5 m panels elsewhere; this zone follows the proportional floor rhythm.',
 build(z){
 const frameSpec=estimated('Proportional slab section. The structural engineer confirms point-supported concrete flat slabs.',engineer);
 for(let j=0;j<=2;j++){
  const y=floorHeight*j,uid='Floor '+(j+2);
  z.part('primary',uid,'Reinforced-concrete flat slab receiver',frameSpec,g=>box(g,'Slab edge',0,2*pitch,y-.27,y,-1.06,-.386,'#bcbbae'));
  z.part('support',uid,'Continuous support rail at floor band',estimated('Horizontal rail shown where edge band crosses the floors. Estimated 80 × 55 mm rail envelope.'),g=>{
   box(g,'Rail web',0,2*pitch,y-.093,y+.138,-.148,-.144,'#727d7b');
   for(const yy of [y-.093,y+.133])box(g,'Rail flange',0,2*pitch,yy,yy+.005,-.148,-.095,'#727d7b');
  });
  for(const x of [.085,screenWidth-.085,pitch+.085,pitch+screenWidth-.085]){
   const ss=estimated('Conceptual slab-edge angle and fastener positions. Shop bracket and anchors unresolved.');
   z.part('support',uid,'Bracket between secondary rail and concrete slab',ss,g=>{
    box(g,'Bracket foot against concrete',x-.042,x+.042,y-.195,y-.015,-.391,-.383,'#7e8989');
    box(g,'Bracket web reaching rail',x-.008,x+.008,y-.052,y-.022,-.386,-.143,'#7e8989');
   });
   z.part('fixing',uid,'Bracket-to-slab anchor · teaching estimate',ss,g=>g.tube('Anchor axis',[x,y-.118,-.51],[x,y-.118,-.378],.005,'#9b9b8c'));
  }
 }
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)frame(z,i*pitch,(i+1)*pitch,j,i);
 }};
