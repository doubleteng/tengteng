# Enclosure models

From the repository root, install the Python packages from `scripts/id3-enclosure/requirements.txt` in a virtual environment and run `bash scripts/id3-enclosure/rebuild.sh`. Use Node 24 or later, Python 3.11 or later, and a C++17 compiler. Set JOBS to limit parallel work. The temporary build directory holds intermediate meshes and contact graphs.

The case and zone generators use metres. Each detailed section replaces its corresponding wall volume. The compiler retains the complete floor, fits intersecting solids, separates disconnected material, and keeps inner shells with the solid they enclose. Mesh prototypes are stored without translation. A component id points to its prototype, origin, mounting neighbors and next contact toward the frame. Paired panels, layer views and attachment views use the same installed ids.

The checks reject an unsupported component, missing panel, missing floor, discontinuous example route, unclosed solid, or pairwise intersection above 1e-8 cubic metres. Contact tolerance is 0.15 mm. The column test checks horizontal end faces at the top and bottom of vertical and inclined supports over 1.1 m tall, except at the lowest datum. Structural checks are geometric. They do not establish stiffness, capacity, fastener design or the exact location of undocumented connections.
