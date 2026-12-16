// node scripts/id3-energy/details.mjs   (CASES=15,17 for a subset)
import assert from 'node:assert/strict';
import {cases} from '../../teaching/id3/morphology/energy/data.js';
import {construct} from '../../teaching/id3/morphology/energy/building.js';
import {v} from '../../teaching/id3/morphology/energy/fabric.js';
import {detailPlan,assemblyDetail,detailView} from '../../teaching/id3/morphology/energy/detail.js';

let total=0,models=0,faces=0;
const point=v(),failures=[];
for(const p of cases){
 if(process.env.CASES&&!process.env.CASES.split(',').map(Number).includes(p.modelId))continue;
 const f=await construct(p);
 let failed=0;
 for(const u of f.units){
  const id=p.slug+' #'+u.id;
  const plan=detailPlan(f,p,u),parts=new Set(plan.entries.map(x=>x.p));
  const gap=Math.min(.48,Math.max(.22,Math.max(u.W,u.L)*.115));
  assert.equal(parts.size,plan.entries.length,id+' duplicate');
  for(const part of u.parts)assert.ok(parts.has(part),id+' missing member');
  for(const part of parts)assert.ok(!part.u||part.u===u,id+' neighbouring unit');
  if(!plan.entries.some(x=>!x.p.layer)){
   if(failed++<6)failures.push(id+' has no fixed member');
  }
  const view=detailView(plan,u,gap,1.4);
  assert.ok(Number.isFinite(view.src.length()+view.span)&&view.span>0,id+' camera');
  for(const {p:part,box} of plan.entries){
   assert.ok(!box.isEmpty()&&Number.isFinite(box.getSize(point).length()),id+' invalid bounds');
   if(part.u===u){
    // All six crops must clear the selected unit in its installed state.
    for(const corner of [box.min,box.max]){
     point.copy(corner).applyMatrix4(plan.world);
     for(const q of part.layer?plan.approach:plan.planes)assert.ok(q.distanceToPoint(point)>=.0239,id+' clipped unit');
    }
   }
  }
  if(u.title==='Roof monitor'){
   // The sash sweeps horizontally from its seat. Check the entire lower
   // deck in the local frame, including the very end of the exposed cut.
   const flashing=plan.entries.filter(x=>x.p.u===u&&!x.p.layer&&x.box.max.x<=-u.L/2+1e-5);
   assert.ok(flashing.length>=3,id+' missing fixed folded sill');
   for(const x of plan.entries)if(!x.p.u&&x.box.min.y>.14&&x.box.min.x<0)
    assert.ok(x.box.max.x<=-u.L/2-.0099,id+' deck in sash travel');
  }
  const detail=assemblyDetail(f,p,u,plan);
  assert.equal(f.building.visible,false,id+' draws original twice');
  const caps=detail.userData.caps;
  for(const m of caps?.children||[]){
   const attrib=m.geometry.attributes.position;
   if(m.isMesh){
    assert.ok(m.material.depthWrite&&!m.material.transparent,id+' transparent cut');
    faces+=attrib.count/3;
   }
   for(let j=0;j<attrib.count;j++){
    point.fromBufferAttribute(attrib,j);
    let on=false;
    for(const q of plan.planes){
     const d=q.distanceToPoint(point);
     assert.ok(d>=-.0001,id+' protruding cut');
     if(Math.abs(d)<.0001)on=true;
    }
    assert.ok(on,id+' detached face');
   }
  }
  const layers=[...new Set([...parts].map(part=>part.layer))];
  const groups=detail.children.filter(g=>g!==caps);
  assert.equal(groups.length,layers.length,id+' wrong layer count');
  for(const ratio of [0,.42,1,0]){
   detail.userData.spread(gap*ratio);
   for(const [j,layer] of layers.entries()){
    const target=point.copy(u.normal).multiplyScalar(layer*gap*ratio);
    assert.ok(target.distanceTo(groups[j].position)<1e-8,id+' movement');
   }
   if(caps)assert.equal(caps.position.lengthSq(),0,id+' shifted cut');
  }
  detail.userData.dispose();
  assert.ok(f.building.visible,id+' building still hidden');
  total++;
 }
 console.log(p.modelId,p.title,f.units.length,failed?'missing support '+failed:'ok');
 models++;
}
console.log({models,total,faces});
assert.deepEqual(failures,[]);
