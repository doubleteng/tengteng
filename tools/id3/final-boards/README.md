# ID3 final board review · 8 December 2026

The review covered seven PDFs, eight JPEG files and one PNG across ten projects. Two of Madison’s JPEGs are identical. Amelia Day’s and Ayden Key’s statements reproduce the text on their first sheets. James Skinner’s title and statement come from his separate Word document. The other statements are edited summaries. The gallery has twelve student models and one additional board-only statement. Keep source boards and native model files outside this public repository.

## Decisions by project

| Project | Plan and door decisions | Finish decisions |
| --- | --- | --- |
| The Concordia | Retain existing openings at the two stairs and around the court. Check the folded perimeter against sheet 2. | Warm white satin aluminum on the clad precast walls. |
| The Mosaic Center | Sheet 3 shows separate mechanical and electrical room entrances. Remove the redundant side opening from the native copy and keep both room doors and the workshop pair. | Four amber to honey copper tones on the folding panels. |
| Common Grounds + Market | Sheets 1 and 3 show two switchback stairs. Replace both solid placeholders, cut the slabs and add eight stair door groups to the existing 21. Fit the north event landing around the glulam diagonal. Retain both auditorium seating aisles with intermediate steps. | Exposed glulam, dark trusses and satin aluminum fins. The combined panel mesh approximates the screen finish. Individual perforations are not modeled. |
| Curbside Commons | Retain both stairs, the atrium and the revised west platform. The five bounded slab levels and the lobby stair support walking. The north third-floor door opens clear of the flight. | Oak floors, glossy dark gray steel and mullions, segmented fired terracotta screens and pre-oxidized rust-red corrugated steel on the roof, market canopy and opaque red panels. |
| SOLFOLD | Plans and assembly drawings support the project statement. No matching student model was available for a spatial comparison. | Exposed timber and photovoltaic canopies are described in the statement. |
| Kerrytown Open Exchange | The exploded plans confirm the two glazed halls, gallery, upper teaching and administrative spaces and basement. Retain the Rhino basement depth of 14 ft (board 13 ft 9 in) and 903 PV modules (board 924). Keep the 45 door groups and add fixed frames and moving brass hardware. | Oak on four slab levels, handrails at switchback stairs, outside stairs, site steps and ramp, and 51 small pendants in eight spaces. Preserve four red copper tones and both glazing types. |
| The Ridge | The composite board confirms the two restroom banks, classroom and office layout and west hall doors. Restore 36 supported door groups. Keep both split landings at +10 ft and +15 ft. | Pale steel and patterned light aluminum panels. |
| Farmers Market Proposal · Madison Pounall | The floor axonometric matches the north service rooms. Retain the four doors from the current native file. Their precise swing directions are not legible on the boards. Keep the south platform clear. No project title was legible. | Use a warm exposed timber grid with charcoal metal louvers and panels. |
| M.tI.mber | Keep 51 door groups and fit a missing basement stair door using its counterpart one floor up. Stop the two west battens at the four entrance frames and remove the duplicate stair infill from view. | Keep the glulam frame, CLT, timber screens and 997 PV modules. Add oak flooring and small clusters of pendants and acoustic baffles. |
| Arboreal Frame | Update the text only. Keep the model, cameras, cover, lighting and floors from 557ecfa. | No finish edits. |
| The Hex | Compare the two bars, slot and upper court with sheets 1–2. Keep modeled lobby and core openings. Do not treat an empty elevator shaft as a route. | Sheet 3 identifies the hexagonal frames as aluminum. Retain the precast double tees, opaque infill and vertical fins as distinct systems. |

Evan Bergsma and Caleigh Bovensiep had no new final board in the reviewed folders. They retain their previous models and catalog entries.

## Amelia Day · Curbside Commons

The December 8 revision combined floor plates, columns and frame surfaces in one open shell. The gallery model separates the five floor levels from the columns, girders, beams, bracing, rafters and flat roofs. The upper platform and its glass guards follow the revised model. The 12 mm oak finish follows the slab polygons, including the edge of the atrium. The upper flights distribute the last high riser across their treads. The short brace at the north doors ends at a jamb clear of both entrances.

Sheets 2 and 3 locate the café, both seating layouts, studios, teaching rooms, meeting room, reception and workstations. The general support area has movable shelving. The 54 interactive door groups include the four paired west entries, lower stair doors, five additional fourth-floor openings and sixteen washroom cubicles. The stair and ramp rails follow the tread and landing profiles. The canopy knee braces join existing column flanges and girder seats. The roof skins follow the folded planes and leave the original rooflights and solar modules in place.

The 1.2 × 9.6 inch horizontal mullions follow the vertical profile and the actual panel heads and sills. Pressure plates, gaskets and projecting supports separate the fired wave units. Existing balcony and atrium glazing carries new cap rails. Glass guards protect the café overlook and upper gallery. Five fixed door assemblies face the circulation hall on the west side of the closed elevator shaft. The landing positions are inferred from the slab elevations and do not trigger the door interaction.

The instructor-directed interior study adds 556 white lining faces behind the opaque wall panels and returns. White soffits stop at the rooflight openings. The five levels have 53 local ceiling rafts. The large hall has seven pairs of illuminated acoustic waves, the small hall has five pendant rings and the atrium has 21 opal drops. These additions are conceptual. Hangers indicate attachment positions without specifying structural capacity or acoustic performance.

The steel profiles interpret the original grids, depths and roof slopes for architectural review. They have not been sized by structural analysis. Keep the existing canopy girders, purlins, plates and glazing profiles in their original roles.

## Bryce Butler · circulation

Stair 1 joins basement storage, staff lounge, classrooms and the covered terrace. Stair 2 joins the lobby, the two event halls and the public room on the roof. The floor elevations come from the registered Rhino file. The partitions follow the plans. The individual tread spacing, rail profiles and the shift of the north hall door around the existing diagonal are modeled interpretations. The two separate roof-room openings through the fixed clerestory remain outside this stair revision.

The original seating tiers are still in place. Both outer aisles have intermediate treads. The floor finish stops at the new west stair openings. The roof structure remains visible above the top landings. Test the routes in both directions with the gallery walking controller and the eight new doorway groups open.

## James Skinner · M.tI.mber

The four interior floor finishes follow the modeled slab edges. The west portico, open terraces, atrium void and stair openings stay clear. The Rhino copy keeps the uncut rails and extra infill on hidden reference layers. The site uses simplified fasteners. The paired leaves retain their original pulls and share one interaction per opening.

The exhibition model adds 57 brass and opal pendants and 57 curved felt baffles across the event hall, atrium, balcony, south hall, entrance and upper galleries and meeting room. Their spacing follows the available supports and keeps the rooflights clear. These additions illustrate a design option. Acoustic performance has not been measured.

## Verification

The gallery contains 467 interactive doorway groups. Paired leaves can share a group. Each group passed an open and close cycle, an approach from a supported position and a local crossing with the walk collision code. This measures local passage, not end-to-end accessibility or a count of every drawn swing. Model hashes, source model fingerprints, light volumes, floor sidecars and cover URLs are checked by the tests.

Run from the repository root with `node --test tools/id3/final-boards/*.test.mjs tools/id3/interior-doors/*.test.mjs tools/id3/performance/spatial-draws.test.mjs`. The earlier drawing pass and wall rollback are historical baselines. Rebuilding them alone will revert the final-board selections.
