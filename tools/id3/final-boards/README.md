# ID3 final board review · 8 December 2026

The review covered seven PDFs, eight JPEG files and one PNG across ten projects. Two of Madison’s JPEGs are identical. Design statements are edited summaries. The gallery has eleven student models and one additional board-only statement. Keep source boards and native model files outside this public repository.

## Decisions by project

| Project | Plan and door decisions | Finish decisions |
| --- | --- | --- |
| The Concordia | Retain existing openings at the two stairs and around the court. Check the folded perimeter against sheet 2. | Warm white satin aluminum on the clad precast walls. |
| The Mosaic Center | Sheet 3 shows separate mechanical and electrical room entrances. Remove the redundant side opening from the native copy and keep both room doors and the workshop pair. | Four amber to honey copper tones on the folding panels. |
| Common Grounds + Market | Sheets 1 and 3 show two switchback stairs. Replace both solid placeholders, cut the slabs and add eight stair door groups to the existing 21. Fit the north event landing around the glulam diagonal. Retain both auditorium seating aisles with intermediate steps. | Exposed glulam, dark trusses and satin aluminum fins. The combined panel mesh approximates the screen finish. Individual perforations are not modeled. |
| Curbside Commons | Use the revised Rhino site, steps, slab and canopy supports in their native coordinates. The four exterior door groups meet the new landings. Keep the 23 interior groups aligned with the openings on sheets 2 and 3. | Fired terracotta across the flat and sculpted strips, with pale steel at the new vertical framing. |
| SOLFOLD | Plans and assembly drawings support the project statement. No matching student model was available for a spatial comparison. | Exposed timber and photovoltaic canopies are described in the statement. |
| Kerrytown Open Exchange | The exploded plans establish stacked uses and entrances. Keep actual door openings where swings are indistinct. | Four red copper finishes, darker portals and separate translucent and clear glazing. |
| The Ridge | The composite board confirms the two restroom banks, classroom and office layout and west hall doors. Restore 36 supported door groups. Keep both split landings at +10 ft and +15 ft. | Pale steel and patterned light aluminum panels. |
| Farmers Market Proposal · Madison Pounall | The floor axonometric matches the north service rooms. Retain the four doors from the current native file. Their precise swing directions are not legible on the boards. Keep the south platform clear. No project title was legible. | Use a warm exposed timber grid with charcoal metal louvers and panels. |
| Arboreal Frame | Update the text only. Keep the model, cameras, cover, lighting and floors from 557ecfa. | No finish edits. |
| The Hex | Compare the two bars, slot and upper court with sheets 1–2. Keep modeled lobby and core openings. Do not treat an empty elevator shaft as a route. | Sheet 3 identifies the hexagonal frames as aluminum. Retain the precast double tees, opaque infill and vertical fins as distinct systems. |

Evan Bergsma and Caleigh Bovensiep had no new final board in the reviewed folders. They retain their previous models and catalog entries.

## Bryce Butler · circulation

Stair 1 joins basement storage, staff lounge, classrooms and the covered terrace. Stair 2 joins the lobby, the two event halls and the public room on the roof. The floor elevations come from the registered Rhino file. The partitions follow the plans. The individual tread spacing, rail profiles and the shift of the north hall door around the existing diagonal are modeled interpretations. The two separate roof-room openings through the fixed clerestory remain outside this stair revision.

The original seating tiers are still in place. Both outer aisles have intermediate treads. The floor finish stops at the new west stair openings. The roof structure remains visible above the top landings. Test the routes in both directions with the gallery walking controller and the eight new doorway groups open.

## Verification

The gallery contains 388 interactive doorway groups. Paired leaves can share a group. Each group passed an open and close cycle, an approach from a supported position and a local crossing with the walk collision code. This measures local passage, not end-to-end accessibility or a count of every drawn swing. Model hashes, source model fingerprints, light volumes, floor sidecars and cover URLs are checked by the tests.

Run from the repository root with `node --test tools/id3/final-boards/*.test.mjs tools/id3/interior-doors/*.test.mjs tools/id3/performance/spatial-draws.test.mjs`. The earlier drawing pass and wall rollback are historical baselines. Rebuilding them alone will revert the final-board selections.
