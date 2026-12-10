const steel='#676e70', concrete='#b3b4ab', shade=['#454b4c','#555959','#383f41','#5a605f'],glass='#94b5ba', amber='#bd975d';
const scale=.3048*160/112;
// Registered in the completed project site plan. Bilinear coordinates preserve the skew roof edges.
const wings=[
 {points:[[530,181],[582,196],[526,358],[470,358]],closed:[0,.53],height:7.0},
 {points:[[588,198],[589-11,240],[751,289],[762,246]],closed:[.28,.82],height:6.1},
 {points:[[412,367],[412,414],[502,414],[521,367]],closed:[0,.84],height:5.7}];
function mapper(w){
 const [a,b,c,d]=w.points;
 return (s,t,h)=>{
  const top=[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t],bottom=[d[0]*(1-t)+c[0]*t,d[1]*(1-t)+c[1]*t];
  return [((top[0]*(1-s)+bottom[0]*s)-412)*scale,h,((top[1]*(1-s)+bottom[1]*s)-181)*scale];
 };
}
function flat(g,name,p,s0,s1,t0,t1,h,depth,col){
 g.plate(name,[p(s0,t0,h),p(s1,t0,h),p(s1,t1,h),p(s0,t1,h)],[0,depth,0],col);
}
function edges(g,name,a,b,h0,h1,col){
 const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
 if(!l)return;
 g.plate(name,[[a[0],h0,a[2]],[b[0],h0,b[2]],[b[0],h1,b[2]],[a[0],h1,a[2]]],[.042*dz/l,0,-.042*dx/l],col);
}
function framing(g){
 for(const [i,w] of wings.entries()){
   const p=mapper(w),h=w.height,n=[18,19,13][i],cross=[7,6,6][i];
   flat(g,'Floor of enclosed wing',p,w.closed[0],w.closed[1],0,1,0,.13,concrete);
   for(let k=0;k<=n;k++)g.beam('Transverse steel roof member · proportional grid',p(k/n,0,h),p(k/n,1,h),.13,.30,steel);
   for(let j=0;j<=cross;j++)g.beam('Longitudinal roof framing',p(0,j/cross,h+.16),p(1,j/cross,h+.16),.075,.13,'#949a96');
   for(let k=1;k<n;k+=2)for(const t of [.08,.92]){
    g.tube('Column beneath roof · proportional station',p(k/n,t,0),p(k/n,t,h),.11,steel);
   }
   for(const t of [0,1])backup(g,p(w.closed[0],t,0),p(w.closed[1],t,0),t,h);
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
   const p=mapper(w),[a,b]=w.closed,h=w.height;
   // The architect's roof diagram distinguishes skylit open canopies from enclosed wings.
   flat(g,'Roof over enclosed volume',p,a,b,0,1,h,.28,'#b7bab3');
   for(const [s0,s1] of [[0,a],[b,1]]){
    if(s1<=s0)continue;
    const strips=8;
    for(let j=0;j<strips;j++){
     const t0=j/strips,t1=(j+1)/strips,m=s0+(s1-s0)*(.25+(j%4)*.12),e=m+(s1-s0)*.20;
     flat(g,'Canopy roof · between skylights',p,s0,m,t0,t1,h,.28,zones?'#aa9569':'#c1c2b9');
     flat(g,'Long canopy rooflight',p,m,e,t0,t0+.035,h+.02,.08,glass);
     flat(g,'Canopy roof · beside rooflight',p,m,e,t0+.035,t1,h,.28,zones?'#aa9569':'#c1c2b9');
     flat(g,'Canopy roof · end',p,e,s1,t0,t1,h,.28,zones?'#aa9569':'#c1c2b9');
    }
    for(let j=1;j<6;j++)for(const t of [.12,.88])g.tube('Round support in open canopy',p(s0+(s1-s0)*j/6,t,0),p(s0+(s1-s0)*j/6,t,h),.105,steel);
   }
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
 {label:'Architect · exploded roof, structure and precast wall',url:'https://drive.google.com/open?id=1Lp5aovqjBKmH6JtkqWAPWflowON-w59O'},
 {label:'Architect · facade pattern, glazing and metal registrations',url:'https://drive.google.com/open?id=1lFnTRQmFXxBPTGtfraDV0Cme8tBqf3z5'},
 {label:'Riverside · Van Buren materials and system',url:'https://www.riversidegroup.net/projects/van-buren-u-s-land-point-of-entry/'},
 {label:'Riverside · R4-500 manufacturer joint drawing',url:'https://www.riversidegroup.net/wp-content/uploads/2022/06/R4-500-June17.22-2.jpg'},
 {label:'Riverside · R4-500 system and skin projection',url:'https://www.riversidegroup.net/systems/'},
 {label:'Completed canopy · columns and rooflights',url:'https://drive.google.com/open?id=1RzJ_0Nxw7aDpjyGEXHRtwAX9bvlm494o'}],
 views:[
 {title:'Roof framing and precast backup',direction:[0.68,1.08,1.4],note:'The completed-work site plan fixes the three angled wings. The exploded axon identifies orthogonal roof steel, columns and precast backup. Member sizes, individual support locations and foundations are unresolved.',source:1},
 {title:'Three wings and their open canopies',direction:[0.68,0.85,1.4],note:'The roofs bridge the enclosed wings and sheltered exterior areas. Anodised metal and patterned glass meet in the same plane. The architect’s elevation pattern is registered to representative straight fields; corner revisions are unresolved.',source:0},
 {title:'Opaque wall, glazing and rooflight',direction:[0.68,0.85,1.4],note:'The zone model isolates opaque metal, patterned glazing and skylit open canopy. The high and low glazing openings follow the architect’s division-of-pattern drawing.',source:2},
 {title:'Two R4-500 panel edges',direction:[0.75,0.48,1.41],note:'Two skins project past concealed perimeter extrusions to form a recessed joint. Riverside specifies a ¼–½ in projection. Reveal width, panel dimensions and extrusion depth are diagrammatic.',source:5},
 {title:'Face plate, extrusion and backup',direction:[1.1,0.66,1.5],note:'The plate is ⅛ in thick. The axon locates a precast backup behind the metal. A separate 4 mm composite sample represents a second cladding material used elsewhere. The model leaves unverified insulating layers open.',source:3},
 {title:'Rainscreen receiver to precast backup',direction:[1.25,0.62,1.09],note:'The product section locates concealed extrusions and receivers behind the face. The project axon identifies the precast backup. Local anchor type, spacing, thermal-break specification and attachment to the slab are unresolved.',source:4}],
 build(g,v){if(v===0)return framing(g);if(v<3)return envelope(g,v===2);detail(g,v)}
};
