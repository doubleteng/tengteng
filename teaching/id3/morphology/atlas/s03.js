(() => {
  const studyFamilies = new Set([
    'Stepped south party wall', 'South party-wall return', 'South wall bearing seat, schematic',
    'Precast facade column / analytical floor interval', 'Column corbel beneath edge beam',
    'Facade edge beam', 'Edge beam / notched end', 'Elastomer bearing, nominal location',
    'Double-tee stem', 'Double-tee end above bearing', 'Shared double-tee flange',
    'Cast-in-place concrete topping', 'Nonstandard south-edge infill', 'South-edge topping infill'
  ]);
  function southEndStudy(part, lastColumn) {
    return studyFamilies.has(part.name) && part.center[0] <= lastColumn + .01 &&
      part.hi[2] <= 3.18 + .161;
  }
  window.ATLAS[3].sequence = {unit: "m", stages: [
    {body: "One 2.20 m double tee spans between the glazed facades at the first elevated floor. At its south edge, an infill follows the offset in the shear wall. Find the two stems, their facade beams and the wall beside the floor.", select: part => southEndStudy(part, -4.4)},
    {body: "Three neighboring double tees share the stepped wall at the south boundary of this strip. The concrete topping continues across the two internal floor joints. Follow a facade beam to the next column.", select: part => southEndStudy(part, 0)},
    {body: "Six levels share two long bearing lines. The north stair, lift and open loggias occupy their own narrow end strip."},
    {body: "Trace the south shear wall from grade to the roof. Rotate to the opposite end to find the second bracing system around the north stair. The loggias remain open on either side of the circulation strip."}
  ]};
})();
