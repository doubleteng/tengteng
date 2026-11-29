(() => {
  const frame=o=>Math.abs(Math.abs(o.center[0])-6.4)<.33;
  const zFirst=o=>o.lo[2]>6.65 && o.hi[2]<10.9;
  const leverNames=["Cast gerberette profile","Short inner arm of casting","Outer arm of casting","Transverse pivot pin","Outer tie pin through gerberette cheeks, schematic"];
  window.ATLAS[17].hierarchy={
    scope:"First elevated floor · one central 12.8 m interval",
    note:"Follow one strip from slab to the two bounding frames. Each gerberette has two reactions. The column carries compression while the outer tie carries tension to its ground anchorage. Façade diagonals act in a different load path.",
    source:"structure-pompidoucenter1028_page_4.webp · page_5.webp · tension compression axon.webp · Centre Pompidou archives",
    path:[
      {rank:"T",label:"Reinforced-concrete floor units",why:"Four units along the bay and seven across the truss make a field of 28. Each 110 mm slab spans to paired secondary sections on 6.4 m axes.",matches:o=>o.name==="3.2 × 6.4 m reinforced-concrete floor unit" && Math.abs(o.center[0])<6.4 && Math.abs(o.center[2]-10.5)<.05},
      {rank:"S",label:"Between-frame floor beams",why:"Pairs of IPE 500 sections span longitudinally between adjacent transverse trusses. Each beam delivers an end reaction to both frame lines.",matches:o=>o.name==="Between-frame floor beam" && Math.abs(o.center[0])<.05 && Math.abs(o.center[2]-10.195)<.05},
      {rank:"PH",label:"Transverse Warren trusses and cast arms",why:"The full-width truss collects the secondary beams. Each truss end bears on a gerberette’s inner nose, transferring its reaction to a column pivot and an external tie.",matches:o=>frame(o) && zFirst(o) && (/^Warren truss/.test(o.name)||leverNames.includes(o.name))},
      {rank:"PV",label:"Perimeter columns and anchored ties",why:"The column transmits the principal downward reaction. Tension in the outer tie balances the arm about its pivot and transfers uplift to the anchorage. Trace both vertical members below the loaded floor.",matches:o=>frame(o) && (o.name==="Main tubular steel column, diagram segment"||o.name==="Vertical tension tie, diagram segment") && o.lo[2]<.3 && o.hi[2]<10.35}
    ]
  };
})();
