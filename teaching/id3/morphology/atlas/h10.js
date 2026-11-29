(function () {
  window.ATLAS[10].hierarchy = {
    scope: "First gallery level above the maisonettes in one 7.50 m coordinated repeat",
    note: "Start on the courtyard access slab. Its separate precast pieces bear on the projecting stems of the apartment double tees. Follow one tee to the longitudinal carriers and then to a column. Inside the apartment, the floor flange and its two stems are cast as one spanning unit.",
    source: "far-lfs-axonometry-precast-elements-19.jpg · precast elements 1.jpg · balcony cantilever 3.jpg · Deutsche BauZeitschrift",
    path: [
      {
        rank: 'T',
        label: "Apartment flanges and courtyard gallery slabs",
        why: "Inside the apartment, the thin flange spans sideways to its two stems. Outside, a separately cast gallery slab bears on the projecting stems. Both surfaces deliver load across the short direction.",
        matches(o) {
          return window.AtlasGeometry.visibleInStage(window.ATLAS[10],o,0) &&
            ['Splayed courtyard access slab','2.5 m double-tee flange'].includes(o.name);
        }
      },
      {
        rank: 'S',
        label: "Longitudinal stems of each double tee",
        why: "Each pair of stems carries the flange and gallery reactions along the long direction of the tee to the street-side and court-side carriers. The flange and stems are cast together.",
        matches(o) {
          const [x,y,z] = o.center;
          return o.name==='TT stem with walking-deck projection' && x>0 && x<7.5 && y<13 && z>5.55 && z<5.65;
        }
      },
      {
        rank: 'PH',
        label: "Longitudinal precast carriers",
        why: "At both ends of the tee span the carriers take reactions along the facade to columns on the 3.75 m rhythm.",
        matches(o) {
          const [x,y,z] = o.center;
          return o.name==='Longitudinal precast carrier' && x>0 && x<7.5 && y<12 && z>5.1 && z<5.25;
        }
      },
      {
        rank: 'PV',
        label: "Precast columns",
        why: "The three column positions on each carrier receive two 3.75 m intervals and transfer their combined load to the support below.",
        matches(o) {
          const [x,y,z] = o.center;
          return o.name==='Precast column on 3.75 m rhythm' && x>=-.01 && x<7.51 && y<12 && z>3.65 && z<3.85;
        }
      }
    ]
  };
})();
