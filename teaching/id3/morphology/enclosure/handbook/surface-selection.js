import {middle,mergeBoxes} from './study-selection.js';

// Outside the detailed assemblies, use the actual solids under the cursor.
// Work in the plane of the selected wall, even on oblique or folded elevations.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
const size=(b,i)=>b.hi[i]-b.lo[i];
function axes(model,p,eye){
  const a=model.geometry.batches.get(p.key).pos;
  let n=[0,0,1],largest=0;
  // A pick can land on the thin return. Use the main face for the axes.
  for(let i=p.start;i<p.end;i+=9){
    const x=a[i+3]-a[i],y=a[i+4]-a[i+1],z=a[i+5]-a[i+2];
    const X=a[i+6]-a[i],Y=a[i+7]-a[i+1],Z=a[i+8]-a[i+2];
    const v=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],area=Math.hypot(...v);
    const rank=area*.35+Math.abs(dot(v,eye));
    if(rank>largest){largest=rank;n=unit(v);}
  }
  // The broad face of a horizontal sunshade can point up, and the
  // broad face of a fin can be perpendicular to the wall. In those cases
  // derive the wall direction from the run or the repeated upright.
  const width=Math.hypot(size(p.bb,0),size(p.bb,2)),height=size(p.bb,1);
  const long=/strip|carrier|slat|mullion|transom|fin\b|post|louver|screen|batten|rail|flashing|fold|shutter|blade|sill|lintel/i.test(p.name);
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
  if(dot(n,eye)<0)n=n.map(v=>-v);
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
      if(gap>Math.max(.38,Math.min(1.2,step*.7)))continue;
      const score=Math.abs(gap)+Math.abs(d[j])*.3+Math.abs(d[2])*1.5+(m.family===q.family?0:.25);
      if(score<best){best=score;found={q,i};}
    }
  }
  return found;
}
export class SurfaceSelection{
  constructor(model,seed,direction){
    this.surface=true;this.model=model;this.seed=seed;
    const eye=unit(direction).map(v=>+v.toFixed(5));
    this.address=[seed.id,...eye].join(',');
    const origin=middle(seed.bb),basis=this.basis=axes(model,seed,eye);
    const [u,,n]=basis;
    const box=projected(model,seed,origin,basis);
    const limits=[Math.max(5,Math.min(15,size(box,0)*2.4)),Math.max(4,Math.min(10,size(box,1)*1.8)),Math.min(1.5,Math.max(.7,size(box,2)+.45))];
    const families=new Map();this.owner=new Map();
    for(const p of model.parts){
      // A load-bearing façade (e.g. a brick pier) and the windows in it
      // belong in one view, although their structural roles differ.
      if(p!==seed&&p.frame&&!seed.frame&&!/brick|lintel|pier|bearing wall|sill/i.test(p.name))continue;
      if(p!==seed&&p.scope==='zone'&&seed.scope!=='zone')continue;
      const d=sub(middle(p.bb),origin);
      if(p!==seed&&basis.some((b,i)=>Math.abs(dot(d,b))>limits[i]))continue;
      const bounds=p===seed?box:projected(model,p,origin,basis);
      if(p!==seed&&(size(bounds,2)>2*limits[2]||[0,1].some(i=>size(bounds,i)>2.6*limits[i])))continue;
      if(!families.has(p.name))families.set(p.name,{label:p.name,index:100+families.size,modules:[]});
      const family=families.get(p.name);
      const m={family,id:'part-'+p.id,pieces:[p],owned:[p],bounds};
      this.owner.set(p.id,m);family.modules.push(m);
    }
    this.families=[...families.values()];this.cluster=[...this.owner.values()];
    const bounds=mergeBoxes(this.cluster.map(m=>m.bounds));
    this.zone={label:seed.name,origin,along:[u[0],u[2]],outward:[n[0],n[2]],extent:[bounds.lo[0],bounds.hi[0]]};
    const initial=this.owner.get(seed.id);
    this.activate(initial.family,initial.id);
  }
  match(p){
    const unit=this.owner.get(p.id);
    return unit?{unit,family:unit.family}:null;
  }
  activate(family,unitId,point=[0,0,0]){
    const dist=m=>Math.hypot(...sub(middle(m.bounds),point));
    this.family=family;
    this.unit=family.modules.find(m=>m.id===unitId)||family.modules.reduce((a,b)=>dist(a)<dist(b)?a:b);
    const other=neighbor(this.unit,this.cluster);
    this.pair=other?[this.unit,other.q]:[this.unit];this.axis=other?.i??0;
  }
  rows(stage,wall){
    const {model,unit,pair,axis,basis}=this;
    const items=new Map(),zero=[0,0,0];
    const add=(p,owner,delta=zero)=>items.set(p.id,{p,base:p.bb,owner,delta,frameContext:p.frame});
    if(stage===2)return model.parts.map(p=>({p,base:p.bb,context:!this.owner.has(p.id),delta:zero}));
    const move=(axis,d)=>basis[axis].map(v=>v*d);
    const spacing=Math.min(.46,Math.max(.055,Math.min(size(unit.bounds,0),size(unit.bounds,1))*.2));
    if(stage===3){
      const sign=pair[1]?Math.sign(middle(pair[1].bounds)[axis]-middle(unit.bounds)[axis]):0;
      for(const m of pair)add(m.pieces[0],m,move(axis,sign*(m===unit?-1:1)*spacing));
    }else{
      const first=unit.pieces[0];
      if(stage===5)for(const p of model.frame)add(p,null);
      // Use the physical contact chain stored for this piece. Do not borrow a
      // bracket or an exploded assembly from a different side of the building.
      const chain=[first],seen=new Set(chain);
      if(stage===5||wall){
        let q=first;
        while(!q.frame&&(q=model.parts[q.next])&&!seen.has(q)){
          if(stage===4&&(q.frame||!this.owner.has(q.id)||q.name===first.name))break;
          chain.push(q);seen.add(q);
        }
      }
      for(const [j,p] of chain.entries()){
        const shift=p.frame?0:stage===5?Math.min(3,chain.length-j-1)*spacing:(chain.length-1-j)*spacing;
        add(p,p===first?unit:null,move(2,shift));
      }
    }
    return [...items.values()];
  }
}
