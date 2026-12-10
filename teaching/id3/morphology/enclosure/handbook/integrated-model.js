import {GeometryBuilder,triangulate} from './geometry.js';
import {indexed,intersects,limits,subtractBox} from './solid-section.js';

export const LAYERS={primary:'Primary structure',secondary:'Secondary framing',support:'Façade supports',backing:'Backing and control layers',panel:'Panel assembly',joint:'Joints and seals',fixing:'Fixings and anchors',finish:'Outer face'};
export const BASES={drawing:'Project drawing or project record',product:'Product reference',estimated:'Indicative geometry'};
export const STAGE_TITLES=['Primary and secondary structure','Enclosure on the frame','One façade zone','Joints between installed units','Material build-up in section','Attachment to the building'];
export function world(z,[u,v,d]){
  return [z.origin[0]+z.along[0]*u+z.outward[0]*d,z.origin[1]+v,z.origin[2]+z.along[1]*u+z.outward[1]*d];
}
export function local(z,[x,y,w]){
  x-=z.origin[0];w-=z.origin[2];
  return [x*z.along[0]+w*z.along[1],y-z.origin[1],x*z.outward[0]+w*z.outward[1]];
}
function signature(v,faces){
  let h=2166136261;
  for(const p of v)for(const n of p)h=Math.imul(h^Math.round(n*1e6),16777619);
  return v.length+':'+faces.length+':'+(h>>>0);
}
class Capture extends GeometryBuilder {
  constructor(receive){super();this.receive=receive;}
  mesh(...args){this.receive(...args);}
}
function defaultLayer(name,skin){
  if(skin)return 'panel';
  if(/rigid acoustic insulation/i.test(name))return 'backing';
  return /secondary|joist|purlin|rib|deck panel/i.test(name)?'secondary':'primary';
}
function corners(b){const p=[];for(const x of [b.lo[0],b.hi[0]])for(const y of [b.lo[1],b.hi[1]])for(const z of [b.lo[2],b.hi[2]])p.push([x,y,z]);return p;}
export function worldBox(z,b){return limits(corners(b).map(p=>world(z,p)));}
export class BuildingModel{
  constructor(project,zone){
    this.project=project;this.zone=zone;this.geometry=new GeometryBuilder();this.geometry.closedSolids=true;this.parts=this.geometry.parts;this.units=new Map();
    const [u0,u1,v0,v1]=zone.extent,[d0,d1]=zone.skin;
    this.zoneBox={lo:[u0,v0,d0],hi:[u1,v1,d1]};
    this.bounds={lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]};
    const seen=new Set(),ordinal=new Map(),tokens=new Map();
    // Consult the project's elevation zoning once, then attach the designation to the installed solid.
    const zoning=new Map(),named=new Map();
    project.build(new Capture((name,verts,faces,color)=>{
      const tag={label:name,color};zoning.set(signature(verts,faces),tag);named.set(name,tag);
    }),2);
    const add=(name,vertices,faces,color,meta,loc)=>{
      if(!vertices.length || !faces.length)return;
      const b=limits(vertices);
      this.geometry.role=meta.scope+'|'+meta.layer;
      const start=this.parts.length;this.geometry.mesh(name,vertices,faces,color);
      const p=this.parts[start];if(!p)return;
      const base=[meta.scope,meta.unit,name].join('/');
      const i=ordinal.get(base)||0;ordinal.set(base,i+1);
      Object.assign(p,meta,{id:start,uid:base+'/'+i,bb:b,localBounds:loc});
      if(meta.scope==='zone'){
        if(!this.units.has(meta.unit))this.units.set(meta.unit,[]);
        this.units.get(meta.unit).push(p);
      }
      for(let j=0;j<3;j++){this.bounds.lo[j]=Math.min(this.bounds.lo[j],b.lo[j]);this.bounds.hi[j]=Math.max(this.bounds.hi[j],b.hi[j]);}
    };
    const zoneReceiver=new Capture((name,verts,faces,color)=>{
      const data=zoneReceiver.meta;if(!data)throw Error('Zone geometry requires a physical layer and unit.');
      if(!(data.layer in LAYERS)||!(data.spec.basis in BASES))throw Error('Invalid source or layer for '+name);
      const w=verts.map(p=>world(zone,p));const sig=signature(w,faces);
      const qualified=/indicative|illustrativ|conceptual|assum|proportion|estimat|approx|schematic|representative|unconfirm|unverifi|undisclosed|unresolved|unavailable|unknown|unpublished|not (?:documented|given|published|dimensioned|specified|confirmed)|no (?:published |documented )?(?:gauge|dimension|thickness)|model(?:ed|led)? (?:at |depth|thickness|gauge|section|width)|graphical gauge|scaled from/i.test(data.spec.size);
      add(name||data.name,w,faces,color,{...data,verified:data.spec.basis==='drawing'&&!qualified},limits(verts));
      this.parts.at(-1).localSolid={verts,faces};tokens.set(sig,this.parts.at(-1));
    });
    const z={part:(layer,unit,name,spec,emit)=>{
      zoneReceiver.meta={scope:'zone',layer,unit:String(unit),assembly:name,spec};
      emit(zoneReceiver);zoneReceiver.meta=null;
    }};
    zone.build(z);
    this.zoneParts=this.parts.slice();
    for(const skin of [false,true]){
      const cap=new Capture((name,v,faces,color)=>{
        if(!v.length||!faces.length)return;
        const sig=signature(v,faces);if(seen.has(sig))return;seen.add(sig);
        const registered=tokens.get(sig);
        if(registered){
          if(!skin&&['primary','secondary'].includes(registered.layer))registered.wholeStructure=true;
          return;
        }
        let verts=v,fs=faces;const localPoints=v.map(p=>local(zone,p));
        const bb=limits(localPoints);
        if(skin&&intersects(bb,this.zoneBox)){
          const polys=faces.flatMap(face=>{const p=face.map(i=>localPoints[i]);return p.length===3?[p]:triangulate(p).map(t=>t.map(i=>p[i]));});
          const outside=subtractBox(polys,bb,this.zoneBox);if(!outside.length)return;
          if(outside!==polys){const [points,indices]=indexed(outside);verts=points.map(p=>world(zone,p));fs=indices;}
        }
        const scope=skin?'enclosure':'structure',zoneTag=skin?(zoning.get(sig)||named.get(name)):null;
        add(name,verts,fs,color,{scope,layer:defaultLayer(name,skin),unit:null,spec:null,zoneTag},bb);
      });
      project.build(cap,skin?1:0);
    }
    const [fu,fv]=zone.focus;
    const distance=p=>{
      const {lo,hi}=p.localBounds;
      const horizontal=Math.max(lo[0]-fu,fu-hi[0],0),vertical=Math.max(lo[1]-fv,fv-hi[1],0);
      return Math.hypot(horizontal,vertical)+.00001*Math.hypot((lo[0]+hi[0])/2-fu,(lo[1]+hi[1])/2-fv);
    };
    const faceParts=this.zoneParts.filter(p=>p.layer==='panel'||p.layer==='finish');
    const byDistance=[...faceParts].sort((a,b)=>distance(a)-distance(b));
    this.unitBoxes=new Map();
    this.defaultUnit=zone.focusUnit||byDistance[0]?.unit||this.zoneParts[0]?.unit;
    this.panelUnits=Array.from(new Set(faceParts.map(p=>p.unit)));
    this.worldZone=worldBox(zone,this.zoneBox);
  }
  unitBounds(unit){
    if(this.unitBoxes?.has(unit))return this.unitBoxes.get(unit);
    const ps=this.units.get(unit)||[],faces=ps.filter(p=>p.layer==='panel'||p.layer==='finish');
    const b=(faces.length?faces:ps).map(p=>p.localBounds);
    const result=b.length?limits(b.flatMap(v=>[v.lo,v.hi])):this.zoneBox;this.unitBoxes?.set(unit,result);return result;
  }
}
