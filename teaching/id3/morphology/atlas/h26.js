(() => {
  const end=p=>Math.abs(p.center[0])<.1||Math.abs(p.center[0]+16.4)<.1;
  const truss=new Set(["Transverse truss lower chord","Upper truss chord","Truss web"]);
  window.ATLAS[26].hierarchy={
    scope:"Foundry hall · one shallow-gable roof interval",
    note:"Roof loads and crane loads enter the main columns at different heights. The selected path includes one complete roof truss at each end of the bay. Its web diagonals are internal components of that girder assembly.",
    source:"Sections 1.jpg (A and B) · interior 1.jpg",
    path:[
      {rank:"T",label:"Coated steel roof sheeting",why:"The two gabled roof surfaces span to secondary members running along the hall.",matches:p=>p.name==="Gabled roof strip"&&Math.abs(p.center[0]+8.2)<.1},
      {rank:"S",label:"Longitudinal roof purlins",why:"Each purlin spans from one transverse truss to the next, bearing along their top chords.",matches:p=>p.name==="Roof purlin"&&Math.abs(p.center[0]+8.2)<.1},
      {rank:"PH",label:"Transverse gabled roof trusses",why:"Upper chords, lower chords and connecting webs form one clear-span assembly. The truss ends bear on the columns.",matches:p=>truss.has(p.name)&&end(p)},
      {rank:"PV",label:"Upper columns and lower piers",why:"The upper steel columns carry the truss reactions into the wider piers below the crane runway.",matches:p=>["Main steel column","Lower runway pier"].includes(p.name)&&end(p)}
    ]
  };
})();
