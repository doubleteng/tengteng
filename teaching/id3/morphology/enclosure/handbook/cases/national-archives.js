import {drive,elevation,horizontal,rectangle} from './five-wall.js';
const concrete='#b2aea4', trim='#a44e4a', alu='#bec5c4', glass='#7b9d9e';
const scale=96/465;
const plan=([x,z])=>[(x-277)*scale,(z-304)*scale];
const archive=[[408,304],[626,304],[626,769],[408,769]].map(plan);
export const archiveFloors=[0,5.15,9.8,17.95];
export const archiveSection='https://www.archdaily.com/873763/national-archives-preservation-facility-may-plus-russell-architects/594346b6b22e3833af000084-national-archives-preservation-facility-may-plus-russell-architects-section';
const admin=[[277,286],[328,286],[328,277],[382,277],[382,857],[277,857]].map(plan);
const east=plan([626,304])[0], west=plan([408,304])[0], south=96;
export const eastMap=['14666617066862666660626665266566','17266826178176656660666606617178','60178601766166633021786626856605'];
const northMap=['161661666161166','666056516626676','660662666266666'];
// Digitised vertical support symbols in the published ground-floor plan.
const columnRows=[
 [325,[424,472,521,569,618]],[370,[424,472,521,569,618]],[416,[424,472,521,569,618]],
 [461,[424,472,521,569,618]],[507,[424,472,521,569,618]],[552,[424,472,521,569,618]],
 [597,[424,472,521,569,618]],[643,[424,472,521,569,618]],[688,[424,472,521,569,618]],[733,[424,472,521,569,618]]
];
function spinePieces(u0,u1,y0,y1,emit){
 const openings=[[139,158,0],[249,265,0],[389,414,0],[462,484,0],[539,555,0],[702,724,0],
  [388,412,5.15],[614,639,5.15],[306,331,9.8],[396,421,9.8]];
 const doors=openings.map(([a,b,y])=>[(a-50)*96/750,(b-50)*96/750,y,y+2.55]).filter(([a,b,c,d])=>b>u0&&a<u1&&d>y0&&c<y1);
 const xs=[...new Set([u0,u1,...doors.flatMap(([l,r])=>[Math.max(u0,l),Math.min(u1,r)])])].sort((l,r)=>l-r);
 for(let i=0;i<xs.length-1;i++){
  const [l,r]=xs.slice(i,i+2),active=doors.filter(d=>d[0]<(l+r)/2&&d[1]>(l+r)/2);
  const ys=[...new Set([y0,y1,...active.flatMap(d=>[Math.max(y0,d[2]),Math.min(y1,d[3])])])].sort((a,b)=>a-b);
  for(let j=0;j<ys.length-1;j++){const [b,t]=ys.slice(j,j+2);if(!active.some(d=>d[2]<(b+t)/2&&d[3]>(b+t)/2))emit(l,r,b,t);}
 }
}
function framing(g){
 for(const y of archiveFloors){
  const outline=archive;
  horizontal(g,'Archive repository floor outline',outline.map(([x,z])=>[Math.min(x,east-.17),z]),y,.21,'#a4a5a1');
 }
 for(const [py,cols] of columnRows)for(const px of cols){
  const [x,z]=plan([px,py]);for(let i=1;i<archiveFloors.length;i++){
   const base=archiveFloors[i-1]+.21,soffit=archiveFloors[i];
   g.box('Stack-wing support on the plan',[x,(base+soffit)/2,z],[.42,soffit-base,.42],'#8f928d');
  }
 }
 for(const y of [0,5.0,10.0])horizontal(g,'Preservation and office wing · plate',admin,y,.16,'#aeb3af');
 // Dark marks in the administration wing on the large ground plan.
 const offices=[[416,[279,335,381]],[469,[335,381]],[499,[279,335]],[552,[279,335,381]],
   ...[595,638,680,723,766,808,851].map(y=>[y,[279,335,381]])];
 for(const [v,marks] of offices)for(const u of marks){
   const [x,z]=plan([u,v]);
   for(const y of [0,5])g.wideFlange(y?'Office frame · assumed upper continuation':'Administration column · plan symbol, section indicative',[x,y+.16,z],[x,y+5,z],.22,.32,.011,.018,'#657680');
 }
 // The spine abuts the warehouse west interface; the adjacent service strips step.
 const a=elevation(g,plan([408,304]),plan([408,769]));
 spinePieces(0,a.length,0,17.95,(l,r,b,t)=>a.plate('Spine-side wall around gallery doors',l,b,r-l,t-b,0,.15,'#999e99'));
 const x1=plan([382,304])[0],x2=plan([408,304])[0];
 rectangle(g,'Glazed spine · ground floor',x1,x2,-.12,.04,0,96,'#aeb3b0');
 archiveRow(g,x2);
 for(const [s,u] of [[elevation(g,[east,0],[west,0]),(east-west)*.55],[elevation(g,[west,south],[east,south]),4.1]]){
  for(const y of archiveFloors.slice(0,-1))s.plate('External egress stair landing · scaled',u,y,4.1,.18,.12,1.5,'#9ea19c');
 }
}
function archiveRow(g,wall){
 // East-facing interior section through Archive Row; two distinct galleries leave a tall atrium.
 const at=x=>(x-50)*96/750,front=wall-.18,back=front-1.62;
 for(const [z0,z1,y] of [[228,530,5.15],[307,460,9.8],[616,642,5.15],[672,725,5.15]])
  rectangle(g,'Partial gallery at storage-room doors',back,front,y-.20,y,at(z0),at(z1),'#aab0a7');
 for(const [z0,z1,y0,y1] of [[168,229,0,5.15],[459,530,9.8,5.15],[530,588,5.15,0]]){
  const n=Math.ceil(Math.abs(y1-y0)/.175),run=(at(z1)-at(z0))/n;
  for(let i=0;i<n;i++){
   const y=y0+(y1-y0)*(i+1)/n;
   rectangle(g,'Archive Row gallery stair · section',back,front,y-.12,y,at(z0)+i*run,at(z0)+(i+1)*run,'#9ca59c');
  }
 }
}
export function castUnit(g,side,u,y,w,h,type,c,fin,body=true){
 // Face breaks registered to the architectural elevation. The mold drawings do not specify depth.
 const profiles=[
 [.56,.035,.11,.34,.34],[.40,.055,.38,.05,.015],[.42,.09,.38,.02,.34],
 [.55,.17,.17,.02,.02],[.39,.36,.055,.02,.34],[.60,.04,.08,.29,.08],
 [.43,.10,.028,.018,.092],[.44,.38,.035,.045,.05],[.57,.04,.09,.37,.34]
 ];
 const p=profiles[type],a=h*p[0],uu=u+.012,ww=w-.024,yy=y+.013;
 const mid=yy+a,top=yy+h-.026;
 if(body){
  // The two slopes can cross at the ledge. Split both skins, roof, base and back
  // at that station, so the tip of each triangular ledge shares one vertex.
  const vertices=[],faces=[];
  const splitConvex=indices=>{for(let i=1;i<indices.length-1;i++)faces.push([indices[0],indices[i],indices[i+1]]);};
  const leftStep=p[3]-p[1],rightStep=p[4]-p[2];
  const stations=leftStep*rightStep<0?[0,leftStep/(leftStep-rightStep),1]:[0,1];
  const sections=stations.map(t=>{
   const u=uu+ww*t,lower=p[1]+(p[2]-p[1])*t,upper=p[3]+(p[4]-p[3])*t;
   const point=(y,d)=>{vertices.push(side.point(u,y,d));return vertices.length-1;};
   const low=point(mid,lower);
   return {base:point(yy,-.13),bottom:point(yy,lower),low,
    high:Math.abs(upper-lower)<1e-10?low:point(mid,upper),
    top:point(top,upper),back:point(top,-.13)};
  });
  for(let j=0;j<sections.length-1;j++){
   const l=sections[j],r=sections[j+1];
   for(const quad of [[l.bottom,r.bottom,r.low,l.low],[l.high,r.high,r.top,l.top],
    [l.top,r.top,r.back,l.back],[l.base,l.back,r.back,r.base],
    [l.base,r.base,r.bottom,l.bottom]])splitConvex(quad);
   const ledge=[...new Set([l.low,r.low,r.high,l.high])];
   if(ledge.length>=3)splitConvex(ledge);
  }
  // Each stepped end is concave. A fan from a point within its common
  // thickness keeps both ledge corners and the original winding.
  for(const [i,u,step,reverse] of [[0,uu,leftStep,false],[sections.length-1,uu+ww,rightStep,true]]){
   const s=sections[i],loop=[...new Set([s.base,s.bottom,s.low,s.high,s.top,s.back])];
   if(reverse)loop.reverse();
   const center=vertices.length;
   vertices.push(side.point(u,mid+Math.sign(step)*h*.04,-.122));
   for(let k=0;k<loop.length;k++)faces.push([center,loop[k],loop[(k+1)%loop.length]]);
  }
  g.mesh('Monolithic precast unit with cast relief',vertices,faces,c);
 }
 if(fin){
  const right=p[2]>=p[1],x=right?uu+ww:uu;
  const max=right?p[2]:p[1];
  const ring=[side.point(x,yy+.025,.012),side.point(x,yy+a-.02,.012),side.point(x,yy+a-.02,max-.003),side.point(x,yy+.025,max-.003)];
  const e=side.point(.007,0),o=side.point(0,0);
  g.plate('Anodised trim at inside return',ring,[e[0]-o[0],0,e[2]-o[2]],fin);
 }
}
function castFace(g,side,columns,map,zone,edge){
 const w=side.length/columns;
 for(let row=0;row<3;row++)for(let col=0;col<columns;col++){
  if(edge==='east'&&row===0&&(col===15||col===16)){
   side.plate('Low service opening in archive frontage',col*w,0,w-.012,3.05,-.05,.04,'#976b42');
   side.plate('Precast panel above opening',col*w,3.08,w-.02,2.9,-.13,.19,concrete);
   continue;
  }
  const type=map?Number(map[2-row][col]):6;
  if(map)castUnit(g,side,col*w,row*6,w,6,type,zone?'#c5956b':concrete,(type===1||type===4)?(col<columns/2?'#b36536':trim):null);
  else side.plate('Precast panel · unregistered mould',col*w+.012,row*6+.012,w-.024,5.976,-.13,.19,zone?'#c5956b':concrete);
 }
}
function stair(g,side,u,w,c){
 side.plate('External escape stair · anodised mesh screen',u,0,w,12.9,.15,.03,c);
 for(const y of archiveFloors.slice(0,-1))side.plate('Landing visible behind mesh',u,y,w,.15,.18,1.4,'#92908b');
}
function building(g,zone){
 const e=elevation(g,[east,south],[east,0]),n=elevation(g,[east,0],[west,0]);
 castFace(g,e,32,eastMap,zone,'east');castFace(g,n,15,northMap,zone,'north');
 castFace(g,elevation(g,[west,south],[east,south]),15,null,zone,'south');
 horizontal(g,'Repository roof',[[west,0],[east,0],[east,south],[west,south]],17.91,.10,'#a3a7a4');
 // CCAA places terracotta on the repository side of the glazed access spine.
 const spine=elevation(g,[west,0],[west,south]);const sw=spine.length/36;
 for(let i=0;i<36;i++)for(let j=0;j<5;j++)
  spinePieces(i*sw+.014,(i+1)*sw-.014,j*3.5+.016,j*3.5+3.486,(l,r,b,t)=>spine.plate('Terracotta along the access spine',l,b,r-l,t-b,-.04,.09,['#a77b6a','#a45553','#aba29a','#ac9365','#767d75'][(i*2+j*3)%5]));
 const x1=plan([382,304])[0],x2=west;
 for(let i=0;i<18;i++)rectangle(g,'Glazed roof over circulation spine',x1,x2,16.8,16.88,3+i*5+.02,3+(i+1)*5-.02,glass);
 for(let i=0;i<admin.length;i++){
  const s=elevation(g,admin[i],admin[(i+1)%admin.length]);const bays=Math.max(1,Math.round(s.length/2.9)),w=s.length/bays;
  for(let b=0;b<bays;b++){
   s.plate('Interlocking extruded aluminium facade',b*w+.012,0,w-.024,1.1,0,.08,zone?'#8e9c9c':alu);
   for(const y of [1.1,6.0]) {
    s.plate('Office glazing',b*w+.08,y,w-.16,2.2,-.08,.04,glass);
    s.plate('Extruded aluminium spandrel',b*w+.01,y+2.2,w-.02,2.7,0,.07,zone?'#8e9c9c':alu);
   }
  }
 }
 horizontal(g,'Administration roof',admin,10.9,.12,'#aeb4b2');
 stair(g,n,n.length*.55,4.1,'#ae7095');stair(g,elevation(g,[west,south],[east,south]),4.1,4.1,'#c38250');
}
function detail(g,v) {
 const side=elevation(g,[0,0],[6,0]);
 if(v===3){
  castUnit(g,side,0,0,3,6,1,concrete,trim);castUnit(g,side,3,0,3,6,7,concrete,null);
  castUnit(g,side,0,6,3,6,6,concrete,null);castUnit(g,side,3,6,3,6,8,concrete,'#ba673b');
 }else if(v===4){
  castUnit(g,side,0,0,3,6,2,concrete,null);
  // Only the metal trim separates; concrete relief is integral with the cast unit.
  g.plate('Exploded custom anodised fin',[[3.36,.02,.02],[3.36,2.48,.02],[3.36,2.48,.37],[3.36,.02,.37]],[.008,0,0],'#b36a43');
 }else{
  castUnit(g,side,0,0,3,6,2,concrete,trim);
  rectangle(g,'Repository floor interface',-.02,3.04,-.19,.0,-1.62,-.14,'#a5a8a6');
  rectangle(g,'Repository floor at scaled gallery height',-.02,3.04,5.15,5.36,-1.62,-.14,'#a5a8a6');
 }
}
export default{
 title:'National Archives Preservation Facility',architect:'May + Russell Architects',system:'Moulded precast concrete, anodised fins and an extruded aluminium office wing',
 sources:[{label:'Ground-floor plan · storage bays, access spine and administration',url:drive('1qDIeEB7B0P2jASvVzeZRSYj1mdcYrDiL')},{label:'East elevation · three precast tiers and opening',url:drive('1Q0wZG5iHqsnY82GlesU39FJ1fqPqQLEV')},{label:'North elevation · stair, access spine and office range',url:drive('1olkb862OBxq2OLgL3eH-XyldBthmx_iM')},{label:'CCAA · precast moulds, logistics and aluminium fins',url:'https://www.ccaa.com.au/common/Uploaded%20files/Futureproof%20Website/Case%20Studies/National_Archives_Case_Study.pdf'},{label:'Sapphire Aluminium · custom trims and stair finishes',url:'https://sapphirealuminium.com.au/project/national-archives-preservation-facility/'},{label:'May + Russell · Archive Row interior section, platforms and stairs',url:archiveSection}],
 views:[
 {title:'Archive stacks and workspaces',note:'The repository floor extends under the service strip beside the storage rooms. The ground plan locates its support grid. The stepped galleries and flights follow the Archive Row section. Interior levels and upper grid continuation are scaled; framing schedules are unresolved.',source:0},
 {title:'Two wings and a glazed spine',note:'East and north elevations position the cast panel tiers. Their relief depths are proportional. The south panel field, office window spacing and interior terracotta pattern are schematic.',source:1},
 {title:'Storage, circulation and workrooms',note:'Warm precast encloses the archive on three sides. Terracotta faces the spine under a glazed roof. Extruded aluminium and larger windows distinguish the preservation offices.',source:3},
 {title:'Precast stack joints',note:'The fabricator shipped approximately 6 × 3 m units, two per truck. Three vertical tiers form the wall; nine moulds served 210 panels. This group compares neighbouring edge reliefs. Joint width and internal seals are unresolved.',source:3},
 {title:'Integral relief and applied fin',note:'The angled face is cast into the concrete. The separate anodised aluminium fin sits on an inside edge of the relief. Pulling the fin away exposes the return. Interior wall layers are unresolved.',source:4},
 {title:'Panel at repository floors',note:'The 6 m cast tier and the first elevated gallery have distinct levels. An indicative floor edge aligns with the gallery; the separate fin fixes to the raised face. Published sources do not locate the panel bearings or lateral anchors.',source:3}],
 build(g,v){if(v===0)framing(g);else if(v<3)building(g,v===2);else detail(g,v);}
};
