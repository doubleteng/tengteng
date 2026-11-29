(() => {
  const inBay=o=>window.AtlasGeometry.visibleInStage(window.ATLAS[28],o,0);
  const part=(o,names)=>inBay(o) && names.includes(o.name);
  window.ATLAS[28].hierarchy={
    scope:"Reading room roof · first folded DLT gable",
    note:"The fabricator joined the half modules on the ground and lifted each gable as one spanning unit. The supports shown here follow the two interior bearing lines. The park-side projection and porch forks lie beyond this trace.",
    source:"Studio timber axonometric and roof module installation photographs · WoodWorks Southwest Library case study",
    path:[
      {rank:"T",label:"Folded DLT roof plates",why:"The sloping timber plates receive roof loading across their faces. Each pair of plates works together with its ridge, purlins and valley carriers as a prefabricated folded unit.",matches:o=>part(o,["Folded DLT half-module"])},
      {rank:"S",label:"Timber carriers within the fold",why:"The purlins, joined ridge and valley carriers stiffen the DLT fold along its span. The assembled gable delivers its end reactions to the bearing headers.",matches:o=>part(o,["Carrier in the prefabricated half","Exposed gable end section","Ridge carrier at joined half-modules","Valley carrier line"])},
      {rank:"PH",label:"Roof-bearing headers",why:"Headers cross the direction of the long gable span. They receive the folded modules and carry their reactions between adjacent column positions.",matches:o=>part(o,["Longitudinal header at roof bearing"])},
      {rank:"PV",label:"Glulam columns on the bearing lines",why:"The columns carry the roof-header reactions down the building at the ends of the selected repeat.",matches:o=>part(o,["Glulam support line"])}
    ]
  };
})();
