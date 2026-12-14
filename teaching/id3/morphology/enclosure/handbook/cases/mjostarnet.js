const timber='#bd895b', brace='#995f3d', clt='#e2b783', concrete='#aaa9a2', glass='#83a7b3', pine='#a8754e';
const axisX=[0,7.5,14.6,21.3,28.4,35.9], axisZ=[0,4.4,10.9,15.3];
const levels=[127.75,132.75,136.75,140.95,144.95,148.95,152.95,156.95,160.75,164.55,168.35,172.15,175.95,179.75,183.55,187.35,191.15,196.55].map(h=>h-127.75);
const view=(title,note,source)=>({title,note,source,...(source===4?{direction:[-.78,.36,1.16]}:{})});
const rectangle=(g,label,x0,x1,y0,y1,z0,z1,c)=>g.box(label,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[x1-x0,y1-y0,z1-z0],c);
function crown(g){
 // Joined elevations A / B: the terrace edge is at +196.55 m. The end profile is
 // tied to the tall upright, intermediate post and low outer upright.
 // Fig. 7 gives the 90 mm walls and the 140 mm outer corner radius.
 function hollow(n,a,b,w,h,c){
  const delta=b.map((v,i)=>v-a[i]),mag=Math.hypot(...delta),v=delta.map(q=>q/mag);
  const axis=Math.abs(v[1])>.9?[1,0,0]:[0,1,0];
  const cross=(j,k)=>[j[1]*k[2]-j[2]*k[1],j[2]*k[0]-j[0]*k[2],j[0]*k[1]-j[1]*k[0]];
  const raw=cross(v,axis),u=raw.map(q=>q/Math.hypot(...raw)),t=cross(v,u);
  const outer=[],inner=[],rr=.14,th=.09;
  for(let corner=0;corner<4;corner++){
   const sx=corner===0||corner===3?1:-1,sy=corner<2?1:-1;
   for(let j=0;j<4;j++){
    const alpha=Math.PI*(corner/2+j/6),x=sx*(w/2-rr)+rr*Math.cos(alpha),y=sy*(h/2-rr)+rr*Math.sin(alpha);
    outer.push([x,y]);const f=1/Math.max(Math.abs(x)/(w/2-th),Math.abs(y)/(h/2-th));inner.push([x*f,y*f]);
   }
  }
  const ring=(center,poly)=>poly.map(([x,y])=>center.map((q,i)=>q+u[i]*x+t[i]*y));
  const N=outer.length,verts=[...ring(a,outer),...ring(b,outer),...ring(a,inner),...ring(b,inner)],faces=[];
  for(let i=0;i<N;i++){const j=(i+1)%N;faces.push([i,j,N+j,N+i],[N*2+i,N*3+i,N*3+j,N*2+j],[j,i,N*2+i,N*2+j],[N+i,N+j,N*3+j,N*3+i]);}
  g.mesh(n+' · hollow glulam',verts,faces,c);
 }
 const base=68.8,low=73.5,mid=79.5,high=85.4-.315;
 for(const x of [0,7.5,28.4,35.9]){
   for(const [z,y] of [[0,high],[7.65,mid],[15.3,low]])hollow('Open pergola upright',[x,base,z],[x,y,z],.625,.630,timber);
   hollow('Sloping top chord · end elevation A',[x,high,0],[x,low,15.3],.625,.630,timber);
   hollow('Mid-height crown tie',[x,mid,0],[x,mid,7.65],.625,.630,timber);
   hollow('Low crown tie',[x,low,0],[x,low,15.3],.625,.630,timber);
   if(x===0||x===35.9)hollow('Crown end diagonal',[x,low,7.65],[x,base,13.8],.625,.630,timber);
 }
 for(const [z,y] of [[0,high],[0,mid],[15.3,low]])hollow('Longitudinal crown chord',[0,y,z],[35.9,y,z],.625,.630,timber);
 for(const z of [0,15.3])for(const [a,b] of [[0,5.8],[35.9,30.1]])hollow('Outer bay knee brace',[a,low,z],[b,base,z],.625,.630,timber);
}
// Shaft returns are traced on WCTE figure 5. The shallow middle recess leaves
// floor between the lift return and the two stair returns.
const shafts={outer:[11.33,24.56],stairs:[15.12,20.89],front:11.30,lifts:12.24};
function deckZones(){
 const {outer:[x1,x4],stairs:[x2,x3],front,lifts}=shafts;
 return [[0,35.9,0,front],[0,x1,front,15.3],[x2,x3,front,lifts],[x4,35.9,front,15.3]];
}
function decks(g,y,index){
 const woodFloor=index<=10,{outer:[x1,x4],stairs:[x2,x3],front,lifts}=shafts;
 for(const [l,r,a,b] of deckZones())rectangle(g,woodFloor?'31 mm LVL-C top flange of Trä8 deck':'300 mm upper concrete floor',l,r,y-(woodFloor?.031:.3),y,15.3-b,15.3-a,woodFloor?clt:concrete);
 if(woodFloor){
  // Repeat the Trä8 T-sections on the ten timber levels, leaving both shaft zones open.
  for(let j=0,z=.20;z<15.3;j++,z=.2+j*.60){
   const ranges=z<front?[[0,35.9]]:z<lifts?[[0,x1],[x2,x3],[x4,35.9]]:[[0,x1],[x4,35.9]];
   for(const [l,r] of ranges){
    const bounds=[l,...axisX.filter(x=>x>l+.01&&x<r-.01),r];
    for(let i=1;i<bounds.length;i++){
     const bearingEdge=x=>x===0||x===35.9?.3125:axisX.includes(x)?.395/2:0;
     const x=bounds[i-1]+bearingEdge(bounds[i-1]),right=bounds[i]-bearingEdge(bounds[i]);
     rectangle(g,'66 × 360 mm Trä8 joist',x,right,y-.391,y-.031,15.3-z-.033,15.3-z+.033,timber);
     rectangle(g,'148 × 48 mm lower timber flange',x,right,y-.439,y-.391,15.3-z-.074,15.3-z+.074,clt);
    }
   }
  }
 }
 const top=y-(woodFloor?.031:.30);
 for(const x of [0,35.9])for(const [a,b] of [[.7425,7.335],[7.965,14.5575]])rectangle(g,'B1 glulam end-wall beam',x-.3125,x+.3125,top-(woodFloor?.439:.585),top,a,b,timber);
 for(const x of axisX.slice(1,-1))for(const [z0,z1,center] of [[.3125,4.085,false],[4.715,10.585,true],[11.215,14.9875,false]]){
   const w=woodFloor?.395:.625,d=center?(woodFloor?.675:.720):.585;
   rectangle(g,center?'B3 central-span glulam beam':'B2 outer-span glulam beam',x-w/2,x+w/2,top-d,top,z0,z1,timber);
 }
}
function structure(g){
 for(const [i,x] of axisX.entries()){
   const end=i===0||i===5;
   for(const z of end?[0,7.65,15.3]:axisZ){
     const side=z===0||z===15.3,small=!end&&(i===2||i===3)&&z===0;
     const c=end?(side?'C1':'C2'):small?'C5':side?'C4':i===1||i===4?'C3':'C2';
     if(c==='C3'){
      g.box('C3 lower glulam column',[x,16.5,z],[.725,33,.810],timber);
      g.box('C3 upper glulam column',[x,(33+68.8)/2,z],[.625,68.8-33,.630],timber);
     }else g.box(c+' glulam column',[x,34.4,z],[small?.215:.625,68.8,c==='C1'?1.485:c==='C2'?.630:.625],timber);
   }
 }
 for(const [i,y] of levels.entries())if(i)decks(g,y,i);
 const {outer:[a,f],stairs:[b,e],front,lifts}=shafts;
 for(const [x,w,z] of [[a,.220,front],[b,.180,front],[17.02,.160,lifts],[18.93,.160,lifts],[e,.180,front],[f,.220,front]]){
   rectangle(g,(w===.220?'W1':w===.180?'W2':'W3')+' CLT shaft wall',x-w/2,x+w/2,0,70,0,15.3-z,clt);
 }
 for(const [x0,x1,z] of [[a,b,front],[b,e,lifts],[e,f,front]])rectangle(g,'W4 CLT shaft return',x0,x1,0,70,15.3-z-.07,15.3-z+.07,clt);
 // Sweco / Moelven elevation, slide 17. D1 and D2 have different nodes.
 // Intermediate D2 nodes fall between floor lines, read from the elevation.
 const short=[0,levels[4],levels[8],levels[13],levels[17]];
 const long=[0,...[2,5,8,11,14].map(n=>(levels[n]+levels[n+1])/2),levels[17]];
 for(const x of [0,35.9])for(let i=0;i<short.length-1;i++)
   g.beam('D1 short-side wind truss',[x,short[i],i%2?15.3:0],[x,short[i+1],i%2?0:15.3],.625,.99,brace);
 for(const z of [0,15.3])for(let i=0;i<long.length-1;i++)
   g.beam('D2 long-side wind truss',[i%2?28.4:7.5,long[i],z],[i%2?7.5:28.4,long[i+1],z],.625,.495,brace);
 crown(g);
}
// Clear-opening rectangles are registered in image coordinates. Long B and end A
// use the orthographic drawing. Long A uses the near-frontal photograph; end B
// uses a telephoto image and therefore has lower positional precision.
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
function skin(g,zones){
 const edges=[
  {a:[36.3,15.9],b:[-.4,15.9],data:front,span:[93,404],id:'Long B'},
  {a:[-.4,-.6],b:[-.4,15.9],data:end,span:[545,686],id:'End A'},
  {a:[-.4,-.6],b:[36.3,-.6],data:opposite,span:[163,596],id:'Long A'},
  {a:[36.3,15.9],b:[36.3,-.6],data:otherEnd,span:[20,100],id:'End B'}];
 const imageY=y=>(793-y)*68.8/(793-222);
 for(const {a,b,data,span,id} of edges){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=a[0]===b[0]?(a[0]<0?-1:1):0,nz=a[1]===b[1]?(a[1]<0?-1:1):0;
   const project=(x,y,d)=>[a[0]+dx*(x-span[0])/(span[1]-span[0])+nx*d,y,a[1]+dz*(x-span[0])/(span[1]-span[0])+nz*d];
   function patch(label,x0,x1,y0,y1,d,t,col){
      if(x1<=x0||y1<=y0)return;
      g.plate(label,[project(x0,y0,d),project(x1,y0,d),project(x1,y1,d),project(x0,y1,d)],[nx*t,0,nz*t],col);
   }
   for(const [j,[base,head,top,sill,kind]] of bands.entries()){
     const y0=imageY(base)+.018,y1=imageY(head)-.018,winTop=imageY(top),winSill=imageY(sill);
     const colour=zones?({base:'#5a909d',office:'#96855c',hotel:'#b19063',apt:'#c07f5b',top:'#ae784f'}[kind]):pine;
     const openings=data[kind];
     if(!openings.length){patch(id+' · base concealed in source',span[0],span[1],y0,y1,0,.12,'#b7b4a9');continue;}
     let cursor=span[0];
     for(const [index,[left,right]] of openings.entries()){
       let lo=winSill,hi=winTop;
       if(data===front&&['office','hotel'].includes(kind)&&([0,openings.length-1].includes(index)))lo-=.5;
       if(data===opposite&&left>=350&&left<410){lo=y0+.06;hi=y1-.09;}
       if(data===otherEnd&&kind==='hotel'&&index===2)hi-=.25;
       lo=Math.max(lo,y0+.009);hi=Math.min(hi,y1-.009);
       patch(id+' · boarded pier',cursor,left,y0,y1,0,.12,colour);
       patch(id+' · boarded sill',left,right,y0,lo,0,.12,colour);
       patch(id+' · boarded head',left,right,hi,y1,0,.12,colour);
       patch(id+' · factory-installed glazing',left,right,lo,hi,0,.035,glass);
       if((kind==='base'||(kind==='office'&&right-left>40))&&data!==otherEnd){
         const nr=kind==='base'?3:2;
         for(let m=1;m<nr;m++){const x=left+(right-left)*m/nr;patch('Glazing division',x-.24,x+.24,lo,hi,.037,.02,'#637679');}
       }
       cursor=right;
     }
     patch(id+' · closing pier',cursor,span[1],y0,y1,0,.12,colour);
     if(data===front&&j>=10){
       const u=px=>93+311*(px-33)/(846-33);
       const groups=(j===15?[[47,216],[664,833]]:[[46,168],[212,365],[365,515],[515,668],[711,834]]).map(q=>q.map(u));
       for(const [x0,x1] of groups){
         const A=project(x0,y0,.12),B=project(x1,y0,.12),C=project(x1,y0,2.31),D=project(x0,y0,2.31);
         g.plate('Separate suspended CLT balcony bay',[A,B,C,D],[0,-.12,0],clt);
         g.plate('Balcony front guard',[D,C,project(x1,y0+.88,2.31),project(x0,y0+.88,2.31)],[0,0,.015],'#91a5a9');
         for(const x of [x0,x1])g.tube('Steel balcony support rod',project(x,y0,2.24),project(x,y0+2.55,.12),.021,'#617279');
       }
     }
   }
 }
 rectangle(g,'Roof below open pergola',-.4,36.3,68.65,68.8,-.6,15.9,'#777973');
 rectangle(g,'Setback penthouse behind roof terrace',8,27.9,68.8,72.6,6.3,15.3,'#9a8978');
 crown(g);
}
function cassette(g,x,y,w,h,depth=.26){
 const e=w*.14,low=.75,high=h*.76;
 rectangle(g,'Vertical pine · below window',x,x+w,y,y+low,0,depth,pine);
 rectangle(g,'Vertical pine · window head',x,x+w,y+high,y+h,0,depth,pine);
 for(const a of [x,x+w-e])rectangle(g,'Cassette jamb',a,a+e,y+low,y+high,0,depth,pine);
 rectangle(g,'Factory-fitted glazing',x+e,x+w-e,y+low,y+high,.04,.08,glass);
 for(let u=x+.14;u<x+w;u+=.16){
  for(const [a,b] of [[y,y+low],[y+high,y+h]])rectangle(g,'Vertical cladding seam',u-.006,u+.006,a,b,depth,depth+.008,'#714c37');
 }
}
function wall(g){
 let z=0;
 const layers=[['Interior gypsum lining',.023,'#e5dfce'],['Air and vapour control sheet',.008,'#608788'],['Mineral wool within timber cassette',.22,'#c3ad72'],['Rigid protective gypsum board',.018,'#b1aaa2']];
 for(const [name,t,c] of layers){rectangle(g,name,0,1.9,0,2.15,z,z+t,c);z+=.28+t;}
 for(const x of [.18,.88,1.59])rectangle(g,'Vertical furring at ventilated cavity',x,x+.055,0,2.15,z,z+.045,timber);
 z+=.24;for(let x=0;x<1.9;x+=.15)rectangle(g,'Heat-treated pine facing',x,Math.min(1.9,x+.144),0,2.15,z,z+.026,pine);
}
export default {
 title:'Mjøstårnet',architect:'Voll Arkitekter',system:'Prefabricated timber wall cassettes on a glulam tower',
 sources:[
 {label:'Moelven / WCTE · structural axonometric, dimensioned axes and member schedule, figs. 4–5',url:'https://www.moelven.com/contentassets/45063567b84944dab52c6d890dceb38f/wcte2023-mjostarnet.-the-worlds-tallest-timber-building.pdf#page=2'},
 {label:'Course drawings · tower elevations and typical floor plan',url:'https://drive.google.com/drive/folders/1LxbqSW4eftosAHVGWxj3VKvw96eEKdNJ'},
 {label:'Moelven · photographs of prefabricated façade elements',url:'https://drive.google.com/file/d/1Z5DnuxYkMmSalqBGjK9d6aMqRCw9ujpk/view'},
 {label:'Gottstein Fellowship · exterior wall build-up and erection photographs, p. 15',url:'https://gottsteintrust.org/upload/documents/projects-reports/240911091828_240428_Strang_GottsteinFundReport.pdf#page=15'},
 {label:'Long B and end A · dimensioned pair of elevations',url:'https://drive.google.com/file/d/1S_kEYXLW5MI0vHtymRHZ4RFT_OiVnD3Y/view'},
 {label:'Long A · photographed window groups and stair glazing',url:'https://drive.google.com/file/d/1vkH_e4Sy8_hhUYJpi_sbilpzdWUrWFIh/view'},
 {label:'End B · less certain photo-based apertures',url:'https://drive.google.com/file/d/1eSpFvMaBOK1MNm2m5HJK78N0o0d9BXxs/view'}],
 views:[
 view('Four trusses around a timber tower','The 22 column positions follow figure 5. The seven upper decks are concrete and the ten decks below use Trä8 cassettes. The shaft walls enclose the stairs and lifts. W1–W4 shaft walls and B1–B3 glulam beams follow the engineer’s plan. One timber floor shows all 600 mm joist centres. Upper concrete slabs are 300 mm thick. The C3 transition height and crown member envelope remain estimated.',0),
 view('Tower, balconies and open pergola','Long B and end A follow drawn window groups and individual balcony bays. On long A, the vertical stair glazing follows a frontal photograph. End B is traced proportionally from a distant photograph. Occluded base zones are grey. The pergola is registered to the terrace.',4),
 view('Glazed base, repeated windows and balcony floors','The double-height base, office ribbons, punched hotel openings and apartment balconies each have distinct window groups. Grey marks ground-level areas hidden in the photographs. Storey lines alone do not establish cassette boundaries.',4),
 view('Two factory-built units at a horizontal joint','The construction photograph places several prefitted windows in each storey-high wall element. This cropped pair isolates the panel edges. The dark reveal shows the joint position. Concealed seals and their profiles are undocumented.',2),
 view('Vertical boards to interior lining','The cut separates treated pine, furring and a ventilated cavity, exterior gypsum, mineral wool, the air and vapour control layer, and interior gypsum. The sequence is documented. Thicknesses and spacings are illustrative.',3),
 view('Cassette in front of a glulam floor edge','A wall unit sits outside the glulam perimeter and the timber floor bears on the beam inside. The cut uses the published C1 column section. The concealed cassette-to-frame hardware remains unresolved.',0)],
 build(g,v){
  if(v===0)structure(g);
  if(v===1||v===2)skin(g,v===2);
  if(v===3){
    for(const x of [0,13.07])for(const y of [0,3.82]){for(let i=0;i<4;i++)cassette(g,x+i*3.25,y,3.25,3.78);g.box('Factory cassette edge · four windows in one lifted element',[x+.012,y+1.89,.26],[.024,3.78,.022],'#654939');}
  }
  if(v===4)wall(g);
  if(v===5){g.box('C1 primary glulam column',[0,2,-.85],[.625,4,1.485],timber);g.box('Perimeter glulam beam',[1.45,1.74,-.65],[3.5,.439,.625],brace);g.box('Trä8 cassette floor',[1.45,1.87,-1.55],[3.5,.439,1.15],clt);cassette(g,-.55,0,3.2,3.4);}
 }
};
