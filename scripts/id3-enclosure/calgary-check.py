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
                           ('Slab edge angle','Slab edge anchor',1)]:
    assert all(len(neighbors(j,support))==count for j in by[name]),name
for j in by['Slab edge anchor']:
    assert any(parts[k][1].startswith('Upper floor') for k in links[j]),parts[j][0]
assert all(neighbors(j,'CNC backing rib') for j in by['Western red cedar batten'])
assert all(neighbors(j,'Soffit hanger') for j in by['CNC backing rib'])
