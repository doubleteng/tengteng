(function () {
  function bay(o,n){
    const [x,y,z]=o.center,left=18.72,end=left+9.36*n;
    if(n>1&&o.name==='Inclined concrete solar fin')return o.lo[0]>=left-.14&&o.hi[0]<=end+1.15&&y<0;
    if(n>1&&o.name==='Fin-to-edge interface, anchor unspecified')return x>=left-.03&&x<=end+.03&&y<0&&Math.abs(z-7.2)<.04;
    if(x<left-.03||x>end+.03||y<-.03||y>5.95)return false;
    if(o.name==='Floor bay at operating building')return x<end&&y<5.92&&Math.abs(z-7.2)<.04;
    return o.name==='Operating-building column'&&Math.abs(z-5.4)<.03;
  }
  window.ATLAS[13].sequence = {unit: "m", stages: [
    {body: "Read one 9.36 × 5.92 m office-floor interval at +7.20 m. The floor plan fixes the axes. The slab and its four support positions represent the documented gravity system.", select: o => bay(o,1)},
    {body: "Three office intervals extend above the ground-floor reception and cafeteria. The +3.60 m mezzanine fills only selected bays. The concrete fins use a separate, narrower spacing.", select: o => bay(o,3)},
    {body: "The cafeteria and reception rise through the unoccupied parts of the mezzanine. Offices fill the wider upper floor, and the roof pavilion leaves a terrace around it.", select: o => false},
    {body: "One outer bay steps down, with a second line of fins behind its terrace. The front opening marks the entrance. Compare the facade rhythm with the fixed six-by-five structural grid."}
  ]};
})();
