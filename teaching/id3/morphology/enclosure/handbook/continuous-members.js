import {GeometryBuilder} from './geometry.js';
import {fittedPart} from './fitted-interfaces.js';
import {limits} from './solid-section.js';

// Rebuild the pick and drawing buffers together. A shared support can then be
// cropped to either neighbouring panel without acquiring a joint at the crop.
export function assembleMembers(model,records,toLocal){
  if(!records)return;
  const [members,,aliases,labels]=records;
  const byUid=new Map(model.parts.filter(p=>p.scope==='zone').map(p=>[p.uid,p])),ready=new Map(),absorbed=new Set();
  for(const uid of Object.keys(members)){
    const p=byUid.get(uid);
    if(p){const shape=fittedPart(records,uid,p.bb);if(shape)ready.set(uid,shape);}
  }
  for(const [uid,[parent,expected]] of Object.entries(aliases)){
    const p=byUid.get(uid);
    if(!p||[...p.bb.lo,...p.bb.hi].some((n,k)=>Math.abs(n-expected[k])>1e-6))ready.delete(parent);
  }
  if(!ready.size)return;
  for(const [uid,[parent]] of Object.entries(aliases))if(ready.has(parent))absorbed.add(uid);
  const builder=new GeometryBuilder();builder.closedSolids=true;
  for(const p of model.parts){
    if(absorbed.has(p.uid))continue;
    const id=builder.parts.length,shape=ready.get(p.uid);
    if(shape){
      const [name,shared,run]=labels[p.uid];
      builder.role=p.role;builder.mesh(name,shape.vertices,shape.faces,p.color);
      const part=builder.parts[id],vs=shape.vertices.map(toLocal);
      Object.assign(p,part,{id,bb:limits(shape.vertices),localBounds:limits(vs),localSolid:{verts:vs,faces:shape.faces},fitted:true});
      if(shared)p.unit='Shared support / '+p.uid;
      if(run)p.runNote='This model shows the member alignment. Fabrication lengths and site splices are unconfirmed.';
      builder.parts[id]=p;continue;
    }
    const original=model.geometry.batches.get(p.key);
    if(!builder.batches.has(p.key))builder.batches.set(p.key,{pos:[],edges:[],ids:[],color:original.color,role:original.role});
    const dest=builder.batches.get(p.key),start=dest.pos.length,edgeStart=dest.edges.length;
    for(let k=p.start;k<p.end;k++)dest.pos.push(original.pos[k]);
    for(let k=p.edgeStart;k<p.edgeEnd;k++)dest.edges.push(original.edges[k]);
    for(let k=p.start;k<p.end;k+=9)dest.ids.push(id);
    Object.assign(p,{id,start,end:dest.pos.length,edgeStart,edgeEnd:dest.edges.length});builder.parts.push(p);
  }
  model.geometry=builder;model.parts=builder.parts;
  model.zoneParts=model.parts.filter(p=>p.scope==='zone');model.units=new Map();
  for(const p of model.zoneParts){
    if(!model.units.has(p.unit))model.units.set(p.unit,[]);
    model.units.get(p.unit).push(p);
  }
}
