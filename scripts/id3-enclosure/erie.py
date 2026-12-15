"""Erie. Metres, Y up. Elevation stations refer to the archived architect sheets.
Gravity contact at stacked joints and independent lateral restraints are hypotheses.
The architectural sheets do not specify the structural member or connection schedule.
"""
from alexander import box,extr,Polygon,rect,line,frame,skin,fit,identity
from numpy import linspace
W,D=38.10,13.61
A,B=8.17,28.50
L,G,R,H=3.0734,6.2992,14.04,14.3764
C,S,T,F='#bcb9ae','#697882','#96a2a3','#364248'
paint=dict(r='#ac7465',s='#dcba86',w='#dedad0',g='#92969b')
axes=[.44,A,18.35,B,W-.44]
def steel(n,*b):frame(n,box(*b),S)
def beam(n,x,z,X,Z,top,h=.38,w=.21):
    def flange(y,t,width):return line([x,z],[X,Z],width,t,y)
    frame(n,flange(top-.018,.018,w)+flange(top-h,.018,w)+flange(top-h+.018,h-.036,.014),S)
for x in axes:
    for z in [3.85 if x==axes[0] else 2.94 if x==axes[-1] else .46,D-.46]:
        top=R-.12-.32-.87 if x in (A,B) else G-.14 if x==18.35 else (9.779 if x<A else 10.0838)-.14
        frame('Column footing',box(x-.55,x+.55,-1.45,-1.1,z-.55,z+.55)+box(x-.22,x+.22,-1.1,-.18,z-.22,z+.22),C)
        steel('Column',x-.13,x+.13,-.18,top,z-.13,z+.13)
ground=Polygon([(0,3.55),(2.9,3.55),(2.9,0),(W,0),(W,D),(0,D)])
frame('Entrance slab',extr(ground,-.18,0),C)
second=Polygon([(0,6.07),(2.48,6.07),(2.48,0),(W,0),(W,D),(0,D)])
for y,p,holes in [(L,second,[(2.48,3.04,7.42,5.7),(30.4,2.6,36.93,5.75)]),
                   (G,rect(0,0,W,D),[(2.95,.65,4.88,2.74),(31.65,3.05,37.2,5.24)])]:
    for x,z,X,Z in holes:p-=rect(x,z,X,Z)
    frame('Floor around stair openings',extr(p,y-.14,y),C)
    for z in [.46,D-.46]:
        beam('Edge girder',2.48 if z<1 and y==L else 0,z,W,z,y-.14,.52)
    for a,b in zip(axes,axes[1:]):
        for x in linspace(a,b,5)[:-1]:
            if any(i-.12<x<j+.12 for i,_,j,_ in holes):continue
            beam('Floor beam',x,6.07 if x<2.48 and y==L else .46,x,D-.46,y-.14)
    beam('Floor beam',W-.44,.46,W-.44,D-.46,y-.14)
    for x,z,X,Z in holes:
        for u in (x-.10,X+.10):beam('Opening trimmer',u,.46,u,D-.46,y-.14,.35,.2)
        for v in (z-.09,Z+.09):beam('Opening header',x-.10,v,X+.10,v,y-.14,.30,.18)
for z in [.46,D-.46]:beam('Deep gym girder',A-.15,z,B+.15,z,R-.44,.87,.32)
for x in linspace(A,B,9):beam('Gym roof beam',x,.32,x,D-.32,R-.12,.32)
for i,(p,h) in enumerate([(rect(0,0,A,D)-rect(0,0,2.51,2.88),9.779),(rect(A,0,B,D),R),
                         (rect(B,0,W,D)-rect(37.05,0,W,2.53),10.0838)]):
    frame('Gym roof deck' if i==1 else 'Low roof deck',extr(p,h-(.12 if i==1 else .14),h),C)
    skin('Roof membrane',extr(p,h,h+.055),F,identity([0,1,0],'roof'+str(i)),'finish','Roof membrane')
    if i==1:continue
    for x in ([.44,A] if not i else [B,W-.44]):
        beam('Low roof girder',x,2.88 if x<A else 2.53 if x>B else 0,x,D,h-.14,.49)
    for z in linspace(.46,D-.46,7):
        beam('Low roof beam',2.51 if not i and z<2.88 else .44 if not i else B,z,A if not i else 37.05 if z<2.53 else W-.44,z,h-.14)
# Court dividers stand on the lower roofs.
for x,h in [(A,9.779),(B,10.0838)]:
    for z in [.46,D-.46]:
        steel('Gym end post',x-.095,x+.095,R-1.31,R-.12,z-.095,z+.095)
    for j,(z,Z) in enumerate(zip(linspace(0,D,10),linspace(0,D,10)[1:])):
        skin('Gym end lining',box(x-.07,x+.07,h,R,z,Z),T,identity([1 if x==B else -1,0,0],f'end{x}-{j}'),'panel','Gym end lining')
for x in [.25,W-.25]:
    for z in [3.32,D-.25]:
        steel("Parapet post",x-.075,x+.075,9.30,H-.10,z-.075,z+.075)
# The common levels of the street units are scaled separately from floor levels.
street=[
 [(72,197,'w'),(197,373,'g'),(373,548,'r'),(548,696,'g')],
 [(72,213,'r'),(213,314,'v'),(314,430,'w'),(430,532,'v'),(532,696,'s')],
 [(72,85,'g'),(85,197,'v'),(197,330,'s'),(330,415,'v'),(415,548,'g'),(548,683,'v'),(683,696,'r')],
 [(72,213,'w'),(213,314,'v'),(314,430,'r'),(430,532,'v'),(532,696,'w')],
 [(72,197,'s'),(197,373,'g'),(373,548,'s'),(548,696,'g')]]
front=[[(561,713,'g')],[(561,602,'s'),(602,699,'v'),(699,713,'r')],[(538,713,'g')],
       [(538,581,'w'),(581,650,'m'),(650,713,'s')],[(538,713,'r')]]
back=[[(65,196,'r')],[(65,97,'s'),(97,143,'v'),(143,230,'w')],[(65,230,'r')],[(65,230,'p')],[(65,230,'s')]]
levels=[0,1.24,6.58,9.84,12.69,H]
def facade(side,rows,a,b,length,matrix):
    normal=[row[2] for row in matrix]
    def pos(u):return length*(u-a)/(b-a)
    def solid(*args):return box(*args).transform(matrix)
    def part(n,x,X,y,Y,d,e,c,layer='support',unit=None):
        skin(n,solid(x,X,y,Y,d,e),c,unit or key,layer,title)
    start,end=pos(rows[0][0][0]),pos(rows[0][-1][1])
    frame('Continuous wall footing',solid(start,end,-1.45,-1.18,-.45,.14),C)
    frame('Foundation wall',solid(start,end,-1.18,0,-.29,0),C)
    previous=[(start,end)]
    for j,row in enumerate(rows):
        low,high=levels[j:j+2]
        below=previous
        previous=[]
        # Keep the two-storey frame intact across the classroom floor.
        cuts=[low,3.34,high] if j==1 else [low,high]
        for t in cuts[1:]:
            t+=.11 if j==2 else .10 if j==3 else 0
            frame('Facade restraint rail',solid(max(.38,pos(row[0][0])),min(length-.38,pos(row[-1][1])),t-.24,t-.10,-.73,-.42),S)
        for i,(u,v,k) in enumerate(row):
            x,X=pos(u)+.01,pos(v)-.01
            zone=side==0 and (j==1 and i<=2 or j==2 and i in [2,3])
            tag=f'{side}-{j}-{i}'
            def group(label):return 'Study '+label if zone else identity(normal,tag+'-'+label)
            title='Recessed window' if k=='v' else 'Court screen' if k=='m' else 'Polished architectural precast'
            if i:
                key=group('vertical joint')
                part('Recessed joint face',x-.02,x,low+.01,high-.01,-.188,-.17,F,'joint',group('Joint '+tag))
            if k in ('v','m'):
                key=group(('Lower' if j==1 else 'Gym')+' window')
                y,Y=low+.01,high-.01
                for h in [y,Y-.085]+([3.34-.0425] if j==1 else []):
                    part('Window transom',x,X,h,h+.085,-.29,-.16,F)
                pattern={101:[0,14,49,66,79,101],102:[0,14,39,52,90,102],112:[0,28,40,78,100,112],
                         85:[0,35,49,85],135:[0,22,35,73,99,110,135]}.get(v-u)
                grid=[x+.04+(X-x-.08)*p/(v-u) for p in pattern] if pattern else linspace(x+.04,X-.04,5)
                for z in grid:part('Window mullion',z-.04,z+.04,y+.085,Y-.085,-.29,-.16,F)
                for z in [x+.125,X-.125]:
                    h=Y-(.064 if j in (2,3) else .16)
                    u=x+.04 if z<X-.13 else X-.04
                    part("Frame fixing clip",u-.036,u+.036,h-.035,h+.035,-.42,-.29,T,"fixing","Mount/"+key)
                    part('Sill bearing pad',z-.06,z+.06,low-.01,y,-.285,-.17,T,'fixing','Mount/'+key)
                for l,(q,Q) in enumerate(zip(grid,grid[1:])):
                    if k=='m':
                        for z in linspace(q+.048,Q-.048,18):part('Court screen wire',z-.004,z+.004,y+.085,Y-.085,-.21,-.202,F,'panel')
                        for h in linspace(y+.12,Y-.12,22):part('Court cross wire',q+.04,Q-.04,h-.004,h+.004,-.218,-.21,F,'panel')
                        continue
                    for o,(h,t) in enumerate(zip(cuts,cuts[1:])):
                        m=h+(.095 if not o else .0425);M=t-(.095 if t==high else .0425)
                        unit=key+' / lite '+str(l+1+o*(len(grid)-1)) if zone else key
                        for d in [-.204,-.181]:part('Glass lite',q+.04,Q-.04,m,M,d,d+.007,'#7b9ba6','panel',unit)
                        for z in [q+.04,Q-.094]:part('Edge spacer',z,z+.014,m,M,-.197,-.181,F,'joint',unit)
                        for h in [m,M-.014]:part('Edge spacer',q+.054,Q-.054,h,h+.014,-.197,-.181,F,'joint',unit)
                continue
            for o,(lo,hi) in enumerate(zip(cuts,cuts[1:])):
                key=group(f'{j}.{i}.{o} panel')
                y,Y=lo+.01,hi-.01
                concrete=box(x,X,y,Y,-.29,0)
                if k=='p':
                    for c in range(15):
                        for r in range(5):
                            z=x+.55+c*.82+.22*(r%2);h=y+.36+r*.53
                            concrete-=box(z-.07,z+.07,h-.07,h+.07,-.31,.01)
                skin('Polished architectural concrete panel',concrete.transform(matrix),paint.get(k,paint['g']),key,'panel',title)
                intervals=[(max(x,q),min(X,Q)) for q,Q in (below if not o else [(x,X)]) if min(X,Q)-max(x,q)>.32]
                assert intervals,(side,j,i)
                pads=[intervals[0][0]+.14,intervals[-1][1]-.14]
                assert pads[1]-pads[0]>.20
                for z in pads:
                    part('Panel bearing pad',z-.094,z+.094,max(0,lo-.01),y,-.265,-.065,F,'fixing','Mount/'+key)
                tie=hi+(.09 if j in (2,3) else 0)
                edge=.86 if side else .48
                for z in [max(edge,x+min(.76,(X-x)*.18)),min(length-edge,X-min(.76,(X-x)*.18))]:
                    part('Panel restraint plate',z-.08,z+.08,tie-.249,min(Y,tie-.091),-.31,-.29,T,'fixing','Mount/'+key)
                    part('Lateral tie',z-.05,z+.05,tie-.20,tie-.14,-.42,-.31,S,'support','Mount/'+key)
                part('Recessed joint face',x,X,max(0,lo-.01),y,-.045,-.025,F,'joint',group(f'Bed joint {tag}-{o}'))
            previous.append((x,X))
facade(0,street,72,696,W+.14,[[-1,0,0,W+.07],[0,1,0,0],[0,0,1,D+.36]])
facade(1,front,538,713,D+.36,[[0,0,-1,-.36],[0,1,0,0],[-1,0,0,D+.36]])
facade(2,back,65,230,D+.36,[[0,0,1,W+.36],[0,1,0,0],[1,0,0,0]])
# Set-back entrance and interface to the existing school.
for i,(x,X,z,Z,y,Y) in enumerate([(2.9,W,-.14,0,0,G),(0,W,-.14,0,G,H),(0,2.9,3.55,3.68,0,6.07),(2.77,2.9,0,3.55,0,6.07),(0,2.9,0,3.55,6.07,G)]):
    if i==4:
        frame('Entrance soffit',box(x,X,y,Y,z,Z),C)
        continue
    n=round(max(X-x,Z-z)/1.6)
    for m in range(n):
        b,c=linspace(x,X,n+1)[m:m+2] if i!=3 else [x,X]
        d,e=linspace(z,Z,n+1)[m:m+2] if i==3 else [z,Z]
        key=identity([-1,0,0] if i==3 else [0,0,-1],f'return{i}-{m}')
        if i<2:
            skin('School interface',box(b,c,y,Y,d,e),T,key,'panel','School interface')
        else:
            for h in (0,2.6,6):skin('Entry rail',box(b,c,h,h+.07,d,e),F,key,'support','Entry')
            for h,t in [(.07,2.6),(2.67,6)]:
                skin('Entry jamb',box(b,c if i==3 else b+.06,h,t,d,d+.06 if i==3 else e),F,key,'support','Entry')
                skin('Entry glazing',box(b+.036 if i==3 else b+.06,c-.036 if i==3 else c,h,t,d+.06 if i==3 else d+.036,e if i==3 else e-.036),'#77959b',key,'panel','Entry')
def rank(row):
    n,_,_,g,layer,_=row
    if not g:return 1 if n=='Facade restraint rail' else 0
    return 2 if layer=='panel' else 3
fit('erie',lambda g:g.startswith(('Study ','Mount/Study ')),rank,materialize=True)
