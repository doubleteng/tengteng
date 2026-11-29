(function () {
  function bay(o,n) {
    if (['program','grid'].includes(o.role)) return false;
    const match=o.name.match(/(rib|interval) (\d+)$/);
    if(!match) return false;
    const i=Number(match[2]);
    return i>=12 && i<12+n+(match[1]==='rib'?1:0);
  }
  window.ATLAS[30].sequence = {
    unit: 'm',
    stages: [
      { body: "Two sections of glulam bracket one strip of roof. At hand height, plywood fittings and ledges occupy the same interval. Compare the clear width of the hall with the smaller distance available for a seat.", select: o => bay(o,1) },
      { body: "Follow four intervals from rib 12. Shelves in the first intervals give way to the hollow reading cave between ribs 15 and 16.", select: o => bay(o,4) },
      { body: "Collections and seating form an open hall with denser occupation along its edge. The roof and floor outlines show how the occupied volume turns between its neighbours.", select: o => o.name.includes('Roof over neighbouring') || o.name.includes('Library floor strip') || o.name.startsWith('Mezzanine gallery') },
      { body: "All 27 ribs span a shifting footprint. Trace the changes in hall width and roof height where the building turns and where its entrance faces the square." }
    ]
  };
})();
