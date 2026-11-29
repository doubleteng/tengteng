(() => {
  const band=(p,left,right)=>{
    if(p.center[1]>-114||p.center[1]<-131)return false;
    if(p.name.startsWith("West south entry stair"))return true;
    if(p.name.startsWith("West ascending stair")||p.name.startsWith("East return stair"))return right>=42;
    if(p.name==="Grade landing at foot of exterior stair")return Math.abs(p.center[0]+23)<.1;
    if(p.name==="Stair landing")return Math.abs(p.center[0]+55)<.1&&p.center[2]<14 ||
      right>=42 && (Math.abs(p.center[0]-9)<.1&&Math.abs(p.center[2]-28)<.1||Math.abs(p.center[0]-42)<.1&&p.center[2]<14);
    const family=["Veranda-edge post · schematic","Veranda post base","Column footprint","Workshop frame post · schematic","South external veranda","Horizontal landing support","Individual exterior foot","Tall V-frame leg","Opposing V-frame leg","Outer circulation header","Upper veranda truss web","Veranda roof cross tie","Inner veranda roof carrier"];
    return family.includes(p.name)&&p.lo[0]>=left-1.3&&p.hi[0]<=right+1.3;
  };
  window.ATLAS[24].sequence={unit:"ft",stages:[
    {body:"One exterior circulation bay lies between the workshop edge and the line of V supports. The veranda, its transverse supports and the first stair flight give depth to the interval.",select:p=>band(p,-55,-23)},
    {body:"Follow three adjacent intervals. The V members meet along the outer header and roof ties connect the two frame lines. The two upper stair flights meet at one landing.",select:p=>band(p,-55,42)},
    {body:"The gallery interrupts a narrow transverse strip of the upper floors. The fourth-floor court sits inside the higher perimeter roof.",select:p=>["Upper perimeter roof","Roof court and fourth-floor deck","Workshop floor","Visitor gallery floor","Gallery roof lantern","Visitor route mezzanine","East visitor landing","East workshop landing","East stair-side walkway","South mezzanine"].includes(p.name)},
    {body:"The steel stair and veranda run along portions of the south and east elevations. Above them the raised perimeter roof encloses a broad outdoor court and a narrow gallery lantern."}
  ]};
})();
