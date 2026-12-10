from geometry import *
from wall import selected_unit,rect
from connections import assembly,local_wall
from structure import overview
from elevations import elevation
from math import atan2
from collections import namedtuple
Element=namedtuple('Element','key template pos role title move yaw')
def scene(c,stage):
 if c['slug']=='calgary-library':
  from calgary import scene as calgary_scene
  return calgary_scene(c,stage)
 w,h,i=c['width'],c['height'],c['id'];cols,rows=c['cols'],c['rows']
 if stage==2:return local_wall(c,2)[0]
 if stage in (3,4):return assembly(c,stage==4)
 if stage==5:return overview(c)
 out=[];templates={}; centers={}
 names=dict(zip(['front','middle','back','fixing','primary'],c['parts']))
 def add(key,fn,pos=(0,0,0),role='context',title='',move=(0,0,0),yaw=0):
  if key not in templates:templates[key]=fn()
  out.append(Element(key,templates[key],pos,role,title,move,yaw))
 def simple(col,width,height,depth,role='context'):
  p=Parts();p.box(role,col,0,0,0,width,height,depth);return p
 def block(key,x,y,z,bw,bh,d,col,role='context',title=''):
  add((key,bw,bh,d,col),lambda:simple(col,bw,bh,d,role),(x,y,z),role,title or key)
 def glassbay():
  p=Parts();p.box('context','darkglass',0,0,-.09,w*.97,h*.96,.048);p.border('context','steel',0,0,-.055,w*.98,h*.98,.058,.088);return p
 def square(ix,iy,variant,pos=None,ctx=False,yaw=0):
  x,y,z=pos or (ix*w,iy*h,0)
  key=('unit',variant,1 if ctx else 2,ix==0 and iy==0)
  if key not in templates:
   if variant==8 and i in [2,3,5,10,16,19]:
    templates[key]=unit(c,variant,1)
   else:templates[key]=selected_unit(c,variant,ctx,detail=False)
  selected=(ix==0 and iy==0)
  if stage in [0,1]:
   add(key,lambda:None,(x,y,z),'focus' if selected else 'context',c['system'],(0,.045*h,.25*min(w,h)) if selected else (0,0,0),yaw)
   if selected:
    mark=Parts();cx,cy,bw,bh=rect(c)
    if i==18:
     corners=[(0,0)]+[(w*.50*sin(k*pi/3),h*.50*cos(k*pi/3)) for k in (4,3,2)]
    else:corners=[(cx-bw/2,cy-bh/2),(cx+bw/2,cy-bh/2),(cx+bw/2,cy+bh/2),(cx-bw/2,cy+bh/2)]
    z=.62 if i in [1,12] else .35
    for n,corner in enumerate(corners):
     for other in [corners[n-1],corners[(n+1)%4]]:
      tip=tuple(a+(b-a)*.14 for a,b in zip(corner,other));mark.bar('marker','bb661e',corner,tip,.027,(z,.015))
    # The index marks travel with the actual selected unit.
    for k,(vs,faces) in mark.buckets.items():templates[key].buckets[k]=vs,faces
  else:
   u=templates[key]
   for seq,role in enumerate(['front','middle','back']):
    part=Parts();part.buckets={k:v for k,v in u.buckets.items() if k[0]==role}
    if not part.buckets:continue
    s=min(w,h);moves=([(s*.12,0,s*.7),(0,0,s*.06),(-s*.12,0,-s*.46)] if stage==2 else [(s*.075,.02*h,s*.42),(0,0,.14*s),(0,0,.08*s)])
    add((key,role),lambda v=part:v,(x,y,z),role,names[role],moves[seq],yaw)
 if stage in [0,1]:
  pattern=elevation(c,stage)
  colrange=sorted({x for x,y in pattern});rowrange=sorted({y for x,y in pattern})
  xmin,xmax=(min(colrange)-.5)*w,(max(colrange)+.5)*w;ymin,ymax=(min(rowrange)-.5)*h,(max(rowrange)+.5)*h
  for y in rowrange:
   for x in colrange:
    cell=pattern.get((x,y));
    if cell is None:continue
    focused=(x==0 and y==0);v=(abs(x*2+y*3)%4 if not focused else 0)
    if i==13:v=abs(x+y)%4
    if i in [19,23,21,8,5]:v=(x+2*y)%4
    if cell=="S":v=8
    if focused:v=0
    xx=x*w;yy=y*h;zz=(-w*.35 if cell=="R" else 0);rot=0
    if i in [9,14,20] and y%2:xx+=w*(.43 if i==9 else .5)
    if i==18:
     xx=x*w*.8660254 + (y%2)*w*.4330127; yy=y*h*.75
    if stage==0:
     if i==13 and y==max(rowrange) and x==min(colrange):continue
     if i in [16,18] and abs(x)>1:
      dx=x-(1 if x>0 else -1);a=(.20 if i==16 else .093);rot=-a*dx;xx=(1 if x>0 else -1)*w+w*dx*cos(rot/2);zz=w*abs(dx)*sin(abs(rot)/2)*-1
     if i==6 and x==max(colrange) and y>0:zz=-w*.21
    glazed=cell=='G'
    if i==18:glazed=False
    if i==8 and cell=='G':zz=-w*.26
    if glazed:add('glazed-bay',glassbay,(xx,yy,zz-.16),'context','Recessed glazed field',yaw=rot)
    else:square(x,y,v,(xx,yy,zz),stage==0,rot)
  # Only the contextual strips shown in the chosen wall fragment are modelled.
  if stage==0:
   span=xmax-xmin;cx=(xmin+xmax)/2
   if i in [1,3,4,6,7,9,11,14,15,17,19,20,22,23]:
    fc= 'wood' if c['frame']=='timber' else 'concrete' if c['frame']=='concrete' else 'steel'
    for x in colrange[::2]:
     block('Primary post',x*w-w*.44,(ymax+ymin)*.5,-.72,.16,ymax-ymin,.25,fc)
    for y in rowrange:
     block('Floor edge',cx,(y-.50)*h,-.72,span,.12,.81,fc)
   if i==2:
    for x in colrange[::3]:
     block('Glazed roof monitor',x*w,ymax+h*.17,-.53,w*1.12,h*.32,.35,'glass')
     block('Monitor roof',x*w,ymax+h*.33,-.54,w*1.18,.07,.53,'silver')
   if i==4:block('Inspection canopy',xmax+w*.6,ymin+h*.95,-.16,w*1.45,.14,h*.76,'graphite')
   if i==6:
    for x in colrange[::2]:
     block('Crown post',x*w,ymax+h*.32,-.63,.20,h*.64,.21,'wood')
    block('Crown beam',cx,ymax+h*.66,-.63,span*.92,.22,.25,'wood')
   if i==7:
    p=Parts();p.prism('context','graphite',[(xmin,ymax+.85,.75),(cx,ymax+.50,.75),(cx,ymax+.50,-1.4),(xmin,ymax+.85,-1.4)],[(xmin,ymax+.74,.75),(cx,ymax+.39,.75),(cx,ymax+.39,-1.4),(xmin,ymax+.74,-1.4)])
    p.prism('context','graphite',[(cx,ymax+.50,.75),(xmax,ymax+1.15,.75),(xmax,ymax+1.15,-1.4),(cx,ymax+.50,-1.4)],[(cx,ymax+.39,.75),(xmax,ymax+1.04,.75),(xmax,ymax+1.04,-1.4),(cx,ymax+.39,-1.4)])
    add('folded-roof',lambda:p,title='Independent roof')
   if i==8:
    for xx in colrange[::2]:block('West core top',xx*w,ymax+.10,-.15,w*.91,.2,.29,'concrete')
   if i==11:
    for x in colrange[::2]:block('Exposed concrete column',(x-.5)*w,(ymin+ymax)/2,.16,.19,ymax-ymin,.35,'concrete')
    for y in rowrange:block('Exposed concrete beam',cx,(y-.5)*h,.16,span,.16,.33,'concrete')
   if i==14:
    p=Parts()
    for x in colrange:
     a=(x-.5)*w;b=a+w
     p.plate('context','stone',[(a,ymax),(b,ymax),(b,ymax+h*.92)],.09,.24)
    add('sawtooth',lambda:p,title='Sawtooth roof edge')
   if i==15:block('Translucent light canopy',cx,ymax+h*.28,-.59,span*.90,h*.50,.26,'glass')
   if i==19:
    for x in colrange[::2]:block('Roof canopy column',x*w,ymax+h*.21,-.45,.11,h*.42,.15,'steel')
    block('Roof canopy edge',cx,ymax+h*.45,-.45,span,.10,.9,'graphite')
   if i in [1,2,3,5,6,9,10,11,12,13,14,15,17,20,21,22,23]:
    # Return at the cut end locates depth. Two modules, correctly meeting the end face.
    for y in rowrange:
     if i==13 and y==max(rowrange):continue
     sideX=xmax+.01
     square(99,y,2,(sideX,y*h,-w*.49),True,pi/2)
  return out

