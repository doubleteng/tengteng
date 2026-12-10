import * as T from '../../../lib/three.module.min.js';

// Report geometric contact in the modeled assembly, independently of the project's load path.
const tolerance=.001;
function overlap(a,b){return a.lo.every((v,i)=>v<=b.hi[i]+tolerance&&a.hi[i]>=b.lo[i]-tolerance);}
function triangles(model,p){
  if(p.contactTriangles)return p.contactTriangles;
  const a=model.geometry.batches.get(p.key).pos,out=[];
  for(let i=p.start;i<p.end;i+=9){
    const v=[0,3,6].map(j=>new T.Vector3(a[i+j],a[i+j+1],a[i+j+2]));
    const lo=[0,1,2].map(k=>Math.min(...v.map(p=>p.getComponent(k))));
    const hi=[0,1,2].map(k=>Math.max(...v.map(p=>p.getComponent(k))));
    out.push({v,bb:{lo,hi},t:new T.Triangle(...v)});
  }
  p.contactTriangles=out;return out;
}
const nearest=new T.Vector3(),ray=new T.Ray(),direction=new T.Vector3(),hit=new T.Vector3();
function touchesTriangle(a,b){
  if(!overlap(a.bb,b.bb))return false;
  for(const [from,to] of [[a,b],[b,a]]){
    for(let j=0;j<3;j++){
      const x=from.v[j],y=from.v[(j+1)%3];
      if(to.t.closestPointToPoint(x,nearest).distanceToSquared(x)<=tolerance*tolerance)return true;
      direction.subVectors(y,x);const len=direction.length();if(!len)continue;
      ray.set(x,direction.multiplyScalar(1/len));
      if(ray.intersectTriangle(...to.v,false,hit)&&hit.distanceTo(x)<=len+tolerance)return true;
      for(let k=0;k<3;k++){
        const dist=ray.distanceSqToSegment(to.v[k],to.v[(k+1)%3],nearest,hit);
        if(dist<=tolerance*tolerance&&nearest.distanceTo(x)<=len+tolerance)return true;
      }
    }
  }
  return false;
}
export function contacts(model,p){
  if(!p||p.scope!=='zone')return [];
  if(p.contacts)return p.contacts;
  const selected=triangles(model,p),found=[];
  for(const q of model.zoneParts){
    if(q.id===p.id||!overlap(q.bb,p.bb))continue;
    const neighbor=triangles(model,q);
    if(selected.some(a=>neighbor.some(b=>touchesTriangle(a,b))))found.push(q);
  }
  // Group identical items from one assembly so a row of fixings does not bury the receiver.
  const groups=new Map();
  for(const q of found){
    const key=[q.layer,q.unit,q.name].join('|');if(!groups.has(key))groups.set(key,q);
  }
  p.contacts=[...groups.values()].sort((a,b)=>Number(a.layer===p.layer)-Number(b.layer===p.layer)||a.id-b.id);
  return p.contacts;
}
