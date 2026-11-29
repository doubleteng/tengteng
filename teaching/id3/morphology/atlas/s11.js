(function () {
  function bay(o, n) {
    o=window.ATLAS[11].sheetPart(o);
    if (o.role === 'program' || o.role === 'grid') return false;
    const [x,y,z] = o.center;
    const left=12,right=left+4*n;
    if(x<left-.02||x>right+.02||y<-.01||y>6.52||z<3.22||z>6.58)return false;
    if(o.role==='support')return z>4&&z<5;
    if(o.role==='plate')return o.name==='Continuous office plate, analysis strip'&&x<right&&z>6;
    return o.name==='Inner slab edge at courtyard'&&x<right&&z>6;
  }
  window.ATLAS[11].sequence = {
    unit: 'm',
    stages: [
      {body: "Use one workplace strip between the street and the courtyard as a bay. Column positions and floor edges come from the fourth-floor plan. The displayed member sizes and support spacing are schematic. The facade stripes do not measure the span.", select: o => bay(o,1)},
      {body: "Add four adjoining strips. The frame now permits larger shared offices, enclosed rooms or a mix within the same run of supports. Projecting rooms on the inner side occupy part of the courtyard airspace.", select: o => bay(o,5)},
      {body: "The office wings and their connections enclose a courtyard open to the sky. The stepped upper floors give the perimeter a changing height. The courtyard remains legible as unoccupied space within the four-wing plan.", select: o => false},
      {body: "The end wings close the circuit. The upper levels recede, and a horizontally shifted pattern of white aluminum panels masks the coarser floor grid on the street side."}
    ]
  };
})();
