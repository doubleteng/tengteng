import assert from 'node:assert/strict';
import * as T from '../../../teaching/id3/lib/three.module.min.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {Walker} from '../../../teaching/id3/walk-mode.js';

const root=new T.Group();
function slope(x1,x2,z1,z2){
 const p=[x1,3+z1,z1,x2,3+z1,z1,x2,3+z2,z2,x1,3+z2,z2];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setIndex([0,2,1,0,3,2]);
 const m=new T.Mesh(g,new T.MeshBasicMaterial());m.userData.walkSurface=true;root.add(m);
}
// A narrow pitched panel has two triangles. A falling visitor must not land
// early on the uphill edge of the neighboring triangle and float above it.
slope(-1,1,-.325,.325);
const surfaces=new WalkSurfaces([root]);
for(const z of [-.108,.108]){
 const walker=new Walker(surfaces,new T.Vector3(0,3+z+.4,z),new T.Vector3(0,0,-1));
 walker.grounded=false;
 for(let i=0;i<90&&!walker.grounded;i++)walker.step(1/60,new Set());
 assert(walker.grounded);assert(Math.abs(walker.feet.y-(3+z))<.001,'pitched-panel landing floats above the actual surface');
}
// Just beyond an uphill edge, the foot disk may touch that edge; an extended
// support plane must not invent a higher ledge inside a doorway's lintel.
const edge=surfaces.rimFloorAt(0,.40,3,3.6,.22);
assert(edge!==null&&edge<=3.325001,'threshold extrapolation exceeds the physical edge');
assert.equal(surfaces.rimFloorAt(0,.60,3,3.8,.22),null,'the real opening must remain unsupported');
console.log('Pitched-panel landing, bounded threshold support and actual gaps verified');
