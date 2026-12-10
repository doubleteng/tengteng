"""Selected opaque wall fields. Coordinates in metres, outside is positive z."""
import json
from records import ROOT
from geometry import Parts,unit
from math import sin,cos,pi
WALLS=json.loads((ROOT/'walls.json').read_text())
def specification(c):
 return WALLS[c['slug']]
def names(c):
 a=dict(zip(['front','middle','back','fixing','primary'],c['parts']))
 a.update(insulation=specification(c)['insulation'],membrane='Air and water control layer',sheathing='Sheathing',batt='Cavity batt insulation',slab='Floor slab edge',secondary='Secondary support',marker='Selected detail',overview='Primary structure',joint='Corner joint',finish='Room-side finish')
 if c['id']==7:a.update(membrane='Vapour control layer',sheathing='Rigid backing board')
 if c['id']==6:a['sheathing']='Protective gypsum sheathing'
 if c['id']==11:a['sheathing']='Marine plywood'
 if c['id']==18:a.update(middle='Fire-retardant composite sheet core',sheathing='Inner aluminium skin of the composite sheet',secondary='Aluminium unit frame',glazing='Glass lite',spacer='IGU spacer',fixing='Unit anchorage',primary='Perimeter steel',overview='Primary structure')
 return a
def rect(c):
 i=c['id'];w,h=c['width'],c['height']
 if i in [1,6]:
  frac=.32 if i==1 else .48
  return ((-.5+frac/2)*w,0,(frac-.02)*w,.94*h)
 return (0,0,w*.974,h*.976)
def selected_unit(c,variant=0,ctx=False,detail=True):
 i=c['id'];w=c['width'];h=c['height'];spec=specification(c);kind=spec['kind'];p=Parts()
 x,y,bw,bh=rect(c);lo=-.018
 def box(r,color,z,depth,width=bw,height=bh,dx=x,dy=y):p.box(r,color,dx,dy,z,width,height,depth)
 def rim(r,color,z,width=bw,height=bh,t=.038,depth=.085):p.border(r,color,x,y,z,width,height,t,depth)
 def rails(col='steel',z=.085,vertical=True):
  for s in [-.35,.35]:box('middle',col,z,.075,.055 if vertical else bw,bh if vertical else .055,x+s*bw if vertical else x,y if vertical else y+s*bh)
 def strips(col,n,z=.19):
  for k in range(n):box('front',col[k%len(col)],z,.029,bw/n-.009,bh,x+bw*((k+.5)/n-.5))
 def field(r,col,z,d):
  if i==18:
   # Lower right opaque rhombus within the hexagon. The same coordinates survive all stages.
   pp=[(w*.50*sin(k*pi/3),h*.50*cos(k*pi/3)) for k in range(6)]
   xy=[(0,0),pp[4],pp[3],pp[2]]
   p.plate(r,col,xy,z,d)
  else:box(r,col,z,d)
 def cavities(depth,z,timber=True,role='insulation',n=None):
  n=n or max(2,round(bw/.6));post=min(.055,bw*.045);step=bw/n
  for k in range(n):
   xx=x-bw/2+(k+.5)*step
   box(role,'d5aa53',z,depth,step-post-.003,bh,xx)
  for k in range(n+1):
   width=post if k not in [0,n] else post/2
   xx=x-bw/2+k*step+(post/4 if k==0 else -post/4 if k==n else 0)
   if timber:box('middle','wood',z,depth,width,bh,xx)
   else:
    box('middle','silver',z,depth,.005,bh,xx)
    for side in [-1,1]:box('middle','silver',z+side*(depth-.005)/2,.005,width,bh,xx)
 if i==0:
  box('front','silver',.190,.008);box('insulation','d5aa53',.134,.10);box('back','d6d9d3',.080,.008)
  for yy in [-.48,.48]:box('middle','silver',.151,.07,bw,.017,x,yy*bh)
  return p
 if i in (1,6):
  if not detail:return unit(c,variant,1)
  strips(['silver'] if i==1 else ['wood','ochre','fir'],4 if i==1 else 6);rails('wood');cavities(.145,-.08);box('sheathing','b6b7aa',.004,.014);box('membrane','65776d',-.158,.006);box('back','fir' if i==1 else 'white',-.179,.025)
  return p
 if i==18:
  pp=[(w*.50*sin(k*pi/3),h*.50*cos(k*pi/3)) for k in range(6)];xy=[(0,0),pp[4],pp[3],pp[2]]
  if not detail:
   a=unit(c,variant,1)
   # Replace the selected opaque facet without superposing the teaching layers.
   p=a
   return p
  for j in range(4):p.bar('middle','silver',xy[j],xy[(j+1)%4],.046,(.045,.24))
  for role,col,z,d in [('front','e1e3df',.185,.012),('insulation','d5aa53',.043,.14),('back','969f9d',-.038,.014)]:field(role,col,z,d)
  return p
 if i==12:
  # Precast sill and head enclose an actual through-opening. Glass is an optical fin outside.
  if detail or variant%3==0:box('front','c6c5bd',.14,.17,w*.965,h*.98)
  else:
   for xx,ww in [(-.32,.33),(.35,.28)]:box('front','c6c5bd',.14,.17,w*ww,h*.98,w*xx)
   box('back','darkglass',.043,.024,w*.405,h*.77)
   for yy in [-.44,.44]:box('front','c6c5bd',.14,.17,w*.41,h*.105,0,h*yy)
  p.blade('middle','teal',-.19*w,0,.36,.036,h*.815,.42,-.12)
  for yy in [-.31,0,.31]:box('back','steel',.213,.16,.095,.052,-.19*w,yy*h)
  return p
 if i==8:
  box('front','bdb7ab',.055,.24)
  for k in range(4):
   for j in [-1,1]:
    xx=x+bw*((k+.5)/4-.5);yy=j*bh*.26
    p.shaft('front','89877f',(xx,yy,.176),(xx,yy,.179),.016)
  box('insulation','d5aa53',-.135,.10);box('back','white',-.203,.022)
  return p
 if i==7:
  for k,(xx,yy,ww,hh) in enumerate([(-.25,0,.485,.97),(.25,.25,.485,.475),(.25,-.25,.485,.475)]):
   col=['white','red','yellow','teal','blue','white'][(k+variant)%6]
   for role,color,z,th in [('front',col,.106,.009),('sheathing','8e8572',.093,.014),('insulation','d5aa53',.062,.04),('membrane','65776d',.039,.003),('back','ba9e76',.025,.02)]:p.box(role,color,xx*w,yy*h,z,ww*w,hh*h,th)
   p.border('middle','steel',xx*w,yy*h,.055,ww*w,hh*h,.025,.078)
  rim('middle','graphite',.053,t=.053,depth=.12)
  return p
 if i==9:
  box('front',['bbae9a','a08c81','bcb5a7','949587'][variant%4],.132,.075)
  box('insulation','d5aa53',.045,.095);box('back','concrete',-.063,.115)
  for xx in [-.34,.32]:
   for yy in [-.32,.30]:p.shaft('middle','steel',(xx*bw,yy*bh,-.073),(xx*bw+.05,yy*bh,.13),.012)
  return p
 if i==19:
  for j in range(4):box('front','e0dfd5',.17,.027,bw,bh/4-.009,x,y+bh*((j+.5)/4-.5))
  rails()
 elif i==20:
  hh=bh/7
  for j in range(7):
   yy=y-bh/2+(j+.5)*hh
   for z,t in [(.204,.020),(.141,.015)]:box('front','805447',z,t,bw,hh-.007,x,yy)
   for k in range(6):box('front','925f48',.173,.05,.016,hh-.012,x+bw*(k/5-.5)*.99,yy)
   box('front','70483e',.21,.034,bw,hh*.08,x,yy-hh*.43)
   for xx in [-.36,.36]:box('middle','silver',.123,.049,.052,.045,xx*bw,yy-.38*hh)
  rails()
 elif i in [2,4,16]:
  cols={2:['aa7054','ae7554','8b5948'],4:['444b50','4e555a'],16:['97644e','ab755c']}[i]
  strips(cols,4 if i==2 else 2 if i==4 else 3)
  for k in range(4 if i==2 else 2 if i==4 else 3):
   n=4 if i==2 else 2 if i==4 else 3
   box('front',cols[k%len(cols)],.164,.062,.014,bh,x+bw*((k+.012)/n-.5))
  rails()
 elif i==5:
  box('front','b59174',.162,.045)
  for k in range(8):p.blade('front','b78c6c',((k+.5)/8-.5)*bw,0,.225,.063,bh,.17,-.12)
  rails()
 elif i==3:
  n=max(3,round(bw/.23))
  for k in range(n):box('front','darkwood',.184,.10,.10,bh,x+bw*((k+.5)/n-.5))
  rails('wood',.067,False)
 elif i==10:
  for k in range(2):
   xx=bw*(-.25+k*.50);p.meshfield('front','green',xx,0,.22,bw*.45,bh*.98,not ctx)
   for sign in [-1,1]:p.blade('front','orange' if sign<0 else 'yellow',xx+sign*bw*.217,0,.265,.023,bh*.985,.14)
  rails()
 else:
  a=unit(c,variant,1 if ctx else 2)
  p.buckets.update({k:v for k,v in a.buckets.items() if k[0] in ['front','middle']})
 if i==3:
  box('membrane','64776f',.043,.004);box('sheathing','b08f61',.032,.016)
  cavities(.28,-.116);box('back','ad936d',-.264,.015);box('finish','cbb08a',-.282,.019)
 elif i==11:
  box('insulation','d5aa53',-.032,.094);box('sheathing','a48d67',-.096,.027);box('back','b59e7c',-.121,.021)
 elif i==22:
  box('insulation','d5aa53',.008,.1016);box('sheathing','a6afa4',-.053,.017)
  cavities(.14,-.132,False,'batt');box('back','white',-.212,.016)
 else:
  thick=.115 if i not in (14,15,21,5) else .135
  field('insulation','d5aa53',-.043,thick)
  field('membrane','697e72',-.048-thick/2,.006)
  field('back','concrete' if i in [5,14,15,21] else 'd5d4c9',-.17,.113)
 return p
