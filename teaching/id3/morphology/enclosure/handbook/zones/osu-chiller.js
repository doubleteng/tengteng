const pci='https://pci.org/PCI/Project_Resources/Project_Profile/Project_Profile_Details.aspx?ID=23289';
const axon='https://drive.google.com/file/d/1EtMYQnyxk28lfRfhBUg_ktYobxnh8HiX/view';
const glassDrawing='https://drive.google.com/file/d/1gPLLuYXRuzYZpewPxM5xK5jTf42iUbDz/view';
const sectionType='https://www.pci.org/PCI_Docs/Design_Resources/Building_Engineering_Resources/Connection%20Types.pdf#page=4';
const glassMaker='https://www.goldrayglass.com/portfolio/educational/ohio-state-university-chiller-plant/';
const pitch=60.1/21,H=9.144,t=.3048,steel='#727e83';
const spec=(basis,size,source)=>({basis,size,source});
const cast=spec('drawing','Typical 1 ft thick, 30 ft tall. PCI gives nominal 9 ft width. Zone pitch follows the west elevation.',axon);
const lug=spec('estimated','Conceptual support where PCI confirms a shop-attached frame connection. Seat plate, embed and dimensions illustrative.',sectionType);
function box(g,n,x,u,y,v,d,f,col){g.box(n,[(x+u)/2,(y+v)/2,(d+f)/2],[u-x,v-y,f-d],col);}
function precast(z,i){
 const id='West / middle course / panel '+(13+i);
 const left=i*pitch+.012,right=(i+1)*pitch-.012;
 const recess=.074,half=.062;
 z.part('panel',id,'Polished precast with three edge pockets per glass fin',cast,g=>{
  const positions=[];
  for(let j=0;j<6;j++)for(const rel of [.10,.50,.90])positions.push((j+rel)*1.524);
  const body=i===0?[left,right-recess]:[left+recess,right],rim=i===0?[right-recess,right]:[left,left+recess];
  box(g,'Concrete body with continuous back section',...body,.009,H-.009,-t,0,'#cdc9bf');
  let prev=.009;
  for(const y of positions){
   box(g,'Cast panel edge beside the glass',...rim,prev,y-half,-t,0,'#cdc9bf');
   box(g,'Back of the bracket recess',...rim,y-half,y+half,-t,-.155,'#bbb9b0');
   prev=y+half;
  }
  box(g,'Edge above last clamp',...rim,prev,H-.009,-t,0,'#cdc9bf');
 });
 for(const [j,at] of [left+pitch*.24,right-pitch*.24].entries()){
  const uid=id+' / bearing '+(j+1);
  z.part('support',uid,'Illustrative panel bearing onto structural steel',lug,g=>{
   box(g,'Cast-in plate at rear face',at-.107,at+.107,.012,.19,-.315,-.292,'#8c9693');
   box(g,'Bearing seat welded to receiver',at-.112,at+.112,-.028,-.010,-.494,-.125,steel);
   box(g,'Bearing strip below precast',at-.101,at+.101,-.010,.009,-.263,-.139,'#454b47');
   box(g,'Seat stiffener · one side',at-.095,at-.085,-.154,-.025,-.478,-.260,steel);
  });
  z.part('fixing',uid,'Illustrative top lateral restraint',lug,g=>{
   box(g,'Insert at rear face',at-.075,at+.075,H-.17,H-.016,-.316,-.291,'#879290');
   box(g,'Bent restraint plate',at-.060,at+.060,H-.085,H-.076,-.551,-.306,steel);
   box(g,'Return at primary frame',at-.060,at+.060,H-.14,H-.078,-.559,-.550,steel);
  });
 }
}
function fin(z,j){
 const id='West joint / optical fin '+(j+1),x=pitch,y=j*1.524+.009;
 const laminate=spec('product','Most fins 3 × 5 ft. Overall laminate gauge and constituent thickness are modeled estimates.',glassMaker);
 const clamp=spec('estimated','Three stainless steel clamp locations per fin, traced from the axonometric. Clamp and pin diameters proportional.',glassDrawing);
 z.part('panel',id,'Laminated low-iron glass assembly',laminate,g=>{
  box(g,'First glass lite',x-.0095,x-.00065,y,y+1.506,-.064,.914,'#a1baba');
  box(g,'Second glass lite',x+.00065,x+.0095,y,y+1.506,-.064,.914,'#a6b8a6');
 });
 z.part('finish',id,'Dichroic interlayer between glass lites',laminate,g=>box(g,'Optical film',x-.00065,x+.00065,y,y+1.506,-.064,.914,'#b4a2bf'));
 for(const rel of [.10,.5,.90]){
  const yy=(j+rel)*1.524;
  z.part('joint',id,'Pair of stainless steel clamp cheeks',clamp,g=>{
   for(const s of [-1,1]){const c=x+s*.018;
    box(g,'Clamp cheek through panel notch',c-.0075,c+.0075,yy-.049,yy+.049,-.119,.307,steel);
    box(g,'Backing leg embedded at precast edge',c-.0075+(s<0?-.045:0),c+.0075+(s>0?.045:0),yy-.056,yy+.056,-.159,-.115,steel);
   }
  });
  z.part('fixing',id,'Clamp pin through glass',clamp,g=>g.tube('Stainless pin',[x-.033,yy,.230],[x+.033,yy,.230],.016,steel));
 }
}
export default {captions:{
  3:"Two precast panel edges are notched where the glass-fin clamps enter the joint. Rotate beside the fin to see its three clamp positions and the clearance between neighboring concrete units.",
  4:"Cut through the projecting glass fin to see two lites enclosing the dichroic film. Most fins measure 3 × 5 ft according to the fabricator, and the individual layer thicknesses are estimated.",
  5:"Three pairs of clamp cheeks secure the fin at the precast joint. The precast transfers load to the main steel frame through supports shown here as estimated bearing seats and top restraints."
 },
 label:'West chiller hall · two precast units and a stacked glass-fin joint',
 origin:[0,18.288,60.1-12*pitch],along:[0,-1],outward:[-1,0],extent:[0,2*pitch,0,H],skin:[-.34,.94],focus:[pitch,4.572],detail:[2.85,3.14],source:pci,
 note:'Two middle-course precast units end at the steel framing levels. Each 3 × 5 ft fin has three clamp locations in cast edge recesses. The west elevation sets the zone pitch. The fabricator describes panel-to-frame connections; the displayed bearing seats and lateral restraints are explicitly estimated.',
 build(z){
 const frame=spec('estimated','Position from the equipment frame and plans. Wide-flange dimensions proportional; the section designation is unavailable.',axon);
 const col=60.1-12*pitch-(.40+(331-145)*59.29/551);
 z.part('primary','West grid column','Main wide-flange column',frame,g=>{
  box(g,'Column web',col-.013,col+.013,-.22,H+.17,-.68,-.42,steel);
  for(const d of [-.68,-.42])box(g,'Column flange',col-.13,col+.13,-.22,H+.17,d-.012,d+.012,steel);
 });
 for(const y of [0,H]){
  z.part('secondary','Girder '+y,'Steel girder at suspended panel level',frame,g=>{
   box(g,'Girder web',0,2*pitch,y-.43,y-.018,-.559,-.541,steel);
   for(const yy of [y-.431,y-.026])box(g,'Girder flange',0,2*pitch,yy,yy+.026,-.685,-.415,steel);
  });
 }
 for(let i=0;i<2;i++)precast(z,i);
 for(let j=0;j<6;j++)fin(z,j);
 }};
