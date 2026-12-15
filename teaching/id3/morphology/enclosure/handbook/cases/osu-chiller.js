import {assembly} from '../assembly.js';
const width=26.1,length=60.1;
const levels=[0,9.144,18.288,27.432,38.10];
const gx=p=>.55+(p-149)*(width-1.07)/233;
const gz=p=>.40+(p-145)*59.29/551;
const zgrid=[145,217,273,331,401,458,515,572,629,696].map(gz);
const footprintX=[85,292,309,515].map(x=>(x-69)*width/464);
const footprintZ=[197,344,362,508,526,674,691,838,855,1002,1020,1166].map(z=>(z-134)*length/1096);
function buildFromPlans({v,g,C,S,M,R,F,A,I,P,U,H,J,E,Q,div,pairs,wall}){
 const [x,m,X]=[149,279,382].map(gx),aux=gx(350),l=zgrid[0],L=zgrid.at(-1),top=levels[3],cap=levels[4];
 if(!v){
  const foot=-4.57,b=gx(214),base=[[0,0],[width,0],[width,length],[m,length],[m,length+3.1],[b,length+3.1],[b,length],[0,length]];
  P('Basement slab',base,foot,.36);
  wall(base,foot,-.28,C,.28,'Basement wall');
  P('Ground slab',base,0,.28,C,[R(aux+.18,X-.18,.6,7.8),R(aux+.18,X-.18,52.95,59.48)]);
  const rows=zgrid.map((z,j)=>[x,...(!j||j===9?[b]:[]),m,...([0,1,8,9].includes(j)?[aux]:[]),...([1,8].includes(j)?[]:[X])]);
  for(const [j,z] of zgrid.entries()){
   H('Ground floor beam',[.28,z],[width-.28,z],-.55,C,.5,.54);
   U([1.34,z],foot,-.82,C,2.12,.7,'Wall buttress');
   for(const a of [b,m,aux,X])U([a,z],foot,-.82,C,.48,.5,'Basement pier');
   for(const a of rows[j])U([a,z],0,top,S,.32,.32,'Steel column');
  }
  for(const z of [8.5,51.7])Q([22.1,z],[25.81,z],foot,-.28,C,.26,'Stair wall');
  Q([m,.35],[m,8.5],foot,-.28,C,.25,'Store wall');
  // Trim bays individually. The west hall has no intermediate floor past C.
  const wells=[[[350,382,145,217],[350,382,629,696]],[[269,382,145,164],[350,382,164,219],[269,382,678,696],[350,382,621,678]],[[271,382,145,161],[271,382,681,696],[227,250,675,688]]];
  wells.forEach((cuts,k)=>{
   const y=levels[k+1],t=[.18,.2,.23][k],h=y-t,holes=cuts.map(([a,b,c,d])=>R(gx(a)+.16,gx(b)-.16,gz(c)+.16,gz(d)-.16));
   if(k===1){holes[1][0][1]=holes[1][1][1]=holes[0][2][1];holes[3][2][1]=holes[3][3][1]=holes[2][0][1];}
   const plan=k?R(.2,width-.2,.2,length-.2):[[.2,.2],[width-.2,.2],[width-.2,length-.2],[m-.16,length-.2],[m-.16,zgrid[2]+.16],[.2,zgrid[2]+.16]];
   P(k===0?'Mezzanine deck':k===1?'Pump floor':'Tower deck',plan,y,t,C,holes);
   const girder=k?'Longitudinal girder':'Mezzanine girder';
   for(const a of [x,m,X]){
    const support=zgrid.filter((z,j)=>rows[j].includes(a)&&(k||a!==x||j<=2));
    pairs(support,(u,v)=>J(girder,[a,u+.16],[a,v-.16],h-.34,.32,.68));
   }
   for(const [j,z] of zgrid.entries()){
    const marks=rows[j].filter(a=>k||j<=2||a>=m);
    if(!marks.includes(X))marks.push(X);
    pairs(marks,(a,b)=>J(k?'Floor cross beam':'Mezzanine cross beam',[a+.16,z],[b-.16,z],h-.3,.32,.60));
   }
   // Secondary members stop at the opening trimmers.
   pairs(zgrid,(a,b,j)=>{
    for(const z of div(a,b,3).slice(1,-1)){
     for(const [u,v] of [[x,m],[m,X]]){
      if(!k&&u===x&&j>=2)continue;
      let spans=[[u+.16,v-.16]];
      for(const q of holes)if(z>q[0][1]&&z<q[2][1])
       spans=spans.flatMap(([s,e])=>[[s,Math.min(e,q[0][0])],[Math.max(s,q[2][0]),e]]);
      for(const [s,e] of spans)if(e-s>.2)J('Deck joist',[s,z],[e,z],h-.23,.22,.46);
     }
    }
   });
   for(const q of holes)E('Opening trimmer',q,h-.28,S,.16,.56);
  });
  // Each pair of tower cells shares the inner grid of bearings. The
  // distribution beams follow the building grid, not the equipment pitch.
  for(const z of zgrid)J('Tower transfer beam',[x,z],[X,z],top+.25,.32,.5);
  for(const a of footprintX){
   J('Equipment rail',[a,l-.16],[a,L+.16],top+.69,.32,.38);
   for(const z of footprintZ)U([a,z],top+.88,top+1.04,S,.32,.38,'Equipment bearing');
  }
  // Posts extend the perimeter column axes. No crossbars through the fans.
  for(const [j,z] of zgrid.entries())for(const a of rows[j])
   if(a===x||a===X||j===0||j===9)U([a,z],top,cap-.54,S,.32,.32,'Screen post');
  for(const y of levels){
   if(y===cap)for(const [j,z] of zgrid.entries())for(const a of rows[j])
    if(a===x||a===X||j===0||j===9)U([a,z],cap-.54,cap,S,.32,.32,'Crown head block');
   const h=y?y-.27:.27,n=y===cap?'Crown girder':'Facade girder';
   for(const a of [.05,width-.05])H(n,[a,-.1],[a,length+.1],h,S,.3,.54);
   for(const z of [.05,length-.05])H(n,[.2,z],[width-.2,z],h,S,.3,.54);
   for(const [j,z] of zgrid.entries()){
    for(const a of rows[j]){
     if(a===x||a===X)H('Facade tie beam',[a===x?.2:width-.2,z],[a===x?a-.16:a+.16,z],h,S,.24,.4);
     if(!j||j===9)H('Facade tie beam',[a,j?length-.2:.2],[a,j?z+.16:z-.16],h,S,.24,.4);
    }
   }
  }
  return;
 }
 for(let i of [0,2])for(let j of [0,2,4,6,8,10]){
  const l=footprintX[i],r=footprintX[i+1],a=footprintZ[j],b=footprintZ[j+1],x=(l+r)/2,z=(a+b)/2,t=38.26,q=R(l,r,a,b);
  wall(q,top+1.04,t,M,.09,'Cooling tower');
  const circle=r=>div(0,2*Math.PI,24).slice(0,-1).map(f=>[x+r*Math.cos(f),z+r*Math.sin(f)]);
  const rim=circle(Math.min(r-l,b-a)*.41);
  P('Fan deck',q,t,.15,M,[rim]);
  F(rim,(p,q)=>g.plate('Discharge cowl',[A(p,t),A(q,t),A(I(q,[x,z],.18),40.45),A(I(p,[x,z],.18),40.45)],[0,-.08,0],M));
 }
}

const record={
 "title": "Ohio State University South Campus Central Chiller Plant",
 "architect": "Ross Barney Architects",
 "system": "Tapered polished precast and dichroic laminated-glass fins",
 "sources": [
  {
   "label": "Ross Barney Architects · project and photographs",
   "url": "https://www.r-barc.com/work/ohio-state-university-south-campus-central-chiller-plant"
  },
  {
   "label": "PCI · panel dimensions, notched edges and frame attachments",
   "url": "https://pci.org/PCI/Project_Resources/Project_Profile/Project_Profile_Details.aspx?ID=23289"
  },
  {
   "label": "Architect · west elevation",
   "url": "https://drive.google.com/file/d/1BG_NHD5qibB7oB9-KJ1eAvfoZAyfN57c/view"
  },
  {
   "label": "Architect · east elevation",
   "url": "https://drive.google.com/file/d/1nrEjXVE2dMUPmJ72MeN7LQBAQvIpKNOb/view"
  },
  {
   "label": "Architect · south elevation",
   "url": "https://drive.google.com/file/d/1dDorFSOJi_QkanCpfoBP0CHVcw5I7NGt/view"
  },
  {
   "label": "Architect · north elevation",
   "url": "https://drive.google.com/file/d/1Kxa5GFsH4Z1K0BIh6vC-BcY8yARUBcqd/view"
  },
  {
   "label": "Architect · open hall and mezzanine plan",
   "url": "https://drive.google.com/file/d/1YmjOpMoA3mVItF4b_tRu6tB-KXL0HxoH/view"
  },
  {
   "label": "Architect · exploded structural frame and four fin fields",
   "url": "https://drive.google.com/file/d/1EtMYQnyxk28lfRfhBUg_ktYobxnh8HiX/view"
  },
  {
   "label": "Goldray · laminated dichroic glass fabrication",
   "url": "https://www.goldrayglass.com/portfolio/educational/ohio-state-university-chiller-plant/"
  },
  {
   "label": "Architect · fin clamp axonometric",
   "url": "https://drive.google.com/file/d/1gPLLuYXRuzYZpewPxM5xK5jTf42iUbDz/view"
  },
  {
   "label": "Architect · third-floor stairwells and hoist",
   "url": "https://drive.google.com/file/d/1odv-IYOMo7aKAS-c4yWQ1IFJukud9BT-/view"
  },
  {
   "label": "Architect · roof equipment and openings",
   "url": "https://drive.google.com/file/d/1z-n2PqvstetWae4_gU7poXjyAQpjDIo0/view"
  },
  {
   "label": "Galvanizer · structural steel at the plant",
   "url": "https://www.hotdipgalvanizing.com/projects/south-campus-central-chiller-plant-at-the-ohio-state-university"
  },
  {
   "label": "Mechanical contractor · six installed chiller and cooling-tower systems",
   "url": "https://kirkwilliamsco.com/?project=osu-south-campus-central-chiller-plant"
  }
 ]
};
export default {...record,osu:true,build(g,v){buildFromPlans(assembly(g,v),0)}};
