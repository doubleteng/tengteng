const dmd='https://dmd-world.com/projects/bruce-springsteen-archives';
const installed='https://debrief.zakwof.com/storage/figures/3c/3caa9bdacb4040954c81dc8f5909cf06590902ed035ae95aa88e705afd886328.jpg';
const eng='https://a.storyblok.com/f/286912221026844/x/aae01aac87/springsteen_desimone-fact-sheet.pdf';
const glass='https://www.innovationglass.com/vs1-projects/bruce-springsteen-center-for-american-music';
const vs='https://www.innovationglass.com/vs1-product-systems';
const plan='https://www.archdaily.com/1183556/bruce-springsteen-center-for-american-music-cookfox';
const baseLength=206*.3048,width=74*.3048,height=30*.3048,stageHeight=26*.3048,steel='#5f6a6b';
const spec=(basis,size,source)=>({basis,size,source});
function bx(g,n,a,b,c,d,e,f,col){
 if(b>a&&d>c&&f>e)g.box(n,[(a+b)/2,(c+d)/2,(e+f)/2],[b-a,d-c,f-e],col);
}
function ring(g,n,a,b,c,d,r,z0,z1,col){
 bx(g,n,a,a+r,c,d,z0,z1,col);bx(g,n,b-r,b,c,d,z0,z1,col);
 bx(g,n,a+r,b-r,c,c+r,z0,z1,col);bx(g,n,a+r,b-r,d-r,d,z0,z1,col);
}
// Rectification anchors: solar-screen right edge at 81.8% on the upper plan,
// and the archive end at 100%. The two corners have unequal apparent heights.
const p2x=p=>{const f=(p-558)/575;return baseLength*(.818+.182*f/(1.75-.75*f));};
const start=p2x(390),end=baseLength-start;
const screenStart=.739*baseLength-start,screenEnd=.818*baseLength-start;
const plateColor=['#985d42','#b47855','#a46947','#915a41'];
function face(z,id,a,b,c,d,kind,color){
 const gauge=.003;
 if(kind==='fold'){
  z.part('panel',id,'Angled weathering-steel panel',spec('estimated','DMD confirms formed weathering steel. Estimated 3 mm sheet, 180 mm projection and crease position.',dmd),g=>{
   const m=a+(b-a)*.70;
   const face1=[[a,c,0],[m,c,.18],[m,d,.025],[a,d,0]],face2=[[m,c,.18],[b,c,0],[b,d,0],[m,d,.025]];
   for(const q of [face1,face2])for(const tri of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]])g.plate('Bent weathering-steel face',tri,[0,0,-gauge],color);
  });
 }else{
  z.part('panel',id,kind==='screen'?'Vertical plate in front of glazing':'Flat weathering-steel face',spec('estimated','Metal type and finish documented by DMD. Estimated 3 mm panel steel and 6 mm louver plate.',dmd),g=>{
   if(kind==='screen'){
    const blade=Math.min(.22,(b-a)*.43);
    bx(g,'Shading plate face',a,a+blade,c,d,.017,.023,color);
    bx(g,'Perpendicular plate return',a,a+.006,c,d,-.10,.023,color);
   }else bx(g,'Weathering-steel sheet',a,b,c,d,-gauge,0,color);
  });
 }
 z.part('joint',id,'Visible bottom edge at the course break',spec('estimated','The open horizontal joint and projecting metal lip appear in the construction photograph. Return depth estimated at 32 mm.',installed),g=>{
  const w=kind==='screen'?Math.min(.22,(b-a)*.43):b-a;
  bx(g,'Turned plate edge',a,a+w,c,c+.003,-.031,kind==='screen'?.017:0,color);
 });
 z.part('fixing',id,'Exposed fixing at the lower panel edge',spec('estimated','COOKFOX’s close-up shows circular heads near the lower edge of the exposed plates. Approximate 9 mm head. Concealed shank is unresolved.',dmd),g=>{
  const x=kind==='screen'?a+Math.min(.10,(b-a)/4):b-.055;
  const dep=kind==='screen'?.023:kind==='fold'?.022:0;
  g.tube('Visible fixing head',[x,c+.060,dep-.001],[x,c+.060,dep+.0035],.0045,'#766558');
 });
}
function weather(z){
 const xs=[...new Set([0,end,screenStart,screenEnd,...[416,464,615,671,729,1047].map(p=>p2x(p)-start),...Array.from({length:25},(_,i)=>(baseLength/56)*i-.28)])].filter(x=>x>=0&&x<=end).sort((a,b)=>a-b);
 for(let k=0;k<3;k++){
  const bottom=k===0?.29:k*height/3,top=(k+1)*height/3;
  for(let j=0;j<xs.length-1;j++){
   const a=xs[j],b=xs[j+1],u=(a+b)/2,id='W-'+k+'-'+j;
   if(b-a<.018)continue;
   const door=k===0&&u>p2x(464)-start&&u<p2x(615)-start;
   const screen=k===2&&u>screenStart&&u<screenEnd;
   // The final sheets in the photographed field had not yet been installed.
   const knownOpen=k<2&&u>p2x(1047)-start;
   const fold=(k===0)||(k===1&&u>p2x(464)-start&&u<p2x(671)-start)||(k===2&&(u<p2x(416)-start||u>p2x(729)-start));
   if(door||screen){
    z.part('backing',id,door?'Recessed service opening':'Glazing behind the shading plates',spec('estimated','Openings follow the plan and installation image. Estimated 28 mm glass thickness and 95 mm recess.',installed),g=>{
     bx(g,'Glazing unit',a+.006,b-.006,bottom+.015,top-.015,-.125,-.097,'#8faeb4');
     if(door)bx(g,'Service-opening jamb',a,a+.04,bottom,top,-.19,-.089,steel);
    });
    if(door)continue;
   }else{
    z.part('backing',id,'Outer layer of fibrous insulation',spec('estimated','Visible fibrous boards stand behind horizontal rails. Model depth estimated at 100 mm; exact insulation specification is unpublished.',installed),g=>bx(g,'Fibrous insulation board',a,b,bottom,top,-.185,-.085,'#b6aa87'));
    z.part('backing',id,'Dark backing membrane behind insulation',spec('estimated','Dark layer exposed at base of unfinished end bay. Estimated 1.5 mm membrane. Composition is unconfirmed.',installed),g=>bx(g,'Dark continuous backing',a,b,bottom,top,-.1865,-.185,'#464e48'));
    z.part('fixing',id,'Board retention washers',spec('estimated','Point retainers visible in exposed fibrous boards. Approximate 35 mm diameter, pitch inferred from the photograph.',installed),g=>{
     for(const y of [bottom+.30,(bottom+top)/2,top-.28])g.tube('Insulation washer',[u,y,-.085],[u,y,-.081],.0175,'#c1bca8');
    });
   }
   if(!knownOpen)face(z,id,a+.006,b-.006,bottom+.009,top-.009,screen?'screen':fold?'fold':'flat',plateColor[j%4]);
  }
 }
 for(let k=0;k<=3;k++){
  const y=k===0?.29:k*height/3,id='course-girt-'+k;
  z.part('support',id,'Horizontal metal support at course edge',spec('estimated','Horizontal channel visible in the open end bay. Approximate 2 mm metal, 55 mm depth and 50 mm face. Bracket to steel frame is concealed.',installed),g=>{
   bx(g,'Rail face',0,end,y-.023,y+.027,-.033,-.031,steel);
   bx(g,'Folded rail web',0,end,y-.023,y-.021,-.085,-.031,steel);
   bx(g,'Rail inner flange',0,end,y-.045,y-.021,-.085,-.083,steel);
  });
 }
 for(const px of [728,818]){
  const u=(px-278)*baseLength/540-start;
  z.part('primary','Archive grid '+px,'Perimeter structural steel column',spec('estimated','Perimeter steel documented by the engineer. Section reconstructed as 260 mm deep × 260 mm wide.',eng),g=>{
   for(const depth of [-.49,-.241])bx(g,'Column flange',u-.13,u+.13,0,height,depth,depth+.011,steel);
   bx(g,'Column web',u-.004,u+.004,0,height,-.479,-.241,steel);
  });
 }
 for(const y of [4.48,height])z.part('primary','edge-'+y,'Steel edge girder and timber floor or roof',spec('estimated','Erection photo and engineering team identify the hybrid frame. Girder size and CLT thickness are proportional.',eng),g=>{
  for(const v of [y-.26,y+.247])bx(g,'Perimeter girder flange',0,end,v,v+.013,-.52,-.25,steel);
  bx(g,'Perimeter girder web',0,end,y-.247,y+.247,-.390,-.380,steel);
  bx(g,'Mass timber deck edge',0,end,y+.033,y+.223,-.99,-.52,'#d2af7c');
 });
}
const j=.83,clear=width-2*j,bay=clear/20,sill=.38,top=sill+stageHeight,glassFace=.095325,glassRear=.035,vert=stageHeight/2+sill;
function glazing(z){
 const n=5,right=j+n*bay;
 z.part('joint','jamb','Metal-lined jamb and closure at the theater corner',spec('estimated','Jamb width and folded return traced from COOKFOX’s frontal photograph. Estimated 3 mm outer lining.',glass),g=>{
  bx(g,'Dark outside jamb face',0,j,0,height,.093,.096,'#55595a');
  bx(g,'Jamb folded reveal',j-.003,j,sill,top,-.15,.095,'#505758');
 });
 for(let i=0;i<n;i++){
  const u=j+i*bay,r=u+bay;
  for(const [k,[a,b]] of [[sill,vert],[vert,top]].entries()){
   const id='IGU-'+i+'-'+k;
   z.part('panel',id,'Acoustic insulating glass unit',spec('drawing','2⅜ in (60.325 mm) overall IGU, confirmed for this theater. Two 12 mm glass leaves visualise the unspecified individual make-up.',glass),g=>{
    for(const d of [glassRear,glassFace-.012])bx(g,'Glass leaf',u+.006,r-.006,a+.006,b-.006,d,d+.012,'#8caeb8');
    ring(g,'Spacer and insulating cavity edge',u+.006,r-.006,a+.006,b-.006,.013,glassRear+.012,glassFace-.012,'#748180');
   });
   z.part('joint',id,'Weather seal at adjoining glass edges',spec('estimated','Sealant butt joints visible at mid-height and on the vertical axes. Model width 12 mm. No horizontal mullion.',glass),g=>{
    bx(g,'Vertical sealant line',u-.006,u+.006,a,b,glassFace-.011,glassFace-.002,'#525d5c');
    if(k===0)bx(g,'Mid-height glass-to-glass weather seal',u+.006,r-.006,vert-.006,vert+.006,glassFace-.011,glassFace-.002,'#525d5c');
   });
  }
 }
 for(let i=0;i<=n;i++){
  const u=j+i*bay,id='Knife-'+i;
  z.part('support',id,'Two-storey theater curtain-wall knife plate',spec('estimated','21 vertical steel knife plates span from roof to ground floor. Estimated 26 mm thick and 300 mm deep.',eng),g=>bx(g,'Steel knife plate',u-.013,u+.013,0,height,-.355,-.055,steel));
  z.part('support',id,'VS1-A100 hollow aluminium mullion',spec('product','Product uses a hollow extrusion with glass offset 50.8 mm. Extrusion depth and its steel interface are proportional.',vs),g=>{
   const front=glassRear-.0508;
   ringInPlan(g,u,sill,top,-.082,front,.048,.0033);
  });
  z.part('fixing',id,'Through-joint fitting and external patch',spec('product','VS1-A100 uses 2¼ × 3 in external patches with a 2 in glass offset. Thickness and vertical pitch are approximate.',vs),g=>{
   for(const y of [sill+.13,sill+stageHeight*.25,vert,top-stageHeight*.25,top-.13]){
    bx(g,'Exterior patch fitting',u-.028575,u+.028575,y-.0381,y+.0381,glassFace,glassFace+.006,steel);
    bx(g,'Through-joint pinch body',u-.0045,u+.0045,y-.022,y+.022,glassRear-.052,glassFace,steel);
   }
  });
 }
 for(const y of [sill,top]){
  z.part('joint','perimeter-'+y,'Perimeter glazing receiver',spec('estimated','Channel at sill or head of the glazed aperture. Cross-section estimated from frontal photograph.',glass),g=>{
   bx(g,'Glazing channel sole',j,right,y-.003,y+.003,.022,.109,steel);
   for(const d of [.022,.106])bx(g,'Channel return',j,right,y-(y===sill?0:.03),y+(y===sill?.03:0),d,d+.003,steel);
  });
 }
 z.part('primary','aperture-head','Roof steel and concrete floor at ends of knife plates',spec('estimated','Knife plates span between floor and roof per DeSimone. Connection plates and bolts are unpublished.',eng),g=>{
  bx(g,'Roof steel frame',0,right,height-.25,height+.18,-.49,-.18,steel);
  bx(g,'Concrete stage edge',0,right,-.22,0,-.62,.03,'#aaa89f');
 });
}
function ringInPlan(g,u,v,h,back,front,w,t){
 bx(g,'Hollow mullion front',u-w/2,u+w/2,v,h,front-t,front,steel);
 bx(g,'Hollow mullion back',u-w/2,u+w/2,v,h,back,back+t,steel);
 for(const x of [u-w/2,u+w/2-t])bx(g,'Extruded mullion wall',x,x+t,v,h,back+t,front-t,steel);
}
const theater={
 captions:{3:'Two vertically stacked IGUs meet at the horizontal silicone joint about halfway up the opening. Continuous knife plates are visible behind the vertical joints.',4:'Each acoustic unit is 60.325 mm thick overall. The two glass leaves, perimeter spacer and sealed cavity are separately selectable; the project does not publish the individual glazing plies.',5:'A100 external patch fittings pass through the glass joints to the vertical aluminium member. Twenty-one structural knife plates span between roof and floor. The concealed steel end connections are unresolved.'},
 label:'North theater · jamb and first five glazing bays',origin:[0,0,0],along:[0,1],outward:[-1,0],
 extent:[0,j+5*bay,0,height],skin:[-.36,.105],focus:[j+2*bay,vert],detail:[1.4,1.18],source:glass,
 note:'The north wall clear-spans 26 ft on 21 steel knife plates. The frontal photograph locates the midpoint glass joint. The 60.325 mm IGUs are clamped through their joints by A100 point fittings on the vertical mullions. Plate bolts at the roof and sill, glass ply composition and fitting elevations are unresolved.',
 build:glazing
};
export default{
 captions:{3:'The folds stop at the horizontal rail. At the upper window strip, spaced weathering-steel plates admit daylight. The erection photograph shows the course joint and the unsheathed end bay.',4:'The exposed end shows three physical layers behind the weathering steel: horizontal metal rails, fibrous insulation with retainers, and a dark backing. The exact insulation and backing specifications are unpublished.',5:'Visible heads fasten the plate edges at the horizontal course. The rail and the perimeter steel can be located in three dimensions. DMD’s concealed bracket between them remains undocumented.'},
 label:'Archive end · weathering steel, solar screen and service entrance',origin:[start,0,width],along:[1,0],outward:[0,1],
 extent:[0,end,0,height],skin:[-.197,.205],focus:[screenEnd,2*height/3],detail:[2.0,1.70],source:installed,
 note:'The 2025 construction photograph records differently folded courses, screened windows and service doors. The last open bay exposes fibrous insulation, point retainers, a dark membrane and a horizontal rail. Small visible fixings reach the rail. DMD identifies shop details for the concealed rail-to-building connection, but their profiles and fixing schedule are unpublished.',
 build:weather,variants:{'theater-glazing':theater}
};
