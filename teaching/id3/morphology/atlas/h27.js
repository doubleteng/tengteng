(() => {
  const end=p=>Math.abs(p.center[1]+130)<.1||Math.abs(p.center[1]+108)<.1;
  window.ATLAS[27].hierarchy={
    scope:"Peavy Hall · atrium MPP roof bay",
    note:"Research on the building identifies mass plywood panels bearing directly on deep, long-span glulam beams in the atrium. At this roof the panel delivers directly to the primary beam. The academic wing has a different roof build-up and the rocking walls address lateral loading.",
    source:"Three-dimensional-view-of-the-Peavy-Hall-building.webp · Monitoring Moisture Performance, §2 and Fig. 1",
    path:[
      {rank:"T",label:"Mass plywood roof panels",why:"The panels span longitudinally between two adjoining transverse glulam beams.",matches:p=>p.name==="Atrium MPP roof panel"&&p.lo[1]>=-130.01&&p.hi[1]<=-107.99},
      {rank:"PH",label:"Deep atrium glulam beams",why:"Each deep beam collects roof-panel reactions across the whole atrium and bears on a tall post at either end.",matches:p=>p.name==="Deep atrium glulam roof beam"&&end(p)},
      {rank:"PV",label:"Tall glulam posts",why:"The four posts define one atrium bay and transfer its roof reactions toward the foundations.",matches:p=>p.name==="Tall atrium glulam post"&&end(p)}
    ]
  };
})();
