(function () {
  function bay(o,n) {
    const [x,y]=o.center;
    if (['program','grid'].includes(o.role) || (o.name.startsWith('Reinforced concrete') || o.name.startsWith('Court striping')) || x<-.835 || x>-.825+1.65*n+.01) return false;
    if(n===1 && (y< -15.05 || y>15.05))return false;
    return true;
  }
  window.ATLAS[33].sequence = {
    unit: 'm',
    stages: [
      { body: "Two of the 40 spruce glulam frames define one strip of the court. The panel spans 1.65 m between frames while each main beam spans 28.80 m clear between column faces. Identify both directions.", select: o => bay(o,1) },
      { body: "Seven adjoining strips begin to give the gymnasium length. Turn across the hall to see how the same 1.65 m interval also serves a low annex and a two-storey side wing.", select: o => bay(o,7) },
      { body: "The continuous high court lies between lower volumes. Compare the uninterrupted sports space with the two stacked levels of changing, fitness and support accommodation.", select: o => o.role==='plate' && !o.name.startsWith('Court striping') },
      { body: "Forty frame lines give the long interior its close-set rhythm. An end view reveals three roof heights while a longitudinal view shows the regular repeat throughout." }
    ]
  };
})();
