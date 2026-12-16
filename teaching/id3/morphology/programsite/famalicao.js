import * as T from '../../lib/three.module.min.js';

// Local axes in metres, registered to the four corners of the roof plan.
// x follows the long sides from the old shops to the gates. z runs from
// the planted courtyard to the street. Heights start at the lower hall.
const S=4.5,L=50.5,W=31.7,B=L/5,D=W/4;
const x0=203.62,z0=183.77,c=.8479,s=.53015;
export const P=(x,z,h=0)=>[x0+S*(c*x+s*z),z0+S*(c*z-s*x),h*S];
const white=0xe5e6e1,edge=0xbec7c6,dark=0x546161,stone=0xccc6b8,glass=0xb6d9df;
const path=(x,z,h=.28)=>P(x,z,h);
export const approaches=[
 [path(-10,4.8,3.48),path(-5.4,4.8,3.48),path(-1.8,4.8,.42),path(1,4.8),path(26.5,4.8),path(28,5.9),path(47.9,5.9),path(53,5.9)],
 [path(53,22.3),path(47.8,22.3),path(28.12,22.3),path(28.12,13),path(1.1,13),path(1.1,-3),[182,176,1.3],[151,176,1.3]]
];

// Generate triangular apertures with recessed returns. A shared edge belongs
// to two adjacent triangles. Only the cut edges and perimeter have reveals.
function lattice(group,bay,origin,U,V,N,nx,ny,thickness){
 const a=[],b=[],idx=[];
 const pt=(x,y,h)=>origin.map((o,j)=>o+x*U[j]+y*V[j]+h*N[j]);
 const put=p=>{a.push(p[0],p[2],p[1]);return a.length/3-1;};
 function quad(p,q,r,s){
  const i=put(p);put(q);put(r);put(s);idx.push(i,i+1,i+2,i,i+2,i+3);
 }
 function cell(A,B,C){
  const mid=A.map((x,i)=>(x+B[i]+C[i])/3);
  const outer=[A,B,C],inner=outer.map(v=>v.map((x,i)=>mid[i]+(x-mid[i])*.69));
  for(let i=0;i<3;i++){
   const j=(i+1)%3;
   for(const d of [0,-thickness])quad(pt(...outer[i],d),pt(...outer[j],d),pt(...inner[j],d),pt(...inner[i],d));
   quad(pt(...inner[i],0),pt(...inner[j],0),pt(...inner[j],-thickness),pt(...inner[i],-thickness));
  }
 }
 for(let j=0;j<ny;j++){
  const y=(j+j%2)/ny,z=(j+1-j%2)/ny;
  for(let i=0;i<nx;i++){
   const l=i/nx,r=(i+1)/nx,m=(i+.5)/nx;
   cell([l,y],[r,y],[m,z]);
   if(i)cell([l,y],[m,z],[(i-.5)/nx,z]);
   else b.push([[0,y],[m,z],[0,z]]);
   if(i===nx-1)b.push([[1,y],[m,z],[1,z]]);
  }
 }
 for(const tri of b)for(const d of [0,-thickness])idx.push(...tri.map(v=>put(pt(...v,d))));
 const rim=[[0,0],[1,0],[1,1],[0,1]];
 rim.forEach((p,i)=>{
  const q=rim[(i+1)%4];quad(pt(...p,0),pt(...q,0),pt(...q,-thickness),pt(...p,-thickness));
 });
 const geo=new T.BufferGeometry();geo.setIndex(idx);
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:white,side:T.DoubleSide,roughness:.74}));
 mesh.userData={bay,layer:3,color:white,normal:N};
 group.add(mesh);
}
const delta=(a,b)=>b.map((v,i)=>v-a[i]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function famalicao({rod,face,set,block,direction},group){
 const member=(l,a,b,w,d=w,col=white)=>rod(l,P(...a),P(...b),S*w,col,S*d);
 const tube=(l,a,b,w,col=white)=>rod(l,P(...a),P(...b),S*w,col,S*w,true);
 const sheet=(l,col,...points)=>face(l,col,...points.map(p=>P(...p)));
 function truss(a,b,n,reverse){
  const at=(j,h)=>[...mix(a,b,j/n),h];
  for(const y of [5.47,7.03])member(2,at(0,y),at(n,y),.15,.18);
  for(let j=0;j<=n;j++){
   member(2,at(j,5.56),at(j,6.94),.105);
   if(j<n){
    const h=reverse?5.56:6.94;
    member(2,at(j,h),at(j+1,12.5-h),.108);
   }
  }
 }
 function brace(a,b,second=false){
  const at=t=>mix(a,b,t);
  for(const sign of [-1,1]){
   const q=t=>at(.5+sign*t);
   tube(2,q(.05),q(.47),.13);
   for(const [u,v] of [[.028,.093],[.45,.50]]){
    member(2,q(u),q(v),.142,.142,edge);
    for(let j=0;j<5;j++){
     const [x,z,y]=q(u+(v-u)*(j+.5)/5);
     tube(2,[x,z-.102,y],[x,z+.102,y],.044,dark);
    }
   }
  }
  // Opposing fishplates flank the shared central gusset.
  if(second)return;
  const [x,z,h]=at(.5);
  for(const d of [-.09,.09])
   member(2,[x-.325,z+d,h],[x+.325,z+d,h],.015,.305,edge);
 }
 for(let i=0;i<5;i++){
  set(i);
  const a=i*B,b=a+B,m=(a+b)/2;
  // The legs stay behind the long elevations, clear of all four aisles.
  for(const side of [0,1]){
   const z=side?W-.49:.49,dir=side?-1:1;
   tube(0,[m,z,-.26],[m,z,0],.84,stone);
   tube(0,[m,z,0],[m,z,.055],.64,edge);
   for(const sign of [-1,1]){
    const x=m+sign*(B/2-.21);
    tube(1,[m+sign*.074,z,.055],[x,z,6.92],.248);
    sheet(1,white,[m,z,.055],[m+sign*.28,z,.055],[m+sign*.26,z,.47],[m,z,.24]);
    member(1,[x,z,6.86],[x,z,7.11],.30);
    for(const d of [-1,1])tube(0,[m+sign*.19,z+d*.175,.055],[m+sign*.19,z+d*.175,.115],.038,dark);
   }
   // Ring beams, crossed tubes and clevis plates behind the lattice.
   const k=z-dir*.238;
   for(const y of [3.79,6.94])member(2,[a,k,y],[b,k,y],.19,.22);
   for(const x of [a+.14,b-.14]){
    member(2,[x,k,3.9],[x,k,6.83],.14);
    for(const h of [3.79,6.94])member(2,[x,k,h],[x,z,h],.146);
   }
   // Cross splice at midspan in the plane outside the V legs.
   brace([a+.14,k,3.92],[b-.14,k,6.82]);
   brace([a+.14,k,6.82],[b-.14,k,3.92],true);
   const Z=side?W:0;
   lattice(group,i,P(a,Z,3.65),delta(P(a,Z),P(b,Z)),[0,0,3.87*S],[s*-dir,c*-dir,0],18,8,.119);
   direction([-s*dir,-c*dir,0]);
   const v=Z+.144*dir;
   for(let j=0;j<6;j++){
    const u=a+j*B/6,r=u+B/6;
    sheet(4,glass,[u,v,3.77],[r,v,3.77],[r,v,7.22],[u,v,7.22]);
    for(const h of [3.92,6.99])for(const x of [u+.12,r-.12])
     tube(4,[x,v-dir*.018,h],[x,k,h],.054,edge);
   }
  }
  direction(null);
  // Paired transverse channels share a grid line. Each half belongs to
  // its own V frame so that a single bay remains complete when isolated.
  for(const x of [a+.21,b-.21])for(let j=0;j<4;j++){
   const z=j===0?.49:j*D+.085,r=j===3?W-.49:(j+1)*D-.085;
   truss([x,z],[x,r],4,j>=2);
  }
  for(let j=1;j<4;j++){
   const z=D*j;
   truss([a+.21,z],[b-.21,z],5,i%2===1);
   for(const x of [a+.21,b-.21])member(2,[x,z-.11,6.99],[x,z+.11,6.99],.17);
   // Linear fittings suspended beneath the lower chord.
   member(2,[a,z,5.32],[b,z,5.32],.11,.12,edge);
   member(2,[a,z,5.256],[b,z,5.256],.064,.01,0xffe7aa);
  }
  for(const z of [.49,W-.49])member(2,[a,z,7.03],[b,z,7.03],.21,.18);
  if(i===0||i===4){
   const x=i?L:0,dir=i?-1:1;
   lattice(group,i,P(x,.12,3.65),delta(P(x,.12),P(x,W-.12)),[0,0,S*3.87],[-dir*c,dir*s,0],56,8,.119);
   const u=x+dir*.16;
   for(const y of [3.76,5.47,7.03])member(2,[u,.12,y],[u,W-.12,y],.16,.18);
   for(let j=0;j<=4;j++){
    const z=Math.max(.28,Math.min(W-.28,j*D));
    member(2,[u,z,3.8],[u,z,5.47],.18);
   }
   direction([-dir*c,dir*s,0]);
   for(let j=0;j<16;j++){
    const z=.12+(W-.24)*j/16,r=z+(W-.24)/16;
    sheet(4,glass,[u,z,3.82],[u,r,3.82],[u,r,7.25],[u,z,7.25]);
    for(const h of [3.84,7.10])for(const k of [z+.1,r-.1])
     tube(4,[u-dir*.01,k,h],[u+dir*.11,k,h],.062,edge);
   }
   direction(null);
  }
  // Repeated internal angle rails support the shading field. Glazing sits
  // above, on discrete stand-offs with a separate perimeter drainage channel.
  const u=a+(i===0?.39:0),r=b-(i===4?.39:0);
  for(let j=0;j<4;j++){
   const z=.4+(W-.8)*j/4,v=.4+(W-.8)*(j+1)/4;
   lattice(group,i,P(u,z,7.235),delta(P(u,z),P(r,z)),delta(P(u,z),P(u,v)),[0,0,1],18,16,.11);
   for(let n=0;n<=4;n++){
    if(n===4&&j<3)continue;
    const Z=z+(v-z)*n/4;
    member(2,[Math.min(a+.15,u),Z,7.07],[Math.max(b-.15,r),Z,7.07],.077,.11);
   }
  }
  for(let j=0;j<6;j++)for(let k=0;k<16;k++){
   const x=u+(r-u)*j/6,X=u+(r-u)*(j+1)/6,z=.4+(W-.8)*k/16,Z=.4+(W-.8)*(k+1)/16;
   const h=y=>7.37+Math.min(y-.4,W-.4-y)*.01;
   sheet(4,glass,[x,z,h(z)],[X,z,h(z)],[X,Z,h(Z)],[x,Z,h(Z)]);
   // Sealed sheet joints, independent of the removable point bosses.
   member(4,[x,z,h(z)],[X,z,h(z)],.018,.018,edge);
   member(4,[x,z,h(z)],[x,Z,h(Z)],.018,.018,edge);
   for(const p of [x+.09,X-.09])for(const [q,rail] of [[z+.09,z],[Z-.09,Z]]){
    // Stand-off comes off the bearer, not the triangular infill.
    tube(4,[p,rail,7.125],[p,rail,h(q)-.066],.036,edge);
    member(4,[p,rail,h(q)-.066],[p,q,h(q)-.066],.036,.036,edge);
    tube(4,[p,q,h(q)-.066],[p,q,h(q)-.022],.034,edge);
    tube(4,[p,q,h(q)-.022],[p,q,h(q)],.080,dark);
   }
  }
  for(const x of i===0?[.26]:i===4?[L-.26]:[]){
   member(4,[x,.4,7.16],[x,W-.4,7.16],.29,.032,edge);
   for(const dx of [-.13,.13])member(4,[x+dx,.4,7.27],[x+dx,W-.4,7.27],.03,.23,edge);
  }
  for(const z of [.26,W-.26]){
   member(4,[a,z,7.16],[b,z,7.16],.29,.032,edge);
   for(const dz of [-.13,.13])member(4,[a,z+dz,7.27],[b,z+dz,7.27],.03,.23,edge);
  }
 }
 set(-1);
 // The 1:50 stall section has a raised plinth, a central partition, two
 // sales counters, roll-up boxes and a shallow white gable.
 for(const [z,w] of [[10.28,4.27],[18.05,5.84],[26.04,4.27]]){
  const x=2,X=27.04,h=3.13,H=h+w*.287;
  member(6,[x,z,.075],[X,z,.075],w,.15,stone);
  member(6,[x,z,1.42],[X,z,1.42],.14,2.58);
  for(const sign of [-1,1]){
   const v=z+sign*w/2;
   sheet(6,white,[x,v,h],[X,v,h],[X,z,H],[x,z,H]);
   member(6,[x,v,h-.21],[X,v,h-.21],.23,.42);
   member(6,[x,v-sign*.34,.52],[X,v-sign*.34,.52],.69,.76,stone);
   member(6,[x,v-sign*.34,.94],[X,v-sign*.34,.94],.76,.08,edge);
   for(let k=0;k<=4;k++){
    const a=x+(X-x)*k/4;
    member(6,[a,v,0],[a,v,h],.12);
    member(6,[a,v,h],[a,z,H],.116);
   }
  }
  for(const a of [x,X]){
   sheet(6,white,[a,z-w/2,0],[a,z+w/2,0],[a,z+w/2,h],[a,z,H],[a,z-w/2,h]);
   const u=a+(a===x?-.03:.03);
   for(let j=0;j<29;j++)member(6,[u,z-w/2+.23,.2+.083*j],[u,z+w/2-.23,.2+.083*j],.054,.071,edge);
  }
  for(let k=0;k<6;k++)for(const side of [-1,1]){
   const a=29.35+k*3.02,b=a+2.91,v=z+side*.84;
   for(let j=0;j<8;j++)member(6,[a,v-.70+j*.20,.84],[b,v-.70+j*.20,.84],.187,.054,0xaf8766);
   for(const t of [a+.26,b-.26])for(const d of [-1,1])
    member(6,[t,v+d*.61,0],[t,v-d*.45,.818],.046,.046,dark);
  }
 }
 // Lower service rooms and two perimeter gates.
 for(const [a,b,z] of [[16,25.2,34.4],[2,16,36.3]]){
  member(6,[a,(31.7+z)/2,1.78],[b,(31.7+z)/2,1.78],z-31.7,3.56);
  for(let x=a+.6;x<b-1.8;x+=3.4)
   member(6,[x,31.68,1.17],[x+1.55,31.68,1.17],.08,2.34,edge);
 }
 for(const [a,b] of [[0,3.8],[7.8,11.6],[14.67,20],[24.37,31.7]]){
  for(let z=a;z<b;z+=.16)member(6,[L-.18,z,0],[L-.18,z,3.54],.036);
  for(const h of [.13,3.46])member(6,[L-.18,a,h],[L-.18,b,h],.072);
 }
 // Stair from the upper street landing and shop gallery.
 for(let j=0;j<19;j++){
  const y=.165*(j+1),x=-1.05-.275*j;
  member(6,[x,2.89,y/2],[x,6.62,y/2],.275,y,stone);
 }
 member(6,[-9.1,4.76,3.03],[-6.13,4.76,3.03],3.73,.21,stone);
 for(const z of [2.92,6.59]){
  member(6,[-6.14,z,4.06],[-.96,z,.985],.054,.054,dark);
  for(let j=0;j<19;j+=3)member(6,[-1.05-.275*j,z,.165*(j+1)],[-1.05-.275*j,z,.165*(j+1)+.91],.043,.043,dark);
 }
 // Retained wings follow the original plan. Their courtyard faces have
 // individual bays, recessed glazing and a pitched tile covering.
 const terracotta=0xb46443;
 function wing(A,B,w,h){
  const len=Math.hypot(B[0]-A[0],B[1]-A[1]);
  const at=(t,d,y)=>[A[0]+(B[0]-A[0])*t-(B[1]-A[1])*d/len,A[1]+(B[1]-A[1])*t+(B[0]-A[0])*d/len,y];
  const count=Math.round(len/18);
  rod(6,at(0,0,1),at(1,0,1),w,stone,2);
  for(const side of [-1,1]){
   for(let n=0;n<count;n++){
    const a=n/count,b=(n+1)/count,v=side*w/2;
    rod(6,at(a,v,8),at(b,v,8),.76,0x718382,12);
    rod(6,at(a,v,0),at(a,v,15),2.15,white);
    rod(6,at((a+b)/2,v,2),at((a+b)/2,v,14),.49,dark);
   }
   face(6,terracotta,at(0,side*(w/2+1),h),at(1,side*(w/2+1),h),at(1,0,h+8),at(0,0,h+8));
   for(let n=0;n<=len;n++)rod(6,at(n/len,side*(w/2+1),h),at(n/len,0,h+8),.43,0xb86a4a);
  }
  rod(6,at(0,0,(h+14)/2),at(1,0,(h+14)/2),w,white,h-14);
  for(const t of [0,1]){
   face(6,white,at(t,-w/2,0),at(t,w/2,0),at(t,w/2,h),at(t,0,h+8),at(t,-w/2,h));
  }
 }
 wing([91,82],[91,206],26,31);
 wing([91,205],[185,205],26,30);
 wing(P(-6.68,6.7),P(-6.68,31.7),29,30);
 for(const [x,z,w,d] of [[243,66,126,32],[331,66,49,32],[374,66,37,32]]){
  block(6,x,z,7.34,w,14.68,d,white);
  block(6,x,z,14.99,w+.6,.62,d+.6,0x888887);
  for(let i=x-w/2+8;i<Math.min(x+w/2-5,364);i+=15)block(6,i,z+5,15.84,5,1.38,5,0xbcd1d2);
 }
 rod(6,[90,205,0],[90,205,36],26,white,26,true);
 for(let j=0;j<24;j++){
  const p=(n,r,h)=>[90+r*Math.cos(n*Math.PI/12),205+r*Math.sin(n*Math.PI/12),h];
  rod(6,p(j,13,36),p(j+.5,13,41),.93,terracotta);
  rod(6,p(j+.5,13,41),p(j+1,13,36),.93,terracotta);
  face(6,terracotta,p(j,14.3,41),p(j+1,14.3,41),[90,205,51.2]);
 }
 for(const x of [146,165,184])for(const z of [112,131,150]){
  if(x===165&&z===131)continue;
  rod(6,[x,z,0],[x,z,11],.52,dark);
  const rim=[[-7,-7],[7,-7],[7,7],[-7,7]];
  for(let i=0;i<4;i++)face(6,white,[x,z,12],[x+rim[i][0],z+rim[i][1],9.5],[x+rim[(i+1)%4][0],z+rim[(i+1)%4][1],9.5]);
  block(6,x,z,2,6,4,6,stone);
 }
 // Deck passages interrupted by planted pockets on the courtyard side.
 for(let k=0;k<3;k++){
  const x=8+k*8.6;
  for(let j=0;j<32;j++){
   const u=x+j*.158;
   member(6,[u,2.42,.016],[u-1.6,-6.5,.016],.149,.065,0xb98e69);
  }
  for(let n=0;n<4;n++){
   const u=x+.51+n*1.04;
   tube(6,[u,.91,.056],[u,.91,.4],.41,dark);
   tube(6,[u,.91,.4],[u,.91,.47],.47,0xcd9b66);
  }
 }
 for(const [x,z,w] of [[220,137,28],[255,116,26],[293,98,22]]){
  face(6,0x777d66,[x-w/2,105,.16],[x+w/2,105,.16],[x+w*.43,z+14,.16],[x-w*.37,z+28,.16]);
 }
}
