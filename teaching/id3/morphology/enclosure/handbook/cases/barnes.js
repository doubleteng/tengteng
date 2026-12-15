import {assembly} from '../assembly.js';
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
function buildFromPlans({v,g,C,S,M,D,V,A,R,I,F,P,H,E,U,Q,G,B,J,div,pairs,ribs,wall}){
 const salon=ring([[424,290],[433,281],[536,281],[545,291],[545,326],[535,338],[434,338],[424,328]]),garden=ring(rect(615,250,38,76)),court=ring(rect(244,130,492,104));
 const shafts=[[246,250,18,78],[702,250,17,78],[436,237,16,36]].map(q=>ring(rect(...q))),northCuts=[[322,49,21,64],[346,49,31,64],[563,78,21,19],[662,39,27,72]].map(q=>ring(rect(...q)));
 if(!v){
  P('Lower floor',basement,-4.4,.31);wall(basement,-4.4,0,C,.28);
  for(let q of [pavilion,gallery,court])P('Ground slab',q,0,.36);
  for(let [r,cuts,y] of [[pavilion,northCuts,4.9],[pavilion,[],top],[gallery,[salon,garden,...shafts],4.72],[gallery,[garden],top]]){
   const concrete=r===pavilion,t=concrete?.3:.18;
   P('Upper slab',r,y,t,C,cuts);
   E('Edge beam',r,y-t-.2,concrete?C:S,.28,.40);
   for(let hole of cuts)E('Trimmer',hole,y-t-.2,S,.17,.4);
   if(!concrete)ribs(r,0,[267,350,418,453,530,615,696].map(x=>pt([x,0])[0]),y-.4,S,.22,.44,'Gallery transverse girder',cuts);
  }
  for(let q of northCuts)F(q,(a,b,i)=>{if(i!==1)Q(a,b,-4.4,top-.3)});
  for(let x of [201,255,294,354,408,459,510,561,612,662,734])for(let z of [35,129])U(pt([x,z]),-4.4,top-.30,C,.47);
  for(let z of [35,129,150,194,231,263])for(let x of [736,830])U(pt([x,z]),-4.4,top-.3,C,.47);
  for(let x of [244,267,350,418,453,530,615,696,722])for(let z of [236,344])U(pt([x,z]),-4.4,top-.18,S,.23);
  // Section BB, read from the east pavilion towards the projecting end.
  const x=u=>736-(u-176)*622/591,lo=9.4,hi=17.02;
  for(let z of [135,229]){
   for(let y of [lo,hi])H('Light box chord',pt([736,z]),pt([114,z]),y,S,.35,.44);
   for(let [a,b] of [[184,267],[535,455],[536,619],[756,678]])B('Light box diagonal',pt([x(a),z]),pt([x(b),z]),lo,hi,S,.31,.34);
   U(pt([x(536),z]),-4.4,hi,S,.38,.4,'Court column');
   U(pt([736,z]),-4.4,lo,C,.47);
   for(let [k,l] of [[114,179],[179,244]]){
    const u=z===135?145:219;
    J('Projecting beam',pt([k,u]),pt([l,u]),17.02,.2037,.3033);
    for(let [a,b] of [[z,u],[u,z]])H('Plan brace',pt([k,a]),pt([l,b]),17.02,S,.08,.08);
   }
  }
  for(let u of [176,184,267,455,536,619,678,756,767])H('Cross tie',pt([x(u),135]),pt([x(u),229]),17.18,S,.21,.32);
  E('Glazing sill',light,8.56,S,.15,.12);
  F(light,(a,b,i,l)=>{for(let u of div(0,1,Math.ceil(l/3.52)))U(I(a,b,u),8.56,18.12,S,.12,.12,'Light box post')});
  E('Top rail',light,18.02,S,.16,.20);
  return;
 }
 for(let r of [gallery,pavilion]){
  P('Roof covering',r,top+.12,.12,r===gallery?M:'#859074',r===gallery?[garden]:[]);
  F(r,(a,b,k,len)=>{
   const front=r===gallery&&k===2,back=r===pavilion&&k===0;
   const seq=front?south:back?north:null;
   const holes=front?southWindows:back?[[490,549,0,7.25],[754,915,0,2.43],[946,977,0,2.43],[1102,1233,0,3.66],[1184,1233,5.6,9.9]]:[];
   const min=seq?seq[0][0]:0,max=seq?seq[0].at(-1):len,p=u=>I(a,b,(u-min)/(max-min));
   for(let [x,X,l,t] of holes)G(p(x),p(X),l,t,Math.max(1,(X-x)/33),V,D);
   for(let j=0;j<3;j++){
    const stations=seq?seq[j]:div(0,len,Math.ceil(len/3.5));
    pairs([...stations,...holes.flatMap(q=>q.slice(0,2))].sort((a,b)=>a-b),(x,X,i)=>{
     const active=holes.filter(o=>x>=o[0]&&X<=o[1]);
     pairs([j*h,...active.flatMap(o=>o.slice(2)).filter(t=>t>j*h&&t<(j+1)*h),(j+1)*h].sort((a,b)=>a-b),(l,t)=>{
      if(active.some(o=>(l+t)/2>o[2]&&(l+t)/2<o[3])||X<=x||t<=l)return;
      // Carry the opaque section around the openings. The cavity stays open.
      const L=p(x),R=p(X);
      Q(L,R,l,t,stone[(j+i)%5],.0762,'Limestone',0);
      Q(L,R,l,t,'#d7b56c',.08,'Continuous rigid insulation',-.223);
      Q(L,R,l,t,'#527773',.002,'Continuous moisture-control layer',-.225);
      Q(L,R,l,t,'#b8b6a9',.19,'CMU backing',-.415);
      const width=Math.hypot(L[0]-R[0],L[1]-R[1]);
      if(width>.04)for(let u of width<.75?[.5]:[.24,.76]){
       const w=Math.min(.028/width,.24),a=I(L,R,u-w),b=I(L,R,u+w);
       Q(a,b,l,t,S,.05,'Steel hanging strut behind stone assembly',-.095);
       for(let z of [.23,.77]){
        const v=l+z*(t-l),d=Math.min(.016,(t-l)*.2);
        Q(a,b,v-d,v+d,M,.045,'Hanging connector to back of limestone',-.045);
       }
       Q(a,b,Math.max(l,t-.21),Math.max(l+.008,t-.07),S,.13,'Stone support bracket',-.225);
      }
     });
    });
   }
  });
 }
 F(light,(a,b,i,l)=>G(a,b,8.5,18.12,l/1.76,'#b9c9c9',M,'Translucent glass',[13.36]));
 P('Light box roof',light,18.24,.12,M);
 G(pt([244,130]),pt([244,234]),0,8.6,7,V,D,'Court end',[3]);
}

const record={
 "title": "The Barnes Foundation",
 "architect": "Tod Williams Billie Tsien Architects",
 "system": "Limestone super-panels and stainless-steel reveals",
 "sources": [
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
   "label": "Light-box dimensions · Lighting Quotient project sheet",
   "url": "https://www.thelightingquotient.com/files/LiQ_BarnesFoundation_F308.pdf#page=1"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
