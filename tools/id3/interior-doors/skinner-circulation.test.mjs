// Walk both switchbacks through the half-landings with the actual visitor radius.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Vector3,MeshStandardMaterial} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {Walker} from '../../../teaching/id3/walk-mode.js';
import {createFloorFinishes} from '../../../teaching/id3/floor-finishes.js';

const load=file=>gunzipSync(readFileSync(new URL('../../../teaching/id3/models/'+file,import.meta.url)));
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});
const b=load('james-skinner.glb.gz');
const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');
scene.add(createFloorFinishes(JSON.parse(load('floors/james-skinner.json.gz')),new MeshStandardMaterial()));
const surfaces=new WalkSurfaces([scene],{doors:new WalkDoors(scene)});
const world=([x,y,z])=>new Vector3((x-2842.627)*.0254,z*.0254,(2242.875-y)*.0254);
function walk(points){
  const from=world(points[0]);
  const start=surfaces.floorAt(from.x,from.z,from.y-.08,from.y+.08,true);
  assert.notEqual(start,null);
  from.y=start;
  const visitor=new Walker(surfaces,from,new Vector3(0,0,1));
  for(const waypoint of points.slice(1)){
    const goal=world(waypoint),step=goal.clone().sub(visitor.feet);
    step.y=0;
    const count=Math.ceil(step.length()/.032);
    step.divideScalar(count);
    for(let i=0;i<count;i++){
      assert(visitor.stepAcross(step.x,step.z)&&visitor.grounded,'Blocked on the way to '+waypoint);
    }
    assert(visitor.feet.distanceTo(goal)<.035,'Missed landing '+waypoint);
  }
}
function both(path){walk(path);walk(path.slice().reverse());}
for(const [low,mid,high] of [[-150.067,-54.567,43.433],[43.433,141.433,235.433],[235.433,278.792,376.792]]){
  const route=[[686.8,low>200?1310:1264,low],[686.8,1440,mid],[634.1,1440,mid],[634.1,1244,high]];
  both(route);
  both(route.map(([x,y,z])=>[y-843.5,1299-x,z]));
}
both([[-47,320,12],[-47,744,43.433],[-47,1144,43.433],[-47,1580,12]]);
