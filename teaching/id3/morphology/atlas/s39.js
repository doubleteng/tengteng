(function () {
  const farmBay = (o, stop) => {
    if(['program','grid'].includes(o.role))return false;
    // The repeated cut crosses the watering fixture. Keep its basin and both
    // pedestals together, including the pier outside the last roof field.
    if(/trough/i.test(o.name))return stop>=29;
    const station=([x,y])=>o.center[1]<=0?x:5+(x-5)*Math.cos(Math.PI/12)+y*Math.sin(Math.PI/12);
    const positions=o.pts.map(station);
    return Math.min(...positions)>12.55 && Math.max(...positions)<stop+.45;
  };
  window.ATLAS[39].sequence = {unit: "m", stages: [
    {body: "A stable bay sets the prefabricated timber supports on concrete seats. The inclined members carry the high roof edge while the low fittings and divisions serve the horse at ground level.", select: o => farmBay(o,17)},
    {body: "The bent roof carries successive pens into the first bay of the tack room. Its partitions change while the longitudinal roof members continue across them. The water trough extends past the cropped stalls to its second pedestal. Pairs of inclined posts carry the straight handling-side roof. Compare this line with the rotating stall roof at building scale.", select: o => farmBay(o,29)},
    {body: "Two transverse openings separate staff rooms, storage and the stable wing. A room for saddles interrupts the row of stalls. Look for the continuous roof above the breaks in the occupied volumes.", select: o => o.name==='Independent roof slope'},
    {body: "The west half turns 15° at the stable while the opposite half follows the access path. The growing roof opening admits sun while the path-side canopy preserves a shaded work area."}
  ]};
})();
