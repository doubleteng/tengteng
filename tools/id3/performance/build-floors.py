from pathlib import Path
import argparse,json,collections,hashlib,gzip,struct,sys
import numpy as np
from scipy.spatial.transform import Rotation
parser=argparse.ArgumentParser()
parser.add_argument('--models',type=Path,required=True,help='Directory of source .glb.gz models pinned by the catalog')
parser.add_argument('--output',type=Path,required=True)
parser.add_argument('--review',type=Path,required=True)
args=parser.parse_args();SRC=args.models
args.output.mkdir(parents=True,exist_ok=True);args.review.mkdir(parents=True,exist_ok=True)
candidates=json.loads(Path(__file__).with_name('floor-sources.json').read_text())
class Scene:
 def __init__(self,p):
  raw=gzip.decompress(p.read_bytes()); n=struct.unpack_from('<I',raw,12)[0]
  self.doc=json.loads(raw[20:20+n]);self.data=memoryview(raw)[28+n:]
  self.nodes=self.doc['nodes'];self.parents={c:i for i,n in enumerate(self.nodes) for c in n.get('children',[])};self.mats={}
 def matrix(self,i):
  if i not in self.mats:
   n=self.nodes[i]
   if 'matrix'in n:m=np.array(n['matrix']).reshape(4,4).T
   else:
    m=np.eye(4);m[:3,:3]=Rotation.from_quat(n.get('rotation',[0,0,0,1])).as_matrix() @ np.diag(n.get('scale',[1,1,1]));m[:3,3]=n.get('translation',0)
   self.mats[i]=self.matrix(self.parents[i])@m if i in self.parents else m
  return self.mats[i]
 def acc(self,k):
  a=self.doc['accessors'][k];v=self.doc['bufferViews'][a['bufferView']]
  t=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1',5120:'i1',5122:'<i2'}[a['componentType']]);w={'SCALAR':1,'VEC3':3}[a['type']]
  array=np.ndarray((a['count'],w),t,buffer=self.data,offset=a.get('byteOffset',0)+v.get('byteOffset',0),strides=(v.get('byteStride',w*t.itemsize),t.itemsize))
  if a.get('normalized'):
   return np.maximum(array.astype('f8')/np.iinfo(t).max,-1)
  return array
 def polys(self,i):
  n=self.nodes[i]
  if 'mesh' not in n:return []
  m=self.matrix(i);out=[]
  for p in self.doc['meshes'][n['mesh']]['primitives']:
   v=self.acc(p['attributes']['POSITION']);v=v@m[:3,:3].T+m[:3,3]
   f=self.acc(p['indices']).reshape(-1,3) if 'indices' in p else np.arange(len(v)).reshape(-1,3)
   out.append((p.get('material',-1),v[f]))
  return out
 def sub(self,i):
  yield i
  for c in self.nodes[i].get('children',[]):yield from self.sub(c)

from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
import re,hashlib,gzip,os
from shapely.geometry import box
OUT=args.output
# Source node IDs are pinned to the unchanged model content hashes.
exclude={'ava-barbat':[411,412,413,446],'hannah-brown':[4,14,99,116],'donovan-yousif':[13],'madison-pounall':[13]}
report=json.loads((args.review/"floor-report.json").read_text()) if (args.review/"floor-report.json").exists() else {}
for s,rows in candidates.items():
 if os.environ.get("ONLY") and s not in os.environ["ONLY"].split(","):continue
 sc=Scene(SRC/f'{s}.glb.gz');floors=collections.defaultdict(list)
 if s=='ayden-key':
  reg=sc.doc['extras']['siteRegistration']
  # Rhino inches, X/Y plan, with +Y parallel to the hall and the long grain.
  a=np.deg2rad(reg['rotationDeg'])
  plank_axes=np.array([[np.cos(a),-np.sin(a)],[-np.sin(a),-np.cos(a)]])
  origin=np.array([-24462.22,-5208.80])*.0254@plank_axes+[reg['dx'],-reg['dy']]
  # Inside the building line, the flush foundation returns continue the lobby floor.
  # Clip to their actual top faces so no exterior pavement or opening is covered.
  limits=box(3,0,717,1296).union(box(717,723,1206,1197))
  mask=Polygon(np.asarray(limits.exterior.coords)*.0254@plank_axes+origin)
  assert sc.nodes[100]['extras']['layer']=='Structure / Foundation'
  for _,tt in sc.polys(100):
   for tri in tt[np.abs(tt[:,:,1]-2.4384).max(axis=1)<.001]:
    cap=Polygon(tri[:,[0,2]]).intersection(mask)
    # Match the quantized ground slab elevation in this GLB so both faces share one finish.
    if cap.area>0:floors[2.4387].append(cap)
 for ni in {'donovan-yousif':[20,24,28,32],'evan-bergsma':[22]}.get(s,[]):rows=rows+[[ni,sc.nodes[ni]['name'],sc.nodes[ni].get('extras',{})]]
 for ni,label,extras in rows:
  if ni in exclude.get(s,[]):continue
  for mat,t in sc.polys(ni):
   n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);a=np.linalg.norm(n,axis=1)/2
   keep=(n[:,1]>a*1.999)&(a>1e-5)
   for tri in t[keep]:
    y=round(float(tri[:,1].mean()),4 if s in ('amelia-day','ayden-key') else 2)
    if s=='bryce-butler' and y>10:continue
    if s=='madison-pounall' and 5<y<6:continue
    floors[y].append(Polygon(tri[:,[0,2]]))
 floors={y:unary_union(ps) for y,ps in floors.items()}
 floors={y:p for y,p in floors.items() if p.area>15}
 # Reversed slab bottom faces are sometimes authored with upward normals.
 # Prefer the upper coplanar footprint when the faces are less than 0.4 m apart.
 for y in sorted(floors):
  higher=[p for yy,p in floors.items() if y+.006<yy<y+.4]
  if higher:floors[y]=floors[y].difference(unary_union(higher).buffer(.005))
 floors={y:p for y,p in floors.items() if p.area>8}
 polys=[];meta=[];fig,axes=plt.subplots(1,len(floors),figsize=(max(4,len(floors)*3),7),squeeze=False)
 for ax,(y,p) in zip(axes[0],sorted(floors.items())):
  print(s,y,'start',flush=True)
  segments=[]
  for ni,node in enumerate(sc.nodes):
   name=node.get('name','')+' '+node.get('extras',{}).get('layer','')
   if not re.search('wall|partition|glaz|glass|enclosure|facade|panel|clad|window|structure|foundation|leaf|boundar',name,re.I):continue
   if re.search('roof|canop|louver|fins|corrugat|mesh|furnitur|furnishing|pv |photovolta|handrail|railing|stair|truss|beam|purlin|brac|column|rod|cable',name,re.I):continue
   if 'mesh' in node and any(p.get('mode',4)!=4 for p in sc.doc['meshes'][node['mesh']]['primitives']):continue
   for _,tt in sc.polys(ni):
    h=y+1.25;tt=tt[(tt[:,:,1].min(axis=1)<h)&(tt[:,:,1].max(axis=1)>h)]
    for tri in tt:
     hits=[]
     for a,b in zip(tri,np.roll(tri,-1,axis=0)):
      if (a[1]<h)!=(b[1]<h):hits.append((a+(b-a)*((h-a[1])/(b[1]-a[1])))[[0,2]])
     if len(hits)==2 and np.linalg.norm(hits[0]-hits[1])>.00001:segments.append(LineString(hits))
  lines=unary_union(segments)
  bands=unary_union([line.buffer(1.15,quad_segs=1,cap_style=3) for line in segments])
  components=[bands] if bands.geom_type=='Polygon' else getattr(bands,'geoms',[])
  shell=unary_union([Polygon(b.exterior) for b in components if b.geom_type=='Polygon' and Polygon(b.exterior).area>15])
  finish=p if s=='ava-barbat' or y<0 else p.intersection(shell.buffer(-.04).simplify(.015,preserve_topology=True))
  # Both projects have bounded floor plates, including their stair and atrium cuts.
  # The end projections and glazed café in Kerrytown Open Exchange extend past the wall mask.
  if s in ('amelia-day','ayden-key'):finish=p
  if s=='madison-pounall':finish=p.intersection(box(-72.5,-1,-38.8,43))
  # Slab tops remain the exact limit: no bridging an original atrium or stair opening.
  parts=[finish] if finish.geom_type=='Polygon' else getattr(finish,'geoms',[])
  min_area=.0001 if s=='ayden-key' else .35
  parts=[v for v in parts if v.geom_type=='Polygon' and v.area>min_area]
  finish=unary_union(parts)
  assert finish.difference(p).area<1e-6, 'Finish bridges an original slab opening'
  def draw(shape,color,alpha=1):
   for v in ([shape] if shape.geom_type=='Polygon' else getattr(shape,'geoms',[])):
    if v.geom_type!='Polygon':continue
    ax.fill(*v.exterior.xy,color=color,alpha=alpha)
    for h in v.interiors:ax.fill(*h.xy,color='white')
  draw(p,'#cbd5e1');draw(finish,'#ca9564',.9)
  for line in segments:ax.plot(*line.xy,color='#111827',lw=.3)
  ax.set_title(f'{y:.2f} m\n{finish.area:.0f} / {p.area:.0f} m²');ax.set_aspect('equal');ax.invert_yaxis();ax.tick_params(labelsize=6)
  tris=[]
  for part in parts:
   # GEOS constrained triangulation retains every opening and concavity.
   for t in constrained_delaunay_triangles(part).geoms:
    v=list(t.exterior.coords)[:3]
    if Polygon(v).exterior.is_ccw:v.reverse()
    corners=[[round(x,5),round(y+.012,5),round(z,5)] for x,z in v]
    if s=='ayden-key' and Polygon([(x,z) for x,_,z in corners]).area<1e-9:continue
    tris.extend(corners)
  if tris:
   polys.append(dict(elevation=round(y+.012,5),positions=tris));meta.append(dict(elevation=y,sourceArea=round(p.area,2),finishArea=round(finish.area,2),triangles=len(tris)//3))
 fig.suptitle(s);fig.tight_layout();fig.savefig(args.review/f'{s}-floors.png',dpi=110);plt.close(fig)
 data=dict(sourceSHA256=hashlib.sha256((SRC/f'{s}.glb.gz').read_bytes()).hexdigest(),finishThickness=.012,levels=polys)
 if s=='ayden-key':
  assert len(polys)==4
  data['uvFrame']=dict(origin=origin.tolist(),u=plank_axes[0].tolist(),v=plank_axes[1].tolist())
 raw=json.dumps(data,separators=(',',':')).encode();(OUT/f'{s}.json.gz').write_bytes(gzip.compress(raw,mtime=0))
 report[s]=meta;print(s,meta,flush=True)
(args.review/'floor-report.json').write_text(json.dumps(report,indent=2))
