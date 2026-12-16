const detailSource='https://www.usmodernist.org/PA/PA-1978-02.pdf#page=70';
const elevation='https://drive.google.com/file/d/1uv-6bst0UyQZjXCL37oTjjDIOTpV3tpk/view';
const structure='https://drive.google.com/file/d/1VisDooZM6E8bBevYEDAifsA7RXr1vUyW/view';
import {b as bay,levels,clear,opening,front,side} from '../cases/yale-british-art.js';
const face=0,head=clear,steel='#56616a',stainless='#74767a',wool='#ccb885';
const spec=(size,source=detailSource,basis='drawing')=>({basis,size,source});
function block(z,layer,id,name,s,x0,x1,y0,y1,z0,z1,color){
 if(x1<=x0||y1<=y0||z1<=z0)return;
 z.part(layer,id,name,s,g=>g.box(name,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[x1-x0,y1-y0,z1-z0],color));
}
function foldedSheet(z,id,x0,x1,y0,y1){
 const t=.00278,r=.080;
 const n='Folded 12-gauge stainless sheet';
 z.part('panel',id,n,spec('12 ga stainless (about 0.109 in); return depth proportional.'),g=>{
  const w=x1-x0,h=y1-y0,x=(x0+x1)/2,y=(y0+y1)/2;
  g.box('Pewter finish outside face',[x,y,face-t/2],[w,h,t],stainless);
  for(const edge of [x0+t/2,x1-t/2])g.box('Fold at side of sheet',[edge,y,face-(r+t)/2],[t,h,r-t],stainless);
  for(const edge of [y0+t/2,y1-t/2])g.box('Fold at head or foot of sheet',[x,edge,face-(r+t)/2],[w-2*t,t,r-t],stainless);
 });
 block(z,'backing',id,'Rigid insulation behind stainless sheet',spec('Rigid board identified; modeled 3 in from proportional section.',detailSource,'estimated'),x0+t,x1-t,y0+t,y1-t,face-.080,face-t,wool);
 block(z,'backing',id,'Marine plywood',spec('Marine plywood behind insulation; lower backing thickness proportional, about 3/4 in.',detailSource,'estimated'),x0,x1,y0,y1,face-.099,face-.080,'#bc9973');
 block(z,'finish',id,'Galvanized facing laminated to plywood',spec('26 ga galvanized steel. Nominal model thickness 0.024 in.'),x0,x1,y0,y1,face-.0996,face-.099,'#a4ada8');
}
function glass(z,id,x0,x1,y0,y1){
 const a=face-.019,b=a-.0254;
 z.part('panel',id,'One-inch insulating glass',spec('1 in total IGU on original section. Individual lite gauges estimated at 1/4 in.'),g=>{
  for(const d of [a-.003,b+.003])g.box('Glass lite',[(x0+x1)/2,(y0+y1)/2,d],[x1-x0,y1-y0,.006],'#7d9ca3');
 });
 const f=.030;
 for(const [name,x,u,y,v] of [['Left jamb',x0-f,x0,y0-f,y1+f],['Right jamb',x1,x1+f,y0-f,y1+f],['Head',x0,x1,y1,y1+f],['Sill',x0,x1,y0-f,y0]])
  block(z,'joint',id,name+' · folded stainless glazing surround',spec('16 ga stainless glazing surround. Formed profile simplified to its section envelope.'),x,u,y,v,-.0996,a+.012,'#889897');
}
const approx=spec('Illustrative section and anchor spacing. Fastener positions along the bay are not dimensioned.',detailSource,'estimated');
function mount(z,id,l,r){
 const profile=(name,pts,s)=>z.part('support',id,name,s,g=>g.plate(name,pts.map(([y,d])=>[l,y,-d]),[r-l,0,0],steel));
 profile('Continuous structural tee',[[0,.0825],[0,.1587],[.010,.1587],[.010,.1135],[.0635,.1135],[.0635,.1065],[.010,.1065],[.010,.0825]],spec('3 × 2½ in structural tee, 6.1 lb/ft. Web and flange gauges estimated.'));
 profile('Sill angle',[[.01,.1135],[.01,.1587],[.015,.1587],[.015,.1185],[.0635,.1185],[.0635,.1135]],approx);
 profile('Head angle',[[head,.108],[head,.164],[head-.00476,.164],[head-.00476,.11276],[head-.065,.11276],[head-.065,.108]],spec('Continuous 3/16 in steel angle. Leg lengths estimated.'));
 profile('Head channel stiffener',[[head-.065,.108],[head-.005,.108],[head-.005,.062],[head-.00818,.062],[head-.00818,.10482],[head-.06182,.10482],[head-.06182,.062],[head-.065,.062]],spec('1/8 in steel channel with estimated leg lengths.'));
 block(z,'joint',id,'Compressible sill filler',approx,l,r,.0635,.0735,-.1135,-.062,'#3a3b3e');
 for(const u of [l+.045,r-.045]){
  block(z,'support',id,'Vertical panel stiffener',approx,u-.02,u+.02,.0635,head-.065,-.135,-.11276);
  block(z,'support',id,'Panel seating strip',approx,u-.02,u+.02,.0735,head-.065,-.11276,-.0996);
  const bolt=(name,a,b)=>z.part('fixing',id,name,approx,g=>g.tube(name,[u,...a],[u,...b],.006,steel));
  bolt('Sill anchor',[-.09,-.142],[.021,-.142]);
  bolt('Head anchor',[head-.012,-.142],[head+.09,-.142]);
  bolt('Sill connection bolt',[.039,-.125],[.039,-.101]);
  bolt('Head connection bolt',[head-.032,-.122],[head-.032,-.098]);
 }
}
function bayFrame(z,i,n,chart,k){
 const [base,end]=opening(i,n),mid=(base+end)/2;
 const codes=chart?.[3-k][i]||'..';
 for(let j=0;j<2;j++){
  const l=(j?mid:base)+.009,r=(j?end:mid)-.009,tag='Bay '+(i+1)+' / '+(j?'right':'left');
  const y=.0735,h=head-.065,code=codes[j];
  mount(z,'Mount '+tag,l,r);
  if(code==='.'){
   for(let row=0;row<3;row++){
    const low=y+(h-y)*row/3,hi=y+(h-y)*(row+1)/3;
    foldedSheet(z,tag+' / sheet '+(row+1),l,r,low+(row?.005:0),hi-(row===2?0:.005));
    if(row)block(z,'joint','Mount '+tag,'Compressible joint filler',approx,l,r,low-.005,low+.005,-.047,-.027,'#414247');
   }
  }else{
   const narrow=code==='a'||code==='b',left=code==='b'?r-(r-l)*.31:l,right=code==='a'?l+(r-l)*.31:r;
   const sill=y+(h-y)*({H:.69,M:.32,L:.26}[code]||.27),top=narrow?h-.16*(h-y):h;
   if(narrow){
    const a=code==='a'?right+.005:l,c=code==='a'?r:left-.005;
    foldedSheet(z,tag+' / sheet 1',a,c,y,h);
    // The slot has its own jamb, separate from the seat on the adjacent sheet.
    const seam=code==='a'?right:left;
    for(const u of [seam-.045,seam+.045]){
    block(z,'support','Mount '+tag,'Panel seating strip',approx,u-.02,u+.02,y,h,-.11276,-.0996);
    block(z,'support','Mount '+tag,'Vertical panel stiffener',approx,u-.02,u+.02,.0635,h,-.135,-.11276);
    }
    foldedSheet(z,tag+' / sheet 2',left,right,top+.006,h);
   }
   foldedSheet(z,tag+' spandrel',left,right,y,sill-.006);
   glass(z,tag+' window',left+.03,right-.03,sill+.03,top-.03);
  }
 }
}
export default {singleSource:true,captions:{
 3:'The stainless faces stop inside the concrete frame. A folded lip and compressible joint separate neighboring sheets.',
 4:'The original opaque assembly combines folded stainless steel, rigid insulation, marine plywood and galvanized backing. A formed surround holds one-inch insulating glass.',
 5:'A continuous steel tee and angle support the sill. A channel and angle restrain the head. Intermediate supports and fastener spacing are illustrative.'
 },
 label:'Chapel Street · second-floor infill',origin:[bay,levels[1],0],along:[1,0],outward:[0,-1],
 extent:[0,2*bay,0,clear],skin:[-.20,0],focus:[bay/2,.944],detail:[2.18,1.75],source:detailSource,
 note:'Original assembly from the 1978 section. The street elevation sets the window pattern. Unmeasured rear fields, panel stiffeners and fastener positions are schematic.',
 build(z){
  const faces=[[0,0,1,0,10,front],[10,0,0,1,6,null],[10,6,-1,0,10,null],[0,6,0,-1,6,side]];
  for(const [j,[x,d,u,v,n,chart]] of faces.entries())for(let k=1;k<=3;k++)for(let i=0;i<n;i++){
   const prefix=j===0&&k===1&&(i===1||i===2)?'':'ax/'+v+'/0/'+(-u)+'/'+j+'-'+k+'/';
   const wall={part(layer,id,name,spec,draw){
    z.part(layer,prefix+id,name,spec,receiver=>{
     const g=Object.create(receiver);
     g.mesh=(name,verts,f,c)=>receiver.mesh(name,verts.map(([s,y,t])=>[(x-1)*bay+s*u+t*v,y+levels[k]-levels[1],-d*bay-s*v+t*u]),f,c);
     draw(g);
    });
   }};
   bayFrame(wall,i,n,chart,k);
  }
 }
};
