import {drive,elevation,rectangle} from './five-wall.js';
const steel='#555d61', wood='#b67b49', clt='#d7b37d', glass='#53808b', metal='#b7bfc3';
const floor=4.2672, mainX=32, mainW=23.1648, L=42, top=floor*4;
const xRight=mainX+mainW;
const cafeSpan=48*.3048,cafeLeft=19.45-cafeSpan/2,cafeRight=19.45+cafeSpan/2;
function deck(g,name,x0,x1,y,z0,z1,thick=.20,colour=clt){
 if(name==='Teaching wing over gym'||name==='Classroom wing · CLT deck'){
  const edge=z1===L?L-.24:z1;
  rectangle(g,name,x0,x1,y-.23,y-.0635,z0,edge,colour);
  rectangle(g,name+' · rubber acoustic underlayment',x0,x1,y-.0635,y-.0508,z0,edge,'#505855');
  rectangle(g,name+' · concrete topping',x0,x1,y-.0508,y,z0,edge,'#a6a9a5');
  return;
 }
 rectangle(g,name,x0,x1,y-thick,y,z0,(z1===L&&name.includes('CLT'))?L-.24:z1,colour);
}
function canopy(g,skin) {
 const start=mainX,end=xRight;
 for(let z=1;z<L;z+=8){
  for(const x of [start,end])g.box('Steel canopy post',[x,top+2.34,z],[.15,4.68,.15],steel);
  const y=top+4.65;
  g.beam('Solar pergola upper chord',[start,y,z],[end,y,z],.15,.21,steel);
  for(let s=0;s<8;s++) {
   const x0=start+(end-start)*s/8,x1=start+(end-start)*(s+1)/8;
   const ya=y-.73*Math.sin(Math.PI*s/8),yb=y-.73*Math.sin(Math.PI*(s+1)/8);
   g.beam('Bowstring truss curved chord',[x0,ya,z],[x1,yb,z],.10,.10,steel);
   if(s)g.beam('Truss web',[x0,ya,z],[x0,y,z],.06,.06,steel);
  }
 }
 for(let i=0;i<9;i++){
  const x=start+(end-start)*i/8;
  for(let z=1;z<L-1;z+=8)g.beam('Douglas-fir pergola beam between steel trusses',[x,top+4.86,z],[x,top+4.86,Math.min(z+8,L-1)],.16,.29,wood);
 }
 if(skin)for(let i=0;i<8;i++)for(let j=0;j<7;j++) {
  const w=(end-start)/8,l=(L-1)/7;
  deck(g,'Photovoltaic pergola panel',start+i*w+.025,start+(i+1)*w-.025,top+5.08,.5+j*l+.05,.5+(j+1)*l-.05,.08,'#587382');
 }
}
// The three risers in the cafeteria section face the north light.
function cafeRoof(g,skin){
 for(let k=0;k<4;k++){
  const a=k*6,b=a+6,hi=k===0?top:top+1.08;
  const corners=[[11.4,hi,a],[27.5,hi,a],[27.5,top,b],[11.4,top,b]];
  g.plate(skin?'Standing-seam roof over dining hall':'Dining hall · inclined CLT roof deck',corners.map(([x,y,z])=>[x,y+(skin?.007:0),z]),[0,skin?.04:-.18,0],skin?'#9ba7ac':clt);
  if(k&&skin)g.box('North clerestory glass · cafeteria',[19.45,top+.54,a],[16.1,1.08,.035],glass);
  if(k&&!skin)for(const x of [cafeLeft,cafeRight])g.box('Roof step over glulam end bearing',[x,top+.45,a],[.23,1.08,.25],wood);
 }
}
function truss(g,z){
 const a=cafeLeft,b=cafeRight,y=top-.25;
 g.beam('Cafeteria glulam bottom chord',[a,y-1.45,z],[b,y-1.45,z],.21,.25,wood);
 g.beam('Cafeteria glulam top chord',[a,y,z],[b,y,z],.21,.27,wood);
 for(let i=0;i<6;i++)g.beam('Roof truss diagonal',[a+i*(b-a)/6,y-(i%2?1.45:0),z],[a+(i+1)*(b-a)/6,y-(i%2?0:1.45),z],.15,.19,wood);
}
function structure(g){
 deck(g,'Lower-level slab',0,xRight,-floor,0,L,.30,'#9ea4a4');
 deck(g,'Ground floor outside the double-height gym',0,mainX,0,0,L,.24,'#aaaead');
 deck(g,'Gym viewing gallery beside west wall',mainX,mainX+3.65,0,0,L,.24,'#aaaead');
 deck(g,'Gym viewing gallery over east bleachers',xRight-3.30,xRight,0,0,L,.24,'#aaaead');
 deck(g,'Low roof garden and podium',0,11.4,floor,0,24);
 for(const [l,r] of [[11.4,13.75],[16.8,27.5],[27.5,xRight]])deck(g,'First upper floor beside planted stair opening',l,r,floor,0,24);
 deck(g,'First floor at end of stair opening',13.75,16.8,floor,0,4.6);
 deck(g,'First floor at end of stair opening',13.75,16.8,floor,20.4,24);
 deck(g,'Teaching wing over gym',mainX,xRight,floor,24,L);
 for(const y of [2*floor,3*floor,top]){
  deck(g,'Classroom wing · CLT deck',mainX,xRight,y,0,L);
  if(y===top)cafeRoof(g,false);
  else{
   for(const [l,r] of [[11.4,13.75],[16.8,27.5]])deck(g,'Cafeteria wing · CLT deck at planted stair',l,r,y,0,24);
   for(const [a,b] of [[0,4.6],[20.4,24]])deck(g,'Cafeteria wing · CLT around stair opening',13.75,16.8,y,a,b);
  }
  deck(g,'North connection',27.5,mainX,y,0,7);
 }
 for(const z of [0.4,10.55,21,31.45,L-.4]) {
  for(const x of [mainX+.25,xRight-.25])g.box('Steel podium support at gym perimeter',[x,0,z],[.26,2*floor,.26],steel);
  g.wideFlange('Transfer girder over gym · indicative rolled section',[mainX,floor-.525,z],[xRight,floor-.525,z],.29,.65,.012,.018,steel);
  for(const x of [mainX+.25,mainX+10.05,mainX+13.3,xRight-.25])g.box('Classroom column line',[x,floor*2.5,z],[.23,3*floor,.23],steel);
  for(const y of [2*floor,3*floor,top])g.beam('Encased classroom girder',[mainX,y-.29,z],[xRight,y-.29,z],.33,.46,'#969ba0');
 }
 for(const z of [0.20,6,12,18,23.8]) {
  truss(g,z);
  for(const x of [cafeLeft,cafeRight])g.box('Cafeteria glulam column',[x,3.5*floor,z],[.32,floor,.32],wood);
 }
 // The classroom floor beams return to girders; the gym remains clear below the transfer level.
 for(let j=0;j<=7;j++){
  const x=mainX+.25+j*(mainW-.50)/7;
  g.wideFlange('Gym transfer floor · longitudinal beam, seven bays',[x,floor-.41,.4],[x,floor-.41,L-.4],.23,.36,.012,.016,steel);
 }
 for(const x of [mainX+.25,mainX+10.05,mainX+13.3,xRight-.25])for(const y of [2*floor,3*floor,top])
  g.beam('Longitudinal classroom girder · proportional', [x,y-.25,.4],[x,y-.25,L-.4],.23,.36,steel);
 for(const x of [cafeLeft,cafeRight])for(const y of [floor,2*floor,3*floor])
  g.wideFlange('Cafeteria wing edge girder · proportional',[x,y-.385,.5],[x,y-.385,23.5],.23,.37,.009,.014,steel);
 for(const x of [cafeLeft,cafeRight])for(const z of [0.20,6,12,18,23.8])
  g.box('Lower frame under cafeteria truss line',[x,1.5*floor,z],[.25,3*floor,.25],steel);
 for(const y of [0,floor,2*floor]){
  const z0=5.2,z1=12.5;
  for(let i=0;i<12;i++){
   const a=(z1-z0)/12,r=floor/24;
   rectangle(g,'Stair beside planted wall',13.80,15.15,y+(i+1)*r-.13,y+(i+1)*r,z0+i*a,z0+(i+1)*a,steel);
   rectangle(g,'Return stair beside planted wall',15.22,16.72,y+floor/2+(i+1)*r-.13,y+floor/2+(i+1)*r,z1-(i+1)*a,z1-i*a,steel);
  }
  rectangle(g,'Planted stair half landing',13.80,16.72,y+floor/2-.15,y+floor/2,z1,z1+1.16,steel);
 }
 canopy(g,false);
}
function hood(side,u,y,w=1.65,h=2.18,depth=.75){
 for(let n=0;n<5;n++) {
  const off=.045+n*depth/5;
  side.plate('Timber hood head slat',u-.06,y+h,w+.12,.085,off,.09,wood);
  side.plate('Timber hood side slat',u-.055,y,.085,h,off,.11,wood);
 }
}
function endWall(g,zone) {
 const s=elevation(g,[mainX,L],[xRight,L]);
 s.plate('Podium wall',0,0,mainW,floor,0,.09,'#818785');
 let xs=[0,10.4,12.05,16.7,18.35,19.45,21.1,mainW];
 for(let k=0;k<3;k++){
  const b=floor*(k+1);
  for(let j=0;j<xs.length-1;j++){
   const x=xs[j],w=xs[j+1]-x;
   if(j%2===1&&j<=5){
    s.plate('Punched window',x,b+.62,w,2.18,-.06,.03,glass);
    s.plate('Metal panel below window',x,b,w,.62,0,.10,metal);
    s.plate('Metal panel above window',x,b+2.8,w,floor-2.8,0,.10,metal);
    hood(s,x,b+.62);
   }else{
    let n=Math.max(1,Math.round(w/1.45));
    for(let m=0;m<n;m++)s.plate('Metal-clad insulated end wall',x+w*m/n+.008,b+.009,w/n-.016,floor-.018,0,.10,zone?'#789b96':metal);
   }
  }
 }
 // Stair / plant screen occupies the left part of the roof edge in the end photograph.
 s.plate('High opaque rooftop screen',0,top,mainW*.43,4.45,0,.10,metal);
}
function mainSide(g,from,to,n,zone) {
 const s=elevation(g,from,to),w=s.length/n;
 for(let i=0;i<n;i++){
  const x=i*w;
  s.plate('Entrance glazing',x+.02,.18,w-.04,floor-.23,-.27,.04,glass);
  for(let k=1;k<=3;k++){
   let y=k*floor;
   s.plate('Spandrel panel',x+.02,y,w-.04,1.15,0,.10,metal);
   s.plate('Classroom glazing',x+.02,y+1.15,w-.04,floor-1.15,-.06,.035,glass);
  }
  s.plate('Pressure-treated Douglas-fir shade fin',x+.02,floor,.12,3*floor,.1,1.05,zone?'#de9a49':wood);
 }
}
function lowerWing(g,zone){
 const s=elevation(g,[0,24],[27.5,24]);
 s.plate('Garden level glazing',0,.12,27.5,floor-.16,0,.035,glass);
 deck(g,'Planted terrace',0,11.4,floor,0,24,.19,'#8c9d6e');
 for(let k=1;k<=3;k++){
  const y=k*floor;
  for(let j=0;j<7;j++){
   const x=11.4+j*2.3;
   s.plate('South-facing window',x,y+.55,2.26,2.65,-.03,.04,glass);
   s.plate('Horizontal insulated spandrel',x,y,2.29,.55,0,.10,metal);
   s.plate('Insulated panel over glazing',x,y+3.2,2.29,floor-3.2,0,.10,metal);
  }
  if(k<3)for(let t=0;t<5;t++)s.plate('South horizontal timber brise-soleil',11.4,y+3.37,16.1,.10,.15+t*.22,.12,wood);
 }
 for(const [a,b,height] of [[[0,0],[0,24],floor],[[11.4,0],[11.4,24],top],[[27.5,24],[27.5,0],top],[[xRight,0],[0,0],top]]){
  const side=elevation(g,a,b);side.plate('Opaque return · simplified opening schedule',0,0,side.length,height,0,.08,zone?'#87a69f':metal);
 }
 cafeRoof(g,true);
}
function outside(g,zone){
 mainSide(g,[xRight,L],[xRight,0],22,zone);mainSide(g,[mainX,0],[mainX,L],17,zone);
 endWall(g,zone);lowerWing(g,zone);
 deck(g,'Roof sports pitch',mainX,xRight,top+.03,0,L,.1,'#789065');
 canopy(g,true);
}
function section(g,v){
 const s=elevation(g,[0,0],[3.4,0]);const h=2.18,w=1.65,x=.85;
 if(v===3){
  for(let row=0;row<2;row++)for(let col=0;col<2;col++)
   s.plate('Visible metal wall facing',col*1.5+.008,row*1.35+.008,1.484,1.334,0,.12,metal);
  s.plate('Shade at adjoining glazed bay',3.00,.20,w,h,-.06,.035,glass);hood(s,3,.20);
 } else if(v===4){
  s.plate('Exterior metal face',0,0,1.6,2.2,.32,.0015,metal);
  for(const y of [.14,1.03,2.02]){
   s.plate('Fibreglass Z girt · rear flange',0,y-.04,1.6,.04,.025,.003,'#8276a3');
   s.plate('Fibreglass Z girt · web',0,y,1.6,.003,.028,.096,'#8276a3');
   s.plate('Fibreglass Z girt · front flange',0,y,1.6,.039,.124,.003,'#8276a3');
  }
  s.plate('Continuous insulation board',0,0,1.6,2.2,-.14,.08,'#c7ad7d');
  s.plate('Air and water barrier',0,0,1.6,2.2,-.24,.001,'#5c7d99');
  s.plate('Exterior sheathing',0,0,1.6,2.2,-.32,.016,'#aca5b0');
 }else{
  s.plate('Insulated metal wall below the sill',0,0,3.35,.72,0,.12,metal);
  s.plate('Window at hood',x,.72,w,h,-.055,.036,glass);
  hood(s,x,.72,w,h);
  s.plate('Insulated metal jamb',0,.72,x-.008,h,0,.12,metal);
  s.plate('Insulated metal jamb',x+w+.008,.72,.84,h,0,.12,metal);
  deck(g,'Five-ply CLT floor at the window bay',0,3.36,.28,-1.50,-.08,.17,clt);
  deck(g,'Rubber acoustic underlayment',0,3.36,.293,-1.50,-.08,.0127,'#4c5354');
  deck(g,'Concrete topping',0,3.36,.344,-1.50,-.08,.0508,'#a9aba7');
 }
}
export default{
 title:'Evergreen Charter School',architect:'Martin Hopp Architect',system:'Metal-clad insulated walls, slotted subframing and timber shading',
 sources:[{label:'Design team · section, axonometric and built aerial, pp. 6–8',url:drive('1aXMfFYkYFHe0YhN97hppjuhHAUFbU_wN')},{label:'Architect and contractor · hybrid frame, floors and 76-foot pergola',url:'https://continuingeducation.bnpmedia.com/architect/courses/the-steel-institute-of-new-york/timber-steel-hybrid-buildings/2/'},{label:'End-wall hood and adjoining tall fins · construction photograph',url:drive('1VHz4S72VrmbVFxzTE7ihvkUvOM94uf43')},{label:'Entuitive · enclosure consultant',url:'https://www.entuitive.com/post/building-the-future-sustainable-design-at-evergreen-charter-school'},{label:'Cladiator · Evergreen installation photographs, p. 7',url:'https://cladiator.com/wp-content/uploads/2024/06/SlottedZ_RebrandedBrochure_V3.4-1.pdf#page=7'},{label:'Cladiator · slotted FRP girt and substrate fastening',url:'https://cladiator.com/wp-content/uploads/2025/08/Slotted-Z-Installation-Instructions-Guide.pdf'},{label:'WoodWorks / Odeh · 48 ft cafeteria glulam trusses',url:'https://www.woodworks.org/wp-content/uploads/presentation_slides_Scarlett_Tall_Wood_Mass_Timber_Schools_11.2025.pdf#page=162'},{label:'Architect · transverse section through planted communication stair and cafeteria',url:drive('15MckJevfoWtC5-yLuYF7YdcLdwxuwWYx')}],
 views:[
 {title:'CLT floors and hybrid frame',note:'A steel podium clears the double-height gym. Classroom floors have a 14-foot floor-to-floor height; 48 ft glulam trusses cross the upper cafeteria and the steel pergola spans 76 ft. The gym is open between its side galleries; upper cafeteria decks stop at the planted stair. Longitudinal bays and member sizes are proportional.',source:1},
 {title:'School wings and roof gardens',note:'The south-facing court separates the stepped cafeteria wing from the classroom wing and its rooftop pitch. The end face, timber shades and courtyard follow the built photographs; the north return is generalized.',source:0},
 {title:'Shade by orientation',note:'Vertical Douglas-fir blades screen east and west classroom glazing. Horizontal shades protect south-facing windows. Individual hoods project from the end wall.',source:0},
 {title:'End-wall joints at a window',note:'Vertical and horizontal joints divide the opaque end wall alongside a hooded window. The photograph records the joint lines and slatted hood. Facing edges and seal geometry are unresolved.',source:2},
 {title:'Metal face, Slotted-Z and insulated backing',note:'The supplier documents its Slotted-Z subframing on 30,000 square feet of this school. A separate metal face, ventilated girt, continuous insulation, air and water barrier and sheathing follow its system guide. Project gauges and exact end-wall sequence are unresolved.',source:4},
 {title:'Hood, window and classroom floor',note:'Five timber ribs make the hood visible in the photograph. The floor meets the facade behind it, with five-ply CLT, a ½-inch acoustic layer and a 2-inch concrete topping. Concealed hood and wall anchors are unresolved.',source:2}],
 build(g,v){if(v===0)structure(g);else if(v<3)outside(g,v===2);else section(g,v);}
};
