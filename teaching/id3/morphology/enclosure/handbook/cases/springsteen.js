const timber='#c7976a',steel='#596a72',deck='#adb0aa',clt='#dfbd91',glass='#8eafb9',rust='#ad603f',darkRust='#844a35';
const length=206*.3048,width=74*.3048,height=30*.3048, floor=4.48;
const plate=(g,n,xy,y,t,c)=>g.plate(n,xy.map(([x,z])=>[x,y,z]),[0,t,0],c);
const box=(g,n,x0,x1,y0,y1,z0,z1,c)=>g.box(n,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[x1-x0,y1-y0,z1-z0],c);
const local=(x,z)=>[(x-278)*length/540,(z-150)*width/198];
function planPanel(g,n,points,y,t,c){plate(g,n,points.map(([x,z])=>local(x,z)),y,t,c);}
function frame(g){
 box(g,'Ground floor',0,length,-.24,0,0,width,deck);
 // The central stair and adjoining freight lift share a clear-cut floor well.
 // The narrow egress stair is a separate opening in the theater service core.
 const floorRect=(name,x0,x1,z0,z1,c)=>planPanel(g,name,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],floor-.24,.24,c);
 for(const [x0,x1,z0,z1] of [[548,818,150,264],[548,818,299,348],[614,818,264,299]])
  floorRect('Upper CLT floor · opening at monumental stair and freight lift',x0,x1,z0,z1,clt);
 floorRect('Upper CLT bridge at central double-height hall',494,548,234,264,clt);
 for(const [x0,x1,z0,z1] of [[424,494,150,320],[424,494,334,348],[424,436,320,334],[474,494,320,334]])
  floorRect('Upper floor at theater service and egress stair',x0,x1,z0,z1,deck);
 planPanel(g,'Upper theater gallery · open to below',[[334,150],[424,150],[424,226],[414,226],[414,272],[424,272],[424,347],[333,347],[333,325],[340,317],[393,317],[395,312],[395,183],[389,178],[340,178],[334,174]],floor-.24,.24,deck);
 const [aud]=local(494,150);
 // The steel and masonry theater zone ends at the double-height entry hall.
 // Clear structural span is 70 ft; the bearing depth and beam spacing are
 // reconstructed from the overall width and are not a published steel schedule.
 const clear=70*.3048,start=(width-clear)/2,stop=width-start;
 const horizontal=(name,x,y,z0,z1,w,h)=>{
  for(const yy of [y-h/2,y+h/2-.015])box(g,name+' flange',x-w/2,x+w/2,yy,yy+.015,z0,z1,steel);
  box(g,name+' web',x-.006,x+.006,y-h/2+.015,y+h/2-.015,z0,z1,steel);
 };
 for(const z of [0,width]){
  const l=length*.16,r=length*.262;
  box(g,'Theater perimeter masonry below the side-window opening',0,aud,0,height/3,z-.11,z+.11,'#b4aea3');
  for(const [a,b] of [[0,l],[r,aud]])box(g,'Theater perimeter masonry beside the side-window opening',a,b,height/3,height,z-.11,z+.11,'#b4aea3');
  g.beam('Theater longitudinal steel perimeter girder',[0,height-.26,z],[aud,height-.26,z],.26,.48,steel);
 }
 for(let i=0;i<=6;i++){
  const x=aud*i/6;
  horizontal('Clear-span steel theater roof beam',x,height-.32,start,stop,.29,.62);
  for(const z of [0,stop])horizontal('Steel bearing extension at theater perimeter',x,height-.32,z,z+start,.29,.62);
 }
 // The transverse roof beams carry deck ribs spanning in the longitudinal direction.
 // The engineer identifies the shallow composite deck. Flute and gauge dimensions are indicative.
 const trough=height-.01,crest=trough+.046,roofTop=height+.15,gauge=.002;
 const pitches=Math.ceil(width/.30),pitch=width/pitches;
 const profile=[[0,0,trough]];
 for(let i=0;i<pitches;i++){
   for(const [fraction,y] of [[.18,trough],[.29,crest],[.78,crest],[.89,trough],[1,trough]]){
     profile.push([0,(i+fraction)*pitch,y]);
   }
 }
 const sheet=profile.map(([x,z,y])=>[x,y,z]);
 g.plate('Concrete topping cast to the profiled steel deck',[...sheet,[0,roofTop,width],[0,roofTop,0]],[aud,0,0],deck);
 g.plate('Continuous folded steel deck spanning the theater beams',[...sheet,...sheet.slice().reverse().map(([x,y,z])=>[x,y-gauge,z])],[aud,0,0],steel);
 const inner=[617,669,728].map(x=>local(x,198));
 for(const [x,z] of inner){box(g,'Gallery glulam column · upper plan',x-.19,x+.19,0,height,z-.19,z+.19,timber);g.beam('Glulam girder across gallery',[x,height,0],[x,height,width],.24,.62,timber);}
 for(const [px,pz] of [[494,198],[548,198],[494,264],[548,264],[617,264],[669,264],[728,264],[617,302],[669,302],[728,302]]){
   const [x,z]=local(px,pz);
   box(g,'Column on the upper gallery or hall grid',x-.17,x+.17,0,height,z-.17,z+.17,timber);
 }
 for(const pz of [198,264]){
   const [x,z]=local(494,pz),[gallery]=local(548,pz),[east]=local(818,pz);
   g.beam('Longitudinal glulam gallery roof girder',[x,height-.29,z],[east,height-.29,z],.27,.57,timber);
   g.beam('Glulam girder below occupied upper gallery',[gallery,floor-.52,z],[east,floor-.52,z],.27,.56,timber);
  }
  for(const px of [617,669,728]){
   const [x]=local(px,150);
   for(const [a,b] of [[0,local(0,198)[1]],[local(0,198)[1],local(0,264)[1]],[local(0,264)[1],width]])
    g.beam('Glulam floor beam below CLT panels',[x,floor-.49,a],[x,floor-.49,b],.23,.50,timber);
  }
 for(const z of [.36,width-.36]){
   for(const [px] of [[494],[548],[617],[669],[728],[818]]){
    const [x]=local(px,150);
    box(g,'Steel column on the perimeter framing line',x-.13,x+.13,0,height,z-.13,z+.13,steel);
   }
   for(const y of [floor,height])g.beam('Gallery steel edge beam',[aud,y,z],[length,y,z],.27,.52,steel);
 }
 box(g,'Gallery and hall CLT roof plane',aud,length,height,height+.16,0,width,clt);
 for(const [p,q] of [[[587,264],[614,264]],[[587,299],[614,299]],[[614,264],[614,299]]]){
   const a=local(...p),b=local(...q);g.plate('Lift shaft at central stair',[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],height,b[1]],[a[0],height,a[1]]],a[0]===b[0]?[.15,0,0]:[0,0,.15],'#a39e94');
 }
}
function foldedPanel(g,name,transform,x0,x1,y0,y1,d,c){
 const a=x0+(x1-x0)*.67;
 // The long crease rises from the plate face to the course above.
 const A=transform(x0,y0,0),B=transform(a,y0,d),C=transform(x1,y0,0),D=transform(x1,y1,0),E=transform(a,y1,.015),F=transform(x0,y1,0);
 const off=transform(0,0,-.016).map((v,i)=>v-transform(0,0,0)[i]);
 for(const f of [[A,B,E],[A,E,F],[B,C,D],[B,D,E]])g.plate(name,f,off,c);
}
function facades(g,zones){
 const corners=[[0,0],[length,0],[length,width],[0,width]];
 for(const [i,start] of corners.entries()){
  const end=corners[(i+1)%4],dx=end[0]-start[0],dz=end[1]-start[1],len=Math.hypot(dx,dz);
  const p=(u,y,v)=>[start[0]+(dx*u+dz*v)/len,y,start[1]+(dz*u-dx*v)/len];
  function plane(n,u0,u1,y0,y1,v,t,c){g.plate(n,[p(u0,y0,v),p(u1,y0,v),p(u1,y1,v),p(u0,y1,v)],[t*dz/len,0,-t*dx/len],c);}
  if(i===3){
   const jamb=.83,sill=.38,top=sill+26*.3048,step=(len-2*jamb)/20;
   for(let j=0;j<20;j++)for(const [bottom,head] of [[sill,(sill+top)/2],[(sill+top)/2,top]])
    plane('Theater IGU at the glass-to-glass mid-height joint',jamb+step*j+.006,jamb+step*(j+1)-.006,bottom+.006,head-.006,.035,.060325,glass);
   for(let j=0;j<21;j++)plane('Two-storey structural steel knife plate',jamb+j*step-.013,jamb+j*step+.013,0,height,-.355,.30,steel);
   for(const [a,b,bt,ht] of [[0,jamb,0,height],[len-jamb,len,0,height],[jamb,len-jamb,0,sill],[jamb,len-jamb,top,height]])
    plane('Folded dark metal frame around the theater aperture',a,b,bt,ht,.093,.003,'#55595a');
   continue;
  }
  // Window groups are plotted against each architect’s floor plan.
  // Each perimeter line has a separate registration in building coordinates.
  // 0.00 is the glazed theater end of each long wall.
  const galleryEnd=i===1;
  const ground=i===0?[[.395,.497],[.55,.603]]:i===2?[[.395,.497],[.809,.828],[.86,.895]]:[];
  const upper=i===0?[[.16,.262],[.40,.495]]:i===2?[[.16,.262],[.40,.495],[.739,.818]]:[[.005,.151]];
  const n=galleryEnd?21:56;
  const toU=f=>(i===2?1-f:f)*len;
  function part(n,a,b,y0,y1,z,t,c){
   const u=toU(a),v=toU(b);
   plane(n,Math.min(u,v),Math.max(u,v),y0,y1,z,t,c);
  }
  let cursor=0;
  for(const [a,b] of ground){
    if(a>cursor)part('Exposed concrete base below the metal wall',cursor,a,-.12,.29,0,.06,deck);
    cursor=b;
  }
  if(cursor<1)part('Exposed concrete base below the metal wall',cursor,1,-.12,.29,0,.06,deck);
  for(let k=0;k<3;k++){
   const lines=k===0?ground:k===1?[...ground,...upper]:upper;
   const divisions=new Set([0,1,...lines.flat(),...Array.from({length:n-1},(_,j)=>(j+1)/n)]);
   const ticks=[...divisions].sort((a,b)=>a-b);
   for(let j=0;j<ticks.length-1;j++){
    const a=ticks[j],b=ticks[j+1],f=(a+b)/2;
    if(b-a<.0004)continue;
    const u0=Math.min(toU(a),toU(b))+.006,u1=Math.max(toU(a),toU(b))-.006;
    if(u0>=u1)continue;
    const entry=!galleryEnd&&f>.395&&f<.497;
    const service=ground.some(([a,b])=>f>a&&f<b);
    const strip=upper.some(([a,b])=>f>a&&f<b);
    const y0=k===0?(service?0:.29):k*height/3+.013,y1=(k+1)*height/3-.013;
    if(entry&&k<2||service&&k===0){
     plane(entry?'Recessed glazed entry hall':'Ground-floor plan opening',u0,u1,y0,y1,-.20,.055,glass);
     if(entry)plane('Recessed entry vertical mullion',u0,u0+.04,y0,y1,-.18,.06,steel);
     continue;
    }
    const p2f=p=>{const frac=(p-558)/575;return .818+.182*frac/(1.75-.75*frac);};
    const archiveReturn=i===2&&f>=p2f(390);
    if(strip&&(archiveReturn?k===2:k>=1)){
     plane('Upper window ribbon behind fins',u0,u1,y0,y1,-.075,.045,glass);
     if(!galleryEnd){
      const fin=Math.min(.065,(u1-u0)*.28);
      plane('Weathering-steel plate shading fin',u0,u0+fin,y0,y1,-.06,.34,zones?'#885e40':rust);
     }
     continue;
    }
    const folded=archiveReturn?(k===0||k===1&&f>p2f(464)&&f<p2f(671)||k===2&&(f<p2f(416)||f>p2f(729))):k===1;
    if(folded){
     foldedPanel(g,'Angled plate in the middle register',p,u0,u1,y0,y1,.20,zones?'#c7924e':darkRust);
    }else plane('Flat weathering-steel panel',u0,u1,y0,y1,0,.033,zones?'#aa7861':rust);
   }
  }
 }
 box(g,'Roof',0,length,height,height+.13,0,width,'#9d9f97');
}
function aperture(g,attach){
 const h=26*.3048, w=1.08;
 for(const x of [-w,0])box(g,'Acoustic IGU · 2⅜ inches overall',x+.007,x+w-.007,0,h,0,.060325,glass);
 for(const x of [-w,0,w]){
   box(g,'Full-height structural steel knife plate',x-.016,x+.016,0,h,-.37,-.07,steel);
   box(g,'VS1-A100 vertical glazing member',x-.036,x+.036,0,h,-.076,-.018,'#79888b');
 }
 if(attach){box(g,'Theater steel head',-1.28,1.28,h,h+.35,-.47,.08,steel);box(g,'Ground floor support',-1.28,1.28,-.3,0,-.7,.06,deck);}
}
const view=(title,note,source)=>({title,note,source});
const project={
 title:'Bruce Springsteen Center for American Music',architect:'COOKFOX',system:'Weathering-steel rainscreen and point-supported theater glazing',
 sources:[
 {label:'COOKFOX · both floor plans, north–south section and building dimensions',url:'https://www.archdaily.com/1183556/bruce-springsteen-center-for-american-music-cookfox'},
 {label:'DeSimone · steel / mass timber structure and 21 knife plates',url:'https://a.storyblok.com/f/286912221026844/x/aae01aac87/springsteen_desimone-fact-sheet.pdf#page=1'},
 {label:'Dissimilar Metal Design · flat panels, angled panels and plate fins',url:'https://dmd-world.com/projects/bruce-springsteen-archives'},
 {label:'Innovation Glass · theater façade, glazing thickness and VS1-A100 system',url:'https://innovationglass-v2.squarespace.com/vs1-projects/bruce-springsteen-center-for-american-music'},
 {label:'Course photographs · adjacent sheet edges and timber / steel junction',url:'https://drive.google.com/drive/folders/1gcvzFNJa71-CHsDHRLfbZnvnlgNcGQT8'}],
 views:[
 view('A steel theater beside a mass-timber gallery','The gallery and its CLT bridge flank the double-height hall. The upper slab is cut at the central stair, freight lift and service stair. Steel roof beams clear-span 70 ft across the theater, and 21 vertical knife plates support the glazed north end. Secondary spacing, exact deck profile and beam sizes are proportional.',0),
 view('Three metal elevations and a glazed theater end','The 206 by 74 ft plan encloses a theater glazed at its north end. Both floor plans locate separate strips of screened windows, service openings, the entrance hall and the archive end-wall window. Three registers of metal follow the exterior photograph. Steel panel widths are proportional.',0),
 view('Flat steel, folds, projecting fins and glazing','Metal panels change section along the horizontal bands. Blue glazing marks the stage backdrop and the entry hall. Narrow steel fins screen separate openings on the two long walls. The second-floor plan sets their extents. Fold depths and individual panel widths remain unresolved.',2),
 view('Folded and flat metal courses','The photograph records a projecting angled course immediately below a flatter series. The two sloping faces of each fold cast different shadows. Reveal widths, folded returns and crease angles are proportional.',4),
 view('Theater glazing · insulated acoustic unit','The north wall uses a 2⅜ in insulating glass unit. The separated outer lite, spacer perimeter and inner lite identify its airspace. Individual glass plies, coatings and spacer dimensions are unconfirmed. The opaque steel wall build-up is unpublished.',3),
 view('The north curtain wall from floor to roof','The theater glazing spans 26 ft without a horizontal mullion. The engineer identifies 21 structural knife plates on the full elevation. This two-bay cut isolates the vertical load path. Connection plates and fastener geometry were unavailable.',1)],
 build(g,v){
  if(v===0)frame(g);
  if(v===1||v===2)facades(g,v===2);
  if(v===3){
   const p=(x,y,z)=>[x,y,z];for(let j=0;j<3;j++){const a=j*.77;foldedPanel(g,'Tapered weathering-steel panel',p,a,a+.755,0,1.6,.22,rust);box(g,'Flat upper course',a,a+.755,1.62,2.88,-.013,0,'#bc7956');}
  }
  if(v===4){box(g,'Outer glazing surface',-.5,.5,-.7,.7,.31,.322,glass);box(g,'Inner glazing surface',-.5,.5,-.7,.7,-.18,-.168,'#a8c3c9');for(const x of [-.49,.49])box(g,'Spacer / perimeter seal',x-.01,x+.01,-.7,.7,.058,.088,steel);for(const y of [-.69,.69])box(g,'Spacer / perimeter seal',-.48,.48,y-.01,y+.01,.058,.088,steel);}
  if(v===5)aperture(g,true);
 }
};


function metalDetails(g,v){
 const p=(x,y,z)=>[x,y,z];
 if(v===3){project.build(g,3);return;}
 if(v===4){
    // An exposed cut in the angled face. Patina belongs to the metal surface.
    // It is modelled as a thin offset for legibility, not a detachable laminate.
    foldedPanel(g,'Cut piece · formed weathering-steel sheet',p,0,.78,0,1.35,.18,'#745448');
    const lift=(x,y,z)=>[x+.13,y+.08,z+.22];
    foldedPanel(g,'Patinated exterior surface · displaced for inspection',lift,0,.78,0,1.35,.18,rust);
    box(g,'Separate projecting weathering-steel fin',.98,1.005,.04,1.25,-.02,.21,darkRust);
    return;
 }
 foldedPanel(g,'Angled rainscreen panel at perimeter',p,-.42,.42,0,1.5,.16,rust);
 box(g,'Steel perimeter column · published hybrid frame',-.07,.07,-.15,1.85,-.57,-.4,steel);
 box(g,'Glulam beam end at steel perimeter',-.095,.095,.94,1.20,-1.15,-.57,timber);
}
function glazedDetails(g,v){
 if(v===3){aperture(g,false);return;}
 if(v===4){project.build(g,4);return;}
 aperture(g,true);
}
project.variants=[
 {id:'weathering-steel',initialRefs:['3','0','upper-floor','2','folds','3'],title:'Weathering steel',system:'Flat and angled rainscreen panels with plate fins',
  views:[...project.views.slice(0,4),
    view('Weathering steel · finish and formed sheet','The fabricator identifies a proprietary weathered finish applied to formed steel. The offset face exposes the finished side of the sheet. The separate fin projects from the cladding field. A construction photograph exposes fibrous insulation, mechanical retainers and the backing membrane at the service end.',2),
    view('Weathering steel at the hybrid frame','The engineer coordinated the metal façade against the hybrid timber and steel structure. The open wall end exposes a horizontal metal rail in front of fibrous insulation. The rail-to-frame bracket, exact section and bolt schedule are concealed.',1)],
  build(g,v){if(v<3)project.build(g,v);else metalDetails(g,v);}},
 {id:'theater-glazing',initialRefs:['3','theater-end','upper-floor','theater-end','theater-corner','theater-end'],title:'Theater glazing',system:'Point-supported VS1-A100 theater curtain wall',
  views:[...project.views.slice(0,3),
    view('Two adjoining acoustic glazing units','The narrow vertical seam separates two insulating glass units. The manufacturer identifies a 26 ft clear span with no horizontal mullions. The vertical member widths and bay spacing are proportional.',3),
    project.views[4],project.views[5]],
  build(g,v){if(v<3)project.build(g,v);else glazedDetails(g,v);}}
];
export default project;
