import {paths,loadGroups} from '../../teaching/id3/morphology/enclosure/handbook/load-paths.js'
import {InstalledModel} from '../../teaching/id3/morphology/enclosure/handbook/installed-model.js'
import {StudySelection} from '../../teaching/id3/morphology/enclosure/handbook/study-selection.js'
import {studyParts,wallParts} from '../../teaching/id3/morphology/enclosure/handbook/display-parts.js'
import {readFittings} from '../../teaching/id3/morphology/enclosure/handbook/fitted-interfaces.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const args=process.argv.slice(2);
for(let item of JSON.parse(fs.readFileSync('hb/catalog.json')).sort((a,b)=>a.slug.localeCompare(b.slug))){
let id=item.slug;if(args.length&&!args.includes(id))continue;
try{
let [cf,zf,sf]=await Promise.all(['cases','zones','studies'].map(name=>import('../../teaching/id3/morphology/enclosure/handbook/'+name+'/'+id+'.js')))
let main=cf.default
for(let v of main.variants?.filter(v=>v.id!=='developed')||[{}]){
const zone={...zf.default,...zf.default.variants?.[v.id]},study={...sf.default,...sf.default.variants?.[v.id]},key=id+(v.id?'_'+v.id:'');
let model=new InstalledModel({...main,...v},zone,await readFittings((await import('../../teaching/id3/morphology/enclosure/handbook/installed/'+key+'.js')).default)),s=new StudySelection(model,study)
const all=studyParts(s,1),area=studyParts(s,2)
assert.equal(all.length,model.parts.length);
assert.equal(area.length,all.length);
assert(all.every((r,i)=>r.p===area[i].p&&!r.clipped&&!area[i].clipped));
const counts=s.families.map(f=>[f.label,f.modules.length]);
if(process.env.OUT)assert.deepEqual(counts,JSON.parse(fs.readFileSync(process.env.OUT+'/'+key+'.json')).families);
let max=0,total=0;
for(let path of [paths[key],paths[key+'_rail']].filter(Boolean)){
 const groups=loadGroups(model.parts,path)
 assert.equal(groups.size,path.flatMap(x=>x[1]).length)
}
for(const f of s.families){

 for(const u of f.modules){
  s.activate(f,u.id);total++
  const joint=studyParts(s,3),piece=studyParts(s,4),cut=wallParts(s),a=studyParts(s,5),set=new Set(a.map(r=>r.p.id))
  for(const rows of [joint,piece,cut]){
    assert(rows.length&&new Set(rows.map(r=>r.p.id)).size===rows.length);
    assert(rows.every(r=>r.delta.every(Number.isFinite)&&r.base.hi.every(Number.isFinite)&&!r.p.frame))
    assert(rows.every(r=>!r.owner||(!r.clipped&&model.parts[r.p.id]===r.p)))
  }
  assert(piece.every(r=>set.has(r.p.id)));
  assert.equal(set.size,a.length);
  assert(model.frame.every(p=>set.has(p.id)));
  assert(a.every(r=>!r.clipped&&r.delta.every(Number.isFinite)));
  for(let p of u.pieces){
    let k=0;
    while(!p.frame){assert(set.has(p.id));p=model.parts[p.next];assert(++k<model.parts.length);}
  }
  assert(s.pair.length===2&&s.pair[0]!==s.pair[1]);
  assert(joint.every(r=>r.p.scope==='zone'));
  max=Math.max(max,a.length-model.frame.length);
 }
}
console.log(key,model.parts.length,model.frame.length,counts.length,total,max);
}
}catch(e){console.error(id,e);process.exitCode=1}}
