import {roundFix} from './four-drawing-tools.js';
export const pitch=2.98,H=3.48,base=3.65,scale=pitch/58.4,firstSouth=29*scale,end=1076*scale;
export const offset=(row,k)=>row===1&&k>=5?.99:0;
// South-facing concrete is dimensioned to its outside face, not its axis.
export const edge=-.48;
const p=pitch,h=H,first=firstSouth,southLength=end,width=3*p;
const panel='https://drive.google.com/open?id=1YNY1wfvmG7iZQ4yBqi0iyvZ7plyVt-wX';
const wall='https://drive.google.com/open?id=1B6Tb3eTxgTK6kf5pWJwzIeTZfUatHzO1';
const elev='https://drive.google.com/open?id=1zls91j2EBy34_eCZDkubkwwWQHwEippq';
const plan='https://drive.google.com/open?id=1BdJIuen-I5g7Uwc_enSnqyIR9fd_FfQi';
const monograph='https://www.elmaterialdeloconstruido.com/sites/elmaterialdeloconstruido.com/files/libros-download/2024-08/06-%20Olga%20Felip-Josep%20Camps.pdf#page=48';
const grc='#c0967d',concrete='#a9a79e',metal='#797f80';
function b(z,ly,id,n,a,c,y,h,d,e,col,size,basis='drawing',source=wall){
 if(c<=a||h<=y)return;
 z.part(ly,id,n,{basis,size,source},g=>g.box(n,[(a+c)/2,(y+h)/2,(d+e)/2],[c-a,h-y,e-d],col));
}
function profile(z,ly,id,n,polygon,y,height,col,size,source=panel,basis='drawing'){
 z.part(ly,id,n,{basis,size,source},g=>g.plate(n,polygon.map(([u,d])=>[u,y,d]),[0,height,0],col));
}
function ribbed(z,id,x,y){
 const a=x+.006,right=x+.99-.006,edge=[],count=64;
 for(let k=0;k<=count;k++){const t=k/count;edge.push([a+(right-a)*t,.025+.059*(1-Math.cos(t*16*Math.PI))])}
 // Rear shell only; closure and mitred corners remain part of the same casting.
 profile(z,'panel',id,'Fluted GRC front shell',[...edge,[right,-.036],[a,-.036]],y+.01,h-.02,grc,'990 × 3480 mm unit. Eight flutes from the panel section; shell gauge proportional.');
 for(const ux of [a,right-.042])bldReturn(z,id,ux,y);
 for(const ly of [y+.012,y+h-.075])b(z,'panel',id,'GRC end return',a+.042,right-.042,ly,ly+.063,-.163,-.036,grc,'Return depth scaled from panel section.', 'drawing',panel);
}
function bldReturn(z,id,x,y){b(z,'panel',id,'GRC jamb return',x,x+.042,y+.01,y+h-.01,-.163,-.036,grc,'Cast return traced from horizontal section.', 'drawing',panel)}
// A separate pair of bearing seats and a pair of upper restraints.
// Each bolt penetrates a metal heel and the concrete beyond the insulation.
function anchor(z,id,u,y,d,back,upper,slope=0){
 const n=upper?'Upper restraint':'Lower bearing seat',sp={basis:'estimated',source:monograph,size:'Indicative stainless support. Gauge, anchor spacing and embedment are schematic.'};
 b(z,'fixing',id,n+' heel',u-.045,u+.045,y-.061,y+.061,back,back+.012,metal,sp.size,'estimated',monograph);
 if(slope){
  // Cut the arm and its bearing tab to the same rake as the concrete head.
  const at=t=>d+t*slope;
  z.part('support',id,n,sp,g=>g.plate(n,[[u-.036,y-.009,back+.012],[u-.036,y+.009,back+.012],[u-.036,y+.009,at(.009)],[u-.036,y-.009,at(-.009)]],[.072,0,0],metal));
  z.part('fixing',id,'Rear attachment tab',sp,g=>g.plate('Rear attachment tab',[[u-.04,y-.055,at(-.055)],[u+.04,y-.055,at(-.055)],[u+.04,y+.055,at(.055)],[u-.04,y+.055,at(.055)]],[0,0,.035],metal));
 }else{
 b(z,'support',id,n,u-.036,u+.036,y-.009,y+.009,back+.012,d,metal,sp.size,'estimated',monograph);
 b(z,'fixing',id,'Rear attachment tab',u-.04,u+.04,y-.055,y+.055,d,d+.035,metal,sp.size,'estimated',monograph);
 }
 for(const v of [y-.036,y+.036])z.part('fixing',id,'Stainless concrete anchor',sp,g=>roundFix(g,'Stainless concrete anchor',u,v,back-.088,back+.021,.007,metal));
}
function reveal(z,id,x,y,splay){
 const w=1.99,l=x+.006,r=x+(splay?.998:1.984),gy=y+.26,gt=y+h-.55;
 if(splay){
  // Local u runs east to west. The inclined jamb stays on the west
  // side of the glass on every storey. The head falls towards the frame.
  // One annular shell. Every corner belongs to the two adjoining
  // returns. Neither the head nor the sill extends past the jamb.
  const bx=x+w-.006, rear=-.398,front=.025,top=y+h-.01;
  const loop=(a,b,bottom,head,d)=>[[a,bottom,d],[b,bottom,d],[b,head,d],[a,head,d]];
  const verts=[
   ...loop(l,r+.045,y+.01,gt+.045,rear),
   ...loop(l,bx,y+.01,top,front),
   ...loop(l+.035,bx-.045,gy-.003,top-.045,front),
   ...loop(l+.035,r,gy-.003,gt,rear)
  ];
  const faces=[];
  for(let k=0;k<4;k++)for(let i=0;i<4;i++){
   const j=(i+1)%4,a=4*k,b=4*((k+1)%4);
   faces.push([a+i,a+j,b+j,b+i]);
  }
  const name='Splayed GRC window reveal';
  z.part('panel',id,name,{basis:'drawing',source:panel,size:'1.99 × 3.48 m module. Head and jamb share a continuous inclined arris. Return thicknesses are indicative.'},g=>g.mesh(name,verts,faces,grc));
  const slope=(front-rear)/(top-gt-.045);
  for(const upper of [false,true])for(const u of [l+.14,r-.14]){
   const v=upper?y+h-.15:y+.115;
   const d=upper?front+(v-top)*slope-.035:rear-.035;
   anchor(z,id,u,v,d,edge,upper,upper?slope:0);
  }
 }
 for(const jx of [l,r-.043])b(z,'support',id,'FE.01 aluminium window jamb',jx,jx+.043,gy,gt,-.48,-.398,metal,'Technal Unicity HI aluminium frame. Profile envelope scaled.', 'drawing',wall);
 const bar=gy+.83;
 for(const ly of [gy,bar,gt-.045])b(z,'support',id,'Window transom or sill',l+.043,r-.043,ly,ly+.045,-.48,-.398,metal,'Aluminium section scaled at head and sill.');
 const front=-.405;
 for(const [label,t,delta] of [['Exterior laminated lite',.010,0],['Interior laminated lite',.008,-.022]]){
    for(const [low,high] of [[gy+.045,bar],[bar+.045,gt-.045]])b(z,'panel',id,label,l+.043,r-.043,low,high,front+delta-t,front+delta,'#9bb7ba','FE.01: 5+5 / 12 / 4+4 mm laminated insulating glass.');
 }
 if(!splay){
  b(z,'finish',id,'Flat window head closure',l,r,gt,y+h,-.398,.025,grc,'Uninclined end bay closure, schematic.','estimated',panel);
  b(z,'finish',id,'Flat window sill closure',l,r,y+.01,gy-.003,-.398,.025,grc,'Uninclined end bay closure, schematic.','estimated',panel);
 }
 b(z,'finish',id,'3 mm aluminium opening trim',splay?l+.035:l,r,gy-.003,gy,edge,.01,metal,'FE.04 · 3 mm aluminium opening closure.');
 b(z,'backing',id,'Recessed concrete sill band',l,r,y+.20,gy-.003,edge-.16,edge,concrete,'Concrete behind the opening closure; crop from facade section.');
 b(z,'backing',id,'Window head behind GRC',l,r,gt,y+h-.32,edge-.16,edge,concrete,'Cast-in-place inner skin at window head.');
}
function southBay(z,rx,y,splay,id,fill=false){
    ribbed(z,id,rx,y);
    if(!fill)reveal(z,id+' reveal',rx+.99,y,splay);
    b(z,'backing',id,'Waterproof mortar on concrete pier',rx,rx+.99,y,y+h,edge,edge+.01,'#99988b','Waterproof mortar is keyed behind the exterior insulation. Mortar thickness shown at 10 mm proportionally.','drawing',monograph);
    b(z,'backing',id,'Continuous exterior thermal insulation',rx,rx+.99,y,y+h,edge+.01,edge+.11,'#d7c186','100 mm exterior insulation called out in the wall key. Product unspecified.','drawing',monograph);
    for(const u of [rx+.125,rx+.865])for(const upper of [false,true])
     anchor(z,id,u,y+(upper?h-.16:.15),-.071,edge,upper);
}
export default{singleSource:true,
 label:'South facade · recessed window bays at the roof',
 origin:[southLength-first-6*p,3.65+h,0],along:[-1,0],outward:[0,1],extent:[0,width+.99,0,2*h],skin:[-.61,.15],focus:[p+.48,h+.32],detail:[2.25,1.58],source:wall,
 note:'Three adjacent south bays span two 3.48 m courses. The 0.99 m fluted and 1.99 m reveal units alternate at the window recesses. The roof fixing is keyed C.03. The architects’ construction key identifies stainless-steel GRC supports, a ventilated cavity and 100 mm exterior insulation over waterproof mortar. Fixing profiles and anchor spacing on this elevation are proportional.',
 captions:{
  "3": "A 0.99 m fluted casting meets a 1.99 m splayed window unit. Their 3.48 m storey-height edges align with the floor, with a one-flute-panel offset between courses.",
  "4": "The fluted casting stands in front of an air cavity and 100 mm of exterior insulation on waterproof mortar over the reinforced-concrete wall. Beside it, the splayed reveal shelters the FE.01 laminated insulating window and its 3 mm aluminium trim.",
  "5": "Rear tabs on the GRC meet stainless-steel supports that return to concrete across the insulated cavity. The construction key identifies the support material and the adjustable roof-coping fixing. Anchor type, section sizes and spacing on the south face remain unresolved."
},
 build(z){
  for(let row=0;row<3;row++){
   const y=(row-1)*h;
   for(let k=row===2?6:0;k<17;k++){
    const u=(k-6)*pitch+offset(row,k),detail=row>0&&k>=6&&k<9;
    southBay(z,u,y,k>=5&&k<15,detail?'GRC '+row+'.'+(k-5):'ax/0/0/1/'+row+'-'+k);
   }
   if(row===1)southBay(z,-pitch,y,false,'ax/0/0/1/transition',true);
  }
  const capY=2*h;
  b(z,'primary','Parapet','Concrete roof-edge upstand',0,width,capY,capY+.34,edge-.23,edge,concrete,'Roof section · parapet shown at its relative elevation.');
  for(let j=0;j<3;j++){
   const x=p*j,id='Parapet cap '+(j+1);
   b(z,'panel',id,'C.03 GRC roof-edge cap',x+.008,x+p-.008,capY+.32,capY+.38,edge-.25,.115,grc,'GRC perimeter coping shown in the roof section. Joint register and cap thickness are proportional.');
   b(z,'panel',id,'Downturned outer coping lip',x+.008,x+p-.008,capY+.19,capY+.32,.055,.115,grc,'GRC roof perimeter finish; depth proportional to section.');
   for(const a of [x+.36,x+p-.36]){
    b(z,'fixing',id,'C.03 adjustable stainless-steel fixing to concrete upstand',a,a+.08,capY+.275,capY+.325,edge-.10,edge-.02,metal,'The roof key specifies a metal fixing to the upstand. Shape and spacing are illustrative.','estimated',wall);
   }
  }
 }
};
