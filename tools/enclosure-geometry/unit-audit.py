from pathlib import Path
import json,numpy as np,manifold3d as mf, collections, concurrent.futures,sys
root=Path('build/enclosure-geometry')
def check(path):
 meta=json.loads(path.read_text());raw=np.fromfile(path.with_suffix('.bin'),np.float64); sets=json.loads(path.with_suffix('.sets').read_text());hits=json.loads(path.with_suffix('.hits').read_text())['pairs']
 by=collections.defaultdict(dict)
 for i,j,v,f in hits:
  if f>1e-4 and v>1e-9:by[i][j]=(v,f)
 solids={}
 def solid(i):
  if i not in solids:
   r=meta[i];v=raw[r[5]:r[6]].reshape((-1,3));_,pos,idx=np.unique(v.round(8),axis=0,return_index=True,return_inverse=True)
   solids[i]=mf.Manifold(mf.Mesh64(v[pos].copy(),idx.reshape(-1,3).astype(np.uint64)))
  return solids[i]
 summary=[]
 for family in sets:
  allhits=collections.Counter();failunits=0
  for unit in family['all']:
   uu=set(unit);cases=[(i,j) for i in unit for j in by[i].keys()&uu];failunits+=bool(cases)
   for i,j in cases:allhits[(meta[i][1].split(' · ')[0],meta[j][1].split(' · ')[0])]+=1
  animated=collections.Counter()
  for examples in family.get('motions',[family['example']]):
   for t in [.25,.5,.75,1]:
    lod=np.array([meta[i][7]['lo'] for i,d in examples])+t*np.array([d for i,d in examples]);hid=np.array([meta[i][7]['hi'] for i,d in examples])+t*np.array([d for i,d in examples])
    for a,(i,di) in enumerate(examples):
     js=np.where(np.all(hid[a+1:]>lod[a]+.00001,axis=1)&np.all(lod[a+1:]<hid[a]-.00001,axis=1))[0]+a+1
     for b in js.tolist():
      j,dj=examples[b]
      if di==dj:continue
      aa,bb=solid(i),solid(j);v=(aa^bb.translate((np.array(dj)-di)*t)).volume()
      if v>max(1e-9,min(aa.volume(),bb.volume())*1e-4):
       animated[(meta[i][1].split(' · ')[0],meta[j][1].split(' · ')[0])]+=1
  summary.append({'family':family['f'],'units':len(family['all']),'failed':failunits,'intersections':sum(allhits.values()),'types':allhits.most_common(),'motion':animated.most_common()})
 path.with_suffix('.review').write_text(json.dumps(summary));print(path.stem,sum(s['failed'] for s in summary),sum(sum(c for p,c in s['motion']) for s in summary),flush=True)
if __name__=='__main__':
 with concurrent.futures.ProcessPoolExecutor(4) as pool:list(pool.map(check,[root/(a+'.json') for a in sys.argv[1:]] if len(sys.argv)>1 else sorted(root.glob('*.json'))))
