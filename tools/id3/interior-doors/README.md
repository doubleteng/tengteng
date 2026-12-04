# ID3 interior door recovery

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
