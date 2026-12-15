const article='https://www.iuav.it/sites/default/files/2024-10/VesperNo.5_Moby-Dick_WEB_5_Barozzi-Trinari.pdf#page=8';
function role(p){
 const n=p.name;
 if(/outer glass|inner glass/i.test(n))return ['Glass','One lite of a sealed insulating glazing unit'];
 if(/spacer/i.test(n))return ['Spacer, project composition unresolved','Holds the two glass lites apart around the sealed perimeter'];
 if(/mullion|transom/i.test(n))return ['Reynaers aluminium curtain-wall profile','Receives the glazing edge, separate from each glass unit'];
 if(/exterior aluminium/i.test(n))return ['Aluminium face sheet','Architectural finish bonded to the composite core'];
 if(/rear aluminium/i.test(n))return ['Aluminium back sheet','Closes the composite and balances the face laminate'];
 if(/composite core/i.test(n))return ['Composite core, project grade unpublished','Bonds the aluminium sheets into one transportable panel'];
 if(/rock-wool/i.test(n))return ['Rock wool','Thermal and acoustic layer behind the ventilated face'];
 if(/rivet/i.test(n))return ['Steel','Fixes a sheet edge to its supporting rail'];
 if(/concrete/i.test(n))return ['Reinforced concrete','Primary pier or slab receiving the facade system'];
 if(/angle|flange|rail stem|blade|bracket/i.test(n))return ['Metal subframing, project section unresolved','Illustrates the path from the sheet back to the slab edge'];
}
export default {
 reading(s,i){
  const label=s.unit.family.label;
  if(label==='Stair grating')return [
   'The stair screen follows the slope of the flights and levels out at each landing.',
   'The inclined bars screen the blockwork. Look through the 30 × 20 mm grid from above and below.',
   'The edge bars meet the stair and guard. The support arrangement is illustrative.'
  ][i-3];
  if(label==='Studio window insulating glass unit')return [
   'Two adjacent glass units share a curtain wall profile. Follow its narrow external cover.',
   'A perimeter spacer separates two panes. Look for the secondary frame at opening vents.',
   'The transom transfers the glazing reaction to a mullion. The shoe at the slab is illustrative.'
  ][i-3];
  if(label==='Riveted composite rainscreen sheet')return [
   'The metal sheets leave a 5 mm joint. Rivets on both sides meet the same rail. Closure strips are inferred from the difference between stock length and floor spacing.',
   'The skins bond to the core. Behind the air space sit two layers of rock wool. The model assumes 80 mm per layer.',
   'Follow a rivet through the sheet to the T rail. The bolt, bracket and anchor illustrate a route from the rail to the concrete slab.'
  ][i-3];
 },
 audit:{source:article,findings:'The A1 and D4 drawings each locate six 250 × 600 mm concrete piers around a central core. The two plans have different widths but each retains a solid circulation lobby between separate stair and lift apertures. Four studio floors sit at 0, 4.2, 8.4 and 12.6 m. A recessed service roof interrupts the 19 m parapet level.',limits:'Column locations and core outlines follow the published architectural plans. Slab and core thickness, internal stair riser counts, foundations, reinforcement and the slab-edge cladding brackets remain unverified. A1 and D4 are modeled independently.'},
 families:[
  {label:'Riveted composite rainscreen sheet',material:'Aluminium skins and composite core',unit:/^(A1|D4) · course \d+ \/ sheet \d+$/,coarse:/aluminium field|brite aluminium|finished aluminium/i,members:p=>p.layer==='panel'||p.layer==='finish',role},
  {label:'Studio window insulating glass unit',material:'Glass and perimeter spacer',unit:/^(A1|D4) glazing \d+ \/ lite \d+-\d+$/,coarse:/studio glazing|glazing mullion|glazing transom/i,role}
 ]
};
