const facade='https://drive.google.com/open?id=17nL2xqXDgKnrA-zB2DFeZoevEPcW1all';
const plan='https://drive.google.com/open?id=145C2fauFo9RWE7PP3TS8RqsoDlPp75xL';
const ground='https://drive.google.com/open?id=1AqiRDQ8Ok3rj0WsNpZZaCuCQDFTReTHX';
const award='https://www.bdcnetwork.com/building-team/architects/news/55152981/6-award-winning-library-projects';
const steelSource='https://www.metalarchitecture.com/articles/top-honors-an-architectural-oasis/';
const scale=6.096/46,H=5.29,L=73*scale,back=37*scale;
const u=x=>(x-292)*L/550;
const copper=['#a6654c','#a46143','#b07b60','#9a604b','#b87956'],metal='#596361',glass='#a2bcbc';
const planks=[[319,329,.85],[356,386,.62],[422,467,.68],[468,485,.44],[486,499,.72],[500,536,.55],[536,556,.89],[557,569,.40],[590,603,.67],[629,651,.84],[652,671,.49],[699,710,.38],[710,729,.64],[746,766,.70],[766,786,.45],[797,815,.75],[816,825,.66]];
export {planks};
function b(z,layer,id,name,a,b,lo,hi,d,e,col,size,basis='estimated',source=facade){
 if(b<=a||hi<=lo||e<=d)return;
 z.part(layer,id,name,{basis,size,source},g=>g.box(name,[(a+b)/2,(lo+hi)/2,(d+e)/2],[b-a,hi-lo,e-d],col));
}
function sheet(z,id,x,w,y,h,depth,col){
 // A closed, thin folded section gives each plank material thickness through both returns.
 const t=.0011,profile=[[x,0],[x+w,0],[x+w,-depth],[x+w-t,-depth],[x+w-t,-t],[x+t,-t],[x+t,-depth],[x,-depth]];
 z.part('panel',id,'Folded copper plank',{basis:'drawing',size:'Face widths and staggered seams traced from the entry photo and scaled to the plan bay. Depth and 1.1 mm sheet gauge are indicative.',source:facade},g=>g.plate('Folded copper plank',profile.map(([a,d])=>[a,y,d]),[0,h,0],col));
}
export default{
 label:'East entrance · copper screen across the recessed vestibule',
 origin:[(591-222)*scale,H,(317-96)*scale],along:[0,-1],outward:[1,0],extent:[0,L,-H,H],skin:[-.30,.01],focus:[u(469),H*.59],detail:[2.40,2.0],source:facade,
 note:'The photograph records folded copper strips, staggered transverse seams, narrow openings, a dark top rail and independent overhead shade blades. Glass behind the open screen closes the entrance. The public set does not specify the copper gauge, end bracket, or concealed fastening sequence.',
 captions:{
  "3": "Folded copper planks meet at staggered horizontal seams. Full-height gaps and slender framed mesh strips interrupt the copper above the recessed entrance.",
  "4": "Each plank returns at its sides. The air space remains open across the entrance, while the glazing at the back of the vestibule closes the occupied interior.",
  "5": "A continuous dark head rail runs behind the copper screen toward the perimeter frame. The entrance photograph resolves exposed fixings at the copper-lined returns; the connection from that rail into the steel is concealed."
},
 build(z){
  // The right-hand edge of the east entrance plan is at F, one half bay outboard of the glazed wall.
  b(z,'primary','Entrance frame','Perimeter steel support at grid F/3',-.12,.12,-H,H,-.12,.12,'#596360','Plan axis matches the whole-building support. The steel section is shown as an indicative envelope.','estimated',plan);
  b(z,'support','Entrance frame','Screen head rail visible between copper planks',0,L,H*.924,H*.954,-.19,-.074,metal,'Rail elevation and continuity read from entrance image. Cross-section dimensions and end bearing are proportional.','drawing',facade);
  b(z,'support','Entrance frame','Lower receiver behind the screen at canopy datum',0,L,-.06,.08,-.17,-.079,metal,'Receiving zone proportional to the photograph. Exact lower rail profile is concealed.');
  b(z,'primary','Vestibule floor','Occupied floor slab behind the recess',0,L,-.14,.06,-back-.85,-back,'#aaa99f','Recess depth from plan. Exposed slab thickness schematic.','estimated',ground);
  for(const [j,[a,c,split]] of planks.entries()){
   const x=u(a),w=u(c-a+292),cut=split*H,deep=.085+(j%3)*.016,id='Copper plank '+(j+1);
   sheet(z,id+' lower',x,w,.01,cut-.013,deep,copper[j%5]);
   sheet(z,id+' upper',x,w,cut+.003,H-cut-.013,deep,copper[(j+2)%5]);
  }
  for(const [j,[a,c]] of [[329,356],[603,629],[729,746],[786,797]].entries()){
   const x=u(a),r=u(c),id='Open screen strip '+(j+1);
   for(const t of [x,r-.017])b(z,'support',id,'Side frame at infilled strip',t,t+.017,0,H,-.091,-.034,metal,'Edge framing located from photograph; sections undimensioned.');
   for(const y of [.10,H*.58,H-.10])b(z,'joint',id,'Transverse bar within infilled strip',x+.017,r-.017,y-.019,y+.019,-.089,-.034,metal,'Photo-located transverse bar; dimensions proportional.');
   // The full-size photo shows open mesh in these narrow strips. Render its openings through the depth.
   z.part('finish',id,'Open mesh infill in copper strip',{basis:'estimated',size:'Opening pattern simplified for display. Actual aperture, strand profile and alloy are unresolved.',source:facade},g=>{
     const nw=7,nh=55;
     for(let k=1;k<nw;k++)g.box('Vertical mesh strand',[x+(r-x)*k/nw,H/2,-.032],[.004,H-.18,.004],'#aa8d77');
     for(let k=1;k<nh;k++)g.box('Horizontal mesh strand',[(x+r)/2,.09+(H-.18)*k/nh,-.028],[r-x-.034,.004,.004],'#aa8d77');
   });
  }
  for(let i=0;i<30;i++){
   const x=(i+.5)*L/30,id='Entrance shade blade '+(i+1);
   b(z,'finish',id,'Independent shade blade over entrance walk',x-.028,x+.028,-.075,.047,-back,.63,'#8a9290','Photograph shows projecting rectangular blades running to the recessed vestibule. Spacing and depth proportional.');
  }
  // Fasteners are visible on the copper return of the portal below the screen, where the photo resolves their rows.
  for(let side=0;side<2;side++){
   const x=side?L:0,inside=side?-1:1;
   const backFace=x-inside*.05;
   b(z,'support','Entrance frame','Return panel backing',Math.min(x,backFace),Math.max(x,backFace),-H,0,-back,0,metal,'Extent of receiving surface behind the visible return. Internal build-up and anchors not published.');
   for(let k=0;k<4;k++)for(let row=0;row<2;row++){
    const d0=-back+(back/4)*k+.003,d1=-back+(back/4)*(k+1)-.003;
    const y0=-H+H*row/2+.004,y1=y0+H/2-.008,id='Entrance return '+(side+1)+'.'+(k+1)+'.'+(row+1);
    const n='Copper panel lining recessed entrance';
    z.part('panel',id,n,{basis:'estimated',size:'The entrance photo locates the returning copper panels and horizontal joint. Sheet gauge estimated at 1.1 mm.',source:facade},g=>g.plate(n,[[x,y0,d0],[x,y1,d0],[x,y1,d1],[x,y0,d1]],[inside*.0011,0,0],copper[(k+row)%5]));
    z.part('fixing',id,'Exposed fixings beside return-panel edges',{basis:'estimated',size:'Head positions constrained by the repeated rows in the entry photo. Head diameter, shank and concealed receiver are unresolved.',source:facade},g=>{
     for(const y of [y0+.06,(y0+y1)/2,y1-.06])for(const d of [d0+.05,d1-.05])
       g.tube('Fixing through copper return',[x-inside*.025,y,d],[x+inside*.0051,y,d],.009,'#b08b71');
    });
   }
  }
  for(let i=0;i<8;i++){
   const a=i*L/8,c=(i+1)*L/8,id='Vestibule glazing '+(i+1);
   b(z,'panel',id,'Glazing line at recessed vestibule',a+.022,c-.022,-H,0,-back-.028,-back,glass,'Glass at plan entry line. Make-up and thickness unresolved.','estimated',ground);
   b(z,'support',id,'Aluminium mullion at enclosed facade',a-.021,a+.021,-H,0,-back-.08,-back+.003,'#777f7c','Mullion dimensions and glazing subdivisions are indicative.','estimated',facade);
  }
 }
};
