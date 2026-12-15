# 90/100 Alexander, Winnipeg

This teaching model uses metres and a vertical Y axis. The building, wall section and connection views read the same installed solids. The cross-lane stairs join the new concrete building to the old brick and timber warehouse. The two gravity examples follow the buildings separately.

## Drawing control

| Evidence | What it establishes | Interpretation in the model |
| --- | --- | --- |
| [Ground floor](https://drive.google.com/file/d/1EfIwHTGz72nH_2v_vM_Q9Er6wZ4WAROY/view) and [level 3](https://drive.google.com/file/d/1xAqGsL4BsfmRrF0xafzNtfodPG6nsn51/view) | Open passages, two shops, parking bays, oblique wing, stair and lift positions, corridor walls and crossing to the warehouse | The plan grids use 37.5 image pixels for the 10 ft scale bar. The datum is (705,465) on the 1481 px sheets. One pixel represents about 81 mm. The angled end uses local plan axes (5,2) and (−2,5), each normalized to unit length. |
| [Section 1](https://drive.google.com/file/d/1IhYzD5wvDkNCz7YrMho3j0K6zmQ0bL-T/view), [section 2](https://drive.google.com/file/d/10NNotBpEqwPT9iuLlRN9XZ0mESkzlJOn/view) and [roof plan](https://drive.google.com/file/d/1C0a1rd1wsEfeIVnHSGDI1VdJjwoBmzaP/view) | Parking below a deep beam, raised ground-floor homes, two successive terrace setbacks and a separate sloping screen | Align the roof survey with the plan perimeter before reading the setbacks. The first terrace uses about 62% of the total setback. Approximate model levels are 4.064 m over the passage and 2.7432 m typical. The upper duplex stair openings are indicative. |
| [Architect's cladding detail A–H](https://drive.google.com/file/d/1otvjrTcL1TItTiS76k-9BiKLmc1Whv-s/view) | 8 in folded profile, stiffening clips, staggered overlaps at ends and corners, open street screen and sloping steel trellises | The projection is 203.2 mm. A shows one 17-part configuration. The number of visible rows varies with the opening. Typical floors use 11 pitches from photo comparisons. The next bay rises by half a pitch. |
| [Architectural Record, July 2026](https://www.architecturalrecord.com/articles/18289-the-bend-wraps-an-adapted-winnipeg-warehouse-adding-apartments-and-defining-public-space) and [project photographs](https://drive.google.com/drive/folders/1kT377qZWdZN5TLkbpT1Ww0_jnc9pXuKZ) | Canted cast-in-place concrete supports, steel stair bridges and the 7 ft 4 in blank length | Every strip occupies 2235.2 mm along its own length. Overlap varies across the bays and up the narrowing street end. The sloping screens have open bays above the terraces. |
| [City of Winnipeg warehouse record and Appendix I](https://wpgopendata.blob.core.windows.net/heritage-resources-reports/Alexander-90-long.pdf) | Masonry perimeter, stone base, mill framing and two construction phases. The permit dimensions are 41 × 66 ft and 36 × 66 ft. | The old warehouse follows the skew edge of the ground plan. Its front uses the three plus four historical bay arrangement on pages 4–5 of the city report. The current opening schedule and infills remain unverified. We use the common depth and the extension width for the internal division. The two nominal permit widths do not determine every edge of the finished building. |

## Dimensions requiring further evidence

The control drawings are architectural plates. Full structural plans, connection schedules, fabrication drawings and the as-built survey were unavailable. The scaled geometry cannot provide millimetre survey accuracy. Precision retained during packing keeps mating surfaces aligned.

| Model assumptions | Working dimensions or scope |
| --- | --- |
| Concrete | Typical column 510 mm square, deep beam 548 × 885 mm below a 241.3 mm slab. Wall piers, openings by floor, tie and pedestal sizes, reinforcement, foundation type and below-grade extents need structural records. |
| Existing structure and bridge | Timber sections, post positions, 430 mm brick wall thickness, pier and lintel sizes, cornice, roof finishes, bearing seats, landing slopes, connection plates and tread supports are illustrative. The upper crossing is shown meeting the roof through the parapet. The exact upper landing and guard details need the renovation drawings. The model resolves the elevation differences with four crossings and three flights. |
| Wall behind the screen | The model uses 0.76 mm formed sheet, a 178 mm deep channel, 102 mm exterior insulation, 13 mm sheathing, 152 mm insulated stud space and 15 mm inside lining. The 1 mm weather layer represents a membrane. Product gauges, membrane location, profile returns, glass build-up, fire barriers, exact joints, seals, fastener diameters and anchor depths require trade submittals. |
| Open and sloping screens | Internal steel sizes, locations of clips and the supports at the sloping verge are schematic. The steel screen lets air and rain through. It is independent of the enclosed wall and waterproof deck. |

## Reproduction and checks

Run `bash scripts/id3-enclosure/rebuild.sh` from the repository root. The generator `alexander.py` enters the shared build at the solid component stage. `alexander-check.py --packed` checks column seats, stair openings, bridge bearings at both buildings, the two ends of each stair stringer, roof supports, fold dimensions, clip pairs, rail fixings and the contact path from every strip back to framing. It measures the strip length and projection in local axes after packing. A fastener must meet its receiving solid. A glass pane or insulation layer cannot support a steel screen.

`contact.cpp` uses a 0.15 mm surface contact tolerance. `intersection.py` tests installed pairs with an axis-aligned overlap over 1 micrometre on every axis and flags common volumes over 10⁻⁸ m³. The checks concern geometry and continuity. They do not establish bearing capacity, concrete reinforcement, fastener strength, soil response, member deflections or lateral stability.

Run `ALL_PANELS=1 node scripts/id3-enclosure/check.mjs 90-100` and `node scripts/id3-enclosure/interaction-check.mjs 90-100` from a working directory with the handbook linked as `hb`. The first test compares the picked solids with those shown at the connection. The second exercises the picker, the transition camera and wheel behavior.
