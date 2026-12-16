// All construction coordinates are [sheet X, sheet Y, elevation] in the
// registered survey frame for that case. Finish, supporting steel and bearing
// elements keep their bay key throughout all four views.
import * as T from '../../lib/three.module.min.js';
import {mergeGeometries} from '../../lib/utils/BufferGeometryUtils.js';
import {chicxulub} from './chicxulub.js?v=chic10';
import {famalicao} from './famalicao.js?v=fam9';
import {plaza} from './kait.js?v=kait8';
const iron=0x415457,white=0xedece2,stone=0xc9bdab,wood=0xb68151,clay=0xb96e4a;
const vec=([x,z,y])=>new T.Vector3(x,y,z);
function kit(scene){
 const bins=new Map(),cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,10);
 let bay=0,normal=null;
 function group(layer,color,form){
  const key=[bay,layer,color,form,normal].join('/');
  if(!bins.has(key))bins.set(key,{bay,layer,color,form,normal,parts:[]});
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
  for(const {bay,layer,color,form,normal,parts} of bins.values()){
   const mat=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.77});
   let mesh;
   if(form==='face'){
    mesh=new T.Mesh(mergeGeometries(parts),mat);parts.forEach(g=>g.dispose());
   }else{
    mesh=new T.InstancedMesh(form==='box'?cube:tube,mat,parts.length);
    parts.forEach((m,i)=>mesh.setMatrixAt(i,m));
   }
   mesh.userData={bay,layer,color,normal};scene.add(mesh);
  }
 }
 return {rod,face,block,finish,set:n=>bay=n,direction:v=>normal=v};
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
export function construct(group,id){
 const k=kit(group);
 [figueres,orchids,plaza,famalicao,chicxulub][id-25](k,group);k.finish();
}
