import {frameSpans} from './surveyed-framing.js';
const pitch=2.38, steel='#444c4f',rubber='#373d3c',gray='#c4c8c6',glass='#9cbac2', white='#e5e1d1',yellow='#dfb828',red='#ba4835',green='#487f67',black='#3d4448';
const doc='https://www.stadt-zuerich.ch/content/dam/stzh/kultur/Deutsch/Ausschreibung%20Le%20Corbusier/Pavillon%20Le%20Corbusier%20ZH_Bauprojektdokumentation_170323.pdf';
const view=(title,note,source)=>({title,note,source,...(source===5?{direction:[-.56,.41,-1.05]}:{})});
const perimeter=[[30,1],[102,1],[102,38],[270,38],[270,123],[174,123],[174,110],[148,110],[148,124],[126,124],[126,86],[101,86],[101,62],[78,62],[78,85],[54,85],[54,62],[30,62]];
const point=(p,y)=>[(p[0]-30)*pitch/24,y,(p[1]-1)*pitch/24];
function hollowPier(g,name,x,z,w,d,h){
 const t=.006; // Shell gauge is indicative; the boundary dimensions are measured.
 const outer=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
 const inner=outer.map(([u,v])=>[u-Math.sign(u)*t,v-Math.sign(v)*t]);
 const verts=[0,h].flatMap(y=>[...outer,...inner].map(([u,v])=>[x+u,y,z+v]));
 const faces=[];
 for(let i=0;i<4;i++){const j=(i+1)%4;faces.push([i,j,j+8,i+8],[i+4,i+12,j+12,j+4],[i,i+4,j+4,j],[i+8,j+8,j+12,i+12]);}
 g.mesh(name,verts,faces,steel);
}
function umbrella(g,frame){
 // Each canopy is four planar quadrants. Folds alternate between ridge and
 // valley. A separate link bridges the 2.3 m interval between their edges.
 const x0=-2.45,z0=-.1,centres=[x0+6,x0+20.3],base=8.37;
 const roof=(j,x,z)=>[x,base+(j?-1:1)*.80*(Math.abs(x-centres[j])/6-Math.abs(z-z0-6)/6),z];
 function rib(n,a,b,height,endheight=height){
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  const peak=9.19;
  g.plate(n,[a,b,[b[0],Math.min(peak,b[1]+endheight),b[2]],[a[0],Math.min(peak,a[1]+height),a[2]]],[dz/l*.006,0,-dx/l*.006],steel);
 }
 for(let j=0;j<2;j++){
  const x=centres[j],r=(u,v)=>roof(j,x+u,z0+6+v);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const center=r(0,0),side=r(6*sx,0),corner=r(6*sx,6*sz),end=r(0,6*sz);
   g.plate('Welded folded canopy · 5 mm steel plate',[center,side,corner,end],[0,-.005,0],j?'#65716f':'#77807c');
   rib('Canopy triangular edge plate girder',side,corner,1.6,.04);
   rib('Canopy triangular edge plate girder',corner,end,.04,1.6);
   rib('Upright welded stiffener · diagonal blade',center,corner,.32,.04);
   rib('Upright welded stiffener · secondary blade',side,end,.20,.20);
  }
  // The outer half of each square is carried at mid-edge. Three round
  // posts meet the high tips and three hollow 420 × 2260 mm walls the low tips.
  for(const [u,v] of [[j?6:-6,0],[0,-6],[0,6]]){
   const [gx,y,gz]=r(u,v);
   if(y>base)g.tube('Round steel canopy support · high point',[gx,0,gz],[gx,y,gz],.11,steel);
   else hollowPier(g,'420 × 2260 mm hollow steel canopy wall · low point',gx,gz,.42,2.26,y);
  }
 }
 const left=x0+12,right=left+2.3;
 for(const [v,w] of [[0,6],[6,12]]){
  const a=roof(0,left,z0+v),b=roof(1,right,z0+v),c=roof(1,right,z0+w),d=roof(0,left,z0+w);
  for(const tri of [[a,b,c],[a,c,d]])g.plate('2.3 m central canopy link',tri,[0,-.006,0],'#707977');
 }
 for(const v of [0,6,12]){
  const y=(roof(0,left,z0+v)[1]+roof(1,right,z0+v)[1])/2;
  hollowPier(g,'Hollow steel canopy wall at linking bay',(left+right)/2,z0+v,2.26,.42,y);
 }
}
// Course sheet "images (1).jpg" combines all four straight-on elevations with
// plans. Each recorded panel is clipped against an actual wall run in plan.
// Coordinates below are image fractions. Divided panes are split as physical panes.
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
// The orthogonal plan is partitioned along its actual edges and the stair
// well, so that each floor cell can be triangulated without leaking into it.
function deckCells(g,name,ring,y,h,holes,c){
 const xx=[...new Set([...ring.map(p=>p[0]),...holes.flatMap(b=>[b[0],b[1]])])].sort((a,b)=>a-b);
 const zz=[...new Set([...ring.map(p=>p[2]),...holes.flatMap(b=>[b[2],b[3]])])].sort((a,b)=>a-b);
 for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
  const x=(xx[i]+xx[i-1])/2,z=(zz[j]+zz[j-1])/2;
  if(holes.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))continue;
  let inside=false;
  for(const [k,a] of ring.entries()){
   const b=ring[(k+1)%ring.length];
   if((a[2]>z)!==(b[2]>z)&&x<(b[0]-a[0])*(z-a[2])/(b[2]-a[2])+a[0])inside=!inside;
  }
  if(inside)g.box(name,[x,y-h/2,z],[xx[i]-xx[i-1],h,zz[j]-zz[j-1]],c);
 }
}
function basement(g){
 const q=(x,z)=>[(x-82)*23.8/359,-2.68,(z-68)*23.8/359];
 const outline=[[64,68],[355,68],[355,104],[438,104],[438,240],[269,240],[269,357],[230,357],[230,240],[146,240],[146,202],[64,202]].map(p=>q(...p));
 g.plate('Reinforced-concrete basement slab',outline,[0,-.20,0],'#aead9f');
 for(const [i,a] of outline.entries()){
  const b=outline[(i+1)%outline.length],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  g.plate('Basement concrete retaining wall',[a,b,[b[0],0,b[2]],[a[0],0,a[2]]],[.18*dz/l,0,-.18*dx/l],'#b3afa3');
 }
}
// Zürich conservation survey, 3.4.4. Each folded L remains a single
// continuous extrusion along its member. The four webs leave a 6 mm gap.
function frameAngles(g,name,a,b){
 const d=b.map((n,i)=>n-a[i]),len=Math.hypot(...d);
 if(len<.001)return;
 const u=Math.abs(d[1])>.99*len?[1,0,0]:[d[2]/len,0,-d[0]/len];
 const v=Math.abs(d[1])>.99*len?[0,0,1]:[0,1,0];
 const angle=[[.003,.003],[.060,.003],[.060,.006],[.006,.006],[.006,.060],[.003,.060]];
 for(const m of [-1,1])for(const n of [-1,1]){
  const cross=angle.map(([x,z])=>a.map((t,j)=>t+x*m*u[j]+z*n*v[j]));
  g.plate(name+' · folded angle',cross,d,steel);
 }
}
function zones(g,mode){
 const frames=mode===0;const body=floors.map(r=>r.map(p=>point(p,0)));
 const stair=[16.55,18.92,6.56,8.40];
 deckCells(g,'Ground deck above concrete basement',body[0],0,.20,[stair],'#b7b4ab');
 if(frames){
  basement(g);
  for(const y of [pitch,2*pitch]){
   const voids=y===pitch?[stair,[1.18,6.01,1.18,5.88]]:[stair];
   const rings=[body[1].map(([x,,z])=>[x,z]),...voids.map(([l,r,a,b])=>[[l,a],[r,a],[r,b],[l,b]])];
   for(const axis of [0,1])for(let i=1;i<=(axis?5:9);i++){
    const c=i*pitch,at=t=>axis?[t,y,c]:[c,y,t];
    for(const [a,b] of frameSpans(rings,axis,c))
     if(b-a>.12)frameAngles(g,'Interior module grid · alignment indicative',at(a),at(b));
   }
  }
  for(const [low,high] of [[-2.68,0],[0,pitch],[pitch,2*pitch]]){
   const [x0,x1,z0,z1]=stair,cx=(x0+x1)/2,mid=(low+high)/2;
   for(let j=0;j<8;j++){
    const v0=z0+(z1-z0)*j/9,v1=z0+(z1-z0)*(j+1)/9;
    for(const [l,r,y] of [[x0,cx,low+(mid-low)*(j+1)/8],[cx,x1,high-(high-mid)*j/8]])
     g.box('Two-flight internal stair · indicative tread',[.5*(l+r),y-.0225,.5*(v0+v1)],[r-l,.045,v1-v0],steel);
   }
   g.box('Landing at half storey',[cx,mid-.035,z1-(z1-z0)/18],[x1-x0,.07,(z1-z0)/9],steel);
  }
  deckCells(g,'Upper gallery floor · sheet-steel cassette deck',body[1],pitch,.12,[stair,[1.18,6.01,1.18,5.88]],'#909a98');
 }
 deckCells(g,'Roof terrace · supported cassette deck',body[1],2*pitch,.12,[stair],'#a3ada9');
 for(const [k,ring] of body.entries()){
   const h=k*pitch;
   for(const [i,a] of ring.entries()){
     const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),long=Math.abs(dx)>Math.abs(dz);
     const type=long?(dx>0?'pool':'ramp'):(dz>0?'glazed':'colour');
     const profile=schedule(type),extent=long?10:type==='colour'?5:4.5,domain=long?23.8:12.2;
     const coord=p=>long?p[0]:p[2];
     const faceU=p=>coord(p)/domain*extent;
     const ua=faceU(a),ub=faceU(b),segMin=Math.min(ua,ub),segMax=Math.max(ua,ub);
     const at=(u,y)=>{const t=(u-ua)/(ub-ua);return[a[0]+dx*t,y,a[2]+dz*t];};
     const nd=[dz/l,0,-dx/l];
     const part=(n,u0,u1,y0,y1,c)=>{if(u1-u0<.002||y1-y0<.002)return;g.plate((type==='pool'?'Poolside · ':'')+n,[at(u0,y0),at(u1,y0),at(u1,y1),at(u0,y1)],nd.map(a=>a*.034),c);};
     const pitchU=pitch/domain*extent;
     const grid=[segMin];for(let x=Math.ceil(segMin/pitchU+.002)*pitchU;x<segMax-.002;x+=pitchU)grid.push(x);grid.push(segMax);
     for(const u of grid)frameAngles(g,'Module upright',at(u,h),at(u,h+pitch));
     frameAngles(g,'Welded frame head',at(ua,h+pitch),at(ub,h+pitch));
     if(k===0)frameAngles(g,'Module sill',at(ua,h+.035),at(ub,h+.035));
     if(frames)continue;
     for(const [x0,x1,y0,y1,mat] of profile){
       const low=Math.max(k,y0),top=Math.min(k+1,y1);if(low>=top)continue;
       const u0=Math.max(x0,segMin)+.004,u1=Math.min(x1,segMax)-.004;
       part(mat==='T'?'Glazed infill':mat==='C'?'Ramp end · exposed concrete':'Enamel panel · '+({Y:'yellow',W:'white',G:'green',R:'red',B:'black'}[mat]),u0,u1,low*pitch+.018,top*pitch-.018,mode===2?(mat==='T'?glass:mat==='C'?gray:'#c98253'):colours[mat]);
     }
   }
 }
 if(frames){
   for(const x of [712,790,867])for(const z of x===712?[121,201]:[121,201,277,355]){
      const c=point([x*280/900,z*280/900],0);frameAngles(g,'Entrance-plan support',c,[c[0],4.76,c[2]]);
   }
 }
 const a=point([126,124],0),b=point([148,124],0),x=(a[0]+b[0])/2;
 const near=a[2],far=near+7.85;
 g.plate('Reinforced-concrete ramp · first flight',[[a[0],0,near],[x,0,near],[x,pitch,far],[a[0],pitch,far]],[0,-.14,0],'#aaa9a2');
 g.plate('Reinforced-concrete ramp · return flight',[[x,pitch,far],[b[0],pitch,far],[b[0],2*pitch,near],[x,2*pitch,near]],[0,-.14,0],'#aaa9a2');
 for(const [u,h0,h1] of [[a[0],0,pitch],[b[0]-.10,2*pitch,pitch]])
  g.plate('External ramp · concrete edge upstand',[[u,h0,near],[u,h1,far],[u,h1+.9,far],[u,h0+.9,near]],[.10,0,0],'#b6b6b1');
 g.box('Ramp half landing',[x,pitch-.07,far+.42],[b[0]-a[0],.14,.84],'#aaa9a2');
 umbrella(g,frames);
}
function frameRing(g,name,w,h,z,t,c,x=0,y=0){
 const e=.033;
 for(const i of [-1,1]){
  g.box(name,[x+i*(w/2-e/2),y,z],[e,h,t],c);
  g.box(name,[x,y+i*(h/2-e/2),z],[w-2*e,e,t],c);
 }
}
function cruciform(g,vertical,len){
 const L=.057,t=.003,space=.003;
 function put(dx,dz,w,d){g.box('57 × 57 × 3 mm folded steel angle',vertical?[dx,0,dz]:[0,dx,dz],vertical?[w,len,d]:[len,w,d],steel);}
 for(const s of [-1,1])for(const r of [-1,1]){
   put(s*(space+L/2),r*(space+t/2),L,t);
   put(s*(space+t/2),r*(space+(L+t)/2),t,L-t);
 }
}
function joint(g){
 for(const [x,y,c] of [[-1.19,-1.19,green],[1.19,-1.19,red],[-1.19,1.19,white],[1.19,1.19,black]]){
   g.box('Enamelled steel cassette',[x,y,.045],[2.26,2.26,.037],c);
   frameRing(g,'Panel carrier frame',2.26,2.26,-.004,.035,'#767c79',x,y);
 }
 cruciform(g,true,4.76);
 // The horizontal welded frame terminates against the central upright.
 for(const x of [-1.21,1.21])g.box('Adjoining welded module frame',[x,0,-.022],[2.30,.12,.12],steel);
}
function layers(g){
 const w=1.16,h=1.55;
 const layers=[['Enamelled folded steel pan',.79,.012,red],['Bituminous primer',.62,.006,'#505551'],['Rigid acoustic backing board',.45,.026,'#bfa482'],['Insulation · about 40 mm',.16,.04,'#cfb577'],['Polyethylene vapour barrier',-.04,.007,'#78938f'],['Oak-veneered particleboard',-.27,.025,'#b99163']];
 for(const [name,z,t,c] of layers)g.box(name,[0,0,z],[w,h,t],c);
 frameRing(g,'Screwed metal carrier frame',w,h,.32,.045,'#80898b');
 frameRing(g,'Enamel pan folded edge',w,h,.76,.052,red);
}
export default{
 title:'Pavillon Le Corbusier',architect:'Le Corbusier',system:'Bolted modular steel frame with enamelled and glazed infill',
 sources:[
 {label:'City of Zürich · conservation survey, steel assembly and grid, p. 16',url:doc+'#page=16'},
 {label:'City of Zürich · enamel-panel and insulated-glass build-ups, p. 15',url:doc+'#page=15'},
 {label:'City of Zürich · four façade surveys, pp. 54–57',url:doc+'#page=54'},
 {label:'Course drawings and photographs · entrance plan and two panel intersections',url:'https://drive.google.com/drive/folders/1LZboPeHIq5C4v2Fwgxkw7Gvzl_E9GOb1'},
 {label:'City of Zürich · completed conservation work',url:'https://www.stadt-zuerich.ch/de/planen-und-bauen/portfolio/bauten-anlagen/kulturbauten/pavillon-le-corbusier.html'},{label:'Four coloured elevations and floor plans · course drawing',url:'https://drive.google.com/file/d/1QetZQm09jq5GJAja4Qmk8ub1EFt550Ui/view'},
 {label:'TEC21 · canopy steel, roof link and intermediate steel cassette floor',url:'https://www.espazium.ch/de/aktuelles/schirm-und-skelett'}],
 views:[
 view('Two independent steel structures','Square frames use 2.38 m centres and 2.26 m clear modules. A reinforced-concrete basement and two ramp flights support access to the steel pavilion. The upper gallery and terrace leave a stair opening. Two 12 m folded canopies are connected by a 2.3 m link and supported on three round posts and six hollow steel wall piers. Studio void extent, exact roof elevations and concealed bearings remain approximate.',0),
 view('Coloured infill below two roof canopies','Both floor outlines come from the plans. Coloured enamel and glazed subdivisions are projected from the four published elevations onto their respective wall runs. Registrations at recessed returns and canopy fold depths are proportional.',5),
 view('Enamel panels, glazing and external canopy','The four elevations distinguish opaque enamel trays from glazed infill. The stepped entrance aligns several parallel glazing planes beneath a separate roof. Orange groups the enamel panels and blue marks glass. The exposed ramp end is grey.',5),
 view('Four cassettes meet at one modular joint','The measured 120 mm steel member sits between panels with 2.26 m clear dimensions. View the central upright edge-on to see the four folded angles. The colour arrangement identifies the adjacent panels for this joint study.',0),
 view('An enamelled steel tray becomes an insulated wall','The survey identifies a primed steel pan, rigid backing, a screwed carrier, roughly 40 mm of insulation, a vapour barrier and an oak-veneered inner board. The exploded distances expose the original assembly sequence.',1),
 view('Tray, carrier, gasket and four-angle upright','The carrier screws to the returned panel edge. A corrugated neoprene seal fits between the carrier and steel skeleton. The exposed cut shows the four angles and their 6 mm separation. Fastener size and gasket profile are proportional.',0)],
 build(g,v){
  if(v<3)zones(g,v);
  if(v===3)joint(g);
  if(v===4)layers(g);
  if(v===5){
   cruciform(g,true,.50);
   g.box('Enamelled panel edge',[.16,0,.116],[.2,.36,.005],red);
   g.box('Folded pan return',[.062,0,.091],[.005,.36,.05],red);
   g.box('Metal carrier',[.076,0,.064],[.040,.36,.016],'#81878a');
   g.box('Neoprene seal against primary member',[.053,0,.058],[.035,.36,.011],rubber);
   for(const y of [-.106,.106])g.tube('Panel fixing · representative shank',[.055,y,.045],[.055,y,.076],.004,'#9aa5a3');
  }
 }
};
