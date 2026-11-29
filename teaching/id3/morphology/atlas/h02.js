(() => {
  const firstRoom = o => window.ATLAS[2].sequence.stages[0].select(o) && o.center[1] < 0;
  window.ATLAS[2].hierarchy = {
    scope: 'Classroom floor to the offset interior posts in Wing E',
    note: 'Drawing 21 labels the floor as item 4 and the precast ribs as item 2. Follow the floor across the short gap between ribs, then turn along a rib toward the interior beam. The opposite rib end rests directly on a facade post. The local seat dimensions are approximate.',
    source: 'Trakt E floor plan, precast axonometric and structural section, plates 19, 21, 901, 1101 and construction photograph 1621.',
    path: [
      {rank:'T',label:'Classroom floor plate between ribs',why:'The floor spans the short distance between two ribs. The shaded strip represents the structural floor itself. Its construction layers are unresolved in the published drawing.',matches:o=>firstRoom(o)&&o.name==='E / outer classroom deck'},
      {rank:'S',label:'Two precast ribs beneath the floor',why:'Turn 90 degrees from the short floor span. Each rib carries its strip of floor to the interior bearer and the facade post.',matches:o=>firstRoom(o)&&o.name==='E / precast rib'},
      {rank:'PH',label:'Interior longitudinal bearer',why:'The two rib seats fall between the inner posts. The bearer spans along the building to carry those reactions to the posts.',matches:o=>firstRoom(o)&&o.name==='E / inner longitudinal bearer'},
      {rank:'PV',label:'Interior post pair',why:'A shoulder on each inner post receives the stepped end of the bearer. Their lower ends continue into the level below this cut.',matches:o=>firstRoom(o)&&o.name==='E / precast inner column'}
    ]
  };
})();
