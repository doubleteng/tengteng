"""Verify each support at both ends, independently of the displayed route."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/south-mountain.json')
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

check('Steel column',36,{'Column footing':[1],'Roof girder':[2,3]})
check('Porch column',4,{'Column footing':[1],'Overhang girder':[1]})
check('Upper column',4,{'Overhang girder':[1],'Roof return':[1]})
check('Perimeter diagonal',8,{'Steel column':[2]})
check('Hall post',3,{'Hall beam':[1],'Column footing':[1]})
for i in check('Floor joist',106,{'Floor deck':[1]}):
    assert count(i,'Floor girder','Well header','Floor trimmer')==2
check('Roof joist',61,{'Roof deck':[1],'Roof girder':[2]})
check('Lantern lid',5,{'Monitor joist':[3],'Lantern head':[4]})
check('Lantern post',20,{'Monitor curb':[2],'Lantern head':[2]})
check('Monitor curb',24,{'Roof girder':[1,2,3]})
check('Folded copper plank',1220,{'Copper hem fixing':[4],'Vertical plank carrier':[2]})
check('Copper hem fixing',4880,{'Vertical plank carrier':[1],'Folded copper plank':[1]})
for i in check('Vertical plank carrier',1220,{'Copper hem fixing':[4],'Folded copper plank':[2]}):
    assert count(i,'Head rail','Head cleat')==1 and count(i,'Sill rail','Sill shoe')>=1
check('Head rail',1,{'Roof girder':[2],'Vertical plank carrier':[34]})
check('Sill rail',1,{'Steel column':[2],'Sill lug':[2],'Vertical plank carrier':[34]})
check('Side frame at infilled strip',8,{'Head rail':[1],'Sill rail':[1]})
check('Independent shade blade over entrance walk',30,{'Shade support':[2]})
check('Copper panel lining recessed entrance',16,{'Fixing through copper return':[6]})
check('Return panel backing',2,{'Portal anchor':[2]})
check('Portal anchor',4,{'Floor girder':[1]})
check('Glazing line at recessed vestibule',8,{'Aluminium mullion at enclosed facade':[2],'Vestibule rail':[2]})
