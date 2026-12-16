import os,sys,json,re,collections as cc,math,gzip,base64,itertools
from pathlib import Path
import numpy as np
from manifold3d import Manifold as M,Mesh64,OpType as Op
def make(a,digits=9):
 a=np.array(a).reshape(-1,3)
 vs,ind=np.unique(a.round(digits),axis=0,return_inverse=True)
 ind=ind.reshape(-1,3)
 try:solid=M(Mesh64(vs,ind.astype(np.uint64)))
 except Exception:solid=M()
 if not solid.is_empty() and solid.status().name=='NoError' and solid.volume()>0:return solid
 # Recover opposite triangle orientation on hand-entered face loops.
 links=cc.defaultdict(list)
 for j,t in enumerate(ind.tolist()):
  for u,v in zip(t,t[1:]+t[:1]):links[(min(u,v),max(u,v))].append((j,u<v))
 adj=cc.defaultdict(list)
 for e in links.values():
  if len(e)==2:
   (j,s),(k,t)=e;adj[j].append((k,s==t));adj[k].append((j,s==t))
 vis={}
 for i in range(len(ind)):
  if i in vis:continue
  vis[i]=False;stack=[i]
  for j in stack:
   for k,flip in adj[j]:
    if k not in vis:vis[k]=vis[j]^flip;stack.append(k)
  for j in stack:
   if vis[j]:ind[j]=ind[j,::-1]
  a,b,c=vs[ind[stack]].transpose(1,0,2)
  if (np.cross(a,b)*c).sum()<0:ind[stack]=ind[stack,::-1]
 try:solid=M(Mesh64(vs,ind.astype(np.uint64)))
 except Exception:solid=M()
 return solid
def start(f):
 o=json.loads(Path(f).read_bytes());q=o['parts'];key=o['key'];z=o['zone'];return key,z,q
def valid(f):
 key,z,q=start(f);bad=cc.Counter()
 for p in q:
  s=make(p[9])
  if s.status().name!='NoError' or s.is_empty() or s.volume()<0:bad[p[1]]+=1
 print(key,len(q),sum(bad.values()),str(bad)[:350],flush=True)
if __name__=='__main__' and sys.argv[1]=='valid':
 for f in sys.argv[2:]:valid(f)
def restore(p):
 a=np.array(p[9]).reshape(-1,3,3)
 if np.ptp(a[:,:,1])>0 and len(set(a[:,:,1].flatten().round(7)))==2:
  import shapely as sh
  base=a[:,:,1].min();top=a[:,:,1].max()
  rings=[sh.Polygon(t[:,[0,2]]) for t in a if np.max(t[:,1])-base<1e-7]
  shape=sh.union_all([i for i in rings if i.is_valid])
  rings=[np.ascontiguousarray(np.array(r.coords)[:-1]) for poly in sh.get_parts(sh.orient_polygons(shape)) for r in [poly.exterior,*poly.interiors]]
  import manifold3d
  return manifold3d.CrossSection(rings).extrude(top-base).rotate((-90,0,0)).mirror([0,0,1]).translate((0,base,0))
 # one very small clipped outline
 return M.hull_points(np.unique(a.reshape(-1,3),axis=0))
# Long shared faces on oblique grids accumulate measurable residual volume
# if their intersection vertices are rounded before export.
def precision(key):
 return 10 if key in {'barnes','taubman','south-mountain','osu-chiller','pavillon-le-corbusier','evergreen','euravenir','erie','crac','90-100','arizona-hsib','calgary-library_building','museo-jumex','olver','spiez','tortosa','van-buren','yale-british-art'} else 8

def installed(f):
 key,z,parts=start(f);o=z['origin'];u,v=z['along'],z['outward']
 # Model each slotted rail as one folded profile before cutting screw holes.
 # Treating every segment of the web as an independent support corrupts picks.
 if key=='evergreen':
  groups=cc.defaultdict(list);other=[]
  for p in parts:
   if p[12]=='Horizontal slotted glass-fibre Z girt':groups[p[11]].append(p)
   else:other.append(p)
  for group in groups.values():
   p=group[0][:]
   rail=M.batch_boolean([make(q[9]) for q in group],Op.Add)
   assert not rail.is_empty() and len(rail.decompose())==1,p[11]
   mesh=rail.to_mesh64()
   p[9]=np.array(mesh.vert_properties)[:,:3][mesh.tri_verts].flatten().tolist()
   p[1]='Slotted glass-fibre Z girt';p[0]='zone/'+p[11]+'/'+p[1]+'/0'
   other.append(p)
  parts=other
 x0,x1,y0,y1=z['extent'];d0,d1=z['skin']
 if key=='van-buren':
  skylights=[make(p[9]) for p in parts if p[1]=='Roof opening tool']
  # Rejoin the returns around the high and low slots before drilling the anchors.
  bays=cc.defaultdict(list);other=[]
  for p in parts:
   if p[1]=='Notched precast concrete':bays[p[11]].append(p)
   elif p[1]!='Roof opening tool':other.append(p)
  for pieces in bays.values():
   p=pieces[0][:]
   mesh=M.batch_boolean([make(t[9]) for t in pieces],Op.Add).to_mesh64()
   p[9]=np.array(mesh.vert_properties)[:,:3][mesh.tri_verts].flatten().tolist()
   other.append(p)
  parts=other
 if key=='tortosa':
  for p in parts:
   if p[2]=='zone' and p[11].startswith('ax/'):
    p[2]='enclosure';p[7]=p[8]=0
  # The reveal is already a closed ring. Only the fluted unit has separate returns.
  castings=cc.defaultdict(list);other=[]
  for p in parts:
   if p[1] in ('Fluted GRC front shell','GRC jamb return','GRC end return'):
    castings[p[11]].append(p)
   else:other.append(p)
  for units in castings.values():
   p=units[0][:]
   solid=M.batch_boolean([make(t[9]) for t in units],Op.Add)
   mesh=solid.to_mesh64()
   p[9]=np.array(mesh.vert_properties)[:,:3][mesh.tri_verts].flatten().tolist()
   other.append(p)
  parts=other
  # E.01 is 320 mm overall. Leave full-depth edges beside cores and
  # openings, plus solid heads above the provisional support stations.
  supports=[p[5] for p in parts if p[1] in ('Concrete column','Perimeter pier','Lift and stair wall','Core return','Concrete pier')]
  def waffle(s):
   lo,y,z,hi,Y,Z=s.bounding_box()
   if Y<1:return s
   keep=[b for b in supports if abs(b['hi'][1]-y)<.01 or b['lo'][1]<y<b['hi'][1]]
   cells=[]
   for x in np.arange(1.25,hi-.98,.84):
    for t in np.arange(-1.86,z+.98,-.84):
     if any(b['lo'][0]-.94<x<b['hi'][0]+.94 and b['lo'][2]-.94<t<b['hi'][2]+.94 for b in keep):continue
     if not all(s.ray_cast((x+i,y-.05,t+j),(x+i,y+.12,t+j)) for i in [-.74,.74] for j in [-.74,.74]):continue
     cells.append(M.cube((.69,.25,.69)).translate((x-.345,y-.01,t-.345)))
   return s-M.batch_boolean(cells,Op.Add) if cells else s
 if key=='pavillon-le-corbusier':
  for p in parts:
   if p[2]=='zone' and p[11].startswith('face/'):
    p[2]='enclosure';p[7]=p[8]=0
 if key=='national-archives':
  for p in parts:
   if p[2]=='zone' and not re.match(r'^(Mount/)?E-([1-6]) / |^E seam [1-5]/|^E bed [0-5]/',p[11]):
    p[2]='enclosure';p[7]=p[8]=0
 if key in ('yale-british-art','van-buren','barnes','taubman','south-mountain','osu-chiller','museo-jumex'):
  for p in parts:
   if p[2]=='zone' and (p[11].startswith('side/') if key not in ('south-mountain','taubman','barnes','van-buren','yale-british-art') else p[11].startswith('ax/')):
    p[2]='enclosure';p[7]=p[8]=0
 if key=='arizona-hsib':
  for p in parts:
   if p[2]!='zone':continue
   if not re.match(r'^(Mount/)?Bay (17|18|19) / tier [34] ',p[11]):
    p[2]='enclosure';p[7]=p[8]=0
 # Depth intervals of the outer wall and its air space at the measured bay.
 band={'m9-c':(-2.88,1.15),'south-mountain':(-5.08,.72),'taubman':(-1.15,.72),'springsteen':(-.72,.62),
 'calgary-library_building':(-.28,.18),'osu-chiller':(-.52,1.1),'barnes':(-.8,.4),'spiez':(-.5,.27),'tortosa':(-.61,.22),'crac':(-.81,.45)}
 a,b=band.get(key,(min(-.46,d0-.06),max(.42,d1+.09)))
 def block(l,r,y,Y,s,t):
  m=np.array([[u[0],0,v[0],o[0]],[0,1,0,o[1]],[u[1],0,v[1],o[2]]])
  return M.cube((r-l,Y-y,t-s)).translate((l,y,s)).transform(m)
 mask=block(x0,x1,y0,y1,a,b)
 if key=="van-buren":mask=block(x0,x1,-.031,y1+.031,a,b)
 if key=='national-archives':
  openings=[]
  for p in parts:
   if p[1]=='Escape door':
    l,r=p[5]['lo'],p[5]['hi']
    openings.append(M.cube((r[0]-l[0],2.37,1.2)).translate((l[0],l[1]-.17,l[2]-.6)))
 if key=='spiez':mask=block(x0-.012,x1,y0,y1,a,b)
 if key=='tortosa':mask=block(x0,x1,y0,y1,a,b)
 # Recess the continuous deck, not just its outermost strip, wherever the
 # panel folds behind the original drawing outline.
 setbacks={'artists-ateliers_a1':-.25,'artists-ateliers_d4':-.25,'euravenir':-.255,
 'tortosa':-.49,'erie':-.3,'calgary-library_building':-.245,
 'spiez':-.1154,'barnes':-.22}
 edge=block(x0,x1,y0-.5,y1+.015,setbacks.get(key,-.22),.65)
 if key=='osu-chiller':
  tools={p[11]:make(p[9]) for p in parts if p[1]=='Aperture tool'}
 def priority(p):
  uid,n,scope,l=p[:4]
  if key=='yale-british-art':
   if n.endswith((' anchor',' bolt')):return 0
   if n.startswith(('Perimeter beam','Gallery slab','Roof beam grid','Transfer beam')):return 1
   if n.startswith('Gallery beam'):return 2
   if scope=='structure':return 3
   return 4 if l=='support' else 5
  if key=='van-buren':
   if n=='Receiver anchor':return 0
   if scope=='structure':return 1
   if n=='Concealed receiver':return 2
   return 4 if l=='backing' else 3
  if key=='tortosa':
   if n=='Stainless concrete anchor':return 0
   if scope=='structure':return 1 if n.endswith('floor') else 2
   if n=='Concrete roof-edge upstand':return 2
   if n=='Screen support rail':return 3
   if n=='GRC screen back':return 4
   if n=='North terrace' or n=='Lower terrace':return 9
   if l=='fixing':return 3
   if l=='support':return 4
   if l=='backing':return 6
   return 5
  if key=='barnes':
   if n=='Receiver bolt':return 0
   if n.endswith((' column',' pier')) or n in ('Base pad','Truss bearing arm','Top chord','Bottom chord'):return .1
   if n in ('Gallery edge girder','Opening header','Concrete perimeter beam','Roof cross beam'):return .2
   if scope=='structure':return 1
   if n=='Facade receiver':return 2
   if n=='Horizontal support tube':return 2.5
   if l=='fixing':return 3
   if l=='support':return 4
   if l=='backing':return 6
   return 5
  if key=='taubman':
   if n in ('Flange bolt','Indicative concealed fixing axis'):return 0
   if n in ('Steel column','Upper column','Inset column','Raker footing','Column footing'):return .1
   if n in ('Edge girder','Spine girder','Bridge chord','Landing girder'):return .2
   if n in ('Opening header','Transverse girder'):return 1
   if n in ('Glass fibre shroud','Moulded joint flange'):return 1.5
   if scope=='structure':return 2
   if l in ('fixing','support'):return 3
   if l=='joint':return 4
   if l in ('panel','finish','backing'):return 5
   return 6
  if key=='south-mountain':
   if n in ('Steel column','Upper column','Porch column','Hall post','Lantern post','Plant post'):return 0
   if n in ('Well header','Overhang girder','Shade support','Monitor curb','Courtyard header','Roof return'):return 1
   if n.endswith((' girder',' head','Hall beam')):return 2
   if n.endswith('trimmer') or n=='Perimeter diagonal':return 3
   if scope=='structure':return 4
   if l=='fixing':return 5
   if n in ('Folded copper plank','Vertical plank carrier'):return 5.5
   if l=='support':return 6
   if l=='backing':return 7
   return 8
  if key=='osu-chiller':
   if n=='Aperture tool':return -1
   if n=='Stainless pin':return 0
   if l in ('joint','support','fixing'):return 1
   if scope!='structure':return 3 if n.startswith('Concrete body') else 2
   if n in ('Steel column','Screen post','Facade girder','Crown girder','Ground floor beam','Facade tie beam'):return 4
   if n in ('Opening trimmer','Facade tie beam'):return 6
   return 5
  if key=='pavillon-le-corbusier':
   if n in ('Welded canopy sheet','Link sheet'):return 0
   if n in ('Canopy edge girder','Link girder'):return 1
   if n in ('Canopy spine','Link seam','Canopy seat'):return 2
   if n.startswith('Canopy') or n=='Link wall pier':return 3
   if n=='Welded stiffener':return 4
   if l=='fixing' or n=='Frame through bolt':return 5
   if n in ('Module upright','Module rail','Bolted frame node'):return 6
   if n in ('Intermediate upright','Intermediate rail','Brace gusset'):return 7
   if l=='support':return 8
   if l=='panel':return 9
   if scope!='structure':return 10 if l!='joint' else 11
   if n=='Ground deck':return 12
   if n=='Basement lid':return 13
   return 14
  if key=='national-archives':
   if n in ('Panel restraint into cast-in insert','Vertical fixing to deck edge'):return 0
   if l=='fixing' or n=='Anodised trim at inside return':return 1
   if l=='support':return 2
   if n=='Monolithic precast unit with cast relief':return 3
   if l=='joint':return 4
   if n in ('Stack girder','Office beam','Roof light support'):return 5
  if key=='museo-jumex':
   if n in ('Rail to angle screw','Bolt through vertical angle','Anchor to structural concrete','Rear undercut stud and expansion head'):return 0
   if n in ('Column line girder','Gallery perimeter beam','Roof bearing','Plaza girder','Gallery slab','Box floor soffit','Public plaza'):return 1
   if scope in ('zone','enclosure') and p[11]:return 10 if l=='backing' else 2
   if n in ('Concrete column','Lower concrete column','Shaft trimmer'):return 3
   if n in ('Gallery wall','Bearing wall'):return 4
   if n in ('Roof end post','Valley bearing'):return 4.5
   if n in ('Roof truss chord','Roof truss tie'):return 5
   if n=='Secondary rafter':return 5.5
   if n in ('Roof stone anchor','Roof undercut head'):return 0
   if n=='Roof stone rail':return 6
   if n=='Roof rail shoe':return 7
   if n=='Stone slope':return 8
  if key=='arizona-hsib':
   if n in ('Cast-in anchor','Girder bearing seat'):return 0
   if n in ('90 foot plate girder','Girder bearing seat','V transfer beam','V column','Concrete support band','Base slab'):return 1
   if n in ('Final concrete topping','Versa Deep-Dek composite floor','Porch slab'):return 2
   if n in ('Loft support column','Porch column'):return 3
  if key=='evergreen' and scope=='structure':
   if n=='Bowstring upper chord':return .6
   if n=='Curved tie':return .7
   if n=='Truss web':return .8
   if n=='Bowstring diagonal':return .9
   if n in ('Gym perimeter column','Classroom column','Pergola post','Mezzanine hanger','Dining steel column','Garden column','Gallery hanger'):return 0
   if n in ('Steel transfer girder over gym','Classroom girder','Upper dining girder','Hung mezzanine beam','Dining cross girder','Gallery beam'):return .5
  if key=='evergreen' and n in ('Fin floor cleat','Fin outrigger'):return 5
  if key=='evergreen' and n=='Hood jamb anchor':return 0
  if key=='evergreen' and n=='Roof enclosure post':return 1
  if key=='olver':
   if n in ('Embedded steel shear connector','Steel heel shoe','South steel end cap','Central steel bullet hub','Stair stringer','Stair suspension rod','Stair hanger plate','Chord connection plate'):return 0
   if n=='Tension rod clevis':return .5
   if n in ('Cast steel timber socket','Steel tension rod','Glulam compression strut'):return 1
   if n.startswith('CLT shear wall'):return 5
   if scope=='enclosure':
    if l=='fixing':return 12
    if l=='support':return 13
    if l=='joint':return 14
    if l=='backing':return 15
    return 16
  if key.startswith('artists-ateliers') and n=='Concrete pier behind the rainscreen':return -1
  if key.startswith('artists-ateliers') and n=='Studio column':return 6.5
  if scope=='enclosure' and n in {'Timber cassette stud','Clip through insulation','Stone support bracket','Cold-formed steel stud','Vertical aluminium carrier'}:return 11
  if scope=='zone':
   if p[6] or (l=='primary' and re.search(r'floor|slab|deck|box .*skin',n,re.I)) or key=='spiez' and re.search('Timber edge rib|floor-box rib',n):return -1
   if key=='south-mountain' and 'Perimeter steel support' in n:return -1
   if key=='tortosa' and 'inner concrete pier' in n:return -1
   if key=='museo-jumex' and 'concrete gallery wall' in n:return -1
   if key=='spiez' and 'timber stud' in n:return -1
   if key=='national-archives' and n in ['Ground-plan support','Illustrative receiving foundation at grade']:return -1
   if l=="fixing" and re.search("bolt|screw|stud|fixing|anchor|pin",n,re.I):return 0
   if key=='national-archives' and l=='finish':return 0
   if p[8]:return 1
   if l=='fixing':return 0
   if l=='support':return 2
   if l in ('panel','finish','joint'):return 3
   if l=='primary':return 5
   return 4
  if scope=='structure':
   if key=="mjostarnet" and n=="Glulam wind brace":return 0
   if re.search(r'slab|floor|deck|plank|box skin|terrace|upper wing|gallery slab|upper studio|concrete base|public plaza|balcony extension',n,re.I) and not re.search('joist|girder|wall|beam|rib|column|truss',n,re.I):return 6
   if re.search(r'column|post|pier|bearing wall|core|stair wall|gallery wall|concrete support|glulam upright',n,re.I):return 7
   if re.search('girder|header|chord|perimeter|edge beam|trimmer|box edge|collector|wall|strut',n,re.I):return 8
   return 9
  if re.search('roof|canopy|skylight|parapet|flashing cap|terrace|soffit|coping',n,re.I):return 10
  return 11 if re.search('mullion|frame|upright|post',n,re.I) else 12 if re.search('transom|rail|support|seat|fin|joist|bracket',n,re.I) else 13
 def overlap(r,L,R):
  return all(r['lo'][j]<R[j]-1e-7 and r['hi'][j]>L[j]+1e-7 for j in range(3))
 def cut(m,c):
  if not c:return m
  # keep subtracting solids in small batches to avoid large unions of remote members
  for j in range(0,len(c),36):
   m=M.batch_boolean([m]+c[j:j+36],Op.Subtract)
   if m.is_empty():break
  return m
 def disjoint(m,r):
  if m.is_empty():return True
  bb=m.bounding_box();ba=r.bounding_box()
  return any(ba[j]>=bb[j+3]-1e-7 or bb[j]>=ba[j+3]-1e-7 for j in range(3))
 def clean(m):
  return m.volume()<1e-12 or m.is_empty()
 solids={};p0={};tags=cc.Counter();events=cc.Counter()
 for i,p in enumerate(parts):
  rank=priority(p)
  if rank<0:continue
  n=p[1];r=p[4]
  s=make(p[9])
  if s.is_empty():s=restore(p);tags['restored']+=1
  if s.is_empty():raise ValueError(p[:3])
  if key=='van-buren' and n in ('Roof deck','Roof skin'):
   s=cut(s,[o for o in skylights if not disjoint(s,o)])
  if key=='tortosa' and n=='Concrete floor':s=waffle(s)
  if key=='osu-chiller' and n.startswith('Concrete body') and p[11] in tools:s=s-tools[p[11]]
  if key=='national-archives' and (n=='Monolithic precast unit with cast relief' or p[3]=='joint'):
   s=cut(s,[door for door in openings if not disjoint(s,door)])
  if p[2]=='enclosure' and overlap(r,[x0-.1,y0-.1,a-.08],[x1+.1,y1+.1,b+.07]):
   if key not in ('yale-british-art','van-buren','tortosa','barnes','taubman','south-mountain','osu-chiller','pavillon-le-corbusier','national-archives','museo-jumex','olver','evergreen','arizona-hsib') and rank!=10 and not disjoint(s,mask):
    s=s-mask;tags['replaced']+=1
  if p[2]=='structure' and rank==6 and key in setbacks and not disjoint(s,edge):
   if key!='spiez' or n=='Timber box skin':s=s-edge
  if clean(s):continue
  solids[i]=s;p0[i]=rank
 # Use plan cells and all three extents to reject remote cutters.
 index=cc.defaultdict(set);big=set();bounds={};orig={};keep={}
 def cells(bb):
  mn=[math.floor((x+1e-7)/2) for x in bb[:3]];mx=[math.floor((x-1e-7)/2) for x in bb[3:]]
  if math.prod(y-x+1 for x,y in zip(mn,mx))>280:return None
  return list(itertools.product(*(range(x,y+1) for x,y in zip(mn,mx))))
 # Cut each intersection exactly once. Full-depth brackets are fitted into the
 # member behind, not drawn on top of an intact panel or duplicate edge.
 for i in sorted(solids,key=lambda j:(p0[j],j)):
  s=solids[i];p=parts[i];bb=s.bounding_box();cs=cells(bb)
  cand=set(indexed for indexed in big) if cs is not None else set(orig)
  if cs is not None:
   for c in cs:cand.update(index[c])
  def box(j):
   q=bounds[j]
   return bb[0]<q[3]-1e-7 and bb[3]>q[0]+1e-7 and bb[1]<q[4]-1e-7 and bb[4]>q[1]+1e-7 and bb[2]<q[5]-1e-7 and bb[5]>q[2]+1e-7
  candidates=[j for j in sorted(cand) if box(j)]
  cutters=[]
  for j in candidates:
   if (s^orig[j]).volume()>1e-12:
    cutters.append(orig[j]);events[(parts[i][1],parts[j][1])]+=1
  new=cut(s,cutters)
  if len(cutters):tags['fit']+=1
  if clean(new):
   if p[8]:tags['lost member']+=1
   tags['covered']+=1
   continue
  keep[i]=new;orig[i]=s;bounds[i]=bb
  if cs is None:big.add(i)
  else:
   for c in cs:index[c].add(i)
 # Mesh inspection takes the exact same coordinates as the published model.
 records=[]
 for i in sorted(keep):
  mesh=keep[i].to_mesh64()
  pts=np.asarray(mesh.vert_properties)[:,:3]
  faces=np.asarray(mesh.tri_verts)
  p=parts[i];p[9]=pts[faces].flatten().round(precision(key)).tolist();p[5]={'lo':pts.min(0).tolist(),'hi':pts.max(0).tolist()}
  p[4]=None
  records.append(p)
 log=Path('unified/solids',key+'.json')
 log.write_text(json.dumps(records,separators=(',',':'),ensure_ascii=False))
 log.with_suffix('.events').write_text(str(tags)+'\n'+'\n'.join(str((k,v)) for k,v in events.most_common()))
 print(key,len(parts),len(records),dict(tags),len(events),flush=True)
if __name__=='__main__' and sys.argv[1]=='go':
 for f in sys.argv[2:]:installed(f)
