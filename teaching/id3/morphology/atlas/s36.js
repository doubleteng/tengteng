(function () {
  const wing = (o, start, end) => {
    if (/canopy|east array|solar field/i.test(o.name) || ['program','grid'].includes(o.role) || o.lo[0]<4.02 || o.hi[0]>14.52) return false;
    return o.lo[1]>start-.45 && o.hi[1]<end+.45;
  };
  window.ATLAS[36].sequence = {unit: "m", stages: [
    {body: "Two hybrid queen-post beams bound a teaching bay. NLT boards span between beam lines. The steel tie and two posts deepen each glulam beam to clear the occupied room.", select: o => wing(o,-3.17,0)},
    {body: "Three successive teaching bays share beam lines and panel bearings. Upper and lower framing give the same structural band two occupied levels.", select: o => wing(o,-3.17,6.36)},
    {body: "Teaching volumes flank a higher shared space. Upper galleries overlook the commons. A separate one-story auditorium carries its garden beside the two-story academic wings.", select: o => /Porch photovoltaic canopy|Raised central roof|Low commons roof end/.test(o.name)},
    {body: "A clerestory rises over six central frame intervals. Two rooflights interrupt its timber deck, and the end portions of the commons return to the teaching-wing roof level. Two photovoltaic fields flank the raised roof and the west field projects over the porch. The planted roof extends over the clear auditorium at the end of the classroom wing."}
  ]};
})();
