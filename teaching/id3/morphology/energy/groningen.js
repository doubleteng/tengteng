import * as T from '../../lib/three.module.min.js';
import {v,white,steel,wood,glass,alu,stone} from './fabric.js?v=light4';
import {photovoltaic} from './photovoltaic.js?v=light4';

// Roof plan and B–B section. South is +Z in the study coordinates.
// The half-level landings, rake of the perimeter posts and roof share a datum.
export function academy(f){
 const {box,strut}=f;
 const depth=50.4,bay=depth/8,pitch=2.93;
 const roof=z=>14.31-.284*z;
 const half=z=>29.7-Math.abs(z)*.228;
 const face=(points,c)=>{
  const g=new T.BufferGeometry().setFromPoints(points);
  g.setIndex([0,1,2,0,2,3]);f.solid(g,c,v());
 };
 function slab(z1,z2,y,width=0){
  const a=width||half(z1)-.12*y-.4,b=width||half(z2)-.12*y-.4;
  const shape=new T.Shape();shape.moveTo(-a,-z1);shape.lineTo(a,-z1);shape.lineTo(b,-z2);shape.lineTo(-b,-z2);shape.closePath();
  f.solid(new T.ExtrudeGeometry(shape,{depth:.29,bevelEnabled:false}).rotateX(-Math.PI/2),y?white:stone,v(0,y-.29,0));
 }
 slab(-27,26,0);slab(-26,15,-3.37);
 for(const y of [3.2,7.5,10.8,14.2,17.9])slab(-26.8+.093*y,-11,y);
 for(const y of [4.86,8.38])slab(1.6,15.4,y);
 slab(1.6,5.4,11.86);
 for(let i=0;i<5;i++){
  const y=[0,3.2,7.5,10.8,14.2][i],z=i%2?-6:-3;
  const start=v(i%2?7:-7,y,z),end=v(-start.x,y+1.62,z);
  const m=start.clone().lerp(end,.5);
  box(m.x,m.y-.115,m.z,Math.sqrt(196+1.62**2),.23,2.15,stone,Math.atan2(1.62,end.x-start.x));
  for(const s of [-1,1])strut(start.clone().add(v(0,1,s)),end.clone().add(v(0,1,s)),.054,alu);
  box(start.x,y-.122,(-11+z)/2,2.05,.244,z+11,white);
  if(i<4)box(end.x,y+1.498,(1.6+z)/2,2.05,.244,1.6-z,white);
 }
 for(const z of [-24,-11,1.6,14.9]){
  const top=roof(z)-.3;
  for(let i=-5;i<=5;i++){
   const x=i*4.1;
   box(x,top/2,z,.21,top,.21,white);
   if(i<5&&!(Math.abs(i)<3&&Math.abs(z)<14))box(x+2.05,top/2,z,3.89,top,.034,glass);
  }
 }
 for(const t of [-1,1]){
  for(let j=0;j<40;j++){
   const z=(j-20)*1.26,z2=z+1.26;
   const at=(z,r)=>v(t*(half(z)+(1-r)*.12*roof(z)),r*roof(z),z);
   strut(at(z,0),at(z,1),.17,wood);
   face([at(z,0),at(z2,0),at(z2,1),at(z,1)],glass);
   if(j%5===0)strut(at(z,1),at(z,0).add(v(0,0,1.26)),.12,wood);
  }
  const z=t*25.2,h=roof(z),x=half(z);
  for(let i=0;i<40;i++){
   const X=(i-20)*x/20,P=x/20;
   strut(v(X,0,z+t*.1*h),v(X,h,z),.14,wood);
   face([v(X,0,z+t*.1*h),v(X+P,0,z+t*.1*h),v(X+P,h,z),v(X,h,z)],glass);
  }
 }
 const counts=[15,16,17,18,17,18,17,15];
 for(let j=0;j<=8;j++){
  const z=(j-4)*bay,w=half(z);
  box(0,roof(z)-.285,z,2*w,.57,.18,white);
  if(j===8)break;
  const far=z+bay;
  face([v(-w,roof(z),z),v(w,roof(z),z),v(half(far),roof(far),far),v(-half(far),roof(far),far)],glass);
  for(let k=-7;k<=7;k++)strut(v(k*pitch,roof(z)-.07,z),v(k*pitch,roof(far)-.07,far),.13,white);
 }
 let group=0;
 for(let j=0;j<8;j++)for(let i=0;i<counts[j];i++){
  const z=(j-4)*bay+.13,run=bay-.26;
  const x=(i-(counts[j]-1)/2+(j===4&&i>=13?1:0))*pitch;
  const apex=v(x,roof(z)+1.29,z);
  strut(v(x,roof(z),z),apex,.104,steel);
  for(const t of [-1,1]){
   const base=v(x+t*1.39,roof(z)+.06,z);
   strut(apex,base,.081,alu);
   const end=v(x,roof(z+run)+.06,z+run);
   strut(base,end,.09,alu);strut(apex,end,.085,alu);
   const count=(group<4&&t===1)?7:6;
   for(let k=0;k<count;k++){
    const a=(k+.5)/count,lo=base.clone().lerp(end,a),hi=apex.clone().lerp(end,a);
    const edge=hi.clone().sub(lo),mid=lo.clone().lerp(hi,.5);
    const angle=Math.atan2(edge.y,edge.x);
    const alpha=t>0?angle-Math.PI:angle;
    const width=run/count-.03;
    const u=f.aperture('PV fan · '+(group+1),mid.x-.34*Math.sin(alpha),mid.y+.34*Math.cos(alpha),mid.z,Math.max(.235,edge.length()),width,alpha,{pv:true,pvFace:.007,layers:['Roof truss and glazing','Triangular frame','PV strip','Clips and fasteners']});
    photovoltaic(f,u,24);
    strut(lo,hi,.1,alu);
   }
  }
  group++;
 }
}
