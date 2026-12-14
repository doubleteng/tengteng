import {assembly} from '../assembly.js';
import {drive,elevation,horizontal,rectangle} from './five-wall.js';
const scale=96/465;
const plan=([x,z])=>[(x-277)*scale,(z-304)*scale];
const archive=[[408,304],[626,304],[626,769],[408,769]].map(plan);
export const archiveFloors=[0,5.15,9.8,17.95];
export const archiveSection='https://www.archdaily.com/873763/national-archives-preservation-facility-may-plus-russell-architects/594346b6b22e3833af000084-national-archives-preservation-facility-may-plus-russell-architects-section';
const admin=[[277,286],[328,286],[328,277],[382,277],[382,857],[277,857]].map(plan);
export const eastMap=['14666617066862666660626665266566','17266826178176656660666606617178','60178601766166633021786626856605'];
const northMap=['161661666161166','666056516626676','660662666266666'];
const columnRows=[
 [325,[424,472,521,569,618]],[370,[424,472,521,569,618]],[416,[424,472,521,569,618]],
 [461,[424,472,521,569,618]],[507,[424,472,521,569,618]],[552,[424,472,521,569,618]],
 [597,[424,472,521,569,618]],[643,[424,472,521,569,618]],[688,[424,472,521,569,618]],[733,[424,472,521,569,618]]
];
export function castUnit(g,side,u,y,w,h,type,c,fin,body=true){
 // Face breaks registered to the architectural elevation. The mold drawings do not specify depth.
 const profiles=[
 [.56,.035,.11,.34,.34],[.40,.055,.38,.05,.015],[.42,.09,.38,.02,.34],
 [.55,.17,.17,.02,.02],[.39,.36,.055,.02,.34],[.60,.04,.08,.29,.08],
 [.43,.10,.028,.018,.092],[.44,.38,.035,.045,.05],[.57,.04,.09,.37,.34]
 ];
 const p=profiles[type],a=h*p[0],uu=u+.012,ww=w-.024,yy=y+.013;
 const mid=yy+a,top=yy+h-.026;
 if(body){
  // The two slopes can cross at the ledge. Split both skins, roof, base and back
  // at that station, so the tip of each triangular ledge shares one vertex.
  const vertices=[],faces=[];
  const splitConvex=indices=>{for(let i=1;i<indices.length-1;i++)faces.push([indices[0],indices[i],indices[i+1]]);};
  const leftStep=p[3]-p[1],rightStep=p[4]-p[2];
  const stations=leftStep*rightStep<0?[0,leftStep/(leftStep-rightStep),1]:[0,1];
  const sections=stations.map(t=>{
   const u=uu+ww*t,lower=p[1]+(p[2]-p[1])*t,upper=p[3]+(p[4]-p[3])*t;
   const point=(y,d)=>{vertices.push(side.point(u,y,d));return vertices.length-1;};
   const low=point(mid,lower);
   return {base:point(yy,-.13),bottom:point(yy,lower),low,
    high:Math.abs(upper-lower)<1e-10?low:point(mid,upper),
    top:point(top,upper),back:point(top,-.13)};
  });
  for(let j=0;j<sections.length-1;j++){
   const l=sections[j],r=sections[j+1];
   for(const quad of [[l.bottom,r.bottom,r.low,l.low],[l.high,r.high,r.top,l.top],
    [l.top,r.top,r.back,l.back],[l.base,l.back,r.back,r.base],
    [l.base,r.base,r.bottom,l.bottom]])splitConvex(quad);
   const ledge=[...new Set([l.low,r.low,r.high,l.high])];
   if(ledge.length>=3)splitConvex(ledge);
  }
  // Each stepped end is concave. A fan from a point within its common
  // thickness keeps both ledge corners and the original winding.
  for(const [i,u,step,reverse] of [[0,uu,leftStep,false],[sections.length-1,uu+ww,rightStep,true]]){
   const s=sections[i],loop=[...new Set([s.base,s.bottom,s.low,s.high,s.top,s.back])];
   if(reverse)loop.reverse();
   const center=vertices.length;
   vertices.push(side.point(u,mid+Math.sign(step)*h*.04,-.122));
   for(let k=0;k<loop.length;k++)faces.push([center,loop[k],loop[(k+1)%loop.length]]);
  }
  g.mesh('Monolithic precast unit with cast relief',vertices,faces,c);
 }
 if(fin){
  const right=p[2]>=p[1],x=right?uu+ww:uu;
  const max=right?p[2]:p[1];
  const ring=[side.point(x,yy+.025,.012),side.point(x,yy+a-.02,.012),side.point(x,yy+a-.02,max-.003),side.point(x,yy+.025,max-.003)];
  const e=side.point(.007,0),o=side.point(0,0);
  g.plate('Anodised trim at inside return',ring,[e[0]-o[0],0,e[2]-o[2]],fin);
 }
}
import {concreteFlight} from './stair-flight.js';
function buildFromPlans({g,v,C,S,T,L,M,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,infill,ribs,stair,roof,truss}){
 const x=archive[0][0],X=archive[1][0],a=admin[3][0],road=R(a,x,0,96);
 if(!v){
  for(let y of archiveFloors)P('Repository floor',archive,y,.26);
  for(const [z,marks] of columnRows){
   for(const u of marks)U(plan([u,z]),0,17.69,C,.42);
   for(let y of archiveFloors.slice(1))H('Stack girder',[x,plan([0,z])[1]],[X,plan([0,z])[1]],y-.53,C,.36,.54);
  }
  for(const y of [0,5,10])P('Office floor',admin,y,.21);
  for(const [z,marks] of [[416,[279,335,381]],[469,[335,381]],[499,[279,335]],[552,[279,335,381]],...[595,638,680,723,766,808,851].map(z=>[z,[279,335,381]])]){
   for(const u of marks)U(plan([u,z]),0,9.79,S,.24);
   for(const y of [5,10])J('Office beam',[0,plan([0,z])[1]],[a,plan([0,z])[1]],y-.41);
  }
  P('Archive Row floor',road,0,.26);
  for(const z of div(0,96,18)){
   U([a,z],0,16.62,S,.23);U([x,z],0,16.62,S,.23);
   J('Roof light support',[a,z],[x,z],16.62,.18,.36);
  }
  const at=u=>(u-50)*96/750;
  for(const [l,r,y] of [[228,530,5.15],[307,460,9.8],[616,642,5.15],[672,725,5.15]]){
   P('Gallery at storage doors',R(x-1.8,x,at(l),at(r)),y,.2);
   H('Gallery edge beam',[x-1.74,at(l)],[x-1.74,at(r)],y-.35,S,.14,.30);
  }
  for(const [l,r,y,Y] of [[168,229,0,5.15],[530,459,5.15,9.8],[588,530,0,5.15]])
   concreteFlight(g,'Gallery flight',x-1.8,x,at(l),at(r),y,Y,Math.ceil((Y-y)/.17),.16,S);
 }else{
  F(archive,(p,q,i,len)=>{
   if(i===3)return;
   const side=elevation(g,q,p),n=i===1?32:15,map=i===1?eastMap:i===0?northMap:null,w=len/n;
   for(let j=0;j<3;j++)for(let k=0;k<n;k++){
    const type=map?+map[2-j][k]:6;
    if(i===1&&!j&&(k===15||k===16)){
     side.plate('Service doors',k*w,0,w,3.1,0,.075,'#916338');side.plate('Header',k*w,3.1,w,2.9,-.14,.27,C);
    }else if(map)castUnit(g,side,k*w,j*6,w,6,type,C,[1,4].includes(type)?'#a75537':null);
    else side.plate('Precast concrete',k*w+.01,j*6,w-.02,6,-.15,.22,C);
    side.plate('Panel support at floor',k*w,archiveFloors[j]-.12,w,.19,-.28,.31,D);
   }
  });
  P('Repository roof',archive,18.04,.09,M);P('Office roof',admin,10.1,.1,M);
  infill(admin,[0,5,10],2.9,.94,1.82,'#ccd0cc',D);
  pairs(div(0,96,18),(z,Z)=>P('Glazed spine',R(a,x,z,Z),16.87,.07,V));
  for(let z of [0,96])G([x,z],[a,z],0,16.8,4,V,D,'Entry glass',[5.15,9.8]);
  G([a,0],[a,96],10,16.8,54,V,D,'High glazing');
  for(let j=0;j<5;j++)pairs(div(0,96,36),(z,Z,k)=>Q([x,z],[x,Z],j*3.58,(j+1)*3.58,['#a35b42','#aa805c','#a7a99b'][(k+j)%3],.13,'Terracotta'));
 }
 for(let [z,u] of [[0,X-(X-x)*.55-4.1],[96,x+4.1]]){
  const f=z?z+4.25:-4.25;
  if(!v){
   const bay=R(u,u+4.1,Math.min(z,f),Math.max(z,f));
   P('Stair landing at grade',R(u-.1,u+4.2,Math.min(z,f)-.1,Math.max(z,f)+.1),0,.16);
   for(let p of bay)U(p,0,12.7,S,.17);
   E('Stair top rail',bay,12.8,S,.17,.2);
   pairs(archiveFloors.slice(0,3),(y,Y)=>stair(u,u+4.1,Math.min(z,f),Math.max(z,f),y,Y,S));
   for(let y of [0,5.15,9.8])H('Stair threshold',[u,z],[u+4.1,z],y-.12,S,.4,.24);
  }else Q([u,f],[u+4.1,f],0,12.9,'#ad6e68',.12,'Mesh on escape stair');
 }
}

const record={
 "title": "National Archives Preservation Facility",
 "architect": "May + Russell Architects",
 "system": "Moulded precast concrete, anodised fins and an extruded aluminium office wing",
 "sources": [
  {
   "label": "Ground-floor plan · storage bays, access spine and administration",
   "url": "https://drive.google.com/open?id=1qDIeEB7B0P2jASvVzeZRSYj1mdcYrDiL"
  },
  {
   "label": "East elevation · three precast tiers and opening",
   "url": "https://drive.google.com/open?id=1Q0wZG5iHqsnY82GlesU39FJ1fqPqQLEV"
  },
  {
   "label": "North elevation · stair, access spine and office range",
   "url": "https://drive.google.com/open?id=1olkb862OBxq2OLgL3eH-XyldBthmx_iM"
  },
  {
   "label": "CCAA · precast moulds, logistics and aluminium fins",
   "url": "https://www.ccaa.com.au/common/Uploaded%20files/Futureproof%20Website/Case%20Studies/National_Archives_Case_Study.pdf"
  },
  {
   "label": "Sapphire Aluminium · custom trims and stair finishes",
   "url": "https://sapphirealuminium.com.au/project/national-archives-preservation-facility/"
  },
  {
   "label": "May + Russell · Archive Row interior section, platforms and stairs",
   "url": "https://www.archdaily.com/873763/national-archives-preservation-facility-may-plus-russell-architects/594346b6b22e3833af000084-national-archives-preservation-facility-may-plus-russell-architects-section"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
