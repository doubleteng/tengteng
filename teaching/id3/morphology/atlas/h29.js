(function () {
  const wedge=o => {const a=Math.atan2(o.center[1],o.center[0])-Math.PI/44;return a>=-.00001 && a<=2*Math.PI/44+.00001;};
  window.ATLAS[29].hierarchy = {
    scope: "Roof · one sector between two radial timber frames",
    note: "The roof finish and photovoltaic array load the sector between adjacent frame planes. BIG documents 44 radial frames. The supplier identifies glulam frames and separate CLT products. Roof panel composition and any concealed intermediate members are unresolved in the supplied sections.",
    source: "BIG, Constructive Cross-Laminated Timber Frames diagram. Studio crosssection-15.jpg and longitudinalsection-5.jpg.",
    path: [
      { rank: 'S', label: "Roof sector between radial frames",
        why: "The two displayed triangles are the two graphic faces of a single roof sector. Its reactions enter the radial frame planes.",
        matches: o => wedge(o) && o.name.startsWith("Roof sector,") },
      { rank: 'PH', label: "Heads of the two radial timber frames",
        why: "Each inclined frame head carries the sector to the vertical parts of the same frame.",
        matches: o => wedge(o) && o.name === "Radial timber frame head" },
      { rank: 'PV', label: "Courtyard, intermediate and outer timber bearings",
        why: "Frame reactions pass to the inner and outer bearings and the intermediate posts visible in the floor plan.",
        matches: o => wedge(o) && (o.name === "Courtyard-side face of timber frame" || o.name === "Outer bearing of timber frame" || o.name === "Interior timber post on middle support ring") }
    ]
  };
})();
