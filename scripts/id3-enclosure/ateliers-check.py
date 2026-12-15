"""Check the exported atelier solids, including the actual pick-to-frame links."""
import base64,gzip,json
from collections import Counter
from pathlib import Path
import numpy as np

for variant in ('a1','d4'):
    key='artists-ateliers_'+variant
    root=Path('unified/components')
    links,detached,loose=json.loads((root/(key+'.contact')).read_text())
    assert not detached and not loose
    packed=(Path('hb/installed')/(key+'.js')).read_text().split('"')[1]
    shapes,parts,*scale=json.loads(gzip.decompress(base64.b64decode(packed)))
    assert len(parts)==len(links)
    def size(i):
        return np.ptp(np.array(shapes[parts[i][7]][0]).reshape(-1,3),axis=0)*(scale or [1e-8])[0]
    def path(i):
        names=[]
        while parts[i][0]:
            names.append(parts[i][2])
            nxt=parts[i][9]
            assert nxt in links[i] and len(names)<40,(key,i,names)
            i=nxt
        return names+[parts[i][2]]
    rail=['Vertical aluminium T rail','Rail bolt','Rail bracket blade','Slab angle backplate','Concrete edge anchor','Studio slab']
    counts=Counter(p[2] for p in parts)
    assert counts['Studio slab']==5 and counts['Studio column']==24 and counts['Concrete core']==4
    assert counts['Steel rivet head']==counts['Steel rivet shank']
    assert counts['Exterior aluminium skin']==counts['Rear aluminium skin']==counts['Bonded composite core']
    assert counts['Outer glass pane']==counts['Inner glass pane']
    assert counts['Grating upright']>0 and counts['Inclined grating blade']>0
    for i,p in enumerate(parts):
        name=p[2]
        if name=='Studio column':
            assert np.allclose(size(i)[[0,2]],[.6,.25])
            assert sum(parts[j][2]=='Studio slab' for j in links[i])==2
        if name=='Concrete core':
            assert sum(parts[j][2]=='Studio slab' for j in links[i])==2
        if name=='Exterior aluminium skin':
            assert size(i)[1]<=4.000001 and max(size(i)[[0,2]])<=.900001
            assert path(i)==[name,'Steel rivet shank']+rail
            assert sum(parts[j][2]=='Steel rivet shank' for j in links[i])>=4,(key,p[1])
        if name=='Steel rivet shank':
            assert path(i)==[name]+rail
            assert {'Steel rivet head','Exterior aluminium skin','Bonded composite core','Rear aluminium skin'}<={parts[j][2] for j in links[i]}
        if name in ['Outer glass pane','Inner glass pane']:
            assert path(i)[1:3]==['Curtain wall transom','Curtain wall mullion']
            assert path(i)[-1] in ('Studio slab','Door threshold')
    print(key, {k:counts[k] for k in ['Exterior aluminium skin','Steel rivet shank','Outer glass pane','Vertical aluminium T rail','Hidden vent frame','Grating upright']})
