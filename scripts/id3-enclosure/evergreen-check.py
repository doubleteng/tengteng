"""Contact checks for the fitted Evergreen solids before publishing."""
from pathlib import Path
from collections import Counter
import json

f = Path('unified/components/evergreen.json')
parts = json.loads(f.read_bytes())
links, shards, orphans = json.loads(f.with_suffix('.contact').read_bytes())
assert not (shards or orphans)

def check(name, total, supports):
    ids = [i for i, p in enumerate(parts) if p[1] == name]
    assert len(ids) == total, (name, len(ids))
    for i in ids:
        counts = Counter(parts[j][1] for j in links[i])
        for kind, numbers in supports.items():
            assert counts[kind] in numbers, (i, name, kind, counts[kind])

deck = 'Five-ply CLT deck'
gym = 'Steel transfer girder over gym'
stud = 'Cold-formed steel C-stud'
girt = 'Slotted glass-fibre Z girt'
check('Gym ceiling joist', 40, {gym:[2], deck:[1]})
check('Classroom joist', 120, {'Classroom girder':[2], deck:[1]})
check(gym, 6, {'Gym perimeter column':[2], 'Classroom column':[4], 'Gym ceiling joist':[8,16]})
check('Mezzanine hanger', 6, {'Upper dining girder':[1], 'Hung mezzanine beam':[1]})
check('Truss web', 66, {'Bowstring upper chord':[1], 'Curved tie':[2]})
check('Bowstring diagonal', 60, {'Bowstring upper chord':[1], 'Curved tie':[1]})
check('Wood sun fin', 41, {'Fin outrigger':[2,4]})
check('Fin floor cleat', 158, {'Fin outrigger':[1], deck:[1]})
check('Hood jamb anchor', 27, {stud:[1], 'Projecting hood arm':[1]})
check('Window jamb clip', 36, {stud:[1], 'Window jamb profile':[1]})
check('Screw through back flange and sheathing into stud', 1422, {girt:[1], stud:[1]})
check('Representative fixing behind the folded edge into girt flange', 684,
      {girt:[1], 'Illustrative concealed fixing flange':[1]})
print('Evergreen frame and attachment contacts OK')
