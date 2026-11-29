(function () {
  function bay(o,n) {
    const [x,y,z]=o.center;
    if (o.name.includes('specimen') || ['program','grid','core'].includes(o.role) || x< -9.164 || x> -9.144+3.048*n+.02 || y> -1.50 || y< -11.31) return false;
    if(o.role==='support')return Math.abs(z-9.75)<.06;
    return z>11 && z<11.8 && !o.name.includes('campus');
  }
  window.ATLAS[34].sequence = {
    unit: 'm',
    stages: [
      { body: "A classroom strip measures 10 × 32 ft. Two glulam beams span across the room. CLT spans the short direction between them. The selected column segments show the bearings at one occupied level.", select: o => bay(o,1) },
      { body: "Five adjoining strips make roughly 50 ft of classroom or laboratory frontage. Repeating the short panel span lets room partitions shift along the corridor without moving the column lines.", select: o => bay(o,5) },
      { body: "Teaching rooms flank a central service corridor. Their occupied volumes repeat on multiple storeys. Compare the typical floor with the opening of the collaborative forum.", select: o => o.name.includes('CLT floor or roof') || o.name.includes('campus terrace') || o.name.includes('Forum seating stair') || o.name.includes('Teaching-wing stair') || o.name.includes('Projecting CLT roof') },
      { body: "The regular block meets a stepped campus site and the forum opens across levels. Compare the two ends in longitudinal view and identify where the lowest level reaches grade." }
    ]
  };
})();
