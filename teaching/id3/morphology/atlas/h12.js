(function () {
  window.ATLAS[12].hierarchy = {
    scope: "Studio wing floor at the opposing structural walls",
    note: "The hollow-core plank carries the floor load directly to a poured perimeter beam at each end. That beam spans the glazed openings between load-bearing wall panels. At the roof the cast topping and planks act together as a diaphragm. The topping belongs to the plank assembly for this gravity study.",
    source: "SHA_Level_2_Floor_Plan.jpg · detail 2.jpg · construction 3.jpg · Guy Nordenson and Associates, Glassell School of Art",
    path: [
      {
        rank: 'S',
        label: "Precast hollow-core planks",
        why: "The floor planks span across the studio and bear on a perimeter beam at each end. Their parallel hollow cores run with the span.",
        matches(o) {
          if(!window.AtlasGeometry.visibleInStage(window.ATLAS[12],o,0))return false;
          o=window.ATLAS[12].sheetPart(o);
          const [x,y,z] = o.center;
          return o.name==='Precast hollow-core floor plank' && x>16 && x<20 && z>3.6 && z<4.1;
        }
      },
      {
        rank: 'PH',
        label: "Cast-in-place perimeter beams",
        why: "These continuous collectors receive plank ends across glazed openings and convey those reactions to the solid perimeter wall panels.",
        matches(o) {
          if(!window.AtlasGeometry.visibleInStage(window.ATLAS[12],o,0))return false;
          o=window.ATLAS[12].sheetPart(o);
          const [x,y,z] = o.center;
          return o.name==='Continuous cast-in-place perimeter beam, analysis strip' && x>16 && x<20 && z>3.6 && z<4.1;
        }
      },
      {
        rank: 'PV',
        label: "Structural precast wall panels",
        why: "The selected concrete panels carry the perimeter beam reactions downward on opposite sides of the studio. Their returns are portions of the same panels.",
        matches(o) {
          if(!window.AtlasGeometry.visibleInStage(window.ATLAS[12],o,0))return false;
          o=window.ATLAS[12].sheetPart(o);
          const [x,y,z] = o.center;
          return ['Load-bearing precast wall panel','Exposed return of wall panel'].includes(o.name) && x>16 && x<20;
        }
      }
    ]
  };
})();
