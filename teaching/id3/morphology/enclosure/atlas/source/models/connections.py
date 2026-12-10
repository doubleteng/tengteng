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
 if i==11 and corner:tx+=.33
 def returning(e):
  x,y,z=e.pos;mx,my,mz=e.move
  return e._replace(key=(e.key,'return'),pos=(tx+x*ca+z*sa,y,tz-x*sa+z*ca),yaw=turn,move=(mx*ca+mz*sa,my,-mx*sa+mz*ca))
 if corner:out.extend([returning(e) for e in list(out)])
 y=-h*.34;beamz=-.71;fc={'steel':'steel','timber':'wood','concrete':'concrete'}[c['frame']]
 if i==11:y=-h*.5-.015;beamz=-.04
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
 if i==11:
  # At Yale the exposed concrete beam and corner pier visibly frame the infill.
  primary.box('primary',fc,0,y-.21,beamz,w+.03,.42,.44)
  if corner:
   primary.box('primary',fc,w/2+.162,0,-.019,.337,h+.46,.455)
   rb=Parts();rb.box('primary',fc,0,y-.21,beamz,w+.03,.42,.44)
   out.append(returning(elem('return-spandrel',rb,'primary','Exposed concrete spandrel · return face')))
  else:primary.box('primary',fc,-w/2-.162,0,-.019,.337,h+.46,.455)
 elif i==8:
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
  both=['Secondary cladding carrier',labs['fixing']]
  def box(role,col,x,yc,z,a,b,d):put(role,col,x,yc,z,a,b,d)
  def timber(x,yc,z,a,b,d):box('secondary','ad8965',x,yc,z,a,b,d)
  def metal(x,yc,z,a,b,d):box('secondary','566e72',x,yc,z,a,b,d)
  def clip(x,yc,z,a,b,d):box('fixing','a77858',x,yc,z,a,b,d)
  def bolt(x,yc,z,d=.15):
   parts['fixing'].shaft('fixing','646c69',(x,yc,z-d/2),(x,yc,z+d/2),.014)
  def add():
   for role,label in zip(('secondary','fixing'),both):
    e=elem((role,len(out)),parts[role],role,label+(' · return face' if returned else ''))
    out.append(returning(e) if returned else e)
  if i==11:
   # Angle section viewed end on at the exposed concrete. Individual anchors are schematic.
   both=['Continuous steel edge angle','Angle anchorage to the concrete']
   metal(0,y+.053,.079,w*.997,.098,.012)
   metal(0,y+.006,.035,w*.997,.012,.10)
   for x in [-.36*w,0,.36*w]:
    parts['fixing'].shaft('fixing','976746',(x,y-.096,.036),(x,y+.016,.036),.014)
   add();return
  if i==7:
   both=['Panel perimeter receiver and gasket','Screwed connection to the steel grid']
   for sign in [-1,1]:
    metal(0,sign*h*.48,.0,w*.97,.048,.085)
    metal(sign*w*.48,0,.0,.048,h*.96,.085)
    box('secondary','464e48',0,sign*h*.471,.051,w*.95,.018,.023)
    for x in [-.34*w,0,.34*w]:bolt(x,sign*h*.48,-.018,.14)
   # Steel shelf under the frame connects the perimeter receiver to the beam.
   clip(0,y-.18,-.31,w*.94,.046,.75)
   add();return
  if i in (1,3,6,19):
   both=['Timber wall posts and sill','Sill connection at the floor edge']
   timber(0,y+.01,-.11,w*.98,.102,.14)
   for x in [-.46*w,.46*w]:
    timber(x,0,-.112,.061,h*.96,.14)
    clip(x,y-.12,-.29,.12,.035,.75)
    clip(x,y-.052,-.09,.12,.165,.022)
    bolt(x,y-.032,-.118)
   add();return
  if i in (5,9,12,14,15,21):
   # Discrete seat and upper lateral restraint. No fictitious full-height girts.
   both=['Panel bearing plates and upper restraints','Seats and anchors into the supporting frame']
   for x in [-.3*w,.3*w]:
    metal(x,y-.011,.004,.19,.086,.15)
    metal(x,y+.135,-.043,.13,.22,.026)
    clip(x,y-.073,-.294,.19,.058,.72)
    clip(x,y-.208,-.608,.17,.30,.042)
    bolt(x,y-.193,-.62)
    metal(x,y+.53,-.003,.13,.115,.092)
    clip(x,y+.47,-.24,.10,.032,.52)
    clip(x,y+.15,-.504,.09,.68,.038)
    clip(x,y-.16,-.567,.11,.047,.16)
   if i==15:
    both[0]='Stone super-panel carrier and bearing plates'
    for x in [-.3*w,.3*w]:metal(x,0,.045,.063,h*.91,.052)
   add();return
  if i==18:
   both=['Curtain-wall frame at the facet perimeter','Unit anchor at the floor edge']
   for x in [-.27*w,.27*w]:
    # Projecting steel seats meet the lower return of the aluminium frame.
    metal(x,y+.04,.02,.085,.22,.115)
    clip(x,y-.077,-.29,.145,.04,.73)
    clip(x,y-.192,-.612,.16,.26,.044)
    bolt(x,y-.18,-.616)
   add();return
  if i==22:
   both=['Z-girts, steel studs and floor track','Girt fasteners and floor-track restraint']
   for level in [-.37*h,0,.37*h]:
    metal(0,level,.013,w*.98,.014,.110)
    metal(0,level+.026,.065,w*.98,.064,.008)
    metal(0,level-.026,-.040,w*.98,.064,.008)
   for x in [-.32*w,0,.32*w]:
    metal(x,0,-.125,.012,h*.96,.135)
    for z in [-.057,-.193]:metal(x+.020,0,z,.052,h*.96,.012)
    for level in [-.37*h,0,.37*h]:bolt(x,level-.026,-.057,.065)
    clip(x,y-.103,-.29,.102,.035,.72)
    bolt(x,y-.17,-.61)
   metal(0,y-.081,-.128,w*.98,.014,.165)
   add();return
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
  if i==11:
   ext.box('joint','595d58',w/2+.002,0,.149,.012,h,.049)
   e=elem('return-seal',ext,'joint','Seal between return infill and corner pier')
   # The second seal is at the opposite end of the returning panel.
   ret=Parts();ret.box('joint','595d58',-w/2,0,.149,.012,h,.049)
   out.append(returning(e._replace(template=ret)))
   title='Infill-to-concrete reveal'
  elif i in (5,9,12,14,15,21):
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
