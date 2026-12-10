import {drive,elevation,horizontal,rectangle} from './five-wall.js';
const clay='#61464a',alum='#bfcbcf',glass='#61828a',rc='#aba9a4',timber='#b48358';
const plan=([x,y])=>[(x-108)/13.8,(y-98)/13.8];
const outerA=[[108,112],[822,96],[822,281],[258,281],[184,253],[184,217],[108,188]].map(plan);
const outerB=[[108,291],[293,366],[293,793],[185,833],[162,852],[108,851]].map(plan);
const schoolOutline=[[0,1.3],[52.4,0],[52.4,29.35],[21.7,57.0],[0,54.8]];
const schoolWing=[[0,1.3],[52.4,0],[52.4,19.3],[46,21.6],[22.8,21.6],[18.1,16.5],[5.9,13.3],[0,10]];
const crossWing=[[0,14.7],[7,17],[15.9,20.3],[18.6,23.2],[18.6,53.5],[21,57],[0,54.8]];
const levels=[7.1,9.9,12.7,15.5,18.3,21.1,22.65];
const front= [[108,291],[108,851]], north=[[822,96],[108,112]];
const stairLoc=[[383,133],[605,130],[130,595]].map(plan);
function segmentWall(g,a,b,y0,y1,name,c=rc,t=.21){
 const side=elevation(g,a,b); side.plate(name,0,y0,side.length,y1-y0,-t/2,t,c);
}
function shellStructure(g){
 for(const y of [-18.7,-15.9,-13.1,0])horizontal(g,y===0?'School courtyard / theatre roof':'Parking and theatre level',schoolOutline,y,.24,rc);
 // Section A records a double-height theatre above the two parking floors.
 for(const [a,b] of [[[0,1.3],[0,54.8]],[[52.4,0],[52.4,29.35]],[[52.4,29.35],[21.7,57]],[[21.7,57],[0,54.8]]])
  segmentWall(g,a,b,-18.7,0,'Below-grade perimeter');
 for(const y of [3.7,7.1])for(const o of [schoolWing,crossWing])horizontal(g,'School floor plate',o,y,.21,rc);
 for(const y of levels.slice(0,-1))for(const o of [outerA,outerB])horizontal(g,'Apartment floor along street wing',o,y,.20,rc);
 // Setback follows A–A; the endpoint at the other wing is projected from its plan.
 horizontal(g,'Setback roof · Grands Moulins',[[0,14],[9.3,17.5],[9.3,51.0],[3.1,54.6],[0,54.6]],22.65,.20,rc);
 horizontal(g,'Setback roof · Jeanne Chauvin',[[0,1.0],[51.75,0],[51.75,8.3],[6,9.9],[0,7.3]],22.65,.2,rc);
 for(const [x,z] of stairLoc)for(const dx of [-1.35,1.35])
   segmentWall(g,[x+dx,z-1.35],[x+dx,z+1.35],0,21.15,'Concrete stair core');
 for(const [a,b] of [[[258,107],[258,187]],[[403,107],[403,187]],[[499,104],[499,279]],[[700,100],[700,278]],[[110,456],[293,456]],[[111,539],[292,539]],[[110,624],[291,624]],[[110,746],[293,746]]])
   segmentWall(g,plan(a),plan(b),7.1,21.15,'Apartment crosswall');
 for(const pts of [[[2.8,13.4],[8,15.2],[13.2,14],[18.8,15.5],[24.2,14],[30,15.4],[35.5,14],[41.6,15.5],[46.2,14.1],[51.6,15.4]],[[14,50.5],[15.4,44.5],[14.1,38.4],[15.5,32.1],[14,26.0],[15.6,20.2],[13.4,16.9]]]){
  for(let i=0;i<pts.length-1;i++){
   const edge=elevation(g,pts[i],pts[i+1]);
   for(const y of levels.slice(0,-1))edge.plate('Reinforced-concrete balcony at the folded edge',0,y,edge.length,.20,-1.15,1.18,rc);
  }
 }
 const theatre=elevation(g,[10.7,31],[36,31]);theatre.plate('Raked auditorium section',0,-12.85,24.8,.32,-4,8,rc);
 for(let i=0;i<12;i++)rectangle(g,'Theatre seating tier',12.8+i*.88,13.68+i*.88,-12.62,-12.53+.46*i,24,31,'#96938d');
}
function street(g,a,b,n,zone){
 const s=elevation(g,a,b),w=s.length/n;
 for(let i=0;i<n;i++)for(let j=0;j<6;j++){
  const y=j===0?0:levels[j-1],h=j===0?7.1:2.8,head=j===0?h*.78:h*.81;
  const x=i*w,margin=w*((i%5===1||i%5===2)?.18:.26);
  const fen=w*.39;
  s.plate('Glazed opening in clay rainscreen',x+margin,y+.33,fen,head-.33,-.10,.035,glass);
  for(const [u,bottom,width,height] of [[x,y,margin,h],[x+margin+fen,y,w-margin-fen,h],[x+margin,y,fen,.33],[x+margin,y+head,fen,h-head]]){
   // Only the principal horizontal courses are drawn at building scale.
   const rows=Math.max(1,Math.round(height/.52));
   for(let r=0;r<rows;r++)s.plate('Glazed terracotta course',u+.012,bottom+height*r/rows+.008,width-.024,height/rows-.016,0,.05,zone?'#b87856':clay);
  }
  for(const u of [x+margin-.04,x+margin+fen])s.plate('Anodised aluminium window reveal',u,y+.32,.04,head-.30,-.03,.23,alum);
 }
}
function courtyard(g,pts,zone){
 for(let i=0;i<pts.length-1;i++){
  const s=elevation(g,pts[i],pts[i+1]),bays=Math.max(1,Math.round(s.length/1.8)),w=s.length/bays;
  for(let j=0;j<5;j++){
   const y=levels[j];s.plate('Recessed apartment glazing',0,y,s.length,2.75,-1.15,.04,glass);
   s.plate('Balcony slab edge',0,y,s.length,.2,-1.15,1.18,rc);
   for(let n=0;n<bays;n++){
    const pair=shutterPair(n*w,w,(i+n+j)%4===0);
    for(let k=0;k<2;k++){
     const p0=s.point(pair[k][0],y+.17,pair[k][1]),p1=s.point(pair[k+1][0],y+.17,pair[k+1][1]);
     g.plate('Folding aluminium shutter leaf',[p0,p1,[p1[0],y+2.69,p1[2]],[p0[0],y+2.69,p0[2]]],[.012,0,.012],zone?'#d7aa66':alum);
    }
   }
  }
 }
}
function enclosing(g,zones){
 street(g,...front.map(plan),12,zones);street(g,...north.map(plan),13,zones);
 street(g,plan([108,188]),plan([108,112]),2,zones);
 courtyard(g,[[2.8,13.4],[8,15.2],[13.2,14],[18.8,15.5],[24.2,14],[30,15.4],[35.5,14],[41.6,15.5],[46.2,14.1],[51.6,15.4]],zones);
 courtyard(g,[[14,50.5],[15.4,44.5],[14.1,38.4],[15.5,32.1],[14,26.0],[15.6,20.2],[13.4,16.9]],zones);
 for(const o of [outerA,outerB])horizontal(g,'Stepped housing roof',o,21.15,.16,'#a3a5a2');
 for(const [a,b] of [[[52.4,0],[52.4,13.35]],[[0,54.8],[3.8,55.1]],[[2.8,13.4],[0,11.3]]])segmentWall(g,a,b,0,21.2,'Housing return',zones?'#a87c62':clay);
 const diag=elevation(g,[52.4,29.35],[21.7,57]);
 for(let i=0;i<12;i++)diag.plate('Buxy limestone theatre base',diag.length*i/12+.012,-10.3,diag.length/12-.024,10.3,0,.1,zones?'#a29cad':'#bdb8a8');
 horizontal(g,'School courtyard over theatre',schoolOutline,0,.16,'#bfb9a5');
 for(const path of [ [[5.9,13.3],[18.1,16.5],[22.8,21.6],[46,21.6],[52.4,19.3]], [[18.6,53.5],[18.6,23.2],[15.9,20.3]] ]){
  for(let i=0;i<path.length-1;i++){
   const e=elevation(g,path[i],path[i+1]);e.plate('School courtyard glazing',0,.1,e.length,3.5,0,.05,glass);
   e.plate('School courtyard canopy',0,3.65,e.length,.18,0,2.0,alum);
  }
 }
}
// Cut real holes into the sheet. Tapered radii sample the photographed gradient.
export function pierced(g,a,b,y,h){
 const w=Math.hypot(b[0]-a[0],b[1]-a[1]),side=elevation(g,a,b),vertices=[],faces=[];
 const nx=5,ny=16;
 for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++) {
  const U=w/nx,V=h/ny,cx=(ix+.5)*U,cy=y+(iy+.5)*V,r=Math.min(U,V)*(.12+.17*Math.abs(Math.sin(iy*.28+ix*.44)));
  const k=vertices.length;
  for(let n=0;n<8;n++){
   const t=n*Math.PI/4,c=Math.cos(t),s=Math.sin(t),f=1/Math.max(Math.abs(c),Math.abs(s));
   vertices.push(side.point(cx+c*f*U/2,cy+s*f*V/2,.002));
   vertices.push(side.point(cx+c*r,cy+s*r,.002));
   vertices.push(side.point(cx+c*r,cy+s*r,0));
   vertices.push(side.point(cx+c*f*U/2,cy+s*f*V/2,0));
  }
  for(let n=0;n<8;n++){
   const p=k+n*4,q=k+((n+1)%8)*4;
   faces.push([p,q,q+1,p+1],[p+1,q+1,q+2,p+2],[p+3,p+2,q+2,q+3]);
   if((ix===nx-1&&(n===0||n===7))||(ix===0&&(n===3||n===4))||(iy===ny-1&&(n===1||n===2))||(iy===0&&(n===5||n===6)))faces.push([p,p+3,q+3,q]);
  }
 }
 g.mesh('Perforated folded aluminium · 2 mm sheet',vertices,faces,'#c0c9ca');
 // Fold the perimeter against the outside of the square-tube frame.
 for(const x of [-.002,w])side.plate('Folded sheet jamb return · 2 mm',x,y,.002,h,-.028,.030,'#adb8b8');
 for(const v of [y-.002,y+h])side.plate('Folded sheet head / sill return · 2 mm',0,v,w,.002,-.028,.030,'#adb8b8');
}
export function frame(g,a,b,y,h){
 const side=elevation(g,a,b),c='#7e898b',t=.003,size=.03;
 for(const u of [0,side.length-size]){
  for(const d of [-size,-t])side.plate('SHS broad wall',u,y,size,h,d,t,c);
  for(const x of [u,u+size-t])side.plate('SHS side wall',x,y,t,h,-size+t,size-2*t,c);
 }
 for(const v of [y,y+h-size]){
  for(const d of [-size,-t])side.plate('SHS broad wall',size,v,side.length-2*size,size,d,t,c);
  for(const yy of [v,v+size-t])side.plate('SHS side wall',size,yy,side.length-2*size,t,-size+t,size-2*t,c);
 }
}
export function shutterPair(pos,bay,open){
 const leaf=(bay-.03)/2,angle=open?Math.PI*.265:0,run=leaf*Math.cos(angle),rise=leaf*Math.sin(angle),a=pos+.015;
 return [[a,0],[a+run,rise],[a+2*run,0]];
}
function leaf(g,a,b,y,h){pierced(g,a,b,y,h);frame(g,a,b,y,h);}
function details(g,v) {
 if(v===3){
  const a=[0,0],b=[.52,.38],c=[1.04,0],d=[1.77,0];leaf(g,a,b,.06,2.34);leaf(g,b,c,.06,2.34);leaf(g,c,d,.06,2.34);
  g.tube('Vertical folding axis',[b[0],.08,b[1]],[b[0],2.37,b[1]],.012,'#687478');
  for(const y of [0,2.42])rectangle(g,'Extruded aluminium shutter rail',-.03,1.8,y,y+.035,-.034,.02,'#67777b');
 }else if(v===4){
  pierced(g,[0,.28],[.77,.28],0,2.34);frame(g,[0,0],[.77,0],0,2.34);
  rectangle(g,'Thermally broken sliding glazing behind balcony',-.04,1.06,0,2.34,-1.09,-1.07,glass);
  for(const x of [-.04,1.01])rectangle(g,'Sliding aluminium window frame',x,x+.05,0,2.35,-1.12,-1.055,'#718283');
 }else{
  const y=.63;
  rectangle(g,'Apartment reinforced-concrete slab',-.12,.92,y-.22,y,-1.64,-1.00,rc);
  rectangle(g,'Balcony reinforced-concrete slab',-.12,.92,y-.22,y,-.91,-.12,rc);
  rectangle(g,'Thermal break between concrete elements',-.12,.92,y-.22,y,-1.00,-.91,'#cab57b');
  rectangle(g,'120 mm mineral wool at glazing head',-.12,.92,-.03,y-.22,-.995,-.875,'#c9b286');
  for(let n=0;n<7;n++)rectangle(g,'21 mm grooved cedar deck',-.12+n*.15,.024+n*.15,y+.035,y+.056,-.91,-.12,timber);
  for(const x of [.05,.76])for(const yy of [y-.17,y-.07])
   g.tube('Fastening into concrete slab edge',[x,yy,-.26],[x,yy,-.10],.01,'#697674');
  rectangle(g,'Folded anodised aluminium edge · 2 mm',-.12,.92,y-.22,y+.015,-.121,-.119,'#9fa8aa');
  rectangle(g,'Shutter guide · extruded aluminium',-.12,.92,y-.21,y-.17,-.122,-.03,'#748184');
  rectangle(g,'Shutter rail at slab edge',-.12,.92,y-.14,y-.104,-.122,-.03,'#748184');
  leaf(g,[.01,-.004],[.72,-.004],y-.17-1.04,1.03);
  rectangle(g,'Sliding glass above balcony',-.12,.92,y+.06,y+.98,-1.00,-.98,glass);
 }
}
export default{
 title:'Îlot M9-C',architect:'[bp] Architectures',system:'Glazed terracotta street elevations and folding aluminium courtyard shutters',
 sources:[{label:'Architect · press book, plans pp. 11–14 and specifications p. 19',url:'https://bfv.team/media/pages/projects/superposition/612fb540ee-1724961029/dossier-de-presse-m9-c.pdf'},{label:'Apartment floor plan · triangular balconies and adjacent wings',url:drive('1LbOmqamSKoEEDG8DocIyICg8N-qhUple')},{label:'Detail B · numbered balcony and shutter assembly',url:drive('1Yrt_2NbzBHCmrjKdHkVqBoOyFlN-xDei')},{label:'Section A · theatre, school and apartment levels',url:drive('1L-0ek3cIKNkLhxrMptnto8JKy1l4RE0q')}],
 views:[
 {title:'Two housing wings above the theatre',note:'The apartment plans set the two street wings and three stair cores. Section A sets the stacked housing, theatre void and parking decks. The upper setbacks and supports outside the cut are proportional.',source:3},
 {title:'Street walls and folded courtyard',note:'Glazed terracotta addresses the street; perforated aluminium follows the faceted balconies. The stone-clad theatre sits below the school court. Openings and shutter positions across repeated bays are representative.',source:0},
 {title:'Three enclosure systems',note:'Brown marks street terracotta, gold the folding screens and mauve the Buxy stone base. Glazing sits behind the balcony screen so it can close the apartment independently.',source:0},
 {title:'Adjacent folding shutter leaves',note:'Perforated metal leaves meet on a vertical folding axis between continuous head and sill rails. The detail specifies the leaf frame; the perforation layout, opening angle and hinge diameter are proportional.',source:2},
 {title:'Shutter, frame and inner window',note:'A 2 mm perforated sheet wraps a 30 × 30 × 3 mm aluminium tube frame. The sliding window behind the balcony forms a separate weather enclosure. The view pulls these components apart.',source:2},
 {title:'Balcony edge and shutter rail',note:'Detail B keys a reinforced-concrete balcony, thermal break, 21 mm cedar deck, folded aluminium edge trim, extruded guide hardware and 120 mm mineral wool at the inner glazing head. The anchor shape and rail section are simplified.',source:2}],
 build(g,v){if(v===0)shellStructure(g);else if(v<3)enclosing(g,v===2);else details(g,v);}
};
