"""Architectural traces in source-sheet coordinates (each image normalized to 900 px wide).
A plan is X/Z and a section is X/Y. Sheet.scale converts pixels to the declared model
units. Only depth between separately documented levels may be passed to a plan solid.
"""
from dataclasses import dataclass
from review_geometry import piece, regions
from registered_studies import trace
from shapely.geometry import Polygon

FLOOR='adbdb2'
FRAME='586e70'
TIMBER='ad8a64'
SKIN='a78b72'

def rect(x,y,u,v):
    return [(x,y),(u,y),(u,v),(x,v)]

@dataclass
class Sheet:
    out: list
    key: str
    scale: float
    origin: tuple
    vertical: bool = False
    def point(self,p,level=0):
        x=(p[0]-self.origin[0])*self.scale
        y=(p[1]-self.origin[1])*self.scale
        return (x,-y,level) if self.vertical else (x,level,y)
    def area(self,name,outer,holes=(),level=0,top=None,color=FLOOR,role='slab'):
        rings=[outer,*holes]
        polygon=Polygon(outer,holes)
        if not polygon.is_valid or polygon.area<=0:
            raise ValueError(f'Invalid trace on {self.key}: {name}')
        label=name+' ['+self.key+']'
        def draw(parts):
            start=lambda x,y:self.point((x,y),level)
            end=None if top is None else lambda x,y:self.point((x,y),top)
            regions(parts,label,color,[rings],start,end)
        piece(self.out,label,role,draw)
    def line(self,name,points,level=0,color=FRAME,width=.9,role='primary'):
        label=name+' ['+self.key+']'
        trace(self.out,label,[self.point(p,level) for p in points],self.scale*width/2,color,role)
    def boundary(self,name,points,level=0):
        self.line(name,points+[points[0]],level)
    def bar(self,name,x,y,u,v,level=0,color=FLOOR):
        self.area(name,rect(x,y,u,v),level=level,color=color)
    def axis_up(self,name,p,low,high):
        label=name+' ['+self.key+']'
        trace(self.out,label,[self.point(p,low),self.point(p,high)],self.scale*.50)

def models_for(i):
    from surveyed_buildings import BUILDINGS
    out=[]
    BUILDINGS[i](out)
    if not out:raise ValueError('No surveyed geometry for '+str(i))
    return out
