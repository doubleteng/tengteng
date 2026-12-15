"""CRAC retrofit. Local axes along facade, up, out from concrete edge (metres).
Sheet 06 specifies layers, not bracket sizes. See crac.md for assumptions.
"""
import json, subprocess, math
import numpy as np
from alexander import frame,skin,fit,identity,box,extr,Polygon,rect
from solve import make
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import c,{front,back,story,len,dep} from './hb/cases/crac.js';
import {rib} from './hb/zones/crac.js';
import {GeometryBuilder} from './hb/geometry.js';
const g=new GeometryBuilder();g.closedSolids=true;c.build(g);
console.log(JSON.stringify({front,back,story,len,dep,rib,parts:g.parts.map(p=>
 [p.name,p.color,g.batches.get(p.key).pos.slice(p.start,p.end)])}));
"""]))
H,L,D=data['story'],data['len'],data['dep']
for n,c,v in data['parts']:frame(n,make(v),c)
metal='#b0b7b6';wood='#b88452';steel='#51636c';dark='#414e54';yellow='#e9bd28'
axes=[(i-127)*5/67 for i in (158,187,216,246,275,304,334,363)]
def plane(side):
    global matrix,normal
    matrix=[[[1,0,0,0],[0,1,0,0],[0,0,-1,0]],[[1,0,0,0],[0,1,0,0],[0,0,1,D]],
            [[0,0,-1,0],[0,1,0,0],[1,0,0,0]],[[0,0,1,L],[0,1,0,0],[1,0,0,0]]][side]
    normal=[row[2] for row in matrix]
def cassette(side,j,i,a,b,windows,posts):
    plane(side)
    l=j*H;h=l+H
    zone=side==0 and j==3 and i<2
    key=('Cassette A' if i==0 else 'Cassette B') if zone else identity(normal,f'{side}-{j}-{i}')
    mounts='Mount/'+key
    title='Timber retrofit cassette'
    def put(n,m,c,layer='support',sub='frame'):
        group=mounts if sub==None else key+' • '+sub if zone else key
        skin(n,m.transform(matrix),c,group,layer,title)
    def add(n,x,X,y,Y,d,e,c,*args):
        put(n,box(x,X,l+y,l+Y,d,e),c,*args)
    # Uninterrupted top and bottom rails connect the window bays in one lift.
    a+=.005;b-=.005
    add('Timber cassette sill',a,b,.012,.105,.3592,.5592,wood)
    add('Timber cassette head',a,b,H-.110,H-.012,.3592,.5592,wood)
    for u in posts:
        # Stand-off to the existing RC post or gable wall. The seat under
        # the sill and the vertical lug share a single bent section.
        rear=[-2*5/67,-5/67,.14,.14][side]
        add('Steel post plate' if side<2 else 'Gable wall plate',u-.064,u+.064,.012,.58,rear,rear+.018,steel,'support',None)
        add('Balcony edge steel arm',u-.042,u+.042,.018,.078,rear+.018,.325,steel,'support',None)
        # Sloping tie in the depth/elevation plane, trimmed at the two faces.
        t=rear+.018
        tie=Polygon([(t,l+.517),(t,l+.567),(.303,l+.078),(.253,l+.078)])
        if side<2:put('Diagonal steel tie',extr(tie,u-.014,u+.014).transform([[0,1,0,0],[0,0,1,0],[1,0,0,0]]),steel,'support',None)
        add('Cassette fixing lug',u-.058,u+.058,.012,.103,.325,.3592,'#8c633e','fixing',None)
        add('Sill bearing shelf',u-.058,u+.058,-.004,.012,.325,.517,steel,'support',None)
        add('Head restraint plate',u-.061,u+.061,H-.139,H-.037,.14 if side>=2 else 0,.161 if side>=2 else .021,steel,'support',None)
        add('Head restraint arm',u-.036,u+.036,H-.093,H-.049,.161 if side>=2 else .021,.337,steel,'support',None)
        add('Head restraint clip',u-.049,u+.049,H-.105,H-.024,.337,.3592,'#976b40','fixing',None)
    for m,(x,X) in enumerate(windows):
        tag=f'window {1+m+3*i}'
        bot=.615;top=H-.11
        add('Dark exterior spandrel below glazing',x,X,.105,bot,.50,.60,dark,'finish',tag)
        for u in [x,X-.042]:
            add('Aluminium jamb',u,u+.042,bot,top,.49,.618,dark,'support',tag)
        for y in (bot,top-.04):
            add('Aluminium window head or sill',x+.042,X-.042,y,y+.04,.49,.618,dark,'support',tag)
        left=x+.042;right=X-.042
        for k,d in enumerate([.532,.552,.572]):
            add('Insulating glass lite '+str(k+1),left,right,bot+.04,top-.04,d,d+.004,'#88a8af','panel',tag)
            if k<2:
                for u in [left,right-.012]:add('IGU edge spacer',u,u+.012,bot+.04,top-.04,d+.004,d+.02,steel,'joint',tag)
                for y in [bot+.04,top-.052]:add('IGU edge spacer',left+.012,right-.012,y,y+.012,d+.004,d+.02,steel,'joint',tag)
        if side<2:
            for u in [x,X-.019]:
                add('Multiplex return at recessed window',u,u+.019,bot,top,-.26,.49,'#d9b682','backing',tag)
        if side==0:
            for y in [.24,H*.5,H-.22]:
                add('Visor batten cleat',x-.045,x-.019,y-.018,y+.018,.6492,.712,steel,'fixing',tag)
            add('Yellow aluminium sun visor',x-.038,x-.026,.04,H-.04,.712,1.008,yellow,'finish',tag)
    for m,(x,X) in enumerate(zip([a]+[u[1] for u in windows],[u[0] for u in windows]+[b])):
        assert X-x>.127,(key,x,X)
        tag=f'opaque field {m+1}'
        def layer(n,d,e,c):add(n,x,X,.012,H-.012,d,e,c,'backing',tag)
        layer('Polyethylene vapour-control layer',.359,.3592,'#b8b8a0')
        layer('Fibre-cement sheathing',.5592,.5732,'#a6a699')
        count=max(1,math.ceil((X-x-.063)/.625))
        stations=np.linspace(x+.0315,X-.0315,count+1)
        for k,u in enumerate(stations):
            add('Timber cassette stud',u-.0315,u+.0315,.105,H-.11,.3592,.5592,wood,'support',tag)
            add('Vertical timber batten',u-.0315,u+.0315,.012,H-.012,.5732,.6112,wood,'support',tag)
            for yy in (.24,H-.22):
                add('Batten screw through sheathing',u-.004,u+.004,yy-.004,yy+.004,.511,.60,steel,'fixing',tag)
            if k:add('Mineral wool between studs',stations[k-1]+.0315,u-.0315,.105,H-.11,.3592,.5592,'#d6bb72','backing',tag)
        for y in np.linspace(.24,H-.22,5):
            add('Horizontal counter-batten',x,X,y-.0315,y+.0315,.6112,.6492,wood,'support',tag)
        # Trim the first and last sheet symmetrically. Preserve the 30 mm lap.
        N=math.ceil((X-x)/.70-1e-8)
        for k in range(N):
            u=(x+X-N*.70)/2+k*.70
            path=[(u+p,.65+d+(.00085 if p<=0 and k else 0)) for p,d in data['rib']]
            if k:
                path[0]=(u-.03,.65085+.05*(.67174-.67)/(.67174-.65248))
                path.insert(1,(u-.02826,.65085))
            shape=Polygon(path+[(p,d-.0008) for p,d in path[::-1]])&rect(x,.60,X,.71)
            put('Roll-formed Aluzinc sheet',extr(shape,l+.012,h-.012),metal,'panel',f'folded sheet {m+1}.{k+1}')
# The street elevation stops at the entrance wing on its first course.
for side in (0,1):
    for j,row in enumerate(data[['front','back'][side]],1):
        w=.57 if side==0 else .39
        wins=[(u*(L+1.2)-.6,u*(L+1.2)-.6+w) for u in row]
        ends=[-.355]+[(wins[k-1][1]+wins[k][0])/2 for k in range(3,len(wins),3)]+[L+.355 if side or j>1 else L*.34]
        for i,(a,b) in enumerate(zip(ends,ends[1:])):
            posts=[p for p in axes if a+.09<p<b-.09]
            if len(posts)<2:print('short',side,j,i,a,b,posts)
            cassette(side,j,i,a,b,wins[3*i:3*i+3],posts)
for side in [2,3]:
    for j in range(1,7):
        x=(.49 if j%2 else .44)*(D+1.2)-.6
        cassette(side,j,0,-.7,3.7,[],[.52,3.05])
        cassette(side,j,1,3.7,D+.7,[(x,x+D*.095)],[4.26,7.13,D-.62])
# Local storefront bays, including the recessed entrance.
def storefront(side,a,b,base,top,out,tag):
    plane(side)
    cuts=np.linspace(a,b,math.ceil((b-a)/1.55)+1)
    for i,(x,X) in enumerate(zip(cuts,cuts[1:])):
        g=identity(normal,f'{tag}-{side}-{i}')
        def part(n,u,v,y,Y,d,e,c,k='support'):
            skin(n,box(u,v,y,Y,out+d,out+e).transform(matrix),c,g,k,'Entrance glazing')
        for y in (base,top-.07):part('Storefront rail',x,X,y,y+.07,-.08,0,dark)
        for u in (x,X-.035):part('Storefront jamb',u,u+.035,base+.07,top-.07,-.08,0,dark)
        part('Storefront glass',x+.035,X-.035,base+.07,top-.07,-.052,-.026,'#83a1a9','panel')
for side in range(2,4):storefront(side,4.702,6.193,0,H-.15,0,'base')
for side in range(2):
    storefront(side,.16,(L if side<2 else D)-.16,0,H-.15,0,'base')
storefront(0,L*.34+.12,L*.87-.12,0,H-.16,3.06,'porch')
storefront(0,L*.34,L-.16,H,2*H-.15,0,'lobby')
# Roof finish above the concrete deck, cut around the lift room.
roof=rect(-.70,-.70,L+.7,D+.7)-rect(.55*L-.11,.39*D-.11,.95*L+.11,.88*D+.11)
skin('Roof finish',extr(roof,H*7,H*7+.09),steel,identity([0,1,0],'roof'),'finish','Roof finish')
skin('Lift roof finish',box(.55*L,.95*L,H*7+1.4,H*7+1.48,.39*D,.88*D),metal,identity([0,1,0],'lift'),'finish','Lift roof finish')
def rank(row):
    n,_,_,g,layer,_=row
    if not g:return {'Column':-3,'Concrete slab':-2,'Bearing wall':-1}.get(n,0)
    if g.startswith('Mount/'):return 1
    if n in ('Visor batten cleat','Batten screw through sheathing'):return 2
    return 3 if layer=='support' else 4
fit('crac',lambda g:g.startswith(('Cassette ','Mount/Cassette ')),rank,materialize=True)
