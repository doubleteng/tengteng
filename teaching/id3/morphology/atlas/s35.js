(function () {
  const zipper = (o, end) => {
    if (['program','grid'].includes(o.role))return false;
    const field=o.name.match(/ · field (\d+)$/);
    if(field)return Math.abs(Number(field[1])-4)<=Math.round(end/3.6576-.5);
    // The reactions from a transverse strip must reach both ends of the longitudinal transfer.
    if (/^Steel edge truss|^Steel truss web|^Glulam post beneath steel-truss end$|^Steel-truss end foundation$/.test(o.name))return true;
    if (Math.abs(o.center[1]) > end) return false;
    if (/zipper|strut|rod|convergence|bearing on|garden deck|garden skylight/i.test(o.name)) return true;
    return false;
  };
  window.ATLAS[35].sequence = {unit: "m", stages: [
    {body: "One 12 ft garden strip uses a glulam compression chord, four timber struts and four steel rods. Its four round struts converge at the low node. One side bears on glulam posts. The other loads the bottom chord of a steel transfer truss, shown continuously to its two end posts.", select: o => zipper(o,1.94)},
    {body: "Compare three neighboring strips. The 12 ft spacing stays constant while the taper changes each truss span. Their ends land on the bottom chord of a shared steel edge truss whose web rises above the garden.", select: o => zipper(o,5.59)},
    {body: "The teaching wings flank a tall common room. Above it, the garden occupies the surface of the spanning roof. Read these stacked uses in section.", select: o => o.name==='Roof garden deck strip'},
    {body: "The taper in the campus plan changes the commons width from 54 to 33 ft. Variations in the seven zipper trusses accommodate the narrowing plan alongside more regular teaching bays."}
  ]};
})();
