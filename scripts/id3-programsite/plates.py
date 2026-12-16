"""Vector plates from the unmodified course sheets. Run from root with the drawing folder.
One compressed directory of SVGs per project. No raster payloads or external assets.
"""
import sys,cv2 as cv,numpy as np,json,gzip
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
cv.setNumThreads(1)
src=Path(sys.argv[1])
out=Path('teaching/id3/morphology/programsite/plates')
def path(cnt,eps=.87):
 p=cv.approxPolyDP(cnt,eps,True).reshape(-1,2)
 if len(p)<3:return ''
 return 'M'+' '.join(map(str,p.ravel().tolist()))+'Z'
def plate(i,j,context):
 img=cv.imread(str(src/f'{i}-{j}.jpg'),0)
 w=1720 if context else 2320
 h=round(img.shape[0]*w/img.shape[1])
 img=cv.resize(img,(w,h),interpolation=cv.INTER_AREA if w<img.shape[1] else cv.INTER_CUBIC)
 if i==27 and j==2:img=img[:int(w*.41),:];h=len(img)
 bg=cv.morphologyEx(img,cv.MORPH_CLOSE,np.ones((19,19),np.uint8))
 line=(cv.subtract(bg,img)>26)|(img<153)
 if not context:line=cv.dilate(line.astype('uint8'),np.ones((2,2),np.uint8)).astype(bool)
 # Strong silhouettes and fine drafting strokes have distinct graphic weights.
 layers=[]
 for name,b in [('fine',line),('cut',(img<110)&line)]:
  a=b.astype('uint8')
  if name=='cut':a=cv.morphologyEx(a,cv.MORPH_OPEN,np.ones((3,3),np.uint8))
  cs=cv.findContours(a,cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE)[0]
  paths=''.join(path(c,.68 if not context else .95) for c in cs if cv.contourArea(c)>3.5)
  layers.append(f'<path class="{name}" fill-rule="evenodd" d="{paths}"/>')
 # Candidate enclosed regions are selectable, separate from named spaces.
 # Use a fixed scale relative to the sheet. Preserve holes for courtyards.
 a=(img<170).astype('uint8')
 if not context:a=cv.dilate(a,np.ones((2,2),np.uint8))
 a=cv.morphologyEx(a,cv.MORPH_CLOSE,np.ones((3,3),np.uint8))
 if not context:a=cv.morphologyEx(a,cv.MORPH_OPEN,np.ones((2,2),np.uint8))
 r=8 if context else 20
 a=cv.morphologyEx(a,cv.MORPH_CLOSE,cv.getStructuringElement(cv.MORPH_ELLIPSE,(r,r)))
 hits=[]
 for mask in ([a,1-a] if context else [1-a]):
  cs,rels=cv.findContours(mask,cv.RETR_CCOMP,cv.CHAIN_APPROX_SIMPLE)
  if rels is None:continue
  for n,c in enumerate(cs):
   if rels[0,n,3]>=0:continue
   x,y,u,v=cv.boundingRect(c)
   if u*v>w*h*.44 or min(u,v)<w*.009 or cv.contourArea(c)<(w*.014)**2:continue
   d=path(c,2.3)
   child=rels[0,n,2]
   while child!=-1:
    q=cs[child]
    if cv.contourArea(q)>100:d+=path(q,1.75)
    child=rels[0,child,0]
   if d:hits.append(f'<path class="area" fill-rule="evenodd" d="{d}"/>')
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'+''.join(layers+hits)+'</svg>'
def draw(i):
 c=json.loads((out.parent/f'{i}.json').read_text())
 ids=set([c['site']]+[l['sheet'] for l in c['levels']]) if i<25 else {25:[1,2,3],26:[2,3],27:[1,2,3],28:[1,2,3,4],29:[1,2]}[i]
 if i==9:ids.add(3)
 data={str(j):plate(i,j,j==c['site'] and i not in [1,13,29]) for j in sorted(ids)}
 buf=gzip.compress(json.dumps(data,separators=(',',':')).encode(),6,mtime=0)
 (out/f'{i}.bin').write_bytes(buf)
 print(i,len(buf),[d.count('class="area"') for d in data.values()],flush=True)
if __name__=='__main__':
 with ProcessPoolExecutor(4) as pool:list(pool.map(draw,range(30)))
