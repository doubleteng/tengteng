"""Calgary Central Library. Drawing coordinates from the registered plans
and photographed street field in calgary-survey.json. Metres, Y vertical.
Span data: Entuitive / CCE 2019. All unscheduled shapes are teaching sections.
"""
from alexander import box,frame,skin,identity,extr,profile,line,fit,rect,Polygon,Point,LineString,sh,M,works
import numpy as np,math,json,sys
from pathlib import Path
from itertools import pairwise
data=json.loads(Path(__file__).with_name('calgary-survey.json').read_text())
V=np.array
steel='#526974';web='#385665';silver='#95a5a8';glass='#759aaa';concrete='#b9b7ac'
def unit(d):return d/np.linalg.norm(d)
def perp(d):return V([-d[1],d[0]])
def pairs(r):return pairwise([*r,r[0]])
def post(n,p,y,h,w=.52,c=steel):
    x,z=p
    frame(n,box(x-w/2,x+w/2,y,h,z-w/2,z+w/2),c)
def beam(n,a,b,y,h=.5,w=.3,c=steel,delta=0):
    frame(n,line(a,b,w,h,y,delta),c)
def p3(p):return (V(p)-[40,427])*[648*.202/835,191*.202/248]
plans=data['plans']
def register(r):
    def centers(q):return V([np.mean(t,axis=0) for t in q['columnFootprints']])
    a,b=centers(r),centers(plans[1])
    ca,cb=a.mean(0),b.mean(0)
    scale=((a-ca)*(b-cb)).sum()/((a-ca)**2).sum()
    return lambda k:((V(r[k])-ca)*scale+cb-[31,330])*.202
upper=[register(r) for r in plans]
outer=upper[1]('perimeter')
# Place each facade bay on its own plane along the curved perimeter.
sides=[LineString(r) for r in [[outer[0],*outer[:22:-1]],outer[:20],outer[19:24]]]
runs=[np.linspace(0,s.length,math.ceil(s.length/2.70)+1) for s in sides]
runs[0]=sorted([sides[0].length*.105+2.68*i for i in range(-16,65) if 1.<sides[0].length*.105+2.68*i<sides[0].length-1])
origin=sides[0].length*.105
runs[0]=[*np.linspace(0,origin,7)[:-1],*[r for r in runs[0] if r>=origin],sides[0].length]
paths=[V([s.interpolate(j).coords[0] for j in run]) for s,run in zip(sides,runs)]
perim=Polygon([*paths[1][:-1],*paths[2][:-1],*paths[0][:0:-1]])
deck=perim.buffer(-.36,join_style=2)
def low(j,p):
    r=data['lower'][j];x,z,u,v=r['ref']
    return (V(p)-[x,z])*[r['scale'],30.3/(v-z)]+[130.896,-38.582]
lower=[[Polygon(low(j,t)) for t in r['outlines']] for j,r in enumerate(data['lower'])]
holes=[Polygon(u('atrium')) for u in upper]
cores=[Polygon(p3(t)) for t in [[[234,404],[297,423],[290,466],[216,447]],[[492,428],[532,420],[539,465],[494,475]],[[679,195],[724,195],[725,245],[679,245]]]]
# Constant clear width at right angles to a smoothed line midway between both traces.
center=low(0,np.mean(data['rail'],axis=0))
for _ in range(3):
    center=np.vstack([center[0],np.stack([.75*center[:-1]+.25*center[1:],.25*center[:-1]+.75*center[1:]],axis=1).reshape(-1,2),center[-1]])
curve=LineString(center)
def section(t):
    l=curve.length*t
    p=V(curve.interpolate(l).coords[0])
    d=unit(V(curve.interpolate(l+.8).coords[0])-curve.interpolate(max(0,l-.8)).coords[0])
    return p,perp(d)
rails=[section(t) for t in np.linspace(0,1,54)]
def ribbon(rows,u,v):return Polygon([p+n*u for p,n in rows]+[p+n*v for p,n in rows[::-1]])
track=ribbon(rails,-6.46,6.46)
for a,b in [(-6.46,-6),(6,6.46)]:
    frame('Rail enclosure wall',extr(ribbon(rails,a,b),-1.2,4.11))
for j,(a,b) in enumerate(pairwise(rails)):
    frame('Double tee flange',extr(ribbon([a,b],-6.36,6.36),4.51,4.65))
    for u in [.25,.75]:
        p,n=section((j+u)/53)
        beam('Precast stem',p-6.3*n,p+6.3*n,4.11,.40,.165,concrete)
# Open to the tracks below. Ground and mezzanine plates never replace the precast flanges.
# Register the north portal and hold the recessed walls inside the facade.
for j in range(3):
    for k in range(2):
        lower[j][k]=lower[j][k]&deck.buffer(-.36,join_style=2)&rect(7 if j else 0,-55,134,30)
cuts=sh.union_all(cores)
mezzHole=Polygon(low(2,(V([[175,224],[246,203],[284,198],[319,197],[357,199],[389,205],[375,215],[328,229],[286,236],[257,237],[213,230]])-[0,95])*[1.22,1.57]+[0,156]))
for j,y in enumerate([0,4.65,7.5]):
    for k,r in enumerate(lower[j]):
        plate=r-cuts
        if j<2:plate=plate-track
        if j==2 and k==0:plate=plate-mezzHole
        frame('Lower floor '+str(j),extr(plate,y-.24,y))
        edge=plate-plate.buffer(-.31,join_style=2)
        frame('Concrete edge beam',extr(edge,y-.67,y-.24),concrete)
# Cores are cut for lift doors on the lobby side.
for core in cores:
    w=core-core.buffer(-.32,join_style=2)
    a,b=list(core.exterior.coords)[2:4]
    gap=LineString([V(a)*.7+V(b)*.3,V(a)*.35+V(b)*.65]).buffer(.45)
    solid=extr(w-track,-1.2,4.65)+extr(w,4.65,25.62)
    for y in [0,4.65,7.5,12,16.6,21.2]:solid-=extr(gap,y,y+2.2)
    frame('Concrete core',solid)
Y=25.8
floors=[12,16.6,21.2,Y]
# 55 m entrance truss (between bearing axes), 30 m secondary truss
# supported at an intermediate panel point, 10 m cantilever at the tip.
left=V([61.,13.38])
right=left+unit(V([54.,-14.5]))*55
entry=V([left,[72.35,12.94],[83.47,10.75],[94.75,8.13],[105.57,3.78],right])
branch=entry[3]+unit(V([16.86,-28.35]))*30
inner=np.linspace(entry[3],branch,4)
nose=V([[4.1,-.5],[16.,5.53],[26.81,8.87],[37.94,11.51]])
nose[1]=nose[0]+unit(nose[1]-nose[0])*10
north=V([nose[0],[15.52,-9.18],[32.9,-19.8],[48.26,-21.33]])
west=V([north[-1],[59.42,-26.11],[69.92,-29.87],[79.77,-32.45],[89.82,-34.38],[100.2,-36.1]])
systems=[entry,inner,nose,north,west]
labels=['Entrance truss','Branch truss','North cantilever','North return','West truss']
lo,hi=10.62,25.10
seen=set()
for k,(xs,n) in enumerate(zip(systems,labels)):
    for p in xs:
        if tuple(p) in seen:continue
        seen.add(tuple(p));post(n+' vertical',p,lo,hi+.52,.42,web)
    for j,(a,b) in enumerate(pairwise(xs)):
        for h in (lo,hi):beam(n+' chord',a,b,h,.52,.46,web)
        rise=(hi-lo-.52)
        beam(n+' diagonal',a,b,lo+.52 if j%2 else hi-.46,.46,.4,web,(rise-.46)*(1 if j%2 else -1))
        for h in floors[:-1]:beam('Storey beam',a,b,h-.68,.45,.25)
def base(p,w=.64):
    pt=Point(p)
    if track.distance(pt)<w*.73:
        side=1 if (pt.distance(ribbon(rails,6,6.46))<pt.distance(ribbon(rails,-6.46,-6))) else -1
        t=curve.project(pt)/curve.length
        a,n=section(t)
        seat=a+n*side*6.23
        if np.linalg.norm(seat-p)>.02:beam('Transfer head',seat,p,4.65,.68,.8,concrete)
        return 4.65
    post('Concrete support',p,-1.2,4.65,w,concrete)
    return 4.65
for p in [left,right,branch,nose[1],nose[-1],north[2],north[-1]]:
    post('Transfer support',p,base(p),lo,.56)
cols=[(np.mean(t,axis=0)-[31,330])*.202 for t in plans[1]['columnFootprints']]
for p in [*cols,*p3(data['marks'])]:
    if min(np.linalg.norm(p-q) for q in seen)<1.4 or not deck.buffer(-.28).contains(Point(p)) or cuts.distance(Point(p))<.55:continue
    if any(poly.distance(Point(p))<.4 for poly in holes):continue
    seen.add(tuple(p))
    if np.linalg.norm(p-right)<2.1 or Point(p).distance(LineString(entry))<1.4 or Point(p).distance(LineString(inner))<1.4:continue
    post('Steel column',p,base(p),25.62,.48)
# Curved eye and three distinct voids. Steel at the opening receives cut floor members.
for i,y in enumerate(floors):
    eye=holes[min(i,2)]
    shape=deck-eye
    if i!=3:shape=shape-cuts
    h=y-(.18 if i==3 else .23)
    frame('Roof deck' if i==3 else 'Upper floor '+str(i),extr(shape,h,y))
    frame('Edge girder',extr(deck-deck.buffer(-.28,join_style=2),h-.55,h),steel)
    frame('Atrium girder',extr(eye.buffer(.32,join_style=2)-eye,h-.66,h),steel)
    for j,x in enumerate(np.linspace(3.2,129.1,40)):
        axis=LineString([(x,-55),(x,25)])
        for segment in sh.get_parts(axis&shape):
            if segment.length<.4:continue
            a,b=list(segment.coords)[::len(segment.coords)-1]
            if j%3==0:beam('Cross girder',a,b,h-.6,.60,.26)
            else:beam('Floor beam',a,b,h-.37,.37,.18)
    for z in [-34,-24,-15,-6,3,11]:
        for t in sh.get_parts(LineString([(0,z),(132,z)])&shape):
            if t.length>.6:beam('Longitudinal beam',t.coords[0],t.coords[-1],h-.46,.46,.24)
# Sloping skylight and clerestory around the lens, fall across the atrium.
def sky(m):return m.transform([[1,0,0,0],[0,1,-.095,-.8],[0,0,1,0]])
ring=eye.buffer(.22,join_style=2)-eye
frame('Skylight curb',extr(ring,Y,Y+.36),steel)
frame('Skylight ring',sky(extr(ring,29.23,29.6)),steel)
for p in list(eye.exterior.coords)[:-1]:
    post('Skylight post',p,Y+.36,29.23-.8-.095*p[1],.16)
for x in np.linspace(eye.bounds[0]+.8,eye.bounds[2]-.8,17):
    across=LineString([(x,-45),(x,20)]).buffer(.08)&eye
    frame('Skylight beam',sky(extr(across,29.26,29.6)),steel)
# A factory frame contains several cut fields. Hexagonal motifs pass through
# jambs, with one motif half-width per mullion subdivision.
cell={(c['k'],c['n']):c for c in data['cells']}
corners=V([[0,-1],[1,-.5],[1,.5],[0,1],[-1,.5],[-1,-.5]])
ring=V([p for a,b in pairs(corners) for p in [a,(a+b)/2]])
def motif(k,n,wall):
    # Use the street photograph only within its survey limits. Continue
    # the same families with a shifted phase on the unsurveyed elevations.
    col=k if wall==0 and -1<=k<=62 else (k+wall*22)%62
    rec=cell.get((col,n))
    if not rec:
        yield 'light' if n<0 or wall==2 else 'frit',corners
        return
    rays=rec['rays']
    for j,(mat,tone) in enumerate(rec['fields']):
        if not rays:yield mat,corners;continue
        a,b=rays[j],rays[(j+1)%len(rays)]
        yield mat,V([[0,0]]+[ring[l%12] for l in range(a,a+(b-a)%12+1) if l%2==0 or l%12 in [a,b]])
def arch(x,start,span,rise):
    return max(0,math.sin(math.pi*min(1,max(0,(x-start)/span))))**.68*rise
def sill(p):
    x,z=p
    return 7.5+max(0,(15-x)*.15,arch(x,85,42.8,2.85) if z>-10 else arch(x,55,43,2.95))
def crown(p):return Y+.34+max(0,(36-p[0])*.045,(p[0]-83)*.089)
# The supplier specifies a 60/40 metal-to-glass mix. Distribute additional
# glazing only in unsurveyed rear fields, weighting the reading levels.
def module(a,b,side,index,k,y,h,level):
    w=np.linalg.norm(b-a);u=unit(b-a);n=perp(u)*(1 if side==0 else -1)
    matrix=[[u[0],0,n[0],a[0]],[0,1,0,0],[u[1],0,n[1],a[1]]]
    zone=side==0 and k in [14,16,18] and level in [1,2]
    col=(k-12)//2
    address=f'{side}-{index}-{level}'
    g=f'Cassette {col} / {level}' if zone else identity([n[0],0,n[1]],address)
    title='Factory curtain-wall cassette'
    def local(name,p,d,D,c=steel,group=g,layer='support'):
        m=extr(p,d,D).transform([[1,0,0,0],[0,0,1,0],[0,1,0,0]])
        skin(name,m.transform(matrix),c,group,layer,title)
    boundary=Polygon([(0,y[0]),(w,y[1]),(w,h[1]),(0,h[0])])
    # Keep the inside leg of each jamb clear of the intersecting end wall.
    atStart=index==0
    atEnd=index==len(paths[side])-2
    if atStart or atEnd:
        trim=.34 if atStart and side!=2 else .20
        x0,x1=(trim,w) if atStart else (0,w-trim)
        cut=boundary&rect(x0,0,x1,34)
        local('Corner aluminum closure',boundary-cut,-.055,0,silver,g,'finish')
        ret=rect(x0-.02 if atStart else x1-.04,0,x0+.04 if atStart else x1+.02,34)
        local('Corner return clip',ret&boundary,-.089,-.055,steel,g,'support')
        boundary=cut
    aperture=boundary.buffer(-.058,join_style=2)
    fields=[]
    for row in range(-4,8):
        v=1+row*1.5
        if 21.2-(v+1)*4.6/3>max(h) or 21.2-(v-1)*4.6/3<min(y):continue
        for center in ([k,k+2] if row%2==0 else [k+1]):
            for mat,shape in motif(center,v,side):
                pts=shape*[w/2,-4.6/3]+[(center-k)*w/2,21.2-v*4.6/3]
                clipped=Polygon(pts)&aperture
                for cut in sh.get_parts(clipped.buffer(-.009,join_style=2)):
                    if cut.area>.002:fields.append((mat,cut))
    # One integral receiver lattice leaves a rebate underneath every infill.
    inset=boundary.buffer(-.014,join_style=2)
    lattice=inset-sh.union_all([p.buffer(-.011,join_style=2) for m,p in fields])
    local('Aluminum infill receiver',lattice,-.089,-.0503,silver)
    local('Split aluminum perimeter frame',inset-inset.buffer(-.038,join_style=2),-.17,-.089,steel)
    # The common plane at the back of each receiver carries both IGUs and metal.
    for i,(m,p) in enumerate(fields):
        if side==1 and m=='light' and (index*7+level*3+i*11)%39 < (4,9,11,2)[level]:
            m='frit' if (i+index)%3 else 'clear'
        tag={'light':'Metal infill','clear':'Vision IGU','frit':'Fritted IGU'}[m]
        sub=f'{g} · {tag} {i+1}' if zone else g
        if m=='light':
            local('Iridescent aluminum outer skin',p,-.0015,0,'#e4e5de',sub,'finish')
            local('Opaque insulated panel core',p,-.0495,-.0015,'#cba977',sub,'panel')
            local('Opaque unit inner liner',p,-.0503,-.0495,'#a2adb0',sub,'backing')
        else:
            local(('Vision' if m=='clear' else 'Fritted')+' Solarban 72 outer lite',p,-.0103,-.0043,'#50778a' if m=='clear' else '#a1bac1',sub,'finish')
            local('Starphire center lite',p,-.0303,-.0243,'#b4ced4',sub,'panel')
            local('Solarban 60 room-side lite',p,-.0503,-.0443,'#89a5b0',sub,'backing')
            spacer=p-p.buffer(-.009,join_style=2)
            for d in [-.0443,-.0243]:local('IGU peripheral spacer',spacer,d,d+.014,steel,sub,'joint')
    # Bearing at the lower floor except the first course, hung from L2.
    anchor=floors[max(0,level-1)]
    offset=.17 if level else .39
    for j,x in enumerate([offset+(.58 if atStart else 0),w-offset-(.45 if atEnd else 0)]):
        support=('Suspension ' if zone else 'aux/')+g
        v=anchor+(.035 if level else -.035)
        local('Suspension cheek',rect(x-.042,v-.032,x+.042,v+.032),-.254,-.17,'#956e4b',support,'fixing')
        # Horizontal shelf beneath the cheek, integral with the vertical seat.
        bearing=rect(-.318,v-.08,-.254,v+.04)|rect(-.254,v-.056,-.18,v-.032)
        seat=extr(bearing,x-.05,x+.05).transform([[0,1,0,0],[0,0,1,0],[1,0,0,0]])
        skin('Adjustable hanger seat',seat.transform(matrix),steel,support,'support',title)
        local('Slab edge angle',rect(x-.074,anchor-.162,x+.074,anchor+.08),-.372,-.318,silver,support)
        for dx in [-.052,.052]:
            local('Slab edge anchor',rect(x+dx-.01,anchor-.12,x+dx+.01,anchor-.096),-.55,-.306,steel,support,'fixing')
    # Teaching detail. Each open-ended guide captures a vertical T in plan.
    # The blade projects past both ends, with no horizontal bearing ledge.
    if level==3:
        local('Roof restraint rail',rect(boundary.bounds[0]+.014,Y-.155,boundary.bounds[2]-.014,Y-.055),-.194,-.17,steel,support)
    for x in [.52+(.58 if atStart else 0),w-.52-(.45 if atEnd else 0)]:
        v=floors[level]-.105 if level else y[0]+(y[1]-y[0])*x/w+.105
        def vertical(name,section,bottom,top,color,layer='support'):
            skin(name,extr(section,bottom,top).translate([x,0,0]).transform(matrix),color,support,layer,title)
        webEnd=-.194 if level==3 else -.17
        blade=rect(-.068,-.254,.068,-.23)|rect(-.026,-.23,.026,webEnd)
        vertical('Sliding wind tongue',blade,v-.09,v+.09,'#ac7040','fixing')
        back=-.375 if level else -.32
        channel=rect(-.088,back,.088,-.207)-rect(-.071,-.254,.071,-.23)-rect(-.035,-.24,.035,-.19)
        vertical('Lateral restraint guide',channel,v-.057,v+.057,web)
        if level:
            for dx in [-.058,.058]:
                local('Guide anchor',rect(x+dx-.012,v-.012,x+dx+.012,v+.012),-.49,-.288,silver,support,'fixing')
        else:
            # The lowest course hangs below L2. Return its wind reactions
            # to the perimeter steel, clear of the recessed lobby.
            vertical('Suspended wind post',rect(-.06,-.46,.06,-.32)-rect(-.05,-.45,.05,-.33),v-.07,11.77,silver)
def curtain():
    for side,path in enumerate(paths):
        start=next(i for i,r in enumerate(runs[0]) if abs(r-sides[0].length*.105)<.005) if side==0 else 0
        for i,(a,b) in enumerate(pairwise(path)):
            limits=[[sill(a),sill(b)],[12]*2,[16.6]*2,[21.2]*2,[crown(a),crown(b)]]
            for j,(y,h) in enumerate(pairwise(limits)):
                module(a,b,side,i,2*(i-start),y,h,j)
            # Metal parapet return to a continuous roof upstand.
            u=unit(b-a);n=perp(u)*(1 if side==0 else -1)
            w=np.linalg.norm(b-a)
            o=a-.252*n
            skin('Parapet backing',line(o,b-.252*n,.075,.25,Y),silver,'aux/cap','support')
            skin('Parapet coping',line(a-.19*n,b-.19*n,.38,.045,crown(a),crown(b)-crown(a)),silver,'aux/cap','support')
            for j,p in enumerate([a+.23*u,b-.23*u]):
                x,z=p-.31*n
                ht=crown(p)
                skin('Parapet upstand',box(x-.052,x+.052,Y,ht+.025,z-.052,z+.052),steel,'aux/cap','support')
# The atrium stairs rise along the two sides of the eye. Their plan offsets
# track the local lip of each level rather than a repeated rectangular shaft.
def stairs():
    for i,(loY,hiY) in enumerate(pairwise([7.5,12.,16.6,21.2])):
        x0=53 if i!=1 else 74
        x1=74 if i!=1 else 53
        eye0=holes[max(0,i-1)];eye1=holes[i]
        def point(t):
            x=x0+(x1-x0)*t
            limits=[(e&LineString([(x,-20),(x,10)])).bounds[3] for e in [eye0,eye1]]
            return V([x,limits[0]*(1-t)+limits[1]*t-1.04])
        def level(t):return loY+max(0,min(1,t*1.18-.09))*(hiY-loY)
        for j in range(34):
            a,b=point(j/34),point((j+1)/34)
            y,h=level(j/34),level((j+1)/34)
            # Vertical end cuts share the same x plane at consecutive risers.
            def flight(n,w,z,start,depth,delta,c):
                m=box(0,1,0,depth,-w/2,w/2).transform([[b[0]-a[0],0,0,a[0]],[delta,1,0,start],[b[1]-a[1],0,1,z+a[1]]])
                frame(n,m,c)
            flight('Landing bridge' if j in [0,33] else 'Atrium stair tread',3.2 if j in [0,33] else 2.,0,y-.12,h-y+.12,0,concrete)
            for sign in [-1,1]:
                flight('Stair stringer',.15,.89*sign,y-.38,.27,h-y,steel)
    # Light well enclosure and glazed roof divided at the roof beams.
    skin('Roof membrane',extr(deck-eye,Y,Y+.098),silver,'aux/roof','backing','Roof membrane')
    for i,(a,b) in enumerate(pairs(list(eye.exterior.coords)[:-1])):
        a,b=V(a),V(b);n=perp(unit(b-a))
        if eye.contains(Point((a+b)/2+n*.01)):n=-n
        a+=n*.065;b+=n*.065
        skin('Clerestory glass',line(a,b,.044,3.6,Y+.36)^sky(box(-1,140,24,29.23,-50,25)),glass,identity([n[0],0,n[1]],'light'+str(i)),'panel','Clerestory glazing')
    stops=[eye.bounds[0],*np.linspace(eye.bounds[0]+.8,eye.bounds[2]-.8,17),eye.bounds[2]]
    for i,(x,X) in enumerate(pairwise(stops)):
        skyunit=eye&rect(x,-45,X,20)
        skin('Atrium roof glass',sky(extr(skyunit,29.6,29.65)),glass,identity([0,1,.095],'sky'+str(i)),'panel','Sloping skylight')
def basewall():
    for j,rs in enumerate(lower[:2]):
        for k,r in enumerate(rs):
            wall=r.buffer(-.07,join_style=2).exterior
            for i,t in enumerate(sh.get_parts(wall-track.buffer(.01) if j==0 else wall)):
                for l,(a,b) in enumerate(pairwise(t.coords)):
                    a,b=V(a),V(b);u=unit(b-a);n=perp(u)
                    if r.buffer(-.07).contains(Point((a+b)/2+n*.02)):n=-n
                    pts=np.linspace(a,b,math.ceil(np.linalg.norm(a-b)/1.65)+1)
                    y,h=(0,4.65) if not j else (4.65,7.5)
                    for idx,(v,w) in enumerate(pairwise(pts)):
                        if np.linalg.norm(w-v)<.12:continue
                        g=identity([n[0],0,n[1]],'base-%d-%d-%d-%d-%d'%(j,k,i,l,idx))
                        skin('Lobby glass',line(v+.024*u,w-.024*u,.035,h-y,y),glass,g,'panel','Recessed lobby glazing')
                        for p in [v,w]:
                            skin('Lobby mullion',line(p-.024*u,p+.024*u,.11,h-y,y),steel,g,'support','Recessed lobby glazing')
def chinook():
    # A curved band on each entrance. Batten density is reduced at building scale.
    for side,(start,length) in enumerate([(85,42.8),(55,43)]):
        path=LineString(paths[side])
        sign=1 if side==0 else -1
        def loc(t,d):
            x=start+length*(.035+.93*t)
            p=V((path&LineString([(x,-51),(x,32)])).coords[0])
            v=V([-.44*sign,-sign])
            depth=7.3
            return p+v*(.20+d*depth),sill(p)-.15+(.24-.83*math.sin(t*math.pi))*d*d+.32*math.sin(t*math.pi)*math.sin(d*math.pi)
        for j in range(25):
            for l in range(3):
                g=identity([0,-1,0],f'arch-{side}-{j}-{l}')
                def strip(name,t,T,d,w,h,rise,color,role):
                    a,y=loc(t,d);b,Y=loc(T,d)
                    skin(name,line(a,b,w,h,y+rise,Y-y),color,g,role,'Cedar soffit panel')
                for b in range(9):
                    d=(l+(b+.5)/9)/3
                    strip('Western red cedar batten',j/25,(j+1)/25,d,.183,.045,0,'#bb8251' if b%3 else '#aa7242','panel')
                # Shift the first two backing ribs clear of the truss bearing.
                offsets=(.16,.61) if (side,j,l)==(0,17,0) else (.43,.84) if (side,j,l)==(0,18,0) else (.16,.84)
                for t in [(j+f)/25 for f in offsets]:
                    a,y=loc(t,l/3);b,Y=loc(t,(l+1)/3)
                    skin('CNC backing rib',line(a,b,.10,.155,y+.025,Y-y),'#a87955',g,'support','Cedar soffit panel')
                    (x,z),v=loc(t,(l+.5)/3)
                    skin('Soffit hanger',box(x-.026,x+.026,v+.09,11.82,z-.026,z+.026),steel,'aux/'+g,'fixing','Soffit hanger')
if __name__=="__main__":
    stairs();basewall();chinook();curtain()
    def rank(row):
        n,m,c,g,l,t=row
        if n.startswith('Lobby'):return 11
        if n=='Parapet upstand':return 10
        if g:return {'fixing':5,'support':6,'joint':7,'finish':8}.get(l,9)
        if n in ['Rail enclosure wall','Precast stem','Double tee flange']:return -5
        if n=='Concrete core':return -4
        if n.endswith('vertical') or n in ['Steel column','Concrete support','Transfer support','Skylight post']:return -3
        if n.endswith('chord'):return -2.5
        if n.endswith('diagonal'):return -2
        if 'floor' in n or n=='Roof deck':return -1
        return 0
    fit('calgary-library_building',lambda g:g.startswith(('Cassette ','Suspension ')),rank,materialize=True)
