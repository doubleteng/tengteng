(function () {
  function bay(o,n) {
    if (['program','grid'].includes(o.role))return false;
    const [x,y,z]=o.center,lo=-6,hi=lo+4*n;
    if(x<lo-.01||x>hi+.01||y<-.01||y>8.01||z>8.15)return false;
    if(o.name==='CLT workplace floor around atrium'||o.name==='LVL floor beam')return true;
    if(o.role==='core')return n>1;
    if(o.name==='Concrete plinth below atrium diagrid foot'||o.name==='Corbel at floor edge, schematic'||o.name==='Intermediate diagrid shear-key zone')return true;
    if(o.role==='brace'||o.name==='Edge beam at floor plate'||o.name==='Horizontal tie within LVL diagrid'
        ||o.name==='Concrete foundation wall under diagrid'||o.name==='Concrete ground beam under atrium diagrid'||o.name==='Interface between prefabricated diagrid units')
      return o.lo[0]>=lo-.35&&o.hi[0]<=hi+.35;
    return false;
  }
  window.ATLAS[31].sequence = {
    unit: 'm',
    stages: [
      { body: "One workplace strip spans from the outer diagrid to the internal frame along the atrium. Orbit to follow its CLT floor, transverse LVL beams and the diamond exposed on each support line.", select: o => bay(o,1) },
      { body: "Three adjoining floor strips repeat along the atrium. Examine the shared edge beams and diamond interfaces, then trace a transverse floor beam from the outside wall to the inner diagrid.", select: o => bay(o,3) },
      { body: "The public atrium opens inside the three-storey block. Compare the U-shaped floors, the upper workspaces and the lower entrance volume. Which edges overlook the void?", select: o => o.name.includes('around atrium') || o.name.includes('CLT entrance canopy') || o.name.includes('stair') || o.role==='core' || o.name.startsWith('Link bridge') },
      { body: "The completed frame wraps the perimeter and turns along the atrium. At the entrance three intersecting triangular frames extend this geometry towards the visitor." }
    ]
  };
})();
