(() => {
  const y0=-6.8125,y1=-.875;
  const facade=o=>/Perimeter truss chord|Storey-deep truss post|Hollow-section diagonal|Gusset interface|Wall-brace crossing gusset/.test(o.name);
  const thirdStorey=o=>o.lo[2]>=10.69 && o.hi[2]<=17.31;
  const longGallery=o=>o.center[0]>2 && o.lo[1]>=y0-.12 && o.hi[1]<=y1+.12;
  function single(o){
    if(!thirdStorey(o))return false;
    if(o.name==="Core ring beam")return Math.abs(o.center[0]-.95)<.02 && o.center[2]>16.9;
    if(o.name==="Continuous steel elevator-core column")return Math.abs(o.center[0]-.95)<.02;
    if(o.name==="Floor or roof deck")return longGallery(o) && o.center[2]>17;
    if(o.name==="Composite floor beam")return longGallery(o) && o.center[2]>16.5;
    return facade(o) && Math.abs(o.center[0]-13.7)<.19 && o.lo[1]>=y0-.37 && o.hi[1]<=y1+.37;
  }
  function repeat(o){
    if(!thirdStorey(o))return false;
    if(o.name==="Composite floor beam" || o.name==="Core ring beam")return o.center[2]>16.5;
    if(o.name==="Floor or roof deck")return o.center[2]>17;
    if(/Continuous steel elevator-core column|Core tie|Front or rear edge chord|Corner-return/.test(o.name))return true;
    return facade(o);
  }
  window.ATLAS[20].sequence={unit:"diagram",stages:[
    {body:"One gallery strip spans from the steel elevator core to one panel of the perimeter truss. Follow a floor beam toward both ends. The core-edge girder extends to the two core columns that receive it. The full-depth side truss also receives floor load at the opposite end.",select:single},
    {body:"Read the adjoining floor strips across the complete gallery level. Core framing receives the inner beam ends. At the outer edge, storey-deep trusses carry forces around the setbacks. The street-facing wall is tied back to the core and side trusses. Its projecting corner has no independent post to the street.",select:repeat},
    {body:"The gallery, entry, education and upper service volumes have different extents and heights around one continuous core. Read the seven exterior boxes as spatial envelopes. A single envelope may contain several levels.",select:o=>o.role==="core" || /Gallery skylight strip/.test(o.name)},
    {body:"Shift adjacent boxes in different directions. The resulting overhangs and setback strips admit top light and require horizontal force transfer. Test a floating corner against the section below and locate where its load changes direction."}
  ]};
})();
