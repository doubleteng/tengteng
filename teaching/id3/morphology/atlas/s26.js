(() => {
  const roomOrPit=/mezzanine|office|meeting-room|ground-floor room|melting pit|foundry working floor/i;
  const span=(p,a,b)=>!["program","grid"].includes(p.role)&&!roomOrPit.test(p.name)&&p.lo[0]>=a-1.55&&p.hi[0]<=b+1.55;
  window.ATLAS[26].sequence={unit:"ft",stages:[
    {body:"Two gabled trusses and their perimeter columns define one clear-span bay. Purlins run between the trusses and carry the thin outer roof. This is an ordinary roof interval between raised monitors. Locate the lower independent runway relative to the truss seat.",select:p=>span(p,-16.4,0)},
    {body:"Repeat the truss bay three times to keep the hall open along its length. Short purlin segments join to form long support lines. Folded wall panels occupy the same intervals around the edge.",select:p=>span(p,-16.4,32.8)},
    {body:"Two mezzanines occupy opposite corners of the hall. One contains the offices and washroom. The meeting room opens onto a separate pre-function area at the other end.",select:p=>p.name.includes("mezzanine")||p.name==="Gabled roof strip"},
    {body:"Raised strips interrupt the shallow roof at intervals. The long side walls fold outward at each bay to make openings for indirect light and air while the gable ends remain compact."}
  ]};
})();
