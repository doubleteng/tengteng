(function () {
  function bay(o,n) {
    if (['program','grid'].includes(o.role)) return false;
    const [x,worldY,z]=o.center,y=-worldY;
    if (x < -18.02 || x > -18+n*6+.02 || y < -13.6 || y>10.57) return false;
    return o.role==='support' || o.role==='joint' || z>7.5;
  }
  window.ATLAS[28].sequence = {
    unit: 'm',
    stages: [
      { body: "Two DLT slopes and their carriers make one gable. The documented module reaches up to 70 ft by 20 ft. The model studies the fold and its projecting park edge at approximate scale. Trace the clear span along the ridge to its supports.", select: o => bay(o,1) },
      { body: "Three adjoining gables cover a wider reading room. Mark the two internal valleys. Which supports are shared, and which fold lines continue above open floor?", select: o => bay(o,3) },
      { body: "The two occupied levels face the park porch. Observe the interruption in the upper floor and compare the roof of this larger reading volume with the adjoining flat roof.", select: o => o.name.includes('DLT deck') || o.name.includes('DLT half-module') || o.name.includes('Flat DLT roof') || o.name.includes('Upper reading gallery') || o.name==='Ground floor within the stepped enclosure' || o.name==='Main reading-room stair tread' },
      { body: "The repeated folded plate gives the pavilion its park elevation. Compare the whole profile with the upper floor plan to identify rooms that occupy several folds." }
    ]
  };
})();
