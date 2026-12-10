import polygons from './vendor/polygon-clipping.js';
import * as T from '../../../lib/three.module.min.js';

export function planPrism(polygon,ys){
  const rings=polygon.map(r=>r.slice(0,-1)),flat=rings.flat(),n=flat.length;
  const vertices=ys.flatMap(y=>flat.map(([x,z])=>[x,y,z]));
  const projected=rings.map(r=>r.map(p=>new T.Vector2(...p)));
  const triangles=T.ShapeUtils.triangulateShape(projected[0],projected.slice(1));
  const fs=triangles.flatMap(([a,b,c])=>[[a,b,c],[c+n,b+n,a+n]]);
  let j=0;
  for(const ring of rings){
    for(let i=0;i<ring.length;i++){const a=j+i,b=j+(i+1)%ring.length;fs.push([a,a+n,b+n,b]);}
    j+=ring.length;
  }
  return [vertices,fs];
}

export function hollowJamb(g,name,x,z,bottom,top,width,depth,gauge,color){
  const ring=(a,b)=>[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b],[x-a,z-b]];
  const outside=ring(width/2,depth/2),inside=ring(width/2-gauge,depth/2-gauge).reverse();
  g.mesh(name,...planPrism([outside,inside],[bottom,top]),color);
}

// Strip boundaries used to draw shafts are construction lines, not joints in a cast floor.
export function structuralPlates(receive){
  const groups=new Map();
  function collect(name,v,faces,color){
    if(!/floor|slab|plate|roof|court|gallery|concrete topping/i.test(name)||
       /panel|joist|flange|rib|beam|girder|post|column|truss|sheet|box|cassette|precast|tee|tr[äa]8|skin|frame|channel|landing|stair waist|wall|profiled|trimmer|rafter|metal deck|bearing/i.test(name)){
       receive(name,v,faces,color);return;
    }
    const ys=[...new Set(v.map(p=>p[1]))].sort((a,b)=>a-b);
    if(ys.length!==2||ys[1]-ys[0]>.85){receive(name,v,faces,color);return;}
    const top=faces.filter(f=>f.every(i=>v[i][1]===ys[1])).map(f=>f.map(i=>[v[i][0],v[i][2]]));
    if(!top.length){receive(name,v,faces,color);return;}
    const key=[name,color,...ys].join('|');
    if(!groups.has(key))groups.set(key,{name,color,ys,top:[],original:[]});
    const g=groups.get(key);g.top.push(...top);g.original.push([name,v,faces,color]);
  }
  function flush(){
    for(const g of groups.values()){
      if(g.original.length===1){receive(...g.original[0]);continue;}
      // Round sub-micron tracing noise before the planar union.
      const outlines=g.top.map(r=>[r.map(p=>p.map(n=>Math.round(n*1e7)/1e7))]);
      for(const polygon of polygons.union(...outlines)){
        const [vertices,fs]=planPrism(polygon,g.ys);
        receive(g.name,vertices,fs,g.color);
      }
    }
  }
  return {collect,flush};
}
