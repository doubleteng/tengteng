window.ATLAS[39].hierarchy = {
  scope: "Stable roof · one bay of the straight path-side slope",
  note: "The drawing shows a pitched roof with longitudinal elements above transverse rafter-and-post assemblies. The model groups the roof skin and deck as a single loaded surface and represents the forked support as one vertical load path.",
  source: "3.jpg, construction section · 31.jpg, roof sketch · 2.jpg, end elevations",
  path: [
    {
      rank: "T",
      label: "Path-side roof surface",
      why: "A strip of roof distributes its own weight and applied gravity loads to the longitudinal timber elements below.",
      matches: o => o.name==='Independent roof slope' && o.center[1]<0 && Math.abs(o.center[0]-15)<.1
    },
    {
      rank: "S",
      label: "Longitudinal roof members",
      why: "These run parallel to the handling path and carry the loaded strip between successive transverse supports. Their number and spacing are schematic.",
      matches: o => o.name==='Longitudinal roof member' && o.center[1]<0 && Math.abs(o.center[0]-15)<.1
    },
    {
      rank: "PH",
      label: "Sloping transverse rafters",
      why: "Each rafter receives the reactions from several longitudinal members, passes over its timber support and extends to the eave.",
      matches: o => o.name==='Sloping timber rafter' && o.center[1]<0 && o.center[0]>12.9 && o.center[0]<17.1
    },
    {
      rank: "PV",
      label: "Forked timber supports",
      why: "Along the open edge, the two inclined members carry adjacent upper bearings down to a common concrete pedestal.",
      matches: o => ['Timber support post','Forked timber support','Inclined roof support'].includes(o.name) && o.center[1]<0 && o.center[0]>12.9 && o.center[0]<17.1
    }
  ]
};
