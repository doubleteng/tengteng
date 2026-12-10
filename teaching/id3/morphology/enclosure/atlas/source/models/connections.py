"""Sectional floor edges, two-faced corner returns and referenced structural context."""
from math import pi,cos,sin,sqrt,tan
from collections import namedtuple
from geometry import Parts
from wall import selected_unit,rect,names
Element=namedtuple('Element','key template pos role title move yaw')
def elem(key,p,role,title,move=(0,0,0),pos=(0,0,0),yaw=0):
 return Element(key,p,pos,role,title,move,yaw)
def subset(p,role):
 a=Parts();a.buckets={k:v for k,v in p.buckets.items() if k[0]==role};return a
def component(out,p,role,label,**kw):
 if p.buckets:out.append(elem((role,len(out)),p,role,label,**kw))
def local_wall(c,stage):
 i=c['id'];w,h=c['width'],c['height'];labels=names(c);p=selected_unit(c,detail=True)
 x,y,bw,bh=rect(c)
 if i==18:
  # Detail is the lower rhombus at the centre of the motif.
  x=0;y=-h*.25;bw=w*.866;bh=h*.5
 kinds=[r for r in ['front','middle','sheathing','insulation','batt','membrane','back','finish'] if any(k[0]==r for k in p.buckets)]
 out=[];s=min(bw,bh);step=min(.62,max(.23,s*.21))
 for j,r in enumerate(kinds):
  order={'front':0,'middle':1,'sheathing':3 if i in [1,3,6] else 2,'insulation':2 if i in [1,3,6,7,9,11,18,22] else 3,'batt':4,'membrane':4,'back':5,'finish':6}
  shift=(2.75-order[r])*step
  apart=(shift*.26,0,shift) if stage==2 else ((.13 if r=='front' else .045),0,(.23 if r=='front' else .055)) if stage==3 else (0,0,(min(.80,bw*.40) if r=='front' else min(.32,bw*.15) if r in ['insulation','sheathing','middle'] else .025))
  component(out,subset(p,r),r,labels.get(r,r),move=apart,pos=(-x,-y,0))
 return out,bw,bh
def assembly(c,corner=False):
 i=c['id'];out,w,h=local_wall(c,4 if corner else 3);labs=names(c)
 # The second wall ends at the inner face of the first assembly: a butt return.
 # This preserves two separately supported faces without overlapping solid panels.
 # The tower and library facades fold in plan. These are representative turns
 # of the cited faceted frontages; exact fabrication angles are not published.
 turn={3:75,14:78,16:48,18:22}.get(i,90)*pi/180
 ca,sa=cos(turn),sin(turn);outer=.19;run=.43*tan(turn/2)
 tx=w/2+(w/2+run)*ca-outer*sa
 tz=outer-(w/2+run)*sa-outer*ca
 def returning(e):
  x,y,z=e.pos;mx,my,mz=e.move
  return e._replace(key=(e.key,'return'),pos=(tx+x*ca+z*sa,y,tz-x*sa+z*ca),yaw=turn,move=(mx*ca+mz*sa,my,-mx*sa+mz*ca))
 if corner:out.extend([returning(e) for e in list(out)])
 y=-h*.34;beamz=-.71;fc={'steel':'steel','timber':'wood','concrete':'concrete'}[c['frame']]
 # Actual position in the cut: deck stops behind the wall, flanges under the deck.
 slab=Parts();th=.20 if c['frame']!='timber' else .16;dep=max(1.05,w*.66)
 deck='c5c2b7' if c['frame']!='timber' or i==22 else 'cbaa78'
 if not corner:slab.box('slab',deck,0,y-th/2,-.33-dep/2,w*.99,th,dep)
 else:
  # Both floor cut faces meet along one mitre. There are no overlapping slab tops.
  for face in [0,1]:
   def end_at(d):
    if face==0:return (-w*.50,outer-d)
    return (w/2+(w+run)*ca-d*sa,outer-(w+run)*sa-d*ca)
   def meet(d):return (w/2-d*tan(turn/2),outer-d)
   coords=[end_at(.52),meet(.52),meet(.52+dep),end_at(.52+dep)]
   if face==1:coords.reverse()
   slab.prism('slab',deck,[(a,y,b) for a,b in coords],[(a,y-th,b) for a,b in coords])
 component(out,slab,'slab','Floor slab at the wall')
 primary=Parts()
 def edgebeam(cx,cy,cz,length,axis):
  def m(dx,dy,dz):primary.box('primary',fc,cx,cy,cz,dx,dy,dz)
  if fc=='steel':
   m(length,.29,.034) if axis=='x' else m(.034,.29,length)
   for sign in [-1,1]:primary.box('primary',fc,cx,cy+sign*.15,cz,length if axis=='x' else .23,.025,.23 if axis=='x' else length)
  else:m(length,.33,.27) if axis=='x' else m(.27,.33,length)
 if i==8:
  primary.box('primary','concrete',0,0,-.05,w*.99,h*.99,.12)
  if corner:primary.box('primary','concrete',w/2-.12,0,-w*.42,.20,h*.99,.84*w)
 else:
  edgebeam(0,y-th-.15,beamz,w*1.13,'x')
  if corner:
   returnbeam=Parts();returnbeam.box('primary',fc,0,y-th-.15,beamz,w,.30,.24)
   e=elem('edge-return',returnbeam,'primary',labs['primary']+' · return beam')
   out.append(returning(e))
  primary.box('primary',fc,w/2-.50 if corner else -.32*w,0,beamz,.23,h*1.15,.24)
 component(out,primary,'primary',labs['primary'])
 if i==8:
  if corner:
   j=Parts();j.box('joint','797a70',w*.495,0,.179,.012,h*.98,.012);component(out,j,'joint','Formwork arris at the concrete return')
  return out
 def supports(returned):
  parts={'secondary':Parts(),'fixing':Parts()}
  def put(role,col,xx,yy,zz,bb,hh,dd):
   parts[role].box(role,col,xx,yy,zz,bb,hh,dd)
  for xx in ([-w*.49,0,w*.49] if i==0 else [-w*.26,w*.26]):
   # Continuous carrier at the wall. Seat meets it and overlaps the structural flange.
   put('secondary','506f72',xx,0,.055,.044,h*.90,.050)
   put('secondary','688184',xx+.018,0,.085,.076,h*.90,.018)
   if i==0:
    put('fixing','ad7450',xx,h*.475,.13,.09,.065,.13)
    put('fixing','a47452',xx,y-.14,-.27,.14,.055,.75)
   elif i in (1,3,6,19,22):
    put('fixing','aa7049',xx,y-.12,-.28,.15,.046,.73)
    put('fixing','ad7249',xx,y-.054,.055,.15,.166,.027)
   elif i in (5,9,12,14,15,21):
    put('fixing','b2774d',xx,y-.245,-.29,.18,.056,.73)
    put('fixing','ac744e',xx,y-.17,.061,.15,.19,.040)
   else:
    for side in [-.049,.049]:put('fixing','ac744e',xx+side,y-.14,-.28,.025,.13,.73)
    put('fixing','ae7750',xx,y-.14,.071,.15,.13,.022)
   put('fixing','9a644a',xx,y-.21,-.612,.18,.30,.044)
   for yy in [-.08,.05]:
    put('fixing','626968',xx,y-.18+yy,-.61,.052,.052,.095)
  for r,t in [('secondary','Secondary cladding carrier'),('fixing',labs['fixing'])]:
   e=elem((r,len(out)),parts[r],r,t+(' · return face' if returned else ''))
   out.append(returning(e) if returned else e)
 supports(False)
 if corner:
  supports(True)
  # Cut of the receiver and its steel seats on both orthogonal elevations.
  ext=Parts()
  if i in (5,9,12,14,15,21):
   ext.box('joint','535a55',w/2-.015,0,-.039,.023,h*.978,.40)
   title='Recessed butt joint and corner return'
  elif i in (1,3,6,19):
   ext.box('joint','wood',w/2-.042,0,-.018,.085,h*.978,.42)
   title='Timber closure at the return'
  else:
   ext.box('joint','707876',w/2-.012,0,-.017,.019,h*.975,.408)
   ext.box('joint','89908a',w/2-.027,0,.18,.05,h*.975,.016)
   title='Edge return and closure'
  component(out,ext,'joint',title)
 return out
