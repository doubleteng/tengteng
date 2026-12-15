import {attachmentRows} from './panel-attachment.js';
import {middle,mergeBoxes} from './study-selection.js';

import {panelIndex} from './panel-index.js';
import {repeatedPanel,cassetteFields} from './repeated-panel.js';
import {unfold,fastener} from './normal-explosion.js';
import {split,limits,indexed} from './solid-section.js';
import {GeometryBuilder} from './geometry.js';

// Use the wall coordinate system of the panel, never of a clicked fastener.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
const size=(b,i)=>b.hi[i]-b.lo[i];
function axes(model,p,eye,selected){
  const a=model.geometry.batches.get(p.key).pos;
  let n=[0,0,1],largest=0;
  // A pick can land on the thin return. Use the main face for the axes.
  for(let i=p.start;i<p.end;i+=9){
    const x=a[i+3]-a[i],y=a[i+4]-a[i+1],z=a[i+5]-a[i+2];
    const X=a[i+6]-a[i],Y=a[i+7]-a[i+1],Z=a[i+8]-a[i+2];
    const v=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],area=Math.hypot(...v);
    const rank=area;
    if(rank>largest){largest=rank;n=unit(v);}
  }
  // The broad face of a horizontal sunshade can point up, and the
  // broad face of a fin can be perpendicular to the wall. In those cases
  // derive the wall direction from the run or the repeated upright.
  const width=Math.hypot(size(p.bb,0),size(p.bb,2)),height=size(p.bb,1);
  const long=/^(?:Horizontal screen strip|Folded metal strip|Spruce screen|Dichroic glass blade|GRC screen fin)$/.test(p.name);
  if(long&&width>height*1.7){
    let length=0;
    const l=p.lines;
    for(let i=0;i<l.length;i+=6){
      const x=l[i+3]-l[i],z=l[i+5]-l[i+2],d=Math.hypot(x,z);
      if(d>length){length=d;n=unit([-z,0,x]);}
    }
  }else if(long&&height>width*1.7){
    const c=middle(p.bb);
    let closest=Infinity;
    for(const q of model.parts){
      if(q.name!==p.name||q===p)continue;
      const [x,y,z]=sub(middle(q.bb),c),d=Math.hypot(x,z);
      if(Math.abs(y)>.3*height||d<.035||d>6||d>=closest)continue;
      closest=d;n=unit([-z,0,x]);
    }
  }
  // The façade plane is defined by the track / supporting plane. Folded
  // leaves and sloping blades must not set their own pull-apart directions.
  const track=selected.trim.find(q=>q.name==='Shutter track');
  if(track){
    let longest=0;
    for(let i=0;i<track.lines.length;i+=6){
      const dx=track.lines[i+3]-track.lines[i],dz=track.lines[i+5]-track.lines[i+2];
      const d=Math.hypot(dx,dz);
      if(d>longest){longest=d;n=unit([-dz,0,dx]);}
    }
  }
  const back=[...selected.body,...selected.trim].find(q=>/^(Wall backing|Insulated wall|Opaque backing|Precast backup|Screen support rail)$/.test(q.name));
  const outside=back?sub(selected.c,middle(back.bb)):sub(selected.c,middle(model.bounds));
  const outward=Math.abs(n[1])>.98?n[1]:Math.abs(dot(n,outside))>.012?dot(n,outside):dot(n,eye);
  if(outward<0)n=n.map(v=>-v);
  const u=Math.abs(n[1])>.985?unit([1,-n[0]/n[1],0]):unit([n[2],0,-n[0]]);
  return [u,unit([n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]),n];
}
function projected(model,p,o,basis){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity),a=model.geometry.batches.get(p.key).pos;
  for(let j=p.start;j<p.end;j+=3){
    const x=a[j]-o[0],y=a[j+1]-o[1],z=a[j+2]-o[2];
    for(let i=0;i<3;i++){
      const b=basis[i],d=x*b[0]+y*b[1]+z*b[2];
      if(d<lo[i])lo[i]=d;if(d>hi[i])hi[i]=d;
    }
  }
  return {lo,hi};
}
function neighbor(m,others){
  const a=m.bounds,c=middle(a);
  let best=Infinity,found=null;
  for(const q of others){
    if(q===m)continue;
    const b=q.bounds,d=sub(middle(b),c);
    if(Math.abs(d[2])>Math.min(.8,.18+size(a,2)*.65))continue;
    for(const i of [0,1]){
      const j=1-i,step=(size(a,i)+size(b,i))*.5;
      const overlap=Math.min(a.hi[j],b.hi[j])-Math.max(a.lo[j],b.lo[j]);
      if(overlap<.24*Math.min(size(a,j),size(b,j))||Math.abs(d[i])<step*.48)continue;
      const gap=Math.abs(d[i])-step;
      if(gap<-.25*step||gap>Math.max(.38,Math.min(1.2,step*.7)))continue;
      const score=Math.abs(gap)+Math.abs(d[j])*.3+Math.abs(d[2])*1.5+(m.family===q.family?0:.25);
      if(score<best){best=score;found={q,i};}
    }
  }
  return found;
}
function localFaces(model,p,origin,basis){
  const data=model.geometry.batches.get(p.key).pos,polygons=[];
  for(let i=p.start;i<p.end;i+=9)polygons.push([0,3,6].map(k=>{
    const q=sub(data.slice(i+k,i+k+3),origin);
    return basis.map(a=>dot(a,q));
  }));
  return polygons;
}
function cutSolid(p,origin,basis,polygons){
  const [vs,fs]=indexed(polygons);if(!fs.length)return null;
  const verts=vs.map(q=>origin.map((x,j)=>x+q[0]*basis[0][j]+q[1]*basis[1][j]+q[2]*basis[2][j]));
  const g=new GeometryBuilder();g.mesh(p.name,verts,fs,p.color);
  const result=[...g.batches.values()][0];if(!result?.pos.length)return null;
  return {localBox:limits(vs),base:limits(verts),clipped:{pos:result.pos}};
}
// A cut through a shared mullion has two sides. The inner portion stays
// with the panel at both scales. Keep the complementary solids separately
// so the support can reach the floor without a second copy through the panel.
function section(model,p,origin,basis,box,foot){
  const outside=[0,1,2].some(i=>box.lo[i]<foot.lo[i]-.1||box.hi[i]>foot.hi[i]+.1);
  if(!outside)return {localBox:box,base:p.bb};
  let polygons=localFaces(model,p,origin,basis);
  const tails=[];
  for(const i of [0,1,2]){
    if(box.lo[i]<foot.lo[i]){
      const [lower,upper]=split(polygons,i,foot.lo[i]);
      tails.push(...lower);polygons=upper;
    }
    if(!polygons.length)return null;
    if(box.hi[i]>foot.hi[i]){
      const [lower,upper]=split(polygons,i,foot.hi[i]);
      tails.push(...upper);polygons=lower;
    }
    if(!polygons.length)return null;
  }
  const inside=cutSolid(p,origin,basis,polygons);
  if(inside&&tails.length)inside.remainder=()=>cutSolid(p,origin,basis,tails);
  return inside;
}

export class SurfaceSelection{
  constructor(model,selected,direction){
    this.surface=true;this.model=model;
    const seed=this.seed=selected.seed,eye=unit(direction).map(v=>+v.toFixed(5));
    this.eye=eye;this.address=[seed.id,...eye].join(',');
    const origin=selected.c,basis=this.basis=axes(model,seed,eye,selected);
    const [u,,n]=basis;
    const boxes=this.boxes=new Map();
    const box=p=>{
      if(!boxes.has(p))boxes.set(p,projected(model,p,origin,basis));
      return boxes.get(p);
    };
    const focus=mergeBoxes(selected.faces.map(box));
    const limits=[Math.max(4,size(focus,0)*2.4),Math.max(4,size(focus,1)*2),Math.max(1.1,size(focus,2)+.45)];
    const families=new Map();
    const index=panelIndex(model);
    this.cluster=[];
    for(const g of index.panels){
      const d=sub(g.c,origin);
      if(g!==selected&&basis.some((b,i)=>Math.abs(dot(d,b))>limits[i]))continue;
      const bounds=mergeBoxes(g.faces.map(box));
      if(g!==selected&&(size(bounds,2)>Math.max(.68,size(focus,2)+.25)||[0,1].some(i=>size(bounds,i)>limits[i]*2)))continue;
      if(!families.has(g.label))families.set(g.label,{label:g.label,index:100+families.size,modules:[]});
      const family=families.get(g.label);
      const trim=g.trim.filter(p=>{
        const b=box(p);
        return [0,1,2].every(i=>Math.max(bounds.lo[i]-b.hi[i],b.lo[i]-bounds.hi[i])<(i===2?.48:.105));
      });
      const pieces=[...g.body,...trim];
      const m={family,id:'panel-'+g.seed.id,pieces,owned:pieces,body:g.body,trim,bounds,seed:g.seed,group:g};
      family.modules.push(m);this.cluster.push(m);
      if(g===selected)this.origin=m;
    }
    this.families=[...families.values()];
    this.zone={label:selected.label,origin,along:[u[0],u[2]],outward:[n[0],n[2]]};
    this.jointFrame={basis,zone:this.zone};
    this.activatePanel(this.origin.family,this.origin.id);
  }
  // The face on the far side of a joint may turn away from the first
  // one. Its own plane defines glazing thickness, cuts and fixing axes.
  // Keep the first pick and numbering as the permanent joint address.
  viewFor(m){
    if(m===this.origin)return this;
    return m.view??=new SurfaceSelection(this.model,m.group,this.eye);
  }
  activatePanel(family,unitId){
    this.unit=family.modules.find(m=>m.id===unitId)||this.origin;
    this.family=this.unit.family;
    this.focus=this.unit===this.origin?null:this.viewFor(this.unit);
    const frame=this.focus||this.jointFrame;
    this.basis=frame.basis;this.zone=frame.zone;
    const other=neighbor(this.unit,this.cluster);
    this.pair=other?[this.unit,other.q]:[this.unit];this.axis=other?.i??0;
  }
  isOtherFace(p){
    return panelIndex(this.model).owners.get(p.id)?.some(g=>g.faces.includes(p)&&g.seed!==this.unit.seed);
  }
  hasBacking(){
    if(this.focus)return this.focus.hasBacking();
    return this.unit.pieces.some(p=>{
      const q=this.model.parts[p.next];
      return q&&!q.frame&&!this.unit.pieces.includes(q)&&
        !panelIndex(this.model).owners.get(q.id)?.some(g=>g.faces.includes(q));
    });
  }
  panelRows(m=this.unit){
    if(!m.rows)m.rows=m===this.origin?this.buildRows([m],false):
      this.viewFor(m).panelRows().map(r=>({...r,owner:m}));
    return m.rows;
  }
  continuations(panel){
    const {model,unit,basis,zone}=this;
    if(unit.tails)return unit.tails;
    const tails=unit.tails=[];
    const retain=(source,solid,backing=false)=>{
      if(!solid)return;
      const id=-(model.parts.length*(model.parts.length+1)+source.id+1);
      const p={...source,bb:solid.base,localBounds:solid.localBox,id,uid:source.uid+'/behind'};
      if(backing)Object.assign(p,{layer:'backing',name:'Wall backing',color:'#bfc4c3'});
      tails.push({...solid,p,continuation:true,owner:null,frameContext:false,delta:[0,0,0]});
    };
    for(const r of panel)if(r.remainder)retain(r.p,r.remainder());
    // These two schedules combine the facing and the wall in one solid.
    // Keep only its original depth behind the folded sheet. The front
    // part has already been replaced by the project detail in Layers.
    if(panel.some(r=>r.repeat)&&['Metal panel','Copper rainscreen'].includes(unit.seed.name)){
      const rear=Math.min(...panel.filter(r=>r.repeat&&!fastener(r.p)).map(r=>r.localBox.lo[2]));
      const original=localFaces(model,unit.seed,zone.origin,basis);
      const [back]=split(original,2,rear);
      if(back.length)retain(unit.seed,cutSolid(unit.seed,zone.origin,basis,back),true);
    }
    return tails;
  }
  rows(stage,wall){
    if(this.focus){
      const view=this.focus;
      // Retain the same physical IDs and solids, including clipped rails.
      // Only translate the local owner back to the bookmarked pair.
      return view.rows(stage,wall).map(r=>r.owner===view.unit?{...r,owner:this.unit}:r);
    }
    if(stage===5)return attachmentRows(this,this.panelRows());
    const rows=stage===3?this.buildRows(this.pair,false):wall?
      this.buildRows([this.unit],true):this.panelRows().map(r=>({...r}));
    unfold(rows,this);return rows;
  }
  buildRows(units,wall){
    const {model,unit,basis}=this;
    const items=new Map(),zero=[0,0,0];
    const add=(p,owner,props={})=>{
      if(items.has(p.id))return;
      items.set(p.id,{p,base:p.bb,owner,delta:zero,frameContext:p.frame,
        localBox:this.boxes.get(p)||p.localBounds,...props});
    };
    for(const m of units){
      if(m.detail===undefined){
        if(m===this.origin)m.detail=cassetteFields(this,m)||repeatedPanel(this,m)||null;
        else {
          // The joint needs one common depth axis, but the neighbour's
          // triangles must be identical to a direct pick on that panel.
          m.detail=this.panelRows(m).filter(r=>r.repeat).map(r=>{
            const pos=r.clipped.pos,origin=this.zone.origin;
            const points=[];
            for(let j=0;j<pos.length;j+=3){
              const d=[pos[j]-origin[0],pos[j+1]-origin[1],pos[j+2]-origin[2]];
              points.push(basis.map(axis=>dot(d,axis)));
            }
            const localBox=limits(points);
            return {...r,localBox,datum:r.datum==null?undefined:localBox.hi[2]};
          });
        }
      }
      for(const r of m.detail||[])items.set(r.p.id,{...r});
    }
    for(const m of units)for(const p of m.body)add(p,m);
    const body=mergeBoxes(units.map(m=>m.bounds));
    const pad=[.086,.086,.6];
    const foot={lo:body.lo.map((x,i)=>x-pad[i]),hi:body.hi.map((x,i)=>x+pad[i])};
    const include=(p,owner)=>{
      if(!p||items.has(p.id))return;
      const b=this.boxes.get(p)||projected(model,p,this.zone.origin,basis);
      if(b.lo.some((v,i)=>v>foot.hi[i]||b.hi[i]<foot.lo[i]))return;
      const view=section(model,p,this.zone.origin,basis,b,foot);
      if(view)add(p,owner,view);
    };
    for(const m of units)for(const p of m.trim)include(p,m);
    if(wall)for(const p of unit.pieces){
      let q=model.parts[p.next];
      while(q&&!items.has(q.id)&&!q.frame){
        if(panelIndex(model).owners.get(q.id)?.some(g=>g.faces.includes(q)))break;
        include(q,null);
        if(!items.has(q.id))break;
        q=model.parts[q.next];
      }
    }
    return [...items.values()];
  }
}
