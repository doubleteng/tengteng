import {assembly} from '../assembly.js';
const pitch=2.38, steel='#444c4f',rubber='#373d3c',gray='#c4c8c6',glass='#9cbac2', white='#e5e1d1',yellow='#dfb828',red='#ba4835',green='#487f67',black='#3d4448';
const perimeter=[[30,1],[102,1],[102,38],[270,38],[270,123],[174,123],[174,110],[148,110],[148,124],[126,124],[126,86],[101,86],[101,62],[78,62],[78,85],[54,85],[54,62],[30,62]];
const point=(p,y)=>[(p[0]-30)*pitch/24,y,(p[1]-1)*pitch/24];
const floors=[
 perimeter,
 [[82,656],[190,656],[190,709],[441,709],[441,837],[300,837],[300,817],[261,817],[261,838],[226,838],[226,782],[153,782],[153,819],[117,819],[117,783],[82,783]].map(([x,y])=>[30+(x-82)*240/359,1+(y-656)*240/359])
];
const colours={W:white,G:green,Y:yellow,R:red,B:black,T:glass,C:'#b0afa8'};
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
function buildFromPlans({g,v,C,S,M,V,D,R,A,I,d,F,div,pairs,P,B,H,E,U,Q,wall,G,ribs,stair,roof}){
 const rings=floors.map(r=>r.map(q=>{const [x,,z]=point(q,0);return [x,z]})),basement=[[64,68],[355,68],[355,104],[438,104],[438,240],[269,240],[269,357],[230,357],[230,240],[146,240],[146,202],[64,202]].map(([x,z])=>[(x-82)*23.8/359,(z-68)*23.8/359]);
 const hole=R(16.55,18.92,6.56,8.40),well=R(1.18,6.01,1.18,5.88);
 if(!v){
  P('Basement',basement,-2.68,.22);wall(basement,-2.68,0);
  for(let [k,y] of [0,pitch,2*pitch].entries()){
   const r=rings[k?1:0],cuts=k===1?[hole,well]:[hole];
   P('Module deck',r,y,k?.12:.20,C,cuts);
   E('Module perimeter',r,y-.065,S,.12,.13);
   if(k)for(let axis of [0,1])ribs(r,axis,div(pitch,pitch*(axis?5:9),axis?4:8),y-.12,S,.12,.12,'Module girder',cuts);
   stair(16.55,18.92,6.56,8.4,k?y-pitch:-2.68,y,S,.32);
  }
  for(let x of [712,790,867])for(let z of x===712?[121,201]:[121,201,277,355]){
   let [p,,q]=point([x*280/900,z*280/900],0);U([p,q],0,4.76,S,.12);
  }
  const x=9.52,X=11.702,m=(x+X)/2,l=12.197,r=l+7.85;
  P('Ramp landing',R(x,X,r,r+.84),pitch,.16);
  for(let [u,t,y] of [[x,m,0],[m,X,4.76]]){
   roof('Access ramp',[u,y,l],[t,y,l],[u,pitch,r],[t,pitch,r],.16,C);
   B('Ramp edge',[y?t:u,l],[y?t:u,r],y+.42,pitch+.42,C,.115,1.05);
  }
  Q([x,r],[X,r],0,pitch-.16,C,.2,'Landing support');
 }else P('Terrace surface',rings[1],4.83,.07,M,[hole]);
 rings.forEach((r,k)=>F(r,(a,b,j,len)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],long=Math.abs(dx)>Math.abs(dz),type=long?(dx>0?'pool':'ramp'):(dz>0?'glazed':'colour');
  const span=long?2.38:12.2/(type==='colour'?5:4.5),idx=long?0:1,lo=Math.min(a[idx],b[idx])/span,hi=Math.max(a[idx],b[idx])/span;
  const p=s=>I(a,b,(s*span-a[idx])/(b[idx]-a[idx]));
  if(!v){
   for(let s of [lo,hi,...Array.from({length:10},(_,i)=>i).filter(i=>i>lo&&i<hi)])U(p(s),pitch*k,pitch*(k+1),S,.12,.12,'Steel module post');
   H('Module sill',a,b,pitch*k+.06,S,.12,.12);
   if(!k)H('Module head',a,b,pitch-.06,S,.12,.12);
  }else for(let [x,X,y,Y,c] of schedule(type)){
   const l=Math.max(lo,x),r=Math.min(hi,X),u=Math.max(k,y),t=Math.min(k+1,Y);
   if(r-l>.001&&t-u>.001)Q(p(l),p(r),u*pitch,t*pitch,colours[c],c==='T'?.024:.0733,c==='T'?'Glass infill':'Enamel infill');
  }
 }));
 for(let j=0;j<2;j++){
  const x=3.55+14.3*j,tip=(a,b)=>[x+a,8.37+(j?-1:1)*.8*(Math.abs(a)-Math.abs(b))/6,5.9+b];
  for(let l of [-6,6])for(let r of [-6,6]){
   const a=tip(0,0),b=tip(l,0),c=tip(l,r),d=tip(0,r);
   if(!v){
    for(let [u,w] of [[a,b],[a,d],[a,c],[c,b],[c,d]])g.beam('Folded roof rib',u,w,.05,.21,S);
   }else g.plate('Steel canopy plate',[a,b,c,d],[0,-.005,0],M);
  }
  if(!v)for(let [u,w] of [[j?6:-6,0],[0,-6],[0,6]]){
   const q=tip(u,w),p=[q[0],q[2]];
   if(q[1]>8.37){
    g.tube('Canopy column',A(p,0),q,.11,S);
    if(p[0]<0)P('Canopy bearing at grade',R(p[0]-.24,p[0]+.24,p[1]-.24,p[1]+.24),0,.24,C);
   }
   else wall(R(p[0]-.21,p[0]+.21,p[1]-1.13,p[1]+1.13),0,q[1],S,.018,'Steel wall');
  }
 }
 for(let z of [-.1,5.9]){
  const pt=(x,z)=>[x,8.37+(x<10?1:-1)*(.8-Math.abs(5.9-z)*.8/6),z];
  let a=pt(9.55,z),b=pt(11.85,z),c=pt(11.85,z+6),d=pt(9.55,z+6);
  if(!v)for(let [u,w] of [[a,b],[c,d],[a,c]])g.beam('Link rib',u,w,.1,.16,S);
  else for(let f of [[a,b,c],[a,c,d]])g.plate('Canopy link',f,[0,-.006,0],M);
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
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
