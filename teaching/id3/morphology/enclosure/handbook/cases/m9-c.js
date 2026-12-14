import {planPrism} from '../structural-plates.js';
import polygons from '../vendor/polygon-clipping.js';
import {drive,elevation,horizontal,rectangle,openDeck} from './five-wall.js';
const clay='#61464a',alum='#bfcbcf',glass='#61828a',rc='#aba9a4',timber='#b48358';
const plan=([x,y])=>[(x-108)/13.8,(y-98)/13.8];
const outerA=[[108,112],[822,96],[822,281],[258,281],[184,253],[184,217],[108,188]].map(plan);
const outerB=[[108,291],[293,366],[293,793],[185,833],[162,852],[108,851]].map(plan);
const schoolOutline=[[0,1.3],[52.4,0],[52.4,29.35],[21.7,57.0],[0,54.8]];
const schoolWing=[[0,1.3],[52.4,0],[52.4,19.3],[46,21.6],[22.8,21.6],[18.1,16.5],[5.9,13.3],[0,10]];
const crossWing=[[0,14.7],[7,17],[15.9,20.3],[18.6,23.2],[18.6,53.5],[21,57],[0,54.8]];
const levels=[7.1,9.9,12.7,15.5,18.3,21.1,22.65];
const front= [[108,291],[108,851]], north=[[822,96],[108,112]];
const upperPlan=([x,y])=>[(x-100)/10.62,(y-80)/10.62];
const upperA=[[100,92],[650,80],[650,141],[627,197],[224,197],[159,173],[100,153]].map(upperPlan);
const upperB=[[100,231],[141,246],[214,310],[214,604],[142,665],[100,665]].map(upperPlan);
export const northBalcony=[[184,253],[258,280],[343,309],[382,290],[500,311],[580,290],[697,311],[739,291],[820,310]].map(plan);
const westBalcony=[[294,792],[325,711],[303,627],[325,540],[304,457],[325,417],[294,365]].map(plan);
const upperNorth=[[159,177],[224,197],[282,219],[314,202],[405,220],[465,202],[528,213],[587,220],[627,198]].map(upperPlan);
const upperWest=[[214,606],[238,491],[222,424],[239,360],[215,310]].map(upperPlan);
export const studiedFacet=3;
const holesA=[[375,423,109,177],[580,630,104,176],[344,374,109,176],[633,660,104,176]],holesB=[[110,151,581,627],[152,178,581,615]];
const inMetres=r=>[(r[0]-108)/13.8,(r[1]-108)/13.8,(r[2]-98)/13.8,(r[3]-98)/13.8];
export function setbackAt(side,u,wing,upper){
 const p=side.point(u,0,0),n=side.point(u,0,1);
 const delta=wing==='north'?n[2]-p[2]:n[0]-p[0],edge=wing==='north'?(upper?upperPlan([0,197])[1]:plan([0,281])[1]):(upper?upperPlan([214,0])[0]:plan([293,0])[0]);
 return Math.min(-.12,Math.max(-2.75,(edge-(wing==='north'?p[2]:p[0]))/delta));
}
function wallStrip(g,s,u0,u1,v,h,d0,d1,t,name,c){
 const a=s.point(u0,v,d0),b=s.point(u1,v,d1);
 const origin=s.point(0,0),out=s.point(0,0,t);
 g.plate(name,[a,b,[b[0],v+h,b[2]],[a[0],v+h,a[2]]],[out[0]-origin[0],0,out[2]-origin[2]],c);
}
function balconyDeck(g,side,y,n,upper){
 const a=side.point(0,y,setbackAt(side,0,n,upper)),b=side.point(side.length,y,setbackAt(side,side.length,n,upper));
 g.plate('Concrete balcony between glazing and folding front',[a,b,side.point(side.length,y,.025),side.point(0,y,.025)],[0,.2,0],rc);
}
function segmentWall(g,a,b,y0,y1,name,c=rc,t=.21){
 const side=elevation(g,a,b); side.plate(name,0,y0,side.length,y1-y0,-t/2,t,c);
}
function shellStructure(g){
 // Section B places the railway under the northern half. Parking is confined to the theatre excavation.
 const basement=[[0,28.6],[37.4,28.6],[37.4,41.8],[21.8,55.9],[0,53.8]];
 for(const y of [-18.7,-15.9,-13.1])horizontal(g,'Two parking levels and theatre floor',basement,y,.24,rc);
 for(let i=0;i<basement.length;i++)segmentWall(g,basement[i],basement[(i+1)%basement.length],-18.7,0,'Theatre excavation retaining wall');
 horizontal(g,'School courtyard and structural deck over railway / theatre',schoolOutline,0,.26,rc);
 // Section B exposes one strip of the rail-cover deck. Section A shows voids in its depth.
 rectangle(g,'Track-cover deck · lower flange at section B',7.15,8.10,-2.84,-2.55,.4,24.7,rc);
 for(const z of [.50,5.78,11.1,16.24,21.4,24.5])
  rectangle(g,'Web along track-cover deck section',7.15,8.10,-2.55,.02,z-.14,z+.14,rc);
 for(const z of [0.5,11.1,21.4]){
  rectangle(g,'Railway support line visible in Section B',7.36,7.86,-10.1,-3.09,z-.31,z+.31,'#999d99');
  rectangle(g,'Railway support capital',7.16,8.06,-3.09,-2.84,z-.56,z+.56,'#999d99');
 }
 // Heavy lines on the entrance plan. Continuation through the upper
 // school storey is a reading of the section, subject to structural plans.
 const sc=([x,y])=>[(x-47)/17.05,(y-80)/17.1];
 const schoolLines=[[[209,532],[334,532]],[[209,637],[334,637]],[[209,745],[334,745]],[[209,851],[334,851]],[[159,563],[159,954]],[[49,532],[159,532]],[[49,564],[159,564]],[[49,954],[159,954]],[[339,97],[339,188]],[[339,188],[737,188]],[[737,188],[737,90]],[[539,221],[539,444]],[[636,223],[636,347]],[[835,224],[835,338]],[[639,221],[789,221]],[[788,221],[788,110]],[[346,351],[440,443]]];
 for(const [a,b] of schoolLines)for(const [low,high] of [[.26,3.7],[3.91,7.1]])
  segmentWall(g,sc(a),sc(b),low,high,'School wall · plan position, bearing role indicative');
 rectangle(g,'Lower flange over theatre · section strip only',6.1,37.4,-2.18,-1.96,32,32.72,rc);
 for(const x of [6.1,9.7,12.7,15.6,18.3,22.95,27.4,30.7,33.7,37.4])
   rectangle(g,'Web over theatre · section strip only',x-.11,x+.11,-1.96,0,32,32.72,rc);
 for(const y of [3.7,7.1])for(const o of [schoolWing,crossWing]){
  const footprint=y===7.1?polygons.difference([o],[outerA],[outerB]):[[o]];
  for(const poly of footprint){
   const rings=poly.map(r=>r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]?r:[...r,r[0]]);
   g.mesh('Two-storey school wing',...planPrism(rings,[y,y+.21]),rc);
  }
 }
 for(const [y,oa,ob] of [[7.1,outerA,outerB],[9.9,outerA,outerB],[12.7,outerA,outerB],[15.5,outerA,outerB],[18.3,upperA,upperB],[21.1,upperA,upperB]]){
  openDeck(g,'Housing slab · Jeanne Chauvin',oa,y===21.1?[]:holesA.map(inMetres),y,.20,rc);
  openDeck(g,'Housing slab · Grands Moulins',ob,y===21.1?[]:holesB.map(inMetres),y,.20,rc);
 }
 for(const r of [...holesA,...holesB]){
  const [l,rr,f,b]=inMetres(r);
  for(const [a,e] of [[[l,f],[l,b]],[[rr,f],[rr,b]],[[l,f],[rr,f]]])segmentWall(g,a,e,7.1,21.1,'Apartment stair / lift enclosure');
 }
 for(const [a,b] of [[[265,108],[265,179]],[[382,198],[382,280]],[[500,104],[500,280]],[[697,198],[697,281]],[[739,101],[739,179]],[[108,456],[191,456]],[[211,456],[294,456]],[[108,539],[191,539]],[[211,584],[293,584]],[[108,712],[191,712]],[[211,748],[293,748]]])
  segmentWall(g,plan(a),plan(b),7.1,18.3,'Housing crosswall on apartment plan');
 for(const [pts,wing,upper] of [[northBalcony,'north',false],[westBalcony,'west',false],[upperNorth,'north',true],[upperWest,'west',true]])
  for(let i=0;i<pts.length-1;i++)for(const y of upper?[18.3]:[7.1,9.9,12.7,15.5])balconyDeck(g,elevation(g,pts[i],pts[i+1]),y,wing,upper);
 // The stage-to-seat rise runs east across the auditorium and stays wholly within the theatre plan.
 for(const [a,b] of [[[5.7,29.7],[5.7,43.5]],[[5.7,29.7],[31.8,29.7]],[[5.7,43.5],[31.8,43.5]],[[31.8,29.7],[31.8,43.5]]])
  segmentWall(g,a,b,-13.1,-2.0,'Auditorium perimeter');
 for(let i=0;i<12;i++)rectangle(g,'Raked auditorium seating tier',18.0+i*1.01,19.01+i*1.01,-12.91,-12.77+i*.40,29.9,43.3,'#96938d');
 rectangle(g,'Auditorium roof below school court',5.6,31.9,-2.40,-2.05,29.6,43.6,rc);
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
function courtyard(g,pts,zone,wing,upper=false){
 for(let i=0;i<pts.length-1;i++){
  const s=elevation(g,pts[i],pts[i+1]),bays=Math.max(1,Math.round(s.length/1.8)),w=s.length/bays;
  for(const j of upper?[4]:[0,1,2,3]){
   const y=levels[j],a=setbackAt(s,0,wing,upper),b=setbackAt(s,s.length,wing,upper);
   wallStrip(g,s,0,s.length,y,2.75,a,b,.035,wing+' · Recessed apartment glazing',glass);
   balconyDeck(g,s,y,wing,upper);
   for(let n=0;n<bays;n++){
    const pair=shutterPair(n*w,w,(i+n+j)%4===0);
    for(let k=0;k<2;k++){
     const p0=s.point(pair[k][0],y+.212,pair[k][1]),p1=s.point(pair[k+1][0],y+.212,pair[k+1][1]);
     const dx=p1[0]-p0[0],dz=p1[2]-p0[2],run=Math.hypot(dx,dz);
     g.plate(wing+' · Folding aluminium shutter leaf',[p0,p1,[p1[0],y+2.69,p1[2]],[p0[0],y+2.69,p0[2]]],[-.012*dz/run,0,.012*dx/run],zone?'#d7aa66':alum);
    }
   }
  }
 }
}
function enclosing(g,zones){
 street(g,...front.map(plan),12,zones);street(g,...north.map(plan),13,zones);
 street(g,plan([108,188]),plan([108,112]),2,zones);
 courtyard(g,northBalcony,zones,'north');courtyard(g,westBalcony,zones,'west');
 courtyard(g,upperNorth,zones,'north',true);courtyard(g,upperWest,zones,'west',true);
 for(const o of [upperA,upperB])horizontal(g,'Setback housing roof',o,21.13,.16,'#a3a5a2');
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
 sources:[{label:'Architect · press book, plans pp. 11–14 and specifications p. 19',url:'https://bfv.team/media/pages/projects/superposition/612fb540ee-1724961029/dossier-de-presse-m9-c.pdf'},{label:'Apartment floor plan · triangular balconies and adjacent wings',url:drive('1LbOmqamSKoEEDG8DocIyICg8N-qhUple')},{label:'Detail B · numbered balcony and shutter assembly',url:drive('1Yrt_2NbzBHCmrjKdHkVqBoOyFlN-xDei')},{label:'Section A · theatre, school and apartment levels',url:drive('1L-0ek3cIKNkLhxrMptnto8JKy1l4RE0q')},{label:'Section B · railway, theatre excavation and two parking decks',url:drive('1SQyjphoMJNh2IOMe7TXh1rtycyDMz6DQ')},{label:'High-level plan · housing setbacks',url:drive('17QWCUQNW1xIxMEUqHIORIiK17afxo3pe')},{label:'Theatre-level plan · auditorium and adjoining railway',url:drive('1TiK5lyNXX8h2R0O_V5WfmPrFETIrC1vQ')}],
 views:[
 {title:'Two housing wings above the theatre',note:'The apartment plans set the two street wings and three stair cores. Section B separates the rail deck from the theatre excavation and its two parking floors. The upper housing steps back as drawn on the high-level plan. Transfer members outside the cuts remain unresolved.',source:3},
 {title:'Street walls and folded courtyard',note:'Glazed terracotta addresses the street; perforated aluminium follows the faceted balconies. The stone-clad theatre sits below the school court. Openings and shutter positions across repeated bays are representative.',source:0},
 {title:'Three enclosure systems',note:'Brown marks street terracotta, gold the folding screens and mauve the Buxy stone base. Glazing sits behind the balcony screen so it can close the apartment independently.',source:0},
 {title:'Adjacent folding shutter leaves',note:'Perforated metal leaves meet on a vertical folding axis between continuous head and sill rails. The detail specifies the leaf frame; the perforation layout, opening angle and hinge diameter are proportional.',source:2},
 {title:'Shutter, frame and inner window',note:'A 2 mm perforated sheet wraps a 30 × 30 × 3 mm aluminium tube frame. The sliding window behind the balcony forms a separate weather enclosure. The view pulls these components apart.',source:2},
 {title:'Balcony edge and shutter rail',note:'Detail B keys a reinforced-concrete balcony, thermal break, 21 mm cedar deck, folded aluminium edge trim, extruded guide hardware and 120 mm mineral wool at the inner glazing head. The anchor shape and rail section are simplified.',source:2}],
 build(g,v){if(v===0)shellStructure(g);else if(v<3)enclosing(g,v===2);else details(g,v);}
};
