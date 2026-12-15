import {assembly} from '../assembly.js';
const length=206*.3048,width=74*.3048,height=30*.3048, floor=4.48;
const local=(x,z)=>[(x-278)*length/540,(z-150)*width/198];
function buildFromPlans({v,g,C,S,M,T,L,V,D,A,R,I,F,P,E,U,Q,G,B,J,H,div,pairs,face,wall}){
 const l=length,w=width,h=height,x=u=>local(u,150)[0],z=u=>local(278,u)[1],aud=x(494),y=floor,base=R(0,l,0,w),plate=R(aud,l,0,w),theater=R(0,aud,0,w);
 const plan=r=>r.map(a=>local(...a)),cuts=[R(aud,x(548),0,z(234)),R(aud,x(548),z(264),w),R(x(548),x(614),z(264),z(299))];
 if(!v){
  P('Ground slab',base,0,.24);
  P('Gallery floor',plate,y,.24,L,cuts);
  P('Theater level',plan([[334,150],[424,150],[424,226],[414,226],[414,272],[424,272],[424,347],[333,347],[333,325],[340,317],[393,317],[395,312],[395,183],[389,178],[340,178],[334,174]]),y,.24);
  P('Backstage',R(x(424),aud,0,w),y,.24,C,[R(x(436),x(474),z(320),z(334))]);
  for(let u of [.51,w-.51]){
   Q([0,u],[aud,u],0,5.54,C,.22,'Theater wall');
   for(let [a,b] of [[0,l*.16],[l*.262,aud]])Q([a,u],[b,u],5.54,h-.5,C,.22,'Upper theater wall');
   J('Theater girder',[0,u],[aud,u],h-.25,.26,.5);
   for(let Y of [y-.24,h])J('Gallery edge',[Y===h?aud:x(548),u],[l,u],Y-.26,.26,.52);
  }
  for(let p of div(0,aud,6))J('70 foot roof beam',[p,w/2-10.668],[p,w/2+10.668],h-.31,.29,.62);
  P('Composite roof',theater,h+.15,.15,C);
  P('Timber roof',plate,h+.16,.16,L);
  const axes=[494,548,617,669,728,818],u=a=>a===818?l-.30:x(a);
  // Steel perimeter bracing between the floor and roof edge girders.
  for(const t of [.51,w-.51])for(const [a,b] of [[548,617],[728,818]]){
   B('Steel perimeter brace',[u(a),t],[u(b),t],0,y-.76,S,.16,.16);
   B('Steel perimeter brace',[u(b),t],[u(a),t],y,h-.52,S,.16,.16);
  }
  for(let a of axes){
   for(let t of [.51,w-.51])U([u(a),t],0,h-.52,S,.26);
   for(let b of a===818?[198,249,302]:a<617?[198,264]:[198,264,302])U([u(a),z(b)],0,h-.4,a===818?S:T,.34);
   for(let Y of [h,y-.24]){
    const t=Y<h&&a===494;
    if(a===818)J('End wall girder',[u(a),.51],[u(a),w-.51],Y-.26,.26,.52);
    else for(let k of [-.26,.26])H('Paired glulam girder',[u(a)+k,t?z(234):.51],[u(a)+k,t?z(264):w-.51],Y-.64,T,.18,.48);
   }
  }
  for(let Y of [h,y-.24])for(let k=0;k<16;k++){
   const t=156+12*k;
   pairs(axes,(a,b,i)=>{
    if(Y<h&&(!i&&(t<234||t>264)||i===1&&t>264&&t<299))return;
    H('Glulam secondary',[u(a),z(t)],[u(b),z(t)],Y-.2,T,.16,.4);
   });
  }
  F(cuts[2],(a,b,i)=>{if(i!==3)Q(a,b,0,h,C,.16,'Lift wall')});
  for(let u of [x(395),x(424),aud])Q([u,z(178)],[u,z(317)],0,y-.24,C,.2,'Theater support');
  J('Glazing header',[.29,.51],[.29,w-.51],h-.34,.27,.32);
  for(let t of div(.5,w-.5,22).slice(1,-1))U([.29,t],0,h-.5,S,.24,.021,'Steel glazing blade');
 }else{
  const ticks=[132,214,270,371,438,466,503,531,598,629,703,776,852,903],p=u=>[l-(u-132)*l/771,0],rust='#9d5d3d';
  Q([0,0],[l,0],0,.28,C,.2,'Wall base');
  pairs([.28,2.82,5.54,h],(b,t,k)=>pairs(ticks,(a,c)=>{
   if(a===531&&k<2){G(p(a),p(c),b,t,6,V,D,'Entrance glass');return;}
   pairs(div(a,c,Math.round((c-a)/9.35)),(u,r,i)=>{
    const mask=k===2&&(a===531||a===703)||!k&&a===466;
    Q(p(u),p(r),b,t,mask?V:i%3?rust:'#ae6945',mask?.046:.14,mask?'Screen glass':'Weathering steel');
    if(mask)for(let t0 of div(u,r,3))U(p(t0),b,t,rust,.055,.32,'Steel blade');
   });
  }));
  face([.14,.5],[.14,w-.5],0,h,22,.32,h-.32-26*.3048,rust);
  for(let a of [0,w-.5])Q([.14,a],[.14,a+.5],0,h,rust,.25,'Jamb');
  for(let [a,b] of [[0,aud],[x(548),l]])Q([a,w],[b,w],0,h,rust,.14,'Rear steel return');
  face([aud,w],[x(548),w],0,h,5,0,h-5.54,rust);
  for(let [a,b] of [[0,2.82],[2.82,5.54],[5.54,h]])Q([l,0],[l,w],a,b,rust,.14,'Archive end');
  P('Roofing',base,h+.24,.09,M);
 }
}

const record={
 "title": "Bruce Springsteen Center for American Music",
 "architect": "COOKFOX",
 "system": "Boardwalk elevation · weathering-steel rainscreen, solar screens and entrance glazing",
 "sources": [
  {
   "label": "COOKFOX · both floor plans, north–south section and building dimensions",
   "url": "https://www.archdaily.com/1183556/bruce-springsteen-center-for-american-music-cookfox"
  },
  {
   "label": "DeSimone · steel / mass timber structure and 21 knife plates",
   "url": "https://a.storyblok.com/f/286912221026844/x/aae01aac87/springsteen_desimone-fact-sheet.pdf#page=1"
  },
  {
   "label": "Dissimilar Metal Design · flat panels, angled panels and plate fins",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "label": "Innovation Glass · theater façade, glazing thickness and VS1-A100 system",
   "url": "https://innovationglass-v2.squarespace.com/vs1-projects/bruce-springsteen-center-for-american-music"
  },
  {
   "label": "Course photographs · adjacent sheet edges and timber / steel junction",
   "url": "https://drive.google.com/drive/folders/1gcvzFNJa71-CHsDHRLfbZnvnlgNcGQT8"
  }
 ],
 "additionalEvidence": [
  {
   "key": "entry",
   "title": "Boardwalk entrance · glazing and shading blades",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-001-1024x768.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "key": "gallery",
   "title": "Archive end and main entrance",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-005-768x576.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "key": "theater",
   "title": "Entrance and theater frontage",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-002-768x512.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  },
  {
   "key": "edge",
   "title": "Inclined sheets at the corner",
   "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-015-768x576.webp",
   "kind": "Completed elevation photograph",
   "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design",
   "url": "https://dmd-world.com/projects/bruce-springsteen-archives"
  }
 ],
 "initialRefs": [
  "3",
  "gallery",
  "entry",
  "edge",
  "1",
  "3"
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
