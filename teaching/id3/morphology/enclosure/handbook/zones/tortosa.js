const p=2.98,h=3.48,scale=p/49.16,first=(1033-1010)*scale;
const southLength=(1033-126)*scale,width=3*p;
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
 for(let k=0;k<=count;k++){const t=k/count;edge.push([a+(right-a)*t,.025+.045*(1-Math.cos(t*16*Math.PI))])}
 // Rear shell only; closure and mitred corners remain part of the same casting.
 profile(z,'panel',id,'Fluted GRC front shell',[...edge,[right,-.036],[a,-.036]],y+.01,h-.02,grc,'990 × 3480 mm unit. Eight flutes from the panel section; shell gauge proportional.');
 for(const ux of [a,right-.042])bldReturn(z,id,ux,y);
 for(const ly of [y+.012,y+h-.075])b(z,'panel',id,'GRC end return',a+.042,right-.042,ly,ly+.063,-.163,-.036,grc,'Return depth scaled from panel section.', 'drawing',panel);
}
function bldReturn(z,id,x,y){b(z,'panel',id,'GRC jamb return',x,x+.042,y+.01,y+h-.01,-.163,-.036,grc,'Cast return traced from horizontal section.', 'drawing',panel)}
function reveal(z,id,x,y,flip){
 const w=1.99,mid=x+w*.51,a=flip?x:mid,bx=flip?mid:x+w;
 const da=flip?.025:-.4,db=flip?-.4:.025;
 profile(z,'panel',id,'Splayed GRC window reveal',[[a,da],[bx,db],[bx,db-.045],[a,da-.045]],y+.01,h-.02,grc,'1990 × 3480 mm reveal unit; plan shows the fall from outer face to inner frame.');
 const u=a+(bx-a)*(flip?.19:.81),shell=da+(db-da)*(u-a)/(bx-a)-.045;
 b(z,'support',id,'Stainless-steel support behind splayed GRC unit',u-.035,u+.035,y+h-.082,y+h-.072,-.37,shell+.004,metal,'The architects’ wall key describes the 3 × 2 m reveal unit on stainless-steel support. The support station and plate thickness are illustrative.','estimated',monograph);
 const l=flip?mid:x,r=flip?x+w:mid,gy=y+.30,gt=y+h-.20;
 for(const jx of [l,r-.043])b(z,'support',id,'FE.01 aluminium window jamb',jx,jx+.043,gy,gt,-.48,-.398,metal,'Technal Unicity HI aluminium frame. Profile envelope scaled.', 'drawing',wall);
 for(const ly of [gy,gt-.045])b(z,'support',id,'Window transom or sill',l+.043,r-.043,ly,ly+.045,-.48,-.398,metal,'Aluminium section scaled at head and sill.');
 const front=-.405;
 for(const [label,t,delta] of [['Exterior laminated lite',.010,0],['Interior laminated lite',.008,-.022]]){
    b(z,'panel',id,label,l+.043,r-.043,gy+.045,gt-.045,front+delta-t,front+delta,'#9bb7ba','FE.01: 5+5 / 12 / 4+4 mm laminated insulating glass.');
 }
 b(z,'finish',id,'3 mm aluminium opening trim',l,r,gy-.003,gy,-.43,.01,metal,'FE.04 · 3 mm aluminium opening closure.');
 b(z,'backing',id,'Recessed concrete sill band',l,r,y,gy-.003,-.48,-.28,concrete,'Concrete behind the opening closure; crop from facade section.');
 b(z,'backing',id,'Window head behind GRC',l,r,gt,y+h,-.48,-.285,concrete,'Cast-in-place inner skin at window head.');
}
export function southBay(z,x,y,flip,id){
 const rx=flip?x+1.99:x,vx=flip?x:x+.99,rid=id+' reveal';
    b(z,'primary',id,'Cast-in-place inner concrete pier',rx,rx+.99,y,y+h,-.545,-.335,concrete,'21 cm approximate section through pier; placed on the solid portion of the facade.', 'drawing',plan);
    ribbed(z,id,rx,y);reveal(z,rid,vx,y,flip);
    b(z,'backing',id,'Waterproof mortar on concrete pier',rx,rx+.99,y,y+h,-.335,-.325,'#99988b','Waterproof mortar is keyed behind the exterior insulation. Mortar thickness shown at 10 mm proportionally.','drawing',monograph);
    b(z,'backing',id,'Continuous exterior thermal insulation',rx,rx+.99,y,y+h,-.325,-.225,'#d7c186','100 mm exterior insulation called out in the wall key. Product unspecified.','drawing',monograph);
    // The south detail confirms stainless support. Profile and distribution are illustrative.
    for(const end of [rx+.10,rx+.84]){
     b(z,'support',id,'Stainless-steel support from panel tab to concrete',end,end+.05,y+h*.77,y+h*.77+.009,-.338,-.158,metal,'Stainless steel support keyed behind the fluted casting. 9 mm plate and station proportional to the unit drawing.','estimated',monograph);
     b(z,'fixing',id,'Stainless-steel support heel at concrete',end,end+.05,y+h*.77-.06,y+h*.77+.009,-.341,-.332,metal,'Stainless support lands at concrete. Heel profile proportional; bolt type and embedment unknown.','estimated',monograph);
     b(z,'fixing',id,'Rear attachment tab shown on panel sheet',end,end+.05,y+h*.77,y+h*.79,-.20,-.035,metal,'Rear tab located on unit elevation. Thickness, anchor geometry and fastening sequence are unresolved.','estimated',panel);
    }
}
export default{
 label:'South facade · recessed window bays at the roof',
 origin:[southLength-first-6*p,3.65+h,0],along:[-1,0],outward:[0,1],extent:[0,width,0,2*h],skin:[-.5,.14],focus:[p+.48,h+.32],detail:[2.25,1.58],source:wall,
 note:'Three adjacent south bays span two 3.48 m courses. The 0.99 m fluted and 1.99 m reveal units alternate at the window recesses. The roof fixing is keyed C.03. The architects’ construction key identifies stainless-steel GRC supports, a ventilated cavity and 100 mm exterior insulation over waterproof mortar. Fixing profiles and anchor spacing on this elevation are proportional.',
 captions:{
  "3": "A 0.99 m fluted casting meets a 1.99 m splayed window unit. Their 3.48 m storey-height edges align with the floor, while the splay reverses in the next course.",
  "4": "The fluted casting stands in front of an air cavity and 100 mm of exterior insulation on waterproof mortar over the reinforced-concrete wall. Beside it, the splayed reveal shelters the FE.01 laminated insulating window and its 3 mm aluminium trim.",
  "5": "Rear tabs on the GRC meet stainless-steel supports that return to concrete across the insulated cavity. The construction key identifies the support material and the adjustable roof-coping fixing. Anchor type, section sizes and spacing on the south face remain unresolved."
},
 build(z){
  for(let row=0;row<=2;row++){
    const y=row*h;
    b(z,'primary','Concrete structure','In-situ waffle slab · solid edge at facade',0,width,y-.32,y,-1.30,-.25,concrete,'E.01: 320 mm in-situ ribbed concrete floor. The modeled cut stops at its first interior metre.');
  }
  for(let row=0;row<2;row++){
   const flip=row===0,y=row*h;
   for(let j=0;j<3;j++){
    southBay(z,j*p,y,flip,'GRC '+(row+1)+'.'+(j+1));
   }
  }
  const capY=2*h;
  b(z,'primary','Parapet','Concrete roof-edge upstand',0,width,capY,capY+.34,-.54,-.31,concrete,'Roof section · parapet shown at its relative elevation.');
  for(let j=0;j<3;j++){
   const x=p*j,id='Parapet cap '+(j+1);
   b(z,'panel',id,'C.03 GRC roof-edge cap',x+.008,x+p-.008,capY+.32,capY+.38,-.56,.115,grc,'GRC perimeter coping shown in the roof section. Joint register and cap thickness are proportional.');
   b(z,'panel',id,'Downturned outer coping lip',x+.008,x+p-.008,capY+.19,capY+.32,.055,.115,grc,'GRC roof perimeter finish; depth proportional to section.');
   for(const a of [x+.36,x+p-.36]){
    b(z,'fixing',id,'C.03 adjustable stainless-steel fixing to concrete upstand',a,a+.08,capY+.275,capY+.325,-.41,-.33,metal,'The roof key specifies a metal fixing to the upstand. Shape and spacing are illustrative.','estimated',wall);
   }
  }
 }
};
