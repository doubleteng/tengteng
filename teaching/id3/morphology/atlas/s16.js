(() => {
  const inWing=(part,left,right)=>!["grid","program"].includes(part.role) &&
    part.lo[0]>=left-.5 && part.hi[0]<=right+.5 && !/orb|landing|Stair|Stepped floor edge/.test(part.name);
  window.ATLAS[16].sequence={unit:"diagram",stages:[
    {body:"Start with two adjacent transverse steel frames in the teaching wing. The laboratory floor meets a taller shared strip on one side. Find the intermediate support line and decide which part of the short section can retain a second occupied level.",select:o=>inWing(o,14,20)},
    {body:"Add the adjoining frames. The longitudinal girders and deck joists link three successive laboratory bays. A run of teaching rooms can now share the circulation strip without repeating a stair in each bay.",select:o=>inWing(o,8,26)},
    {body:"The repeated lab rooms accumulate into a long occupied bar. The shared hall and the elevated link require different clear heights. Locate the gap beneath the link and the stair enclosure beside the bar.",select:o=>/composite stair skin|stepped circulation floor|shared circulation landing/i.test(o.name)},
    {body:"Stretch the axis between existing campus destinations, carry it across the entrance at an upper level and open the side of the bar for the stair. Compare the large interval at the gateway with a laboratory bay."}
  ]};
})();
