// The building mesh uses one light-weight face for many repeated flat
// assemblies. Expand that face at its own installed position using the
// matching detail from THIS project only. Never transfer a panel between
// buildings, across a corner, or onto an irregular cut panel.
import {limits} from './solid-section.js';
import {panelMembers} from './panel-assembly.js';
const types=new Map([
  ['Natural Brite aluminium','Riveted composite rainscreen sheet'],
  ['Black-finished aluminium','Riveted composite rainscreen sheet'],
  ['Travertine','Standard gallery facing plate'],
  ['Copper rainscreen','Folded studio rainscreen cassette'],
  ['Enamel infill','Opaque enamelled cassette'],
  ['Glass infill','Insulating-glass infill'],
  ['Insulated metal','Horizontal insulated metal panel'],
  ['Stainless steel','Folded stainless-steel opaque sheet'],
  ['Metal panel','End-wall metal facing'],
  ['Expanded metal','Expanded-metal screen with folded blades'],
  ['Polished concrete panel','Polished architectural precast panel'],
  ['Limestone','Prefabricated limestone super-panel']
]);
const size=(b,i)=>b.hi[i]-b.lo[i];
const fit=(a,b,i)=>size(a,i)/Math.max(.001,size(b,i));
export function repeatedPanel(s,m){
  const label=types.get(m.seed.name);
  if(!label||m.body.length!==1)return;
  const family=s.model.studyFamilies?.find(f=>f.label===label);
  if(!family)return;
  const target=m.bounds;
  if(size(target,2)>.38||size(target,0)<.22||size(target,1)<.19)return;
  const error=b=>[0,1].reduce((n,i)=>n+Math.abs(Math.log(fit(target,b,i))),0);
  const template=family.modules.reduce((a,b)=>error(a.bounds)<=error(b.bounds)?a:b);
  const ref=template.bounds;
  const scale=[fit(target,ref,0),fit(target,ref,1)];
  if(scale.some(v=>v<.3||v>3.2))return;
  const {basis,zone,model}=s;
  // The projected front face must fill the rectangular opening. A
  // triangular offcut or a tapered corner cannot use this repeat detail.
  const pos=model.geometry.batches.get(m.seed.key).pos;
  let area=0;
  for(let i=m.seed.start;i<m.seed.end;i+=9){
    const a=[0,1,2].map(k=>pos[i+k+3]-pos[i+k]),b=[0,1,2].map(k=>pos[i+k+6]-pos[i+k]);
    const [x,y,z]=basis[2];
    area+=Math.abs(x*(a[1]*b[2]-a[2]*b[1])+y*(a[2]*b[0]-a[0]*b[2])+z*(a[0]*b[1]-a[1]*b[0]))*.25;
  }
  if(area<size(target,0)*size(target,1)*.98)return;
  const local=pt=>pt.map((v,i)=>i===2?v-ref.hi[i]+target.hi[i]:target.lo[i]+(v-ref.lo[i])*scale[i]);
  const world=pt=>zone.origin.map((v,i)=>v+pt[0]*basis[0][i]+pt[1]*basis[1][i]+pt[2]*basis[2][i]);
  const parts=panelMembers(template).filter(p=>p.localSolid);
  if(parts.length<2)return;
  // Keep the installed face ID and the actual receiving member. Negative
  // IDs belong only to this view and never enter the building pick index.
  const skin=parts.filter(p=>p.layer==='finish'||p.layer==='panel');
  const outer=skin.sort((a,b)=>b.localBounds.hi[2]-a.localBounds.hi[2])[0];
  if(!outer)return;
  const id=p=>p===outer?m.seed.id:-(1+p.id+m.seed.id*model.parts.length);
  const ids=new Map(parts.map(p=>[p.id,id(p)]));
  return parts.map(source=>{
    const vertices=source.localSolid.verts.map(local),worldPoints=vertices.map(world);
    const localBox=limits(vertices),base=limits(worldPoints);
    const clipped={pos:new Float32Array(source.localSolid.faces.flatMap(f=>f.flatMap(i=>worldPoints[i])))};
    const p={...source,id:id(source),uid:m.id+'/'+source.uid,unit:m.id+'/'+source.unit,bb:base,
      color:source===outer?m.seed.color:source.color,localBounds:localBox,
      near:source.near.filter(i=>ids.has(i)).map(i=>ids.get(i)),next:ids.get(source.next)??m.seed.next};
    return {p,base,localBox,clipped,owner:m,repeat:true,frameContext:false,delta:[0,0,0]};
  });
}

// Carry the Calgary wall's three-ply detail onto each polygon in a cassette.
// Keep the installed polygon and compress it only through the thickness,
// using exactly the layer positions in zones/calgary-library.js.
const opaque=[['Iridescent aluminum outer skin',0,.0015,'finish'],['Opaque insulated panel core',.0015,.048,'panel','#c9ad77'],['Opaque unit inner liner',.0495,.0008,'backing','#b2bfc0']];
const glazed=[['Outer glass lite',0,.006,'panel'],['Starphire center lite',.020,.006,'panel','#b5ccd2'],['Solarban 60 room-side lite',.040,.006,'backing','#8fadb6']];
export function cassetteFields(s,m){
  if(m.family.label!=='Curtain wall panel')return null;
  const n=s.basis[2],model=s.model;
  const rows=[];
  for(const source of m.body){
    const data=model.geometry.batches.get(source.key).pos,box=s.boxes.get(source);
    const depth=size(box,2);
    if(depth<.045||depth>.081)return null;
    const layers=source.name==='Opaque insert'?opaque:glazed;
    for(const [k,[name,offset,thickness,layer,color]] of layers.entries()){
      const front=box.hi[2]-offset,localBox={lo:[...box.lo],hi:[...box.hi]};
      localBox.hi[2]=front;localBox.lo[2]=front-thickness;
      const pos=new Float32Array(source.end-source.start);
      const pts=[];
      for(let j=source.start;j<source.end;j+=3){
        const xyz=[data[j],data[j+1],data[j+2]];
        const d=n.reduce((a,v,i)=>a+v*(xyz[i]-s.zone.origin[i]),0);
        const shift=front+(d-box.hi[2])*thickness/depth-d;
        const pt=xyz.map((v,i)=>v+shift*n[i]);pts.push(pt);pos.set(pt,j-source.start);
      }
      const base=limits(pts);
      const p={...source,id:k?-(k*model.parts.length+source.id):source.id,unit:m.id,
        uid:source.uid+'/'+k,name,layer,color:color||source.color,bb:base,localBounds:localBox};
      rows.push({p,base,localBox,datum:k===0?box.hi[2]:undefined,clipped:{pos},owner:m,repeat:true,frameContext:false,delta:[0,0,0]});
    }
  }
  return rows;
}
