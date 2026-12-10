"""Calgary Central Library. Traced upper-storey plan and elevation + documented lifting unit.
Geometry is in metres, Y up. Interior floor and bracket dimensions are diagrammatic.
"""
import json
from pathlib import Path
from math import cos,sin,pi,sqrt,atan2,hypot
import numpy as np
from geometry import Parts
from connections import elem
TRACE=json.loads(Path(__file__).with_name('calgary-elevation.json').read_text())
COUNT=TRACE['columns'];K=17;LEVEL=2;H=4.65;W=2.60
# Digitised from Snøhetta / DIALOG level 4. Both edges share the tapered end.
TOP=[(106,288),(149,247),(189,222),(234,201),(282,184),(337,170),(394,149),(449,133),(503,124),(560,118),(616,118),(671,121)]
BOT=[(106,288),(157,313),(209,330),(257,343),(309,352),(361,356),(408,355),(459,348),(507,337),(551,318),(595,298),(633,277),(668,251)]
ATRIUM=[(282,265),(310,251),(349,243),(394,242),(429,247),(470,262),(435,274),(395,282),(348,286),(313,282)]
COLORS={'vision':'8baeb8','frit':'c4d1d1','pale':'e3e3dd'}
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
def arch(t):return 3.0+5.2*max(0,sin(pi*(t-.18)/.62))**1.4 if .18<t<.80 else 3.
def surface(k,level,u,v,back=False):
 t=(k+u)/COUNT;x,z=outline(t,back);base=3.
 return x,base+(level+v)*(19.8-base)/3,z
def plate(p,r,col,pts,z=.07,th=.015):
 p.plate(r,col,pts,z,th)
def outline_bay(out,zone):
 parts={r:Parts() for r in ['context','focus']};edge=Parts();marker=Parts();building=Parts();wood=Parts()
 for k,level,infill,xy in TRACE['cells']:
  if not zone and (abs(k-K)>3 or level==0):continue
  if k==K and level==LEVEL:continue
  uv=np.array(xy)
  if zone and level==0:
   def inside(v):return 3+v[1]*5.6-(arch(k/COUNT)*(1-v[0])+arch((k+1)/COUNT)*v[0])
   clipped=[]
   for a,b in zip(uv,np.roll(uv,-1,axis=0)):
    da,db=inside(a),inside(b)
    if da>=0:clipped.append(a)
    if (da>=0)!=(db>=0):clipped.append(a+(b-a)*da/(da-db))
   if len(clipped)<3:continue
   uv=np.array(clipped)
  ctr=uv.mean(axis=0);uv=ctr+(uv-ctr)*.980
  def point(u,v):return surface(k,level,u,v) if zone else ((k-K+u-.5)*W,(level-LEVEL+v-.5)*H,-.025*abs(k-K)**2)
  face(parts['context'],'context',COLORS[infill],[point(u,v) for u,v in uv],.045)
  if not zone and infill=='frit':
   # Fine ceramic-frit dots inside this leaf, separate from the frame.
   def contains(x,y):
    return sum((a[1]>y)!=(b[1]>y) and x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]) for a,b in zip(uv,np.roll(uv,-1,axis=0)))%2
   for x in np.arange(.04,.99,.052):
    for y in np.arange(.04,.99,.035):
     if contains(x,y):
      xx,yy,zz=point(x,y);parts['context'].box('context','e8e9dd',xx,yy,zz+.018,.028,.022,.01)
 if zone:
  # The vertices below follow floor plans. The architectural diagram describes the
  # developed elevation only; the reverse is a massing surface with floor bands.
  for k in range(COUNT):
   a,b=k/COUNT,(k+1)/COUNT
   for lev in [0,1,2]:
    P=[surface(k,lev,0,0,True),surface(k,lev,0,1,True),surface(k,lev,1,1,True),surface(k,lev,1,0,True)]
    face(building,'context','c6cfce',P,.08)
   x1,z1=outline(a);x2,z2=outline(b);q1=max(0,arch(a)-3);q2=max(0,arch(b)-3)
   zback1=outline(a,True)[1];zback2=outline(b,True)[1]
   # A continuous roof face; repeating closed prisms would draw false roof joints.
   zz1,zz2=max(zback1+.3,z1-9.4),max(zback2+.3,z2-9.4)
   recess1=max(.15,min(9.4,.78*(z1-zback1)));recess2=max(.15,min(9.4,.78*(z2-zback2)))
   if .16<a<.82:
    # The cedar soffit curls outward above the plaza and rolls down into the
    # sheltered passage. The concealed support and plank thickness are omitted.
    for row in range(7):
     def under(v,front,base,t):
      rise=arch(t);depth=front-base
      drop=.75+1.05*(1-min(1,(rise-3)/5.2))
      return (rise-.11-drop*sin(v*pi*.72),front-depth*v)
     py,pz=under(row/7,z1,zz1,a);qy,qz=under(row/7,z2,zz2,b)
     ry,rz=under((row+1)/7,z2,zz2,b);sy,sz=under((row+1)/7,z1,zz1,a)
     wood.shape('context','b88855',[(x1,py,pz),(x2,qy,qz),(x2,ry,rz),(x1,sy,sz)],[(0,1,2),(0,2,3)])
    for f in (.18,.44,.70):
     t=a+(b-a)*f;xx=x1+(x2-x1)*f;zz=z1+(z2-z1)*f;zzb=zz1+(zz2-zz1)*f
     for row in range(5):
      py,pz=under(row/5,zz,zzb,t);qy,qz=under((row+1)/5,zz,zzb,t)
      bar3(wood,'context','a6794c',(xx,py-.012,pz),(xx,qy-.012,qz),.026,.018)
    # Only the landing and planted-side terraces appear below the cedar portal.
    if .27<a<.67:
     for j in range(3):
      f=.42+j*.12
      one=z1-recess1*f;two=z2-recess2*f
      face(building,'context','c5bdae',[(x1,j*.20,one),(x2,j*.20,two),(x2,j*.20,two-.45),(x1,j*.20,one-.45)],.16)
    inset1=recess1;inset2=recess2
   else:inset1=.7;inset2=.7
   if k>1 and k<COUNT-1:
    # Entrance doors are recessed into the passage; the foreground remains open.
    hi1=max(1.55,arch(a)-1.30) if .16<a<.82 else 2.97;hi2=max(1.55,arch(b)-1.30) if .16<a<.82 else 2.97
    face(building,'context','607276',[(x1,.1,z1-inset1),(x2,.1,z2-inset2),(x2,hi2,z2-inset2),(x1,hi1,z1-inset1)],.045)
   for lev in (1,2):
    yh=3+lev*5.6
    if z1-zback1>3 and z2-zback2>3:
     # Narrow floor edges and a recessed lining let vision glass read against depth.
     building.shape('context','969f99',[(x1,yh,z1-.4),(x2,yh,z2-.4),(x2,yh,z2-2.8),(x1,yh,z1-2.8)],[(0,1,2),(0,2,3)])
   if z1-zback1>4 and z2-zback2>4:
    building.shape('context','798782',[(x1,8.6,z1-3.8),(x2,8.6,z2-3.8),(x2,19.6,z2-3.8),(x1,19.6,z1-3.8)],[(0,1,2),(0,2,3)])
   for lev in range(4):
    a1=surface(k,min(2,lev),0,int(lev==3));b1=surface(k,min(2,lev),1,int(lev==3))
    if lev==0:a1=(a1[0],arch(a),a1[2]);b1=(b1[0],arch(b),b1[2])
    bar3(edge,'context','b4bdba',a1,b1,.055,.06)
  roofx=sorted(set([p[0] for p in TOP+BOT+ATRIUM]))
  for l,r in zip(roofx,roofx[1:]):
   bands=[(at(TOP,l),at(TOP,r),at(BOT,l),at(BOT,r),'c3c4be')]
   if 282<=(l+r)/2<=470:
    u,v=atrium(l);uu,vv=atrium(r)
    bands=[(at(TOP,l),at(TOP,r),u,uu,'c3c4be'),(u,uu,v,vv,'8baeb8'),(v,vv,at(BOT,l),at(BOT,r),'c3c4be')]
   for a0,a1,b0,b1,col in bands:
    coords=[((l-390)*.19,19.8,(a0-288)*.19),((r-390)*.19,19.8,(a1-288)*.19),((r-390)*.19,19.8,(b1-288)*.19),((l-390)*.19,19.8,(b0-288)*.19)]
    building.shape('context',col,coords,[(0,1,2),(0,2,3)])
  a=outline(1);b=outline(1,True)
  face(building,'context','c4cecb',[(a[0],3,a[1]),(b[0],3,b[1]),(b[0],19.8,b[1]),(a[0],19.8,a[1])],.09)
  model_group(out,building,'context','Plan outline, roof and recessed entrance glazing')
  model_group(out,wood,'context','Cedar soffit below the curtain wall')
 def target(u,v):return surface(K,LEVEL,u,v) if zone else ((u-.5)*W,(v-.5)*H,0)
 # CMLC lifting photograph: two vertical fields and diagonal seam in the upper right.
 cells=[[(0,0),(.5,0),(.5,1),(0,1)],[(.5,0),(1,0),(1,.73),(.5,1)],[(.5,1),(1,.73),(1,1)]]
 for uv in cells:
  ctr=np.array(uv).mean(axis=0);uv=ctr+(np.array(uv)-ctr)*.988
  face(parts['focus'],'front','e7e5db',[target(x,y) for x,y in uv],.055)
 for u,v in [(0,0),(0,1),(1,0),(1,1)]:
  dot=np.array(target(u,v))+[0,0,.085]
  for a,b in [(u+.14*(1-2*u),v),(u,v+.12*(1-2*v))]:
   bar3(parts['focus'],'marker','bf752e',dot,np.array(target(a,b))+[0,0,.085],.055,.04)
 if not zone:
  for k in range(K-3,K+5):
   x=(k-K-.5)*W;pz=-.025*min(3,abs(k-K))**2
   edge.box('context','788d91',x,-.50*H,pz-.065,.055,H*2,.19)
 model_group(out,parts['context'],'context','Developed elevation from the architect’s drawing')
 model_group(out,edge,'context','Framing and stack joints')
 model_group(out,parts['focus'],'focus','Selected opaque unit · installation-photo example',move=(0,0,.48 if zone else .75))
def layers(glass_sample=False):
 # y is centered on the photographed lifting unit. Hidden insulation build-up is illustrative.
 w,h=W,H;x0=-w/2;x1=w/2;y0=-h/2;y1=h/2
 polys=[[(x0,y0),(0,y0),(0,y1),(x0,y1)],[(0,y0),(x1,y0),(x1,y1-.27*h),(0,y1)],[(0,y1),(x1,y1-.27*h),(x1,y1)]]
 out=[]
 for r,col,title,z,th,travel in [('front','ece9de','Coated aluminium outer skin',.18,.004,.96),('middle','83807a','Fire-retardant composite sheet core',.175,.006,.66),('sheathing','b2b6b2','Inner aluminium skin of the composite sheet',.169,.004,.38),('insulation','dbb96c','Insulation zone · representative build-up',.065,.102,.08),('back','aeb5b4','Opaque backpan · representative profile',.002,.013,-.30)]:
  part=Parts()
  for xy in polys:
   ctr=np.mean(xy,axis=0);cut=[tuple(ctr+(np.array(v)-ctr)*.991) for v in xy];plate(part,r,col,cut,z,th)
  model_group(out,part,r,title,move=(travel*.16,0,travel))
 frame=Parts();frame.border('secondary','b7c1c1',0,0,-.085,w,h,.065,.18)
 frame.box('secondary','aebabc',0,0,-.055,.054,h,.15)
 frame.bar('secondary','bac2bf',(0,y1),(x1,y1-.27*h),.045,(-.05,.12))
 model_group(out,frame,'secondary','Factory-assembled aluminium perimeter and internal frame',move=(-.05,0,-.52))
 if glass_sample:
  # Separate comparison piece to the right, with three lites and two sealed spaces.
  gx=w*.79;gw=w*.36;gh=h*.48;gy=-h*.13
  rt=[(gx-gw/2,gy-gh/2),(gx+gw/2,gy-gh/2),(gx+gw/2,gy+gh*.22),(gx-gw*.17,gy+gh/2),(gx-gw/2,gy+gh*.33)]
  for j,(zv,m) in enumerate([(.14,.69),(.095,.31),(.05,-.07)]):
   piece=Parts();piece.plate('glazing','8baeb8',rt,zv,.009)
   model_group(out,piece,'glazing',['Outer lite · adjacent vision-glass sample','Middle lite · adjacent vision-glass sample','Inner lite · adjacent vision-glass sample'][j],move=(.04*j,0,m))
  for zv,tr in [(.117,.49),(.072,.10)]:
   ring=Parts()
   for aa,bb in zip(rt,rt[1:]+rt[:1]):ring.bar('spacer','657675',aa,bb,.026,(zv,.036))
   model_group(out,ring,'spacer','Sealed IGU spacer · diagrammatic section',move=(.04,0,tr))
 return out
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
   if e.role in ('fixing','primary'):unit[n]=e._replace(pos=(0,H/2-.16,0))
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
   slab.prism('slab','b5b8af',[(x,H/2-.16,z) for x,z in pts],[(x,H/2-.35,z) for x,z in pts])
  joint.box('joint','929c9d',-.02,0,.02,.06,H,.12)
  model_group(out,joint,'joint','Tapered-end seam · closure profile schematic')
 else:slab.box('slab','b6b9b2',0,H/2-.264,-1.03,W*1.12,.21,1.52)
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
  out.append(q._replace(pos=(a,b+16.8-H/2+.16,d),move=(0,0,0)))
def scene(c,n):
 out=[]
 if n<2:
  outline_bay(out,n==0)
  if n==0:
   origin=surface(K,LEVEL,.5,.5)
   out=[e._replace(pos=tuple(a-b for a,b in zip(e.pos,origin))) for e in out]
 elif n==2:return layers(glass_sample=True)
 elif n in [3,4]:supports(out,n==4)
 else:context(out)
 return out
