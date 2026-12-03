# Student gallery covers

Every student shares one camera in the registered Kerrytown coordinate system. The camera target, orthographic field approximately 433 ft 1 in wide, 142° model-north azimuth, 43° elevation and 1092 × 656 raster are fixed in `camera.json`. Each proposal keeps its authored scale in the shared city. The renderer reuses the production district, proposal materials, glazing treatment and film lighting; all ten thumbnails use the same daylight and exposure.

Use Blender 4.3 or later and a Python environment with Pillow, NumPy and `oidn==0.2.1`. From the repository root, run

```sh
python tools/id3/gallery-covers/render.py teaching/id3/models/ava-barbat.glb.gz teaching/id3/models/ava-barbat.webp
```

For another student, substitute their registered GLB and WebP filenames. A newly registered model should sit on the shared site when rendered through this camera. If a model falls outside the frame, first verify its unit conversion and site registration. To intentionally change the common camera, regenerate all student covers together.
