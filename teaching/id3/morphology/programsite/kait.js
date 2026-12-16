// Local metres, parallel to the X and Y dimensions on the 1:800 plan.
// Origin at X0 / Y-NW. Rotate into the separate campus drawing only here.
import * as T from '../../lib/three.module.min.js';
import {openings} from './openings.js';
const S=1.075;
export const world=(x,y,h)=>[286.75+y*S,448.6-x*S,h*S];
const corners=[[2.27,3.16],[89,0],[78.5,55.4],[0,49.04]];
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const edge=(i,t)=>{
 const p=lerp(corners[i],corners[(i+1)%4],t);
 // Curved portions of the east and north boundaries, R420 and R200.
 if(i===2)p[1]-=Math.min(t,.6)*(1-Math.min(t,.6)/.6)*47.6**2/(840*.6);
 if(i===1)p[0]-=Math.max(0,t-.42)*(1-t)*56**2/400;
 return p;
};
const onSheet=([x,y])=>[(x-100)/11.81,(y-88)/11.81];
// Control elevations along the diagonal section. Values are GL in metres.
const roof=[4.833,3.899,3.128,2.466,1.807,1.182,.739,.411,.298,.213,.415,.674,1.082,1.383,1.836];
const floor=[2.78,1.904,.977,.076,-.712,-1.338,-1.775,-2.074,-2.135,-2.155,-2.008,-1.666,-1.19,-.721,-.30];
const section=[0,5.308,13.526,21.744,29.962,38.18,46.398,54.616,62.834,71.045,79.27,87.487,95.707,98.994,101.585];
// Thin plate interpolation through section ordinates and roof contour picks.
// Solve once in local coordinates. The lower surface uses measured clearances.
function interpolate(points){
 const K=(x,y)=>{const r=x*x+y*y;return r?r*Math.log(r):0;};
 const n=points.length;
 const A=points.map(([x,y,h])=>[...points.map(([a,b])=>K(x-a,y-b)),1,x,y,h]);
 for(let k=0;k<3;k++)A.push([...points.map(p=>k?p[k-1]:1),0,0,0,0]);
 for(let i=0;i<n+3;i++){
  let m=i;
  for(let j=i+1;j<A.length;j++)if(Math.abs(A[j][i])>Math.abs(A[m][i]))m=j;
  [A[m],A[i]]=[A[i],A[m]];
  const s=A[i][i];
  for(let j=i;j<n+4;j++)A[i][j]/=s;
  for(let k=0;k<n+3;k++)if(k!==i){
   const v=A[k][i];
   for(let j=i;j<n+4;j++)A[k][j]-=A[i][j]*v;
  }
 }
 const w=A.map(r=>r[n+3]);
 return (x,y)=>{
  let h=w[n]+w[n+1]*x+w[n+2]*y;
  for(let i=0;i<n;i++)h+=w[i]*K(x-points[i][0],y-points[i][1]);
  return h;
 };
}
const diagonal=section.map(t=>lerp(corners[1],corners[3],t/section.at(-1)));
const levels=diagonal.map((p,i)=>[...p,roof[i]]);
// Points on the published roof contours (pixel picks relative to the plan crop).
for(const [h,...pts] of [
 [.3,[298,385],[350,349],[395,390],[355,427]],
 [.5,[234,397],[312,300],[612,353],[664,390],[593,455],[285,465]],
 [1,[177,406],[341,240],[696,288],[749,387],[687,479],[445,513],[198,486]],
 [1.5,[143,390],[326,187],[751,246],[812,365],[745,509],[413,539]],
 [2,[113,355],[417,153],[792,205],[854,359],[794,540],[431,565]],
 [2.5,[93,310],[438,116],[841,171],[887,372],[864,575]],
 [3,[112,184],[421,86],[879,127],[932,369],[893,544]],
 [3.5,[915,91],[955,300],[895,615]],[4,[948,65]]
])for(const [x,y] of pts)levels.push([(x-64)/10.75,(y-44)/10.75,h]);
const fitted=interpolate([...levels,[2.27,3.16,3.75],[78.5,55.4,3.92],[42,1.71,3.46],[1.3,22,3.11],[41,51.3,2.66],[83.3,28,3.92]]);
const top=(x,y)=>Math.max(.20,fitted(x,y));
const gap=interpolate([...diagonal.map((p,i)=>[...p,roof[i]-floor[i]]),
 [2.27,3.16,2.30],[78.5,55.4,2.55],[43,1.7,2.23],[41,51.3,2.59],[1.3,22,2.36],[83.3,28,2.45],[26,30.8,top(26,30.8)+2.167]]);
export const height=(x,y)=>Math.max(-2.167+.00021*((x-26)**2+(y-30.8)**2),top(x,y)-gap(x,y));
const doors=[[.806,2],null,[.036,1.6],[.195,1.8]];
// FIX 01–23 in perimeter order. Fractions refer to the edge from corner i.
const windows=[
 [[.084,1.5],[.244,1.5],[.345,1.42],[.401,1.5],[.548,1.5],[.649,1.6],[.727,1.7],[.913,1.7]],
 [[.068,1.34],[.176,1.59],[.932,1.41]],
 [[.133,1.6],[.418,1.6],[.508,1.42],[.572,1.87],[.714,1.9],[.833,1.79],[.954,1.4]],
 [[.078,1.55],[.494,1.4],[.701,1.45],[.793,1.2],[.925,1.5]]
];
export const doorstep=doors.map((d,i)=>d&&edge(i,d[0]));
export const walk=(x,y)=>world(x,y,height(x,y)+.39).slice(0,2);
export const routeHeight=(x,z)=>S*(height(Math.max(0,Math.min(89,(448.6-z)/S)),Math.max(0,Math.min(55.4,(x-286.75)/S)))+.4);
function rim(i,t,d){
 const p=edge(i,t),a=edge(i,t-.0001),b=edge(i,t+.0001),len=distance(a,b);
 return [p[0]+d*(b[1]-a[1])/len,p[1]-d*(b[0]-a[0])/len];
}
export const boundary=corners.flatMap((_,i)=>Array.from({length:97},(_,j)=>world(...rim(i,j/96,8.95),0).slice(0,2)));
// RC pile centres by diameter, digitized from the foundation sheet.
const piles=[
 [1.4,[98,96,131,100,189,109,309,105,947,81,1067,78,1182,64,101,129,1121,418,1105,495,68,697,175,685,295,691,1055,777]],
 [1.2,[389,104,469,101,628,96,707,93,878,56,455,71,1149,62,1177,97,1154,136,1111,332,1141,339,1093,412,1077,490,1058,610,1089,613,1055,743,1045,710,1023,767,973,747,862,763,853,731,774,722,695,714,615,707,535,701,455,697,375,692,361,722,101,693,75,663,90,632,101,399,113,167]],
 [1,[549,99,788,90,868,87,479,70,535,67,559,65,615,63,639,61,695,60,718,59,775,58,799,57,854,57,1137,214,1167,221,837,761,782,756,758,754,703,748,679,746,624,741,601,740,545,735,521,734,465,731,441,729,386,724,97,554,61,552,100,477,67,475,68,398,108,322,72,320,110,244,76,242]]
];
const anchors=[182,87,194,87,307,67,387,64,455,71,479,70,535,67,559,65,615,63,639,61,695,60,718,59,775,58,799,57,854,57,878,56,946,59,1066,55,1182,64,1179,141,1167,221,1141,339,1121,418,1105,495,1089,613,1070,712,1055,777,969,772,862,763,837,761,782,756,758,754,703,748,679,746,624,741,601,740,545,735,521,734,465,731,441,729,386,724,361,722,293,728,180,708,168,708,68,697,65,630,61,552,67,475,68,398,72,320,76,242,88,166,98,96];
const white=0xebece8,steel=0x66777a,concrete=0xb3aaa1;
const holes=openings.map(([x,y,w,h])=>{
 const cx=(x+w/2-49.8)*.837,cy=(y+h/2-10.6)*.837;
 const a=Math.min(w*.837,3)/2,b=Math.min(h*.837,3)/2;
 return [cx-a,cy-b,cx+a,cy+b];
});
// Rectilinear constrained mesh. Include every reveal line before trimming
// the outermost cells to the survey. No triangles span the roof lights.
function skin(group,layer,color){
 const roof=layer===4||layer===5,vertices=[],indices=[],cache=new Map();
 const cuts=(k,max)=>{
  const a=new Set([0,max]);
  if(roof)for(const h of holes){a.add(h[k]);a.add(h[k+2]);}
  // Snap in metres before meshing. Coincident cuts such as x + width
  // and the next opening coordinate can differ by one floating-point bit.
  const sorted=[...new Set([...a].map(x=>+x.toFixed(6)))].sort((a,b)=>a-b),out=[0];
  for(let i=1;i<sorted.length;i++){
   const lo=sorted[i-1],n=Math.ceil((sorted[i]-lo)/.67);
   for(let j=1;j<=n;j++)out.push(lo+(sorted[i]-lo)*j/n);
  }
  return out;
 };
 const X=cuts(0,89),Y=cuts(1,55.4);
 function vertex([x,y],bottom){
  const key=x.toFixed(6)+'/'+y.toFixed(6)+'/'+bottom;
  if(cache.has(key))return cache.get(key);
  const u=y/55.4,v=1-x/78.5;
  const du=89-10.5*u-x,dv=55.4-6.36*v-y;
  if(du<3)x+=(edge(1,u)[0]-89+10.5*u)*(1-du/3);
  if(dv<3&&v>=0)y+=(edge(2,v)[1]-55.4+6.36*v)*(1-dv/3);
  const border=Math.min(du,dv,x-2.27+.046*y,y-3.16+.035*x);
  const buildUp=layer===5?.012+.098*Math.max(0,Math.min(1,(3.45-border)/.45)):0;
  const h=roof?top(x,y)+buildUp+(bottom?0:layer===5?.030:.012):height(x,y);
  const [a,b,c]=world(x,y,h),index=vertices.length/3;
  vertices.push(a,c,b);cache.set(key,index);
  return index;
 }
 const boundaries=new Map();
 for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++){
  const a=X[i-1],b=X[i],c=Y[j-1],d=Y[j];
  if(roof&&holes.some(([x,y,r,s])=>a+b>2*x&&a+b<2*r&&c+d>2*y&&c+d<2*s))continue;
  let poly=[[a,c],[b,c],[b,d],[a,d]];
  for(let m=0;m<4&&poly.length;m++){
   const [x,y]=corners[m],[r,s]=corners[(m+1)%4];
   const inside=([u,v])=>(r-x)*(v-y)-(s-y)*(u-x);
   const next=[];
   for(let n=0;n<poly.length;n++){
    const p=poly[n],q=poly[(n+1)%poly.length],f=inside(p),g=inside(q);
    if(f>=0)next.push(p);
    if((f>0&&g<0)||(g>0&&f<0))next.push(lerp(p,q,f/(f-g)));
   }
   poly=next;
  }
  if(poly.length<3)continue;
  const up=poly.map(p=>vertex(p,false)),down=roof?poly.map(p=>vertex(p,true)):[];
  for(let k=2;k<up.length;k++){
   indices.push(up[0],up[k],up[k-1]);
   if(roof)indices.push(down[0],down[k-1],down[k]);
  }
  if(roof)for(let n=0;n<up.length;n++){
   const r=(n+1)%up.length,a=up[n],b=up[r];
   if(a===b)continue;
   const key=Math.min(a,b)*1000000+Math.max(a,b);
   if(!boundaries.delete(key))boundaries.set(key,[a,b,down[r],down[n]]);
  }
 }
 // Split normals between the curved plate and its thin exposed edges.
 for(const ids of boundaries.values()){
  const n=vertices.length/3;
  for(const i of ids)vertices.push(...vertices.slice(3*i,3*i+3));
  indices.push(n,n+1,n+2,n,n+2,n+3);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.88}));
 mesh.userData={bay:0,layer,color};group.add(mesh);
}
// Positions of the two rows of RC bearings and the vertical tie-downs.
// Outer beam geometry follows changes of width on the foundation plan.
const outline=[
 [[78,94],[95,76],[133,83],[227,80],[303,64],[888,41],[947,53],[1187,45],[1202,62]],
 [[1202,62],[1182,161],[1183,201],[1098,635],[1079,694],[1071,735],[1075,784]],
 [[1075,784],[1054,800],[1018,784],[927,772],[865,779],[568,747],[275,733],[213,716],[100,710],[64,716],[48,699]],
 [[48,699],[60,636],[60,592],[51,573],[68,222],[81,204],[85,131],[78,94]]
].map(poly=>poly.map(onSheet));
function project(p,i){
 const a=corners[i],b=corners[(i+1)%4];
 return Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/distance(a,b)**2));
}
function baseLevel(p){
 let best=Infinity,h;
 for(let i=0;i<4;i++){
  const a=edge(i,project(p,i)),d=distance(a,p);
  if(d<best){best=d;h=height(...a)-.32;}
 }
 return h;
}
export function plaza({rod,face,set},group){
 set(0);
 skin(group,4,0xe7e8e9);skin(group,5,0xd4d5d6);skin(group,7,0xbbc2c8);
 const tube=(l,a,b,w,c)=>rod(l,a,b,w*S,c,w*S,true);
 for(const [d,xy] of [...piles,[.115,anchors]])for(let k=0;k<xy.length;k+=2){
  const p=onSheet(xy.slice(k,k+2)),h=baseLevel(p),anchor=d<1;
  const at=z=>world(...p,h-z);
  tube(0,at(anchor?0:1.37),at(anchor?18.9:7.4),d,anchor?steel:concrete);
  if(anchor){
   tube(0,at(-.11),at(0),.31,steel);
   tube(0,at(14.7),at(18.9),.23,steel);
  }
 }
 for(let i=0;i<4;i++){
  const A=corners[i],B=corners[(i+1)%4],L=distance(A,B);
  const poly=outline[i],door=doors[i];
  const offset=(t,d)=>rim(i,t,d);
  const prev=(i+3)%4;
  const cornerPoint=(side,t,d)=>world(...rim(side,t,d),(height(...A)+.03)*(1-(d/9)**2)-.14*(d/9)**2);
  for(let j=0;j<9;j++){
   const a=cornerPoint(i,0,j),b=cornerPoint(prev,1,j);
   face(6,0x899d79,a,cornerPoint(i,0,j+1),cornerPoint(prev,1,j+1),b);
  }
  const cuts=new Set([0,1]);
  const N=Math.ceil(L/.62);
  for(let n=1;n<N;n++)cuts.add(n/N);
  const spans=[...windows[i],...(door?[door]:[])].map(([t,w])=>{
   const r=w/(2*L);cuts.add(t-r);cuts.add(t+r);return [t-r,t+r,door&&t===door[0]];
  });
  // Continuous variable-width ground beam with closed bottom and returns.
  for(let j=1;j<poly.length;j++){
   const u=poly[j-1],v=poly[j],n=Math.ceil(distance(u,v)/.9);
   const profile=k=>{
    const p=lerp(u,v,k/n),t=project(p,i),q=edge(i,t),h=height(...q)-.32;
    return [world(...q,h),world(...p,h),world(...p,h-1.4),world(...q,h-1.4)];
   };
   for(let k=0;k<n;k++){
    const a=profile(k),b=profile(k+1);
    for(let m=0;m<4;m++)face(0,concrete,a[m],a[(m+1)%4],b[(m+1)%4],b[m]);
   }
  }
  const T=[...cuts].sort((a,b)=>a-b);
  for(let k=1;k<T.length;k++){
   const a=T[k-1],b=T[k],t=(a+b)/2;
   const opening=spans.find(([u,v])=>t>u&&t<v);
   const frame=u=>{
    const p=edge(i,u),h=height(...p),r=top(...p);
    const point=(d,z)=>world(...offset(u,d),z);
    return {p,h,r,point};
   };
   const f=frame(a),g=frame(b);
   function wall(l,d,w,lo,hi,c){
    const cross=F=>[F.point(d,lo(F)),F.point(d+w,lo(F)),F.point(d+w,hi(F)),F.point(d,hi(F))];
    const x=cross(f),y=cross(g);
    for(let m=0;m<4;m++)face(l,c,x[m],x[(m+1)%4],y[(m+1)%4],y[m]);
    if(opening){face(l,c,...x);face(l,c,...y);}
   }
   const base=F=>F.h-.32,cap=F=>F.r-.15,sill=F=>F.h+(opening?.[2]?0:.42),lintel=F=>F.r-(opening?.[2] ? .18 : .43);
   if(!opening)wall(1,0,.25,base,cap,white);
   else{
    wall(1,0,.25,base,sill,white);wall(1,0,.25,lintel,cap,white);
    if(!opening[2]){
     face(1,0xb4d9df,f.point(.10,sill(f)),g.point(.10,sill(g)),g.point(.10,lintel(g)),f.point(.10,lintel(f)));
     for(const level of [sill,lintel])rod(1,f.point(.095,level(f)),g.point(.095,level(g)),.047,steel);
     for(const F of [f,g])if(F===f?Math.abs(a-opening[0])<1e-5:Math.abs(b-opening[1])<1e-5)
      rod(1,F.point(.095,sill(F)),F.point(.095,lintel(F)),.05,steel);
    }
   }
   wall(2,0,.25,cap,F=>F.r+.085,white);
   // The pins run along the wall. Only the narrow peripheral strip has ribs.
   const M=frame(t);
   tube(3,M.point(-.105,M.r+.041),M.point(.10,M.r+.041),.09,steel);
   const pin=u=>world(...offset(u,-.06),top(...edge(i,u))+.041);
   tube(3,pin(t-.075/L),pin(t+.075/L),.06,0x9b714c);
   const rib=(x,d)=>{const p=offset(x,-d);return world(...p,top(...p)+.056);};
   if(t*L>3&&(1-t)*L>3){
    for(let n=0;n<6;n++)rod(3,rib(t,n/2),rib(t,(n+1)/2),.049,steel,.09);
    for(const d of [.5,1.5,2.5,3])rod(3,rib(a,d),rib(b,d),.047,steel);
   }
   if(!opening){
    face(1,steel,M.point(.25,M.h-.29),M.point(.78,M.h-.29),M.point(.25,M.h+.27));
    rod(1,M.point(0,M.h-.295),M.point(.88,M.h-.295),.20,steel,.05);
    tube(1,M.point(.75,M.h-.64),M.point(.75,M.h-.20),.052,steel);
   }
   // Grade rises into the parapet on the campus side and opens at each entry.
   const ground=(F,u,d)=>{
    const path=door?Math.max(0,1-Math.max(0,Math.abs(u-door[0])*L-door[1]/2)/4):0;
    const bank=[.95,1.55,.65,.22][i]*Math.sin(Math.PI*u)**2;
    const h=F.h+(1-path)*(.03+bank)*(1-d/9);
    return world(...offset(u,d),h*(1-(d/9)**2)-.14*(d/9)**2);
   };
   for(const d of [0,1,2,3,4,5,6,7,8])
    face(6,opening?.[2]?0xc5c4b7:0x899d79,ground(f,a,d),ground(g,b,d),ground(g,b,d+1),ground(f,a,d+1));
  }
 }
}
