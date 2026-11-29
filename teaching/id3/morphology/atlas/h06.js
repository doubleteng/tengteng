(() => {
  const inBay=o=>window.ATLAS[6].sequence.stages[0].select(o);
  const atGalleryEdges=o=>Math.abs(Math.abs(o.center[1])-3)<.01;
  window.ATLAS[6].hierarchy={
    scope:'Upper gallery double tees at the waterfront side',
    note:'Read one double tee in two directions. Its flange spans the short distance to its stems. The stems carry that load along the gallery to the beams. The sloping roof above follows its own beam lines.',
    source:'Utzon Archives, section AF_002 and gallery plans; construction photograph 35; DTU, Vestergaard, Paustian precast frame and double tees.',
    path:[
      {rank:'T',label:'Upper gallery double-tee flange',why:'Within one precast unit, the plate transfers load across its width to two parallel stems.',matches:o=>inBay(o)&&o.name==='Gallery deck'},
      {rank:'S',label:'Paired stems of the same tee',why:'Turn along the stems to their end bearings. Both ends bear on gallery beams.',matches:o=>inBay(o)&&o.name==='Gallery floor rib'},
      {rank:'PH',label:'Gallery beams between column brackets',why:'The gallery beams receive the stem reactions. Each beam ends at a bracket on the adjoining continuous column.',matches:o=>inBay(o)&&o.name==='Gallery floor beam'&&atGalleryEdges(o)},
      {rank:'PV',label:'Column brackets and continuous shafts',why:'The bracket delivers the gallery beam reaction into the shaft. The triangular head higher up participates in the longitudinal roof frame.',matches:o=>inBay(o)&&atGalleryEdges(o)&&(o.name==='Continuous precast column'||(o.name==='Precast gallery bracket'&&o.center[2]>6))}
    ]
  };
})();
