(() => {
  const atrium=(p,a,b)=>!["program","grid"].includes(p.role)&&!p.name.startsWith("Commons ")&&p.lo[1]>=a-2&&p.hi[1]<=b+2
    && p.lo[0]>=-73&&p.hi[0]<=-9&&p.center[1]<0;
  window.ATLAS[27].sequence={unit:"ft",stages:[
    {body:"At the south end, the MPP roof panels deliver gravity loads to deep glulam beams. The two perpendicular CLT walls at Room 302 intercept lateral forces in their respective directions.",select:p=>atrium(p,-130,-108)},
    {body:"Adjacent transverse glulam frames repeat along the atrium and keep its floor open. Edge beams tie the frames in the direction of repetition. Follow three roof-panel joints back to their supporting beams.",select:p=>atrium(p,-130,-64)},
    {body:"The tall commons meets smaller academic rooms on repeated floors. Look for the T in plan, then rotate until the teaching spaces appear stacked beside the open part of the commons.",select:p=>p.name==="Academic CLT panel"||p.name==="Atrium MPP roof panel"||p.name==="Atrium commons ground floor"||p.name==="Commons stair tread"||p.name==="Commons seating tier"||p.name==="Commons stair landing"||p.name.startsWith("Atrium third-floor CLT")},
    {body:"At the junction, a long-span glazed hall meets an academic wing whose CLT floors bear on posts and beams. Locate the two perpendicular walls around Room 302 and the five other instrumented wall locations in the academic wing."}
  ]};
})();
