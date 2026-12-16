import assert from 'node:assert/strict';
import {Plane,Vector3} from '../../teaching/id3/lib/three.module.min.js';
import {shafts} from '../../teaching/id3/morphology/energy/transport.js';

// The second segment exits through the cut. The third re-enters at an
// otherwise visible point but its source is gone. Another path starts outside.
const q=new Plane(new Vector3(-1,0,0),-9),planes=[q];
const xyz=[-2,1,0,-1,0,0, -1,0,0,2,0,0, 2,0,0,-1,2,0, -1,3,1,2,0,1, 2,0,1,-1,2,1];
const m=shafts(xyz,new Float32Array(xyz.length).fill(1),Array(10).fill(.03),[[0,3,-1,0,0],[3,5,2,0,1]],planes);
assert.equal(m.material.clippingPlanes,planes);
assert.ok(m.material.clipping&&m.material.depthTest);
assert.equal(m.userData.slice(),0);assert.ok(m.instanceColor);
q.constant=0;assert.equal(m.userData.slice(),2);
q.negate();assert.equal(m.userData.slice(),2);
q.constant=4;assert.equal(m.userData.slice(),5);
q.constant=-9;assert.equal(m.userData.slice(),0);
m.material.dispose();m.geometry.dispose();m.dispose();
