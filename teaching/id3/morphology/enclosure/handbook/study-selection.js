import {annotation} from './material-labels.js';
import {panelMembers} from './panel-assembly.js';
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
  const across=a.family.across&&axis===1?.45:0;
  const score=across+offset*2+Math.max(0,.8-common)*4+Math.abs(along-1)*.35+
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
      for(const mod of modules)mod.family=family;
      return family;
    }).filter(f=>f.modules.length);
    if(!this.families.length)throw Error('No documented panel family in this drawing zone.');
    // A publication can describe both a factory panel and its smaller parts.
    // Use the explicit fabrication groups, regardless of family order or the
    // number of polygons that happened to survive a cut through the wall.
    const all=this.families.flatMap(f=>f.modules),parent=new Map();
    for(const m of all)if(m.family.group)for(const p of m.owned)parent.set(p.id,m);
    for(const m of all){
      const container=parent.get(m.pieces[0].id);
      m.panel=container&&m.pieces.every(p=>parent.get(p.id)===container)?container:m;
    }
    const byId=new Map(all.map(m=>[m.id,m]));
    for(const m of all){
      if(m.family.label==='Applied coloured fin')m.panel=this.families[0].modules.find(q=>q.id===m.id)||m;
      if(m.family.label==='Vertical cladding board'){
        const x=middle(m.bounds)[0];
        m.panel=this.families.find(f=>f.label.startsWith('Opaque framed wall'))?.modules
          .find(q=>q.bounds.lo[0]-.025<=x&&x<=q.bounds.hi[0]+.025)||m;
      }
      if(m.family.label==='Window shading blade')m.panel=byId.get(m.id.replace(/^W-/,'window-'))||m;
      if(m.panel!==m){
        const root=m.panel;
        for(const p of m.pieces)if(!root.pieces.includes(p))root.pieces.push(p);
      }
    }
    model.studyFamilies=this.families;
    this.panels=all.filter(m=>m===m.panel&&m.family.label!=='Balcony deck board');
    this.byPart=new Map();
    for(const m of this.panels){
      // Individual retainers are registered to the same station as the
      // sheet, even though the drawing lists them in a separate schedule.
      for(const tag of ['retainer-','shade-'])for(const p of model.units.get(tag+m.id)||[]){
        if(!p.frame&&!structural(p))m.pieces.push(p);
      }
      if(['Moulded repository precast unit','Copper portal lining','Three-window transport cassette','Riveted composite rainscreen sheet'].includes(m.family.label))
        m.pieces=m.owned.filter(p=>!structural(p)&&!p.frame);
      const skin=m.pieces.filter(face);
      m.bounds=mergeBoxes((skin.length?skin:m.pieces).map(p=>p.localBounds));
      for(const p of m.owned){
        if(!this.byPart.has(p.id))this.byPart.set(p.id,[]);
        this.byPart.get(p.id).push(m);
      }
      for(const p of m.pieces){
        if(!this.owner.has(p.id))this.owner.set(p.id,[]);
        this.owner.get(p.id).push(m);
      }
    }
    this.activatePanel(this.families[0]);this.cache=new Map();
  }
  activatePanel(family,id,point){
    const target=family.modules.find(m=>m.id===id);
    const at=point||[...this.model.zone.focus,0];
    const nearest=target||family.modules.reduce((a,b)=>distance(middle(a.bounds),at)<distance(middle(b.bounds),at)?a:b);
    const panel=this.panels.includes(nearest.panel)?nearest.panel:this.panels[0];
    this.activate(panel.family,panel.id,point);
  }
  activate(family,unitId,point){
    const q=point||[...this.model.zone.focus,0];
    const modules=family.modules,selected=modules.find(m=>m.id===unitId)||modules.reduce((a,b)=>distance(middle(a.bounds),q)<distance(middle(b.bounds),q)?a:b);
    this.family=family;this.unit=selected;
    const whole=this.panels.includes(selected);
    const candidates=whole?this.panels:this.families.flatMap(f=>f.modules);
    const ranked=candidates.filter(m=>m.family===family).filter(m=>m!==selected).map(m=>({m,...neighboring(selected,m)})).sort((a,b)=>Number(b.connected)-Number(a.connected)||a.score-b.score);
    let closest=ranked[0];
    if(!closest?.connected||closest.score>.58){
      const other=candidates.filter(m=>m.family!==family&&m.panel!==selected.panel)
        .filter(m=>gap(selected.bounds,m.bounds,2)<.25)
        .map(m=>({m,...neighboring(selected,m)})).filter(c=>c.connected&&c.score<.48).sort((a,b)=>a.score-b.score)[0];
      if(other&&(!closest||other.score<closest.score))closest=other;
    }
    this.pair=closest?[selected,closest.m]:[selected];this.axis=closest?.axis??0;
    this.cache?.clear();
  }
  match(p,at){
    if(!p||p.frame||p.scope!=='zone'||/^Balcony .* \/ board /.test(p.unit))return null;
    at=at||middle(p.localBounds);
    // Match a face first, then its registered fittings. For a shared post
    // choose between the adjacent panels at the picked height on the post.
    const owners=this.owner.get(p.id)||this.byPart.get(p.id);
    if(!owners&&/guard|parquet|deck board|floor finish|screed/i.test(p.name))return null;
    let unit=null,best=Infinity;
    for(const m of owners||this.panels){
      const d=at.map((x,i)=>Math.max(0,m.bounds.lo[i]-x,x-m.bounds.hi[i]));
      if(!owners&&(d[0]>.32||d[1]>.4||d[2]>1.1))continue;
      const score=Math.hypot(d[0],d[1],.5*d[2])+.001*distance(middle(m.bounds),at);
      if(score<best){best=score;unit=m;}
    }
    return unit?{family:unit.family,unit}:null;
  }
  panelRows(unit=this.unit){
    if(!unit.rows){
      const members=new Set(panelMembers(unit));
      if(unit.family.panelNeighbors)for(const p of this.model.zoneParts){
        if(unit.family.panelNeighbors(p,unit))members.add(p);
      }
      unit.rows=[...members].filter(p=>!p.frame).map(p=>({
        p,owner:unit,base:p.bb,localBox:p.localBounds,info:annotation(p,unit.family),delta:[0,0,0]
      }));
    }
    return unit.rows;
  }
  scope(stage,wide=false){
    const key=stage+'-'+wide;if(this.cache?.has(key))return this.cache.get(key);
    const units=stage===3?this.pair:[this.unit];
    const faceBox=mergeBoxes(units.map(m=>m.bounds)),parts=new Map(),unitOwner=new Map();
    for(const m of units)for(const {p} of this.panelRows(m)){
      if(parts.has(p.id))continue;
      parts.set(p.id,p);unitOwner.set(p.id,m);
    }
    // A joint also exposes the shared seals and fittings. A click on
    // one of those still identifies the panel it was registered with.
    if(stage===3)for(const m of units)for(const p of m.pieces){
      if(!parts.has(p.id)){parts.set(p.id,p);unitOwner.set(p.id,m);}
    }
    if(stage===5)for(const p of this.unit.pieces)parts.set(p.id,p);
    const bounds={lo:[...faceBox.lo],hi:[...faceBox.hi]};
    const pad=[0,1].map(i=>Math.min(.38,Math.max(.055,span(this.unit.bounds,i)*.09)));
    const depth=Math.min(2.5,Math.max(.65,span(this.unit.bounds,0)*.68,span(this.unit.bounds,2)+.45));
    for(let i=0;i<2;i++){bounds.lo[i]-=pad[i];bounds.hi[i]+=pad[i];}
    bounds.lo[2]=Math.min(bounds.lo[2]-depth,this.model.zone.skin[0]-.12);
    bounds.hi[2]+=.16;
    if(stage!==4){
      const subjects=units.map(m=>({lo:[m.bounds.lo[0]-pad[0],m.bounds.lo[1]-pad[1],bounds.lo[2]],hi:[m.bounds.hi[0]+pad[0],m.bounds.hi[1]+pad[1],bounds.hi[2]]}));
      for(const p of this.model.parts){
        if(parts.has(p.id)||this.owner.has(p.id)||p.scope==='enclosure')continue;
        if(p.frame||p.scope==='structure')continue;
        if(stage===5&&p.layer==='primary'&&this.family.receiver&&!this.family.receiver(p,units))continue;
        if(structural(p)&&stage===3&&!/girt|batten|mullion|rail|transom|furring|cassette stud/i.test(p.name))continue;
        if(!structural(p)&&!['backing','fixing','joint','support'].includes(p.layer))continue;
        if(!intersectsBox(p.localBounds,bounds)||!subjects.some(b=>intersectsBox(b,p.localBounds)))continue;
        if(this.family.shared&&this.family.shared(p,units)===false)continue;
        parts.set(p.id,p);
      }
    }
    const windows=units.map(m=>({lo:[m.bounds.lo[0]-pad[0],m.bounds.lo[1]-pad[1],bounds.lo[2]],hi:[m.bounds.hi[0]+pad[0],m.bounds.hi[1]+pad[1],bounds.hi[2]]}));
    const result={units,windows,parts:[...parts.values()],unitOwner,faceBox,bounds};
    this.cache?.set(key,result);return result;
  }
}
