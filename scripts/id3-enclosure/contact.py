import ctypes as c,numpy as np,sys,json,collections as cc,os
from pathlib import Path
lib=c.CDLL('unified/c.so').getcontacts
lib.argtypes=[c.c_int,c.c_void_p,c.c_void_p,c.c_void_p,c.c_int,c.c_double]
def linksFor(a,tol=.00015):
 n=len(a)
 vs=np.concatenate([np.array(q[9],np.float64) for q in a])
 sizes=np.asarray([len(q[9])//9 for q in a],np.int32);out=np.empty((max(30000,n*250),2),np.int32)
 k=lib(n,sizes.ctypes.data,vs.ctypes.data,out.ctypes.data,len(out),tol);assert k>=0
 links=[[] for i in a]
 for i,j in out[:k].tolist():links[i].append(j);links[j].append(i)
 return links
def audit(key,a,links,frame=False):
 live=set(j for j,p in enumerate(a) if not frame or p[2]=='structure')
 b=[];bottom=min(a[i][5]['lo'][1] for i in live)
 while live:
  loop=[live.pop()]
  for j in loop:
   for x in links[j]:
    if x in live:loop.append(x);live.remove(x)
  if min(a[j][5]['lo'][1] for j in loop)>bottom+.001 and not(key=='90-100' and any(a[j][1]=='Shop floor' for j in loop)):b.append(loop)
 if b:
  print(key,'S' if frame else 'E',len(b),sum(map(len,b)),sum(a[j][8] for g in b for j in g),str(cc.Counter(a[j][1] for g in b for j in g).most_common(6))[:175],flush=True)
  if os.getenv("DETAIL"):
   for g in sorted(b,key=len,reverse=True)[:int(os.getenv("DETAIL"))]:
    print(len(g),*[(a[j][1],np.mean(list(a[j][5].values()),0).round(3).tolist()) for j in g[:2]])
 return b
def run(f):
 a=json.load(open(f));key=Path(f).stem
 links=linksFor(a)
 frame=audit(key,a,links,True)
 allparts=audit(key,a,links)
 Path(f).with_suffix('.contact').write_text(json.dumps([links,frame,allparts]))
if __name__=='__main__':
 for f in sys.argv[1:]:run(f)
