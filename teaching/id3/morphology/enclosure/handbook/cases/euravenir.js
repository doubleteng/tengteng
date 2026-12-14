import {boundary,edge,face,floor,rect,sheetMesh,innerRing,slabWithVoids,vNote} from './panel-geometry-four.js';
const pt=([x,z])=>[(x-435)*.093,(z-365)*.093];
const draw=pts=>pts.map(pt);
const podium=draw([[96,522],[215,361],[351,361],[466,195],[573,296],[573,450],[504,522]]);
const tower=draw([[351,522],[351,361],[466,195],[573,296],[573,450],[504,522]]);
// Upper-office footprint from the smaller plan g10, registered at the stair/lift core.
const cap=draw([[351,522],[351,473],[447,335],[572,449],[504,522]]);
const arcade=draw([[96,522],[215,361],[351,361],[466,195],[535,108],[726,289],[504,522]]);
const entry=draw([[106,510],[222,374],[357,374],[466,220],[610,360],[578,395],[488,490],[488,478],[418,478],[418,522]]);
const stair=draw(rect(424,351,31,81)),upperStair=draw(rect(424,391,31,38));
const lifts=[draw(rect(466,378,16,19)),draw(rect(472,424,15,18))];
const overrun=draw(rect(420,374,72,79));
// This plate ends before the far post in LAN's section. The line follows the
// sectioned end; its continuation perpendicular to the cut is indicative.
const mezzanineLimit=pt([515,0])[0];
const mezzanine=[];
tower.forEach((a,i)=>{
 const b=tower[(i+1)%tower.length],inside=a[0]<=mezzanineLimit;
 if(inside)mezzanine.push(a);
 if(inside!==(b[0]<=mezzanineLimit)){
  const t=(mezzanineLimit-a[0])/(b[0]-a[0]);
  mezzanine.push([mezzanineLimit,a[1]+(b[1]-a[1])*t]);
 }
});
const level=[0,4.0,7.95,11.31,14.67,18.03,21.39,24.75,28.0,31.8,34.6];
const structure='#b9b9b0',glass='#7194a4',copper='#92573e',darkCopper='#724e40',edgeSteel='#555c62';
function primary(g){
 // LAN's lengthwise section shows the principal roof below the copper parapet.
 // Above it only the stair/lift head continues; the final contour is its local roof.
 level.slice(0,-1).forEach((y,i)=>{
  const r=i<=1?arcade:i<3?podium:i===3?mezzanine:i<=7?tower:cap;
  const voids=[i>=8?upperStair:stair,...lifts];
  slabWithVoids(g,'Slab at level '+(i+1)+' · stair and both lift openings',innerRing(r,.30),voids,y-.19,.19,structure);
 });
 floor(g,'Stair and lift head roof · top of parapet',overrun,level[10]-.18,.18,structure);
 floor(g,'Lift pit and stair base below grade',overrun,-2.65,.20,structure);
 for(const r of lifts)boundary(r,(e,i)=>{
  if(i!==3){face(g,'Reinforced concrete lift wall',e,0,e.length,-2.5,level[10]-.18,.16,structure);return;}
  // Landing doors open on the core side shown in the core plans.
  for(let j=0;j<9;j++)face(g,'Lift entrance lintel at floor level',e,0,e.length,level[j]+2.12,level[j+1],.16,structure);
  face(g,'Concrete lift overrun at roof',e,0,e.length,level[9],level[10]-.18,.16,structure);
 });
 for(const [ring,bottom,top] of [[stair,-2.50,level[7]],[upperStair,level[7],level[10]-.18]]){
  boundary(ring,(e,i)=>{if(i===1||i===3)face(g,'Concrete side wall of staircase',e,0,e.length,bottom,top,.17,structure);});
 }
 // The podium plan distinguishes isolated square columns from the narrow curtain-wall grid marks.
 const posts=[[[189,517],2],[[252,517],2],[[315,517],2],[[418,517],9],
   [[353,410],7],[[353,475],9],[[496,235],7],[[531,267],7],[[563,298],7],[[540,428],9],
   [[566,449],9],[[568,380],7],[[467,201],7],[[355,366],7]];
 const colonnade=edge(pt([504,522]),pt([726,289]));
 for(let i=0;i<22;i++){
  const u=(i+.5)*colonnade.length/22;
  g.beam('Arcade blade · proportional rhythm',colonnade.p(u,0,-.32),colonnade.p(u,3.81,-.32),.066,.29,edgeSteel);
 }
 for(const [p,top] of posts){
  const [x,z]=pt(p),h=level[top];
  g.box('Perimeter / podium post · position proportional to architectural plan',[x,h/2,z],[.36,h,.36],structure);
 }
 // The long lower stair shortens at the setback. Stop the repeated
 // two-flight study here, leaving the unresolved short core above open.
 for(let i=0;i<7;i++){
  const [x,z]=pt([424,351]),w=31*.093,d=81*.093;
  const half=(level[i]+level[i+1])/2;
  const run=(d-2.36)/10;
  g.box('Intermediate landing at long stair',[x+w/2,half-.075,z+d-.59],[w,.15,1.18],structure);
  for(let k=0;k<10;k++)for(const dir of [0,1]){
   const y=dir?level[i+1]-(level[i+1]-half)*k/10:level[i]+(half-level[i])*(k+1)/10;
   g.box('Stair flight · proportional rise and going',[x+w*(dir?.75:.25),y-.076,z+1.18+(k+.5)*run],[w*.46,.152,run],structure);
  }
  g.box('Storey landing at long stair',[x+w/2,level[i]-.075,z+.59],[w,.15,1.18],structure);
 }
 for(let i=1;i<level.length-1;i++){
  const r=i<=1?arcade:i<3?podium:i===3?mezzanine:i<8?tower:cap;
  boundary(innerRing(r,.36),e=>{
    const end=i===3&&Math.abs(e.p(0,0)[0]-e.p(e.length,0)[0])<.005&&e.p(0,0)[0]>mezzanineLimit-.5;
    g.beam(end?'Free beam at partial office floor':'Perimeter beam at plate',e.p(0,level[i]-.27),e.p(e.length,level[i]-.27),.21,.16,structure);
  });
 }
}
function envelope(g,zone){
 floor(g,'Public entry and portico',arcade,-.14,.14,structure);
 boundary(entry,e=>{
  let n=Math.ceil(e.length/1.35);
  for(let j=0;j<n;j++)face(g,'Glazed shopfront behind portico',e,j*e.length/n,(j+1)*e.length/n-.036,.18,4.0,.04,glass);
 });
 const zones=[
  [podium,4.0,7.95,'podium'],[tower,7.95,14.67,'pier'],[tower,14.67,24.75,'middle'],[cap,24.75,34.6,'crown']
 ];
 for(const [r,b,t,type] of zones){
  boundary(r,(e,i)=>{
   let n=Math.max(1,Math.round(e.length/1.35)),w=e.length/n;
   for(let j=0;j<n;j++){
    const westFront=i===0||i===r.length-1;
    const clear=type==='middle'?westFront||i===2:type==='pier'?((j%2===1)&&i!==3):type==='crown'?(i===2||i===3):false;
    const col=zone?(clear?'#76a8b8':type==='crown'?'#b46f49':type==='podium'?'#a07754':'#965b48'):(clear?glass:(j%3?copper:darkCopper));
    face(g,clear?'Clear glazed office module':'Fixed copper envelope field',e,j*w+.015,(j+1)*w-.015,b+.045,t-.20,clear?.024:.001,col);
    g.beam('Vertical frame at 1.35 m module',e.p(j*w,b+.02,.047),e.p(j*w,t-.16,.047),.037,.065,edgeSteel);
    if(clear){
     for(let lv of level)if(lv>b+.15&&lv<t-.2)g.beam('Glazed field transom',e.p(j*w,lv,.045),e.p((j+1)*w,lv,.045),.05,.05,edgeSteel);
    }else if(type==='crown'||type==='podium'){
     for(let k=1;k<=2;k++)g.beam('Folded copper rib',e.p(w*(j+k/3),b+.06,.04),e.p(w*(j+k/3),t-.25,.04),.027,.065,zone?'#89593f':darkCopper);
    }
   }
   face(g,'Copper spandrel / parapet band',e,0,e.length,t-.22,t+.02,.001,zone?'#ae754f':copper);
  });
  if(type==='crown')slabWithVoids(g,'Occupied roof behind the copper parapet',r,[upperStair,...lifts],level[9]-.11,.11,'#92958c');
  else if(type!=='pier')floor(g,'Roof or stepped terrace',r,t-.11,.11,'#92958c');
 }
}
// Construct each perforation as a through-hole in a single folded sheet.
export function pierced(g,name,x0,z0,width,height,wave,y0=0,thickness=.001,nx=8,ny=18){
 const quads=[];const pitchX=width/nx,pitchY=height/ny,r=Math.min(pitchX,pitchY)*.31;
 const surface=(x,y,back)=>[x0+x,y+y0,z0+(wave?.055*(1-Math.abs(((x/.215)%1)*2-1)):0)-(back?thickness:0)];
 for(let col=0;col<nx;col++)for(let row=0;row<ny;row++){
  const cx=(col+.5)*pitchX,cy=(row+.5)*pitchY,outer=[],inner=[];
  for(let m=0;m<8;m++){
   const angle=m*Math.PI/4,co=Math.cos(angle),si=Math.sin(angle),den=Math.max(Math.abs(co),Math.abs(si));
   outer.push([cx+.5*pitchX*co/den,cy+.5*pitchY*si/den]);
   inner.push([cx+r*co,cy+r*si]);
  }
  for(let m=0;m<8;m++){
   const k=(m+1)%8,of=surface(...outer[m],false),on=surface(...outer[k],false),inf=surface(...inner[m],false),inn=surface(...inner[k],false),ib=surface(...inner[m],true),nb=surface(...inner[k],true);
   quads.push([of,on,inn,inf],[ib,nb,surface(...outer[k],true),surface(...outer[m],true)],[inf,inn,nb,ib]);
  }
 }
 // Close the four outside edges as well as every punched opening.
 const rim=(x1,y1,x2,y2)=>quads.push([surface(x1,y1,false),surface(x2,y2,false),surface(x2,y2,true),surface(x1,y1,true)]);
 for(let i=0;i<2*nx;i++){let u=width*i/(2*nx),w=width*(i+1)/(2*nx);rim(u,0,w,0);rim(w,height,u,height);}
 for(let i=0;i<2*ny;i++){let v=height*i/(2*ny),w=height*(i+1)/(2*ny);rim(width,v,width,w);rim(0,w,0,v);}
 sheetMesh(g,name,quads,copper);
}
function channel(g,x,y,height,z){
 const shape=[[-.056,0],[-.056,.074],[-.048,.074],[-.048,.009],[.048,.009],[.048,.074],[.056,.074],[.056,0]];
 g.plate('U-shaped vertical metal carrier',shape.map(([u,d])=>[x+u,y,z+d]),[0,height,0],edgeSteel);
}
function local(g,v){
 const h=2.8;
 if(v===3){
  pierced(g,'Smooth perforated copper sheet',-1.35,.04,1.31,h,false);
  pierced(g,'Corrugated perforated sheet',.04,.04,1.31,h,true);
  for(const x of [-1.35,0,1.35])channel(g,x,0,h,-.055);
  return;
 }
 const ex=v===4;const skin=ex?.68:.06,carrier=ex?.27:-.02,gl=ex?-.24:-.14;
 pierced(g,'Perforated copper outer skin',-.65,skin,1.30,h,true);
 for(let x of [-.675,.675])channel(g,x,0,h,carrier);
 g.box('Glazing behind screened bay',[0,h/2,gl],[1.31,h,.024],glass);
 for(const x of [-.657,.657])g.box('Glazing frame',[x,h/2,gl-.036],[.035,h,.058],edgeSteel);
 if(v===5){
  g.box('Primary beam at floor edge',[0,.005,-.32],[1.58,.23,.31],structure);
  g.box('Floor plate behind perimeter beam',[0,.10,-.79],[1.58,.16,.74],structure);
 }
}
export default {
 title:'Euravenir Tower',architect:'LAN',system:'Copper screens and glazing on vertical U-sections',
 sources:[{label:'LAN · project dossier and façade grid',url:'https://s3-eu-west-1.amazonaws.com/lan-test/projects/project_files/lille/LAN_LILLE_EN-web.pdf'},{label:'LAN · lengthwise section, north and west elevations, plans',url:'https://s3-eu-west-1.amazonaws.com/lan-test/projects/project_files/lille/LAN_LILLE_EN-web.pdf'},{label:'CAUE · envelope fixed to metal U-sections',url:'https://www.caue-observatoire.fr/ouvrage/tour-euravenir-euralille/?export=fiche-pdf'},{label:'Floor plans, upper plan, building section and site photography',url:'https://drive.google.com/drive/folders/1XTGWHPK7Dq_M81IkEslfmJsx3jeWfKbc'},{label:'LAN · concrete core and post-and-beam construction',url:'https://www.lan-paris.com/fr/projects/lille'},{label:'LAN · upper plan, shortened stair and two lift shafts',url:'https://drive.google.com/file/d/1tI5syXzK0seCNI55KwA1xvsLsPKv6Ffx/view'}],
 views:[
 vNote('Tower over street podium','The first- and fourth-level plans register at the stair and lift. A third plan supplies the reduced upper footprint; the section sets the stepped heights. The two lift wells and a stair opening continue through the floor plates. At the top, the stair shortens and a local overrun rises above the main roof behind the parapet. Column spans, the lower mezzanine extent and member sizes remain proportional.',3),
 vNote('Faceted copper and glass envelope','The low street wing, middle office tower and upper crown have different polygonal outlines. The north and west elevations and photographs establish the broad glazed and copper zones. The copper is shown as 1 mm sheet and glass as 24 mm glazing units. Both thicknesses and the infill on remaining faces are indicative.',1),
 vNote('Copper screens and clear office bays','The base, repeated copper piers, full-width glazed field and screened crown change with orientation. The 1.35 m frame organizes their vertical divisions. The street-level glazing recedes behind the portico.',0),
 vNote('Two panels at a U-section','Smooth and corrugated copper sample bays meet at the shared U-shaped vertical member on LAN’s 1.35 m grid. Open the model against the light to see through each perforation. The sample hole pitch, gauge and edge fasteners are unresolved.',1),
 vNote('Double skin at a screened window','The perforated exterior sheet controls daylight in front of the clear inner glazing. The exploded specimen separates sheet, carrier and window frame. The cavity width, glass build-up and perforation pattern are illustrative.',1),
 vNote('Façade grid at the floor line','A U-shaped vertical member receives the outer panel at each grid line. Rotate to see the relationship with the inner frame and the primary perimeter beam. LAN’s published section does not resolve the slab-edge bracket or its fasteners.',2)],
 build(g,v){if(v===0)primary(g);else if(v<3)envelope(g,v===2);else local(g,v);}
};
