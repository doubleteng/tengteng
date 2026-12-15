import fs from 'node:fs';
import {BuildingModel} from '../../teaching/id3/morphology/enclosure/handbook/integrated-model.js'
import {StudySelection} from '../../teaching/id3/morphology/enclosure/handbook/study-selection.js'
import {memberContinuity} from '../../teaching/id3/morphology/enclosure/handbook/member-continuity.js'
import {floorSections} from '../../teaching/id3/morphology/enclosure/handbook/floor-sections.js'
import {readFittings} from '../../teaching/id3/morphology/enclosure/handbook/fitted-interfaces.js'
let args=process.argv.slice(2)
let what=process.env.OUT||"stats";fs.mkdirSync(what,{recursive:true});
for(let item of JSON.parse(fs.readFileSync('hb/catalog.json')).sort((a,b)=>a.slug.localeCompare(b.slug))){
let id=item.slug;if(args.length&&!args.includes(id))continue;
try{
let [cf,zf,sf]=await Promise.all(['cases','zones','studies'].map(name=>import('../../teaching/id3/morphology/enclosure/handbook/'+name+'/'+id+'.js')))
let main=cf.default
// Offline native solid generators enter the shared pipeline at components.
if(main.compiled)continue;
for(let v of main.variants?.filter(v=>v.id!=='developed')||[{}]){
const zone={...zf.default,...zf.default.variants?.[v.id]},study={...sf.default,...sf.default.variants?.[v.id]},key=id+(v.id?'_'+v.id:'');
const packed=await import('../../teaching/id3/morphology/enclosure/handbook/joinery/'+key+'.js');
[zone.fittings,zone.floorSections,zone.memberContinuity]=await Promise.all([readFittings(packed.default),floorSections[key]?readFittings(floorSections[key]):null,memberContinuity[key]?readFittings(memberContinuity[key]):null]);
if(zone.singleSource)zone.floorSections=zone.memberContinuity=zone.fittings=null;
let data={...main,...v};
const b=new BuildingModel(data,zone),s=new StudySelection(b,study);
const pieces=b.parts.map(p=>[p.uid,p.name,p.scope,p.layer,p.localBounds,p.bb,p.floorDetail?1:0,p.studyWall?1:0,s.owner.has(p.id)?1:0,b.geometry.batches.get(p.key).pos.slice(p.start,p.end),p.color,p.unit,p.assembly,p.spec?.basis,p.verified]);
const obj={key,zone,parts:pieces,families:s.families.map(f=>[f.label,f.modules.length]),source:study.audit};
delete zone.fittings;delete zone.floorSections;delete zone.memberContinuity;
fs.writeFileSync(what+'/'+key+'.json',JSON.stringify(obj));
console.log(key,pieces.length)
}
}catch(e){console.log(id,e);process.exitCode=1}}
