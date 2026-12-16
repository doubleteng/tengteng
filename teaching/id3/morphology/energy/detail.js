// Use the installed solids for the detail. The extra travel of a pulled-apart
// window must never enlarge the piece of surrounding building being cut out.
import * as T from '../../lib/three.module.min.js';
import {fabric,v} from './fabric.js?v=trim8';
import {assemblySection,cutSolids,trim} from './solids.js?v=trim8';

const hosts=new WeakMap();
function hostIndex(f){
 if(hosts.has(f))return hosts.get(f);
 const solids=[];
 for(const p of f.parts){
  if(p.u)continue;
  if(!p.g.boundingBox)p.g.computeBoundingBox();
  solids.push({p,box:p.g.boundingBox.clone().applyMatrix4(p.m)});
 }
 function node(items){
  const box=new T.Box3();
  for(const item of items)box.union(item.box);
  if(items.length<12)return {box,items};
  const s=box.getSize(v()),axis=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';
  const mid=r=>r.box.min[axis]+r.box.max[axis];
  items.sort((a,b)=>mid(a)-mid(b));
  const half=items.length>>1;
  return {box,a:node(items.slice(0,half)),b:node(items.slice(half))};
 }
 const tree=node(solids);
 hosts.set(f,tree);
 return tree;
}
function nearby(node,crop,add){
 if(!crop.intersectsBox(node.box))return;
 if(node.items){
  for(const item of node.items)if(crop.intersectsBox(item.box))add(item.p);
 }else{
  nearby(node.a,crop,add);nearby(node.b,crop,add);
 }
}

// Bounds in the actual opening frame, including mitred ends. A world AABB
// rotated back into a pitched roof would join parts on opposite sides of it.
function extent(p,inverse){
 const m=new T.Matrix4().multiplyMatrices(inverse,p.m);
 const g=p.g;
 if(!g.boundingBox)g.computeBoundingBox();
 if(g.type==='BoxGeometry')return g.boundingBox.clone().applyMatrix4(m);
 const box=new T.Box3(),point=v(),a=g.attributes.position;
 for(let i=0;i<a.count;i++)box.expandByPoint(point.fromBufferAttribute(a,i).applyMatrix4(m));
 return box;
}
// A diagonal brace can run across several bays. Test its surviving faces,
// not the portion of its original bounding box inside the detail. At the
// near end of a steep rake those two regions may be metres apart.
function clippedExtent(p,inverse,crop,box,localPlanes){
 const m=new T.Matrix4().multiplyMatrices(inverse,p.m);
 const {g}=p,axes=m.elements;
 if(g.type==='BoxGeometry'&&[0,4,8].every(i=>
  [0,1,2].filter(k=>Math.abs(axes[i+k])>1e-7).length===1))return box.intersect(crop);
 const cuts=localPlanes.filter(q=>q.intersectsBox(box));
 if(!cuts.length)return box;
 const pts=g.attributes.position,index=g.index,visible=new T.Box3();
 const read=i=>v().fromBufferAttribute(pts,index?index.getX(i):i).applyMatrix4(m);
 for(let i=0;i<(index?.count??pts.count);i+=3){
  let poly=[read(i),read(i+1),read(i+2)];
  for(const q of cuts)if(poly.length)poly=trim(poly,q);
  for(const pt of poly)visible.expandByPoint(pt);
 }
 // Include the corners enclosed inside a thick member even when none of
 // the original faces reaches that corner.
 if(g.type==='BoxGeometry'){
  const inv=m.invert(),q=v(),local=v();
  for(let i=0;i<8;i++){
   q.set(i&1?crop.max.x:crop.min.x,i&2?crop.max.y:crop.min.y,i&4?crop.max.z:crop.min.z);
   if(g.boundingBox.containsPoint(local.copy(q).applyMatrix4(inv)))visible.expandByPoint(q);
  }
 }else if(visible.isEmpty()&&box.containsBox(crop))return box.intersect(crop);
 return visible;
}

export function detailPlan(f,project,u){
 const z=v().crossVectors(u.along,u.normal).normalize();
 const world=new T.Matrix4().makeBasis(u.along,u.normal,z).setPosition(u.origin);
 const inverse=world.clone().invert();
 const planes=assemblySection(project,u,0);
 const d=planes.map(q=>q.distanceToPoint(u.origin));
 const crop=new T.Box3(v(-d[1],-d[3],-d[5]),v(d[0],d[2],d[4]));
 const entries=[],pool=[],unitBounds=new T.Box3();
 for(const p of u.parts){
  const box=extent(p,inverse);
  entries.push({p,box});
  unitBounds.union(box);
 }
 // A flared well, monitor hood or horizontal diffuser can be wider than
 // its clear opening. Take its full installed footprint before cutting the
 // roof or jambs. Do not sever a bearing just because it crosses that line.
 crop.union(unitBounds.expandByScalar(.024));
 const size=[crop.max.x,-crop.min.x,crop.max.y,-crop.min.y,crop.max.z,-crop.min.z];
 planes.forEach((q,i)=>q.constant=size[i]-q.normal.dot(u.origin));
 // Independent projecting hoods can reach past the cut on the host roof.
 const approach=planes.map(q=>q.clone());
 if(u.hostProjection!=null){
  crop.max.y=u.hostProjection;
  planes[2].constant=u.hostProjection-planes[2].normal.dot(u.origin);
 }
 const localPlanes=planes.map(q=>q.clone().applyMatrix4(inverse));
 nearby(hostIndex(f),crop.clone().applyMatrix4(world),p=>{
  const bounds=extent(p,inverse);
  if(!bounds.intersectsBox(crop))return;
  const before=bounds.getSize(v());
  const box=clippedExtent(p,inverse,crop,bounds,localPlanes);
  if(box.isEmpty())return;
  const after=box.getSize(v());
  // Reject tangency and tiny remnants of members beyond the jamb.
  if(['x','y','z'].some(k=>after[k]<=Math.min(.018,before[k]*.08)))return;
  pool.push({p,box});
 });
 // Only follow the local surround out from this unit. Independent panes,
 // adjacent bolts and pieces which connect outside the cut stay in Building.
 const near=new T.Box3();
 for(let j=0;j<entries.length&&pool.length;j++){
  near.copy(entries[j].box).intersect(crop);
  if(near.isEmpty())continue;
  near.expandByScalar(.012);
  for(let i=pool.length-1;i>=0;i--){
   if(!near.intersectsBox(pool[i].box))continue;
   entries.push(pool[i]);pool[i]=pool[pool.length-1];pool.pop();
  }
 }
 return {entries,planes,approach,world};
}

// Fit the complete movement, including inward diffusers. Account for the
// distance of each corner to the eye in perspective, and for narrow screens.
export function detailView(plan,u,gap,aspect){
 const dir=u.normal.clone().multiplyScalar(.86).addScaledVector(u.along,u.along.y<0?-.48:.48);
 dir.addScaledVector(v().crossVectors(u.along,u.normal),1.12);
 if(Math.abs(u.normal.y)>.98)dir.x=-.62;
 if(u.title==='Photovoltaic louver')dir.copy(u.normal).addScaledVector(u.along,-.85).addScaledVector(v().crossVectors(u.along,u.normal),.64);
 dir.normalize();
 const right=v(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right);
 const basis=new T.Matrix4().makeBasis(right,up,dir),toView=basis.clone().invert().multiply(plan.world);
 const bounds=new T.Box3(),ranges=[],travel=v(u.normal.dot(right),u.normal.dot(up),u.normal.dot(dir));
 for(const {p,box} of plan.entries){
  const a=box.clone().applyMatrix4(toView);
  ranges.push(a);bounds.union(a);
  if(p.layer){
   const b=a.clone().translate(travel.clone().multiplyScalar(gap*p.layer));
   ranges.push(b);bounds.union(b);
  }
 }
 const target=bounds.getCenter(v()),tan=Math.tan(21*Math.PI/180);
 let span=.1;
 for(const {min,max} of ranges){
  const width=Math.max(max.x-target.x,target.x-min.x)/aspect;
  const height=Math.max(max.y-target.y,target.y-min.y);
  span=Math.max(span,Math.max(width,height)*2.18+2*tan*Math.max(0,max.z-target.z));
 }
 return {src:target.applyMatrix4(basis),dir,span};
}

export function assemblyDetail(f,project,u,plan=detailPlan(f,project,u)){
 const root=new T.Group(),layers=new Map();
 for(const {p} of plan.entries){
  // The selected layers keep their physical ends. Only fixed members pass
  // through the crop, so their caps can remain stationary while dragging.
  if(!layers.has(p.layer))layers.set(p.layer,fabric());
  layers.get(p.layer).parts.push({...p,u:null,layer:0,ranges:undefined});
 }
 let caps;
 for(const [layer,d] of layers){
  d.bake();
  for(const m of d.batches){
   const source=f.batches.find(b=>b.type===m.type&&b.material.transparent===m.material.transparent);
   m.material.opacity=source.material.opacity;
   m.material.customProgramCacheKey=source.material.customProgramCacheKey;
   m.material.onBeforeCompile=source.material.onBeforeCompile;
   if(!layer)m.material.clippingPlanes=plan.planes;
  }
  root.add(d.building);
  if(!layer){
   caps=cutSolids(d,null,plan.planes);
   root.add(caps);
  }
 }
 root.userData.localDetail=true;
 root.userData.caps=caps;
 root.userData.spread=distance=>{
  for(const [layer,d] of layers)if(layer)d.building.position.copy(u.normal).multiplyScalar(distance*layer);
 };
 root.userData.dispose=()=>{
  caps?.userData.dispose();
  for(const d of layers.values())for(const m of d.batches){m.geometry.dispose();m.material.dispose()}
  root.removeFromParent();f.building.visible=true;
 };
 f.building.visible=false;
 return root;
}
