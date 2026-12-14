import {boundary,edge,face,floor,innerRing,rect,slabWithVoids,steel,vNote} from './panel-geometry-four.js';

const s=275*.3048/622;
const pt=([x,z])=>[(x-470)*s,(z-190)*s];
const ring=(pts)=>pts.map(pt);
const gallery=ring(rect(244,234,478,111));
const pavilion=ring([[200,33],[831,33],[831,265],[736,265],[736,130],[200,130]]);
const basement=ring([[199,33],[831,33],[831,265],[722,265],[722,345],[199,345]]);
const light=ring(rect(114,135,622,94));
const h=3.6576,top=h*3;
const stone=['#baaea0','#c3b9a6','#d0c6b5','#b8afa2','#c7baab'],metal='#646c71',concrete='#c0b9aa',glazed='#a4bec4';
function V(p,y){return [p[0],y,p[1]];}
function lightFrame(g){
 // The longitudinal web positions match the architect's section B–B.
 for(let z of [135,229]){
  const section=(x,y)=>V(pt([736-(x-176)*622/591,z]),y);
  let lower=9.4,upper=lower+7.62;
  g.beam('Light-box upper chord',section(176,upper),section(767,upper),.36,.45,steel);
  g.beam('Light-box lower chord',section(176,lower),section(767,lower),.28,.37,steel);
  for(const [a,lo,b,up] of [[184,lower,267,upper],[455,upper,535,lower],[536,lower,619,upper],[678,upper,756,lower],[536,upper,536,lower]])g.beam('Steel web · longitudinal canopy section',section(a,lo),section(b,up),.30,.32,steel);
 }
 const at=(x,z,y)=>V(pt([x,z]),y),roofY=17.18;
 for(const u of [184,267,455,536,619,678,756]){
  const x=736-(u-176)*622/591;
  g.beam('Cross tie at light-box truss panel station',at(x,135,roofY),at(x,229,roofY),.18,.305,steel);
 }
 // The engineering study identifies W12x26 perimeter beams, W12x40 inner
 // beams and cross-bracing at the non-composite cantilever. Widths and rail
 // spacing are proportional because it gives no fabrication diagram.
 const westEnd=114,root=244,braceY=roofY-.22;
 for(const [outer,inner] of [[135,145],[229,219]]){
  for(const [z,width,shape] of [[outer,.165,'W12×26'],[inner,.204,'W12×40']]){
   const large=shape==='W12×40';
   g.wideFlange(shape+' cantilever beam',at(westEnd,z,braceY),at(root,z,braceY),large?.2037:.1648,large?.3033:.3104,large?.00749:.00584,large?.01308:.00965,steel);
  }
  for(const [a,b] of [[westEnd,179],[179,root]]){
   g.beam('Cantilever cross-brace between edge and inner beam',at(a,outer,braceY),at(b,inner,braceY),.07,.08,steel);
   g.beam('Cantilever cross-brace between edge and inner beam',at(b,outer,braceY),at(a,inner,braceY),.07,.08,steel);
  }
 }
}
function frame(g){
 floor(g,'Lower-level concrete floor',basement,-4.4,.30,concrete);
 boundary(basement,e=>face(g,'Below-grade perimeter wall',e,0,e.length,-4.4,0,.24,concrete));
 // The upper-floor plan shows a double-height central salon, a gallery garden and two stairs.
 const garden=ring(rect(615,250,38,76)),stairs=[ring(rect(246,250,18,78)),ring(rect(702,250,17,78)),ring(rect(436,237,16,36))];
 const salon=ring([[424,290],[433,281],[536,281],[545,291],[545,326],[535,338],[434,338],[424,328]]);
 const inner=innerRing(pavilion,.22);
 floor(g,'Pavilion floor above lower level',inner,-.3556,.3556,concrete);
 floor(g,'Light Court · exposed cast-in-place floor above lower level',ring(rect(246,130,490,104)),-.4572,.4572,concrete);
 for(const y of [4.9,top-.12]){
  const west=ring(rect(201.7,34.7,533.9,93.6));
  const wells=[[322,49,21,64],[346,49,31,64],[563,78,21,19],[662,39,27,72]].map(r=>ring(rect(...r)));
  if(y===4.9)slabWithVoids(g,'Pavilion · level two circulation wells',west,wells,y-.23,.23,concrete);
  else floor(g,'Pavilion · western roof plate',west,y-.23,.23,concrete);
  floor(g,'East wing · 24 in voided concrete slab envelope',ring(rect(735.6,34.7,93.7,228.6)),y-.6096,.6096,concrete);
 }
 floor(g,'Gallery ground floor',gallery,-.254,.254,'#cbcbc1');
 slabWithVoids(g,'Gallery balcony floor around salon, garden and stairs',gallery,[salon,garden,...stairs],4.72,.18,'#cbcbc1');
 slabWithVoids(g,'Gallery roof around open garden',gallery,[garden],top-.47,.18,'#cbcbc1');
 boundary(gallery,e=>{for(let y of [4.65,top-.42])g.beam('Perimeter gallery steel beam',e.p(0,y),e.p(e.length,y),.19,.38,steel);});
 const lines=[244,267,350,418,453,530,615,696,722];
 for(let x of lines){
  for(let z of [236,344])g.beam('Gallery support at wall line',V(pt([x,z]),0),V(pt([x,z]),top-.29),.22,.23,steel);
  for(let y of [4.66,top-.40]){
   const stop=(y<5&&x>=424&&x<=545)?280:(x===615?249:344);
   g.beam('Gallery beam along room wall',V(pt([x,235]),y),V(pt([x,stop]),y),.19,.42,steel);
   if(stop===249)g.beam('Gallery beam beyond garden',V(pt([x,327]),y),V(pt([x,344]),y),.19,.42,steel);
  }
 }
 const columns=[[201,33],...[201,255,294,354,408,459,510,561,612,662,734].map(x=>[x,129]),[735,150],[735,194],[735,231],[735,263],[830,264],[830,35]];
 for(const p of columns)g.box('Pavilion / court-edge concrete support',V(pt([p[0],Math.max(p[1],36.6)]),top/2),[.5,top,.48],concrete);
 // B–B shows a full-depth vertical at the truss support over the court.
 for(const z of [135,229]){
  const x=736-(536-176)*622/591;
  g.beam('Light-box support at the court line',V(pt([x,z]),0),V(pt([x,z]),9.4),.27,.34,steel);
 }
 lightFrame(g);
}
// Elevation coordinates are retained so openings and changing super-panel widths stay registered.
const south=[
 [427,447,496,543,587,628,684,729,809,870,914,933,988,1053,1087,1130,1196,1217],
 [427,472,534,568,607,667,723,735,790,850,904,923,980,1034,1074,1112,1169,1190,1217],
 [427,463,496,553,615,675,730,776,826,862,893,970,1027,1058,1105,1144,1200,1217]
];
const north=[
 [195,242,282,303,345,399,445,490,549,574,619,672,711,752,914,946,984,1022,1067,1102,1234],
 [195,235,272,318,359,378,432,456,490,549,585,653,687,722,762,794,833,861,900,936,969,1014,1055,1091,1143,1169,1212,1234],
 [195,226,260,302,336,345,406,462,479,556,576,632,671,706,735,759,786,809,849,877,910,948,979,1029,1064,1108,1133,1184,1234]
];
const southWindows=[
 ...[[496,516],[628,655],[684,711],[746,774],[809,835],[870,897],[933,961],[989,1015],[1130,1150]].map(([x,u])=>[x,u,.12,5.02]),
 ...[[628,655],[683,711],[931,961],[988,1017]].map(([x,u])=>[x,u,7.32,9.03])
];
function field(g,e,idx,side,zone){
 const southFace=side==='gallery'&&idx===2,northFace=side==='pavilion'&&idx===0;
 // Draw north and south in their own elevation directions, with each elevation registered to its floor outline.
 const seq=southFace?south:northFace?north:null;
 const windows=southFace?southWindows:northFace?[[490,549,0,7.25],[754,915,0,2.43],[946,977,0,2.43],[1102,1233,0,3.66],[1184,1233,5.6,9.9]]:[];
 const min=seq?seq[0][0]:0,max=seq?seq[0].at(-1):e.length;
 const convert=x=>(x-min)/(max-min)*e.length;
 for(let row=0;row<3;row++){
  let cuts=seq?seq[row].map(convert):[0];
  if(!seq){let x=0;while(x<e.length){x+=Math.min(e.length-x,[2.9,3.8,3.1,4.6][(row+cuts.length+idx)%4]);cuts.push(x);}}
  for(let j=1;j<cuts.length;j++){
   let left=cuts[j-1],right=cuts[j],bottom=row*h,up=(row+1)*h;
   const xc=[left,right],yc=[bottom,up];
   for(const [x,u,l,r] of windows){
    for(let i of [convert(x),convert(u)])if(i>left&&i<right)xc.push(i);
    for(let i of [l,r])if(i>bottom&&i<up)yc.push(i);
   }
   xc.sort((a,b)=>a-b);yc.sort((a,b)=>a-b);
   for(let k=1;k<xc.length;k++)for(let m=1;m<yc.length;m++){
    let x=(xc[k]+xc[k-1])/2,y=(yc[m]+yc[m-1])/2;
    if(windows.some(([u,v,l,r])=>x>convert(u)&&x<convert(v)&&y>l&&y<r))continue;
    face(g,'Ramon Gray super-panel',e,xc[k-1]+.018,xc[k]-.018,yc[m-1]+.012,yc[m]-.012,.0762,zone?(side==='gallery'?'#c3a170':'#ac8973'):stone[(j+row+idx)%5]);
   }
  }
 }
 for(const [x,u,l,r] of windows)face(g,'Window or recessed opening at elevation cut',e,convert(x),convert(u),l,r,.035,zone?'#6c9ea7':glazed,-.12);
}
function envelope(g,zone){
 for(const [name,r] of [['gallery',gallery],['pavilion',pavilion]]){
  boundary(r,(e,i)=>field(g,e,i,name,zone));
  if(name==='gallery')slabWithVoids(g,'Gallery roof around open garden',r,[ring(rect(615,250,38,76))],top-.08,.12,'#aaa9a0');
  else floor(g,'Pavilion planted roof',r,top-.08,.12,'#8c927b');
 }
 boundary(light,(e,i)=>{
  let rows=2,bays=Math.round(e.length/1.76);
  for(let row=0;row<rows;row++)for(let j=0;j<bays;j++)face(g,'Translucent light-box glazing',e,e.length*j/bays+.018,e.length*(j+1)/bays-.018,8.5+row*4.86+.018,8.5+(row+1)*4.86-.018,.035,zone?'#76acba':glazed);
 });
 floor(g,'Light-box roof',light,18.24,.12,'#91999b');
 const curtain=edge(pt([244,134]),pt([244,232]));
 for(let j=0;j<7;j++)face(g,'Glazed court end wall',curtain,curtain.length*j/7,curtain.length*(j+1)/7-.022,0,8.6,.035,glazed);
}
const feet=.3048;
function superPanel(g,x,depth,sel=0){
 // Twelve-foot assemblies contain several smaller stones placed at the yard.
 for(let row=0;row<2;row++){
  const seam=((row+sel)%2?3:4)*feet;
  for(const [lo,hi] of [[0,seam],[seam,7*feet]]){
   g.box('Individual 3-inch Ramon Gray stone',[x+(lo+hi)/2,(row+.5)*6*feet,depth],[(hi-lo)-.006,6*feet-.006,3*.0254],stone[(row+(lo>0?1:0)+sel)%5]);
  }
 }
}
function layers(g,ex){
 const slabZ=ex?-.82:-.40,insZ=ex?-.30:-.238,railZ=ex?.15:-.12,stZ=ex?.6:.015;
 g.box('Concrete slab edge',[0,.02,slabZ-.22],[1.52,.26,.55],concrete);
 for(let row=0;row<7;row++)g.box('CMU backup · coursed wall',[0,.18+row*.195,slabZ],[1.38,.190,.19],'#afa998');
 g.box('Moisture barrier',[0,.77,slabZ+.101],[1.38,1.36,.008],'#5d706d');
 g.box('Continuous rigid insulation',[0,.77,insZ],[1.37,1.36,.08],'#c9a86d');
 for(let x of [-.43,.43]){
  g.box('Steel hanging strut',[x,.77,railZ],[.05,1.26,.055],metal);
  for(let y of [.33,1.16])g.beam('Stone fastener / hanger',[x,y,railZ],[x,y,stZ],.031,.035,'#858e92');
  g.beam('Structural connection across cavity',[x,.13,slabZ+.10],[x,.13,railZ],.064,.071,metal);
 }
 g.box('Limestone cladding at detail cut',[0,.77,stZ+.038],[1.31,1.37,.0762],stone[2]);
}
export default {
 title:'The Barnes Foundation',architect:'Tod Williams Billie Tsien Architects',system:'Limestone super-panels and stainless-steel reveals',
 sources:[
 {label:'Museum design narrative · fabrication sizes, weight and reveals',url:'https://s3.amazonaws.com/barnes-images-p-e1c3c83bd163b8df/assets/R3-Design-Narrative-REV.pdf#page=5'},
 {label:'Severud · primary structure, court slabs and steel trusses',url:'https://www.severud.com/cultural/the-barnes-foundation-relocation-and-expansion/'},
 {label:'PICCO · custom stone anchors and structural struts',url:'https://www.piccoengineering.com/stone/barnes-foundation'},
 {label:'Lowe / Robbins · independent wall-section study, p. 3',url:'https://www.marybethrobbins.com/uploads/1/0/9/2/109214257/lowe_robbins_barnesfoundation.pdf#page=3'},
 {label:'Floor plans, east-west section and both long elevations',url:'https://drive.google.com/drive/folders/1FHa2YroXgxT658ofDQ4NXjghhKFwo2gi'},
 {label:'Penn State project study · composite framing and 24 in east-wing slabs',url:'https://www.engr.psu.edu/ae/thesis/portfolios/2015/jmb6168/buildstat.html'},
 {label:'Light-box dimensions · Lighting Quotient project sheet',url:'https://www.thelightingquotient.com/files/LiQ_BarnesFoundation_F308.pdf#page=1'}],
 views:[
 vNote('Steel gallery, concrete pavilion and light court','The plan locates the lower level, collection wing and L-shaped pavilion. The building engineer identifies the concrete slabs, gallery steel and 25 ft deep canopy trusses. The court sits over the basement. The gallery balcony stops at the central salon, gallery garden and stairwells. The 24 in east-wing slabs are modelled to their overall depth; their void formers and concealed framing sizes remain unresolved.',1),
 vNote('Stone wings and cantilevered light box','Three stone courses wrap the two wings beside the translucent light box. The two long elevations control panel breaks and window positions on those faces. End-wall panel widths are proportional. The light-box supplier reports a 275 ft length.',4),
 vNote('Collection gallery, pavilion and daylight enclosure','The south collection façade, north pavilion and glazed light box are independent enclosure zones. The canopy projects beyond the western end of the light court.',4),
 vNote('Two super-panels at an open reveal','Each 12 ft high assembly contains several 3 in thick stones. The museum records individual stones ranging from 3 × 5 ft to 4 × 8 ft and an average assembled weight of 4,800 lb. Stone subdivisions are illustrative; the stainless reveal recedes behind the open edges.',0),
 vNote('Gallery wall section exploded','The secondary wall-section study identifies limestone, steel hangings, air space, rigid insulation, moisture barrier and CMU backing. The concrete edge is exposed in the cut. The stone thickness is documented; all display gaps are exaggerated.',3),
 vNote('Steel hangers across the cavity','PICCO engineered custom anchors, struts and heavy-gauge connections for the stone. Here the floor-edge cut follows the independent wall study. The depicted hangers indicate the support path; their profiles, spacing and fastener schedule remain unresolved.',2)],
 build(g,v){if(v===0)frame(g);else if(v<3)envelope(g,v===2);else if(v===3){superPanel(g,-7*feet-.045,0);superPanel(g,.045,0,1);g.box('Recessed stainless-steel reveal',[0,6*feet,-.087],[.112,12*feet,.0032],metal);}else layers(g,v===4);}
};
