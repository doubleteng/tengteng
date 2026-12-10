"""Building-specific registrations. All coordinates refer to the named sheets."""
from math import cos,sin,pi
from surveyed_context import Sheet,rect,FLOOR,FRAME,TIMBER,SKIN
from registered_studies import mjo_crown,calgary,trace
from review_geometry import piece,regions

def taubman(out):
    s=Sheet(out,'survey-section',1/32,(314,312),True)
    s.line('Roof upper surface · fall to centre',[(315,126),(473,130),(598,126)])
    s.line('Roof underside',[(315,139),(598,139)])
    for j,(x1,x2,y1,y2) in enumerate([(322,598,251,254),(440,598,191,194)]):
        s.bar(['Full-width lower floor','Upper floor beside double-height laboratory'][j],x1,y1,x2,y2)
    for x,a,b in [(344,254,312),(440,192,312),(473,139,252),(529,193,252),(567,193,250),(573,255,312)]:
        s.line('Vertical element visible in transverse cut',[(x,a),(x,b)])
    for x in [314,598]:
        side=1 if x==314 else -1
        s.line('Returned edge below main floor',[(x,237),(x,269),(x+28*side,269),(x+28*side,253)])
    for x in [306,608]:s.line('Outboard screen extent',[(x,125),(x,214)],color=SKIN)

def crac(out):
    s=Sheet(out,'survey-plan',5/115,(218,188))
    # Office plan: eight interior positions on each long elevation. The dots are
    # plotted as the drawn rectangular footprint at one floor, without a storey extrusion.
    for y in (193,425):
        for j,x in enumerate([269,319,369,419,469,519,569,619],1):
            s.bar(f'Perimeter support {j} · footprint',x-2,y-5,x+2,y+5,color=FRAME)
    for n,(a,b,c,d) in enumerate([(210,178,219,292),(210,325,219,441),(670,179,679,292),(670,325,679,441)]):
        s.bar('End wall segment '+str(n+1),a,b,c,d,color=FRAME)
    s.boundary('Floor edge',rect(218,187,671,432))
    s.boundary('Stair flight at north side',rect(370,189,415,255))
    s.boundary('Stair landing at south side',rect(619,287,669,332))

def south(out):
    p=Sheet(out,'second-floor',6.096/41.4,(200,419))
    per=[(200,87),(532,87),(532,152),(565,152),(565,220),(532,220),(532,419),(400,419),(400,352),(333,352),(333,419),(184,419),(184,385),(200,385)]
    p.boundary('Level 2 · stepped outer boundary',per)
    # The paired stairs flank the computer area. Their openings connect to the floor edge.
    for n,x in enumerate([200,465],1):p.boundary('Stair bay '+str(n),rect(x,220,x+67,286))
    # Section and plan share the lettered axes. Section 1 is viewed from the opposite side.
    s=Sheet(out,'survey-section',6.096/41.4,(0,201),True)
    for j,pts in enumerate([[(276,165),(342,165),(342,128),(408,128),(408,165),(475,165),(475,146),(542,146),(542,165),(575,165)],[(276,201),(365,201)],[(475,201),(510,201)],[(540,201),(606,201)],[(276,237),(606,237)]]):
        # Section cut crosses grid 3/4 stair zone; its exact station is unmarked.
        # Place it as a separate projection, offset just beyond the plan.
        s.line('Detached southeast section · '+['roof and two monitors','west floor cut','floor at monitor','east floor cut','ground floor'][j],[(609-x,y) for x,y in pts],level=-(419-87+32)*p.scale)

def spiez(out):
    for key,dx,dy,h,outline,stair in [
        ('survey-plan',222,194,0,[(222,194),(550,111),(552,193),(389,251),(349,335),(400,401),(375,457),(240,442)],None),
        ('first-level',205,202,48*10/116,[(205,202),(529,121),(534,200),(370,257),(331,341),(382,407),(356,463),(224,449)],[(282,345),(313,343),(316,373),(285,376)])]:
        p=Sheet(out,key,10/75,(dx,dy))
        p.area('Floor outline at level datum',outline,[] if stair is None else [stair],level=h)
        if stair:p.boundary('Stair opening',stair,h)
    p=Sheet(out,'survey-plan',10/75,(222,194))
    for n,pts in enumerate([[(291,235),(322,233)],[(295,295),(326,291)],[(299,334),(327,330)],[(302,369),(332,365)]]):
        p.line('Central service zone · transverse wall '+str(n+1),pts)

def van_buren(out):
    p=Sheet(out,'submission-plan',1/30,(319,116))
    for name,pts in [('West inspection wing',[(319,159),(359,117),(442,200),(400,241)]),('Central inspection wing',[(519,114),(646,55),(674,115),(548,175)]),('East inspection wing',[(657,205),(707,177),(770,284),(720,311)])]:
        p.area(name+' · outlined footprint',pts)
    p.boundary('Covered area at east end · boundary in submission',[(720,311),(770,284),(792,325),(743,352)])
    p.boundary('Central wing · circulation zone',[(551,101),(644,58),(651,73),(558,116)])

def tortosa(out):
    p=Sheet(out,'survey-plan',1/40,(97,332))
    # Art sheet and the atlas survey have the same uncropped drawing.
    outer=[(105,68),(511,146),(558,154),(777,246),(777,332),(96,332),(113,238),(91,237)]
    p.boundary('First upper floor · triangular perimeter',outer)
    for x,y,u,v in [(153,104,188,156),(118,184,132,248),(153,181,177,199)]:
        p.boundary('Stair or lift zone · plan boundary',rect(x,y,u,v))
    p.line('South screen · outer face in plan',[(96,332),(777,332)],color=SKIN)

def mjo(out):
    p=Sheet(out,'survey-plan',5/(143-33),(33,82))
    perimeter=rect(33,82,856,455)
    openings=[rect(304,92,379,186),rect(510,92,586,186)]
    # These are office levels in the engineer's longitudinal section (project elevations in m).
    for elevation in [136.75,140.95,144.95,148.95,152.95]:
        p.area(f'Office floor +{elevation:.2f} m · stair wells',perimeter,openings,level=elevation-127.75)
    # Crown elevations and the office plan are separate surveys. Show them side by side.
    for e in mjo_crown():
        pos=e.pos
        out.append(e._replace(title=e.title+' [crown-elevations]',pos=(pos[0]+48,pos[1],pos[2])))
    for x,z in [(37,104),(851,104),(37,431),(851,431)]:
        p.axis_up('Office corner · support axis between office levels',(x,z),9,25.2)

def zurich(out):
    p=Sheet(out,'survey-plan',2.38/77.4,(403,393))
    # Only symbols in the clear entrance hall are used. Heights remain unspecified here.
    for x,ys in [(712,[121,201]),(790,[121,201,277,355]),(867,[121,201,277,355])]:
        for y in ys:
            p.line('Plotted support centre',[(x-2,y),(x+2,y)],width=.8)
            p.line('Plotted support centre',[(x,y-2),(x,y+2)],width=.8)
    p.boundary('Entrance hall · enclosure perimeter',[(403,121),(868,121),(868,393),(558,393),(558,355),(474,355),(474,402),(403,402),(403,278),(328,278),(328,198),(403,198)])

def arizona(out):
    from registered_studies import arizona as pods
    out.extend(pods())
    p=Sheet(out,'survey-plan',.3048*32/95,(104,235))
    p.boundary('Level 7 · occupied floor perimeter',rect(104,280,724,630))
    p.boundary('Lift and stair bank',rect(413,514,548,564))
    for x in [454,483,512]:p.boundary('Individual lift well',rect(x,518,x+24,560))
    p.boundary('West stair well',rect(114,247,159,276))
    p.boundary('Stair well at north end',rect(648,247,691,276))

def erie(out):
    p=Sheet(out,'gym-floor',32*.3048/192,(75,657))
    # Corresponding widths: the plan runs from x=75 to 825, the section from 89 to 785.
    s=32*.3048/181
    def h(row):return (323-row)*s
    p.area('Third floor · gym and west side floor',[(78,720),(126,720),(126,659),(635,659),(635,927),(78,927)],
           [rect(133,670,171,712)],level=h(207))
    p.area('Third floor · east stair and service bay',[(635,660),(806,660),(806,712),(824,712),(824,928),(635,928)],
           [rect(698,718,809,762)],level=h(207))
    p.boundary('Basketball court · playing area marked on the plan',rect(261,686,613,900),h(207)+.02)
    # Use the exterior side walls and the south edge to align the two plans.
    ratio=750/(829-100)
    for name,ring,row in [
        ('West',[(103,661),(148,661),(148,606),(260,606),(260,716),(263,716),(263,866),(103,866)],143),
        ('East',[(645,607),(809,607),(809,654),(827,654),(829,866),(645,866)],138)]:
        q=Sheet(out,'roof-court',p.scale*ratio,(100,865))
        # Shift to the southern wall of the gym-floor plan.
        yshift=(930-657)/ratio
        q.origin=(100,865-yshift)
        q.boundary(name+' upper side bay · edge on roof courtyard plan',ring,h(row))
    p.boundary('High roof over middle gym bay',rect(242,660,635,928),h(65))
    q=Sheet(out,'survey-section',s,(88,323),True)
    offset=-2
    # The exterior wall at each end, roof upstands, beam downstands and slab edges
    # form visible closed cut profiles. Keep their in-plane dimensions; depth is unavailable.
    for name,profile in [
        ('West parapet and roof edge',[(88,59),(104,59),(104,65),(96,65),(96,144),(88,144)]),
        ('West roof slab at fourth floor',[(89,143),(239,143),(239,152),(95,152),(95,164),(89,164)]),
        ('West return of raised gym roof',[(221,59),(230,59),(230,65),(240,65),(240,81),(234,81),(234,68),(221,68)]),
        ('Raised gym roof · central beam depth',[(242,66),(606,66),(606,87),(242,87)]),
        ('East return of raised gym roof',[(607,65),(617,65),(617,59),(624,59),(624,82),(613,82),(613,140),(607,140)]),
        ('East roof slab at fourth floor',[(612,139),(783,139),(783,147),(612,147)]),
        ('Third-floor slab at gym',[(89,207),(783,207),(783,220),(774,220),(774,213),(96,213),(96,225),(89,225)]),
        ('Second-floor slab east of level change',[(240,267),(785,267),(785,278),(776,278),(776,273),(240,273)]),
        ('Second-floor west bay',[(89,267),(135,267),(135,273),(95,273),(95,280),(89,280)]),
        ('Ground floor cut',[(89,322),(784,322),(784,327),(89,327)])]:
        q.area(name+' · detached longitudinal section',profile,level=offset)
    for x,a,b in [(89,164,321),(237,152,207),(237,226,273),(424,217,266),(424,281,322),(608,147,208),(608,221,266),(783,147,207),(783,219,265)]:
        q.line('Vertical cut in longitudinal section',[(x,a),(x,b)],level=offset)

def biberach(out):
    p=Sheet(out,'survey-section',1/40,(53,241),True)
    roofs=[(52,109,150),(161,206,150),(251,399,129),(687,847,129)]
    for x,u,y in roofs:p.bar('Flat roof at flanking wing',x,y-1,u,y+2)
    for start,end,y,apex in [(109,161,150,136),(399,687,128,114)]:
        teeth=[(124,135),(150,162)] if start==109 else [(416,426),(441,452),(468,479),(494,505),(520,531),(546,557),(572,583),(598,609),(624,635),(650,661),(676,687)]
        pts=[(start,y)]
        for a,b in teeth:pts.extend([(a,apex),(b,y)])
        p.line('Sawtooth roof · profile along longitudinal cut',pts)
    for y,runs in [(152,[(252,280),(305,379),(486,519),(552,606),(625,688),(699,848)]),(174,[(53,115),(151,207),(252,282),(304,374),(410,442),(488,517),(593,616),(633,673),(684,847)]),(196,[(53,96),(167,422),(492,505),(683,847)]),(230,[(53,463)]),(241,[(464,847)])]:
        for a,b in runs:p.bar('Cut floor · openings retained',a,y-1,b,y+2)
    for x,top,bottom in [(53,151,231),(96,194,229),(206,149,194),(252,128,174),(315,130,229),(351,130,230),(374,175,230),(464,229,242),(699,131,241),(765,131,241),(846,128,242)]:
        p.line('Vertical cut at wing or core',[(x,top),(x,bottom)])

def yale(out):
    p=Sheet(out,'survey-plan',6.096/(641-89)*10,(89,726))
    envelope=rect(90,395,641,725)
    voids=[rect(146,505,255,613),rect(368,505,529,613),rect(310,505,365,530),rect(310,585,365,611)]
    # Section on the same plate fixes the levels and the drawing scale of the 20-foot grid.
    height=(219-155)*p.scale
    p.area('Gallery floor · entrance court, library court and service openings',envelope,voids,level=height)
    for label,r in zip(['Entrance court','Library court','North service well','South service well'],voids):p.boundary(label,r,height)
    # Selected section axes bound the two courts. Lengths stop at roof bearing.
    for x in [90,145,255,529,585,641]:
        for y in [505,613]:p.axis_up('Column axis at court or gallery', (x,y),height,(219-87)*p.scale)
    p.line('Library court · circular stair enclosure in plan',[(404+26*cos(t*pi/24),558+26*sin(t*pi/24)) for t in range(49)],height)

def osu(out):
    # Dimensions on the reproduction are too faint to certify a scale.
    p=Sheet(out,'plant-mezzanine',1/32,(261,1210))
    p.area('Mezzanine · L-shaped working deck around chiller hall',[(255,245),(671,245),(671,1217),(488,1217),(488,471),(255,471)],
           [rect(614,253,663,372),rect(614,1080,663,1205)])
    for n,(x,z) in enumerate([(x,z) for x in (261,486,665) for z in (254,377,474,577,699,797,896,995,1093,1209)]):
        # Do not promote a grid intersection to a column unless it carries the symbol.
        if (x==665 and z in (377,577,797,995,1093)) or (x==486 and z==577):continue
        p.line('Grid intersection · axis 1, 2 or 3',[(x-3,z),(x+3,z)],width=1.2)
    p.boundary('Open to below · chiller hall',rect(255,474,486,1209))

def ninety(out):
    scale=.3048*10/(101-80)
    p=Sheet(out,'level-three',scale,(80,446))
    ring=[(80,124),(429,124),(429,318),(637,318),(710,134),(777,162),(664,446),(354,446),(354,250),(210,250),(210,446),(80,446)]
    p.area('Level 03 · residential plate around open courts',ring,[rect(402,194,415,241)])
    for n,pts in enumerate([[(154,188),(421,188)],[(146,192),(146,391)],[(420,189),(420,381),(620,381),(688,211)]]):
        p.line('Circulation wall on level 03 · '+str(n+1),pts)
    q=Sheet(out,'setback-section',scale,(278,458),True)
    # Independent section displayed behind, without assigning a fictitious section station.
    offset=-350*scale
    for k,(x,u,y) in enumerate([(279,577,458),(279,577,406),(279,577,357),(279,577,310),(279,577,262),(279,577,214),(383,577,166),(440,577,117)]):
        q.line('Setback section · floor or roof '+str(k+1),[(x,y),(u,y)],offset)
    q.line('Sloped street-side envelope',[(278,206),(440,110)],offset,color=SKIN)

def jumex(out):
    p=Sheet(out,'four-plans',1/37,(221,250))
    # The upper-level plan is printed beside the plaza, offset horizontally by 372 px.
    upper=[(x-372,y) for x,y in [(587,179),(722,100),(766,257),(607,257)]]
    # Column positions measured from the round footprint symbols, including intermediate side posts.
    centers=[(221,180),(253,161),(284,142),(316,124),(348,105),(358,142),(368,178),(378,213),(388,251),(351,251),(314,251),(277,251),(241,251),(231,215)]
    # Register section A–A by its two exterior upper-storey faces; absolute scale is unavailable.
    section_scale=(392-215)*p.scale/(833-443)
    height=(472-423)*section_scale
    for n,(x,z) in enumerate(centers,1):
        pts=[(x+3.5*cos(k*pi/16),z+3.5*sin(k*pi/16)) for k in range(32)]
        p.area(f'Plaza column {n:02d}',pts,level=0,top=height,color=FRAME,role='primary')
    for name,row in [('Raised gallery level',402),('Middle gallery level',317),('Upper gallery level',243)]:
        # These outlines are taken separately from the three plans printed on the same plate.
        if row==402:r=upper
        elif row==317:r=[(x,y-273) for x,y in [(216,453),(349,373),(394,529),(237,529)]]
        else:r=[(x-372,y-273) for x,y in [(586,453),(722,372),(769,529),(607,529)]]
        p.boundary(name+' · perimeter',r,(472-row)*section_scale)
    q=Sheet(out,'survey-section',section_scale,(443,472),True)
    q.line('Detached section A–A · four northlight roof pitches',[(443,158),(541,73),(541,161),(639,73),(639,161),(736,73),(736,161),(834,73)],level=-4.6)

def barnes(out):
    p=Sheet(out,'level-two',25*.3048/101,(114,229))
    h=25*.3048/94
    second=(407-365)*h
    p.area('Pavilion · level 2, including east return',[(200,33),(831,33),(831,265),(736,265),(736,130),(200,130)],
           [rect(342,39,375,112),rect(660,39,690,112)],level=second)
    p.area('Collections gallery · level 2',rect(244,234,722,345),level=second)
    p.area('Light canopy · roof boundary',rect(114,135,736,229),level=(407-276)*h)
    # The section B line crosses the light court at the y=217 marker on the plan.
    for n,(x,y,u,v) in enumerate([(184,343,267,291),(455,291,535,342),(536,342,619,291),(678,291,756,342),(536,291,536,342)],1):
        pts=[p.point((736-(a-176)*622/591,217),(407-b)*h) for a,b in [(x,y),(u,v)]]
        trace(out,f'Light canopy · member axis {n} in B–B [survey-section]',pts,.035)

def euravenir(out):
    # Two plans register by the fixed lift core and stair. Their pixel scales are the same.
    p=Sheet(out,'podium-plan',1/35,(455,451))
    q=Sheet(out,'fourth-plan',1/35,(458,454))
    cut=[(421,352),(455,352),(455,450),(421,450)]
    elevator=rect(456,419,490,448)
    p.area('First level · podium with terrace-side projection',[(96,522),(215,361),(351,361),(466,195),(573,296),(573,450),(504,522)],[cut,elevator])
    # Offset vertically for comparison only; the two plan surveys register at the lift.
    h=3
    q.area('Fourth level · polygonal tower, stair and lift openings',[(354,523),(354,361),(469,196),(576,297),(576,450),(508,523)],
           [rect(424,353,456,450),rect(460,421,492,449)],level=h)
    for r in [rect(421,352,453,447),elevator]:
        p.boundary('Vertical circulation at podium level',r)

def ateliers(out):
    p=Sheet(out,'survey-plan',1/45,(159,427))
    p.boundary('Atelier A1 · footprint',rect(159,197,740,427))
    p.boundary('Central service enclosure',rect(363,283,536,389))
    for x,y in [(211,241),(370,241),(529,241),(689,241),(211,384),(689,384)]:
        p.area('Support at plan cut',rect(x-5.5,y-2.5,x+5.5,y+2.5),color=FRAME,role='primary')
    # The elevation and plan are published at the same scale and share the long outside edges.
    # Preserve edge openings and the interior openings as the elevation turns up from the footprint.
    from shapely.geometry import box as rb
    from shapely.ops import unary_union
    wall=rb(159,138,739,498).difference(unary_union([rb(*a) for a in [(159,350,261,419),(295,155,398,339),(636,155,739,260),(533,350,671,419),(363,429,500,498)]]))
    q=Sheet(out,'survey-section',1/45,(159,498),True)
    q.area('Northwest elevation with five openings · detached elevation',list(wall.exterior.coords),[list(x.coords) for x in wall.interiors],level=-5.65,color=SKIN,role='front')

def calgary_structure(out):
    out.extend(calgary())
    # The earlier floor drawings use 720-wide images. They were registered to the
    # middle level by 12 common columns. The east section is a separate projection.
    q=Sheet(out,'east-sec',12/(835-177),(177,318),True)
    for name,pts in [
        ('Sloping west roof',[(177,232),(338,240),(338,216),(379,216),(379,242)]),
        ('Upper roof and eastern upturn',[(379,242),(565,242),(565,218),(809,217),(833,211)]),
        ('Level 4 · west verge',[(178,266),(328,265),(365,264),(365,258)]),
        ('Level 4 · east floor',[(578,263),(578,266),(807,266)]),
        ('Level 3 · west floor',[(179,292),(355,292),(375,288)]),
        ('Level 3 · east floor',[(578,289),(578,293),(807,293)]),
        ('Level 2 · west floor',[(178,317),(387,317),(387,311)]),
        ('Level 2 · east floor',[(578,312),(578,318),(807,318)]),
        ('Lower concrete deck over railway',[(191,338),(334,338),(334,349),(356,349)]),
        ('Rail opening · underside',[(578,328),(713,326),(774,328),(802,333),(818,342),(830,351)])]:
        q.line(name,pts,level=-3.0)
    # The detached section is identified as such in both the web view and the CAD guide.

def evergreen(out):
    q=Sheet(out,'environmental-section',1/45,(18,548),True)
    for row,spans in [(242,[(192,400),(464,773)]),(307,[(263,399),(463,774)]),(366,[(263,399),(463,774)]),(425,[(53,191),(260,399),(405,460),(464,774)]),(485,[(20,507),(723,775)]),(548,[(18,775)])]:
        for a,b in spans:q.line('Building section · cut floor or roof',[(a,row),(b,row)],width=2.0)
    for x,y,z in [(20,485,548),(51,425,546),(191,243,485),(399,243,485),(463,242,548),(773,242,548)]:
        q.line('Building section · cut vertical',[(x,y),(x,z)])

def m9(out):
    p=Sheet(out,'housing-plan',10/(620-482),(107,854))
    for name,pts in [
        ('Rue Jeanne Chauvin · housing wing',[(107,111),(820,96),(820,282),(262,282),(184,255),(184,216),(107,187)]),
        ('Rue des Grands Moulins · housing wing',[(107,290),(293,366),(293,792),(183,829),(160,854),(107,850)])]:
        p.boundary(name,pts)
    for x,y in [(398,130),(603,128),(131,603)]:
        p.boundary('Enclosed stair footprint',rect(x-20,y-20,x+20,y+20))
    # The plan has no published floor number. Keep the section outside the plan.
    q=Sheet(out,'survey-section',10/(449-332),(210,357),True)
    for k,(row,x,u) in enumerate([(109,211,337),(144,211,370),(176,211,396),(208,211,396),(241,211,396),(273,211,396),(316,282,407),(357,283,646),(506,214,578),(545,214,578),(578,214,638)]):
        q.line('Detached section A–A · floor edge '+str(k+1),[(x,row),(u,row)],level=-62)

def archives(out):
    p=Sheet(out,'survey-plan',1/50,(559,931))
    wing=[(558,368),(757,368),(757,930),(568,930),(568,647),(558,647)]
    p.boundary('Eastern storage wing · exterior boundary',wing)
    # Surveyed individually: the west line intersects partitions in the lower range;
    # only the three clear eastern lines are shown in that portion.
    for row,ys in enumerate([393,448,503,558,612,667,722,777,831,886]):
        xs=[570,629,688,747] if row<6 else [629,688,747]
        for x in xs:
            p.bar('Storage bay · support footprint at ground floor',x-1.4,ys-1.4,x+1.4,ys+1.4,color=FRAME)
    for pts in [[(559,645),(710,645)],[(559,703),(747,703)],[(620,863),(747,863)]]:
        p.line('Storage wall at ground floor',pts)

def olver(out):
    p=Sheet(out,'timber-grid',1/25,(194,344))
    # S102 is a *second-floor framing plan*. The roof trusses are above this cut.
    spans=[(80,194,716),(145,194,696),(210,194,697),(276,194,357),(344,194,357)]
    for j,(y,a,b) in enumerate(spans):
        p.line('Straight wing · framing datum '+str(j+1),[(a,y),(b,y)],color=TIMBER,width=1.65)
    for x in [194,357,423,489,554,620,695]:
        end=344 if x in (194,357) else 210
        p.line('Transverse setting-out line',[(x,80),(x,end)],color=TIMBER)
    for pts in [[(357,229),(586,229)],[(357,210),(357,397)],[(586,209),(586,339)],[(194,344),(357,344)],[(259,431),(707,300)],[(279,477),(715,354)],[(313,538),(718,418)],[(259,431),(313,538)],[(707,300),(718,418)],[(194,80),(194,344)],[(716,80),(696,145),(697,210),(707,300)]]:
        p.line('Atrium edge or oblique framing line',pts,color=TIMBER,width=1.65)
    for n,r in enumerate([rect(296,143,325,213),rect(590,94,609,150),[(660,317),(688,309),(695,377),(669,385)]]):
        p.boundary('Shaft perimeter '+str(n+1),r)
    p.boundary('Open to below · Commons',[(358,249),(586,249),(586,337),(358,397)])

def spring(out):
    p=Sheet(out,'upper-floor',32*.3048/83,(278,348))
    h=(366-319)*32*.3048/(139-55)
    p.area('East wing · upper floor',rect(548,150,818,348),level=h)
    p.boundary('Lift footprint by central stair',rect(592,266,614,298),h)
    p.area('Upper bridge across entry hall',rect(494,234,548,264),level=h)
    for r in [rect(494,150,548,234),rect(494,264,548,348)]:p.boundary('Open to below · outline',r,h)
    # Main auditorium is open to below. Trace the U-shaped upper seating zone.
    edge=[(278,150),(424,150),(424,348),(278,348)]
    p.boundary('Auditorium · double-height room perimeter',edge,h)
    p.boundary('Auditorium · upper seating gallery',[(334,150),(424,150),(424,226),(414,226),(414,272),(424,272),(424,347),(333,347),(333,325),(340,317),(393,317),(395,312),(395,183),(389,178),(340,178),(334,174)],h)
    for x,y in [(617,198),(669,198),(728,198)]:
        p.bar('Gallery support · rectangular plan symbol',x-2,y-2,x+2,y+2,level=h,color=FRAME)
    for pts in [[(133,267),(764,267)],[(133,319),(631,319)],[(133,367),(646,367),(651,370),(665,371),(680,374),(705,375),(705,367),(764,367)]]:
        # Long section looks back towards the gallery; the cut station is not marked.
        xyz=[p.point((818-(x-133)*540/631,121),(366-y)*32*.3048/84) for x,y in pts]
        trace(out,'Longitudinal section · detached cut [survey-section]',xyz,.032)
    
BUILDINGS={0:taubman,1:crac,2:south,3:spiez,4:van_buren,5:tortosa,6:mjo,7:zurich,8:arizona,9:erie,
           10:biberach,11:yale,12:osu,13:ninety,14:jumex,15:barnes,16:euravenir,17:ateliers,
           18:calgary_structure,19:evergreen,20:m9,21:archives,22:olver,23:spring}
