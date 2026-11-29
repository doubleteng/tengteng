(() => {
  const roofBeam = p => p.name==="Solid-web collection roof beam"
    && p.lo[0]>=-22.4 && p.hi[0]<=5.4 && p.center[1]>=6.9 && p.center[1]<=27.1;
  const end = p => Math.abs(p.center[0]+22)<.1 || Math.abs(p.center[0]-5)<.1;
  window.ATLAS[22].hierarchy={
    scope:"Roof above one level collection bay",
    note:"In the children’s collection, the exposed deck spans across solid-web steel beams. The narrow suspended lighting bars run across the beams. The selected strip highlights the interior bays visible in the reading-room photograph.",
    source:"Children’s collection photographs 12–13 · contractor’s June 2019 erection aerial, plate 1601 · building section 25",
    path:[
      {rank:"T",label:"Roof deck",why:"The deck spans between the upper flanges of the two beams. Compare its flutes with the direction of those beams.",matches:p=>p.name==="Collection roof deck between two beams"},
      {rank:"S",label:"Solid-web collection roof beams",why:"The smaller rolled sections meet the cross girders on opposite sides of the bay. Their top flanges align with the underside of the roof deck. The connection hardware is concealed.",matches:roofBeam},
      {rank:"PH",label:"Transverse roof girders",why:"The beam ends load the side of each transverse girder. It carries their reactions to the columns at its ends.",matches:p=>p.name==="Cross girder"&&end(p)&&p.center[2]>30&&Math.abs(p.center[1]-17)<.1},
      {rank:"PV",label:"Steel columns",why:"Follow each steel column below the upper floor to its base plate and isolated footing. The foundation aerial records the pad locations.",matches:p=>["Steel column","Foot of steel post","Isolated foundation pad · schematic"].includes(p.name)&&end(p)&&(Math.abs(p.center[1]-28)<.1||Math.abs(p.center[1]-6)<.1)}
    ]
  };
})();
