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
 const ground=([x,z])=>point([83+(x-85)*.99,103+(z-132)*.994]);
 const entryPixels=[[[164,191],[225,145],[378,145],[445,185],[445,266],[225,266],[225,470],[164,470]],[[378,361],[457,361],[457,436],[378,471]],[[685,340],[730,211],[742,216],[826,172],[768,325]],[[457,361],[617,361],[617,474],[457,474]]];
 const entries=entryPixels.map(r=>r.map(ground));
 const centers=[];
 const lineAt=(z,xs)=>xs.forEach(x=>centers.push([x,z]));
 for(let z of [133,206,258,310,361,413,470])lineAt(z,[74,121.5,160.5]);
 lineAt(133,[225,276,327.5,378,441]);lineAt(310,[225,394.5,441.5]);
 for(let z of [150,193,271,294,354,404,456])lineAt(z,[456]);
 lineAt(354,[508.5,560,612,664]);lineAt(405.5,[509,560,612,664]);
 lineAt(456.5,[509,560,612,664]);lineAt(470.5,[472,493,545.5,597,649]);
 lineAt(340,[524,576.5,628.5]);
 centers.push([741,139],[772,151],[793,217],[801,237],[733,249],[774,265],[766,284],[714,297],[754,313],[762,333],[694,345],[735,361],[753,353],[676,393],[716,409],[724,429],[695,461],[678,464]);
 if(!v){
  // Ground slab under the parking columns, open lanes and commercial glazing.
  P('Shop floor',plan([[69,103],[454,103],[454,307],[654,307],[728,101],[821,141],[703,446],[370,446],[370,240],[226,240],[226,446],[69,446]]),0,.22);
  const atGrade=[[[164,193],[164,470]],[[225,145],[225,470]],[[276,145],[276,266]],[[327,145],[327,266]],[[378,145],[378,266]],[[445,185],[445,266]],[[204,206],[377,206]],[[164,258],[225,258]],[[164,310],[225,310]],[[164,361],[225,361]],[[164,412],[225,412]],[[378,361],[378,470]],[[438,361],[438,445]],[[378,412],[438,412]]];
  for(const [a,b] of atGrade)Q(ground(a),ground(b),0,3.31,C,.19,'Ground bearing wall');
  wall(warehouse,-1.9,0,C,.5,'Rubble foundation');P('Cellar',warehouse,-1.9,.2);
  mill.forEach(y=>P('Plank deck',warehouse,y,.11,'#d3a271'));
  for(const f of [.32,.68]){
   const p=I(warehouse[0],warehouse[3],f),q=I(warehouse[1],warehouse[2],f);
   for(const u of [.2,.4,.6,.8]){
    U(I(p,q,u),-1.9,-.43,T,.33,.33,'Cellar timber column');
    U(I(p,q,u),0,13.89,T,.33);
   }
   for(let y of mill)H('Mill girder',p,q,y-.27,T,.31,.32);
  }
  for(const [x,z] of centers){
   let base=ground([x,z]),head=base;
   if(x===74)head=ground([86,z]);
   if(z===340)head=ground([x,344]);
   if(x===741)head=ground([759,146]);
   if(x===772)head=ground([778,154]);
   if([801,766,762,753,724].includes(x))head=ground([829-(z-172)*.398-2,z]);
   if(d(base,head)>.01){
    g.plate('Inclined concrete column',R(base[0]-.21,base[0]+.21,base[1]-.245,base[1]+.245).map(q=>A(q,0)),[head[0]-base[0],3.31,head[1]-base[1]],C);
   }else U(base,0,3.31,C,.42,.49,'Concrete column');
  }
  for(const r of liftVoids)F(r,(a,b,j)=>{if(j!==3)Q(a,b,0,21.4);else pairs(L,(y,Y)=>Q(a,b,y+2.12,Y));});
  for(let j=1;j<=5;j++)P('Apartment slab',perimeter,L[j],j===1?.39:.21,C,liftVoids);
  // Repeated cross walls and both corridor bearings on the apartment plan.
  const stacks=[];
  for(let z of [206,258,310,362,414])for(let [l,r] of [[85,149],[162,225]])stacks.push([[l,z],[r,z]]);
  for(let x of [224,276,327,378])for(let [l,r] of [[132,193],[206,266]])stacks.push([[x,l],[x,r]]);
  for(let x of [457,508,560,612])for(let [l,r] of [[339,400],[414,474]])stacks.push([[x,l],[x,r]]);
  for(let j=0;j<5;j++)stacks.push([[741-j*19,198+j*49],[809-j*19,224+j*49]]);
  stacks.push([[162,206],[162,474]],[[225,206],[405,206]],[[457,340],[457,400]],[[457,400],[655,400]],[[664,414],[749,194]]);
  for(const [a,b] of stacks)Q(ground(a),ground(b),3.7,15.29,C,.185,'Apartment cross wall');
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
  for(let r of entries)line(r,0,3.31,1.7,.14,.46,D);
  F(perimeter,(a,b,k,len)=>{
   if(k===4)return; // The measured end uses the actual folded profiles through every view.
   const n=Math.max(1,Math.round(len/(88*.0254)));
   pairs(L.slice(1,6),(y,Y,j)=>pairs(div(0,1,n),(l,r,i)=>{
    const p=I(a,b,l),q=I(a,b,r),window=(i+j)%2;
    if(window)face(p,q,y,Y-.21,1,.51,.45,coal);
    else Q(p,q,y,Y-.21,coal,.085,'Opaque backing',-.085);
    const pos=t=>I(a,b,t);
    for(const u of [l+.09*(r-l),r-.09*(r-l)])Q(pos(u-.021/len),pos(u+.021/len),y-.1,Y-.045,D,.15,'Vertical carrier',0);
    for(let m=0;m<17;m++){
     if(window&&m>2&&m<13)continue;
     const v=y+(m+.28)*(Y-y)/17,w=(m%2?.075:-.075);
     const a0=pos(l+(i?w+.004:0)/len),a1=pos(r+(i<n-1?w-.004:0)/len);
     const u=(b[1]-a[1])/len,t=(a[0]-b[0])/len;
     const leg=([x,z],h,d)=>[x+u*d,h,z+t*d];
     g.plate('Folded metal strip',[leg(a0,v+.043,.15),leg(a1,v+.043,.15),leg(a1,v+.008,.3532),leg(a0,v+.008,.3532)],[0,-.003,0],(m+i+j)%2?'#4e585c':'#586065');
    }
   }));
  });
  for(let r of roofs){for(let j of [5,6])line(r,L[j],L[j+1],1.8,.49,.48,coal);P('Roof membrane',r,21.48,.08,D);}
  for(let [a,b,c,d1] of slopes){
   for(let k of div(0,1,Math.ceil(d(a,b)/2.235)))B('Sloped screen frame',I(a,b,k),I(d1,c,k),15.5,21.4,D,.075,.12);
   for(let k of div(0,1,34))H('Horizontal screen strip',I(a,d1,k),I(b,c,k),15.5+k*5.9,coal,.203,.034);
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
