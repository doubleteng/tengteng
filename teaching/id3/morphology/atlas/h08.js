(function () {
  window.ATLAS[8].hierarchy = {
    scope: "First elevated gallery floor, west perimeter bearing",
    note: "The adjoining prestressed beam units form the structural gallery floor. Their exterior ends bear on the ring beam and their interior ends on the central wall. The drawn surface marks the loaded strip of these beams. In Morphology the separate roof shade has three layers: perforated precast panels, transverse steel bearing rails and longitudinal support runners. Check the underside before assigning the rank.",
    source: "Structure_Axon.jpg · Y_Column_Details.jpg · Mazzacane et al., UHPFRC construction paper · SCIA, MuCEM long-span floor beams",
    path: [
      {
        rank: 'S',
        label: "Prestressed gallery floor beams",
        why: "The precast long-span units carry the loaded gallery strip to the interior support and the west ring beam. Each modeled beam line represents a paired beam assembly.",
        matches(o) {
          if(!window.AtlasGeometry.visibleInStage(window.ATLAS[8],o,0))return false;
          const [x,y,z] = o.center;
          return o.name==='Prestressed gallery floor beam' && z>6.1 && z<6.5 && x>1 && x<25 && y>35 && y<51;
        }
      },
      {
        rank: 'PH',
        label: "West perimeter ring beam",
        why: "The cast edge beam collects the end reactions of several floor members and distributes them to the facade columns.",
        matches(o) {
          if(!window.AtlasGeometry.visibleInStage(window.ATLAS[8],o,0))return false;
          const [x,y,z] = o.center;
          return o.name==='Continuous perimeter ring beam, analysis strip' && x<.1 && z>6.4 && z<6.7 && y>35 && y<51;
        }
      },
      {
        rank: 'PV',
        label: "Branching and straight facade columns",
        why: "At the Y column two concentrated reactions meet at the trunk. The neighboring straight and inclined column positions also carry their share down from the ring.",
        matches(o) {
          if(!window.AtlasGeometry.visibleInStage(window.ATLAS[8],o,0))return false;
          const [x,y,z] = o.center;
          return ['Trunk of Y column','Prestressed Y branch','Straight facade column','Inclined family member'].includes(o.name) && x<.1 && y>35 && y<51 && z<6.4;
        }
      }
    ]
  };
})();
