window.ATLAS[38].hierarchy = {
  scope: "Pool hall roof · two adjacent glulam portals near mid-pool",
  note: "The CLT roof panels bear directly on the portal rafters. The two roof slopes meet at the ridge. The fabricated rafter has three pieces with joints offset from the crown. The roof and side-wall CLT also brace the portals longitudinally. Gravity continues across each portal to the two legs outside the pool deck.",
  source: "Freemen_s School Swimming Pool - Eckersley O_Callaghan.pdf · diagram.jpg · FreemansSwimmingPool_Section.jpg",
  path: [
    {
      rank: "S",
      label: "Cross-laminated timber roof panels",
      why: "The roof panel field spans the short interval between the neighboring portals. Its two slopes accommodate the moving crown.",
      matches: o => o.name==='CLT roof panel field' && o.lo[1]>=0 && o.hi[1]<=2.5
    },
    {
      rank: "PH",
      label: "Glulam portal rafters",
      why: "The rafters cross the pool and transfer the load through their knees into the side legs. Both portions of each pitched rafter belong to this span.",
      matches: o => o.name==='Glulam portal rafter' && o.center[1]>=-.001 && o.center[1]<=2.501
    },
    {
      rank: "PV",
      label: "Poolside portal legs",
      why: "Each leg brings the end reaction down to its concrete bearing outside the tank. The base passes the reaction into the edge of the reinforced concrete deck and the wall of the service void.",
      matches: o => o.name==='Glulam portal leg' && o.center[1]>=-.001 && o.center[1]<=2.501
    }
  ]
};
