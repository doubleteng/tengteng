from pathlib import Path
import sys,json,base64,gzip,os,heapq,collections as cc,math
import numpy as np
from solve import precision
out=Path('hb/installed')
out.mkdir(exist_ok=True)
def pack(f):
 key=Path(f).stem;records=json.load(open(f))
 links,S,E=json.loads(Path(f).with_suffix('.contact').read_bytes())
 # Clipping a beam against a recessed wall may cut off a sliver on the room side of the panel.
 # Keep only frame solids that remain part of the supporting structure. Never drop a panel.
 assert not E,(key,'unconnected installed solids',len(E))
 shards={j for g in S for j in g}
 for j in shards:
  p=records[j];assert p[2]=='structure' and not p[8]
 # Retain real structural members from the drawing only where they meet a supporting member.
 structural={j for j,p in enumerate(records) if p[2]=='structure' and j not in shards}
 stack=list(structural)
 for j in stack:
  for n in links[j]:
   p=records[n]
   if p[2]=='zone' and p[3]=='primary' and n not in structural:
    structural.add(n);stack.append(n)
 # Use conservative shortest chains through ties, rails and brackets. Prefer frame and
 # non-facing members over a path crossing the outer faces of other units.
 parent={};D={};queue=[]
 for i in structural:
  parent[i]=-1;D[i]=0;heapq.heappush(queue,(0,i))
 while queue:
  cost,i=heapq.heappop(queue)
  if cost!=D[i]:continue
  for j in links[i]:
   if j in shards:continue
   q=records[j];w=(1 if q[3] in ['support','primary','secondary','fixing'] else 3 if q[3] in ['joint','backing'] else 9)
   c=cost+(w if q[2]=='zone' else 24)
   if c<D.get(j,1e10):parent[j]=i;D[j]=c;heapq.heappush(queue,(c,j))
 assert len(parent)==len(records)-len(shards),(key,'no support',cc.Counter(records[i][1] for i in range(len(records)) if i not in shards and i not in parent))
 # One prototype per untranslated shape. Coordinates use the precision of the original cuts.
 ids={j:i for i,j in enumerate(j for j in range(len(records)) if j not in shards)}
 scale=10**precision(key)
 lookup={};shapes=[];packed=[];hist=cc.Counter()
 for j in ids:
  q=records[j];v=np.rint(np.asarray(q[9]).reshape(-1,3)*scale).astype('int64')
  ref=v.min(axis=0);vs=(v-ref).tolist()
  vertices={};index=[]
  for r in vs:index.append(vertices.setdefault(tuple(r),len(vertices)))
  raw=tuple(vertices),tuple(index)
  s=lookup.get(raw)
  if s is None:s=len(shapes);lookup[raw]=s;shapes.append(([x for r in vertices for x in r],index))
  cat=0 if q[2]=='structure' else 1 if q[2]=='enclosure' else 3 if j in structural else 2
  hist[cat]+=1
  near=([ids[k] for k in links[j] if k in ids and records[k][2]!='enclosure'] if cat in [2,3] else [])
  packed.append([cat,q[0],q[1],q[3],q[10],q[11],q[12],s,ref.tolist(),ids.get(parent[j],-1),near])
 raw=json.dumps([shapes,packed]+([1/scale] if scale!=100000000 else []),separators=(',',':'),ensure_ascii=False).encode('utf8')
 b=base64.b64encode(gzip.compress(raw,compresslevel=7,mtime=0)).decode()
 (out/(key+'.js')).write_text('// Installed solids, contact links and pick identifiers. Rebuild with scripts/id3-enclosure.\nexport default "'+b+'";\n')
 print(key,len(packed),len(shapes),len(b),hist,flush=True)
if __name__=='__main__':pack(sys.argv[1])
