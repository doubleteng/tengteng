import {assembly} from '../assembly.js';
const axisX=[0,7.5,14.6,21.3,28.4,35.9], axisZ=[0,4.4,10.9,15.3];
const levels=[127.75,132.75,136.75,140.95,144.95,148.95,152.95,156.95,160.75,164.55,168.35,172.15,175.95,179.75,183.55,187.35,191.15,196.55].map(h=>h-127.75);
const front={
  base:[[104,159],[166,216],[225,272],[280,331],[339,393]],
  office:[[104,158],[167,184],[193,216],[225,272],[281,304],[313,330],[339,392]],
  hotel:[[104,127],[137,158],[168,183],[194,216],[225,241],[256,272],[282,303],[313,328],[339,359],[370,392]],
  apt:[[104,132],[145,158],[167,182],[186,211],[225,239],[246,272],[286,312],[317,333],[339,352],[366,393]],
  top:[[104,132],[145,151],[170,191],[195,218],[223,246],[252,273],[281,302],[306,326],[346,354],[366,392]]};
const end={
  base:[[598,609],[620,671]],
  office:[[562,584],[590,612],[620,642],[649,671]],
  hotel:[[562,571],[577,584],[610,623],[649,671]],
  apt:[[562,585],[595,609],[625,633],[649,671]],
  top:[[562,569],[577,585],[596,603],[625,641],[649,671]]};
const opposite={
 base:[],office:[[179,253],[265,295],[353,365],[376,389],[400,410],[464,494],[505,578]],
 hotel:[[179,200],[212,232],[244,254],[275,295],[353,366],[376,388],[400,411],[464,484],[505,516],[527,548],[560,580]],
 apt:[[179,200],[222,232],[244,254],[275,295],[353,366],[376,388],[400,411],[464,484],[505,516],[560,580]],
 top:[[179,200],[222,232],[244,254],[275,295],[353,366],[376,388],[400,411],[464,484],[505,516],[527,538],[560,580]]};
const otherEnd={
 base:[],office:[[29,42],[46,56],[65,77],[80,89]],hotel:[[29,42],[48,56],[66,72],[79,89]],
 apt:[[29,42],[45,55],[67,72],[76,81],[85,90]],top:[[29,42],[47,55],[67,72],[76,81],[85,90]]};
const bands=[
 [793,718,730,792,'base'],
 [718,684,696,714,'office'],[684,651,663,680,'office'],[651,617,630,647,'office'],[617,584,597,614,'office'],[584,551,564,582,'office'],
 [551,519,532,548,'hotel'],[519,488,500,516,'hotel'],[488,456,470,485,'hotel'],[456,425,438,453,'hotel'],
 [425,394,405,424,'apt'],[394,362,373,392,'apt'],[362,330,342,360,'apt'],[330,300,310,329,'apt'],[300,269,279,299,'apt'],
 [269,222,247,267,'top']];
function buildFromPlans({g,v,C,S,T,L,M,V,W,D,R,A,I,d,F,div,pairs,P,B,H,J,E,U,Q,wall,G,face,line,infill,ribs,stair}){
 const deck=R(0,35.9,0,15.3),shaft=[[11.33,0],[24.56,0],[24.56,4],[20.89,4],[20.89,3.06],[15.12,3.06],[15.12,4],[11.33,4]],roof=R(8,27.9,6.3,15.3),pine='#a47046';
 if(!v){
  P('Base slab',R(-.40,36.3,-.6,15.9),0,.4);
  for(const x of axisX){
   const outer=x===0||x===35.9;
   for(const z of outer?[0,7.65,15.3]:axisZ){
    const c3=(x===7.5||x===28.4)&&(z===4.4||z===10.9),corner=outer&&z!==7.65;
    if(c3)U([x,z],0,33,T,.725,.81,'Lower glulam column');
    U([x,z],c3?33:0,68.8,T,(x===14.6||x===21.3)&&!z?.215:.625,corner?1.485:c3?.63:.625,'Glulam column');
   }
  }
  const brace=(a,b,ys)=>pairs(ys,(y,Y,j)=>B('Glulam wind brace',j%2?b:a,j%2?a:b,y,Y,'#985637',.625,a[0]===b[0]?.99:.495));
  for(let x of [0,35.9])brace([x,0],[x,15.3],[0,4,8,13,17].map(j=>levels[j]));
  for(let z of [0,15.3])brace([7.5,z],[28.4,z],[0,...[2,5,8,11,14].map(j=>(levels[j]+levels[j+1])/2),68.8]);
  const xs=[11.33,15.12,17.02,18.93,20.89,24.56];
  xs.forEach((x,j)=>Q([x,0],[x,j<2||j>3?4:3.06],0,69.9,L,[.22,.18,.16,.16,.18,.22][j],'Timber shaft wall'));
  P('Timber core cap',shaft,70.1,.2,L);
  pairs(levels,(y,Y,j)=>{
   const wood=j<10,t=wood?.031:.30;
   P(wood?'LVL deck':'Concrete floor',deck,Y,t,wood?L:C,[shaft]);
   if(wood)for(let k=0;k<26;k++){
    const z=.1+.6*k;
    const segments=z<3.06?[[0,11.33],[24.56,35.9]]:z<4?[[0,11.33],[15.12,20.89],[24.56,35.9]]:[[0,35.9]];
    for(let [a,b] of segments)pairs([a,...axisX.filter(x=>x>a&&x<b),b],(x,X)=>{
     let l=x+(axisX.includes(x)?x===0?.3125:.1975:0),r=X-(axisX.includes(X)?X===35.9?.3125:.1975:0);
     H('Deck rib',[l,z],[r,z],Y-.211,T,.066,.36);H('Lower flange',[l,z],[r,z],Y-.415,T,.148,.048);
    });
   }
   for(let x of axisX){
    const outer=!x||x===35.9;
    pairs(outer?[0,7.65,15.3]:axisZ,(l,r,k)=>{
     const depth=outer&&wood?.439:!outer&&k===1?wood?.675:.72:.585;
     H('Glulam floor beam',[x,l],[x,r],Y-t-depth/2,T,wood&&!outer?.395:.625,depth);
    });
   }
   pairs(xs,(x,X,k)=>{
    const steps=k===0||k===4,z=steps?4:3.06,m=(x+X)/2;
    for(let [l,r] of [[x,m-.58],[m+.58,X]])Q([l,z],[r,z],y,Y,L,.14,'Shaft return');
    Q([m-.58,z],[m+.58,z],y+2.14,Y,L,.14,'Shaft lintel');
    if(steps)stair(x+.08,X-.08,0,4,y,Y,L,.83);
   });
   for(let z of [0,15.3])H('Façade edge beam',[0,z],[35.9,z],Y-t-.22,T,.23,.44);
  });
  for(let x of [0,7.5,28.4,35.9]){
   for(const [z,Y] of [[0,85.085],[7.65,79.29],[15.3,73.5]])U([x,z],68.8,Y,T,.625,.63,'Pergola post');
   for(let [y,Y,z] of [[85.085,73.5,15.3],[79.29,79.29,7.65],[73.5,73.5,15.3]])B('Pergola beam',[x,0],[x,z],y,Y,T,.625,.63);
  }
  for(let [y,z] of [[85.085,0],[79.29,0],[73.5,15.3]]){
   H('Crown tie',[0,z],[35.9,z],y,T,.625,.63);
   if(y===73.5)for(let x of [0,35.9])B('Pergola knee',[x,z],[x?30.1:5.8,z],y,68.8,T,.625,.63);
  }
  for(let x of [8,14.6,21.3,27.9]){
   for(let z of [6.3,15.3])U([x,z],68.8,72.2,T,.3);
   H('Roof cross beam',[x,6.3],[x,15.3],72.4,T,.24,.40);
  }
  P('Terrace room deck',roof,72.8,.20,L);
 }else{
  for(const [a,b,pattern,l,r] of [[[36.3,15.9],[-.4,15.9],front,93,404],[[-.4,-.6],[-.4,15.9],end,545,686],[[-.4,-.6],[36.3,-.6],opposite,163,596],[[36.3,15.9],[36.3,-.6],otherEnd,20,100]]){
   const p=u=>I(a,b,(u-l)/(r-l));
   bands.forEach(([base,head,top,sill,kind],j)=>{
    const y=j?levels[j+1]:0,Y=levels[j+2],h=Y-y;
    let u=l;
    const wallField=(a,b,label)=>{
     const len=d(a,b);if(len<.003)return;
     const sign=a[0]===b[0]?-1:1;
     const layer=(x,X,y0,y1,c,t,n,z)=>Q(I(a,b,x/len),I(a,b,X/len),y0,y1,c,t,n,sign>0?z:-z-t);
     layer(0,len,y,Y,pine,.019,label,.096);
     layer(0,len,y,Y,'#c5bfb3',.0125,'Exterior gypsum board',.0425);
     layer(0,len,y,Y,'#c7b273',.1575,'Insulation between timber studs',-.115);
     layer(0,len,y,Y,'#66877e',.0002,'Air and vapour control layer',-.1152);
     layer(0,len,y,Y,'#dad5c6',.0125,'Interior gypsum',-.1277);
     for(let u=0;u<len;u+=.6){
      const X=Math.min(len,u+.045);
      layer(u,X,y,Y,T,.019,'Vertical counterbatten',.055);
      layer(u,X,y,Y,T,.1575,'Timber wall stud',-.115);
     }
     for(let v=y+.08;v<Y-.03;v+=.6)layer(0,len,v-.03,v+.03,T,.022,'Horizontal board support',.074);
    };
    for(const [m,n] of (pattern[kind].length?pattern[kind]:pattern.office)){
     wallField(p(u),p(m),'Pine wall element');
     face(p(m),p(n),y,Y,kind==='base'?3:Math.max(1,Math.round(d(p(m),p(n))/3)),h*(base-sill)/(base-head),h*(top-head)/(base-head),pine,D,V,'Inset window',.32);u=n;
    }
    wallField(p(u),b,'Wall end');
   });
  }
  line(roof,68.8,72.6,1.6,.2,.35,pine);
  P('Terrace floor',R(-.4,36.3,-.6,15.9),68.88,.08,M);
  P('Roof covering',roof,72.89,.09,M);
 }
 for(let j=11;j<=16;j++)for(const [a,b] of j===16?[[47,216],[664,833]]:[[46,168],[212,365],[365,515],[515,668],[711,834]]){
  const x=36.3-36.7*(b-33)/813,X=36.3-36.7*(a-33)/813,y=levels[j];
  if(!v){
   P('Balcony deck',R(x,X,15.3,18.21),y,.15,L);
   for(let u of [x,X])g.tube('Balcony hanger',[u,y,18.13],[u,levels[j+1]-.47,15.3],.022,S);
  }else F([[x,15.9],[x,18.21],[X,18.21],[X,15.9]],(a,b)=>Q(a,b,y,y+1.05,V,.024,'Guard glass'),false);
 }
}

const record={
 "title": "Mjøstårnet",
 "architect": "Voll Arkitekter",
 "system": "Prefabricated timber wall cassettes on a glulam tower",
 "sources": [
  {
   "label": "Moelven / WCTE · structural axonometric, dimensioned axes and member schedule, figs. 4–5",
   "url": "https://www.moelven.com/contentassets/45063567b84944dab52c6d890dceb38f/wcte2023-mjostarnet.-the-worlds-tallest-timber-building.pdf#page=2"
  },
  {
   "label": "Course drawings · tower elevations and typical floor plan",
   "url": "https://drive.google.com/drive/folders/1LxbqSW4eftosAHVGWxj3VKvw96eEKdNJ"
  },
  {
   "label": "Moelven · photographs of prefabricated façade elements",
   "url": "https://drive.google.com/file/d/1Z5DnuxYkMmSalqBGjK9d6aMqRCw9ujpk/view"
  },
  {
   "label": "Gottstein Fellowship · exterior wall build-up and erection photographs, p. 15",
   "url": "https://gottsteintrust.org/upload/documents/projects-reports/240911091828_240428_Strang_GottsteinFundReport.pdf#page=15"
  },
  {
   "label": "Long B and end A · dimensioned pair of elevations",
   "url": "https://drive.google.com/file/d/1S_kEYXLW5MI0vHtymRHZ4RFT_OiVnD3Y/view"
  },
  {
   "label": "Long A · photographed window groups and stair glazing",
   "url": "https://drive.google.com/file/d/1vkH_e4Sy8_hhUYJpi_sbilpzdWUrWFIh/view"
  },
  {
   "label": "End B · less certain photo-based apertures",
   "url": "https://drive.google.com/file/d/1eSpFvMaBOK1MNm2m5HJK78N0o0d9BXxs/view"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
