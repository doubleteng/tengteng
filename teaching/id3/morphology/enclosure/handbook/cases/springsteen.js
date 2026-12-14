const timber='#c7976a',steel='#596a72',deck='#adb0aa',clt='#dfbd91',glass='#8eafb9',rust='#ad603f',darkRust='#844a35';
const length=206*.3048,width=74*.3048,height=30*.3048, floor=4.48;
const plate=(g,n,xy,y,t,c)=>g.plate(n,xy.map(([x,z])=>[x,y,z]),[0,t,0],c);
const box=(g,n,x0,x1,y0,y1,z0,z1,c)=>g.box(n,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[x1-x0,y1-y0,z1-z0],c);
const local=(x,z)=>[(x-278)*length/540,(z-150)*width/198];
function planPanel(g,n,points,y,t,c){plate(g,n,points.map(([x,z])=>{const q=local(x,z);if(z===150)q[1]=.36;return q;}),y,t,c);}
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
 const horizontal=(name,x,y,z0,z1,w,h)=>g.wideFlange(name,[x,y,z0],[x,y,z1],w,h,.012,.015,steel);
 for(const z of [.51,width-.51]){
  const l=length*.16,r=length*.262;
  box(g,'Theater perimeter masonry below the side-window opening',0,aud,0,5.54,z-.11,z+.11,'#b4aea3');
  for(const [a,b] of [[0,l],[r,aud]])box(g,'Theater perimeter masonry beside the side-window opening',a,b,5.54,height-.50,z-.11,z+.11,'#b4aea3');
  g.wideFlange('Theater longitudinal steel perimeter girder',[0,height-.25,z],[aud,height-.25,z],.26,.50,.012,.016,steel);
 }
 for(let i=0;i<=6;i++){
  const x=aud*i/6;
  horizontal('Clear-span steel theater roof beam',x,height-.322,start,stop,.29,.62);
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
 // DeSimone / COOKFOX, slides 57–58. The paired beams flank the
 // column. The secondary members bear above both halves of the beam.
 const lines=[494,548,617,669,728,818];
 for(const px of lines){
  for(const pz of (px===818?[198,249,302]:px<617?[198,264]:[198,264,302])){
   const [a,z]=local(px,pz),x=px===818?length-.30:a;
   if(px===818)g.wideFlange('Steel support on the archive end wall',[x,0,z],[x,height-.40,z],.26,.26,.010,.014,steel);
   else box(g,'Glulam column between paired girders',x-.17,x+.17,0,height-.40,z-.17,z+.17,timber);
  }
  const x=px===818?length-.30:local(px,150)[0];
  for(const y of [height,floor-.24]){
   const spans=y===height?[[.495,width-.495]]:px===494?[[local(0,234)[1],local(0,264)[1]]]:[[.495,width-.495]];
   for(const [l,r] of spans){
    if(px===818)g.wideFlange('End-wall steel beam',[x,y-.26,l],[x,y-.26,r],.26,.52,.010,.014,steel);
    else for(const dir of [-1,1])g.beam('Glulam girder pair flanking the post',[x+dir*.26,y-.64,l],[x+dir*.26,y-.64,r],.18,.48,timber);
   }
  }
 }
 for(const y of [height,floor-.24]){
  for(let j=0;j<16;j++){
   const pz=156+j*12,z=local(0,pz)[1];
   for(let k=1;k<lines.length;k++){
    if(y!==height&&((k===1&&(pz<234||pz>264))||(k===2&&pz>264&&pz<299)))continue;
    const l=local(lines[k-1],150)[0],r=lines[k]===818?length-.43:local(lines[k],150)[0];
    g.beam('Longitudinal secondary glulam below CLT',[l,y-.20,z],[r,y-.20,z],.16,.40,timber);
   }
  }
 }
 for(let j=1;j<=21;j++){
  const z=.50+j*(width-1)/22;
  box(g,'Theater glass support · steel knife plate',.172,.41,.32,height-.50,z-.010,z+.010,steel);
 }
 // Set the indicative steel axis behind the recessed glazing pocket; the
 // front flange is 360 mm inboard of the boardwalk cladding datum.
 for(const z of [.495,width-.495]){
   for(const [px] of [[494],[548],[617],[669],[728],[818]]){
    const [x]=local(px,150);
    g.wideFlange('Steel column on perimeter framing line',[x,0,z],[x,height-.52,z],.26,.26,.010,.014,steel);
   }
   for(const [start,y] of [[local(548,150)[0],floor-.24],[aud,height]])g.wideFlange('Gallery steel edge beam',[start,y-.26,z],[length,y-.26,z],.27,.52,.012,.016,steel);
 }
 box(g,'Gallery and hall CLT roof plane',aud,length,height,height+.16,0,width,clt);
 for(const [p,q] of [[[587,264],[614,264]],[[587,299],[614,299]],[[614,264],[614,299]]]){
   const a=local(...p),b=local(...q);g.plate('Lift shaft at central stair',[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],height,b[1]],[a[0],height,a[1]]],a[0]===b[0]?[.15,0,0]:[0,0,.15],'#a39e94');
 }
}
function returns(g,zoning){
 const tint=zoning?'#5394a5':glass,skin=zoning?'#a28462':rust;
 // The boardwalk face is supplied by the measured study. Other wall fields
 // show their photographed extents without projecting its joint pattern.
 const top=.32+26*.3048;
 for(let i=0;i<22;i++){
  const z=.50+i*(width-1)/22;
  box(g,'Theater · full-height insulated glass',.111675,.172,.32,top,z+.003,z+(width-1)/22-.003,tint);
 }
 for(const [a,b] of [[0,.32],[top,height]])box(g,'Weathering-steel theater surround',0,.48,a,b,0,width,skin);
 for(const z of [0,width-.50])box(g,'Theater surround return',0,.48,.32,top,z,z+.50,darkRust);
 const x0=local(494,150)[0],x1=local(548,150)[0];
 for(const [a,b] of [[.48,x0],[x1,length-.08]])
  box(g,'Rear enclosure field · individual openings unresolved',a,b,0,height,width-.08,width,skin);
 box(g,'Opposite entrance hall glazing · approximate extent',x0,x1,0,5.54,width-.20,width-.16,tint);
 box(g,'Rear hall head',x0,x1,5.54,height,width-.20,width,skin);
 for(const [a,b] of [[0,2.82],[2.82,5.54],[5.54,height]])
  box(g,'Archive end · weathering-steel field',length-.08,length,a+.01,b-.01,0,width,skin);
 box(g,'Low roof · membrane over deck',0,length,height+.16,height+.19,0,width,'#9da19d');
}
const view=(title,note,source)=>({title,note,source});
const project={
 title:'Bruce Springsteen Center for American Music',architect:'COOKFOX',system:'Boardwalk elevation · weathering-steel rainscreen, solar screens and entrance glazing',
 additionalEvidence:[{"key": "entry", "title": "Boardwalk entrance · glazing and shading blades", "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-001-1024x768.webp", "kind": "Completed elevation photograph", "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design", "url": "https://dmd-world.com/projects/bruce-springsteen-archives"}, {"key": "gallery", "title": "Archive end and main entrance", "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-005-768x576.webp", "kind": "Completed elevation photograph", "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design", "url": "https://dmd-world.com/projects/bruce-springsteen-archives"}, {"key": "theater", "title": "Entrance and theater frontage", "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-002-768x512.webp", "kind": "Completed elevation photograph", "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design", "url": "https://dmd-world.com/projects/bruce-springsteen-archives"}, {"key": "edge", "title": "Inclined sheets at the corner", "src": "https://dmd-world.com/wp-content/uploads/2026/04/dmd-dissimilar-metal-design-bscam-alex-ferrec-c-cookfox-architects-015-768x576.webp", "kind": "Completed elevation photograph", "credit": "Alex Ferrec © COOKFOX Architects, published by Dissimilar Metal Design", "url": "https://dmd-world.com/projects/bruce-springsteen-archives"}],
 initialRefs:['3','gallery','entry','edge','1','3'],
 sources:[
 {label:'COOKFOX · both floor plans, north–south section and building dimensions',url:'https://www.archdaily.com/1183556/bruce-springsteen-center-for-american-music-cookfox'},
 {label:'DeSimone · steel / mass timber structure and 21 knife plates',url:'https://a.storyblok.com/f/286912221026844/x/aae01aac87/springsteen_desimone-fact-sheet.pdf#page=1'},
 {label:'Dissimilar Metal Design · flat panels, angled panels and plate fins',url:'https://dmd-world.com/projects/bruce-springsteen-archives'},
 {label:'Innovation Glass · theater façade, glazing thickness and VS1-A100 system',url:'https://innovationglass-v2.squarespace.com/vs1-projects/bruce-springsteen-center-for-american-music'},
 {label:'Course photographs · adjacent sheet edges and timber / steel junction',url:'https://drive.google.com/drive/folders/1gcvzFNJa71-CHsDHRLfbZnvnlgNcGQT8'}],
 views:[
 view('Steel theater and timber gallery','Theater and gallery meet at a double-height entrance hall.',1),
 view('Boardwalk elevation','The finished entrance wall has three cladding courses, a two-course glazed entrance and separate screened openings.',2)],
 build(g,stage){if(stage===0)frame(g);else if(stage<3)returns(g,stage===2);}
};
export default project;
