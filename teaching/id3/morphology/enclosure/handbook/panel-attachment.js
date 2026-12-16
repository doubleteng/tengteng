import {bearingPath} from './assembly-contact.js';

// Start with the *rendered* panel from Layers. Its cuts, local coordinate
// system, fitted repeat geometry and member IDs must survive the change of
// view. Only add the path from that unit into the installed building.
export function attachmentRows(selection,panel){
  const {unit,model,surface}=selection;
  const rows=new Map();
  const normal=selection.basis?.[2]||[model.zone.outward[0],0,model.zone.outward[1]];
  const {lo,hi}=unit.bounds;
  const width=Math.min(hi[0]-lo[0],hi[1]-lo[1]);
  const travel=Math.max(.17,Math.min(1.15,width*.46));
  const shift=t=>normal.map(x=>x*t*travel);
  const rigid=shift(1),zero=[0,0,0];
  for(const r of panel){
    // Assembly offsets and fastener guides from Layers apply only there.
    const {guide,plane,...installed}=r;
    rows.set(r.p.id,{...installed,owner:unit,delta:rigid,frameContext:false});
  }
  const body=new Set(rows.keys());
  const receivers=new Set();
  const register=p=>{
    if(rows.has(p.id))return;
    const layer=p.layer;
    const other=!p.frame&&!/Presilvered vertical spruce board/.test(p.name)&&(surface?selection.isOtherFace(p):selection.owner.get(p.id)?.some(m=>m!==unit)&&
      (layer==='panel'||layer==='finish'));
    // A joint may bear on the neighbouring unit. Keep that contact in
    // context without making the neighbour a second selected panel.
    const offset=other||p.frame?0:layer==='fixing'?.72:layer==='support'?.43:layer==='secondary'?.19:.55;
    rows.set(p.id,{p,base:p.bb,localBox:p.localBounds,owner:null,frameContext:p.frame,
      context:!!other,delta:offset?shift(offset):zero});
  };
  // Follow the installed contact links through all intermediate members.
  // Crossing an already registered part can never stop a route early.
  const reached=new Set();
  function follow(p){
    while(p&&!reached.has(p.id)){
      reached.add(p.id);
      if(p.frame){receivers.add(p.id);break;}
      register(p);
      p=model.parts[p.next];
    }
  }
  for(const r of panel){
    // A fitted repeat has view-local IDs for its inner plies. Its original
    // footprint is the contact record in the whole-building mesh.
    if(r.p.id>=0)follow(model.parts[r.p.id]);
    if(r.p.next>=0&&!body.has(r.p.next))follow(model.parts[r.p.next]);
  }
  if(model.project.evergreen&&surface)for(const r of panel)if(r.p.name==='Wood sun fin')for(const id of r.p.near||[])follow(model.parts[id]);
  if(model.project.jumex&&panel.some(r=>r.p.name==='Stone slope'||r.p.unit?.includes('stone-course-'))){
    // A single shortest path cannot show both ends of a carrier.
    // Follow only fixings actually seated on the selected pair of rails.
    const branch=new Map([
      ['Stone slope','Roof undercut head'],['Roof stone rail','Roof rail shoe'],
      ['Horizontal hanger profile','Rail to angle screw'],
      ['Vertical aluminium angle','Bolt through vertical angle'],
      ['Wall holder fixing plate','Anchor to structural concrete']
    ]);
    for(const id of reached){
      const p=model.parts[id],next=branch.get(p.name);
      if(next)for(const i of p.near)if(model.parts[i].name===next)follow(model.parts[i]);
    }
  }else if(model.project.hsib&&panel.some(r=>r.p.unit?.startsWith('Bay '))){
    // Branch only at actual contacts. Bring both ends of the picked clay
    // length, both rail shoes, and both anchor studs into the same view.
    const branch=new Map([
      ['Hollow P2 section · fixed field',/^Ceramic (bearing|head)/],
      ['Hollow P2 cross-section along the transition',/^Ceramic (bearing|head)/],
      ['Ceramic carrier rail',/^Carrier end shoe/],
      ['Stack transom between prefabricated units',/^Hollow split-jamb/],
      ['Slab embed plate',/^Cast-in anchor/]
    ]);
    for(const id of reached){
      const p=model.parts[id],match=branch.get(p.name);
      if(match)for(const i of p.near)if(match.test(model.parts[i].name))follow(model.parts[i]);
    }
  }else if(model.project.evergreen&&!surface){
    // Only fixtures physically touching this sheet (or explicitly assigned
    // to this particular opening). Follow both tracks of each reached stud.
    for(const p of model.zoneParts)if(p.unit==='Mount/'+unit.id)follow(p);
    const adjacent=(p,pattern)=>{
      for(const i of p.near){
        const q=model.parts[i];
        if(pattern.test(q.name))follow(q);
      }
    };
    for(const r of panel)adjacent(r.p,/^Representative fixing/);
    for(const r of [...rows.values()])if(r.p.name==='Slotted glass-fibre Z girt'){
      for(const i of r.p.near){
        const q=model.parts[i];
        if(/^Screw through back/.test(q.name)&&q.localBounds.lo[0]>=lo[0]-.27&&q.localBounds.hi[0]<=hi[0]+.27)follow(q);
      }
    }
    for(const r of [...rows.values()])if(r.p.name==='Cold-formed steel C-stud')adjacent(r.p,/^Folded steel stud track$/);
  }else if(model.project.yale&&panel.some(r=>r.p.unit)){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    for(const id of [...ids])ids.add(id.replace(/Bay /,"Mount Bay ").replace(/( spandrel| window| \/ sheet [0-9]+)$/,""));
    for(const q of model.parts)if(ids.has(q.unit))follow(q);
  }else if(model.project.vanBuren){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    for(const q of model.parts)if(ids.has(q.unit))follow(q);
  }else if(model.project.tortosa){
    const units=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    const cast=panel.some(r=>/Fluted GRC|Splayed GRC/.test(r.p.name));
    for(const q of model.parts)if(units.has(q.unit)&&
      (cast?/^(Rear attachment|Stainless concrete|Upper restraint|Lower bearing|Waterproof mortar|Continuous exterior)/.test(q.name):/^(FE.01|Window |Recessed concrete|C.03 adjustable)/.test(q.name)))follow(q);
    for(const r of panel)for(const i of r.p.near||[]){
      const q=model.parts[i];
      if(/^(Screen support rail|GRC screen back|.* · (mullion|transom))$/.test(q.name))follow(q);
    }
  }else if(model.project.barnes){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    for(const q of model.parts)if(ids.has(q.unit))follow(q);
    for(const r of panel)if(r.p.name.endsWith(' · glass'))
      for(const i of r.p.near)if(/ · (mullion|transom)$/.test(model.parts[i].name))follow(model.parts[i]);
    // Carry both gravity seats and restraints to all receiving steel.
    for(const i of reached){
      const p=model.parts[i];
      for(const j of p.near){
        const q=model.parts[j];
        if((p.name==='Horizontal support tube'||p.name==='Window tie')&&q.name==='Facade receiver')follow(q);
        if(p.name==='Facade receiver'&&q.frame)follow(q);
        if(p.name==='Pavilion window lite'&&q.name==='Timber window jamb')follow(q);
      }
    }
  }else if(model.project.taubman){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    for(const q of model.parts)if(ids.has(q.unit))follow(q);
    for(const r of panel)if(r.p.name==="Window · glass")for(const j of r.p.near)if(/^Window · (mullion|transom)$/.test(model.parts[j].name))follow(model.parts[j]);
    for(const r of panel)if(r.p.name==='Moulded joint flange'){
      for(const i of r.p.near)if(['Flange bolt','Landing ring'].includes(model.parts[i].name))follow(model.parts[i]);
    }
    // In the recessed storey a continuous sill also carries adjacent glazing.
    for(const r of rows.values())if(/^(Sill panel|Head panel)$/.test(r.p.name))r.context=false;
    // Keep each rail's two restraints and every seat of the receiving girt.
    const next={'Vertical ETFE edge rail':['Screen outrigger','Return arm'],'Girt return flange':['Girt seat'],'Return post':['Return seat']};
    for(const i of reached){
      const p=model.parts[i];
      if(next[p.name])for(const j of p.near)if(next[p.name].includes(model.parts[j].name))follow(model.parts[j]);
    }
  }else if(model.project.mountain){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    const base=id=>id.replace(/ (upper|lower)$/,'');
    const bays=new Set([...ids].map(base));
    for(const p of model.parts){
      if(!p.unit)continue;
      const key=p.unit.replace(/(^|\/)Mount\//,'$1');
      if(ids.has(key)||bays.has(p.unit)||bays.has(p.unit.replace(/^Frame\//,'')))follow(p);
    }
    // Both ends of every continuous carrier and both rail anchors.
    for(const i of reached){
      const p=model.parts[i];
      if(/^(Vertical plank carrier|Side frame at infilled strip|Head rail|Sill rail|Return panel backing|Independent shade blade over entrance walk|Aluminium mullion at enclosed facade)$/.test(p.name))
       for(const j of p.near){
        const q=model.parts[j];
        if(q.frame||/^(Head rail|Sill rail|Sill lug|Portal anchor)$/.test(q.name))follow(q);
       }
    }
  }else if(model.project.osu){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    for(const p of model.parts)if(ids.has(p.unit))follow(p);
    // A fin bridges two concrete edges. Collect both sets of hangers
    // and restraints without selecting another fin in the stack.
    for(const i of reached){
      const p=model.parts[i];
      if(p.name.startsWith('Concrete body')){ids.add(p.unit);rows.get(i).context=false;}
    }
    for(const p of model.parts)if(p.unit?.includes(' / bearing ')&&ids.has(p.unit.split(' / bearing ')[0]))follow(p);
  }else if(model.project.pavillon){
    const ids=new Set(panel.map(r=>r.p.unit).filter(Boolean));
    for(const p of model.parts)if(ids.has(p.unit))follow(p);
    // A screw reaches one quadrant. Show the complete four-angle section
    // at that axis, including the through bolts connecting adjacent legs.
    const axes=new Set([...receivers].map(i=>model.parts[i]).filter(p=>/^Module (upright|rail)$/.test(p.name)).map(p=>p.name+':'+Math.floor(Number(p.uid.split('/').at(-1))/4)));
    for(const p of model.frame)if(axes.has(p.name+':'+Math.floor(Number(p.uid.split('/').at(-1))/4)))receivers.add(p.id);
  }else if(model.project.napf&&panel.some(r=>/^[ENS]-/.test(r.p.unit))){
    const ids=new Set(panel.map(r=>r.p.unit));
    for(const p of model.parts){
      if(!p.unit?.startsWith('Mount/')||!ids.has(p.unit.slice(6)))continue;
      if(p.layer!=='support'){follow(p);continue;}
      register(p);
      // Cut the supporting casting at the pad, without adding all its ties.
      const seat=model.parts[p.next];
      if(seat.frame)receivers.add(seat.id);
      else{
        register(seat);
        Object.assign(rows.get(seat.id),{receiver:true,context:true,delta:zero});
      }
    }
  }else if(model.project.stackedPrecast){
    const keys=new Set(panel.map(r=>r.p.unit.split(' / lite ')[0]));
    for(const p of model.parts){
      if(p.frame||!keys.has(p.unit.replace(/^Mount\//,'')))continue;
      follow(p);
      // Display the real lower bearing surface without recursively selecting its hardware.
      if(p.name.endsWith('bearing pad'))for(const id of p.near){
        const q=model.parts[id];
        if(q.bb.hi[1]>p.bb.lo[1]+.00001)continue;
        if(q.frame)receivers.add(id);
        else if(q.name==='Polished architectural concrete panel'){
          register(q);
          Object.assign(rows.get(id),{receiver:true,context:true,delta:zero});
        }
      }
    }
  }else if(model.project.retrofit){
    // Register the timber chassis and all the steel for this lift only.
    // A through route from one sheet alone misses parallel bearings.
    const ids=new Set(panel.map(r=>r.p.unit.split(' • ')[0]));
    for(const p of model.parts){
      if(p.frame)continue;
      const key=p.unit.split(' • ')[0];
      if(key.startsWith('Mount/')&&ids.has(key.slice(6))||
        ids.has(key)&&/^(Timber cassette |Storefront (rail|jamb))/.test(p.name)||
        p.name==='Visor batten cleat'&&panel.some(r=>r.p.unit===p.unit&&r.p.name==='Yellow aluminium sun visor'))follow(p);
    }
  }else if(surface){
    // Prefer a route through the local hardware. Only bring back the
    // continuation of a cut member when the contact lies outside the cut.
    if(!unit.bearing){
      const installed=p=>({p,base:p.bb});
      const members=[...rows.values()].filter(r=>!r.owner);
      const ends=[...receivers].map(id=>installed(model.parts[id]));
      const path=extras=>bearingPath(model,panel,[...members,...extras,...ends]);
      let found=path([]);
      if(!found){
        const tails=selection.continuations(panel);
        found=path(tails);
        if(!found){
          // The fitted facing may meet another post or a different side
          // of a steel angle. Search actual surfaces, never snap to a
          // nearby point or bridge empty space with invented hardware.
          const more=model.parts.filter(p=>!rows.has(p.id)&&
            (p.frame||p.scope==='enclosure'&&!selection.isOtherFace(p)&&
              /mullion|transom|rail|bracket|post|support|angle/i.test(p.name)));
          found=bearingPath(model,panel,[...members,...tails,...more.map(installed)]);
          if(found)unit.relocated=true;
        }
      }
      unit.bearing=found||[];
    }
    if(unit.relocated){
      // Remove the former connection of the simplified solid.
      for(const [id,r] of rows)if(!r.owner)rows.delete(id);
      receivers.clear();
    }
    for(const extra of unit.bearing){
      if(extra.continuation)rows.set(extra.p.id,extra);
      else if(extra.p.frame)receivers.add(extra.p.id);
      else {
        register(extra.p);
        rows.get(extra.p.id).context=false;
      }
    }
  }else{
    const local=p=>[0,1].every(i=>{
      const reach=Math.max(.06,Math.min(i===0?.18:.38,(hi[i]-lo[i])*.12));
      return p.localBounds.lo[i]<=hi[i]+reach&&p.localBounds.hi[i]>=lo[i]-reach;
    });
    const fixtures=new Set([...unit.pieces,...panel.map(r=>r.p)]);
    // Include only the fittings for this panel. When a rail continues to
    // another bay, do not collect all the panels installed on that rail.
    if(unit.family.through)for(const p of model.zoneParts){
      if(!p.frame&&local(p)&&unit.family.through(p,[unit]))fixtures.add(p);
    }
    // A screen stands off the boarding. Its load also reaches the
    // crossed battens hidden by that board, beyond the shortest contact
    // chain from the bottom of the board to the base.
    if(['Replaceable spruce screen member','Vertical cladding board'].includes(unit.family.label)){
      for(const p of model.zoneParts){
        if(/horizontal counter-batten|vertical ventilation batten/i.test(p.name)||
          local(p)&&/vapour-open fibreboard|wind paper continuous/i.test(p.name))fixtures.add(p);
      }
    }
    const examined=new Set(fixtures);
    const queue=[...fixtures].map(p=>({p,hops:0}));
    for(const {p,hops} of queue){
      follow(p);
      for(const id of p.near){
        const q=model.parts[id];
        if(q.frame){receivers.add(id);continue;}
        if(examined.has(q)||!local(q)||selection.owner.has(id))continue;
        // A continuous exterior wall can span the next floor. Keep its
        // seat with that storey, even if a clip lies near the joint.
        if(model.zone.singleSource&&unit.id.startsWith('sheet-')&&q.unit?.startsWith('wall-')&&
            !unit.id.startsWith('sheet-'+q.unit.slice(5)+'-'))continue;
        if(!['secondary','support','fixing','joint','backing'].includes(q.layer))continue;
        if(hops>=2&&q.layer!=='fixing')continue;
        examined.add(q);queue.push({p:q,hops:hops+1});
      }
    }
  }
  // A single successor encodes only one load path. Include all parallel
  // supports of the reached frame, even when the user picked an infill.
  if(model.project.mountGroup){
    const groups=new Set([...rows.values()].map(r=>model.project.mountGroup(r.p)).filter(Boolean));
    if(groups.size)for(const p of model.parts)if(groups.has(p.unit))follow(p);
  }
  for(const p of model.frame){
    register(p);
    if(receivers.has(p.id))rows.get(p.id).receiver=true;
  }
  if(!surface){
    // Some panels bear on the edge of the adjoining unit. Keep that
    // bearing visible when it is the only physical link to the frame.
    if(!unit.sharedBearings){
      const links=[...rows.values()].filter(r=>!r.owner&&(!r.frameContext||r.receiver));
      unit.sharedBearings=[];
      if(links.some(r=>r.context)&&!bearingPath(model,panel,links.filter(r=>!r.context))){
        unit.sharedBearings=(bearingPath(model,panel,links)||[]).filter(r=>r.context).map(r=>r.p.id);
      }
    }
    for(const id of unit.sharedBearings)rows.get(id).context=false;
  }
  return [...rows.values()];
}
