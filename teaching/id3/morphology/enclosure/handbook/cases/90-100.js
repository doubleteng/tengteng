import {boundary,edge,face,floor,rect,vNote} from './panel-geometry-four.js';

const scale=.131;
const point=([x,z])=>[(x-450)*scale,(z-280)*scale];
const plan=points=>points.map(point);
const perimeter=plan([[83,103],[453,103],[453,309],[674,309],[749,116],[821,144],[701,444],[373,444],[373,239],[223,239],[223,444],[83,444]]);
const warehouse=plan([[482,102],[683,102],[637,252],[482,252]]);
// The inner lines of the trellis in the roof plan define the two upper setbacks.
const roofs=[
  [[83,103],[148,168],[148,444],[83,444]],
  [[148,168],[410,178],[372,239],[223,239]],
  [[410,178],[453,103],[453,309],[414,383]],
  [[414,383],[688,383],[701,444],[373,444]],
  [[674,309],[749,116],[784,130],[688,383]]
].map(plan);
const slopes=[
 [[83,103],[453,103],[410,178],[148,168]],
 [[223,239],[223,444],[148,444],[148,168]],
 [[373,444],[373,239],[410,178],[414,383]],
 [[453,309],[674,309],[688,383],[414,383]],
 [[821,144],[701,444],[688,383],[784,130]]
].map(plan);
const L=[0,3.7,6.65,9.6,12.55,15.5,18.45,21.4];
const coal='#383d42',fold='#52595b',clip='#9a9d94',win='#88a3aa',brick='#9f7560',base='#c5c2b5';
function xyz(p,y){return [p[0],y,p[1]];}
function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t);}
function ground(g){
 const centers=[[72,132],[121,132],[159,132],[224,132],[436,132],[451,147],[72,204],[120,204],[159,204],[451,191],[72,255],[120,255],[159,255],[451,264],[72,307],[120,307],[159,307],[391,307],[437,307],[451,291],[72,358],[120,358],[159,358],[437,336],[451,350],[504,350],[518,336],[555,350],[569,336],[621,336],[72,409],[120,409],[159,409],[503,401],[555,401],[606,401],[72,465],[120,465],[159,465],[452,451],[467,465],[489,465],[504,451],[540,465],[555,451],[591,465],[606,451],[733,138],[764,151],[784,214],[725,246],[765,262],[706,294],[746,310],[686,342],[728,358],[668,389],[709,406],[657,452],[688,457]];
 centers.forEach(([x,z],i)=>{let a=point([x,z-23]);const lean=[0,8,55].includes(i);g.beam(lean?'Inclined support at grade':'Ground-floor column from plan',xyz([a[0]+(lean?1.4:0),a[1]],0),xyz(a,L[1]),.39,.48,base);});
}
function shellWall(g,a,b,lo,hi,col,name){
 let e=edge(point(a),point(b));face(g,name,e,0,e.length,lo,hi,.18,col);
}
function frame(g){
 ground(g);
 for(let k=1;k<=5;k++)floor(g,'Residential floor plate · level '+(k+1),perimeter,L[k]-.19,.19,base);
 for(let k=6;k<8;k++){
  roofs.forEach((p,i)=>floor(g,'Upper setback · wing '+(i+1),p,L[k]-.2,.2,base));
  if(k===6)slopes.forEach(([a,b,c,d])=>floor(g,'Upper terrace-room footprint',[mix(a,d,.5),mix(b,c,.5),c,d],L[k]-.2,.2,base));
 }
 // The hatched cross-walls and spine are taken from the level-three plan.
 for(const [a,b] of [[[149,168],[447,168]],[[148,174],[148,442]],[[445,172],[445,379]],[[447,379],[681,379]],[[681,378],[776,138]]])shellWall(g,a,b,L[1],L[5],base,'Corridor spine · position from level three');
 for(const q of [[[200,104],[200,169]],[[251,104],[251,171]],[[302,104],[302,173]],[[356,104],[356,174]],[[402,104],[402,174]],[[83,240],[148,240]],[[83,303],[148,303]],[[83,376],[148,376]],[[503,309],[503,379]],[[559,309],[559,379]],[[612,309],[612,379]]])shellWall(g,q[0],q[1],L[1],L[5],base,'Cross-wall at residential bay');
 for(let k=1;k<=4;k++)floor(g,'Retained warehouse floor line',warehouse,k*3.49-.2,.2,'#ae8569');
 boundary(warehouse,e=>{for(const u of [0,e.length/2])face(g,'Existing warehouse masonry pier',e,u,u+.63,0,14,.58,brick);});
}
const flashingGauge=.000607, glassBuild=.024,flashProjection=.2032;
function solidFaces(g,name,panels,color){
 if(!panels.length)return;
 const vertices=[],faces=[];
 for(const [front,back] of panels){
  const n=front.length,j=vertices.length;
  vertices.push(...front,...back);
  faces.push(front.map((_,i)=>j+i),back.map((_,i)=>j+2*n-1-i));
  for(let i=0;i<n;i++)faces.push([j+i,j+(i+1)%n,j+(i+1)%n+n,j+i+n]);
 }
 g.mesh(name,vertices,faces,color);
}
function foldProfile(v,base=.145,d=flashProjection){
 let t=flashingGauge;
 return [[v,base],[v+.043,base],[v+.043,base+.027],[v+.008,base+d],[v-.016,base+d],[v-.016,base+d-t],[v+.0075,base+d-t],[v+.043-t,base+.027],[v+.043-t,base+t],[v,base+t]];
}
function eaves(g,zone){
 for(const [n,p] of slopes.entries()){
  const [a,b,c,d]=p;const low=L[5],high=L[7];
  let slats=[];
  for(let j=0;j<20;j++){
   let t=j/20,u=(j+.48)/20;const skin=[xyz(mix(a,d,t),low+(high-low)*t),xyz(mix(b,c,t),low+(high-low)*t),xyz(mix(b,c,u),low+(high-low)*u),xyz(mix(a,d,u),low+(high-low)*u)];slats.push([skin,skin.map(([x,y,z])=>[x,y-flashingGauge,z])]);
  }
  solidFaces(g,'Sloped trellis · wing '+(n+1),slats,zone?'#ce8e51':fold);
  let frameCount=Math.ceil(Math.max(edge(a,b).length,edge(d,c).length)/3.5);
  for(let j=0;j<=frameCount;j++)g.beam('Sloped galvanized trellis frame',xyz(mix(a,b,j/frameCount),low),xyz(mix(d,c,j/frameCount),high),.12,.13,clip);
 }
}
function enclosure(g,zone){
 ground(g);
 roofs.forEach((p,i)=>floor(g,'Roof behind terrace '+(i+1),p,L[7]-.14,.14,'#666c69'));
 const entryZones=[
  [[163,170],[220,143],[374,143],[440,183],[440,263],[221,263],[221,411],[162,411]],
  [[375,357],[452,357],[452,432],[375,466]],[[685,340],[723,209],[735,214],[818,172],[766,326]]
 ];
 entryZones.forEach(poly=>boundary(plan(poly.map(([x,z])=>[x,z-23])),e=>{
  const n=Math.max(1,Math.round(e.length/2.5));
  for(let j=0;j<n;j++)face(g,'Recessed ground-floor occupied enclosure',e,j*e.length/n,(j+1)*e.length/n-.04,.1,L[1]-.21,glassBuild,win);
 }));
 roofs.forEach(p=>boundary(p,e=>{
  let n=Math.max(1,Math.round(e.length/3.65));
  for(let j=0;j<n;j++){
   face(g,'Upper storey · glazing and cladding behind trellis',e,j*e.length/n+.015,(j+1)*e.length/n-.015,L[5],L[7]-.16,j%2===0?glassBuild:flashingGauge,j%2===0?win:coal);
  }
 }));
 boundary(perimeter,(e,idx)=>{
  const bays=Math.max(1,Math.round(e.length/3.65)),w=e.length/bays;
  for(let k=1;k<=4;k++){
   const slats=[],glassPanels=[];
   for(let j=0;j<bays;j++){
    const u=j*w,v=(j+1)*w;const punched=idx!==4 && ((j+k)%2===0);
    if(punched){
     const pane=z=>[e.p(u+.03,L[k]+.56,z),e.p(v-.03,L[k]+.56,z),e.p(v-.03,L[k+1]-.26,z),e.p(u+.03,L[k+1]-.26,z)];
     glassPanels.push([pane(-.11),pane(-.11-glassBuild)]);
    }
    for(let r=0;r<17;r++){
     const y=L[k]+(r+.28)*(L[k+1]-L[k])/17;
     if(punched&&y>L[k]+.48&&y<L[k+1]-.34)continue;
     const left=j===0?u:u+(r%2?.075:-.075)+.004;
     const right=j===bays-1?v:v+(r%2?.075:-.075)-.004;
     const profile=foldProfile(y);
     slats.push([profile.map(([v,d])=>e.p(left,v,d)),profile.map(([v,d])=>e.p(right,v,d))]);
    }
   }
   solidFaces(g,'Folded flashing courses · façade '+(idx+1),slats,zone?'#ba7851':fold);
   solidFaces(g,'Residential window openings',glassPanels,zone?'#589caa':win);
  }
  face(g,'Lower slab fascia',e,0,e.length,L[1]-.25,L[1],.12,base);
 });
 eaves(g,zone);
 // The heritage fabric remains physically separate from the new wings.
 boundary(warehouse,(e,i)=>{
  let count=[6,5,5,5][i],w=e.length/count;
  for(let k=0;k<4;k++){
   face(g,'Heritage brick spandrel',e,0,e.length,k*3.5,k*3.5+1,.32,zone?'#976a54':brick);
   for(let j=0;j<count;j++){
    face(g,'Existing masonry pier',e,j*w,j*w+.32*w,k*3.5+1,(k+1)*3.5,.32,brick);
    face(g,'Warehouse window',e,j*w+.32*w,(j+1)*w,k*3.5+1,(k+1)*3.5,.03,win,-.12);
   }
  }
 });floor(g,'Warehouse roof',warehouse,14,.12,'#85847c');
}
function brake(g,name,x,y,z,length,depth=.203,color=fold){
 // The bent profile is an extruded section. The eight-inch projection is documented.
 const section=foldProfile(0,0,depth).map(([v,d])=>[d,v]);
 g.plate(name,section.map(([d,h])=>[x,y+h,z+d]),[length,0,0],color);
}
function detail(g,v){
 const w=1.43;const pitch=.105;
 if(v===3){
  for(let row=0;row<17;row++){
   const overlap=(row%2?-.11:.11);
   brake(g,'Left brake-formed flashing · finger end',-w,row*pitch,0,w+overlap);
   brake(g,'Neighbour flashing · interleaving end',overlap+.013,row*pitch,0,w-overlap,.203,'#778085');
  }
  for(let x of [-w+.13,-.25,.26,w-.13])g.box('Vertical support clip',[x,.84,-.035],[.036,1.7,.055],clip);
 }else{
  const exp=v===4;
  const f=exp?.68:0;
  const yMin=.1;
  for(let row=0;row<10;row++)brake(g,'Eight-inch brake-shaped flashing',-.68,yMin+row*pitch,f,1.36);
  for(let x of [-.50,.50]){
   g.box('Support clip · stiffens folded component',[x,.565,exp?.06:-.025],[.033,.99,.055],clip);
   g.box('Open galvanized frame · trellis post',[x,.57,exp?-.53:-.095],[.076,1.31,.09],'#79898c');
  }
  g.box('Galvanized frame cross rail',[0,.09,exp?-.53:-.095],[1.39,.078,.09],'#79898c');
  if(!exp)g.box('Floor-edge location from Section 01',[0,-.155,-.58],[1.48,.20,1.06],base);
 }
}
export default {
 title:'90/100 Alexander',architect:'5468796 Architecture',system:'Finger-jointed brake-formed metal',
 sources:[{label:'5468796 · project and street elevations',url:'https://5468796.ca/about/?pro_no=0258'},{label:'Architect’s cladding schematic · A–H',url:'https://drive.google.com/open?id=1otvjrTcL1TItTiS76k-9BiKLmc1Whv-s'},{label:'Project plans, sections and roof plan',url:'https://drive.google.com/drive/folders/1kT377qZWdZN5TLkbpT1Ww0_jnc9pXuKZ'},{label:'Archinect · architect’s construction drawings and completed photographs',url:'https://archinect.com/firms/project/77818/90-100-mixed-use-development/150557629'}],
 views:[
 vNote('Courts, plates and setbacks','Level 01 fixes the exposed column positions. Level 03 and the roof plan locate the courts and wings. The two building sections control the upper setbacks. Floor thicknesses and the warehouse interior framing are unresolved.',2),
 vNote('New wings and retained warehouse','The new residential wings fold around two open courts. The freestanding, four-storey masonry warehouse occupies the street court. The 8 in flashing projection is published. The 24 gauge (0.61 mm) sheet and 24 mm glazing here are indicative. Window bays and terrace strips are proportional.',0),
 vNote('Screen, checkerboard and roof trellis','The cladding drawing separates low-level screens, middle-floor checkerboards and sloping roof screens on a galvanized frame. The street-end face remains opaque while residential bays open in the longer fields.',1),
 vNote('Finger-jointed neighbouring modules','The architect’s 17-part example uses alternating flashing ends to interleave two separately serviceable modules. The colour change identifies the adjacent module. Joint clearances and plate gauge are diagrammatic.',1),
 vNote('Folded strips, clips and open support','The eight-inch brake shape is stiffened by a support clip. This exploded trellis specimen separates the folded strips from the clips and the galvanized frame. It is an open screen; the weathering wall behind occupied rooms has no published layer schedule here.',1),
 vNote('Screen module at the floor edge','At the roof, a lightweight galvanized frame carries the flashing screen. The floor edge follows Section 01. The frame-to-slab fitting, clip dimensions and fasteners are unresolved.',1)],
 build(g,v){if(v===0)frame(g);else if(v<3)enclosure(g,v===2);else detail(g,v);}
};
