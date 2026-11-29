(function () {
  function bay(o, n) {
    o=window.ATLAS[12].sheetPart(o);
    if (o.role === 'program' || o.role === 'grid') return false;
    const [x,y,z] = o.center;
    const a=16,b=a+4*n;
    if(x<a-.05||x>b+.05||y<-.27||y>10.27)return false;
    if(o.role==='support')return x>a&&x<b&&z>=0&&z<=4.1;
    if(z<3.6||z>4.2)return false;
    if(o.name==='Continuous cast-in-place perimeter beam, analysis strip'||o.name==='Precast hollow-core floor plank')return x>a&&x<b;
    return o.name==='One-way plank span indication'&&x>=a&&x<b;
  }
  window.ATLAS[12].sequence = {
    unit: 'm',
    stages: [
      {body: "Start with two opposing precast wall panels, the perimeter beams and the hollow-core floor planks spanning between them. Full-height window openings interrupt the supporting walls. The cast edge beam carries plank reactions past an opening.", select: o => bay(o,1)},
      {body: "Repeat three wall intervals along the wing. The planks keep their span direction while panel silhouettes change with the roof. This produces a run of studio space bounded by load-bearing concrete and full-height glazing.", select: o => bay(o,3)},
      {body: "The tall forum occupies the elbow. Studios and classrooms stack in the return wing. Under the sloping roof each successive part of the long wing has less height available for another occupied floor.", select: o => o.name==='Precast roof strips below roof landscape'},
      {body: "The inclined roof becomes a public stair and garden. At the elbow, steel stairs cross the open forum. The roof extends a continuous public path while regular studio floors terminate as their available height decreases."}
    ]
  };
})();
