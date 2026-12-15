"""Regression checks on installed geometry, before render-time grouping."""
import json,sys,collections,numpy as np
from pathlib import Path
path=Path(sys.argv[1])
parts=json.loads(path.read_bytes())
links,loose,orphans=json.loads(path.with_suffix('.contact').read_bytes())
assert not loose and not orphans
by=collections.defaultdict(set)
for j,p in enumerate(parts):by[p[1]].add(j)
def neighbors(i,name):return set(links[i])&by[name]
for n,target,count in [('Double tee flange','Precast stem',2),('Precast stem','Rail enclosure wall',2)]:
    assert len(by[n])==53*(1 if n=='Double tee flange' else 2)
    assert all(len(neighbors(i,target))==count for i in by[n])
assert len(by['Rail enclosure wall'])==2
assert any(neighbors(i,'Entrance truss vertical') for i in by['Branch truss chord'])
for n,dist in [('Entrance truss vertical',55),('North cantilever vertical',10)]:
    centers=sorted([np.mean(list(parts[j][5].values()),axis=0).tolist() for j in by[n]])
    assert abs(np.linalg.norm(np.subtract(centers[0],centers[-1 if dist==55 else 1]))-dist)<.001
for n in ['Split aluminum perimeter frame','Aluminum infill receiver','Suspension cheek','Slab edge anchor','CNC backing rib']:
    print(n,len(by[n]))
assert len(by['Starphire center lite'])>=1500
assert len(by['Opaque insulated panel core'])>=1500
assert len(by['Split aluminum perimeter frame'])==464
for name,support,count in [('Split aluminum perimeter frame','Suspension cheek',2),
                           ('Suspension cheek','Adjustable hanger seat',1),
                           ('Adjustable hanger seat','Slab edge angle',1),
                           ('Slab edge angle','Slab edge anchor',2),
                           ('Sliding wind tongue','Lateral restraint guide',1),
                           ]:
    assert all(len(neighbors(j,support))==count for j in by[name]),name
for j in by['Slab edge anchor']:
    assert any(parts[k][1].startswith('Upper floor') for k in links[j]),parts[j][0]
assert all(neighbors(j,'CNC backing rib') for j in by['Western red cedar batten'])
assert all(neighbors(j,'Soffit hanger') for j in by['CNC backing rib'])

groups=collections.defaultdict(lambda:collections.defaultdict(list))
for i,p in enumerate(parts):groups[p[11]][p[1]].append(i)
for i in by['Split aluminum perimeter frame']:
    label=parts[i][11]
    group=groups[('Suspension ' if label.startswith('Cassette ') else 'aux/')+label]
    cheeks=group['Suspension cheek']
    blades=group['Sliding wind tongue']
    assert len(cheeks)==len(blades)==len(group['Lateral restraint guide'])==2,label
    assert set(cheeks)==neighbors(i,'Suspension cheek')
    rail=group['Roof restraint rail']
    if rail:assert rail[0] in links[i]
    assert set(blades)==neighbors(rail[0] if rail else i,'Sliding wind tongue'),label
    def center(j):return np.mean(list(parts[j][5].values()),axis=0)
    for a,b in [cheeks,blades]:assert np.linalg.norm((center(a)-center(b))[[0,2]])>.5,label
    assert min(abs(center(a)[1]-center(b)[1]) for a in cheeks for b in blades)>1,label
    for j in group['Lateral restraint guide']:
        assert len(neighbors(j,'Guide anchor'))==2 or neighbors(j,'Suspended wind post'),label
for j in by['Suspended wind post']:
    assert neighbors(j,'Edge girder') or neighbors(j,'Cross girder')
for j in by['Guide anchor']:
    assert any(parts[k][1] in ('Roof deck','Upper floor 1','Upper floor 2') for k in links[j])
