import {drive,spec,rectangle,glazingSpacer,zoneBox as box,elevation} from '../cases/five-wall.js';
import {pierced,frame,shutterPair,northBalcony,studiedFacet,setbackAt} from '../cases/m9-c.js';
const drawing=drive('1Yrt_2NbzBHCmrjKdHkVqBoOyFlN-xDei'),plan=drive('1LbOmqamSKoEEDG8DocIyICg8N-qhUple');
const book='https://bfv.team/media/pages/projects/superposition/612fb540ee-1724961029/dossier-de-presse-m9-c.pdf';
const start=northBalcony[studiedFacet],end=northBalcony[studiedFacet+1],side=elevation(null,start,end);
const len=side.length,nBays=Math.round(len/1.8),bay=len/nBays,h=2.8;
const along=[(end[0]-start[0])/len,(end[1]-start[1])/len];
function registered(z){
 return {part(layer,unit,name,spec,draw){z.part(layer,unit,name,spec,g=>{
  const receiver=Object.create(g);
  receiver.mesh=(nm,vs,fs,c)=>g.mesh(nm,vs.map(([u,v,d])=>{
   const fraction=Math.min(1,Math.max(0,(-d-.20)/.775));
   return [u,v,d+(setbackAt(side,u,'north',false)+1.15)*fraction];
  }),fs,c);
  draw(receiver);
 });}};
}
const base='One faceted balcony of the Jeanne-Chauvin housing wing';
const concrete='#aba8a0',al='#a5b0b0',edge='#73888d',wood='#ae8058';
const rc=spec('drawing','Reinforced-concrete balcony and housing slab; depth of 200 mm and local setbacks proportioned to detail B and the housing plan.',drawing);
const tube=spec('drawing','Folded perforated sheet fixed to 30 × 30 × 3 mm aluminium tube; powder-coated finish RAL 9006.',drawing);
const skin=spec('drawing','2 mm folded anodised aluminium. Number, pitch and diameter of perforations approximate the gradient in photographs.',drawing);
const hardware=spec('drawing','Extruded anodised aluminium rail, guide and edge fasteners in detail B. Profile, carriage and hinge dimensions are proportional.',drawing);
const deck=spec('drawing','21 mm grooved red cedar planks on supports. Board width, joint and support spacing proportional.',drawing);
function level(z,row){
 const y=row*h,id='Balcony '+(row+1);
 box(z,'primary',id,'Reinforced-concrete balcony slab',rc,0,len,y,y+.2,-1.075,.025,concrete);
 box(z,'primary','Apartment floor '+row,'Interior reinforced-concrete slab',rc,0,len,y,y+.2,-1.97,-1.16,concrete);
 box(z,'support',id,'Thermal break at slab edge',spec('drawing','Thermal break keyed as item 5; 85 mm modeled width is proportional. Internal reinforcement type unresolved.',drawing),0,len,y,y+.20,-1.16,-1.075,'#d5c07e');
 box(z,'backing',id,'Mineral wool beneath inner window head',spec('drawing','120 mm non-hydrophilic mineral wool (item 7). Closure height is proportional.',drawing),0,len,y-.51,y,-1.15,-1.03,'#d3bf8e');
 box(z,'finish','Interior '+row,'Acoustic resilient layer and cement screed',spec('drawing','60 mm combined screed and resilient layer; individual thicknesses unpublished.',drawing),0,len,y+.20,y+.26,-1.97,-1.16,'#b6aa9c');
 box(z,'finish','Interior '+row,'Oak parquet',spec('drawing','10 mm glued oak parquet, item 10.',drawing),0,len,y+.26,y+.27,-1.97,-1.16,'#b19471');
 for(let k=0;k<Math.ceil(len/.15);k++){
  const u=k*.15;
  box(z,'finish',id+' / board '+(k+1),'Cedar balcony deck',deck,u+.003,Math.min(u+.147,len),y+.239,y+.260,-1.055,-.055,wood);
 }
 for(const d of [-.90,-.20])box(z,'support',id,'Bearer under cedar planks',deck,0,len,y+.20,y+.239,d-.026,d+.026,'#8d826b');
 z.part('support',id,'Folded slab-edge cover behind shutter rail',spec('drawing','2 mm folded anodised aluminium sheet, item 4.',drawing),g=>{
  rectangle(g,'Face of folded trim',0,len,y-.03,y+.202,.025,.027,al);
  rectangle(g,'Upper hem',0,len,y+.20,y+.202,-.035,.025,al);
  rectangle(g,'Lower hem',0,len,y-.03,y-.028,.004,.025,al);
 });
 for(const [name,v] of [['Lower shutter guide',y+.156],['Head rail for shutter below',y-.096]]){
  z.part('support',id+' / '+name,name,hardware,g=>{
   rectangle(g,'Rail mounting web',0,len,v-.019,v+.017,.027,.030,edge);
   rectangle(g,'Rail flange back to panel track',0,len,v+.013,v+.017,-.017,.027,edge);
   rectangle(g,'Return lip',0,len,v+.004,v+.017,-.020,-.017,edge);
  });
 }
 for(let k=0;k<6;k++){
  const u=(k+.5)*len/6;
  z.part('fixing',id+' / edge '+k,'Slab-edge rail fixing',hardware,g=>{
   g.tube('Fastening through folded edge into balcony',[u,y+.166,-.085],[u,y+.166,.039],.0055,'#687372');
   rectangle(g,'Lower rail attachment flange',u-.036,u+.036,y-.108,y+.057,.027,.031,edge);
   g.tube('Lower rail anchor',[u,y+.032,-.085],[u,y+.032,.039],.0055,'#687372');
  });
 }
}
function leafGroup(z,row,n){
 const y=row*h,lo=y+.212,hi=y+2.69,p=shutterPair(n*bay,bay,(studiedFacet+n+row)%4===0),pair='R'+(row+1)+' / pair '+(n+1);
 const leaves=[];
 for(let k=0;k<2;k++){
  const start=p[k],end=p[k+1],run=Math.hypot(end[0]-start[0],end[1]-start[1]);
  const trim=(at,dist)=>at.map((v,i)=>v+(end[i]-start[i])*dist/run);
  const a=trim(start,k===0?0:.043),b=trim(end,k===1?0:-.043),unit=pair+' / leaf '+(k+1);
  leaves.push(elevation(null,a,b));
  z.part('panel',unit,'Perforated folded shutter facing',skin,g=>pierced(g,a,b,lo,hi-lo));
  z.part('support',unit,'Hollow aluminium leaf frame',tube,g=>frame(g,a,b,lo,hi-lo));
 }
 z.part('joint',pair,'Folding hinge between the two framed leaves',hardware,g=>{
  const [u,d]=p[1];
  for(const v of [lo+.12,(lo+hi)/2,hi-.12]){
   g.tube('Short vertical hinge barrel',[u,v-.05,d],[u,v+.05,d],.009,edge);
   for(const [k,leaf] of leaves.entries()){
    const y=k?v-.033:v+.008,at=k?.014:leaf.length-.014;
    const inside=leaf.point(at,y,-.015);
    // Each leaf carries its own tang on a separate knuckle. The hinge axis stays in the clearance.
    g.beam('Hinge tang to shutter frame',inside,[u,y,d],.010,.021,edge);
   }
  }
 });
 z.part('fixing',pair,'End pivots and sliding guide carriages',hardware,g=>{
  for(const [k,leaf] of leaves.entries()){
   const [u,,d]=leaf.point(k?leaf.length-.015:.015,0,-.015);
   g.tube('Upper pivot',[u,hi-.02,d],[u,y+h-.077,d],.007,edge);
   g.tube('Lower pivot',[u,y+.17,d],[u,lo+.025,d],.007,edge);
   rectangle(g,'Guide shoe',u-.029,u+.029,y+h-.091,y+h-.083,d-.011,d+.011,edge);
  }
 });
}
export default {principal:name=>name.startsWith('north ·'),label:base,origin:[start[0],7.1,start[1]],along,outward:[-along[1],along[0]],extent:[0,len,0,11.2],
 skin:[-2.37,.83],focus:[bay,2.74],detail:[2.5,2.1],source:drawing,
 captions:{
  3:'Two framed perforated leaves meet at each folding hinge. Their outer pivots sit in common floor-edge guides. As a pair folds, one end slides along the rail and the two leaf lengths stay constant.',
  4:'A 2 mm folded, perforated aluminium sheet wraps a 30 × 30 × 3 mm hollow aluminium frame. The separate recessed sliding window closes the apartment. Between the window and the shutters is a cedar-decked balcony.',
  5:'Edge carriages engage extruded aluminium rails at the balcony slab. Detail B shows fixings through the folded edge trim into concrete and the thermal break between the balcony and indoor floor. Hardware profiles are proportional.'
 },
 note:'Five folding shutter pairs occupy each of four typical storeys along this traced facet. The straight window line and angled front produce a balcony of changing depth. The top floor steps behind it. The 2 mm perforated outer sheet and 30 × 30 × 3 mm aluminium frame move as one leaf. The rails transfer loads to the balcony; the recessed sliding glazing closes the heated apartment. Shop tolerances, hinge and rail sections, anchors and opening angles are proportional.',
 build(assembly){
  const z=registered(assembly);
  for(let row=0;row<5;row++)level(z,row);
  for(let row=0;row<4;row++){
   const y=row*h;
   for(let n=0;n<nBays;n++){
    leafGroup(z,row,n);
    const l=n*bay,r=(n+1)*bay,unit='Sliding glazing '+(row+1)+' / '+(n+1);
    const w=spec('drawing','Thermally broken, single-track aluminium sliding window, detail B item 2. Glazing gauges and frame depth are estimated.',drawing);
    for(const d of [-1.122,-1.145])box(z,'panel',unit,'Glazing lite within separate sliding window',w,l+.033,r-.033,y+.295,y+h-.546,d,d+.006,'#6b929e');
    glazingSpacer(z,unit,w,l+.033,r-.033,y+.295,y+h-.546,-1.139,-1.122);
    for(const u of [l+.016,r-.016])box(z,'joint',unit,'Thermally broken window jamb',w,u-.016,u+.016,y+.26,y+h-.51,-1.16,-1.09,edge);
    for(const v of [y+.26,y+h-.546])box(z,'joint',unit,'Sliding window rail',w,l+.032,r-.032,v,v+.035,-1.16,-1.09,edge);
   }
   z.part('finish','Guard '+row,'Welded powder-coated steel balcony guard',spec('drawing','Detail B item 12 identifies welded profiles, RAL 9006. Section and spacing are proportional.',drawing),g=>{
    for(let j=0;j<=12;j++)rectangle(g,'Guard upright',j*len/12-.006,j*len/12+.006,y+.20,y+1.26,-.136,-.119,'#809094');
    rectangle(g,'Guard rail',0,len,y+1.24,y+1.26,-.143,-.112,'#809094');
   });
  }
 }};
