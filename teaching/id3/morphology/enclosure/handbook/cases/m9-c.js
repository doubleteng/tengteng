import {assembly} from '../assembly.js';
import {drive,elevation,horizontal,rectangle,openDeck} from './five-wall.js';
const plan=([x,y])=>[(x-108)/13.8,(y-98)/13.8];
const outerA=[[108,112],[822,96],[822,281],[258,281],[184,253],[184,217],[108,188]].map(plan);
const outerB=[[108,291],[293,366],[293,793],[185,833],[162,852],[108,851]].map(plan);
const schoolOutline=[[0,1.3],[52.4,0],[52.4,29.35],[21.7,57.0],[0,54.8]];
const schoolWing=[[0,1.3],[52.4,0],[52.4,19.3],[46,21.6],[22.8,21.6],[18.1,16.5],[5.9,13.3],[0,10]];
const crossWing=[[0,14.7],[7,17],[15.9,20.3],[18.6,23.2],[18.6,53.5],[21,57],[0,54.8]];
const levels=[7.1,9.9,12.7,15.5,18.3,21.1,22.65];
const upperPlan=([x,y])=>[(x-100)/10.62,(y-80)/10.62];
const upperA=[[100,92],[650,80],[650,141],[627,197],[224,197],[159,173],[100,153]].map(upperPlan);
const upperB=[[100,231],[141,246],[214,310],[214,604],[142,665],[100,665]].map(upperPlan);
export const northBalcony=[[184,253],[258,280],[343,309],[382,290],[500,311],[580,290],[697,311],[739,291],[820,310]].map(plan);
const westBalcony=[[294,792],[325,711],[303,627],[325,540],[304,457],[325,417],[294,365]].map(plan);
const upperNorth=[[159,177],[224,197],[282,219],[314,202],[405,220],[465,202],[528,213],[587,220],[627,198]].map(upperPlan);
const upperWest=[[214,606],[238,491],[222,424],[239,360],[215,310]].map(upperPlan);
export const studiedFacet=3;
const holesA=[[375,423,109,177],[580,630,104,176],[344,374,109,176],[633,660,104,176]],holesB=[[110,151,581,627],[152,178,581,615]];
const inMetres=r=>[(r[0]-108)/13.8,(r[1]-108)/13.8,(r[2]-98)/13.8,(r[3]-98)/13.8];
export function setbackAt(side,u,wing,upper){
 const p=side.point(u,0,0),n=side.point(u,0,1);
 const delta=wing==='north'?n[2]-p[2]:n[0]-p[0],edge=wing==='north'?(upper?upperPlan([0,197])[1]:plan([0,281])[1]):(upper?upperPlan([214,0])[0]:plan([293,0])[0]);
 return Math.min(-.12,Math.max(-2.75,(edge-(wing==='north'?p[2]:p[0]))/delta));
}
export function pierced(g,a,b,y,h){
 const w=Math.hypot(b[0]-a[0],b[1]-a[1]),side=elevation(g,a,b),vertices=[],faces=[];
 const nx=5,ny=16;
 for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++) {
  const U=w/nx,V=h/ny,cx=(ix+.5)*U,cy=y+(iy+.5)*V,r=Math.min(U,V)*(.12+.17*Math.abs(Math.sin(iy*.28+ix*.44)));
  const k=vertices.length;
  for(let n=0;n<8;n++){
   const t=n*Math.PI/4,c=Math.cos(t),s=Math.sin(t),f=1/Math.max(Math.abs(c),Math.abs(s));
   vertices.push(side.point(cx+c*f*U/2,cy+s*f*V/2,.002));
   vertices.push(side.point(cx+c*r,cy+s*r,.002));
   vertices.push(side.point(cx+c*r,cy+s*r,0));
   vertices.push(side.point(cx+c*f*U/2,cy+s*f*V/2,0));
  }
  for(let n=0;n<8;n++){
   const p=k+n*4,q=k+((n+1)%8)*4;
   faces.push([p,q,q+1,p+1],[p+1,q+1,q+2,p+2],[p+3,p+2,q+2,q+3]);
   if((ix===nx-1&&(n===0||n===7))||(ix===0&&(n===3||n===4))||(iy===ny-1&&(n===1||n===2))||(iy===0&&(n===5||n===6)))faces.push([p,p+3,q+3,q]);
  }
 }
 g.mesh('Perforated folded aluminium · 2 mm sheet',vertices,faces,'#c0c9ca');
 // Fold the perimeter against the outside of the square-tube frame.
 for(const x of [-.002,w])side.plate('Folded sheet jamb return · 2 mm',x,y,.002,h,-.028,.030,'#adb8b8');
 for(const v of [y-.002,y+h])side.plate('Folded sheet head / sill return · 2 mm',0,v,w,.002,-.028,.030,'#adb8b8');
}
export function frame(g,a,b,y,h){
 const side=elevation(g,a,b),c='#7e898b',t=.003,size=.03;
 for(const u of [0,side.length-size]){
  for(const d of [-size,-t])side.plate('SHS broad wall',u,y,size,h,d,t,c);
  for(const x of [u,u+size-t])side.plate('SHS side wall',x,y,t,h,-size+t,size-2*t,c);
 }
 for(const v of [y,y+h-size]){
  for(const d of [-size,-t])side.plate('SHS broad wall',size,v,side.length-2*size,size,d,t,c);
  for(const yy of [v,v+size-t])side.plate('SHS side wall',size,yy,side.length-2*size,t,-size+t,size-2*t,c);
 }
}
export function shutterPair(pos,bay,open){
 const leaf=(bay-.03)/2,angle=open?Math.PI*.265:0,run=leaf*Math.cos(angle),rise=leaf*Math.sin(angle),a=pos+.015;
 return [[a,0],[a+run,rise],[a+2*run,0]];
}
function leaf(g,a,b,y,h){pierced(g,a,b,y,h);frame(g,a,b,y,h);}
function buildFromPlans({g,v,C,S,L,V,D,M,A,R,I,d,F,P,E,Q,U,H,J,G,wall,line,div,pairs,face,roof}){
 const pit=[[0,28.6],[37.4,28.6],[37.4,41.8],[21.8,55.9],[0,53.8]],theater=R(5.7,31.8,29.7,43.5),clay='#69464a';
 const sc=([x,y])=>[(x-47)/17.05,(y-80)/17.1];
 const schoolLines=[[[209,532],[334,532]],[[209,637],[334,637]],[[209,745],[334,745]],[[209,851],[334,851]],[[159,563],[159,954]],[[49,532],[159,532]],[[49,564],[159,564]],[[49,954],[159,954]],[[339,97],[339,188]],[[339,188],[737,188]],[[737,188],[737,90]],[[539,221],[539,444]],[[636,223],[636,347]],[[835,224],[835,338]],[[639,221],[789,221]],[[788,221],[788,110]],[[346,351],[440,443]]];
 if(!v){
  wall(pit,-18.70,0,C,.36,'Retaining wall');
  for(let y of [-18.7,-15.9,-13.1])P('Below grade deck',pit,y,.24);
  wall(theater,-13.1,-2.4,C,.31,'Auditorium wall');P('Auditorium cover',theater,-2.05,.35);
  roof('Raked seating slab',[18,-13.1,29.9],[18,-13.1,43.3],[30.12,-8.3,29.9],[30.12,-8.3,43.3],.26,C);
  Q([30.12,29.9],[30.12,43.3],-13.1,-8.3);
  P('School podium',schoolOutline,0,.26);
  // Registered on the theatre plan. Section B gives the rail and podium datums.
  const xRail=[209,252,297,342,389,434,480,525,571,617].map(x=>(x-205)*52.4/416);
  P('Track bed',R(0,52.4,0,28),-10.1,.32);
  for(const [j,x] of xRail.entries()){
   const end=j>=6?28:21.66;
   H('Track cover lower flange',[x,.4],[x,end],-2.695,C,.95,.29);
   for(let z of [.5,5.78,11.1,16.24,21.4,...(j>=6?[27.7]:[])])U([x,z],-2.55,-.26,C,.95,.28,'Track deck web');
   for(let z of [.5,11.1,21.4,...(j>=6?[27.7]:[])]){
    U([x,z],-10.1,-3.18,C,.55,.69,'Track bearing');
    U([x,z],-3.18,-2.84,C,.9,1.16,'Pier cap');
   }
  }
  // The foyer steps back over the sawn edge of the auditorium box.
  for(let z of [32.36,37.55,42.88]){
   H('Theatre transfer beam',[6.1,z],[37.4,z],-1.96,C,.72,.22);
   for(let x of [6.1,9.7,12.7,15.6,18.3,22.95,27.4,30.7,33.7,37.4])U([x,z],-1.85,-.26,C,.22,.72,'Transfer web');
  }
  for(let [a,b] of schoolLines)Q(sc(a),sc(b),0,6.9,C,.22,'School wall');
  for(let y of [3.7,7.1])for(let [j,r] of [schoolWing,crossWing].entries())P('School floor',r,y,.21,C,[...(j?[schoolWing]:[]),...(y>4?[outerA,outerB]:[])]);
  for(let r of [...holesA,...holesB])F(R(...inMetres(r)),(a,b,k)=>{if(k!==2)Q(a,b,7.1,20.9,C,.2,'Stair wall')});
 for(const [a,b] of [[[265,108],[265,179]],[[382,198],[382,280]],[[500,104],[500,280]],[[697,198],[697,281]],[[739,101],[739,179]],[[108,456],[191,456]],[[211,456],[294,456]],[[108,539],[191,539]],[[211,584],[293,584]],[[108,712],[191,712]],[[211,748],[293,748]]])Q(plan(a),plan(b),7.1,18.3);
 }else{
  Q([52.4,29.35],[21.7,57],-10.3,0,'#bdb8a8',.15,'Theatre limestone');
  for(let r of [schoolWing,crossWing])for(let [y,Y] of [[0,3.7],[3.7,7.1]])line(r,y,Y,1.63,.38,.62,clay);
  for(let r of [upperA,upperB])P('Roof finish',r,21.2,.1,M);
 }
 for(let j=0;j<6;j++){
  const y=levels[j],up=j>=4;
  for(let [r,holes] of [[up?upperA:outerA,holesA],[up?upperB:outerB,holesB]]){
   const cuts=holes.map(q=>R(...inMetres(q)));
   if(!v){
    P('Housing slab',r,y,.2,C,j===5?[]:cuts);
    if(up)F(r,(a,b,i,l)=>{if(j===4)for(let f of div(0,1,Math.ceil(l/6)))U(I(a,b,f),18.3,20.9,C,.22)});
   }else if(j<5)F(r,(a,b,i,len)=>{
    const court=(r===outerA||r===upperA)?i>=2&&i<=4:i>=1&&i<=3;
    if(court){G(a,b,y,y+2.8,len/1.65,V,D,'Apartment glazing');return}
    pairs(div(0,1,Math.max(1,Math.round(len/3.85))),(l,h)=>{
     const u=l+(h-l)*.27,t=l+(h-l)*.69;
     for(let [s,e] of [[l,u],[t,h]])Q(I(a,b,s),I(a,b,e),y,y+2.8,clay,.15,'Street cladding');
     face(I(a,b,u),I(a,b,t),y,y+2.8,1,.34,.48,clay);
    });
   });
  }
  if(j===5)break;
  for(let [i,poly] of (up&&(v||j>4)?[upperNorth,upperWest]:[northBalcony,westBalcony]).entries()){
   const back=q=>i?[up&&(v||j>4)?upperB[2][0]:outerB[1][0],q[1]]:[q[0],up&&(v||j>4)?upperA[2][1]:outerA[2][1]];
   F(poly,(a,b,k,len)=>{
    if(!v){
     const p=[a,b,back(b),back(a)].filter((u,i,arr)=>d(u,arr[(i+1)%4])>.005);
     if(p.length>=3)P('Balcony extension',p,y,.2);
    }else{
     const count=Math.max(1,Math.round(len/1.8)),p=([u,z])=>[a[0]+(b[0]-a[0])*u/len-(b[1]-a[1])*z/len,a[1]+(b[1]-a[1])*u/len+(b[0]-a[0])*z/len];
     for(let h of [y+.05,y+2.70])H('Shutter track',a,b,h,D,.1,.10);
     for(let m=0;m<count;m++){
      const q=shutterPair(m*len/count,len/count,(m+j+k)%4===0);
      pairs(q,(u,v)=>Q(p(u),p(v),y+.09,y+2.66,'#aebcbf',.035,'Folding leaf'));
     }
    }
   },false);
  }
 }
}

const record={
 "title": "Îlot M9-C",
 "architect": "[bp] Architectures",
 "system": "Glazed terracotta street elevations and folding aluminium courtyard shutters",
 "sources": [
  {
   "label": "Architect · press book, plans pp. 11–14 and specifications p. 19",
   "url": "https://bfv.team/media/pages/projects/superposition/612fb540ee-1724961029/dossier-de-presse-m9-c.pdf"
  },
  {
   "label": "Apartment floor plan · triangular balconies and adjacent wings",
   "url": "https://drive.google.com/open?id=1LbOmqamSKoEEDG8DocIyICg8N-qhUple"
  },
  {
   "label": "Detail B · numbered balcony and shutter assembly",
   "url": "https://drive.google.com/open?id=1Yrt_2NbzBHCmrjKdHkVqBoOyFlN-xDei"
  },
  {
   "label": "Section A · theatre, school and apartment levels",
   "url": "https://drive.google.com/open?id=1L-0ek3cIKNkLhxrMptnto8JKy1l4RE0q"
  },
  {
   "label": "Section B · railway, theatre excavation and two parking decks",
   "url": "https://drive.google.com/open?id=1SQyjphoMJNh2IOMe7TXh1rtycyDMz6DQ"
  },
  {
   "label": "High-level plan · housing setbacks",
   "url": "https://drive.google.com/open?id=17QWCUQNW1xIxMEUqHIORIiK17afxo3pe"
  },
  {
   "label": "Theatre-level plan · auditorium and adjoining railway",
   "url": "https://drive.google.com/open?id=1TiK5lyNXX8h2R0O_V5WfmPrFETIrC1vQ"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
