import {assembly} from '../assembly.js';
const renderPt=([x,z])=>[(x-200)*.143,(z-405)*.143];
const school=[[103,245],[260,203],[397,451],[397,835],[255,835],[206,451]];
const north=[[3,53],[211,3],[267,137],[84,212]];
const foyer=[[84,212],[267,137],[292,189],[260,203],[103,245]];
const hall=[[527,520],[781,520],[781,918],[537,918],[513,863]];
const coreWalls=[[[210,451],[245,439]],[[245,439],[251,481]],[[251,481],[266,479]],
 [[291,695],[325,691]],[[325,691],[325,741]],[[325,741],[298,747]],
 [[186,291],[217,278]],[[217,278],[230,311]],[[230,311],[199,324]]];
const schoolGallery={rim:[[103,245],[260,203],[394.3,451],[394.3,835],[255,835],[206,451]],holes:[[[187,253],[198,240],[206,241],[217,260],[216,270],[207,274],[193,276],[185,272],[181,263]],[[229,350],[241,338],[249,336],[257,341],[307,439],[306,449],[298,454],[279,453],[276,433],[275,415],[262,395],[241,371]],[[286,488],[295,473],[307,472],[317,478],[331,478],[337,486],[337,508],[327,517],[308,523],[311,535],[327,562],[330,575],[326,582],[315,580],[292,567],[289,559]],[[292,594],[297,587],[305,586],[323,597],[329,607],[329,656],[324,664],[294,664],[291,659],[303,646],[316,640],[317,632]],[[318,777],[322,765],[330,764],[334,770],[332,788],[329,794],[321,795],[318,789]]],surface:[[5,55,62],[56,55,5],[43,54,53],[5,27,42],[37,36,35],[31,30,29],[28,27,5],[5,0,15],[26,25,24],[16,15,0],[0,14,13],[6,14,0],[4,5,62],[57,56,5],[43,53,52],[5,42,41],[37,35,34],[29,28,5],[5,15,26],[26,24,23],[17,16,0],[0,13,12],[7,6,0],[4,62,61],[58,57,5],[38,37,34],[5,26,23],[17,0,12],[7,0,1],[3,4,61],[58,5,51],[43,52,51],[51,5,41],[38,34,33],[5,23,22],[18,17,12],[8,7,1],[3,61,60],[58,51,50],[43,51,41],[29,5,22],[18,12,11],[9,8,1],[3,60,59],[58,50,49],[44,43,41],[31,29,22],[18,11,10],[10,9,1],[2,3,59],[58,49,48],[45,44,41],[31,22,21],[18,10,1],[2,59,58],[58,48,47],[46,45,41],[31,21,20],[19,18,1],[2,58,47],[46,41,40],[31,20,19],[19,1,2],[2,47,46],[46,40,39],[32,31,19],[46,39,38],[32,19,2],[2,46,38],[33,32,2],[2,38,33]]};
const northGallery={rim:[[3,53],[211,3],[267,137],[84,212]],holes:[[[95,101],[99,94],[107,91],[144,90],[153,95],[157,103],[153,114],[127,138],[116,141],[107,135],[100,120]]],surface:[[0,4,14],[5,4,0],[3,0,14],[6,5,0],[3,14,13],[7,6,0],[3,13,12],[7,0,1],[2,3,12],[8,7,1],[2,12,11],[9,8,1],[2,11,10],[10,9,1],[1,2,10]]};
const westAt=z=>z<=863?527-14*(z-520)/343:513+24*(z-863)/55;
const hallHigh=[[575,520],[781,520],[781,918],[575,918]];
const hallLow=[[527,520],[575,520],[575,918],[537,918],[513,863]];
function buildFromPlans({v,g,P,B,U,F,H,E,I,Q,G,wall,line,A,pairs,div,S,C,M,W,D,V,roof,truss}){
 const p=renderPt,plan=r=>r.map(p),pitch=3.85,z1=p([575,520])[0],z2=p([781,520])[0];
 const supports=[[106,247],[160,230],[205,217],[258,205],[136,302],[162,349],[187,401],[239,428],[279,387],[298,307],[326,355],[350,408],[374,422],[395,451],[215,501],[224,556],[231,611],[238,665],[247,720],[254,777],[257,830],[393,464],[393,517],[393,575],[393,629],[393,684],[393,740],[393,797],[393,831],[7,55],[58,43],[100,34],[158,19],[211,6],[37,112],[60,164],[84,208],[266,135],[245,85]];
 if(!v){
  for(let [r,profile,n] of [[school,schoolGallery,3],[north,northGallery,2]]){
   P('Ground floor',plan(r),0,.28);
   for(let j=1;j<=n;j++)P('Gallery slab',plan(profile.rim),j*pitch,.27,C,profile.holes.map(plan));
  }
  // Partial cellar below the south wing. Section lines show pile groups,
  // but the length below the section crop is unknown.
  const cellar=[[218,495],[397,495],[397,835],[255,835]];
  P('Cellar slab',plan(cellar),-2.83,.39);
  wall(plan(cellar),-2.83,-.28,C,.30,'Cellar wall');
  for(let [a,b] of [[[261,495],[277,825]],[[329,495],[329,825]]])Q(p(a),p(b),-2.83,-.28,C,.22,'Cellar support');
  for(let t of [0,.16,.32,.48,.64,.8,.96])for(let r of [.05,.46,.92]){
    const q=p(I(I(cellar[0],cellar[3],t),I(cellar[1],cellar[2],t),r));
    g.tube('Pile in section',A(q,-6.4),A(q,-3.22),.14,C);
  }
  for(let q of supports.filter(([x,y])=>y<495)){
   g.tube('Pile in section',A(p(q),-6.4),A(p(q),-.28),.14,C);
  }
  P('Entrance',plan(foyer),0,.28);P('Entrance canopy',plan(foyer),3.85,.27);
  for(let [a,b] of coreWalls)Q(p(a),p(b),0,15.18);
  for(let q of supports){
   const h=q[1]<215&&q[0]<268?11.34:q[0]===279?14.90:15.18;
   U(p(q),0,h,C,.34,.34,'Flat slab column');
  }
  H('Girder beneath roof lights',p([179,387]),p([358,387]),15.04,C,.32,.28);
  for(let y of [3.85,7.70,11.54])for(let [a,b] of [[[37,112],[245,85]],[[60,164],[266,135]]])H('Hall cross beam',p(a),p(b),y-.51,S,.28,.55);
  P('Sports hall base',plan(hall),-2.4,.32);
  P('Spectators',plan(hallLow),2.81,.24);
  for(let t of div(521,917,16)){
   const a=p([575,t]),b=p([779,t]),c=p([westAt(t),t]);
   for(let x of [a,b])U(x,-2.4,5.48,S,.26);
   truss(a,b,5.48,7.39,10,S,.20,'Court truss');
   U(c,-2.4,5.72,C,.27);
   for(let y of [2.42,5.56])H('Concourse beam',c,a,y,S,.21,.34);
  }
  for(let u of [156,254,277,322,354,421,489,556,626,669,717]){
   let q=p([779+(u-717)*204/442,816]);g.tube('Pile in section',A(q,-6.4),A(q,-2.72),.14,C);
  }
 }else{
  for(let [r,count] of [[school,4],[north,3]])F(plan(r),(a,b,i,len)=>{
   for(let j=0;j<count;j++)pairs(div(0,1,Math.round(len/2.45)),(l,h)=>{
    const q=I(a,b,l+.37*(h-l)),y=j*pitch;
    const p=u=>I(a,b,l+u/len),width=(h-l)*.37*len,edge=y+pitch;
    if(width>.08){
     Q(p(.022),p(width-.022),y,edge,'#9ca952',.007,'Expanded metal',.250);
     Q(p(.018),p(width-.018),y,edge,'#aaa89d',.16,'Opaque wall construction envelope',-.16);
     for(const u of [.018,width-.022])Q(p(u),p(u+.004),y,edge,'#dd8a38',.324,'Projecting vertical blade',.02);
     for(const v of [y,edge-.055]){
      Q(p(.022),p(width-.022),v,v+.055,'#78836d',.053,'Continuous support rail',.197);
      Q(p(.022),p(.048),v,v+.055,'#7e8989',.197,'Bracket web reaching rail',0);
     }
    }
    G(q,I(a,b,h),y,y+pitch,1,V,'#718039','Classroom window',[y+.81]);
   });
  });
  line(plan(foyer),0,3.85,1.65,.1,.14);
  F(plan(hall),(a,b,j,len)=>{const top=j===1?7.65:5.88;
    Q(a,b,-2.4,1.18,C,.22,'Plinth');G(a,b,1.18,top,len/2.1,V,D,'Sports hall glazing',[4.2]);
    if(j===0||j===2)Q([z1,a[1]],[z2,a[1]],5.88,7.65,M,.14,'High roof end');
  });
  G(p([575,520]),p([575,918]),5.88,7.65,32,V,S,'High window');
 }
 for(let [r,y] of [[hallHigh,7.65],[hallLow,5.88]])P(v?'Roof covering':'Sports deck',plan(r),y+(v?.07:0),v?.07:.16,M);
 const a=[158,230],b=[205,216],c=[342,460],d=[263,451],l=I(a,d,.64),r=I(b,c,.64),u=I(d,[312,831],.55),w=I(c,[342,831],.55),hole=[[81,85],[168,62],[190,106],[103,138]];
 for(let [poly,y,cuts] of [[school,15.38,[[l,r,c,d],[d,c,w,u]]],[north,11.54,[hole]]]){
  P(v?'Roof finish':'Flat roof deck',plan(poly),y+(v?.055:0),v?.055:.20,M,cuts.map(plan));
  if(!v)for(let cut of cuts)E('Roof opening beam',plan(cut),y-.19,S,.26,.38);
 }
 for(let [q,n,y] of [[[l,r,c,d],3,15.38],[[d,c,w,u],8,15.38],[hole,2,11.54]]){
  const [a,b,c,d]=plan(q);
  const section=(t,h)=>[A(I(a,d,t),h),A(I(b,c,t),h)];
  for(let j=0;j<n;j++){
   let lo=section(j/n,y),mid=section((j+.37)/n,y+1.47),end=section((j+1)/n,y);
   if(!v){
    for(let k of [0,1])for(let point of [lo[k],end[k]])g.beam('Rooflight rafter',point,mid[k],.12,.18,S);
    for(const [a,b] of [lo,mid,end])g.beam('Rooflight cross beam',a,b,.16,.2,S);
   }else{
    roof('North light',...lo,...mid,.06,V);roof('Opaque pitch',...mid,...end,.16,M);
    for(let k of [0,1])g.plate('Roof cheek',[lo[k],mid[k],end[k]],[.06,0,0],M);
   }
  }
 }
}

const record={
 "title": "Learning Centre Biberach",
 "architect": "Lanz Schwager Architekten",
 "system": "Expanded-metal screens, projecting blades and external blinds",
 "sources": [
  {
   "label": "Architect · second upper floor",
   "url": "https://drive.google.com/file/d/1P-bdXX5KTiGvELbQXNsxUB9XX5_cjIW3/view"
  },
  {
   "label": "Architect · ground level and sports hall",
   "url": "https://drive.google.com/file/d/1IjsWAB-pXZLll7lC4so8I9aRtCQlx1EY/view"
  },
  {
   "label": "Architect · third upper floor",
   "url": "https://drive.google.com/file/d/1l7QTLLbReqDm2C0n3-lJ3mif7_0MNu4j/view"
  },
  {
   "label": "Architect · longitudinal section",
   "url": "https://drive.google.com/file/d/164yYRxbKmbQdXGl-iAzVmUujuKqz_6aM/view"
  },
  {
   "label": "Fischer + Leisering · structural description, Dollinger Realschule",
   "url": "https://www.fischer-leisering.de/projekte/detail/neubau-realschule-dollinger-ganztageszentrum-und-sporthalle/"
  },
  {
   "label": "KuB · facade system and installation scope",
   "url": "https://www.kub-fassadentechnik.at/referenzen/rbz-realschule-mit-bildungszentrum"
  },
  {
   "label": "Metalltech · expanded-metal panels",
   "url": "https://metalltech.nl/project/raumliches-bildungszentrum/"
  },
  {
   "label": "Photograph · blades, mesh and external blind",
   "url": "https://drive.google.com/file/d/1CnhtrNuhil5xUS38YMSBtFyT7mm7hmXo/view"
  },
  {
   "label": "Municipal hall plans and 1:100 structural cross-section",
   "url": "https://www.biberach-riss.de/media/custom/1516_2327_1.PDF#page=4"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
