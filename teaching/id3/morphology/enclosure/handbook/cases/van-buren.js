import {assembly} from '../assembly.js';
const scale=.3048*160/112;
const wings=[
 {points:[[530,181],[582,196],[526,358],[470,358]],closed:[0,.555],skew:.070,height:7.0},
 {points:[[588,198],[589-11,240],[751,289],[762,246]],closed:[.267,.794],skew:0,height:6.1},
 {points:[[412,367],[412,414],[502,414],[521,367]],closed:[0,.816],skew:.144,height:5.7}];
function mapper(w){
 const [a,b,c,d]=w.points;
 return (s,t,h)=>{
  const top=[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t],bottom=[d[0]*(1-t)+c[0]*t,d[1]*(1-t)+c[1]*t];
  return [((top[0]*(1-s)+bottom[0]*s)-412)*scale,h,((top[1]*(1-s)+bottom[1]*s)-181)*scale];
 };
}
function enclosed(w){
 const roof=mapper(w);
 return (s,t,h)=>roof(s+t*w.skew*(s-w.closed[0])/(w.closed[1]-w.closed[0]),t,h);
}
const apertureCentres=[
 [[.458,.115],[.530,.069],[.451,.315],[.535,.264],[.466,.515],[.548,.573],[.478,.766],[.563,.868],[.676,.93],[.749,.833],[.81,.93],[.835,.591],[.854,.757],[.893,.111],[.958,.174],[.898,.266],[.96,.34],[.916,.515],[.944,.83],[.978,.77]],
 [[.020,.147],[.076,.213],[.143,.13],[.21,.046],[.398,.102],[.303,.26],[.367,.412],[.07,.445],[.30,.575],[.40,.736],[.07,.762],[.30,.895],[.074,.95],[.02,.676]],
 [[.42,.118],[.60,.185],[.917,.19],[.446,.402],[.783,.398],[.638,.532],[.948,.535],[.83,.68],[.47,.754],[.667,.82],[.973,.80]]
];
const rooflights=apertureCentres.map((cells,wi)=>cells.map(([s,t])=>{
 const halfS=wi===2&&s>.96?.024:[.023,.025,.044][wi],halfT=[.018,.02,.019][wi];
 return [Math.max(.004,s-halfS),Math.min(.996,s+halfS),Math.max(.004,t-halfT),Math.min(.996,t+halfT)];
}));
const lowOpen=[[183,203],[229,239],[283,303],[318,333],[358,377],[403,413],[428,438],[483,502],[518,533],[558,568],[583,603],[617,628],[667,678],[703,717]];
const highOpen=[[213,218],[258,268],[313,318],[413,418],[458,468],[513,518],[617,628],[658,668],[713,718]];
export {wings,lowOpen,highOpen};
export function footprint(w){
 const f=enclosed(w),[a,b]=w.closed;
 return [[a,0],[b,0],[b,1],[a,1]].map(([s,t])=>{const [x,,z]=f(s,t,0);return [x,z]});
}
// Positive distance offsets both adjacent face planes towards the interior.
export function inset(r,d){
 const n=r.map(([x,z],i)=>{
  const b=r[(i+1)%4],u=b[0]-x,v=b[1]-z,L=Math.hypot(u,v);
  return [-v/L,u/L];
 });
 const sign=Math.sign(n[0][0]*n[1][1]-n[0][1]*n[1][0]);
 return r.map((a,i)=>{
  const u=n[(i+3)%4],v=n[i],k=d*sign/(1+u[0]*v[0]+u[1]*v[1]);
  return a.map((x,j)=>x+k*(u[j]+v[j]));
 });
}
function buildFromPlans({g,v,C,S,M,V,D,P,A,R}){
 function steel(name,a,b,y,w,h,tw=.011,tf=.018){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),r=w/2,t=tw/2,H=h/2;
  const profile=[[-r,-H],[r,-H],[r,tf-H],[t,tf-H],[t,H-tf],[r,H-tf],[r,H],[-r,H],[-r,H-tf],[-t,H-tf],[-t,tf-H],[-r,tf-H]];
  g.plate(name,profile.map(([x,v])=>[a[0]+x*dz/len,y+v,a[1]-x*dx/len]),[dx,0,dz],S);
 }
 for(const [i,w] of wings.entries()){
  const p=mapper(w),y=w.height,cuts=rooflights[i],base=footprint(w);
  const point=(a,b)=>{const [x,,z]=p(a,b,0);return [x,z]};
  const quad=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]].map(q=>point(...q));
  const r=quad(0,1,0,1),holes=cuts.map(o=>quad(...o)),frames=holes.map(q=>inset(q,-.067));
  if(!v)frames.forEach(q=>P('Roof opening tool',q,y+.10,.25,S));
  if(v){
   P('Roof skin',r,y+.08,.08,M);
   P('Canopy fascia',inset(r,-.004),y+.08,.76,M,[r]);
   holes.forEach((q,j)=>{
    P('Rooflight curb',frames[j],y+.244,.244,D,[q]);
    P('Rooflight',frames[j],y+.29,.046,V);
   });
   continue;
  }
  P('Interior floor',inset(base,.13),0,.20);
  P('Roof deck',r,y,.12,D);
  holes.forEach((q,j)=>P('Rooflight trimmer',frames[j],y,.12,S,[q]));
  // A flush edge channel shares the deck soffit and stays inside the fascia.
  P('Canopy perimeter',r,y-.12,.20,S,[inset(r,.105)]);
  const lines=[[.214,.426,.67,.90],[.18,.355,.62,.83],[.074,.31,.61,.895]][i];
  for(const t of lines){
   steel('Canopy girder',point(.005,t),point(.995,t),y-.49,.25,.34);
   // Keep posts on their girder, clear of the inclined room ends.
   const end=w.closed[1]+w.skew*t;
   const stations=[[.064,.19,.32,.45,end-.041,end+.05,.78,.87,.955],
    [.042,.115,.195,.318,.452,.59,.735,.855,.955],
    [.072,.243,.416,.59,.745,.962]][i];
   for(const s of stations){
    if(Math.abs(s-end)<.031)continue;
    const q=point(s,t),[x,z]=q,out=s<w.closed[0]||s>end,h=out?.46:0;
    const square=w=>R(x-w,x+w,z-w,z+w);
    if(out)P('Column bearing at grade',square(.28),h,h+.4,C);
    P('Base plate',square(.18),h+.025,.025,S);
    g.tube('Steel column',A(q,h+.025),A(q,y-.685),.11,S);
    P('Head plate',square(.16),y-.66,.025,S);
   }
  }
  // Frame each bay independently. A cross member may move along the
  // girder to clear a skylight, but never terminates in the opening.
  for(let j=0;j<3;j++){
   const l=j?lines[j]:.008,h=j===2?.992:lines[j+1],N=[21,21,13][i];
   const avoid=cuts.filter(([a,b,c,d])=>d>=l&&c<=h);
   const stations=[];
   for(let k=0;k<=N;k++){
    const target=.009+.982*k/N;
    const choices=[target,...avoid.flatMap(([a,b])=>[a-.006,b+.006])].filter(s=>
     s>=.008&&s<=.992&&!avoid.some(([a,b])=>s>a-.0059&&s<b+.0059));
    choices.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target));
    if(choices.length&&!stations.some(s=>Math.abs(choices[0]-s)<.009))stations.push(choices[0]);
   }
   for(const s of stations)steel('Cross beam',point(s,l),point(s,h),y-.22,.15,.20);
  }
 }
}

const record={vanBuren:true,
 "title": "Van Buren U.S. Land Port of Entry",
 "architect": "Snow Kreilich Architects",
 "system": "Anodised aluminium rainscreen, glass and precast backup",
 "sources": [
  {
   "label": "Architect · completed building site plan",
   "url": "https://drive.google.com/open?id=1mY0yB_NjX2sp5HHd1kabZaj6sjKI8B0L"
  },
  {
   "label": "Architect · exploded skylights, roof steel and precast wall",
   "url": "https://drive.google.com/open?id=1Lp5aovqjBKmH6JtkqWAPWflowON-w59O"
  },
  {
   "label": "Architect · facade pattern, glazing and metal registrations",
   "url": "https://drive.google.com/open?id=1lFnTRQmFXxBPTGtfraDV0Cme8tBqf3z5"
  },
  {
   "label": "Riverside · Van Buren materials and system",
   "url": "https://www.riversidegroup.net/projects/van-buren-u-s-land-point-of-entry/"
  },
  {
   "label": "Riverside · R4-500 manufacturer joint drawing",
   "url": "https://www.riversidegroup.net/wp-content/uploads/2022/06/R4-500-June17.22-2.jpg"
  },
  {
   "label": "Riverside · R4-500 system and skin projection",
   "url": "https://www.riversidegroup.net/systems/"
  },
  {
   "label": "Completed canopy · columns and rooflights",
   "url": "https://drive.google.com/open?id=1RzJ_0Nxw7aDpjyGEXHRtwAX9bvlm494o"
  },
  {
   "label": "Snow Kreilich · three linked buildings and daylight canopies",
   "url": "https://snowkreilich.com/ourwork/u-s-land-port-of-entry-mn/"
  },
  {
   "label": "Project team · structural engineer Anastos Engineering",
   "url": "https://www.archdaily.com/783928/us-land-port-of-entry-snowkreilich-architects"
  }
 ]
};
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
