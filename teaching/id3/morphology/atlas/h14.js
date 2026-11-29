(() => {
  const single=p=>window.ATLAS[14].sequence.stages[0].select(p);
  window.ATLAS[14].hierarchy={
    scope:'Southwest corner, Level 3 parking deck over the tall Level 2 space',
    note:'The post-tensioned deck spans in two directions to the heads of concrete blades. No separate joists or girders intervene in this field. The Level 2 slab is shown below their feet. The lateral study also includes the inclined columns and the coupled wall system documented by the engineer.',
    source:'Architect’s registered plans LV2, LV2-MEZZ and LV3, section A-621, edge detail A-721, and UBS Engineering.',
    path:[
      {rank:'PH',label:'Level 3 post-tensioned slab',why:'Gravity passes through a single continuous slab to several inclined blade heads. Its west and south edges extend beyond the outer supports.',matches:p=>single(p)&&p.name==='Continuous cast-in-place deck, analysis patch'&&Math.abs(p.hi[2]-12.77)<.001},
      {rank:'PV',label:'Broad concrete blade, fork and adjacent supports',why:'Trace the two heads in the western section down to their common foot. The neighboring blades receive different portions of the same slab. Follow each to its bearing on the Level 2 deck.',matches:p=>single(p)&&p.name==='Plan-traced concrete blade'}
    ]
  };
})();
