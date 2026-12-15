"""Artists' Ateliers. Metres, Y up. Front seen from +Z. See ateliers.md."""
from alexander import box,extr,frame,skin,identity,works,fit,profile,rect,sh,M,line,C,steel
from pathlib import Path
import json,sys,math
import numpy as np

A=sys.argv[1]=='a1'
ID='A1' if A else 'D4'
key='artists-ateliers_'+ID.lower()
W,D=(30.6,12.2) if A else (26.6,11.62)
L=[0,4.2,8.4,12.6,18.6]
dark='#485158'
silver='#c4cfd4' if A else '#303539'
trim='#acb5ba' if A else '#41474c'
# Outside view from each side, in metres from the left jamb datum.
# Reversed plan x-axis puts the stairs on the right of the rear elevation.
faces=[
 [(10.8,18,0),(0,5.4,1),(19.8,27,1),(7.2,12.6,2),(7.2,12.6,3),(25.2,W,3)],
 [(7.2,14.4,1),(0,3.6,2),(16.2,23.4,2),(5.4,10.8,3),(25.2,W,3)],
 [(1.6,7,0),(7,D,2),(0,3.4,3)],
 [(3.4,7,0),(8.8,D,1),(0,5.2,3)]
] if A else [
 [(10.6,16,0),(0,5.2,1),(17.8,23.2,1),(7,12.4,2),(7,12.4,3),(21.4,W,3)],
 [(7,12.4,1),(0,3.4,2),(14.2,19.6,2),(5.2,10.6,3),(21.4,W,3)],
 [(1.31,4.91,0),(6.71,D,2),(0,3.11,3)],
 [(3.11,6.71,0),(8.51,D,1),(0,4.91,3)]
]
# Scaled from the two first-floor plans, including the service side of the core.
x=(W-9.1)/2
z=2.18 if A else 2.14
Z=z+5.47
stair=rect(x+.2,z+.2,x+2.68,Z-.2)
lift=rect(x+5.12,Z-2.22,x+7.03,Z-.2)
well=rect(x+3.02,z+.2,x+8.9,Z-.2)
def block(n,a,b,y,Y,c,d):frame(n,box(a,b,y,Y,c,d))
def structure():
    floor=rect(.26,.26,W-.26,D-.26)
    for i,h in enumerate(L):
        frame('Studio slab',extr(floor-(well if i==4 else (stair|lift) if i else sh.Polygon()),h-.26,h))
    for k,(y,Y) in enumerate(zip(L,L[1:])):
        for i,u in enumerate(([2.7,11.1,19.5,27.9] if A else [2.5,9.7,16.9,24.1])):
            for b in ([2.3 if not A else 2.35,D-2.35] if i in (0,3) else [D-2.35]):
                block('Studio column',u-.30,u+.30,y,Y-.26,b-.125,b+.125)
        ring=rect(x,z,x+9.1,Z)-rect(x+.2,z+.2,x+8.9,Z-.2)
        opening=rect(x+3.42,z-.01,x+4.52,Z+.01)
        frame('Concrete core',extr(ring-opening,y,Y-.26)+extr(ring&opening,y+2.25,Y-.26))
        # Stairwell, lift and service bay with lobby entrances.
        end=Y-.26
        for a,b,c,d in [(2.68,2.88,z+.2,Z-.2),(4.92,5.12,z+.2,Z-.2),(7.03,7.23,Z-2.42,Z-.2),(5.12,7.03,Z-2.42,Z-2.22)]:
            wall=rect(x+a,c,x+b,d)
            doors=rect(x+2,Z-1.35,x+5.3,Z-.32)|rect(x+4.8,z+.73,x+5.25,z+1.72)
            top=15.555 if k==3 and a>4 else end
            frame('Core return',extr(wall-doors,y,top)+extr(wall&doors,y+2.15,top))
        if k==3:continue
        h=y+2.1
        block('Half landing',x+.2,x+2.68,h-.18,h,z+.2,z+1.3)
        block('Arrival landing',x+.2,x+2.68,y-.18,y,Z-1.35,Z-.2) if k else None
        if k==2:block('Arrival landing',x+.2,x+2.68,Y-.18,Y,Z-1.35,Z-.2)
        for j in range(2):
            a=x+(.2 if j else 1.49)
            flight('Internal stair',z+1.3,Z-1.35,y+2.1*j,a,a+1.19,j==0,True)
    frame('Plant deck',extr(well,15.555,15.815))
    frame('Plant upstand',extr(well.buffer(.16,join_style=2)-well,15.815,19))
    frame('Parapet',extr(floor-rect(.41,.41,W-.41,D-.41),18.6,19))
    # Raised access floor and perimeter edge at the studio openings.
    for i,h in enumerate(L[:-1]):
        area=rect(.26,.26,W-.26,D-.26)-rect(x,z,x+9.1,Z)
        for p in works:
            if p[0]=='Studio column' and abs(p[1].bounding_box()[1]-h)<1e-6:
                a,_,b,c,_,d=p[1].bounding_box()
                area=area-rect(a,b,c,d)
        skin('Raised access floor zone',extr(area,h,h+.14),'#aaaeb1',identity([0,1,0],f'deck{i}'),'backing','Raised floor')
    skin('Roof build-up',extr(rect(.41,.41,W-.41,D-.41)-well.buffer(.16,join_style=2),18.6,18.73),'#909699',identity([0,1,0],'roof'),'panel','Roof')
def flight(name,a,b,h,z0,z1,reverse=False,internal=False):
    span=b-a
    loop=[(0,h-.16)]
    for i in range(12):
        for j in [i,i+1]:loop.append((span*j/12,h+.175*(i+1)))
    loop.append((span,h+1.94))
    p=profile(loop,z1-z0)
    if reverse:p=p.mirror((1,0,0)).translate((span,0,0))
    p=p.translate((a,0,z0))
    frame(name,p.transform([[0,0,1,0],[0,1,0,0],[1,0,0,0]]) if internal else p)

def outside():
    a,b,e,t=(3.6,12.6,25.2,2.7) if A else (1.8,10.6,21.4,1.9)
    m=(a+b)/2
    flight('Exterior stair',a,m-.75,0,-t,-.26)
    flight('Exterior stair',m+.75,b,2.1,-t,-.26)
    block('External half landing',m-.75,m+.75,1.94,2.1,-t,-.26)
    block('Entrance gallery',b,e,4.04,4.2,-t,-.26)
    for i,u in enumerate([m,b+.1,e-.1]):
        block('Gallery cross wall',u-.1,u+.1,0,1.94 if not i else 4.04,-t,-.26)
    def ht(u):
        return 2.1*min(1,(u-a)/(m-.75-a))+2.1*max(0,min(1,(u-m-.75)/(b-m-.75)))
    # Independent stair foundation and the threshold across the cavity.
    block('Gallery base',a,e,-.26,0,-t,-.26)
    block('Door threshold',W-(14.4 if A else 12.4)+.91,W-(14.4 if A else 12.4)+2.68,4.164,4.2,-.26,.26)
    # Recessed door on the gallery elevation. Sloping screen head follows each flight.
    door=b+1.1
    for i,(l,r) in enumerate([(a,m-.75),(m-.75,m+.75),(m+.75,b),(b,door),(door,door+1.25),(door+1.25,e)]):
        H=ht(l);J=ht(r)
        tag=identity([0,0,-1],f'guard{i}')
        skin('Gallery handrail',line([l,-t],[r,-t],.045,.045,H+1.08,J-H),dark,tag,'support','Gallery guard')
        if i==4:
            skin('Gallery service door',box(l,r,0,2.35,-t+.045,-t+.1),dark,tag,'panel','Gallery guard')
        if i>=3:
            skin('Gallery block infill',box(l,r,2.35 if i==4 else 0,4.04,-t+.1,-t+.22),'#999a98',tag,'backing','Gallery guard')
        count=math.ceil((r-l)/.9)
        for j in range(count):
            u=l+(r-l)*j/count;v=l+(r-l)*(j+1)/count
            y=2.35 if i==4 else 0
            h=ht(u)+1.08;Y=ht(v)+1.08
            group=identity([0,0,-1],f'grating{i}-{j}')
            # Separate vertical flats and inclined cross bars, 30 x 20 mm nominal grid.
            for k in range(math.ceil((v-u)/.03)):
                X=u+k*.03
                skin('Grating upright',box(X,X+.003,y,ht(X)+1.08,-t-.025,-t),trim,group,'panel','Stair grating')
            for k in range(int((Y-y)/.02)):
                top=y+.02*(k+1)
                start=u if top<=h else u+(v-u)*(top-h)/(Y-h)
                if v-start<.001:continue
                blade=profile([(0,0),(.018,.006),(.018,.008),(0,.002)],v-start)
                blade=blade.transform([[0,0,1,start],[0,1,0,top-.009],[1,0,0,-t-.043]])
                skin('Inclined grating blade',blade,trim,group,'joint','Stair grating')
    for i,u in enumerate([a,m-.75,m+.75,b,e]):
        skin('Guard end post',box(u-.018,u+.018,ht(u),ht(u)+1.08,-t,-t+.04),dark,identity([0,0,-1],f'post{i}'),'support','Guard')
    for j in range(2):
        X=e-.05
        skin('Gallery end rail',box(X,e,4.2+j,4.28+j,-t,-.26),dark,identity([1,0,0],'end'),'support','Gallery guard')
    for i in range(13):
        u=-t+(t-.31)*i/12
        skin('End baluster',box(e-.045,e-.015,4.28,5.2,u,u+.025),dark,identity([1,0,0],'end'),'support','Gallery guard')

def elevation(side):
    length=W if side<2 else D
    normal=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0]][side]
    def world(p):
        return p.transform([[[1,0,0,0],[0,1,0,0],[0,0,1,D]],
            [[-1,0,0,W],[0,1,0,0],[0,0,-1,0]],
            [[0,0,1,W],[0,1,0,0],[-1,0,0,D]],
            [[0,0,-1,0],[0,1,0,0],[1,0,0,0]]][side])
    def part(n,p,l='support'):
        skin(n,world(p),col,tag,l,label)
    def add(n,a,b,y,Y,c,d,color,l='support'):
        if b-a<1e-5 or Y-y<1e-5:return
        skin(n,world(box(a,b,y,Y,c,d)),color,tag,l,label)
    def addr(s):
        if not side and k<2:return ID+' '+s
        return identity(normal,str(side)+'-'+str(k)+'-'+s)
    offset=([.9,.9,.7,.7] if A else [.7,.7,.41,.41])[side]
    cuts=[0]+[round(u,4) for u in np.arange(offset,length-.02,.9)]+[length]
    for k,y in enumerate(L[:-1]):
        top=y+(5.4 if k==3 else 3.6)
        end=L[k+1] if k<3 else 19
        windows=[(l,r) for l,r,i in faces[side] if i==k]
        for l,r in windows:
            assert all(min(abs(x-u) for u in cuts)<.001 for x in [l,r]),(side,l,r,cuts)
        for j,(a,b) in enumerate(zip(cuts,cuts[1:])):
            low=top if any(l<=a+.01<r for l,r in windows) else y
            tag=addr('wall '+str(k)+'-'+str(j));label='Wall backing'
            l=max(.26,a);r=min(length-.26,b)
            if l<r:
                add('Ground concrete block' if not k else 'Wood fibre lining',l,r,low,L[k+1]-.26,-.39 if not k else -.28,-.26,'#bfbfb8','backing')
            for n,c,d,color in [('Outer rock-wool insulation course',-.18,-.10,'#d8ba74'),('Inner rock-wool insulation course',-.26,-.18,'#bb975f')]:
                add(n,max(a,-c if side>=2 else 0),min(b,length+c if side>=2 else length),low,end,c,d,color,'backing')
            # Full-height plates stop at the documented stock length. Narrow closures are inferred.
            spans=[(low,end)] if end-low<=4.005 else [(low,low+(3.6 if k==3 else 4.005)),(low+(3.6 if k==3 else 4.005),end)]
            for band,(y0,y1) in enumerate(spans):
                tag=addr(f'· course {k+1+band*4} / sheet {j+1}')
                label='Riveted composite rainscreen sheet'
                u=a+.0025;v=b-.0025;h=y0+.0025;H=y1-.0025
                add('Exterior aluminium skin',u,v,h,H,-.0005,0,silver if j%4 else trim,'finish')
                add('Bonded composite core',u,v,h,H,-.0035,-.0005,'#77797a','panel')
                add('Rear aluminium skin',u,v,h,H,-.004,-.0035,'#a6abad','panel')
                for X in [u+.029,v-.029]:
                    for Y in np.linspace(h+.04,H-.04,math.ceil((H-h)/.95)+1):
                        for name,radius,z0,z1 in [('Steel rivet shank',.0025,-.011,0),('Steel rivet head',.007,0,.002)]:
                            col=dark
                            part(name,M.cylinder(z1-z0,radius,radius,8).translate((X,Y,z0)),'fixing')
        # Keep bracket blades outside the curtain-wall shoes at jambs.
        mullions=[]
        for a,b in windows:
            corner=.20 if side>=2 else .10
            edges=np.linspace(a or corner,b if b<length else length-corner,round((b-a)/.9)+1)
            mullions.extend([edges[0]+.025,*edges[1:-1],edges[-1]-.025])
        for j,u in enumerate(cuts):
            low=top if any(l+.01<u<r-.01 for l,r in windows) else y
            tag=addr(f'rail {k}-{j}');label='Rail and anchors'
            edge=.306
            centre=min(max(edge,u),length-edge)
            for mu in mullions:
                if abs(mu-centre)<.07:centre=mu+(.085 if centre>=mu else -.085)
            # T profile, flange and stem form a single extrusion.
            flange=box(max(.008,min(u-.055,centre-.055)),min(length-.008,max(u+.055,centre+.055)),low+.001,end-.001,-.007,-.004)
            col=steel
            part('Vertical aluminium T rail',flange+box(centre-.002,centre+.002,low+.001,end-.001,-.086,-.007))
            for h in ([L[k+1]-.216] if low>y else [y+.085,L[k+1]-.216]):
                Y=h if h>y+.1 else y-.044
                X=min(max(.32,centre),length-.32)
                if j in (0,len(cuts)-1):X=.313 if not j else length-.313
                # Offset the end bracket towards the slab at both returns.
                X0=centre+.002 if centre<=length/2 else centre-.014
                B=X+.032 if centre<=length/2 else X-.032
                add('Rail bracket blade',X0,X0+.012,min(Y,h)-.033,h+.033,-.245,-.055,steel)
                add('Slab angle backplate',min(X0,X-.044),max(X0+.012,X+.044),Y-.033,Y+.033,-.26,-.245,dark)
                col=dark
                part('Rail bolt',M.cylinder(.035,.005,.005,8).rotate((0,90,0)).translate((centre-.017,h,-.068)),'fixing')
                part('Concrete edge anchor',M.cylinder(.1,.006,.006,8).translate((B,Y,-.34)),'fixing')
        for wi,(a,b) in enumerate(windows):
            corner=.20 if side>=2 else .10
            start=corner if a==0 else a
            stop=length-corner if b==length else b
            n=round((b-a)/.9);rows=6 if k==3 else 4
            edges=np.linspace(start,stop,n+1)
            levels=np.linspace(y,top,rows+1)
            label='Window frame';tag=addr(f'window frame {wi}-{k}')
            for i,q in enumerate(edges):
                u=q+(.025 if i==0 else -.025 if i==n else 0)
                add('Curtain wall mullion',u-.025,u+.025,y,top,-.20,-.085,dark)
                add('CW50 T cover',u-.025,u+.025,y,top,-.085,-.069,trim,'joint')
                X=min(max(u,.305),length-.305)
                for Y in [y-.112,L[k+1]-.152]:
                    if side==1 and k==1 and Y<y and W-(14.4 if A else 12.4)+.91<W-u<W-(14.4 if A else 12.4)+2.68:continue
                    add('Window edge shoe',min(u,X)-.022,max(u,X)+.022,Y-.016,Y+.016,-.26,-.156,steel)
                    add('Window cleat',u-.022,u+.022,Y-.016,y if Y<y else Y+.016,-.156,-.121,dark)
                    if Y>y:add('Window head strap',u-.02,u+.02,top,Y,-.18,-.14,dark)
            for i,(l,r) in enumerate(zip(edges,edges[1:])):
                l+=.05 if i==0 else .025
                r-=.05 if i==n-1 else .025
                tag=addr(f'window frame {wi}-{k}');label='Window frame'
                # Read opening marks from each elevation. Keep the fixed glazing
                # grid out of the clear door and hidden vent openings.
                doors={(0,0):n-3,(1,1):1,(2,0):n-3,(3,0):1}
                vents={(0,1):n-3,(0,2):1,(0,3):1,(1,1):n-3,(1,2):n-3,(1,3):1,(2,2):1,(3,3):n-3}
                door0=doors.get((side,k),-4)
                vent0=vents.get((side,k),-4)
                if (side==1 and ((k==2 and wi==0) or (k==3 and wi==1))) or (side==2 and not A):vent0=-4
                isdoor=door0<=i<door0+2
                isvent=vent0<=i<vent0+2
                if isdoor: isvent=False
                begin=0 if isdoor else 1
                stoprow=4 if k==3 else 3
                bands=[(idx,H) for idx,H in enumerate(levels) if not ((isdoor or isvent) and begin<idx<stoprow)]
                for j,H in bands:
                    H+=.025 if j==0 else -.025 if j==rows else 0
                    add('Curtain wall transom',l,r,H-.025,H+.025,-.18,-.085,dark)
                    add('Horizontal cover',l,r,H-.025,H+.025,-.085,-.069,trim,'joint')
                for (j,h),(jj,H) in zip(bands,bands[1:]):
                    h+=.05 if j==0 else .025
                    H-=.05 if jj==rows else .025
                    tag=addr(f'glazing {k+wi*10} / lite {i+1}-{j+1}');label='Studio window insulating glass unit'
                    vent=isvent and j==begin
                    door=isdoor and j==begin
                    add('Outer glass pane',l,r,h,H,-.109,-.103,'#7399a5' if not door else '#587c89','panel')
                    add('Inner glass pane',l,r,h,H,-.131,-.125,'#99b2b9','panel')
                    for x0,x1,c,d in [(l,l+.012,h,H),(r-.012,r,h,H),(l+.012,r-.012,h,h+.012),(l+.012,r-.012,H-.012,H)]:
                        add('Insulating-glass perimeter spacer',x0,x1,c,d,-.125,-.109,dark,'joint')
                    if vent or door:
                        tag=addr(f'Vent {wi}-{i}-{j}-{k}');label='Opening frame'
                        for x0,x1,c,d in [(l,l+.029,h,H),(r-.029,r,h,H),(l+.029,r-.029,h,h+.029),(l+.029,r-.029,H-.029,H)]:
                            add('Door stile and rail' if door else 'Hidden vent frame',x0,x1,c,d,-.155,-.131,dark,'support')
                    if door:
                        X=r-.09 if i==door0 else l+.09
                        add('Pull handle',X-.012,X+.012,h+.92,h+1.33,-.103,-.038,dark,'joint')
            for u in ([start,stop] if side<2 else []):
                if u in (.1,length-.1):
                    add('Glazed corner post',u-.03,u+.03,y,top,-.13,-.07,trim,'support')
    # End of elevation

def priority(row):
    n,m,c,g,l,_=row
    if n in ('Concrete edge anchor','Steel rivet shank','Steel rivet head','Rail bolt'):return 0
    if not g:return 1
    if n=='Vertical aluminium T rail':return 2
    if n=='Slab angle backplate':return 2.1
    if n=='Window edge shoe':return 2.2
    if n=='Curtain wall mullion':return 2.3
    if n=='Rail bracket blade':return 2.8
    return dict(support=3,joint=4,finish=5,panel=5,backing=6)[l]

if __name__=='__main__':
    structure()
    for side in range(4):elevation(side)
    outside()
    print(key,len(works),flush=True)
    fit(key,lambda g:g.startswith(ID+' '),priority)
