import fs from 'node:fs';
import {BuildingModel} from '../../teaching/id3/morphology/enclosure/handbook/integrated-model.js';
import {StudySelection} from '../../teaching/id3/morphology/enclosure/handbook/study-selection.js';
import {studyParts} from '../../teaching/id3/morphology/enclosure/handbook/display-parts.js';
const d='../../teaching/id3/morphology/enclosure/handbook/';
fs.mkdirSync(process.env.ENCLOSURE_DEST||'build/enclosure-geometry',{recursive:true});
for (const {slug} of JSON.parse(fs.readFileSync(new URL(d+'catalog.json',import.meta.url)))) {
 if(process.argv.length>2&&!process.argv.slice(2).includes(slug))continue;
 const [pr,zo,st]=await Promise.all(['cases','zones','studies'].map(k=>import(d+k+'/'+slug+'.js').then(r=>r.default)));
 for(const v of pr.variants?.filter(v=>v.id!=='developed')||[{}]){
  const id=slug+(v.id?'_'+v.id:''),q=(process.env.ENCLOSURE_DEST||'build/enclosure-geometry')+'/'+id;
  const z={...zo,...zo.variants?.[v.id]};if(process.env.FITTED){const {readFittings}=await import(d+'fitted-interfaces.js');z.fittings=await readFittings((await import(d+'joinery/'+id+'.js')).default);}
  const m=new BuildingModel({...pr,...v},z);const s=new StudySelection(m,{...st,...st.variants?.[v.id]});
  const summary=[],sets=[],pts=[];const meta=m.parts.map(p=>{
   const array=m.geometry.batches.get(p.key).pos,offset=pts.length;for(let i=p.start;i<p.end;i++)pts.push(array[i]);
   return [p.uid,p.name,p.layer,p.unit,p.scope,offset,pts.length,p.bb,p.assembly,p.verified,p.wholeStructure||false]
  });
  for(const f of s.families){
   s.activate(f);const unique=ps=>[...new Set(ps.map(p=>p.layer+' | '+p.name))];
   const rep=s.unit;
   const example=studyParts(s,4,false).map(r=>[r.p.id,r.delta]);
   const motions=f.modules.map(mod=>{s.activate(f,mod.id);return studyParts(s,4,false).map(r=>[r.p.id,r.delta]);});
   const all=motions.map(rows=>rows.map(([id])=>id));
   sets.push({f:f.label,example,all,motions});s.activate(f,rep.id);
   summary.push({family:f.label,id:s.unit.id,own:unique(s.unit.owned),visible:unique(studyParts(s,4,false).map(r=>r.p)),count:f.modules.length});
  }
  fs.writeFileSync(q+'.sets',JSON.stringify(sets));
  fs.writeFileSync(q+'.json',JSON.stringify(meta));fs.writeFileSync(q+'.bin',Buffer.from(new Float64Array(pts).buffer));fs.writeFileSync(q+'.summary',JSON.stringify(summary,null,2));console.log(id,meta.length,pts.length/9);
 }
}
