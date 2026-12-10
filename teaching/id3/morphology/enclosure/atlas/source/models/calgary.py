"""Calgary Central Library. Street elevation, motif, diagrammatic anchors and traced upper-storey plan.
Geometry is in metres, Y up. Interior floor and bracket dimensions are diagrammatic.
"""
from math import cos,sin,pi,atan2
import numpy as np
from geometry import Parts
from connections import elem
from calgary_pattern import add_elevation, panel_layers, W, H, R, STACK_Y
# Indicative location for the independently drawn structural context.
COUNT=44;K=17
# Digitised from Snøhetta / DIALOG level 4. Both edges share the tapered end.
TOP=[(106,288),(149,247),(189,222),(234,201),(282,184),(337,170),(394,149),(449,133),(503,124),(560,118),(616,118),(671,121)]
BOT=[(106,288),(157,313),(209,330),(257,343),(309,352),(361,356),(408,355),(459,348),(507,337),(551,318),(595,298),(633,277),(668,251)]
ATRIUM=[(282,265),(310,251),(349,243),(394,242),(429,247),(470,262),(435,274),(395,282),(348,286),(313,282)]
def at(line,x):return float(np.interp(x,[p[0] for p in line],[p[1] for p in line]))
def outline(t,back=False):
 line=TOP if back else BOT;x=106+t*(line[-1][0]-106);return ((x-390)*.19,(at(line,x)-288)*.19)
def atrium(x):
 hi=[(282,265),(310,251),(349,243),(394,242),(429,247),(470,262)]
 lo=[(282,265),(313,282),(348,286),(395,282),(435,274),(470,262)]
 return at(hi,x),at(lo,x)
def face(p,r,col,coords,depth=.042):
 # Ear clipping preserves the cut corners of the actual glazing polygons.
 a=np.asarray(coords,float)
 sel=[0]
 for k in range(1,len(a)):
  if np.linalg.norm(a[k]-a[sel[-1]])>.0004:sel.append(k)
 if len(sel)<3:return
 a=a[sel]
 if np.linalg.norm(a[0]-a[-1])<.0004:a=a[:-1]
 if len(a)<3:return
 norm=np.cross(a[1]-a[0],a[-1]-a[0])
 if np.linalg.norm(norm)<1e-9:
  norm=sum((np.cross(a[j]-a[0],a[j+1]-a[0]) for j in range(1,len(a)-1)),np.zeros(3))
 if np.linalg.norm(norm)<1e-9:return
 norm/=np.linalg.norm(norm)
 xy=np.delete(a,int(np.argmax(np.abs(norm))),axis=1)
 cross=lambda u,v:u[0]*v[1]-u[1]*v[0]
 sign=1 if sum(cross(xy[i],xy[(i+1)%len(a)]) for i in range(len(a)))>=0 else -1
 ids=list(range(len(a)));tri=[]
 while len(ids)>2:
  for j,m in enumerate(ids):
   l,n=ids[j-1],ids[(j+1)%len(ids)];v=xy[m]-xy[l];u=xy[n]-xy[m]
   if sign*cross(v,u)<=1e-9:continue
   if any(sign*cross(v,xy[b]-xy[l])>1e-8 and sign*cross(u,xy[b]-xy[m])>1e-8 and sign*cross(xy[l]-xy[n],xy[b]-xy[n])>1e-8 for b in ids if b not in (l,m,n)):continue
   tri.append((l,m,n));ids.pop(j);break
  else:break
 if not tri:return
 z=len(a);rear=a-norm*depth
 facets=tri+[(k+z,j+z,i+z) for i,j,k in tri]
 for i in range(z):
  j=(i+1)%z;facets.extend([(i,j,j+z),(i,j+z,i+z)])
 p.shape(r,col,list(map(tuple,a))+list(map(tuple,rear)),facets)
def bar3(p,r,col,a,b,width,depth):
 a,b=np.array(a,float),np.array(b,float);v=b-a
 if np.linalg.norm(v)<.001:return
 along=v/np.linalg.norm(v);base=np.array([0,1.,0]) if abs(along[1])<.91 else np.array([0,0,1.])
 u=np.cross(along,base);u=u/np.linalg.norm(u)*width*.5;v=np.cross(along,u);v=v/np.linalg.norm(v)*depth*.5
 ring=[-u-v,u-v,u+v,-u+v]
 p.prism(r,col,[tuple(a+x) for x in ring],[tuple(b+x) for x in ring])
def model_group(out,p,r,title,move=(0,0,0),pos=(0,0,0),yaw=0):
 if p.buckets:out.append(elem((r,len(out)),p,r,title,move,pos,yaw))
def layers(glass_sample=False):
 return panel_layers(glass_sample)
def transform(e,ox,oz,ang,suffix):
 x,y,z=e.pos;mx,my,mz=e.move;c,s=cos(ang),sin(ang)
 return e._replace(key=(e.key,suffix),pos=(ox+x*c+z*s,y,oz-x*s+z*c),yaw=ang,move=(mx*c+mz*s,my,-mx*s+mz*c),title=e.title+suffix)
def supports(out,corner):
 a,b=outline(.0),outline(.07);c,d=outline(.0,True),outline(.07,True)
 slope1=atan2(b[1]-a[1],b[0]-a[0]);slope2=atan2(d[1]-c[1],d[0]-c[0])
 turn=pi-(slope1-slope2)
 def place(returned):
  unit=[e._replace(move=(0,0,(.18 if e.role=='front' else .035))) for e in layers()]
  fix=Parts();steel=Parts()
  for x in [-W*.44,W*.44]:
   fix.box('fixing','b08260',x,.025,-.28,.18,.04,.39)
   fix.box('fixing','ac7756',x,.096,-.112,.15,.17,.035)
   for sx in [-.054,.054]:fix.shaft('fixing','6c7272',(x+sx,.055,-.4),(x+sx,-.12,-.4),.015)
  steel.box('primary','6c7b80',0,-.345,-.49,W,.25,.026)
  for height in [-.48,-.213]:steel.box('primary','708084',0,height,-.49,W,.022,.19)
  model_group(unit,fix,'fixing','Slab-edge anchorage · representative adjustable seats')
  model_group(unit,steel,'primary','Perimeter steel supporting the floor edge')
  for n,e in enumerate(unit):
   if e.role in ('fixing','primary'):unit[n]=e._replace(pos=(0,STACK_Y-.16,0))
  if corner:
   alpha=turn if returned else 0
   unit=[transform(e,-W*.5 if not returned else W*.5*cos(alpha),0 if not returned else -W*.5*sin(alpha),alpha,' · return' if returned else '') for e in unit]
  out.extend(unit)
 place(False)
 if corner:place(True)
 slab=Parts();joint=Parts()
 if corner:
  d=.30;deep=1.05;j=lambda d:(-d*np.tan(turn/2),-d)
  def end(l,off,r):
   if not r:return (-l,-off)
   return (l*cos(turn)-off*sin(turn),-l*sin(turn)-off*cos(turn))
  for r in (False,True):
   pts=[end(W,d,r),j(d),j(deep),end(W,deep,r)]
   if r:pts.reverse()
   slab.prism('slab','b5b8af',[(x,STACK_Y-.16,z) for x,z in pts],[(x,STACK_Y-.35,z) for x,z in pts])
  joint.box('joint','929c9d',-.02,0,.02,.06,2*R,.12)
  model_group(out,joint,'joint','Tapered-end seam · closure profile schematic')
 else:slab.box('slab','b6b9b2',0,STACK_Y-.264,-1.03,W*1.12,.21,1.52)
 model_group(out,slab,'slab','Concrete floor plate at the perimeter')
def context(out):
 slab,prim,bridge,edge,tunnel=Parts(),Parts(),Parts(),Parts(),Parts()
 edges=sorted(set([p[0] for p in TOP+BOT+ATRIUM]+[125,180,220,360,490,610,665]))
 def z(v):return (v-288)*.19
 def xx(v):return (v-390)*.19
 def floorstrip(x0,x1,low0,lo1,up0,up1,y):
  ps=[(xx(x0),y,z(low0)),(xx(x1),y,z(lo1)),(xx(x1),y,z(up1)),(xx(x0),y,z(up0))]
  face(slab,'slab','bcc0b8',ps,.18)
 for y in [3.1,7.7,12.2,16.8]:
  for l,r in zip(edges,edges[1:]):
   mid=(l+r)/2;top0,top1=at(TOP,l),at(TOP,r);bot0,bot1=at(BOT,l),at(BOT,r)
   if 282<=mid<=470:
    aa,bb=atrium(l);cc,dd=atrium(r)
    floorstrip(l,r,top0,top1,aa,cc,y);floorstrip(l,r,bb,dd,bot0,bot1,y)
   else:floorstrip(l,r,top0,top1,bot0,bot1,y)
  for line in [TOP,BOT]:
   for a,b in zip(line,line[1:]):
    bar3(edge,'primary','71828a',(xx(a[0]),y-.19,z(a[1])),(xx(b[0]),y-.19,z(b[1])),.17,.38)
 for x in [170,222,275,328,381,434,487,540,593,646]:
  near,far=at(TOP,x),at(BOT,x)
  for f in [.16,.84]:
   zz=z(near*(1-f)+far*f);prim.box('overview','9a9f97',xx(x),9.75,zz,.48,19.5,.52)
 # Clear-spanning concrete encapsulation on the curved LRT alignment.
 for xa,xb in zip(range(174,592,22),range(196,614,22)):
  track=lambda x:z(227+((x-332)/48)**2*1.6)
  a,b=track(xa),track(xb)
  for s in [-1,1]:
   bar3(tunnel,'overview','969c96',(xx(xa),.5,a+s*6),(xx(xb),.5,b+s*6),.45,3.2)
  face(tunnel,'overview','a5aaa2',[(xx(xa),2.1,a-6),(xx(xb),2.1,b-6),(xx(xb),2.1,b+6),(xx(xa),2.1,a+6)],.34)
 for x in [-8,3]:
  for y in [3.2,7.6]:bar3(bridge,'overview','5e727a',(x,y,-15),(x,y,4),.32,.36)
  for j in range(5):
   zz=-15+j*3.8;bar3(bridge,'overview','60767c',(x,3.2 if j%2==0 else 7.6,zz),(x,7.6 if j%2==0 else 3.2,zz+3.8),.24,.24)
 model_group(out,slab,'slab','Four interpreted floor plates and the lens-shaped atrium')
 model_group(out,prim,'overview','Primary columns · indicative grid inside the traced outline')
 model_group(out,edge,'primary','Perimeter framing follows the curved plate')
 model_group(out,bridge,'overview','Steel transfer trusses · schematic arrangement')
 model_group(out,tunnel,'overview','Concrete LRT encapsulation · approximately 12 m clear span')
 x,z0=outline((K+.5)/COUNT);x1,z1=outline((K+1.5)/COUNT)
 angle=-atan2(z1-z0,x1-x);unit=[];supports(unit,False)
 for e in unit:
  if e.role in ('slab','primary'):continue
  q=transform(e,x,z0+.14,angle,'');a,b,d=q.pos
  out.append(q._replace(pos=(a,b+16.8-STACK_Y+.16,d),move=(0,0,0)))
def scene(c,n):
 out=[]
 if n<2:add_elevation(out,n==1)
 elif n==2:return layers(glass_sample=True)
 elif n in [3,4]:supports(out,n==4)
 else:context(out)
 return out
