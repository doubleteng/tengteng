(function () {
  function bay(o, n) {
    if (o.role === 'program' || o.role === 'grid') return false;
    const [x,y,z] = o.center;
    const right=n===1?11.9:32.95;
    if(x< -1.31||x>right+.07)return false;
    if(/Building base|Strip footing|Stem between/.test(o.name))return x<right;
    if(n===3&&/Stair within|Quarter-turn landing/.test(o.name))return z>0&&z<3.45;
    if(z<0||z>3.8)return false;
    if(o.name==='Rear support wall, analysis segment'||(o.name.startsWith('Site-cast')||o.name==='Precast sand-cast floor unit'))return x<right;
    if(o.name==='Short end wall'||o.name==='Transverse wall of central service block')return z<3;
    if(o.role==='joint')return z>3;
    return z<3.4 && !o.name.includes('Stair') && (o.role==='support'||o.role==='secondary');
  }
  window.ATLAS[15].sequence = {
    unit: 'm',
    stages: [
      {body: "The outer room occupies an 11.90 m axis interval. Across its shallow depth, the front and back support lines are 5.15 m apart. Several ground-cast facade pieces belong to that one room, each with its own relief and width.", select: o => bay(o,1)},
      {body: "Repeat the outer room on the opposite side of the 9.15 m central interval. The room–core–room sequence makes one complete floor. The horizontal slab edge continues across changing facade-panel widths and full-height window openings.", select: o => bay(o,3)},
      {body: "Four stacked levels contain paired rooms separated by the stair and lift core. Each room faces the long facade, so openings and shutters have direct consequences for light within the collection spaces.", select: o => o.name==='Transverse wall of central service block'},
      {body: "The straight floor edges stack at 3.45 m intervals. Variations in sand relief change the thickness of individual wall pieces and the shadows at openings and corners while the room pattern repeats."}
    ]
  };
})();
