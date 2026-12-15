import {assembly} from '../assembly.js';

// Axes measured across the published environmental section. Longitudinal
// spacing, steel sizes and seat geometry are study assumptions, in metres.
function buildFromPlans({v,C,S,T,L,M,V,W,D,R,I,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,infill,stair,roof,truss}){
 const h=4.2672,t=4*h,x=32,X=x+23.1648,l=19.45-7.3152,r=19.45+7.3152;
 const zLines=div(.4,41.6,5),rows=[.2,6,12,18,23.8];
 const gym=R(x,X,0,41.762),caf=R(11.4,27.5,0,24),atrium=R(13.75,16.8,4.6,20.4);
 const base=[[0,0],[X,0],[X,42],[x,42],[x,24],[0,24]];
 const left=x+.36,right=X-.36,axes=[left,x+10.05,x+13.3,right];
 const beams=[left,x+3.65,x+6.85,x+10.05,x+13.3,X-6.8,X-3.3,right];
 const top=t+4.67;
 if(!v){
  // The opaque end bay rises through the playing-field level in the end photograph.
  for(const z of [37.5,41.6]){
   for(const u of [left,x+10.05])if(z===37.5||u!==left)U([u,z],z===37.5?t-.23:t-.59,top-1.72,S,.16,.16,'Roof enclosure post');
   J('Roof enclosure header',[left,z],[x+10.05,z],top-1.58,.16,.28);
  }
  P('Roof enclosure lid',R(x,x+10.4,37.35,41.762),top-1.35,.09,L);
  P('Below grade floor',base,-h,.31);wall(base,-h,0,C,.29,'Retaining wall');
  P('Ground floor around gym',base,0,.3,C,[R(x+3.65,X-3.3,0,42)]);
  for(const z of zLines){
   for(const u of [left,right]){
    U([u,z],-h,h-1.44,S,.31,.31,'Gym perimeter column');
    // The viewing galleries are suspended at their inner edges in this study.
    const end=u===left?x+3.65:X-3.3;
    J('Gallery beam',[u,z],[end,z],-.49,.22,.38);
    U([end,z],-.30,h-1.44,S,.055,.055,'Gallery hanger');
   }
   for(let j=1;j<=4;j++){
    const y=h*j,depth=j===1?.85:.5;
    J(j===1?'Steel transfer girder over gym':'Classroom girder',[x,z],[X,z],y-.59-depth/2,.324,depth);
    if(j<4)for(const u of axes)U([u,z],y-.59,y+h-1.09,S,.25,.25,'Classroom column');
   }
   for(const u of [left,right]){
    U([u,z],t-.59,top-.11,S,.21,.21,'Pergola post');
    H('Pergola base plate',[u-.18,z],[u+.18,z],t+.028,S,.34,.056);
   }
   H('Bowstring upper chord',[x,z],[X,z],top,S,.17,.22);
   const rise=k=>top-1.12*Math.sin(k*Math.PI/12);
   pairs(div(x,X,12),(a,b,k)=>{
    B('Curved tie',[a,z],[b,z],rise(k),rise(k+1),S,.11,.11);
    if(k)U([a,z],rise(k)+.024,top-.065,S,.075,.075,'Truss web');
    if(k>0&&k<11)B('Bowstring diagonal',[a,z], [b,z],k<6?top:rise(k),k<6?rise(k+1):top,S,.058,.065);
   });
  }
  for(const u of [x+3.65,X-3.3])J('Gallery edge channel',[u,.4],[u,41.6],-.49,.21,.38);
  for(let j=1;j<=4;j++){
   const y=j*h;
   P('Five-ply CLT deck',gym,y-.0635,.1665,L);
   P('Rubber acoustic underlayment',gym,y-.0508,.0127,D);
   P('Concrete topping',gym,y,.0508,C);
   // Joists bear on the top flanges. End bays extend to the edge of the deck.
   for(const u of beams)pairs(zLines,(a,b,k)=>{
    const clear=axes.includes(u)?.125:0;
    J(j===1?'Gym ceiling joist':'Classroom joist',[u,a+clear],[u,b-clear],y-.41,.2,.36);
   });
   if(j<4){
    P('Dining wing floor',caf,y,.20,L,[atrium]);
    const span=j===1?24:7;
    P('Link bridge',R(27.5,x,0,span),y,.2,L);
    for(const z of (j===1?rows:[.2,6]))J('Link beam',[r,z],[left,z],y-.4,.19,.4);
    for(const u of [l,r])J('Dining edge girder',[u,.2],[u,23.8],y-.41,.23,.42);
    for(const u of [13.65,16.9])J('Stair side trimmer',[u,.2],[u,23.8],y-.39,.20,.38);
    for(const z of [4.5,20.5])J('Stair opening header',[13.65,z],[16.9,z],y-.39,.2,.38);
    stair(13.75,16.8,4.6,13.8,y-h,y,S,1.28);
   }
  }
  for(const u of div(x,X,8))H('Douglas fir roof beam',[u,.38],[u,41.62],top+.25,T,.17,.28);
  P('Garden deck',R(0,11.4,0,24),h,.20,L);
  for(const z of rows){
   for(const u of [l,r]){
    U([u,z],-h,3*h,S,.26,.26,'Dining steel column');
    U([u,z],3*h,t-1.88,T,.32,.32,'Glulam column');
   }
   for(const u of [.24,6])U([u,z],-h,h-.58,S,.24,.24,'Garden column');
   J('Garden beam',[0,z],[l,z],h-.39,.21,.38);
   const voidBay=z>4.6&&z<20.4;
   for(const j of [1,2,3]){
    const y=j*h;
    if(!voidBay)J('Dining cross girder',[l,z],[r,z],y-.41,.23,.42);
    else{
     for(const [a,b] of [[l,13.65],[16.9,r]]){
      if(j===1)J('Hung mezzanine beam',[a,z],[b,z],y-.39,.18,.38);
      else J(j===2?'Upper dining girder':'Dining cross girder',[a,z],[b,z],y-.41,.23,.42);
     }
     if(j===1)for(const u of [13.65,16.9]){
      U([u,z],h-.2,2*h-.62,S,.048,.048,'Mezzanine hanger');

     }
    }
   }
   truss([l,z],[r,z],t-1.76,t-.30,6,T,.24,'Dining truss');
  }
  for(const z of rows)J('Basement ceiling girder',[.24,z],[left,z],-.51,.26,.42);
 }else{
  for(const [u,n,sign] of [[x,17,-1],[X,22,1]]){
   G([u,0],[u,41.76],.03,h-1.47,n,V,S,'Ground glazing',[2.35]);
   Q([u,0],[u,41.76],h-1.44,h,M,.13,'Gym spandrel',sign>0?0:-.13);
   for(let i=1;i<4;i++)face([u,0],[u,41.76],h*i,h*(i+1),n,1.15,.26,M,D,V,'Classroom glass');
   // At the link, omit the fins concealed by the adjoining wing.
   for(const z of div(.4,41.6,n)){
    const bottom=sign<0&&z<7?3*h:h;
    U([u+sign*.66,z],bottom,t,T,.98,.115,'Wood sun fin');
    for(let y=bottom;y<t-.01;y+=h){
     H('Fin outrigger',[u+sign*.08,z],[u+sign*.17,z],y+.11,S,.09,.09);
     H('Fin floor cleat',[u+sign*.08,z],[u,z],y-.10,S,.13,.51);
    }
    H("Fin floor cleat",[u+sign*.08,z],[u,z],t-.12,S,.13,.22);
    H("Fin outrigger",[u+sign*.08,z],[u+sign*.17,z],t-.12,S,.09,.09);
   }
  }
  for(const z of [0,42])Q([x,z],[X,z],0,h,W,.2,'Gym wall');
  // The photographed end at z=42 is generated once in zones/evergreen.js.
  for(let j=1;j<4;j++)for(let k=0;k<5;k++){
   const a=x+(X-x)*k/5,b=x+(X-x)*(k+1)/5,y=j*h;
   Q([a,0],[a+1.4,0],y,y+h,W,.22,'Metal panel');
   face([a+1.4,0],[b,0],y,y+h,2,.86,.98,W,T);
  }
  line(R(0,32,0,24),0,h,2,.3,.42);
  infill(caf,[h,2*h,3*h,t],2.3,.55,1.067,M,T);
  infill(R(27.5,x,0,7),[h,2*h,3*h],1.5,.45,.51);
  P('Roof garden',R(0,11.4,0,24),h+.16,.16,'#879667');
  P('Sports surface',gym,t+.095,.095,'#819882',[R(x,x+10.4,37.35,42)]);
  for(let i=0;i<7;i++)Q([x+i*10.4/7,42],[x+(i+1)*10.4/7,42],t,top-1.35,M,.238,'Metal panel');
  for(const u of [x,x+10.4])Q([u,37.35],[u,41.762],t,top-1.35,M,.14,'Metal panel');
  Q([x,37.35],[x+10.4,37.35],t,top-1.35,M,.14,'Metal panel');
  pairs(div(x,X,8),(a,b)=>pairs(zLines,(z,Z)=>P('Solar panel',R(a,b,z+.04,Z-.04),top+.47,.08,'#526e89')));
 }
 for(let j=0;j<4;j++){
  const z=j*6,y=t+(j?1.08:0),p=v?.048:0;
  roof(v?'Roof finish':'Timber roof plate',[11.4,y+p,z],[27.5,y+p,z],[11.4,t+p,z+6],[27.5,t+p,z+6],p||.18,v?M:L);
  if(j&&v)G([11.4,z],[27.5,z],t,y,10,V,D,'Clerestory');
  if(j&&!v){
   for(const u of [l,r])U([u,z],t-.18,y-.42,T,.26,.27,'Raised roof post');
   H('Clerestory header',[l,z],[r,z],y-.30,T,.2,.24);
  }
 }
}
const record={
 "title": "Evergreen Charter School",
 "architect": "Martin Hopp Architect",
 "system": "Metal-clad insulated walls, slotted subframing and timber shading",
 "sources": [
  {
   "label": "Design team · section, axonometric and built aerial, pp. 6–8",
   "url": "https://drive.google.com/open?id=1aXMfFYkYFHe0YhN97hppjuhHAUFbU_wN"
  },
  {
   "label": "Architect and contractor · hybrid frame, floors and 76-foot pergola",
   "url": "https://continuingeducation.bnpmedia.com/architect/courses/the-steel-institute-of-new-york/timber-steel-hybrid-buildings/2/"
  },
  {
   "label": "End-wall hood and adjoining tall fins · construction photograph",
   "url": "https://drive.google.com/open?id=1VHz4S72VrmbVFxzTE7ihvkUvOM94uf43"
  },
  {
   "label": "Entuitive · enclosure consultant",
   "url": "https://www.entuitive.com/post/building-the-future-sustainable-design-at-evergreen-charter-school"
  },
  {
   "label": "Cladiator · Evergreen installation photographs, p. 7",
   "url": "https://cladiator.com/wp-content/uploads/2024/06/SlottedZ_RebrandedBrochure_V3.4-1.pdf#page=7"
  },
  {
   "label": "Cladiator · slotted FRP girt and substrate fastening",
   "url": "https://cladiator.com/wp-content/uploads/2025/08/Slotted-Z-Installation-Instructions-Guide.pdf"
  },
  {
   "label": "WoodWorks / Odeh · 48 ft cafeteria glulam trusses",
   "url": "https://www.woodworks.org/wp-content/uploads/presentation_slides_Scarlett_Tall_Wood_Mass_Timber_Schools_11.2025.pdf#page=162"
  },
  {
   "label": "Architect · transverse section through planted communication stair and cafeteria",
   "url": "https://drive.google.com/open?id=15MckJevfoWtC5-yLuYF7YdcLdwxuwWYx"
  }
 ]
};
export default {...record,evergreen:true,build(g,v){buildFromPlans(assembly(g,v),0)}};
