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
function figueres({rod,block,face,set}){
 // Published square plan normalized to 570 wide. 46 x 36 m within the trim.
 const p=(x,z,h)=>[137.5+5.22*x,108+5.26*z,5.22*h];
 const line=(l,a,b,w,c,d)=>rod(l,p(...a),p(...b),w*5.22,c,(d||w)*5.22);
 const panel=(l,c,...a)=>face(l,c,...a.map(t=>p(...t)));
 const beam=(x,a,b,h)=>{
  line(2,[x,a,h],[x,b,h],.08,iron,.48);
  for(const k of [-.24,.24])line(2,[x,a,h+k],[x,b,h+k],.35,iron,.045);
 };
 for(let i=0;i<7;i++){
  set(i);const x=1.25+i*7.25;
  for(const z of [6.9,29.2,33.7]){
   line(0,[x,z,-.032],[x,z,0],.52,iron);
   for(const dx of [-.19,.19])for(const dz of [-.19,.19])
    line(0,[x+dx,z+dz,0],[x+dx,z+dz,.053],.042);
   line(1,[x,z,0],[x,z,7.58],.28);
   line(1,[x,z,7.46],[x,z,7.65],.49);
   line(0,[x,z,-.2],[x,z,-.032],.63,stone);
  }
  beam(x,0,36,7.86);
  for(let j=0;j<8;j++){
   const z=j*4.5;
   for(const a of [.46,4.05])line(2,[x,z+2.25,8.08],[x,z+a,9.9],.15);
   line(2,[x,z+.46,9.9],[x,z+4.05,9.9],.23,iron,.23);
   for(const t of [.46,2.25,4.04])line(3,[x,z+t,10],[x,z+t,11.03-(t-.46)*.175],.09);
   line(3,[x,z+.46,11.03],[x,z+4.04,10.4],.12);
  }
 }
 for(let j=0;j<8;j++){
  const z=j*4.5;
  for(let n=0;n<7;n++){
   set(n);const a=n?1.25+(n-.5)*7.25:1.25,b=n===6?44.75:1.25+(n+.5)*7.25;
   for(const t of [.46,4.04])line(3,[a,z+t,9.91],[b,z+t,9.91],.22,iron,.28);
   for(const t of [.46,2.25,4.04]){
    const y=11.1-(t-.46)*.175;
    line(3,[a,z+t,y],[b,z+t,y],.1,0x919e9a);
   }
   line(3,[a,z+4.24,9.95],[b,z+4.24,9.95],.38,0x798c90,.08);
   for(const k of [4.07,4.41])line(3,[a,z+k,10.08],[b,z+k,10.08],.04,0x798c90,.26);
  }
  for(let n=0;n<31;n++){
   const x=4.4+1.2*n;set(n===0?0:n===30?6:Math.round((x+.6-1.25)/7.25));
   for(let k=0;k<2;k++){
    const a=z+.37+k*1.87;
    const pt=(u,v)=>[x+u,a+v,11.235-(a+v-z-.37)*.1763];
    panel(4,0x345464,pt(.015,0),pt(1.185,0),pt(1.185,1.86),pt(.015,1.86));
    for(const u of [0,1.2])line(4,pt(u,0),pt(u,1.87),.034,0xc3ccce);
    line(4,pt(0,0),pt(1.2,0),.035,white);
    for(const u of [.3,.6,.9])line(4,pt(u,0),pt(u,1.86),.011,0x90abb0);
   }
  }
 }
 for(let i=0;i<7;i++){
  set(i);
  const x=1.25+i*7.25;
  for(const z of [0,36])line(2,[x,z,4.08],[x,z,11.22],.095);
  if(i===0||i===6)for(let j=0;j<=8;j++){
   const outside=i?46:0,z=j*4.5;
   line(2,[x,z,7.86],[outside,z,7.86],.16);
   line(2,[outside,z,4.08],[outside,z,11.22],.095);
  }
 }
 set(-1);
 // Slatted perimeter, open below the gallery.
 for(let i=0;i<40;i++){
  const h=4.15+i*.18;
  for(const z of [0,36])line(5,[0,z,h],[46,z,h],.085,clay);
  for(const x of [0,46])line(5,[x,0,h],[x,36,h],.085,clay);
 }
 for(let n=0;n<7;n++){
  const x=1.25+7.25*n;
  line(1,[x,2.4,0],[x,2.4,4.06],.2);
  line(1,[x,2.4,3.95],[x,6.9,3.95],.26);
  line(1,[x,2.4,3.32],[x,3.08,3.95],.12);
  line(0,[x,2.4,-.18],[x,2.4,0],.46,stone);
 }
 panel(5,stone,[1.25,2.4,4.08],[44.75,2.4,4.08],[44.75,6.9,4.08],[1.25,6.9,4.08]);
 for(const x of [2,16.5,31])for(let k=0;k<24;k++)line(5,[x+.31*k,.5,(k+1)*.17],[x+.31*k,2.4,(k+1)*.17],.32,stone,.13);
 for(let k=0;k<7;k++)line(5,[1.25,6.9,4.17+.15*k],[44.75,6.9,4.17+.15*k],.035);
 for(let x=1.25;x<=44.75;x+=1.45)line(5,[x,6.9,4.08],[x,6.9,5.15],.04);
 // Parking slab shown to the documented extent of the section.
 for(let n=0;n<7;n++){set(n);block(0,143.25+37.92*n,203,-1.42,37.92,2.5,202,stone);}
 set(-2);
 for(const [x,z,w,d] of [[240,3,423,9],[533,5,64,10],[80,394,115,13],[273,394,180,13],[470,394,157,13]])block(6,x,z,12,w,24,d,stone);
}
function orchids({rod,face,set}){
 const hex=(x,z,h,r,i)=>[x+r*Math.cos(i*Math.PI/3),z+r*Math.sin(i*Math.PI/3),h];
 const centers=[[205,104],[384,71],[353.5,156.5],[264.5,173.5],[175.5,190.5],[323.5,242],[234.5,259],[145,275.5],[383,311],[204.5,344.5]];
 for(const [index,[x,z]] of centers.entries()){
  set(index);
  for(let k=0;k<6;k++){
   const pt=(i,h,r)=>hex(x,z,h,r,i);
   rod(0,pt(k,-.25,8),pt(k,0,8),1.55,stone);
   rod(0,pt(k,0,8),pt(k,.17,8),1.36,iron);
   rod(2,pt(k,42,11.7),pt(k,42,19.8),.58);
   rod(2,pt(k,42,11.7),pt(k,48,12.7),.73);
   face(2,iron,pt(k,40.8,11.45),pt(k,42,14),pt(k,43.8,12));
   rod(1,pt(k,.17,8),pt(k,21,8),.84,iron,.84,true);
   rod(1,pt(k,21,8),pt(k,48,12.7),.78,iron,.78,true);
   rod(1,pt(k,21,8),pt(k+1,48,12.7),.37);
   rod(1,pt(k+1,21,8),pt(k,48,12.7),.37);
   rod(2,pt(k,48,12.7),pt(k+1,48,12.7),.87);
   rod(2,pt(k,42,11.7),pt(k+1,42,11.7),.65);
   rod(3,pt(k,0,7),pt(k,21,7),.36,0x778987);
   rod(3,pt(k,21,7),pt(k,48,11.7),.36,0x778987);
   rod(3,pt(k,48,11.7),pt(k,48,12.7),.36,0x778987);
   for(let j=0;j<18;j++){
    const h=21+1.47*j,r=8.55+j*.26;
    rod(5,pt(k,h,r),pt(k+1,h,r),.49,wood);
   }
   // The annular infill ties the open inner chute to the six outer hexagons.
   face(4,0xb6996f,pt(k,48,12.7),pt(k,48,19.8),pt(k+1,48,19.8),pt(k+1,48,12.7));
   rod(2,pt(k,48,12.7),pt(k,48,19.8),.57);
   rod(2,pt(k,42,11.7),pt(k,48,19.8),.49);
   const [a,b]=pt(k+.5,0,19.8*Math.sqrt(3));
   for(let j=0;j<6;j++){
    const q=(i,h)=>hex(a,b,h,19.8,i);
    const u=q(j,48),v=q(j+1,48);
    face(4,(j+k+index)%5===1?0xa6bbb7:0xbc9261,[a,b,49],u,v);
    rod(2,u,v,.47);rod(2,q(j,42),q(j+1,42),.48);
    rod(2,q(j,42),u,.4);rod(2,q(j,42),v,.39);
    rod(3,[a,b,49],u,.42);rod(3,[a,b,42],q(j,42),.4);
    rod(3,[a,b,42],v,.34);
    rod(3,[a,b,42],[a,b,49],.4);
    rod(5,[a,b,41.6],[u[0],u[1],41.6],.42,iron);
    for(let n=1;n<=5;n++){
     const p=(t)=>[a+(t[0]-a)*n/6,b+(t[1]-b)*n/6,41.6];
     rod(5,p(u),p(v),.54,wood);
    }
   }
  }
 }
 set(-2);
 for(const [x,z] of [[86,206],[294,88],[293,327],[128,135],[455,314]]){
  rod(6,[x,z,0],[x,z,44],1.4,0x977860);
  for(let k=0;k<6;k++)face(6,0x96ac87,[x,z,64],hex(x,z,47,20,k),hex(x,z,47,20,k+1));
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
 for(const t of tris){
  const [a,b,c]=t.map(i=>pts[i]);
  const mid=(p,q)=>p.clone().lerp(q,.5),ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
  for(const [p,q,r] of [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]]){
   face(4,0xeeeae0,at(p),at(q),at(r));
   face(4,0xdcdcd5,at(r,-.014),at(q,-.014),at(p,-.014));

  }
 }
 for(const loop of holes)for(let j=0;j<4;j++){
  const a=loop[j],b=loop[(j+1)%4];
  const m=a.clone().lerp(b,.5);
  for(const [u,v] of [[a,m],[m,b]])face(4,iron,at(u),at(v),at(v,-.014),at(u,-.014));
 }
 const ground=(u,v)=>{
  const x=52.7-2.9*v+u*(103.5-9.7*v),z=14.4+54.9*v+u*(-3.8+11.3*v);
  return map(x,z,-2.35*Math.sin(u*Math.PI)*Math.sin(v*Math.PI));
 };
 for(let i=0;i<44;i++)for(let j=0;j<32;j++){
  const a=i/44,b=j/32,r=(i+1)/44,s=(j+1)/32;
  face(5,0xbfb9ab,ground(a,b),ground(r,b),ground(r,s),ground(a,s));
 }
 for(let j=0;j<4;j++){
  const p=(t,h)=>map(...corner[j].map((n,k)=>n*(1-t)+corner[(j+1)%4][k]*t),h);
  rod(0,p(0,-.68),p(1,-.68),1.42,stone,1.36);
  for(let k=0;k<12;k++){
   const a=k/12,b=(k+1)/12;
   // Local section only. No published setting-out plan for piles.
   if(k===2){
    rod(0,p(a,-1),p(a,-7.5),.52,stone,.52,true);
    rod(0,p(a+.022,-.85),p(a+.022,-21.4),.115,iron,.115,true);
   }
   rod(2,p(a,4.7),p(b,4.7),.83,iron,.32);
   rod(3,p(a,4.83),p(b,4.83),.14,0x976048);
   rod(3,p(a,4.68),p(a,4.84),.33,iron);
   for(const t of [a+.02,a+.06])rod(3,p(t,4.68),p(t,4.84),.13,iron);
   if((j===0&&k===9)||(j===2&&k===4)||(j===3&&k===7))continue;
   rod(1,p(a,2.32),p(b,2.32),.28,white,4.64);
   rod(1,p(a,0),p(a,4.65),.22);
   rod(1,p(b,0),p(b,4.65),.22);
   for(let r=1;r<6;r++)rod(1,p(a+r/72,0),p(a+r/72,4.64),.32);
  }
 }
 set(-2);
 for(const [x,z,w,d] of [[250,367,28,24],[300,310,50,37],[309,250,65,40],[202,313,66,44],[164,401,43,83],[205,477,28,55],[239,507,34,61],[302,523,43,94]]){
  block(6,x,z,5,w,10,d,0xd7d8cf);
 }
}
function famalicao({rod,face,block,set}){
 // Local coordinates follow the skew grid on the lower market plan.
 const P=(u,v,h)=>[203+u*192+v*75,182-u*118+v*122,h];
 function truss(a,b,n){
  for(const h of [33,42])rod(2,a(h),b(h),.93,white);
  const pt=(t,h)=>a(h).map((x,i)=>x+(b(h)[i]-x)*t);
  for(let i=0;i<n;i++){
   rod(2,pt(i/n,33),pt((i+.5)/n,42),.64,white);
   rod(2,pt((i+.5)/n,42),pt((i+1)/n,33),.64,white);
  }
 }
 for(let i=0;i<5;i++){
  set(i);
  const x=(i+.5)/5;
  for(const v of [.19,.81]){
   rod(0,P(x,v,-.35),P(x,v,.2),3.2,stone);
   rod(0,P(x,v,.2),P(x,v,.5),2.95,iron);
   for(const dx of [-.004,.004])for(const dz of [-.006,.006])
    rod(0,P(x+dx,v+dz,.5),P(x+dx,v+dz,.91),.27,iron,.27,true);
   for(const u of [x-.078,x+.078]){
    rod(1,P(x,v,.5),P(u,v,33),1.62,white,1.62,true);
    rod(2,P(u,v,33),P(u,v,42),.71,white);
    rod(1,P(u,v,32.4),P(u,v,33.4),2.1,0x939d95);
   }
   truss(h=>P(i/5,v,h),h=>P((i+1)/5,v,h),5);
  }
  truss(h=>P(i/5,0,h),h=>P(i/5,1,h),14);
  if(i===4)truss(h=>P(1,0,h),h=>P(1,1,h),14);
  for(const v of [0,1])truss(h=>P(i/5,v,h),h=>P((i+1)/5,v,h),5);
  for(let k=0;k<9;k++){
   const a=(i+k/9)/5,b=a+1/45;
   rod(3,P(a,0,42.36),P(a,1,42.36),.62,white);
   if(i===4&&k===8)rod(3,P(b,0,42.36),P(b,1,42.36),.62,white);
   for(let j=0;j<28;j++){
    const v=j/28,w=v+1/28;
    for(const [m,n] of [[v,w],[w,v]])rod(3,P(a,m,42.5),P(b,n,42.5),.68,white);
    face(4,0xb8cecb,P(a,v,43),P(b,v,43),P(b,w,43),P(a,w,43));
   }
  }
 }
 set(-1);
 for(const v of [.16,.47,.56,.85])for(let i=0;i<14;i++){
  const a=.06+i*.063;
  rod(5,P(a,v,2),P(a+.058,v,2),5,stone,4);
 }
 for(const [x,z,w,d] of [[91,138,26,111],[142,204,81,25],[251,65,143,31],[362,65,64,31]])block(5,x,z,12,w,24,d,white);
 rod(5,[91,206,0],[91,206,35],26,white,26,true);
 rod(5,[192,212,12],[261,322,12],26,white,24);
 for(let n=0;n<8;n++){
  const pt=(a,h)=>[91+13*Math.cos(a*Math.PI/4),206+13*Math.sin(a*Math.PI/4),h];
  face(5,0x896a57,pt(n,35),pt(n+1,35),[91,206,42]);
 }
 for(let k=0;k<4;k++)for(let j=0;j<4;j++){
  const x=121+k*18,z=106+j*20;
  rod(5,[x,z,0],[x,z,3.7],8.5,wood,8.5,true);
 }
}
function chicxulub({set,rod,block,face}){
 // The court is a separate long-span frame. The four sales bars have six stalls each.
 for(let n=0;n<3;n++){
  set(n);const x=[272,330,388][n];
  const a=[244,229,214][n],b=a+44;
  for(let i=0;i<=3;i++){
   const z=a+i*(b-a)/3;
   for(const sign of [-1,1])face(1,0xd9bb90,[x,z,0],[x+sign*14.5,z,0],[x+sign*14.5,z,20.94],[x,z,15]);
   for(const dx of [-13,13]){
    rod(0,[x+dx,z,.16],[x+dx,z,.38],1.5,iron);
    rod(1,[x+dx,z,.38],[x+dx,z,20.33],.85,iron);
    rod(1,[x+dx,z,19.68],[x+dx,z,20.33],1.27,iron);
   }
   if(i<3)for(const d of [-1,1])block(5,x+d*13,z+7.3,2.55,4,5.1,13.5,wood);
  }
  block(1,x,(a+b)/2,7.5,.98,15,b-a,stone);
  block(0,x,(a+b)/2,.08,30,.16,b-a+1,stone);
  for(const sign of [-1,1]){
   const pt=(w,z)=>[x+sign*w,z,15+w*.41];
   for(let j=0;j<4;j++){
    const z=a+j*(b-a)/3;
    rod(2,pt(0,z),pt(28,z),1.4,iron);

   }
   for(let i=0;i<17;i++){
    const w=i*1.65;
    const up=(w,z,h)=>[x+sign*w,z,15+w*.41+h];
    rod(3,up(w,a-7,1.05),up(w,b+7,1.05),.71,wood);
   }
   rod(3,pt(28,a-7),pt(28,b+7),1.4,iron);
   face(4,0xd8caad,...[pt(0,a-7),pt(28,a-7),pt(28,b+7),pt(0,b+7)].map(([x,z,h])=>[x,z,h+1.41]));
  }
  rod(3,[x,a-7,15],[x,b+7,15],1.1,iron);
 }
 set(3);
 block(0,447,164,0,31,.3,163,stone);
 for(let j=0;j<9;j++)for(const sign of [-1,1]){
  const z=84+j*20;
  face(1,0xd9bb90,[447,z,0],[447+sign*15,z,0],[447+sign*15,z,20.6],[447,z,15]);
 }
 for(let k=0;k<3;k++)for(const x of [434,460])block(5,x,207+k*14,2.5,4,5,13.8,wood);
 for(let j=0;j<33;j++){
  const x=419+j*1.75,y=16+Math.abs(447-x)*11/28;
  rod(3,[x,83,y],[x,246,y],.68,wood);
 }
 for(const x of [432,462])block(1,x,143,10,.8,20,118,stone);
 for(const x of [419,475])face(4,0xd8caad,[447,83,16.34],[447,246,16.34],[x,246,27.34],[x,83,27.34]);
 for(let i=0;i<=8;i++)for(const x of [419,475])rod(2,[447,84+i*20,15],[x,84+i*20,26],1.2,iron);
 set(4);
 for(let k=0;k<=4;k++){
  const x=54+k*43;
  for(const z of [94,188]){
   rod(0,[x,z,-.3],[x,z,.6],4.5,stone);
   rod(1,[x,z,.6],[x,z,34],1.42,iron);
   rod(2,[x,z,34],[x,z,39],.88,iron);
   if(k<4){
    rod(2,[x,z,39],[x+43,z,39],.94,iron);
    rod(2,[x,z,34],[x+43,z,34],1.4,iron);
   }
  }
  for(const h of [34,39])rod(2,[x,94,h],[x,188,h],1.1);
  for(let j=0;j<12;j++){
   const z=94+j*94/12;
   rod(2,[x,z,34],[x,z+3.92,39],.6);
   rod(2,[x,z+3.92,39],[x,z+7.84,34],.6);
  }
 }
 for(let n=0;n<38;n++)rod(3,[54,94+n*2.5,39],[226,94+n*2.5,39],.68,wood);
 block(4,140,141,39.7,173,.56,96,0xd7c49f);
 set(-1);
 for(const x of [308,352])for(const z of [127,150])block(5,x,z,5,1,10,13,stone);
 for(const z of [120,163])for(const x of [319,341])block(5,x,z,5,17,10,1,stone);
 block(5,140,141,.1,150,.2,78,0xd5c4a7);
 set(-2);
 for(const [x,z] of [[256,140],[291,119],[303,180],[375,127],[401,109],[332,166]]){
  rod(6,[x,z,0],[x,z,20],1.2,wood);
  for(let i=0;i<8;i++){
   const p=n=>[x+12*Math.cos(n*.785),z+12*Math.sin(n*.785),17];
   face(6,0x93ab7e,[x,z,27],p(i),p(i+1));
  }
 }
}
export function construct(group,id){
 const k=kit(group);
 [figueres,orchids,plaza,famalicao,chicxulub][id-25](k);k.finish();
}
