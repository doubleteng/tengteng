"""Run after bearing.py. Check all installed bays independently of the display path."""
from pathlib import Path
import json
from collections import Counter

file=Path('unified/components/yale-british-art.json')
r=json.loads(file.read_bytes())
a,loose,islands=json.loads(file.with_suffix('.contact').read_bytes())
assert not loose and not islands

def matches(i,*names):
    return [j for j in a[i] if r[j][1] in names]

def count(i,n,*names):
    hits=matches(i,*names)
    assert len(hits)==n,(i,r[i][0],names,hits)
    return hits

totals=Counter(p[1] for p in r)
assert totals['Roof light cap']==224 and totals['Coffer bearing']==56
for i,p in enumerate(r):
    name=p[1]
    lo,hi=p[5]['lo'],p[5]['hi']
    if name.startswith('Concrete column'):
        for side,z in [('lo','hi'),('hi','lo')]:
            assert any(r[j][2]=='structure' and abs(r[j][5][z][1]-p[5][side][1])<1e-6
                       for j in a[i]),(i,side)
    if name.startswith(('Gallery beam','Transfer beam')):
        d=0 if hi[0]-lo[0]>hi[2]-lo[2] else 2
        for u in [lo[d],hi[d]]:
            assert any(r[j][2]=='structure' and 'slab' not in r[j][1]
                       and r[j][5]['lo'][d]-1e-6<=u<=r[j][5]['hi'][d]+1e-6 for j in a[i]),(i,u)
    if name=='Transfer beam':
        count(i,2,'Concrete column 1','Lecture hall wall')
    if name=='Roof light cap':
        count(i,1,'Skylight curb and cross frame')
    if name=='Coffer bearing':
        count(i,4,'Concrete coffer')
        count(i,1,'Roof beam grid')
    if name=='Street glazing · glass':
        count(i,2,'Street glazing · mullion')
        count(i,2,'Street glazing · transom')
        count(i,0,'Concrete column 1')
    if name=='Glass lite':
        assert sum(r[j][1].endswith('glazing surround') for j in a[i])==4
    if name=='Pewter finish outside face':
        count(i,2,'Fold at side of sheet')
        count(i,2,'Fold at head or foot of sheet')
        # All four upper orientations have the finished face on the concrete plane.
        assert min(abs(lo[0]),abs(lo[2]),abs(hi[0]-60.96),abs(hi[2]-36.576))<1e-7
    if name=='Fold at side of sheet':
        count(i,1,'Marine plywood')
    if name=='Galvanized facing laminated to plywood':
        for seat in count(i,2,'Panel seating strip'):
            post,=count(seat,1,'Vertical panel stiffener')
            count(post,1,'Sill angle')
            count(post,1,'Head angle')
    if name in ('Continuous structural tee','Head angle'):
        end='Sill' if name.startswith('Continuous') else 'Head'
        count(i,2,end+' connection bolt')
        for anchor in count(i,2,end+' anchor'):
            count(anchor,1,'Perimeter beam 1','Perimeter beam 2','Perimeter beam 3','Roof beam grid')
print(len(r),'solids',sum(v for k,v in totals.items() if k.startswith('Concrete column')),'columns',totals['Pewter finish outside face'],'sheets')
