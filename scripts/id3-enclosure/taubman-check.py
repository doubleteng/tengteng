"""Verify each support at both ends, independently of the displayed route."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/taubman.json')
parts=json.loads(f.read_bytes())
links,isolated,loose=json.loads(f.with_suffix('.contact').read_bytes())
assert not (isolated or loose)

def check(name,total,required):
    ids=[i for i,t in enumerate(parts) if t[1]==name]
    assert len(ids)==total,(name,len(ids))
    for i in ids:
        contacts=Counter(parts[j][1] for j in links[i])
        for kind,counts in required.items():
            assert contacts[kind] in counts,(i,name,contacts)
    return ids

def count(i,*kinds):
    return sum(parts[j][1] in kinds for j in links[i])

check('Inset column',13,{'Column footing':[1],'Transverse girder':[1]})
check('Upper column',13,{'Edge girder':[3]})
check('Steel column',14,{'Column footing':[1],'Roof deck':[1]})
for i in check('Steel raker',4,{'Raker footing':[1]}):
    assert count(i,'Bridge chord','Spine girder')==1
for i in check('Secondary steel',104,{}):
    ends=[parts[j][5] for j in links[i] if parts[j][1] in
          ('Opening header','Edge girder','Spine girder','Bridge chord','Landing girder')]
    for side in ('lo','hi'):
        z=parts[i][5][side][2]
        assert any(b['lo'][2]-.001<=z<=b['hi'][2]+.001 for b in ends),(i,z)
for i in check('Factory-bonded insulating core',424,{'Interior galvanized steel liner':[1],'Exterior coated steel face':[1]}):
    t=parts[i]
    legs=[j for j in links[i] if parts[j][1]=='Clip leg' and parts[j][11]==t[11]]
    assert len(legs)==(3 if t[5]['hi'][0]-t[5]['lo'][0]>2 else 2)
check('Clip leg',1264,{'Clip foot':[1],'Continuous tongue at horizontal lap':[1]})
check('Indicative concealed fixing axis',1264,{'Girt face':[1],'Clip foot':[1]})
check('Girt return flange',117,{'Girt web':[1],'Girt seat':[2,3]})
for i in check('Girt seat',300,{'Girt return flange':[1]}):
    assert any(parts[j][2]=='structure' for j in links[i])
check('Glazing jamb',116,{'Girt face':[1],'Clerestory glass lite':[2]})
check('Screen outrigger',234,{'Girt face':[1]})
check('Flange bolt',212,{'Moulded joint flange':[2]})
check('Moulded joint flange',10,{'Landing ring':[2,4]})
check('Glass fibre shroud',5,{'Window · glass':[0]})
check('Landing tie',4,{'Landing ring':[1],'Stair suspension plate':[1]})
check('Return post',32,{'Return seat':[2],'Return arm':[2]})
for i in check('Return seat',64,{'Return post':[1]}):
    assert any(parts[j][2]=='structure' for j in links[i]),i
for i in check('Vertical ETFE edge rail',288,{}):
    assert count(i,'Return arm','Screen outrigger')==2
for i in check('Single-layer tensioned ETFE foil',144,{}):
    assert count(i,'Vertical ETFE edge rail')>=2
print('Taubman frame, panel and attachment checks passed')
