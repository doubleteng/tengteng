"""Check column seats, lateral restraint pairs and stacked precast bearings."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/national-archives.json')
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

check('Stack girder',30,{'Repository column':[5],'Repository floor':[1]})
check('Repository column',150,{'Stack girder':[1],'Repository floor':[1]})
check('Office beam',28,{'Office column':[3],'Office floor':[1]})
check('Office column',84,{'Office beam':[1],'Office floor':[1]})
check('Roof light support',19,{'Spine post':[2]})
check('Gallery cantilever',29,{'Gallery backspan':[1],'Gallery edge beam':[1]})
panel='Monolithic precast unit with cast relief'
pad='Bearing pad at the precast foot'
pin='Panel restraint into cast-in insert'
leg='Cleat against back of panel'
foot='Cleat return over receiving deck'
bolt='Vertical fixing to deck edge'
for i in check(panel,184,{pin:[2],leg:[2],'Repository floor':[0],'Stack girder':[0]}):
    supports=[j for j in links[i] if parts[j][1]==pad and parts[j][11]=='Mount/'+parts[i][11]]
    assert len(supports)==2,parts[i][0]
    assert all(abs(parts[j][5]['hi'][1]-parts[i][5]['lo'][1])<1e-5 for j in supports)
for i in check(pad,368,{panel:[1,2]}):
    below=[j for j in links[i] if parts[j][1] in (panel,'Precast strip footing','Door transfer lintel') and
           abs(parts[j][5]['hi'][1]-parts[i][5]['lo'][1])<1e-5]
    assert len(below)==1,parts[i][0]
check('Door transfer lintel',1,{'Door jamb':[2],pad:[4]})
check('Door jamb',2,{'Precast strip footing':[1]})
check(pin,368,{panel:[1],leg:[1]})
check(leg,368,{pin:[1],foot:[1]})
check(foot,368,{leg:[1],bolt:[1]})
check(bolt,368,{foot:[1],'Repository floor':[1]})
print('Archive beams, seats, floor anchors and door head OK')
