"""Check installed contacts independently of the chosen animation paths."""
import json
from collections import Counter
from pathlib import Path

file = Path('unified/components/tortosa.json')
parts = json.loads(file.read_bytes())
adj, loose, islands = json.loads(file.with_suffix('.contact').read_bytes())
assert not loose and not islands

def neighbors(i, *names):
    return [j for j in adj[i] if parts[j][1] in names]

totals = Counter(p[1] for p in parts)
for i,p in enumerate(parts):
    name = p[1]
    if name in ('Concrete column','Concrete pier','Perimeter pier','Basement column','Street jamb','Basement jamb'):
        for side in ['lo','hi']:
            y = p[5][side][1]
            assert any(abs(parts[j][5]['hi' if side=='lo' else 'lo'][1]-y)<1e-5
                       for j in neighbors(i,'Concrete floor','Basement floor','Entrance beam')), (i,p[5])
    if name=='Entrance beam':
        assert len(neighbors(i,'Street jamb'))==2 and len(neighbors(i,'Concrete floor'))==1
    if name in ('Fluted GRC front shell','Splayed GRC window reveal'):
        tabs = neighbors(i,'Rear attachment tab')
        assert len(tabs)==4, (i,p[11],tabs)
        for bracket in ['Lower bearing seat','Upper restraint']:
            seats = {j for t in tabs for j in neighbors(t,bracket)}
            assert len(seats)==2, (i,seats)
            assert len({parts[j][5]['lo'][0] for j in seats})==2
            for j in seats:
                heel,=neighbors(j,bracket+' heel')
                anchors=neighbors(heel,'Stainless concrete anchor')
                assert len(anchors)==2
                for k in anchors:
                    assert parts[k][11]==p[11]
                    assert len(neighbors(k,'Concrete floor','Window upstand','Concrete pier'))==1
    if name=='Screen support rail':
        assert len(neighbors(i,'Concrete floor'))==1
    if name=='GRC screen back':
        assert len(neighbors(i,'Screen support rail'))==2
    if name=='GRC screen fin':
        assert neighbors(i,'GRC screen back') or len(neighbors(i,'Screen support rail'))==2
    if name.endswith(' · glass'):
        assert len(neighbors(i,name[:-5]+'mullion'))==len(neighbors(i,name[:-5]+'transom'))==2
assert totals['Splayed GRC window reveal']==29 and totals['Fluted GRC front shell']==46
print('Tortosa verified',len(parts),'solids,',totals['Stainless concrete anchor'],'anchors')

# A partial bearing still passes the contact test. Check the outside face
# against the built slab, and check the full depth at each pier end.
floors=[p[5] for p in parts if p[1]=='Concrete floor' and p[5]['hi'][1]>0]
assert len(floors)==4
edge=floors[0]['hi'][2]
assert all(abs(b['hi'][2]-edge)<1e-6 for b in floors)
faces={'Concrete pier','Window upstand','Concrete roof-edge upstand','Roof return upstand',
       'Recessed concrete sill band','Window head behind GRC','Entrance beam'}
for i,p in enumerate(parts):
    b=p[5]
    if p[1] in faces:
        assert abs(b['hi'][2]-edge)<1e-6,(p[1],i,b)
    if p[1]=='Concrete pier':
        assert abs(edge-b['lo'][2]-.255)<1e-6,(i,b)
        for j in neighbors(i,'Concrete floor'):
            slab=parts[j][5]
            assert slab['lo'][0]-1e-6<=b['lo'][0] and b['hi'][0]<=slab['hi'][0]+1e-6
    if p[1] in ('Upper restraint heel','Lower bearing seat heel','Waterproof mortar on concrete pier'):
        assert abs(b['lo'][2]-edge)<1e-6,(i,b)
print('Checked south face',edge,'m on',totals['Concrete pier'],'piers')

# Along the depth, one outer rectangle and a single inner aperture must
# persist. A union of crossing plates also passes the collision test.
from solve import make
for p in parts:
    if p[1]!='Splayed GRC window reveal':
        continue
    s=make(p[9])
    assert s.genus()==1 and len(s.decompose())==1
    for k in range(1,21):
        t=k/21
        contours=s.slice(-.398+.423*t).to_polygons()
        assert len(contours)==2,(p[11],k)
        extents=sorted([(q[:,0].max()-q[:,0].min(),q[:,1].max()-q[:,1].min()) for q in contours])
        for (w,h),(W,H) in zip(extents,[(.957+.941*t,2.673+.495*t),(1.037+.941*t,2.965+.495*t)]):
            assert abs(w-W)<1e-5 and abs(h-H)<1e-5,(p[11],k,w,h,W,H)
print('Verified 20 sections per reveal')
