import struct,json,gzip,sys,math
import numpy as np
from records import CASES,SITE,ROOT
from scenes import scene
from wall import names,specification
import rhino3dm as rh
from concurrent.futures import ProcessPoolExecutor
def array_geom(raw):
 vs,faces=raw;tri=np.asarray(vs,np.float64)[np.array(faces,np.int32)]
 normals=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);length=np.linalg.norm(normals,axis=1)
 keep=length>1e-12;tri=tri[keep];normals=normals[keep]/length[keep,None]
 vals=np.concatenate((tri,np.repeat(normals[:,None,:],3,axis=1)),axis=2).reshape(-1,6).round(6).astype('<f4')
 unique,indices=np.unique(vals,axis=0,return_inverse=True);return unique,indices.reshape(-1).astype('<u2' if len(unique)<65536 else '<u4')
def glb(elems,case,stage):
 doc=dict(asset={'version':'2.0','generator':'ID3 Enclosure Atlas'},scene=0,scenes=[{'nodes':[]}],nodes=[],meshes=[],materials=[],buffers=[],bufferViews=[],accessors=[])
 buf=bytearray(); mats={};meshkeys={};compiled={};bounds=[np.full(3,np.inf),np.full(3,-np.inf)]
 def accessor(a,typ,num,shape,target):
  a=np.ascontiguousarray(a);buf.extend(bytes((-len(buf))%4));v=len(doc['bufferViews']);doc['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,target=target));buf.extend(a.tobytes())
  rec=dict(bufferView=v,componentType=typ,count=num,type=shape)
  if shape=='VEC3':rec.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
  doc['accessors'].append(rec);return len(doc['accessors'])-1
 def material(color):
  if color not in mats:
   rgb=[(int(color[k:k+2],16)/255)**2.2 for k in [0,2,4]]
   glass=color in ['8baeb8','587b86','aec2c5'];metal=color in ['bac0bf','47585b','a3664e','485052','a05c3e','858b8b','a76347','b8bdbd','b48169','976550']
   m=dict(name='Material '+color,doubleSided=True,pbrMetallicRoughness={'baseColorFactor':rgb+[.62 if glass else 1],'metallicFactor':.48 if metal else .05,'roughnessFactor':.30 if glass or metal else .73})
   if case['slug']=='calgary-library' and stage in (0,1):
    # A calibrated diagram palette keeps the three infill values legible under both renderers.
    doc['extensionsUsed']=['KHR_materials_unlit']
    m['extensions']={'KHR_materials_unlit':{}}
    m['extras']={'fineJoint':True}
   if glass:m['alphaMode']='BLEND'
   mats[color]=len(doc['materials']);doc['materials'].append(m)
  return mats[color]
 for el in elems:
  r=el.role
  root=len(doc['nodes']);doc['scenes'][0]['nodes'].append(root)
  doc['nodes'].append(dict(name=el.title or r,translation=list(el.pos),rotation=[0,math.sin(el.yaw/2),0,math.cos(el.yaw/2)],extras={'role':r,'title':el.title or r,'travel':el.move},children=[]))
  for (kind,color),raw in el.template.buckets.items():
   key=(el.key,kind,color)
   if key not in meshkeys:
    vals,idx=array_geom(raw);compiled[key]=(vals[:,:3],idx)
    a=accessor(vals[:,:3],5126,len(vals),'VEC3',34962);n=accessor(vals[:,3:],5126,len(vals),'VEC3',34962);ind=accessor(idx,5123 if idx.itemsize==2 else 5125,len(idx),'SCALAR',34963)
    meshkeys[key]=len(doc['meshes']);doc['meshes'].append(dict(primitives=[dict(attributes={'POSITION':a,'NORMAL':n},indices=ind,material=material(color))]))
   vals=compiled[key][0]
   rm=np.array([[math.cos(el.yaw),0,-math.sin(el.yaw)],[0,1,0],[math.sin(el.yaw),0,math.cos(el.yaw)]])
   pts=vals@rm+np.asarray(el.pos);mv=np.asarray(el.move)
   bounds[0]=np.minimum(bounds[0],np.min(pts,axis=0)+np.minimum(mv,0));bounds[1]=np.maximum(bounds[1],np.max(pts,axis=0)+np.maximum(mv,0))
   nm=(names(case).get(kind,el.title or kind))
   child=len(doc['nodes']);doc['nodes'][root]['children'].append(child);doc['nodes'].append(dict(name=nm,mesh=meshkeys[key],extras={'title':nm,'description':case['text'][min(stage,3)][0]}))
 doc['buffers']=[{'byteLength':len(buf)}];buf.extend(bytes((-len(buf))%4))
 j=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
 raw=b'glTF'+struct.pack('<II',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
 bounds=np.array(bounds);target=bounds.mean(axis=0);extent=bounds[1]-bounds[0];d=max(extent[0]*.92,extent[1]*1.68,extent[2]*1.05)
 direction=np.array([.47 if stage<2 else .76,.21 if stage<2 else .37,1.]);direction/=np.linalg.norm(direction)
 if case['slug']=='calgary-library' and stage==0:
  from calgary_pattern import DATA
  street=DATA['camera']
  return raw,dict(file='stage-1.glb.gz',target=street['target'],camera=street['eye'],fov=44,bounds=bounds.tolist(),photoLens={'width':street['frame'][0],'height':street['frame'][1],'focal':street['focal']})
 if case['slug']=='calgary-library' and stage==1:direction=np.array([0.,0.,1.])
 return raw,dict(file=f'stage-{stage+1}.glb.gz',target=target.tolist(),camera=(target+direction*d).tolist(),fov=34,bounds=bounds.tolist())
def rhino(c,scenes,target):
 model=rh.File3dm();model.Settings.ModelUnitSystem=rh.UnitSystem.Meters
 # Placed examples let all four teaching scales be inspected in one Rhino file.
 groups={};w,h=c['width'],c['height'];midx={}
 for idx,elems in enumerate(scenes):
  parent=rh.Layer();parent.Name=['01 Facade zones','02 Panel layout','03 Inside the panel','04 Floor edge','04 Outside corner','04 Structural context'][idx];pi=len(model.Layers);model.Layers.Add(parent)
  offset=[0,w*(c['cols']*.55+3.3),w*(c['cols']*.55+6.2),w*(c['cols']*.55+9.2),w*(c['cols']*.55+13.2),w*(c['cols']*.55+17.6)][idx]
  if c['slug']=='calgary-library':offset=[0,81,103,115,131,206][idx]
  # Aggregate identical finish meshes within each stage without duplicating document objects.
  stages={}
  for el in elems:
   s,cs=math.sin(el.yaw),math.cos(el.yaw)
   for (role,color),(vs,faces) in el.template.buckets.items():
    key=(role,color); mesh=stages.setdefault(key,rh.Mesh()) if key not in stages else stages[key];n=len(mesh.Vertices)
    for x,y,z in vs:
     X=cs*x+s*z+el.pos[0]+el.move[0]+offset;Y=y+el.pos[1]+el.move[1];Z=-s*x+cs*z+el.pos[2]+el.move[2]
     mesh.Vertices.Add(X,-Z,Y)
    for a,b,d in faces:mesh.Faces.AddFace(n+a,n+b,n+d)
  for (role,col),mesh in stages.items():
   if (idx,role) not in groups:
    layer=rh.Layer();layer.Name=names(c).get(role,role.title()).replace(':',' ').replace('/','-');layer.ParentLayerId=model.Layers[pi].Id;groups[idx,role]=len(model.Layers);model.Layers.Add(layer)
   if col not in midx:
    m=rh.Material();m.Name='Finish '+col;rgb=tuple(int(col[k:k+2],16) for k in [0,2,4]);m.DiffuseColor=rgb+(255,)
    if c['slug']=='calgary-library':
     if col in ('8baeb8','587b86'):m.Transparency=.46;m.Reflectivity=.12
     elif role=='glazing':m.Transparency=.12;m.Reflectivity=.22
     elif col in ('b2b6b2','b7c1c1','aebabc','bac2bf','aeb5b4'):m.Reflectivity=.36
    midx[col]=len(model.Materials);model.Materials.Add(m)
   att=rh.ObjectAttributes();att.LayerIndex=groups[idx,role];att.Name=names(c).get(role,role)+' '+col;att.MaterialIndex=midx[col];att.MaterialSource=rh.ObjectMaterialSource.MaterialFromObject
   mesh.Normals.ComputeNormals();mesh.Compact();model.Objects.AddMesh(mesh,att)
 assert model.Write(str(target),7)
def run(c):
 dest=SITE/c['slug']/'assets';dest.mkdir(exist_ok=True,parents=True);scenes=[scene(c,k) for k in range(6)]
 records=[]
 for k,e in enumerate(scenes):
  data,rec=glb(e,c,k);records.append(rec)
  (dest/rec['file']).write_bytes(gzip.compress(data,compresslevel=7,mtime=0))
 (dest/'camera.json').write_text(json.dumps({'stages':records}))
 rhino(c,scenes,dest/'study.3dm')
 print(c['slug'],flush=True);return c['id']
if __name__=='__main__':
 with ProcessPoolExecutor(max_workers=5) as pool:list(pool.map(run,CASES))
