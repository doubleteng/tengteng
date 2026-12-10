"""Calgary street elevation and motif, registered to the architect's unit study and street view.

Local pattern coordinates use one half-bay in X and one hexagon side in Y.
The cells share six boundary vertices. Extra edge-midpoints are used only where
an internal seam terminates there. Each returned field is a single closed panel outline.
"""
from pathlib import Path
import json, math
import numpy as np
from geometry import Parts
from connections import elem
DATA=json.loads(Path(__file__).with_name('calgary-motifs.json').read_text())
R=DATA['radius'];HALF=R*math.sqrt(3)/2;W=2*HALF;H=3*R
GRID=np.array(DATA['grid']);ORIGIN=np.array(DATA['origin']);SEL=tuple(DATA['selected'])
CORNERS=np.array([(0,-1),(1,-.5),(1,.5),(0,1),(-1,.5),(-1,-.5)],float)
RING=np.empty((12,2));RING[::2]=CORNERS;RING[1::2]=(CORNERS+np.roll(CORNERS,-1,axis=0))*.5
STACK_Y=(SEL[1]-6)*R  # The traced horizontal joint n=6 crosses the lower half of this motif.
CHOSEN=next(a for a in DATA['cells'] if (a['k'],a['n'])==SEL)
def fields(cell):
 rays=cell['rays']
 if not rays:return [(CORNERS.copy(),*cell['fields'][0])]
 out=[]
 for (k,n),(material,tone) in zip(zip(rays,rays[1:]+rays[:1]),cell['fields']):
  boundary=[i%12 for i in range(k,k+(n-k)%12+1) if i%2==0 or i%12 in [k,n]]
  out.append((np.vstack(([0,0],RING[boundary])),material,tone))
 return out
def meshgroup(out,p,role,title,move=(0,0,0)):
 if p.buckets:out.append(elem((role,len(out)),p,role,title,move))
def tone(mat,v):
 if mat=='light':
  v=int(np.clip(190+(v-175)*.66,173,218));rgb=(v+2,v+3,v)
 elif mat=='frit':rgb=(int(v*.89),int(v*.98),int(v*1.06))
 else:rgb=(int(v*.77),int(v*.91),int(v*1.02))
 return ''.join(f'{int(np.clip(c,0,255)):02x}' for c in rgb)
def cut(poly,fn):
 out=[]
 for a,b in zip(poly,np.roll(poly,-1,axis=0)):
  v,w=fn(a),fn(b)
  if v>=0:out.append(a)
  if (v>=0)!=(w>=0):out.append(a+(b-a)*(v/(v-w)))
 return np.asarray(out)
def value(k,idx):return np.interp(k,np.arange(len(GRID)),GRID[:,idx])
def street(k,n):
 return np.array([value(k,0),value(k,2)-R*n,value(k,1)])-ORIGIN
def datum(k,high):
 return street(k,value(k,3 if high else 4))
def shape(cell,xy):
 xy=np.asarray(xy,float)
 # The photo extent crops the roof and sill independently of the hexagon phase.
 for fn in [lambda a:a[0],lambda a:len(GRID)-1-a[0],lambda a:a[1]-value(a[0],3),lambda a:value(a[0],4)-a[1]]:
  if len(xy)<3:return []
  xy=cut(xy,fn)
 return xy
def add_poly(p,role,col,xy,mapping,depth):
 from calgary import face
 pts=[mapping(float(x),float(y)) for x,y in xy]
 # Coordinates in the diagram run down the page. Reverse to face the street.
 face(p,role,col,list(reversed(pts)),depth)
def add_elevation(out,layout):
 from calgary import face,bar3
 center=np.array(SEL);pieces=Parts();motif=Parts();base=Parts();metal=Parts();cedar=Parts()
 local=lambda k,n:np.array([(k-SEL[0])*HALF,(SEL[1]-n)*R,0])
 mapping=local if layout else street
 # A metal sightline on dark glazing is lighter than the glass. A shader-only
 # silhouette darkens both sides of the joint and loses that detail at street scale.
 joints={}
 def collect_seams(poly,q,chosen,glazed):
  for a,b in zip(poly,np.roll(poly,-1,axis=0)):
   v=b-a;vv=np.dot(v,v)
   if vv<1e-8:continue
   cuts=[(0.,a),(1.,b)]
   for mid in RING[1::2]+q:
    f=np.dot(mid-a,v)/vv
    if .001<f<.999 and np.linalg.norm(mid-a-f*v)<1e-6:cuts.append((f,mid))
   cuts.sort(key=lambda t:t[0])
   for (_,u),(_,v) in zip(cuts,cuts[1:]):
    key=tuple(sorted((tuple(np.round(u,4)),tuple(np.round(v,4)))))
    data=joints.get(key,(False,False))
    joints[key]=(data[0] or chosen,data[1] or glazed)
 for cell in DATA['cells']:
  q=np.array([cell['k'],cell['n']]);chosen=tuple(q)==SEL
  # Exactly six neighbours touch the sides of the selected hexagon.
  if layout and not chosen and tuple(np.round(q-center,3)) not in ((-2,0),(2,0),(-1,-1.5),(1,-1.5),(-1,1.5),(1,1.5)):continue
  for xy,mat,light in fields(cell):
   poly=xy+q
   if not layout:poly=shape(cell,poly)
   if len(poly)<3:continue
   g=motif if chosen else pieces
   role='front' if mat=='light' else 'glazing'
   add_poly(g,role,tone(mat,light),poly,mapping,.035)
   collect_seams(poly,q,chosen,mat!='light')
  if chosen and layout:
   # Corner ticks follow the actual six outer vertices; the internal Y is unobscured.
   for j,corner in enumerate(CORNERS):
    a=local(*(q+corner));a[2]+=.030
    b=local(*(q+corner+(CORNERS[(j+1)%6]-corner)*.11));b[2]+=.030
    bar3(motif,'marker','98632e',a,b,.020,.018)
 for (u,v),(chosen,glazed) in joints.items():
  a,b=mapping(*u),mapping(*v)
  if layout:norm=np.array([0,0,1.])
  else:
   k=(u[0]+v[0])*.5
   d=street(min(k+.12,len(GRID)-1),0)-street(max(k-.12,0),0)
   norm=np.cross(d,[0,1.,0]);norm/=max(1e-8,np.linalg.norm(norm))
  centerline=.022*norm
  bar3(motif if chosen else pieces,'joint','a0aaa9' if glazed else 'adafa8',
       a+centerline,b+centerline,.035 if glazed else .016,.031 if glazed else .016)
 if layout:
  stack=Parts()
  bar3(stack,'joint','76878a',(-HALF,STACK_Y,.27),(HALF,STACK_Y,.27),.047,.052)
  meshgroup(out,stack,'stackJoint','Horizontal stack joint crossing the selected motif')
 if not layout:
  end=len(GRID)-1
  for k in range(end):
   a=datum(k,False);b=datum(k+1,False);c=datum(k,True);d=datum(k+1,True)
   if a[1]>=c[1] or b[1]>=d[1]:continue
   horiz=b-a;horiz[1]=0
   back=np.cross(horiz,[0,1,0]);back=-back/np.linalg.norm(back)
   bar3(metal,'joint','949b9a',c,d,.036,.04)
   for n in (0,3,6):
    if not (value(k,3)<n<value(k,4) and value(k+1,3)<n<value(k+1,4)):continue
    aa,bb=street(k,n),street(k+1,n);bar3(metal,'joint','8c9596',aa,bb,.025,.036)
   # The shell turns into a soffit. Its lip follows the photographed change in sill direction.
   u=back*3.0;v=back*7.3
   for s0,s1 in ((0,.36),(.36,.72),(.72,1.)):
    def curl(p,s):return p+v*s+np.array([0,-.20-.65*s*s,0])
    face(cedar,'finish','94653a',[curl(a,s0),curl(b,s0),curl(b,s1),curl(a,s1)],.045)
   ya,yb=-ORIGIN[1]-1.55,-ORIGIN[1]-1.55
   aa=a+v;bb=b+v
   if k<10:col='68635e'
   elif k<18:col='818079'
   else:col='344044'
   face(base,'context',col,[(aa[0],ya,aa[2]),(bb[0],yb,bb[2]),bb-[0,.87,0],aa-[0,.87,0]],.08)
   # Shallow reveal on the roof and the two ends identifies the modelled depth.
   face(base,'context','b4b6af',[c,d,d+u,c+u],.06)
   if k%5==0 and aa[1]>ya:
    bar3(base,'context','525856',(aa[0],ya,aa[2]),aa-[0,.82,0],.10,.13)
  meshgroup(out,base,'context','Recessed base and roof edge · contextual depth')
  meshgroup(out,cedar,'finish','Cedar soffit at the undercut entrance')
  meshgroup(out,metal,'joint','Horizontal stack joints and roof edge')
 meshgroup(out,pieces,'context','Six edge-sharing neighbours' if layout else 'Glazed, fritted and pale polygonal fields')
 meshgroup(out,motif,'focus','Asymmetric hexagonal motif · three infill outlines',(0,0,.20) if layout else (0,0,0))
def panel_layers(glass_sample=False):
 # The same three outlines recur from the street to the exploded cut. The small
 # quadrilateral at the top is opaque; the right-hand piece is the five-sided one.
 from calgary import model_group
 polys=[np.array([(a*HALF,-b*R) for a,b in xy]) for xy,mat,l in fields(CHOSEN)]
 out=[];opaque=polys[2];right=polys[0];left=polys[1]
 def field(role,title,col,xy,z,th,travel=0):
  part=Parts();part.plate(role,col,xy[::-1].tolist(),z,th)
  model_group(out,part,role,title,move=(.05*travel,0,travel))
 for role,col,title,z,th,tr in [('front','e2e5df','Coated exterior aluminium skin · four-sided field',.162,.004,.93),('middle','80807c','Composite sheet core',.156,.006,.71),('sheathing','b2b6b2','Inner aluminium skin',.151,.004,.48),('insulation','cfb762','Wall insulation · indicative depth',.063,.110,.19),('back','aeb5b4','Metal backpan · indicative profile',-.010,.012,-.16)]:
  field(role,title,col,opaque,z,th,tr)
 def divided(poly):
  for side in (1,-1):
   # Leave clearance for the two sides of the stack profile.
   xy=cut(poly,lambda a:side*(a[1]-STACK_Y)-.019)
   if len(xy)>2:yield xy,('above' if side==1 else 'below')+' the horizontal joint'
 for poly,position in divided(right):
  if glass_sample:
   for z,tr,label in [(.145,.82,'Outer'),(.103,.48,'Middle'),(.062,.13,'Inner')]:
    field('glazing',label+' lite '+position,'8baeb8',poly,z,.008,tr)
   for z,tr in [(.125,.63),(.083,.31)]:
    ring=Parts()
    for a,b in zip(poly,np.roll(poly,-1,axis=0)):ring.bar('spacer','707b7e',a,b,.019,(z,.03))
    model_group(out,ring,'spacer','Sealed glazing perimeter '+position,move=(0,0,tr))
  else:field('glazing','Glazed infill '+position,'6b7e89',poly,.14,.04,0)
 for poly,position in divided(left):field('glazing','Neighbouring field '+position,'526574',poly,.14,.035,0)
 frame=Parts()
 def rail(a,b,w=.049,z=.036,th=.17):frame.bar('secondary','939d9e',a,b,w,(z,th))
 boundary=[(x*HALF,-y*R) for x,y in CORNERS]
 for a,b in zip(boundary,boundary[1:]+boundary[:1]):rail(a,b)
 for i in CHOSEN['rays']:
  x,y=RING[i];rail((0,0),(x*HALF,-y*R))
 # The secondary frame transfers to jambs on the floor lines. The hex perimeter
 # describes the motif; the photo of a factory lift documents another boundary.
 for x in (-HALF,HALF):
  rail((x,-R),(x,STACK_Y-.018),.062,-.065,.19)
  rail((x,STACK_Y+.018),(x,R),.062,-.065,.19)
 for y in (STACK_Y-.018,STACK_Y+.018):rail((-HALF,y),(HALF,y),.027,.081,.17)
 model_group(out,frame,'secondary','Shaped glazing bars and floor-to-floor jambs',move=(0,0,-.32))
 return out
