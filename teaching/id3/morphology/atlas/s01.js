(() => {
  const select=(o,n)=>/Pi |Structural wall flange|Wall-to-roof|Long wall footing/.test(o.name)&&o.center[0]>(n?1.5:4.5)&&o.center[0]<(n?10.5:7.5);
  window.ATLAS[1].sequence = {unit: "m", stages: [
    {body: "Follow the two ribs and flange of one precast wall from its strip footing to the eaves. Above the bearing, the roof ribs span across the hall to the opposite wall.", select: part => select(part, 0)},
    {body: "Three adjacent strips produce a continuous shallow gable above the machine aisle. Their casting joints run parallel to the short span.", select: part => select(part, 1)},
    {body: "The north stair and lift pierce both elevated office floors beside the entrance. The production hall retains the full height under the same roof."},
    {body: "Thirteen diagrammed strips form the hall. The shallow ridge continues between glazed gables, with three roof openings visible in the long section. High sidewall lights lie between the ribs along the middle of the facade."}
  ]};
})();
