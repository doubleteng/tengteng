"""Springsteen Center. Metres, Y up, north at x=0.
COOKFOX plan and section registration, DeSimone span and knife count,
WoodWorks p57 revised framing, DMD elevation, Innovation Glass clear height.
Inferred sections, framing centres and installation details are teaching geometry.
"""
from alexander import box,frame,skin,identity,extr,profile,line,fit,rect,Polygon
import numpy as np
ft=.3048
L,W,H=206*ft,74*ft,30*ft
A=.4*L
B=L*(903-531)/771
E=L*(903-598)/771
F=4.48
D=F-.105
s=2*ft
steel='#596269'
wood='#bd895b'
light='#dfb47d'
slab='#bdbcb4'
dark='#42494b'
glass='#7da2ab'
rust=['#9c6041','#a96a46','#8f573d','#a46443','#ad7250','#965b3c']
def seq(v):return zip(v,v[1:])
def girder(n,a,b,z,h,d=.48,w=.26,cross=False):
    r=w/2
    t=.018
    m=profile([(-r,0),(r,0),(r,t),(.008,t),(.008,d-t),(r,d-t),(r,d),(-r,d),(-r,d-t),(-.008,d-t),(-.008,t),(-r,t)],b-a)
    frame(n,m.translate((z,h-d,a)) if cross else m.transform([[0,0,1,a],[0,1,0,h-d],[1,0,0,z]]),steel)
# Recess beneath the audience, separated from the level stage and crossover.
pit=rect(5.9,5,16.8,W-5)
frame('Ground slab',extr(rect(0,0,L,W)-pit,-.24,0),slab)
frame('Auditorium pit base',extr(pit,-1.52,-1.25),slab)
frame('Pit retaining wall',extr(pit-pit.buffer(-.2,join_style=2),-1.25,0),slab)
frame('Front seating apron',box(6.1,8.2,-1.25,-.89,5.2,W-5.2),slab)
for j in range(8):
    frame('Stepped seating terrace',box(8.2+j*1.05,9.25+j*1.05,-1.25,-.89+(j+1)*.11125,5.2,W-5.2),slab)
# North knife plates meet the underside of the steel header and the stage slab.
for z in [s,W-s]:
    for a,b in [(.38,10.34),(16.29,A-.14)]:
        frame('Masonry shear wall',box(a,b,0,H-.96,z-.124,z+.124))
    frame('Masonry below clerestory',box(10.34,16.29,0,5.54,z-.124,z+.124))
    girder('Theater edge girder',.16,A,z,H-.62,.34)
for x in np.linspace(.31,A-.19,7):
    girder('70 ft steel beam',s,W-s,x,H,.62,.30,True)
frame('Composite roof deck',box(0,A,H,H+.15,0,W),slab)
girder('Glazing header',s-.12,W-s+.12,.31,H-.62,.28,.30,True)
Z=np.linspace(s,W-s,23)
for z in Z[1:-1]:
    frame('Steel knife plate',box(.174,.446,0,H-.9,z-.0105,z+.0105),steel)
# Balcony wraps three sides, leaving the stage and audience open above.
u=6.52
v=13.61
core=17.
bal=Polygon([(u,.75),(core,.75),(core,W-.75),(u,W-.75),(u,W-3.05),(u+.7,W-3.5),
 (v-.45,W-3.5),(v,W-3.95),(v,3.95),(v-.45,3.5),(u+.7,3.5),(u,3.05)])
frame('Balcony slab',extr(bal,F-.24,F),slab)
frame('Backstage slab',extr(rect(core,.75,A,W-.75)-rect(18.25,19.37,22.85,21.05),F-.24,F),slab)
for x in [core,A-.28]:
    for a,b in [(.75,9.52),(13.11,18.9),(21.13,W-.75)]:
        frame('Theater bearing wall',box(x-.12,x+.12,0,F-.24,a,b))
    girder('Backstage transfer',.75,W-.75,x,F-.24,.42,.24,True)
for z in [3.13,W-3.13]:
    frame('Balcony side wall',box(u+.3,v,0,F-.24,z-.1,z+.1))
    girder('Balcony return',u,core,z,F-.24,.42)
for z in [3.13,W-3.13]:
    frame('Balcony steel post',box(v+.16,v+.4,0,F-.72,z-.12,z+.12),steel)
girder('Balcony front beam',3.01,W-3.01,v+.28,F-.24,.48,.24,True)
# Gallery floor, lobby bridge and separate lift and return stair openings.
J,K=9.56,12.96
T=16.95
R=B+4.85
Q=R+2.7
X=[A,B,Q,45.48,52.33,L-s]
hole=rect(B,K,Q,T)
floor=rect(B,.36,L-.36,W-.36)-hole
frame('Bridge deck',box(A,B,D,F,J,K),light)
for z in [J+.14,K-.14]:
    girder('Bridge beam',A-.16,B+.13,z,D,.52)
    frame('Bridge steel post',box(A-.16,A+.14,0,D-.52,z-.14,z+.14),steel)
for i in range(16):
    band=rect(A,i*W/16,L,(i+1)*W/16)
    frame('Three-ply CLT roof',extr(band,H,H+.105),light)
    frame('Three-ply CLT floor',extr(band&floor,D,F),light)
for a,b,c,d in [(R,R+.18,K,T),(Q-.18,Q,K,T),(R+.18,Q-.18,T-.18,T),(R+.18,R+.52,K,K+.18),(Q-.52,Q-.18,K,K+.18)]:
    frame('Lift shaft wall',box(a,b,0,H,c,d))
def stair(x,X,z,Z,steps,dy,start,rev=False):
    for side in [z-.033,Z+.033]:
        run=(X, x) if rev else (x, X)
        frame('Steel stair stringer',line((run[0],side),(run[1],side),.066,.215,start,dy*steps-.215),steel)
    for j in range(steps):
        i=steps-1-j if rev else j
        h=start+dy*(j+1)
        frame('Stair tread and riser',box(x+(X-x)*i/steps,x+(X-x)*(i+1)/steps,max(0,h-dy-.12),h,z,Z),steel)
frame('Upper stair landing',box(B,B+1.02,F-.16,F,K,K+1.54),steel)
stair(B+1.02,R-1.12,K+.1,K+1.47,13,F/26,F/2,True)
stair(B+1.02,R-1.12,T-1.47,T-.1,13,F/26,0)
frame('Stair half landing',box(R-1.12,R,F/2-.18,F/2,K+.02,T-.02),steel)
for z in [K+.16,T-.16]:
    frame('Landing steel post',box(R-1.12,R-1,0,F/2-.18,z-.06,z+.06),steel)
# U flight returns at the lift side. Keep its landing clear of both runs.
stair(18.25,22.85,19.37,21.05,24,F/24,0)
for z in [s,W-s]:
    for y in (D,H):
        girder('Gallery perimeter beam',A,L-.34,z,y,.52)
    for x in X:
        frame('Perimeter steel column',box(x-.13,x+.13,0,H-.52,z-.13,z+.13),steel)
    for a,b in [(B,Q),(52.33,L-s)]:
        for y,h in [(0,D-.52),(F,H-.52)]:
            frame('Steel perimeter brace',line((a+.13,z),(b-.13,z),.13,.18,y,h-y-.18),steel)
for y in [D,H]:
    for x in X:
        if x==L-s:
            girder('Archive end girder',s,W-s,x,y,.52,.26,True)
            continue
        if y==D and x==A:continue
        for sign in [-1,1]:
            a,b=s,W-s
            xx=x+sign*.26
            frame('Paired glulam girder',box(xx-.09,xx+.09,y-.88,y-.4,a,b),wood)
    for z in np.linspace(s+1.3335,W-s-1.3335,15):
        for a,b in seq(X):
            if y==D and (a==A or a==B and K<z<T):continue
            frame('Glulam secondary',box(a+.17,b-(.13 if b==L-s else .17),y-.4,y,z-.08,z+.08),light)
    for z in [s,W-s]:
        for x in X[:-1]:
            if y==D and x==A:continue
            frame('Perimeter beam seat',box(x-.36,x+.36,y-.94,y-.88,z-.13,z+.13),steel)
for x in X[:-1]:
    for z in ([J+.14,K-.14] if x==A else [5.45,K-.14,17.55]):
        if x!=A:
            frame('Glulam transfer block',box(x-.35,x+.35,D-.4,F,z-.17,z+.17),wood)
        for y,start in [(D,0),(H,F)]:
            if x==A and y==D:continue
            frame('Glulam post',box(x-.17,x+.17,start,y-.98,z-.17,z+.17),wood)
            frame('Girder bearing cap',box(x-.36,x+.36,y-.98,y-.88,z-.17,z+.17),steel)
for z in [K-.11,T+.11]:
    girder('Stair opening trimmer',B+.17,Q-.17,z,D,.4,.20)
# The glass section includes both panes and the intervening edge seal.
def igu(a,b,y,h,d,t,g,title,stage=False):
    thick=.013 if stage else .008
    for r in [d,d+t-thick]:
        add('Acoustic glass leaf' if stage else 'Glazing leaf',box(a,b,y,h,r,r+thick),glass,g,'panel',title)
    border=rect(a,y,b,h)
    add('IGU edge spacer',extr(border-border.buffer(-.012,join_style=2),d+thick,d+t-thick).transform([[1,0,0,0],[0,0,1,0],[0,1,0,0]]),dark,g,'panel',title)
def add(n,m,c,g,layer='support',title='Wall support'):
    skin(n,m.transform(matrix),c,g,layer,title)
matrix=[[0,0,-1,0],[0,1,0,0],[1,0,0,0]]
bottom=H-.9-26*ft
for i,z in enumerate(Z):
    g='aux/north-'+str(i)
    add('Stage glazing carrier',box(z-.024,z+.024,bottom,H-.9,-.174,-.052),dark,g)
    if i in [0,22]:
        add('Stage jamb',box(z-.05,z+.05,0,H-.96,-.38,-.174),dark,g)
for j,(a,b) in enumerate(seq(Z)):
    igu(a+.024,b-.024,bottom,H-.9,-.120325,.060325,identity([-1,0,0],'VS1-'+str(j)),'Stage acoustic glass',True)
for a,b,y,h in [(0,s,0,H),(W-s,W,0,H),(s,W-s,0,bottom),(s,W-s,H-.9,H)]:
    add('Stage perimeter closure',box(a,b,y,h,-.18,.015),dark,'aux/reveal','backing')
# The front station schedule is registered to two DMD photographs. The
# reverse side and archive use proportional repetition between plan openings.
def st(t):return (t-132)*L/771
ticks=[132,214,270,371,438,466,503,531,598,629,703,776,852,903]
bands=[.28,2.82,5.54,H]
for face in ['front','rear','end']:
    front=face=='front'
    end=face=='end'
    normal=[1,0,0] if end else [0,0,-1 if front else 1]
    matrix=([[0,0,1,L],[0,1,0,0],[1,0,0,0]] if end else
            [[-1,0,0,L],[0,1,0,0],[0,0,-1 if front else 1,0 if front else W]])
    def unit(g):return g if front else identity(normal,face+g)
    def hidden(g):return 'carrier-'+g if front else 'aux/'+face+g
    spans=list(map(st,ticks)) if front else ([.55,3.35,10.3,16.9,W-.55] if end else
           [0,4.9,11.9,18.1,L-B,L-A,L-16.29,L-10.34,L-6.5,L])
    for j,(left,right) in enumerate(seq(spans)):
        entry=not end and j==(7 if front else 4)
        service=(not front and not end and j==1)
        if not entry and not service:
            add('Concrete upstand',box(left,right,0,.28,-.36,-.05),slab,hidden('base'+str(j)),'backing')
        count=round((right-left)/.762)
        for i,(a,b) in enumerate(seq(np.linspace(left,right,count+1))):
            mid=(a+b)/2
            serial=str(j)+'-'+str(i)
            carrier=hidden(serial)
            # One uninterrupted jamb per opening, continuous stud behind opaque courses.
            if not entry and not service:
                add('Wall stud',box(a+.023,a+.083,0,H,-.36,-.24),steel,carrier)
                seat=H-(.946 if not end and a+.05>L-A else .516)
                if end or a+.05 < L-.16:
                    add('Stud head strap',box(a+.023,a+.083,seat,seat+.014,-.52,-.36),steel,carrier)
            for k,(y,h) in enumerate(seq(bands)):
                id=str(k)+'-'+serial
                g=unit('W-'+id)
                screen=((k==2 and (j in [7,10] if front else j==6 or end and j==2)) or
                        (k==0 and (j==5 if front else end and j==0 or not end and j==2)))
                if entry and (k<2 or not front):continue
                if service and k==0:
                    add('Service door leaf',box(a+.005,b-.005,0,h,-.17,-.11),dark,g,'panel','Service entrance')
                    add('Service door jamb',box(a,a+.046,0,h,-.32,-.17),steel,carrier)
                    continue
                if service and k==1:
                    add('Service header',box(a,b,h-2.72,h-2.56,-.36,-.18),steel,carrier)
                    add('Wall stud',box(a+.023,a+.083,y+.16,H,-.36,-.24),steel,carrier)
                if screen:
                    win=unit('window-'+id)
                    add('Window mullion',box(a,a+.047,y,h,-.24,-.12),steel,carrier)
                    add('Window transom',box(a+.047,b,y,y+.055,-.24,-.12),steel,carrier)
                    igu(a+.047,b,y+.055,h,-.184,.036,win,'Screened window bay')
                    add('Shading plate',line((a+.024,-.083),(mid+.024,.127),.008,h-y-.022,y+.011),rust[i%6],g,'panel','Weathering-steel window blade')
                    for v in [y+.07,h-.07]:
                        add('Blade bracket',box(a+.012,a+.036,v-.02,v+.02,-.12,-.081),steel,carrier)
                    continue
                incline=([0,6,8,9,12],[1,2,3,8,9,10],[0,1,3,4,11,12])[k]
                tilted=j in incline if front else (j+k)%3!=0
                p=.185 if tilted else 0
                l,r=(p,0) if k==1 else (0,p)
                aa,bb=a+.006,b-.006
                sheet=Polygon([(aa,-.04),(aa,l),(bb,r),(bb,-.04),(bb-.003,-.04),(bb-.003,r-.003),(aa+.003,l-.003),(aa+.003,-.04)])
                title=('Inclined' if tilted else 'Flat')+' steel cassette'
                add('Weathering steel sheet',extr(sheet,y+.01,h-.01),rust[(i*5+j+3*k)%6],g,'panel',title)
                for v in [y+.092,h-.092]:
                    for edge in [aa,bb]:
                        add('Sheet fixing',box(edge-.005,edge+.005,v-.005,v+.005,-.069,-.018),steel,carrier,'fixing')
                for n,d,e,c in [('Insulation board',-.218,-.122,'#d5ba83'),('Dark continuous backing',-.22,-.218,dark),('Wall sheathing',-.24,-.22,slab)]:
                    add(n,box(a,b,y,h,d,e),c,carrier,'backing')
        # One continuous rail per run between jambs. Stop both rails at openings.
        for k,(y,h) in enumerate(seq(bands)):
            if (entry and (k<2 or not front)) or (service and k==0):continue
            if (k==2 and (j in [7,10] if front else j==6 or end and j==2)) or (k==0 and (j==5 if front else end and j==0 or not end and j==2)):continue
            for v in [y+.092,h-.092]:
                rail=hidden('rail-'+str(j)+'-'+str(v))
                add('Course rail',box(left,right,v-.035,v+.035,-.083,-.04),steel,rail)
                for a in np.linspace(left,right,count+1)[:-1]:
                    add('Rail cleat',box(a+.032,a+.075,v-.018,v+.018,-.24,-.083),steel,rail)
        if entry:
            stop=5.54 if front else H
            for i,(a,b) in enumerate(seq(left+(right-left)*np.array([0,.09,.27,.45,.55,.73,.91,1]))):
                support=hidden('entry'+str(i))
                add('Entrance mullion',box(a,a+.054,0,stop,-.35,-.205),dark,support)
                if i==6:b-=.054
                for k,(y,h) in enumerate(seq([0,2.82,stop])):
                    g=unit('entry-'+str(i)+'-'+str(k))
                    add('Entrance transom',box(a+.054,b,h-.064,h,-.35,-.205),dark,support)
                    door=k==0 and i in [1,2,4,5]
                    if door:
                        for t in [a+.054,b-.047]:
                            add('Door stile',box(t,t+.047,y,h-.064,-.30,-.222),dark,g,'panel','Glazed entrance bay')
                        add('Door bottom rail',box(a+.101,b-.047,y,y+.084,-.30,-.222),dark,g,'panel','Glazed entrance bay')
                    igu(a+(.101 if door else .054),b-(.047 if door else 0),y+(.084 if door else 0),h-.064,-.278,.036,g,'Glazed entrance bay')
            add('Entrance mullion',box(right-.054,right,0,stop,-.35,-.205),dark,hidden('closing'))
            add('Entrance header',box(left,right,stop-.16,stop,-.44,-.35),steel,hidden('head'))
# Short end closures return into both long walls.
for z,Z0 in [(0,.55),(W-.55,W)]:
    skin('Corner return',box(L-.24,L,0,H,z,Z0),rust[2],'aux/corner','backing','Corner return')
# Mechanical screen visible in the longitudinal section. Depth is inferred.
for x,X0,z,Z0 in [(17,39.5,6,6.09),(17,39.5,W-6.09,W-6),(17,17.09,6.09,W-6.09),(39.41,39.5,6.09,W-6.09)]:
    for j in np.linspace(.01,.99,6):
        xx=x+(X0-x)*j
        zz=z+(Z0-z)*j
        frame('Plant screen post',box(xx-.04,xx+.04,H+.15 if xx<A else H+.105,H+2.96,zz-.04,zz+.04),steel)
    frame('Screen top rail',box(x,X0,H+2.96,H+3.04,z,Z0),steel)
    skin('Rooftop mechanical screen',box(x,X0,H+.32,H+2.96,z,Z0),'#a4a09c','aux/plant','support','Plant screen')
for a,b,y in [(0,A,H+.15),(A,L,H+.105)]:
    skin('Roof insulation',box(a,b,y,H+.28,0,W),'#bba885','aux/roof','backing','Warm roof')
    skin('Roof membrane',box(a,b,H+.28,H+.29,0,W),'#959996',identity([0,1,0],'roof'+str(a)),'panel','Roof membrane')
def rank(row):
    n,m,c,g,l,t=row
    if n in ('Glulam transfer block','Perimeter steel column','Glazing header','Balcony front beam'):return -1
    if not g:return 0
    if l=='fixing':return 1
    if l=='support':return 2
    if l=='panel':return 3
    return 4
fit('springsteen',lambda g:not g.startswith(('ax/','aux/')),rank)
