const source='https://www.espazium.ch/de/aktuelles/schirm-und-skelett';
function role(p){
 const n=p.name;
 if(/seal rib|glazing channel body/i.test(n))return ['Neoprene','Gaskets seal the glazing or carrier against the steel opening'];
 if(/lock strip/i.test(n))return ['Nylon','Locks the glazing gasket around the pane'];
 if(/glass lite/i.test(n))return ['6 mm glass','Bounds the 12 mm insulating air space'];
 if(/spacer/i.test(n))return ['Metal perimeter spacer','Separates the two glass plies'];
 if(/carrier/i.test(n)&&!/screw/i.test(n))return ['Folded sheet metal','Receives the infill and connects it to the modular structure'];
 if(/pan-to-carrier|carrier-to-frame/i.test(n))return ['Metal screw, exact alloy unconfirmed',/pan-to/i.test(n)?'Fastens the factory-made pan to its carrier':'Fastens the carrier to the main steel opening'];
 if(/enamel/i.test(n))return ['Enamelled steel','Weather-facing skin with returned edges'];
 if(/acoustic/i.test(n))return ['Rigid backing board, composition unresolved','Damps vibration of the thin steel pan'];
 if(/bituminous/i.test(n))return ['Bituminous primer','Coating to the inner face of the pan'];
 if(/insulating core/i.test(n))return ['Insulating material, composition unconfirmed','Fills the opaque pan cavity'];
 if(/veneered/i.test(n))return ['Oak-veneered particleboard','Site-applied interior finish'];
 if(/vapour/i.test(n))return ['Polyethylene','Interior vapour-control layer'];
}
export default {
 audit:{source,findings:'The roof has two 12 m folded-steel saddles and a separate 2.3 m link. Upright blades stiffen the 5–6 mm sheets. Three round steel posts and six hollow steel wall piers support the roof above an independent cube frame. Reinforced concrete forms the basement and the two-flight external ramp. Steel cassette decks frame the upper gallery and roof terrace around the stair.',limits:'The basement depth, internal studio void extent, exact ramp slopes, roof stiffener pattern and secondary module members are reconstructed proportionally. The support count and roof span are documented. The locations and orientations of the three link piers, footing dimensions, braced bays, node blocks, bolts, bearing angles, opening borders, return-wall infills and concealed seats are illustrative. The original gasket detail is shown. Later glazing repairs vary by façade.'},
 families:[
  {label:'Opaque enamelled cassette',material:'Enamelled steel and insulated core',unit:/^enamel-/,coarse:/enamel|opaque/i,role},
  {label:'Insulating-glass infill',material:'6–12–6 insulating glass',unit:/^glass-/,coarse:/glazed infill|glazing/i,role}
 ]
};
