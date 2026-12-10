"""Project-specific enclosure fragments. Coordinates are metres, Y up, +Z outside."""
from collections import defaultdict
from math import sin,cos,pi,sqrt
from functools import lru_cache
import numpy as np
from records import CASES
COL={'glass':'8baeb8','darkglass':'587b86','silver':'bac0bf','steel':'47585b','light':'ede9d8','white':'e5e5dc','black':'30383a','graphite':'485052','concrete':'b6b6ac','gold':'cfab51','ochre':'b88b68','clay':'a9523e','wood':'b69068','fir':'d7ba8b','core':'c6ad73','copper':'a3664e','rust':'a05c3e','bronze':'846451','yellow':'efc632','stone':'d5cbb4','slate':'84949a','green':'9aaf65','orange':'dc8438','blue':'7ab4ca','pink':'ca7b91','red':'c7473b','teal':'74998b','cream':'ded6ba','darkwood':'5f5b54','brown':'805a43'}
def tohex(c): return COL.get(c,c)
class Parts:
 def __init__(self):self.buckets=defaultdict(lambda:[[],[]])
 def shape(self,role,col,vertices,faces):
  vs,fs=self.buckets[role,tohex(col)];n=len(vs);vs.extend(vertices);fs.extend(tuple(v+n for v in face) for face in faces)
 def prism(self,role,col,front,back):
  count=len(front);v=front+back;faces=[]
  for j in range(1,count-1):faces.extend([(0,j,j+1),(count,count+j+1,count+j)])
  for j in range(count):
   k=(j+1)%count;faces.extend([(j,count+j,count+k),(j,count+k,k)])
  self.shape(role,col,v,faces)
 def plate(self,r,c,xy,z,t):
  self.prism(r,c,[(x,y,z+t/2) for x,y in xy],[(x,y,z-t/2) for x,y in xy])
 def box(self,r,c,x,y,z,w,h,d):
  self.plate(r,c,[(x-w/2,y-h/2),(x+w/2,y-h/2),(x+w/2,y+h/2),(x-w/2,y+h/2)],z,d)
 def blade(self,r,c,x,y,z,w,h,d,angle=0,twist=0):
  # Sections normal to the blade axis. Intermediate sections give the clay its actual twist.
  rings=[];steps=8 if twist else 1
  for k in range(steps+1):
   a=angle+twist*k/steps;cy=y-h/2+h*k/steps
   rings.append([(x+u*cos(a)+v*sin(a),cy,z-u*sin(a)+v*cos(a)) for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]])
  verts=sum(rings,[]);f=[(0,1,2),(0,2,3)]
  top=4*steps;f.extend([(top,top+2,top+1),(top,top+3,top+2)])
  for k in range(steps):
   for j in range(4):
    a=k*4+j;b=k*4+(j+1)%4;f.extend([(a,a+4,b+4),(a,b+4,b)])
  self.shape(r,c,verts,f)
 def shaft(self,r,c,a,b,radius,n=8):
  a,b=np.array(a),np.array(b);axis=(b-a)/np.linalg.norm(b-a)
  other=np.asarray((0,0,1) if abs(axis[2])<.85 else (0,1,0))
  x=np.cross(axis,other);x/=np.linalg.norm(x);y=np.cross(axis,x)
  ring=[radius*(x*cos(2*pi*j/n)+y*sin(2*pi*j/n)) for j in range(n)]
  self.prism(r,c,[tuple(b+t) for t in ring],[tuple(a+t) for t in ring])
 def bar(self,r,c,a,b,width,depth):
  ax,ay=a;bx,by=b;dx=bx-ax;dy=by-ay;d=(dx*dx+dy*dy)**.5
  nx=-dy/d*width*.5;ny=dx/d*width*.5;z,th=depth
  self.plate(r,c,[(ax+nx,ay+ny),(ax-nx,ay-ny),(bx-nx,by-ny),(bx+nx,by+ny)],z,th)
 def border(self,r,c,x,y,z,w,h,th=.035,depth=.07):
  for dx in [-w/2,w/2]:self.box(r,c,x+dx,y,z,th,h,depth)
  for dy in [-h/2,h/2]:self.box(r,c,x,y+dy,z,w,th,depth)
 def meshfield(self,r,c,x,y,z,w,h,detailed):
  # Through-open diamond screen. Coarse context LOD retains openings at bay scale.
  nx=7 if detailed else 4;ny=max(5,round(nx*h/w*.55));ny=min(ny,19 if detailed else 10)
  stepX=w/nx;stepY=h/ny;th=min(stepX,stepY)*.13
  for j in range(ny):
   for k in range(nx):
    a=x-w/2+k*stepX;b=y-h/2+j*stepY
    for u,v in [((a,b+stepY/2),(a+stepX*.5,b)),((a+stepX*.5,b),(a+stepX,b+stepY*.5)),((a,b+stepY*.5),(a+stepX*.5,b+stepY)),((a+stepX*.5,b+stepY),(a+stepX,b+stepY*.5))]:self.bar(r,c,u,v,th,(z,.016))
def unit(c,variant=0,detail=1):
 i=c['id'];w=c['width'];h=c['height'];p=Parts()
 def b(r,col,x,y,z,bw,bh,d):p.box(r,col,x*w,y*h,z,bw*w,bh*h,d)
 def rails(color='steel',z=.04,vertical=False):
  for u in [-.40,.40]:
   if vertical:b('middle',color,u,0,z,.033,.96,.075)
   else:b('middle',color,0,u,z,.98,.032,.08)
 def glazing(z=-.12):
  b('back','glass',0,0,z,.96,.96,.046);p.border('back','steel',0,0,z+.032,w*.95,h*.95,.048,.075)
 def liner(layer='light'):b('back',layer,0,0,-.155,.98,.98,.075)
 def frame(r='middle',col='steel',z=.045):p.border(r,col,0,0,z,w*.97,h*.97,.058,.09)
 def face(col='silver',width=.985):b('front',col,0,0,.22,width,.982,.048)
 def verticals(col,n,width=.85,depth=.075,z=.22):
  for k in range(n):b('front',col,(k+.5)/n-.5,0,z,width/n,.976,depth)
 if i in [1,6]:
  split=.32 if i==1 else .48
  frame('middle','wood',-.025)
  for dx,bw in [(-.5+split/2,split),(.36,.26)]:
   b('middle','core',dx,0,-.022,bw-.018,.94,.14)
   b('back','fir',dx,0,-.14,bw-.018,.94,.026)
   n=3 if i==1 else 6
   for k in range(n):b('front','silver' if i==1 else ['wood','ochre','brown'][(k+variant)%3],dx-bw/2+(k+.5)*bw/n,0,.18,.95*bw/n,.97,.035)
  x=(-.5+split+.23)/2;ww=.73-split
  b('middle','glass',x,.055,-.01,ww,.7,.05);p.border('middle','graphite',x*w,h*.055,.025,ww*w,h*.7,.048,.085)
  for y,bh in [(-.414,.15),(.448,.076)]:b('front','graphite' if i==1 else 'wood',x,y,.17,ww,bh,.05)
  if i==1:p.blade('front','yellow',w*(-.21 if variant%2 else .22),0,.37,.055,h*.94,.42,.15)
 elif i==2:
  glazing();rails('bronze')
  for k in range(5):
   x=(k+.5)/5-.5
   if (k+variant)%4==0:p.meshfield('front','copper',x*w,0,.27,w*.185,h*.96,detail>1)
   else:p.blade('front',['copper','rust','bronze'][(k+variant)%3],x*w,0,.23,w*.174,h*.966,.045,.12)
 elif i==3:
  glazing();rails('darkwood')
  for k in range(8):
   x=((k+.5)/8-.5)*w;p.blade('front','darkwood',x,0,.26,w*(.052 if (k+variant)%4==0 else .039),h*.984,.21,.04)
 elif i==4:
  glazing();frame()
  b('front','darkglass',-.17,0,.22,.625,.96,.035)
  b('front','graphite',.321,0,.22,.32,.96,.045)
  for k in range(8):
   if (k+variant)%3!=0:b('front','silver',-.44+k*.067,(k%3-1)*.13,.246,.012,.19+(k%2)*.14,.008)
 elif i==5:
  glazing();rails()
  for k in range(8):
   x=(k+.5)/8-.5
   if variant%3==1:
    b('front','ochre',x,0,.18,.12,.983,.075)
   p.blade('front','ochre',x*w,0,.25,w*.065,h*.983,.19,-.13+.035*(k%3))
  for v in [-.466,.466]:b('front','ochre',0,v,.19,.98,.052,.11)
 elif i==7:
  for k,(x,y,bw,bh) in enumerate([(-.255,0,.47,.98),(.24,.245,.5,.48),(.24,-.245,.5,.48)]):
   color=['white','red','yellow','teal','blue','white'][(k+variant)%6];b('front',color,x,y,.145,bw-.008,bh-.008,.038)
   b('back','light',x,y,-.035,bw-.016,bh-.014,.032)
  frame(z=.077);b('middle','steel',-.014,0,.081,.035,.99,.10);b('middle','steel',.245,0,.081,.48,.035,.1)
 elif i==8:
  glazing();rails()
  for k in range(3):
   for j in range(2):
    x=((k+.5)/3-.5)*w;y=(j*.5-.25)*h
    p.blade('front',['clay','rust','a85746'][(k+variant)%3],x,y,.335,w*.194,h*.489,.11,-.32+j*.52,.52 if k!=1 else .16)
 elif i in [9,11]:
  c0=(['c7bda8','967975','a3a3a0','c3ad8e'] if i==9 else ['858b8b','989d9a','768080'])[variant%(4 if i==9 else 3)]
  if i==11:
   for k in range(3):b('front',c0,(k-1)*.326,0,.19,.319,.975,.042)
   frame()
  else:b('front',c0,0,0,.19,.985,.986,.19);rails()
  liner('light')
 elif i==10:
  glazing();rails()
  for k in range(2):
   x=(-.30+k*.50)*w;p.meshfield('front','green',x,0,.23,w*.23,h*.965,detail>1)
   for dx,col in [(-.132,'orange'),(.132,'yellow')]:p.blade('front',col,x+dx*w,0,.31,.035,h*.97,.18,.1)
 elif i==12:
  b('back','concrete',0,0,-.05,.965,.976,.20)
  # Splayed precast edge and one projecting glass fin with discrete metal fittings.
  p.plate('back','light',[(-.47*w,-h*.48),(-.32*w,-h*.48),(-.40*w,h*.48),(-.47*w,h*.48)],.11,.12)
  if variant%3!=2:
   p.blade('front',['teal','pink','blue'][variant%3],w*.16,0,.35,.033,h*.79,.43,-.13)
   for s in [-.31,0,.31]:b('middle','steel',.16,s,.20,.085,.035,.20)
 elif i==13:
  liner('graphite');rails(vertical=True)
  n=8
  for k in range(n):
   y=h*((k+.5)/n-.5);pitch=h/n
   p.box('front','graphite',0,y,.16,w*.986,pitch*.62,.033)
   p.prism('front','black',[(-w*.493,y-pitch*.32,.16),(w*.493,y-pitch*.32,.16),(w*.493,y-pitch*.48,.30),(-w*.493,y-pitch*.48,.30)], [(-w*.493,y-pitch*.32-.014,.16),(w*.493,y-pitch*.32-.014,.16),(w*.493,y-pitch*.48-.014,.30),(-w*.493,y-pitch*.48-.014,.30)])
 elif i in [14,15]:
  liner('concrete');rails('silver',vertical=True)
  if i==14:face(['stone','d6cdbd','d9d0bb'][variant%3])
  else:
   for x,y,bw,bh,n in [(-.20,.27,.59,.45,0),(.30,.12,.38,.74,1),(-.31,-.224,.36,.49,2),(0,-.225,.22,.49,3),(.303,-.375,.38,.225,4)]:
    b('front',['stone','d1cbb8','ddd4bd','bdb5a4'][(n+variant)%4],x,y,.22,bw-.012,bh-.012,.0762)
 elif i in [16,20]:
  glazing();frame()
  if i==16:
   for k in range(3):
    x=((k+.5)/3-.5)*w
    if (k+variant)%3==1:p.blade('front','copper',x,0,.24,w*.28,h*.968,.048,.16)
    else:p.meshfield('front','bronze',x,0,.27,w*.31,h*.964,detail>1)
  else:
   for j in [-1,1]:
    y=j*h*.242;p.meshfield('front','silver',0,y,.267,w*.944,h*.47,detail>1);p.border('front','silver',0,y,.267,w*.95,h*.478,.027,.04)
   b('middle','steel',0,0,.20,.97,.014,.055)
 elif i in [17,22]:
  liner();rails()
  n=9 if i==17 else 4
  for k in range(n):
   x=((k+.5)/n-.5)*w
   p.blade('front',(['silver','b8bdbd','d0d0c9'] if i==17 else ['copper','b48169','976550'])[(k+variant)%3],x,0,.20,w*.973/n,h*.978,.035,.045 if i==17 else -.018)
   b('front','silver' if i==17 else 'bronze',(k+.05)/n-.5,0,.22,.010,.98,.055)
 elif i==18:
  # Tiles share hexagon edges. Three parallelograms meet at the centre.
  pts=[(w*.50*sin(k*pi/3),h*.50*cos(k*pi/3)) for k in range(6)]
  for k in range(3):
   inds=[(k*2+2)%6,(k*2+1)%6,k*2];xy=[(0,0)]+[pts[a] for a in inds]
   if k==0 or variant%3==1:
    for m,z in enumerate([.18,.13,.08]):p.plate('front' if m==0 else 'middle' if m==1 else 'back','glass' if m!=1 else 'aec2c5',xy,z,.012)
   else:p.plate('front',['white','becdd1'][k%2],xy,.18,.042)
   for n in [0,1,2]:p.bar('middle','silver',xy[n],xy[n+1],.037,(.205,.11))
  for k in range(6):p.bar('middle','white',pts[k],pts[(k+1)%6],.044,(.210,.13))
 elif i==19:
  glazing();frame('middle','bronze')
  for k in range(6):
   x=((k+.5)/6-.5)*w;b('front','wood',x/w,.436,.45,.056,.055,.66)
  for k in range(4):p.blade('front','wood',w*-.45,0,.19+k*.145,.095,h*.89,.067)
  p.blade('front','wood',w*.456,0,.39,.065,h*.9,.53)
 elif i==21:
  b('front','95948c',0,0,.17,.981,.984,.13);liner('concrete')
  if variant%4!=3:
   xy=[(-w*.48,-h*.46),(w*.47,-h*.46),(w*.47,h*.32)]
   if variant%2:xy=[(-x,-y) for x,y in xy]
   p.prism('front','a9a69a',[(x,y,z) for (x,y),z in zip(xy,[.239,.51,.24])],[(x,y,.235) for x,y in xy])
   p.prism('middle','orange' if variant%2 else 'pink',[(xy[0][0],xy[0][1],.236),(xy[1][0],xy[1][1],.50),(xy[1][0],xy[1][1],.24)],[(xy[0][0],xy[0][1]-.018,.236),(xy[1][0],xy[1][1]-.018,.50),(xy[1][0],xy[1][1]-.018,.24)])
 elif i==23:
  liner('graphite');rails()
  for k in range(4):
   x=(k+.5)/4-.5
   if variant%3==2:p.blade('front','rust',x*w,0,.29,.044,h*.98,.32,.15)
   else:p.blade('front',['rust','a76347','99573c'][(k+variant)%3],x*w,0,.21,w*.228,h*.98,.034,.30 if variant%3 else .025)
 return p
