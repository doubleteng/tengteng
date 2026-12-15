import {assembly} from '../assembly.js';
const pitch=2.38;
function schedule(name){
 const out=[];
 function r(x0,x1,y0,y1,k){out.push([x0,x1,y0,y1,k]);}
 function two(x0,x1,k1,k2,upper){const mid=(x0+x1)/2;r(x0,mid,upper,upper+1,k1);r(mid,x1,upper,upper+1,k2);}
 function horizontal(x0,x1,k1,k2,upper){r(x0,x1,upper,upper+.5,k1);r(x0,x1,upper+.5,upper+1,k2);}
 function glazed(x0,x1,y){two(x0,x1,'T','T',y);}
 if(name==='pool'){
    horizontal(0,1,'G','W',1);two(1,2,'Y','W',1);horizontal(2,3,'B','W',1);
    for(let i=3;i<10;i++)glazed(i,i+1,1);
    for(let i=0;i<3;i++)glazed(i,i+1,0);two(3,4,'R','W',0);glazed(4,5,0);glazed(5,6,0);horizontal(6,7,'W','G',0);
    for(let i=7;i<10;i++)glazed(i,i+1,0);
 }else if(name==='ramp'){
    two(0,1,'Y','W',1);glazed(1,2,1);horizontal(2,3,'W','G',1);two(3,4,'R','W',1);r(4,5,0,2,'C');
    horizontal(0,1,'W','G',0);r(1,2,0,1,'B');two(2,3,'Y','W',0);horizontal(3,4,'B','W',0);horizontal(5,6,'Y','W',0);
    for(let i=5;i<10;i++)glazed(i,i+1,1);for(let i=6;i<10;i++)glazed(i,i+1,0);
 }else if(name==='colour'){
    two(0,1,'W','W',1);r(1,1.5,1,2,'B');horizontal(1.5,2.5,'W','W',1);two(2.5,3.5,'W','Y',1);horizontal(3.5,4.5,'W','W',1);r(4.5,5,1,2,'R');
    r(0,.5,0,1,'G');horizontal(.5,1.5,'W','W',0);two(1.5,2.5,'R','W',0);horizontal(2.5,3.5,'W','W',0);two(3.5,4.5,'Y','W',0);r(4.5,5,0,1,'W');
 }else{
    r(0,.5,1,2,'Y');horizontal(.5,1.5,'W','G',1);glazed(1.5,2.5,1);glazed(2.5,3.5,1);horizontal(3.5,4.5,'B','W',1);
    r(0,.5,0,1,'B');two(.5,1.5,'W','R',0);glazed(1.5,2.5,0);glazed(2.5,3.5,0);glazed(3.5,4.5,0);
 }
 return out;
}
import {hollowJamb} from '../structural-plates.js';
// Coordinates are multiples of the 2.38 m axis pitch (2.26 m clear).
const outlines=[
 [[0,0],[3,0],[3,1.5],[10,1.5],[10,5],[6,5],[6,4.5],[5,4.5],[5,5],[4,5],[4,3.5],[3,3.5],[3,2.5],[2,2.5],[2,3.5],[1,3.5],[1,2.5],[0,2.5]],
 [[0,0],[3,0],[3,1.5],[10,1.5],[10,5],[6,5],[6,4.5],[5,4.5],[5,5],[4,5],[4,3.5],[2,3.5],[2,4.5],[1,4.5],[1,3.5],[0,3.5]]
];
const depths=[0,.5,1.5,2.5,3.5,4.5,5];
const zLines=(a,b)=>depths.filter(q=>q>=a&&q<=b);
export function bays(emit){
 outlines.forEach((r,k)=>r.forEach(([x,z],i)=>{
  const [X,Z]=r[(i+1)%r.length],along=x!==X;
  const kind=along?(X>x?'pool':'ramp'):(Z>z?'glazed':'colour');
  const edges=along?Array.from({length:Math.abs(X-x)+1},(_,j)=>Math.min(x,X)+j):zLines(Math.min(z,Z),Math.max(z,Z));
  for(let j=1;j<edges.length;j++){
   const a=edges[j-1],b=edges[j],m=(a+b)/2;
   const panels=schedule(kind).filter(([l,h,y,Y])=>a<h&&b>l&&y<k+1&&k<Y);
   const local=panels.filter(([l,h])=>m>=l&&m<h);
   const data=panels.length===2&&panels.every(([l,h])=>l>=a&&h<=b)?panels:local.length?local:[[a,b,k,k+1,'T']];
   const cut=along?'x':'z',ori=along?(X>x?-1:1):(Z>z?1:-1);
   const center=along?[a*pitch,z*pitch]:[x*pitch,a*pitch];
   emit(k,cut,ori,center,(b-a)*pitch,data,kind);
  }
 }));
}
const roofBlocks=[3.55,17.85];
function canopy({g,P,R,H,S,M,A}){
 // Alternating folds. Web plates rise above the sheet, with triangular
 // deepening toward the low bearings. The link has its own transverse frames.
 const mid=5.95,h=8.37;
 const rib=(name,a,b,ha,hb,thick=.014)=>{
  const [dx,dz]=[b[0]-a[0],b[2]-a[2]],l=Math.hypot(dx,dz);
  const move=(q,y)=>[q[0]+dz*thick/(2*l),q[1]+y,q[2]-dx*thick/(2*l)];
  g.plate(name,[move(a,0),move(b,0),move(b,hb),move(a,ha)],[-dz*thick/l,0,dx*thick/l],S);
 };
 for(const [j,x] of roofBlocks.entries()){
  const pt=(a,b)=>[x+a,h+(j?1:-1)*.8*(Math.abs(a)-Math.abs(b))/6,mid+b];
  for(const l of [-6,6])for(const r of [-6,6]){
   const a=pt(0,0),b=pt(l,0),c=pt(l,r),d=pt(0,r);
   g.plate('Welded canopy sheet',[a,b,c,d],[0,-.005,0],M);
   for(const q of [b,d]){
    const inner=q===b&&((j===0&&l>0)||(j===1&&l<0));
    const adjust=p=>inner?[p[0]-Math.sign(l)*.012,p[1]+(j?-1:1)*.0016,p[2]]:p;
    rib('Canopy edge girder',adjust(q),adjust(c),q[1]<h?1.60:.09,.12,.024);
   }
   for(const t of [.25,.5,.75])rib('Welded stiffener',pt(l*t,0),pt(l*t,r),.2,.2);
  }
  for(const t of [-6,6]){
   rib('Canopy spine',pt(0,0),pt(t,0),.42,.27,.02);
   rib('Canopy spine',pt(0,0),pt(0,t),.42,.27,.02);
  }
 }
 const link=(i,t)=>[9.55+2.3*i,h+(i?1:-1)*.8*(1-Math.abs(t)/6),mid+t];
 for(const t of [-6,0,6])rib('Link girder',link(0,t),link(1,t),.35,.35,.025);
 for(const t of [-6,6]){
  const a=link(0,0),b=link(1,0),c=link(1,t),d=link(0,t);
  for(const face of [[a,b,c],[a,c,d]])g.plate('Link sheet',face,[0,-.006,0],M);
  rib('Link seam',a,c,.18,.18);
 }
 // Seat offsets and strip orientations beyond visible plan marks are illustrative.
 const seat=(x,z,y,w,d,dx,dz,isTube=false,link=false)=>{
  const X=x+dx,Z=z+dz,top=y-.005;
  const W=Math.max(.36,w),D=Math.max(.36,d);
  P('Canopy footing',R(X-W/2-.08,X+W/2+.08,Z-D/2-.08,Z+D/2+.08),-.06,.52);
  P('Canopy base plate',R(X-W/2-.04,X+W/2+.04,Z-D/2-.04,Z+D/2+.04),-.03,.03,S);
  const end=isTube?top-.12:7.54;
  if(isTube)g.tube('Canopy column',A([X,Z],-.03),A([X,Z],end),.11,S);
  else hollowJamb(g,link?'Link wall pier':'Canopy wall pier',X,Z,-.03,end,w,d,.018,S);
  const edge=Math.abs(z-mid)>1,cap=y+.05;
  const footprint=edge?R(Math.min(X-W/2,x-.08),Math.max(X+W/2,x+.08),z<mid?Z-D/2:z,z<mid?z:Z+D/2):
   R(x<0?X-W/2:x,x<0?x:X+W/2,Z-D/2,Z+D/2);
  P('Canopy seat',footprint,cap,cap-end,S);
 };
 seat(-2.45,mid,7.57,.42,2.26,-.275,0);
 seat(23.85,mid,9.17,.22,.22,.30,0,true);
 for(const s of [-1,1]){
  const z=mid+s*6;
  seat(3.55,z,9.17,.22,.22,0,s*.32,true);
  seat(17.85,z,7.57,2.26,.42,0,s*.36);
  seat(9.55,z,8.37,.42,2.26,-.4,s*1.3,false,true);
 }
 seat(11.85,-.05,8.37,.42,2.26,.28,-1.3,false,true);
}
function buildFromPlans(ctx){
 const {g,v,C,S,M,A,R,P,B,H,wall,stair,roof}=ctx;
 const basement=[[64,68],[355,68],[355,104],[438,104],[438,240],[269,240],[269,357],[230,357],[230,240],[146,240],[146,202],[64,202]].map(([x,z])=>[(x-82)*23.8/359,(z-68)*23.8/359]);
 const rings=outlines.map(r=>r.map(([x,z])=>[x*pitch,z*pitch]));
 const hole=R(7*pitch+.06,8*pitch-.06,2.5*pitch+.06,3.5*pitch-.06);
 if(!v){
  canopy(ctx);
  P('Basement',basement,-2.68,.22);wall(basement,-2.68,-.26);
  P('Ground deck',rings[0],-.06,.20,C,[hole]);
  // An overhanging corner and its post bases are carried by the basement lid.
  P('Basement lid',basement,-.06,.20,C,[hole]);
  P('Corner bearing ledge',R(2.21,2.53,8.12,10.89),-.06,.20,C);
  P('Ramp strip footing',R(9.4,11.82,19.68,20.22),0,.48,C);
  for(const y of [0,pitch,2*pitch])stair(hole[0][0],hole[1][0],hole[0][1],hole[2][1],y?y-pitch:-2.68,y,C,.38);
  const x=9.52,X=11.70,m=(x+X)/2,l=12.22,r=19.95;
  P('Terrace threshold',R(m,X,11.96,l),4.76,.16);
  P('Ramp landing',R(x,X,r,r+.84),pitch,.16);
  for(let [u,t,y] of [[x,m,0],[m,X,4.76]]){
   roof('Access ramp',[u,y,l],[t,y,l],[u,pitch,r],[t,pitch,r],.16,C);
   B('Ramp edge',[y?t:u,l],[y?t:u,r],y+.42,pitch+.42,C,.115,1.05);
  }
  ctx.Q([x,r],[X,r],0,pitch-.16,C,.2,'Landing support');
 }
 const points=new Set(),edges=new Set();
 const key=(x,z)=>x+','+z;
 function member(x,z,X,Z){
  points.add(key(x,z));points.add(key(X,Z));edges.add([x,z,X,Z].join(','));
 }
 for(let x=0;x<10;x++)for(let i=1;i<depths.length;i++){
  const a=depths[i-1],b=depths[i];
  if(x>=3&&b<=1.5||x<4&&a>=3.5&&!(x===1&&b===4.5)||a===4.5&&x===5)continue;
  member(x,a,x+1,a);member(x,b,x+1,b);member(x,a,x,b);member(x+1,a,x+1,b);
  if(x===7&&a===2.5)continue;
  for(const k of [1,2]){
   if(k===1&&x<2&&a>=.5&&b<=2.5)continue;
   const y=k*pitch,l=x*pitch+.061,r=(x+1)*pitch-.061,t=a*pitch+.061,u=b*pitch-.061;
   if(v){if(k===2)P('Terrace surface',R(l,r,t,u),y+.106,.034,M);continue;}
   P(k===1?'Gallery cassette':'Terrace cassette',R(l,r,t,u),y+.072,.012,'#cecfc9');
   for(const [L,U] of [[l-.055,l+.023],[r-.023,r+.055]])
    P('Cassette bearing angle',R(L,U,t,u),y+.06,.012,S);
   for(let j=1;j<4;j++)H('Cassette rib',[l+.035,t+(u-t)*j/4],[r-.035,t+(u-t)*j/4],y+.016,'#d2d2ca',.009,.088);
  }
 }
 if(v)return;
 // Four L sections around a 6 mm gap. Each L is one closed profile.
 function cruciform(name,at,length){
  for(const s of [-1,1])for(const t of [-1,1]){
   const profile=[[3,3],[60,3],[60,6],[6,6],[6,60],[3,60]];
   const a=at(0,0,0),b=at(length,0,0);
   g.plate(name,profile.map(([u,w])=>at(0,u*s/1000,w*t/1000)),b.map((v,i)=>v-a[i]),S);
  }
 }
 for(const p of points){
  const [i,j]=p.split(',').map(Number),x=i*pitch,z=j*pitch;
  for(const k of [0,1,2]){
   const y=k*pitch;
   if(k===1&&i===1&&j===1.5)continue;
   g.box('Bolted frame node',[x,y,z],[.12,.12,.12],S);
   if(k===2)continue;
   if(i===1&&j===1.5)continue;
   cruciform('Module upright',(l,a,b)=>[x+a,y+.06+l,z+b],pitch-.12);
   for(const h of [.105,pitch-.105])for(const s of [-1,1]){
    g.tube('Frame through bolt',[x-.014,y+h,z+s*.032],[x+.014,y+h,z+s*.032],.005,S);
    g.tube('Frame through bolt',[x+s*.032,y+h,-.014+z],[x+s*.032,y+h,z+.014],.005,S);
   }
  }
 }
 // Diagonal bracing occurs in selected cubes. Exact bays are indicative.
 for(const [x,z,k,turn] of [[1,0,1,false],[0,.5,0,true],[7,5,0,false]]){
  const off=z===5?-.12:.12;
  const pos=(t,h)=>turn?[x*pitch+off,h,z*pitch+t]:[x*pitch+t,h,z*pitch+off];
  for(const t of [0,1]){
   const dir=t?-1:1;
   const [X,Y,Z]=pos(t*pitch+dir*.014,(k+t)*pitch+dir*.184);
   g.box('Brace gusset',[X-(turn?off*.34:0),Y,Z-(turn?0:off*.34)],turn?[.112,.092,.016]:[.016,.092,.112],S);
  }
  g.beam('Module diagonal',pos(.028,k*pitch+.184),pos(pitch-.028,(k+1)*pitch-.184),.012,.036,S);
 }
 for(const e of edges){
  const [i,j,I,J]=e.split(',').map(Number);
  for(const k of [0,1,2]){
   if(k===1&&((i===1&&I===1&&j>=.5&&J<=2.5)||(j===1.5&&J===1.5&&I<=2)))continue;
   const x=i*pitch,z=j*pitch,y=k*pitch;
   cruciform('Module rail',(l,a,b)=>i===I?[x+b,y+a,z+.06+l]:[x+.06+l,y+a,z+b],(I-i+J-j)*pitch-.12);
  }
 }
}
const record={
 "title": "Pavillon Le Corbusier",
 "architect": "Le Corbusier",
 "system": "Bolted modular steel frame with enamelled and glazed infill",
 "sources": [
  {
   "label": "City of Zürich · conservation survey, steel assembly and grid, p. 16",
   "url": "https://www.stadt-zuerich.ch/content/dam/stzh/kultur/Deutsch/Ausschreibung%20Le%20Corbusier/Pavillon%20Le%20Corbusier%20ZH_Bauprojektdokumentation_170323.pdf#page=16"
  },
  {
   "label": "City of Zürich · enamel-panel and insulated-glass build-ups, p. 15",
   "url": "https://www.stadt-zuerich.ch/content/dam/stzh/kultur/Deutsch/Ausschreibung%20Le%20Corbusier/Pavillon%20Le%20Corbusier%20ZH_Bauprojektdokumentation_170323.pdf#page=15"
  },
  {
   "label": "City of Zürich · four façade surveys, pp. 54–57",
   "url": "https://www.stadt-zuerich.ch/content/dam/stzh/kultur/Deutsch/Ausschreibung%20Le%20Corbusier/Pavillon%20Le%20Corbusier%20ZH_Bauprojektdokumentation_170323.pdf#page=54"
  },
  {
   "label": "Course drawings and photographs · entrance plan and two panel intersections",
   "url": "https://drive.google.com/drive/folders/1LZboPeHIq5C4v2Fwgxkw7Gvzl_E9GOb1"
  },
  {
   "label": "City of Zürich · completed conservation work",
   "url": "https://www.stadt-zuerich.ch/de/planen-und-bauen/portfolio/bauten-anlagen/kulturbauten/pavillon-le-corbusier.html"
  },
  {
   "label": "Four coloured elevations and floor plans · course drawing",
   "url": "https://drive.google.com/file/d/1QetZQm09jq5GJAja4Qmk8ub1EFt550Ui/view"
  },
  {
   "label": "TEC21 · canopy steel, roof link and intermediate steel cassette floor",
   "url": "https://www.espazium.ch/de/aktuelles/schirm-und-skelett"
  }
 ]
};
export default {...record,pavillon:true,build(g,v){buildFromPlans(assembly(g,v),0)}};
