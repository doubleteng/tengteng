"""Detail profiles registered to architect/manufacturer drawings. Section cut lengths
are display crops, separate from dimensions of the installed assemblies.
"""
import json
from shapely.geometry import Polygon,box as clip_box
from records import ROOT
from surveyed_context import Sheet,rect,FRAME,FLOOR,TIMBER,SKIN
from review_geometry import piece,regions

def arizona_louver():
    out=[]
    rings=json.loads((ROOT/'louver-p2.json').read_text())
    p=Sheet(out,'louver-section',(11+5/8)*.0254/(486-76),(76,265),True)
    p.area('P2 fired terracotta · 45 mm section sample',rings[0],rings[1:],top=.045,color='b16249',role='front')
    return out

def calgary_motif():
    out=[]
    q=Sheet(out,'family',1/50,(97,101),True)
    ul,tip,mid,ur,lr,base,ll,c=(37,67),(97,32),(126,49),(156,67),(156,135),(97,169),(37,135),(97,101)
    # The photographed stack seam meets the two lower shoulders and cuts both adjoining infills.
    for name,points,col in [('Upper field',[ul,tip,mid,c],'c8c8be'),('Left field',[ul,c,base,ll],'8697a0'),('Right field',[c,mid,ur,lr,base],'697e89')]:
        field=Polygon(points)
        for label,box in [('above joint',clip_box(0,0,200,135)),('below joint',clip_box(0,135,200,190))]:
            part=field.intersection(box)
            if part.area:
                q.area(name+' · '+label,list(part.exterior.coords),color=col,role='front')
    q.line('Horizontal seam in selected street motif',[(37,135),(156,135)],level=.002,color='465b60',width=1.05,role='joint')
    return out

def yale(k):
    out=[]
    # Fig. "Typical wall panel details" is drawn with breaks. Use the bottom, uninterrupted
    # infill-to-structure cut. The bar at the foot reads 0–2 inches in the 533-wide copy.
    q=Sheet(out,'pa-detail',2*.0254/(466-419),(196,780),True)
    def face(name,pts,col,role='back'):
        q.area(name,pts,top=.10,color=col,role=role)
    face('Opaque bay · rigid insulation at lower panel',[(199,686),(270,686),(270,727),(259,737),(199,737)],'cbb781','insulation')
    face('Marine plywood · edge at sill',[(274,686),(289,686),(289,715),(274,722)],'ad8c64')
    q.line('12 ga stainless steel face and folded return',[(196,686),(196,739),(244,739),(244,745)],width=1.4,color='80908f')
    q.line('26 ga galvanized facing laminated to plywood',[(291,686),(291,716),(274,722)],width=.8)
    if k==3:
        face('Concrete floor edge · cut beside lower anchor',[(279,730),(306,731),(306,798),(218,798),(218,785),(266,781)],'adafa5','primary')
        q.line('Continuous steel angle · lower visible profile',[(246,744),(246,777),(219,777)],width=1.5)
        q.line('Continuous structural tee · visible edge at folded skin',[(243,737),(263,737),(263,750)],width=1.5)
        q.line('Underside return of outer stainless sheet',[(244,779),(84,783),(84,873)],width=1.2,color='81918e')
    return out

def barnes_detail():
    out=[]
    # 728-wide version of the independent wall section. A 2 ft bar spans 111 pixels.
    q=Sheet(out,'stone-section',.6096/111,(262,936),True)
    def member(text,pts,col,role):
        q.area(text,pts,top=.16,color=col,role=role)
    # A vertical break immediately above the panel prevents reading its full height.
    member('Limestone · cut with two rear kerfs',[(262,625),(276,625),(276,689),(270,689),(270,685),(266,685),(266,697),(270,697),(270,693),(276,693),(276,838),(270,838),(270,835),(266,835),(266,846),(270,846),(270,843),(276,843),(276,897),(262,897)],'c3b59c','front')
    member('Continuous rigid insulation',rect(295,625,309,936),'c5b57a','insulation')
    member('CMU backing · section envelope',rect(311,625,344,936),'aaa9a0','back')
    member('Floor slab beside reflecting pool · cropped',rect(296,937,500,1001),'abafa7','slab')
    q.line('Hanging connection at upper kerf',[(267,690),(278,690),(278,644),(306,644)],width=1.3)
    q.line('Waterproofing and pool edge',[(293,935),(293,881),(278,881),(278,897),(263,897)],width=1.3)
    return out

def shutter(k):
    out=[]
    # 906-wide architect's detail. Mineral wool (key 7) is dimensioned 120 mm.
    q=Sheet(out,'2',.12/(662-604),(273,210),True)
    def part(label,pts,col,role):
        q.area(label,pts,top=.14,color=col,role=role)
    part('Cantilevered concrete balcony',[(273,109),(624,109),(624,210),(289,210),(286,205),(280,210),(273,210)],'a6aaa2','primary')
    part('Concrete slab and downstand behind insulation',[(665,109),(882,109),(882,210),(767,210),(767,361),(665,361)],'a6aaa2','primary')
    part('Mineral wool · 120 mm below thermal break',rect(604,210,662,355),'c9ba80','insulation')
    part('Slab-edge thermal break · key 5',rect(626,109,662,209),'c4a574','middle')
    # Top surface is 21 mm above its underside in the written key. It sits on the two battens.
    deck_y=95-.021/q.scale
    part('Grooved red cedar deck · 21 mm',rect(279,deck_y,560,95),'ad8966','front')
    for x in [319,524]:part('Deck support at drawn section',rect(x,95,x+35,109),'a48a6c','secondary')
    if k==2:
        q.line('Folded aluminium edge flashing · profile',[(272,102),(272,78),(296,78)],width=1.0,color='839392')
    else:
        q.line('Shutter guide at balcony edge · visible profile',[(258,105),(268,105),(268,158),(257,158),(257,181)],width=1.4)
        q.line('Lower shutter track · visible return',[(248,241),(259,241),(265,233),(265,211)],width=1.2)
    return out


def osu(k):
    # Rectify the elevation of the glass face from the architect's axonometric.
    # These are face outlines. The drawing gives no through-depths or bolt sizes.
    out=[]
    q=Sheet(out,'2',1/140,(0,0),True)
    def front(x,y):
        return (x-720, y-121-(x-720)*(157/279))
    glass=[front(x,y) for x,y in [(720,121),(999,278),(999,684),(720,526)]]
    q.area('Dichroic glass fin · projected face',glass,color='9bbfc1',role='front')
    if k==3:
        for j in range(3):
            y=[139,295,452][j]
            outer=[front(x,z) for x,z in [(718,y),(820,y+59),(820,y+97),(718,y+39)]]
            q.boundary('Clamp '+str(j+1)+' · perimeter on glass face',outer,.006)
    return out

def erie(k):
    # Two cuts on one architect's sheet. Positions and returns follow the visible linework.
    out=[]
    q=Sheet(out,'2',1/90,(74,680),True)
    for n,face in enumerate([[(74,53),(104,53),(104,246),(97,246),(97,251),(91,251),(91,108),(74,108)],
        [(91,394),(104,394),(104,529),(91,529)],[(91,530),(104,530),(104,621),(91,621)],
        [(91,622),(104,622),(104,678),(91,678)],[(215,53),(229,53),(229,123),(223,123),(223,126),(215,126)],
        [(215,246),(229,246),(229,393),(215,393)],[(215,621),(229,621),(229,679),(215,679)]]):
        q.area('Cut through precast · panel profile '+str(n+1),face,color='afb2a7',role='front')
    if k==3:
        for x,y in [(83,257),(83,398),(208,82),(208,398),(208,535)]:
            q.line('Steel support · I section in cut',[(x-3.5,y),(x+3.5,y)],width=1)
            q.line('Steel support · web in cut',[(x,y),(x,y+12)],width=1)
            q.line('Steel support · lower flange in cut',[(x-3.5,y+12),(x+3.5,y+12)],width=1)
    return out

def facade_elevation(i):
    data=json.loads((ROOT/'facade-traces.json').read_text())[str(i)]
    name=data['title']+' [field-elevation]'
    out=[]
    # A flat strip marks each drawn edge. Its paper width has no physical depth.
    def draw(parts):
        from math import hypot
        s=data['scale']
        for x,y,u,v in data['lines']:
            a,b=u-x,v-y
            r=.40/hypot(a,b)
            dx,dy=-b*r,a*r
            vertices=[(x+dx,y+dy),(u+dx,v+dy),(u-dx,v-dy),(x-dx,y-dy)]
            parts.shape(name,'506566',[(X*s,-Y*s,0) for X,Y in vertices],[(0,1,2),(0,2,3)])
    piece(out,name,'front',draw)
    return out
