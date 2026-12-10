"""Structural studies registered to the project sheets in each case's evidence list.

Image coordinates below refer to sheets resized to 900 pixels wide, except for the
Calgary vector contours, which retain the coordinate system stored in their file.
Line widths used to display axes and outline traces carry no section-size information.
"""
import json

import numpy as np
from shapely.geometry import Polygon, box as rectangle
from shapely.ops import unary_union

from records import ROOT
from review_geometry import box, piece, plane, regions

def trace(out, name, points, radius, color='778885', role='primary'):
    def draw(parts):
        for start, end in zip(points, points[1:]):
            parts.shaft(name, color, start, end, radius, 8)
    piece(out, name, role, draw)

def calgary():
    floors = json.loads((ROOT / 'calgary-floors.json').read_text())
    middle = floors[1]
    ox, oy, span = middle['registration']
    def centers(row):
        return np.array([list(Polygon(ring).centroid.coords)[0] for ring in row['columnFootprints']])
    target = centers(middle)
    heights = []
    out = []
    for row in floors:
        points = centers(row)
        centered = points - points.mean(axis=0)
        factor = np.sum(centered * (target - target.mean(axis=0))) / np.sum(centered**2)
        dx, dy = target.mean(axis=0) - factor * points.mean(axis=0)
        height = 12 * row['sectionLevel'] / row['sectionSpan']
        heights.append(height)
        def project(x,y):
            return ((factor*x+dx-ox)*12/span, height, (factor*y+dy-oy)*12/span)
        name = f"Level {row['level']} · floor and atrium outlines"
        piece(out,name,'slab',lambda p:regions(p,name,'b5c3bb',[[row['perimeter'],row['atrium']]],project))
    # The column symbol defines its visible envelope; its internal section is undetailed.
    for index, ring in enumerate(middle['columnFootprints'],1):
        name = f'Column {index:02d} · coincident footprint on levels 2, 3 and 4'
        def at(height):
            return lambda x,y:((x-ox)*12/span,height,(y-oy)*12/span)
        piece(out,name,'primary',lambda p:regions(p,name,'796e60',[[ring]],at(heights[0]),at(heights[-1])))
    return out

def spiez_plan():
    out=[]
    outlines=[
        ('Ground floor',[(222,194),(550,111),(552,193),(389,252),(349,335),(400,401),(375,457),(240,442)]),
        ('First floor',[(205,202),(529,121),(534,199),(370,256),(331,341),(382,407),(356,463),(224,449)])]
    for idx,(name,pts) in enumerate(outlines):
        ox,oz = pts[0]
        height = idx*(238-190)*10/(875-759)
        xyz=[((x-ox)*10/75,height,(y-oz)*10/75) for x,y in pts]
        trace(out,name+' · exterior perimeter at floor datum',xyz+[xyz[0]],.045)
    return out

def spiez_floor():
    out=[]
    def sheet(name,bottom,thick,col):
        box(out,name,'slab',col,(0,bottom+thick/2,0),(.40,thick,.30))
    sheet('Lower three-ply sheet · 40 mm',0,.040,'cfb78e')
    box(out,'Timber box rib · 100 × 320 mm','primary','ad865c',(0,.20,-.10),(.40,.320,.100))
    box(out,'Sand-lime chippings · 140 mm within the cavity','middle','b0a895',(0,.110,.050),(.40,.140,.20))
    z=.360
    for name,t,col in [('Upper three-ply sheet · 27 mm',.027,'cfb78e'),('Gypsum fibreboard · 15 mm',.015,'d8d5cc'),('Impact sound insulation · lower 20 mm',.020,'b3a06c'),('Impact sound insulation · upper 20 mm',.020,'c9b77e'),('Granolithic finish · 90 mm',.090,'bcbab1')]:
        sheet(name,z,t,col)
        z+=t
    return out

def erie():
    out=[]
    s=32*.3048/(802-610)
    sy=(32+1/12)*.3048/(323-142)
    def surface(name,x1,x2,y1,y2,row):
        h=(323-row)*sy
        plane(out,name,'slab','acbdb3' if row>100 else '8c9b98',
              [((x-75)*s,h,(y-657)*s) for x,y in [(x1,y1),(x2,y1),(x2,y2),(x1,y2)]])
    surface('Gym · playing-floor footprint',245,632,660,926,207)
    surface('West side bay · fourth-floor datum',75,244,660,926,142)
    surface('East side bay · fourth-floor datum',633,825,660,926,142)
    surface('High roof over gym · projected footprint',245,632,660,926,65)
    return out

def mjo_crown():
    out=[]
    def elevation(label,x0,x1,width,lines,short=False):
        for n,line in enumerate(lines):
            pts=[]
            for x,y in line:
                v=(x-x0)*width/(x1-x0)
                h=(267-y)*17/(267-107)
                pts.append((35.9,h,v) if short else (v,h,0))
            trace(out,label+' · axis '+str(n+1),pts,.09,'ae8e69')
    long=[[(x,267),(x,107)] for x in (122,195,408,480)]
    long += [[(122,y),(480,y)] for y in (169,225)]
    long += [[(122,225),(178,267)],[(428,267),(480,225)],[(122,107),(480,107)]]
    short=[[(747,267),(747,164)],[(823,267),(823,225)],[(671,107),(823,225)]]
    short += [[(671,169),(747,169)],[(671,225),(823,225)]]
    short += [[(748,225),(801,267)]]
    elevation('Long elevation · roof crown',122,480,35.9,long)
    elevation('End elevation · roof crown',671,823,15.3,short,True)
    return out

def tortosa_section():
    # Restrict the reconstruction to a single unbroken portion of the wall section.
    out=[]
    def area(name,col,x1,y1,x2,y2,role):
        plane(out,name,role,col,[((x-98)*.01,(464-y)*.01,0) for x,y in [(x1,y1),(x2,y1),(x2,y2),(x1,y2)]])
    area('Cast-in-place waffle floor · 320 mm; cropped cut', '9ea7a2',128,432,211,464,'slab')
    area('Inner wall · at the floor junction','a8ada5',128,464,149,524,'primary')
    area('Outer screen line · local section at this floor','ae8b72',99,435,102,524,'front')
    return out

def ateliers_elevation():
    # Negative shapes touching an edge remain open to that edge after subtraction.
    out=[]
    wall=rectangle(159,138,739,498).difference(unary_union([rectangle(*r) for r in
        [(159,350,261,419),(295,155,398,339),(636,155,739,260),(533,350,671,419),(363,429,500,498)]]))
    rings=[list(wall.exterior.coords)]+[list(h.coords) for h in wall.interiors]
    name='Atelier A1 · northwest elevation and five openings'
    piece(out,name,'front',lambda p:regions(p,name,'adb5b6',[rings],lambda x,y:((x-159)/48.,(498-y)/48.,0.)))
    return out

STRUCTURES={3:spiez_plan,5:tortosa_section,6:mjo_crown,9:erie,18:calgary}

def crac():
    out=[]
    scale=5/(773-658)
    def strip(label,pts,width):
        upper=[((x-259)*scale,(525-y)*scale,0) for x,y in pts]
        for a,b in zip(upper,upper[1:]):
            plane(out,label,'slab','687a76',[a,b,(b[0],b[1]-width,0),(a[0],a[1]-width,0)])
    for i,y in enumerate([177,235,293,351,409,467]):
        strip(f'Floor {6-i} · stair, landing and deck in section',[(280,y+27),(298,y+27),(335,y),(516,y)],.11)
    strip('Roof · cut face',[(259,115),(519,115)],.20)
    strip('Extension stair and landing',[(516,467),(570,467),(604,488),(642,488),(677,507)],.10)
    return out

def south_mountain():
    out=[]
    s=1/40
    def path(name,pts):
        trace(out,name,[(x*s,(237-y)*s,0) for x,y in pts],.018)
    path('Southeast section 1 · split roof and two monitors',[(276,165),(342,165),(342,128),(408,128),(408,166),(475,166),(475,146),(542,146),(542,166),(574,166)])
    for n,(x,x2,y) in enumerate([(276,409,201),(475,509,201),(541,609,201),(276,608,237)]):
        path('Section 1 · floor edge '+str(n+1),[(x,y),(x2,y)])
    return out

def barnes():
    out=[]
    sp=.3048*25/(852-751)
    ss=.3048*25/(828-734)
    def in_plan(x,y,h):
        return ((x-200)*sp,h,(y-197)*sp)
    def in_section(x,y):
        return ((831-200)*sp-(x-84)*ss,(407-y)*ss,0)
    def perimeter(name,pts,h):
        xyz=[in_plan(x,y,h) for x,y in pts]
        trace(out,name,xyz+[xyz[0]],.035)
    level=(407-365)*ss
    perimeter('Collections gallery · level 2 outer perimeter',[(244,234),(723,234),(723,345),(244,345)],level)
    perimeter('Pavilion · level 2 outer perimeter',[(200,33),(831,33),(831,265),(736,265),(736,130),(200,130)],level)
    roof=[(114,135),(736,135),(736,229),(114,229)]
    plane(out,'Light canopy · projected roof perimeter','slab','a9b8b2',[in_plan(x,y,(407-276)*ss) for x,y in roof])
    for n,(x,y,u,v) in enumerate([(183,344,267,291),(455,291,535,344),(537,344,619,291),(676,291,753,342)]):
        trace(out,'Canopy diagonal in section B–B · '+str(n+1),[in_section(x,y),in_section(u,v)],.055,'647773')
    return out

def arizona():
    out=[]
    from surveyed_context import Sheet
    sheet=Sheet(out,'survey-plan',.3048*32/(755-660),(104,235))
    footprints=[
        ('West stair enclosure',[(104,280),(104,245),(199,245),(220,276),(198,281)]),
        ('Mechanical enclosure 1',[(234,279),(234,251),(309,250),(315,278)]),
        ('Mechanical enclosure 2',[(330,278),(340,250),(354,251),(385,259),(385,279)]),
        ('Mechanical enclosure 3',[(411,279),(401,253),(463,235),(477,235),(489,279)]),
        ('Service enclosure',[(513,279),(505,261),(515,245),(588,245),(588,279)]),
        ('Stair enclosure at end of service range',[(626,279),(626,245),(700,245),(700,279)])]
    for name,pts in footprints:
        sheet.boundary('Level 7 · '+name,pts)
    return out

def level_three():
    out=[]
    pts=[(80,124),(429,124),(429,318),(637,318),(710,134),(777,162),(664,446),(354,446),(354,250),(210,250),(210,446),(80,446)]
    name='Level 03 · three wings and open courts'
    piece(out,name,'slab',lambda p:regions(p,name,'a5b4aa',[[pts]],lambda x,y:((x-80)/50,0,(y-124)/50)))
    return out

def springsteen():
    out=[]
    s=32*.3048/(137-54)
    def outline(name,pts):
        xyz=[((x-278)*s,0,(y-149)*s) for x,y in pts]
        trace(out,name,xyz+[xyz[0]],.033)
    outline('Upper gallery gallery wing · exterior boundary',[(548,150),(819,150),(819,348),(548,348)])
    for y1,y2 in [(150,234),(264,348)]:
        outline('Light well marked open to below',[(494,y1),(548,y1),(548,y2),(494,y2)])
    plane(out,'Connecting bridge between the two light wells','slab','a8b7af',[((x-278)*s,0,(y-149)*s) for x,y in [(494,234),(548,234),(548,264),(494,264)]])
    return out

STRUCTURES.update({1:crac,2:south_mountain,8:arizona,13:level_three,15:barnes,23:springsteen})

def calgary_developed():
    out=[]
    rr=json.loads((ROOT/'calgary-developed-lines.json').read_text())
    # Adjacent raster contours can touch after polygon simplification. Repair the
    # joint field before triangulating so all the enclosed glazing fields stay open.
    from shapely import get_parts
    rings=[]
    for loops in rr:
        area=Polygon(loops[0],loops[1:]).buffer(0)
        for polygon in get_parts(area):
            rings.append([list(polygon.exterior.coords)]+[list(h.coords) for h in polygon.interiors])
    name='Architect’s developed elevation · drawn panel joints'
    piece(out,name,'primary',lambda p:regions(p,name,'465c60',rings,lambda x,y:(x/75,-y/75,0)))
    return out

def calgary_unit():
    # Direct trace of the first cell in the architect's motif-family drawing.
    # Same pixel scale as the named 900-wide sheet, retaining its asymmetric junction.
    upper_left,top,cut,upper_right=(37,67),(97,32),(126,49),(156,67)
    lower_right,bottom,lower_left,elbow=(156,135),(97,169),(37,135),(97,101)
    fields=[
        ('Top quadrilateral','c9c7b9',[upper_left,top,cut,elbow]),
        ('Left rhombus','87a1ad',[upper_left,elbow,bottom,lower_left]),
        ('Right pentagon','aebabc',[elbow,cut,upper_right,lower_right,bottom])]
    out=[]
    for name,col,pts in fields:
        piece(out,name,'front',lambda p:regions(p,name,col,[[pts]],lambda x,y:((x-97)/50,(101-y)/50,0)))
    return out
