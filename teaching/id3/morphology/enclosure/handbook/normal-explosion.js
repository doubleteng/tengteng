// Measured in the plane of the installed façade. Camera and individual
// slat / shutter rotations never change the direction of disassembly.
import {world} from './integrated-model.js';

export const fastener=p=>/\b(?:rivet|bolt|screw|dowel|pin|shank|fastener|nut|washer|pivot|anchor axis|concrete edge anchor|anchor to structural concrete|rear undercut stud|fixing (?:at rear|through|head|axis|shaft|to deck)|panel restraint into|backing-plate fixing|seat fixing|visible head of facing attachment|fastening through)\b/i.test(p.name)
  && !/plate at|face for|socket|receiv(?:er|ing) flange|clip foot|pin hole|bolt hole|hinge barrel/i.test(p.name);
const mid=(b,i)=>(b.lo[i]+b.hi[i])/2;
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const normalOf=s=>s.basis?.[2]||[s.model.zone.outward[0],0,s.model.zone.outward[1]];
const ownBox=r=>r.localBox||r.p.localBounds;
// A bend in one continuous sheet is not a separate layer.
const folded=[
  /Pewter finish outside face|Fold at (side|head) of sheet/,
  /Exterior coated steel face|Folded steel face return/,
  /Folded 8 in projecting sheet|Corner return leg/,
  /40 mm travertine facing plate|Travertine edge beside unfilled reveal/,
  /Perforated folded aluminium|Folded sheet (jamb|head)/,
  /Through-punched copper|Folded sheet return at shared vertical grid/,
  /Enamelled pan|Returned edge of enamel pan|Pan fixing lip/,
  /Carrier outer flange|Carrier folded edge/,
  /Formed aluminium face|Side return of the same sheet|Cassette head return|Concealed fixing upstand|Lower inward turn|Folded hook|Hooked tip/,
  /Exterior facing|Side return|End return|Illustrative concealed fixing flange/,
  /C.03 GRC roof-edge cap|Downturned outer coping lip/,
  /Fluted GRC front shell|GRC jamb return|GRC end return/
];

export function unfold(rows,s){
  const n=normalOf(s),length=Math.hypot(...n)||1;
  const scale=Math.min(...[0,1].map(i=>s.unit.bounds.hi[i]-s.unit.bounds.lo[i]));
  // A rivet head and its shank are one rigid fastener. Register them at
  // their common axis before ranking the layers, so they never separate.
  const tools=[],parts=[],rigid=new Map();
  for(const r of rows){
    const b=ownBox(r);
    delete r.guide;
    // Use a common exterior datum for coplanar glass and metal skins.
    const flush=/^(?:Vision Solarban 72|Fritted Solarban 72|Iridescent aluminum outer skin)/.test(r.p.name);
    const part={rows:[r],depth:r.datum??(flush?b.hi[2]:mid(b,2))};
    const sheet=r.p.unit?folded.findIndex(pattern=>pattern.test(r.p.name)):-1;
    // A source id may label several disconnected remnants after a
    // window or corner cut. Only a named fold or a common fixing axis
    // makes those solids one moving object.
    const key=sheet>=0?r.p.unit+'/'+sheet:r.p.id;
    const fast=fastener(r.p);
    const mate=rigid.get(key)||(fast&&tools.find(g=>Math.abs(g.u-mid(b,0))<.0007&&
      Math.abs(g.v-mid(b,1))<.0007&&g.hi>=b.lo[2]-.0004&&g.lo<=b.hi[2]+.0004));
    if(mate){
      mate.rows.push(r);rigid.set(key,mate);
      mate.depth=Math.max(mate.depth,part.depth);
      if(fast){
        mate.lo=Math.min(mate.lo,b.lo[2]);mate.hi=Math.max(mate.hi,b.hi[2]);
        if(/rivet head|screw head|bolt head/.test(r.p.name))mate.depth=mate.hi;
      }
      continue;
    }
    if(fast){
      part.u=mid(b,0);part.v=mid(b,1);
      part.hi=b.hi[2];part.lo=b.lo[2];tools.push(part);
    }
    rigid.set(key,part);
    parts.push(part);
  }
  const planes=[];
  parts.sort((a,b)=>a.depth-b.depth);
  for(const part of parts){
    if(!planes.length||part.depth-planes.at(-1)>.00005)planes.push(part.depth);
    part.rank=planes.length-1;
  }
  // A single tall board can be only a few centimetres wide. Leave
  // enough room between layers to read the wall at the scale of its height.
  const height=Math.max(...[0,1].map(i=>s.unit.bounds.hi[i]-s.unit.bounds.lo[i]));
  const travel=clamp(Math.max(scale*.76,Math.min(height*.38,1.6),Math.min(planes.length*.055,.8)),.2,2.45);
  for(const part of parts){
    const distance=planes.length>1?travel*(.042+.958*part.rank/(planes.length-1)):travel*.36;
    const delta=n.map(x=>x*distance/length);
    for(const r of part.rows){r.delta=delta;r.plane=part.depth;}
  }
  // Use the original shaft centre and the bearing faces at that same
  // position. Retain each moving receiver's own translation, including
  // intermediate skins, so the witness line tracks the hole at every scale.
  if(!tools.length)return;
  const byId=new Map(rows.map(r=>[r.p.id,r]));
  for(const shaft of tools){
    const first=shaft.rows[0],bb=ownBox(first),u=mid(bb,0),v=mid(bb,1);
    const seats=[],ids=new Set(shaft.rows.flatMap(r=>[...r.p.near,r.p.next]));
    const point=d=>s.surface?s.zone.origin.map((x,i)=>x+u*s.basis[0][i]+v*s.basis[1][i]+d*n[i]):world(s.model.zone,[u,v,d]);
    function seat(b,delta){
      // A rear anchor stays behind the facing. A face rivet comes out
      // through the exterior. Track the corresponding side of each hole.
      const front=Math.hypot(...delta)>Math.hypot(...first.delta);
      seats.push({depth:clamp(front?b.lo[2]:b.hi[2],shaft.lo,shaft.hi),delta});
    }
    const align=(box,tol)=>u>=box.lo[0]-tol&&u<=box.hi[0]+tol&&v>=box.lo[1]-tol&&v<=box.hi[1]+tol;
    // Look through the full shaft length. A clearance hole can leave a
    // small radial gap so not every pierced layer has a contact edge.
    for(const r of rows){
      if(fastener(r.p))continue;
      const b=ownBox(r);
      if(!align(b,.0002)||b.lo[2]>shaft.hi+.0003||b.hi[2]<shaft.lo-.0003)continue;
      seat(b,r.delta);
    }
    for(const id of ids){
      if(s.surface||byId.has(id))continue;
      const p=s.model.parts[id];if(!p||fastener(p))continue;
      const b=p.localBounds;
      if(!align(b,.001)||b.lo[2]>shaft.hi+.001||b.hi[2]<shaft.lo-.001)continue;
      seat(b,[0,0,0]);
    }
    if(!seats.length)seats.push({depth:shaft.lo,delta:[0,0,0]});
    first.guide={origin:point(0),normal:n.map(x=>x/length),lo:shaft.lo,hi:shaft.hi,delta:first.delta,seats};
  }
}
