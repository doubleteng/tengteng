"""Check actual touching surfaces in the full Olver model, before packing."""
import collections
import json
import sys
from pathlib import Path

path = Path(sys.argv[1])
parts = json.loads(path.read_bytes())
links, floating_frame, floating_all = json.loads(path.with_suffix('.contact').read_bytes())
assert not floating_frame and not floating_all
groups = collections.defaultdict(list)
for i, p in enumerate(parts):
    groups[p[0]].append(i)

def ids(name):
    return [indices for indices in groups.values() if parts[indices[0]][1] == name]

def connections(indices):
    others = {j for i in indices for j in links[i] if j not in indices}
    return collections.Counter(parts[i][1] for i in others)

def require(name, mates, expected=None):
    items=ids(name)
    assert items and (expected is None or len(items)==expected), (name,len(items),expected)
    for group in items:
        connected = connections(group)
        for mate,count in mates.items():
            assert connected[mate] >= count, (parts[group[0]][0],mate,connected)
    print(len(items),name)

require('Central steel bullet hub',{'Tension rod clevis':4,'Cast steel timber socket':4},7)
require('Glulam compression strut',{'Cast steel timber socket':2},28)
require('Steel tension rod',{'Tension rod clevis':2},28)
require('Glulam zipper chord',{'Garden deck · five-ply CLT':1,'Steel heel shoe':1,'South steel end cap':1},8)
require('Steel heel shoe',{'Steel transfer chord':1},8)
require('South steel end cap',{'Glulam column':1},8)
require('Truss end column',{'Steel heel shoe':1},2)
require('Concrete truss plinth',{'Truss footing':1},2)
require('Formed aluminium face',{'Lower inward turn':1,'Cassette head return':1,'Side return of the same sheet':2})
require('Cassette head screw',{'Concealed fixing upstand':1,'Screw head':1,'Furring face for panel screws':1})
require('Furring-to-clip screw',{'Clip outer leg':1,'Furring face for panel screws':1})
require('Clip-to-stud screw',{'Clip inside leg':1,'Cold-formed steel C-stud':1,'Glass-mat gypsum sheathing':1,'Air and water barrier':1})
for header in ids('Window header'):
    jambs={parts[j][0] for i in header for j in links[i] if parts[j][1]=='Cold-formed steel C-stud' and '-bay' in parts[j][11]}
    assert len(jambs)>=2,(parts[header[0]][0],jambs)
print(len(ids('Window header')),'window heads on full-height studs')
require('Cold-formed steel C-stud',{'Clip-to-stud screw':1,'Glass-mat gypsum sheathing':1})
for indices in ids('Track anchor into concrete'):
    contacts=connections(indices)
    assert contacts['Track angle against deck'] and any(contacts[k] for k in ('Studio · concrete topping','Workshop slab','First floor')),parts[indices[0]][0]
print(len(ids('Track anchor into concrete')),'anchors bear on concrete')
for name in ('Recessed glazing','Electrochromic window · glass','Lobby window · glass','Studio window · glass'):
    split=[parts[g[0]][0] for g in ids(name) if len(g)>1]
    print(len(ids(name)), name, len(split), 'split lights', split[:3])
    assert not split

