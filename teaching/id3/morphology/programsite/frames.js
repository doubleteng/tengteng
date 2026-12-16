// All construction coordinates are [sheet X, sheet Y, elevation] in the
// registered survey frame for that case. Finish, supporting steel and bearing
// elements keep their bay key throughout all four views.
import * as T from '../../lib/three.module.min.js';
import {mergeGeometries} from '../../lib/utils/BufferGeometryUtils.js';
import {openings} from './openings.js';
const iron=0x415457,white=0xedece2,stone=0xc9bdab,wood=0xb68151,clay=0xb96e4a;
const vec=([x,z,y])=>new T.Vector3(x,y,z);
function kit(scene){
 const bins=new Map(),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,10);
 let bay=0;
 function group(layer,color,form){
  const key=[bay,layer,color,form].join('/');
  if(!bins.has(key))bins.set(key,{bay,layer,color,form,parts:[]});
  return bins.get(key).parts;
 }
 const axis=new T.Vector3(0,1,0);
 function rod(l,a,b,w,color=iron,d=w,round=false){
  const p=vec(a),q=vec(b),v=q.clone().sub(p),len=v.length();
  if(!len)return;
  const rot=new T.Quaternion().setFromUnitVectors(axis,v.normalize());
  // Rectangular horizontal members keep vertical webs even on diagonal grids.
  if(d!==w&&Math.abs(v.y)<.00001)rot.setFromRotationMatrix(new T.Matrix4().makeBasis(v.clone().cross(axis),v,axis));
  group(l,color,round?'tube':'box').push(new T.Matrix4().compose(p.lerp(q,.5),rot,new T.Vector3(w,len,d)));
 }
 function block(l,x,z,y,w,h,d,col=iron){
  group(l,col,'box').push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
 }
 function face(l,c,...p){
  const a=[];
  for(let i=2;i<p.length;i++)for(const t of [p[0],p[i-1],p[i]])a.push(t[0],t[2],t[1]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  group(l,c,'face').push(g);
 }
 function finish(){
  for(const {bay,layer,color,form,parts} of bins.values()){
   const mat=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.77});
   let mesh;
   if(form==='face'){
    mesh=new T.Mesh(mergeGeometries(parts),mat);parts.forEach(g=>g.dispose());
   }else{
    mesh=new T.InstancedMesh(form==='box'?cube:tube,mat,parts.length);
    parts.forEach((m,i)=>mesh.setMatrixAt(i,m));
   }
   mesh.userData={bay,layer,color};scene.add(mesh);
  }
 }
 return {rod,face,block,finish,set:n=>bay=n};
}
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const lift=([x,z,h],d)=>[x,z,h+d];
const zinc=0x9fa9a7;
function plate(face,l,c,t,...top){
 const bot=top.map(p=>lift(p,-t));
 face(l,c,...top);face(l,c,...bot.slice().reverse());
 top.forEach((a,i)=>{const j=(i+1)%top.length;face(l,c,a,top[j],bot[j],bot[i]);});
}
function figueres({rod,block,face,set}){
 const P=(x,z,h)=>[137.5+x*5.22,108+z*5.26,h*5.22];
 for(let i=0;i<7;i++){
  set(i);
  const x=1.25+i*7.25,limits=[0,5.6,11.6,18.8,27.2,34.4,40.4,46],a=limits[i],b=limits[i+1];
  const along=(l,z,h,w,d,c)=>rod(l,P(a,z,h),P(b,z,h),w*5.26,c,d*5.22);
  for(const z of [2.25,6.75,29.25,33.75]){
   const [X,Z]=P(x,z,0);
   block(0,X,Z,-1,4,2,4,stone);block(0,X,Z,.12,2.9,.24,2.9);
   for(const s of [-1,1])for(const r of [-1,1])block(0,X+s,Z+r,.32,.28,.18,.28,zinc);
   for(const [w,d] of [[.37,.075],[.075,.37]])rod(1,P(x,z,.045),P(x,z,7.96),w*5.22,iron,d*5.22);
   block(1,X,Z,41.66,2.6,.22,2.6);along(2,z,8.12,.24,.27);
  }
  for(const h of [8.12,10.10])rod(2,P(x,0,h),P(x,36,h),1.15,iron,1.44);
  for(let j=0;j<8;j++){
   const z=j*4.5;
   for(const s of [-1,1]){
    const e=z+2.25+s*1.83;
    rod(2,P(x,z+2.25,8.12),P(x,e,10.10),.94);
    for(const dx of [-.097,.097])face(2,zinc,P(x+dx,z+2.25,8.5),P(x+dx,z+1.98,8.18),P(x+dx,z+2.52,8.18));
    along(3,e,10.48,.09,.5,zinc);
   }
   for(const t of [.42,1.34,2.25,3.16,4.08]){
    const h=11.58-(t-.42)*.185;
    rod(3,P(x,z+t,10.23),P(x,z+t,h-.08),.35,zinc);
    along(3,z+t,h-.08,.09,.16);
   }
   for(const t of j?[0]:[0,36]){
    if(t+z===0||t+z===36)along(3,t+z+(t?1:-1)*.39,10.48,.07,.5,zinc);
    along(3,t+z,10.26,.76,.04,zinc);
    for(let n=0;n<30;n++)rod(3,P(a+(b-a)*n/30,z+t-.42,10.74),P(a+(b-a)*n/30,z+t+.42,10.74),.17,zinc);
   }
  }
  // Independent screen hangers and continuous perimeter catwalk.
  for(const [A,B,offset] of [[P(a,0,0),P(b,0,0),[0,.9]],[P(a,36,0),P(b,36,0),[0,-.9]],...([0,6].includes(i)?[[P(i?46:0,0,0),P(i?46:0,36,0),[i?-.9:.9,0]]]:[])]){
   const p=(t,h,k=0)=>{const [X,Z]=mix(A,B,t);return [X+offset[0]*k*5.22,Z+offset[1]*k*5.26,h*5.22];};
   rod(5,p(0,4.38,.5),p(1,4.38,.5),4.7,zinc,.48);
   for(let n=0;n<40;n++)rod(5,p(0,4.5+.18*n),p(1,4.5+.18*n),.34,wood,.55);
   for(let n=0;n<=8;n++){
    rod(5,p(n/8,4.38),p(n/8,11.6),.36);
    rod(5,p(n/8,10.1),p(n/8,10.1,1.5),.45);
   }
   rod(5,p(0,10.1),p(1,10.1),.7);
  }
  along(5,5.35,4.34,6.2,.22,stone);
  for(const z of [2.25,6.75,8.45])along(5,z,4.13,.2,.2);
  rod(5,P(x,2.25,4.13),P(x,8.45,4.13),1.05);
  along(5,8.45,5.48,.05,.05);
  for(let n=0;n<10;n++)rod(5,P(a+(b-a)*n/10,8.45,4.45),P(a+(b-a)*n/10,8.45,5.48),.18);
 }
 for(let j=0;j<8;j++)for(let k=0;k<31;k++)for(let t=0;t<2;t++){
  const x=4.4+k*1.2,z=.42+1.83*t;
  set(k===0?0:k===30?6:Math.round((x+.6-1.25)/7.25));
  const p=(u,v)=>P(x+u,j*4.5+z+v,11.58-(z+v-.42)*.185);
  plate(face,4,0x435d72,.14,p(.006,.005),p(1.194,.005),p(1.194,1.825),p(.006,1.825));
  for(const u of [.3,.6,.9])rod(4,p(u,0),p(u,1.83),.046,zinc);
  for(let n=0;n<6;n++)rod(4,p(0,n*.305),p(1.2,n*.305),.046,zinc);
  rod(4,p(0,0),p(1.2,0),.105,zinc);rod(4,p(0,0),p(0,1.83),.105,zinc);
 }
 for(const x of [1.25,15.75,30.25]){
  set(Math.round((x-1.25)/7.25));
  for(let n=0;n<26;n++)block(5,...P(x+.29*n,1.48,(n+.5)*4.45/26),1.53,.90,7,stone);
  for(const z of [.83,2.13])rod(5,P(x,z,0),P(x+7.54,z,4.42),.64);
 }
}
function orchids({rod,block,face,set}){
 const centers=[[205,104],[384,71],[353.5,156.5],[264.5,173.5],[175.5,190.5],[323.5,242],[234.5,259],[145,275.5],[383,311],[204.5,344.5]];
 const R=19.8,H=68,D=6.7;
 const tube=(l,a,b,w,c)=>rod(l,a,b,w,c,w,true);
 const hex=(x,z,h,r,i)=>[x+r*Math.cos(i*Math.PI/3),z+r*Math.sin(i*Math.PI/3),h];
 for(const [index,[x,z]] of centers.entries()){
  set(index);
  const core=(i,h,r)=>hex(x,z,h,r,i);
  const edges=new Set();
  function link(a,b,w){
   const key=[a,b].map(p=>p.map(v=>v.toFixed(2)).join()).sort().join('/');
   if(!edges.has(key)){edges.add(key);tube(2,a,b,w);}
  }
  for(let k=0;k<6;k++){
   const at=h=>core(k,h,10);
   block(0,...at(-1.45),3.8,2.9,3.8,stone);block(0,...at(.12),1.75,.24,1.75);
   tube(1,at(.24),at(26),.67);
   tube(1,at(26),core(k+1,26,10),.67);
   for(const i of [k,k+1])tube(1,core(i,26,10),core(k+.5,H-D,19.8*Math.sqrt(3)/2),.45);
   tube(1,at(26),core(k,H-D,R),.45);
   for(let j=0;j<56;j++){
    const r=10+9.8*j/56,h=26+(H-D-26)*j/56;
    rod(5,core(k,h,r),core(k+1,h,r),.21,wood,.34);
   }
   rod(3,core(k,H,R),core(k+1,H,R),.76,zinc,.6);
   tube(3,core(k,H,R),core(k,H-D,R),.44,zinc);
   const [cx,cz]=core(k+.5,0,R*Math.sqrt(3)),C=[cx,cz,H],pt=i=>hex(cx,cz,H,R,i);
   // Each petal has two triangular grids linked at the panel points.
   for(let s=0;s<6;s++){
    const A=pt(s),B=pt(s+1),p=(i,j)=>A.map((n,m)=>C[m]+((n-C[m])*i+(B[m]-C[m])*j)/3);
    for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
     const a=p(i,j),b=p(i+1,j),c=p(i,j+1);
     for(const [u,v] of [[a,b],[b,c],[c,a]]){
      link(u,v,.28);link(lift(u,-D),lift(v,-D),.25);link(u,lift(v,-D),.154);
     }
    }
    for(let j=0;j<4;j++)link(p(j,3-j),lift(p(j,3-j),-D),.28);
    rod(3,A,B,.35,zinc,.57);
   }
   const w=R*.8660254;
   for(let j=0;j<12;j++){
    const end=n=>[cx+R*(.5+.5*Math.min(n,12-n)/6),cz+w*(n/6-1),H+.18];
    const left=n=>[2*cx-end(n)[0],...end(n).slice(1)];
    plate(face,4,j%4===1?0xb9d8d9:0xeeeade,.18,left(j),end(j),end(j+1),left(j+1));
    rod(3,lift(left(j),-.18),lift(end(j),-.18),.21,zinc);
   }
   for(let j=-23;j<=23;j++){
    const f=j/24,y=cz+f*w,b=R*(1-Math.abs(f)/2);
    rod(5,[cx-b,y,H-D-.23],[cx+b,y,H-D-.23],.39,wood,.24);
   }
  }
 }
}
function plaza({set,face,rod,block}){
 // Map the surveyed roof sheet into its campus north drawing.
 const map=(x,z,h)=>[289+(z-14)*.9,447-(x-50)*.9,h];
 const corner=[[52.7,14.4],[156.2,10.6],[143.6,76.8],[49.8,69.3]];
 // A constrained triangular skin preserves every aperture and its four reveals.
 const loop=a=>a.map(([x,y])=>new T.Vector2(x,y));
 const holes=openings.map(([x,z,w,h])=>loop([[x,z],[x+w,z],[x+w,z+h],[x,z+h]]));
 const outer=loop(corner),pts=[outer,...holes].flat();
 const tris=T.ShapeUtils.triangulateShape(outer,holes);
 const at=(p,dh=0)=>{
  // Invert the same bilinear patch used for the floor. All four sides
  // must meet the level edge ring, including the skew north edge.
  let u=.5,v=.5;
  for(let i=0;i<9;i++){
   u=(p.x-52.7+2.9*v)/(103.5-9.7*v);
   v=(p.y-14.4+3.8*u)/(54.9+11.3*u);
  }
  return map(p.x,p.y,4.85-3.16*Math.max(0,Math.sin(Math.PI*u)*Math.sin(Math.PI*v))+dh);
 };
 set(0);
 // Subdivide each constrained triangle on the same grid, including the reveals.
 const N=6;
 function skin(a,b,c){
  face(4,white,at(a),at(b),at(c));face(4,0xdcdcd5,at(c,-.014),at(b,-.014),at(a,-.014));
 }
 for(const t of tris){
  const [a,b,c]=t.map(i=>pts[i]),u=b.clone().sub(a),v=c.clone().sub(a);
  const p=(i,j)=>a.clone().addScaledVector(u,i/N).addScaledVector(v,j/N);
  for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){
   skin(p(i,j),p(i+1,j),p(i,j+1));
   if(i+j<N-1)skin(p(i+1,j),p(i+1,j+1),p(i,j+1));
  }
 }
 for(const poly of [outer,...holes])poly.forEach((a,i)=>{
  const p=n=>a.clone().lerp(poly[(i+1)%4],n/N);
  for(let n=0;n<N;n++)face(4,iron,at(p(n)),at(p(n+1)),at(p(n+1),-.014),at(p(n),-.014));
 });
 const floor=(u,v)=>map(52.7-2.9*v+u*(103.5-9.7*v),14.4+54.9*v+u*(-3.8+11.3*v),-2.35*Math.sin(u*Math.PI)*Math.sin(v*Math.PI));
 for(let i=0;i<44;i++)for(let j=0;j<32;j++)
  face(5,0xbfb9ab,floor(i/44,j/32),floor((i+1)/44,j/32),floor((i+1)/44,(j+1)/32),floor(i/44,(j+1)/32));
 for(let j=0;j<4;j++){
  const A=outer[j],B=outer[(j+1)%4],inward=B.clone().sub(A).normalize().rotateAround(new T.Vector2(),Math.PI/2);
  const q=(t,d)=>A.clone().lerp(B,t).addScaledVector(inward,d/.9);
  const p=(t,h,d=0)=>{const v=q(t,d);return map(v.x,v.y,h);};
  rod(0,p(0,-.8),p(1,-.8),5.1,stone,1.6);
  const piles=[26,17,24,16][j],anchors=[17,11,16,10][j];
  for(let i=0;i<piles;i++){
   const t=(i+.5)/piles,d=i%2?1.44:-.85;
   rod(0,p(t,-1.6,d),p(t,-8.45,d),1.36,stone,1.36,true);
  }
  for(let i=0;i<anchors;i++){
   const t=(i+.5)/anchors;
   rod(0,p(t,0,-1.9),p(t,-21,-1.9),.105,iron,.105,true);
   rod(0,p(t,-16,-1.9),p(t,-21,-1.9),.27,zinc,.27,true);
   block(0,...p(t,.05,-1.9),.48,.1,.48);
  }
  for(const h of [4.44,4.72])rod(2,p(0,h),p(1,h),.72,iron,.06);
  for(const d of [-.32,.32])rod(2,p(0,4.58,d),p(1,4.58,d),.07,iron,.26);
  rod(3,p(0,4.795),p(1,4.795),.23,clay,.09);
  for(let k=0;k<12;k++){
   const a=k/12,b=(k+1)/12;
   const door=(j===0&&k===9)||(j===2&&k===4)||(j===3&&k===7);
   for(let i=0;i<6;i++){
    const t=a+(i+.5)/72;
    rod(3,p(t,4.73),p(t,4.84),.32,zinc);
    rod(3,p(t,4.8),at(q(t,3.4),-.052),.075);
    if(!door)rod(1,p(t,0),p(t,4.41),.235,iron);
   }
   if(door)continue;
   for(const d of [-.13,.13])rod(1,p(a,2.205,d),p(b,2.205,d),.025,white,4.41);
   for(const t of [a,b])rod(1,p(t,0),p(t,4.41),.28);
  }
 }
 set(-2);
 for(const [x,z,w,d] of [[250,367,28,24],[300,310,50,37],[309,250,65,40],[202,313,66,44],[164,401,43,83],[205,477,28,55],[239,507,34,61],[302,523,43,94]]){
  block(6,x,z,5,w,10,d,0xd7d8cf);
 }
}
function famalicao({rod,face,block,set}){
 const P=(u,v,h)=>[203+u*192+v*75,182-u*118+v*122,h];
 const truss=(a,b,n)=>{
  const pt=(i,h)=>lift(mix(a,b,i/n),h);
  for(const h of [24,33])rod(2,pt(0,h),pt(n,h),.74,white,.87);
  for(let j=0;j<n;j++){
   rod(2,pt(j,24),pt(j,33),.5,white);
   rod(2,pt(j,j<n/2?33:24),pt(j+1,j<n/2?24:33),.52,white);
  }
  rod(2,pt(n,24),pt(n,33),.5,white);
 };
 function veil(a,b,n){
  const p=(j,k)=>lift(mix(a,b,j/n),18+k*2);
  for(let k=0;k<=8;k++){
   rod(3,p(0,k),p(n,k),.44,white,.36);
   if(k<8)for(let j=0;j<n;j++){
    rod(3,p(j,k),p(j+.5,k+1),.48,white);
    rod(3,p(j+.5,k+1),p(j+1,k),.48,white);
   }
  }
  for(let j=0;j<=n;j+=3)rod(3,p(j,0),p(j,8),.36,white);
 }
 for(let i=0;i<5;i++){
  set(i);
  const a=i/5,b=a+.2,x=a+.1;
  for(const v of [.2,.8]){
   rod(0,P(x,v,-1.5),P(x,v,0),4.3,stone);
   rod(0,P(x,v,0),P(x,v,.31),3.4,iron);
   for(const d of [-1,1])for(const s of [-1,1])rod(0,P(x+d*.006,v+s*.009,.31),P(x+d*.006,v+s*.009,.59),.22,zinc,.22,true);
   for(const u of [a,b]){
    const t=u===a?u+.004:u-.004;
    rod(1,P(x,v,.31),P(t,v,32.8),1.07,white,1.07,true);
    rod(1,P(t,v,32.56),P(t,v,33.12),1.77,zinc);
    face(1,white,P(t,v,33),P(t,v,30),P(t+(x-t)*.14,v,33));
   }
  }
  for(const v of [0,.2,.4,.6,.8,1])truss(P(a,v,0),P(b,v,0),5);
  // Pair the transverse channels across the common grid line.
  for(const u of [a+.002,b-.002])truss(P(u,0,0),P(u,1,0),15);
  for(const v of [0,1])veil(P(a,v,0),P(b,v,0),18);
  if(i===0||i===4)veil(P(i===4?1:0,0,0),P(i===4?1:0,1,0),57);
  for(let j=0;j<18;j++){
   const u=a+j/90,r=u+1/90;
   rod(3,P(u,0,33.66),P(u,1,33.66),.42,white);
   for(let k=0;k<56;k++){
    const v=k/56,w=(k+1)/56;
    rod(3,P(u,v,33.68),P(r,v,33.68),.37,white);
    for(const q of [v,w])rod(3,P(u,q,33.68),P(r,(v+w)/2,33.68),.34,white);
   }
  }
  for(let j=0;j<6;j++)for(let k=0;k<20;k++){
   const u=a+j/30,r=u+1/30,v=k/20,w=v+.05;
   rod(4,P(u,v,34),P(r,v,34),.24,zinc);
   rod(4,P(u,v,34),P(u,w,34),.24,zinc);
   plate(face,4,0xc3d9da,.12,P(u,v,34.11),P(r,v,34.11),P(r,w,34.11),P(u,w,34.11));
  }
 }
 set(-1);
 for(const v of [.31,.69,.88])for(let i=0;i<14;i++){
  const a=.06+i*.063;
  rod(5,P(a,v,2),P(a+.058,v,2),5,stone,4);
 }
 for(const [A,B] of [[[91,81,0],[91,205,0]],[[91,205,0],[183,205,0]],[[180,66,0],[393,66,0]],[[192,212,0],[261,322,0]]]){
  const len=vec(B).distanceTo(vec(A)),dx=(B[1]-A[1])*13/len,dz=(A[0]-B[0])*13/len;
  rod(5,lift(A,11),lift(B,11),26,white,22);
  for(const s of [-1,1]){
   const e=([x,z])=>[x+s*dx,z+s*dz,22];
   face(5,clay,e(A),e(B),lift(B,28),lift(A,28));
  }
 }
 rod(5,[91,206,0],[91,206,35],26,white,26,true);
 for(let i=0;i<8;i++){
  const p=n=>[91+13*Math.cos(n*Math.PI/4),206+13*Math.sin(n*Math.PI/4),35];
  face(5,clay,p(i),p(i+1),[91,206,42]);
 }
}
function chicxulub({set,rod,block,face}){
 const sand=0xd3a27e;
 // The stall partitions carry the twin lean-tos. The outer ridges stop
 // short of the next row to leave an open slot over the pedestrian aisle.
 for(const [i,[x,start,end]] of [[272,244,288],[330,229,273],[388,214,258],[447,83,258]].entries()){
  set(i);
  const n=i===3?12:3,pitch=(end-start)/n;
  const roof=(s,z,y=0)=>[x+s,z,15+.71*Math.abs(s)+y];
  block(0,x,(start+end)/2,-.66,31,1.32,end-start,stone);
  for(let j=0;j<=n;j++){
   const z=start+pitch*j;
   for(const s of [-1,1]){
    block(1,x+s*13.85,z,7,1.3,14,1.25,sand);
    block(1,x+s*13.85,z,14.25,1.46,.5,1.4,white);
    if(i!==3||j!==10){
     block(1,x+s*7,z,7,13.6,14,.78,sand);
     for(const d of [-.39,.39])face(1,sand,[x,z+d,14],[x+s*14,z+d,14],roof(s*14,z+d,-.6),roof(0,z+d,-.6));
    }
    rod(2,roof(0,z),roof(28*s,z),.88,white);
    if(j<n){
     const Z=z+pitch/2;
     block(1,x+s*14,Z,12.8,.92,2.4,pitch-1.2,stone);
     if(i===3&&j<5)block(1,x+s*14,Z,5.8,.81,11.6,pitch-1.2,sand);
     else if(i!==3||j!==9)block(1,x+s*13,Z,3,2,6,pitch-1.2,sand);
    }
   }
   if(j<n&&(i!==3||j!==9))block(1,x,z+pitch/2,7,.75,14,pitch,sand);
  }
  rod(2,roof(0,start,-.55),roof(0,end,-.55),1.4,zinc,.92);
  for(const s of [-1,1]){
   for(let r=1;r<=4;r++)rod(3,roof(s*r*7,start,.58),roof(s*r*7,end,.58),.4,white);
   for(let r=0;r<70;r++)rod(3,roof(s*(r+.5)*.4,start,.95),roof(s*(r+.5)*.4,end,.95),.37,wood,.37,true);
   plate(face,4,0xd3ccbc,.18,roof(0,start,1.31),roof(s*28,start,1.31),roof(s*28,end,1.31),roof(0,end,1.31));
   for(const z of [start,end])rod(4,roof(0,z,1.15),roof(s*28,z,1.15),.46,white);
  }
 }
 set(4);
 const a=54,b=227,bay=(b-a)/4;
 for(const z of [95,191]){
  const dz=z===95?5:-5;
  for(let i=0;i<=4;i++){
   const x=a+i*bay;
   block(0,x,z,-3.4,11,1.6,15,stone);block(0,x,z,-1.3,6,2.6,12,stone);
   for(const Z of [z,z+dz*2]){
    block(0,x,Z,.18,2,.36,2);
    rod(1,[x,Z,.36],[x,Z,38],.81,iron);
   }
   for(let n=0;n<4;n++){
    const p=(t,h)=>[x,z+2*t*dz,h*9.5];
    rod(1,p(0,n),p(1,n),.64);
    rod(1,p(0,n),p(1,n+1),.43);rod(1,p(1,n),p(0,n+1),.43);
   }
   rod(1,[x,z,38],[x,z+2*dz,38],.7);
   rod(1,[x,z,38],[x,z,40],.73);
   if(i===4)continue;
   rod(1,[x,z,0],[x+bay,z,37],.28);rod(1,[x+bay,z,0],[x,z,37],.28);
   rod(2,[x,z,37],[x+bay,z,37],.94);
   for(const u of [x,x+bay]){
    rod(2,[u,z,37],[x+bay/2,z,43],.74);
    rod(2,[u,z,40],[x+bay/2,z,43],.88);
    rod(2,[u,z,37],[u,z,40],.66);
   }
  }
 }
 for(let i=0;i<=8;i++){
  const x=a+i*bay/2,h=i%2?43:40;
  for(const y of [37,h])rod(2,[x,95,y],[x,191,y],.85);
  for(let k=0;k<12;k++){
   const z=95+k*8;
   rod(2,[x,z,37],[x,z,h],.46);rod(2,[x,z,k%2?h:37],[x,z+8,k%2?37:h],.43);
   if(i<8)rod(3,[x,z,h+.56],[x+bay/2,z,83-h+.56],.52,zinc);
  }
  if(i<8){
   const u=x+bay/2;
   plate(face,4,0xd4d7d3,.22,[x,95,h+1.04],[u,95,84.04-h],[u,191,84.04-h],[x,191,h+1.04]);
   for(const z of [191])rod(3,[x,z,h+.56],[u,z,83-h+.56],.52,zinc);
  }
 }
}
export function construct(group,id){
 const k=kit(group);
 [figueres,orchids,plaza,famalicao,chicxulub][id-25](k);k.finish();
}
