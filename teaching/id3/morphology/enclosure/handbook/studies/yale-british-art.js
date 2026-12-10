const source='https://www.usmodernist.org/C/C-1977-07.pdf#page=57';
function role(p){
 const n=p.name;
 if(/pewter finish|fold at/i.test(n))return ['12-gauge stainless steel','The folded sheet forms the weathering face. Its integral returns stiffen the edge.'];
 if(/rigid insulation/i.test(n))return ['Rigid thermal insulation, original assembly','Limits heat flow through the opaque panel.'];
 if(/marine plywood/i.test(n))return ['Marine plywood','Provides the backing panel for the bonded galvanized sheet.'];
 if(/galvanized facing/i.test(n))return ['26-gauge galvanized steel','Forms a continuous facing laminated to the plywood.'];
 if(/glass lite/i.test(n))return ['Insulating glass, 1 in assembly','Encloses the gallery opening and admits daylight.'];
 if(/glazing surround/i.test(n))return ['16-gauge stainless steel','The formed metal retains the edge of the insulating glass unit.'];
 if(/mastic|compressible filler/i.test(n))return ['Compressible joint filler','Closes the joint at the return while allowing movement.'];
 if(/tee flange|tee web/i.test(n))return ['Rolled structural steel tee','Receives the lower return and bears against the continuous sill connection.'];
 if(/angle|channel/i.test(n))return ['Structural steel','Forms the continuous support at the drawn concrete head or sill.'];
}
export default {audit:{source,findings:'The entrance court rises four floors from grade. The library court starts on the second floor above the raked lecture hall. The model restores that court floor, the circular stair opening, the landing between two service wells, and the curb and cross-frame below each four-dome group.',limits:'The complete library mezzanine outlines, all internal service penetrations, exact member sizes, roof-curb profile and foundations are unresolved. The 224 domes represent the original acrylic installation; their modeled 4 mm wall is indicative.'},families:[
 {label:'Folded stainless-steel opaque sheet',material:'Pewter-finish stainless steel over original insulated backing',unit:/spandrel$|\/ sheet \d+$/,coarse:/opaque stainless|stainless sheet|spandrel/i,role},
 {label:'Chapel Street gallery window',material:'One-inch insulating glass in folded stainless steel',unit:/ window$/,coarse:/insulating glass|glazing surround|gallery opening/i,role}
]};
