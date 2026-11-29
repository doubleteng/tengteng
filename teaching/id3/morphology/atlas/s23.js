(() => {
  // Extract complete intervals on the south wall grid. Keep both reactions of
  // the transverse skylight bars and the roof frame carrying the inner header.
  const bay=(p,left,right)=>{
    if(p.lo[0]<left-.9||p.hi[0]>right+.9)return false;
    if(p.name.startsWith("South skylight")||p.name==="South lobby skylight pane")return true;
    if(["Curtain-wall steel diagonal","Perimeter roof head","Plywood reveal behind south-wall diagrid","Mirrored south curtain-wall panel"].includes(p.name))return p.center[1]<-38;
    if(p.name==="Pavilion roof girder")return p.center[1]<0;
    return ["Steel gravity post","Column base"].includes(p.name)&&p.center[1]<.01;
  };
  window.ATLAS[23].sequence={unit:"ft",stages:[
    {body:"Three diamond modules line one south-wall interval. The glazed lobby roof bears on its steel perimeter head and on an inner header at the opposite end of the glazing bars. Rotate below the glass to inspect both bearings.",select:p=>bay(p,0,32.5)},
    {body:"Three adjacent frame intervals show the repeated diamond wall supporting the lobby roof. Follow the outer roof head along the wall, then follow the transverse framing inward behind the glass.",select:p=>bay(p,-32.5,65)},
    {body:"Two upper-floor fields occupy different depths. A diagonal stair meets their southern edge above the tall hall; a partial basement sits beneath the ground floor.",select:p=>["Upper reading floor","Stair across south hall","South stair intermediate landing","Solid balustrade of the south stair","Partial basement floor","Ground floor at grade","Pavilion roof deck","Raised inner roof","Top of enclosed roof volume","Entrance threshold outside the south curtain wall"].includes(p.name)},
    {body:"A rectangle of aluminum shade projects beyond the pavilion. The canopy passes around a taller rooftop volume. The raised inner roof sits below the shade plane and above the lower diamond-patterned perimeter."}
  ]};
})();
