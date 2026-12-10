import {limits} from './solid-section.js';

export const middle=b=>b.lo.map((n,i)=>(n+b.hi[i])/2);
export const mergeBoxes=boxes=>limits(boxes.flatMap(b=>[b.lo,b.hi]));
export const intersectsBox=(a,b)=>a.lo.every((n,i)=>n<=b.hi[i]&&a.hi[i]>=b.lo[i]);
const structural=p=>['primary','secondary'].includes(p.layer);
const face=p=>p.layer==='panel'||p.layer==='finish';
const test=(selector,id,parts)=>typeof selector==='function'?selector(id,parts):selector?.test(id);
const span=(b,i)=>Math.max(.001,b.hi[i]-b.lo[i]);
const gap=(a,b,i)=>Math.max(0,a.lo[i]-b.hi[i],b.lo[i]-a.hi[i]);
function distance(a,b){return Math.hypot(...a.map((v,i)=>v-b[i]));}

function neighboring(a,b){
  const x=a.bounds,y=b.bounds,A=middle(x),B=middle(y);
  const overlap=[0,1].map(i=>Math.min(x.hi[i],y.hi[i])-Math.max(x.lo[i],y.lo[i]));
  // Favor a shared edge over a touching corner or two coincident front/back pieces.
  const axis=Math.abs(B[0]-A[0])/Math.max(span(x,0),span(y,0))>=Math.abs(B[1]-A[1])/Math.max(span(x,1),span(y,1))?0:1;
  const cross=1-axis, common=overlap[cross]/Math.min(span(x,cross),span(y,cross));
  const along=Math.abs(B[axis]-A[axis])/Math.max(.001,(span(x,axis)+span(y,axis))/2);
  const offset=gap(x,y,axis)/Math.min(span(x,axis),span(y,axis));
  const score=offset*2+Math.max(0,.8-common)*4+Math.abs(along-1)*.35+
     gap(x,y,2)/Math.max(.1,span(x,axis))+.15*Math.abs(B[cross]-A[cross])/Math.min(span(x,cross),span(y,cross));
  return {axis,score,connected:common>.12&&along>.18&&offset<1.65};
}
function familyModules(model,def){
  const grouped=new Map();
  for(const [id,parts] of model.units){
    if(!test(def.unit,id,parts))continue;
    const key=def.group?def.group(id,parts):id;if(key==null)continue;
    if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(...parts);
  }
  const modules=[];
  for(const [id,owned] of grouped){
    let pieces=owned.filter(p=>!structural(p)&&(!def.members||def.members(p,owned)!==false));
    if(!pieces.length)continue;
    const faceParts=pieces.filter(face);
    const bounds=mergeBoxes((faceParts.length?faceParts:pieces).map(p=>p.localBounds));
    modules.push({id,owned,pieces,bounds});
  }
  return modules;
}
export class StudySelection{
  constructor(model,study){
    this.model=model;this.study=study;this.owner=new Map();
    this.families=(study.families||[]).map((def,i)=>{
      const modules=familyModules(model,def);
      const family={...def,index:i,modules};
      for(const mod of modules){mod.family=family;for(const p of mod.pieces){if(!this.owner.has(p.id))this.owner.set(p.id,[]);this.owner.get(p.id).push(mod);}}
      return family;
    }).filter(f=>f.modules.length);
    if(!this.families.length)throw Error('No documented panel family in this drawing zone.');
    this.activate(this.families[0]);this.cache=new Map();
  }
  activate(family,unitId,point){
    const q=point||[...this.model.zone.focus,0];
    const modules=family.modules,selected=modules.find(m=>m.id===unitId)||modules.reduce((a,b)=>distance(middle(a.bounds),q)<distance(middle(b.bounds),q)?a:b);
    this.family=family;this.unit=selected;
    const ranked=modules.filter(m=>m!==selected).map(m=>({m,...neighboring(selected,m)})).sort((a,b)=>Number(b.connected)-Number(a.connected)||a.score-b.score);
    let closest=ranked[0];
    if(!closest?.connected||closest.score>.58){
      const other=this.families.filter(f=>f!==family).flatMap(f=>f.modules)
        .filter(m=>gap(selected.bounds,m.bounds,2)<.25)
        .map(m=>({m,...neighboring(selected,m)})).filter(c=>c.connected&&c.score<.48).sort((a,b)=>a.score-b.score)[0];
      if(other&&(!closest||other.score<closest.score))closest=other;
    }
    this.pair=closest?[selected,closest.m]:[selected];this.axis=closest?.axis??0;
    const zone=this.model.zone;
    const u=middle(selected.bounds)[0];
    this.region=zone.regions?.find(r=>u>=r.from&&u<r.to)||{label:zone.label,from:-Infinity,to:Infinity};
    this.cluster=this.families.flatMap(f=>f.modules).filter(m=>this.inRegion(m.bounds));
    this.cache?.clear();
  }
  inRegion(b){
    const x=(b.lo[0]+b.hi[0])/2;
    return x>=this.region.from&&x<this.region.to;
  }
  regionScope(){
    const region=this.region,model=this.model;
    const owned=new Map();
    for(const m of this.cluster)for(const p of m.pieces)if(!owned.has(p.id))owned.set(p.id,m);
    const parts=model.zoneParts.filter(p=>p.localBounds.hi[0]>region.from+1e-6&&p.localBounds.lo[0]<region.to-1e-6);
    const b=mergeBoxes(parts.map(p=>p.localBounds)),bounds={lo:[Math.max(region.from,b.lo[0]),b.lo[1],b.lo[2]],hi:[Math.min(region.to,b.hi[0]),b.hi[1],b.hi[2]]};
    const faceBox=mergeBoxes(this.cluster.map(m=>m.bounds));
    return {units:this.cluster,parts,unitOwner:owned,faceBox,bounds,windows:[bounds]};
  }
  match(p,at){
    if(!p)return null;
    const owners=this.owner.get(p.id);if(owners?.length){const mod=owners.reduce((a,b)=>a.pieces.length<b.pieces.length?a:b);return {family:mod.family,unit:mod};}
    // A distant piece of overview geometry has no construction record at its hit point.
    // Only the region registered at that location can open its panel and attachment sequence.
    if(p.scope!=='zone')return null;
    if(p.scope==='zone'){
      const near=this.families.flatMap(f=>f.modules).sort((a,b)=>distance(middle(a.bounds),at)-distance(middle(b.bounds),at))[0];
      if(near)return {family:near.family,unit:near};
    }
    return null;
  }
  scope(stage,wide=false){
    const key=stage+'-'+wide;if(this.cache?.has(key))return this.cache.get(key);
    if(stage===2||stage===5&&wide){
      const result=this.regionScope();this.cache?.set(key,result);return result;
    }
    const units=stage===3?this.pair:stage===4||stage===5&&!wide?[this.unit]:this.cluster;
    const faceBox=mergeBoxes(units.map(m=>m.bounds)),parts=new Map(),unitOwner=new Map();
    for(const m of units)for(const p of m.pieces){
      if(stage===4&&['fixing','support','joint'].includes(p.layer)&&!this.panelOwned(p,m))continue;
      parts.set(p.id,p);unitOwner.set(p.id,m);
    }
    const bounds={lo:[...faceBox.lo],hi:[...faceBox.hi]};
    const pad=[0,1].map(i=>Math.min(.38,Math.max(.055,span(this.unit.bounds,i)*.09)));
    const depth=Math.min(2.5,Math.max(.65,span(this.unit.bounds,0)*.68,span(this.unit.bounds,2)+.45));
    for(let i=0;i<2;i++){bounds.lo[i]-=pad[i];bounds.hi[i]+=pad[i];}
    bounds.lo[2]=Math.min(bounds.lo[2]-depth,this.model.zone.skin[0]-.12);
    bounds.hi[2]+=.16;
    if(stage!==4){
      const subjects=units.map(m=>({lo:[m.bounds.lo[0]-pad[0],m.bounds.lo[1]-pad[1],bounds.lo[2]],hi:[m.bounds.hi[0]+pad[0],m.bounds.hi[1]+pad[1],bounds.hi[2]]}));
      const hasZoneFrame=this.model.zoneParts.some(p=>structural(p)&&intersectsBox(p.localBounds,bounds));
      for(const p of this.model.parts){
        if(parts.has(p.id)||this.owner.has(p.id)||p.scope==='enclosure')continue;
        if(p.scope==='structure'&&(stage===3||hasZoneFrame))continue;
        if(stage===5&&p.layer==='primary'&&this.family.receiver&&!this.family.receiver(p,units))continue;
        if(structural(p)&&stage===3&&!/girt|batten|mullion|rail|transom|furring|cassette stud/i.test(p.name))continue;
        if(!structural(p)&&!['backing','fixing','joint','support'].includes(p.layer))continue;
        if(!intersectsBox(p.localBounds,bounds)||!subjects.some(b=>intersectsBox(b,p.localBounds)))continue;
        if(this.family.shared&&this.family.shared(p,units)===false)continue;
        parts.set(p.id,p);
      }
      if(stage===5&&![...parts.values()].some(p=>p.layer==='primary')){
        const supports=[...parts.values()].filter(p=>['support','secondary','fixing'].includes(p.layer));
        // Follow a girt or mullion vertically to its actual bearing, even when the panel sits halfway between floors.
        // Retain the registered member and extend the displayed cut only as far as its receiving end.
        const prim=this.model.parts.filter(p=>p.layer==='primary'&&(!this.family.receiver||this.family.receiver(p,units)));
        const ranked=prim.map(p=>{
          const bb=p.localBounds,g=[0,1,2].map(i=>gap(bb,faceBox,i));
          const joins=supports.some(q=>[0,1,2].every(i=>gap(q.localBounds,bb,i)<.14));
          return {p,score:Math.hypot(...g)+(joins?0:3)+(p.scope==='zone'?0:.3),g};
        }).sort((a,b)=>a.score-b.score);
        const first=ranked[0];
        if(first){
          const bb=first.p.localBounds;
          for(let i=0;i<3;i++){
            if(bb.lo[i]>bounds.hi[i])bounds.hi[i]=bb.lo[i]+Math.min(.25,span(bb,i));
            else if(bb.hi[i]<bounds.lo[i])bounds.lo[i]=bb.hi[i]-Math.min(.25,span(bb,i));
          }
          for(const {p,score} of ranked){if(score>first.score+.16)break;if(intersectsBox(p.localBounds,bounds))parts.set(p.id,p);}
          for(const p of this.model.zoneParts){
            if(!['support','secondary','fixing'].includes(p.layer)||this.owner.has(p.id)||!intersectsBox(p.localBounds,bounds))continue;
            if(this.family.shared&&this.family.shared(p,units)===false)continue;
            if(this.family.shared?.(p,units)===true||supports.some(q=>q.unit===p.unit))parts.set(p.id,p);
          }
        }
      }
    }
    const windows=units.map(m=>({lo:[m.bounds.lo[0]-pad[0],m.bounds.lo[1]-pad[1],bounds.lo[2]],hi:[m.bounds.hi[0]+pad[0],m.bounds.hi[1]+pad[1],bounds.hi[2]]}));
    const result={units,windows,parts:[...parts.values()],unitOwner,faceBox,bounds};
    this.cache?.set(key,result);return result;
  }
  panelOwned(p,m){
    if(this.family.members)return this.family.members(p,m.owned)!==false;
    if(p.layer==='support')return /leaf frame|cassette frame|perimeter (frame|channel)|edge frame|stiffener|integral|panel frame|factory/i.test(p.name+' '+p.assembly);
    if(p.layer==='fixing')return /undercut|cast.in|embedded|blind rivet|factory|rear clasp/i.test(p.name);
    return !/field.applied|site.applied|backer rod|between |at shared|vertical seam between/i.test(p.name);
  }
}
