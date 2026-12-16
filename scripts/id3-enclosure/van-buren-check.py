"""Verify direct face contacts, including members outside the example wall."""
from pathlib import Path
from collections import Counter
import json
from solve import make, start

file = Path('unified/components/van-buren.json')
parts = json.loads(file.read_bytes())
adj, loose, islands = json.loads(file.with_suffix('.contact').read_bytes())
assert not loose and not islands

def contacts(i, *names):
    return {j for j in adj[i] if parts[j][1] in names}

totals = Counter(p[1] for p in parts)
for i,p in enumerate(parts):
    name = p[1]
    if name=='Cross beam':
        assert len(contacts(i,'Canopy girder'))==2 and len(contacts(i,'Roof deck'))==1
    if name=='Canopy girder':
        assert len(contacts(i,'Head plate'))>=2
    if name=='Steel column':
        for plate,support in [('Head plate',('Canopy girder',)),('Base plate',('Interior floor','Column bearing at grade'))]:
            j, = contacts(i,plate)
            assert len(contacts(j,*support))==1
    if name=='Notched precast concrete':
        assert len(contacts(i,'Interior floor'))==1
    if name.startswith('Anodised aluminium face'):
        rails = contacts(i,'R4-500 aluminium perimeter extrusion')
        assert len(rails)==2
        for rail in rails:
            seats = contacts(rail,'Concealed receiver')
            assert len(seats)==2
            for seat in seats:
                bolt, = contacts(seat,'Receiver anchor')
                wall, = contacts(bolt,'Notched precast concrete')
                assert wall in contacts(seat,'Notched precast concrete')
                assert all(parts[j][11]==p[11] for j in (rail,seat,bolt))
    if name=='Flush patterned glazing':
        jambs = contacts(i,'Window frame jamb')
        assert len(jambs)==2 and len(contacts(i,'Window frame transom'))==2
        assert all(len([t for t in contacts(j,'Window frame seat') if parts[t][11]==p[11]])==2 for j in jambs)
    if name=='Rooflight trimmer':
        assert contacts(i,'Roof deck') and contacts(i,'Rooflight curb')

# The roof opening includes the trimmer width. Keep this full prism clear below.
openings = [make(p[9]) for p in start('unified/raw/van-buren.json')[2] if p[1]=='Roof opening tool']
frame = [make(p[9]) for p in parts if p[1] in ('Wall head closure','Cross beam','Canopy girder')]
assert len(openings)==totals['Rooflight']==45
for opening in openings:
    top = opening.bounding_box()[-2]
    well = opening.translate([0,-top,0]).scale([1,4,1]).translate([0,top,0])
    for member in frame:
        assert (well ^ member).volume()<1e-7, (opening.bounding_box(),member.bounding_box())
print(len(parts),totals)
