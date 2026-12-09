// The shared streets stop at the registered parcel. Their ground and sidewalk
// meet at different elevations along the north and south edges of that cut.
import * as T from './lib/three.module.min.js';

const parcel=[[0,0],[-82.906,0],[-82.906,57.912],[-40.5383,57.912]];
const bottom=-14.25; // below the gallery's -13.6 m district ground plane
const boundaryTolerance=.012;

function onSameBoundary(a,b) {
 return parcel.some(([x,z],i)=>{
  const [x1,z1]=parcel[(i+1)%parcel.length], dx=x1-x,dz=z1-z,len=Math.hypot(dx,dz);
  const on=p=>Math.abs((p.x-x)*dz-(p.z-z)*dx)<len*boundaryTolerance &&
    (p.x-x)*dx+(p.z-z)*dz>=-len*boundaryTolerance &&
    (p.x-x1)*dx+(p.z-z1)*dz<=len*boundaryTolerance;
  return on(a)&&on(b);
 });
}

export function closeDistrictGround(root) {
 if(root.userData.districtGroundReady)return;
 root.userData.districtGroundReady=true;
 root.updateWorldMatrix(true,true);
 const edges=new Map(),inverse=root.matrixWorld.clone().invert();
 const key=p=>[p.x,p.y,p.z].map(n=>Math.round(n*1000)).join(',');
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 root.traverse(mesh=>{
  const path=mesh.userData.layer||'';
  if(!mesh.isMesh||!(/^(district ground|sidewalks and crossings|street pavement|brick pavement)$/i.test(path)))return;
  for(const mat of [].concat(mesh.material)){mat.side=T.DoubleSide;mat.needsUpdate=true;}
  if(!/^(district ground|sidewalks and crossings)$/i.test(path))return;
  const {position}=mesh.geometry.attributes,ix=mesh.geometry.index,count=ix?.count??position.count;
  const point=(p,i)=>p.fromBufferAttribute(position,ix?ix.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0;i<count;i+=3){
   point(a,i);point(b,i+1);point(c,i+2);
   // Inspect only the triangular band's immediate neighborhood.
   if(Math.min(a.x,b.x,c.x)>.02||Math.max(a.x,b.x,c.x)<-82.93||
      Math.min(a.z,b.z,c.z)>57.94||Math.max(a.z,b.z,c.z)<-.02)continue;
   for(const [p,q] of [[a,b],[b,c],[c,a]]){
    if(Math.hypot(q.x-p.x,q.z-p.z)<.02||!onSameBoundary(p,q))continue;
    const id=[key(p),key(q)].sort().join('/');
    if(edges.has(id))edges.get(id).count++;
    else edges.set(id,{p:p.clone(),q:q.clone(),count:1});
   }
  }
 });
 const xyz=[];
 for(const {p,q,count} of edges.values()){
  if(count!==1)continue;
  const loP=new T.Vector3(p.x,bottom,p.z),loQ=new T.Vector3(q.x,bottom,q.z);
  for(const point of [p,loP,loQ,p,loQ,q])xyz.push(...a.copy(point).applyMatrix4(inverse).toArray());
 }
 if(!xyz.length)return;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({name:'Exposed district subgrade',color:0x9a8e78,roughness:.99,side:T.DoubleSide});
 const face=new T.Mesh(g,m);face.name='Inside face of district cut';
 Object.assign(face.userData,{layer:'District ground',noOutline:true,noShadowCast:true,walkable:false,groundSurface:false});
 root.add(face);face.updateWorldMatrix(false,false);
 return face;
}
