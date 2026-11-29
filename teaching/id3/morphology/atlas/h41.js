window.ATLAS[41].hierarchy = {
  scope: "Typical office floor · 10.98 m central span",
  note: "The prefabricated hollow floor elements span between the principal timber frames. The model separates each floor cassette into its timber skin and joists. The joist spacing is schematic. The oval longitudinal timber engages the joint and connects frames. The floor bears on the paired transverse beams.",
  source: "Detailed_Section_B.jpg · heavydetails.jpg · TU Wien, Innovations in prefabrication, Tamedia case study, “Secondary system”",
  path: [
    {
      rank: "T", label: "Three-layer cassette skins",
      why: "Follow the board across the cassette width to the timber joists within the same prefabricated unit.",
      matches: o => o.name==='Three-layer timber cassette skin' && Math.abs(o.center[0])<5.49 && Math.abs(o.center[1])<.01 && Math.abs(o.center[2]-13.3675)<.02
    },
    {
      rank: "S",
      label: "Timber joists inside each cassette",
      why: "Short floor cassettes use boards and joists assembled as units. Their long dimension spans the approximately 5.45 m spacing between frames.",
      matches: o => o.name==='Timber joist within floor cassette' && Math.abs(o.center[0])<5.49 && Math.abs(o.center[1])<.01 && Math.abs(o.center[2]-13.2575)<.02
    },
    {
      rank: "PH",
      label: "Paired transverse glulam beams",
      why: "The two beam cheeks carry the floor reactions across the 10.98 m work span. Each pair continues across the adjoining short side spans.",
      matches: o => o.name==='Paired transverse beam cheek' && Math.abs(o.center[2]-12.75)<.02 && Math.abs(o.center[1])<3.05
    },
    {
      rank: "PV",
      label: "Spruce columns at the office span",
      why: "The long transverse span bears at its inner column lines. Follow the posts below the highlighted floor to their concrete supports.",
      matches: o => /Tall spruce frame post|Glulam post (above|below) detail/.test(o.name) && Math.abs(Math.abs(o.center[0])-5.49)<.01 && Math.abs(o.center[1])<2.74,
      clip:[{view:'Top',cut:13.25}]
    }
  ]
};
