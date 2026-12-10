import {facade,slab,drive} from './drawing-geometry.js';
const renderPt=([x,z])=>[(x-200)*.143,(z-405)*.143];
const school=[[103,245],[260,203],[397,451],[397,835],[255,835],[206,451]];
const north=[[3,53],[211,3],[267,137],[84,212]];
const foyer=[[84,212],[267,137],[292,189],[260,203],[103,245]];
const hall=[[527,520],[781,520],[781,918],[537,918],[513,863]];
const parts=[
 [[103,245],[158,230],[199,331],[263,451],[207,451]],
 [[207,451],[263,451],[312,835],[255,835]],
 [[205,216],[260,203],[397,451],[341,468]],
 [[341,468],[397,451],[397,835],[343,835]],
 [[103,245],[260,203],[267,216],[110,259]],
 [[255,814],[397,814],[397,835],[255,835]]];
const coreWalls=[[[210,451],[245,439]],[[245,439],[251,481]],[[251,481],[266,479]],
 [[291,695],[325,691]],[[325,691],[325,741]],[[325,741],[298,747]],
 [[186,291],[217,278]],[[217,278],[230,311]],[[230,311],[199,324]]];
function floor(g,n,p,y,t,c){slab(g,n,p.map(renderPt),y,t,c);}
function solid(g,v){
 const concrete='#c0bcb1', steel='#606a70';
 floor(g,'Ground plate · school and entrance',school,0,.28,concrete);floor(g,'Ground plate · aula and refectory',north,0,.28,concrete);floor(g,'Shared entrance foyer',foyer,0,.28,concrete);
 // The upper-level plan shows the east glazing in front of the slab edge.
 const deckParts=parts.map(p=>p.map(([x,z])=>[x===397&&z>=451?x-.386/.143:x,z]));
 for(let i=1;i<=3;i++)for(const p of deckParts)floor(g,'Teaching floor around central void · '+i,p,i*3.85,.27,concrete);
 for(let i=1;i<=2;i++){
  const s=(u,v)=>[north[0][0]+(north[1][0]-north[0][0])*u+(north[3][0]-north[0][0])*v,north[0][1]+(north[1][1]-north[0][1])*u+(north[3][1]-north[0][1])*v];
  for(const q of [[0,0,1,.35],[0,.35,.34,.71],[.66,.35,1,.71],[0,.71,1,1]]){const [a,b,c,d]=q;floor(g,'All-day wing floor around stair opening',[[a,b],[c,b],[c,d],[a,d]].map(p=>s(...p)),i*3.85,.27,concrete);}
 }
 for(const [a,b] of coreWalls){const f=facade(g,renderPt(a),renderPt(b));f.rect('Concrete core wall · traced plan cut',0,f.length,0,15.35,0,.23,concrete);}
 // Positions are visible column marks in the upper-level plan.
 const supports=[[106,247],[160,230],[205,217],[258,205],[136,302],[162,349],[187,401],[239,428],[279,387],[298,307],[326,355],[350,408],[374,422],[395,451],[215,501],[224,556],[231,611],[238,665],[247,720],[254,777],[257,830],[393,464],[393,517],[393,575],[393,629],[393,684],[393,740],[393,797],[393,831],[7,55],[58,43],[100,34],[158,19],[211,6],[37,112],[60,164],[84,208],[266,135],[247,85]];
 for(const p of supports){const [x,z]=renderPt(p),h=p[1]<215&&p[0]<268?11.45:15.31;g.box('Point support · flat slab',[x,h/2,z],[.34,h,.34],concrete);}
 floor(g,'Detached sports hall · hall floor',hall,-2.4,.3,concrete);
 // The steel hall spans the courts. Individual concealed truss profiles are not assigned.
 floor(g,'Detached sports hall · roof extent',hall,7.65,.17,steel);
 roofs(g);
}
function roofs(g){
 // Cover the classroom strips while the central north-lit roof follows the bent school spine.
 for(const p of parts)floor(g,'Roof deck over classrooms',p,15.38,.20,'#a6a79d');
 floor(g,'All-day wing roof extent',north,11.54,.20,'#b3b4a7');
 for(const [a,b,c,d,count] of [
 [[158,230],[205,216],[342,460],[263,451],5],[[263,451],[342,460],[342,831],[312,831],6]]) {
  const mix=(p,q,t)=>p.map((n,i)=>n+(q[i]-n)*t);
  for(let n=0;n<count;n++){
   const left=renderPt(mix(a,d,n/count)),right=renderPt(mix(b,c,n/count)),nextL=renderPt(mix(a,d,(n+1)/count)),nextR=renderPt(mix(b,c,(n+1)/count));
   const map=(p,y)=>[p[0],y,p[1]];
   g.plate('Pitched concrete roof plane · central rooflight',[map(left,15.38),map(right,15.38),map(nextR,16.85),map(nextL,16.85)],[0,-.13,0],'#b5b9b2');
   g.plate('North-facing clerestory',[map(nextL,15.38),map(nextR,15.38),map(nextR,16.85),map(nextL,16.85)],[0,0,.05],'#9bb9c1');
  }
 }
}
function envelope(g,zones){
 const colors=zones?['#c99253','#70a5ad','#96af71']:['#cb8038','#67848a','#a8b951'];
 for(const [poly,levels,label] of [[school,4,'Teaching wing'],[north,3,'All-day wing']]){
  const ring=poly.map(renderPt);
  for(let i=0;i<ring.length;i++){
   const f=facade(g,ring[i],ring[(i+1)%ring.length],true);
   for(let k=0;k<levels;k++){
    const y=k*3.85,h=3.78;
    const n=Math.max(2,Math.round(f.length/2.45)),pitch=f.length/n;
    for(let j=0;j<n;j++){
     const x=j*pitch,cut=x+pitch*.37;
     f.rect(label+' · green expanded-metal sheet',x+.025,cut,y+.10,y+h,-.08,.055,colors[2]);
     f.rect(label+' · glazed window',cut+.03,x+pitch-.02,y+.10,y+h,-.34,.05,colors[1]);
     f.rect('Projecting orange blade',x,x+.043,y+.055,y+h,0,.33,colors[0]);
    }
    f.rect('Horizontal floor band',0,f.length,y,y+.11,-.055,.24,'#6a716a');
   }
  }
 }
 const r=foyer.map(renderPt);for(let i=0;i<r.length;i++){const f=facade(g,r[i],r[(i+1)%r.length],true);f.rect('Shared entrance · ground floor glazing',0,f.length,0,3.73,-.03,.07,'#91b7bc');}
 const hr=hall.map(renderPt);for(let i=0;i<hr.length;i++){const f=facade(g,hr[i],hr[(i+1)%hr.length],true);f.rect('Detached sports hall · dark outer textile skin',0,f.length,-.18,7.7,0,.13,zones?'#967990':'#515b5d');}
 floor(g,'Sports hall roof',hall,7.65,.17,'#acb1a6');roofs(g);
}
function meshSheet(g,w,h,z){
 // Real open rhombi, clipped to a panel rectangle. Sheet relief varies across a strand.
 const pts=[],faces=[],dx=w/9,dy=h/46;
 for(let r=0;r<46;r++)for(let k=-1;k<=9;k++)for(const sign of [-1,1]){
  let x=(k+(r%2?0:.5))*dx,xx=x+sign*dx/2,y=r*dy,yy=y+dy;
  if(Math.min(x,xx)<-.0001||Math.max(x,xx)>w+.0001)continue;
  const i=pts.length,s=.009;pts.push([x-s,y,z],[x+s,y,z-.009],[xx+s,yy,z-.009],[xx-s,yy,z]);faces.push([i,i+1,i+2],[i,i+2,i+3]);
 }
 g.mesh('Expanded metal · open diamond strands',pts,faces,'#a4b456');
}
function bay(g,v){
 const f=facade(g,[0,0],[3.2,0]);
 const h=5.5,w=.82, screen=v===4?.65:0;
 meshSheet(g,w,h,screen);
 for(const x of [0,w])f.rect('Orange vertical blade',x-.019,x+.019,0,h,screen+.16,.38,'#d9873b');
 for(const y of [0,h-.055])f.rect('Screen horizontal edge',0,w,y,y+.055,screen+.025,.11,'#727c68');
 if(v===4){f.rect('Opaque wall behind suspended expanded metal',.02,w-.02,.025,h-.025,-.72,.22,'#a7a69b');return;}
 f.rect('Window · thermally enclosed plane',w+.025,2.42,0,h,-.31,.054,'#7198a2');
 for(const x of [w,2.42])f.rect('Window jamb',x,x+.055,0,h,-.24,.16,'#4a565a');
 for(const y of [0,h-.075])f.rect('Window head or sill',w,2.48,y,y+.075,-.24,.16,'#4a565a');
 if(v===3){for(let k=0;k<22;k++){const y=3+k*.105;f.rect('Exterior blind · deployed on neighboring window',w+.05,2.4,y,y+.043,-.10,.08,'#555d5e');}}
 else{f.rect('Horizontal support line at floor level',0,2.48,-.07,.07,-.18,.14,'#606d71');g.box('Concrete slab edge behind frame',[1.23,-.12,-.9],[2.65,.26,1.24],'#c0bcb1');}
}
export default {title:'Learning Centre Biberach',architect:'Lanz Schwager Architekten',system:'Expanded-metal screens, projecting blades and external blinds',
sources:[drive('Architect · second upper floor','1P-bdXX5KTiGvELbQXNsxUB9XX5_cjIW3'),drive('Architect · ground level and sports hall','1IjsWAB-pXZLll7lC4so8I9aRtCQlx1EY'),drive('Architect · third upper floor','1l7QTLLbReqDm2C0n3-lJ3mif7_0MNu4j'),drive('Architect · longitudinal section','164yYRxbKmbQdXGl-iAzVmUujuKqz_6aM'),
 {label:'Fischer + Leisering · structural description, Dollinger Realschule',url:'https://www.fischer-leisering.de/projekte/detail/neubau-realschule-dollinger-ganztageszentrum-und-sporthalle/'},
 {label:'KuB · facade system and installation scope',url:'https://www.kub-fassadentechnik.at/referenzen/rbz-realschule-mit-bildungszentrum'},
 {label:'Metalltech · expanded-metal panels',url:'https://metalltech.nl/project/raumliches-bildungszentrum/'},drive('Photograph · blades, mesh and external blind','1CnhtrNuhil5xUS38YMSBtFyT7mm7hmXo')],
views:[
 {title:'Concrete teaching wings and separate sports hall',note:'Upper plans locate the kink, teaching strips and stair voids. The school uses point-supported flat slabs. The outlines simplify curved galleries, and the sports hall steel framing schedule remains unresolved.',source:0},
 {title:'The screen wraps two heights',note:'The four-storey school steps down to the three-storey all-day wing at the entrance. The detached hall has a dark textile facade. Screen spacing is proportional and omits the individual bay schedule.',source:1},
 {title:'Teaching bands, entrance and sports hall',note:'Green identifies the screened bands, blue the windows, ochre their projecting blades, and mauve the sports hall skin. Repetition follows the photographed rhythm.',source:5},
 {title:'Expanded metal beside a blind',note:'The narrow green sheet and wider glazed bay meet at an orange projecting blade. Dark external blinds move independently of the fixed sheet. Mesh and blind pitches are enlarged for reading.',source:7},
 {title:'Outer screen and opaque backing',note:'Metalltech records 5.5 m tall panels. The expanded-metal diamond openings and coloured edge blades are modeled separately from the opaque weather enclosure. Its internal insulation and membrane build-up is unresolved.',source:6},
 {title:'Screen edge at the floor band',note:'The frame sits in front of the slab edge and the window returns to the enclosed plane behind the blade. The external support band is visible. The concealed bracket, stand-off and fixing schedule remain unresolved.',source:5}],
build(g,v){if(v===0)return solid(g);if(v===1||v===2)return envelope(g,v===2);bay(g,v);}}
