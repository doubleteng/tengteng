# ID3 interior display and floor finish

The viewer partitions large, static source draws into 8 m spatial cells and compacts them into one `BatchedMesh` per original material draw. This path requires WebGL 2 and `WEBGL_multi_draw`; other renderers retain the source draws. Original meshes remain the collision and section sources. Operable door geometry is excluded. Batch disposal releases its matrix and indirect textures. Glass sheets use one double-sided pass. Door shadows refresh at most four times per second during motion, plus the final pose; street frames share the viewer's render accounting.

`render-comparison.json` records identical camera frusta before and after the change for 11 published student projects. It includes the former prefix/suffix range clipping. Interior triangle submissions decrease 6–77% across the sampled views, with no increase in batched calls. Exact triangle identity was checked for every partitioned mesh, including normalized interleaved source attributes. These are submission estimates, not measured GPU frame rates: the available browser used the software fallback.

All 11 projects have a source-hash-bound floor sidecar. The finish uses a shared matte oak texture and a thin top surface clipped to existing slab footprints. Source openings remain open, structural undersides retain their materials, and the Interior / Wood flooring layer is omitted by structural isolation. Precast double-tee flanges are included for Donovan. Existing wood-floor footprints are retained for Ava. Madison's exterior plate geometries and Bryce's roof plate are excluded. Basement slab footprints are retained. The source Rhino/GLB assets and their source hashes are unchanged; this release changes the online display and camera editor.

`floor-coverage.json` records the 54 finish surfaces. Together with the texture, the compressed additions total approximately 140 KB. `door-regression.json` compares the same physical routes to the preceding release: all 407 groups cycle with F, with unchanged crossing results. The generic straight-crossing probe misses two Caleigh routes both before and after this release.

Validation:

```sh
node --test tools/id3/performance/spatial-draws.test.mjs tools/id3/interior-doors/picking.test.mjs tools/id3/interior-doors/walk-support.test.mjs
python tools/id3/performance/build-floors.py --models SOURCE_GLB_DIRECTORY --output FLOOR_SIDECAR_DIRECTORY --review REVIEW_DIRECTORY
```

The floor builder requires NumPy, SciPy, Shapely 2.1+, and Matplotlib. It produces review plans and preserves the source model digest in each sidecar. The source candidates and explicit exclusions are versioned next to the builder. Visual review covered the source plan footprints for every project and the rendered Madi classroom/doorway.
