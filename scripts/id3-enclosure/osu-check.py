"""Check tower and cladding contacts independently of the displayed example."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/osu-chiller.json')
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

for i in check('Deck joist',94,{}):
    assert count(i,'Longitudinal girder','Mezzanine girder','Opening trimmer')==2
for name,n in [('Longitudinal girder',50),('Mezzanine girder',18)]:
    check(name,n,{'Steel column':[2]})
check('Cooling tower',48,{'Equipment bearing':[2]})
check('Equipment bearing',48,{'Equipment rail':[1],'Cooling tower':[2],'Screen post':[0]})
check('Equipment rail',4,{'Tower transfer beam':[10],'Equipment bearing':[12]})
check('Tower transfer beam',16,{'Steel column':[2,3]})
check('Steel column',34,{'Ground slab':[1]})
check('Ground floor beam',10,{'Basement pier':[4],'Wall buttress':[1]})
check('Screen post',24,{'Steel column':[1],'Crown head block':[1]})
for i in check('Facade tie beam',140,{}):
    assert count(i,'Crown head block','Steel column')==count(i,'Crown girder','Facade girder')==1
body='Concrete body with cast pockets'
check(body,240,{'Cast-in plate at rear face':[2],'Insert at rear face':[2],
                'Tower deck':[0],'Pump floor':[0],'Mezzanine deck':[0]})
check('Panel hanger',480,{'Cast-in plate at rear face':[1],'Bearing seat welded to receiver':[1]})
for i in check('Bearing seat welded to receiver',480,{}):
    assert count(i,'Crown girder','Facade girder')>=1
check('Bent restraint plate',480,{'Insert at rear face':[1],'Return at primary frame':[1]})
check('Return at primary frame',480,{'Facade girder':[1,2]})
for name in ['First glass lite','Second glass lite','Optical film']:
    check(name,263,{'Stainless pin':[3]})
check('Stainless pin',789,{'Clamp cheek through panel notch':[2],'First glass lite':[1],'Second glass lite':[1]})
check('Clamp cheek through panel notch',1578,{'Backing leg embedded at precast edge':[1],'Stainless pin':[1]})
check('Backing leg embedded at precast edge',1578,{body:[1]})
