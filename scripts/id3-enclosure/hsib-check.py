"""Check real contacts at both girder ends and across the unitized east wall."""
import json
from collections import Counter
from pathlib import Path

f = Path('unified/components/arizona-hsib.json')
parts = json.loads(f.read_bytes())
links, loose, orphans = json.loads(f.with_suffix('.contact').read_bytes())
assert not (loose or orphans)
def check(kind, total, required):
    members = [i for i,p in enumerate(parts) if p[1] == kind]
    assert len(members) == total, (kind, len(members))
    for i in members:
        contacts = Counter(parts[j][1] for j in links[i])
        for n,num in required.items():
            assert contacts[n] == num, (i, kind, contacts, required)
    return members

girder = '90 foot plate girder'
seat = 'Girder bearing seat'
deck = 'Versa Deep-Dek composite floor'
for i in check(girder, 80, {seat:2, deck:1}):
    b = parts[i][5]
    assert abs(b['hi'][2]-b['lo'][2]-90*.3048)<1e-6
    supports = [parts[j][5] for j in links[i] if parts[j][1] == seat]
    for end in ['lo','hi']:
        assert any(s['lo'][2]<b[end][2]<s['hi'][2] for s in supports)
check(seat, 160, {'Concrete support band':1,girder:1})
for i in check(deck, 8, {girder:10,'Final concrete topping':1}):
    xs = sorted(parts[j][5]['lo'][0] for j in links[i] if parts[j][1]==girder)
    assert all(abs(b-a-25*.3048)<1e-6 for a,b in zip(xs,xs[1:]))
check('V column', 10, {'V transfer beam':1,'Base slab':1})
check('Porch column', 70, {'Porch slab':2})
check('Drilled pier',16,{'Core pile cap':1})
rail = 'Ceramic carrier rail'
for kind,n in [('Hollow P2 cross-section along the transition',825),('Hollow P2 section · fixed field',1929)]:
    for i in check(kind,n,{'Ceramic bearing clip':1,'Ceramic head restraint':1}):
        assert len(links[i])==2
        for j in links[i]:
            assert parts[i][11].split(' · length ')[0]==parts[j][11].split(' · ceramic fittings ')[0]
            assert abs(parts[i][5]['lo' if 'bearing' in parts[j][1] else 'hi'][1]-
                       parts[j][5]['hi' if 'bearing' in parts[j][1] else 'lo'][1])<1e-6
for kind in ['Ceramic bearing clip','Ceramic head restraint']:
    check(kind,2754,{rail:1})
check(rail,1650,{'Carrier end shoe':2})
check('Carrier end shoe',3300,{'Hollow split-jamb extrusion':1,rail:1})
check('Hollow split-jamb extrusion',550,{'Unit jamb bracket':1})
check('Unit jamb bracket',550,{'Slab embed plate':1,'Hollow split-jamb extrusion':1})
check('Slab embed plate',550,{'Cast-in anchor':2})
check('Cast-in anchor',1100,{'Slab embed plate':1,'Porch slab':1})
print('HSIB seats, V legs, ceramic end fittings and slab anchors OK')
