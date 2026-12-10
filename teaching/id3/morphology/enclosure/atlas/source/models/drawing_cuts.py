"""Measured and proportional sections. Coordinates are read on the indicated published projection.
The short transverse cut through an element is a display convention, never a member width.
"""
from review_geometry import box,plane,piece
# Project points in source image coordinates (long edge 720 or height 430, whichever fits).
# (description, x1, x2, upper ordinate, lower ordinate); disjoint spans get separate entries.
SECTIONS={
0:[('Lower deck at the laboratory',258,477,201,204),('Intermediate laboratory floor',352,476,152,155),('Roof over collaborative space',253,378,101,111),('Roof over laboratory',379,476,101,110)],
2:[('Library floor at the reading room',251,339,324,330),('Roof west of monitor',208,272,300,305),('Roof east of monitor',319,383,300,305)],
5:[('Upper projecting concrete slab',40,94,134,145),('Lower projecting concrete slab',42,94,204,214),('Top concrete return',48,94,55,65),('Lower projecting slab at plinth',49,94,284,294)],
9:[('Gymnasium roof',185,491,48,54),('Athletic floor',191,489,166,176),('Lower floor under gymnasium',190,489,213,221),('West wing mezzanine',73,190,115,122),('East wing mezzanine',490,624,110,117)],
10:[('East teaching wing roof',551,675,101,105),('East wing, top floor',614,675,120,123),('East wing, middle floor',614,675,138,141),('East wing, lower floor',614,675,155,158),('East wing, ground floor',551,675,177,180),('East wing, basement floor',551,675,191,194)],
13:[('Lower floor',198,407,285,291),('Middle floor',198,407,252,255),('Middle floor above',198,407,218,221),('Upper floor',198,407,184,187),('Upper floor at setback',198,407,150,153),('Setback floor',272,407,116,119),('Upper roof',313,407,82,85)],
15:[('Light court roof',131,566,204,215),('Light court floor',137,474,301,307),('Basement floor',65,473,329,334),('Gallery roof',64,135,245,253),('Gallery floor',64,132,270,275)],
16:[('Tower roof at centre',341,470,65,66),('Upper floor',393,470,89,92),('Upper floor below',393,470,125,131),('Office floor',393,470,154,161),('Office floor below',393,470,184,190),('Midlevel floor',393,470,214,219),('Podium interface',393,470,244,249),('Short floor over podium',393,430,273,279),('Podium level',179,363,303,309),('Podium level below',179,363,333,340)],
19:[('Cafeteria floor at upper landing',138,327,131,137),('Classroom floor at middle landing',138,326,218,224),('Roof beside planted stair',136,177,35,41)],
20:[('Upper housing floor',130,222,86,89),('Housing floor',130,222,106,109),('Housing floor below',130,222,125,129),('Lower housing floor',130,222,145,148),('Housing base',130,222,165,168),('Parking floor in section',131,349,329,332),('Lower parking floor',131,349,348,352)],
23:[('Roof over auditorium',437,559,195,201),('Roof over galleries',100,330,196,201),('Second floor beside auditorium',101,332,234,240),('Floor of public galleries',101,332,268,272),('Auditorium stage',519,559,268,272)]
}
# Known graphic scale, in metres per plotted pixel. Other sections retain drawing proportions.
METRES={9:32*.3048/143,23:32*.3048/62,15:25*.3048/70,20:10/71}
# The Barnes sheet scale is in feet as printed by the architect; 25 is at the right mark.
def profile_samples(c):
    i=c['id'];facts=SECTIONS[i];out=[];s=METRES.get(i,8/max(p[2] for p in facts))
    west=min(p[1] for p in facts);datum=max(p[4] for p in facts)
    for name,x,x2,y,y2 in facts:
        plane(out,name+' · section cut','slab','929e9b',[((u-west)*s,(datum-v)*s,0) for u,v in [(x,y),(x2,y),(x2,y2),(x,y2)]])
    if i==15:
        for j,(xa,ya,xb,yb) in enumerate([(137,251,194,215),(334,215,392,251),(402,251,459,215),(500,215,560,251)]):
            # Only the inclined silhouette shown by the architect, with a graphic cut depth.
            ax=(xa-west)*s;bx=(xb-west)*s;ay=(datum-ya)*s;by=(datum-yb)*s
            plane(out,'Light canopy diagonal · section profile','primary','647575',[(ax,ay,0),(bx,by,0),(bx,by+.05,0),(ax,ay+.05,0)])
    return out

def footprint(c):
    """Single level surveyed in plan. Horizontal samples do not imply a storey height."""
    i=c['id'];out=[]
    if i==4:
        rings=[[(190,96),(215,70),(265,119),(240,145)],[(312,69),(385,32),(405,69),(330,106)],[(397,120),(425,106),(475,194),(446,210)]]
        for n,r in enumerate(rings):
            plane(out,['West wing','Central wing','East wing'][n]+' · floor plan','floor','899a98',[(x/36,0,y/36) for x,y in r])
    if i==17:
        for x,y in [(143,163),(250,163),(357,163),(465,163),(143,259),(465,259)]:
            box(out,'Exposed studio support · cut at plan level','primary','899a97',(x/51,0,y/51),(7/51,.12,3/51))
        for x,y,x2,y2 in [(247,192,361,193),(246,192,248,261),(360,192,362,261),(247,260,299,262),(319,260,360,262)]:
            box(out,'Enclosure of the central core · partial plan cut','middle','b0b2a9',((x+x2)/102,0,(y+y2)/102),((x2-x)/51,.12,(y2-y)/51))
    if i==12:
        # Drawn grid numbered at the top of the plant's ground-floor sheet.
        for x in [80,115,150,186,205]:
            piece(out,'Published plant grid · longitudinal axis','primary',lambda p:p.shaft('Grid axis','6e8585',(x/36,0,75/36),(x/36,0,375/36),.011,6))
        for y in [77,117,146,176,207,246,277,307,337,375]:
            piece(out,'Published plant grid · transverse axis','primary',lambda p:p.shaft('Grid axis','81918b',(80/36,0,y/36),(205/36,0,y/36),.011,6))
    if i==21:
        # Only the perimeter of the eastern storage wing is isolated here.
        pts=[(208,138),(281,138),(281,348),(216,348),(216,322),(208,322)]
        for (x,y),(u,v) in zip(pts,pts[1:]+pts[:1]):
            piece(out,'Eastern storage wing · floor perimeter','slab',lambda p:p.shaft('Perimeter','647b78',(x/29,0,y/29),(u/29,0,v/29),.015,8))
    if i==8:
        # Two separate stair cores on the sheet. Their material cannot be established from the plan alone.
        # Isolate the two egress stair outlines actually shown on the upper side of the Level 7 drawing.
        for x,y,x2,y2 in [(50,117,95,134),(300,117,334,133)]:
            for a,b in [((x,y),(x2,y)),((x2,y),(x2,y2)),((x2,y2),(x,y2)),((x,y2),(x,y))]:
                piece(out,'Level seven · stair enclosure outline','middle',lambda p:p.shaft('Plan boundary','747f7c',(a[0]/30,0,a[1]/30),(b[0]/30,0,b[1]/30),.015,8))
    return out

def zurich(members=True):
    """Four folded angles form a cruciform member. Stop at the joint to avoid inferring its bolt pattern."""
    out=[]
    if members:
        beams=[]
        for a in [0,2.38]:
            for b in [0,2.38]:
                beams.extend([('x',a,b),('y',a,b),('z',a,b)])
    else:beams=[('y',0,0)]
    for direction,a,b in beams:
        length=2.38 if members else .26
        for m in [-1,1]:
            for n in [-1,1]:
                def shape(p):
                    low=.06 if members else 0;high=length-.06 if members else length
                    def coords(u,v,t):
                        u=m*(.003+u);v=n*(.003+v)
                        if direction=='x':return (t,a+u,b+v)
                        if direction=='y':return (a+u,t,b+v)
                        return (a+u,b+v,t)
                    for x0,x1,y0,y1 in [(0,.057,0,.003),(0,.003,.003,.057)]:
                        p.prism('Folded steel angle','586b6c',[coords(x,y,low) for x,y in [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]],[coords(x,y,high) for x,y in [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]])
                piece(out,'Folded steel angle · 57 × 57 × 3 mm','primary',shape)
    return out

def enclosure_detail(c,k):
    i=c['id'];out=[]
    if i==20:
        # Architects' French key, items 1, 3, 6–11. Crop around one balcony nose.
        # Slab to insulation drawn ratio 50:25; only the insulation thickness is dimensioned.
        box(out,'Reinforced-concrete balcony · section-scaled cut','primary','aaa9a0',(0,0,-.28),(.6,.24,.56))
        box(out,'Ribbed red cedar deck · 21 mm','front','aa8667',(0,.143,-.28),(.6,.021,.55),(0,.055,0))
        box(out,'Mineral wool behind concrete return · 120 mm','insulation','c4b77b',(0,-.278,-.48),(.6,.30,.12),(0,-.035,-.04))
        if k==2:
            for dy in [-.0135,.0135]:
                box(out,'Shutter frame · 30 × 30 × 3 mm aluminium tube','secondary','82827e',(0,-.012+dy,.05),(.60,.003,.030))
            for dz in [-.0135,.0135]:
                box(out,'Shutter frame · side of square tube','secondary','82827e',(0,-.012,.05+dz),(.60,.024,.003))
        return out
    if i==11:
        # Scale the section within a local cut. No caliper thickness is assigned to gauges.
        # From street to gallery: exterior skin, insulation, ply and its laminated lining.
        zz=[.28,.245,.09,.053,.025]
        for z,title,role,col in [(zz[0],'12 ga pewter-finish stainless steel · exterior face','front','a3a9a6'),(zz[2],'Marine plywood face','back','a78b62'),(zz[3],'26 ga galvanized steel laminated to plywood','back','a7ada9')]:
            plane(out,title,role,col,[(-.34,-.44,z),(.34,-.44,z),(.34,.44,z),(-.34,.44,z)],(0,0,.03 if role=='front' else -.035))
        box(out,'Rigid insulation · thickness proportional to the detail','insulation','c9b97a',(0,0,(zz[1]+zz[2])/2),(.68,.88,zz[1]-zz[2]))
        if k==3:
            # Two embedded/attached components are identified at the foot of the stainless infill.
            box(out,'Concrete at sill · drawing cut','primary','a9aaa2',(0,-.56,.0),(.68,.18,.46))
            box(out,'Continuous steel angle · horizontal leg','secondary','596b6b',(0,-.461,.10),(.68,.012,.15))
            box(out,'Continuous steel angle · vertical leg','secondary','596b6b',(0,-.419,.033),(.68,.096,.012))
        return out
    if i==9:
        # Two parallel section cuts on the architect's sheet. Wall gaps are visible glazing bays.
        for n,(xx,rows) in enumerate([(0,[(31,142),(224,389)]),(.9,[(30,71),(142,226),(304,389)])]):
            for a,b in rows:
                box(out,'Insulated precast at section '+str(n+1),'front','b4b9ad',(xx,(389-(a+b)/2)*.012,0),(.08,(b-a)*.012,.24))
            for y in ([143,224] if n==0 else [38,226,304]):
                box(out,'Adjacent floor cut '+str(n+1),'slab','859289',(xx-.17,(389-y)*.012,0),(.27,.037,.24))
        return out
    if i==15 and k==3:
        # Independent published section for reference; stone dimensions from Barnes.
        box(out,'Limestone face · 3 in','front','c7bba1',(0,0,.0),(.66,.56,.0762),(0,0,.04))
        plane(out,'Air gap · inner boundary','secondary','a6aaa4',[(-.33,-.28,-.065),(.33,-.28,-.065),(.33,.28,-.065),(-.33,.28,-.065)])
        box(out,'Rigid insulation · relative depth','insulation','c7b783',(0,0,-.103),(.66,.56,.071),(0,0,-.03))
        box(out,'CMU backing · clipped section','back','afb2aa',(0,0,-.209),(.66,.56,.137),(0,0,-.085))
        return out
    return out

def olver_enclosure():
    # The wall sequence is visible in the university's north elevation installation photographs.
    # Sheet surfaces and the Z mid-plane carry no implied fabrication gauge.
    out=[]
    for z,title,role,col,shift in [(-.17,'Glass-mat gypsum sheathing','back','c5b990',-.09),(-.166,'Air barrier on sheathing','membrane','596a68',-.035),(.095,'Copper-coloured aluminium face','front','a67d60',.27)]:
        plane(out,title,role,col,[(-.43,-.48,z),(.43,-.48,z),(.43,.48,z),(-.43,.48,z)],(0,0,shift))
    box(out,'Exterior insulation · depth uncalibrated','insulation','beb083',(0,0,-.082),(.70,.82,.14),(0,0,.035))
    for x in [-.37,.37]:
        yz=[(x,-.16),(x+.055,-.16),(x+.055,.035),(x+.115,.035)]
        for (x1,z1),(x2,z2) in zip(yz,yz[1:]):
            plane(out,'Fibreglass Z-clip · schematic section','secondary','7d8274',[(x1,-.10,z1),(x2,-.10,z2),(x2,.10,z2),(x1,.10,z1)],(0,0,.09))
    plane(out,'Horizontal furring · mounting face','secondary','89938e',[(-.43,-.03,.055),(.43,-.03,.055),(.43,.03,.055),(-.43,.03,.055)],(0,0,.16))
    return out
