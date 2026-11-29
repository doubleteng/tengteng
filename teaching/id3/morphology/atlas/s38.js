(function () {
  const frameBand = (o, m) => {
    const pitch=2.5, a=0, b=a+m*pitch;
    const concrete=['Poolside deck','Concrete duct outer wall','Perimeter service passage base'].includes(o.name);
    return (concrete || !['program','grid','core'].includes(o.role) && o.center[2]>=0)
      && o.lo[1]>a-.46 && o.hi[1]<b+.46;
  };
  window.ATLAS[38].sequence = {unit: "m", stages: [
    {body: "Two glulam portal frames support a strip of CLT roof over the tank. Keeping their supports outside the swimming lanes sets the clear span. At the edges, the roof and wall CLT wrap the outside of the portals. Follow a knee into the leg, then down to the concrete deck and wall above the service passage.", select: o => frameBand(o,1)},
    {body: "Four adjacent strips keep their supports aligned at the pool edges. The change in rafter lengths accumulates across the group and the ridge shifts sideways.", select: o => frameBand(o,4)},
    {body: "The pool and its surrounding deck occupy the clear hall. Lower changing rooms and upper teaching and plant spaces occupy the steel-framed east end under the same folded roof.", select: o => /CLT roof panel field|Ancillary upper floor/.test(o.name)},
    {body: "A rectangular pool sits below a roof with a diagonal ridge. The changing section places the roof high point toward different edges as it crosses the site."}
  ]};
})();
