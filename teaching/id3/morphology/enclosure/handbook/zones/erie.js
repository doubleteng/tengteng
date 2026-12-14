const elevation='https://drive.google.com/file/d/16ZcnHCBY5Jo8ngqLqgfjisgC1LO7L_ej/view';
const cut='https://drive.google.com/file/d/1_JsWdYbri-jz41FAgxBIkA1HHL7WfdDd/view';
const jointPhoto='https://drive.google.com/file/d/11hvQy3XmfY6yEgh4dTa_BASz68BWEUcw/view';
const steelSource='https://www.architecturalrecord.com/articles/7286-erie-elementary-charter-school';
const pci='https://www.pci.org/PCI_Docs/Design_Resources/Building_Engineering_Resources/Connection%20Types.pdf#page=4';
const originX=38.10-(197-72)*38.10/624,scale=38.10/624,at=(x)=>(x-197)*scale,h=(y)=>(313-y)*14.3764/243;
const sill=h(203),top=h(146),base=h(291),uEnd=at(415);
const s=(basis,size,source)=>({basis,size,source});
function box(g,n,x0,x1,y0,y1,d0,d1,col){g.box(n,[(x0+x1)/2,(y0+y1)/2,(d0+d1)/2],[x1-x0,y1-y0,d1-d0],col);}
const gap=.010;
function precast(z,id,a,b,y,v,col,gra=false){
 const x0=at(a)+gap,x1=at(b)-gap;
 const geom=s('estimated','Polished face and unit boundaries are documented. The single solid includes the integral ground finish. Approx. 11 in deep by scaling the wall section; reinforcement unresolved.',cut);
 z.part('panel',id,'Architectural precast with integral ground-and-polished surface',geom,g=>box(g,'Ground and polished architectural concrete',x0,x1,y+gap,v-gap,-.29,0,col));
 if(!gra){
  const deck=v<sill?3.0734:6.2992;
  // The crop stops at the floor. Show only the bearing envelope of the
  // angle at each end of a panel, without inventing a fastener pattern.
  const section=s('estimated','Indicative bracket connecting the cast panel to the edge steel at this floor.',pci);
  for(const u of [x0+.18*(x1-x0),x1-.18*(x1-x0)])z.part('support',id,'Precast support at edge steel',section,g=>{
   box(g,'Precast back plate',u-.068,u+.068,deck-.25,deck-.11,-.304,-.29,'#84908e');
   box(g,'Return at beam web',u-.04,u+.04,deck-.218,deck-.202,-.453,-.304,'#728080');
  });
  return;
 }
 for(const x of [x0+.18*(x1-x0),x1-.18*(x1-x0)]){
  const seat=s('estimated','PCI illustrates adjustable cladding support. Steel-edge position follows the project section. The local seat and embedded plate are illustrative.',pci);
  z.part('support',id,'Illustrative precast bearing seat at steel',seat,g=>{
   box(g,'Plate at concrete rear face',x-.10,x+.10,sill+.014,sill+.217,-.30,-.277,'#89938f');
   box(g,'Bearing pad at lower concrete edge',x-.09,x+.09,sill-.009,sill+.010,-.285,-.136,'#464d49');
   box(g,'Seat horizontal leg',x-.108,x+.108,sill-.024,sill-.009,-.475,-.133,'#728080');
   box(g,'Seat extension to edge beam',x-.104,x+.104,6.12,sill-.023,-.472,-.455,'#728080');
  });
  z.part('fixing',id,'Insert and seat adjustment · teaching example',seat,g=>{
   g.tube('Bolt through adjusting plate',[x,6.155,-.502],[x,6.155,-.43],.009,'#84908e');
  });
 }
}
function glass(z,id,a,b,y,v){
 const l=at(a)+gap,r=at(b)-gap,jamb=.054,bottom=y+gap,head=v-gap;
 const spec=s('estimated','Low-e glazing documented. 24 mm IGU used to show the sealed cavity; individual lite gauges and coating surface are unresolved.',steelSource);
 const n=Math.max(1,Math.round((r-l)/1.38)),w=(r-l)/n;
 for(let i=0;i<n;i++){
  const x=l+i*w+jamb*.51,u=l+(i+1)*w-jamb*.51;
  const ys=(v-y>4)?[bottom+.032,(bottom+head)/2,head-.032]:[bottom+.032,head-.032];
  for(let j=0;j<ys.length-1;j++){
   const tag=id+' / lite '+(i+1)+(ys.length>2?(j?' upper':' lower'):'');
   z.part('panel',tag,'Recessed low-e glazing unit',spec,g=>{
    for(const d of [-.175,-.157])box(g,'Glass lite',x,u,ys[j]+.018,ys[j+1]-.018,d-.003,d+.003,'#6d8b94');
   });
   z.part('joint',tag,'Glazing edge spacer',spec,g=>{
    for(const xx of [x+.005,u-.005])box(g,'Vertical edge spacer',xx-.005,xx+.005,ys[j]+.018,ys[j+1]-.018,-.172,-.160,'#687873');
    for(const yy of [ys[j]+.025,ys[j+1]-.025])box(g,'Horizontal edge spacer',x+.010,u-.010,yy-.006,yy+.006,-.172,-.160,'#687873');
   });
  }
 }
 const frame=s('estimated','Window is recessed from polished face. Mullion centerlines scale from the elevation; profile simplified.',elevation);
 z.part('support',id,'Window jambs, mullions and transoms',frame,g=>{
  for(let i=0;i<=n;i++){const xx=l+(r-l)*i/n;
   box(g,'Window jamb or mullion',xx-jamb/2,xx+jamb/2,bottom,head,-.266,-.144,'#414f53');}
  const edges=[bottom+.024,head-.024];if(head-bottom>4)edges.push((head+bottom)/2);
  for(const yy of edges)for(let i=0;i<n;i++)box(g,'Window transom',l+i*w+jamb/2,l+(i+1)*w-jamb/2,yy-.023,yy+.023,-.260,-.144,'#414f53');
 });
 z.part('joint',id,'Recessed closure at precast-to-window edge',s('estimated','The project cut locates the window return. Perimeter sealant width assumed at 3/4 in.',cut),g=>{
  for(const yy of [bottom,head-.013])box(g,'Continuous perimeter seal',l,r,yy,yy+.013,-.164,-.142,'#454c48');
 });
}
export default {captions:{
  3:"At the gym floor, the sand-colored precast panel spans across the jamb of the window below. Follow its lower edge to see where the closed concrete-to-concrete joint gives way to a recessed window head.",
  4:"Cut through the window jamb to see the low-e glass set back from the polished concrete face. The two lites and spacer show an estimated insulating-glass build-up.",
  5:"Follow the upper precast panel down to the bearing pad, seat and floor-edge steel beam. The project drawing locates the beam, and the seat and fastener show an estimated connection."
 },
 label:'Long street elevation · staggered precast around recessed windows',
 origin:[originX,0,13.61],along:[-1,0],outward:[0,1],extent:[0,uEnd,base,top],skin:[-.31,.004],focus:[at(330),sill],detail:[3.3,2.7],source:cut,
 note:'The gym-floor edge lies just below a change in the precast course. Staggered glazing openings and solid panels follow the street elevation. The two side boundaries crop adjoining units. The drawn steel sections are distinct from the explicitly illustrative PCI-type seats and fasteners.',
 build(z){
 const cs=s('estimated','Floor elevation and edge-beam location from longitudinal and wall sections. Beam depth about 11½ in, scaled; W designation unresolved.',cut);
 for(const [x,zid] of [[originX-28.5,'East edge column'],[originX-18.35,'Middle edge column']]){
  if(x<0||x>uEnd)continue;
  z.part('primary',zid,'Perimeter frame column · receiving steel',cs,g=>{
   const c='#55656a';
   box(g,'Column web',x-.010,x+.010,base,6.2992,-.57,-.35,c);
   for(const d of [-.57,-.35])box(g,'Column flange',x-.089,x+.089,base,6.2992,d-.009,d+.009,c);
  });
 }
 for(const yy of [3.0734,6.2992]){
  z.part('secondary','Floor '+yy,'Wide-flange floor-edge beam',cs,g=>{
   const soffit=yy-.35,beamTop=yy-.06;
   box(g,'Steel beam web',0,uEnd,soffit,beamTop,-.467,-.453,'#627173');
   for(const y of [soffit,beamTop-.013])box(g,'Steel beam flange',0,uEnd,y,y+.013,-.54,-.38,'#627173');
  });
  z.part('primary','Floor '+yy,'Floor slab supported by steel frame',s('estimated','Floor edge follows the section. Thickness is proportional, and interior depth is cropped.',cut),g=>
   box(g,'Floor plate',0,uEnd,yy-.083,yy,-1.10,-.30,'#bcbab0'));
 }
 precast(z,'Lower red panel · cropped',197,213,base,(base+sill)/2,'#ab7f72');
 precast(z,'Red panel above · cropped',197,213,(base+sill)/2,sill,'#ab7f72');
 glass(z,'Lower window',213,314,base,sill);
 precast(z,'Lower white panel · cropped',314,415,base,(base+sill)/2,'#d7d2c7');
 precast(z,'White panel above · cropped',314,415,(base+sill)/2,sill,'#d7d2c7');
 precast(z,'Gym floor / sand panel',197,330,sill,top,'#d2b791',true);
 glass(z,'Gym floor / window',330,415,sill,top);
 const ss=s('estimated','Joint photograph shows a recessed seam. The material and depth behind the exposed joint are unknown; contact face is shown schematically.',jointPhoto);
 z.part('joint','Inter-course joint','Recessed horizontal panel joint',ss,g=>{
  for(const [x,u] of [[197,213],[314,330]])box(g,'Recessed joint face',at(x),at(u),sill-.010,sill+.010,-.050,-.030,'#535953');
 });
 }};
