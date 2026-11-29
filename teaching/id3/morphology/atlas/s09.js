(() => {
  function bay(o, repeated) {
    const left=6.10, right=repeated?13.42:8.54;
    if (o.hi[2]>3.44 || o.center[0]<left-.01 || o.center[0]>right+.01) return false;
    return ['Splayed concrete foot','Foot of the tapered facade post','Footing cut below facade support',
      'Sloping shoulder of concrete footing','Precast floor panel field',
      'Transverse precast beam at lattice node','Sculpted intersection of precast poles and floor beam'].includes(o.name);
  }
  window.ATLAS[9].sequence = {unit:'m',stages:[
    {body:'Two transverse beams span between the long facades. Each pair of end nodes sits on the arms of one large V. Trace those arms to their shared stem and the spread footing shown below grade in the section.',select:o=>bay(o,false)},
    {body:'Three consecutive teaching-floor intervals use four transverse beams. Each facade needs two complete V supports for the four beam ends. The wider spacing of their footings is visible beneath the floor.',select:o=>bay(o,true)},
    {body:'The gallery connects studios and a lecture room. The central stair interrupts the teaching floor.'},
    {body:'The long facades carry inclined precast poles. Their floor-level node positions alternate, the heavier feet collect reactions below, and the folded roof closes the lattice above.'}
  ]};
})();
