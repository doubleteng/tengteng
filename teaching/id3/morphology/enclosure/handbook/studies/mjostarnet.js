const source='https://www.moelven.com/contentassets/45063567b84944dab52c6d890dceb38f/wcte2023-mjostarnet.-the-worlds-tallest-timber-building.pdf#page=2';
function role(p){
 const n=p.name;
 if(/gypsum|plasterboard/i.test(n))return ['Gypsum board',/interior/i.test(n)?'Interior fire-protective lining':'Exterior sheathing and weather-protective substrate'];
 if(/wool|insulation/i.test(n))return ['Mineral wool','Thermal infill between timber studs'];
 if(/vapour/i.test(n))return ['Vapour-control membrane','Reduces air leakage and outward vapour transport'];
 if(/flashing|drip|metal sill/i.test(n))return ['Corrosion-resistant metal','Sheds water across the horizontal crane-cassette joint'];
 if(/window frame/i.test(n))return ['Window-frame material unconfirmed','Receives the glazing and transfers its loads to the cassette'];
 if(/glass unit/i.test(n))return ['Insulating glass','Admits daylight through the prefitted frame'];
 if(/facing attachment/i.test(n))return ['Metal fixing, alloy unconfirmed','Secures a board to the batten'];
 if(/cladding board/i.test(n))return ['Fire-retardant-treated, thermally modified pine','Ventilated outer rainscreen'];
 if(/batten/i.test(n))return ['Timber','Supports the outer boards and forms the ventilation cavity'];
 if(/stud|edge rail|window opening|framing/i.test(n))return ['Timber','Frames the transportable wall cassette'];
}
function cassetteSupport(p,units){
  const parent=units.some(u=>u.id.split('/')[0]===p.unit);
  return parent&&(/Framing around factory-fitted window|Continuous cassette edge rail|Timber wall stud|End stud/.test(p.name)||['support','fixing'].includes(p.layer));
}
export default {
 audit:{source,findings:'The 22-column plan uses C1–C5 sections. The model separates B1 perimeter, B2 outer and B3 central transverse beams. Two staircase wells and three lift shafts follow W1–W4 on figure 5. Ten Trä8 decks have an LVL flange, and the seven upper floors use 300 mm concrete. The pergola members have a hollow 90 mm wall and rounded 140 mm corners.',limits:'The C3 transition level, pergola overall member sizes, wind-brace connection levels and precise shaft door openings are unresolved. Each timber level carries its joist webs and lower flanges at the published 600 mm centres. Individual cassette joints and concealed façade fastener sizes are unresolved.'},
 families:[
  {label:'Factory-built four-window wall element',material:'Timber-frame wall cassette',unit:/^RVT-[12](?:$|\/)/,group:id=>id.split('/')[0],coarse:/wall element|boarded pier|boarded sill|boarded head|closing pier/i,role},
  {carrier:cassetteSupport,label:'Individual vertical rainscreen board',material:'Treated Thermowood-D pine',unit:/^RVT-[12]\/board-/,coarse:/vertical cladding board/i,role},
  {carrier:cassetteSupport,label:'Prefitted window',material:'Glazing and window frame',unit:/^RVT-[12]\/window-/,coarse:/window|glaz/i,role}
 ]
};
