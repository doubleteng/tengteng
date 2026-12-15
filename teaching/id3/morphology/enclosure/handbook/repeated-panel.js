// Cut in place. The pieces occupy disjoint depth intervals of the picked
// solid. A drilled hole, recess or bevel therefore survives at its own size
// and position. Never stretch a drawing-bay fixing to another panel.
import {split,subtractBox} from './solid-section.js';
import {closed,cutSolid,localFaces} from './surface-selection.js';

const warm='#dabc78',sheet='#d6d1c2',seal='#548489',liner='#dfdbcd';
const core=(d,name='Insulating core')=>[name,d,'backing',warm];
const barrier=(d,name='Air and water barrier')=>[name,d,'backing',seal];
const inside=(d,name='Interior lining')=>[name,d,'backing',liner];
const metal=(d,name)=>[name,d,'finish'];
const space=d=>[null,d];
// Millimetres from the exterior. A null width is the available interval
// between the fixed skins. Air spaces are intentionally left empty.
function schedule(p,h,model){
  const n=p.name;
  if(p.scope==='zone'&&!/^(Occupied wall behind open flashings|Opaque wall construction envelope|Factory-fitted glass unit|Recessed glazing|Glazing line at recessed vestibule)$/.test(n))return;
  if(h<3.8||h>420)return;
  switch(n){
    case 'Translucent glass · glass':
      if(!/Barnes/i.test(model.project.title)||h<10)return;
      return [['Outer glass lite',(h-1.52)/2,'panel'],['Translucent interlayer',1.52,'joint','#d2e0d8'],
        ['Room-side glass lite',null,'panel','#a2babd']];
    case 'Solar panel':
      if(!/Evergreen/i.test(model.project.title)||h<25)return;
      return [['Solar cover glass',3.2,'panel'],['Encapsulated solar cells',1.3,'panel','#3b516c'],
        ['Protective back layer',.5,'backing','#bdc6c9'],['Solar mounting rails',null,'support','#687c82','across']];
    case 'Terracotta':
      if(!/National Archives/i.test(model.project.title)||h<90)return;
      return [['Terracotta facing',30,'panel'],['Vertical carrier rails',40,'support','#748184','up'],
        inside(null,'Backing behind the terracotta')];
    case 'Natural Brite aluminium':case 'Black-finished aluminium':
      return [metal(.5,'Exterior aluminium skin'),['Bonded composite core',null,'panel','#918c80'],inside(.5,'Rear aluminium skin')];
    case 'Opaque insert':
      return [metal(1.5,'Iridescent aluminum outer skin'),core(48,'Opaque insulated panel core'),inside(.8,'Opaque unit inner liner')];
    case 'Vision glass':case 'Fritted glass':
      return [[n==='Vision glass'?'Vision Solarban 72 outer lite':'Fritted Solarban 72 outer lite',6,'panel'],space(14),
        ['Starphire center lite',6,'panel','#b5ccd2'],space(14),['Solarban 60 room-side lite',6,'backing','#8fadb6']];
    case 'Insulated metal':
      return [metal(.76,'Exterior coated steel face'),core(null,'Factory-bonded insulating core'),inside(.46,'Interior galvanized steel liner')];
    case 'Stainless steel':
      return [metal(3,'Pewter finish outside face'),core(null,'Rigid insulation behind stainless sheet'),
        ['Marine plywood',19,'backing','#b49366'],inside(1,'Galvanized facing laminated to plywood')];
    case 'Enamel infill':
      return [metal(1.5,'Enamelled pan'),['Bituminous primer',.6,'backing','#566068'],
        ['Rigid acoustic backing panel',12,'backing','#ae9c87'],core(null),barrier(.2,'Polyethylene vapour barrier'),
        ['Oak-veneered particleboard',19,'backing','#b99971']];

    case 'Weathering steel':case 'Rear steel return':case 'Archive end':
      return [metal(2,'Weathering steel face'),space(null),core(100,'Fibrous insulation board'),barrier(2,'Dark continuous backing')];
    case 'Metal panel':case 'Gym wall':
      return [metal(2,'Exterior metal facing'),space(21),core(79,'Continuous board insulation'),barrier(.6),
        inside(16,'Exterior sheathing'),core(null,'Insulated stud space'),inside(13)];
    case 'Insulated wall':
      return [barrier(.6),core(null,'Wall insulation'),inside(13,'Interior board')];
    case 'Occupied wall behind open flashings':case 'Opaque backing':case 'Opaque wall construction envelope':
      return [barrier(.6),inside(13,'Exterior sheathing'),core(null,'Insulated backing'),inside(13)];
    case 'Dichroic glass blade':
      return [['First glass lite',12,'panel'],['Optical film',null,'finish','#779b92'],['Second glass lite',12,'panel','#9fb8c2']];
  }
  if(/^(Sill panel|Head panel)$/.test(n)){
    if(/Mjøs/.test(model.project.title))return [metal(19,'Vertical pine cladding'),space(41),inside(13,'Exterior gypsum board'),
      core(null,'Insulation between timber studs'),barrier(.2,'Air and vapour control layer'),inside(13,'Interior gypsum')];
    if(/Evergreen|Springsteen|Taubman|90\/100/.test(model.project.title))
      return [metal(1,'Exterior face'),core(null,'Insulated backing'),barrier(.6),inside(13)];
  }
  if(/ · glass$|^(Glass infill|Recessed glazing|Factory-fitted glass unit|Glazing line at recessed vestibule)$/.test(n)
      &&h>=21&&h<85&&!/Guard glass|Screen glass|Translucent glass|Roof light|Light box/.test(n)){
    return [['Outer glass lite',6,'panel'],space(null),['Room-side glass lite',6,'panel','#9db7bf']];
  }
}
export function plies(row,model,origin,basis){
  const {p,localBox:b}=row;
  if(p.frame||p.id<0||row.continuation||row.context)return [row];
  const h=1000*(b.hi[2]-b.lo[2]),parts=schedule(p,h,model);
  if(!parts)return [row];
  const remainder=h-parts.reduce((sum,q)=>sum+(q[1]||0),0);
  if(remainder<-.01||remainder<.05&&parts.some(q=>q[1]==null))return [row];
  let faces;
  if(row.clipped){
    const v=row.clipped.pos;faces=[];
    for(let i=0;i<v.length;i+=9)faces.push([0,3,6].map(k=>basis.map(a=>
      a[0]*(v[i+k]-origin[0])+a[1]*(v[i+k+1]-origin[1])+a[2]*(v[i+k+2]-origin[2]))));
  }else faces=localFaces(model,p,origin,basis);
  let z=b.hi[2];const rows=[];
  const glass=parts.some(q=>q[0]?.includes('glass lite')||q[0]?.includes('outer lite'));
  // Only a complete rectangular pane has four known edges. Never draw a
  // new spacer at a section cut through the middle of an installed pane.
  const rectangular=glass&&!row.clipped&&[0,1].every(i=>b.hi[i]-b.lo[i]>.08)&&
    faces.every(f=>f.every(v=>v.every((x,i)=>Math.min(Math.abs(x-b.lo[i]),Math.abs(x-b.hi[i]))<.00001)));
  const strips=(front,axis)=>{
    const a=b.lo[axis],h=b.hi[axis]-a;
    if(h<.15)return [];
    const w=Math.min(.045,h*.1);
    return [.14,.86].map(t=>{
      const [,right]=split(front,axis,a+t*h-w/2);
      return split(right,axis,a+t*h+w/2)[0];
    });
  };
  for(const [i,part] of parts.entries()){
    let [name,width,layer,color,layout]=part;
    z-=(width??remainder)*.001;
    const [back,front]=split(faces,2,z);faces=back;
    if(!front.length)continue;
    let pieces=[front];
    if(!name){
      if(!rectangular)continue;
      name='Glass edge spacer';layer='joint';color='#63777c';
      const inset={lo:b.lo.map((v,k)=>k<2?v+.009:v),hi:b.hi.map((v,k)=>k<2?v-.009:v)};
      pieces=subtractBox(front,b,inset);
    }else if(layout)pieces=strips(front,layout==='up'?0:1);
    for(const [j,polygon] of pieces.entries()){
      const solid=cutSolid(p,origin,basis,polygon);if(!solid)continue;
      const index=i+j*parts.length;
      const id=rows.length?-(p.id+1+index*model.parts.length):p.id;
      const item={...p,name,layer,id,uid:p.uid+'/ply/'+index,color:rows.length?color||p.color:p.color,
        bb:solid.base,localBounds:solid.localBox,unit:p.unit||p.uid};
      rows.push({...row,...solid,p:item,source:p,repeat:true,datum:solid.localBox.hi[2]});
    }
  }
  return rows.length&&rows.every(r=>closed(r.clipped.pos))?rows:[row];
}
