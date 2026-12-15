"""Test the fitted frame and rain screen contacts of Museo Jumex."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/museo-jumex.json')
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

check('Concrete column',14,{'Public plaza':[1],'Column line girder':[1,2]})
check('Lower concrete column',14,{'Plaza girder':[1,2],'Basement':[1]})
check('Secondary rafter',28,{'Roof truss chord':[2]})
check('Roof end post',8,{'Roof bearing':[1,2]})
stone='40 mm travertine facing plate'
pin='Rear undercut stud and expansion head'
clasp='Hooked rear clasp'
rail='Horizontal hanger profile'
screw='Rail to angle screw'
angle='Vertical aluminium angle'
bolt='Bolt through vertical angle'
blade='Wall holder blade'
plate='Wall holder fixing plate'
anchor='Anchor to structural concrete'
for i in check(stone,834,{pin:[4]}):
    assert not any(parts[j][2]=='structure' for j in links[i]), parts[i][0]
    pins=[j for j in links[i] if parts[j][1]==pin]
    assert all(parts[j][11]==parts[i][11] for j in pins)
    assert len(set(round(parts[j][5]['lo'][1],4) for j in pins))==2
check(pin,3336,{stone:[1],clasp:[1]})
check(clasp,3336,{pin:[1],rail:[1]})
check(rail,636,{screw:range(2,6)})
check(screw,2580,{rail:[1],angle:[1]})
check(angle,230,{bolt:range(2,7)})
check(bolt,1038,{angle:[1],blade:[1]})
check(blade,1038,{plate:[1],bolt:[1]})
check(plate,1038,{anchor:[2]})
for i in check(anchor,2076,{plate:[1]}):
    assert any(parts[j][2]=='structure' for j in links[i]),parts[i][0]
check('Stone slope',281,{'Roof undercut head':[4],'Roof stone anchor':[4]})
check('Roof undercut head',1124,{'Roof stone anchor':[1],'Stone slope':[1]})
check('Roof stone anchor',1124,{'Roof stone rail':[1]})
check('Roof stone rail',56,{'Roof rail shoe':[9]})
for i in check('Roof rail shoe',504,{'Roof stone rail':[1]}):
    assert sum(parts[j][1] in ('Secondary rafter','Sloping roof rafter') for j in links[i])==1
print('Jumex frame, four-point stone attachment, bracket anchors and roof seats OK')
