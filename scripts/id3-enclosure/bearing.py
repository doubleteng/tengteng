from pathlib import Path
import json,re,sys,collections as cc,numpy as np
from contact import linksFor
def check(f):
 arr=json.loads(f.read_bytes())
 links,S,E=json.loads(f.with_suffix('.contact').read_bytes())
 dead={j for g in S for j in g}
 live={j for j,a in enumerate(arr) if a[2]=='structure' and j not in dead}
 for j in list(live):
  live.update(i for i in links[j] if arr[i][3]=='primary' and arr[i][2]=='zone')
 floor=min(arr[j][5]['lo'][1] for j in live)
 bad=[]
 for j in sorted(live):
  p=arr[j];n=p[1];b=p[5];lo=b['lo'];hi=b['hi']
  if not re.search(r'column|(?<!king )\bpost\b|\bpier\b|upright|supporting leg|stanchion|raker|\bstrut\b',n,re.I) or (hi[1]-lo[1]<1.1):continue
  q=np.array(p[9]).reshape(-1,3,3)
  for top,y in [(0,lo[1]),(1,hi[1])]:
   if y<=floor+.002:continue
   adj=[i for i in links[j] if i in live and arr[i][5]['lo'][1]<y+.001 and arr[i][5]['hi'][1]>y-.001]
   t=q[abs(q[:,:,1]-y).max(axis=1)<.0001]
   if not len(t):continue
   el=p[:];el[9]=t.flatten().tolist()
   if not adj or not linksFor([el]+[arr[i] for i in adj])[0]:
    bad.append((n,'head' if top else 'foot',round(y,2),j,np.mean(t,(0,1)).round(2).tolist()))
 if bad:
  print(f.stem,len(bad),cc.Counter(b[:3] for b in bad).most_common(7),flush=True)
 assert not bad,(f.stem,bad[:4])
for f in sys.argv[1:]:check(Path(f))
