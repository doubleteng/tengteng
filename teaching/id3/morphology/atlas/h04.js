(() => {
  const single = o => window.ATLAS[4].sequence.stages[0].select(o);
  window.ATLAS[4].hierarchy={
    scope:'Interior reaction of one apartment floor, with the exterior bearing in view',
    note:'Each hollow-core plank is the spanning floor. Follow its interior bearing to the beam and then the columns. Its outer end bears directly on the facade. The drawings do not identify a separate short-span structural layer above these planks. Interior spacings and concealed seats are schematic.',
    source:'LBBA second-floor plan and sections; PCI Westhaven Park Station profile; plates 11, 16, 905, 906, 1101.',
    path:[
      {rank:'S',label:'Hollow-core floor planks',why:'Each one-way plank spans from the concrete around the facade openings to the interior bearing beam.',matches:o=>single(o)&&o.name.startsWith('Hollow-core')&&Math.abs(o.hi[2]-7.9248)<.01},
      {rank:'PH',label:'Interior precast bearing beam',why:'Plank ends meet the beam along its length. The beam collects these reactions and passes them to columns at both ends.',matches:o=>single(o)&&o.name.startsWith('Interior precast bearing beam')&&Math.abs(o.hi[2]-7.76)<.015},
      {rank:'PV',label:'Interior columns beneath both beam ends',why:'The two columns deliver the beam reactions to the supporting storey and continue toward grade. The exterior panel carries the other plank-end reaction.',matches:o=>single(o)&&o.name.startsWith('Tower / internal support')&&o.hi[2]<7.93}
    ]
  };
})();
