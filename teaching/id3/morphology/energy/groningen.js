import * as T from '../../lib/three.module.min.js';
import {v,white,steel,wood,glass,alu,stone} from './fabric.js?v=trim8';
import {faceTie,cleat} from './solarMid.js?v=trim8';
import {photovoltaic} from './photovoltaic.js?v=trim8';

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
 // B–B shows a basement under the south wing only.
 slab(-27,26,0);slab(1.6,15.4,-3.37);
 for(const z of [1.6,15.4])box(0,-1.83,z,2*(half(z)-.4),3.08,.28,stone);
 for(const t of [-1,1]){
  const a=v(t*(half(1.6)-.4),-1.83,1.6),b=v(t*(half(15.4)-.4),-1.83,15.4);
  f.solid(new T.BoxGeometry(.28,3.08,a.distanceTo(b)),stone,a.clone().lerp(b,.5),v(1,1,1),
   new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.atan2(b.x-a.x,b.z-a.z)));
 }
 for(const y of [3.2,7.5,10.8,14.2,17.9])slab(-27.34+.1*y,y===17.9?-18.9:-11,y);
 for(const y of [4.86,8.38])slab(1.6,15.4,y);
 slab(1.6,5.4,11.86);
 // B–B: maintain the offset between the north and south floor plates.
 // Both ends of each bridge terminate on an actual slab edge.
 for(const [j,[north,south]] of [[3.2,4.86],[7.5,8.38],[10.8,11.86]].entries()){
  const x=j%2?6:-6;
  const start=v(x,north,-11),end=v(x,south,1.6);
  const angle=-Math.atan2(south-north,12.6);
  f.solid(new T.BoxGeometry(2.15,.23,start.distanceTo(end)),stone,
   start.clone().lerp(end,.5).add(v(0,-.115,0)),v(1,1,1),
   new T.Quaternion().setFromAxisAngle(v(1,0,0),angle));
  for(const t of [-1,1]){
   const offset=v(t,1,0);
   strut(start.clone().add(offset),end.clone().add(offset),.054,alu);
   for(let k=0;k<=10;k++){
    const p=start.clone().lerp(end,k/10).add(v(t,0,0));
    strut(p,p.clone().add(v(0,1,0)),.041,alu);
   }
   strut(start.clone().add(v(t,-.21,0)),end.clone().add(v(t,-.21,0)),.12,white);
  }
 }
 for(const t of [-1,1])for(let j=0;j<5;j++){
  const levels=[0,3.2,7.5,10.8,14.2,17.9];
  const h=levels[j],H=levels[j+1];
  box(t*13,(h+H)/2,j===4?-22:-19,.2,H-h,j===4?6:12,white);
  box(t*7,(h+H)/2,j===4?-19:-13,8,H-h,.16,glass);
 }
 // Continuous sloping girders under the transverse glazing bars. Station
 // positions are reconstructed from the offset floor edges in B–B.
 const stations=[-24,-11,1.6,14.9],lines=Array.from({length:11},(_,i)=>(i-5)*4.1);
 const beam=(x,z)=>v(x,roof(z)-.86,z);
 const q=new T.Quaternion().setFromAxisAngle(v(1,0,0),Math.atan(.284));
 const flange=new T.BoxGeometry();
 for(const x of lines){
  const A=beam(x,-25.2),B=beam(x,25.2),mid=A.clone().lerp(B,.5);
  for(const end of [A,B])box(...end,.225,.584,.184,white);
  for(const y of [-.265,.265])f.solid(flange,white,mid.clone().add(v(0,y,0)),v(.27,.05,A.distanceTo(B)),q);
  f.solid(flange,white,mid,v(.042,.49,A.distanceTo(B)),q);
  for(const z of stations){
   const top=roof(z)-1.15,base=z<0?-.29:-3.66;
   box(x,(top+base)/2,z,.21,top-base,.21,white);
   box(x,top-.045,z,.34,.09,.36,steel);
   box(x,base-.27,z,1.2,.54,1.2,stone);
   if(x<20.49&&!(Math.abs(x+2.05)<10.25&&Math.abs(z)<14))
    box(x+2.05,top/2,z,3.89,top,.034,glass);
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
  for(const side of [-1,1]){
   const end=v(side*x,h,z),a=v(side*x,0,z+t*.1*h),b=v(side*(x+.12*h),0,z);
   const triangle=new T.BufferGeometry().setFromPoints([a,b,end]);
   triangle.setIndex([0,1,2]);f.solid(triangle,glass,v());
   strut(a,end,.14,wood);strut(b,end,.17,wood);
  }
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
  for(let k=-7;k<=7;k++){
   const rail=box(k*pitch,roof(z+bay/2)-.065,z+bay/2,.13,.13,bay-.18,white);
   rail.m.elements[9]=-.284*(bay-.18);
  }
 }
 const channel=new T.BoxGeometry();
 let group=0;
 for(let j=0;j<8;j++)for(let i=0;i<counts[j];i++){
  const z=(j-4)*bay+.13,run=bay-.26;
  const x=(i-(counts[j]-1)/2+(j===4&&i>=13?1:0))*pitch;
  const apex=v(x,roof(z)+1.29,z),end=v(x,roof(z+run)+.118,z+run);
  // Cut the three tapering bars at a common toe plate before their
  // axes converge. The cheek bars have plumb cuts at the head blocks.
  const rail=p=>{
   const a=p.clone().lerp(end,.056/run),b=end.clone().lerp(p,.44/run);
   const bar=box(...a.clone().lerp(b,.5),.069,.069,b.z-a.z,alu);
   bar.m.elements[8]=b.x-a.x;bar.m.elements[9]=b.y-a.y;
   return bar;
  };
  const foot=end.clone().lerp(apex,.44/run),heel=roof(foot.z)+.118;
  const faceWidth=.0345+.44*1.18/run;
  const toe=new T.BufferGeometry().setFromPoints([
   v(-faceWidth,heel-.0345-end.y,-.44),v(faceWidth,heel-.0345-end.y,-.44),
   v(.056,-.0345,0),v(-.056,-.0345,0),
   v(-faceWidth,foot.y+.0345-end.y,-.44),v(faceWidth,foot.y+.0345-end.y,-.44),
   v(.056,.0345,0),v(-.056,.0345,0)
  ]);
  toe.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);
  f.solid(toe,steel,end);
  const ridge=rail(apex);
  // Brace the high point directly onto the transverse roof bar.
  const high=v(x,roof(z-.13),z-.09);
  box(...apex,.112,.112,.112,steel);
  const leg=box(x,(apex.y-.056+high.y)/2,z-.045,.098,apex.y-.056-high.y,.098,steel);
  leg.m.elements[6]=.09;
  const support=(p,dir)=>{
   if(dir<0)box(...p,.112,.112,.112,steel);
   // The upstream cleat bears on top of the roof bar. At the far
   // end its opposite number returns from the toe to the same face.
   const target=v(p.x,roof(p.z+dir*.13),p.z+dir*(dir>0?.096:.08));
   const depth=dir<0?.056:.0345-.026*.284;
   const start=p.clone().add(v(0,-depth,-.026));
   cleat(f,null,target,start,steel,.048,[0,0],[0,dir<0?0:-.284]);
  };
  support(end,1);
  for(const t of [-1,1]){
   const base=v(x+t*1.18,roof(z)+.118,z);
   const a=apex.clone().lerp(base,.056/1.18),b=base.clone().lerp(apex,.056/1.18);
   const endBar=box(...a.clone().lerp(b,.5),Math.abs(a.x-b.x),.069,.069,alu);
   endBar.m.elements[1]=(b.y-a.y)*t;
   support(base,-1);
   const rake=rail(base);
   const count=(group<4&&t===1)?7:6;
   for(let k=0;k<count;k++){
    // Fit each rectangular laminate inside the narrowing glass-roof prism.
    // Use the plane through its two ridges, including the south fall.
    const edge=apex.clone().sub(base).normalize().multiplyScalar(-t);
    const normal=end.clone().sub(base).cross(edge).normalize();
    const cross=edge.clone().cross(normal);
    const step=end.clone().sub(base).dot(cross)/count;
    const lo=k/count,hi=(k+1)/count;
    const center=base.clone().lerp(apex,.5).lerp(end,(lo+hi)/2);
    const length=Math.max(.24,base.distanceTo(apex)*(1-hi+.4/count)-.15);
    // The opposed end shoes share one apex. Stop the final glass strips
    // short of the joint so the two return rails have independent seats.
    const trim=k===count-1?.55:0;
    const origin=center.clone().addScaledVector(normal,.34).addScaledVector(cross,-trim/2).add(v(t*.066,.205,0));
    const u=f.aperture('PV fan · '+(group+1),...origin,length,step-.034-trim,0,{pv:true,pvFace:.007,layers:['Roof truss and glazing','Triangular frame','PV strip','Clips and fasteners']});
    photovoltaic(f,u,24);
    const rotation=new T.Matrix4().makeBasis(edge,normal,cross);
    rotation.setPosition(origin.clone().sub(origin.clone().applyMatrix4(rotation)));
    for(const p of u.parts)p.m.premultiply(rotation);
    for(const pair of u.guides)for(const point of pair)point.applyMatrix4(rotation);
    u.normal.copy(normal);u.along.copy(edge);u.a=Math.asin(edge.y);
    u.at=(s=0,h=0,r=0)=>origin.clone().addScaledVector(edge,s).addScaledVector(normal,h).addScaledVector(cross,r);
    for(const sign of [-1,1]){
     const r=sign*((step-trim)/2-.047),A=u.at(-length/2,-.307,r),B=u.at(length/2,-.307,r);
     // Keep the bearing face parallel to the strip. A free-rotating
     // square strut would leave the foot resting on one edge.
     const q=new T.Quaternion().setFromRotationMatrix(rotation);
     const bar=f.solid(channel,alu,A.clone().lerp(B,.5),v(length,.034,.064),q,u,1);
     // Keep the two fans on opposite faces of the shared ridge.
     // Cut each cleat back to the actual faces of the two angled rails.
     for(const side of [base,apex]){
      const fraction=(k+.5+(r-trim/2)/step)/count;
      const node=side.clone().lerp(end,Math.max(.026,fraction));
      if(side===apex)node.x+=t*.024;
      const s=side===base?t:-t;
      const target=u.at(s*(length/2-.042),-.307,r);
      faceTie(f,node,side===base?rake:ridge,target,bar,.026,steel,u);
      if(sign===-1&&side===base){
       // Follow the selected foot to its nearer prism shoe and then
       // the transverse bar, sloped girder and its closest bearing.
       const endShoe=node.distanceTo(end)<node.distanceTo(base);
       const shoe=endShoe?end:base,z0=shoe.z+(endShoe?.13:-.13);
       const x0=lines.reduce((a,b)=>Math.abs(a-shoe.x)<Math.abs(b-shoe.x)?a:b);
       const z1=stations.reduce((a,b)=>Math.abs(a-z0)<Math.abs(b-z0)?a:b);
       const tip=u.at(s*(length/2-.042),-.29,r);
       const seat=v(shoe.x,roof(z0)-.08,z0);
       const bearing=v(shoe.x,roof(z0),z0+(endShoe?-.034:.05));
       const toe=shoe.clone().add(v(0,endShoe?-.0345+.026*.284:-.056,-.026)).lerp(bearing,.04);
       const head=endShoe?shoe.clone().add(v(0,.026*.284,-.026)):shoe;
       const path=[[tip,'Strip shoe'],[target,'Bearing channel'],[node,'Aluminium frame'],[head,'Prism seat'],
        [toe,'Roof cleat'],[bearing,'Roof cleat'],[seat,'Roof cleat'],[v(x0,seat.y,z0),'Transverse bar'],[beam(x0,z0),'Sloping girder'],
        [beam(x0,z1),'Post head'],[v(x0,z1<0?-.29:-3.66,z1),'Column'],[v(x0,z1<0?-.56:-3.93,z1),'Footing']];
       u.load=[];u.loadLabels=[];
       for(const [p,name] of path)if(!u.load.length||p.distanceTo(u.load.at(-1))>.001){
        u.load.push(p);u.loadLabels.push(name);
       }
      }
     }
    }
   }
  }
  group++;
 }
}
