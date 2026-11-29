(function () {
  function bay(o, n) {
    if (o.role === 'program' || o.role === 'grid') return false;
    const [x,y,z] = o.center;
    const end=7.5*n;
    if(y<-.05 || y>16.5 || x<-.01 || x>end+.01 || z<3.0 || z>5.95)return false;
    if(o.role==='support')return z<5;
    if(o.role==='plate')return x>0&&x<end&&z>5.4;
    return /carrier|Carrier|TT stem/.test(o.name)&&z>5.0;
  }
  window.ATLAS[10].sequence = {
    unit: 'm',
    stages: [
      {body: "One complete 7.50 m repeat reconciles two systems. Two 3.75 m column intervals carry three 2.50 m-wide double tees. Each tee spans the depth of the apartment and projects toward the court.", select: o => bay(o,1)},
      {body: "Three adjacent repeats extend the same carriers. Variations in the rib projections widen or narrow the access gallery. Apartment partitions can use the underlying 1.25 m coordination module without moving the structural columns.", select: o => bay(o,3)},
      {body: "Through-apartments occupy the depth of two parallel bars. Their galleries face one another across the raised shared landscape. Parking and cycle storage occupy the level below.", select: o => o.name.includes('communal landscape')},
      {body: "The repeated precast kit produces different elevations. The more private outer side holds a straight edge while the inner side expands into access galleries. The shared base joins the two apartment buildings."}
    ]
  };
})();
