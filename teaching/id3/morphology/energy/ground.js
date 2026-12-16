import * as T from '../../lib/three.module.min.js';
import {capGeometry} from './caps.js?v=cut7';

const rect=(x0,x1,z0,z1)=>[[x0,z0],[x0,z1],[x1,z1],[x1,z0]];
const plan=pts=>pts.map(([x,z])=>new T.Vector2(x,-z));

// Leave the lower storeys and the light wells open. A sheet through the
// basement stair, even slightly below the finished floor, obscures the void.
function excavation(f,id){
 switch(id){
  case 1:return rect(.12,11.13,-22.37,22.37);
  case 2:return rect(.35,26.22,-12.63,12.63);
  case 3:case 6:{
   // Use the actual below-grade plate contour, including its plan rotation.
   const part=f.parts.filter(o=>o.g.parameters?.shapes?.getPoints&&o.m.elements[13]<-1)
    .sort((a,b)=>a.m.elements[13]-b.m.elements[13])[0];
   if(!part)return;
   return part.g.parameters.shapes.getPoints().map(p=>{
    const v=new T.Vector3(p.x,p.y,0).applyMatrix4(part.m);
    return [v.x,v.z];
   });
  }
  case 5:return rect(0,6*9.144,-4*9.144,4*9.144);
  case 9:return rect(-.62,19.68,-60.8,60.8);
  case 10:return [[-9.1,-19.52],[-1.3,-19.52],[-1.3,-16.4],[9.1,-16.4],[9.1,19.52],[-9.1,19.52],[-9.1,43.2],[-17.1,43.2],[-17.1,-2.6],[-9.1,-2.6]];
  case 11:return rect(.49,60.47,.49,36.086);
  case 24:return [[-28.94,1.6],[28.94,1.6],[25.79,15.4],[-25.79,15.4]];
  case 35:return rect(-11.31,11.31,-24,24);
 }
}

// Grade is display geometry. Keep it outside the building's selectable,
// photon and assembly data, including the bounds used to size each view.
export function groundPlane(f,p,planes){
 const group=new T.Group(),id=p.modelId,{min,max}=f.bounds;
 group.name='Site grade';
 const run=Math.hypot(max.x-min.x,max.z-min.z);
 const pad=Math.max(4,Math.min(32,.2*run));
 const x0=min.x-pad,x1=max.x+pad,z0=min.z-pad,z1=max.z+pad;
 const thickness=T.MathUtils.clamp(run*.003,.12,.38);
 const top=new T.MeshLambertMaterial({vertexColors:true,emissive:0x56544b,clippingPlanes:planes});

 const faces=[],cuts=planes.map((plane,i)=>{
  const mat=new T.MeshBasicMaterial({color:0x928773,clippingPlanes:planes.filter((_,j)=>j!==i),side:T.DoubleSide});
  const m=new T.Mesh(new T.BufferGeometry(),mat);
  m.visible=false;group.add(m);
  return {m,prior:new T.Plane(new T.Vector3(),Infinity)};
 });
 function patch(outline,y,hole){
  const shape=new T.Shape(plan(outline));
  if(hole?.length)shape.holes.push(new T.Path(plan(hole)));
  const g=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false});
  g.rotateX(-Math.PI/2).translate(0,y-thickness,0);
  g.computeBoundingBox();
  const colors=new Float32Array(3*g.attributes.position.count);
  for(const {start,count,materialIndex} of g.groups){
   const color=new T.Color(materialIndex?0x968d77:0xbebaa9);
   for(let j=start;j<start+count;j++)color.toArray(colors,3*j);
  }
  g.clearGroups();
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  const m=new T.Mesh(g,top);
  m.receiveShadow=true;group.add(m);faces.push(g);
 }
 // A separate downhill grade meets the service entrance on the east.
 // The uphill perimeter stops at the two recessed reflecting pools.
 if(id===8){
  const east=53.0352,d=104*.3048+1.2,a=d/2,b=1.5*d;
  patch([[x0,z0],[east,z0],[east,-b],[-5.44,-b],[-5.44,-a],[0,-a],
    [0,a],[-5.44,a],[-5.44,b],[east,b],[east,z1],[x0,z1]],-.024);
  patch(rect(east,x1,z0,z1),-6.096);
 }else{
  // Billie Jean King has nine exposed 160 mm risers down from the library.
  const grade=id===5?-1.44:id<=14||id===20||id===22||id===24?-.024:0;
  patch(rect(x0,x1,z0,z1),grade,excavation(f,id));
 }
 let load=false;
 // The same planes trim the site and building. Only recompute a cut edge
 // when its own plane moves. The remaining planes clip its corners on GPU.
 group.userData.syncCut=()=>{
  for(let i=0;i<planes.length;i++){
   const {m,prior}=cuts[i],plane=planes[i];
   if(prior.equals(plane))continue;
   prior.copy(plane);m.visible=false;
   const pos=[];
   for(const g of faces)if(plane.intersectsBox(g.boundingBox))pos.push(...capGeometry(g,plane));
   if(!pos.length)continue;
   m.geometry.dispose();m.geometry=new T.BufferGeometry();
   m.geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   m.visible=true;
  }
 };
 group.userData.update=(step,wide,u)=>{
  // In the load view, the highlighted column and footing continue through
  // the grade datum. Do not write depth in front of buried construction.
  const next=!!wide&&step===3;
  if(next!==load){
   load=next;
   top.transparent=load;top.depthWrite=!load;
   top.opacity=load?.32:1;top.needsUpdate=true;
  }
 };
 return group;
}
