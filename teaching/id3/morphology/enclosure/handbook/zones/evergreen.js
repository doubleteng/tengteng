import {planPrism} from '../structural-plates.js';
import {drive,spec,rectangle,glazingSpacer,zoneBox as box} from '../cases/five-wall.js';

const project='https://cladiator.com/wp-content/uploads/2024/06/SlottedZ_RebrandedBrochure_V3.4-1.pdf#page=7';
const catalog='https://cladiator.com/wp-content/uploads/2024/05/CLADIATOR-SLOTTED-Z-SPECIFICATIONS.pdf#page=8';
const guide='https://cladiator.com/wp-content/uploads/2025/08/Slotted-Z-Installation-Instructions-Guide.pdf';
const frame='https://continuingeducation.bnpmedia.com/architect/courses/the-steel-institute-of-new-york/timber-steel-hybrid-buildings/2/';
const photo=drive('1VHz4S72VrmbVFxzTE7ihvkUvOM94uf43');
const h=4.2672,W=12.05,startWindow=10.4,metal='#acb7bb',steel='#607077';
const finish=spec('estimated','End-wall rectangular metal facing from photo. Panel width, 1.5 mm skin and 24 mm folded return are proportional; fabrication schedule unavailable.',photo);
const zspec=spec('product','Slotted-Z FRP, 39 mm exterior flange. Typical stock length 3.048 m. The model uses a 10 mm movement gap per the specification. Field cut locations, slot shape, 102 mm depth and 3 mm walls are illustrative.',catalog);
const skeleton=spec('estimated','Steel frame and 14 ft floor-to-floor height documented; column, girder profiles and end-wall offsets estimated from section and photograph.',frame);
const wool=spec('product','Illustrative 80 mm continuous insulation board between horizontal girts. Project board thickness and composition are unresolved.',guide);
const sub=spec('estimated','A product-guide steel stud and sheathed substrate; 150 mm stud depth, 1.5 mm wall and back-up wall spacing are representative.',guide);
const screws=spec('product','Self-drilling screw through back flange into stud; front flange receives cladding fasteners. Diameter, hidden clip and project fixing schedule are unresolved.',guide);
function sheet(z,id,l,r,b,t){
 const a=l+.008,c=r-.008,f=b+.009,e=t-.009;
 z.part('panel',id,'Formed metal end-wall panel',finish,g=>{
  rectangle(g,'Exterior facing',a,c,f,e,.0985,.10,metal);
  for(const x of [a,c-.0015])rectangle(g,'Side return',x,x+.0015,f,e,.076,.0985,metal);
  for(const x of [a+.0015,c-.035])rectangle(g,'Illustrative concealed fixing flange',x,x+.0335,f+.0015,e-.0015,.076,.0775,metal);
  for(const y of [f,e-.0015])rectangle(g,'End return',a+.0015,c-.0015,y,y+.0015,.076,.0985,metal);
 });
}
function rail(z,x0,x1,y,key,sites){
 const name='Horizontal slotted glass-fibre Z girt';
 z.part('support',key,name,zspec,g=>{
  const g0=-.026,g1=.076,th=.003;
  rectangle(g,'Front flange',x0,x1,y,y+.039,g1-th,g1,'#74739b');
  rectangle(g,'Rear flange',x0,x1,y-.04,y+.001,g0,g0+th,'#777c99');
  let end=x0;
  for(let x=x0+.16;x<x1-.14;x+=.29){
   rectangle(g,'Slotted web',end,x,y,y+th,g0+th,g1-th,'#74739b');
   rectangle(g,'Web at back of slot',x,x+.06,y,y+th,g0+th,g0+.026,'#74739b');
   rectangle(g,'Web at front of slot',x,x+.06,y,y+th,g1-.024,g1-th,'#74739b');
   end=x+.06;
  }
  if(end<x1)rectangle(g,'Z-girt web',end,x1,y,y+th,g0+th,g1-th,'#74739b');
 });
 z.part('fixing',key,'Girt-to-stud and cladding-to-girt fasteners',screws,g=>{
  for(const u of sites.filter(x=>x>=x0&&x<=x1))g.tube('Screw through back flange and sheathing into stud',[u,y-.018,-.063],[u,y-.018,-.021],.0032,steel);
  const panelEdges=[...Array.from({length:8},(_,i)=>startWindow*i/7),W];
  for(const x of panelEdges)for(const u of [x-.028,x+.028])if(u>x0+.008&&u<x1-.008)
   g.tube('Representative fixing behind the folded edge into girt flange',[u,y+.019,.068],[u,y+.019,.081],.003,steel);
 });
}
function window(z,y){
 const a=startWindow,b=W,low=y+.62,top=low+2.18,unit='Window '+y.toFixed(1);
 const win=spec('estimated','Opening follows end photograph; glass, frame and hood dimensions are proportional.',photo);
 for(const d of [-.06,-.036])box(z,'panel',unit,'Insulating glass lite',win,a+.04,b-.04,low+.04,top-.04,d,d+.006,'#648990');
 glazingSpacer(z,unit,win,a+.04,b-.04,low+.04,top-.04,-.054,-.036);
 for(const x of [a,b-.04])box(z,'joint',unit,'Window jamb profile',win,x,x+.04,low,top,-.078,.008,steel);
 for(const v of [low,top-.04])box(z,'joint',unit,'Window head / sill profile',win,a,b,v,v+.04,-.078,.008,steel);
 z.part('finish',unit+' / sunshade','Five projecting timber shade ribs',win,g=>{
  // The hood is framed back to the window, so the five ribs share a return.
  for(const x of [a-.004,b-.025])rectangle(g,'Shade return at window head',x,x+.025,top,top+.042,-.069,.735,steel);
  rectangle(g,'Shade return at jamb',a-.004,a+.015,low,low+.04,-.069,.755,steel);
  for(let n=0;n<5;n++){
   const d=.045+n*.75/5;
   rectangle(g,'Timber head slat',a-.06,b+.06,top,top+.085,d,d+.09,'#af784b');
   rectangle(g,'Timber jamb slat',a-.055,a+.03,low,top,d,d+.11,'#af784b');
  }
 });
}
export default {label:'Classroom end wall · first two upper storeys and hooded window',origin:[32,h,42],along:[1,0],outward:[0,1],
 extent:[0,W,0,2*h],skin:[-.24,.81],focusUnit:'End / 1 / 7',focus:[startWindow-.24,2.74],detail:[2.8,2.17],source:project,
 captions:{
  3:'Seven tall metal faces reach the jamb of the first hooded window. Horizontal Z girts cross both neighbouring panel edges and support each face at intermediate heights.',
  4:'Behind a formed metal facing, the illustrated drained space and FRP girts sit outside continuous board insulation and the air and water barrier. The exact facing build-up at this window is unpublished.',
  5:'Cladiator confirms the school’s Slotted-Z installation. Its guide takes the girt fastener through the sheathing into the supporting stud. The modeled stud track reaches the steel and CLT floor edge. The project-specific hood anchors remain unresolved.'
 },
 note:'Seven facing panels span the broad opaque field to the first hooded window. The construction supplier identifies Slotted-Z subframing on 30,000 ft² of this school. The illustrated horizontal girt, continuous insulation and stud-wall detail follows its product guide. The project-specific girt pitch, end-wall fasteners, panel edge profile and hood anchors remain unverified.',
 build(z){
  const sites=[.04];for(let i=1;i<26;i++)sites.push(startWindow*i/26);sites.push(startWindow,W-.04);
  for(const u of [.25,10.05])box(z,'primary','Steel column '+u,'Steel classroom column',skeleton,u-.115,u+.115,0,2*h,-.515,-.285,steel);
  for(const v of [0,h,2*h]){
   z.part('primary','Floor '+v,'Steel girder at end wall',skeleton,g=>{
    for(const yy of [v-.52,v-.08])rectangle(g,'Girder flange',0,W,yy,yy+.02,-.565,-.235,steel);
    rectangle(g,'Girder web',0,W,v-.50,v-.08,-.409,-.391,steel);
   });
   const fl=spec('drawing','Five-ply CLT floor; ½ in acoustic layer and 2 in concrete topping. CLT section is proportional.',frame);
   box(z,'primary','Floor '+v,'Five-ply CLT deck',fl,0,W,v-.23,v-.0635,-1.55,-.24,'#c9a571');
   box(z,'backing','Floor '+v,'Rubber acoustic underlayment',fl,0,W,v-.0635,v-.0508,-1.55,-.24,'#505855');
   box(z,'backing','Floor '+v,'Concrete topping',fl,0,W,v-.0508,v,-1.55,-.24,'#a6a9a5');
  }
  const girtRows=new Map();
  for(let r=0;r<=2;r++){
   const y=r*h;
   z.part('support','Floor return '+r,'Stud track support at the end girder',sub,g=>{
    rectangle(g,'Edge angle at the upper flange',0,W,y-.060,y+.018,-.244,-.238,steel);
    rectangle(g,'Bearing leg under the stud track',0,W,y+.012,y+.018,-.238,-.055,steel);
   });
  }
  for(let row=0;row<2;row++){
   const y=h*row;
   for(let i=0;i<7;i++)sheet(z,'End / '+(row+1)+' / '+(i+1),startWindow*i/7,startWindow*(i+1)/7,y,y+h);
   sheet(z,'Sill panel '+row,startWindow,W,y,y+.62);sheet(z,'Head panel '+row,startWindow,W,y+2.8,y+h);
   window(z,y);
   for(const u of sites){
    const key='Stud '+u.toFixed(2)+'-'+row;
    z.part('support',key,'Steel stud between decks',sub,g=>{
     const left=u-.019,right=u+.019,back=-.195,face=-.045,t=.0015;
     const section=[[left,back],[right,back],[right,back+t],[left+t,back+t],
      [left+t,face-t],[right,face-t],[right,face],[left,face],[left,back]];
     g.mesh('Cold-formed steel C-stud',...planPrism([section],[y+.0195,y+h-.0265]),steel);
    });
   }
   for(const [b,t,l,r,key] of [[y,y+h,0,startWindow,'field'],[y,y+.62,startWindow,W,'sill'],[y+2.8,y+h,startWindow,W,'head']]){
    const id='Back-up '+row+' '+key;
    box(z,'backing',id,'Exterior sheathing',sub,l,r,b,t,-.045,-.029,'#aaa5ac');
    box(z,'backing',id,'Air and water barrier',spec('drawing','Project construction supplier confirms barrier; modeled at illustrative 1 mm.',project),l,r,b,t,-.029,-.028,'#5b7e9b');
    const n=Math.max(1,Math.ceil((t-b)/.69));
    for(let m=0;m<=n;m++){
     const yy=b+.045+(t-b-.093)*m/n;
     const level=yy.toFixed(6);
     if(!girtRows.has(level))girtRows.set(level,[]);
     girtRows.get(level).push([l,r]);
     if(m<n)box(z,'backing',id,'Continuous board insulation',wool,l+.005,r-.005,yy+.003,yy+(t-b-.093)/n,-.023,.056,'#c5b485');
    }
   }
   for(const [edge,sign] of [[y+.018,1],[y+h-.019,-1]]){
    z.part('support','Track '+edge.toFixed(3),'Stud track at slab edge · illustrative',sub,g=>{
     const sheet=.0015,leg=.026,back=-.198,front=-.042;
     const section=[[0,back],[leg,back],[leg,back+sheet],[sheet,back+sheet],[sheet,front-sheet],[leg,front-sheet],[leg,front],[0,front]];
     g.plate('Folded steel stud track',section.map(([v,d])=>[0,edge+sign*v,d]),[W,0,0],steel);
    });
   }
  }
  for(const [level,fields] of girtRows){
   const runs=[];
   for(const [start,end] of fields.sort((a,b)=>a[0]-b[0])){
    const prev=runs.at(-1);if(prev&&start<=prev[1]+1e-6)prev[1]=Math.max(end,prev[1]);else runs.push([start,end]);
   }
   for(const [start,end] of runs)for(let x=start;x<end-.02;x+=3.058){
    const stop=Math.min(end,x+3.048);
    rail(z,x,stop,Number(level),'Z-girt '+level+' / '+x.toFixed(3),sites);
   }
  }
 }
};
