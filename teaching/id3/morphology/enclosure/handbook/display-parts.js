import {attachmentScope} from './attachment-scope.js';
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
  const r=[...g.batches.values()][0];return r?.pos.length?{pos:r.pos,edges:r.edges,bb:limits(vs)}:null;
}
// Partition the projected footprint into disjoint rectangles so framing behind another material
// vanishes as well, including above an opening and below a stepped panel cluster.
function footprint(p,scope){
  const bb=p.localBounds;
  const clipped=scope.windows.map(w=>({lo:[0,1].map(i=>Math.max(bb.lo[i],w.lo[i])),hi:[0,1].map(i=>Math.min(bb.hi[i],w.hi[i]))})).filter(r=>r.lo.every((v,i)=>v<r.hi[i]-1e-8));
  if(!clipped.length)return [];
  const xs=[...new Set(clipped.flatMap(r=>[r.lo[0],r.hi[0]]))].sort((a,b)=>a-b);
  const slabs=[],last=new Map();
  for(let i=1;i<xs.length;i++){
    const x0=xs[i-1],x1=xs[i],x=(x0+x1)/2,intervals=clipped.filter(r=>r.lo[0]<=x&&r.hi[0]>=x).map(r=>[r.lo[1],r.hi[1]]).sort((a,b)=>a[0]-b[0]);
    const runs=[];
    for(const [a,b] of intervals){const end=runs.at(-1);if(end&&a<=end[1]+1e-6)end[1]=Math.max(end[1],b);else runs.push([a,b]);}
    for(const [a,b] of runs){const k=[a,b].join('|'),prev=last.get(k);if(prev&&Math.abs(prev.hi[0]-x0)<1e-7)prev.hi[0]=x1;
      else{const box={lo:[x0,a,scope.bounds.lo[2]],hi:[x1,b,scope.bounds.hi[2]]};slabs.push(box);last.set(k,box);}}
  }
  return slabs;
}
function cutToFootprint(model,p,boxes){
  if(!boxes.length)return false;
  const bb=p.localBounds;
  if(boxes.some(b=>bb.lo.every((v,i)=>v>=b.lo[i]-1e-6&&bb.hi[i]<=b.hi[i]+1e-6)))return null;
  const pieces=boxes.map(b=>clipPart(model,p,b)).filter(Boolean);
  if(!pieces.length)return false;if(pieces.length===1)return pieces[0];
  return {pos:pieces.flatMap(r=>r.pos),edges:pieces.flatMap(r=>r.edges),bb:limits(pieces.flatMap(r=>[r.bb.lo,r.bb.hi]))};
}
const dimension=(b,i)=>b.hi[i]-b.lo[i];
export function studyParts(selection,stage,wide){
  const model=selection.model;
  if(stage<2)return model.parts.filter(p=>p.wholeStructure||p.scope==='structure'&&['primary','secondary'].includes(p.layer)||stage===1&&p.scope!=='structure'&&(p.scope==='enclosure'||!['primary','secondary'].includes(p.layer))).map(p=>({p,base:p.bb,delta:[0,0,0]}));
  const s=selection.scope(stage,wide),rows=[];
  const attachment=stage===5?attachmentScope(selection,s,wide):null;
  for(const p of attachment?.parts||s.parts){
    const owner=s.unitOwner.get(p.id);
    const bb=p.localBounds;
    const shared=stage!==4&&!owner;
    const frameMember=attachment?.framing.has(p.id);
    const carrier=attachment?.carrier.has(p.id);
    const clipBoxes=frameMember&&p.scope==='structure'?[attachment.receivingBay]:frameMember||carrier?[attachment.bay]:shared&&stage===2?footprint(p,s):[s.bounds];
    const clipped=shared?cutToFootprint(model,p,clipBoxes):null;if(clipped===false)continue;
    const localBox=clipped?.bb||bb;
    let focusBox;
    if(frameMember||carrier){
      const crop={lo:localBox.lo.map((n,i)=>Math.max(n,s.bounds.lo[i])),hi:localBox.hi.map((n,i)=>Math.min(n,s.bounds.hi[i]))};
      if(crop.lo.every((n,i)=>n<=crop.hi[i]))focusBox=worldBox(model.zone,crop);
    }
    rows.push({p,owner,clipped,localBox,frameContext:!!(frameMember||carrier),focusBox,carrier:!!carrier,base:clipped?limits(clipped.pos.reduce((v,n,i,a)=>{if(i%3===0)v.push(a.slice(i,i+3));return v;},[])):p.bb,
      info:annotation(p,owner?.family||selection.family),delta:[0,0,0]});
  }
  if(stage===2){
    const selected=new Set(rows.map(r=>r.p.id));
    for(const p of model.parts){
      if(selected.has(p.id))continue;
      if(p.scope==='enclosure'||p.scope==='zone'&&['panel','finish'].includes(p.layer)){
        rows.push({p,context:true,base:p.bb,delta:[0,0,0]});
      }
    }
    return rows;
  }
  const main=selection.unit.bounds,z=model.zone;
  // Explosion vectors are display transforms. The indexed source solid always retains its installation coordinates.
  const toWorld=([u,v,d])=>[z.along[0]*u+z.outward[0]*d,v,z.along[1]*u+z.outward[1]*d];
  const h=Math.max(.12,Math.min(dimension(main,0),dimension(main,1))),space=Math.min(.85,Math.max(.12,h*.25));
  const depth=r=>middle(r.localBox)[2];
  if(stage===4){
    const groups=new Map();
    for(const r of rows){
      let key=selection.family.layerGroup?.(r.p,r.info);
      // These returns, webs and edge faces are bends or cuts of one physical piece.
      // Carry them together when separating the unit's distinct materials.
      if(key==null){
      if(/Pewter finish outside face|Fold at (side|head) of sheet|Fold at head or foot of sheet/i.test(r.p.name))key='bent stainless facing';
      else if(/Exterior coated steel face|Folded steel face return at horizontal joint/i.test(r.p.name))key='folded metal face';
      else if(/Folded 8 in projecting sheet|Corner return leg/i.test(r.p.name))key='continuous flashings';
      else if(/40 mm travertine facing plate|Travertine edge beside unfilled reveal/i.test(r.p.name))key='cut travertine';
      else key=r.p.name+'|'+r.info.material+'|'+Math.round(depth(r)/Math.max(.012,dimension(main,2)*.12));
      }
      if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);
    }
    const ordered=[...groups.values()].sort((a,b)=>depth(a[0])-depth(b[0]));
    const extent=Math.min(Math.max(.35,h*1.15),4.5);
    for(const [i,group] of ordered.entries())for(const r of group){
      const step=ordered.length<=1?0:(i/(ordered.length-1)-.5)*extent;
      r.delta=toWorld([0,0,step]);
    }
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
export function makeLegend(rows,stage){
  const kinds=new Map();
  for(const r of rows){
    if(!r.info)continue;
    // Location suffixes distinguish identical instances in the source elevation.
    const name=r.info.name.replace(/ · -?\d+(?:\.\d+)? \/ -?\d+(?:\.\d+)?$/,'').replace(/Ramon Gray stone \d+ · super-panel \d+/,'Ramon Gray stone');
    const k=[name,r.info.material,r.info.job,r.p.spec?.basis].join('|');
    if(!kinds.has(k))kinds.set(k,{...r.info,name,key:k,rows:[]});
    const entry=kinds.get(k);entry.rows.push(r);r.legend=entry;
  }
  const entries=[...kinds.values()];
  if(stage!==5)return entries;
  const order=[['panel','finish'],['fixing'],['support'],['primary'],['secondary'],['backing'],['joint']];
  // Put a representative of each link in the load path on the first screen.
  const first=order.map(layers=>entries.find(e=>layers.includes(e.rows[0].p.layer))).filter(Boolean);
  return [...first,...entries.filter(e=>!first.includes(e))];
}
