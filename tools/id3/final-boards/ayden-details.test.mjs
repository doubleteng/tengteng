// Check the exported model, including moving parts and the retained entrance pulls.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const base=new URL('../../../teaching/id3/',import.meta.url);
const read=path=>readFileSync(new URL(path,base));
const packed=read('models/ayden-key.glb.gz');
const data=gunzipSync(packed);
const {nodes,scene,scenes,extras}=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
const digests=JSON.parse(readFileSync(new URL('./sources.json',import.meta.url)));
assert.equal(extras.sourceSHA256,digests['ayden-key']);
const hash=createHash('sha256').update(packed).digest('hex');
assert.equal(JSON.parse(gunzipSync(read('models/floors/ayden-key.json.gz'))).sourceSHA256,hash);
assert.equal(gunzipSync(read('models/ayden-key.light.gz')).subarray(28,60).toString('hex'),hash);
const roots=new Set(scenes[scene??0].nodes);
const operable=nodes.filter(n=>n.children && n.extras?.walkDoor?.group);
const groups=new Set(operable.map(n=>n.extras.walkDoor.group));
const fitted=operable.filter(n=>n.children.some(i=>nodes[i].name.includes('Door hardware')));
assert.equal(groups.size,45);
assert.equal(fitted.length,54);
assert.deepEqual(new Set(fitted.map(n=>n.extras.walkDoor.group)),groups);
for(const [i,n] of nodes.entries()){
 const role=n.extras?.detailRole;
 if(role==='Door hardware'){
  assert(!roots.has(i));
  assert.equal(fitted.filter(leaf=>leaf.children.includes(i)).length,1);
 }else if(role)assert(roots.has(i),'Fixed detail should stay in place: '+n.name);
}
const details=role=>nodes.filter(n=>n.extras?.detailRole===role);
const count=meshes=>meshes.reduce((sum,n)=>sum+n.extras.componentCount,0);
assert.equal(count(details('Door frames').filter(n=>n.name.includes('Graphite')&&!n.name.includes('Lift'))),54);
const pendants=details('Feature lighting').filter(n=>n.extras.opalDiffuser);
assert.equal(pendants.length,8);
assert.equal(count(pendants),51);
for(const area of ['East stair','West stair','Market stair','North frontage','Northwest ramp','Northwest plaza','South plaza'])
 assert(details('Handrails').some(n=>n.name.includes('/ '+area+' /')),area);
const film=JSON.parse(read('film/ayden-kerrytown-open-exchange.json'));
assert.equal(film.project,'ayden-key');
assert.equal(film.shots.length,20);
assert.equal(film.shots.reduce((sum,s)=>sum+s.seconds,0),120);
for(const shot of film.shots){
 assert.deepEqual(shot.keys.map(k=>k.at),[0,.5,1]);
 for(const {eye,target,fov} of shot.keys)assert([...eye,...target,fov].every(Number.isFinite));
}
