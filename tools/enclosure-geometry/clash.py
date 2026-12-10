import json, numpy as np, manifold3d as mf, sys, os, re
from pathlib import Path
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
root=Path(os.environ.get('ENCLOSURE_SOURCE','build/enclosure-geometry'))
def audit(path):
 meta=json.loads(path.read_text());raw=np.fromfile(path.with_suffix('.bin'),np.float64)
 lo=np.array([r[7]['lo'] for r in meta]);hi=np.array([r[7]['hi'] for r in meta])
 objects={};vols={};err=[];rect={};pairs=[]
 def solid(i):
  if i in objects:return objects[i]
  r=meta[i];v=raw[r[5]:r[6]].reshape((-1,3));_,pos,idx=np.unique(v.round(8),axis=0,return_index=True,return_inverse=True)
  obj=mf.Manifold(mf.Mesh64(v[pos].copy(),idx.reshape(-1,3).astype(np.uint64)))
  if obj.status()!=mf.Error.NoError:err.append(i)
  vol=obj.volume();vols[i]=vol;objects[i]=obj
  rect[i]=vol>0 and abs(vol-np.prod(hi[i]-lo[i]))<max(1e-14,vol*1e-9)
  return obj
 tol=.00001
 for i in range(len(meta)):
  ii=np.where(np.all(hi[i+1:]>lo[i]+tol,axis=1)&np.all(lo[i+1:]<hi[i]-tol,axis=1))[0]+i+1
  for j in ii.tolist():
   # Alternative cutaway frames are assessed separately from the full-building frame.
   r,t=meta[i],meta[j]
   if ((r[4]=='structure' and t[4]=='zone' and t[2] in ('primary','secondary')) or (t[4]=='structure' and r[4]=='zone' and r[2] in ('primary','secondary'))):continue
   a,b=solid(i),solid(j);extent=np.minimum(hi[i],hi[j])-np.maximum(lo[i],lo[j])
   if rect[i] and rect[j]:vv=np.prod(extent)
   else:vv=(a^b).volume()
   if vv>max(1e-12,min(vols[i],vols[j])*1e-8):
    pairs.append([i,j,round(vv,12),round(vv/max(1e-12,min(vols[i],vols[j])),7)])
 result={'pairs':pairs,'error':err}
 path.with_suffix('.hits').write_text(json.dumps(result,separators=(',',':')))
 print(path.stem,len(meta),len(pairs),len(err),flush=True)
if __name__=='__main__':
 paths=[root/(a+'.json') for a in sys.argv[1:]] if len(sys.argv)>1 else sorted(root.glob('*.json'))
 with ProcessPoolExecutor(4) as e:list(e.map(audit,paths))
