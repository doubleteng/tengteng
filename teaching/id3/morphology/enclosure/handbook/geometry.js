import * as T from '../../../lib/three.module.min.js';

import {stitchTriangles} from './solid-edges.js';

const xyz = p => new T.Vector3(...p);
const triple = v => [v.x, v.y, v.z];

export function triangulate(points) {
  if (points.length === 3) return [[0,1,2]];
  const normal = new T.Vector3();
  for(let i=0;i<points.length;i++) {
    const a=xyz(points[i]), b=xyz(points[(i+1)%points.length]);
    normal.add(a.cross(b));
  }
  const n=normal.toArray().map(Math.abs), drop=n.indexOf(Math.max(...n));
  const flat=points.map(p=>new T.Vector2(p[(drop+1)%3],p[(drop+2)%3]));
  const tris=T.ShapeUtils.triangulateShape(flat, []);
  return normal.getComponent(drop)<0?tris.map(([a,b,c])=>[a,c,b]):tris;
}

const cube = [
  [-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],
  [-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]
];
const cubeFaces = [[3,2,1,0],[4,5,6,7],[0,4,7,3],[1,2,6,5],[0,1,5,4],[3,7,6,2]];

// Keep a face-to-part index, so a merged draw call still supports individual inspection.
export class GeometryBuilder {
  constructor() { this.parts=[]; this.batches=new Map(); }
  mesh(name, vertices, faces, color) {
    if (!vertices.length || !faces.length) return;
    const id=this.parts.length;
    const hex=new T.Color(color).getHexString();
    const key=(this.role||'component')+'-'+hex;
    if (!this.batches.has(key)) this.batches.set(key,{pos:[],edges:[],ids:[],color:'#'+hex,role:this.role});
    const batch=this.batches.get(key), start=batch.pos.length;
    const edgeMap=new Map(), tag=vertices.map(p=>p.map(x=>Math.round(x*100000)).join(','));
    for(const face of faces) {
      const polygon=face.map(i=>vertices[i]);
      const triangles=triangulate(polygon);
      for(const [a,b,c] of triangles) {
        if(xyz(polygon[b]).sub(xyz(polygon[a])).cross(xyz(polygon[c]).sub(xyz(polygon[a]))).lengthSq()<1e-28)continue;
        batch.pos.push(...polygon[a],...polygon[b],...polygon[c]);batch.ids.push(id);
      }
      if (!triangles.length) continue;
      const [i,j,k]=triangles[0];
      const normal=xyz(polygon[j]).sub(xyz(polygon[i])).cross(xyz(polygon[k]).sub(xyz(polygon[i]))).normalize();
      for(let j=0;j<face.length;j++){
        const a=face[j],b=face[(j+1)%face.length];
        const edgeKey=tag[a]<tag[b]?tag[a]+'|'+tag[b]:tag[b]+'|'+tag[a];
        const old=edgeMap.get(edgeKey);
        if(old) { if(Math.abs(old.normal.dot(normal))<0.99939) old.crease=true; old.count++; }
        else edgeMap.set(edgeKey,{a,b,normal,count:1,crease:false});
      }
    }
    if(this.closedSolids){
      const replacement=stitchTriangles(batch.pos,start,this.stitchTolerance);
      if(replacement){
        batch.pos.length=start;batch.ids.length=start/9;
        for(const n of replacement)batch.pos.push(n);
        for(let i=0;i<replacement.length;i+=9)batch.ids.push(id);
      }
    }
    if(batch.pos.length===start)return;
    // World/local elevation frames may be reflections. Keep exterior normals outward
    // after either transformation; use an origin on the part for numerical stability.
    let volume=0;const o=vertices[0],p=batch.pos;
    for(let i=start;i<p.length;i+=9){
      const x=p[i]-o[0],y=p[i+1]-o[1],z=p[i+2]-o[2];
      const a=p[i+3]-o[0],b=p[i+4]-o[1],c=p[i+5]-o[2];
      const u=p[i+6]-o[0],v=p[i+7]-o[1],w=p[i+8]-o[2];
      volume+=x*(b*w-c*v)+y*(c*u-a*w)+z*(a*v-b*u);
    }
    if(volume<0)for(let i=start;i<p.length;i+=9)for(let k=i+3;k<i+6;k++)[p[k],p[k+3]]=[p[k+3],p[k]];
    const edgeStart=batch.edges.length;
    for(const edge of edgeMap.values()){
      if(edge.count===1 || edge.crease) batch.edges.push(...vertices[edge.a],...vertices[edge.b]);
    }
    this.parts.push({name:String(name),role:this.role,color:batch.color,key,start,end:batch.pos.length,edgeStart,edgeEnd:batch.edges.length});
  }
  box(name,center,size,color) {
    this.mesh(name,cube.map(p=>p.map((v,i)=>v*size[i]+center[i])),cubeFaces,color);
  }
  plate(name,polygon,offset,color) {
    const pts=polygon.filter((p,i)=>i===0 || p.some((x,j)=>x!==polygon[i-1][j]));
    if(pts.length>1 && pts[0].every((x,i)=>x===pts[pts.length-1][i])) pts.pop();
    if(pts.length<3)return;
    const n=pts.length;
    const verts=[...pts,...pts.map(p=>p.map((v,j)=>v+offset[j]))];
    const cap=Array.from({length:n},(_,i)=>i);
    this.mesh(name,verts,[cap.slice().reverse(),cap.map(i=>i+n),...cap.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],color);
  }
  beam(name,start,end,width,depth,color) {
    const a=xyz(start), b=xyz(end), axis=b.clone().sub(a);
    if(axis.lengthSq()<1e-14)return;
    axis.normalize();
    const up=Math.abs(axis.y)>.999?new T.Vector3(0,0,1):new T.Vector3(0,1,0);
    const side=axis.clone().cross(up).normalize().multiplyScalar(width);
    const strong=side.clone().cross(axis).normalize().multiplyScalar(depth);
    const corners=cube.map(([x,y,z])=>triple(a.clone().lerp(b,z+.5).addScaledVector(side,x).addScaledVector(strong,y)));
    this.mesh(name,corners,cubeFaces,color);
  }
  wideFlange(name,start,end,width,depth,web,flange,color) {
    const a=xyz(start), axis=xyz(end).sub(a);
    if(axis.lengthSq()<1e-12)return;
    const run=axis.clone().normalize();
    const up=Math.abs(run.y)>.999?new T.Vector3(0,0,1):new T.Vector3(0,1,0);
    const u=run.clone().cross(up).normalize(), v=u.clone().cross(run).normalize();
    const w=width/2,d=depth/2,t=web/2,k=d-flange;
    const section=[[-w,-d],[w,-d],[w,-k],[t,-k],[t,k],[w,k],[w,d],[-w,d],[-w,k],[-t,k],[-t,-k],[-w,-k]];
    this.plate(name,section.map(([x,y])=>a.clone().addScaledVector(u,x).addScaledVector(v,y).toArray()),axis.toArray(),color);
  }
  tube(name,start,end,radius,color) {
    const a=xyz(start), b=xyz(end), axis=b.clone().sub(a);
    if(axis.lengthSq()<1e-14)return;
    axis.normalize();
    const u=axis.clone().cross(Math.abs(axis.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize().multiplyScalar(radius);
    const v=axis.clone().cross(u);
    const ring=Array.from({length:12},(_,i)=>triple(a.clone().addScaledVector(u,Math.cos(i*Math.PI/6)).addScaledVector(v,Math.sin(i*Math.PI/6))));
    this.plate(name,ring,triple(b.sub(a)),color);
  }
}
