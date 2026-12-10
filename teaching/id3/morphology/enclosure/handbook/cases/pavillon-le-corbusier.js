const pitch=2.38, steel='#444c4f',rubber='#373d3c',gray='#c4c8c6',glass='#9cbac2', white='#e5e1d1',yellow='#dfb828',red='#ba4835',green='#487f67',black='#3d4448';
const doc='https://www.stadt-zuerich.ch/content/dam/stzh/kultur/Deutsch/Ausschreibung%20Le%20Corbusier/Pavillon%20Le%20Corbusier%20ZH_Bauprojektdokumentation_170323.pdf';
const view=(title,note,source)=>({title,note,source,...(source===5?{direction:[-.56,.41,-1.05]}:{})});
const perimeter=[[30,1],[102,1],[102,38],[270,38],[270,123],[174,123],[174,110],[148,110],[148,124],[126,124],[126,86],[101,86],[101,62],[78,62],[78,85],[54,85],[54,62],[30,62]];
const point=(p,y)=>[(p[0]-30)*pitch/24,y,(p[1]-1)*pitch/24];
function umbrella(g,frame){
 const x0=-.20,z0=-.18;
 for(let side=0;side<2;side++){
   const x=x0+12*side;
   const eaves=side===0?8.85:6.55, center=side===0?6.55:8.85;
   const corners=[[x,eaves,z0],[x+12,eaves,z0],[x+12,eaves,z0+12],[x,eaves,z0+12]],tip=[x+6,center,z0+6];
   for(let k=0;k<4;k++){
     const a=corners[k],b=corners[(k+1)%4];
     if(frame){g.beam('Folded canopy edge',a,b,.11,.16,steel);g.beam('Canopy fold',a,tip,.12,.17,steel);}
     else g.plate('Independent folded roof canopy',[a,b,tip],[0,-.09,0],side===0?'#747b78':'#626d6d');
   }
 }
 // Nine independent canopy supports; the two central support elevations follow the canopy cross-section.
 for(const x of [x0+.14,x0+12,x0+23.86])for(const z of [z0+.14,z0+6,z0+11.86]){
   const y=x<x0+12?8.78:6.55;
   g.tube('Independent canopy post',[x,0,z],[x,y,z],.095,steel);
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
function zones(g,mode){
 const frames=mode===0;const body=floors.map(r=>r.map(p=>point(p,0)));
 g.plate('Concrete podium · entrance floor plan',body[0],[0,-.25,0],'#b7b4ab');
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
     const part=(n,u0,u1,y0,y1,c)=>{if(u1-u0<.002||y1-y0<.002)return;g.plate(n,[at(u0,y0),at(u1,y0),at(u1,y1),at(u0,y1)],nd.map(a=>a*.034),c);};
     const pitchU=pitch/domain*extent;
     const grid=[segMin];for(let x=Math.ceil(segMin/pitchU+.002)*pitchU;x<segMax-.002;x+=pitchU)grid.push(x);grid.push(segMax);
     for(const u of grid)g.beam('Module upright',at(u,h),at(u,h+pitch),.12,.12,steel);
     g.beam('Welded frame head',at(ua,h+pitch),at(ub,h+pitch),.12,.12,steel);
     if(k===0)g.beam('Module sill',at(ua,h+.035),at(ub,h+.035),.12,.12,steel);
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
      const c=point([x*280/900,z*280/900],0);g.beam('Entrance-plan support',c,[c[0],4.76,c[2]],.12,.12,steel);
   }
 }else g.plate('Terrace deck',body[1].map(([x,y,z])=>[x,4.76,z]),[0,.10,0],'#b0b1a9');
 const a=point([126,124],0),b=point([148,124],0);
 g.plate('Concrete access ramp · cut',[[a[0],0,a[2]+8],[b[0],0,b[2]+8],[b[0],2.38,b[2]],[a[0],2.38,a[2]]],[0,-.16,0],'#aaa9a2');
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
 {label:'City of Zürich · completed conservation work',url:'https://www.stadt-zuerich.ch/de/planen-und-bauen/portfolio/bauten-anlagen/kulturbauten/pavillon-le-corbusier.html'},{label:'Four coloured elevations and floor plans · course drawing',url:'https://drive.google.com/file/d/1QetZQm09jq5GJAja4Qmk8ub1EFt550Ui/view'}],
 views:[
 view('Two independent steel structures','Square frames use 2.38 m centres and 2.26 m clear modules. A separately welded canopy bears on nine columns. The entrance and upper outlines are traced separately. The basement, ramp profile, exact canopy post sections and detailed folds remain unresolved.',0),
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
