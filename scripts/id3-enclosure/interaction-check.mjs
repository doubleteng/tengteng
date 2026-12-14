// Node 24+, no browser or GPU needed. Exercise the actual installed shapes,
// picker, camera tween, and wheel handler on both kinds of façade.
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import * as T from '../../teaching/id3/lib/three.module.min.js';
import {StudyViewport} from '../../teaching/id3/morphology/enclosure/handbook/study-viewport.js';
import {SoftwareRenderer} from '../../teaching/id3/morphology/enclosure/handbook/software-renderer.js';
import {readFittings} from '../../teaching/id3/morphology/enclosure/handbook/fitted-interfaces.js';
import {profileIndices} from '../../teaching/id3/morphology/enclosure/handbook/profile-lines.js';

const handbook=new URL('../../teaching/id3/morphology/enclosure/handbook/',import.meta.url);
const box=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
const sides=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
const edges=profileIndices(box,sides.flatMap(([a,b,c,d])=>[a,b,c,a,c,d]));
assert.equal(edges.length,24);
for(let i=0;i<edges.length;i+=2)
  assert.equal(box[edges[i]].filter((x,d)=>x!==box[edges[i+1]][d]).length,1,'face diagonal');

const pending=new Map();
let clock=0,next=0;
globalThis.performance={now:()=>clock};
globalThis.matchMedia=()=>({matches:false});
globalThis.requestAnimationFrame=f=>{pending.set(++next,f);return next;};
globalThis.cancelAnimationFrame=i=>pending.delete(i);
function runFrame(delta){
  clock+=delta;
  const jobs=[...pending.values()];pending.clear();
  for(const f of jobs)f(clock);
}
function finish(vp){
  assert(vp.flight);
  const end=vp.destination.position.clone();
  runFrame(24);
  assert(vp.flight&&vp.departure,'stage changed without an intermediate frame');
  let intermediate=0,last=0;
  for(let i=0;vp.flight&&i<64;i++){
    runFrame(25);assert(vp.mix>=last);last=vp.mix;
    if(vp.mix>0&&vp.mix<1)intermediate++;
  }
  assert(intermediate>=6,'missing gradual context transition');
  assert.equal(vp.flight,0);runFrame(16);
  assert(vp.meshes.visible&&!vp.departure);
  assert(vp.camera.position.distanceTo(end)<1e-6);
  assert(!vp.meshes.children.some(o=>o.userData.accent));
}
function context(vp){
  assert.equal(vp.byId.size,vp.building.parts.length);
  assert.equal(vp.rows.length,vp.byId.size,'duplicated panel');
  assert(vp.rows.some(r=>r.context)&&vp.rows.some(r=>!r.context));
  assert(vp.meshes.children.some(o=>o.isLineSegments&&o.userData.context));
}
function wheel(vp){
  const stage=vp.stage,selection=vp.selection.unit,start=vp.scale(),wall=vp.wall,wide=vp.wide;
  for(const sign of [1,-1]){
    let consumed=false;
    const e={deltaY:sign*90,preventDefault(){consumed=true;},stopImmediatePropagation(){}};
    for(let i=0;i<5;i++){vp.wheel(e);runFrame(16);}
    assert(consumed);
    for(let i=0;i<40&&pending.size;i++)runFrame(24);
    assert.equal(vp.stage,stage,'scroll changed step');
    assert.equal(vp.selection.unit,selection);assert.equal(vp.wall,wall);assert.equal(vp.wide,wide);
    assert(!vp.flight&&!vp.dolly);
    if(sign>0)assert(vp.scale()>start,'scroll out did not zoom');
    else assert(Math.abs(1-vp.scale()/start)<1e-5,'reversing the wheel moved the camera');
  }
}
async function check(key){
  const [slug,variant]=key.split('_');
  const [c,z,s,r]=await Promise.all(['cases','zones','studies','installed'].map(async folder=>
    (await import(new URL(folder+'/'+(folder==='installed'?key:slug)+'.js',handbook))).default));
  const vp=Object.create(StudyViewport.prototype);
  vp.scene=new T.Scene();vp.meshes=new T.Group();vp.scene.add(vp.meshes);
  vp.renderer=Object.create(SoftwareRenderer.prototype);
  vp.host={clientWidth:1150,clientHeight:650};
  vp.camera=new T.PerspectiveCamera(39,1,.005,5000);
  vp.controls={target:new T.Vector3(),update:()=>vp.camera.lookAt(vp.controls.target)};
  vp.layerOff=new Set();
  vp.paint=()=>{assert(vp.camera.position.toArray().every(Number.isFinite));};
  vp.events={zone:()=>vp.setStage(2),joint:()=>vp.setStage(3),
    panel:u=>{vp.activate(u.family,u.id);vp.setStage(4);},
    back:()=>assert.fail("wheel attempted to navigate")};
  vp.open({...c,...c.variants?.find(v=>v.id===variant)},{...z,...z.variants?.[variant]},
    {...s,...s.variants?.[variant]},await readFittings(r));
  vp.setStage(0);runFrame(10);wheel(vp);
  assert(vp.ground.visible&&vp.ground.parent===vp.scene);
  assert(vp.building.frame.some(p=>Math.abs(p.bb.hi[1])<.001));
  assert(vp.ground.userData.site.grade<0);
  vp.showGround(false);assert(!vp.ground.visible);
  vp.setStage(1);finish(vp);assert(!vp.ground.visible);vp.showGround(true);
  runFrame(10);wheel(vp);
  const main=vp.selection.unit.pieces.find(p=>['panel','finish'].includes(p.layer))||vp.selection.unit.pieces[0];
  const other=vp.building.parts.find(p=>p.scope==='enclosure'&&/glass|cladding|panel|screen|window/i.test(p.name))||
    vp.building.parts.find(p=>p.scope==='enclosure');
  for(const seed of [main,other].filter(Boolean)){
    const color=seed.color;
    vp.select(seed.id);
    assert.equal(vp.stage,2);
    assert(vp.departure.children.some(o=>o.isLineSegments&&o.userData.accent));
    finish(vp);context(vp);wheel(vp);
    assert(!vp.byId.get(seed.id).context);
    const target=vp.selection.surface?vp.selection.family.modules.at(-1).pieces[0]:seed;
    vp.select(target.id);
    assert.equal(vp.stage,3);
    assert(vp.selection.unit.pieces.includes(target));
    finish(vp);context(vp);wheel(vp);
    assert.equal(vp.byId.get(target.id).owner,vp.selection.unit);
    const face=vp.meshes.children.find(o=>o.isMesh&&o.userData.hits?.includes(target.id));
    assert.equal(face.material.color.getHex(),new T.Color(target.color).getHex());
    vp.select(target.id);
    assert.equal(vp.stage,4);
    finish(vp);context(vp);wheel(vp);
    assert(vp.rows.some(r=>r.owner===vp.selection.unit));
    const panel=vp.currentPose();
    vp.setStage(5);finish(vp);wheel(vp);
    vp.attachmentScale(true);
    for(let i=0;i<64&&pending.size;i++)runFrame(25);
    wheel(vp);
    assert(vp.building.frame.every(p=>vp.byId.has(p.id)));
    assert.equal(seed.color,color);
    vp.setStage(4,panel);finish(vp);
    assert(vp.camera.position.distanceTo(panel.position)<1e-6);
    for(const stage of [2,1]){vp.setStage(stage);finish(vp);assert.equal(vp.stage,stage);}
  }
  vp.camera=new T.OrthographicCamera(-1,1,1,-1,.005,5000);
  vp.ready=false;vp.setStage(2);runFrame(16);wheel(vp);
  vp.setStage(3);finish(vp);wheel(vp);
  assert(!pending.size);
  console.log(key,'ok');
}
const keys=process.argv.slice(2);
for(const key of keys.length?keys:readdirSync(new URL('installed/',handbook)).filter(k=>k.endsWith('.js')).map(k=>k.slice(0,-3)))await check(key);
