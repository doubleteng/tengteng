# John W. Olver Design Building

The model uses metres, X east, Z south and Y up. The upper entrance is at Y = 0. The building, whole wall, panel section and attachment share one installed parts list. The west face is registered at X = 0. Neither a close-up floor strip nor a second shell is drawn there.

## Evidence used for the geometry

| Reference | What it controls |
| --- | --- |
| [Leers Weinzapfel, plan S102 and framing studies](https://www.woodworks.org/wp-content/uploads/presentation_slides-CHUNG-UMass-Design-Building-WDS-191016.pdf#page=29) and [course plans, sections and exterior photographs](https://drive.google.com/drive/folders/1R6aVq2BVme7XQjD6DiSHsmj1CFuRCI_n) | Locations of the wings, void, roof slope, shaft walls, setbacks, column rows, braced bays, entrance levels and pattern of the windows. Stations are scaled readings from the plans. |
| [UMass construction photographs](https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-virtual-construction-site-visit/first-floor/) and [SGH](https://www.sgh.com/project/university-of-massachusetts-john-w-olver-design-building/) | One-way studio framing. Steel over the lecture space and at the west projection. Timber seats along the web support the floor. |
| [WoodWorks case study, pp. 5–10](https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=5) | Typical beam and column sections. Floors have 6⅞ in five-ply CLT, 1 in acoustic insulation and 4 in concrete. Roof decking is 9⅝ in seven-ply CLT. Nonbearing walls have steel studs, gypsum, cavity insulation, sheathing, 4 in mineral wool and ventilated panels. |
| [EQUILIBRIUM](https://equilibrium-eq.com/projects/john-w-olver-design-building-university-of-massachusetts/) and [WoodWorks, p. 8](https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=8) | Seven zipper bays at 12 ft centres over an 84 ft hall. Width changes from 54 ft to 33 ft. Eight boundary lines support seven bays. Each hub collects four 9 in diameter glulam struts and four rods. The top members are 18 in deep. |
| [UMass wall erection](https://www.umass.edu/bct/about-us/the-design-building-at-umass-amherst/design-building-virtual-construction-site-visit/exterior/), [panel installer account](https://designandbuildwithmetal.com/featured-projects/alphabetical/umass-amherst-design-building) and [panel system](https://www.newenglandpanelsystems.com/projects/) | Project uses 0.080 in copper-anodized aluminium, equivalent to 2.032 mm. The open joints omit sealant and gaskets. |
| [Dri-Design standard details](https://dri-design.com/hubfs/DD_ARCHITECTURAL%20DETAILS_05-14-24.pdf#page=3) | Typical 1¼ in profile and ½ in horizontal reveal. This is a product detail. The project's shop-drawing revision is unknown. |

## Dimensions that require additional records

The facade module boundaries, window sizes, return lengths and opening trims were scaled from elevations or photographs. Stud gauge, sheet folds, rails, clip profile, air space, membranes, back pans, insulating glass build-up, hardware pattern and penetration lengths are illustrative. The six-flat shanks stand in for threaded fasteners. The model cuts their seats and aligns them with their receiving parts.

The structural schedule uses typical member sizes. Cross sections at individual grid lines, shaft thickness, foundation sizes and positions, exact roof and floor openings, reinforcement, shear connector distribution, steel plates, splices, rod ends, stair supports, garden layers and grading between approaches need the structural and shop drawing sets. The model shows representative shear connectors. The 1½ in rods lie within the published range. It cannot establish connection capacity, deflection, wind or seismic response.

## Reproduction

Run the build from the repository root with `bash scripts/id3-enclosure/rebuild.sh`. The two gravity routes are filtered in both directions through actual mesh contacts. The garden route uses the north support. The west route passes through the timber seats and steel girder above the entrance. For folded panels the parent search prioritizes screws and metal supports over contact with insulation.

`olver-check.py` checks the installed faces, fasteners, hub connections, two-ended struts and rods, column seats and continuous lights before the geometry is packed. Contacts have a 0.15 mm tolerance. The separate pairwise solid test flags intersections larger than 10⁻⁸ m³. These are geometric checks. They do not certify the assembly for construction.
