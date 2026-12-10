# Enclosure geometry checks

Run from the repository root with Node 22 or later and Python with NumPy and manifold3d 4. All lengths are metres and all volumes are cubic metres. The exporter builds the same cases, variants and geographic registrations as the handbook.

```sh
node tools/enclosure-geometry/export.mjs
python tools/enclosure-geometry/clash.py
python tools/enclosure-geometry/bake.py
FITTED=1 node tools/enclosure-geometry/export.mjs
python tools/enclosure-geometry/clash.py
python tools/enclosure-geometry/unit-audit.py
```

The first pass measures solid intersections in the source model. The compiler cuts the named receiving surfaces in `interfaces.py` and saves re-usable, compressed meshes by project. It declines destructive cuts and checks that each result is a closed solid before storing it. Bearing faces and bores drawn from indicative construction geometry retain the source model's dimensional uncertainty.

The second pass measures the resulting installed solids and each selectable panel assembly. The panel check evaluates installed positions and four intermediate or fully exploded positions. The summary reports intersections exceeding both 1 mm³ and 0.01% of the smaller constituent solid. The broad phase requires at least 0.01 mm overlap on each coordinate axis. Shared faces have zero intersection volume. Alternative whole-building and detail representations of primary framing are evaluated separately. A reported intersection is a geometric finding. A bearing, embed or monolithic concrete junction requires interpretation against its construction record.
