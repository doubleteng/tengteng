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
 [[.020,.15],[.076,.21],[.143,.13],[.21,.046],[.398,.102],[.303,.26],[.367,.412],[.07,.445],[.30,.575],[.40,.736],[.07,.762],[.30,.895],[.074,.95],[.02,.676]],
 [[.42,.118],[.60,.185],[.917,.19],[.446,.402],[.783,.398],[.638,.532],[.931,.535],[.83,.68],[.47,.754],[.667,.82],[.971,.80]]
];
const rooflights=apertureCentres.map((cells,wi)=>cells.map(([s,t])=>{
 const halfS=[.023,.025,.044][wi],halfT=[.018,.02,.019][wi];
 return [Math.max(.004,s-halfS),Math.min(.996,s+halfS),Math.max(.004,t-halfT),Math.min(.996,t+halfT)];
}));
const lowOpen=[[183,203],[229,239],[283,303],[318,333],[358,377],[403,413],[428,438],[483,502],[518,533],[558,568],[583,603],[617,628],[667,678],[703,717]];
const highOpen=[[213,218],[258,268],[313,318],[413,418],[458,468],[513,518],[617,628],[658,668],[713,718]];
function buildFromPlans({g,v,C,S,M,V,D,P,H,J,B,A,R,F,Q,U,G,I,div,pairs,E,face}){
 for(const [i,w] of wings.entries()){
  const p=mapper(w),e=enclosed(w),y=w.height,n=[18,19,13][i];
  const point=(a,b,f=p)=>{const [x,,z]=f(a,b,0);return [x,z]};
  const quad=(a,b,c,d,f)=>[[a,c],[b,c],[b,d],[a,d]].map(q=>point(...q,f));
  const r=quad(0,1,0,1),base=quad(...w.closed,0,1,e),cuts=rooflights[i],holes=cuts.map(o=>quad(...o));
  P(v?'Roof skin':'Roof deck',r,v?y+.08:y,v?.08:.12,v?M:D,holes);
  if(!v){
   P('Interior floor',base,0,.2);
   E('Canopy perimeter',r,y-.24,S,.18,.24);
   for(let t of [.08,.92]){
    const notch=cuts.filter(o=>o[2]<t&&o[3]>t).sort((a,b)=>a[0]-b[0]);
    let prev=0;
    for(const [a,b,c,d] of notch){
     const u=t<.5?d:c;
     J('Canopy girder',point(prev,t),point(a,t),y-.48,.25,.34);
     for(let s of [a,b])J('Trimmer',point(s,t),point(s,u),y-.48,.25,.34);
     J('Bypass girder',point(a,u),point(b,u),y-.48,.25,.34);prev=b;
    }
    J('Canopy girder',point(prev,t),point(1,t),y-.48,.25,.34);
    for(let k=1;k<n;k+=2){
     const s=k/n,o=notch.find(o=>o[0]<s&&o[1]>s),q=point(s,o?o[t<.5?3:2]:t);
     g.tube('Steel column',A(q,0),A(q,y-.65),.11,S);
     // Bearing at grade for the exposed canopy columns.
     if(s<w.closed[0]||s>w.closed[1]||i===0&&s>.49)
       P('Column bearing at grade',R(q[0]-.23,q[0]+.23,q[1]-.23,q[1]+.23),0,.22,C);
    }
   }
   for(let s of div(0,1,n)){
    let u=0;
    for(let [a,b,c,d] of cuts.filter(o=>o[0]<s&&o[1]>s).sort((a,b)=>a[2]-b[2])){
     if(c>u)J('Cross beam',point(s,u),point(s,c),y-.22,.15,.20);
     u=Math.max(u,d);
    }
    J('Cross beam',point(s,u),point(s,1),y-.22,.15,.20);
   }
   for(let r of holes)E('Rooflight trimmer',r,y-.23,S,.13,.22);
  }else{
   for(let r of holes){E('Rooflight curb',r,y+.12,D,.11,.25);P('Rooflight',r,y+.29,.046,V);}
   E('Canopy fascia',r,y-.22,D,.14,.55);
   for(let side of [0,1]){
    const a=base[side?2:0],b=base[side?3:1],at=x=>I(a,b,(x-158)/757);
    for(let [k,open] of [lowOpen,highOpen].entries()){
     const lo=k?y*.415:0,hi=k?y:y*.415;
     const xs=[...new Set([158,168,218,269,318,369,418,469,519,569,618,668,718,738,...open.flat()])].sort((a,b)=>a-b);
     pairs(xs,(m,n,j)=>{
      const p=at(m),q=at(n);
      if(open.some(([l,h])=>m>=l&&n<=h))G(p,q,lo,hi,1,V,D,'Slit window');
      else{
       Q(p,q,lo,hi,C,.17,'Precast backup',-.17);
       Q(p,q,lo,hi,['#47484a','#585b5d','#3d4143'][j%3],.003175,'Dark cladding',.126825);
       for(const [l,r] of [[0,.05],[.95,1]]){
        const a=I(p,q,l),b=I(p,q,r);
        Q(a,b,lo,hi,M,.055,'Aluminium perimeter extrusion',.071825);
        for(const y of [lo+.21,hi-.21])Q(a,b,y-.05,y+.05,S,.071825,'Concealed receiver leg',0);
       }
      }
     });
    }
    G(at(738),b,0,y,5,V,D,'Glazed end',[y*.415]);
    G(base[2*side],base[side?1:3],0,y,12,V,S,'End wall',[y*.415]);
   }
  }
 }
}

const record={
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
