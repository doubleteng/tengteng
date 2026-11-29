(() => {
  // The vertical cuts pass between the B/C and E/F axes. The north boundary
  // clips the edge of the published west vehicle-ramp opening at both floors.
  const toX=u=>4.96+(u-674.5)*.0924;
  const toY=v=>5.33+(1119-v)*.094;
  function southernDeck(part,repeat) {
    if(part.hi[0]>toX(repeat?1104:839)+.001 || part.hi[1]>toY(956)+.001)return false;
    if(part.name==='Continuous cast-in-place deck, analysis patch')
      return [5.21,12.77].some(z=>Math.abs(part.hi[2]-z)<.001);
    return part.name==='Plan-traced concrete blade' && part.lo[2]>=5.209 && part.hi[2]<=12.517;
  }
  window.ATLAS[14].sequence={unit:'m',stages:[
    {yaw:1.95,body:'The southwest corner between Levels 2 and 3 contains four support stations. At the northwestern station of this cut, two heads rise from one blade foot. Follow the slab past the outer row to its cantilevered edge, then compare the floor above with the floor below.',select:p=>southernDeck(p,false)},
    {yaw:2.05,body:'Extend the strip east across the southern two rows. The Level 2 and Level 3 plans show where projecting blade heads, the vehicle well and the stair opening change the usable floor. Each floor surface belongs to one continuous cast-in-place slab.',select:p=>southernDeck(p,true)},
    {body:'The two mezzanines turn the driving route at opposite ends of the ramp wells. The upper event floor and private garden occupy the tallest interval.'},
    {body:'Read the stack in section. The Levels 4 and 6 slab edges step south. In the western section the blade forks above Level 2, continues as two narrow arms, reunites and branches toward different upper bearings. The central pedestrian stair and the grouped lifts pass through separate openings.'}
  ]};
})();
