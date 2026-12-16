import {fastener} from './normal-explosion.js';
// The same installed part can be a carrier for a subassembly and a member of its parent panel.
// These lists describe the fabrication boundary of a particular case's unit.
const membership = {
  'Pavilion window lite': () => true,
  'Five-foot curtain-wall module': () => true,
  'Factory curtain-wall cassette': () => true,
  'Three-window transport cassette': () => true,
  'Moulded repository precast unit': () => true,
  'Copper portal lining': () => true,
  'Triple-glazed framed opening': p => /aluminium (jamb|window)|glass lite|spacer/i.test(p.name),
  'Glazed entrance bay': () => true,
  'Replaceable spruce screen member': () => true,
  'Prefabricated limestone super-panel': p => /ramon gray|stainless .*channel|panel cross tube|hanging strut|hanging connector|fixing at rear of stone/i.test(p.name),
  'Expanded-metal screen with folded blades': p => /expanded-metal|vertical blade|rear return|edge flange|side flange/i.test(p.name),
  'Exterior venetian blind': () => true,
  'Punched window glazing unit': p => /glass|glazing|spacer|window jamb|window head/i.test(p.name),
  'Punched copper screen': p => /through-punched|folded sheet return/i.test(p.name),
  'Paired folding shutter assembly': () => true,
  'Factory-built four-window wall element': () => true,
  'Opaque enamelled cassette': p => !/carrier-to-frame|seal rib between carrier and steel|oak-veneered/i.test(p.name),
  'Insulating-glass infill': p => !/carrier-to-frame/i.test(p.name),
  'Polished architectural precast panel': p => /polished architectural|plate at concrete rear face/i.test(p.name),
  'Notched precast enclosure unit': p => /window jamb|window rail|recessed glazing|concrete body|cast panel edge|back of the bracket recess|edge above last clamp|cast-in plate|insert at rear/i.test(p.name),
  'Laminated dichroic glass fin': p => /glass lite|optical film/i.test(p.name),
  'Splayed window surround': p => /splayed GRC window reveal/i.test(p.name),
  'Tensioned ETFE screen panel': () => true,
  'Clerestory light': () => true,
  'Straight folded flashing': p => /folded 8 in|clip at back/i.test(p.name),
  'Corner-return flashing': p => /folded 8 in|corner return|clip at back/i.test(p.name)
};
function bodyMembers(module){
  if(/^(Inclined steel cassette|Flat steel cassette|Screened window bay|Opaque framed wall · cut between studs)$/.test(module.family.label))return module.pieces;
  const include=membership[module.family.label];
  // A unit's explicitly authored parts are already registered in its installed coordinates.
  return include?module.owned.filter(p=>!['primary','secondary'].includes(p.layer)&&include(p)):module.pieces.filter(p=>{
    if(module.family.members)return true;
    if(p.layer==='fixing')return /undercut|cast.in|embedded|blind rivet|factory|rear clasp/i.test(p.name);
    if(p.layer==='support')return /leaf frame|cassette frame|perimeter (frame|channel|extrusion)|edge frame|stiffener|integral|panel frame|factory/i.test(p.name+' '+p.assembly);
    return !/field.applied|site.applied|backer rod|between |at shared|vertical seam between/i.test(p.name);
  });
}

export function panelMembers(module){
  const members=new Set(bodyMembers(module));
  for(const p of module.pieces)if(!p.frame&&fastener(p)&&p.name!=='Carrier-to-frame screw at edge')members.add(p);
  return [...members];
}
