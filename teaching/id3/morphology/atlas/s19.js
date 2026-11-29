(() => {
  const project=window.ATLAS[19];
  const upperEdges=new Set(["Clerestory head beam","Clerestory post above valley","North-light mullion"]);
  const roofSpan=new Set(["Opaque roof slope","Roof framing on pitch","Paired exhibit rail below roof"]);
  const floorSpan=new Set(["Deep cantilever beam and backspan","Perimeter floor beam","Set-back lower column",
    "Bearing interface, schematic","Secondary gallery floor beam","Gallery floor deck and topping",
    "Plaza cantilever wall-truss diagonal, interpreted","Plaza cantilever wall-truss upper chord"]);
  const openingMembers=new Set(["Concrete elevator-shaft wall","Opening-side floor member, schematic",
    "Opening-end floor member, schematic"]);
  function study(part,roofStart,roofEnd,floorStart,floorEnd){
    const station=project.planStation(part.center);
    // The high clerestory belongs to the tooth that starts there. The low edge
    // at roofEnd receives that tooth without acquiring the next clerestory.
    if(upperEdges.has(part.name))return station>=roofStart-.08 && station<roofEnd-.08;
    if(roofSpan.has(part.name))return station>roofStart && station<roofEnd;
    if(part.name==="Transverse roof beam at valley")return station>=roofStart-.08 && station<=roofEnd+.08;
    if(part.name==="Upper perimeter column"){
      // The plaza-side posts also join both chords of the pictured edge steel.
      const inRoof=station>=roofStart-.08 && station<=roofEnd+.08;
      return inRoof || (part.center[1]>20 && station>=floorStart-.08 && station<=floorEnd+.08);
    }
    if(floorSpan.has(part.name))return part.pts.every(([x,y])=>{
      const withinFloor=x>=project.floorX(floorStart,y)-.35 && x<=project.floorX(floorEnd,y)+.35;
      // Keep the continuous edge steel between the upper posts and the
      // actual floor-girder ends, even where the axes do not coincide.
      const edge=part.name==="Perimeter floor beam"||part.name.startsWith("Plaza cantilever wall-truss");
      const roofStation=project.planStation([x,y]);
      return withinFloor || (edge && roofStation>=floorStart-.35 && roofStation<=floorEnd+.35);
    });
    // One lift and part of the second lift/stair opening fall inside the floor
    // transfer band. Keep the complete opening frames at the boundary cut.
    return openingMembers.has(part.name);
  }
  project.sequence={unit:"diagram",stages:[
    {yaw:1.08,body:"Follow one roof tooth to its upper posts. The gallery floor below is wider than the roof study. Its edge beam reaches two adjacent transfer girders, each with a cantilever toward the plaza and a backspan on recessed supports. Locate the two rows in plan, then find the concrete lift walls at the floor openings.",select:o=>study(o,-5.25,0,-10.5,0)},
    {yaw:1.08,body:"Three roof teeth sit over a wider floor strip spanning three transfer-girder lines. Trace a roof post between lines along the floor edge, then turn onto a deep girder and follow it inboard. Compare the recessed plaza columns on the lower plan with the exposed edge steel in the construction photograph.",select:o=>study(o,-5.25,10.5,-10.5,10.5)},
    {body:"Pair the exhibition room and event room on the lifted floor. Below them, the smaller lobby and store pull away from the edge. Compare the width of the occupied floor with the space beneath its cantilever.",select:o=>/Opaque roof slope|Flat end-roof/i.test(o.name)},
    {body:"The full floor projects over the plaza on long-span steelwork. Four large column symbols on the lower plan establish the recessed plaza-side row. The exposed edge web is visible in the erection photograph. Fast + Epp identifies deep wide-flange beams and a custom truss. The concealed transfer connections and the exact assignment of the custom truss are schematic."}
  ]};
})();
