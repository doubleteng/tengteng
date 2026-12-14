import {assembleMembers} from './continuous-members.js';
import {fittedPart} from './fitted-interfaces.js';
import polygons from './vendor/polygon-clipping.js';
import {planPrism,structuralPlates} from './structural-plates.js';
import {GeometryBuilder,triangulate} from './geometry.js';
import {indexed,intersects,limits,subtractBox} from './solid-section.js';

export const LAYERS={primary:'Primary structure',secondary:'Secondary framing',support:'Façade supports',backing:'Backing and control layers',panel:'Panel assembly',joint:'Joints and seals',fixing:'Fixings and anchors',finish:'Outer face'};
export const BASES={drawing:'Project drawing or project record',product:'Product reference',estimated:'Indicative geometry'};
export const STAGE_TITLES=['Primary and secondary structure','Enclosure on the frame','One façade zone','Joints between installed units','Assembly of one functional panel','Attachment to the building'];
export function world(z,[u,v,d]){
  return [z.origin[0]+z.along[0]*u+z.outward[0]*d,z.origin[1]+v,z.origin[2]+z.along[1]*u+z.outward[1]*d];
}
export function local(z,[x,y,w]){
  x-=z.origin[0];w-=z.origin[2];
  return [x*z.along[0]+w*z.along[1],y-z.origin[1],x*z.outward[0]+w*z.outward[1]];
}
function signature(v,faces){
  const keys=v.map(p=>p.map(n=>Math.round(n*1e6)).join(','));
  // Face membership distinguishes different solids built from the same set of vertices.
  return faces.map(f=>{
    const cycle=f.map(i=>keys[i]);let k=0;
    for(let i=1;i<cycle.length;i++)if(cycle[i]<cycle[k])k=i;
    const seq=cycle.slice(k).concat(cycle.slice(0,k));
    const front=seq.join(';'),back=[seq[0],...seq.slice(1).reverse()].join(';');
    return front<back?front:back;
  }).sort().join('|');
}
class Capture extends GeometryBuilder {
  constructor(receive){super();this.receive=receive;}
  mesh(...args){this.receive(...args);}
}
function defaultLayer(name,skin){
  if(skin)return 'panel';
  if(/rigid acoustic insulation|rubber acoustic underlayment/i.test(name))return 'backing';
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
    const floorLinks=zone.floorSections?.[2]||{};
    const floorMembers=new Set(Object.values(floorLinks).flat());
    const add=(name,vertices,faces,color,meta,loc)=>{
      if(!vertices.length || !faces.length)return;
      const base=[meta.scope,meta.unit,name].join('/');
      const i=ordinal.get(base)||0,uid=base+'/'+i;
      const originalBounds=limits(vertices);
      const fit=fittedPart(zone.floorSections,uid,originalBounds)||fittedPart(zone.fittings,uid,originalBounds);
      if(fit){vertices=fit.vertices;faces=fit.faces;}
      const b=limits(vertices);
      this.geometry.role=meta.scope+'|'+meta.layer;
      const start=this.parts.length;this.geometry.mesh(name,vertices,faces,color);
      const p=this.parts[start];if(!p)return null;
      ordinal.set(base,i+1);
      Object.assign(p,meta,{id:start,uid,bb:b,localBounds:loc});
      if(floorLinks[uid])p.floorDetail=true;
      if(floorMembers.has(uid))p.buildingFloor=true;
      if(fit){
        const pts=vertices.map(q=>local(zone,q));
        p.localBounds=limits(pts);p.localSolid={verts:pts,faces};p.fitted=true;
      }
      if(meta.scope==='zone'){
        if(!this.units.has(meta.unit))this.units.set(meta.unit,[]);
        this.units.get(meta.unit).push(p);
      }
      for(let j=0;j<3;j++){this.bounds.lo[j]=Math.min(this.bounds.lo[j],b.lo[j]);this.bounds.hi[j]=Math.max(this.bounds.hi[j],b.hi[j]);}
      return p;
    };
    const zoneReceiver=new Capture((name,verts,faces,color)=>{
      const data=zoneReceiver.meta;if(!data)throw Error('Zone geometry requires a physical layer and unit.');
      if(!(data.layer in LAYERS)||!(data.spec.basis in BASES))throw Error('Invalid source or layer for '+name);
      const w=verts.map(p=>world(zone,p));const sig=signature(w,faces);
      if(tokens.has(sig))return;
      const qualified=/indicative|illustrativ|conceptual|assum|proportion|estimat|approx|schematic|representative|unconfirm|unverifi|undisclosed|unresolved|unavailable|unknown|unpublished|not (?:documented|given|published|dimensioned|specified|confirmed)|no (?:published |documented )?(?:gauge|dimension|thickness)|model(?:ed|led)? (?:at |depth|thickness|gauge|section|width)|graphical gauge|scaled from/i.test(data.spec.size);
      const p=add(name||data.name,w,faces,color,{...data,verified:data.spec.basis==='drawing'&&!qualified},limits(verts));
      if(p){p.localSolid??={verts,faces};tokens.set(sig,p);}
    });
    const z={part:(layer,unit,name,spec,emit)=>{
      zoneReceiver.meta={scope:'zone',layer,unit:String(unit),assembly:name,spec};
      emit(zoneReceiver);zoneReceiver.meta=null;
    }};
    zone.build(z);
    this.zoneParts=this.parts.slice();
    const principalCut={lo:[u0,v0,-Infinity],hi:[u1,v1,Infinity]};
    for(const skin of [false,true]){
      // Even a complete study elevation is only one face of the building.
      const cap=new Capture((name,v,faces,color)=>{
        if(!v.length||!faces.length)return;
        const sig=signature(v,faces);if(seen.has(sig))return;seen.add(sig);
        const registered=tokens.get(sig);
        if(registered){
          if(!skin&&['primary','secondary'].includes(registered.layer))registered.wholeStructure=true;
          return;
        }
        const localPoints=v.map(p=>local(zone,p));
        const bb=limits(localPoints);
        let onElevation=false;
        if(skin){
          const span=bb.hi.map((v,i)=>v-bb.lo[i]),depth=(bb.lo[2]+bb.hi[2])/2;
          const band=zone.principalBand||[Math.min(-.42,d0-.23),Math.max(.42,d1+.23)];
          onElevation=zone.principal?zone.principal(name,bb):depth>=band[0]&&depth<=band[1]&&span[2]<=band[1]-band[0]+.25;
          // Keep returns, roofs and other elevations intact in the building view.
        }
        const scope=skin?'enclosure':'structure',zoneTag=skin?(zoning.get(sig)||named.get(name)):null;
        const meta={scope,layer:defaultLayer(name,skin),unit:null,spec:null,zoneTag,principal:onElevation};
        if(skin&&onElevation&&intersects(bb,principalCut)){
          if(bb.lo[0]>=u0-1e-8&&bb.hi[0]<=u1+1e-8&&bb.lo[1]>=v0-1e-8&&bb.hi[1]<=v1+1e-8)return;
          // For a planar skin subtract the registered elevation footprint in its own plane.
          // The remaining L-shaped panel has a real cut edge, without a seam across its face.
          const near=bb.lo[2],far=bb.hi[2];
          if(far-near>1e-7&&localPoints.every(pt=>Math.min(Math.abs(pt[2]-near),Math.abs(pt[2]-far))<1e-7)){
            const cap=faces.filter(f=>f.every(i=>Math.abs(localPoints[i][2]-far)<1e-7));
            if(cap.length){
              const silhouette=polygons.union(...cap.map(f=>[f.map(i=>localPoints[i].slice(0,2))]));
              const leftover=polygons.difference(silhouette,[[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]]);
              for(const loop of leftover){
                const [vs,faces]=planPrism(loop,[near,far]),q=vs.map(([x,d,y])=>[x,y,d]);
                add(name,q.map(pt=>world(zone,pt)),faces,color,meta,limits(q));
              }
              return;
            }
          }
          const polys=faces.flatMap(face=>{const p=face.map(i=>localPoints[i]);return p.length===3?[p]:triangulate(p).map(t=>t.map(i=>p[i]));});
          for(const shell of subtractBox(polys,bb,principalCut)){
            const [q,indices]=indexed(shell);
            if(q.length)add(name,q.map(pt=>world(zone,pt)),indices,color,meta,limits(q));
          }
          return;
        }
        add(name,v,faces,color,meta,bb);
      });
      if(skin)project.build(cap,1);
      else {
        const plates=structuralPlates((...args)=>cap.mesh(...args));
        const raw=new Set();
        project.build(new Capture((n,v,f,c)=>{raw.add(signature(v,f));plates.collect(n,v,f,c);}),0);plates.flush();
        for(const sig of raw)seen.add(sig);
      }
    }
    assembleMembers(this,zone.memberContinuity,q=>local(zone,q));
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
