import {mountingParts} from './mounts.js';
// All distances are metres in the façade's registered (along, height, outward) axes.
const supportLayers=new Set(['support','fixing']);
const structural=p=>p.buildingFloor||p.floorDetail||p.layer==='primary'||p.layer==='secondary';
const overlaps=(a,b)=>a.lo.every((x,i)=>x<=b.hi[i]&&b.lo[i]<=a.hi[i]);
const width=(b,i)=>b.hi[i]-b.lo[i];
const mid=(b,i)=>(b.hi[i]+b.lo[i])/2;
function reach(b,point,i){return Math.max(0,b.lo[i]-point,point-b.hi[i]);}
function component(p){return p.name+' '+(p.assembly||'');}
function type(p){
  if(p.buildingFloor||p.floorDetail)return 'floor';
  const n=component(p);
  if(/column|bearing post|perimeter post|concrete pier|jamb post/i.test(n))return 'column';
  if(/slab|deck|floor plate/i.test(n))return 'floor';
  if(/girder|structural beam|edge beam|perimeter beam|primary beam/i.test(n))return 'beam';
  return '';
}
function interval(axes,lo,hi,margin,limit){
  const sorted=[...new Set(axes)].sort((a,b)=>a-b);
  const before=sorted.filter(a=>a<lo-.08).at(-1),after=sorted.find(a=>a>hi+.08);
  return [Math.max(lo-limit,before??lo-margin)-.35,Math.min(hi+limit,after??hi+margin)+.35];
}
export function attachmentScope(selection,scope,wide){
  const {model,family}=selection, {units,faceBox}=scope;
  const {lo,hi}=faceBox,depth=mid(faceBox,2),height=mid(faceBox,1);
  const primary=model.parts.filter(p=>structural(p)&&p.scope!=='enclosure');
  // Bracket the selected unit or group with actual column axes and floor levels.
  const columns=primary.filter(p=>type(p)==='column'&&width(p.localBounds,0)<2.8&&reach(p.localBounds,depth,2)<4&&reach(p.localBounds,height,1)<6);
  const levels=primary.filter(p=>type(p)==='floor'&&width(p.localBounds,1)<1.6&&reach(p.localBounds,depth,2)<4&&reach(p.localBounds,mid(faceBox,0),0)<6);
  const along=interval(columns.map(p=>mid(p.localBounds,0)),lo[0],hi[0],2.4,10);
  const vertical=interval(levels.map(p=>p.localBounds.hi[1]),lo[1],hi[1],1.45,5.5);
  const bayDepth=Math.min(9,Math.max(3.2,(along[1]-along[0])*.6));
  const bay={lo:[along[0],vertical[0],Math.min(model.zone.skin[0],lo[2])-bayDepth],hi:[along[1],vertical[1],Math.max(model.zone.skin[1],hi[2])+.2]};
  const wholePath=wide?[]:model.zoneParts.filter(p=>family.through?.(p,units));
  for(const p of wholePath){
    for(let i=0;i<3;i++){bay.lo[i]=Math.min(bay.lo[i],p.localBounds.lo[i]-.025);bay.hi[i]=Math.max(bay.hi[i],p.localBounds.hi[i]+.025);}
  }
  const route=mountingParts(model,units);
  const required=new Set([...wholePath,...route]);
  // Extend a section to the next connection if a support turns past
  // the edge of the selected panel. Keep the receiving slab cut local.
  for(const p of route){
    const b=p.localBounds;
    for(let i=0;i<3;i++){
      if(b.lo[i]>bay.hi[i])bay.hi[i]=b.lo[i]+.15;
      if(b.hi[i]<bay.lo[i])bay.lo[i]=b.hi[i]-.15;
    }
  }
  const parts=new Map(scope.parts.filter(p=>!structural(p)).map(p=>[p.id,p])), carrier=new Set(), framing=new Set();
  // A board, louver or window may belong to a transport cassette which is also a selectable family.
  // Recover its real parent rails and fixings even when they are owned by the other family.
  for(const p of model.zoneParts){
    if(!overlaps(bay,p.localBounds)||structural(p))continue;
    const ownedBySelected=units.some(u=>u.pieces.includes(p));
    if(ownedBySelected)continue;
    const linked=family.carrier?.(p,units);
    const adjacent=!selection.owner.has(p.id)&&scope.windows.some(w=>overlaps(w,p.localBounds));
    const shared=family.shared?.(p,units);
    if(required.has(p)||linked===true||(supportLayers.has(p.layer)&&adjacent&&shared!==false&&linked!==false)){
      parts.set(p.id,p);carrier.add(p.id);
    }
  }
  const detailed=primary.filter(p=>p.scope==='zone'&&overlaps(bay,p.localBounds));
  const edge=detailed.length?Math.max(...detailed.map(p=>p.localBounds.hi[2])):bay.hi[2];
  const receivingBay={lo:[...bay.lo],hi:[bay.hi[0],bay.hi[1],Math.min(bay.hi[2],edge+.002)]};
  if(wide){
    // Show the continuous column lines that serve this cluster when the viewer steps back.
    const standing=columns.filter(p=>overlaps(bay,p.localBounds));
    for(const p of standing){
      receivingBay.lo[1]=Math.min(receivingBay.lo[1],p.localBounds.lo[1]);
      receivingBay.hi[1]=Math.max(receivingBay.hi[1],p.localBounds.hi[1]);
    }
  }
  for(const p of primary){
    if(!overlaps(p.localBounds,bay))continue;
    // Where a drawing-scale section already models a beam, column or slab, retain that section.
    const kind=type(p);
    if(p.scope==='structure'&&!required.has(p)&&!p.buildingFloor&&kind&&detailed.some(q=>type(q)===kind&&overlaps(q.localBounds,p.localBounds)))continue;
    parts.set(p.id,p);framing.add(p.id);
  }
  return {route,parts:[...parts.values()],carrier,framing,bay,receivingBay};
}
