// The same installed part can be a carrier for a subassembly and a member of its parent panel.
// These lists describe the fabrication boundary of a particular case's unit.
const membership = {
  'Five-foot curtain-wall module': () => true,
  'Factory curtain-wall cassette': () => true,
  'Three-window transport cassette': p => !/sun visor|multiplex/i.test(p.name),
  'Triple-glazed framed opening': p => /aluminium (jamb|window)|glass lite|spacer/i.test(p.name),
  'Glazed entrance bay': () => true,
  'Replaceable spruce screen member': () => true,
  'Screened window bay': () => true,
  'Prefabricated limestone super-panel': p => /ramon gray|hanging strut|hanging connector|fixing at rear of stone/i.test(p.name),
  'Expanded-metal screen with folded blades': p => /expanded-metal|vertical blade|rear return|edge flange|side flange/i.test(p.name),
  'Exterior venetian blind': () => true,
  'Punched window glazing unit': p => /glass|glazing|spacer|window jamb|window head/i.test(p.name),
  'Punched copper screen': p => /through-punched|folded sheet return/i.test(p.name),
  'Paired folding shutter assembly': () => true,
  'Factory-built four-window wall element': () => true,
  'Opaque enamelled cassette': p => !/carrier-to-frame|seal rib between carrier and steel|oak-veneered/i.test(p.name),
  'Insulating-glass infill': p => !/carrier-to-frame/i.test(p.name),
  'Polished architectural precast panel': p => /polished architectural|plate at concrete rear face/i.test(p.name),
  'Notched precast enclosure unit': p => /concrete body|cast panel edge|back of the bracket recess|edge above last clamp|cast-in plate|insert at rear/i.test(p.name),
  'Laminated dichroic glass fin': p => /glass lite|optical film/i.test(p.name),
  'Splayed window surround': p => /splayed GRC window reveal/i.test(p.name),
  'Tensioned ETFE screen panel': () => true,
  'Clerestory light': () => true,
  'Straight folded flashing': p => /folded 8 in|clip at back/i.test(p.name),
  'Corner-return flashing': p => /folded 8 in|corner return|clip at back/i.test(p.name)
};
export function panelMembers(module){
  const include=membership[module.family.label];
  // A unit's explicitly authored parts are already registered in its installed coordinates.
  return include?module.owned.filter(p=>!['primary','secondary'].includes(p.layer)&&include(p)):module.pieces.filter(p=>{
    if(module.family.members)return true;
    if(p.layer==='fixing')return /undercut|cast.in|embedded|blind rivet|factory|rear clasp/i.test(p.name);
    if(p.layer==='support')return /leaf frame|cassette frame|perimeter (frame|channel|extrusion)|edge frame|stiffener|integral|panel frame|factory/i.test(p.name+' '+p.assembly);
    return !/field.applied|site.applied|backer rod|between |at shared|vertical seam between/i.test(p.name);
  });
}

const integrated=[
  [/Door stile|Door (?:head|bottom) rail/i,'door leaf frame'],
  [/Pewter finish outside face|Fold at (side|head) of sheet/,'stainless facing'],
  [/Exterior coated steel face|Folded steel face return/,'steel facing'],
  [/Folded 8 in projecting sheet|Corner return leg/,'projecting flashing'],
  [/40 mm travertine facing plate|Travertine edge beside unfilled reveal/,'stone plate'],
  [/Perforated folded aluminium|Folded sheet (jamb|head)/,'folded shutter sheet'],
  [/Through-punched copper|Folded sheet return at shared vertical grid/,'folded copper sheet'],
  [/SHS broad wall|SHS side wall/,'welded leaf frame'],
  [/Enamelled pan|Returned edge of enamel pan/,'enamelled pan'],
  [/Carrier outer flange|Carrier folded edge/,'carrier profile'],
  [/Jamb chamber side|Jamb chamber back or face|Jamb extrusion face/,'hollow jamb'],
  [/Exterior facing|Side return|End return|Illustrative concealed fixing flange/,'folded facing'],
  [/C.03 GRC roof-edge cap|Downturned outer coping lip/,'cast coping'],
  [/Horizontal edge spacer|Vertical edge spacer|edge spacer|peripheral spacer|IGU head or sill spacer/i,'edge spacer'],
  [/head cover · /i,'folded blind cover']
];
function componentType(row){
 const n=row.p.name;
 if(/screw|rivet|bolt|washer|dowel|fixing head|pin\b|hinge barrel|\bpivot|guide shoe|adjustment/i.test(n))return 'hardware';
 if(/spacer|seal|gasket|lock strip/i.test(n))return 'seal';
 if(/rebate|receiver|jamb|transom|stile|sill|frame|chamber|carrier|SHS |stud|batten|board support|edge rail|perimeter extrusion|hanger|clasp|bracket|attachment tab|clip at back/i.test(n))return 'frame';
 return 'infill';
}
// Recover the actual facing direction of a folded shutter or inclined cassette
// from its installed outer sheet. Rotated units have their own working plane.
export function panelAxes(selection){
 const unit=selection.unit,z=selection.model.zone;
 if(unit.axes)return unit.axes;
 let along=[...z.along],outward=[...z.outward];
 const face=unit.pieces.find(p=>/perforated folded aluminium|weathering-steel face and integral side returns/i.test(p.name));
 if(face&&/shutter leaf|steel cassette/i.test(selection.family.label)){
   const solid=selection.model.geometry.batches.get(face.key).pos,bins=new Map();
   for(let i=face.start;i<face.end;i+=9){
     const [ax,ay,az,bx,by,bz,cx,cy,cz]=solid.slice(i,i+9);
     const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay),nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
     const area=Math.hypot(nx,nz);if(area<1e-12)continue;
     const x=nx/area,y=nz/area;if(x*outward[0]+y*outward[1]<.1)continue;
     const k=Math.round(x*100)+','+Math.round(y*100);
     const bin=bins.get(k)||{normal:[x,y],area:0};bin.area+=area;bins.set(k,bin);
   }
   const best=[...bins.values()].sort((a,b)=>b.area-a.area)[0];
   if(best){
     outward=best.normal;along=[outward[1],-outward[0]];
     if(along[0]*z.along[0]+along[1]*z.along[1]<0)along=along.map(v=>-v);
   }
 }
 return unit.axes={along,outward};
}
export function explodePanel(rows,selection){
 const {along,outward}=panelAxes(selection);
 const toWorld=([u,v,d])=>[along[0]*u+outward[0]*d,v,along[1]*u+outward[1]*d];
 const box=selection.unit.bounds,width=box.hi[0]-box.lo[0],height=box.hi[1]-box.lo[1];
 const space=Math.max(.18,Math.min(2.8,Math.min(width,height)*.8));
 const mid=(b,i)=>(b.lo[i]+b.hi[i])*.5;
 const bins=new Map();
 for(const row of rows){
   const p=row.p,role=componentType(row),d=mid(row.localBox,2);
   const same=selection.family.layerGroup?.(p,row.info)??integrated.find(([pattern])=>pattern.test(p.name))?.[1];
   // Repeated joints within a sheet move with their parent. Each depth of a sealed IGU
   // has its own spacer ring. The four walls of a tube travel as one extrusion.
   let key=same||p.name.replace(/ · .*/, '');
   if(role==='seal'||!same&&role==='infill')key+='@'+Math.round(d/.003);
   if(role==='frame'&&!same)key+='@'+Math.round(d/.025);
   row.componentRole=role;
   let bin=bins.get(key);if(!bin){bin={rows:[],depth:0,role};bins.set(key,bin);}
   bin.rows.push(row);bin.depth+=d;
 }
 if(bins.size===1)return;
 const ordered=[...bins.values()].map(b=>({...b,depth:b.depth/b.rows.length})).sort((a,b)=>a.depth-b.depth);
 // Preserve depth order through the entire slider travel. This lets the panel close
 // without one face passing through an intervening core, spacer or liner.
 const lanes=[];
 for(const b of ordered){
   const last=lanes.at(-1);
   if(last&&Math.abs(b.depth-last.depth)<.0015)last.bins.push(b);
   else lanes.push({depth:b.depth,bins:[b]});
 }
 for(const [i,lane] of lanes.entries())for(const bin of lane.bins)for(const row of bin.rows){
   const b=row.localBox,n=row.p.name;
   const d=lanes.length>1?space*(i/(lanes.length-1)-.5):0;
   let u=0,v=0;
   const dx=mid(b,0)-mid(box,0),dy=mid(b,1)-mid(box,1);
   const slideProfiles=selection.family.label!=='Three-window transport cassette'&&!/^Door (stile|head rail|bottom rail)/i.test(n);
   if(slideProfiles&&bin.role==='frame'&&/jamb|stile|perimeter extrusion|chamber/.test(n.toLowerCase())&&!/horizontal/.test(n.toLowerCase()))u=Math.sign(dx)*space*.22;
   else if(slideProfiles&&bin.role==='frame'&&/transom|unit head|unit sill|head or sill|horizontal perimeter/i.test(n))v=Math.sign(dy)*space*.22;
   else if(bin.role==='hardware'&&/pivot|hinge barrel/i.test(n))v=Math.sign(dy||1)*space*.13;
   row.delta=toWorld([u,v,d]);
 }
}
