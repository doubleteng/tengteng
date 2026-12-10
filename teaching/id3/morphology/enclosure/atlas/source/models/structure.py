"""Structural reading by project. Layouts describe the evidenced extent, in metres."""
from geometry import Parts
from connections import component,assembly
from math import sqrt,pi,cos,sin
# Each list follows the perimeter and transverse support lines visible in the linked plan.
# The additional section-only studies stop at the perimeter framing.
SCOPES={
0:'Laboratory bar segment · steel grid and secondary floor beams',
1:'Existing office block · balcony edge and repeated concrete frame',
2:'Perimeter section · opaque copper wall below the roof monitor',
3:'Timber library wing · stepped footprint and floor-edge framing',
4:'Inspection building · perimeter framing at the occupied enclosure',
5:'Courthouse frontage · cast-in-place walls and stepped floor profile',
6:'Tower · perimeter glulam trusses, occupied floors and sloping crown',
7:'Pavilion module · bolted grid below the independent roof',
8:'West core segment · concrete return and adjoining floors',
9:'School addition · steel framing and double-height gym zone',
10:'School wing section · three upper teaching levels and perimeter',
11:'Gallery block · four floors, two courts and perimeter concrete grid',
12:'Plant · main steel frame, equipment levels and braced perimeter',
13:'Residential wing · folded cladding against a floor-edge section',
14:'Gallery block · angled gallery footprint, concrete supports and roof profile',
15:'Gallery wall section · stone units, floor and masonry backup',
16:'Faceted office perimeter · floor edge and change of wall direction',
17:'Atelier block · open floor plates around a central service core',
18:'Library perimeter segment · faceted curtain wall and floor-edge steel',
19:'Teaching wing · mass-timber frame at perimeter and end wall',
20:'Street wing section · terracotta edge, floor and retained backing',
21:'Storage wing section · relief panel and supporting perimeter',
22:'Design Building · occupied wings and central common space',
23:'Gallery and performance block · hybrid frame and long-span hall'}
EVIDENCE={0:43,1:13,2:10,3:17,4:3,5:12,6:17,7:7,8:2,9:10,10:1,11:16,12:14,13:3,14:1,15:2,16:0,17:21,18:4,19:8,20:11,21:1,22:18,23:15}
def overview(c):
 i=c['id'];fc={'steel':'536770','timber':'ad875d','concrete':'aaa99f'}[c['frame']]
 p=Parts();floors=Parts();sec=Parts()
 def member(a,b,ww,dd,col=fc,role='overview',dst=p):
  # Rectangular oriented member in 3D; unlike line diagrams, members have actual depth.
  import numpy as np
  a=np.array(a,float);b=np.array(b,float);d=b-a
  if np.linalg.norm(d)<.001:return
  d/=np.linalg.norm(d);up=np.array([0.,1.,0.]) if abs(d[1])<.93 else np.array([0.,0.,1.])
  u=np.cross(d,up);u/=np.linalg.norm(u);v=np.cross(u,d)
  ring=[u*x*ww/2+v*y*dd/2 for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]]
  dst.prism(role,col,[tuple(b+q) for q in ring],[tuple(a+q) for q in ring])
 def post(x,d,height,base=0):member((x,base,-d),(x,height,-d),.35,.37)
 def plate(x1,x2,d1,d2,y,t=.15):
  floors.box('slab','c1bfb2',(x1+x2)/2,y-t/2,-(d1+d2)/2,x2-x1,t,d2-d1)
 def perimeter(xs,ds,ys,holes=(),brace=False,noinside=False):
  for x in xs:
   for z in ds:
    if (noinside and x not in [xs[0],xs[-1]] and z not in [ds[0],ds[-1]]) or any(a<x<b and e<z<f for a,b,e,f in holes):continue
    post(x,z,ys[-1])
  for y in ys:
   drawn=set()
   for a,b in zip(xs,xs[1:]):
    for e,f in zip(ds,ds[1:]):
     if y>ys[0] and any(aa<=(a+b)/2<=bb and ee<=(e+f)/2<=ff for aa,bb,ee,ff in holes):continue
     plate(a,b,e,f,y)
     for start,end in [((a,e),(b,e)),((a,f),(b,f)),((a,e),(a,f)),((b,e),(b,f))]:
      if (start,end) in drawn:continue
      drawn.add((start,end));member((start[0],y-.22,-start[1]),(end[0],y-.22,-end[1]),.27,.42)
  if brace:
   for d in [ds[0],ds[-1]]:
    for k in range(0,len(ys)-1,2):
     for j in range(len(xs)-1):
      x1,x2=xs[j:j+2];lo,hi=ys[k],ys[min(k+2,len(ys)-1)]
      if (j+k//2)%2:x1,x2=x2,x1
      member((x1,lo,-d),(x2,hi,-d),.43,.49)
 def polyfloor(pts,y):
  # Plan polygon follows the drawings, triangulated as a horizontal surface.
  def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  v=list(pts)
  if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(v,v[1:]+v[:1]))<0:v.reverse()
  while len(v)>=3:
   for k,b in enumerate(v):
    a=v[k-1];c=v[(k+1)%len(v)]
    if cross(a,b,c)<=0:continue
    if any(min(cross(a,b,t),cross(b,c,t),cross(c,a,t))>=0 for t in v if t not in (a,b,c)):continue
    vs=[a,b,c];floors.prism('slab','c4c2b7',[(x,y,-z) for x,z in vs],[(x,y-.16,-z) for x,z in vs]);v.pop(k);break
   else:raise ValueError('Invalid outline '+str(pts))
  for (x,z),(a,b) in zip(pts,pts[1:]+pts[:1]):member((x,y-.17,-z),(a,y-.17,-b),.24,.35)
 def outline(pts,ys,posts):
  for y in ys:polyfloor(pts,y)
  for x,d in posts:post(x,d,ys[-1])
 h=c['height'];w=c['width']; floor=3.45
 # An exterior support near the origin locates the selected wall at one floor.
 if i==6:
  xs=[0,7.1,17.95,28.8,35.9];ds=[0,7.65,15.3];ys=[-.18]+[j*3.81 for j in range(1,19)]
  perimeter(xs,ds,ys,noinside=True)
  for d in [0,15.3]:
   for j in range(4):
    for k in range(0,16,4):
     left,right=xs[j:j+2]
     if (j+k//4)%2:left,right=right,left
     member((left,ys[k],-d),(right,ys[k+4],-d),.78,.88)
  for x in [0,35.9]:
   for k in range(0,16,4):
    d1,d2=(0,15.3) if k%8==0 else (15.3,0)
    member((x,ys[k],-d1),(x,ys[k+4],-d2),.73,.80)
  for x in [0,7.1,28.8,35.9]:
   for d,extra in [(0,17),(15.3,5)]:
    post(x,d,ys[-1]+extra,ys[-1])
   member((x,ys[-1]+17,0),(x,ys[-1]+5,-15.3),.55,.68)
  for d,extra in [(0,17),(15.3,5)]:member((0,ys[-1]+extra,-d),(35.9,ys[-1]+extra,-d),.55,.69)
  floor=ys[5]
 elif i==11:
  g=6.096;xs=[j*g for j in range(11)];ds=[j*g for j in range(7)];ys=[0,4.35,8.7,13.05,17.4]
  perimeter(xs,ds,ys,[(g,3*g,2*g,4*g),(5*g,8*g,2*g,4*g)]);floor=ys[2]
 elif i==1:
  xs=[0,4.1,8.2,12.3,16.4,20.5];ds=[0,4.5,7.0,11.4];ys=[0,3.05,6.1,9.15,12.2,15.25]
  perimeter(xs,ds,ys)
  for y in ys[1:]:plate(0,20.5,-.95,0,y)
  floor=ys[2]
 elif i==17:
  xs=[0,8,16,24];ds=[0,7.4];ys=[0,4.2,8.4,12.6,16.8]
  for y in ys:plate(-1.8,26,-1.8,9.2,y)
  for x in xs:
   for z in ds:post(x,z,ys[-1])
  for z in [2.2,5.6]:p.box('overview',fc,12,ys[-1]/2,-z,8.3,ys[-1],.23)
  floor=ys[2]
 elif i==12:
  xs=[0,5.4,10.8,16.2];ds=[0,4.9,9.8,14.7,19.6,24.5,29.4,34.3,39.2];ys=[0,5.6,11.2,16.8]
  perimeter(xs,ds,ys,brace=True,noinside=True);floor=ys[1]
 elif i==22:
  pts=[(0,0),(39,0),(38,29),(7,39),(3,30),(12,27),(12,20),(0,20)]
  for y in [0,4.1,8.2,12.3]:
   for wing in [[(0,0),(39,0),(38,8),(0,8)],[(0,8),(12,8),(12,20),(0,20)],[(30,8),(38,8),(38,29),(30,27)],[(3,30),(38,20),(38,29),(7,39)]]:polyfloor(wing,y)
  for x in [0,9,18,27,38]:
   for z in [0,8]:post(x,z,12.3)
  for x,z in pts+[(30,8),(12,8),(30,23),(13,27),(20,25)]:post(x,z,12.3)
  for x in [14.5,22,29.5]:
   member((x,12,-8),(x,9.6,-16),.30,.42)
   member((x,9.6,-16),(x,12,-23),.30,.42)
   member((x,12,-8),(x,12,-23),.20,.22)
  floor=8.2
 elif i==3:
  pts=[(0,0),(26,0),(24.3,4.8),(13,6.4),(10,12.5),(12,14.5),(10,18),(0,16)]
  outline(pts,[0,3.3,6.6],pts+[(5,5),(6,10),(15,3)]);floor=3.3
 elif i==14:
  pts=[(0,0),(21,0),(17,18),(0,13)]
  outline(pts,[0,5.6,11.2,16.8],[(0,0),(10,0),(21,0),(5,7),(15,8),(0,13),(9,15),(17,18)])
  for x in range(0,20,4):
   for d in [0,12]:
    member((x,16.8,-d),(x+3.9,18.8,-d),.21,.30)
   member((x+3.9,18.8,0),(x+3.9,18.8,-12),.22,.33)
  floor=11.2
 elif i==9:
  xs=[0,5.3,10.6,15.9,20];ds=[0,7,14];ys=[0,3.1,6.2,11.7]
  perimeter(xs,ds,ys,noinside=True)
  for x in xs:
   for d in [0,14]:member((x,11.1,-d),(x,11.7,-(14-d)),.13,.24)
  floor=6.2
 elif i==23:
  # Gallery east; clear-span performance hall west; intermediate lobby between.
  xs=[0,8,16,24,32,40];ds=[0,8,16];ys=[0,5,10]
  for yy in ys:
   if yy==5:plate(18,40,0,16,yy)
   else:plate(0,40,0,16,yy)
  for xx in xs:
   for zz in [0,16]:post(xx,zz,10)
  for xx in [20,29,38]:post(xx,8,10)
  for xx in [0,5.3,10.6,16]:
   for d in [0,4,8,12]:
    member((xx,10,-d),(xx,8.9,-(d+2)),.15,.19);member((xx,8.9,-(d+2)),(xx,10,-(d+4)),.15,.19)
   member((xx,9,0),(xx,9,-16),.18,.2)
  floor=5
 else:
  # Only the perimeter portion established by a section, photo or assembly drawing.
  span={0:8.23,2:6.0,4:5.8,5:5.2,7:2.26,8:5.5,10:5.6,13:5.3,15:5.9,16:5.5,18:5.8,19:6.6,20:5.2,21:6.5}.get(i,5.)
  rise={0:4.5,2:4.25,5:3.9,7:2.26,8:4.2,10:3.6,15:4.3,18:4.1,19:3.7,20:3.0}.get(i,3.5)
  if i in [5,8]:
   for k in [0,1,2,3]:plate(0,span*2,0,span,rise*k)
   for z in [0,span]:p.box('overview',fc,span,1.5*rise,-z,span*2,rise*3,.24)
   p.box('overview',fc,span*2,rise*1.5,-span/2,.24,3*rise,span)
  else:perimeter([0,span,2*span],[0,span*.85],[0,rise,rise*2,rise*3 if i==10 else rise*2.6])
  floor=rise
  if i==0:
   for xx in [0,2.743,5.486,8.23,10.973,13.716,16.46]:
    member((xx,0,-.2),(xx,9,-.2),.10,.16,'647f80','secondary',sec)
  if i==7:
   for xx in [0,span,span*2]:member((xx,rise*2.7,.8),(xx,rise*3.15,-span),.14,.24)
 objs=[]
 component(objs,p,'overview',c['parts'][4]);component(objs,floors,'slab','Floor plates and openings')
 # Accent one actual wall patch, with its own outer rails and seats, at the model edge.
 ox=min(1.9,.5*w+.20);oy=floor+c['height']*.34
 zshift=.51
 if i==11:oy=floor+c['height']*.50+.015;zshift=.04
 if i==8:zshift=-.055
 for e in assembly(c,False):
  if e.role in ('primary','slab'):continue
  xx,yy,zz=e.pos;objs.append(e._replace(key=('focus',e.key),pos=(xx+ox,yy+oy,zz+zshift),move=(0,0,0)))
 if i not in (1,3,5,6,7,8,9,11,12,14,15,18,19,21,22):
  for xx in [ox-w*.32,ox+w*.32]:sec.box('secondary','577f81',xx,oy,.47,.06,c['height']*1.03,.09)
 component(objs,sec,'secondary','Secondary framing at the selected wall')
 return objs
