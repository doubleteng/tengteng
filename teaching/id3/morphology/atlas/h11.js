(function () {
  window.ATLAS[11].hierarchy = {
    scope: "One upper workplace strip between the street and courtyard",
    note: "The published office plan locates columns and cores. The section reads the floor as one band and does not disclose its internal beam or reinforcement layout. PH therefore describes the floor assembly at the available resolution. The aluminum barcode is carried by the envelope.",
    source: "03_La-Tete_4-Floor-Plan_500.pdf.jpg · 06_La-Tete_Section_1000.pdf.jpg · 11_La-Tete.jpg",
    path: [
      {
        rank: 'PH',
        label: "Office floor at the support grid",
        why: "Occupancy loads enter the office floor. The model highlights the strip bounded by neighboring column axes. Its patch edges are analytical cuts within the floor.",
        matches(o) {
          o=window.ATLAS[11].sheetPart(o);
          const [x,y,z] = o.center;
          return o.name==='Continuous office plate, analysis strip' && x>12 && x<16 && y<6.51 && z>6.4 && z<6.6;
        }
      },
      {
        rank: 'PV',
        label: "Office columns below the strip",
        why: "The column marks locate the vertical supports on this part of the plan. They continue beneath the selected floor. Reactions and stiffness shares would require a structural framing plan.",
        matches(o) {
          o=window.ATLAS[11].sheetPart(o);
          const [x,y,z] = o.center;
          return o.name==='Column position abstracted from office plan' && x>11.98 && x<16.02 && y<6.52 && z>4.7 && z<5.1;
        }
      }
    ]
  };
})();
