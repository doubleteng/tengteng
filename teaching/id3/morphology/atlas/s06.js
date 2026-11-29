(() => {
  const select=(o,n)=>{
    const [x,y]=o.center;
    if(Math.abs(x)>(n?9.07:3.07)||y< -6.5||y>3.5||o.role==='program')return false;
    if(o.name==='Gallery floor beam'&&(o.center[2]<6||o.lo[0]<-(n?9.1:3.1)||o.hi[0]>(n?9.1:3.1)))return false;
    if(o.name==='Gallery deck'||o.name==='Gallery floor rib')return o.center[2]>6&&y>=-6&&y<=3;
    return /Continuous precast|Flared precast|Roof beam seat|Long beam|Sloping secondary|Precast gallery bracket|Gallery floor beam/.test(o.name);
  };
  window.ATLAS[6].sequence = {unit: "diagram", stages: [
    {body: "Follow the upper waterfront gallery from its column brackets to the deck. The sloping roof above it has a different span and bearing level.", select: part => select(part, 0)},
    {body: "Three gallery intervals extend beside the tall display space. The upper deck stops short of the central void while the roof continues above it.", select: part => select(part, 1)},
    {body: "Separate stair flights rise through openings on opposite sides of the showroom. One starts a 3 m grid interval farther from the harbour. The tall centre and the perimeter colonnade connect visually across those gallery edges."},
    {body: "The short and long roof slopes meet a raised longitudinal rooflight between axes D and E. Its position is visible in the cross-section and both gable elevations."}
  ]};
})();
