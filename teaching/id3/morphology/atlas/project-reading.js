(function () {
  'use strict';

  // The numbers refer to local ATLAS_MEDIA entries for the corresponding project.
  const readings = [
    {
      intro: "Darmstadt’s ETA Factory puts a production line and a teaching building under one roof. From the glazed north end, three floors of smaller rooms give way to a machine hall with an uninterrupted working aisle.",
      reading: "Read the building in two directions. Across the section, the paired ribs of a precast Pi unit carry its flange to bearings at the long walls. Along the hall, successive 3 m units set the spacing of joints.",
      question: "Which dimension would change if the production line grew longer?",
      plates: [
        [801, "Building photograph", "Production hall · prefabricated frame and glazed end"],
        [15, "Building photograph", "North gable and the three occupied levels"],
        [1101, "Drawing", "Ground floor at the north end, with the teaching rooms and entry"],
        [901, "Drawing", "Production hall wall and roof bearing · 1:50"]
      ]
    },
    {
      intro: "The Limmattal school extension pairs a science building, wing E, with a stack of sports and performance spaces, wing F. Both face the campus forecourt, but a typical classroom and a double-height court make different demands on their supports.",
      reading: "In E, compare the close spacing of ribs at the facade with the wider interval between inner columns. In a cut through F, the sidewall of the auditorium acts as a deep girder, leaving the court beneath it clear.",
      question: "Where would repeating the science-wing bay put a column in the way?",
      plates: [
        [15, "Building photograph", "Glazing in front of the science-wing facade frame"],
        [909, "Building photograph", "Music-room approach and exposed soffit"],
        [1104, "Drawing", "Science-wing support plan and campus location"],
        [902, "Drawing", "Wing F · transfer through the auditorium storey"]
      ]
    },
    {
      intro: "At Wohnregal, the stair and lift occupy the edge of a Berlin corner site. The ateliers combine work and domestic life. Their internal partitions shift from floor to floor while the stepped south party wall stays aligned.",
      reading: "Precast double tees span about 36 feet between beams on the two glazed facades. Trace the lateral system in plan from the stepped south fire wall to the concrete stair walls at the north end. The joints in the exploded drawing separate the precast panels.",
      question: "Which walls continue through successive floors, and which divisions change with the atelier layout?",
      plates: [
        [914, "Building photograph", "Completed building at the street corner"],
        [915, "Building photograph", "Atelier beneath the double tees"],
        [1101, "Drawing", "Atelier plans from ground to fifth floor"],
        [1801, "Drawing", "South fire wall and north stair walls · paired axonometric and plan"]
      ]
    },
    {
      intro: "Westhaven Park Station brings a twelve-storey apartment tower and a four-storey residential wing together above a street-level base. Their common circulation meets the lower roof where the two building heights diverge.",
      reading: "Compare the breaks between facade panels with the floor lines in section. A bearing panel can receive hollow-core planks at three levels.",
      question: "How many floor joints can you count inside one panel, and where does that repeated wall stop at the low wing?",
      plates: [
        [901, "Building photograph", "Completed street frontage, low wing and tower"],
        [8, "Building photograph", "Tower elevation and stacked openings"],
        [1102, "Drawing", "Fifth floor at the low roof"],
        [905, "Drawing", "Longitudinal section · occupied floors, roof and penthouse"]
      ]
    },
    {
      intro: "At Montpellier, passengers cross the tracks on an elevated concourse and descend through openings to the platforms. The five pale roof vaults can be seen from trains approaching the station.",
      reading: "Across the section, the roof divides into five fields. Along each field, 23 perforated UHPC units bear on steel beams. The passenger deck follows the track and stair layout below.",
      question: "Can you find a platform axis that falls between two roof bearings?",
      plates: [
        [965, "Building photograph", "Five vaults across the tracks"],
        [962, "Building photograph", "Concourse beneath the perforated vaults"],
        [901, "Drawing", "Passenger floor plan · doors, escalators and open light courts"],
        [971, "Drawing", "Section across the five vaults"]
      ]
    },
    {
      intro: "The Paustian showroom puts furniture displays around a tall central opening beside Copenhagen’s harbour. Visitors look across the void from galleries and see the same column family continue outside along the waterfront.",
      reading: "Compare a gallery bay with a bay at the central void. In both, the column head still receives the roof. In only one does a floor arrive partway up the shaft.",
      question: "Which line in the gallery plan marks the change?",
      plates: [
        [901, "Building photograph", "Waterfront colonnade and recessed gallery edge"],
        [17, "Building photograph", "Furniture gallery beside the central opening"],
        [914, "Drawing", "Archive plan of the showroom gallery"],
        [907, "Drawing", "Archive section across the gallery and roof"]
      ]
    },
    {
      intro: "Mülimatt places two large sports halls above a service plinth at the river’s edge. Players need the full width of the floor, while spectators approach from a raised gallery.",
      reading: "One folded frame combines two stanchions and three roof segments to cross 52.6 m. Twenty-seven frames repeat along the courts, and tension in the playing-floor slab closes the horizontal force path between the feet.",
      question: "In section, where does that tie pass relative to the players?",
      plates: [
        [1103, "Building photograph", "Recessed glass behind the folded concrete supports"],
        [911, "Building photograph", "Playing floor and linear soffit panels"],
        [906, "Drawing", "Principal, gallery and basement plans"],
        [1104, "Drawing", "Sections through the courts and the raised gallery"]
      ]
    },
    {
      intro: "At MuCEM’s J4 building in Marseille, a visitor can climb around the museum between the glazed exhibition rooms and the concrete lattice overlooking the harbour. That gap is an outdoor room with its own supports.",
      reading: "In section, follow a gallery floor to a branching column, then find the bracket and hanger at the promenade. The outer perforated screen carries its own weight separately.",
      question: "Which vertical line in the photograph belongs to the ramp, and which belongs to the exhibition floor?",
      plates: [
        [11, "Building photograph", "Harbour light through the outer concrete lattice"],
        [1102, "Construction photograph", "Installed cantilever brackets before the roof screen"],
        [901, "Drawing", "Roof screen · panel setting-out and terrace opening"],
        [1103, "Drawing", "Section A across the low gallery and suspended promenade"]
      ]
    },
    {
      intro: "At the University of Mendoza, teaching studios and a stepped lecture room share an upper plan. An open stair reaches the long gallery, with the concrete lattice standing outside the line of the classroom glazing.",
      reading: "Follow a transverse floor beam to one of the lattice nodes. At the next floor the node shifts sideways as the diagonals meet different partners. The larger V-shaped feet gather the forces near grade.",
      question: "Which crossings actually receive a beam?",
      plates: [
        [902, "Archive photograph", "Faculty of Architecture · period exterior"],
        [1102, "Building photograph", "Open stair beside the gallery landing"],
        [901, "Drawing", "Plan at +3.20 m · workshop, stepped lecture room and gallery"],
        [1101, "Drawing", "Section A–A through alternating flights"]
      ]
    },
    {
      intro: "Two Berlin housing bars face each other across a garden above a shared parking and mobility level. The courtyard galleries lead to through-apartments, whose kitchens and living spaces open toward the common landscape.",
      reading: "Compare the ends of the projecting double tees with the rhythm of the columns. Three 2.50 m-wide units fit across two 3.75 m column intervals. Their common module lets the access gallery widen alongside one apartment and narrow beside another.",
      question: "Where can a gallery edge move independently of a column?",
      plates: [
        [921, "Building photograph", "Occupied garden plateau between the two housing bars"],
        [907, "Building photograph", "Built galleries and exposed lightwell ribs"],
        [905, "Drawing", "Completed housing · mobility-level plan"],
        [1101, "Drawing", "Maisonette upper floor with paired private stair openings"]
      ]
    },
    {
      intro: "La Tête arranges media workplaces around a public courtyard. Its town hall and lobby bring events to the base, while the upper offices pull back to form terraces above the street wall.",
      reading: "Locate the four circulation groups in plan and follow the workplace strip from an inner corridor to a facade. The aluminum fins repeat much more frequently than structural supports.",
      question: "Which lines continue through the floor plan, and which disappear as soon as the facade turns a corner?",
      plates: [
        [902, "Building photograph", "Skygarden · open fins and occupied terrace"],
        [1102, "Building photograph", "Courtyard between the two office wings"],
        [1101, "Drawing", "Office floor with four stair and lift groups"],
        [6, "Drawing", "Building section through the courtyard"]
      ]
    },
    {
      intro: "Houston’s Glassell School of Art meets the sculpture garden with a publicly accessible sloping roof. Inside the L-shaped building, studios occupy the two wings and the stair forum marks their meeting point.",
      reading: "Each perimeter beam collects several hollow-core plank ends before reaching the load-bearing precast wall panels. Compare the changing silhouette in section with the panel heads visible during construction.",
      question: "Where can a large window interrupt the wall while planks continue to bear above it?",
      plates: [
        [8, "Construction photograph", "Precast wall panels during erection"],
        [1103, "Building photograph", "Plaza and the lower end of the sloping teaching wing"],
        [901, "Drawing", "Ground floor · sculpture yard, kiln wing and school"],
        [11, "Drawing", "Sections through the inclined teaching wing"]
      ]
    },
    {
      intro: "The operating building at the front of the Huy Hoang factory campus combines staff dining, product display and training around a shared perimeter. Its upper office pavilion recedes from the edge to expose a garden terrace.",
      reading: "Work inward from the inclined concrete fins to the column axes on the floor plan. Several fins fit along the frontage of an interior bay.",
      question: "At the terrace, which members still carry the occupied floor when the enclosure pulls back?",
      plates: [
        [1102, "Building photograph", "Operating building and garden terrace from above"],
        [7, "Building photograph", "Inclined fins seen from the foot of the facade"],
        [1101, "Drawing", "Fourth-floor plan of the office pavilion and roof terrace"],
        [901, "Drawing", "Section B–B · stepped terraces and three-run core stair"]
      ]
    },
    {
      intro: "At 1111 Lincoln Road, parking decks double as event space above the shops. A pedestrian stair and a vehicle ramp connect levels of different heights, so the garage cannot be read as a stack of identical floors.",
      reading: "The built garage uses continuous, post-tensioned, cast-in-place decks on inclined concrete blades. Precast conversion is a studio exercise. Start with a blade below the event floor and compare it to the plan above.",
      question: "What area of deck can still deliver load to that blade where the ramp cuts through?",
      plates: [
        [1901, "Construction photograph", "Reinforcing cage inside a forked concrete blade"],
        [1188, "Building photograph", "Tall event deck and forked support"],
        [1903, "Drawing", "Lift bank beside the stair at Levels 4 and 5"],
        [1902, "Drawing", "Parking slab and wall intersection · detail 5"]
      ]
    },
    {
      intro: "35 Green Corner fits an archive into a shallow four-level building in Muharraq. On each floor a central service core divides two working rooms, putting each room close to the cast facade and its shutters.",
      reading: "Several sand-cast wall units make the frontage of one room. Compare the plan with the floor-bearing section, then locate the rough relief visible on a lifted unit.",
      question: "Which part must remain thick enough for a floor bearing, and where can the casting change shape for an opening?",
      plates: [
        [8, "Building photograph", "Long archive elevation with cast panels and shutters"],
        [1103, "Construction photograph", "Lifting a cast clear of its bed"],
        [901, "Drawing", "First-floor plan · two rooms and a compact service block"],
        [1101, "Drawing", "Archive-room section · precast unit, topping and footing"]
      ]
    },
    {
      intro: "The Taubman Complex connects campus buildings with laboratories, a shared hall and an elevated route. A stair inside a sculpted shell marks the gateway from the quad.",
      reading: "The construction close-up exposes diagonal webs at the junction of the gateway and the teaching wing. Use the plans to locate that junction, then cut across it using the section through the stair.",
      question: "Which members carry the raised link over the campus path, and which surface encloses the stair beside it?",
      plates: [
        [1500, "Construction photograph", "Teaching wing and gateway during erection, with diagonal webs exposed"],
        [1102, "Building photograph", "West edge of the completed gateway"],
        [801, "Drawing", "Laboratory floors, campus link and longitudinal section"],
        [1101, "Drawing", "Section through the stair inside the orb"]
      ]
    },
    {
      intro: "The Centre Pompidou keeps its museum and library floors open by moving vertical circulation toward the piazza and services to the opposite side. An exhibition can cross several bays without finding a column inside the room.",
      reading: "Two transverse trusses 12.8 m apart bound one bay. Smaller floor members span between them. Trace one truss end onto the cast-steel gerberette, then follow the compression reaction into the column and the tension reaction into the outer tie.",
      question: "Where does each reach the ground?",
      plates: [
        [905, "Building photograph", "Western facade from the piazza"],
        [1104, "Construction photograph", "First end frame under erection"],
        [901, "Drawing", "West elevation · piazza and circulation"],
        [1103, "Drawing", "Main girder · seven panels and twin top chords"]
      ]
    },
    {
      intro: "Healdsburg SHED combines a ground-floor food market and an upper grange for gatherings. The upstairs room opens through the gable, while the market extends toward the creek.",
      reading: "Follow the purlins between two steel portal frames over the grange. Then return to the front edge and find the separately framed upper floor.",
      question: "Which members would still be needed to hold up the roof if the gallery floor stopped one bay earlier?",
      plates: [
        [3, "Building photograph", "Upper grange looking toward the glazed gable"],
        [902, "Construction photograph", "Steel erection · front portal and projecting floor"],
        [901, "Drawing", "Street-level plan · market and creek deck"],
        [903, "Drawing", "Eight components of the prefabricated kit"]
      ]
    },
    {
      intro: "At The Polygon Gallery, visitors enter beneath the projecting exhibition floor. Upstairs, a sequence of north-facing roof lights serves the galleries, while the waterfront event room opens toward the inlet.",
      reading: "A roof post reaches the edge of the elevated gallery floor. Use the erection photograph to follow the deep floor steel back toward the lobby. On the lower plan, compare the plaza-side columns with the dashed outline of the gallery overhead.",
      question: "When the roof post and the lower column are offset, which member carries the reaction between them?",
      plates: [
        [1102, "Building photograph", "Aerial view · plaza, glazed lobby and roof teeth"],
        [5, "Construction photograph", "Deep floor beams projecting over the entry plaza"],
        [1801, "Drawing", "Lower plan detail · plaza-side columns and the floor outline overhead"],
        [1802, "Drawing", "Longitudinal section · six roof teeth above the elevated floor"]
      ]
    },
    {
      intro: "The original New Museum building on the Bowery stacks galleries, classrooms and event rooms around an elevator core. Their offsets create small roof surfaces through which daylight can enter the galleries.",
      reading: "At a setback, trace a perimeter truss into the wall below. The load can turn a corner, and narrow transfer zones use steel plates where there is little room for a diagonal.",
      question: "Where does a projecting corner deliver its load when the wall below is set back? Find the vertically continuous core in the engineer’s framing study.",
      plates: [
        [12, "Building photograph", "Original Bowery building above the neighbouring roofs"],
        [903, "Construction photograph", "Steel skeleton during erection"],
        [904, "Drawing", "Gallery, education and office floor plans"],
        [801, "Drawing", "Building section · west–east"]
      ]
    },
    {
      intro: "The original Sainsbury Centre accommodates an art gallery, school and restaurant in one open volume, with two smaller mezzanines within it. A campus walkway enters from the side while glazing opens the hall at both ends.",
      reading: "The original roof panels attach to the upper chords of the tubular frames. At the scale of one panel, trace the two support lines. At the scale of the hall, find the block-end bracing that stabilises several bays together.",
      question: "Why does a movement joint interrupt the bracing sequence?",
      plates: [
        [8, "Building photograph", "Glazed end wall viewed from the lawn"],
        [902, "Construction photograph", "Lattice roof and columns during erection"],
        [901, "Drawing", "Original hall · main floor and elevated approach"],
        [904, "Engineering drawing", "Stability blocks and expansion joints"]
      ]
    },
    {
      intro: "Pine Bluff’s children’s collection climbs by way of broad story steps to a teen loft. The public entrance sits beneath the underside of that same stepped volume on Main Street.",
      reading: "Above the children’s collection, the deck bears on solid-web beams between transverse steel girders. In the longitudinal section, the level floor rises into story steps whose underside shelters the entrance.",
      question: "Which bearing lies furthest back from the covered corner?",
      plates: [
        [1101, "Building photograph", "Main Street corner below the cantilever"],
        [902, "Building photograph", "Teen loft overlooking the light well"],
        [18, "Drawing", "Ground-floor collection and entrance plaza"],
        [25, "Drawing", "Section through the story steps and entrance"]
      ]
    },
    {
      intro: "Francis A. Gregory Library places reading seats beside a deep diamond-patterned enclosure. Opening the upper floor above the teen reading room gives the two levels a shared view toward the trees.",
      reading: "Follow the glass strip over the south lobby to its two bearings. At the outer edge, the wall head delivers its reaction to several steel diamonds within each frame interval.",
      question: "Which layer would change if the reading room became double-height, and which layer could continue past it?",
      plates: [
        [1101, "Building photograph", "Canopy and mirrored panels at the end wall"],
        [903, "Building photograph", "Double-height teen reading room"],
        [904, "Drawing", "Ground floor · reading and service rooms"],
        [902, "Drawing", "Section through the reading rooms"]
      ]
    },
    {
      intro: "At Future Stitch, workers and visitors take different routes around the production floors. Exterior stairs link the workshops, while a visitor’s path moves through exhibition spaces and reaches the rooftop court.",
      reading: "Compare the angle of a steel V on the facade with the angle of the stair beside it. Successive frames make space for both a sloping flight and a level landing.",
      question: "Which member receives the end of the landing where the walking route turns?",
      plates: [
        [16, "Building photograph", "V-shaped frames around the circulation gallery"],
        [902, "Building photograph", "Stair landing behind the V frames"],
        [1101, "Drawing", "Mezzanine visitor bridge and production-room edges"],
        [6, "Drawing", "Building sections through the factory"]
      ]
    },
    {
      intro: "Levering Trade fits a warehouse and offices onto a tapered industrial parcel. The wider end needs uninterrupted storage space, while a short mezzanine places office activities close to the street entrance.",
      reading: "A bay of the warehouse roof pairs an opaque pitched surface with a translucent high face. Repeating the section brings daylight deep into the working hall.",
      question: "Where does the roof turn as the plan narrows, and what happens to the direction of the trusses there?",
      plates: [
        [902, "Building photograph", "Work hall and office mezzanine"],
        [903, "Building photograph", "Office stair under the steel floor"],
        [7, "Drawing", "Plan at the junction of warehouse and offices"],
        [801, "Drawing", "Office stair to warehouse · longitudinal section"]
      ]
    },
    {
      intro: "The Royal Thai Naval Dockyard’s foundry accommodates a crane and a clear working floor below a shallow gabled roof. Smaller rooms occupy the edges, where folded openings provide light and ventilation.",
      reading: "Find the crane runway below the main roof truss in the photograph. Between adjacent main frames a second, smaller framing rhythm shapes the folded vents.",
      question: "Which member follows the crane’s direction of travel, and which spans across it?",
      plates: [
        [1101, "Building photograph", "Two projecting front hoods above the loading doors"],
        [902, "Building photograph", "Column shoulder at the crane runway"],
        [901, "Drawing", "Ground floor · external folds and internal rooms"],
        [1, "Drawing", "Cross and longitudinal sections through the foundry"]
      ]
    },
    {
      intro: "Peavy Hall brings classrooms, laboratories and offices together around an atrium. At the junction of its wings, the open gathering space demands a wider span than the regular academic floors.",
      reading: "Compare the CLT floor panels on the academic frame with the mass-plywood roof panels bearing directly on deep glulam beams at the atrium. The post-tensioned CLT rocking wall and its steel links form a separate lateral system.",
      question: "Where does a new span require a change of panel family?",
      plates: [
        [3, "Building photograph", "Timber posts around an occupied study area"],
        [902, "Construction photograph", "Rocking walls and exposed steel coupling strip"],
        [1101, "Drawing", "Peavy atrium, stair and academic wing"],
        [903, "Drawing", "Tendon grouping at the monitored CLT wall"]
      ]
    },
    {
      intro: "Southwest Library faces the park with a covered porch. Its two levels share public reading space through a floor opening that reveals the folded timber roof from below.",
      reading: "Two prefabricated half-modules form one gable. The ridge runs along its long dimension, and the valleys identify the edges of successive modules.",
      question: "In the exploded roof and floor drawing, where does the upper reading floor stop while the roof remains continuous?",
      plates: [
        [904, "Building photograph", "Completed gables and flat perimeter roofs"],
        [902, "Construction photograph", "Two porch feet and the canopy head connection"],
        [1102, "Drawing", "Second floor with park seating and open stairwell"],
        [901, "Drawing", "Folded roof and upper floor · typical exploded bay"]
      ]
    },
    {
      intro: "At Dymak Headquarters, workplaces, meeting rooms and a shared showroom wrap a central courtyard. From the court, the visitor sees a continuous ring with an undulating roof line.",
      reading: "Two adjacent radial frames define a wedge that widens toward the outer wall. Forty-four such frames complete the ring, while their head inclinations change.",
      question: "On the plan and transverse section, where does the frame spacing change in width without changing the angle between frames?",
      plates: [
        [3, "Building photograph", "Courtyard and roof profile from above"],
        [902, "Building photograph", "Beam and column head · visible timber interfaces"],
        [1101, "Drawing", "Level 01 · curved courtyard seating and walking aisle"],
        [10, "Drawing", "Cross-section across the ring and courtyard"]
      ]
    },
    {
      intro: "Vennesla Library links the town square with existing cultural facilities. Shelves and sheltered reading seats along the hall’s edge let a group gathering and a single reader occupy very different scales of space.",
      reading: "Trace a glulam rib from its foot to its opposite bearing. Then look between adjacent ribs, where shelving and seats fit against their lower portions.",
      question: "Across ribs 15–19, which change creates a reading cave without interrupting the main roof span?",
      plates: [
        [4, "Building photograph", "Entrance and roof line facing the square"],
        [1103, "Building photograph", "Finished reading caves beside the library shelves"],
        [1102, "Drawing", "Ribs 15–19 · reading caves and collection shelving"],
        [901, "Drawing", "Full rib elevation and joint locations"]
      ]
    },
    {
      intro: "Scion’s innovation hub brings the public through triangular entrances into a tall atrium. Upper workplaces overlook the shared space, exposing the timber frame at the opening in the floor.",
      reading: "The triangulated edge supports the floor perimeter and acts as a bracing system that transfers lateral forces between levels.",
      question: "Which nodes still receive a floor edge beside the atrium, and which continue past the opening?",
      plates: [
        [1102, "Building photograph", "Arrival at the timber lift enclosure"],
        [902, "Building photograph", "The two flights and cantilevered landings"],
        [1101, "Drawing", "First workplace level · lift, breakout and external link"],
        [801, "Drawing", "Scion atrium · longitudinal diagrid elevation"]
      ]
    },
    {
      intro: "Scarborough’s civic library occupies one accessible level beneath four planted roof planes. Enclosed rooms sit inside an otherwise open field of collections, reading places and courtyards.",
      reading: "Find a cluster of splayed spruce legs and trace two of them upward. At a typical junction they reach roof planes at different heights.",
      question: "On the plan, does a change in roof height require a wall beneath it, or can the reading floor continue across the joint?",
      plates: [
        [1103, "Building photograph", "Teen zone looking into the story courtyard"],
        [903, "Building photograph", "Layered roof members above the public floor"],
        [7, "Drawing", "Reading floor, courtyards and enclosed rooms"],
        [1102, "Drawing", "South elevation · roof pitches and public floor"]
      ]
    },
    {
      intro: "At Sargans, four sports courts share a clear hall beside a lower, two-storey service and fitness wing. Both appear in the same transverse cut, making their different spans easy to compare.",
      reading: "Forty closely spaced spruce frames run along the building length. Each carries a narrow roof strip across the much wider court. Locate the line where the tall hall meets the side wing.",
      question: "Which supports continue the frame rhythm there, and where does an intermediate occupied floor arrive?",
      plates: [
        [1102, "Building photograph", "Lower wing against the high sports hall"],
        [1851, "Drawing", "Changing-wing plan · two longitudinal wall fields"],
        [904, "Building photograph", "Built court edge and closely spaced timber knees"],
        [901, "Drawing", "Ground floor · four courts and service wing"],
        [801, "Drawing", "Hall and side wings · dimensioned cross-section"]
      ]
    },
    {
      intro: "Edward J. Ray Hall arranges classrooms and laboratories beside a central circulation and services corridor. A stepped forum at the glazed edge gives the otherwise regular teaching floors a shared gathering space.",
      reading: "The teaching bay is a 10 × 32 ft strip. A single classroom can combine several strips, and long CLT panels can continue past several 10 ft intervals.",
      question: "On the plan, where does the forum opening interrupt that repetition?",
      plates: [
        [11, "Building photograph", "Teaching wing and glazed corner from the campus"],
        [1102, "Building photograph", "Public forum stair at the glazed edge"],
        [1851, "Drawing", "Classroom wing · two concrete stair cores"],
        [904, "Drawing", "Level 2 · offset ends and central recess"],
        [21, "Drawing", "Transverse section through the teaching building"]
      ]
    },
    {
      intro: "At the Olver Design Building, studios flank a shared commons beneath an occupied roof garden. As the commons tapers, the distance that the garden roof must span changes along its length.",
      reading: "Compare a classroom beam with one of the seven timber-and-steel zipper trusses spanning the commons. At one end the truss bears on a glulam column, at the other on a longitudinal steel truss.",
      question: "Which reactions must travel along the room before reaching a vertical support?",
      plates: [
        [17, "Building photograph", "Glazed commons between the academic wings"],
        [906, "Construction photograph", "Glulam lateral bracing · construction"],
        [1851, "Drawing", "Framing plan S102 · seven CLT shaft cells"],
        [901, "Drawing", "Timber column grid · second-floor framing"],
        [904, "Drawing", "Section through the commons and learning courtyard"]
      ]
    },
    {
      intro: "The Kendeda Building places teaching rooms on two levels beside a shared commons. Its west porch extends the public approach under the photovoltaic canopy and down toward the garden.",
      reading: "Follow a strip of nail-laminated decking onto its glulam beam. In the longer teaching-room bays, two steel queen posts and a tension tie increase the structural depth below that beam.",
      question: "In the section, where can the deeper assembly fit while retaining usable headroom?",
      plates: [
        [910, "Building photograph", "Completed building · porch and garden wing"],
        [1102, "Building photograph", "Commons flights, landing and the lower ramp"],
        [905, "Drawing", "Ground floor · entrance foyer and auditorium"],
        [909, "Drawing", "Section perspective · two wings and continuous route"]
      ]
    },
    {
      intro: "At the Honey Exporter’s Licanray offices, the showroom and entrance occupy the open ground level facing the road. A raised strip of offices overlooks the working yard and production sheds.",
      reading: "Compare the photograph of a crossed pine pillar with the cuts through the office floor and stair. A pair of crossing supports on one facade works with the opposite line across the 8 m depth.",
      question: "At what height does the floor meet the inclined members?",
      plates: [
        [1104, "Building photograph", "North elevation after sunset"],
        [1111, "Building photograph", "Layering at a crossed timber pillar"],
        [901, "Drawing", "Upper plan · return stair above showroom"],
        [1101, "Drawing", "Corte C–C · stair from showroom to raised office"]
      ]
    },
    {
      intro: "At Freemen’s School, six straight swimming lanes sit in a rectangular pool sunk partly into the slope. The ridge above drifts diagonally across that otherwise regular plan.",
      reading: "Each glulam portal keeps its two outside bearings as its crown shifts sideways. From one portal to the next, one rafter lengthens as the other shortens.",
      question: "Which roof lines appear diagonal in an interior view even though the portal frames remain transverse to the lanes?",
      plates: [
        [906, "Building photograph", "Diagonal ridge · completed pool hall"],
        [1107, "Building photograph", "Building and surrounding grade at the entrance"],
        [1101, "Drawing", "Lower ground plan · pool, changing rooms and stair"],
        [801, "Drawing", "Pool section · enclosure, pool tank and ducts"]
      ]
    },
    {
      intro: "El Galeno brings staff rooms, storage and horse stalls beneath a long working roof. Cross passages mark the breaks between uses, and the stable turns at the vineyard path.",
      reading: "Use the ground plan to locate where one side of the roof rotates 15 degrees. In the transverse cut, trace the high and low roof edges to their own supports.",
      question: "Which part of the stable can keep its earlier frame rhythm after the two roof halves separate?",
      plates: [
        [911, "Building photograph", "Forked roof in the vineyard landscape"],
        [913, "Building photograph", "Reciprocal braces above the stall partition"],
        [902, "Drawing", "Ground plan and longitudinal section"],
        [1101, "Drawing", "Escantillón 2 · transverse cut through the stable wing"]
      ]
    },
    {
      intro: "The BIP timber addition inserts a shop and administrative floors between two existing houses. Repair and support functions occupy the older buildings alongside it.",
      reading: "The long facade lattices were bolted together from repeated timber pieces. Transverse joists carry precast floor tiles to these lattices, whose inclined members also provide lateral resistance.",
      question: "In the erection photograph, which timber ends are joists, and which continue as part of the facade?",
      plates: [
        [14, "Building photograph", "Timber addition and the neighbouring houses"],
        [1105, "Construction photograph", "Transverse floor joists during erection"],
        [908, "Drawing", "First and second floor · stairs and inward rakers"],
        [4, "Drawing", "Cross-section between the two facade lattices"]
      ]
    },
    {
      intro: "Tamedia’s offices occupy a wide central span beside the river. Narrower edge zones accommodate lounges and open stairs behind a second line of glass.",
      reading: "Four columns divide one transverse frame into spans of 3.2 m, 10.98 m and 3.2 m. Oval longitudinal girders pass through the timber joints and connect successive frame lines.",
      question: "In the plan, where does a lounge interrupt the edge floor while the next frame still stands?",
      plates: [
        [907, "Building photograph", "Northeast street corner"],
        [1105, "Building photograph", "Occupied span between transverse frame lines"],
        [1103, "Drawing", "Office execution plan with the lounge bays"],
        [904, "Drawing", "Transverse section and roof detail"]
      ]
    },
    {
      intro: "In Agordo, exhibitions and performances share a column-free hall beside the mountain slope. The service strip backs into that slope, while the glazed public sides face the landscape beneath a folded eave.",
      reading: "Trace a glulam truss across the 44.8 m hall to the perimeter. Then follow the folded eave lengthwise and compare the inclined supports with the finer curtain-wall mullions.",
      question: "Which line receives a main truss reaction, and which only subdivides the facade?",
      plates: [
        [905, "Building photograph", "Building and mountain slope"],
        [914, "Building photograph", "Completed hall · roof ties and public edge"],
        [909, "Drawing", "Ground-floor plan · entrances and service strip"],
        [1101, "Drawing", "Section B–B′ · service strip and clear hall span"]
      ]
    }
  ];

  function element(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function mediaFigure(plate, record, onOpenPlate) {
    const [index, kind, originalTitle] = plate;
    const title = window.AtlasImperial.text(originalTitle);
    const isDrawing = /drawing/i.test(kind);
    const figure = element('figure', isDrawing ? 'pr-figure pr-drawing' : 'pr-figure');
    const button = element('button', 'pr-zoom');
    button.type = 'button';
    button.setAttribute('aria-label', 'Enlarge ' + kind.toLowerCase() + ', ' + title);
    const picture = element('img');
    picture.src = record.image;
    picture.alt = title;
    picture.loading = 'lazy';
    picture.decoding = 'async';
    const affordance = element('span', 'pr-expand', '↗');
    affordance.setAttribute('aria-hidden', 'true');
    button.append(picture, affordance);
    button.addEventListener('click', () => onOpenPlate(index));
    const caption = element('figcaption');
    caption.append(element('span', 'pr-kind', kind), element('span', 'pr-caption', title));
    figure.append(button, caption);
    return figure;
  }

  function mount(host, id, onOpenPlate) {
    if (!host) return;
    const reading = window.AtlasImperial.normalize(readings[Number(id) - 1]);
    const records = window.ATLAS_MEDIA && window.ATLAS_MEDIA[Number(id)];
    if (!reading || !records) {
      host.replaceChildren();
      return;
    }

    const section = element('section', 'pr-reading');
    const title = element('h2', 'pr-heading', 'Project introduction');
    title.id = 'project-introduction-' + Number(id);
    section.setAttribute('aria-labelledby', title.id);

    const text = element('div', 'pr-text');
    const introduction = element('div');
    introduction.append(title, element('p', '', reading.intro));
    const interpretation = element('div');
    interpretation.append(element('h3', 'pr-heading', 'Reading the structure'), element('p', '', reading.reading));
    if (Number(id) === 16) {
      const study = element('a', 'abutton', 'Inspect the gateway, truss joint and stair in 3D');
      study.href = 'course-files/taubman-inspection.html';
      interpretation.append(study);
    }
    text.append(introduction, interpretation);

    const mediaHeading = element('h3', 'pr-media-heading', 'Photographs and drawings');
    const grid = element('div', 'pr-grid');
    const byIndex = new Map(records.map(item => [item.index, item]));
    reading.plates.forEach(plate => {
      const record = byIndex.get(plate[0]);
      if (record && record.image) grid.append(mediaFigure(plate, record, onOpenPlate));
    });

    const question = element('p', 'pr-question');
    question.append(element('strong', '', 'Check the bay'), document.createTextNode(' ' + reading.question));
    section.append(text, mediaHeading, grid, question);
    host.replaceChildren(section);
  }

  function platesFor(id) {
    return (readings[Number(id) - 1]?.plates || []).map(([index, kind, title]) => ({
      index, kind, title: window.AtlasImperial.text(title)
    }));
  }

  window.ProjectReading = Object.freeze({ mount, platesFor });
})();
