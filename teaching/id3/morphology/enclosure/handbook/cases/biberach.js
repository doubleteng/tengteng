import {piercedSlab} from './facade-solid-helpers.js';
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
const schoolGallery={rim:[[103,245],[260,203],[394.3,451],[394.3,835],[255,835],[206,451]],holes:[[[187,253],[198,240],[206,241],[217,260],[216,270],[207,274],[193,276],[185,272],[181,263]],[[229,350],[241,338],[249,336],[257,341],[307,439],[306,449],[298,454],[279,453],[276,433],[275,415],[262,395],[241,371]],[[286,488],[295,473],[307,472],[317,478],[331,478],[337,486],[337,508],[327,517],[308,523],[311,535],[327,562],[330,575],[326,582],[315,580],[292,567],[289,559]],[[292,594],[297,587],[305,586],[323,597],[329,607],[329,656],[324,664],[294,664],[291,659],[303,646],[316,640],[317,632]],[[318,777],[322,765],[330,764],[334,770],[332,788],[329,794],[321,795],[318,789]]],surface:[[5,55,62],[56,55,5],[43,54,53],[5,27,42],[37,36,35],[31,30,29],[28,27,5],[5,0,15],[26,25,24],[16,15,0],[0,14,13],[6,14,0],[4,5,62],[57,56,5],[43,53,52],[5,42,41],[37,35,34],[29,28,5],[5,15,26],[26,24,23],[17,16,0],[0,13,12],[7,6,0],[4,62,61],[58,57,5],[38,37,34],[5,26,23],[17,0,12],[7,0,1],[3,4,61],[58,5,51],[43,52,51],[51,5,41],[38,34,33],[5,23,22],[18,17,12],[8,7,1],[3,61,60],[58,51,50],[43,51,41],[29,5,22],[18,12,11],[9,8,1],[3,60,59],[58,50,49],[44,43,41],[31,29,22],[18,11,10],[10,9,1],[2,3,59],[58,49,48],[45,44,41],[31,22,21],[18,10,1],[2,59,58],[58,48,47],[46,45,41],[31,21,20],[19,18,1],[2,58,47],[46,41,40],[31,20,19],[19,1,2],[2,47,46],[46,40,39],[32,31,19],[46,39,38],[32,19,2],[2,46,38],[33,32,2],[2,38,33]]};
const northGallery={rim:[[3,53],[211,3],[267,137],[84,212]],holes:[[[95,101],[99,94],[107,91],[144,90],[153,95],[157,103],[153,114],[127,138],[116,141],[107,135],[100,120]]],surface:[[0,4,14],[5,4,0],[3,0,14],[6,5,0],[3,14,13],[7,6,0],[3,13,12],[7,0,1],[2,3,12],[8,7,1],[2,12,11],[9,8,1],[2,11,10],[10,9,1],[1,2,10]]};
function gallery(g,name,profile,y,t,c){
 const rings=[profile.rim,...profile.holes],coords=rings.flat().map(renderPt),n=coords.length;
 const pts=[...coords.map(([x,z])=>[x,y,z]),...coords.map(([x,z])=>[x,y-t,z])],faces=[];
 for(const tri of profile.surface)faces.push([...tri].reverse(),tri.map(i=>i+n));
 let i=0;
 for(const [r,ring] of rings.entries()){
  const winding=ring.reduce((sum,a,k)=>{const b=ring[(k+1)%ring.length];return sum+a[0]*b[1]-b[0]*a[1];},0);
  for(let j=0;j<ring.length;j++){const a=i+j,b=i+(j+1)%ring.length,face=[a,b,b+n,a+n];faces.push((winding>0)===(r===0)?face:face.reverse());}
  i+=ring.length;
 }
 g.mesh(name,pts,faces,c);
}
const sportsDrawing='https://www.biberach-riss.de/media/custom/1516_2327_1.PDF#page=4';
const westAt=z=>z<=863?527-14*(z-520)/343:513+24*(z-863)/55;
const hallHigh=[[575,520],[781,520],[781,918],[575,918]];
const hallLow=[[527,520],[575,520],[575,918],[537,918],[513,863]];
function sports(g,structure){
 const steel='#627276',concrete='#b7b6aa',point=(px,y,pz)=>{const [x,z]=renderPt([px,pz]);return [x,y,z];};
 floor(g,'High steel-deck roof over courts',hallHigh,7.65,.16,'#9fa8a4');
 floor(g,'Low roof over spectator concourse and ancillary rooms',hallLow,5.88,.16,'#a8afa8');
 const fascia=facade(g,renderPt([575,520]),renderPt([575,918]));
 fascia.rect('Roof step above spectator concourse',0,fascia.length,5.88,7.65,0,.16,steel);
 if(!structure)return;
 floor(g,'Piled concrete base below four sports courts',hall,-2.4,.32,concrete);
 floor(g,'Upper spectator concourse beside the courts',hallLow,2.81,.24,concrete);
 for(let k=0;k<=16;k++){
  const z=521+k*396/16,l=575,r=779,top=7.65-.16-.095,bottom=5.48;
  for(const x of [l,r])g.beam('Court roof bearing post',point(x,-2.4,z),point(x,bottom-.08,z),.24,.30,steel);
  g.beam('Steel truss · top chord',point(l,top,z),point(r,top,z),.19,.19,steel);
  g.beam('Steel truss · bottom chord',point(l,bottom,z),point(r,bottom,z),.16,.16,steel);
  for(let j=0;j<=10;j++){
   const x=l+(r-l)*j/10;
   g.beam('Truss panel upright',point(x,bottom,z),point(x,top,z),.100,.115,steel);
   if(j<10)g.beam('Truss web diagonal · slopes reverse at midspan',point(x,j<5?top:bottom,z),point(x+(r-l)/10,j<5?bottom:top,z),.10,.11,steel);
  }
  const w=westAt(z)+1.1;
  g.beam('Ancillary wing outside support',point(w,-2.4,z),point(w,5.77,z),.25,.28,concrete);
  for(const [a,y] of [[2.81,.28],[5.88,.22]])
   g.beam('Ancillary wing beam to tall court bearing line',point(w,a-y,z),point(l,a-y,z),.24,.31,steel);
 }
 // The municipal transverse section records these pile axes, not a complete pile plan.
 const z=816;
 for(const px of [156,254,277,322,354,421,489,556,626,669,717]){
  const x=779+(px-717)*(575-779)/(275-717);
  g.tube('Pile at municipal section · cropped below base, diameter indicative',point(x,-6.4,z),point(x,-2.69,z),.14,concrete);
 }
}
function solid(g,v){
 const concrete='#c0bcb1', steel='#606a70';
 floor(g,'Ground plate · school and entrance',school,0,.28,concrete);floor(g,'Ground plate · aula and refectory',north,0,.28,concrete);floor(g,'Shared entrance foyer',foyer,0,.28,concrete);
 // Each gallery is a continuous plate with separately traced apertures.
 for(let i=1;i<=3;i++)gallery(g,'Teaching gallery around discrete stair and light wells',schoolGallery,i*3.85,.27,concrete);
 for(let i=1;i<=2;i++)gallery(g,'Aula gallery around rounded central opening',northGallery,i*3.85,.27,concrete);
 const gridRows=[[[37,112],[247,85]],[[60,164],[266,135]]];
 for(const [a,b] of gridRows){
  const [x,z]=renderPt(a),[u,v]=renderPt(b);
  for(const y of [3.85,7.70])g.beam('Aula composite girder · span line indicative',[x,y-.50,z],[u,y-.50,v],.28,.55,steel);
 }
 for(const [a,b] of coreWalls){const f=facade(g,renderPt(a),renderPt(b));f.rect('Concrete core wall · traced plan cut',0,f.length,0,15.35,0,.23,concrete);}
 // Positions are visible column marks in the upper-level plan.
 const supports=[[106,247],[160,230],[205,217],[258,205],[136,302],[162,349],[187,401],[239,428],[279,387],[298,307],[326,355],[350,408],[374,422],[395,451],[215,501],[224,556],[231,611],[238,665],[247,720],[254,777],[257,830],[393,464],[393,517],[393,575],[393,629],[393,684],[393,740],[393,797],[393,831],[7,55],[58,43],[100,34],[158,19],[211,6],[37,112],[60,164],[84,208],[266,135],[247,85]];
 for(const p of supports){const [x,z]=renderPt(p),h=p[1]<215&&p[0]<268?11.45:15.31;g.box('Point support · flat slab',[x,h/2,z],[.34,h,.34],concrete);}
 sports(g,true);
 roofs(g);
}
function roofs(g){
 // Cover the classroom strips while the central north-lit roof follows the bent school spine.
 for(const p of parts)floor(g,'Roof deck over classrooms',p,15.38,.20,'#a6a79d');
 // Section A–A has eleven rooflights confined to the centre of the school
 // and two over the separate aula. Return the end bays to a flat deck.
 const mix=(p,q,t)=>p.map((n,i)=>n+(q[i]-n)*t);
 function light(a,b,c,d,count,y,name){
   const v=(p,h)=>{const [x,z]=renderPt(p);return [x,h,z]};
   for(let n=0;n<count;n++){
     const row=(f,h)=>[v(mix(a,d,(n+f)/count),h),v(mix(b,c,(n+f)/count),h)];
     const [l,r]=row(0,y),[u,w]=row(.37,y+1.47),[p,q]=row(1,y);
     g.plate(name+' · inclined clerestory',[l,r,w,u],[0,-.052,0],'#88aeb9');
     g.plate(name+' · opaque pitched return',[u,w,q,p],[0,-.15,0],'#b5b9b2');
     for(const [a,b,c] of [[l,u,p],[r,w,q]])g.plate(name+' · cheek',[a,b,c],[.06,0,0],'#939a99');
   }
 }
 const A=[158,230],B=[205,216],C=[342,460],D=[263,451],E=[312,831],F=[342,831];
 const startL=mix(A,D,.64),startR=mix(B,C,.64),endL=mix(D,E,.55),endR=mix(C,F,.55);
 floor(g,'End deck before school rooflights',[A,B,startR,startL],15.38,.20,'#a6a79d');
 floor(g,'End deck beyond school rooflights',[endL,endR,F,E],15.38,.20,'#a6a79d');
 light(startL,startR,C,D,3,15.38,'Teaching wing');light(D,C,endR,endL,8,15.38,'Teaching wing');
 const opening=[[81,85],[168,62],[190,106],[103,138]];
 piercedSlab(g,'All-day wing roof around two lights',[north,opening].map(q=>q.map(renderPt)),11.34,.20,'#b3b4a7');
 light(...opening,2,11.54,'Aula');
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
 for(const [wa,height,indices] of [[hallHigh,7.65,[0,1,2]],[hallLow,5.88,[0,2,3,4]]])for(const i of indices){const f=facade(g,renderPt(wa[i]),renderPt(wa[(i+1)%wa.length]),true);f.rect('Sports hall · textile elevation',0,f.length,-.18,height,0,.13,zones?'#967990':'#515b5d');}
 sports(g,false);roofs(g);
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
 {label:'Metalltech · expanded-metal panels',url:'https://metalltech.nl/project/raumliches-bildungszentrum/'},drive('Photograph · blades, mesh and external blind','1CnhtrNuhil5xUS38YMSBtFyT7mm7hmXo'),{label:'Municipal hall plans and 1:100 structural cross-section',url:sportsDrawing}],
views:[
 {title:'Concrete teaching wings and separate sports hall',note:'Upper plans locate the kink, teaching strips and stair voids. The school uses point-supported flat slabs. The gallery slabs wrap discrete stair and light wells. The municipal hall section supplies the ten-panel truss, stepped roof and pile axes at one cut. Section sizes and longitudinal frame spacing are proportional.',source:0},
 {title:'The screen wraps two heights',note:'The four-storey school steps down to the three-storey all-day wing at the entrance. The detached hall has a dark textile facade. Screen spacing is proportional and omits the individual bay schedule.',source:1},
 {title:'Teaching bands, entrance and sports hall',note:'Green identifies the screened bands, blue the windows, ochre their projecting blades, and mauve the sports hall skin. Repetition follows the photographed rhythm.',source:5},
 {title:'Expanded metal beside a blind',note:'The narrow green sheet and wider glazed bay meet at an orange projecting blade. Dark external blinds move independently of the fixed sheet. Mesh and blind pitches are enlarged for reading.',source:7},
 {title:'Outer screen and opaque backing',note:'Metalltech records 5.5 m tall panels. The expanded-metal diamond openings and coloured edge blades are modeled separately from the opaque weather enclosure. Its internal insulation and membrane build-up is unresolved.',source:6},
 {title:'Screen edge at the floor band',note:'The frame sits in front of the slab edge and the window returns to the enclosed plane behind the blade. The external support band is visible. The concealed bracket, stand-off and fixing schedule remain unresolved.',source:5}],
build(g,v){if(v===0)return solid(g);if(v===1||v===2)return envelope(g,v===2);bay(g,v);}}
