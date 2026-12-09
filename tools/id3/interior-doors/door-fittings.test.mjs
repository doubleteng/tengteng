import assert from 'node:assert/strict';
import * as T from '../../../teaching/id3/lib/three.module.min.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {completeDoorDetails} from '../../../teaching/id3/door-fittings.js';

const root=new T.Group();
root.position.set(-44,2,37);root.rotation.y=.63;
for(const sign of [1,-1]){
 const group=new T.Group();group.userData.walkDoor={group:'paired',hinge:[0,0,0],angle:sign*90};
 group.position.x=sign>0?0:2.01;
 group.rotation.y=sign>0?0:Math.PI;
 const face=new T.Mesh(new T.BoxGeometry(1,2.12,.045),new T.MeshStandardMaterial());
 face.position.set(.5,1.06,0);face.name='Door leaf';face.userData.layer='Interior / Doors';
 group.add(face);root.add(group);
}
const d=new WalkDoors(root),record=d.entries[0];
assert.equal(d.entries.length,1);
const result=completeDoorDetails(root,d);
assert.equal(result.addedFrameMembers,4,'Two perimeter jambs and one split header, no post at meeting stiles');
assert.equal(result.addedHandles,2);
assert.equal(completeDoorDetails(root,d),result,'Repeated loads cannot duplicate detail');
root.updateWorldMatrix(true,true);
const frames=[],handles=[];
root.traverse(m=>{if(m.name==='Fixed doorway casing')frames.push(m);if(m.name==='Door lever and rose')handles.push(m);});
function center(m){return m.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(m.matrixWorld);}
const start=handles.map(center),frameStart=frames.map(center);
record.pose(1);root.updateWorldMatrix(true,true);
handles.forEach((h,i)=>assert(center(h).distanceTo(start[i])>1,'Hardware follows each moving hinge'));
frames.forEach((f,i)=>assert(center(f).distanceTo(frameStart[i])<1e-8,'The casing remains in the wall'));
record.pose(0);root.updateWorldMatrix(true,true);
handles.forEach((h,i)=>assert(center(h).distanceTo(start[i])<1e-8));
