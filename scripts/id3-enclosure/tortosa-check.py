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
