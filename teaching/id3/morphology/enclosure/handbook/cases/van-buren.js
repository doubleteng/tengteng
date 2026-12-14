const steel='#676e70', concrete='#b3b4ab', shade=['#454b4c','#555959','#383f41','#5a605f'],glass='#94b5ba', amber='#bd975d';
const scale=.3048*160/112;
// Registered in the completed project site plan. Bilinear coordinates preserve the skew roof edges.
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
function flat(g,name,p,s0,s1,t0,t1,h,depth,col){
 g.plate(name,[p(s0,t0,h),p(s1,t0,h),p(s1,t1,h),p(s0,t1,h)],[0,depth,0],col);
}
function edges(g,name,a,b,h0,h1,col){
 const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
 if(!l)return;
 g.plate(name,[[a[0],h0,a[2]],[b[0],h0,b[2]],[b[0],h1,b[2]],[a[0],h1,a[2]]],[.042*dz/l,0,-.042*dx/l],col);
}
// Rooflight centres traced independently on the completed site plan for each wing.
// The plate roof and both directions of roof steel share the same physical openings.
const apertureCentres=[
 [[.458,.115],[.530,.069],[.451,.315],[.535,.264],[.466,.515],[.548,.573],[.478,.766],[.563,.868],[.676,.93],[.749,.833],[.81,.93],[.835,.591],[.854,.757],[.893,.111],[.958,.174],[.898,.266],[.96,.34],[.916,.515],[.944,.83],[.978,.77]],
 [[.020,.15],[.076,.21],[.143,.13],[.21,.046],[.398,.102],[.303,.26],[.367,.412],[.07,.445],[.30,.575],[.40,.736],[.07,.762],[.30,.895],[.074,.95],[.02,.676]],
 [[.42,.118],[.60,.185],[.917,.19],[.446,.402],[.783,.398],[.638,.532],[.931,.535],[.83,.68],[.47,.754],[.667,.82],[.971,.80]]
];
const rooflights=apertureCentres.map((cells,wi)=>cells.map(([s,t])=>{
 const halfS=[.023,.025,.044][wi],halfT=[.018,.02,.019][wi];
 return [Math.max(.004,s-halfS),Math.min(.996,s+halfS),Math.max(.004,t-halfT),Math.min(.996,t+halfT)];
}));
function spans(start,end,cuts){
 const out=[];let last=start;
 for(const [a,b] of cuts.sort((p,q)=>p[0]-q[0])){
   if(a>last)out.push([last,Math.min(a,end)]);
   last=Math.max(last,b);
 }
 if(last<end)out.push([last,end]);
 return out.filter(([a,b])=>a<b);
}
function roofPlane(g,p,h,wi,zones){
 const cuts=rooflights[wi],rows=[...new Set([0,1,...cuts.flatMap(r=>[r[2],r[3]])])].sort((a,b)=>a-b);
 for(let i=1;i<rows.length;i++){
   const lo=rows[i-1],hi=rows[i],mid=(lo+hi)/2;
   for(const [a,b] of spans(0,1,cuts.filter(r=>r[2]<mid&&mid<r[3]).map(r=>r.slice(0,2)))){
     flat(g,'Continuous roof around registered rooflights',p,a,b,lo,hi,h+.04,.15,zones?'#aa9569':'#b7bab3');
     flat(g,'Soffit around rooflight wells',p,a,b,lo,hi,h-.48,.025,'#d5d5ce');
   }
 }
 for(const [a,b,c,d] of cuts){
   const ring=[p(a,c,0),p(b,c,0),p(b,d,0),p(a,d,0)];
   ring.forEach((v,k)=>edges(g,'Aluminium return to rooflight',v,ring[(k+1)%4],h-.48,h+.205,'#b8c2c0'));
 }
 for(const [a,b,c,d] of cuts)flat(g,'Inset rooflight within the roof opening',p,a,b,c,d,h+.205,.018,glass);
}
function canopyPosts(g,p,h,n,cuts){
 for(let k=1;k<n;k+=2)for(const t of [.08,.92]){
   const s=k/n,aperture=cuts.find(([a,b,c,d])=>a<s&&s<b&&c<t&&t<d);
   const station=aperture?(t<.5?aperture[3]:aperture[2]):t;
   g.tube('Steel column supporting roof girder · station proportional',p(s,station,0),p(s,station,h-.39),.11,steel);
 }
}
function framing(g){
 for(const [i,w] of wings.entries()){
   const p=mapper(w),h=w.height,n=[18,19,13][i],cross=[7,6,6][i],cuts=rooflights[i];
   const wall=enclosed(w);
   flat(g,'Floor of enclosed wing',wall,w.closed[0],w.closed[1],0,1,-.13,.13,concrete);
   for(let k=0;k<=n;k++){
     const s=k/n;
     for(const [c,d] of spans(0,1,cuts.filter(r=>r[0]<s&&s<r[1]).map(r=>r.slice(2))))
       g.wideFlange('Transverse roof steel terminating at opening',p(s,c,h-.060),p(s,d,h-.060),.13,.22,.007,.010,steel);
   }
   for(const t of [.08,.92]){
     const openings=cuts.filter(r=>r[2]<t&&t<r[3]);
     for(const [a,b] of spans(0,1,openings.map(r=>r.slice(0,2))))
       g.wideFlange('Steel girder on the column line',p(a,t,h-.28),p(b,t,h-.28),.20,.22,.008,.012,steel);
     for(const [a,b,c,d] of openings){
       const bypass=t<.5?d:c;
       for(const s of [a,b])g.beam('Girder header turning beside rooflight · layout proportional',p(s,t,h-.28),p(s,bypass,h-.28),.20,.22,steel);
       g.beam('Deep trimming girder beside clear rooflight',p(a,bypass,h-.28),p(b,bypass,h-.28),.20,.22,steel);
     }
   }
   for(let j=0;j<=cross;j++){
     const t=j/cross;
     for(const [a,b] of spans(0,1,cuts.filter(r=>r[2]<t&&t<r[3]).map(r=>r.slice(0,2))))
       g.beam('Longitudinal roof steel around rooflights',p(a,t,h-.015),p(b,t,h-.015),.075,.10,'#949a96');
   }
   for(const [a,b,c,d] of cuts){
     for(const t of [c,d])g.beam('Steel trimmer at long rooflight edge · section proportional',p(a,t,h-.03),p(b,t,h-.03),.065,.15,steel);
     for(const s of [a,b])g.beam('Steel rooflight header · section proportional',p(s,c,h-.03),p(s,d,h-.03),.065,.15,steel);
   }
   canopyPosts(g,p,h,n,cuts);
   for(const t of [0,1])backup(g,wall(w.closed[0],t,0),wall(w.closed[1],t,0),t,h);
 }
}
// Opening runs read from the architect's metal / glazing / precast registration drawing.
const lowOpen=[[183,203],[229,239],[283,303],[318,333],[358,377],[403,413],[428,438],[483,502],[518,533],[558,568],[583,603],[617,628],[667,678],[703,717]];
const highOpen=[[213,218],[258,268],[313,318],[413,418],[458,468],[513,518],[617,628],[658,668],[713,718]];
function backup(g,a,b,side,h){
 const vx=b[0]-a[0],vz=b[2]-a[2],len=Math.hypot(vx,vz),sign=side===0?1:-1;
 const nx=vz/len*sign,nz=-vx/len*sign;
 const pt=(x,y,d)=>[a[0]+vx*x+nx*d,y,a[2]+vz*x+nz*d];
 const seams=[158,168,218,269,318,369,418,469,519,569,618,668,718,738];
 for(const [row,open] of [lowOpen,highOpen].entries())for(let j=1;j<seams.length;j++){
  const lo=seams[j-1],hi=seams[j],c=[...new Set([lo,hi,...open.flat().filter(x=>x>lo&&x<hi)])].sort((u,v)=>u-v);
  for(let k=1;k<c.length;k++){
   const u=c[k-1],v=c[k],mid=(u+v)/2;
   if(open.some(([l,r])=>l<mid&&mid<r))continue;
   const m=(u-158)/(915-158),n=(v-158)/(915-158),y0=row?h*.415:0,y1=row?h:h*.415;
   const m1=side?1-m:m,n1=side?1-n:n;
   g.plate('Precast backup bay · registered notch', [pt(m1,y0,.13),pt(n1,y0,.13),pt(n1,y1,.13),pt(m1,y1,.13)], [nx*.17,0,nz*.17],concrete);
  }
 }
}
function field(g,a,b,h,zones,reverse=false){
 const len=Math.hypot(a[0]-b[0],a[2]-b[2]),stop=738,glazedEnd=915;
 const at=(x)=>{
  let t=(x-158)/(glazedEnd-158);if(reverse)t=1-t;
  return [a[0]+(b[0]-a[0])*t,0,a[2]+(b[2]-a[2])*t];
 };
 const cuts=[...new Set([158,stop,...lowOpen.flat(),...highOpen.flat(),178,195,278,358,377,438,542,603,689,728])].sort((x,y)=>x-y);
 for(let j=1;j<cuts.length;j++){
   const l=cuts[j-1],r=cuts[j],mid=(r+l)/2;
   for(const [k,open] of [lowOpen,highOpen].entries()){
     const glazed=open.some(([u,v])=>mid>u&&mid<v);
     const col=glazed?(zones?'#548fa2':amber):(zones?'#8a796b':shade[(j+1)%4]);
     edges(g,glazed?'Flush opening · silk-screened glass':'Anodised aluminium plate',at(l+.14),at(r-.14),k?h*.415:0,k?h:h*.412,col);
   }
 }
 const n=Math.max(2,Math.round(len*.234/1.30));
 for(let j=0;j<n;j++){
  const x=stop+j*(glazedEnd-stop)/n,u=stop+(j+1)*(glazedEnd-stop)/n;
  edges(g,'Continuous glazed end bay',at(x),at(u-.28),0,h,zones?'#548fa2':glass);
 }
}
function envelope(g,zones){
 for(const [i,w] of wings.entries()){
   const p=enclosed(w),[a,b]=w.closed,h=w.height;
   roofPlane(g,mapper(w),h,i,zones);
   field(g,p(a,0,0),p(b,0,0),h,zones);field(g,p(a,1,0),p(b,1,0),h,zones,true);
   for(const s of [a,b])edges(g,'End elevation · glazed or solid project field',p(s,0,0),p(s,1,0),0,h,s===b?(zones?'#548fa2':glass):(zones?'#8a796b':shade[i]));
 }
}
function rail(g,x,w,h,z){
 const c='#8b9494',e=.012; // skin projects 1/4–1/2 in past perimeter extrusion
 for(const xx of [x+e,x+w-e]){
  g.box('Aluminium perimeter extrusion · edge web',[xx,h/2,z],[.006,h-.024,.048],c);
  g.box('Perimeter extrusion return · diagram profile',[xx+.011,h/2,z-.024],[.028,h-.024,.006],c);
 }
 for(const y of [e,h-e])g.box('Horizontal perimeter extrusion',[x+w/2,y,z],[w-.024,.009,.043],c);
}
function detail(g,v){
 const w=.50,h=.84;
 if(v===3){
  for(let j=0;j<2;j++){
   const x=j*(w+.015),z=j?.03:0;
   g.box('Anodised solid aluminium plate · 1/8 in',[x+w/2,h/2,z],[w,h,.003175],shade[j]);
   rail(g,x,w,h,z-.027);
  }
  g.box('Recessed reveal behind adjoining plate edges',[w+.0075,h/2,-.077],[.09,h,.006],'#525b5c');
  return;
 }
 if(v===4){
  g.box('Solid aluminium plate · 1/8 in',[w/2,h/2,.18],[w,h,.003175],shade[1]);
  rail(g,0,w,h,0);
  g.box('Precast concrete backup · cutaway',[w*.27,h*.48,-.22],[w*.54,h*.95,.095],concrete);
  g.box('Alternative face sample · 4 mm aluminium composite',[w+.18,h*.42,.08],[.23,h*.50,.004],'#a5afb0');
  return;
 }
 g.box('Aluminium plate · cutaway',[w*.32,h*.48,.003],[w*.63,h*.96,.003175],shade[2]);
 rail(g,0,w,h,-.026);
 for(const y of [.18,.63]){
  g.box('Concealed receiver · projecting bearing leg',[.48,y,-.073],[.054,.040,.090],'#71807e');
  g.box('Receiver fixing flange · product system diagram',[.48,y,-.12],[.09,.08,.007],'#94a2a0');
 }
 g.box('Precast backup · as identified by architect',[w/2,h/2,-.184],[w+.08,h+.1,.118],concrete);
 g.box('Concrete floor at base of wall',[w/2,0,-.39],[w+.10,.055,.42],concrete);
}
export default{
 title:'Van Buren U.S. Land Port of Entry',architect:'Snow Kreilich Architects',system:'Anodised aluminium rainscreen, glass and precast backup',
 sources:[
 {label:'Architect · completed building site plan',url:'https://drive.google.com/open?id=1mY0yB_NjX2sp5HHd1kabZaj6sjKI8B0L'},
 {label:'Architect · exploded skylights, roof steel and precast wall',url:'https://drive.google.com/open?id=1Lp5aovqjBKmH6JtkqWAPWflowON-w59O'},
 {label:'Architect · facade pattern, glazing and metal registrations',url:'https://drive.google.com/open?id=1lFnTRQmFXxBPTGtfraDV0Cme8tBqf3z5'},
 {label:'Riverside · Van Buren materials and system',url:'https://www.riversidegroup.net/projects/van-buren-u-s-land-point-of-entry/'},
 {label:'Riverside · R4-500 manufacturer joint drawing',url:'https://www.riversidegroup.net/wp-content/uploads/2022/06/R4-500-June17.22-2.jpg'},
 {label:'Riverside · R4-500 system and skin projection',url:'https://www.riversidegroup.net/systems/'},
 {label:'Completed canopy · columns and rooflights',url:'https://drive.google.com/open?id=1RzJ_0Nxw7aDpjyGEXHRtwAX9bvlm494o'},
 {label:'Snow Kreilich · three linked buildings and daylight canopies',url:'https://snowkreilich.com/ourwork/u-s-land-port-of-entry-mn/'},
 {label:'Project team · structural engineer Anastos Engineering',url:'https://www.archdaily.com/783928/us-land-port-of-entry-snowkreilich-architects'}],
 views:[
 {title:'Roof framing and precast backup',direction:[0.68,1.08,1.4],note:'The roof steel and roof deck use the same openings traced on the three completed wings. Beams frame the rooflights and girders bear on column lines. The axon records the steel lattice and separate precast wall. Individual steel sizes, support stations and foundations remain unresolved.',source:1},
 {title:'Three wings and their open canopies',direction:[0.68,0.85,1.4],note:'The roofs bridge the enclosed wings and sheltered exterior areas. Anodised metal and patterned glass meet in the same plane. The architect’s elevation pattern is registered to representative straight fields; corner revisions are unresolved.',source:0},
 {title:'Opaque wall, glazing and rooflight',direction:[0.68,0.85,1.4],note:'The zone model isolates opaque metal, patterned glazing and skylit open canopy. The high and low glazing openings follow the architect’s division-of-pattern drawing.',source:2},
 {title:'Two R4-500 panel edges',direction:[0.75,0.48,1.41],note:'Two skins project past concealed perimeter extrusions to form a recessed joint. Riverside specifies a ¼–½ in projection. Reveal width, panel dimensions and extrusion depth are diagrammatic.',source:5},
 {title:'Face plate, extrusion and backup',direction:[1.1,0.66,1.5],note:'The plate is ⅛ in thick. The axon locates a precast backup behind the metal. A separate 4 mm composite sample represents a second cladding material used elsewhere. The model leaves unverified insulating layers open.',source:3},
 {title:'Rainscreen receiver to precast backup',direction:[1.25,0.62,1.09],note:'The product section locates concealed extrusions and receivers behind the face. The project axon identifies the precast backup. Local anchor type, spacing, thermal-break specification and attachment to the slab are unresolved.',source:4}],
 build(g,v){if(v===0)return framing(g);if(v<3)return envelope(g,v===2);detail(g,v)}
};
