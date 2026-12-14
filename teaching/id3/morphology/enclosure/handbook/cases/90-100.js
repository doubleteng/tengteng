import {assembly} from '../assembly.js';
import {boundary,edge,face,floor,rect,slabWithVoids,vNote} from './panel-geometry-four.js';
const scale=.131;
const point=([x,z])=>[(x-450)*scale,(z-280)*scale];
const plan=points=>points.map(point);
const perimeter=plan([[83,103],[453,103],[453,309],[674,309],[749,116],[821,144],[701,444],[373,444],[373,239],[223,239],[223,444],[83,444]]);
const liftVoids=[plan(rect(426,188,11,11)),plan(rect(426,205,11,11))];
const warehouse=plan([[482,102],[683,102],[637,252],[482,252]]);
const roofs=[
  [[83,103],[148,168],[148,444],[83,444]],
  [[148,168],[410,178],[372,239],[223,239]],
  [[410,178],[453,103],[453,309],[414,383]],
  [[414,383],[688,383],[701,444],[373,444]],
  [[674,309],[749,116],[784,130],[688,383]]
].map(plan);
const slopes=[
 [[83,103],[453,103],[410,178],[148,168]],
 [[223,239],[223,444],[148,444],[148,168]],
 [[373,444],[373,239],[410,178],[414,383]],
 [[453,309],[674,309],[688,383],[414,383]],
 [[821,144],[701,444],[688,383],[784,130]]
].map(plan);
const L=[0,3.7,6.65,9.6,12.55,15.5,18.45,21.4];
function buildFromPlans({g,v,C,S,T,M,V,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,roof}){
 const coal='#343a40',brick='#aa7861',mill=[0,3.5,7,10.5,14];
 const centers=[[72,132],[121,132],[159,132],[224,132],[436,132],[451,147],[72,204],[120,204],[159,204],[451,191],[72,255],[120,255],[159,255],[451,264],[72,307],[120,307],[159,307],[391,307],[437,307],[451,291],[72,358],[120,358],[159,358],[437,336],[451,350],[504,350],[518,336],[555,350],[569,336],[621,336],[72,409],[120,409],[159,409],[503,401],[555,401],[606,401],[72,465],[120,465],[159,465],[452,451],[467,465],[489,465],[504,451],[540,465],[555,451],[591,465],[606,451],[733,138],[764,151],[784,214],[725,246],[765,262],[706,294],[746,310],[686,342],[728,358],[668,389],[709,406],[657,452],[688,457]];
 const entries=[[[163,170],[220,143],[374,143],[440,183],[440,263],[221,263],[221,411],[162,411]],[[375,357],[452,357],[452,432],[375,466]],[[685,340],[723,209],[735,214],[818,172],[766,326]]].map(r=>r.map(([x,z])=>point([x,z-23])));
 if(!v){
  for(let q of entries)P('Shop floor',q,0,.22);
  wall(warehouse,-1.9,0,C,.5,'Rubble foundation');P('Cellar',warehouse,-1.9,.2);
  mill.forEach(y=>P('Plank deck',warehouse,y,.11,'#d3a271'));
  for(const f of [.32,.68]){
   const p=I(warehouse[0],warehouse[3],f),q=I(warehouse[1],warehouse[2],f);
   for(const u of [.2,.4,.6,.8])U(I(p,q,u),0,13.89,T,.33);
   for(let y of mill.slice(1))H('Mill girder',p,q,y-.27,T,.31,.32);
  }
  for(const [x,z] of centers){
   let base=point([x,z-23]),head=base;
   if(x===72)head=point([85,z-23]);
   if(z===336&&x>452&&x<660)head=point([x,322]);
   if(x===733)head=point([751,120]);
   if(x===764)head=point([769,127]);
   if(d(base,head)>.01){
    g.plate('Inclined concrete column',R(base[0]-.21,base[0]+.21,base[1]-.245,base[1]+.245).map(q=>A(q,0)),[head[0]-base[0],3.49,head[1]-base[1]],C);
   }else U(base,0,3.49,C,.42,.49,'Concrete column');
  }
  for(const r of liftVoids)F(r,(a,b,j)=>{if(j!==3)Q(a,b,0,21.4);else pairs(L,(y,Y)=>Q(a,b,y+2.12,Y));});
  for(let j=1;j<=5;j++)P('Apartment slab',perimeter,L[j],.21,C,liftVoids);
  for(const [a,b] of [[[149,168],[447,168]],[[148,174],[148,442]],[[445,172],[445,379]],[[447,379],[681,379]],[[681,378],[776,138]]])Q(point(a),point(b),3.7,15.5);
  for(let r of roofs){
   for(let y of L.slice(6))P('Upper wing',r,y,.20,C,liftVoids);
   F(r,(a,b,k,len)=>{
    H('Roof edge',a,b,21,C,.24,.4);
    for(let u of div(0,1,Math.ceil(len/5)))U(I(a,b,u),15.5,21,C,.22);
   });
  }
  for(let [a,b,c,d] of slopes)P('Setback terrace',[I(a,d,.5),I(b,c,.5),c,d],18.45,.2);
  const a=point([658,183]),b=point([713,205]),m=I(a,b,.5);
  for(let j=1;j<=4;j++){
   const w=mill[j],y=L[j];
   B('Connecting walk',a,b,w-.085,y-.085,S,1.17,.17);
   if(j<4)B('Alley stair',b,a,y,w+3.5,S,1.17,.18);
  }
 }else{
  for(let r of entries)line(r,0,3.7,1.7,.14,.46,D);
  F(perimeter,(a,b,k,len)=>{
   const n=Math.max(1,Math.round(len/3.3));
   pairs(L.slice(1,6),(y,Y,j)=>pairs(div(0,1,n),(l,r,i)=>{
    const p=I(a,b,l),q=I(a,b,r);
    if((i+j)%2)face(p,q,y,Y,2,.51,.45,coal);
    else Q(p,q,y,Y,coal,.17,'Folded black metal');
    for(let u of [l,(l+r)/2])U(I(a,b,u),y,Y,D,.13,.23,'Flashing edge');
   }));
  });
  for(let r of roofs){for(let j of [5,6])line(r,L[j],L[j+1],1.8,.49,.48,coal);P('Roof membrane',r,21.48,.08,D);}
  for(let [a,b,c,d1] of slopes){
   for(let k of div(0,1,Math.ceil(d(a,b)/.6)))B('Sloped screen blade',I(a,b,k),I(d1,c,k),15.5,21.4,D,.11,.21);
  }
 }
 F(warehouse,(a,b,i)=>pairs(mill,(y,Y)=>pairs(div(0,1,[6,5,5,5][i]),(l,h)=>{
  const m=l+.32*(h-l),p=I(a,b,l),q=I(a,b,m),r=I(a,b,h);
  if(!v){Q(p,q,y,Y,brick,.36,'Brick pier');Q(q,r,y,y+.94,brick,.36,'Brick sill');Q(q,r,Y-.44,Y,brick,.36,'Brick lintel');}
  else G(q,r,y+.94,Y-.44,2,V,S,'Mill window',[Y-1.17]);
 })));
}

const record={
 "title": "90/100 Alexander",
 "architect": "5468796 Architecture",
 "system": "Finger-jointed brake-formed metal",
 "sources": [
  {
   "label": "5468796 · project and street elevations",
   "url": "https://5468796.ca/about/?pro_no=0258"
  },
  {
   "label": "Architect’s cladding schematic · A–H",
   "url": "https://drive.google.com/open?id=1otvjrTcL1TItTiS76k-9BiKLmc1Whv-s"
  },
  {
   "label": "Project plans, sections and roof plan",
   "url": "https://drive.google.com/drive/folders/1kT377qZWdZN5TLkbpT1Ww0_jnc9pXuKZ"
  },
  {
   "label": "City of Winnipeg · warehouse structural survey and historic drawings",
   "url": "https://www.winnipeg.ca/ppd/Documents/Heritage/HeritageResourcesReports/Alexander-90-long.pdf"
  },
  {
   "label": "Architectural Record · canted concrete columns and 7 ft 4 in steel blanks",
   "url": "https://www.architecturalrecord.com/articles/18289-the-bend-wraps-an-adapted-winnipeg-warehouse-adding-apartments-and-defining-public-space"
  },
  {
   "label": "Archinect · architect’s construction drawings and completed photographs",
   "url": "https://archinect.com/firms/project/77818/90-100-mixed-use-development/150557629"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
