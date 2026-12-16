import {bearingPath} from './assembly-contact.js';
import {studyParts} from './display-parts.js';
import {projected,section} from './surface-selection.js';
import {mergeBoxes} from './study-selection.js';
import {unfold} from './normal-explosion.js';
import {plies} from './repeated-panel.js';
import {constrain} from './withdrawal.js';

const cached=new WeakMap();
const overlaps=(a,b,t=.000002)=>a.lo.every((v,i)=>Math.min(a.hi[i],b.hi[i])-Math.max(v,b.lo[i])>t);
const span=(a,i)=>a.hi[i]-a.lo[i];
function toWorld(b,o,axes){
  const lo=[...o],hi=[...o];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=axes[i][j]*b.lo[i],y=axes[i][j]*b.hi[i];
    lo[j]+=Math.min(x,y);hi[j]+=Math.max(x,y);
  }
  return {lo,hi};
}
function basisOf(s){
  const z=s.model.zone;
  return s.basis||[[z.along[0],0,z.along[1]],[0,1,0],[z.outward[0],0,z.outward[1]]];
}
const frameInWall=p=>/timber stud|exterior glulam post|bottom plate|LVL header|timber wall stud|infill stud/i.test(p.name);
function role(p){
  if(p.scope!=='enclosure')return p;
  const n=p.name;
  const layer=/insulat|gypsum|wool|foam|fibreboard|lining|cement sheathing|vapour|wind paper|taped OSB|CMU|plywood|backing|barrier|moisture-control|backup/i.test(n)?'backing':
    /connector|bolt|screw|rivet|clasp|anchor/i.test(n)?'fixing':
    /mullion|rail|angle|carrier|channel|furring|clip|frame|holder|batten|bracket|stud|strut|transom|support|girt|post|extrusion/i.test(n)?'support':p.layer;
  return layer===p.layer?p:{...p,layer};
}
function make(s,joint){
  const {model,unit}=s,zone=s.zone||model.zone,basis=basisOf(s),origin=zone.origin;
  const raw=stage=>s.surface?s.rows(stage,false):studyParts(s,stage,false);
  const mounting=raw(5),members=new Map(),boxes=new Map(),extra=[];
  function box(p){
    if(!s.surface)return p.localBounds;
    if(!boxes.has(p))boxes.set(p,s.boxes.get(p)||projected(model,p,origin,basis));
    return boxes.get(p);
  }
  // The opening in the X-ray is cut from the picked panel's face. The
  // camera, nearest rail and window openings do not define its depth.
  const owners=joint?raw(3).filter(r=>r.owner):mounting.filter(r=>r.owner);
  const bounds=mergeBoxes((joint?s.pair:[unit]).map(m=>m.bounds));
  const reach=/spruce/i.test(unit.family.label)?.63:/recessed vestibule|copper screen across/i.test(zone.label)?5.25:/balcony|shutter|shade|walkway|screen|louvre|louver/i.test(unit.family.label)?3.35:1.14;
  const e=[0,1].map(i=>Math.min(.075,Math.max(.014,.038*span(bounds,i))));
  const foot={lo:[bounds.lo[0]-e[0],bounds.lo[1]-e[1],bounds.lo[2]-reach],
    hi:[bounds.hi[0]+e[0],bounds.hi[1]+e[1],bounds.hi[2]+.014]};
  const broad=toWorld(foot,origin,basis);
  const local=r=>({...r,p:(model.project.yale||model.project.vanBuren||model.project.tortosa||model.project.barnes||model.project.taubman||model.project.mountain||model.project.osu||model.project.pavillon||model.project.napf||model.project.jumex||model.project.hsib||model.project.evergreen||model.project.retrofit||model.project.stackedPrecast)?r.p:role(r.p),localBox:r.clipped?r.localBox:box(r.p),delta:[0,0,0]});
  for(const r of owners)members.set(r.p.id,local(r));
  const receivers=new Set(mounting.filter(r=>r.receiver).map(r=>r.p.id));
  const inPath=new Set(mounting.filter(r=>!r.context&&!r.frameContext&&!r.owner).map(r=>r.p.id));
  const walls=[];
  for(const p of model.parts){
    if(members.has(p.id)||!overlaps(p.bb,broad))continue;
    if(model.project.jumex&&p.unit?.includes('stone-course-')&&!owners.some(r=>r.p.unit===p.unit))continue;
    if(model.project.hsib&&owners.some(r=>r.p.unit?.startsWith('Bay '))){
      if(!p.unit?.startsWith('Bay ')||!owners.some(r=>r.p.unit?.split(' · ')[0]===p.unit.split(' · ')[0]))continue;
    }
    if(model.project.stackedPrecast){
      if(p.frame||p.unit.startsWith('Mount/'))continue;
      if(!owners.some(r=>r.p.unit.split(' / lite ')[0]===p.unit)&&!(joint&&p.layer==='joint'&&p.name==='Recessed joint face'))continue;
    }else if(model.project.retrofit){
      if(p.frame||p.unit.startsWith('Mount/'))continue;
      const key=p.unit.split(' • ')[0];
      if(!owners.some(r=>r.p.unit.split(' • ')[0]===key))continue;
    }
    // A raked roof can cross the height of a wall panel farther inside
    // the building. Its build-up belongs to the roof, even when its
    // bounding box overlaps this wall. Keep roof selections intact.
    if(model.zone.singleSource&&Math.abs(basis[2][1])<.5&&
      /^(?:(?:Rigid|Garden) roof insulation|Roof membrane|Garden waterproofing|Filter and drainage mat|Planting bed|Roof light|Skylight curb)$/.test(p.name))continue;
    // At the ateliers the two wool courses and room lining are installed
    // behind the detachable sheet and continue up to the window jamb.
    const behind=model.project.atelier&&p.layer==='backing'&&
      p.unit?.startsWith('ax/')&&p.unit.split('/').slice(1,4).every((v,i)=>Math.abs(+v-basis[2][i])<.001);
    if(!behind&&(p.unit?.startsWith('ax/')||p.unit?.startsWith('end-'))&&model.project.compiled&&
       !inPath.has(p.id)&&!owners.some(r=>r.p.unit===p.unit))continue;
    // Do not cut the next course's seats into this cassette at a shared slab.
    if(!joint&&model.project.isMount?.(p)&&!inPath.has(p.id))continue;
    const b=box(p);
    if(!overlaps(b,foot))continue;
    if(/composite slab|rigid acoustic insulation between timber|gypsum fibre board|acoustic separation in the composite floor|floor topping/i.test(p.name))continue;
    if(p.frame&&!frameInWall(p)){
      // The slab and receiving structure remain complete in their own
      // coordinates. Only local wall framing is sectioned.
      if(/gallery wall|concrete wall|bearing wall|concrete pier|column|post/i.test(p.name)&&
        b.hi[2]>bounds.lo[2]-.65&&overlaps(b,{lo:[...bounds.lo.slice(0,2),foot.lo[2]],hi:bounds.hi}))walls.push(p.id);
      continue;
    }
    const inside=[0,1].every(i=>Math.min(bounds.hi[i],b.hi[i])-Math.max(bounds.lo[i],b.lo[i])>.00005);
    if(model.zone.singleSource&&p.unit?.startsWith('wall-')&&unit.family.label==='Folded studio rainscreen cassette'&&
      !owners.some(r=>r.p.unit?.includes('sheet-'+p.unit.slice(5)+'-'))&&!inPath.has(p.id))continue;
    if(model.zone.singleSource&&!inPath.has(p.id)){
      // A fixing belonging only to the next sheet stays in the X-ray.
      // Keep shared receivers under the cut and the selected returns.
      if(b.lo[1]>bounds.hi[1]+.001||b.hi[1]<bounds.lo[1]-.001)continue;
      if(p.unit&&/^(?:sheet-|od\/[^/]+\/[^/]+\/.*-sheet-)/.test(p.unit)&&
        !owners.some(r=>r.p.unit===p.unit))continue;
    }
    const localSupport=/support|bracket|girt|mullion|transom|trim|post|batten|angle|anchor|tie|holder|stud|fixing|screw|bolt|clip|clasp|track|spacer|seal|rail|frame|jamb|channel|socket|carrier/i.test(p.name);
    if(!inside&&!inPath.has(p.id)&&!localSupport)continue;
    // At returns a perpendicular wall can run into the viewing prism.
    // Show its connection, but never include a second complete build-up.
    if(!inPath.has(p.id)&&!localSupport&&b.hi[2]<bounds.lo[2]-.56&&reach<1.2)continue;
    if(!inPath.has(p.id)&&b.hi[2]<bounds.lo[2]-.5&&p.scope==='enclosure'&&!s.surface&&reach<1.2)continue;
    if(!inPath.has(p.id)&&!localSupport&&b.lo[2]>=bounds.hi[2]-.005&&p.layer!=='backing')continue;
    if(/roof membrane|floor topping|floor finish|gravel|floor screed|parquet|roof covering|acoustic mat|drainage mat|roof waterproofing/i.test(p.name)&&basis[2][1]<.5)continue;
    const piece=section(model,p,origin,basis,b,foot);
    if(!piece||span(piece.localBox,2)<1e-6)continue;
    members.set(p.id,local({p,...piece,owner:null,wallFrame:p.frame}));
  }
  for(const id of walls)receivers.add(id);
  for(const r of mounting){
    if(r.owner)continue;
    if(!r.frameContext&&/composite slab|rigid acoustic insulation between timber|gypsum fibre board|floor topping/i.test(r.p.name)){
      extra.push({...r,context:true,frameContext:true,delta:[0,0,0]});continue;
    }
    if(r.frameContext){
      if(!members.has(r.p.id))extra.push({...r,receiver:receivers.has(r.p.id),localBox:receivers.has(r.p.id)?box(r.p):r.localBox});
      continue;
    }
    if(!members.has(r.p.id)){
      if(model.zone.singleSource&&!r.owner&&!r.context&&!inPath.has(r.p.id)&&!r.frameContext)continue;
      if(!r.context&&!r.continuation&&span(r.base,1)<span(bounds,1)+.8&&
        Math.max(span(r.base,0),span(r.base,2))<span(bounds,0)+.8){
        const b=box(r.p);
        if([0,1].every(i=>b.lo[i]<foot.hi[i]+.25&&b.hi[i]>foot.lo[i]-.25)){
          members.set(r.p.id,local(r));continue;
        }
      }
      extra.push({...r,localBox:!r.context&&!r.clipped?box(r.p):r.localBox});
    }else if(!r.context){
      // Return the uncut support in Attachment without overlaying it on
      // the matching cut member. The selected panel itself never changes.
      const part=members.get(r.p.id);
      if(!part.owner&&part.clipped)part.whole=local(r);
    }
  }
  const rows=[];
  for(const r of members.values()){
    const divided=(model.project.yale||model.project.vanBuren||model.project.tortosa||model.project.barnes||model.project.taubman||model.project.mountain||model.project.osu||model.project.pavillon||model.project.napf||model.project.jumex||model.project.hsib||model.project.evergreen||model.project.retrofit||model.project.stackedPrecast)?[r]:plies(r,model,origin,basis);
    if(divided.length>1)for(const part of divided)delete part.whole;
    rows.push(...divided);
  }
  return {rows,extra,receivers,basis,origin,links:joint?[]:mounting.filter(r=>!r.owner&&(!r.frameContext||r.receiver)).map(r=>({
    ...r,localBox:r.clipped?r.localBox:box(r.p)
  })),travel:mounting.find(r=>r.owner)?.delta||[0,0,0]};
}
// A wall section can stop short of a bracket or bearing in the next bay.
// Extend only the affected support in Attachment. Never draw a full solid
// over its cut copy, or substitute the selected panel with a typical bay.
function completeBearing(model,active,links){
  const panel=active.filter(r=>r.owner);
  const others=active.filter(r=>!r.owner&&(!r.frameContext||r.receiver));
  if(bearingPath(model,panel,others.filter(r=>!r.context)))return active;
  const path=bearingPath(model,panel,others)||bearingPath(model,panel,links);
  if(!path)return active;
  const add=new Set(path.filter(r=>!others.includes(r)).map(r=>r.p.id));
  const keep=new Set(path);
  const result=active.filter(r=>r.owner||!add.has((r.source||r.p).id)).map(r=>
    keep.has(r)?{...r,context:false}:r);
  for(const r of path)if(add.has(r.p.id)){
    result.push({...r,context:false,receiver:r.receiver||r.p.frame,delta:[...r.delta]});
  }
  return result;
}
// CRAC uses explicit fabrication addresses. Only crop the receiving
// concrete. A support or a window return is never chosen by proximity.
function retrofitAttachment(s){
  const {model}=s, basis=basisOf(s), origin=(s.zone||model.zone).origin;
  const path=s.surface?s.rows(5,false):studyParts(s,5,false);
  const box=p=>s.surface?projected(model,p,origin,basis):p.localBounds;
  const active=path.filter(r=>!r.frameContext&&!r.context).map(r=>({...r,localBox:box(r.p)}));
  const bounds=mergeBoxes(active.map(r=>r.localBox));
  const margin=[.14,.16,.34];
  const foot={lo:bounds.lo.map((x,i)=>x-margin[i]),hi:bounds.hi.map((x,i)=>x+margin[i])};
  for(const r of path)if(r.receiver){
    const b=box(r.p);
    const crop=section(model,r.p,origin,basis,b,foot);
    active.push({...r,context:false,localBox:b,...crop});
  }
  constrain(active,s,basis,origin,true);
  return active;
}
// Keep the picked sheet or hood whole. Section continuous tracks and
// supporting girders at the outermost reached fasteners in this bay.
function evergreenAttachment(s){
  const model=s.model,basis=basisOf(s),origin=model.zone.origin;
  const parts=studyParts(s,5,false).filter(r=>!r.context&&(!r.frameContext||r.receiver));
  const shared=p=>p.frame||/^(Folded steel stud track|Bearing leg|Head track|Edge angle|Slotted glass)/.test(p.name);
  const bounds=mergeBoxes(parts.filter(r=>!shared(r.p)).map(r=>r.p.localBounds));
  const margin=[.12,.85,.64];
  const foot={lo:bounds.lo.map((v,j)=>v-margin[j]),hi:bounds.hi.map((v,j)=>v+margin[j])};
  const rows=parts.map(r=>{
    const b=r.p.localBounds;
    const cut=shared(r.p)?section(model,r.p,origin,basis,b,foot):null;
    return {...r,localBox:b,...cut,delta:[...r.delta]};
  });
  constrain(rows,s,basis,origin,true);
  return rows;
}
export function sectionRows(s,stage){
  if(s.focus&&s.surface&&stage!==3)return sectionRows(s.focus,stage).map(r=>r.owner?{...r,owner:s.unit}:r);
  const joint=stage===3;
  let cache=cached.get(s.unit);
  if(!cache||cache.unit!==s.unit){cache={unit:s.unit};cached.set(s.unit,cache);}
  if(s.model.project.evergreen&&!s.surface&&stage===5){
    cache.local??=evergreenAttachment(s);
    return cache.local.map(r=>({...r,delta:[...r.delta]}));
  }
  if((s.model.project.yale||s.model.project.vanBuren||s.model.project.tortosa||s.model.project.barnes||s.model.project.taubman||s.model.project.mountain||s.model.project.osu||s.model.project.pavillon||s.model.project.napf||s.model.project.jumex||s.model.project.hsib||s.model.project.retrofit||s.model.project.stackedPrecast)&&stage===5){
    cache.local??=retrofitAttachment(s);
    return cache.local.map(r=>({...r,delta:[...r.delta]}));
  }
  const view=cache[joint?'pair':'one']??=make(s,joint);
  const {rows,extra,receivers,basis,origin,travel}=view;
  let active=rows.map(r=>({...r}));
  if(stage===5){
    if(view.attached)return view.attached.map(r=>({...r,delta:[...r.delta]}));
    const body=[...travel];
    for(let i=0;i<active.length;i++){
      let r=active[i];
      if(r.whole)r=active[i]={...r.whole};
      r.delta=r.owner?body:travel.map(x=>x*(r.p.frame?0:r.p.layer==='fixing'?.68:r.p.layer==='support'?.42:.16));
      if(r.p.frame)r.receiver=receivers.has(r.p.id);
    }
    for(const r of extra)active.push({...r,delta:[...r.delta]});
    active=completeBearing(s.model,active,view.links);
    constrain(active.filter(r=>!r.context&&(!r.frameContext||r.receiver)),s,basis,origin,true);
    view.attached=active.map(r=>({...r,delta:[...r.delta]}));
  }else{
    unfold(active,s);
    constrain(active,s,basis,origin,false);
    for(const r of extra)if(r.receiver)active.push({...r,context:true,delta:[0,0,0]});
  }
  return active;
}
