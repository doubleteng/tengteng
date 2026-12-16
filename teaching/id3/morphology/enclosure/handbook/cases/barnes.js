import {spans} from '../drawing-solids.js';
import {assembly} from '../assembly.js';
import {rect} from './panel-geometry-four.js';
const ft=.3048,s=240*ft/492,h=12*ft,top=3*h;
const pt=([x,z])=>[(x-470)*s,(z-190)*s];
const ring=pts=>pts.map(pt);
export const gallery=ring(rect(244,234,478,111));
export const pavilion=ring([[200,33],[831,33],[831,265],[736,265],[736,130],[200,130]]);
const basement=ring([[199,33],[831,33],[831,265],[722,265],[722,345],[199,345]]);
const X=x=>pt([x,0])[0],Z=z=>pt([0,z])[1];
const west=X(244)-60*ft,east=X(736),near=Z(182)-22.5*ft,far=near+45*ft;
const light=[[west,near],[east,near],[east,far],[west,far]];
export const south=[
 [427,447,496,543,587,628,684,729,809,870,914,933,988,1053,1087,1130,1196,1217],
 [427,472,534,568,607,667,723,735,790,850,904,923,980,1034,1074,1112,1169,1190,1217],
 [427,463,496,553,615,675,730,776,826,862,893,970,1027,1058,1105,1144,1200,1217]
];
export const north=[
 [195,242,282,303,345,399,445,490,549,574,619,672,711,752,914,946,984,1022,1067,1102,1234],
 [195,235,272,318,359,378,432,456,490,549,585,653,687,722,762,794,833,861,900,936,969,1014,1055,1091,1143,1169,1212,1234],
 [195,226,260,302,336,345,406,462,479,556,576,632,671,706,735,759,786,809,849,877,910,948,979,1029,1064,1108,1133,1184,1234]
];
export const southWindows=[
 ...[[496,516],[628,655],[684,711],[746,774],[809,835],[870,897],[933,961],[989,1015],[1130,1150]].map(([x,u])=>[x,u,.12,5.02]),
 ...[[628,655],[683,711],[931,961],[988,1017]].map(([x,u])=>[x,u,7.32,9.03])
];
function buildFromPlans({g,v,C,S,M,D,V,R,F,P,H,E,U,Q,G,B,div,pairs,ribs,wall}){
 const salon=ring([[424,290],[433,281],[536,281],[545,291],[545,326],[535,338],[434,338],[424,328]]),garden=ring(rect(615,250,38,76));
 const shafts=[[250,250,14,78],[702,250,14,78],[436,244,16,29]].map(q=>ring(rect(...q))),northCuts=[[322,49,21,64],[346,49,31,64],[563,78,21,19],[662,39,27,72]].map(q=>ring(rect(...q)));
 const low=9.44,high=low+25*ft,roof=low-.25+27*ft;
 const inside=(r)=>r.map(([x,z],j)=>{
  const p=r[(j+r.length-1)%r.length],q=r[(j+1)%r.length];
  return [x-.49*Math.sign(q[1]-p[1]),z+.49*Math.sign(q[0]-p[0])];
 });
 const gal=inside(gallery),pav=inside(pavilion);
 const post=(x,z,y,w,n,c)=>{
  U([x,z],-4.4,y,c,w,w,n);
  P('Base pad',R(x-.55,x+.55,z-.55,z+.55),-4.4,.65,C);
 };
 // One swept wide flange per beam, so the voids either side of the web
 // survive sectioning and the beam remains a single selectable member.
 function steel(name,a,b,y,w,h,tw=.011,tf=.018){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),r=w/2,t=tw/2,H=h/2;
  const profile=[[-r,-H],[r,-H],[r,tf-H],[t,tf-H],[t,H-tf],[r,H-tf],[r,H],[-r,H],[-r,H-tf],[-t,H-tf],[-t,tf-H],[-r,tf-H]];
  g.plate(name,profile.map(([x,v])=>[a[0]+x*dz/len,y+v,a[1]-x*dx/len]),[dx,0,dz],S);
 }
 if(!v){
  P('Lower floor',basement,-4.4,.36);wall(basement,-4.4,-.36,C,.28);
  P('Ground slab',basement,0,.36);
  // The two concrete plates share their boundary at the east wing.
  const seam=X(736)+.49;
  for(const y of [4.9,top]){
   P('Pavilion slab',R(pav[0][0],seam,pav[0][1],pav[5][1]),y,.36,C,y===top?[]:northCuts);
   P('East voided slab',R(seam,pav[1][0],pav[0][1],pav[2][1]),y,.6096,C);
   F(pav,(a,b,j,len)=>{
    const dz=(b[1]-a[1])/len,dx=(b[0]-a[0])/len;
    H('Concrete perimeter beam',[a[0]-.18*dz,a[1]+.18*dx],[b[0]-.18*dz,b[1]+.18*dx],y-.71,C,.36,.72);
   });
  }
  for(const q of northCuts)F(q,(a,b,i)=>{if(i!==1)Q(a,b,-4.4,top-.36,C,.22,'Core wall')});
  for(const x of [205,259,294,354,408,459,510,561,612,662,731])
   for(const z of [38,125])post(X(x),Z(z),top-.36,.47,'Pavilion column',C);
  for(const z of [38,125,150,194,239,260])for(const x of [741,826])if(!(x===741&&[125,239].includes(z)))
   post(X(x),Z(z),top-.6096,.47,'East column',C);
  // Bearing lines are recessed behind the cavity. Beams stop at headers.
  const gx=[249,267,350,418,453,530,615,696,717];
  for(const x of gx)for(const z of [239,340])if(x!==249||z!==239)post(X(x),Z(z),top-.18,.25,'Gallery column',S);
  for(const y of [4.72,top]){
   const cuts=y===top?[garden]:[salon,garden,...shafts];
   P('Gallery deck',gal,y,.18,C,cuts);
   for(const z of [239,340])H('Gallery edge girder',pt([249,z]),pt([717,z]),y-.49,S,.50,.62);
   for(const hole of cuts)E('Opening header',hole,y-.42,S,.20,.48);
   const beams=gx.flatMap((x,i)=>i?div(gx[i-1],x,Math.ceil((x-gx[i-1])*s/3.5)).slice(1):[x]);
   for(const xx of beams.map(X))for(const [a,b] of spans([ring(rect(249,239,468,101)),...cuts],0,xx))
    steel('Gallery beam',a,b,y-.40,.18,.44);
  }
  // B-B cuts the light wells. Their slopes do not specify steel web axes.
  // Illustrative triangulation, with every other cross beam over a node.
  const lines=[...div(west+.16,X(244),6),...div(X(244),east-.28,24).slice(1)];
  const nodes=lines.filter((_,i)=>i%2===0);
  for(const z of [near+.31,far-.31]){
   for(const [y,n] of [[low,'Bottom chord'],[high,'Top chord']])H(n,[west,z],[east,z],y,S,.38,.46);
   pairs(nodes,(a,b,i)=>B('Truss web',[i%2?b:a,z],[i%2?a:b,z],low+.14,high-.14,S,.25,.27));
   for(const xx of nodes)U([xx,z],low+.23,high-.23,S,.3,.31,'Truss vertical');
   for(const xx of [X(244),east-.28]){
    const t=z<Z(182)?Z(125):Z(239);
    const st=xx===X(244)?X(249):X(741);
    if(st===X(741))U([st,t],low-.23,top-.6096,C,.47,.47,'East extension');
    if(st===X(249)&&t===Z(239))U([st,t],low-.23,top-.18,S,.25,.25,'Gallery extension');
    post(st,t,low-.72,.5,'Court pier',C);
    H('Truss bearing arm',[st,t],[xx,z],low-.475,C,.54,.49);
   }
   const dir=z<Z(182)?1:-1;
   for(const [offset,w,h,tw,tf] of [[.48,.165,.310,.0058,.0097],[1.98,.203,.303,.0075,.0131]])
    steel('West projection beam',[west,z+dir*offset],[X(244),z+dir*offset],high-.205-h/2,w,h,tw,tf);
   for(const xx of lines.filter(v=>v<=X(244)))
    H('West beam seat',[xx,z+dir*.38],[xx,z+dir*2.08],high-.1925,S,.12,.025);
   pairs(div(west,X(244),4),(a,b)=>{
    // Square-cut ends at the inner face of each W12 web.
    const inner=z+dir*(1.98-.0075/2),outer=z+dir*(.48+.0058/2);
    for(const [m,n] of [[outer,inner],[inner,outer]]){
     const y=high-.36+(m===outer?.045:-.045);
     g.plate('Plan brace',[[a+.08,y-.04,m],[a+.34,y-.04,m],[b-.08,y-.04,n],[b-.34,y-.04,n]],[0,.08,0],S);
    }
   });
  }
  for(const xx of lines)H('Roof cross beam',[xx,near+.12],[xx,far-.12],high+.025,S,.24,.41);
  for(const xx of [west+.45,X(350),east-.45])
   H('Light well sill',[xx,near+.31],[xx,far-.31],low-.16,S,.18,.14);
  P('Light box deck',light,roof,roof-high-.23,S);
  for(const y of [low-.17,high+.14])E('Glass perimeter rail',light,y,S,.26,.14);
  return;
 }
 for(const r of [gal,pav])P('Roof covering',r,top+.12,.12,r===gal?M:'#859074',r===gal?[garden]:[]);
 F(light,(a,b,i,len)=>G(a,b,low-.10,high+.07,Math.round(len/1.76),'#e6ecea','#b7bebb','Translucent glass',[(low+high)/2],.052,.042,.12));
 P('Canopy membrane',light,roof+.04,.04,M);
 // Plan 01 locates the terrace doors at the inner end of the terrace.
 G([X(350),Z(130)+.108],[X(350),Z(234)-.108],0,low-.345,9,V,'#866a55','Court end',[3,7.2]);
 F(ring(rect(616.5,251.5,35,73)),(a,b,i,len)=>{
  if(i%2){a=[a[0],a[1]+(i===1?.09:-.09)];b=[b[0],b[1]+(i===1?-.09:.09)];}
  G(a,b,0,top,Math.ceil(len/1.45),V,'#876846','Gallery garden',[4.54,8.4]);
  for(const y of [4.54,top-.08])
   Q(a,b,y-.04,y+.04,S,.17,'Garden frame angle',.06);
 });
 P('Terrace soffit',R(west,X(350),near,far),low-.23,.085,'#ded9ca');
 // Two tapered daylight wells, read in longitudinal section B-B.
 for(const [u,v] of [[west+.45,X(350)],[X(350),east-.45]]){
  const run=Math.min(12,(v-u)*.34);
  for(const [x,t] of [[u,u+run],[v,v-run]])
   g.plate('Light well lining',[[x,low-.23,near+.64],[x,low-.23,far-.64],[t,high-.74,far-.64],[t,high-.74,near+.64]],[0,.08,0],'#eee9dd');
 }
}
const record={
 "title": "The Barnes Foundation",
 "architect": "Tod Williams Billie Tsien Architects",
 "system": "Limestone super-panels and stainless-steel reveals",
 "sources": [
  {"label":"TWBTA · terrace, stone returns and pavilion window","url":"https://twbta.com/work/cultural/the-barnes-foundation/"},
  {"label":"ArchDaily · floor plans, elevations and light court sections","url":"https://www.archdaily.com/238238/the-barnes-foundation-building-tod-williams-billie-tsien"},
  {
   "label": "Museum design narrative · fabrication sizes, weight and reveals",
   "url": "https://s3.amazonaws.com/barnes-images-p-e1c3c83bd163b8df/assets/R3-Design-Narrative-REV.pdf#page=5"
  },
  {
   "label": "Severud · primary structure, court slabs and steel trusses",
   "url": "https://www.severud.com/cultural/the-barnes-foundation-relocation-and-expansion/"
  },
  {
   "label": "PICCO · custom stone anchors and structural struts",
   "url": "https://www.piccoengineering.com/stone/barnes-foundation"
  },
  {
   "label": "Lowe / Robbins · independent wall-section study, p. 3",
   "url": "https://www.marybethrobbins.com/uploads/1/0/9/2/109214257/lowe_robbins_barnesfoundation.pdf#page=3"
  },
  {
   "label": "Floor plans, east-west section and both long elevations",
   "url": "https://drive.google.com/drive/folders/1FHa2YroXgxT658ofDQ4NXjghhKFwo2gi"
  },
  {
   "label": "Penn State project study · composite framing and 24 in east-wing slabs",
   "url": "https://www.engr.psu.edu/ae/thesis/portfolios/2015/jmb6168/buildstat.html"
  },
  {
   "label": "Construction Today · D.M. Sabia on stainless channels, tubes and bolts",
   "url": "https://gbca.com/wp-content/uploads/2018/10/Construction-Today-Winter-2012.pdf#page=14"
  }
 ]
};
export default {...record,barnes:true,build(g,v){buildFromPlans(assembly(g,v))}};
