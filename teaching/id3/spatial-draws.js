// Partition static architectural batches into exact, independently culled draws.
// Source geometry stays available for walking, sections and source provenance.
import {Box3,BufferGeometry,BufferAttribute,Mesh,BatchedMesh,Sphere,Vector3} from './lib/three.module.min.js';
const point=new Vector3(),size=new Vector3();
export function spatialChunks(mesh,cellSize=8){
 const g=mesh.geometry,p=g?.attributes.position,index=g?.index;
 if(!mesh.isMesh||!p||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.userData.walkDoor||mesh.userData.renderProxy||mesh.userData.spatialSource||
    g.morphAttributes.position?.length||Array.isArray(mesh.material)||(index?.count??p.count)<12000)return [];
 if(g.groups.length>1)return [];
 g.computeBoundingBox();g.boundingBox.getSize(size);
 const scale=mesh.matrixWorld.getMaxScaleOnAxis();
 if(Math.max(size.x,size.y,size.z)*scale<cellSize*1.5)return [];
 const cell=cellSize/Math.max(scale,1e-10),buckets=new Map();
 const start=g.drawRange.start,end=Math.min(index?.count??p.count,start+g.drawRange.count);
 for(let i=start;i<end;i+=3){
  const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2;
  const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
  const key=Math.floor(x/cell)+','+Math.floor(y/cell)+','+Math.floor(z/cell);
  let item=buckets.get(key);if(!item){item={indices:[],box:new Box3()};buckets.set(key,item);}
  item.indices.push(a,b,c);
  for(const n of [a,b,c])item.box.expandByPoint(point.fromBufferAttribute(p,n));
 }
 if(buckets.size<2)return [];
 const array=new Uint32Array(end-start);let offset=0;
 const attributes=g.attributes,sharedIndex=new BufferAttribute(array,1),chunks=[];
 for(const row of buckets.values()){
  array.set(row.indices,offset);
  const geometry=new BufferGeometry();
  for(const name of Object.keys(attributes))geometry.setAttribute(name,attributes[name]);
  geometry.setIndex(sharedIndex);geometry.setDrawRange(offset,row.indices.length);offset+=row.indices.length;
  geometry.boundingBox=row.box;geometry.boundingSphere=row.box.getBoundingSphere(new Sphere());
  geometry.userData={...g.userData};
  const proxy=new Mesh(geometry,mesh.material);
  proxy.name=mesh.name+' | Spatial draw';proxy.userData={...mesh.userData,renderProxy:true};
  proxy.castShadow=mesh.castShadow;proxy.receiveShadow=mesh.receiveShadow;
  proxy.renderOrder=mesh.renderOrder;proxy.matrixAutoUpdate=false;
  chunks.push(proxy);
 }
 return chunks;
}
export function compactChunk(chunk){
 const source=chunk.geometry,index=source.index,{start,count}=source.drawRange;
 const ids=new Map(),vertices=[],indices=new Uint32Array(count);
 for(let i=0;i<count;i++){const old=index.getX(start+i);if(!ids.has(old)){ids.set(old,vertices.length);vertices.push(old);}indices[i]=ids.get(old);}
 const geometry=new BufferGeometry();
 for(const [name,attribute] of Object.entries(source.attributes)){
  const array=new attribute.array.constructor(vertices.length*attribute.itemSize);
  for(let i=0;i<vertices.length;i++)for(let j=0;j<attribute.itemSize;j++)array[i*attribute.itemSize+j]=attribute.array[vertices[i]*(attribute.isInterleavedBufferAttribute?attribute.data.stride:attribute.itemSize)+(attribute.isInterleavedBufferAttribute?attribute.offset:0)+j];
  geometry.setAttribute(name,new BufferAttribute(array,attribute.itemSize,attribute.normalized));
 }
 geometry.setIndex(new BufferAttribute(indices,1));geometry.boundingBox=source.boundingBox;geometry.boundingSphere=source.boundingSphere;return geometry;
}
export function optimizeSpatialDraws(root){
 root.updateWorldMatrix(true,true);
 const sources=[];root.traverse(o=>{if(o.isMesh&&!o.userData.renderProxy)sources.push(o);});
 const stats={sourceMeshes:0,chunks:0,triangles:0};
 for(const mesh of sources){
  const chunks=spatialChunks(mesh);if(!chunks.length)continue;
  // Layers affect rendering only. Do not hide a source that supports collisions.
  mesh.layers.disable(0);mesh.userData.spatialSource=true;
  const parts=chunks.map(compactChunk);
  const batch=new BatchedMesh(parts.length,parts.reduce((n,p)=>n+p.attributes.position.count,0),parts.reduce((n,p)=>n+p.index.count,0),mesh.material);
  batch.name=mesh.name+' | Spatial batch';batch.userData={...mesh.userData,spatialSource:false,renderProxy:true};
  batch.castShadow=mesh.castShadow;batch.receiveShadow=mesh.receiveShadow;batch.renderOrder=mesh.renderOrder;
  batch.matrixAutoUpdate=false;batch.sortObjects=!!mesh.material.transparent;
  for(const geometry of parts){batch.addInstance(batch.addGeometry(geometry));geometry.dispose();}
  batch.geometry.userData={...mesh.geometry.userData};batch.computeBoundingBox();batch.computeBoundingSphere();
  mesh.add(batch);
  stats.sourceMeshes++;stats.chunks+=chunks.length;
  stats.triangles+=chunks.reduce((n,c)=>n+c.geometry.drawRange.count/3,0);
 }
 return stats;
}
