import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,brick,glass,grey,frame} from './fabric.js?v=trim8';
const pi=Math.PI;
// Extrude a closed section across a bay. A sloping roof can have plumb ends,
// and the two faces of a ridge can share the very same mitre.
function profile(f,points,z,d,c,u=null,layer=0){
 const [x,y]=points[0];
 const path=new T.Shape(points.map(([X,Y])=>new T.Vector2(X-x,Y-y)));
 return f.solid(new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),c,v(x,y,z-d/2),undefined,undefined,u,layer);
}
// Join corresponding vertices of two rings. Side faces share their corner
// cuts, including where sloping metal skins meet a horizontal sill.
function loft(f,A,B,c,u,layer){
 const n=A.length,base=A[0],g=new T.BufferGeometry(),indices=[];
 const vertices=A.concat(B).map(p=>p.clone().sub(base));
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  indices.push(i,j,j+n,i,j+n,i+n);
  if(i>0&&i<n-1)indices.push(0,i+1,i,n,n+i,n+i+1);
 }
 if(v().crossVectors(vertices[1],vertices[2]).dot(vertices[n])<0)indices.reverse();
 g.setFromPoints(vertices);g.setIndex(indices);
 return f.solid(g,c,base,undefined,undefined,u,layer);
}
// Cut an elevation into opaque wall, open doors and framed lights. Coordinates
// are world-space distances along the wall. No pane behind an opaque pier.
function wall(f,side,p,a,b,y,H,t,c,openings=[]){
 const band=(A,B,Y,Z,d,C)=>side?f.box(p,(Y+Z)/2,(A+B)/2,d,Z-Y,B-A,C):f.box((A+B)/2,(Y+Z)/2,p,B-A,Z-Y,d,C);
 let cur=a;
 for(const [l,r,lo,hi,count=0] of openings){
  band(cur,l,y,H,t,c);
  band(l,r,y,lo,t,c);
  band(l,r,hi,H,t,c);
  if(count){
   const pitch=(r-l-.062)/count;
   for(let k=0;k<=count;k++){
    const x=l+k*pitch;
    band(x,x+.062,lo,hi,.123,steel);
    if(k<count){
     band(x+.062,x+pitch,lo,lo+.062,.123,steel);
     band(x+.062,x+pitch,hi-.062,hi,.123,steel);
     band(x+.062,x+pitch,lo+.062,hi-.062,.024,glass);
    }
   }
  }
  cur=r;
 }
 band(cur,b,y,H,t,c);
}
// Richter, GSA presentation pp.9,14,29. The three parallel high lights
// extend over the inspection hall. The vehicle and pedestrian covers are
// independent of the monitor trimmers. Positions outside the hall are indicative.
function monitors(f){
 const {box,strut}=f,w=5.8,D=22,h=6.05,rise=1.58,rust=0x844d34;
 const edge=w*1.5,high=h+rise,bay=D/10;
 // A is the exterior glass datum. The 490 mm valley beam receives the
 // downhill deck on its left face and the jamb posts on its right side.
 const left=-.145,right=.345;
 const soffit=(a,x)=>high+.15-(rise+.47)*(x-a)/(w+left);
 const ribbon=(a,l,r,b,t,z,d,c,u=null,layer=0)=>
  profile(f,[[l,soffit(a,l)+b],[r,soffit(a,r)+b],[r,soffit(a,r)+t],[l,soffit(a,l)+t]],z,d,c,u,layer);
 box(0,.1,0,3*w,.2,D,stone);
 for(const s of [-1,1]){
  const z=s*(D/2-.115);
  wall(f,false,z,-edge,edge,.2,h-1.13,.23,0xb97e4b,[[-7.92,-2,.6,2.98,5],[-1.75,1.75,.2,2.98,3],[2,7.92,.6,2.98,5]]);
  for(let j=0;j<3;j++){
   const a=(j-1.5)*w,b=a+w,l=a+right,r=b+left;
   // Stop the sloping end lights at the posts, including their glass.
   const upper=x=>soffit(a,x)-.79;
   profile(f,[[l,h-1.13],[r,h-1.13],[r,upper(r)],[l,upper(l)]],z,.23,0xb97e4b);
   const face=s*(D/2-.07);
   for(const k of [-.79,-.10])ribbon(a,l,r,k,k+.10,face,.14,rust);
   const pitch=(r-l-.072)/4;
   for(let k=0;k<=4;k++){
    const X=l+k*pitch;
    ribbon(a,X,X+.072,-.69,-.10,face,.14,rust);
    if(k<4)ribbon(a,X+.072,X+pitch,-.69,-.10,face,.03,glass);
   }
   box(a+.10,h-.775,z,.49,.71,.23,0xb97e4b);
   if(j===2)box(b+left/2,h-.775,z,-left,.71,.23,0xb97e4b);
   for(let k=0;k<6;k++){
    const x=a+(k+.5)*w/6,top=upper(Math.min(x+w/12,r))-.025;
    const n=Math.ceil((top-3.04)/.56);
    for(let row=0;row<n;row++){
     const ht=(top-3.04)/n;
     box(x,3.04+(row+.5)*ht,s*(D/2+.0285),w/6-.024,ht-.016,.057,(row+k)%3===0?0xa4683e:0xc38951);
    }
   }
  }
  for(const dir of [-1,1]){
   for(let k=0;k<7;k++)box(dir*4.91,.77+k*.335,s*(D/2+.24),5.92,.1,.26,rust);
   for(const x of [2,4.91,7.82])box(dir*x,1.57,s*(D/2+.117),.085,2.74,.09,steel);
  }
  wall(f,true,s*(edge-.125),-10.77,10.77,.2,h-.42,.25,stone,[[-10,-4,.7,2.8,5],[-3.2,.8,.2,3.2,3],[1.8,10,.7,2.8,7]]);
 }
 // Two inspection aisles, glazed control cubicles and transverse steel frames.
 for(const x of [-2.9,2.9]){
  for(const z of [-7.5,-3.75,0,3.75,7.5]){
   box(x+.10,(h-.42)/2+.1,z,.174,h-.62,.174,white);
  }
  for(const z of [-5.6,1.92,5.6]){
   box(x,.78,z,1.47,1.16,1.38,steel);
   for(const d of [-1,1]){
    box(x+.69*d,1.91,z,.023,1.1,1.32,glass);
    box(x,1.91,z+.68*d,1.4,1.1,.024,glass);
   }
   box(x,2.49,z,1.47,.06,1.38,alu);
  }
 }
 for(let j=0;j<3;j++){
  const a=(j-1.5)*w,b=a+w;
  const l=a+left,r=b+left;
  // The deck stops on the preceding sill face. The projecting part begins
  // at the head beam's outside face, on the same pitch as the main roof.
  ribbon(a,l,r,0,.188,0,D+1.16,rust);
  ribbon(a,l,r,.188,.23,0,D+1.16,alu);
  profile(f,[[l,high],[a+right,high],[a+right,soffit(a,a+right)],[l,soffit(a,l)]],0,D,rust);
  box(a+.1,h-.25,0,.49,.34,D,white);
  for(let k=0;k<10;k++){
   const z=-D/2+(k+.5)*bay;
   const u=f.aperture('Roof monitor',a,h+rise/2,z,rise,bay,pi/2,{reach:w,layers:['Monitor trimmer','Folded sill','Clerestory glazing','Projecting metal hood']});
   frame(u,glass,steel);
   // The folded valley sill is fixed to the beam. Cut the uphill deck
   // where its outer skin still clears the sliding sash by 10 mm.
   const fall=(rise+.47)/(w+left);
   u.hostProjection=-left+(h-.01-soffit(a-w,l)-.23)/fall;
   u.B(-rise/2-.04,-.10,0,.08,.49,bay,alu);
   u.B(-rise/2-.028,.169,0,.056,.048,bay,alu);
   u.B(-rise/2-.062,.185,0,.012,.016,bay,alu);
   for(const t of [-1,1])u.B(0,-.28475,t*(bay/2-.035),rise,.1205,.07,steel);
   const eave=a-.77;
   const from=z-bay/2-(k===0?.58:0),to=z+bay/2+(k===9?.58:0);
   ribbon(a,eave,l,0,.188,(from+to)/2,to-from,rust,u,4);
   ribbon(a,eave,l,.188,.23,(from+to)/2,to-from,alu,u,4);
   ribbon(a,eave-.021,eave,-.05,.23,(from+to)/2,to-from,alu,u,4);
   for(const t of [-1,1])ribbon(a,eave,l,-.086,0,z+t*.82,.063,steel,u,4);
   // Each intermediate rafter connects the head post to the next valley.
   if(k){
    const start=a+right,Y=soffit(a,start),heel=r-.14*(w+left)/(rise+.47);
    profile(f,[[start,Y],[r,h-.32],[r,h-.42],[heel,h-.42],[start,Y-.24]],z-bay/2,.14,white);
   }
  }
 }
 box(edge-.0725,h-.25,0,.145,.34,D,rust);
 box(edge-.0725,h-.04,0,.145,.08,D,alu);
 // Cantilever arms meet the posts under the spine. PV rails bear on the
 // vehicle canopy deck. The narrower covered walkway remains unpanelled.
 for(const s of [-1,1]){
  const pedestrian=s<0,x=s*(edge+(pedestrian?4.2:7.2)),B=pedestrian?5.1:13.6,H=pedestrian?3.77:4.24;
  box(x,H+.10,0,B,.2,30,rust);
  for(let k=-2;k<=2;k++){
   const z=k*6;
   box(x,.11,z,.52,.22,.52,stone);
   box(x,.25,z,.39,.06,.39,steel);
   box(x,H/2-.032,z,.238,H-.624,.238,rust);
   box(x,H-.193,z,B,.277,.12,rust);
   for(const y of [H-.36,H-.027])box(x,y,z,B,.054,.24,rust);
   for(const t of [-1,1])strut(v(x,H-1.47,z),v(x+t*B*.29,H-.387,z),.096,rust);
  }
  if(!pedestrian)for(let i=0;i<6;i++){
   const X=x+(i-2.5)*2.1;
   for(const t of [-1,1])box(X+t*.65,H+.26,0,.075,.12,29,alu);
   for(let j=0;j<24;j++)box(X,H+.354,(j-11.5)*1.2,2.05,.068,1.16,0x324a60);
  }
 }
}
const golden=0xc49949;
// Façade openings are voids between cast piers and spandrels.
function frontage(f,x,y,z,w,d,h,n,b,c,side=false){
 const pitch=w/n;
 function band(offset,elev,W,H,depth,color){
  if(side)f.box(x,y+elev,z+offset,depth,H,W,color);
  else f.box(x+offset,y+elev,z,W,H,depth,color);
 }
 const sill=y<.5?.26:.86,head=h-.51;
 band(0,sill/2,w,sill,d,c);
 band(0,h-.255,w,.51,d,c);
 for(let j=0;j<n;j++){
  const u=pitch*(j+.5-n/2),H=head-sill;
  for(const sign of [-1,1]){
   band(u+sign*(pitch+b)/4,sill+H/2,(pitch-b)/2,H,d,c);
   band(u+sign*(b-.09)/2,sill+H/2,.09,H,.143,steel);
   band(u,sill+H/2+sign*(H-.09)/2,b-.18,.09,.143,steel);
  }
  band(u,sill+H/2,b-.18,H-.18,.026,glass);
 }
}
function stair(f,x,y,z,len,H,width,n){
 for(let i=0;i<n;i++)f.box(x+len*(i+.5)/n,y+H*(i+.5)/n,z,Math.abs(len)/n,H/n,width,0xbfb9a9);
 for(const s of [-1,1]){
  const q=z+s*(width/2-.045);
  f.span(x,y-.12,x+len,y+H-.12,q,.26,.09,steel);
  f.span(x,y+.96,x+len,y+H+.96,q,.062,.074,wood);
  for(let i=0;i<=n;i++)f.box(x+len*i/n,y+H*i/n+.43,q,.026,1.04,.026,steel);
 }
}
function gable(f,a,m,b,h,r,z,col){
 const face=new T.Shape([new T.Vector2(a,h),new T.Vector2(b,h),new T.Vector2(m,h+r)]);
 f.solid(new T.ExtrudeGeometry(face,{depth:.15,bevelEnabled:false}),col,v(0,0,z-.075));
}
// Walldorf, section through the open market hall. VELUX records 250
// triple-glazed modules in 15 strips. The drawing shows eight adjacent teeth,
// a flat interval and an outlying strip. Split lengths are estimates.
function promega(f,h){
 const {box}=f;
 box(0,.1,0,60,.2,51,stone);
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const y=3.4*k;
   if(k){
    box(s*23,y+.06,0,14,.28,51,stone);
    box(0,y+.06,s*19.75,32,.28,11.5,stone);
   }
   box(s*31,y+.06,0,2,.28,53,stone);
   box(0,y+.06,s*26.5,60,.28,2,stone);
   frontage(f,s*29.84,y+.2,0,50.4,.32,3.2,24,1.91,wood,true);
   if(s<0)frontage(f,0,y+.2,-25.35,60,.3,3.2,30,1.85,wood);
   if(s>0)wall(f,false,25.35,-30,30,y+.2,y+3.4,.3,white,[[-9,-5,y+.2,y+2.9],[4,8,y+.2,y+2.9]]);
   for(let i=-2;i<=2;i++){
    const z=i*6;
    wall(f,false,z,s===1?18:-29.68,s===1?29.68:-18,y+.2,y+3.4,.13,white,[[s===1?19:-20,s===1?20:-19,y+.2,y+2.5]]);
   }
   if(k){
    for(const dir of [-1,1])for(const [a,b] of [[1.3,11.845],[12.155,14]]){
     const z=dir*(a+b)/2;
     box(s*16.09,y+.74,z,.071,1.08,b-a,glass);
     box(s*16.09,y+1.31,z,.085,.06,b-a,wood);
    }
    box(0,y+.74,14.09*s,32,1.08,.071,glass);
    box(0,y+1.31,14.09*s,32,.06,.085,wood);
   }
  }

 }
 // Six shorter rows continue to the east. The slab stops at every opening.
 const ties=[-24,-12,-6,0,6,12,24];
 for(const x of [-16,-12,-8,-4,0,4,8,12,16,20,24]){
  for(let i=1;i<ties.length;i++){
   const a=ties[i-1],b=ties[i];
   if((x>=20&&Math.abs(a+b)>18)||(x<20&&b>12))continue;
   box(x,h-.45,(a+b)/2,.21,.9,b-a-.245,wood);
  }
 }
 for(const x of [-29,-16,-4,8,16,29])for(const z of [-24,-12,0,12,24]){
  box(x,(h-.84)/2+.1,z,.31,h-1.04,.31,stone);
 }
 for(const z of ties){
  box(0,h-.52,z,59.36,1.04,.245,wood);
 }
 for(let k=0;k<2;k++){
  const y=k*3.4+.2;
  stair(f,-16,y,0,4.4,1.7,2.6,10);
  stair(f,11.6,y+1.7,0,4.4,1.7,2.6,10);
  box(0,y+1.56,0,23.2,.28,2.6,stone);
  for(const s of [-1,1]){
   box(0,y+2.68,s*1.25,23.2,.06,.065,wood);
   box(0,y+1.31,s*1.25,23.2,.22,.115,steel);
   for(let i=-72;i<=72;i++)box(.16*i,y+2.18,s*1.25,.038,.94,.038,white);
  }
 }
 for(const [x,z,r] of [[-6,-7,2.1],[7,7,3.3],[1,-5,1.8]])f.solid(new T.CylinderGeometry(r,r,.47,28),0x809872,v(x,.435,z));
 // Single-height logistics hall and loading bays share the back wall.
 box(0,.10,50,60,.2,49,stone);
 box(0,h+.11,51.75,60,.22,45.5,grey);
 for(const s of [-1,1])box(s*29.84,h/2+.1,50,.32,h-.2,49,stone);
 for(const z of [34,44,54,64,74]){
  box(0,h-.51,z,59.36,1.02,.29,wood);
  for(const x of [-16,0,16])box(x,(h-1.02)/2+.1,z,.32,h-1.22,.32,stone);
 }
 wall(f,false,74.36,-29.68,29.68,.2,h,.28,stone,[-24,-18,-12,8,14,20].map(x=>[x-1.8,x+1.8,.2,4.5,3]));
 for(const x of [-10,2,12])wall(f,true,x,25.5,67,.2,h,.2,white,[[34,39,.2,5.2]]);
 // Splayed entrance and projecting roof, traced from the east plan edge.
 const corners=[[-30,-27.5],[-30,-33],[-11,-39],[-6-10/13.5,-27.5]];
 for(const [y,d] of [[.01,.19],[3.32,.28]])sheet(f,corners.map(([x,z])=>v(x,y,z)),d,stone);
 for(let k=0;k<3;k++){
  const [x,z]=corners[k],[X,Z]=corners[k+1];
  const n=Math.ceil(Math.hypot(X-x,Z-z)/1.8);
  const along=v(X-x,0,Z-z).normalize(),normal=v(along.z,0,-along.x);
  const axis=Math.abs(along.x)>Math.abs(along.z)?'x':'z';
  const stop=.0415/Math.abs(along[axis]),skew=normal[axis]/along[axis];
  for(let i=0;i<n;i++){
   const p=v(x,0,z).lerp(v(X,0,Z),(i/n)),q=v(x,0,z).lerp(v(X,0,Z),(i+1)/n);
   box(p.x,1.76,p.z,.083,3.12,.083,steel);
   if(k===2&&i===n-1)box(q.x,1.76,q.z,.083,3.12,.083,steel);
   // Plumb glass edges bear on the square posts, also at the two bends.
   const place=new T.Matrix4().makeBasis(along,normal,v(0,1,0)).setPosition(p);
   const run=p.distanceTo(q)-stop;
   for(const [r,y,d,c] of [[.023,.231,.062,steel],[.023,3.289,.062,steel],[.0135,1.76,2.996,glass]]){
    const t=r*skew;
    const panel=profile(f,[[stop+t,-r],[run+t,-r],[run-t,r],[stop-t,r]],y,d,c);
    panel.m.premultiply(place);
   }
  }
 }
}
// Selldorf, ground plan and section looking east. 18 ft clear beneath the
// four recessed bands, service and reception strip on the east of the hall.
function zwirner(f,w,d,h){
 const {box}=f,x=w/2,z=d/2,left=-x-2.64,right=x+7.48,back=-z-7.5;
 box((left+right)/2,.1,(z+back)/2,right-left,.2,z-back,0xb2ada7);
 box(left+.21,h/2+.1,0,.42,h-.2,d,white);
 box(left+1.32,h-.9,0,2.64,1.8,d,stone);
 box(left+.14,h+.44,0,.28,.88,d,stone);
 box((left+x+.42)/2,h/2+.1,z-.16,x-left-.42,h-.2,.32,white);
 wall(f,false,-z+.19,left+.42,x,.2,h,.38,white,[[x-6.9,x-5.14,.2,3.4]]);
 wall(f,true,x+.24,-z,z,.2,h,.48,white,[[z-5,z-3.25,.2,3.8]]);
 // Art handling, lift, stairs, reception and mechanical closets.
 box((left+x)/2,h-.89,(back-z)/2,x-left,1.78,7.5,grey);
 wall(f,false,back+.16,left,x,.2,h-1.78,.32,stone,[[left+7.4,left+15,.2,3.44,5],[x-3.8,x,.2,3.44,2]]);
 box(left+.16,2.76,(back-z)/2,.32,5.12,7.18,stone);
 for(const xx of [left+5.9,left+10.8,x-4.1])wall(f,true,xx,back+.32,-z,.2,5.32,.18,white,[[back+3.45,back+4.58,.2,2.48]]);
 box(x-2.02,2.76,back+3.82,4.14,5.12,.18,white);
 box(left+11.78,.66,-z-1.58,.82,.92,2.81,wood);
 const levels=[0,4.1,8.6,12.82,17.04,21.22];
 for(let k=0;k<5;k++){
  const y=levels[k]+.2,Y=levels[k+1],end=k===4?right-1.58:right;
  if(k){
   // Stair opening is a void in the intermediate slab.
   box((x+end)/2,y-.16,(z-7)/2,end-x,.32,z+7,stone);
   box((x+end)/2,y-.16,(back-10.5)/2,end-x,.32,-10.5-back,stone);
   box((x+4.58+end)/2,y-.16,-8.75,end-x-4.58,.32,3.5,stone);
   if(k===4)box(right-.79,y-.16,(z+back)/2,1.58,.32,z-back,stone);
   wall(f,true,x+.24,back,z,Math.max(y,h),Y,.48,stone,[[-8.1,-1.92,Math.max(y,h)+.2,Y-.43,4],[.8,6.14,Math.max(y,h)+.2,Y-.43,4]]);
  }
  for(const t of [back+.16,z-.16])box((x+end)/2,(y+Y)/2,t,end-x,Y-y,.32,stone);
  const openings=k===0?[[back+.85,back+5.04,y,3.46,3],[-6.7,8.16,y,3.46,6]]:
   [...Array(8)].map((_,j)=>{const q=j<3?back+1.1+2.43*j:-5.1+2.69*(j-3);return [q,q+1.32,y+.84,Y-.89,1]});
  wall(f,true,end-.21,back+.32,z-.32,y,Y,.42,stone,openings);
  if(k<4){
   stair(f,x+.54,y,-7.91,4.04,(Y+.2-y)/2,1.56,11);
   stair(f,x+4.58,y+(Y+.2-y)/2,-9.59,-4.04,(Y+.2-y)/2,1.56,11);
   box(x+5.03,(Y+y+.2)*.5-.085,-8.75,.9,.17,3.5,stone);
  }
  for(const q of [-6.5,-.8,4.23])wall(f,false,q,x+.48,end-.42,y,Y,.16,white,[[x+.54,x+2.06,y,y+2.55]]);
 }
 box(x+2.95,21.58,(z+back)/2,5.9,.72,z-back,grey);
 for(const t of [-1,1])box(x+2.95,22.37,t<0?back+.13:z-.13,5.9,.86,.26,stone);
 box(right-.16,17.89,(back+z)/2,.32,1.3,z-back,stone);
}
// FCB Studios ground and roof plans, sections A and B. The projecting studio
// occupies the fifth bay. The entrance stair is outside the workshop wall.
function bedales(f,widths,D,h){
 const {box}=f,w=widths.reduce((a,b)=>a+b),x=w/2,z=D/2,k=x-widths[4],end=z+7.5;
 const face=z-4.05;
 for(const y of [0,3.2]){
  const Y=y+3.2;
  box(0,y+.1,(face-z)/2,w,.2,z+face,stone);
  box((k+x)/2,y+.10,(face+end)/2,x-k,.20,end-face,stone);
  frontage(f,-x+.14,y+.2,(face-z)/2,z+face,.28,3,3,1.63,wood,true);
  frontage(f,x-.14,y+.2,(end-z)/2,z+end,.28,3,5,1.83,wood,true);
  frontage(f,0,y+.2,-z+.14,w-.56,.28,3,12,2.08,wood);
  wall(f,false,face-.14,-x+.28,k,y+.2,Y,.28,wood,[
   [-x+1.9,-x+3.95,y+.2,y+2.72,2],[-14,-10,y+.91,y+2.68,4],
   [-8,-2.15,y+.2,y+2.72,5],[.52,3.4,y+.2,y+2.72,3],[5.4,9.7,y+.9,y+2.72,4]]);
  wall(f,true,k+.14,face,end-.28,y+.2,Y,.28,wood,[[face+1.24,face+3.84,y+.2,y+2.81,2]]);
  wall(f,false,end-.14,k,x-.28,y+.2,Y,.28,wood,y?[]:[[k+1,k+4.6,.2,2.72,3],[k+6.17,k+8.17,.2,2.72,2]]);
  for(let j=0;j<90;j++){
   const p=k+(x-k)*(j+.5)/90;
   if(!y&&((p>k+1&&p<k+4.6)||(p>k+6.17&&p<k+8.17)))continue;
   box(p,y+1.7,end+.037,(x-k)/90-.021,3,.074,j%4===0?0x96623b:wood);
  }
 }
 wall(f,false,-5.57,-x+.28,x-.28,.20,3.2,.16,wood,[-18,-11,-4,3,9,15,20].map(p=>[p,p+1.24,.2,2.6]));
 for(const p of [-15,-8,-1,6,12,18])box(p,1.7,-7.65,.13,3,3.98,wood);
 wall(f,true,4.35,-5.49,face-.28,.2,3.2,.16,wood,[[-4.8,-3.37,.2,2.54],[2.5,4.35,.2,2.54]]);
 wall(f,true,k+3.54,face,end-.28,.2,3.2,.13,wood,[[face+.5,face+1.61,.2,2.5],[end-2,end-.86,.2,2.5]]);
 for(const p of [-x+widths[0],k])wall(f,true,p,-z+.28,face-.28,3.4,h,.16,white,[[-5.1,-3.38,3.4,5.81],[2.61,4.76,3.4,5.81]]);
 let start=-x;
 for(const width of widths){
  const cx=start+width/2;
  if(start>-x)for(const Z of [-8,-2,face-.51])box(start,h/2+.1,Z,.176,h-.2,.176,steel);
  for(const Z of [-5,1.4]){
   box(cx,4.17,Z,3.38,.08,1.32,0xddb985);
   for(const s of [-1,1])for(const r of [-1,1])box(cx+s*1.54,3.765,Z+r*.56,.08,.73,.08,wood);
  }
  start+=width;
 }
 const deckEnd=.56;
 box((-x+deckEnd)/2,3.29,face+1.98,x+deckEnd,.22,3.96,wood);
 stair(f,deckEnd+7.2,.2,face+1.48,-7.2,3.2,2.56,18);
 for(let i=0;i<154;i++){
  const p=-x+(k+x)*(i+.5)/154;
  if(p>8&&p<10.4)continue;
  box(p,1.85,z-.11,(k+x)/154-.045,3.3,.102,wood);
 }
 box((-x+k)/2,3.55,z-.11,k+x,.11,.13,wood);
 for(const p of [-x+.16,-x+widths[0],-4.3,deckEnd,k-.14])box(p,1.69,z-.47,.18,2.98,.19,wood);
 for(const p of [-x+1.68,-x+4.08])box(p,(h+.8)/2,face+1.86,.16,h+.4,2.74,stone);
 box(-x+2.88,h+.68,face+1.86,2.56,.16,2.74,stone);
}
// Newport Street, section along the block. The mezzanine stops before
// the three former scenery workshops. Door cuts connect the sequence.
function newport(f,W,D,h){
 const {box,span}=f,z=D/2,edge=W/2,left=-edge-4.86;
 const finish=0xb2856f;
 const side=(x,b,H)=>wall(f,true,x,b,z-.36,0,H,.31,white,[[z-4.62,z-2.56,.2,3.4],[z-4.62,z-2.56,6.62,Math.min(9.45,H-.15)]]);
 const flat=(a,b,y,d=D)=>box((a+b)/2,y-.11,z-d/2,b-a,.22,d,stone);
 flat(left,edge,.2);
 // Curved stair at the angled end. Each landing has an open well so the
 // stair and the two gallery floors no longer pass through each other.
 const cx=left+2.81,cz=-3.51;
 for(const [start,end] of [[.2,3.32],[3.32,6.62]]){
  flat(cx+2.28,edge,end);
  flat(left,cx+2.28,end,z-cz-2.27);
  box((left+cx+2.28)/2,end-.11,(-z+cz-2.27)/2,cx+2.28-left,.22,z+cz-2.27,stone);
  const count=20;
  const at=(i,r,y)=>v(cx+r*Math.cos(pi/2+i*2*pi/count),y,cz+r*Math.sin(pi/2+i*2*pi/count));
  for(let i=0;i<count;i++){
   const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count;
   const t=Math.min(.17,b-a);
   sheet(f,[at(i,.78,b),at(i,2.22,b),at(i+1,2.22,b),at(i+1,.78,b)],t,white,-t);
   for(const r of [.79,2.18]){
    f.strut(at(i,r,b),at(i,r,b+.98),.044,steel);
    f.strut(at(i,r,b+.98),at(i+1,r,2*b-a+.98),.055,wood);
   }
  }
 }
 flat(left,-edge,h);
 wall(f,false,z-.22,left,edge,.2,3.32,.44,0x564a45,[
  [left+.76,left+3.12,.2,3.08,2],[-6.77,-3.37,.2,3.08],[-2,1,.2,3.08,2],[2.62,5.94,.2,3.08,2]]);
 wall(f,false,z-.21,left,edge,3.32,h,.42,finish,[-6.91,-3.32,.27,3.86].map(x=>[x,x+2.17,3.97,6,1]));
 box((left+edge)/2,h/2+.1,-z+.16,edge-left,h-.2,.32,brick);
 box(left+.17,h/2+.1,0,.34,h-.2,D-.76,brick);
 for(const y of [.2,3.32]){
  wall(f,false,-.58,left+.34,edge-.16,y,y+2.90,.18,white,[[-9,-7.8,y,y+2.36],[.6,2.1,y,y+2.36]]);
  for(const x of [-6.62,-3.79,-1.24,3.89])box(x,y+1.45,-3.41,.14,2.9,5.48,white);
 }
 let a=edge;
 for(const [w,H,r,d] of [[16,10.68,2.03,8.64],[7.7,9.32,0,11.77],[10.7,10.68,3.06,12.28],[10.1,13.68,0,D]]){
  const b=a+w,x=(a+b)/2,back=z-d;
  side(a+.155,back,H);
  flat(a,b,.2,d);flat(a,b,6.62,d);
  const tower=H>13;
  if(tower){flat(a,b,3.35,d);flat(a,b,9.95,d)}
  box(x,H/2+.1,back+.16,w-.32,H-.2,.32,brick);
  if(tower){
   for(let k=0;k<4;k++)frontage(f,x,k*3.42+.2,z-.2,w,.4,3.22,4,1.23,finish);
   box(b-.16,H/2+.1,z-d/2,.32,H-.2,d-.8,brick);
   box(x,9.82,z+1.1,w-.9,.26,2.2,steel);
   box(x,10.47,z+2.14,w-.9,1.04,.12,steel);
  }else{
   const n=w>12?5:3;
   for(const y of [.2,3.32]){
    frontage(f,x,y,z-.2,w,.4,3.12,n,1.48,finish);
    for(let k=0;k<n;k++)for(let j=0;j<5;j++)box(a+(k+.5)*w/n,y+.56+j*.42,z-.103,1.32,.027,.03,steel);
   }
   box(x,(H+6.44)/2,z-.2,w,H-6.44,.4,finish);
   if(w>12)box(x,H-1.84,z+.14,w-.36,3.58,.28,0x2d333a);
  }
  if(!r)flat(a,b,H+.22,d);
  else{
   const ridge=w>12?4.9:0;
   for(const s of [-1,1]){
    const u=x+s*ridge,t=x+s*w/2;
    profile(f,[[t,H],[u,H+r],[u,H+r+.2],[t,H+.2]],z-d/2,d,grey);
    if(!ridge)gable(f,a,x,b,H,r,s>0?z-.082:back+.082,brick);
    else{
     const Z=s>0?z-.28:back+.12;
     sheet(f,[v(a,H,Z),v(b,H,Z),v(x+ridge,H+r,Z),v(x-ridge,H+r,Z)],.21,brick);
    }
   }
   for(let i=0;i<5;i++){
    const zz=back+.46+i*(d-.92)/4;
    box(x,H-.16,zz,w-.33,.32,.17,steel);
    for(const s of [-1,1])span(x+s*w*.46,H,x+s*ridge,H+r-.13,zz,.18,.17,steel);
   }
   if(ridge){
    const pitch=(2*ridge-.073)/10;
    for(let k=0;k<=10;k++){
     const p=x-ridge+.0365+pitch*k;
     box(p,H+r+.1,z-d/2,.073,.2,d,alu);
     if(k<10)box(p+pitch/2,H+r+.183,z-d/2,pitch-.073,.034,d,glass);
    }
   }
  }
  a=b;
 }
}
function teeth(f,id){
 const {box}=f;
 const [widths,D,h,R]=({
  16:[Array(8).fill(4),24,10.2,2.4],
  17:[Array(4).fill(4.2),20.73,7.24,2.38],
  18:[[11.2,8.4,8.4,8.4,11.6],20,6.4,4.02],
  19:[[4.12,3.78,3.6,3.3],13,10.68,3.48]
 })[id];
 const W=widths.reduce((a,b)=>a+b),timber=id===16||id===18;
 const finish=timber?wood:id===19?0xb2856f:white;
 if(id===16)promega(f,h);
 if(id===17)zwirner(f,W,D,h);
 if(id===18)bedales(f,widths,D,h);
 if(id===19)newport(f,W,D,h);
 // A row has separate curb, gable and glazing limits. The opaque face
 // fills the remainder of the roof, including the valleys between lights.
 function row(j,a,w,z0,z1,start,end,bays){
  const b=a+w,rake=id===19?.034+.081*j:id===18?(j===0?.63:.5):id===17?.228:.259;
  const rise=id===18?(j===4?5.72:R):R,m=a+w*rake;
  const d=z1-z0,cz=(z1+z0)/2,dz=(end-start)/bays;
  const foot=id===17?a+2.18:b;
  // Work from the finished outside planes. At a ridge the distance to
  // the common bisector varies with the depth of each layer. Cutting every
  // offset at the centre line would overlap one face and leave the other open.
  const H=h+.46,depth=.2915,bearing=.44;
  const up=Math.atan2(rise,m-a),down=Math.atan2(-rise,foot-m-.11);
  const mitre=Math.tan((up-down)/2),len=Math.hypot(m-a,rise),back=Math.hypot(foot-m-.11,rise);
  const point=(x,y,q)=>(s,t)=>[x+s*Math.cos(q)-t*Math.sin(q),y+s*Math.sin(q)+t*Math.cos(q)];
  const P=point(a+.055,H,up),Q=point(m+.055,H+rise,down);
  const ridge=t=>P(len+t*mitre,t);
  const seat=timber?wood:steel;
  const fraction=id===18?(j===4?.35:.385):1;
  const lo=Math.max(.09,len*(1-fraction)),hi=len-bearing*mitre-.09;
  const left=P(0,-bearing),right=Q(back,-bearing);
  const cheek=(z,color)=>profile(f,[[left[0],h],left,ridge(-bearing),right,[right[0],h]],z,.15,color);
  // The two valley flashings butt at the bottom of the gutter. Each
  // inclined load-bearing face terminates on its own half of the kerb.
  for(const [x,A,B] of [[a,left,P(0,0)],[foot,right,Q(back,0)]]){
   profile(f,[[x,h],[A[0],h],A,B,[x,H-.09]],cz,d,seat);
  }
  const strip=(A,B,t,T,z,D,c)=>profile(f,[A(t),B(t),B(T),A(T)],z,D,c);
  const fixed=(p,s)=>t=>p(s,t);
  const eave=fixed(P,0),sill=fixed(P,lo),head=fixed(P,hi),heel=fixed(Q,back);
  const roof=(A,B,from=z0,to=z1)=>{
   if(to-from<.001)return;
   for(const [t,T,c] of [[-depth,-.2165,timber?wood:white],[-.2165,-.033,insulation],[-.033,0,grey]]){
    strip(A,B,t,T,(to+from)/2,to-from,c);
   }
   const n=Math.ceil((to-from)/.72);
   for(let i=0;i<n;i++)strip(A,B,0,.033,from+(i+.5)*(to-from)/n,.032,alu);
  };
  roof(eave,sill);roof(sill,head,z0,start);roof(sill,head,end,z1);
  roof(head,ridge);roof(ridge,heel);
  const openEnd=id===18&&j>0&&j<4;
  cheek(z0+.075,finish);
  if(!openEnd)cheek(z1-.075,finish);
  if(id===18){
   const face=j===4?z1:D/2-4.05;
   if(j!==4)cheek(face-.075,wood);
   const [rx,ry]=ridge(-bearing);
   const y=p=>Math.min(ry+(p-rx)*Math.tan(up),ry+(p-rx)*Math.tan(down));
   for(let k=0;k<54;k++){
    const pitch=(right[0]-left[0])/54,p=left[0]+(k+.5)*pitch;
    const ht=Math.min(y(p-pitch/2),y(p+pitch/2))-h;
    box(p,h+ht/2,face+.043,pitch-.032,ht,.086,k%2?0xb28257:0xa16f48);
   }
  }
  if(id===17){
   box((foot+b)/2,(h+5.4864)/2,cz,b-foot,h-5.4864,d,white);
   box((foot+b)/2,h+.07,cz,b-foot,.14,d,0x828c66);
   for(const [p,q] of [[z0,start],[end,z1]])box((a+foot)/2,(h+5.4864)/2,(p+q)/2,foot-a,h-5.4864,q-p,white);
   for(const x of [a+.059,foot-.059])box(x,(h+5.4864)/2,(start+end)/2,.118,h-5.4864,end-start,white);
  }
  // Longitudinal trimmers seat on the same section as the interrupted
  // rafters. Shared mullions and rafter ends coincide at each panel joint.
  const toe=fixed(P,lo+.08),cap=fixed(P,hi-.08),rake1=fixed(Q,bearing*mitre+.09),rake2=fixed(Q,back-.09);
  const support=(A,B,z=cz,w=d)=>strip(A,B,-bearing,-depth,z,w,seat);
  const bottom=fixed(P,.09),top=fixed(P,lo-.08);
  if(id===18){support(eave,bottom);support(top,toe)}
  else support(eave,toe);
  support(cap,ridge);support(ridge,rake1);support(rake2,heel);
  const frameAt=(z,w=.14)=>{
   if(id===18)support(bottom,top,z,w);
   support(toe,cap,z,w);support(rake1,rake2,z,w);
  };
  frameAt(z0+.075,.15);frameAt(z1-.075,.15);
  for(let i=1;i<bays;i++)frameAt(start+i*dz);
  if(start-z0>.15+.07)frameAt(start);
  if(z1-end>.15+.07)frameAt(end);
  if(id===18){
   const face=D/2-4.05-.075;
   if(j!==4)frameAt(face,.15);
   for(const [p,q] of [[z0+.075,start],[j===4?end:face,z1-.075]]){
    const n=Math.ceil((q-p)/2.08);
    for(let k=1;k<n;k++)frameAt(p+(q-p)*k/n);
   }
  }
  const [x,y]=P((lo+hi)/2,-.067);
  for(let k=0;k<bays;k++){
   const z=start+(k+.5)*dz;
   const u=f.aperture('Glazed roof slope',x,y,z,hi-lo,dz,up,{timber,layers:[timber?'Timber rafter':'Roof trimmer','Curb and flashing','Inclined glazing','Pressure cap']});
   frame(u,glass,seat);
   if(id===17||id===19){
    const diffuserY=id===17?h-.19:h-.39;
    const l=id===17?a+.118:a,r=id===17?foot-.118:foot;
    box((l+r)/2,diffuserY,z,r-l-.04,.018,dz,glass,0,u,-1);
    for(const x of [l,r]){
     const dir=x===l?1:-1;
     box(x+dir*.01,(h+diffuserY-.009)/2,z,.02,h-diffuserY+.009,dz,alu);
     box(x+dir*.04,diffuserY-.021,z,.08,.024,dz,alu,0,u,-1);
    }
    u.layers=['Roof trimmer','Horizontal diffuser','Insulated roof light','Ridge cap'];
   }
   if(id===16){
    u.B(0,-.011,0,u.L-.141,.006,dz-.141,glass,3);
    u.layers=['Glulam grid','Shed flashing','Low-E triple glazing','Pressure cap'];
   }
   // Folded edges sit wholly outside the glass and clear the standing seams.
   for(const s of [-1,1]){
    const joint=dz*.31;
    for(const [l,r] of [[-dz/2,-joint-.018],[-joint+.018,joint-.018],[joint+.018,dz/2]]){
     u.B(s*(u.L/2-.02),.076,(l+r)/2,.04,.018,r-l,alu,4);
    }
   }
  }
 }
 let edge=-W/2;
 widths.forEach((w,j)=>{
  const z=D/2;
  if(id===16)row(j,edge,w,-z,z,-z+.15,z-.15,22);
  if(id===17)row(j,edge,w,-z,z,-7.18,7.18,8);
  if(id===18){
   const end=j===4?z+7.5:z;
   row(j,edge,w,-z,end,j===4?-5.85:j===0?-1.75:-5.52,j===4?16.79:5.41,[4,6,6,6,12][j]);
  }
  if(id===19)row(j,edge,w,-z,z,-z+.47,z-.47,6);
  edge+=w;
 });
 if(id===16){
  // Flat portions surrounding the separated lights.
  for(const [a,b,z,Z] of [[-33,-16,-29,29],[16,20,-29,29],[24,33,-29,29],[20,24,-29,-8],[20,24,8,29],[-16,16,12,29],[-16,16,-29,-24],[-16,-12,-24,-12],[12,16,-24,-12]]){
   box((a+b)/2,h+.11,(z+Z)/2,b-a,.22,Z-z,grey);
  }
  row(8,20,4,-8,8,-7.85,7.85,14);
  for(let i=0;i<6;i++)row(9+i,-12+4*i,4,-24,-12,-23.85,-12.15,10);
 }
}
const insulation=0xe3c387;
export function roofs(f,id){
 if(id===20)clinic(f);
 else if(id===21)prayerHall(f);
 else if(id===15)monitors(f);
 else teeth(f,id);
}
// Keep the visible lining, weather layer and supporting seam in one coordinate
// system. Each sheet follows the actual corner points of a planar polygon.
function sheet(f,pts,t,color,offset=0,u=null,layer=0){
 const a=pts[0],axis=pts[1].clone().sub(a).normalize();
 const normal=axis.clone().cross(pts[2].clone().sub(a)).normalize();
 if(normal.y<0)normal.negate();
 const across=normal.clone().cross(axis);
 const poly=new T.Shape(pts.map(p=>{
  const r=p.clone().sub(a);
  return new T.Vector2(axis.dot(r),across.dot(r));
 }));
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(axis,across,normal));
 return f.solid(new T.ExtrudeGeometry(poly,{depth:t,bevelEnabled:false}),color,a.clone().addScaledVector(normal,offset),undefined,q,u,layer);
}
// BAarqs, planta alta and two cuts through Villa Constitución. The two
// consultation bays, centre stair and long rear conference room have different
// light wells. The left-hand court remains open to the drive below.
function clinic(f){
 const {box,strut}=f,skin=0xabadb1,oak=0x85543c;
 const L=-5.3,R=5.3,A=-1.18,B=.72,H=5.92;
 box(0,-.1,0,10.6,.2,16.6,stone);
 box(-5.19,1.55,0,.22,3.1,16.6,stone);
 box(-2.22,1.55,0,.2,3.1,16.6,white);
 box(5.19,1.55,0,.22,3.1,16.6,stone);
 for(const z of [-4.3,-1.4,1.53,4.1]){
  box(-.78,1.55,z,2.68,3.1,.13,white);
  box(3.74,1.55,z,2.9,3.1,.13,white);
 }
 for(const x of [.63,2.22]){
  wall(f,true,x,-8,4.1,0,3.1,.14,white,[-5.76,-3.02,-.59,2.8].map(z=>[z,z+.92,0,2.15]));
 }

 frontage(f,1.48,0,-8.15,7.18,.3,3.1,3,1.64,stone);
 for(const [x,X,z,Z] of [[L,A,-8.3,-1.51],[L,A,1,8.3],[B,R,-8.3,8.3],[A,B,-8.3,4.6]]){
  box((x+X)/2,3.22,(z+Z)/2,X-x,.24,Z-z,stone);
 }
 // The lower flight from the entrance turns at a broad half landing.
 box(-.27,1.003,7.69,1.82,.106,1.02,oak);
 for(let i=0;i<6;i++)box(-2.11+(i+.5)*.155,(i+.5)*.176,7.69,.155,.176,1.02,oak);
 wall(f,true,A,4.60,7.18,0,3.1,.16,white);
 wall(f,true,B,4.60,8.24,.0,3.1,.16,white);
 for(let i=0;i<13;i++){
  const z=7.18-(i+.5)*2.58/13;
  box(-.23,1.056+(i+.5)*2.284/13,z,1.66,2.284/13,2.58/13,oak);
 }
 for(const x of [A+.2,B-.2]){
  for(const y of [-.15,.93])strut(v(x,y+1.056,7.18),v(x,3.34+y,4.6),.085,steel);
 }
 for(const sign of [-1,1]){
  const x=sign*5.19;
  for(const [z,Z] of [[-8.3,-1.51],[1,8.3],...(sign>0?[[-1.51,1]]:[])]){
   box(x,4.63,(z+Z)/2,.22,2.58,Z-z,oak);
   box(x+sign*.123,4.63,(z+Z)/2,.026,2.58,Z-z,skin);
  }

 }
 for(const [x,X,ends] of [[L,A,[-8.3,-1.51,1,4.55,8.3]],[B,R,[-8.3,-1.51,1,4.55,8.3]]]){
  const inner=x===L?A:B;
  for(const z of ends.slice(1,-1).filter(z=>x!==L||z===4.55))box((x+X)/2,4.63,z,X-x-.44,2.58,.15,oak);
  for(let k=1;k<ends.length;k++){
   const z=ends[k-1],Z=ends[k];
   if(k===1||(k===2&&x===B))continue;
   if(k===2&&x===L){
    for(const d of [z+.131,Z-.131])box(inner,4.45,d,.124,2.22,.052,steel);
    box(inner,4.45,(z+Z)/2,.036,2.22,Z-z-.314,glass);
    continue;
   }
   box(inner,4.63,(z+Z+.9)/2,.15,2.58,Z-z-.9,oak);
   box(inner,5.72,z+.45,.15,.40,.90,oak);
   box((x+X)/2,4.14,(z+Z)/2,.94,.08,1.72,wood);
   for(const s of [-1,1])box((x+X)/2,3.72,(z+Z)/2+s*.79,.89,.76,.063,steel);
  }
 }
 box(-.39,4.14,-4.83,4.92,.08,1.42,wood);
 for(const x of [-2.4,1.6])box(x,3.72,-4.83,.12,.76,1.26,steel);
 // BAarqs exploded structure and lining diagram. Existing shafts continue
 // to the steel posts. Longitudinal beams carry the transverse trimmers.
 function beam(x,X,z,Z,level,H=.36){
  const side=x===X,b=Math.hypot(x-X,z-Z),cx=(x+X)/2,cz=(z+Z)/2;
  const plate=(y,t,w)=>box(cx,y,cz,side?w:b,t,side?b:w,steel);
  plate(level-.007,.014,.14);
  plate(level-H+.007,.014,.14);
  plate(level-H/2,H-.028,.009);
 }
 for(const x of [L+.11,A,B,R-.11]){
  for(const z of [-7.56,-1.51,1,4.55,8.19]){
   if(x===B&&z<1)continue;
   box(x,1.55,z,.2,3.1,.2,stone);
   box(x,3.354,z,.21,.028,.21,steel);
   box(x,(H-.36+3.368)/2,z,.14,H-.36-3.368,.14,steel);
   for(const s of [-1,1])box(x+s*.086,3.384,z,.017,.032,.017,steel);
  }
  beam(x,x,x===B?1:-7.56,8.19,H);
 }
 for(const z of [-7.56,-1.51,1,4.55,8.19]){
  const points=z<1?[L+.11,A,R-.11]:[L+.11,A,B,R-.11];
  for(let j=1;j<points.length;j++)beam(points[j-1]+.07,points[j]-.07,z,z,H,.15);
 }
 // Folded gray street screen. The waiting room window rises past the
 // upper slab. A separate recessed metal gate fronts the drive.
 wall(f,false,8.3615,L,R,0,H,.085,skin,[[-4.99,-2.09,0,2.44],[B+.12,4.98,0,3.95,4]]);
 box(-3.54,1.22,6.05,2.9,2.44,.064,0x746f69);
 for(let i=0;i<72;i++){
  const x=L+(i+.5)*(R-L)/72;
  const sill=x>=-4.99&&x<=-2.09?2.44:x>=B+.12&&x<=4.98?3.95:0;
  box(x,(H+sill)/2,8.4195,.018,H-sill,.031,0x9c9da0);
 }
 // Both rooms and the hall look across the open court.
 wall(f,false,-1.51,L,A,3.34,H,.18,oak,[[-4.89,-1.73,4.12,5.31,4]]);
 wall(f,false,1,L,A,3.34,H,.18,oak,[[-4.89,-1.73,4.12,5.31,4]]);
 wall(f,false,-8.19,L,R,3.34,H,.20,oak,[[-4.92,-2.22,4.24,5.3,3],[1.1,4.12,4.24,5.3,3]]);
 for(const z of [-1.65,1.14]){
  box(-3.31,4.08,z,3.29,.08,.19,stone);
  for(let i=0;i<32;i++)box(-4.84+i*.098,4.72,z,.034,1.2,.021,alu);
 }
 // Upper WC pair occupies the right side of the central bay.
 wall(f,true,B,-1.51,1,3.34,H,.114,oak,[[-1.36,-.51,3.34,5.44],[.03,.88,3.34,5.44]]);
 box((B+R)/2,4.63,-.25,R-B-.28,2.58,.11,oak);
 function hip(x,X,z,Z,xc,zc,width,depth,top){
  const corners=(a,b,c,d,y)=>[v(a,y,c),v(b,y,c),v(b,y,d),v(a,y,d)];
  const bottom=corners(x,X,z,Z,H),head=corners(xc-width/2,xc+width/2,zc-depth/2,zc+depth/2,top);
  const u=f.aperture('Truncated hip skylight',xc,top+.3205,zc,width,depth,0,{layers:['MDF lining and steel tubes','Metal upstand','Insulated roof glass','Cap and drip']});
  frame(u);
  // All four faces finish at the underside of the curb. Hip mitres use
  // the common inset corner of each lining, rail and outer weather sheet.
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   const corner=(k,h,d)=>bottom[k].clone().lerp(head[k],h)
    .add(v(k===0||k===3?d:-d,0,k<2?d:-d));
   function face(a,b,t,T,c,layer,l=0,r=1){
    const ring=h=>{
     const line=(d,k)=>corner(i,h,d).lerp(corner(j,h,d),k);
     return [line(t,l),line(t,r),line(T,r),line(T,l)];
    };
    loft(f,ring(a),ring(b),c,u,layer);
   }
   face(0,1,.024,.034,skin,1);
   face(0,1,.034,.050,0x453f39,-1);
   face(0,1,.130,.148,oak,-3);
   const n=Math.ceil(bottom[i].distanceTo(bottom[j])/.64);
   for(let k=1;k<n;k++)face(0,1,0,.024,alu,1,(k-.025)/n,(k+.025)/n);
   // Tubes lie in the cavity and stop at the horizontal bearer. The end
   // of a cross rail is trimmed to the inside edge of each hip rib.
   const edge=.08/(head[i].distanceTo(head[j])-.18);
   for(const [l,r] of [[0,edge],[1-edge,1]])face(0,1,.05,.13,steel,-2,l,r);
   const half=.02/(top-H);
   for(let k=1;k<5;k++)face(k/5-half,k/5+half,.07,.11,steel,-2,edge,1-edge);
  }
  for(const s of [-1,1]){
   u.B(s*(width/2-.074),-.2725,0,.148,.096,depth,steel);
   u.B(0,-.2725,s*(depth/2-.074),width-.296,.096,.148,steel);
   u.B(s*(width/2+.047),-.043,0,.094,.022,depth+.18,alu,4);
   u.B(s*(width/2+.084),-.18725,0,.02,.2665,depth+.18,alu,4);
   u.B(0,-.043,s*(depth/2+.045),width,.022,.09,alu,4);
   u.B(0,-.18725,s*(depth/2+.08),width+.148,.2665,.02,alu,4);
  }
 }
 hip(L,R,-8.3,-1.51,-.25,-4.9,5.89,1.59,7.46);
 hip(A,R,-1.51,1,1.33,-.22,2.92,1.06,6.84);
 for(const [x,X] of [[L,A],[B,R]])for(const [z,Z] of [[1,4.55],[4.55,8.3]]){
  hip(x,X,z,Z,(x+X)/2+(x<0?-.69:.69),(z+Z)/2,1.79,1.33,8.11);
 }
 hip(A,B,1,4.55,-.23,2.84,.92,1.6,6.89);
 hip(A,B,4.55,8.3,-.23,6.45,1.23,1.7,8.11);

}
// Newport, Australia. The 24 column locations form a 5 by 3 grid of bays.
// Model each triangle once, then transform the glass, caps, bolt guides,
// opaque hood, and the corresponding hole in the concrete ceiling together.
function prayerHall(f){
 const {box}=f,bay=8.2,cross=8.8,w=5*bay,d=3*cross,h=7.17;
 const split=bay/2;
 box(0,.1,0,w,.2,d,0xb9b4a0);
 box(-bay,.211,0,3*bay-.8,.022,d-.58,0xc4bdae);
 // Plan and section A–A. Three bays of prayer space face the pool and
 // qibla wall. The last two bays continue over the screened verandah.
 for(let i=0;i<=5;i++)for(let j=0;j<=3;j++){
  const x=(i-2.5)*bay,z=(j-1.5)*cross;
  box(x,-.13,z,.83,.26,.83,stone);
  box(x,.226,z,.48,.052,.48,steel);
  for(const s of [-1,1]){
   box(x+s*.139,(h+.012)/2,z,.085,h-.492,.37,white);
   box(x,(h+.012)/2,z+s*.139,.188,h-.492,.085,white);
  }
  box(x,h-.12,z,.41,.24,.46,white);
  if(i<5)box(x+bay/2,h-.107,z,bay-.41,.214,.23,stone);
  if(j<3)box(x,h-.107,z+cross/2,.23,.214,cross-.46,stone);
 }
 for(const s of [-1,1]){
  const z=s*(d/2+.285);
  wall(f,false,z,-w/2,split,.2,3.64,.23,stone,[
   [-19.91,-12.53,.2,3.43,6],[-12.02,-4.4,.2,3.43,6],[-3.86,3.8,.2,3.43,6]]);
  box(-bay,5.405,z,3*bay,3.53,.24,stone);
  box(0,h+.15,z,w,.30,.27,stone);
  box(1.5*bay,5.405,z,2*bay,3.53,.037,glass);
  for(let k=0;k<72;k++)box(split+(k+.5)*2*bay/72,5.405,z+s*.117,.056,3.53,.18,0x75a99b);
 }
 for(const x of [-w/2-.31,split-.31,w/2+.31]){
  const interior=x>-w/2&&x<w/2;
  const base=x>w/2?3.64:.2,head=x<-w/2?3.43:interior?h-.214:h;
  const pitch=(d-.066)/18;
  box(x,(head+base)/2,-d/2+.033,.11,head-base,.066,white);
  for(let k=0;k<18;k++){
   const z=-d/2+.033+(k+.5)*pitch;
   box(x,(head+base)/2,z,.028,head-base,pitch-.066,glass);
   box(x,(head+base)/2,z+pitch/2,.11,head-base,.066,white);
   if(x>w/2)for(let t=0;t<6;t++){
    box(x+.132,(head+base)/2,z+(t-2.5)*cross/36,.17,head-base,.058,0x75a99b);
   }
  }
  if(x<-w/2)box(x,(head+h)/2,0,.29,h-head,d,0x965b39);
  if(!interior)box(x,h+.15,0,.27,.3,d,stone);
  else for(let j=-1;j<=1;j++)box(x,h-.107,j*cross,.11,.214,cross-.23,white);
 }
 // Open stair slot through the raised prayer gallery.
 box(1.5*bay,3.51,-1.32,2*bay,.26,d-2.64,stone);
 box(1.5*bay+3.8,3.51,d/2-1.32,2*bay-7.6,.26,2.64,stone);
 box(split+.29,4.15,-1.32,.08,1.02,d-2.64,glass);
 box(split+.29,4.69,-1.32,.084,.06,d-2.64,steel);
 stair(f,split,.2,d/2-1.32,7.6,3.44,2.09,21);
 for(const z of [-cross,0,cross]){
  for(const p of [-1,1]){
   box(1.5*bay+p*.96,.46,z,1.78,.52,1.22,stone);
   box(1.5*bay+p*.96,.727,z,1.6,.014,.99,glass);
  }
 }
 // West reflecting pool and the folded concrete outer wall.
 box(-w/2-2.85,.044,0,5.0,.088,d,0x599197);
 box(-w/2-5.48,1.99,0,.26,3.98,d+.26,stone);
 for(const s of [-1,1])box(-w/2-2.85,.20,s*(d/2-.075),5,.4,.15,stone);
 box(-w/2-1.59,.2,0,2.38,.4,2.73,stone);
 box(-w/2-2.84,1.91,0,.12,3.42,2.73,white);
 // North entrance and its freestanding concrete portal.
 box(0,.035,-d/2-5,w,.07,9.26,grey);
 for(const x of [11.55,18.21])box(x,4.63,-d/2-3.51,.32,9.12,6.25,stone);
 box(14.88,9.34,-d/2-3.51,6.98,.30,6.25,stone);
 wall(f,false,-d/2-6.49,11.71,18.05,.07,9.19,.16,stone,[[12.11,17.65,.07,8.91,4]]);
 // Local -X is the glazed side. In plan the roof tapers back to a point.
 const deck=new T.Shape([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,z])=>new T.Vector2(x,z)));
 function lantern(x,z,k){
  const color=[0xca5140,0x447dcd,0xfad04a,0x88c967][k];
  const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),k*pi/2);
  const place=new T.Matrix4().makeRotationFromQuaternion(q).setPosition(x,0,z);
  const start=f.parts.length,side=1.51,depth=1.51,base=h+.28,top=base+2.97;
  const back=.2245,p=v(back,base,-side),r=v(back,base,side),apex=v(depth,base,0);
  const height=X=>top-.48*(X-back)/(depth-back);
  const crown=a=>v(a.x,height(a.x),a.z);
  const inset=.15,inner=v(depth-(depth-back)*inset/side,base,0);
  // Leave slab under both cheeks. The hole follows their inside arris.
  const jamb=a=>v(back,base,Math.sign(a.z)*(side-inset));
  deck.holes.push(new T.Path([jamb(p),jamb(r),inner].map(a=>{
   const b=a.clone().applyMatrix4(place);
   return new T.Vector2(b.x,-b.z);
  })));

  const L=top-base-.16;
  const u=f.aperture('Coloured triangular lantern',0,(top+base)/2,0,L,side*2,pi/2,{
   color,reach:depth,layers:['Concrete cheek and trimmer','Drained sill','Coloured glass','Gold projecting hood']});
  frame(u,color);
  // The angled cheek begins behind the full depth of the mullion.
  // Its inner and outer corners terminate on a shared mitre at the apex.
  for(const a of [p,r]){
   const ring=[a,apex,inner,jamb(a)];
   const low=ring.map(b=>b.clone().add(v(0,.132,0)));
   const high=ring.map(crown);
   const rail=high.map(b=>b.clone().sub(v(0,.084,0)));
   loft(f,ring,low,stone,u,0);
   loft(f,low,rail,golden,u,0);
   loft(f,rail,high,steel,u,0);
  }
  const roof=[p,r,apex].map(crown);
  loft(f,roof,roof.map(b=>b.clone().add(v(0,.093,0))),golden,u,0);
  u.B(-L/2-.04,-.03725,0,.08,.3745,side*2,alu,1);
  u.B(L/2+.04,-.03725,0,.08,.3745,side*2,steel);
  u.B(L/2+.1265,.11025,0,.093,.6695,side*2,golden,4);
  u.B(L/2+.084,.454,0,.178,.018,side*2,golden,4);
  for(const s of [-1,1])u.B(L/2+.04,.2975,s*1.26,.08,.295,.052,steel,4);
  for(const part of f.parts.slice(start))part.m.premultiply(place);
  u.origin.applyMatrix4(place);u.normal.applyQuaternion(q);u.along.applyQuaternion(q);
  for(const pair of u.guides)for(const end of pair)end.applyMatrix4(place);
  const lateral=v(0,0,1).applyQuaternion(q);
  u.at=(s=0,t=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,t).addScaledVector(lateral,r);
 }
 // The reflected ceiling plan repeats nine pairs of transverse lanterns
 // in each band. Their apex points toward the grid line. The longitudinal
 // pairs point toward each other, with two returns by each end wall.
 for(let j=-1;j<=1;j++){
  const z=j*cross;
  for(let i=-4;i<=4;i++){
   lantern(i*bay/2,z+cross*.253,3);
   lantern(i*bay/2,z-cross*.253,1);
  }
  for(let i=-2;i<=2;i++){
   lantern(i*bay-bay*.246,z,0);
   lantern(i*bay+bay*.246,z,2);
  }
  for(const s of [-1,1]){
   lantern(-w/2+.43,z+s*cross*.23,0);
   lantern(w/2-.43,z+s*cross*.23,2);
  }
 }
 const slab=new T.ExtrudeGeometry(deck,{depth:.28,bevelEnabled:false});
 f.solid(slab.rotateX(-pi/2),stone,v(0,h,0));
}
