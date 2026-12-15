"""Check fitted contacts, without counting an overlying slab as an end support."""
from pathlib import Path
import json, re
import numpy as np
from shapely.geometry import MultiPoint, Point, box

f=Path('unified/components/euravenir.json')
parts=json.loads(f.read_bytes())
links,shards,orphans=json.loads(f.with_suffix('.contact').read_bytes())
assert not (shards or orphans)
def span(name):
    return bool(re.search('beam|girder|header',name,re.I))
plans={i:MultiPoint(np.asarray(p[9]).reshape(-1,3)[:,[0,2]]).convex_hull
       for i,p in enumerate(parts) if p[2]=='structure'}
def opening(x,z,X,Z):
    return box((x-435)*.093,(z-365)*.093,(X-435)*.093,(Z-365)*.093).buffer(-.11)
lifts=[opening(466,378,482,397),opening(472,424,487,442)]
beams=posts=plates=0
for i,p in enumerate(parts):
    name=p[1]
    contacts=[j for j in links[i] if j in plans]
    if name in ['Plate at edge beam','Glazing anchor at floor edge']:
        assert any(parts[j][1]=='Crown edge girder' for j in contacts),p[0]
        plates+=1
    if name in ['Column','Arcade post']:
        assert any(span(parts[j][1]) and abs(parts[j][5]['lo'][1]-p[5]['hi'][1])<1e-6
                   for j in contacts),p[0]
        posts+=1
    if i not in plans or not span(name):continue
    beams+=1
    # Use the short ends of the oriented beam footprint. The 360 mm
    # search radius allows for mitres. Only actual mesh contacts qualify.
    corners=np.asarray(plans[i].minimum_rotated_rectangle.exterior.coords)[:4]
    mid=(corners+np.roll(corners,-1,axis=0))/2
    ends=max([(mid[0],mid[2]),(mid[1],mid[3])],key=lambda ab:np.linalg.norm(ab[0]-ab[1]))
    for end in ends:
        assert any('slab' not in parts[j][1] and Point(end).distance(plans[j])<=.36
                   for j in contacts),(p[0],end)
    h=p[5]['hi'][1]
    if h<32:
        for void in lifts+[opening(418,351 if h<25 else 391,454,432)]:
            assert plans[i].intersection(void).area<1e-6,(p[0],h)
assert plates==80 and beams and posts
print('Euravenir beams, post heads and crown fixings:',beams,posts,plates)
