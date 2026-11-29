(() => {
  const floor = 3.18;
  const insideBay = part => part.center[0] < -4.39 && part.lo[2] < floor + .161 && part.hi[2] <= floor + .161;
  const atFloor = part => insideBay(part) && part.lo[2] > floor - .7;
  window.ATLAS[3].hierarchy = {
    scope: "One south-end double tee on the first elevated floor",
    note: "Two stems and the common flange form a single precast unit. A short infill closes the offset beside the south wall.",
    source: "FAR exploded structure, ground plan and TT section.",
    path: [
      {rank: "T", label: "Double-tee flange and structural topping", why: "The floor surface spans the short direction to the two stems. The flange and the stems are cast together.", matches: part => atFloor(part) && ['Shared double-tee flange','Cast-in-place concrete topping'].includes(part.name)},
      {rank: "S", label: "Longitudinal double-tee stems", why: "Both stems carry reactions from the common flange across the atelier to the facade beams.", matches: part => atFloor(part) && ['Double-tee stem','Double-tee end above bearing'].includes(part.name)},
      {rank: "PH", label: "Facade edge beams", why: "A beam on each facade collects the reactions at the ends of the two stems.", matches: part => atFloor(part) && ['Facade edge beam','Edge beam / notched end','Elastomer bearing, nominal location'].includes(part.name)},
      {rank: "PV", label: "Facade columns and south end wall", why: "The short end beam bears at the south wall and the adjacent column line. The wall bearings are schematic.", matches: part => insideBay(part) && ['Column corbel beneath edge beam','Precast facade column / analytical floor interval','Stepped south party wall','South wall bearing seat, schematic'].includes(part.name)}
    ]
  };
})();
