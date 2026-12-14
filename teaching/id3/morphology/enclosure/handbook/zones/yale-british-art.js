const detailSource='https://www.usmodernist.org/PA/PA-1978-02.pdf#page=70';
const elevation='https://drive.google.com/file/d/1uv-6bst0UyQZjXCL37oTjjDIOTpV3tpk/view';
const structure='https://drive.google.com/file/d/1VisDooZM6E8bBevYEDAifsA7RXr1vUyW/view';
const bay=6.096,level=3.78,head=level-.25,face=-.061;
const concrete='#c6c1b2',steel='#64757c',stainless='#85898a',wool='#ccb885';
const spec=(size,source=detailSource,basis='drawing')=>({basis,size,source});
function block(z,layer,id,name,s,x0,x1,y0,y1,z0,z1,color){
 if(x1<=x0||y1<=y0||z1<=z0)return;
 z.part(layer,id,name,s,g=>g.box(name,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[x1-x0,y1-y0,z1-z0],color));
}
function foldedSheet(z,id,x0,x1,y0,y1){
 const t=.00278,r=.047;
 const n='Folded 12-gauge stainless sheet';
 z.part('panel',id,n,spec('12 ga stainless (about 0.109 in); return depth proportional.'),g=>{
  const w=x1-x0,h=y1-y0,x=(x0+x1)/2,y=(y0+y1)/2;
  g.box('Pewter finish outside face',[x,y,face-t/2],[w,h,t],stainless);
  for(const edge of [x0+t/2,x1-t/2])g.box('Fold at side of sheet',[edge,y,face-(r+t)/2],[t,h,r-t],stainless);
  for(const edge of [y0+t/2,y1-t/2])g.box('Fold at head or foot of sheet',[x,edge,face-(r+t)/2],[w-2*t,t,r-t],stainless);
 });
 block(z,'backing',id,'Rigid insulation behind stainless sheet',spec('Rigid board identified; modeled 3 in from proportional section.',detailSource,'estimated'),x0+t,x1-t,y0+t,y1-t,face-.080,face-t,wool);
 block(z,'backing',id,'Marine plywood',spec('Marine plywood behind insulation; lower backing thickness proportional, about 3/4 in.',detailSource,'estimated'),x0,x1,y0,y1,face-.099,face-.080,'#bc9973');
 block(z,'finish',id,'Galvanized facing laminated to plywood',spec('26 ga galvanized steel. Nominal model thickness 0.022 in.'),x0,x1,y0,y1,face-.09955,face-.099,'#a4ada8');
}
function glass(z,id,x0,x1,y0,y1){
 const a=face-.019,b=a-.0254;
 z.part('panel',id,'One-inch insulating glass',spec('1 in total IGU on original section. Individual lite gauges estimated at 1/4 in.'),g=>{
  for(const d of [a-.003,b+.003])g.box('Glass lite',[(x0+x1)/2,(y0+y1)/2,d],[x1-x0,y1-y0,.006],'#7d9ca3');
 });
 const f=.030;
 for(const [name,x,u,y,v] of [['Left jamb',x0-f,x0,y0-f,y1+f],['Right jamb',x1,x1+f,y0-f,y1+f],['Head',x0,x1,y1,y1+f],['Sill',x0,x1,y0-f,y0]])
  block(z,'joint',id,name+' · folded stainless glazing surround',spec('16 ga stainless glazing surround. Formed profile simplified to its section envelope.'),x,u,y,v,b-.010,a+.012,'#889897');
}
function bayFrame(z,i){
 const base=i*bay+.15,end=(i+1)*bay-.15,mid=(base+end)/2;
 const windowSide=i===0?1:0;
 for(let j=0;j<2;j++){
  const a=(j?mid:base)+.009,b=(j?end:mid)-.009,tag='Bay '+(i+2)+' / '+(j?'right':'left');
  if(j===windowSide){
   const sill=.942;
   foldedSheet(z,tag+' spandrel',a,b,.026,sill-.036);
   glass(z,tag+' window',a+.030,b-.030,sill,head-.057);
  }else{
   for(let row=0;row<3;row++){const low=.026+(head-.052)*row/3,hi=.026+(head-.052)*(row+1)/3;foldedSheet(z,tag+' / sheet '+(row+1),a,b,low+.005,hi-.005);}
  }
 }
 // The folded sheets bear on the tee through the compressible strip.
 const bedding=spec('Continuous compressible material at folded returns. Joint width is proportional.',detailSource,'estimated');
 const halfLo=windowSide?base+.009:mid+.009,halfHi=windowSide?mid-.009:end-.009;
 for(const row of [1,2]){
  const seam=.026+(head-.052)*row/3;
  block(z,'joint','Bay '+(i+2),'Compressible strip between folded edges',bedding,halfLo,halfHi,seam-.005,seam+.005,face-.047,face-.027,'#505854');
 }
 block(z,'joint','Bay '+(i+2),'Sheet joint · compressible filler at base',spec('Compressible filler / mastic shown at lower folded return; model width proportional.',detailSource,'estimated'),base,end,.019,.031,face-.057,face-.028,'#3f4746');
 z.part('support','Bay '+(i+2),'Continuous steel structural tee at sill',spec('3 × 2½ in structural tee, 6.1 lb/ft, as called out. Rolled fillets simplified.'),g=>{
  const x=(base+end)/2,w=end-base,d=face-.056;
  g.box('Tee flange',[x,.014,d-.036],[w,.010,.0762],steel);
  g.box('Tee web',[x,-.019,d-.033],[w,.0635,.007],steel);
 });
 z.part('support','Bay '+(i+2),'Continuous lower steel angle against concrete',spec('Continuous angle in original sill section. Leg dimensions proportional.',detailSource,'estimated'),g=>{
  const x=(base+end)/2,w=end-base,d=face-.038;
  g.box('Horizontal angle leg',[x,-.049,d-.041],[w,.006,.082],steel);
  g.box('Upright leg',[x,-.021,d-.079],[w,.061,.006],steel);
 });
 z.part('support','Bay '+(i+2),'Continuous 3/16-in angle at concrete head',spec('3/16 in steel angle in original head detail. Leg widths proportional.'),g=>{
  const x=(base+end)/2,w=end-base,d=face-.075,t=.00476;
  g.box('Head angle horizontal leg',[x,head+.001,d-.041],[w,t,.086],steel);
  g.box('Head angle vertical leg',[x,head-.032,d],[w,.067,t],steel);
 });
 z.part('support','Bay '+(i+2),'1/8-in channel stiffener at head',spec('1/8 in steel channel stiffener as called out. Proportional web depth.'),g=>{
  const x=(base+end)/2,w=end-base,t=.00318;
  g.box('Channel web',[x,head-.031,face-.047],[w,.072,t],steel);
  for(const y of [head+.003,head-.066])g.box('Channel flange',[x,y,face-.064],[w,t,.037],steel);
 });
 const boltSpec=spec('Horizontal bolts in the published head and sill cuts. Diameter and location along the bay are estimated; longitudinal spacing unresolved.',detailSource,'estimated');
 const x=(base+end)/2;
 z.part('fixing','Bay '+(i+2),'Bolts in the two drawn connection sections',boltSpec,g=>{
  for(const [y,near,far] of [[-.021,-.136,-.188],[head-.025,-.099,-.144]]){
   g.tube('Bolt through steel legs',[x,y,far],[x,y,near],.006,steel);
   g.tube('Bolt head on outer steel face',[x,y,near-.003],[x,y,near+.005],.011,steel);
   g.tube('Nut at rear steel face',[x,y,far-.006],[x,y,far+.001],.010,steel);
  }
  g.tube('Vertical head fixing into cast-in receiver',[x,head-.012,-.172],[x,head+.075,-.172],.007,steel);
 });
}
export default {captions:{
  3:"Follow the folded edge of an opaque stainless sheet to the adjacent sheet or window surround. At the concrete column, the infill terminates and the next gallery bay begins.",
  4:"The opaque cut shows 12-gauge stainless steel, rigid insulation, marine plywood and a galvanized backing. At the opening, the folded surround receives a one-inch insulating glass unit.",
  5:"At the sill, the returned sheet meets a structural tee and continuous angle at the concrete floor edge. The 1978 cut shows the bolt through the steel, with its diameter and spacing along the bay unresolved."
 },
 label:'Two Chapel Street gallery bays at the concrete frame',origin:[bay,3.82,0],along:[1,0],outward:[0,-1],
extent:[0,2*bay,0,level],skin:[-.166,0],focus:[bay/2,.944],detail:[2.18,1.75],source:detailSource,
note:'Two 20 ft bays share a concrete column. The Chapel Street elevation sets the two window positions. The original 1978 section sets the sheet, insulated glass, tee and angle arrangement. The lower tee and head stiffener meet the concrete edge. Conservation later changed the wall behind the stainless skin.',
build(z){
 for(const x of [0,bay,2*bay])block(z,'primary','Column '+x.toFixed(2),'Cast-in-place perimeter column',spec('20 ft structural grid. Visible member width is scaled from the elevation.',structure,'estimated'),x-.15,x+.15,-.18,level+.18,-.30,0,concrete);
 for(const y of [0,level]){
  block(z,'primary','Floor '+y,'Concrete perimeter beam',spec('Beam and slab are continuous with the column. Edge depth proportional to the project section.',structure,'estimated'),0,2*bay,y-.25,y,-.52,0,concrete);
  block(z,'primary','Floor '+y,'Concrete gallery floor',spec('Cut depth of floor shown for reading the receiver. Slab thickness proportional.',structure,'estimated'),0,2*bay,y-.19,y,-.96,-.52,concrete);
 }
 for(let i=0;i<2;i++)bayFrame(z,i);
}};
