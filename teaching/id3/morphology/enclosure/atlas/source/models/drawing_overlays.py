"""Reproject actual model generators' original sheet points; no second tracing."""
from pathlib import Path
import json
from PIL import Image
from records import ROOT,SITE,CASES
models=ROOT
cases=['taubman']+[case['slug'] for case in CASES]
base=SITE
def meta(i):
    return json.loads((base/cases[i]/'study.js').read_text().split('=',1)[1].strip().rstrip(';'))
def save(i,data):
    (base/cases[i]/'study.js').write_text('window.ENCLOSURE_STUDY='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
import sys
from PIL import ImageDraw
sys.path.insert(0,str(models))
from surveyed_context import Sheet,models_for
records={}
def path(key,points,closed):
 pts=[tuple(p) for p in points]
 records.setdefault(key,[]).append(pts+pts[:1] if closed else pts)
area,line=Sheet.area,Sheet.line
def capture_area(self,name,outer,holes=(),**params):
 for pts in [outer,*holes]:path(self.key,pts,True)
 return area(self,name,outer,holes,**params)
def capture_line(self,name,pts,*args,**kwargs):
 shift={'Raised gallery level · perimeter':(372,0),'Middle gallery level · perimeter':(0,273),'Upper gallery level · perimeter':(372,273)}.get(name,(0,0))
 path(self.key,[(x+shift[0],y+shift[1]) for x,y in pts],False)
 return line(self,name,pts,*args,**kwargs)
Sheet.area,Sheet.line=capture_area,capture_line
for i in range(24):
 records.clear();models_for(i);d=meta(i);k=5;key=d['manifest']['stages'][k]['reference']
 if i==18:
  r=json.loads((models/'calgary-floors.json').read_text())[1]
  for a in [r['perimeter'],r['atrium'],*r['columnFootprints']]:path(key,[(x/.8,y/.8) for x,y in a],True)
 assert key in records,(i,key)
 ref=d['evidence'][key];img=Image.open(base/cases[i]/'assets'/ref['file']).convert('RGB')
 w=1450;h=round(img.height*w/img.width);img=img.resize((w,h),Image.Resampling.LANCZOS)
 img=Image.blend(img,Image.new('RGB',img.size,'white'),.18)
 layer=Image.new('RGBA',img.size);draw=ImageDraw.Draw(layer)
 for a in records[key]:
  points=[(round(x*w/900),round(y*w/900)) for x,y in a]
  draw.line(points,fill=(185,53,21,235),width=2,joint='curve')
 img=Image.alpha_composite(img.convert('RGBA'),layer).convert('RGB');filename='structure-overlay.webp'
 img.save(base/cases[i]/'assets'/filename,quality=88,method=4)
 d['evidence']['trace-check']=dict(file=filename,title='Model outlines over the original drawing',type='Drawing comparison',publication=ref['publication'],credit=ref['credit'],caption='Orange lines are the model outlines projected onto this sheet. The underlying drawing shows the surrounding building and the elements outside the modelled cut.')
 d['views'][-1]['evidence']=list(dict.fromkeys([key,'trace-check',*d['views'][-1]['evidence']]))
 d['manifest']['stages'][5]['overlay']='trace-check';save(i,d)
