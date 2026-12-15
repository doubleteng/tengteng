const source='https://digital.architecturalrecord.com/articles/full-metal-jacket';
const jobs=[
 [/Folded metal strip/, 'Folded steel', 'The bend makes a thin sheet stiff. The long outer lip casts a shadow.'],
 [/stiffening clip/, 'Steel', 'The clip holds the back of a strip against a channel.'],
 [/through channel/, 'Steel', 'The narrow web reaches through the insulation to the wall.'],
 [/Channel screw/, 'Steel', 'This screw joins the back of the channel to a vertical wall stud.']
];
function reading(selection,i){
 const m=selection.unit,parts=m.owned,has=pattern=>parts.some(p=>pattern.test(p.name));
 const name=m.family.label;
 if(name==='Warehouse roof')return [
   'At the roof edge, the brick wall extends above the walking surface. This low wall is called a parapet. Look for the opening beside the steel bridge.',
   'The upper board protects a thin waterproof layer. Insulation underneath slows heat loss from the top floor.',
   'Follow the roof down to the timber planks. The floor beams carry their weight to the posts and masonry walls.'
 ][i-3];
 if(name==='Warehouse cornice')return [
   'A cornice is a ledge that projects from the wall. Look where the two metal sections meet.',
   'The top of the ledge carries water out over the wall. The folded front edge helps it drip clear of the brick.',
   'The metal facing wraps around a support at the top of the first floor. The brick wall carries that support.'
 ][i-3];
 if(i===3&&selection.pair.length>1){
   if(has(/Folded metal strip|Roof screen flashing/))return selection.axis===0?
     'Trace one strip to the side of the panel. Its end fits between two strips on the next panel. This overlap lets builders cover different wall widths using the same length of steel.':
     'Follow the rows up to the next panel. The open slots between rows let air and daylight pass through.';
   if(has(/glass/))return 'Find the edge of the glass. Each pane stops at a frame that holds its edge. Look for the next frame beside it.';
 }
 if(i===4){
   if(has(/Trellis clip rail|Roof screen flashing/))return 'Look through the gaps above the terrace. The tilted steel strips provide shade. The separate roof and terrace surfaces below drain the rain.';
   if(has(/End screen rail|Screen rail/))return 'Air passes between these folded strips. Look behind the strips for the upright rails that keep them in place.';
   if(has(/Folded metal strip/))return has(/Exterior glass/)?'The steel stops at a window. Find the two panes of glass and the metal frame. The insulated wall continues around the opening.':
     'Follow a raindrop through a gap between the steel strips. A thin sheet behind them keeps water out. The insulation behind the sheet slows heat loss.';
   if(has(/Terrace metal face/))return 'This part of the wall is solid. Look behind the metal to find the sheet that stops rain and the thicker insulation that slows heat loss.';
   if(has(/Warehouse window/))return 'Trace the edges of the glass to the metal frame. The horizontal bar divides the tall opening into smaller panes.';
   if(has(/glass/))return 'Look for two panes of glass. A narrow strip holds their edges apart. The sealed space between the panes slows heat loss.';
   if(/roof|deck/i.test(name))return 'The thin waterproof layer stops rain. The thicker insulation slows heat loss through the concrete below.';
 }
 if(i===5){
   if(has(/Trellis clip rail|Roof screen flashing/))return 'A clip holds each strip to a rail. The rail rests on a sloping steel member that spans from the terrace to the roof.';
   if(has(/End screen rail|Screen rail/))return 'Follow the back of a strip to its clips. The clips transfer the load to rails on the steel frame.';
   if(has(/Folded metal strip/))return 'Find the small clips on the back of a steel strip. They connect it to a vertical channel. The channel reaches through the insulation to the wall frame.';
   if(has(/Warehouse window/))return 'The window frame fits inside an opening in the brick wall. Follow the masonry down to the stone base.';
   if(has(/glass|Terrace metal face/))return 'The upright bars hold the panel at its edges. Follow one to the horizontal frame at the concrete floor.';
   if(/roof|deck/i.test(name))return 'The layers rest on a concrete slab. Follow the slab back to the walls that carry it.';
 }
}
export default {
 reading,
 audit:{source,findings:'Folded steel, 88 inch stock with adjustable laps. Project drawing A–H shows 8 inch projection and the steel roof trellis.',limits:'See the model schedule for the measured, scaled and illustrative dimensions.'},
 families:[{label:'Folded steel wall panel',material:'Folded sheet steel',across:true,unit:/^end-/,members:p=>['panel','joint'].includes(p.layer),
 role(p){return jobs.find(([test])=>test.test(p.name))?.slice(1);}}]
};
