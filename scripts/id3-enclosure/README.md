# Enclosure models

From the repository root, install the Python packages from `scripts/id3-enclosure/requirements.txt` in a virtual environment and run `bash scripts/id3-enclosure/rebuild.sh`. Use Node 24 or later, Python 3.11 or later, and a C++17 compiler. Set JOBS to limit parallel work. The temporary build directory holds intermediate meshes and contact graphs.

The case and zone generators use metres. Each detailed section replaces its corresponding wall volume. The compiler retains the complete floor, fits intersecting solids, separates disconnected material, and keeps inner shells with the solid they enclose. Mesh prototypes are stored without translation. A component id points to its prototype, origin, mounting neighbors and next contact toward the frame. Paired panels, layer views and attachment views use the same installed ids.

The checks reject an unsupported component, missing panel, missing floor, discontinuous example route, unclosed solid, or pairwise intersection above 1e-8 cubic metres. Contact tolerance is 0.15 mm. The column test checks horizontal end faces at the top and bottom of vertical and inclined supports over 1.1 m tall, except at the lowest datum. Structural checks are geometric. They do not establish stiffness, capacity, fastener design or the exact location of undocumented connections.

### Interpreting the geometry

The model is a teaching reconstruction. The drawings linked from each project govern dimensions where available. Undocumented wall layers, fixings and member spacing are schematic. In particular, the Olver and Springsteen bracing bays, Evergreen hanger positions, Tortosa beam lines between axes and the 90/100 and Biberach opaque wall backing require construction drawings for exact placement. The Spiez wall build-up follows the published timber section. The roof topping is simplified.

The section viewer intersects the installed geometry with a prism behind the selected face. For composite solids, a local section can expose additional plies within the original thickness. A glass cavity stays empty. A cut member can extend back to the bearing in Attachment. The selected unit, including all of its plies, retains its identity across both views.

The pull-apart slider multiplies a common normal by the travel of each installation plane. Connected returns, fastener parts and interlocking profiles can travel together. The interaction tests compare front and rear faces in the original coordinate system independently of the assigned movement ranks.

The Barnes light box uses laminated translucent glass. The archive spine carries terracotta and Evergreen's roof pergola carries photovoltaic panels. The section viewer illustrates the internal split of those assemblies within the available thickness. The number and location of carrier rails, spacer width, division of the glass thickness, back layer and cell laminate are schematic. A monolithic piece may lift away from its support without separating into thinner skins.
