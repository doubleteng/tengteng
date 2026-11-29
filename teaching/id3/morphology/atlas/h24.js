window.ATLAS[24].hierarchy={
  scope:"South entry stair · west flight at the workshop edge",
  note:"The two stringers share the tread load. The landing projects past the post visible under the corridor in the steel-frame photograph. Follow this post to its individual base. The inboard bearing remains visible. Exact post and joint positions are schematic.",
  source:"South physical model (plate 3), perspective section (plate 4), steel frames (plate 15)",
  path:[
    {rank:"T",label:"Steel treads",why:"Each tread spans the stair width.",matches:p=>p.name==="West south entry stair tread"&&p.center[0]<0},
    {rank:"S",label:"Paired stringers",why:"The first flight carries the steps between grade and the mezzanine landing.",matches:p=>p.name==="West south entry stair stringer"&&p.center[0]<0},
    {rank:"PH",label:"Upper landing carrier",why:"The carrier receives the upper stringer ends and spans back past the veranda-edge post toward the workshop.",matches:p=>p.name==="Horizontal landing support"&&Math.abs(p.center[0]+55)<.1&&p.center[2]<14},
    {rank:"PV",label:"Veranda-edge post",why:"The landing carrier bears on the upright beneath the corridor edge. The separate V frames stand farther out on their own feet.",matches:p=>p.name==="Veranda-edge post · schematic"&&Math.abs(p.center[0]+55)<.1,clip:[{view:'Top',cut:13}]}
  ]
};
