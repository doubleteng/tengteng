(() => {
  const within=p=>p.lo[0]>=-.5&&p.hi[0]<=33;
  window.ATLAS[23].hierarchy={
    scope:"South lobby · glazed roof and diamond perimeter",
    note:"The wall section shows two bearings for the glazed roof. Follow the outer reaction into the perimeter steel. The inner header remains visible. Glass joints and steel sizes are schematic.",
    source:"South wall section (11), south elevation (8), lobby roof photos (19–21) and the architect’s description of the perimeter structure.",
    path:[
      {rank:"T",label:"Lobby skylight glass",why:"Each glass unit transfers its weight to the framing along its edges.",matches:p=>p.name==="South lobby skylight pane"&&within(p)},
      {rank:"S",label:"Sloping glazing bars and transoms",why:"The short transoms join the sloping bars. Each bar spans from the inner header to the exterior wall head.",matches:p=>["South skylight glazing bar","South skylight transom"].includes(p.name)&&within(p)},
      {rank:"PH",label:"Perimeter roof head",why:"At the exterior bearing the continuous wall head collects the ends of the sloping bars.",matches:p=>p.name==="Perimeter roof head"&&p.center[1]<-38&&within(p)},
      {rank:"PV",label:"Steel diamond perimeter",why:"The wall head bears at the top nodes of the steel lattice. Joined diagonals carry this reaction down the perimeter to grade.",matches:p=>p.name==="Curtain-wall steel diagonal"&&p.center[1]<-38&&within(p)}
    ]
  };
})();
