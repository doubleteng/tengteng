import {castUnit,eastMap,archiveFloors,archiveSection} from '../cases/national-archives.js';
import {drive,elevation,rectangle,spec,zoneBox as box} from '../cases/five-wall.js';

const scale=96/465,east=(626-277)*scale;
const drawing=drive('1Q0wZG5iHqsnY82GlesU39FJ1fqPqQLEV'),plan=drive('1qDIeEB7B0P2jASvVzeZRSYj1mdcYrDiL');
const caseStudy='https://www.ccaa.com.au/common/Uploaded%20files/Futureproof%20Website/Case%20Studies/National_Archives_Case_Study.pdf';
const hardware='https://www.nationalprecast.com.au/wp-content/uploads/2015/09/Precaster-30.pdf#page=4';
const sealGuide='https://ccaa.com.au/common/Uploaded%20files/CCAA/Publications/Technical%20Publications/PART_VI_-_20_-_PRECAST_CONCRETE_GTCC_2020.pdf#page=11';
const fin='https://sapphirealuminium.com.au/project/national-archives-preservation-facility/';
const cast=spec('drawing','Approx. 3 × 6 m, two delivered per truck. Surface breaks trace this elevation. Individual mould and face depths are estimated.',caseStudy);
const qs=spec('estimated','About 24 mm modeled vertical seam and 26 mm horizontal seam; typical sealed-joint arrangement. Actual seals and rod position are unresolved.',sealGuide);
const bearing=spec('estimated','Two illustrative bearing points per panel per National Precast guidance; assumed stacked bearing and pad dimensions are unverified.',hardware);
const lateral=spec('estimated','Illustrative bolted lateral cleat and insert; geometry and locations are unverified on this building.',hardware);
const W=18,H=18,steel='#758086';
function attachments(z,id,x,y){
 const receive=archiveFloors[y/6+1]-.21;
 for(const u of [x+.42,x+2.58]){
  z.part('support',id,'Two-point bearing at the cast bed · illustrative',bearing,g=>{
   rectangle(g,'Bearing pad at the precast foot',u-.074,u+.074,y-.013,y+.013,-.128,-.042,'#686e69');
  });
  z.part('fixing',id,'Lateral restraint at receiving floor · illustrative',lateral,g=>{
   rectangle(g,'Cleat against back of panel',u-.058,u+.058,receive-.138,receive+.218,-.14,-.13,steel);
   rectangle(g,'Cleat return over receiving deck',u-.058,u+.058,receive+.208,receive+.218,-.310,-.13,steel);
   g.tube('Panel restraint into cast-in insert',[u,receive-.079,-.15],[u,receive-.079,-.035],.008,steel);
   g.tube('Vertical fixing to deck edge',[u,receive+.223,-.252],[u,receive+.064,-.252],.008,steel);
  });
 }
}

export default {label:'South end of the east repository wall · six panel stacks',origin:[east,0,96],along:[0,-1],outward:[1,0],
 extent:[0,W,0,H],skin:[-.14,.41],focus:[6,6],detail:[3.75,3.3],source:drawing,
 captions:{
  3:'Each truck carried two approximately 3 × 6 m precast units. Six adjacent stacks span multiple joints between the repository support lines. The modeled joint width, seal and backing rod are illustrative.',
  4:'The sandblasted concrete face, upstands and angled return are one casting. An anodised aluminium fin fixes to selected inside returns. The interior thermal and air-control layers are undocumented.',
  5:'The 6 m cladding tiers do not line up with the access-gallery levels. Illustrated bearing pads pass weight down the stack; a cleat restrains the panel at the receiving deck. The project bearing and anchor schedule remains unresolved.'
 },
 note:'Eighteen precast units form six adjacent stacks up three storeys. Their moulded relief is integral, with separate coloured fins on selected returns. Ground-plan support lines sit behind several panel joints. The illustrated two-point stacked bearing, lateral restraint and seal follow Australian precast guidance. The project’s actual connections and internal thermal lining remain unpublished.',
 build(z){
  for(const py of [733,688]){
   const u=96-(py-304)*scale,d=(618-626)*scale;
   box(z,'primary','Repository support '+py,'Ground-plan support',spec('drawing','Position read from the plan; modeled 420 mm square section and upper continuation are estimated.',plan),u-.21,u+.21,0,18,d-.21,d+.21,'#91938e');
  }
  for(const v of archiveFloors)box(z,'primary','Repository floor '+v,'Floor edge at scaled access-gallery level',spec('estimated','Gallery elevations scaled from the interior section. Decks extend to the exterior as an estimate; 210 mm slab gauge and 170 mm inset are indicative.',archiveSection),0,W,v,v+.21,-2.02,-.17,'#abaea5');
  box(z,'primary','Grade support','Illustrative receiving foundation at grade',spec('estimated','Below-grade bearing footprint is unpublished. Section shows where the example stacked load path reaches the ground.',hardware),0,W,-.31,-.013,-.44,.06,'#9ba29b');
  for(let row=0;row<3;row++)for(let col=0;col<6;col++){
   const id='E-'+(col+1)+' / '+(row+1),x=col*3,y=row*6,type=Number(eastMap[2-row][col]);
   z.part('panel',id,'Sandblasted precast with integral folded relief',cast,g=>castUnit(g,elevation(g,[0,0],[W,0]),x,y,3,6,type,'#b2ada3',null));
   if(type===1||type===4)z.part('finish',id,'Anodised aluminium fin on cast inside return',spec('drawing','Sapphire confirms separate custom anodised fins. Thickness and return width are estimated.',fin),g=>castUnit(g,elevation(g,[0,0],[W,0]),x,y,3,6,type,'#b2ada3','#b36a41',false));
   attachments(z,id,x,y);
   if(col>0)z.part('joint','E seam '+col+'/'+row,'Vertical sealed joint · representative',qs,g=>{
    rectangle(g,'Flexible seal',x-.012,x+.012,y+.015,y+5.985,-.015,-.004,'#656a62');
    g.tube('Backer rod', [x,y+.016,-.030],[x,y+5.984,-.030],.013,'#77776f');
   });
   if(row>0)z.part('joint','E bed '+col+'/'+row,'Horizontal joint · representative',qs,g=>{
    rectangle(g,'Horizontal seal',x+.014,x+2.986,y-.013,y+.013,-.017,-.005,'#6f726a');
    g.tube('Backer rod',[x+.014,y,-.034],[x+2.986,y,-.034],.013,'#77776f');
   });
  }
  for(let row=0;row<3;row++)box(z,'panel','South return / '+(row+1),'Return panel beyond southeast corner · partial section',cast,-.06,.13,row*6+.013,(row+1)*6-.013,-.84,-.135,'#bab6ab');
 }
};
