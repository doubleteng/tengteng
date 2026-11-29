(() => {
  const select=(o,n)=>{
    const left=n?-2.5*2.96:-.5*2.96,right=-left;
    const frame=/^(Folded perimeter stanchion|Stanchion|Fold return at frame knee|Frame knee|Roof segment|Prestressed roof segment|Transverse roof segment|Single bored pile|Perimeter foundation beam|Prestressed playing-floor tension diaphragm|Impact-sound insulation above playing-floor diaphragm|Reinforced screed above playing-floor diaphragm|Sports floor finish over screed|Illustrative tension path)/.test(o.name);
    if(frame)return o.center[0]>left && o.center[0]<right;
    if(o.name==='Longitudinal tension tie joining corner diaphragms')return o.lo[0]>=left && o.hi[0]<=right;
    if(o.name==='Steel facade transom behind the stanchion')return o.lo[0]>=left-.001 && o.hi[0]<=right+.001;
    if(o.name==='Steel facade mullion behind the stanchion')return o.center[0]>=left-.001 && o.center[0]<=right+.001;
    return false;
  };
  window.ATLAS[7].sequence = {unit: "m", stages: [
    {body: "One frame spans 52.6 m. Three 16.3 m roof pieces join to a stanchion at each end. The river-side stanchion extends 3.2 m farther down than its railway-side partner.", select: part => select(part, 0)},
    {body: "Five frames repeat at a pitch of approximately 2.96 m. The 2.93 m wide precast sections are separated by 30 mm grouted joints.", select: part => select(part, 1)},
    {body: "The two playing halls occupy opposite ends of one high enclosure. A central support and access strip separates the courts. A lower river-side level fits into the bank."},
    {body: "Twenty-seven frames make a folded roof and two unequal-height facades. At the short ends, the last folded frame spans above the recessed glazing. The west gable divides into fifteen glazed intervals."}
  ]};
})();
