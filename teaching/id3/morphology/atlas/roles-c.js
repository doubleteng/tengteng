(() => {
  const roles = window.ATLAS_DIAGRAM_ROLES ||= {};
  const named = (...names) => {
    const members = new Set(names);
    return part => members.has(part.name);
  };
  const documentedLateral = id => part =>
    Boolean(window.ATLAS_LATERAL?.[id]?.matches?.(part));

  roles[15] = {
    slab: named("Building base", "Precast sand-cast floor unit",
      "Site-cast slab around stair and lift openings", "Site-cast topping on floor units",
      "Quarter-turn landing in middle core"),
    // The plans locate bearing walls, without identifying which stabilize the building.
    lateral: documentedLateral(15)
  };
  roles[16] = {
    // The internal-valley and gateway pieces use the same structural deck section
    // as the teaching floor, including the cutouts around the shroud.
    slab: named("Entrance-level circulation floor", "Floor or roof cutaway panel",
      "Gateway deck around opening", "Roof covering to internal valley",
      "Shared circulation landing", "Landing to campus circulation", "Outer return landing in orb"),
    // The deep edge trusses are documented transfer members.
    lateral: documentedLateral(16)
  };
  roles[17] = {
    slab: named("3.2 × 6.4 m reinforced-concrete floor unit", "Piazza landing link, schematic"),
    // The outboard vertical tie balances the gerberette. The façade rods and gable
    // crosses are the documented bracing. The diaphragm links collect horizontal load.
    lateral: documentedLateral(17)
  };
  roles[18] = {
    slab: named("254 mm structural concrete ground slab", "Street-level creek deck",
      "Terrace deck", "Upper floor deck", "Turning landing"),
    // The insulated roof panels are the enclosure. The rigid portal frames span across the hall.
    lateral: documentedLateral(18)
  };
  roles[19] = {
    // Patkau's detail section identifies an acoustic steel deck within the roof build-up.
    slab: named("Gallery floor deck and topping", "Ground-level floor beneath cantilever",
      "Opaque roof slope", "Flat end-roof deck"),
    // The engineer identifies the elevator walls. The plaza truss supports the overhang.
    lateral: documentedLateral(19)
  };
  const perimeterConnections = named("Wall-brace crossing gusset, schematic",
    "Gusset interface, schematic", "Intermediate perimeter floor chord");
  const newMuseumWallTruss = documentedLateral(20);
  roles[20] = {
    slab: named("Basement auditorium floor", "Lobby floor over basement hall", "Floor or roof deck",
      "Mechanical floor over multipurpose room", "Office floor over education"),
    lateral: part => newMuseumWallTruss(part) || perimeterConnections(part)
  };
  roles[21] = {
    slab: named("Concrete basement floor, interpreted extent", "Main gallery floor", "Mezzanine deck",
      "Campus walkway", "Elevated approach from campus", "Entrance turning landing"),
    // Roof cassette samples and the wall panels are the removable enclosure.
    lateral: documentedLateral(21)
  };
})();
