(function () {
  function bay(o,n) {
    if (['program','grid'].includes(o.role)) return false;
    const a=Math.atan2(o.center[1],o.center[0])-Math.PI/44;
    return !o.name.includes('ourtyard ground') && !o.name.includes('Courtyard seating') && !o.name.includes('Courtyard walking') && a>=-.00002 && a<=n*2*Math.PI/44+.00002;
  }
  window.ATLAS[29].sequence = {
    unit: 'm',
    stages: [
      { body: "Two radial timber frames enclose one wedge. The 44 frames place the bearings about 8.18° apart. Compare the short courtyard edge with the longer outside edge. The frame head also sets this section of roof.", select: o => bay(o,1) },
      { body: "Five adjoining wedges make a portion of the workplace. The changing roof section affects how much floor can fit between courtyard and exterior while the angular spacing remains constant.", select: o => bay(o,5) },
      { body: "Ground-level shared facilities and upper workspaces encircle the central court. Rotate the massing to see the annular plan and the difference between high and low sections.", select: o => o.role==='plate' },
      { body: "The north edge rises and the south roof descends. Track one roof sector around the ring and relate its changing slope to daylight, views and the solar roof." }
    ]
  };
})();
