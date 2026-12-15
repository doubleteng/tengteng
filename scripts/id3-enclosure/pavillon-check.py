"""Verify the independently founded canopy, bolted gallery and infill connections."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/pavillon-le-corbusier.json')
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

# Check the full graph, including the cladding, for an accidental bridge.
seen=set()
groups=[]
for i in range(len(parts)):
    if i in seen:continue
    group=[i]
    seen.add(i)
    for j in group:
        for k in links[j]:
            if k not in seen:
                seen.add(k)
                group.append(k)
    groups.append(Counter(parts[j][1] for j in group))
assert len(groups)==2
roof=next(g for g in groups if g['Welded canopy sheet'])
assert roof['Canopy footing']==9 and not roof['Module upright']
check('Welded canopy sheet',8,{'Welded stiffener':range(3,7)})
check('Canopy seat',9,{'Canopy edge girder':[2]})
for name in ['Canopy column','Canopy wall pier','Link wall pier']:
    check(name,3,{'Canopy seat':[1],'Canopy base plate':[1]})
check('Canopy base plate',9,{'Canopy footing':[1]})
check('Module upright',448,{'Bolted frame node':[2],'Frame through bolt':[4]})
check('Module diagonal',3,{'Brace gusset':[2]})
check('Brace gusset',6,{'Module upright':[1]})
for name,n in [('Gallery cassette',33),('Terrace cassette',37)]:
    check(name,n,{'Cassette bearing angle':[2],'Cassette rib':[3]})
check('Cassette bearing angle',140,{'Module rail':[1]})
check('Enamelled pan',63,{'Returned edge of enamel pan':[4]})
check('Pan-to-carrier screw',252,{'Pan fixing lip':[1],'Carrier outer flange':[1]})
check('Glass lite',132,{'Glazing channel body':[4]})
screw='Carrier-to-frame screw at edge'
mounts=Counter()
for i in check(screw,516,{'Carrier folded edge':[1],screw:[0]}):
    assert sum(parts[j][1] in ('Module upright','Intermediate upright') for j in links[i])==1
    mounts[parts[i][11]]+=1
assert len(mounts)==129 and set(mounts.values())=={4}
print('Independent canopy, gallery bearings, braces and four screws per infill verified')
