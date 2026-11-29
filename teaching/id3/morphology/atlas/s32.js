(function () {
  function bay(o,n) {
    const x=o.center[0]/1.51;
    const start=-15.48,end=n===1?-5.04:5.4;
    if(o.role==='support'||o.role==='joint'){
      if(!/carrying roof 2 · line [12]$/.test(o.name))return false;
      return x>=start-.65&&x<=end+.65;
    }
    if(o.name==='Planted roof plane 2'||(/ · roof 2$/.test(o.name)&&
        /^(Upper timber framing|Longitudinal glulam girder|Overlapping transverse)/.test(o.name)))
      return x>=start-.001&&x<=end+.001;
    return false;
  }
  window.ATLAS[32].sequence = {
    unit: 'm',
    stages: [
      { body: "Two pairs of splayed timber supports enclose one segment of a roof strip. Primary and transverse members stack above the column heads. Select a leg, then identify the girder that receives its support.", select: o => bay(o,1) },
      { body: "The next segment extends the same roof strip to another cluster. These repeated supports let a reading room continue across bay lines. Along the side, a cluster can carry a differently pitched roof.", select: o => bay(o,2) },
      { body: "The reading and program rooms share a single accessible floor. Look along the four planted roof planes to find the clerestory openings above that continuous public volume.", select: o => o.name.startsWith('Planted roof plane') || o.name.includes('Single public floor') || o.name.startsWith('Interior partition to') },
      { body: "The four roof strips fan across the irregular footprint. Their alternating slopes open the clerestories and let adjoining roofs be seen from inside the library." }
    ]
  };
})();
