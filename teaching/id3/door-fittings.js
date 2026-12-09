// Complete individual operable leaves in the closed pose. A group can contain
// several independent hinges, and modeled fittings often share the leaf mesh.
import * as T from './lib/three.module.min.js';
import {mergeGeometries} from './lib/utils/BufferGeometryUtils.js';

const worldUp=new T.Vector3(0,1,0);
const tri=new T.Triangle(),near=new T.Vector3();
const parts=/\b(?:lever|handle|pull|rose|spindle|lockset|knob|panic bar|door hardware|latch)\b/i;
const frames=/\b(?:doors?|doorways?|openings?|jambs?|reveals?|casings?|door trim|frames?|portals?)\b/i;
function meshLabel(m){return [m.userData.name,m.userData.layer,m.name,...[].concat(m.material).map(v=>v?.name)].join(' ').replaceAll('_',' ');}

function forTriangles(mesh,each){
 const geometry=mesh.geometry,attr=geometry.attributes.position,ix=geometry.index;
 // GLB door primitives may index a tiny subset of a whole-building buffer.
 const pts=[];
 function point(i){
  const index=ix?ix.getX(i):i;
  return pts[index]??=(new T.Vector3().fromBufferAttribute(attr,index).applyMatrix4(mesh.matrixWorld));
 }
 for(let i=0,n=ix?.count??attr.count;i<n;i+=3)each(point(i),point(i+1),point(i+2));
}

function fixedFrameIndex(root,moving){
 const cells=new Map(),cell=v=>Math.floor(v/2);
 root.traverse(m=>{
  if(!m.isMesh||moving.has(m)||m.userData.initialHidden)return;
  const label=meshLabel(m);
  if(!frames.test(label)||/photovoltaic|solar|roof girders|braced timber frame|steel frame|screen panels|floor slab|door leaf|door hardware/i.test(label))return;
  forTriangles(m,(a,b,c)=>{
   const x0=cell(Math.min(a.x,b.x,c.x)-.14),x1=cell(Math.max(a.x,b.x,c.x)+.14);
   const z0=cell(Math.min(a.z,b.z,c.z)-.14),z1=cell(Math.max(a.z,b.z,c.z)+.14);
   // A building-wide facade or wall triangle cannot be a slender door trim.
   if((x1-x0+1)*(z1-z0+1)>24)return;
   const face=new T.Triangle(a,b,c);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
    const k=x+','+z;
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push(face);
   }
  });
 });
 return p=>(cells.get(cell(p.x)+','+cell(p.z))||[]).some(t=>
  Math.max(t.a.y,t.b.y,t.c.y)>=p.y-.12&&Math.min(t.a.y,t.b.y,t.c.y)<=p.y+.12&&
  t.closestPointToPoint(p,near).distanceToSquared(p)<.115**2);
}

function leafShape(node,meshes){
 const faces=[],weights=Array(90).fill(0);
 let hasNamedPull=false;
 for(const m of meshes){
  const named=parts.test(meshLabel(m));
  forTriangles(m,(a,b,c)=>{
   const norm=tri.set(a,b,c).getNormal(new T.Vector3()),area=tri.getArea();
   if(area<1e-10)return;
   const angle=(Math.atan2(norm.z,norm.x)+2*Math.PI)%Math.PI;
   if(Math.abs(norm.y)<.3)weights[Math.round(angle/Math.PI*90)%90]+=area;
   faces.push({a,b,c,norm,area,named});
  });
 }
 if(!faces.length)return;
 const peak=weights.indexOf(Math.max(...weights)),axis=peak*Math.PI/90;
 // Resolve the small angles of oblique Rhino walls from the actual faces.
 const front=new T.Vector3(Math.cos(axis),0,Math.sin(axis)),average=new T.Vector3();
 for(const f of faces){
  const dot=f.norm.dot(front);
  if(Math.abs(dot)>.997)average.addScaledVector(f.norm,Math.sign(dot)*f.area);
 }
 average.y=0;if(average.lengthSq()<1e-10)return;
 front.copy(average).normalize();
 const along=new T.Vector3(front.z,0,-front.x);
 let lo=Infinity,hi=-Infinity,floor=Infinity,top=-Infinity,w0=Infinity,w1=-Infinity;
 const points=[];
 for(const {a,b,c} of faces)for(const p of [a,b,c]){
  const u=p.dot(along),w=p.dot(front);
  lo=Math.min(lo,u);hi=Math.max(hi,u);w0=Math.min(w0,w);w1=Math.max(w1,w);
  floor=Math.min(floor,p.y);top=Math.max(top,p.y);points.push({u,w,y:p.y});
 }
 if(hi-lo<.28||top-floor<.95)return;
 // Reference the slab/rails at head height, away from lever and pull projections.
 const upper=points.filter(p=>p.y>floor+(top-floor)*.66);
 let a=Infinity,b=-Infinity;
 for(const p of upper){a=Math.min(a,p.w);b=Math.max(b,p.w);}
 const mid=upper.length?(a+b)/2:(w0+w1)/2;
 const thick=upper.length?Math.max(.016,Math.min(.10,b-a)):Math.min(.10,w1-w0);
 for(const f of faces){
  const y=(f.a.y+f.b.y+f.c.y)/3-floor;
  if(f.named&&y>.58&&y<1.48){hasNamedPull=true;break;}
 }
 const hasPull=hasNamedPull||points.some(p=>p.y>floor+.65&&p.y<floor+1.43&&
  p.u>lo+.035&&p.u<hi-.035&&Math.abs(p.w-mid)>thick/2+.026);
 const point=(u,y,w=mid)=>along.clone().multiplyScalar(u).addScaledVector(front,w).addScaledVector(worldUp,y);
 return {node,meshes,front,along,lo,hi,floor,top,mid,thick,hasPull,point};
}

function addBox(list,leaf,u,y,w,du,dy,dw) {
 const rotation=new T.Matrix4().makeBasis(leaf.along,worldUp,leaf.front);
 const g=new T.BoxGeometry(du,dy,dw);
 g.applyMatrix4(rotation.setPosition(leaf.point(u,y,w)));
 list.push(g);
}
function assembled(list,inverse,material,name,layer){
 const geometry=mergeGeometries(list);for(const g of list)g.dispose();
 geometry.applyMatrix4(inverse);geometry.computeBoundingBox();
 const mesh=new T.Mesh(geometry,material);mesh.name=name;
 Object.assign(mesh.userData,{layer,projectSurface:true,walkSurface:false,walkable:false,doorDetail:true});
 return mesh;
}
function matchingSeam(leaf,u,all) {
 const p=leaf.point(u,leaf.floor);
 return all.some(f=>f!==leaf&&Math.abs(f.floor-leaf.floor)<.08&&Math.abs(f.top-leaf.top)<.12&&
  Math.abs(f.along.dot(leaf.along))>.995&&[f.lo,f.hi].some(x=>f.point(x,f.floor).distanceToSquared(p)<.075**2));
}

export function completeDoorDetails(root,doors) {
 if(root.userData.doorFitAudit)return root.userData.doorFitAudit;
 const audit={groups:doors.entries.length,leaves:0,existingHandles:0,addedHandles:0,existingFrameMembers:0,addedFrameMembers:0};
 if(!doors.entries.length)return audit;
 const moving=new Set(doors.entries.flatMap(d=>d.meshes)),all=[],frameLayers=new Map();
 const fixed=fixedFrameIndex(root,moving);
 const metal=new T.MeshStandardMaterial({name:'Brushed dark bronze door fittings',color:0x695b4c,metalness:.73,roughness:.27});
 const casing=new T.MeshStandardMaterial({name:'Satin graphite door casing',color:0x515453,metalness:.63,roughness:.30});
 for(const d of doors.entries){
  d.pose(0);
  const leaves=new Map();
  for(const m of d.meshes){
   let node=m;
   for(let o=m.parent;o&&o!==root;o=o.parent){if(o.userData.walkDoor)node=o;}
   if(m.userData.detailedDoor||node.userData.detailedDoor)continue;
   if(!leaves.has(node))leaves.set(node,[]);leaves.get(node).push(m);
  }
  for(const [node,meshes] of leaves){
   const f=leafShape(node,meshes);
   if(f)all.push(f);
  }
 }
 const inv=root.matrixWorld.clone().invert();
 for(const f of all){
  const {lo,hi,floor,top,mid,thick,node}=f;
  audit.leaves++;
  const layer=f.meshes[0].userData.layer||node.userData.layer||'Interior / Doors';
  if(!frameLayers.has(layer))frameLayers.set(layer,[]);
  const bars=frameLayers.get(layer);
  for(const [u,sign] of [[lo,-1],[hi,1]]){
   if(matchingSeam(f,u,all))continue;
   const x=u+sign*.022;
   if([.25,.55,.82].every(h=>fixed(f.point(x,floor+(top-floor)*h))))audit.existingFrameMembers++;
   else{addBox(bars,f,x,(top+floor)/2,mid,.04,top-floor+.004,Math.max(thick+.045,.155));audit.addedFrameMembers++;}
  }
  if([.16,.5,.84].every(t=>fixed(f.point(lo+(hi-lo)*t,top+.023))))audit.existingFrameMembers++;
  else{addBox(bars,f,(lo+hi)/2,top+.022,mid,hi-lo+.004,.04,Math.max(thick+.045,.155));audit.addedFrameMembers++;}
  if(f.hasPull){audit.existingHandles++;continue;}
  const hinge=node.userData.walkDoor?.hinge;
  const pivot=Array.isArray(hinge)?new T.Vector3(...hinge).applyMatrix4(node.matrixWorld).dot(f.along):lo;
  const sign=Math.abs(pivot-lo)<=Math.abs(pivot-hi)?1:-1;
  const x=sign>0?hi-.085:lo+.085,y=floor+Math.min(.99,(top-floor)*.50),handles=[];
  for(const side of [-1,1]){
   addBox(handles,f,x,y,mid+side*(thick/2+.005),.042,.079,.012);
   addBox(handles,f,x,y,mid+side*(thick/2+.032),.023,.023,.052);
   addBox(handles,f,x-sign*.049,y,mid+side*(thick/2+.059),.123,.023,.023);
  }
  const handle=assembled(handles,node.matrixWorld.clone().invert(),metal,'Door lever and rose',layer);
  handle.userData.walkDoor=true;node.add(handle);audit.addedHandles++;
 }
 for(const [layer,bars] of frameLayers)if(bars.length)
  root.add(assembled(bars,inv,casing,'Fixed doorway casing',layer));
 for(const d of doors.entries)d.pose(d.value);
 if(!audit.addedHandles)metal.dispose();
 if(!audit.addedFrameMembers)casing.dispose();
 root.userData.doorFitAudit=audit;return audit;
}
