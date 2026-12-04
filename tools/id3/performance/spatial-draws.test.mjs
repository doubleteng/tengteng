import assert from 'node:assert/strict';
import * as T from '../../../teaching/id3/lib/three.module.min.js';
import {optimizeSpatialDraws} from '../../../teaching/id3/spatial-draws.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
const root=new T.Group(),raw=[];
// Interleaved attributes, including normalized integer normals, occur in the
// authored compressed models. Preserve offsets and stride across compacting.
for(let i=0;i<4200;i++){const x=i%70,z=Math.floor(i/70);for(const [dx,dz]of [[0,0],[0,.8],[.8,0]])raw.push(100,x+dx,0,z+dz,200);}
const shared=new T.InterleavedBuffer(new Float32Array(raw),5),g=new T.BufferGeometry();
g.setAttribute('position',new T.InterleavedBufferAttribute(shared,3,1));g.computeVertexNormals();
const source=new T.Mesh(g,new T.MeshStandardMaterial());source.userData={walkSurface:true,atlasPath:'Structure / Floor'};root.add(source);
const door=new T.Mesh(g.clone(),source.material);door.userData.walkDoor=true;root.add(door);
root.updateMatrixWorld(true);
const before=new WalkSurfaces([root]),stats=optimizeSpatialDraws(root);root.updateMatrixWorld(true);
assert.equal(stats.sourceMeshes,1);assert(door.layers.test(new T.Layers()));
const batch=source.children[0];assert(batch.isBatchedMesh);assert.equal(batch.material,source.material);assert.equal(source.layers.mask,0);
function triangles(geometry){const p=geometry.attributes.position,index=geometry.index,a=[];for(let i=0;i<(index?.count??p.count);i++){const n=index?index.getX(i):i;a.push([p.getX(n),p.getY(n),p.getZ(n)].join(','));}const t=[];for(let i=0;i<a.length;i+=3)t.push(a.slice(i,i+3).join('|'));return t.sort();}
assert.deepEqual(triangles(batch.geometry),triangles(g));
const after=new WalkSurfaces([root]);assert.equal(after.entries.length,before.entries.length,'render batches must not duplicate collision meshes');
assert.equal(after.floorAt(.15,.15,-.1,.1,true),0);
assert.equal(optimizeSpatialDraws(root).sourceMeshes,0,'partitioning is idempotent');
console.log('Interleaved triangle identity, door exclusion, collision provenance and repeated setup verified');
