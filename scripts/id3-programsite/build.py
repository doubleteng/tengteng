"""Run from the repository root with the course drawing directory as argv[1].
index.json lists projects with title, refs[{g,id,items[{title,id}]}].
Inputs are <project>-<sheet>.jpg and <project>-<category>.txt.
Writes only geometry and metadata. Photographs and sheets stay on Drive.
"""
import cv2 as cv, numpy as np, re,sys,json
from pathlib import Path
from shapely.geometry import Polygon
from cases import cases,cuts
cv.setNumThreads(1)
src=Path(sys.argv[1])
dst=Path('teaching/id3/morphology/programsite')
rows=json.loads((src/'index.json').read_text())
def ring(t):
 a=list(map(float,t.split()))
 if len(a)==4:
  x,y,u,v=a
  a=[x,y,u,y,u,v,x,v]
 return np.array(a).reshape((-1,2))
def extract(i,l):
 a=cv.imread(str(src/f"{i}-{l['sheet']}.jpg"),0)
 x,y,s=l['offset']
 k=12
 m=np.float32([[k*200*s/a.shape[1],0,x*k],[0,k*200*s/a.shape[1],y*k]])
 parts=[[ring(t) for t in p.split('/')]for p in l.pop('p').split(';')]
 w,h=(np.concatenate([r[0] for r in parts]).max(axis=0)*k+4).astype(int)
 mask=np.zeros((h,w),np.uint8)
 for outer,*holes in parts:
  if not Polygon(outer,holes).is_valid:print('invalid',i,l['name'])
  cv.fillPoly(mask,[(outer*k).astype(np.int32)],255)
  for hole in holes:cv.fillPoly(mask,[(hole*k).astype(np.int32)],0)
 l['parts']=[[a.flatten().tolist() for a in r] for r in parts]
 l['walls']=[]
 if i in [26,27]:return
 if i==17:a=cv.erode(a,np.ones((2,2),np.uint8))
 grey=cv.warpAffine(a,m,(w,h),borderValue=255)
 ink=grey[mask>0]
 threshold=np.clip(np.percentile(ink,3)+34,125,202)
 b=((grey<threshold)&(mask>0)).astype('uint8')
 # Retain long runs plus heavier poche, ignoring fine hatching and short ticks.
 size=max(2,round(min(w,h)*.003))
 def clean(a,u,v):return cv.morphologyEx(a,cv.MORPH_OPEN,np.ones((v,u),np.uint8))
 b=cv.morphologyEx(b,cv.MORPH_CLOSE,np.ones((2,2),np.uint8))
 b=clean(b,size,size)|clean(b,27,2)|clean(b,2,27)
 if i in [0,1,4,5,7,8,9,10,11,12,15,16,17,18,20,21,22,23,24,28,29]:
  dark=((grey<175)&(mask>0)).astype("uint8")
  long=clean(dark,32,1)|clean(dark,1,32)
  if i==22:long[:int(104*k)]=0
  if i in [4,5,9,10,20,22,23,28]:
   for ang in range(0,180,5):
    kernel=np.zeros((25,25),np.uint8)
    dx,dy=np.rint(11*np.array([np.cos(np.deg2rad(ang)),np.sin(np.deg2rad(ang))])).astype(int)
    cv.line(kernel,(12-dx,12-dy),(12+dx,12+dy),1)
    long|=cv.morphologyEx(dark,cv.MORPH_OPEN,kernel)
  b|=cv.dilate(long,np.ones((3,3),np.uint8))
 b&=mask
 contours,links=cv.findContours(b,cv.RETR_CCOMP,cv.CHAIN_APPROX_SIMPLE)
 if links is None:return
 def poly(c):
  return (cv.approxPolyDP(c,1.65,True).reshape(-1,2)*10/k).round().astype(int)
 for n,c in enumerate(contours):
  if links[0,n,3]>=0:continue
  u,v,r,t=cv.boundingRect(c)
  if max(r,t)<25 and (min(r,t)<6 or cv.contourArea(c)<.6*r*t):continue
  c1=poly(c)
  if len(c1)<3:continue
  holes=[]
  z=links[0,n,2]
  while z>=0:
   if cv.contourArea(contours[z])>23:
    hole=poly(contours[z])
    if len(hole)>2:holes.append(hole)
   z=links[0,z,0]
  shape=Polygon(c1,holes).buffer(0)
  for p in getattr(shape,'geoms',[shape]):
   if p.area<22:continue
   l['walls'].append([np.array(t.coords[:-1]).round().astype(int).flatten().tolist() for t in [p.exterior,*p.interiors]])
items=[]
for i,(r,c) in enumerate(zip(rows,cases)):
 refs=r['refs']
 a=refs[0]
 lines=(src/f"{i}-{a['g']}.txt").read_text().splitlines()
 title=r['title'].replace('_','’')
 info=' · '.join(lines[1:3]) if i<16 else lines[3].replace(' | ',' · ')
 images=[[] for _ in range(6)]
 sheets={}
 for j,z in enumerate(a['items']):
  if not z['title'].endswith('.jpg'):continue
  if i==1 and j in [0,6,9]:z=next(t for t in refs[1]['items'] if t['title']==z['title'])
  name=re.sub('^(Photo )?[0-9]+ - ','',z['title'][:-4])
  sheets[j]=z['id']
  if (i,j) in [(13,5),(27,3),(27,5)]:continue
  group=0 if z['title'].startswith('Photo') else next((k for k,v in [(1,'axono|diagram|render'),(2,'detail(?!ed)|joint'),(3,'section'),(5,'elevation')] if re.search(v,name,re.I)),4)
  images[group].append(z['id']+'|'+name)
 slug=re.sub('[^a-z0-9]+','-',title.lower())
 items.append(dict(id=i,title=title,slug=slug,info=info,cover=images[0][0].split('|')[0],groups=[t['g'] for t in refs]))
 if i==27:c['cuts']=cuts
 for l in c['levels']:
  extract(i,l)
  l['drawing']=sheets[l['sheet']] if i!=27 else None
 c.update(images=images,folder=a['id'],context=sheets[c['site']],source=next((t for t in lines if t.startswith('http')),None))
 print(i,[len(l['walls']) for l in c['levels']])
 (dst/f'{i}.json').write_text(json.dumps(c,separators=(',',':'),ensure_ascii=False)+'\n')
(dst/'catalog.js').write_text('export const cases = '+json.dumps(items,indent=2,ensure_ascii=False)+';\n')
