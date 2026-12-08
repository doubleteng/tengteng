import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,Mesh,PlaneGeometry,PerspectiveCamera,Vector3} from '../../../teaching/id3/lib/three.module.min.js';
import {CameraClearance} from '../../../teaching/id3/camera-clearance.js';
import {createIndoorProbe,renderWithDaylight} from '../../../teaching/id3/interior-daylight.js';

test('Compare the camera with actual floor and roof triangles in world coordinates',()=>{
 const root=new Group();
 root.position.set(25,3,-8);
 function plane(layer,x,y,width,finish=false){
  const mesh=new Mesh(new PlaneGeometry(width,8));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,0);
  mesh.userData={layer,floorFinish:finish};root.add(mesh);
  return mesh;
 }
 plane('Interior / Wood flooring',0,0,12,true);
 plane('Interior / Wood flooring',-3,3,4,true);
 plane('Structure / Braced timber frames and roof members',-3,7,4);
 plane('Enclosure / Skylight',3,6,4).rotation.x+=.25;
 plane('Structure / Market canopy / Roof deck',0,8,20);
 plane('Enclosure / Roof',0,8,2).userData.initialHidden=true;
 for(const index of [undefined,new CameraClearance([root])]){
  const probe=createIndoorProbe(root,index);
  const inside=(x,y,z=0)=>probe(new Vector3(x,y,z).add(root.position));
  assert(!inside(-8,1.6),'covered exterior');
  assert(inside(-3,1.6),'first indoor frame');
  assert(inside(-3,4.6),'upper level');
  assert(!inside(-3,7.4),'above the roof');
  assert(!inside(-3,-1),'below the building');
  assert(!inside(0,1.6),'open court inside project bounds');
  assert(inside(3,5.9,-2),'high side of sloped skylight');
  assert(!inside(3,5.9,2),'low side of sloped skylight');
  assert(!inside(3,1.6,5),'outside the footprint');
 }
});

test('Daylight changes on the threshold frame and returns to the live user settings',()=>{
 const camera=new PerspectiveCamera(),sun={visible:true,intensity:4},sky={intensity:2};
 const frame=()=>renderWithDaylight(p=>p.x>=0,camera,sun,sky,()=>[sun.intensity,sky.intensity]);
 camera.position.x=-.001;assert.deepEqual(frame(),[4,2]);
 camera.position.x=.001;
 for(let i=0;i<5;i++)assert.deepEqual(frame(),[6,3]);
 assert.equal(sun.intensity,4);assert.equal(sky.intensity,2);
 sky.intensity=.5;sun.intensity=1;
 assert.deepEqual(frame(),[1.5,.75]);
 assert.throws(()=>renderWithDaylight(()=>true,camera,sun,sky,()=>{throw Error('test');}));
 assert.equal(sun.intensity,1);assert.equal(sky.intensity,.5);
 sun.visible=false;assert.deepEqual(frame(),[1,.5]);
 sun.visible=true;camera.position.x=-.001;assert.deepEqual(frame(),[1,.5]);
});
