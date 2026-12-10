from interfaces import fit
from pathlib import Path
import numpy as np, manifold3d as mf, json, base64,gzip,collections,sys,concurrent.futures
import os
root=Path(os.environ.get('ENCLOSURE_SOURCE','build/enclosure-geometry'));out=Path('teaching/id3/morphology/enclosure/handbook/joinery');out.mkdir(exist_ok=True)
def make(path):
 slug=path.stem.split('_')[0];meta=json.loads(path.read_text());raw=np.fromfile(path.with_suffix('.bin'),np.float64);hits=json.loads(path.with_suffix('.hits').read_text())['pairs']
 cutters=collections.defaultdict(set);solids={};index={};lookup={};shapes=[];skipped=collections.Counter();done=0
 def solid(i):
  if i not in solids:
   r=meta[i];v=raw[r[5]:r[6]].reshape((-1,3));_,pos,idx=np.unique(v.round(8),axis=0,return_index=True,return_inverse=True)
   solids[i]=mf.Manifold(mf.Mesh64(v[pos].copy(),idx.reshape(-1,3).astype(np.uint64)))
  return solids[i]
 for i,j,vol,frac in hits:
  for a,b in [(i,j),(j,i)]:
   if fit(slug,meta[a],meta[b],frac):
    cutters[a].add(b);break
 for a,which in cutters.items():
  body=solid(a);orig=body.volume()
  result=mf.Manifold.batch_boolean([body]+[solid(b) for b in sorted(which)],mf.OpType.Subtract).simplify(1e-8)
  if result.is_empty() or result.volume()<orig*.47 or result.status()!=mf.Error.NoError:skipped['excessive removal']+=1;continue
  mesh=result.to_mesh64();v=np.array(mesh.vert_properties)[:,:3];f=np.asarray(mesh.tri_verts)
  # Do not export slivers which would collapse at the viewer's precision.
  rel=np.rint((v-np.array(meta[a][7]['lo']))*1e7).astype(np.int64); unique,inv=np.unique(rel,axis=0,return_inverse=True);ff=inv[f];rr=np.cross((unique[ff[:,1]]-unique[ff[:,0]]).astype(float),unique[ff[:,2]]-unique[ff[:,0]])
  if np.any(np.all(rr==0,axis=1)):skipped['degenerate output']+=1;continue
  try: re=mf.Manifold(mf.Mesh64(unique.astype(float)/1e7,ff.astype(np.uint64)))
  except mf.ManifoldError:skipped["precision"]+=1;continue
  if re.status()!=mf.Error.NoError or abs(result.volume()-re.volume())>max(1e-10,orig*.0003):skipped['precision']+=1;continue
  # Canonical local coordinates reuse the mesh for identical machined parts.
  shifted=np.array([np.roll(tri,-np.argmin(tri)) for tri in ff]);ff=shifted[np.lexsort(shifted.T[::-1])]
  data=[unique.tolist(),ff.tolist()];token=json.dumps(data,separators=(',',':'))
  if token not in lookup:lookup[token]=len(shapes);shapes.append(data)
  rr=meta[a];key=rr[0];bbox=[round(v,6) for v in rr[7]['lo']+rr[7]['hi']]
  index[key]=[lookup[token],bbox];done+=len(which)
 payload=json.dumps([index,shapes],separators=(',',':')).encode()
 packed=base64.b64encode(gzip.compress(payload,compresslevel=8,mtime=0)).decode()
 (out/(path.stem+'.js')).write_text("// Machined interface meshes, in tenths of a micrometre relative to each installed part.\nexport default '"+packed+"';\n")
 print(path.stem,len(index),len(shapes),done,skipped,len(packed),flush=True)
if __name__=='__main__':
 with concurrent.futures.ProcessPoolExecutor(4) as pool:list(pool.map(make,[root/(a+'.json') for a in sys.argv[1:]] if len(sys.argv)>1 else sorted(root.glob('*.json'))))
