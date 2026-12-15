# Calgary Central Library

Run the generator from a checkout with the handbook symlink and compiled contact library set up by rebuild.sh. Run calgary-check.py on unified/components/calgary-library_building.json after generation. The 3D views, selection and teaching sequences all use the packed solids.

## What the sources establish

- [Entuitive](https://www.entuitive.com/projects/calgary-new-central-library) gives a clear rail span of approximately 12 m. The [construction account](https://media.acm.s3.amazonaws.com/2016/ACM_160301TS.pdf#page=43) describes 53 double tees. Both ribs touch both supporting walls.
- [Canam](https://www.canam.com/en/project/calgary-central-library/) reports five multistorey trusses. [CCE, 2019, p. 34](https://www.canadianconsultingengineer.com/wp-content/uploads/2019/10/CCE_OctNov-2019_Digital-Edition.pdf#page=34) describes a 55 m curved truss supporting a 30 m truss and a 10 m overhang. These dimensions constrain the reconstructed axes. Node spacing, bearing locations, webs, cross sections and stairs remain approximate.
- The plan coordinates, column outlines and photographed motif fields in calgary-survey.json retain the drawing registration from the earlier handbook. The three cores and the changing atrium opening come from [project drawings](https://drive.google.com/drive/folders/1gingdnhjuaZcOEGqQyhlTaLl0PS23R7B). Floor elevations, roof fall, supports below the concrete floors and the path of the atrium flights are teaching assumptions. Foundations and track equipment are outside this model.
- [Ferguson](https://ferguson.ca/projects/new-central-library/) describes a custom unitized facade. [CMLC](https://www.calgarymlc.ca/articles/new-central-library-curtain-wall-installation-begins) gives a size range up to 2.7 × 9.1 m. [Vitro](https://projects.vitroglazings.com/calgary-central-library) reports 462 units and a 60/40 metal/glass mix. Published counts vary. The model has 464 framed bays including six directly studied units. The count follows plan lengths and course breaks. On faces outside the surveyed street field the glass locations are inferred to match the overall area ratio. The individual lite spacing, metal core, split jamb, receiver and anchor profiles are illustrative. The two cavities and three lites are separate solids.
- [StructureCraft](https://structurecraft.com/projects/calgary-central-library) describes the cedar arch. Its two exposed approaches use representative curved strips on shaped ribs and hangers. These are reduced-density teaching panels. The full batten fabrication schedule, interior wood lining and individual concealed connections are unresolved.

The contact graph checks geometric continuity. It does not calculate forces, capacity or deflection.

## Attachment study

Each cassette owns two bearing seats at one floor and two open-ended guides at a different elevation. A T-shaped tongue can slide vertically while its front and back faces transfer out-of-plane reactions. The lowest course hangs from the floor above, with wind posts returning to the steel framing. The top course uses a rail between jambs at roof level. The model stops at the structural face and omits anchor embedment. These are illustrative mechanisms. Ferguson's project record does not specify these details. See [ABAA movement guidance](https://www.airbarrier.org/wp-content/uploads/2020/09/D-115-032-rev-0-ABAA-Guidelines-Curtainwall-FINAL-2020.08.02.pdf) for general curtain-wall movement considerations.

Attachment includes the complete hardware group for the selected frame. Following one successor from the frame gives only one of the two gravity paths. The contact test checks both paths and both guides. The selection test also checks their visibility after the wall cut.
