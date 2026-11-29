(function () {
  function bay(o, n) {
    if (o.role === 'program' || o.role === 'grid') return false;
    const [x,y,z] = o.center;
    const lower = n===1 ? 38.97 : 21.6;
    if (y<lower || y>47.74 || x>23.25 || x<-.05 || z>6.77) return false;
    if (o.role==='plate') return o.name==='Gallery floor tributary strip' && x<23.25;
    if (o.role==='core') return true;
    if (o.name==='Prestressed gallery floor beam') return x<25.9 && z>5.9;
    if (o.name.includes('ring beam')) return x<.5 && z>5.9;
    return x<.5 && ['support','joint'].includes(o.role);
  }
  window.ATLAS[8].sequence = {
    unit: 'm',
    stages: [
      {body: "One exhibition strip spans from an interior support wall to the perimeter ring. The precast floor beams share their outer reaction between adjacent column positions. The museum’s 52 m inner square is documented. Beam spacing and the displayed strip width are diagrammatic.", select: o => bay(o,1)},
      {body: "Follow adjoining strips down the west side. Their regular beams extend the gallery while the perimeter changes from straight to inclined and forked columns. The common ring receives all three.", select: o => bay(o,3)},
      {body: "The occupied halls fill the inner square. The landward office wing closes two sides, while the two suspended public walks rise outside the gallery. The framed model retains ramp strips as an outline around the occupied rooms.", select: o => o.name==='Peripheral ramp deck strip'},
      {body: "The west and south screens rise independently outside the museum, then turn over the terrace. Their 6 × 3 m panel family belongs to the sunscreen system. The ramp, screen and gallery floors meet three different support conditions."}
    ]
  };
})();
