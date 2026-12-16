// Coordinates are registered to the principal floor sheet. X and Z follow the drawing.
import * as T from '../../lib/three.module.min.js';
import {mergeGeometries} from '../../lib/utils/BufferGeometryUtils.js';
const timber=0xb97d4e,steel=0x43595b,cream=0xf3eedf,light=0xcbd2ca;
const V=(...p)=>new T.Vector3(...p);
export function shape([outline,...holes],scale=1){
 const ring=a=>Array.from({length:a.length/2},(_,i)=>new T.Vector2(a[2*i]*scale,-a[2*i+1]*scale));
 const s=new T.Shape(ring(outline));
 s.holes=holes.map(a=>new T.Path(ring(a)));
 return s;
}
export function solid(parts,y,h,scale=1){
 const g=new T.ExtrudeGeometry(parts.map(p=>shape(p,scale)),{depth:h,bevelEnabled:false});
 return g.rotateX(-Math.PI/2).translate(0,y,0);
}
export function batch(group){
 const bins=new Map();
 function push(g,c){
  if(!bins.has(c))bins.set(c,[]);
  bins.get(c).push(g.index?g.toNonIndexed():g);
 }
 function bar(a,b,r=.55,c=steel,d=r){
  const start=V(...a),end=V(...b),v=end.clone().sub(start);
  if(v.length()<.001)return;
  const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize());
  push(new T.BoxGeometry(r,v.length(),d).applyQuaternion(q).translate(...start.lerp(end,.5).toArray()),c);
 }
 function panel(points,c){
  const g=new T.BufferGeometry(),p=[];
  for(let i=2;i<points.length;i++)p.push(...points[0],...points[i-1],...points[i]);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));
  g.computeVertexNormals();push(g,c);
 }
 function finish(){
  for(const [color,items] of bins){
   const mesh=new T.Mesh(mergeGeometries(items),new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.86}));
   group.add(mesh);items.forEach(g=>g.dispose());
  }
 }
 return {bar,push,panel,finish};
}
export function frame(c,group,top){
 const {bar,push,panel,finish}=batch(group),kind=c.roof;
 const post=(x,z,h=top,r=.8,color=steel,y=0)=>bar([x,y,z],[x,h,z],r,color);
 const deck=(p,y=top,h=.8,col=light)=>push(solid([[p]],y,h),col);
 const slope=(a,b,h=top,col=cream)=>{
  const [x,z,u,v]=a,[r,s,t,w]=b;
  panel([[x,h,z],[u,h,v],[t,h+3,w],[r,h+3,s]],col);
 };
 function gable(x,z,u,v,h,rise,col){
  const m=(x+u)/2;
  for(const a of [x,u]){
   panel([[a,h,z],[a,h,v],[m,h+rise,v],[m,h+rise,z]],col);
   bar([a,h,z],[a,h,v],.45);
  }
  bar([m,h+rise,z],[m,h+rise,v],.4);
 }
 const last=c.levels.at(-1);
 if(kind==='pv'){
  const pt=(x,y,z)=>[58+x+.03*z,y,37+z-.032*x];
  for(let i=0;i<=6;i++){
   const x=12+i*16.7;
   for(const z of [14,84])bar(pt(x,0,z),pt(x,top,z),1.05);
   bar(pt(x,top,0),pt(x,top,99),.85);
   for(let j=0;j<8;j++){
    const z=j*12.35;
    for(const k of [0,12.35])bar(pt(x,top,z+k),pt(x,top+5,z+6.175),.42);
    bar(pt(x,top+5,z+6.175),pt(x,top+9,z+6.175),.4);
   }
  }
  for(let j=0;j<8;j++){
   const z=j*12.35;
   bar(pt(0,top+6,z),pt(124,top+6,z),.7);
   for(let k=0;k<36;k++)for(let n=0;n<4;n++){
    const p=(a,b)=>pt((k+a)*124/36,top+6+3*(n+b)/4,z+(n+b)*12.35/4);
    panel([p(.02,.02),p(.98,.02),p(.98,.97),p(.02,.97)],(k+n)%3?0x48606e:0x5e7680);
   }
  }
  for(let i=0;i<4;i++){
   const [a,b]=[[[0,0],[124,0]],[[124,0],[124,99]],[[124,99],[0,99]],[[0,99],[0,0]]][i];
   for(let j=0;j<19;j++){
    const h=top-.5+j*.51;
    bar(pt(a[0],h,a[1]),pt(b[0],h,b[1]),.32,0x995f45);
   }
  }
 }else if(kind==='orchid'){
  const centers=[[52.7,38],[74.7,38],[139.5,25.6],[128.7,56.7],[96.3,62.95],[63.9,69.2],[117.9,87.9],[85.5,94.1],[53.1,100.4],[139.5,112.8],[74.7,125.3]];
  const hex=(x,y,z,r,i)=>[x+r*Math.cos(i*Math.PI/3),y,z+r*Math.sin(i*Math.PI/3)];
  const cells=new Set();
  for(const [x,z] of centers){
   for(let i=0;i<6;i++){
    const a=hex(x,0,z,2.9,i),b=hex(x,top,z,3.9,i);
    bar(a,b,.75);bar(a,hex(x,top,z,3.9,i+1),.35);
    for(let t=1;t<7;t++)bar(hex(x,top*t/7,z,2.9+t/7,i),hex(x,top*t/7,z,2.9+t/7,i+1),.28,timber);
   }
   for(let j=0;j<7;j++){
    const [u,,v]=j===6?[x,0,z]:hex(x,0,z,7.2*Math.sqrt(3),j+.5);
    if([...cells].some(p=>Math.hypot(u-p[0],v-p[1])<4))continue;
    cells.add([u,v]);
    for(let i=0;i<6;i++){
     const p=(k,r,h=top)=>hex(u,h,v,r,k);
     const inner=j===6?3.9:.1;
     panel([p(i,inner),p(i+1,inner),p(i+1,7.2),p(i,7.2)],(j+i)%2?0xcc9c63:0xd7b784);
     bar(p(i,7.2),p(i+1,7.2),.5);
     bar(p(i,7.2,top-2),p(i+1,7.2,top-2),.36);
     for(let n=0;n<4;n++){
      const a=V(...p(i,7.2)).lerp(V(...p(i+1,7.2)),n/4);
      const b=a.clone().lerp(V(...p(i+1,7.2)),.5/(4-n));b.y-=2;
      bar(a.toArray(),b.toArray(),.21);
     }
    }
   }
  }
 }else if(kind==='kait'){
  const profile=[16,18,186,13,176,64,168,118,107,111,16,106];
  const holes=c.cuts.map(([x,z,w,h])=>{
   x=16+(x-52.7)*1.64+(z-14)*.07;z=18+(z-14.5)*1.52;w*=1.64;h*=1.52;
   return [x,z,x+w,z,x+w,z+h,x,z+h];
  });
  const g=solid([[profile,...holes]],top,.35);
  const a=g.attributes.position;
  for(let j=0;j<a.count;j++){
   const x=a.getX(j),z=a.getZ(j);
   a.setY(j,a.getY(j)-5.3*Math.max(0,1-((x-99)/88)**2)*Math.max(0,1-((z-63)/52)**2));
  }
  g.computeVertexNormals();push(g,cream);
  for(let j=0;j<profile.length;j+=2){
   const a=V(profile[j],0,profile[j+1]),b=V(profile[(j+2)%12],0,profile[(j+3)%12]);
   const door=({0:.8,4:.66,10:.23})[j];
   for(const [u,v] of door?[[0,door-.045],[door+.045,1]]:[[0,1]]){
    const p=a.clone().lerp(b,u),q=a.clone().lerp(b,v);
    const m=p.clone().lerp(q,.5);
    push(new T.BoxGeometry(p.distanceTo(q),top,1.1).rotateY(-Math.atan2(q.z-p.z,q.x-p.x)).translate(m.x,top/2,m.z),light);
   }
  }
 }else if(kind==='lattice'){
  const pt=(u,v,h=top)=>[74+u*69+v*28,h,67-u*37+v*45];
  panel([pt(0,0),pt(1,0),pt(1,1),pt(0,1)],0xe2d7c6);
  for(let i=0;i<=16;i++){
   bar(pt(i/16,0),pt(i/16,1),.6,timber);
   for(let j=0;j<10&&i<16;j++){
    for(const k of [0,1])bar(pt(i/16,(j+k)/10,top+.4),pt((i+1)/16,(j+1-k)/10,top+.4),.28,steel);
   }
   if(i%4===0)for(const v of [0,1])bar(pt(i/16,v,0),pt(i/16,v),.9);
  }
  last.parts.forEach(p=>deck(p[0]));
 }else if(kind==='bays'){
  for(let i=0;i<4;i++){
   const x=24+14*i;
   gable(x,37,x+14,68,22,3,cream);
   for(const z of [37,68])for(const k of [0,14])post(x+k,z,22,.6);
  }
  for(const [x,z,u,v] of [[20,19,91,32],[134,19,177,97],[22,99,176,115],[40,89,112,99],[86,79,133,99]]){
   const count=Math.ceil((u-x)/21);
   for(let j=0;j<count;j++){
    const w=(u-x)/count;
    gable(x+j*w,z,x+(j+1)*w,v,top,6,0xd09a70);
    for(const t of [z,v])for(const k of [j,j+1])post(x+k*w,t,top,.65);
   }
  }
 }else if(kind==='court'){
  for(const x of [21,42,147,166])for(let z=36;z<=94;z+=9.5)post(x,z,top,1.05,timber);
  for(let x=42;x<=148;x+=10.5)for(const z of [36,59])post(x,z,top,.85,timber);
  for(let x=21;x<=166;x+=3.1)bar([x,top,32],[x,top,x<43||x>146?97:63],.52,timber);
  deck([18,31,169,31,169,96,145,96,145,62,44,62,44,96,18,96],top+.25,.6,0x985f42);
 }else if(kind==='ribs'){
  for(let i=0;i<27;i++){
   const z=15+i*6.65,x=z<111?60:Math.max(8,60-(z-111)*1.4),u=z<94?136:z<162?136-(z-94)*.24:120-(z-162)*1.98;
   const path=[[x,0,z],[x,top-12,z],[x+3,top-5,z],[x+11,top,z],[u-8,top,z],[u,top-6,z],[u,0,z]];
   for(let j=1;j<path.length;j++)bar(path[j-1],path[j],1.65,timber);
   for(let h=2;h<11;h+=2)bar([x,h,z],[x,h,z+5],.6,timber,1);
  }
  deck(c.levels[1].parts[0][0]);
 }else if(kind==='terrace'){
  for(let x=40;x<=160;x+=3)bar([x,top,41],[x,top,164],.58,cream);
  for(const x of [40,160])for(const z of [41,164])post(x,z,top,1.6,cream,68);
  for(const z of [41,164])bar([40,top,z],[160,top,z],2,cream);
  deck([40,41,160,41,160,60,40,60]);
 }else if(kind==='walk'){
  deck([28,39,170,39,170,90,28,90]);
  for(let i=30;i<170;i+=8)post(i,88,top,.68,timber);
 }else if(kind==='arc'){
  deck(last.parts[0][0]);
  const p=(t,h,r)=>[105-r*Math.cos(t),h,88+r*Math.sin(t)];
  for(let i=-11;i<10;i++){
   const a=i*.05,b=a+.05;
   panel([p(a,10,77),p(a,10,85),p(b,10,85),p(b,10,77)],cream);
   for(const r of [77,85])bar(p(a,0,r),p(a,10,r),.65,timber);
  }
 }else if(kind==='sweep'){
  for(let i=0;i<30;i++){
   const p=(n,z)=>[26+n*4.1,top+11*Math.sin(n*.105)*(z===30?1:-.45),z];
   panel([p(i,30),p(i,93),p(i+1,93),p(i+1,30)],light);
   bar(p(i,30),p(i,93),.6,timber);
  }
 }else if(kind==='arches'){
  for(const [x,z,w,d,angle] of [[53,37,38,72,0],[98,48,41,43,-.268]]){
   const p=(u,h,v)=>[x+u*Math.cos(angle)-v*Math.sin(angle),h,z+v*Math.cos(angle)+u*Math.sin(angle)];
   for(let side=0;side<4;side++){
    const pt=(s,h,r=h/top*3)=>[p(w*s,h,-r),p(w+r,h,d*s),p(w*s,h,d+r),p(-r,h,d*s)][side];
    const n=side%2?3:2;
    for(let i=0;i<24*n;i++){
     const a=i/(24*n),b=(i+1)/(24*n),arch=s=>pt(s,top*.86*Math.sqrt(Math.max(0,1-(2*((s*n)%1)-1)**2)));
     panel([arch(a),arch(b),pt(b,top),pt(a,top)],0xbf795b);
    }
   }
  }
  deck(last.parts[0][0]);
 }else if(kind==='ridge'||kind==='lantern'){
  for(const part of last.parts)deck(part[0]);
  if(kind==='ridge'){
   deck([61,27,162,27,162,52,61,52]);
   for(const z of [27,52]){
    panel([[61,top,z],[162,top,z],[162,top+5,39.5],[61,top+5,39.5]],0x7b8181);
    bar([61,top,z],[162,top,z],.75,cream);
   }
   deck([77,11,109,11,109,27,77,27]);
   for(const x of [61,162])panel([[x,top,27],[x,top,52],[x,top+5,39.5]],cream);
   for(let i=0;i<5;i++)bar([61,14,27+i*5],[61,top,27+(i+1)*5],.48);
  }
  else for(let x=57;x<104;x+=12)gable(x,31,x+12,63,top,5,light);
 }else if(kind==='sport'){
  for(const [x,z,u,v] of [[16,18,43,153],[101,1,123,102]])
   panel([[x,top,z],[u,top,v],[83,top+12,127],[58,top+12,10]],light);
  deck(last.parts[0][0]);
 }else if(kind==='fold'){
  for(const [p] of last.parts){
   const a=kind==='fold'&&c.id===9?[[36,29,34,46,81,36,78,54],[81,36,78,54,112,32,107,59],[86,13,81,36,148,13,148,32]]:[[75,31,75,60,116,31,116,60],[89,60,89,79,116,60,116,79]];
   for(const q of a)slope(q.slice(0,4),q.slice(4));
  }
 }else{
  for(const [p] of last.parts)deck(p);
  if(kind==='garden')for(const p of c.levels[1].parts.slice(0,2))deck(p[0],44);
  if(kind==='bridge')deck([46,133,84,127,86,156,121,176,106,202,49,170],52);
  if(kind==='shade'){
   for(const x of [98,123,149])for(const z of [66,88,114,148])post(x,z,26.2,1.2);
   for(let x=34;x<152;x+=2.5)for(let h=28;h<top;h+=3)
    bar([x,h,63],[x+1.65,h+2.35,63],.58,timber);
  }
  if(kind==='mesh')for(const z of [31,110])for(let h=23;h<top;h+=1.8)bar([52,h,z],[144,h,z],.4,steel);
  if(['screen','mesh','louver','fins'].includes(kind)){
   for(const [p] of last.parts)for(let j=0;j<p.length;j+=2){
    const a=V(p[j],0,p[j+1]),b=V(p[(j+2)%p.length],0,p[(j+3)%p.length]);
    const count=Math.ceil(a.distanceTo(b)/(kind==='screen'?1.35:2.35));
    for(let n=0;n<count;n++){
     const q=a.clone().lerp(b,n/count);post(q.x,q.z,top,.52,kind==='screen'?0xc4a05a:kind==='louver'?timber:steel,c.entry?c.levels[0].h:0);
    }
   }
  }
 }
 finish();
}
