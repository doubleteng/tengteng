// Node 24+, no browser or GPU needed. Exercise the actual installed shapes,
// picker, camera tween, and wheel handler on both kinds of façade.
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import * as T from '../../teaching/id3/lib/three.module.min.js';
import {StudyViewport} from '../../teaching/id3/morphology/enclosure/handbook/study-viewport.js';
import {SoftwareRenderer} from '../../teaching/id3/morphology/enclosure/handbook/software-renderer.js';
import {panelAt,panelIndex} from '../../teaching/id3/morphology/enclosure/handbook/panel-index.js';
import {readFittings} from '../../teaching/id3/morphology/enclosure/handbook/fitted-interfaces.js';
import {profileIndices} from '../../teaching/id3/morphology/enclosure/handbook/profile-lines.js';

const handbook=new URL('../../teaching/id3/morphology/enclosure/handbook/',import.meta.url);
const box=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
const sides=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
const edges=profileIndices(box,sides.flatMap(([a,b,c,d])=>[a,b,c,a,c,d]));
assert.equal(edges.length,24);
for(let i=0;i<edges.length;i+=2)
  assert.equal(box[edges[i]].filter((x,d)=>x!==box[edges[i+1]][d]).length,1,'face diagonal');

// One long diagonal meets two short diagonals at a nearly collapsed
// boolean cut. The shared edge vanishes only when both faces are flat.
const splitPlane=[...box.slice(0,4),[.5,.5+1e-10,1e-10],[1e-10,0,0]];
const cut=[0,1,2,0,2,4,5,4,3,4,2,3];
assert.equal(profileIndices(splitPlane,cut).length,8,'cut left a mark across a flat face');
const folded=splitPlane.map(p=>p.slice());folded[3][2]=1;
assert.equal(profileIndices(folded,cut).length,12,'actual folded edge was removed');

// At an oblique angle a hidden profile can fall within the usual
// line-depth bias. Keep the exposed seam, suppress the rear line.
function glassTest(){
  const r=Object.create(SoftwareRenderer.prototype);
  r.projection=new T.Matrix4();r.viewDir=new T.Vector3();
  r.domElement={};r.ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,200);
  cam.position.z=4;
  const glass=new T.Mesh(new T.PlaneGeometry(2.5,2.5),new T.MeshBasicMaterial({transparent:true,opacity:.52}));
  glass.rotation.y=.28;scene.add(glass);
  const lines=[];
  for(const [y,z] of [[.45,0],[0,-.001],[-.45,-.2]]){
    const a=new T.Vector3(-.7,y,z),b=new T.Vector3(.7,y,z);
    lines.push(a.applyEuler(glass.rotation),b.applyEuler(glass.rotation));
  }
  const edges=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial());
  edges.userData.blocks=new Float32Array([lines.length*3,0,0,0,1]);
  scene.add(edges);
  for(const moving of [true,false]){
    r.moving=moving;r.setSize(190,132);r.render(scene,cam);
    const bright=r.edgeMask.subarray(0,r.w*Math.floor(r.h*.4));
    const hidden=r.edgeMask.subarray(r.w*Math.ceil(r.h*.4));
    assert(bright.filter(Boolean).length>r.w*.5,'missing visible seam');
    assert(!hidden.some(Boolean),'profile visible through a pane');
  }
  for(const o of [glass,edges]){o.geometry.dispose();o.material.dispose();}
  r.dispose();
}
glassTest();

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
  let intermediate=0;
  for(let i=0;vp.flight&&i<64;i++){
    runFrame(25);
    if(vp.departure){
      assert.notEqual(vp.departure.visible,vp.meshes.visible,'two states visible at once');
      if(vp.camera.position.distanceTo(end)>1e-6)intermediate++;
    }
  }
  assert(intermediate>=6,'missing camera travel');
  assert.equal(vp.flight,0);runFrame(16);
  assert(vp.meshes.visible&&!vp.departure&&!vp.travellingWall);
  assert(vp.camera.position.distanceTo(end)<1e-6);
  assert(!vp.meshes.children.some(o=>o.userData.accent));
}
// Traverse all twelve directed edges of the four-button navigation.
// The outgoing building must stay solid until the panel is in frame.
function mainViews(vp){
  vp.setStage(0);finish(vp);
  for(const stage of [1,3,5,0,3,1,5,3,0,5,1,0]){
    const start=vp.capturePose(),from=vp.stage;
    vp.setStage(stage);
    assert(vp.departure&&vp.flight&&vp.camera.position.distanceTo(start.position)<1e-7);
    const end=vp.destination.position.clone(),distance=start.position.distanceTo(end);
    assert(distance>1e-4,'no camera travel '+from+' to '+stage);
    if(from<3&&stage<3){
      const dir=start.position.clone().sub(start.target);
      assert(dir.angleTo(end.clone().sub(vp.destination.target))>.13,'missing turn toward the wall');
    }
    let moving=0;
    for(let i=0;i<72&&vp.flight;i++){
      runFrame(25);
      if(vp.camera.position.distanceTo(start.position)>distance*.05&&vp.camera.position.distanceTo(end)>distance*.05)moving++;
      if(vp.departure){
        assert.notEqual(vp.meshes.visible,vp.departure.visible);
        if(from<=1&&stage>=3){
          assert(vp.departure.visible,'installed wall disappeared during approach');
          if(from===0&&i===20)assert(vp.travellingWall?.visible);
        }
        if(from>=3&&stage<=1)assert(vp.meshes.visible,'missing wall on retreat');
      }
      assert.equal(vp.stage,stage);
    }
    assert(moving>=14,'a main view changed abruptly');
    assert(!vp.departure&&!vp.flight&&vp.camera.position.distanceTo(end)<1e-7);
    runFrame(16);
  }
  // Interrupt a camera move and immediately start another. Reversing should
  // start from the current frame, without going to the former destination.
  for(const [stage,frames] of [[1,3],[3,15],[5,4],[0,7]]){
    const p=vp.camera.position.clone();vp.setStage(stage);
    assert(p.distanceTo(vp.camera.position)<1e-7);
    for(let i=0;i<frames;i++)runFrame(50);
  }
  for(let i=0;i<36&&vp.flight;i++)runFrame(50);
  assert.equal(vp.stage,0);assert(!vp.departure&&!vp.flight);
  // An explicit zoom must still approach the panel when the OS
  // disables decorative transitions. Never replace it with a fade.
  vp.reduced=()=>true;
  vp.setStage(1);
  for(let i=0;i<20;i++)runFrame(35);
  vp.setStage(3);
  verifyApproach(vp,true);delete vp.reduced;
}
function verifyApproach(vp,short=false){
  const center=vp.panelCenter(),start=vp.camera.position.clone();
  const ray=start.clone().sub(center).normalize(),end=vp.destination.position.clone();
  const perspective=vp.camera.isPerspectiveCamera;
  let distance=vp.scale(),moved=0;
  const source=vp.departure;
  assert(center.distanceTo(vp.destination.target)<1e-6,'camera missed the selected panel');
  for(let i=0;i<75&&vp.flight;i++){
    runFrame(25);
    const scale=vp.scale();
    assert(scale<=distance+1e-6,'zoom reversed direction');
    if(scale<distance-1e-6)moved++;
    distance=scale;
    if(vp.flight){
      assert(vp.departure===source&&source.visible&&!vp.meshes.visible,'switched wall before arrival');
      if(perspective&&!short){
        const view=vp.camera.position.clone().sub(center).normalize();
        assert(view.dot(ray)>.9999999,'dolly left the original line of sight');
      }
    }
  }
  assert(!vp.flight&&moved>=(short?12:25),'missing zoom');
  assert(!vp.departure&&vp.meshes.visible&&vp.camera.position.distanceTo(end)<1e-7);
  vp.camera.updateMatrixWorld();
  const q=center.clone().project(vp.camera);
  assert(Math.hypot(q.x,q.y)<1e-5,'panel is off-centre');
  runFrame(16);
}
function context(vp){
  assert.equal(vp.rows.filter(r=>r.p.id>=0).length,vp.building.parts.length);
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
    assert(vp.selection.unit===selection);assert.equal(vp.wall,wall);assert.equal(vp.wide,wide);
    assert(!vp.flight&&!vp.dolly);
    if(sign>0)assert(vp.scale()>start,'scroll out did not zoom');
    else assert(Math.abs(1-vp.scale()/start)<1e-5,'reversing the wheel moved the camera');
  }
}
function checkMotion(vp){
  const s=vp.selection,z=s.model.zone,n=new T.Vector3(...(s.basis?.[2]||[z.outward[0],0,z.outward[1]])).normalize();
  const order=vp.rows.filter(r=>!r.context).sort((a,b)=>a.plane-b.plane);
  let last=0;
  for(const r of order){
    const v=new T.Vector3(...r.delta),d=v.dot(n);
    assert(Number.isFinite(r.plane)&&d>=last-1e-7,'wrong depth order');
    assert(v.addScaledVector(n,-d).length()<1e-7,'lateral movement');
    last=d;
  }
  // Compare the installed faces independently of the animation ranks.
  // The left and right sides can have different cuts at their ends.
  for(let i=0;i<order.length;i++){
    const a=order[i],x=a.localBox;
    const jamb=r=>/mullion|jamb chamber|split.jamb|window post/i.test(r.p.name)&&
      !/plate|clip|seat|screw|fixing|gasket|anchor|seal|bolt|blade|support at/i.test(r.p.name);
    for(let j=0;j<i;j++){
      const b=order[j],y=b.localBox;
      const tolerance=jamb(a)&&jamb(b)?.001:.0001;
      const da=Math.hypot(...a.delta),db=Math.hypot(...b.delta);
      if(Math.abs(x.lo[2]-y.lo[2])<tolerance&&Math.abs(x.hi[2]-y.hi[2])<tolerance)
        assert(Math.abs(da-db)<1e-7,'same depth, unequal motion '+a.p.name+' / '+b.p.name);
      if(x.hi[2]<=y.lo[2]+1e-7)assert(da<=db+1e-7,'back overtakes front');
      if(y.hi[2]<=x.lo[2]+1e-7)assert(db<=da+1e-7,'front trails back');
    }
  }
  const required={
    'Riveted composite rainscreen sheet':[/Outer rock-wool/,/Inner rock-wool/],
    'Folded studio rainscreen cassette':[/Air and water barrier/,/Mineral wool/,/gypsum sheathing/i]
  };
  if(!s.surface)for(const re of required[s.family.label]||[])
    assert(order.some(r=>re.test(r.p.name)),'missing wall layer '+re);
  const lines=vp.meshes.children.find(o=>o.userData.guides);
  if(s.family.label==='Riveted composite rainscreen sheet')assert(lines?.userData.guides.length>=6);
  if(lines){
    const amount=vp.explosion;
    for(const t of [0,.5,1,amount]){
      vp.setExplosion(t);
      assert.equal(lines.visible,t>0);
      const {array}=lines.geometry.attributes.position;
      const count=lines.geometry.drawRange.count;
      assert(count%2===0&&array.slice(0,3*count).every(Number.isFinite));
      if(s.family.label==='Riveted composite rainscreen sheet'&&t>0)
        assert(count>=lines.userData.guides.length*4,'missing rivet guides');
    }
  }
}
function samePanel(vp,unit,panel){
  assert(vp.selection.unit===unit,'active unit changed');
  const mounted=vp.rows.filter(r=>r.owner);
  assert.equal(mounted.length,panel.length);
  for(const r of panel){
    const match=vp.byId.get(r.p.id);
    assert(match?.owner===unit&&match.p===r.p&&match.clipped===r.clipped&&match.base===r.base,'lost panel geometry');
    assert.deepEqual(match.delta,mounted[0].delta,'panel came apart at the connection');
  }
  assert(vp.rows.some(r=>r.receiver&&r.p.frame),'missing part of the frame');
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
  vp.events={joint:()=>vp.setStage(3),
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
  const main=vp.selection.unit,lookup=panelIndex(vp.building);
  // Every registered child member must open the same parent, even for
  // a folded return, small patterned infill, or individual glazing spacer.
  for(const unit of vp.detail.panels)for(const p of unit.pieces)
    assert(vp.detail.match(p)?.unit===unit, key+' wrong unit for '+p.uid);
  for(const panel of lookup.panels)for(const p of panel.body)
    assert(panelAt(vp.building,p)===panel,key+' wrong parent for '+p.uid);
  const testFace={'90-100':'Folded metal strip','calgary-library':'Vision Solarban 72 outer lite',
    'south-mountain':'Folded copper return','arizona-hsib':'Twisting louver',
    'm9-c':'Folding leaf','tortosa':'GRC jamb return','mjostarnet':'Inset window · glass'};
  const other=lookup.panels.find(g=>g.body.length>1&&g.body.some(p=>p.name===testFace[slug]))||
    lookup.panels.find(g=>g.body.some(p=>p.name.endsWith(' · glass'))&&g.trim.length>0)||lookup.panels[0];
  const support=vp.building.frame.find(p=>p.scope==='structure');
  vp.select(support.id);assert.equal(vp.stage,1);
  for(const seed of [main.pieces.at(-1),other.body.at(-1)]){
    const color=seed.color,isSurface=seed.scope==='enclosure';
    vp.select(seed.id);
    assert.equal(vp.stage,3,'Enclosure should open Joint directly');
    assert(vp.departure.children.some(o=>o.isLineSegments&&o.userData.accent));
    const expected=isSurface?other.body:main.pieces;
    assert(expected.every(p=>vp.selection.unit.pieces.includes(p)),key+' lost members');
    const target=seed,neighbor=vp.selection.pair[1];
    verifyApproach(vp);context(vp);wheel(vp);
    assert(vp.byId.get(target.id).owner===vp.selection.unit,key+" missing selected member "+target.name);
    assert(expected.every(p=>vp.byId.get(p.id).owner===vp.selection.unit));
    checkMotion(vp);
    for(const o of vp.meshes.children){
      if(!o.userData.hits)continue;
      for(const id of new Set(o.userData.hits))assert(vp.byId.has(id),'lost pick ID '+id);
    }
    const face=vp.meshes.children.find(o=>o.isMesh&&o.userData.hits?.includes(target.id));
    assert.equal(face.material.color.getHex(),new T.Color(target.color).getHex());
    vp.select(target.id);
    assert.equal(vp.stage,4);
    finish(vp);context(vp);wheel(vp);
    assert(vp.rows.some(r=>r.owner===vp.selection.unit));
    checkMotion(vp);
    if(isSurface)assert(expected.every(p=>vp.byId.get(p.id)?.owner===vp.selection.unit));
    if(vp.rows.some(r=>r.guide)){
      vp.setExplosion(0);vp.animateExplosion(1);
      runFrame(30);assert(vp.explosion>0&&vp.explosion<1);
      for(let i=0;vp.spreading&&i<40;i++)runFrame(28);
      assert.equal(vp.explosion,1);
      vp.animateExplosion(0);runFrame(40);
      vp.setExplosion(.49);runFrame(40);
      assert.equal(vp.explosion,.49,'slider did not interrupt motion');
    }
    const panel=vp.currentPose(),unit=vp.selection.unit,parts=vp.rows.filter(r=>r.owner);
    vp.setStage(5);finish(vp);wheel(vp);
    samePanel(vp,unit,parts);
    vp.animateExplosion(1);runFrame(50);assert(vp.explosion>0&&vp.explosion<1);
    for(let i=0;vp.spreading&&i<40;i++)runFrame(28);
    assert.equal(vp.explosion,1);
    vp.attachmentScale(true);
    for(let i=0;i<64&&pending.size;i++)runFrame(25);
    wheel(vp);
    assert(vp.building.frame.every(p=>vp.byId.has(p.id)));
    samePanel(vp,unit,parts);
    assert.equal(seed.color,color);
    vp.setStage(4,panel);finish(vp);
    assert(vp.camera.position.distanceTo(panel.position)<1e-6);
    if(neighbor){
      vp.activate(neighbor.family,neighbor.id);vp.setStage(4);finish(vp);
      const pairParts=vp.rows.filter(r=>r.owner);
      vp.setStage(5);finish(vp);samePanel(vp,neighbor,pairParts);
      vp.activate(unit.family,unit.id);vp.setStage(5);finish(vp);samePanel(vp,unit,parts);
    }
    vp.setStage(1);finish(vp);assert.equal(vp.stage,1);
  }
  mainViews(vp);
  vp.camera=new T.OrthographicCamera(-1,1,1,-1,.005,5000);
  vp.ready=false;vp.setStage(1);runFrame(16);wheel(vp);
  vp.setStage(3);finish(vp);wheel(vp);
  mainViews(vp);
  assert(!pending.size);
  console.log(key,'ok');
}
const keys=process.argv.slice(2);
for(const key of keys.length?keys:readdirSync(new URL('installed/',handbook)).filter(k=>k.endsWith('.js')).map(k=>k.slice(0,-3)))await check(key);
