import * as T from '../../lib/three.module.min.js';
import {v,stone,white,steel,alu,wood,glass,blue} from './fabric.js?v=build6';

import {photovoltaic} from './photovoltaic.js?v=build6';

// The module grid indexes both the bearing lines and the roof facets.
export function solarWest(f,id){
 const {box,span,strut,aperture}=f;
 const [n,m,dx,dz,h,rise]=[
  [57,45,2.2,1.25,16,5.486],[40,18,3.5,1.54,0,12],null,
  [10,22,2,1.16,13,3.288],[32,32,37.8/8,37.8/8,10,2.5]
 ][id-22];
 const w=n*dx,d=m*dz,X=i=>(i-n/2)*dx,Z=j=>(j-m/2)*dz;
 const is=(...ids)=>ids.includes(id),metal=id===26?white:steel;
 // Bloomberg Center. Register CNY_PL_01 to _04 and the canopy to the
 // same 850 px sheet. The offsets between these outlines are intentional.
 const posts=[],bearingGraph=new Map();
 const scales=id===26?dragonScaleField():null;
 function route(u,pairs){
  u.load=[];u.loadLabels=[];
  for(const [p,name] of pairs)if(!u.load.length||p.distanceTo(u.load.at(-1))>.0001){
   u.load.push(p);u.loadLabels.push(name);
  }
 }
 function foot(u,t=-1,q=-1,depth=.43*Math.cos(u.a)-.095){
  return u.at(t*(u.L/2-.042),-depth,q*(u.W/2-.03));
 }
 if(id===22){
  const at=([x,z],y=0)=>v((x-425)*w/616,y,(z-340.5)*d/275);
  const low=[[135,236],[334,236],[334,266],[378,266],[378,216],[665,216],[665,285],[492,364],[401,364],[326,399],[305,411],[193,358],[154,349],[154,293],[145,259]];
  const third=[[119,233],[334,233],[334,266],[377,266],[377,214],[722,214],[712,272],[697,272],[395,409],[378,413],[378,438],[372,446],[329,476],[319,477],[315,467],[354,408],[145,348],[145,336],[155,336],[155,301],[144,301],[137,267]];
  const second=third.slice(0,10).concat([[365,422],[319,446],[293,446],[189,361]],third.slice(16));
  const fourth=[[153,233],...third.slice(1,5),[733,214],[733,272],...third.slice(7,16),[153,349]];
  const plates=[low,second,third,fourth,fourth];
  const voids=[[[336,301],[367,301],[367,367],[336,367]],[[206,269],[285,269],[285,288],[206,288]],[[409,269],[459,269],[459,288],[409,288]],[[473,269],[525,269],[525,288],[473,288]]];
  const bronze=[0x9e915e,0x877d51,0xa3986c,0x756e4f,0x958458];
  function strip(a,b,base,H,t,mat){
   const dir=b.clone().sub(a);
   const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.atan2(dir.z,dir.x));
   f.solid(panel,mat,a.clone().lerp(b,.5).add(v(0,base+H/2,0)),v(dir.length(),H,t),q);
  }
  const panel=new T.BoxGeometry();
  const path=pts=>pts.map(pt=>{const p=at(pt);return new T.Vector2(p.x,-p.z)});
  for(const [k,pts] of plates.entries()){
   const y=k*h/4,shape=new T.Shape(path(pts));
   if(k>0)for(const pts of voids){
    shape.holes.push(new T.Path(path(pts)));
    if(k===4){
     const a=at(pts[0]),b=at(pts[2]);
     box((a.x+b.x)/2,y-.075,(a.z+b.z)/2,b.x-a.x,.15,b.z-a.z,glass);
    }
    for(let i=0;i<4;i++)strip(at(pts[i]),at(pts[(i+1)%4]),y,k===4?.15:1.05,.06,k===4?alu:glass);
   }
   f.solid(new T.ExtrudeGeometry(shape,{depth:.27,bevelEnabled:false}).rotateX(-Math.PI/2),stone,v(0,y-.27,0));
   if(k===4)break;
   for(let i=0;i<pts.length;i++){
    const a=at(pts[i]),b=at(pts[(i+1)%pts.length]),N=Math.ceil(a.distanceTo(b)/1.55);
    const edge=pts[i][1]>365||pts[i][0]>695;
    for(let j=0;j<N;j++){
     const A=a.clone().lerp(b,j/N),B=a.clone().lerp(b,(j+1)/N);
     const c=bronze[(i+7*j+3*k)%5];
     box(A.x,y+1.865,A.z,.086,3.73,.086,steel);
     if(!k)strip(A,B,y,3.73,.05,glass);
     else if(edge&&j%6<3)strip(A,B,y,3.73,.192,c);
     else{
      strip(A,B,y,1.04,.192,c);
      strip(A,B,y+1.04,1.49,.052,glass);
      strip(A,B,y+2.53,1.2,.192,c);
     }
     strip(A,B,y+3.73,.27,.21,k?c:steel);
    }
   }
   // Lab and seminar cores flank the central four-storey atrium.
   for(const pts of [[[221,297],[260,297],[260,323],[221,323],[221,297]],[[399,297],[445,297],[445,342],[399,342],[399,297]],[[545,297],[583,297],[583,317],[545,317],[545,297]]])
    for(let i=1;i<pts.length;i++)strip(at(pts[i-1]),at(pts[i]),y,3.73,.22,stone);
   if(k)for(const [A,B,num,dep] of [[[222,339],[322,368],6,-3.6],[[397,399],[552,329],10,-3.15]]){
    const a=at(A),b=at(B),normal=b.clone().sub(a).normalize().cross(v(0,1,0)).multiplyScalar(dep);
    for(let r=0;r<=num;r++){
     const pt=a.clone().lerp(b,r/num);
     strip(pt,pt.clone().add(normal),y,3.73,.12,white);
    }
    strip(a.clone().add(normal),b.clone().add(normal),y,3.73,.055,glass);
   }
   if(k===0)for(let t=0;t<11;t++){
    const p=at([299,266+t*5]);
    box(p.x,.085*(11-t),p.z,11,.17*(11-t),.98,wood);
   }
  }
  // Roof pedestals return to the laboratory and perimeter columns.
  const centers=[[159,241],[195,240],[241,240],[287,240],[329,240],[159,266],[195,266],[241,266],[287,266],[333,300],[333,347],[159,346],[195,356],[241,371],[287,385],[380,376],[444,370],[491,343],[535,323],[581,302]];
  for(const px of [444,491,537,583,630,661])for(const py of [220,266])centers.push([px,py]);
  for(const xy of centers){
   const p=at(xy),{x,z}=p;
   box(x,(h-.27)/2,z,.39,h+.27,.39,stone);
   box(x,-.58,z,1.5,.62,1.5,stone);
   for(const y of [4,8,12,16])box(x,y-.365,z,.58,.19,.58,steel);
   box(x,h+.05,z,.57,.10,.57,steel);
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*.22,h+.127,z+b*.22,.056,.054,.056,alu);
   const top=h+rise-1.14;
   box(x,(top+h+.1)/2,z,.28,top-h-.1,.28,steel);
   box(x,top+.06,z,.49,.12,.49,steel);
   posts.push(p);
  }
  // Route along *occupied* grid edges. The service cutouts may not be
  // shortcut by a line drawn directly from the panel to the closest post.
  function joint(i,j){
   const key=i*(m+1)+j;
   if(!bearingGraph.has(key))bearingGraph.set(key,{i,j,pt:v(X(i),h+rise-.85,Z(j)),links:[]});
   return bearingGraph.get(key);
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(occupied(i,j)){
   const a=joint(i,j),b=joint(i,j+1),c=joint(i+1,j+1),e=joint(i+1,j);
   for(const [l,r] of [[a,b],[b,c],[c,e],[e,a]]){l.links.push(r);r.links.push(l)}
  }
  const nodes=Array.from(bearingGraph.values()),queue=[];
  for(const p of posts){
   const head=p.clone().setY(h+rise-.85);
   const node=nodes.reduce((a,b)=>a.pt.distanceToSquared(head)<b.pt.distanceToSquared(head)?a:b);
   node.cap=head;node.root=p;node.rank=0;queue.push(node);
   strut(head,node.pt,.34,steel);
  }
  for(let k=0;k<queue.length;k++)for(const near of queue[k].links)if(near.rank===undefined){
   near.rank=queue[k].rank+1;near.next=queue[k];queue.push(near);
  }
  for(const node of nodes){
   const {pt,next}=node;
   if(!next)continue;
   const a=next.pt;
   // Web and lower flange, topped by the crossing rail layer at -.623.
   const sx=Math.abs(pt.x-a.x),sz=Math.abs(pt.z-a.z);
   for(const [y,H,W] of [[.21,.034,.215],[.014,.358,.023],[-.18,.03,.215]])
    box((pt.x+a.x)/2,pt.y+y,(pt.z+a.z)/2,sx||W,H,sz||W,steel);
  }
 }else if(id===23){
  // CityWave. A suspended CLT span ends at two RC anchor diaphragms.
  // Continue the PV skin over the two rising, concrete roof shoulders.
  for(const s of [-1,1]){
   const H=s===1?89:42,levels=s===1?21:10;
   const width=s===1?40:34,core=s*(w/2+width*.62);
   const tower=s*(w/2+width/2),top=H-1.55,ht=top/levels;
   box(core,(H-1.12)/2,0,8,H-1.12,12,stone);
   box(core,-.55,0,12,1.1,16,stone);
   const zf=d/2-.09;
   for(let l=0;l<levels;l++){
    const y=l*ht;
    box(tower,y+.16,0,width,.32,zf*2,stone);
    for(const t of [-1,1]){
     box(tower,y+ht/2+.16,t*zf,width,ht-.32,.045,glass);
     box(tower+t*(width/2-.026),y+ht/2+.16,0,.052,ht-.32,zf*2,glass);
     for(let j=0;j<=18;j++){
      box(tower+(j/18-.5)*width,y+ht/2,t*zf,.12,ht,.23,alu);
      box(tower+t*width/2,y+ht/2,(j/9-1)*zf,.23,ht,.12,alu);
     }
     for(let r=1;r<5;r++){
      const x=tower+(r/5-.5)*width;
      box(x,y+.39,t*(zf-1.55),.41,.14,3.1,stone);
      box(x,y+ht/2,t*7,.092,ht-.32,7.45,glass);
     }
    }
   }
   box(tower,H-1.225,0,width,.65,d,stone);
   for(let j=0;j<=m;j++){
    const seat=v(s*w/2,H-1.2,Z(j));
    strut(seat,v(core,H-1.2,Z(j)*.38),.21,steel);
    box(seat.x,H-1.2,seat.z,.6,.61,.57,steel);
    box(seat.x-s*.33,H-1.2,seat.z,.06,.43,.43,alu);
    for(const a of [-1,1])for(const b of [-1,1])
     box(seat.x-s*.381,H-1.2+a*.145,seat.z+b*.145,.042,.056,.056,steel);
   }
   const strips=s===1?12:10,run=(width-.4)/strips,step=strips/2;
   const xx=k=>s*(w/2+.4+run*k),yy=k=>H+(s===1?19:10)*(.56*k/strips+.44*(k/strips)**2);
   for(const k of [0,step,strips])for(const j of [1,9,17]){
    const x=xx(k)-s*(k===strips?.39:0),z=Z(j),y=yy(k)-.97;
    box(x,y/2,z,.62,y,.62,stone);
    box(x,-.5,z,2.1,1,2.1,stone);
    box(x,y-.06,z,.83,.28,.86,steel);
   }
   for(let i=0;i<strips;i++){
    const a=xx(i),b=xx(i+1),A=yy(i),B=yy(i+1),angle=Math.atan((B-A)/(b-a));
    for(const t of [-1,1]){
     const z=t*zf;
     const g=new T.BufferGeometry().setFromPoints([v(a,H-1,z),v(b,H-1,z),v(b,B-.74,z),v(a,A-.74,z)]);
     g.setIndex([0,1,2,0,2,3]);f.solid(g,glass,v());
     box(a,(A+H-1.74)/2,z,.13,A-H+.26,.2,alu);
    }
    for(let j=0;j<=m;j++){
     const edgeZ=Z(j);
     strut(v(a,A-.97,edgeZ),v(b,B-.97,edgeZ),.274,stone);
     if(j===m)continue;
     const u=module((a+b)/2,(A+B)/2,Z(j+.5),Math.hypot(run,B-A)-.064,dz-.05,angle,'Tower PV roof');
     u.layers=['Concrete roof','Standing seam','PV tile','Edge clamps'];
     const t=i<step?-s:s,k=t===-s?i:i+1;
     const r=j<9?1:-1,J=j+(1+r)/2;
     const seat=.32*Math.cos(angle),shoe=foot(u,t,r,seat);
     const bearing=u.at(t*(u.L/2-.042),-seat-.486,r*(u.W/2-.03));
     const node=v(xx(k),yy(k)-.97,Z(J));
     strut(bearing,node,.098,steel);
     const p=Math.round(k/step)*step,postJ=J<5?1:J<13?9:17;
     const path=[[shoe,'Standing seam'],[bearing,'Concrete shell'],[node,'Roof rib']];
     for(let l=k;l!==p;){
      l+=Math.sign(p-l);
      path.push([v(xx(l),yy(l)-.97,Z(J)),'Roof rib']);
     }
     const x=xx(p)-s*(p===strips?.39:0),z=Z(postJ);
     path.push([v(xx(p),yy(p)-.97,z),'Transverse beam'],[v(x,yy(p)-.97,z),'Column head'],
      [v(x,0,z),'Concrete column'],[v(x,-.5,z),'Footing']);
     route(u,path);
    }
   }
   for(const p of [0,step,strips])box(xx(p),yy(p)-.97,0,.36,.31,d,stone);
   box(xx(strips),.5*(yy(strips)+H-1.8),0,.056,yy(strips)-H+.2,d,glass);
   for(let j=0;j<=m;j++)box(xx(strips),.5*(yy(strips)+H-1.8),Z(j),.2,yy(strips)-H+.2,.16,alu);
  }
 }else if(id===25){
  // Front Flats. Four-storey module stacks with a central hall and an
  // independent three-sided bifacial veil held off the building by 2 ft.
  const edge=.6096,level=h/4,wall=0x414849,orange=0xdc7923;
  const halfX=w/2-edge,halfZ=d/2-edge;
  for(let k=0;k<=4;k++){
   const y=level*k;
   box(0,y+.12,0,2*halfX,.24,2*halfZ,stone);
   for(const t of [-1,1]){
    box(t*(halfX-.153),y+.058,0,.306,.356,2*halfZ,steel);
    box(0,y+.058,t*(halfZ-.153),2*halfX,.356,.306,steel);
    if(k===4)continue;
    // Clear ground-floor glazing. Repeated ribbon windows behind the
    // openings in the upper veil follow the residential floor levels.
    const sill=k?1.86:.36,head=k?3.09:2.88;
    for(const side of [false,true]){
     const depth=side?halfZ:halfX,bays=side?22:16;
     const wallPart=(x,height,len,H,D,mat)=>{
      const p=t*((side?halfX:halfZ)-D/2);
      if(side)box(p,height,x,D,H,len,mat);
      else box(x,height,p,len,H,D,mat);
     };
     wallPart(0,y+(sill+.24)/2,2*depth,sill-.24,.21,wall);
     wallPart(0,y+(level+head)/2,2*depth,level-head,.21,wall);
     for(let i=0;i<bays;i++){
      const pitch=2*depth/bays,x=(i+.5-bays/2)*pitch,center=y+(sill+head)/2;
      wallPart(x,center,pitch-.086,head-sill,.06,i%6===0&&k?wall:glass);
      wallPart(x-pitch/2+.01,center,.086,head-sill,.15,steel);
     }
    }
    if(k)for(let j=0;j<5;j++){
     const z=(j-2)*2*halfZ/5;
     box(t*2,y+1.72,z-.55,.155,2.96,2*halfZ/5-1.1,white);
     if(j<4)box(t*5.6,y+1.72,z+halfZ/5,7.1,2.96,.145,white);
     box(t*3.8,y+1.72,z-.38,3.44,2.96,.093,white);
    }
   }
  }
  for(const t of [-1,1]){
   for(let i=0;i<5;i++)box(t*5.0,h+.335,(i-2)*4.72,5.5,.19,3.59,0x728951);
   for(const j of [2,8,14,20]){
    const H=height(0,j)-h-1.21;
    box(t*5,h+.24+H/2,Z(j),5.82,H,.17,orange);
    box(t*5,height(0,j)-1.09,Z(j),6.22,.24,.21,orange);
    for(const I of t===-1?[1,4]:[6,9]){
     const x=X(I),z=Z(j),cap=height(0,j)-.97;
     box(x,h/2,z,.24,h,.24,steel);
     box(x,-.36,z,1.14,.72,1.14,stone);
     box(x,(h+.24+cap)/2,z,.18,cap-h-.24,.18,orange);
     box(x,h+.27,z,.39,.06,.39,steel);
     for(const a of [-1,1])for(const b of [-1,1])box(x+a*.143,h+.325,z+b*.143,.042,.05,.042,alu);
    }
   }
  }
  for(const I of [1,4,6,9]){
   const a=v(X(I),height(I,0)-.878,Z(0)),b=v(X(I),height(I,m)-.878,Z(m));
   strut(a,b,.188,orange);
  }
 }else if(id===26){
  // One Bay View office canopy. A 124 ft tent-pole grid carries the
  // lifted trusses. Each selectable patch contains a shingle field.
  const pts=[4,12,20,28];
  const flat=(a,b,c,e,y,D,mat)=>box(X((a+b)/2),y,Z((c+e)/2),dx*(b-a),D,dz*(e-c),mat);
  flat(0,n,0,m,.11,.22,stone);
  for(const i of pts)for(const j of pts){
   // Upper work neighbourhoods surround double-height courtyards.
   const lo=i-4,hi=i+4,left=j-4,right=j+4;
   const hole=i===12||i===20;
   const rev=j===12||j===28;
   if(hole){
    flat(lo,hi,left,j-1,5,.36,stone);
    flat(lo,hi,j+1,right,5,.36,stone);
    flat(lo,i-3,j-1,j+1,5,.36,stone);
    flat(i-1,hi,j-1,j+1,5,.36,stone);
    for(const t of [-1,1]){
     box(X(i-2),5.74,Z(j+t),dx*2,1.12,.04,glass);
     box(X(i-2+t),5.74,Z(j),.04,1.12,dz*2,glass);
    }
    for(let k=0;k<30;k++)box(X(i-2),.22+(k+.5)*4.96/30,Z(j-1)+(k+.5)*dz/15,2.84,.17,dz/15,wood);
   }else flat(lo,hi,left,right,5,.36,stone);
   for(const side of [-1,1])for(const end of [-1,1]){
    const x=X(i+side*2.6),z=Z(j+end*2.6);
    box(x,2.52,z,.39,4.60,.39,stone);
    // Low ground-floor rooms are separate from the mast foundations.
    box(x,2.52,z+end*2.05,7.55,4.60,.13,wood);
    box(x+side*3.77,2.52,z,.11,4.60,4.1,glass);
    for(const s of [-1,1])box(x+s*1.7,5.94,z,2.84,.1,1.48,rev?white:wood);
    for(const s of [-1,1])for(const t of [-1,1])box(x+s*1.7+t,5.54,z,.1,.72,1.1,steel);
   }
   for(const t of [-1,1]){
    const z=Z(j+t*2.6);
    box(X(i),4.55,z,dx*8,.54,.28,white);
    box(X(i+t*2.6),4.64,Z(j),.18,.36,dz*8,white);
   }
  }
  for(const t of [-1,1]){
   for(let i=0;i<n;i++){
    const z=Z(i+.5);
    for(const direction of [0,1]){
     const pt=(u,y)=>direction?v(u,y,t*(d/2-.16)):v(t*(w/2-.16),y,u);
     const H=k=>(direction?height(k,t===-1?0:m):height(t===-1?0:n,k))-.53;
     const g=new T.BufferGeometry().setFromPoints([pt(Z(i),0),pt(Z(i+1),0),pt(Z(i+1),H(i+1)),pt(Z(i),H(i))]);
     g.setIndex([0,1,2,0,2,3]);f.solid(g,glass,v());
     for(const q of [0,1/3,2/3]){
      const height=H(i)+(H(i+1)-H(i))*q;
      strut(pt(Z(i+q),0),pt(Z(i+q),height),.137,white);
     }
     for(const y of [2.6,5,7.65,10])strut(pt(Z(i),y),pt(Z(i+1),y),.113,alu);
    }
   }
  }
  // Paired primary trusses follow each crest. Both chords bear on the
  // same mast. Below the skylight slots the upper chord is continuous.
  for(const index of pts)for(let k=0;k<n;k++)for(const orientation of [0,1]){
   const at=(j,offset)=>orientation?v(X(j),height(j,index)-offset,Z(index)):v(X(index),height(index,j)-offset,Z(j));
   strut(at(k,2.28),at(k+1,2.28),.29,white);
   strut(at(k,.80),at(k+1,.80),.24,white);
   strut(at(k,k%2?.8:2.28),at(k+1,k%2?2.28:.8),.145,white);
   strut(at(k,2.28),at(k,.80),.132,white);
   if(k%8===4)for(const a of [.83,2.28])box(...at(k,a),1.37,.42,1.37,white);
  }
 }
 function height(i,j){
  const a=i/n,b=j/m;
  let y=h+rise;
  if(id===23)y+=.95*Math.sin(a*Math.PI)*((2*b-1)**2-.5)+(a<.38?30:77)*((a-.38)/(a<.38 ? .38:.62))**2;

  if(id===26){
   const tent=t=>1-Math.pow(Math.abs((t*4)%1-.5)*2,.72);
   y+=13.4*(tent(a)+tent(b))*.5;
  }
  if(id===25)y-=Z(j)*Math.tan(Math.PI/36);
  return y;
 }
 function occupied(i,j){
  if(id===22){
   // Coordinates traced against the published roof plan. The nine vents,
   // dogleg services strip and detached roof light remain unobstructed.
   const u=98+516*(i+.5)/n,r=170+231*(j+.5)/m;
   if(!inside(u,r,[[98,239],[104,220],[170,176],[192,170],[279,192],[310,179],[614,179],[614,229],[528,229],[446,313],[406,313],[273,401],[104,254]]))return false;
   for(let k=0;k<9;k++)if(Math.abs(u-165-41.5*k)<11&&Math.abs(r-232)<7)return false;
   if((u>162&&u<186&&r>243&&r<283)||(u>213&&u<231&&r>249&&r<284))return false;
   if((u>223&&u<439&&r>266&&r<276)||(u>313&&u<339&&r>249&&r<271))return false;
   if(u>280&&u<308&&r>318&&r<335)return false;
  }
  if(i<0||i>=n||j<0||j>=m)return false;
  if(id===25&&i===5&&j>=8&&j<15)return false;
  if(id===26&&j%8===4&&i%8>0&&i%8<7)return false;

  return true;
 }
 // The grid describes the top laminate. Keep girder flanges below
 // the seats. The bridging channels on the slotted and folded roofs
 // have a separate bearing elevation from the flush-mounted arrays.
 const girderDrop=is(25,26)?.64:.43;
 function truss(i,j){
  const x=X(i),z=Z(j),a=height(i,j)-girderDrop,b=height(i+1,j)-girderDrop;
  if(id===23){
   // The 19 cable runs and the saddles follow the same vertices as the
   // timber deck. Adjacent roof patches share the edge cable.
   const start=v(x,a-.77,z),end=v(x+dx,b-.77,z);
   // The timber side cheeks enclose the cable chase between the
   // five-ply strips. The saddle stays exposed below for inspection.
   strut(start,end,.19,steel);
   for(const side of [-1,1]){
    const dz=.138*side;
    span(x,a-.55,x+dx,b-.55,z+dz,.51,.078,wood);
   }
   const tangent=Math.atan2(b-a,dx);
   box(x+dx/2,(a+b)/2-.625,z,.19,.17,.245,alu,tangent);
   return;
  }
  span(x,a,X(i+1),b,z,.19,.176,metal);
 }
 function module(x,y,z,L,W,a,title,tilt=0){
  const u=aperture(title,x,y,z,L,W,a,{pv:true,base:h,tilt,layers:['Primary support','Mounting rails','PV laminate','Clamps and bolts']});
  photovoltaic(f,u,id);
  if(scales)for(const p of u.parts){
   if(p.c===0x436674){p.g=scales;p.c=0x36546e}
   if(p.c===0x9ca8aa)p.c=0x162d3b;
  }
  if(id===23){
   // Standing seams bear against all four feet. Use the same installed
   // plane for the metal and timber layers, including transverse fall.
   const seat=.32*Math.cos(a);
   for(let k=0;k<5;k++){
    const r=(k-2)*(W-.06)/4;
    u.B(0,-seat-.035,r,L,.07,k===0||k===4?.063:.025,alu,0);
   }
   u.B(0,-seat-.081,0,L,.022,W,alu,0);
   if(title==='Tower PV roof')u.B(0,-seat-.292,0,L,.40,W,stone,0);
   else for(let l=0;l<5;l++)u.B(0,-seat-.132-l*.08,0,L,.08,W,l%2?0xb18b62:wood,0);
  }else if(is(25,26)&&title!=='Façade PV screen'){
   const seat=.43*Math.cos(a)-.095;
   for(const t of [-1,1]){
    const r=t*(W/2-.03);
    u.B(0,-seat-.042,r,L,.084,.064,alu,1);
   }
  }
  u.layers=id===23?['Suspended span','Purlin','PV tile','Edge clamps']:

   id===26?['Curved roof','Standing seam support','Solar skin','Edge clips']:
   title==='Façade PV screen'?['Stand-off bracket','Vertical rail','PV screen','Clamps']:
   ['Beam','Mounting rails','PV laminate','Clamps and bolts'];
  if(tilt){
   // Preserve the grid line in plan. A double-curved roof patch is a
   // parallelogram, so the transverse direction need not be square to X.
   const cross=v(0,Math.sin(tilt),Math.cos(tilt)),normal=cross.clone().cross(u.along).normalize();
   const mat=new T.Matrix4().makeBasis(u.along,normal,cross)
    .multiply(new T.Matrix4().makeRotationZ(-a));
   mat.setPosition(u.origin.clone().sub(u.origin.clone().applyMatrix4(mat)));
   for(const p of u.parts)p.m.premultiply(mat);
   for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(mat);
   u.normal.copy(normal);
   u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(cross,r);
  }
  return u;
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  if(!occupied(i,j)){
   if(id===26){
    truss(i,j);
    // The inset clerestory curbs must clear the inward cant of each
    // adjacent PV leg. Return the curb feet to the shared edge girder.
    for(const side of [0,1]){
     const offset=side?-.304:.304;
     const at=k=>height(k,j+side)+(height(k,j+1)-height(k,j))*offset/dz;
     span(X(i),at(i)-.121,X(i+1),at(i+1)-.121,Z(j+side)+offset,.212,.076,steel);
     for(const ratio of [.16,.84]){
      const k=i+ratio;
      const head=at(i)+(at(i+1)-at(i))*ratio;
      const base=height(i,j+side)+(height(i+1,j+side)-height(i,j+side))*ratio;
      strut(v(X(k),head-.21,Z(j+side)+offset),v(X(k),base-girderDrop,Z(j+side)),.073,steel);
     }
    }
    const left=v(X(i),height(i,j),Z(j)),right=v(X(i+1),height(i+1,j),Z(j));
    const dzY=height(i,j+1)-height(i,j);
    const g=new T.BufferGeometry().setFromPoints([v(),right.clone().sub(left),v(dx,dzY+right.y-left.y,dz),v(0,dzY,dz)]);
    g.setIndex([0,2,1,0,3,2]);f.solid(g,glass,left);
   }
   continue;
  }
  const x=X(i),z=Z(j),mid=z+dz/2,ya=(height(i,j)+height(i,j+1))/2,yb=(height(i+1,j)+height(i+1,j+1))/2;
  const tilt=Math.atan2(height(i+.5,j+1)-height(i+.5,j),dz);
  // Resolve the longitudinal fall and the transverse fall independently.
  const fall=yb-ya;
  const angle=Math.atan2(fall,dx),len=Math.hypot(dx,fall);
  if(id!==23){
   const drop=girderDrop+.144;
   strut(v(x,height(i,j)-drop,z),v(x,height(i,j+1)-drop,z+dz),.098,metal);
   if(!occupied(i+1,j)||i===n-1)strut(v(x+dx,height(i+1,j)-drop,z),v(x+dx,height(i+1,j+1)-drop,z+dz),.098,metal);
  }
  truss(i,j);
  if(j===m-1||!occupied(i,j+1))truss(i,j+1);
  // At each Dragonscale crest the two arrays fall away in opposite
  // directions. Leave clearance for their inward-inclined supports.
  const crest=k=>id===26&&(k%8===3||k%8===4);
  const setback=id===25?.01905:crest(i)?.455:.046;
  const gap=id===26?crest(j)?.455:.046:setback;
  const u=module(x+dx/2,(ya+yb)/2,mid,len-setback,dz/Math.cos(tilt)-gap,angle,
   id===26?'Dragonscale roof facet':id===25?'Solar trellis':'Roof array',tilt);
  if(id===22){
   const corner=(i,j)=>bearingGraph.get(i*(m+1)+j);
   let node=[corner(i,j),corner(i+1,j),corner(i,j+1),corner(i+1,j+1)].reduce((a,b)=>a.rank<=b.rank?a:b);
   const shoe=foot(u,node.i===i?-1:1,node.j===j?-1:1);
   const path=[[shoe,'Module foot'],[shoe.clone().setY(ya-.43),'Aluminium rail'],
    [node.pt.clone().setY(ya-.43),'Purlin'],[node.pt.clone().setY(ya-.574),'Cross rail'],[node.pt,'Steel girder']];
   while(node.next){node=node.next;path.push([node.pt,'Steel girder'])}
   const {x,z}=node.root;
   path.push([node.cap,'Post cap'],[v(x,h,z),'Roof pedestal'],[v(x,0,z),'Building column'],[v(x,-.58,z),'Footing']);
   route(u,path);
  }
  if(id===23){
   const sign=i<n/2?-1:1,t=j<m/2?-1:1,J=j+(1+t)/2;
   const seat=.32*Math.cos(angle),toe=u.at(0,-seat-.486,t*(u.W/2-.055));
   const shoe=v(x+dx/2,(height(i,J)+height(i+1,J))/2-1.055,Z(J));
   const path=[[foot(u,sign,t,seat),'Module foot'],[u.at(0,-seat-.035,t*(u.W/2-.03)),'Standing seam'],
    [toe,'CLT deck'],[shoe,'Cable saddle'],[shoe.clone().add(v(0,-.145,0)),'Suspension cable']];
   for(let k=i+(sign+1)/2;k>=0&&k<=n;k+=sign)
    path.push([v(X(k),height(k,J)-1.2,Z(J)),k===0||k===n?'Cable anchorage':'Suspension cable']);
   const core=sign*(w/2+(sign===1?40:34)*.62),Y=(sign===1?89:42)-1.2,z1=Z(J)*.38;
   path.push([v(core,Y,z1),'End diaphragm'],[v(core,0,z1),'Concrete core'],[v(core,-.55,z1),'Raft footing']);
   route(u,path);
  }
  if(is(25,26)){
   const closest=(k,arr)=>arr.reduce((a,b)=>Math.abs(a-k)<=Math.abs(b-k)?a:b);
   const I=closest(i+.5,id===26?[4,12,20,28]:[1,4,6,9]);
   const J=closest(j+.5,id===26?[4,12,20,28]:[2,8,14,20]);
   const t=I>i?1:-1,q=J>j?1:-1;
   const i0=i+(t+1)/2,j0=j+(q+1)/2;
   const pos=(a,b,drop)=>v(X(a),height(a,b)-drop,Z(b));
   const path=[[foot(u,t,q),'Module foot'],[foot(u,t,q,.43*Math.cos(angle)-.016),'Bearing rail'],
    [pos(i0,j0,girderDrop),'Purlin']];
   for(let k=i0;k!==I;){
    k+=Math.sign(I-k);
    path.push([pos(k,j0,girderDrop),'Purlin']);
   }
   const drop=id===26?.80:.878;
   path.push([pos(I,j0,drop),id===26?'Primary truss':'Trellis beam']);
   for(let k=j0;k!==J;){
    k+=Math.sign(J-k);
    path.push([pos(I,k,drop),id===26?'Primary truss':'Trellis beam']);
   }
   if(id===25)path.push([pos(I,J,1.09),'Screen header'],[v(X(I),h,Z(J)),'Roof frame']);
   else path.push([pos(I,J,2.28),'Mast head']);
   path.push([v(X(I),0,Z(J)),id===26?'Steel mast':'Frame column'],[v(X(I),id===26?-.4:-.36,Z(J)),'Footing']);
   route(u,path);
  }
  if(id===26){
   // Folded weather closures bridge the wider gaps at the four crowns.
   if(crest(i))for(const t of [-1,1]){
    const A=v(x+dx*(1+t)/2,height(i+(1+t)/2,j)-.07,z),B=v(A.x,height(i+(1+t)/2,j+1)-.07,z+dz);
    const C=u.at(t*(u.L/2+.004),-.066,-u.W/2),D=u.at(t*(u.L/2+.004),-.066,u.W/2);
    const g=new T.BufferGeometry().setFromPoints([A,B,D,C]);g.setIndex([0,1,2,0,2,3]);f.solid(g,alu,v());
   }
   if(crest(j))for(const t of [-1,1]){
    const A=v(x,height(i,j+(1+t)/2)-.07,mid+t*dz/2),B=v(x+dx,height(i+1,j+(1+t)/2)-.07,A.z);
    const C=u.at(-u.L/2,-.066,t*(u.W/2+.004)),D=u.at(u.L/2,-.066,t*(u.W/2+.004));
    const g=new T.BufferGeometry().setFromPoints([A,B,D,C]);g.setIndex([0,1,2,0,2,3]);f.solid(g,alu,v());
   }
  }
  if(id===23){
   for(const t of [-1,1]){
    const seat=.32*Math.cos(angle);
    const toe=u.at(0,-seat-.486,t*(u.W/2-.055));
    const shoe=v(x+dx/2,(height(i,j+(1+t)/2)+height(i+1,j+(1+t)/2))/2-1.055,mid+t*dz/2);
    strut(toe,shoe,.11,steel);
   }
  }
  if(is(25,26)){
   // Each offset shoe bears on its own purlin.
   for(const t of [-1,1])for(const q of [-1,1]){
    const foot=u.at(t*(u.L/2-.042),-.43*Math.cos(angle)+.016,q*(u.W/2-.03));
    const node=v(x+(t+1)*dx/2,height(i+(t+1)/2,j+(q+1)/2)-girderDrop,mid+q*dz/2);
    strut(foot,node,.076,alu,u,1);
   }
  }
  if(id===22)for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){
   if(!occupied(i+a,j+b))box(x+(a+1)*dx/2+a*.06,ya-.405,mid+b*(dz/2+.06),a?.12:dx,.68,b?.12:dz,0x99834d);
  }
 }
 // The Bay View mast is continuous through the separate office floor.
 if(id===26)for(let i=4;i<n;i+=8)for(let j=4;j<m;j+=8){
   const ax=X(i),az=Z(j),top=height(i,j)-girderDrop-.095;
   box(ax,top/2,az,.89,top,.89,white);
   box(ax,-.4,az,2.44,.8,2.44,stone);
   box(ax,.105,az,1.35,.21,1.35,steel);
   for(const t of [-1,1])for(const r of [-1,1]){
    box(ax+t*.55,.24,az+r*.55,.093,.12,.093,alu);
    box(ax+t*.55,.175,az+r*.55,.14,.072,.14,steel);
   }
   for(const t of [-1,1])for(const r of [-1,1])
    strut(v(ax,top-6,az),v(X(i+t),height(i+t,j+r)-girderDrop,Z(j+r)),.24,steel);
 }
 if(id===25){
  const level=h/4,back=.6096,clip=.3735;
  for(const side of [0,-1,1]){
   const count=side?m:n,pitch=((side?d:w)-1.06)/count;
   const offset=(l,y,t)=>side?v(side*(w/2-t),y,l):v(l,y,d/2-t);
   const member=(l,y,t,W,H,D,mat)=>box(...offset(l,y,t),side?D:W,H,side?W:D,mat);
   const turn=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.PI/2);
   const columnIndices=[1,Math.floor(count/3),Math.ceil(2*count/3),count-2];
   for(const i of columnIndices){
    const l=(i+.5-count/2)*pitch;
    member(l,h/2,back+.153,.24,h,.24,steel);
    member(l,-.33,back+.153,1.14,.66,1.14,stone);
   }
   for(let i=0;i<count;i++){
    const l=(i+.5-count/2)*pitch;
    member(l,2.5*level,.462,.098,3*level,.10,alu);
    for(let k=1;k<=3;k++){
     const y=k*level+.058;
     const seat=offset(l,y,.462),anchor=offset(l,y,back+.153);
     member(l,y,back-.012,.23,.28,.024,steel);
     member(l,y,(back+.512)/2,.094,.092,back-.512,alu);
     strut(offset(l,y+.39,.462),offset(l,y,back-.024),.048,steel);
     for(const a of [-1,1])for(const b of [-1,1])
      member(l+a*.085,y+b*.084,back-.037,.023,.023,.026,alu);
     const bay=columnIndices.reduce((a,b)=>Math.abs(i-a)<=Math.abs(i-b)?a:b);
     const col=(bay+.5-count/2)*pitch;
     function screen(Y,L){
      const u=module(...offset(l,Y,0),L,pitch-.036,-(side||1)*Math.PI/2,'Façade PV screen');
      if(!side){
       const {x,y,z}=u.origin;
       const mat=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationFromQuaternion(turn)).multiply(new T.Matrix4().makeTranslation(-x,-y,-z));
       for(const p of u.parts)p.m.premultiply(mat);
       for(const pair of u.guides)for(const pt of pair)pt.applyMatrix4(mat);
       u.normal.applyQuaternion(turn);u.along.applyQuaternion(turn);
       u.at=(s=0,h=0,r=0)=>u.origin.clone().addScaledVector(u.along,s).addScaledVector(u.normal,h).addScaledVector(v(-1,0,0),r);
      }
      for(const t of [-1,1])member(l,Y+t*(L/2-.042),clip,pitch,.084,.077,alu);
      const shoe=foot(u,side||1,-1,.335),railY=shoe.y;
      route(u,[[shoe,'Clamp seat'],[u.at((side||1)*(L/2-.042),-clip,-u.W/2+.03),'Aluminium rail'],
       [offset(l,railY,clip),'Rail centre'],[offset(l,railY,.462),'Vertical mullion'],[seat,'Stand-off bracket'],
       [anchor,'Slab anchor'],[offset(col,y,back+.153),'Edge beam'],[offset(col,0,back+.153),'Frame column'],
       [offset(col,-.33,back+.153),'Footing']]);
     }
     screen(k*level+.944,1.86);
     if(i%6===0||i===count-1)screen(k*level+2.56,1.314);
    }
   }
  }
 }
 if(id===23){
  // The edge fins hang off the suspended deck. Their lower sliders stop
  // above grade, distinct from the gravity supports at the tower cores.
  for(const j of [0,m])for(let i=4;i<n-3;i+=3){
   const y=height(i,j)-.82,x=X(i),z=Z(j);
   box(x,(y+.18)/2,z,.27,y-.18,.29,alu);
   box(x,.045,z,.56,.09,.52,steel);
   box(x,.135,z,.14,.09,.18,steel);
   box(x,y-.08,z,.51,.23,.47,alu);
  }
  for(const p of f.parts)if(p.u&&p.c===blue)p.c=0x747f85;
 }
 if(id===23)for(const s of [-1,1])for(let j=0;j<m;j++){
  box(s*(w/2+.63),height(s===1?n:0,j)-1.32,Z(j+.5),1.26,.46,dz,steel);
 }

}

function inside(x,y,poly){
 let hit=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j];
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))hit=!hit;
 }
 return hit;
}

// A selectable Bay View facet contains a staggered field of rhombic
// shingles. Clip the perimeter scales to the common standing seam.
// The small step between the head and the drip tip survives explosion.
function dragonScaleField(){
 const xyz=[];
 const nx=4,nz=4;
 for(let j=0;j<=2*nz;j++){
  for(let i=j%2*.5;i<=nx;i++){
   const x=i/nx-.5,z=j/(2*nz)-.5;
   const a=.488/nx,b=.488/nz;
   const edge=[[x-a,z],[x,z+b],[x+a,z],[x,z-b]].filter(([x,z])=>Math.abs(x)<=.5&&Math.abs(z)<=.5);
   if(edge.length<4)edge.push([x,z]);
   // Reorder clipped corners without changing the shingle slope.
   const cx=edge.reduce((s,p)=>s+p[0],0)/edge.length,cz=edge.reduce((s,p)=>s+p[1],0)/edge.length;
   edge.sort((p,q)=>Math.atan2(q[1]-cz,q[0]-cx)-Math.atan2(p[1]-cz,p[0]-cx));
   for(let k=1;k<edge.length-1;k++)for(const [X,Z] of [edge[0],edge[k],edge[k+1]])
    xyz.push(X,.003*(Z-z)/b,Z);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 return g;
}
