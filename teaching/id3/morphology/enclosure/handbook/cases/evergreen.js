import {assembly} from '../assembly.js';

function buildFromPlans({g,v,C,S,T,L,M,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,infill,ribs,stair,roof,truss}){
 const h=4.2672,t=4*h,x=32,X=x+23.1648,l=19.45-7.3152,r=19.45+7.3152;
 const gym=R(x,X,0,42),zLines=[.4,10.55,21,31.45,41.6],rows=[.2,6,12,18,23.8],caf=R(11.4,27.5,0,24),atrium=R(13.75,16.8,4.6,20.4),base=[[0,0],[X,0],[X,42],[x,42],[x,24],[0,24]],canopy=div(1,41,5);
 if(!v){
  P('Below grade floor',base,-h,.31);wall(base,-h,0,C,.29,'Retaining wall');
  P('Ground floor around gym',base,0,.3,C,[R(x+3.65,X-3.3,0,42)]);
  for(const z of zLines){
   for(const u of [x+.25,X-.25]){
    U([u,z],-h,h-.85,S,.31);U([u,z],h,t-.23,S,.25);
   }
   J('Steel transfer girder over gym',[x,z],[X,z],h-.525,.34,.65);
   for(const u of [x+10.05,x+13.3])U([u,z],h,t-.23,S,.25);
   for(const y of [2*h,3*h,t])J('Classroom beam',[x,z],[X,z],y-.48,.21,.5);
  }
  for(let j=1;j<=4;j++){
   const y=j*h;
   P('Classroom timber deck',gym,y,.23,L);
   for(const u of j===1?div(x+.25,X-.25,7):[x+.25,x+10.05,x+13.3,X-.25])J('Floor beam',[u,.4],[u,41.6],y-.41,.20,.36);
   if(j<4){
    P('Dining wing floor',caf,y,.2,L,[atrium]);
    P('Link bridge',R(27.5,x,0,j===1?24:7),y,.2,L);
    E('Stair opening beams',atrium,y-.39,S,.18,.38);
    for(const u of [l,r])J('Dining edge girder',[u,.2],[u,23.8],y-.41,.23,.42);
    stair(13.75,16.8,4.6,13.8,y-h,y,S,1.28);
   }
  }
  P('Garden deck',R(0,11.4,0,24),h,.20,L);
  for(const z of rows){
   for(const u of [l,r]){U([u,z],-h,3*h,S,.26);U([u,z],3*h,t-.3,T,.32);}
   for(const u of [.24,6])U([u,z],-h,h-.2,S,.24);
   // The mezzanine hangs from the steel above the dining area.
   H('Upper dining girder',[l,z],[r,z],2*h-.41,S,.23,.42);
   if(z>4.6&&z<20.4){
    for(const u of [13.75,16.8])U([u,z],h-.2,2*h-.62,S,.048,.048,'Mezzanine hanger');
    for(const [a,b] of [[l,13.75],[16.8,r]])H('Hung mezzanine beam',[a,z],[b,z],h-.39,S,.18,.38);
   }
   J('Garden beam',[0,z],[l,z],h-.39);
   truss([l,z],[r,z],t-1.76,t-.30,6,T,.24,'Dining truss');
  }
  for(const z of canopy){
   const y=t+4.67;
   for(const u of [x,X])U([u,z],t,y,S,.17);
   H('Bowstring upper chord',[x,z],[X,z],y,S,.17,.22);
   const rise=k=>y-.85*Math.sin(k*Math.PI/12);
   pairs(div(x,X,12),(a,b,k)=>{
    B('Curved tie',[a,z],[b,z],rise(k),rise(k+1),S,.11,.11);
    if(k)U([a,z],rise(k),y,S,.075,.075,'Truss web');
   });
  }
  for(const u of div(x,X,8))H('Douglas fir roof beam',[u,.5],[u,41.5],t+4.92,T,.17,.28);
 }else{
  for(const [u,n] of [[x,17],[X,22]]){
   G([u,0],[u,42],0,h,n,V,S,'Ground glazing',[2.56]);
   for(let i=1;i<4;i++)face([u,0],[u,42],h*i,h*(i+1),n,1.15,0,M,D,V,'Classroom glass');
   for(const z of div(0,42,n))U([u+(u===x?-.52:.52),z],h,t,T,1.12,.115,'Wood sun fin');
  }
  for(let z of [0,42]){
   Q([x,z],[X,z],0,h,W,.2,'Gym wall');
   for(let j=1;j<4;j++)for(let k=0;k<5;k++){
    let a=x+(X-x)*k/5,b=x+(X-x)*(k+1)/5,y=j*h;
    Q([a,z],[a+1.4,z],y,y+h,W,.22,'Metal panel');
    face([a+1.4,z],[b,z],y,y+h,2,.86,.98,W,T);
    if(z)for(let u of [a+1.4,b])U([u,z+.35],y+.86,y+h-.98,T,.095,.8,'Wood window cheek');
   }
  }
  line(R(0,32,0,24),0,h,2,.3,.42);
  infill(caf,[h,2*h,3*h,t],2.3,.55,1.067,M,T);
  infill(R(27.5,x,0,7),[h,2*h,3*h],1.5,.45,.51);
  P('Roof garden',R(0,11.4,0,24),h+.16,.16,'#879667');
  P('Sports surface',gym,t+.095,.095,'#819882');
  pairs(div(x,X,8),(a,b)=>pairs(div(.5,41.5,7),(z,Z)=>P('Solar panel',R(a,b,z+.03,Z-.03),t+5.14,.08,'#526e89')));
 }
 for(let j=0;j<4;j++){
  const z=j*6,y=t+(j?1.08:0),p=v?.048:0;
  roof(v?'Roof finish':'Timber roof plate',[11.4,y+p,z],[27.5,y+p,z],[11.4,t+p,z+6],[27.5,t+p,z+6],p||.18,v?M:L);
  if(j&&v)G([11.4,z],[27.5,z],t,y,10,V,D,'Clerestory');
  if(j&&!v)for(let u of [l,r])U([u,z],t-.3,y-.18,T,.26,.27,'Raised roof post');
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
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
