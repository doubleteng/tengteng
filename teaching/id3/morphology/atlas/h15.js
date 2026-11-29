(function () {
  window.ATLAS[15].hierarchy = {
    absent: {T:'The honed finish transfers load directly into the precast unit beneath it. The section shows no independently spanning top layer.',S:'The precast unit spans directly to its supporting walls.'},
  scope: "One archive room between the front structural facade and the rear wall",
    note: "Detail 04-BC-01 shows the honed finish floor resting continuously on the precast units. The finish has no independent span. A precast unit carries the load directly to the two bearing walls, with no intervening secondary beam.",
    source: "PLAN.SECTION.gif · Detail.Section.jpg · Elevations.jpg · Stacking Stones_PRECAST.CONC..pdf",
    absent: {
      T: "The honed finish bears continuously on the precast floor. It applies load to the spanning unit and has no independent structural span.",
      S: "The precast unit reaches both bearing walls directly. There is no secondary beam between the unit and a wall."
    },
    path: [
      {
        rank: 'PH',
        label: "Precast sand-cast floor units",
        why: "Each unit carries the finish floor across the shallow room between the two wall lines. The same concrete projects past the front support to form the exposed slab edge.",
        matches(o) {
          const [x,y,z] = o.center;
          return o.name==='Precast sand-cast floor unit' && x>0 && x<11.9 && z>3.05 && z<3.5;
        }
      },
      {
        rank: 'PV',
        label: "Sand-cast facade pieces and rear bearing line",
        why: "The solid facade pieces receive floor loads between openings. The drawn rear support line closes the transverse span. The rough outer faces remain integral to the structural pieces.",
        matches(o) {
          const [x,y,z] = o.center;
          return (o.name.startsWith('Sand-cast WA24') || ['Sand-cast load-bearing concrete wall piece','Representative sand relief on outer face','Rear support wall, analysis segment'].includes(o.name)) && x>=0 && x<11.9 && z>0 && z<3.4;
        }
      }
    ]
  };
})();
