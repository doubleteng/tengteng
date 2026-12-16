"""Verify each support at both ends, independently of the displayed route."""
import json
from pathlib import Path
from collections import Counter

f=Path('unified/components/barnes.json')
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
check('Roof cross beam',31,{'Top chord':[2],'Light box deck':[1]})
check('Truss web',30,{'Top chord':[1],'Bottom chord':[1]})
check('Truss vertical',32,{'Top chord':[1],'Bottom chord':[1]})
check('Truss bearing arm',4,{'Court pier':[1],'Bottom chord':[1],'Ramon Gray stone':[0]})
check('Court pier',4,{'Base pad':[1]})
for i in check('Gallery beam',50,{'Gallery deck':[1]}):
    ends=[parts[j][5] for j in links[i] if parts[j][1] in
          ('Opening header','Gallery column','Gallery extension','Court pier','Gallery edge girder')]
    for side in ('lo','hi'):
        z=parts[i][5][side][2]
        assert any(b['lo'][2]-.001<=z<=b['hi'][2]+.001 for b in ends),(i,z)
for name,n in [('Gallery column',17),('Pavilion column',22),('East column',10)]:
    check(name,n,{'Base pad':[1]})

panels={}
for i,p in enumerate(parts):
    if p[1]=='Ramon Gray stone':
        assert count(i,'Hanging connector to back of limestone')==4,(i,p[11],p[5])
        panels.setdefault(p[11],set()).add(i)
    if p[1]=='Hanging connector to back of limestone':
        assert count(i,'Ramon Gray stone')==count(i,'Steel hanging strut behind stone assembly')==1,i
    if p[1]=='Steel hanging strut behind stone assembly':
        assert count(i,'Panel cross tube')==2,i
    if p[1]=='Horizontal support tube':
        assert count(i,'Facade receiver')>=2,i
    if p[1]=='Facade receiver':
        assert any(parts[j][2]=='structure' for j in links[i]),i
    if p[1]=='Receiver bolt':
        assert count(i,'Horizontal support tube')==count(i,'Steel bearing plate')==1,i
    if p[1] in ('Gravity bracket','Restraint bracket'):
        assert count(i,'Panel cross tube')==count(i,'Steel bearing plate')==1,i
assert len(panels)>350
groups=Counter((p[11],p[1]) for p in parts)
for key in panels:
    assert groups[key,'Gravity bracket']==groups[key,'Restraint bracket']==2,key
    assert groups[key,'Receiver bolt']==4,key
print('Barnes',len(panels),'assemblies',sum(map(len,panels.values())),'stones')
check('Translucent glass · glass',240,{'Truss web':[0],'Translucent glass · mullion':[2],'Translucent glass · transom':[2]})
check('Plan brace',16,{'West projection beam':[2]})
check('West projection beam',4,{'Plan brace':[8],'West beam seat':[7]})
check('Light well lining',4,{'Light well sill':[1]})
check('Pavilion window lite',4,{'Timber window jamb':[2],'Timber transom':[1]})
for label,total in [('Court end',27),('Gallery garden',72)]:
    check(label+' · glass',total,{label+' · mullion':[2],label+' · transom':[2]})
# The terminal pavilion window is west and the court screen sits east
# of the gallery end. These two tests catch reversed elevation coordinates.
def limits(name):
    return [p[5] for p in parts if p[1]==name]
assert max(b['hi'][0] for b in limits('Pavilion window lite'))<min(b['lo'][0] for b in limits('Court end · glass'))
assert min(b['lo'][0] for b in limits('Court end · glass'))>min(b['lo'][0] for b in limits('Gallery deck'))+14
