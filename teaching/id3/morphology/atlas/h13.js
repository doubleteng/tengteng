(function(){
  window.ATLAS[13].hierarchy={
    scope:'Typical office floor at +7.20 m above the partial mezzanine',
    note:'Section B-B establishes the slab and column positions. Independent beams, reinforcement and a tertiary spanning system require more detailed structural drawings. The fins shade the perimeter.',
    source:'Ground floor plan, axes A–G / 1–6 · section B-B · third floor plan',
    path:[
      {rank:'PH',label:'Office floor',why:'Gravity loads pass through the concrete floor into the receiving columns.',matches:o=>o.name==='Floor bay at operating building'&&o.center[0]>18.72&&o.center[0]<28.08&&o.center[1]<5.92&&Math.abs(o.center[2]-7.2)<.03},
      {rank:'PV',label:'Interior frame columns',why:'The four adjacent supports follow the documented grid. Some continue past double-height spaces in the level below.',matches:o=>o.name==='Operating-building column'&&o.center[0]>18.7&&o.center[0]<28.11&&o.center[1]<5.95&&Math.abs(o.center[2]-5.4)<.03}
    ]
  };
})();
