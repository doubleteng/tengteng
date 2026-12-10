"""Project geometry keyed to the drawings embedded beside each stage. Y up; Z exterior."""
import json, math, re
from pathlib import Path
import numpy as np
from shapely import constrained_delaunay_triangles, make_valid, get_parts
from shapely.geometry import Polygon
from geometry import Parts
from connections import elem
from records import ROOT,SITE

def piece(out,title,role,draw,move=(0,0,0)):
    p=Parts(); draw(p)
    if p.buckets:out.append(elem((title,len(out)),p,role,title,move=move))
def box(out,label,role,color,center,size,move=(0,0,0)):
    piece(out,label,role,lambda p:p.box(label,color,*center,*size),move)
def plane(out,label,role,color,pts,move=(0,0,0)):
    piece(out,label,role,lambda p:p.shape(label,color,pts,[(0,i,i+1) for i in range(1,len(pts)-1)]),move)
def regions(p,label,col,regions,point,end=None):
    """Triangulate the actual ink polygons, retaining holes and concave returns."""
    for rings in regions:
        if len(rings[0])<3:continue
        geo=make_valid(Polygon(rings[0],rings[1:]))
        for polygon in get_parts(geo):
            if polygon.geom_type!='Polygon' or polygon.area<.025:continue
            for tri in constrained_delaunay_triangles(polygon).geoms:
                xy=list(tri.exterior.coords)[:3]
                p.shape(label,col,[point(*v) for v in xy],[(0,1,2)])
                if end:p.shape(label,col,[end(*v) for v in xy],[(2,1,0)])
            if end:
                for ring in [polygon.exterior,*polygon.interiors]:
                    xy=list(ring.coords)
                    for a,b in zip(xy,xy[1:]):
                        p.shape(label,col,[point(*a),point(*b),end(*b),end(*a)],[(0,1,2),(0,2,3)])

def spiez(floor=False):
    out=[]
    if floor:
        # Detail 3, p. 496. Cut one rib with its sheets: transverse extent is the rib width.
        z=0
        for name,t,d,col in [('Three-ply lower sheet',.040,.10,'d4be93'),('Timber box rib',.320,.10,'b79667'),('Three-ply upper sheet',.027,.10,'d4be93'),('Gypsum fibreboard',.015,.10,'d6d4cc'),('Impact insulation',.020,.10,'cbb96f'),('Granolithic finish',.090,.10,'b4b2a9')]:
            box(out,name,'slab' if 'rib' not in name else 'primary',col,(0,z+t/2,0),(.46,t,d));z+=t
        return out
    # One cropped jamb; the presentation cut is 340 x 480 mm. Only cited thicknesses set Z.
    z=0
    def layer(title,col,t,role='back',w=.340,h=.48,x=0,shift=0):
        nonlocal z
        box(out,title,role,col,(x,0,z+t/2),(w,h,t),(0,0,shift));z+=t
    layer('Three-ply inner sheet · 19 mm','cfbb98',.019,shift=-.12)
    layer('OSB · 15 mm','b18c5e',.015,shift=-.09)
    box(out,'60 × 280 mm timber post','middle','af8c63',(-.14,0,z+.14),(.060,.48,.280))
    box(out,'Insulation between posts · 280 mm','insulation','c8b576',(.030,0,z+.14),(.280,.48,.280));z+=.28
    layer('Wood fibreboard · 16 mm','b59c78',.016,'sheathing',shift=.045)
    plane(out,'Wind paper','membrane','655f55',[(-.17,-.24,z),(.17,-.24,z),(.17,.24,z),(-.17,.24,z)],(0,0,.075))
    layer('30 × 50 mm batten','997b5d',.030,'secondary',w=.05,shift=.12)
    box(out,'Cross-batten · 30 × 50 mm','secondary','9f805e',(0,0,z+.015),(.34,.050,.03),(0,0,.15));z+=.03
    layer('Vertical spruce boarding · 20 mm','89755f',.020,'front',shift=.19)
    box(out,'60 × 60 × 20 mm spacer','middle','565654',(0,0,z+.010),(.060,.060,.020),(0,0,.23));z+=.020
    box(out,'100 × 100 mm spruce strip','front','746451',(0,0,z+.05),(.100,.48,.100),(0,0,.29))
    return out

def tortosa(keys):
    out=[];spec=json.loads((ROOT/'tortosa-profiles.json').read_text())
    offset=0
    for k in keys:
        d=spec[k];rr=d['profiles'];xs=[x for rings in rr for loop in rings for x,y in loop];zs=[y for rings in rr for loop in rings for x,y in loop];s=d['width']/(max(xs)-min(xs));ox=(min(xs)+max(xs))/2;oz=min(zs)
        name={'corner':'Cast corner return','ribbed':'Ribbed closed GRC panel','open':'Open GRC screen fins'}[k]
        b=offset
        piece(out,name,'front',lambda p:regions(p,name,'b59076',rr,lambda x,y:((x-ox)*s+b,0,(y-oz)*s),lambda x,y:((x-ox)*s+b,3.48,(y-oz)*s)))
        offset+=1.32
    return out

def ohio():
    # Axonometric ratios, three clamp elevations, no fabricated dimensions are assigned.
    out=[];box(out,'Precast edge · local cut','primary','d5d2c9',(-.15,0,-.13),(.30,1.35,.26))
    plane(out,'Dichroic glass fin','front','8baeb8',[(0,-.61,0),(0,-.61,.83),(0,.61,.83),(0,.61,0)],(.14,0,.10))
    for y in [-.47,0,.47]:
        box(out,'Clamp plate at the glass edge','secondary','969fa1',(.018,y,.153),(.034,.12,.306))
        piece(out,'Visible through-fixing','fixing',lambda p:p.shaft('Through-fixing','6d7475',(-.014,y,.245),(.044,y,.245),.021,16))
    return out

def material_sample(c):
    out=[];i=c['id']
    if i==1:
        # The measured interstice is distinct from the insulation that travels in the cassette.
        for z,n,col in [(0,'Existing facade datum','999d96'),(.60,'Prefabricated cassette datum','b09170')]:
            plane(out,n,'middle' if z else 'primary',col,[(-.55,-.65,z),(.55,-.65,z),(.55,.65,z),(-.55,.65,z)])
    elif i==4:
        box(out,'Solid aluminium plate · 1/8 in','front','757979',(-.12,0,0),(.20,.25,.003175))
        box(out,'Aluminium composite panel · 4 mm','middle','abadab',(.12,0,0),(.20,.25,.004))
    elif i==15:box(out,'Ramon Gray limestone · 3 ft × 5 ft × 3 in','front','c7bba1',(0,0,0),(1.524,.9144,.0762))
    elif i==6:
        # The engineer gives both rectangular dimensions. The displayed end cut is 0.30 m long.
        box(out,'Glulam corner column · 1,485 × 625 mm','primary','b38e63',(0,0,0),(1.485,.30,.625))
    elif i==0:
        # These planes are setting-out lines, not profiles of rolled steel.
        w,h=2.7432,.9144
        for n in range(3):plane(out,'9 ft × 3 ft panel '+str(n+1),'focus' if n==1 else 'front','b4b8b4',[(n*w,0,0),((n+1)*w,0,0),((n+1)*w,h,0),(n*w,h,0)],(0,0,.28) if n==1 else (0,0,0))
        for n in range(7):
            x=n*w/2;piece(out,'Vertical girt centreline · 4 ft 6 in centres','secondary',lambda p:p.bar('Girt centreline','4b5859',(x,0),(x,h),.022,(-.01,.012)))
    return out

def calgary_infill(c):
    # Preserve the photographed infill polygons and stack joint. No backpan or cache of presumed seats.
    from calgary_pattern import panel_layers
    return [e for e in panel_layers(True) if e.role in ('front','glazing','spacer')]

def frame(c):
    i=c['id'];out=[]
    if i==22:
        d=json.loads((ROOT/'olver-s102.json').read_text())
        for name,records in d.items():
            def draw(p):
                for verts,faces in records:
                    p.shape(name,'717f82' if any(w in name.lower() for w in ['steel','tension','transfer']) else 'b49773',verts,faces)
            piece(out,name,'primary',draw)
        return out
    if i==7:
        from drawing_cuts import zurich
        return zurich()
    if i==14:
        pts=[(133,108),(152,97),(172,86),(191,74),(210,64),(216,86),(222,107),(228,129),(234,151),(212,151),(190,151),(168,151),(146,151),(139,130)]
        # Unit = one column bay. Section: adjacent axes at x=272/321, plinth and soffit at y=237/212.
        for x,y in pts:
            a=((x-182)/22.3,0,(y-107)/22.3);b=(a[0],25/49,a[2])
            piece(out,'Plaza column · ground plan and section A–A','primary',lambda p:p.shaft('Column','b5b4aa',a,b,2/22.3,24))
        return out
    if i==6:
        # Plan span 37 m from the engineer. Use points actually present on the office plan.
        for x in [132,412]:
            for y in [120,207]:
                box(out,'Interior office-level glulam column footprint','primary','bc966e',((x-271)*37/500,2.0,(y-163)*37/500),(.74,4.0,.81))
        # Two other interior positions are drawn on the southern line, not on the northern one.
        for x in [227,317]:
            box(out,'Interior office-level column · southern line','primary','bc966e',((x-271)*37/500,2.0,(207-163)*37/500),(.74,4.0,.81))
        return out
    if i==3:return spiez(True)
    raise ValueError("Missing structural study for "+c["slug"])

def located_structure(c):
    i=c['id'];out=[]
    if i==1:
        # The plan and transverse section carry the same 0–5 m graphic scale (67 pixels).
        # A narrow section through one solid floor, away from the stair. Its width is only a drawing cut.
        s=5/67
        for n,y in enumerate([274,240,206,172,138,104]):
            z=(308-y)*s
            plane(out,'Existing floor '+str(n+1)+' · transverse cut edge','slab','9da59e',[(0,z,0),(100*s,z,0),(100*s,z-.12,0),(0,z-.12,0)])
        for x in [0,100*s]:
            piece(out,'Section datum at the floor end','overview',lambda p:p.bar('Section datum','535f60',(x,0),(x,(308-69)*s),.025,(0,.012)))
        for z in [0,.60]:
            x=100*s+z
            plane(out,'Cassette face datum' if z else 'Original enclosure datum','front' if z else 'middle','ad946c' if z else 'a7afad',[(x,(308-240)*s,0),(x,(308-69)*s,0),(x,(308-69)*s,-.42),(x,(308-240)*s,-.42)])
        return out
    if i==11:
        # A single 20-foot square edge bay. Z and beam lines are scaled from "section 1".
        # The tapered heads are cut profiles only; their unshown out-of-plane shape stays open.
        span=6.096;s=span/(560-501);base=155
        for x in [0,span]:
            for z in [0,span]:
                piece(out,'Column axis in the gallery bay','primary',lambda p:p.shaft('Column centreline','737e80',(x,0,z),(x,(base-53)*s,z),.018,8))
        for py in [155,88]:
            h=(base-py)*s
            for a,b in [((0,h,0),(span,h,0)),((span,h,0),(span,h,span)),((span,h,span),(0,h,span)),((0,h,span),(0,h,0))]:
                piece(out,'Floor framing axis','slab',lambda p:p.shaft('Floor centreline','87908b',a,b,.024,8))
        for x in [0,span]:
            pts=[(x+(xx-501)*s,(base-yy)*s,0) for xx,yy in [(492,38),(510,38),(508,44),(503,53),(499,53),(494,44)]]
            plane(out,'Roof head · section profile','primary','a9aba6',pts)
        return out
    if i==18:
        # Register each source sheet independently; both contours use the same transform.
        for row in json.loads((ROOT/'calgary-floors.json').read_text()):
            ox,oy,span=row['registration'];pitch=12/span;height=12*row['sectionLevel']/row['sectionSpan']
            label='Level '+str(row['level'])+' · slab perimeter and atrium'
            def project(x,y):return ((x-ox)*pitch,height,(y-oy)*pitch)
            piece(out,label,'slab',lambda p:regions(p,label,'a8b4ad',[[row['perimeter'],row['atrium']]],project))
        return out
    from drawing_cuts import profile_samples,SECTIONS,footprint
    if i in SECTIONS:return profile_samples(c)
    if i in (4,8,12,17,21):return footprint(c)
    return frame(c)
