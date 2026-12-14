import {installedContext} from './assembly-contact.js';
import {explodePanel} from './panel-assembly.js';
import {GeometryBuilder} from './geometry.js';
import {split,indexed,limits} from './solid-section.js';
import {world,local,worldBox} from './integrated-model.js';
import {middle} from './study-selection.js';
import {annotation} from './material-labels.js';

function clipPart(model,p,bounds){
  let polys;
  if(p.localSolid){const {verts,faces}=p.localSolid;polys=faces.map(f=>f.map(i=>verts[i]));}
  else {const a=model.geometry.batches.get(p.key).pos;polys=[];for(let k=p.start;k<p.end;k+=9)polys.push([0,3,6].map(i=>local(model.zone,a.slice(k+i,k+i+3))));}
  for(let i=0;i<3;i++){
    if(p.localBounds.lo[i]<bounds.lo[i])polys=split(polys,i,bounds.lo[i])[1];
    if(!polys.length)break;
    if(p.localBounds.hi[i]>bounds.hi[i])polys=split(polys,i,bounds.hi[i])[0];
    if(!polys.length)break;
  }
  if(!polys.length)return null;
  const [vs,fs]=indexed(polys),g=new GeometryBuilder();g.mesh(p.name,vs.map(q=>world(model.zone,q)),fs,p.color);
  const r=[...g.batches.values()][0];return r?.pos.length?{pos:r.pos,bb:limits(vs)}:null;
}
function cutToFootprint(model,p,boxes){
  if(!boxes.length)return false;
  const bb=p.localBounds;
  if(boxes.some(b=>bb.lo.every((v,i)=>v>=b.lo[i]-1e-6&&bb.hi[i]<=b.hi[i]+1e-6)))return null;
  const pieces=boxes.map(b=>clipPart(model,p,b)).filter(Boolean);
  if(!pieces.length)return false;if(pieces.length===1)return pieces[0];
  return {pos:pieces.flatMap(r=>r.pos),bb:limits(pieces.flatMap(r=>[r.bb.lo,r.bb.hi]))};
}
const dimension=(b,i)=>b.hi[i]-b.lo[i];
const installed=p=>({p,base:p.bb,localBox:p.localBounds,delta:[0,0,0]});
function attachment(selection){
  const {model,unit}=selection,owners=new Set(unit.pieces),all=new Set(model.frame);
  // Follow the actual touching components. Even a continuous rail or a
  // receiving beam shared by multiple panels occurs only once.
  function follow(p){
    while(p&&!all.has(p)){all.add(p);p=model.parts[p.next];}
  }
  const {lo,hi}=unit.bounds;
  const queue=[...owners],visited=new Set(queue);
  const reach=[.32,.65].map((v,i)=>Math.min(v,Math.max(.12,(hi[i]-lo[i])*.22)));
  // Include the brackets at the selected bay even when the rail also
  // happens to meet a perpendicular wall at the other end of the building.
  const local=p=>reach.every((d,i)=>p.localBounds.lo[i]<=hi[i]+d&&p.localBounds.hi[i]>=lo[i]-d);
  if(selection.family.through){
    for(const p of model.zoneParts){
      if(!visited.has(p)&&!p.frame&&selection.family.through(p,[unit])&&
        (local(p)||p.unit==='Entrance frame')){
        visited.add(p);queue.push(p);
      }
    }
  }
  for(const p of queue){
    follow(p);
    for(const i of p.near){
      const q=model.parts[i];
      if(visited.has(q)||q.frame||selection.owner.has(i)&&!owners.has(q))continue;
      if(!['secondary','support','fixing','joint','backing'].includes(q.layer)||!local(q))continue;
      visited.add(q);queue.push(q);
    }
    const next=model.parts[p.next];
    if(next&&!next.frame&&!visited.has(next)&&local(next)){visited.add(next);queue.push(next);}
  }
  return Array.from(all,p=>({...installed(p),frameContext:p.frame,owner:owners.has(p)?unit:null}));
}
export function studyParts(selection,stage,wide){
  const model=selection.model;
  if(stage===0)return model.frame.map(installed);
  if(stage===1)return model.parts.map(installed);
  if(stage===2){
    const region=new Set(selection.scope(2).parts);
    return model.parts.map(p=>({...installed(p),context:!region.has(p)}));
  }
  const rows=stage===5?attachment(selection):[];
  if(stage===3||stage===4){
    const s=selection.scope(stage);
    for(const p of s.parts){
      if(p.frame)continue;
      const owner=s.unitOwner.get(p.id);
      const clipped=owner?null:cutToFootprint(model,p,[s.bounds]);
      if(clipped===false)continue;
      const localBox=clipped?.bb||p.localBounds;
      rows.push({p,owner,localBox,base:clipped?worldBox(model.zone,localBox):p.bb,clipped,
        info:annotation(p,selection.family),delta:[0,0,0]});
    }
  }
  if(stage===3){
    const joined=installedContext(model,rows);
    rows.splice(0,rows.length,...joined);
  }
  const main=selection.unit.bounds,z=model.zone;
  // Explosion vectors are display transforms. The indexed source solid always retains its installation coordinates.
  const toWorld=([u,v,d])=>[z.along[0]*u+z.outward[0]*d,v,z.along[1]*u+z.outward[1]*d];
  const h=Math.max(.12,Math.min(dimension(main,0),dimension(main,1))),space=Math.min(.85,Math.max(.12,h*.25));
  if(stage===4){
    explodePanel(rows,selection);
  }else if(stage===3){
    const axis=selection.axis,a=middle(selection.pair[0].bounds)[axis],b=selection.pair[1]?middle(selection.pair[1].bounds)[axis]:a+1;
    for(const r of rows){
      const v=[0,0,0];
      if(r.owner&&r.p.layer!=='fixing'){v[axis]=(r.owner===selection.unit?-1:1)*Math.sign(b-a)*space;v[2]=space*.35;}
      else if(r.p.layer==='support'||r.p.layer==='secondary')v[2]=-space*.75;
      else if(r.p.layer==='fixing')v[2]=-space*.27;
      r.delta=toWorld(v);
    }
  }else if(stage===5){
    const step={primary:0,secondary:.22,support:.52,backing:.75,fixing:.92,joint:1.15,panel:1.35,finish:1.4};
    for(const r of rows)r.delta=toWorld([0,0,(r.frameContext?0:r.owner&&['panel','finish','backing'].includes(r.p.layer)?1.4:step[r.p.layer])*space*1.8]);
  }
  return rows;
}


// Extend the individual unit back through the installed wall. Clip only
// shared components, keeping each fabricated panel in its original form.
export function wallParts(selection){
  const rows=studyParts(selection,4,false),unit=selection.unit;
  const ids=new Set(rows.map(r=>r.p.id)),s=selection.scope(5,false),box=unit.bounds;
  const cut={lo:[box.lo[0]-.015,box.lo[1]-.015,s.bounds.lo[2]],hi:[box.hi[0]+.015,box.hi[1]+.015,s.bounds.hi[2]]};
  // A louver or sheet can be a subunit of a larger prefabricated unit.
  // Include the substrate owned by that parent in the section too.
  const parents=new Set(rows.flatMap(r=>(selection.owner.get(r.p.id)||[]).filter(m=>m!==unit&&m.pieces.length>unit.pieces.length)));
  const context=new Set([...s.parts,...[...parents].flatMap(m=>m.pieces)]);
  // Some selectable pieces are siblings of the glass, frame or visor
  // within the same opening even when no parent module is selectable.
  for(const r of rows)for(const p of selection.model.units.get(r.p.unit)||[])context.add(p);
  for(const p of context){
    if(!s.parts.includes(p)&&p.localBounds.lo[2]>=box.hi[2]-.001)continue;
    if(ids.has(p.id)||p.frame||p.layer==='primary')continue;
    const b=p.localBounds;
    if(b.lo.some((v,i)=>v>=cut.hi[i]-1e-6||b.hi[i]<=cut.lo[i]+1e-6))continue;
    const clipped=cutToFootprint(selection.model,p,[cut]);if(clipped===false)continue;
    const localBox=clipped?.bb||b;
    rows.push({p,localBox,base:clipped?worldBox(selection.model.zone,localBox):p.bb,clipped,info:annotation(p,selection.family),delta:[0,0,0]});
    ids.add(p.id);
  }
  // Separate continuous membranes by their installed depth, not by piece
  // number. Fasteners follow the closest depth of the assembly.
  const z=selection.model.zone,depth=r=>middle(r.localBox)[2];
  const distinct=[...new Set(rows.filter(r=>!r.owner&&r.p.layer!=='fixing').map(r=>Math.round(depth(r)*100)))].sort((a,b)=>a-b);
  const space=Math.max(.055,Math.min(.36,Math.min(dimension(box,0),dimension(box,1))*.18));
  const maxSpace=Math.max(1,distinct.length/5);
  const added=rows.some(r=>!r.owner);
  for(const r of rows){
    const n=r.owner?distinct.length+1:distinct.filter(d=>d<Math.round(depth(r)*100)).length;
    const move=!added?0:(n-(distinct.length+1)*.5)*space/maxSpace;
    r.delta[0]+=z.outward[0]*move;r.delta[2]+=z.outward[1]*move;
  }
  return rows;
}

// A reading of visible systems, independent of the fabricated-unit tags.
export const zoneLegend=[
  ['Study area','#156b69'],['Openings','#46889a'],['Screens','#c7a147'],
  ['Solid walls','#bfafa0'],['Roof and overhangs','#70877a'],['Frame & other','#a9b1b0']
];
export function zoneIndex(p){
  if(p.scope==='zone'||p.studyWall)return 0;
  if(p.scope==='structure')return 5;
  const name=p.name;
  if(/opaque|solid wall|cladding between|spandrel|window.head cladding|panel between|beneath (?:the )?window|below (?:the )?window/i.test(name))return 3;
  if(/roof|soffit|canopy|parapet|skylight|pergola|coping|clerestory/i.test(name))return 4;
  if(/fins?\b|screen(?!ed window|ing glass)|shade|shading|louv|lamella|slat|blind|brise|shutter|trellis|visor|mesh|louver/i.test(name)&&!/rainscreen|screened glass/i.test(name))return 2;
  if(/glaz|glass(?![- ]fi)|window|openings?|entry|door|curtain.wall|shopfront|transom|mullion/i.test(name))return 1;
  if(/column|beam|rail|rod|brace|bracket|post|stair|deck|slab|truss|guard|girder/i.test(name))return 5;
  return 3;
}
