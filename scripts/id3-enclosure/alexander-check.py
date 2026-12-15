"""Regression tests on 90/100 Alexander. Run in the handbook build directory."""
import base64
from collections import Counter, defaultdict
import gzip
import json
from pathlib import Path
import sys

import numpy as np
import shapely as sh

path = Path('unified/components/90-100.json')
pieces = json.loads(path.read_bytes())
adj, isolated_frame, isolated = json.loads(path.with_suffix('.contact').read_bytes())
assert not isolated_frame and not isolated
by = defaultdict(list)
for i, p in enumerate(pieces):
    by[p[1]].append(i)

def neighbors(index):
    return Counter(pieces[i][1] for i in adj[index])

def require(name, *mates, count=None):
    ids = by[name]
    assert ids and (count is None or len(ids) == count), (name,len(ids),count)
    for i in ids:
        actual = neighbors(i)
        for m in mates:
            alternatives = m if isinstance(m,tuple) else (m,)
            assert any(actual[k] for k in alternatives), (pieces[i][0],m,actual)

def verts(index):
    return np.asarray(pieces[index][9]).reshape(-1,3)

# Columns must actually touch the deep beams and separate foundations.
for name in ['Concrete column','Raking concrete column']:
    require(name,'Concrete transfer beam','Foundation pedestal')
require('Foundation pedestal',('Raking concrete column','Concrete column'),'Column footing')
require('Raking concrete column','Concrete transfer beam',count=27)
for i in by['Raking concrete column']:
    assert any('Foundation tie' in neighbors(j) for j in adj[i] if pieces[j][1]=='Foundation pedestal')
require('Concrete transfer beam','Transfer slab',('Concrete column','Raking concrete column',
        'Longitudinal beam','Concrete transfer beam','Ground bearing wall','Concrete stair wall'))
require('Concrete wall pier',('Transfer slab','Residential slab'))
require('Galvanized steel rafter','Trellis ridge beam','Trellis foot beam','Trellis clip rail')
require('Timber post','Heavy timber girder',('Timber plank floor','Warehouse basement slab'))
require('Timber floor joist','Timber plank floor')
require('Heavy timber girder','Timber plank floor','Timber floor joist',count=15)
require('Bridge bearing seat','Landing stringer','Landing edge channel',count=8)
seats=[neighbors(i) for i in by['Bridge bearing seat']]
assert sum('Load-bearing brick wall' in n for n in seats)==4
assert sum('Residential slab' in n or 'Transfer slab' in n for n in seats)==4
require('Stringer end plate','Steel stair stringer','Landing stringer',count=6)
require('Steel stair stringer','Steel stair tread',count=6)
for i in by['Steel stair stringer']:
    support=[j for j in adj[i] if pieces[j][1] in ('Landing stringer','Stringer end plate')]
    a,b=map(lambda v:v[1],(verts(i).min(axis=0),verts(i).max(axis=0)))
    for level in [a+.02,b-.02]:
        assert any(pieces[j][5]['lo'][1]<=level<=pieces[j][5]['hi'][1] for j in support), (i,level,support)
for i in by['Steel stair tread']:
    assert neighbors(i)['Steel stair stringer']==2

# Compare the actual triangulated slab with the two stair and two lift
# rectangles read off the third-floor drawing. A painted rectangle fails.
def top(i):
    t = verts(i).reshape(-1,3,3)
    face = t[np.min(t[:,:,1],axis=1)>t[:,:,1].max()-.000001]
    return sh.union_all(sh.polygons(face[:,:,[0,2]]))

assert len(by['Transfer slab'])==1 and len(by['Residential slab'])==5
floors=sorted(by['Residential slab'],key=lambda i:pieces[i][5]['hi'][1])
plate=top(floors[0])
for x,X,z,Z in [(211,251,656,730),(585,624,319,398),(660,684,334,364),(660,684,367,397)]:
    opening=sh.box((x-705)*.08128,(z-465)*.08128,(X-705)*.08128,(Z-465)*.08128)
    assert plate.intersection(opening).area<1e-6
    assert plate.intersection(opening.buffer(.13)).area>.2
roof=top(by['Roof slab'][0])
assert roof.area<top(floors[-1]).area<plate.area
require('Roof protection board','Roof membrane',count=1)
old_roof=[i for i in by['Roof insulation'] if pieces[i][11].endswith('mill-roof')]
assert len(old_roof)==1 and 'Timber plank floor' in neighbors(old_roof[0])
# Keep the lane bridge clear through both the parapet and the coping.
end=np.array([37.63264,-19.83232])
along=np.array([5.,2.])/29**.5
inside=np.array([-2.,5.])/29**.5
gate=sh.Polygon([end+along*s+inside*t for s,t in
                 [(-8.8,10.75),(-8.2,10.75),(-8.2,12.25),(-8.8,12.25)]])
for name in ('Stone coping','Brick parapet'):
    assert by[name] and all(top(i).intersection(gate).area<1e-7 for i in by[name])
require('Folded cornice fascia','Cornice support angle','Cornice drip')
require('Stair head fitting','Maisonette stair stringer','Residential slab',count=44)
require('Maisonette stair stringer','Stair head fitting','Residential slab',count=44)
print('Frame, bridge and floor openings OK',len(by['Concrete column']),len(by['Raking concrete column']))

# Require physical contact, even for clipped strips and open screens.
rails=('Steel through channel','Screen rail','Trellis clip rail','End screen rail')
for name in ('Folded metal strip','Roof screen flashing'):
    require(name,'Steel stiffening clip')
    for i in by[name]:
        assert sum(pieces[j][11]==pieces[i][11] and pieces[j][1]=='Steel stiffening clip' for j in adj[i])==2, pieces[i][0]
        assert not any('glass' in k.lower() for k in neighbors(i))
require('Steel stiffening clip',rails)
require('Trellis clip rail','Galvanized steel rafter')
require('End screen rail',('Gable screen steel','Raking gable rail','Gable foot angle'))
require('Screen rail','Open steel screen upright')
require('Channel screw','Steel through channel','Steel wall stud')
for i in by['Steel through channel']:
    assert neighbors(i)['Channel screw']==2 and neighbors(i)['Steel stiffening clip']>=1, pieces[i][0]
# Check the actual axes of the end facade, full blanks and half-pitch
# overlap. A repeated plane in front of the whole building cannot pass.
units=defaultdict(list)
axes=np.array([[5,0,2],[0,29**.5,0],[2,0,-5]])/29**.5
for i in by['Folded metal strip']:
    tag=pieces[i][11]
    if not tag.startswith('end-'):continue
    v=verts(i)@axes.T
    assert np.allclose(np.ptp(v,axis=0)[[0,2]],[88*.0254,8*.0254],atol=1e-7,rtol=0),(tag,np.ptp(v,axis=0))
    units[tag].append(v)
assert len(units)==20
for j in range(1,5):
    for k in range(5):
        parts=units[f'end-{j}-{k}']
        assert len(parts)==11
        h=sorted(p[:,1].min() for p in parts)
        assert np.allclose(np.diff(h),2.7432/11)
        left,right=parts[0][:,0].min(),parts[0][:,0].max()
        if k:
            assert left<prev and np.isclose(abs(h[0]-start),2.7432/22)
        prev,start=right,h[0]
print('Screen fit OK',len(by['Folded metal strip']),len(by['Roof screen flashing']))
if '--packed' in sys.argv:
    text=Path('hb/installed/90-100.js').read_text()
    shapes,records,step=json.loads(gzip.decompress(base64.b64decode(text.split('"')[1])))
    assert len(records)==len(pieces)
    routes=Counter()
    for i,r in enumerate(records):
        assert r[1]==pieces[i][0]
        if r[0]:
            assert r[9] in adj[i], (i,r[9])
        if r[2] not in ('Folded metal strip','Roof screen flashing'):continue
        # Measure every shipped blank after all face cuts and packing,
        # in its own local axes, including the inclined trellises.
        raw=shapes[r[7]][0]
        v=np.asarray(raw,dtype=float).reshape(-1,3)*step
        n=axes[2] if r[5].startswith('end-') else np.asarray(r[5].split('/')[1:4],float)
        u=np.array([-n[2],0,n[0]])
        u/=np.linalg.norm(u)
        dims=[np.ptp(v@u),np.ptp(v@n)]
        assert np.allclose(dims,[2.2352,.2032],atol=1e-7,rtol=0),(r[1],dims)
        path=[]
        while records[i][0]:
            i=records[i][9]
            path.append(records[i][2])
            assert len(path)<12
        assert path[0]=='Steel stiffening clip' and path[1] in rails,(r[1],path)
        if path[1]=='Steel through channel':
            assert path[2]=='Channel screw' and path[3] in ('Steel wall stud','Concrete wall pier','Corridor wall','Ground bearing wall'), path
            if path[3]=='Steel wall stud':assert path[4]=='Stud base track', path
        assert not any(k in ' '.join(path).lower() for k in ['glass','insulation','wool','barrier','gypsum','sheathing'])
        routes[path[1]]+=1
    print('Installed bearing routes OK',dict(routes))

