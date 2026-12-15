import {assembly} from '../assembly.js';
const story=34*5/67, bay=5/67, len=267*bay, dep=145*bay;
const front=[[.043,.15,.29],[.070,.166,.266,.357,.466,.574,.686,.812],[.094,.195,.292,.365,.502,.581,.693,.779,.915],
 [.043,.155,.30,.393,.466,.606,.722,.812,.90],[.097,.191,.253,.361,.498,.585,.722,.783,.921],[.069,.18,.253,.39,.474,.611,.668,.812,.895]];
const back=[[.045,.175,.34,.49,.69,.86],[.088,.22,.37,.57,.74,.90],[.050,.17,.32,.52,.70,.86],[.070,.20,.37,.57,.73,.91],[.045,.17,.33,.51,.69,.86],[.087,.21,.37,.56,.74,.905]];
function buildFromPlans({v,g,C,S,T,V,M,D,P,Q,U,E,R,F,G,wall,stair,line,face,pairs,div,H}){
 const x=q=>(q-127)*bay,z=q=>(254-q)*bay,r=R(0,len,0,dep),outer=R(-.60,len+.60,-.60,dep+.60),head=R(.55*len,.95*len,.39*dep,.88*dep);
 const y=story*7,holes=[[217,112,245,163],[276,139,304,168],[363,169,392,193]].map(([a,b,c,d])=>R(x(a),x(c),z(d),z(b)));
 const entry=R(len*.34,len*.87,-3.06,0),yellow='#dfb43c';
 if(!v){
  for(let j=0;j<=7;j++){
   P('Concrete slab',r,j*story,.15,C,j===0?[]:j<7?holes:[holes[1]]);
   if(j<6)stair(x(217),x(245),z(163),z(112),j*story,(j+1)*story,C,.77);
   if(j>0&&j<7)for(let a of holes)E('Trimmer',a,j*story-.15,C,.15,.3);
   if(j<6){
    let a=x(363),b=x(384),l=j*story,m=l+story/2,u=z(193),w=z(169),c=(u+w)/2;
    P('East landing',R(b,x(392),u,w),m,.13);
    for(let [s,t,h,H] of [[u,c,l,m],[c,w,l+story,m]])g.plate('East stair',[[a,h,s],[a,h,t],[b,H,t],[b,H,s]],[0,-.13,0],C);
   }
  }
  for(let i of [158,187,216,246,275,304,334,363])for(let j of [113,167,196,249])
   if(!(j===167&&[246,275].includes(i)))U([x(i),z(j)],0,y-.15,C,2.4*bay,6*bay);
  for(let a of [276,290,304])Q([x(a),z(168)],[x(a),z(139)],0,y,C,.13);
  Q([x(276),z(139)],[x(304),z(139)],0,y,C,.13);
  for(let a of [0,len])for(let [l,h] of [[0,62],[82,145]])Q([a,z(109+l)],[a,z(109+h)],0,y,C,.28);
  P('Entrance canopy',entry,story,.16);
  P('Entrance landing',R(len*.34-.15,len*.87+.15,-3.21,0),0,.17);
  for(let p of entry)U(p,0,story-.16,C,.19);
  wall(head,y,y+1.25);P('Lift room',head,y+1.4,.15);
  return;
 }
 line(r,0,story,1.5,.3,.22,D);
 line(entry,0,story,1.55,.1,.63,yellow);
 for(let j=0;j<6;j++){
  const l=(j+1)*story,h=l+story;
  for(let [Z,chart,w] of [[-.6,front,.57],[dep+.60,back,.39]]){
   const at=u=>[u,Z];let start=-.6;
   const opaque=(a,b,name)=>{
    if(b-a<.005)return;
    const layer=(x,X,y,Y,c,t,label,d)=>Q(at(x),at(X),y,Y,c,t,label,Z<0?d:-d-t);
    layer(a,b,l,h,M,.0008,name,.1042);
    layer(a,b,l,h,'#bbb6a9',.014,'Fibre-cement sheathing',.0142);
    layer(a,b,l,h,'#cdba77',.20,'Mineral wool between studs',-.1858);
    layer(a,b,l,h,'#85a5ae',.0002,'Polyethylene vapour-control layer',-.186);
    const n=Math.ceil((b-a)/.625);
    for(let j=0;j<n;j++){
     const x=a+(b-a)*j/n,X=Math.min(b,x+.044);
     layer(x,X,l,h,T,.2,'Timber cassette stud',-.1858);
     layer(x,X,l,h,T,.038,'Vertical timber batten',.0282);
    }
    for(let y=l+.12;y<h-.04;y+=.56)layer(a,b,y-.0315,y+.0315,T,.038,'Horizontal counter-batten',.0662);
   };
   for(let f of chart[j]){
    const a=f*(len+1.2)-.6;
    opaque(start,a,'Metal faced cassette');
    face(at(a),at(a+w),l,h,1,story*.24,0,D);
    if(Z<0)U([a,Z-.19],l,h,yellow,.024,.42,'Yellow visor');
    start=a+w;
   }
   opaque(start,len+.6,'End panel');
   H('Cassette seat',[0,Z],[len,Z],l-.07,S,.17,.14);
   for(let x of div(0,len,9))H('Slab bracket',[x,Z],[x,Z<0?0:dep],l-.07,S,.09,.11);
  }
  for(let a of [-.60,len+.60]){
   const u=(j%2?.49:.44)*(dep+1.2)-.6,t=u+dep*.095;
   for(let [z,Z] of [[-.6,u],[t,dep+.6]])Q([a,z],[a,Z],l,h,M,.2,'Metal return');
   G([a,u],[a,t],l,h,1,V,D,'End window');
  }
 }
 P('Roof',outer,y+.17,.17,D,[head]);P('Lift roof',head,y+1.48,.08,M);
}

const record={
 "title": "CRAC Building",
 "architect": "URBAN architectes + Lejuste Architecte",
 "system": "Prefabricated timber retrofit cassettes",
 "sources": [
  {
   "label": "Architect · typical floor plan",
   "url": "https://drive.google.com/open?id=150hDRnoQndpbJx-T4WVtlnq9wl2S273M"
  },
  {
   "label": "Architect · four elevations",
   "url": "https://drive.google.com/open?id=1Xhn8AOvq4FZUdt7_igzr809LF_l4i1Ca"
  },
  {
   "label": "Architect · cassette jamb and folded profile, sheet 06",
   "url": "https://drive.google.com/open?id=1pGtyzqI4ML9_Ud0l_fY3yswgX1_c3Qxi"
  },
  {
   "label": "MBS · factory-built cassettes and installation",
   "url": "https://machielsbuildingsolutions.be/fr/project/namur-renovation-immeuble-de-bureaux-crac/"
  },
  {
   "label": "Architect · transverse section",
   "url": "https://drive.google.com/open?id=1d5MtU4RZ12OosIzvmEexXB7TcLEA_jsW"
  },
  {
   "label": "Architect · installation sequence",
   "url": "https://drive.google.com/open?id=1_7asm_2qz3RSrINVEhhMsEXLGSsC43Yk"
  },
  {
   "label": "Infosteel · existing concrete structure and engineer EURECA",
   "url": "https://www.infosteel.eu/fr/projet-acier/208-magazines/4277-nieuwe-gevels-voor-het-crac-in-jambes"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
