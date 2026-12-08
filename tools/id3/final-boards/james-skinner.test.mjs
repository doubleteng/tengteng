// Compare the exhibition geometry with the measured Skinner schedule.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const root=new URL('../../../teaching/id3/models/',import.meta.url);
const unpack=name=>gunzipSync(readFileSync(new URL(name,root)));
const bytes=unpack('james-skinner.glb.gz');
const {nodes,scenes}=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
const fixed=new Set(scenes[0].nodes);
const count=items=>items.reduce((s,n)=>s+n.extras.componentCount,0);
const parts=role=>nodes.filter(n=>n.extras?.detailRole===role);
const leaves=nodes.filter(n=>n.extras?.walkDoor?.group);
assert.equal(leaves.length,75);
assert.equal(new Set(leaves.map(n=>n.extras.walkDoor.group)).size,52);
for(const leaf of leaves){
  assert(leaf.children.some(i=>nodes[i].extras.detailRole==='Door hardware'));
  assert(leaf.children.some(i=>nodes[i].extras.detailRole==='Operable panels'));
  for(const child of leaf.children)assert(!fixed.has(child));
}
for(const frame of parts('Door frames'))assert(fixed.has(nodes.indexOf(frame)));
assert.equal(count(parts('Door hardware')),136);
assert.equal(count(parts('PV module')),997);
for(const [room,lights,fins] of [
  ['North event hall',15,18],['Atrium',13,10],['South double-height room',6,7],
  ['Entrance gallery',8,6],['Upper gallery',6,5],['Event balcony',5,6],['Public meeting room',4,5]
]){
  const atRoom=n=>n.name.includes(' / '+room+' | ');
  assert.equal(count(parts('Pendant lighting').filter(n=>atRoom(n)&&n.extras.opalDiffuser)),lights,room);
  assert.equal(count(parts('Acoustic baffles').filter(n=>atRoom(n)&&n.name.includes('| Felt |'))),fins,room);
}
for(const area of ['North stair','South stair','West entrance ramp']){
  assert(parts('Handrails').some(n=>n.name.includes(area+' | Oak | handrails')),area);
}
const {finishThickness,levels}=JSON.parse(unpack('floors/james-skinner.json.gz'));
assert.equal(finishThickness,.012);
assert.equal(levels.length,4);
function oak(level,x,y){
  // Rhino inches to registered Three.js coordinates.
  const px=(x-2842.627)*.0254,pz=(2242.875-y)*.0254,p=levels[level].positions;
  const side=([ax,,az],[bx,,bz])=>(bx-ax)*(pz-az)-(bz-az)*(px-ax);
  for(let i=0;i<p.length;i+=3){
    const a=p[i],b=p[i+1],c=p[i+2];
    if(Math.max(side(a,b),side(b,c),side(c,a))<1e-8)return true;
  }
  return false;
}
for(let i=0;i<4;i++)assert(oak(i,165,1267),'public floor '+i);
for(let i=2;i<4;i++)assert(!oak(i,224,1520),'atrium void');
for(let i=1;i<4;i++){
  assert(!oak(i,540,613),'south flight');
  assert(!oak(i,684,1370),'north flight');
}
assert(!oak(1,48,814),'west portico');
assert(!oak(2,464,996),'east terrace');
assert(!oak(3,148,76),'south terrace');
