"""90/100 Alexander. Offline solid model, in metres. See alexander.md for datums.
Generate directly into the shared contact/packing pipeline without loading JS geometry.
"""
import os, sys, json, math, collections
from pathlib import Path
import numpy as np
import shapely as sh
from shapely.geometry import Polygon, box as rect, LineString, Point
from manifold3d import Manifold as M, CrossSection, OpType
from functools import lru_cache
from contact import linksFor, audit

S=3.048/37.5        # ten foot graphic scale, plan sheets
F=.3048
inch=.0254
H=9*F
Y=4.064
T=.2413
L=[0,Y]+[Y+H*i for i in range(1,7)]
B=L[5]
TOP=L[7]+.41
STOCK=88*inch
OUT=8*inch
PITCH=H/11
C='#bcb6a8'; beam='#b1a999'; base='#9a958b'; wall='#c7c1b4'
wood='#b58151'; deck='#d2ac78'; brick='#ac8861'; stone='#a6947b'
metal='#343b43'; rim='#535e64'; sky='#8eacb3'; steel='#879598'
wool='#d3a95e'; membrane='#41585a'; liner='#e5dfce'; cement='#b4beb6'
arr=np.array
def plan(x,z):
    return (arr([x,z])-arr([705.,465.]))*S
def pt(v,y):return arr([v[0],y,v[1]])
def un(v):return v/np.linalg.norm(v)
def right(v):return arr([v[1],-v[0]])
U=un(arr([5.,2.]))
D=-right(U)
O=plan(1168,221)
W=9.68
def east(a,b):return O+U*a+D*b
def at_z(a,z):return (plan(0,z)[1]-O[1]-a*U[1])/D[1]
def ring(t):
    # Sloping screens face alternately out and into the two courts.
    z=522+116*t
    return arr([plan(131,202+116*t),plan(707,202+116*t),plan(707,z),
        east(0,at_z(0,z)),O,east(W-4.86*t,0),east(W-4.86*t,at_z(W-4.86*t,733)),
        plan(584+65*t,733),plan(584+65*t,410),plan(346-116*t,410),
        plan(346-116*t,733),plan(131,733)])
SET=.62
taper=[0.,0.,0.,0.,0.,SET,1.]
def edge(p,i):return p[i],p[(i+1)%len(p)]
def footprint(p):return Polygon(p)
@lru_cache(maxsize=4096)
def cub(a,b,c):
    assert min(a,b,c)>0,(a,b,c)
    return M.cube([a,b,c])
def box(x,X,y,Y,z,Z):
    return cub(round(X-x,11),round(Y-y,11),round(Z-z,11)).translate((x,y,z))
def extr(poly,y,Y):
    loops=[]
    for s in sh.get_parts(sh.orient_polygons(poly)):
        if s.geom_type!='Polygon' or s.area<1e-8:continue
        for r in [s.exterior,*s.interiors]:
            loops.append(np.ascontiguousarray(np.asarray(r.coords)[:-1]))
    if not loops:return M()
    return CrossSection(loops).extrude(Y-y).transform([[1,0,0,0],[0,0,1,y],[0,1,0,0]])
def profile(coords,length):
    loop=np.asarray(coords,dtype=float)
    if not Polygon(loop).is_valid:raise ValueError(('Self-crossing section',coords))
    if not sh.is_ccw(sh.LinearRing(loop)):loop=loop[::-1]
    return CrossSection(np.ascontiguousarray(loop)).extrude(length)
def xform(p,a,b,c,o):
    return p.transform(np.column_stack([a,b,c,o]))
up=arr([0.,1.,0.])
def line(a,b,w,h,y,delta=0):
    # Level seats even when the depth or height varies along the run.
    a,b=arr(a),arr(b);d=b-a;e=right(un(d))
    return xform(cub(1,w,h),pt(d,delta),pt(e,0),up,pt(a-e*w/2,y))
def incline(a,b,u,v,width,thick,y,Y):
    return xform(cub(width,thick,1),pt(u,0),pt(v,0),pt(b-a,Y-y),pt(a-(u*width+v*thick)/2,y))
def plane(a,b):
    u=un(b-a)
    return np.column_stack((pt(u,0),up,pt(right(u),0),pt(a,0)))
def eastBox(a,b,y,Y,z,Z):
    return box(a,b,y,Y,z,Z).transform(np.column_stack((pt(U,0),up,pt(D,0),pt(O,0))))
def chain(name,pts,w,y,h,color=beam):
    for a,b in zip(pts,pts[1:]):frame(name,extr(clearline(a,b,w)-sh.union_all(stairs+lifts),y,y+h),color)
works=[]
def frame(name,solid,color=C):
    works.append((name,solid,color,None,'primary',None))
def skin(name,solid,color,group,layer='panel',title='Folded steel wall panel'):
    works.append((name,solid,color,group,layer,title))
def identity(n,label):
    return 'ax/'+'/'.join(str(round(float(k),9)) for k in n)+'/'+label
def clearline(a,b,w):return LineString([a,b]).buffer(w/2,cap_style=2)
def slot(x,X,z,Z):return rect(*plan(x,z),*plan(X,Z))
stairs=[slot(211,251,656,730),slot(585,624,319,398)]
lifts=[slot(660,684,z,z+30) for z in [334,367]]
wing=ring(0)
# Openings at Level 7 are the private stairs rising from the floor below.
private=[]
for a,b,k in [(plan(163,306),plan(163,707),7),(plan(290,362),plan(572,362),4),
              (plan(684,451),plan(684,635),3),(plan(741,694),plan(998,694),4),
              (east(2,3.5),east(2,27),4)]:
    u=un(b-a)
    for q in np.linspace(a,b,k):
        private.append((q,u,clearline(q-1.69*u,q+1.69*u,.94)))
slabs=[]
def stairwell():
    for i,t in enumerate(taper,1):
        floor=footprint(ring(t))
        holes=(stairs+lifts if i<=5 else lifts if i==6 else [])
        if i==6:holes=holes+[v for _,_,v in private]
        shell=floor-sh.union_all(holes)
        slabs.append(shell)
        frame('Transfer slab' if i==1 else 'Roof slab' if i==7 else 'Residential slab',extr(shell,L[i]-T,L[i]))
    for j,p in enumerate(stairs):
        x,z,X,Z=p.bounds
        for i in range(5):
            low,high=L[i],L[i+1]
            y=low if i else .0
            h=(high-y)/2;mid=y+h
            for a in [x-.19,X]:
                frame('Concrete stair wall',box(a,a+.19,y,high-T,z-.16,Z+.18),wall)
                if i==0:frame('Core footing',box(a-.24,a+.43,-1.10,-.21,z-.26,Z+.28),base)
            # Entry at north end of west core, south return landing.
            frame('Return landing',box(x,X,mid-.175,mid,Z-1.38,Z),C)
            frame('Storey landing',box(x,X,high-.175,high,z,z+1.38),C)
            for half in [0,1]:
                x0=x+half*((X-x)*.5+.04)
                n=12 if not i else 9
                start,stop=(z+1.38,Z-1.38) if not half else (Z-1.38,z+1.38)
                run=(stop-start)/n
                for k in range(n):
                    top=y+h*(half+(k+1)/n)
                    a=start+k*run;b=a+run
                    frame('Concrete stair tread',box(x0,x0+(X-x)*.5-.04,top-h/n-.17,top,min(a,b),max(a,b)),C)
    for p in lifts:
        x,z,X,Z=p.bounds
        for i in range(7):
            shell=rect(x-.19,z-.19,X+.19,Z+.19)-p-rect(x-.3,z+.56,x+.01,Z-.56)
            frame('Lift shaft wall',extr(shell,L[i],L[i+1]-T),wall)
        frame('Lift footing',box(x-.32,X+.32,-1.10,-.21,z-.29,Z+.29),base)
    for q,u,p in private:
        w=right(u)
        start=q-1.69*u
        for j in range(15):
            a=start+3.38*j/15*u
            frame('Maisonette tread',line(a,a+3.38/15*u,.938,.05,L[5]+H*(j+1)/15-.05),deck)
            for side in [-.431,.431]:
                at=a+side*w+.03*u
                frame('Timber tread seat',line(at,at+.06*u,.058,H/15,L[5]+H*j/15-.05),wood)
        for side in [-.431,.431]:
            a=start+w*side
            frame('Maisonette stair stringer',line(a+(.05/H*3.38)*u,a+3.38*u,.068,.21,L[5]-.21,H-.05),wood)
            plate=q+w*math.copysign(.391,side)
            frame('Stair head fitting',line(plate+1.56*u,plate+1.69*u,.012,.19,L[6]-.24),steel)
# Concrete transfer level. Each sloped column has a bearing face at both ends.
def substructure():
    frame('Ground slab',extr(footprint(wing).buffer(.12,join_style=2),-.21,0),C)
    for p in (slot(245,348,218,725),slot(348,705,217,414),slot(579,705,553,727)):
        frame('Raised dwelling floor',extr(p-sh.union_all(stairs+lifts),.71,.9144),C)
    seats=[]
    def bay(a,b,rake=None,orient=None):
        u=orient if orient is not None else arr([1.,0.])
        v=-right(u)
        y=Y-T-.885
        d=un(b-a)
        beam_plan=clearline(a-.22*d,b+.22*d,.548)-sh.union_all(stairs+lifts)
        frame('Concrete transfer beam',extr(beam_plan,y,y+.885),beam)
        for c,f in [(a,rake if rake is not None else a),(b,b)]:
            if any(np.linalg.norm(c-q)<.46 for q in seats) or any(s.distance(Point(c))<.36 for s in stairs+lifts):continue
            seats.append(c)
            foot=-.21
            sloped=np.linalg.norm(f-c)>.07
            frame('Raking concrete column' if sloped else 'Concrete column',
                  incline(f,c,u,v,.51,.51,foot,y),C)
            frame('Foundation pedestal',incline(f,f,u,v,.68,.68,-.72,-.21),base)
            frame('Column footing',incline(f,f,u,v,1.51,1.51,-1.1,-.72),base)
            if sloped:
                frame('Foundation tie',line(f,b,.36,.38,-.67),base)
    for z in [206,318,398,478,558,638,726]:
        a=plan(137,z);m=plan(188,z);b=plan(252,z)
        bay(a,m,plan(112,z));bay(m,b)
    for x in [248,348,425,505,584,681]:
        bay(plan(x,206),plan(x,318))
        bay(plan(x,318),plan(x,398))
    for z in [228,298]:
        bay(plan(703,z),plan(585,z))
    # Paired rakers at the lane, and two crossing bays over the passage.
    bay(plan(703,440),plan(681,478),plan(703,419))
    bay(plan(588,478),plan(681,478),plan(588,500))
    bay(plan(630,478),plan(681,478),plan(609,478))
    bay(plan(703,476),plan(681,478),plan(703,455))
    for x in [705,785,865,945,1025]:
        if x<1025:bay(plan(x,547),plan(x,626))
        bay(plan(x,626),plan(x,704))
    for x,f in [(705,728),(785,763),(865,842),(945,922),(1025,1001)]:
        bay(plan(x,726),plan(x,704),plan(f,726))
    for x,f in [(705,683),(785,808),(865,887),(945,967)]:
        bay(plan(x,525),plan(x,547),plan(f,525))
    # Portal into the narrow end and the deep beams over the two shops.
    bay(east(.255,.27),east(2.05,.27),east(-2.04,.27),U)
    chain('Portal lintel',[east(2.05,.27),east(9.4,.27)],.548,Y-T-.885,.885)
    for s in [6.87,13.4,19.92,26.4,32.96,39.85]:
        bay(east(2.05,s),east(7.58,s),None,U)
        if s in [6.87,13.4,19.92,32.96]:
            bay(east(9.38,s),east(7.58,s),east(9.38,s+1.91),U)
    bay(east(.37,26.4),east(2.05,26.4),east(.37,24.62),U)
    bay(east(5.74,39.85),east(7.58,39.85),east(5.74,41.04),U)
    for x in [2.05,7.58]:
        chain('Longitudinal beam',[east(x,.27),east(x,39.85)],.36,Y-T-.62,.62)
    for z,x,X in [(318,252,703),(398,252,703),(547,705,1025),(626,705,1025),(704,705,1073),(726,705,1046)]:
        chain('Longitudinal beam',[plan(x,z),plan(X,z)],.39,Y-T-.56,.56)
    for x,z,Z in [(188,206,726),(252,206,726),(703,206,726),(681,478,547),(585,206,398)]:
        chain('Longitudinal beam',[plan(x,z),plan(x,Z)],.39,Y-T-.56,.56)
    # Concrete walls around recessed dwellings, entrance and bicycle store.
    for a,b in [((252,296),(252,726)),((346,223),(346,399)),((425,223),(425,407)),
                ((505,223),(505,407)),((585,223),(585,407)),((687,282),(687,411)),
                ((585,558),(585,726)),((706,558),(706,672)),
                ((252,558),(346,558)),((252,478),(346,478)),((252,638),(346,638))]:
        p=clearline(plan(*a),plan(*b),.23)
        frame('Ground bearing wall',extr(p-sh.union_all(stairs+lifts),0,Y-T),wall)
        frame('Strip footing',extr(p.buffer(.25,join_style=2),-1.1,-.21),base)
    # The shop stops short of the end. The wall runs diagonally back
    # from the blind street corner to the entrance in the lane.
    for a,b in [((9.52,0),(1.72,9.31)),((1.72,9.31),(0,9.31))]:
        p=clearline(east(*a),east(*b),.26)
        frame('Entrance concrete wall',extr(p,0,Y-T),C)
        frame('Strip footing',extr(p.buffer(.22,join_style=2),-1.1,-.21),base)
def apartments():
    # Corridor spine broken at the lobbies. Short transverse piers at unit lines.
    for i in range(1,7):
        p=slabs[i-1].intersection(slabs[i]).buffer(-.045)
        corridors=[];piers=[]
        def walls(a,b):
            a,b=plan(*a),plan(*b)
            v=b-a;n=max(1,round(np.linalg.norm(v)/6.5))
            for k in range(n):corridors.append(clearline(a+v*k/n,a+v*(k+.79)/n,.2032))
        for a,b in [((231,318),(231,656)),((250,319),(584,319)),((251,297),(691,297)),
                    ((250,337),(250,654)),((687,399),(687,615)),((705,414),(705,628)),
                    ((710,618),(1012,618)),((708,640),(1025,640))]:walls(a,b)
        for z in [400,479,558,639]:
            for x,X in [(135,161),(314,343),(587,616)]:piers.append(clearline(plan(x,z),plan(X,z),.215))
        for x in [224,345,425,505,584,624,785,865,945,1025]:
            for z,Z in [(206,233),(380,407),(525,550),(703,730)]:
                piers.append(clearline(plan(x,z),plan(x,Z),.215))
        for s in [.29,6.87,13.4,19.92,26.4,32.96,39.85]:
            for u in [0.18,7.61]:piers.append(clearline(east(u,s),east(u+1.86,s),.215))
        for name,lines in [('Corridor wall',corridors),('Concrete wall pier',piers)]:
            for a in lines:
                for b in sh.get_parts(p.intersection(a)):
                    if b.area>.13:frame(name,extr(b,L[i],L[i+1]-T),wall)


# The tapered east wall follows the rail alignment on the survey. The two
# sections share a former party wall, thick stone base and plank floors.
GAP=8.30
MILL=[.88,4.51,7.65,10.80,13.95]
A=plan(750,200)
Z=66*F
mill=arr([A,east(-GAP,at_z(-GAP,200)),east(-GAP,at_z(-GAP,200+Z/S)),A+[0,Z]])
bridgeAxis=11.5
def warehouse():
    shape=Polygon(mill)
    inner=shape.buffer(-.43,join_style=2)
    frame('Stone foundation wall',extr(shape-inner,-1.1,MILL[0]),stone)
    core=rect(*(A+[7.4,5.43]),*(A+[10.66,9.86]))
    frame('Warehouse basement slab',extr(inner,-1.1,-.91),base)
    width=np.linalg.norm(mill[1]-A)
    partition=A[0]+36*F
    for j,y in enumerate(MILL):
        # The crossing meets the top of the roof finish at the parapet.
        # Reserve the build-up above the load-bearing timber planks.
        if j==4:y-=.145
        frame('Timber plank floor',extr((inner.buffer(.17,join_style=2)-core if j<4 else inner.buffer(.17,join_style=2)),y-.108,y),deck)
        lower=MILL[j-1] if j else -.91
        for z in [4.96,10.12,15.12]:
            z+=A[1]
            end=mill[1][0]-.4*(z-A[1])
            beam0=A[0]+.27
            frame('Heavy timber girder',line(arr([beam0,z]),arr([end-.27,z]),.33,.39,y-.498),wood)
            for x in [A[0]+5.50,partition,A[0]+15.35]:
                frame('Brick pier' if j<=1 and x==partition else 'Timber post',
                      box(x-.157,x+.157,lower,y-.498,z-.157,z+.157),brick if j<=1 and x==partition else wood)
        for x in np.arange(A[0]+.68,mill[1][0]-.75,.72):
            stop=min(A[1]+Z-.31,A[1]+(mill[1][0]-x-.34)/.4)
            if stop-A[1]<.6:continue
            p=clearline(arr([x,A[1]+.28]),arr([x,stop]),.116)-core
            frame('Timber floor joist',extr(p,y-.345,y-.108),wood)
        frame('Mill lift shaft',extr(core.buffer(.16,join_style=2)-core,lower,y-.108),brick)
        for d,e in [(0,3.66),(6.34,8.75),(11.5,13.92),(16.33,Z)]:
            frame('Former brick party wall',box(partition-.185,partition+.185,lower,y-.108,A[1]+d,A[1]+e),brick)
        if j==4:break
        for side in range(4):
            a,b=edge(mill,side);P=plane(a,b);width=np.linalg.norm(b-a);high=MILL[j+1]
            g=box(0,width,y,high,-.43,0)
            if side==0:
                cuts=[*np.linspace(0,36*F,4),*np.linspace(36*F,width,5)[1:]]
                counts=[2,3,3,2,3,3,2]
            else:
                n=[0,5,5,5][side]
                cuts=list(np.linspace(.08,width-.08,n+1));counts=[1]*n
            for k,(s,t) in enumerate(zip(cuts,cuts[1:])):
                mid=(s+t)/2
                if side==1:
                    mid=bridgeAxis-at_z(-GAP,200)+(k-2)*4.15
                    if k in [1,3] or mid<1.33:continue
                door=side==1 and k==2 and j>0 or side==0 and k==1 and j==0
                w=(1.53 if door else (min(2.68,(t-s)*.74) if side==0 else 1.55))
                bottom=y if door else y+.76
                head=y+(2.59 if not door else 2.34)
                s1,s2=mid-w/2,mid+w/2
                op=box(s1,s2,bottom,head,-.6,.1)
                if side and not door:
                    arch=[(s1,head-.03),(s2,head-.03)]+[(mid+w/2*r,head+.16*(1-r*r)) for r in np.linspace(1,-1,11)]
                    op+=profile(arch,.65).translate((0,0,-.57))
                g-=op
                if side==0:
                    frame('Stone lintel',box(s1-.15,s2+.15,head,head+.209,-.43,.025).transform(P),stone)
                if not door:frame('Stone window sill',box(s1-.095,s2+.095,bottom-.095,bottom,-.4,.055).transform(P),stone)
                tag=identity(P[:,2],f'mill-{j}-{side}-{k}')
                def window(name,m,c,layer='support'):
                    skin(name,m.transform(P),c,tag,layer,'Warehouse window' if not door else 'Warehouse door')
                for s3 in [s1,s2-.069]:
                    window('Steel jamb',box(s3,s3+.069,bottom,head,-.201,-.094),rim)
                cap=op^box(s1+.069,s2-.069,head-.07,head+.23,-.201,-.094)
                window('Steel window head',cap,rim)
                window('Steel sill frame',box(s1+.069,s2-.069,bottom,bottom+.07,-.201,-.094),rim)
                for t3 in np.linspace(s1+.069,s2-.069,counts[k]+1)[1:-1]:
                    window('Window mullion',box(t3-.027,t3+.027,bottom+.07,head-.07,-.201,-.094),rim)
                window('Window transom',box(s1+.069,s2-.069,head-.66,head-.62,-.201,-.094),rim)
                window('Warehouse window · glass',box(s1+.069,s2-.069,bottom+.07,head-.07,-.168,-.14),sky,'panel')
            frame('Load-bearing brick wall',g.transform(P),brick)
            if side==0:
                for x in cuts[1:-1]:
                    frame('Brick pilaster',box(x-.165,x+.165,y,high,0,.088).transform(P),brick)
    finish=MILL[-1]
    gid=identity(up,'mill-roof')
    for name,low,high,col,layer in [
        ('Roof insulation',-.145,-.034,wool,'backing'),
        ('Roof membrane',-.034,-.028,membrane,'backing'),
        ('Roof protection board',-.028,0,cement,'finish')]:
        skin(name,extr(inner,finish+low,finish+high),col,gid,layer,'Warehouse roof')
    gate=eastBox(-GAP-.61,-GAP+.16,finish-.01,finish+.71,bridgeAxis-.765,bridgeAxis+.765)
    frame('Brick parapet',extr(shape-inner,finish,finish+.53)-gate,brick)
    frame('Stone coping',extr(shape.buffer(.035,join_style=2)-inner.buffer(-.025,join_style=2),finish+.53,finish+.62)-gate,stone)
    # Sheet metal cornice at the head of the raised street level.
    run=np.linalg.norm(mill[1]-mill[0])
    P=plane(*edge(mill,0))
    for k,(left,right_) in enumerate(zip([0,36*F],[36*F,run])):
        tag=identity(P[:,2],f'mill-cornice-{k}')
        h=MILL[1]
        bay=Bay(P,tag,'Warehouse cornice')
        bay.block('Cornice support angle',left,right_,h-.093,h+.111,0,.142,steel)
        bay.block('Folded cornice fascia',left,right_,h-.111,h+.123,.142,.148,'#435e55','panel')
        bay.block('Cornice drip',left,right_,h+.111,h+.123,0,.142,'#476c60','joint')

def bridges():
    # From the slab face to the old masonry. Coordinates s increase towards the mill.
    def beamrun(n,s,t,y,h,z,w,slope=0):
        a=east(-s,z);b=east(-t,z)
        frame(n,line(a,b,w,h,y,slope),steel)
    x=bridgeAxis
    def guard(a,b,y,dy,z):
        beamrun('Steel handrail',a,b,y+1.04,.042,z,.044,dy)
        n=max(2,math.ceil((b-a)/.14))
        for t in np.linspace(.013,.987,n):
            s=a+(b-a)*t
            beamrun('Steel baluster',s-.009,s+.009,y+dy*t-.038,1.078,z,.019)
    for j in range(1,5):
        y=L[j];old=MILL[j]
        for s,t,h in [(0,.45,y),(GAP-.45,GAP,old)]:
            beamrun('Bridge bearing seat',s,t,h-.249,.17,x,2.94)
            beamrun('Landing edge channel',s,t,h-.079,.079,x,2.94)
        for z in [x-1.397,x-.02,x+1.397]:
            for a,b,h,d in [(.45,1.69,y,0),(1.69,GAP-1.69,y,old-y),(GAP-1.69,GAP-.45,old,0)]:
                # One side carries the sloping landing, the other carries the full stair.
                if z>x and a==1.69 and j<4:continue
                beamrun('Landing stringer',a,b,h-.253,.215,z,.105,d)
                if z<x-1 or j==4 and z>x:guard(a,b,h,d,z)
        for a,b,h,d in [(.45,1.69,y,0),(1.69,GAP-1.69,y,old-y),(GAP-1.69,GAP-.45,old,0)]:
            for r in range(math.ceil((b-a)/.082)):
                n=math.ceil((b-a)/.082)
                i=a+(b-a)*r/n
                w=(b-a)/n-.012
                span=2.9 if a!=1.69 or j==4 else 1.45
                beamrun('Open steel grating',i,i+w,h-.038+d*r/n,.038,x-1.45+span/2,span,d*w/(b-a))
        if j==4:continue
        # Stair rises from the mill back towards the new building.
        head=L[j+1];dy=head-old
        a,b=1.69,GAP-1.69
        # Return the inner stringer to the centre landing channel on both
        # levels. The grating does not carry the stair.
        for s,t,h in [(a-.11,a,head),(b,b+.11,old)]:
            beamrun('Stringer end plate',s,t,h-.245,.202,x+.087,.11)
        for z in [x+.082,x+1.397]:
            beamrun('Steel stair stringer',a,b,head-.245,.21,z,.087,-dy)
            guard(a,b,head,-dy,z)
        n=math.ceil(dy/.169)
        for k in range(n):
            h=head-k*dy/n
            t=a+(b-a)*k/n
            beamrun('Steel stair tread',t,t+(b-a)/n-.006,h-.04,.04,x+.739,1.406)
            for z in [x+.082,x+1.397]:
                beamrun('Tread cleat',t+.046,t+.099,h-.128,.088,z,.083)


# Vertical sheets and roof screens share the same formed section and clips.
# The rear upstand is vertical in the local plane. Its turned outer lip folds down.
@lru_cache(maxsize=256)
def fold(w):
    t=.00076
    d=OUT
    slope=.028/(d-t)
    drop=t*(math.hypot(1,slope)-slope)
    # Walk the inner face down to the lip, then come back on the other
    # side of the sheet. The offset is normal to the draining face.
    sec=[(0,.063),(0,-drop),(d-t,-.028-drop),(d-t,-.058),
         (d,-.058),(d,-.028),(t,0),(t,.063)]
    return profile(sec,w).transform([[0,0,1,0],[0,1,0,0],[1,0,0,0]])
@lru_cache(maxsize=64)
def channel(h):
    # Z girt. Real clearances in the insulation and sheet are produced in fit().
    sec=[(-.028,0),(.03,0),(.03,.003),(-.025,.003),(-.025,.175),(.03,.175),(.03,.178),(-.028,.178)]
    return profile(sec,h).transform([[1,0,0,0],[0,0,1,0],[0,1,0,0]])
@lru_cache(maxsize=1)
def clip():
    return profile([(.178,.003),(.212,.003),(.212,.063),(.208,.063),(.208,.008),(.178,.008)],.052).transform([[0,0,1,-.026],[0,1,0,0],[1,0,0,0]])
@lru_cache(maxsize=1)
def screw():
    return (M.cylinder(.072,.004,.004,8).translate((0,0,-.069))+
            M.cylinder(.008,.0085,.0085,6).translate((0,0,.003)))
class Bay:
    def __init__(self,P,tag,title):
        self.P=P;self.tag=tag;self.title=title
    def solid(self,n,m,c,l='support'):
        skin(n,m.transform(self.P),c,self.tag,l,self.title)
    def block(self,n,a,b,y,Y,d,D,c,l='support'):
        if b-a<1e-5 or Y-y<1e-5:return
        self.solid(n,box(a,b,y,Y,d,D),c,l)
    def strip(self,l,r,h,studs,roof=False):
        self.solid('Roof screen flashing' if roof else 'Folded metal strip',fold(round(r-l,9)).translate((l,h,.212)),metal,'panel')
        for u in studs:
            if l+.027<u<r-.027:self.solid('Steel stiffening clip',clip().translate((u,h,0)),rim,'joint')
    def glass(self,a,b,y,Y,door=False):
        w=.064
        for x in [a,b-w]:
            self.block('Aluminium window jamb',x,x+w,y,Y,-.158,.119,rim)
        for v in [y,Y-w]:
            self.block('Aluminium sill' if v==y else 'Aluminium head',a+w,b-w,v,v+w,-.158,.119,rim)
        if door or b-a<1.12:cuts=[a+w,b-w]
        else:
            mid=a+(b-a)*.53
            self.block('Aluminium mullion',mid-.025,mid+.025,y+w,Y-w,-.063,.108,metal)
            cuts=[a+w,mid-.025,mid+.025,b-w]
        for j,(x,X) in enumerate(zip(cuts[::2],cuts[1::2])):
            for name,d in [('Exterior glass lite',.077),('Room-side glass lite',.055)]:
                self.block(name,x,X,y+w,Y-w,d,d+.006,sky,'panel')
            for r in [x,X-.014]:
                self.block('Window spacer',r,r+.014,y+w,Y-w,.061,.077,rim,'joint')
            if j==1:
                self.block('Opening sash transom',x,X,y+.63,y+.68,.083,.119,rim,'joint')
        self.block('Drained metal sill pan',a,b,y,y+.012,.119,.21,rim,'joint')
    def layers(self,a,b,y,Y,ss):
        # Only the exterior insulation and membrane bypass the floor.
        add=self.block
        add('Interior gypsum lining',a,b,y,Y,-.18,-.165,liner,'backing')
        add('Sheathing board',a,b,y,Y,-.013,0,cement,'backing')
        add('Exterior mineral wool',a,b,y,Y,0,.102,wool,'backing')
        add('Exterior air and water barrier',a,b,y,Y,.102,.103,membrane,'backing')
        # Cut each batt between studs, before drilling any holes. A small
        # fitting tolerance avoids spurious fragments in the screw bores.
        x=a
        for u,r in sorted(ss):
            if u+r<=x or u-r>=b:continue
            add('Insulated stud cavity',x,u-r-.00005,y,Y,-.16495,-.01305,'#c6ab71','backing')
            x=u+r+.00005
        add('Insulated stud cavity',x,b,y,Y,-.16495,-.01305,'#c6ab71','backing')
    def backing(self,a,b,y,Y,studs,opening=None,base=0,rails=True):
        members=[(x,.031) for x in studs]
        if opening is None:
            members.extend((x,.021) for x in np.linspace(a,b,max(3,math.ceil((b-a)/.59)+1))[1:-1]
                           if min(abs(x-q) for q in studs)>.09)
        lo=y+base
        hi=Y-T
        if opening is not None:
            l,r,s,t=opening
            self.glass(l,r,s,t,t-s>2.04)
            for x,X,z,Z in [(a,l,lo,hi),(r,b,lo,hi),(l,r,lo,s),(l,r,t,hi)]:
                if Z-z>.001:self.layers(x,X,z,Z,members)
            for v in [s-.048,t]:
                if v>lo:self.block('Steel opening header',l,r,v,v+.048,-.165,-.013,rim)
        else:
            self.layers(a,b,lo,hi,members)
        self.block('Exterior mineral wool',a,b,hi,Y,0,.102,wool,'backing')
        self.block('Exterior air and water barrier',a,b,hi,Y,.102,.103,membrane,'backing')
        if base>0:
            self.block('Concrete plinth facing',a,b,y,lo,0,.103,basecolor,'backing')
        self.block('Stud base track',a,b,lo,lo+.012,-.166,-.012,rim)
        self.block('Stud head track',a,b,hi-.012,hi,-.166,-.012,rim)
        for x,r in members:
            self.block('Steel wall stud',x-r,x+r,lo+.012,hi-.012,-.165,-.013,steel)
        if not rails:return
        for x in studs:
            self.solid('Steel through channel',channel(round(Y-lo-.014,9)).translate((x,lo+.007,0)),rim)
            for h in (lo+.24,min(hi-.24,2.74) if base else hi-.24):
                self.solid('Channel screw',screw().translate((x+.009,h,0)),steel,'fixing')
basecolor='#a29c8e'

def curtain(a,b,y,Y,label,terrace=False,opaque=False):
    P=plane(a,b);w=np.linalg.norm(b-a);n=max(1,round(w/1.63))
    for i in range(n):
        l=i*w/n;r=(i+1)*w/n
        bay=Bay(P,identity(P[:,2],f'{label}-{i}'),'Terrace window' if terrace else 'Street glazing')
        B=bay.block
        for x in [l,r-.034]:B('Steel curtain mullion',x,x+.034,y,Y,-.153,.022,metal)
        for h in [y,Y-.063]:B('Aluminium curtain rail',l+.034,r-.034,h,h+.063,-.153,.022,metal)
        if opaque or terrace and i%4==1:
            B('Terrace metal face',l+.034,r-.034,y+.063,Y-.063,.014,.022,metal,'panel')
            B('Weather barrier',l+.034,r-.034,y+.063,Y-.063,.012,.014,membrane,'backing')
            B('Mineral wool',l+.034,r-.034,y+.063,Y-.063,-.116,.012,wool,'backing')
            B('Interior board',l+.034,r-.034,y+.063,Y-.063,-.13,-.116,liner,'backing')
        else:
            for h in [-.046,-.023]:B('Shop glass lite' if not terrace else 'Terrace glass lite',l+.034,r-.034,y+.063,Y-.063,h,h+.006,sky,'panel')
            for x in [l+.034,r-.049]:B('Edge spacer',x,x+.015,y+.063,Y-.063,-.04,-.023,rim,'joint')
            if not terrace:B('Aluminium door transom',l+.034,r-.034,y+2.34,y+2.4,-.017,.022,metal,'joint')

phases={}
def elevation(k,a,b,y,Y,label,opening=True,base=0,bridge=False):
    P=plane(a,b)
    length=np.linalg.norm(b-a)
    # Stop inside corners at the adjacent metal plane. Backing turns
    # independently there, so the fingers never end in a window.
    first={2:.68,3:.78,8:.61,9:.61,22:.61}.get(k,0)
    last={1:.68,2:.78,7:.61,8:.61,21:.61}.get(k,0)
    width=length-first-last
    P[:,3]+=first*P[:,0]
    # Carry the full projecting edge around the outside turns, including
    # the oblique corner. Keep the substrate at the slab perimeter.
    turn={0:.4152,1:.4152,4:.4152,5:.4152,6:.2811,7:.4152,10:.4152,11:.4152}
    if label.startswith('upper'):turn={0:.4152,11:.4152}
    begin=turn.get(k,0)
    finish=turn.get((k+1)%12,0) if k<12 else 0
    n=max(1,math.ceil((width+begin+finish)/(STOCK-.06)))
    # The last return meets the first. A closed run needs an even
    # number of offsets or its two end folds would occupy the same height.
    if k==11 and label.startswith('floor-') and (phases[label]+n)%2:n+=1
    stations=list(np.linspace(-begin,width+finish,n+1))
    stations[0]=0;stations[-1]=width
    port=-1
    if bridge:
        # Fit the portal to the actual landing, measured in the skew axes.
        center=(east(0,bridgeAxis)-a)@un(b-a)-first
        l,r=center-1.515,center+1.515
        port=math.ceil(l/2.18)
        stations=[*np.linspace(0,l,port+1),*np.linspace(r,width+finish,math.ceil((width+finish-r)/2.16)+1)]
        stations[-1]=width
    offset=phases.get(label,0) if k<12 else k
    phases[label]=offset+len(stations)-1
    for j,(x,X) in enumerate(zip(stations,stations[1:])):
        if j==port:
            curtain(a+un(b-a)*x,a+un(b-a)*X,y,Y-T,label+'-exit')
            continue
        end=k==4 and label.startswith('floor-')
        uid=f'end-{label.split("-")[1]}-{j}' if end else identity(P[:,2],f'{label}-{k}-{j}')
        if first and j==0:bay0=-first+.105
        else:bay0=x
        bay1=X+last-.105 if last and j==len(stations)-2 else X
        glazed=opening and ((j+int(round((y-Y0)/H))+k)%2==0)
        bay=Bay(P,uid,'Window and folded steel' if glazed else 'Folded steel wall panel')
        # On a convex corner this wall butts against the inside lining
        # of the previous wall. Its outer weather layers continue to the turn.
        turnback=(.18 if begin>.4 else .122 if begin else 0) if not j else 0
        if turnback:
            for name,d,D,c in [('Exterior mineral wool',0,.102,wool),('Exterior air and water barrier',.102,.103,membrane)]:
                bay.block(name,bay0,bay0+turnback,y,Y,d,D,c,'backing')
            bay0+=turnback
        studs=[x+turnback+.132,X-.132]
        lo=y+base
        height=Y-lo
        low=lo+(.023 if base else .46)
        high=Y-.63 if k not in (20,23) else Y-T-.915
        gap=(x+turnback+.203,X-.203,low,high) if glazed else None
        # An adjacent group is raised by half a course. Its full-length
        # fingers overlap this group in elevation without sharing a volume.
        phase=.25+.5*((j+offset)%2)
        num=round(height/PITCH)
        courses=[]
        for m in range(num):
            h=lo+height*(m+phase)/num
            if gap and low-.057<h<high+.085:continue
            if base and h>(Y-T-.96 if k in (20,23) else Y-T-.07):continue
            if label.startswith('upper-') and h<y+.195:continue
            courses.append(h)
        if not courses and glazed:bay.title='Entrance window'
        bay.backing(bay0,bay1,y,Y,studs,gap,base,bool(courses))
        for h in courses:
            l=(x+X-STOCK)/2
            if j==0:l=-begin if begin else max(l,-.083 if first else -.16)
            if j==len(stations)-2:l=width+finish-STOCK if finish else min(l,width+(.083 if last else .16)-STOCK)
            if bridge and j==port+1:l=x+.002
            if j==port-1:l=X-STOCK-.002
            bay.strip(l,l+STOCK,h,studs)
Y0=Y
def street():
    for k,(a,b) in enumerate([((252,295),(346,223)),((585,223),(687,295)),((584,728),(706,673)),
                              ((706,558),(955,558)),((955,558),(955,729)),((955,729),(693,729)),
                              ((252,638),(346,638)),((346,638),(346,726))]):
        curtain(plan(*a),plan(*b),0,Y-T,'street-'+str(k))
    for k,(a,b) in enumerate([((.12,9.45),(.12,29.2)),((.12,29.2),(9.55,29.2)),((9.55,29.2),(9.55,.14))]):
        curtain(east(*a),east(*b),0,Y-T,'retail-'+str(k))
    for k,(a,b) in enumerate([((352,218),(579,218)),((683,410),(346,410)),((348,410),(348,633)),((248,638),(248,399)),((592,554),(698,554)),((580,725),(580,558))]):
        elevation(20+k,plan(*a),plan(*b),0,Y,'home',True,.9144)
    # At grade the open screen stands on a steel frame, with no opaque infill.
    for k,(a,b) in enumerate([((131,715),(131,650)),((584,479),(584,422)),((707,411),(707,477))]):
        a=plan(*a);b=plan(*b);P=plane(a,b)
        w=np.linalg.norm(b-a);n=math.ceil(w/2.2)
        for j in range(n):
            x=w*j/n;X=w*(j+1)/n
            studs=[x+.17,X-.17]
            g=identity(P[:,2],f'walk-{k}-{j}')
            bay=Bay(P,g,'Open screen at street level')
            for u in studs:
                frame('Open steel screen upright',box(u-.05,u+.05,0,Y-T,-.105,.03).transform(P),rim)
                bay.block('Screen rail',u-.034,u+.034,.06,Y-T,.03,.178,rim)
            for m in range(14):
                h=(m+.32+.5*(j%2))*(Y-T)/14
                bay.strip((x+X-STOCK)/2,(x+X+STOCK)/2,h,studs)



def roofscape():
    top=ring(1)
    for j in [5,6]:
        lower,upper=ring(taper[j-1]),ring(taper[j])
        for k in range(12):
            a,b=edge(upper,k)
            if k in (0,2,5,7,9):
                curtain(a,b,L[j],L[j+1]-T,'terrace-'+str(k)+'-'+str(j),True)
            elif k!=4:
                elevation(k,a,b,L[j],L[j+1],f'upper-{j}')
            else:
                curtain(a,b,L[j],L[j+1]-T,'gable-'+str(j),True,True)
        terrace=Polygon(lower)-Polygon(upper).buffer(.19,join_style=2)
        if j==6:terrace-=sh.union_all([v for _,_,v in private])
        for index,poly in enumerate(sh.get_parts(terrace)):
            g=identity(up,f'roof-{j}-{index}')
            if poly.area<.05:continue
            skin('Terrace insulation',extr(poly,L[j],L[j]+.095),wool,g,'backing','Terrace deck')
            skin('Terrace waterproofing',extr(poly,L[j]+.095,L[j]+.101),membrane,g,'backing','Terrace deck')
            skin('Terrace walking surface',extr(poly,L[j]+.101,L[j]+.133),cement,g,'finish','Terrace deck')
    g=identity(up,'high-roof')
    roof=Polygon(top)
    skin('Roof insulation',extr(roof,L[7],L[7]+.15),wool,g,'backing','Flat roof')
    skin('Roof membrane',extr(roof,L[7]+.15,L[7]+.16),rim,g,'finish','Flat roof')
    frame('Concrete roof curb',extr(roof-roof.buffer(-.15,join_style=2),L[7],TOP),C)
    rise=TOP-B
    for k in (0,2,5,7,9):
        a,b=edge(wing,k);e=un(b-a);n=right(e);w=np.linalg.norm(b-a)
        c,d=edge(top,k);setback=(a-c)@n;length=math.hypot(setback,rise)
        slope=pt(-n*setback,rise)/length
        normal=pt(n*rise,setback)/length
        # Positive local depth is always out of the roof. Keep real daylight
        # openings, instead of filling the whole slope with horizontal lines.
        P=np.column_stack([pt(e,0),slope,normal,pt(a,B)])
        x0=.51 if k in [2,9] else .12
        x1=min(w,(d-a)@e)-(.62 if k in [2,7] else .11)
        count=math.ceil((x1-x0)/2.18)
        grid=np.linspace(x0,x1,count+1)
        # End beams connect the rakers over the slab heads and at the roof curb.
        frame('Trellis foot beam',line(a+e*x0-n*.105,a+e*x1-n*.105,.21,.148,B),steel)
        frame('Trellis ridge beam',line(c+e*(x0-(c-a)@e),c+e*(x1-(c-a)@e),.155,.16,TOP-.16),steel)
        for i,x in enumerate(grid):
            frame('Galvanized steel rafter',box(x-.047,x+.047,0,length,-.119,.062).transform(P),rim)
        for i,(x,X) in enumerate(zip(grid,grid[1:])):
            for half in range(2):
                s=half*length/2;t=s+length/2
                g=identity(normal,f'trellis-{k}-{i}-{half}')
                bay=Bay(P,g,'Sloping steel sunshade')
                for u in [x,X]:
                    z=u+(.042 if u==x else -.042)
                    bay.block('Trellis clip rail',z-.028,z+.028,s,t,.062,.178,steel)
                nr=round((t-s)/PITCH)
                for m in range(nr):
                    if (i+half)%2==0 and .16<m/nr<.8:continue
                    h=s+(m+.25+.5*(i%2))*(t-s)/nr
                    l=(x+X-STOCK)/2
                    bay.strip(l,l+STOCK,h,[x+.042,X-.042],True)
    # At the blind end, change the overlap to keep full-length strips on every row.
    P=plane(*edge(wing,4))
    for x in [i*W/5+offset for i in range(5) for offset in [.094,W/5-.094]]:
        height=min(rise,rise*(W-x)/4.86)
        frame('Gable screen steel',box(x-.047,x+.047,B,B+height,.024,.094).transform(P),rim)
    for a,b,y,h in [(0,W-4.86,TOP,0),(W-4.86,W,TOP,-rise)]:
        frame('Raking gable rail',line(east(a,-.058),east(b,-.058),.128,.14,y-.14,h),steel)
    frame('Gable foot angle',line(east(0,0),east(W,0),.206,.14,B),steel)
    for j in range(2):
        y=B+rise/2*j
        bays=[]
        members=[]
        for i in range(5):
            x,X=i*W/5,(i+1)*W/5
            uid=identity(P[:,2],f'gable-screen-{j}-{i}')
            bay=Bay(P,uid,'Steel screen at the gable')
            bays.append(bay)
            for u in [x+.094,X-.094]:
                end=min(y+rise/2,TOP,TOP+rise*(W-4.86-u)/4.86)
                if end>y+.02:
                    bay.block('End screen rail',u-.036,u+.036,y,end,.094,.178,rim)
                    members.append((u,end))
        for m in range(12):
            bottom=y+rise/24*(m+.25)
            w=W-4.86*(bottom-B)/rise
            count=math.ceil((w+.245)/2.21)
            limit=W-4.86*((bottom-B)/rise+(count-1)%2/48)
            for i,l in enumerate(np.linspace(-.14,limit+.105-STOCK,count)):
                bay=bays[i]
                h=bottom+rise/48*(i%2)
                r=l+STOCK
                studs=[p for p,end in members if l+.027<p<r-.027 and end>h+.013]
                if len(studs)<2:
                    # Where the inclined verge crosses a bay before the
                    # second post, a tab on that rail carries the free end.
                    p=W-4.86*(h-B)/rise-.052
                    assert len(studs)==1 and p-studs[0]>.063,(j,m,i,studs,p)
                    bay.block('End screen rail',p-.031,p+.031,h-.023,h+.069,.122,.178,rim)
                    studs.append(p)
                bay.strip(l,r,h,[studs[0],studs[-1]])


def facade():
    for j in range(1,5):
        for k in range(12):
            a,b=edge(wing,k)
            elevation(k,a,b,L[j],L[j+1],f'floor-{j}',k!=4,0,k==3)
    street()
    if 'base' not in sys.argv:roofscape()


# Fit against occupied volume in installation order. Only subtract material for
# a positive-volume intersection; coincident bearings remain shared planes.
def fit(key='90-100',zone_test=lambda g:g.startswith('end-'),priority=None,materialize=False):
    from itertools import product
    columns=collections.defaultdict(list);solids=[];large=[];bounds=[]
    items=[];orig=collections.Counter();trim=collections.Counter()
    def cells(b):
        return list(product(*(range(math.floor(b[k]/2),math.floor(b[k+3]/2)+1) for k in range(3))))
    def order(row):
        name,_,_,g,layer,_=row
        if name in ('Raking concrete column','Concrete column'):return -.5
        if name in ('Maisonette stair stringer','Galvanized steel rafter','Gable screen steel'):return .9
        if name=='Steel baluster':return 1.3
        if name in ('Transfer slab','Residential slab','Roof slab','Ground slab','Timber plank floor'):return 0
        if name in ('Bridge bearing seat','Landing edge channel','Stringer end plate','Steel handrail','Steel stair stringer','Landing stringer','Concrete transfer beam','Foundation pedestal','Column footing','Steel stair tread','Heavy timber girder','Timber post','Brick pier','Stone lintel','Stone window sill'):return 1
        if name in ('Concrete stair wall','Lift shaft wall','Core footing','Mill lift shaft','Concrete stair tread'):return 2
        if name in ('Raised dwelling floor','Timber floor joist','Longitudinal beam','Ground bearing wall'):return 3
        if not g:return 4
        if layer=='fixing':return 5
        if name in ('Steel through channel','Trellis clip rail'):return 6
        if name=='Insulated stud cavity':return 9.5
        if layer=='support':return 7
        if layer=='joint':return 8
        if layer=='backing':return 9
        return 10
    recs=sorted(works,key=priority or order)
    for idx,(name,m,col,g,layer,title) in enumerate(recs):
        if m.is_empty():raise ValueError((name,g,'empty input'))
        b=m.bounding_box()
        maps=cells(b)
        cand=sorted(set(large).union(*(columns[c] for c in maps)))
        for j in cand:
            l=bounds[j]
            if b[0]>=l[3]-1e-7 or l[0]>=b[3]-1e-7 or b[1]>=l[4]-1e-7 or l[1]>=b[4]-1e-7 or b[2]>=l[5]-1e-7 or l[2]>=b[5]-1e-7:continue
            a=solids[j]
            if (a^m).volume()<1.e-10:continue
            m=m-a;trim[name]+=1
            if m.is_empty():break
        if m.is_empty() or m.volume()<2e-10:
            trim['omit '+name]+=1
            continue
        i=len(solids)
        if len(maps)>260:large.append(i)
        else:
            for c in maps:columns[c].append(i)
        # Limit nested boolean history on long chains of adjoining members.
        bounds.append(b);solids.append(M(m.to_mesh64()) if materialize else m)
        scope='structure' if g==None else 'zone' if zone_test(g) else 'enclosure'
        uid=scope+'/'+(g or '')+'/'+name
        seq=orig[uid];orig[uid]+=1
        for part in m.decompose():
            if part.volume()<1.e-10:continue
            mesh=part.to_mesh64()
            verts=mesh.vert_properties[:,:3]
            tri=verts[mesh.tri_verts].round(10)
            xyz=tri.reshape(-1,3)
            hi=xyz.max(0);lo=xyz.min(0)
            if (hi-lo).min()<.000001:continue
            items.append([uid+'/'+str(seq),name,scope,layer,None,dict(lo=lo.tolist(),hi=hi.tolist()),0,0,int(scope=='zone'),tri.ravel().tolist(),col,g,title])
    print('Fitted:',len(works),len(items),trim.most_common(8),'omitted',[(n,v) for n,v in trim.items() if n.startswith('omit')],flush=True)
    folder=Path('unified/components')
    with open(folder/(key+'.json'),'w') as f:
        for i,r in enumerate(items):
            f.write('[' if i==0 else ',')
            f.write(json.dumps(r,ensure_ascii=False,separators=(',',':')))
        f.write(']')
    adj=linksFor(items)
    errors=[audit(key,items,adj,k) for k in (True,False)]
    (folder/(key+'.contact')).write_text(json.dumps([adj,*errors]))
    if any(errors):raise ValueError('Disconnected assemblies')

if __name__=='__main__':
    stairwell()
    substructure()
    apartments()
    bridges()
    warehouse()
    if 'frame' not in sys.argv:
        facade()
    print('Source solids:',len(works),flush=True)
    fit()

