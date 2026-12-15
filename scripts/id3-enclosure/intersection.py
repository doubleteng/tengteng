from solve import make
from pathlib import Path
import json,sys,numpy as np,base64,gzip
p=Path(sys.argv[1]);key=p.stem
sh,r,*factor=json.loads(gzip.decompress(base64.b64decode(p.read_text().split('"')[1])))
bb=[];sol={};bad=[];large=[];count=0
def points(i):
 q=r[i];v,f=sh[q[7]]
 return (np.array(v).reshape(-1,3)+q[8])*(factor or [1e-8])[0]
for i in range(len(r)):
 a=points(i);bb.append((a.min(axis=0),a.max(axis=0)))
lo,hi=np.array(bb).transpose((1,0,2))
def solid(i):
 if i not in sol:
  s=make(points(i)[sh[r[i][7]][1]],digits=11);sol[i]=s
  if s.status().name!='NoError' or s.is_empty():bad.append(i)
 return sol[i]
active=[]
for i in lo[:,0].argsort():
 active=[j for j in active if hi[j,0]-lo[i,0]>.000001]
 if len(active):
  js=np.asarray(active)
  for j in js[(np.minimum(hi[js],hi[i])-np.maximum(lo[js],lo[i])>.000001).all(axis=1)]:
   count+=1
   a=solid(i);b=solid(j);vol=(a^b).volume()
   if vol>1e-8:large.append((int(i),int(j),r[i][2],r[j][2],vol))
 active.append(i)
print(key,len(r),len(sol),count,len(bad),len(large),str(sorted(large,key=lambda a:-a[-1])[:2]),flush=True)

assert not bad and not large, key
