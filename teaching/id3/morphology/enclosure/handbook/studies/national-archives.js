import {archiveSection} from '../cases/national-archives.js';
function role(p){
 const n=p.name;
 if(/monolithic precast|return panel beyond/i.test(n))return ['Precast exposed-aggregate concrete','The face, relief and angled return are cast as one unit'];
 if(/anodised trim/i.test(n))return ['Anodised aluminium','Separate coloured fin mounted on a sheltered concrete return'];
 if(/bearing pad/i.test(n))return ['Bearing pad · illustrative','Represents weight transfer at one of two bearing locations'];
 if(/cleat|insert|vertical fixing/i.test(n))return ['Steel restraint · illustrative','Restrains lateral movement at the receiving floor'];
 if(/backer rod/i.test(n))return ['Compressible backing rod · illustrative','Supports and sets the depth of the sealant'];
 if(/seal/i.test(n))return ['Elastomeric joint seal · illustrative','Closes the seam while permitting relative movement'];
 if(/floor edge|ground-plan support/i.test(n))return ['Structural floor or support · schedule unverified','Receives the wall at a level set independently of the precast tiers'];
}
function precastCarrier(p,units){
  return units.some(u=>u.id===p.unit)&&['panel','support','fixing'].includes(p.layer);
}
export default {
 audit:{source:archiveSection,findings:'The rectangular repository floor continues beneath service rooms alongside the compactus storage bays. Its posts follow the published ground plan. Archive Row’s interior section shows two discontinuous elevated galleries and three stair flights in the open spine. Scaled gallery elevations of about 5.2 and 9.8 m differ from the 6 m exterior precast tiers.',limits:'The interior section locates access landings, not a structural edge-beam schedule. Beam sections, end spans, upper columns, the northern office bays, gallery cantilevers, stair openings, strip footings and hardware are illustrative. The model uses 184 full-height units at the drawing pitch. CCAA reports 210 panels. The south pattern and the count of special casts remain unresolved. The east elevation does not identify the concealed anchors.'},
 families:[
  {label:'Moulded repository precast unit',layerGroup:p=>p.layer==='panel'?'single precast casting':null,material:'Sandblasted precast concrete',unit:/^(E-\d+ \/ \d+|South return \/ \d+)$/,coarse:/monolithic precast|precast panel|cast relief|return panel/i,members:p=>p.layer==='panel',role},
  {carrier:precastCarrier,label:'Applied coloured fin',material:'Anodised aluminium',unit:(id,parts)=>parts.some(p=>/anodised trim/i.test(p.name)),coarse:/anodised trim|anodised fin/i,members:p=>p.layer==='finish',role}
 ]
};
