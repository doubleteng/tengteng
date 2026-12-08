# ID3 gallery walls and doors

## Current gallery

The [final board review](../final-boards/README.md) confirms 380 interactive groups. It supersedes the wall review for Bryce, Eva and Madison.

## Wall review at 557ecfa

Use student Rhino geometry for walls, partitions and openings. An earlier drawing can help identify a modeled object. It cannot establish a missing wall or justify cutting a new opening.

The wall review covered all eleven student projects. Evan, Eva, Bryce and Madi had drawing-derived partitions or cubicles. Hannah and Madison had unsupported openings. The other five models remain unchanged. The corrected gallery has 321 interactive door groups. All were tested from supported standing positions with the viewer's picking and collision code. This checks operation from at least one side of each group, without claiming a complete route through every opening.

Evan's 37 original interior wall objects and the restored gallery layer each yielded 3,688 triangles. With both models registered to the site, the largest sampled surface distance in either direction was 1.03 mm, measured at vertices and triangle centers. The optional door detail file separates seven existing glazed leaves and attached hardware for animation. The building includes the original partition geometry even when this detail file is unavailable.

To reproduce the six corrections, extract the registered model files from commit `5540df88231802c2dc4580a76b18bd158760894a` into a separate baseline directory. Use the filtered rebuild below. The original mapping files still contain the superseded drawing-derived additions. Regenerate affected light volumes, floor finishes, cover images, saved cameras and catalog versions when changing an export.

```sh
node tools/id3/interior-doors/rhino-walls.mjs baseline output
node --test tools/id3/interior-doors/*.test.mjs
```

## Historical door pass

The counts and source notes below, including the archived audit, validation and native parity reports, describe commit `87b193b` before the wall review. Keep them for provenance only.

The eleven published student models contain 407 operable doorway groups after this revision, compared with 225 before it. Paired leaves may share one F interaction. All 407 groups pass a closed / open / closed interaction cycle and a walking check at the modeled floor elevation. Short, offset or stepped approaches supplement the straight-route tests at narrow compartments and stair landings.

`audit.json` records the drawing basis, floor-by-floor counts, original modeled leaves recovered, reconstructed leaves, and unresolved drawing/model differences. `validation.json` records final model hashes and runtime checks. `native-parity.json` records the independent comparison between the Rhino geometry and the web primitives. Source models with geometry changes were updated in their existing Drive files.

The mappings are tied by SHA-256 to the model assets from commit `5540df88231802c2dc4580a76b18bd158760894a`. Run the geometry transformation from the repository root with:

```sh
node tools/id3/interior-doors/bake.mjs baseline.glb.gz tools/id3/interior-doors/mappings/caleigh-bovensiep.json recovered.glb.gz
node tools/id3/interior-doors/picking.test.mjs
node tools/id3/interior-doors/walk-support.test.mjs
```

The bake command preserves the baseline source fingerprint. Release packaging replaces `extras.sourceSHA256` with the hash of the corresponding updated Rhino file, then regenerates light volumes and cover images. Do not reuse a mapping against a different baseline: the input hash check intentionally rejects it.

Door picking uses the actual leaf triangles, including oblique and thin leaves. Fixed walls occlude interaction. Door movement includes attached hardware, and the visitor collision test follows the actual swept leaf surface. Edge support follows sloped panels without extrapolating above the physical edge at a low doorway.

Each model includes an **Interior doors** saved view. Select it, focus the viewer, press **Enter** to begin walking, then **F** to operate the door. Existing orbit, section, material, isolation and walking controls remain available.
