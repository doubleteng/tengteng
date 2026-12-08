// Keep the four Kerrytown Open Exchange decks, the café connection and the double-height hall distinct.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {MeshStandardMaterial} from '../../../teaching/id3/lib/three.module.min.js';
import {createFloorFinishes} from '../../../teaching/id3/floor-finishes.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';

const base=new URL('../../../teaching/id3/models/',import.meta.url);
const finish=JSON.parse(gunzipSync(readFileSync(new URL('floors/ayden-key.json.gz',base))));
assert.equal(finish.finish,undefined,'Use the textured oak material');
assert.equal(finish.finishThickness,.012);
assert.equal(finish.levels.length,4);
const floor=createFloorFinishes(finish,new MeshStandardMaterial());
const surface=new WalkSurfaces([floor]);
const {origin,u,v}=finish.uvFrame;
assert(Math.abs(u[0]*v[0]+u[1]*v[1])<1e-6);
const at=(x,y)=>origin.map((a,i)=>a+.0254*(x*u[i]+y*v[i]));
function check(i,x,y,hasFloor){
 const h=finish.levels[i].elevation;
 const found=surface.floorAt(...at(x,y),h-.002,h+.002,true);
 if(hasFloor)assert(found!==null && Math.abs(found-h)<.0001,'Missing oak at '+[i,x,y]);
 else assert.equal(found,null,'Unexpected floor at '+[i,x,y]);
}
for(const [i,level] of finish.levels.entries()){
 const datum=[-14,0,12+10/12,26+10/12][i];
 assert(Math.abs(level.elevation-.012-2.4384-datum*.3048)<.001);
 const {position,uv,normal}=floor.children[i].geometry.attributes;
 for(let j=0;j<position.count;++j){
  assert(normal.getY(j)>.99);
  const x=position.getX(j)-origin[0],z=position.getZ(j)-origin[1];
  assert(Math.abs(uv.getX(j)*2.88-x*u[0]-z*u[1])<.00001);
  assert(Math.abs(uv.getY(j)*2.88-x*v[0]-z*v[1])<.00001);
 }
}
check(0,320,510,true);
check(1,360,430,true);
check(1,711,884,true); // Flush return under the lobby
check(1,938,904,true);
check(1,1110,904,true);
check(1,881,-555,false); // Outside stair
check(1,350,-150,false); // Covered market paving
for(const i of [1,2,3]){
 check(i,68,573,false);
 check(i,652,162,false);
 check(i,65,90,false);
}
for(const i of [2,3])check(i,360,375,false);
check(2,370,1025,true);
check(2,373,-322,true);
check(3,-150,-346,true);
check(3,562,490,true);
check(3,846,-287,true);
