from pathlib import Path
import sys,json,base64,gzip,os,heapq,collections as cc,math
import numpy as np
from solve import precision
out=Path('hb/installed')
out.mkdir(exist_ok=True)
def pack(f):
 key=Path(f).stem;records=json.load(open(f))
 links,S,E=json.loads(Path(f).with_suffix('.contact').read_bytes())
 # Clipping a beam against a recessed wall may cut off a sliver on the room side of the panel.
 # Keep only frame solids that remain part of the supporting structure. Never drop a panel.
 assert not E,(key,'unconnected installed solids',len(E))
 shards={j for g in S for j in g}
 for j in shards:
  p=records[j];assert p[2]=='structure' and not p[8]
 # Retain real structural members from the drawing only where they meet a supporting member.
 structural={j for j,p in enumerate(records) if p[2]=='structure' and j not in shards}
 stack=list(structural)
 for j in stack:
  for n in links[j]:
   p=records[n]
   if p[2]=='zone' and p[3]=='primary' and n not in structural:
    structural.add(n);stack.append(n)
 # Use conservative shortest chains through ties, rails and brackets. Prefer frame and
 # non-facing members over a path crossing the outer faces of other units.
 parent={};D={};queue=[]
 for i in structural:
  parent[i]=-1;D[i]=0;heapq.heappush(queue,(0,i))
 # Follow a mechanical fixing before incidental contact with insulation.
 # A clipped shank in an actual drilled hole must touch its receiving part.
 via={'Formed aluminium face':'Cassette head return',
    'Cassette head return':'Concealed fixing upstand',
    'Concealed fixing upstand':'Cassette head screw',
    'Cassette head screw':'Furring face for panel screws',
    'Screw head':'Cassette head screw',
    'Furring face for panel screws':'Furring-to-clip screw',
    'Furring-to-clip screw':'Clip outer leg','Clip outer leg':'Clip web through insulation',
    'Clip web through insulation':'Clip inside leg','Clip inside leg':'Clip-to-stud screw',
    'Clip-to-stud screw':'Cold-formed steel C-stud',
    'Cold-formed steel C-stud':('Steel track seat','Window header'),
    'Window header':'Cold-formed steel C-stud',
    'Steel track seat':'Track angle against deck','Track angle against deck':'Track anchor into concrete'}
 alexander={'Folded metal strip':('Steel stiffening clip',),
  'Roof screen flashing':('Steel stiffening clip',),
  'Steel stiffening clip':('Steel through channel','Trellis clip rail','Screen rail','End screen rail'),
  'Trellis clip rail':('Galvanized steel rafter',),'Screen rail':('Open steel screen upright',),
  'End screen rail':('Gable screen steel','Raking gable rail','Gable foot angle'),
  'Steel through channel':('Channel screw',),'Channel screw':('Steel wall stud','Concrete wall pier','Corridor wall','Ground bearing wall'),
  'Steel wall stud':('Stud base track',),'Stud base track':('Transfer slab','Residential slab','Raised dwelling floor','Ground slab')}
 atelier={
  'Exterior aluminium skin':'Steel rivet shank','Rear aluminium skin':'Steel rivet shank',
  'Bonded composite core':'Steel rivet shank','Steel rivet head':'Steel rivet shank',
  'Steel rivet shank':'Vertical aluminium T rail','Vertical aluminium T rail':'Rail bolt',
  'Rail bolt':'Rail bracket blade','Rail bracket blade':'Slab angle backplate',
  'Slab angle backplate':'Concrete edge anchor','Concrete edge anchor':'Studio slab',
  'Outer glass pane':'Curtain wall transom','Inner glass pane':'Curtain wall transom',
  'Curtain wall transom':'Curtain wall mullion','Curtain wall mullion':('Window cleat','Door threshold','Window head strap'),
  'Window head strap':'Window edge shoe',
  'Window cleat':'Window edge shoe','Window edge shoe':'Studio slab'}
 springsteen={
  'Weathering steel sheet':'Sheet fixing','Sheet fixing':'Course rail',
  'Course rail':'Rail cleat','Rail cleat':('Wall stud','Service header'),
  'Wall stud':('Ground slab','Service header'),'Service header':'Service door jamb',
  'Acoustic glass leaf':'Stage glazing carrier','Stage glazing carrier':('Steel knife plate','Stage jamb'),
  'Shading plate':'Blade bracket','Blade bracket':'Window mullion',
  'Glazing leaf':('Window mullion','Entrance transom'),'Entrance transom':'Entrance mullion',
  'Entrance mullion':'Ground slab','Window mullion':('Wall stud','Entrance transom','Entrance mullion','Window transom'),
  'Window transom':('Wall stud','Entrance mullion','Entrance transom'),
  'Roof membrane':'Roof insulation'}
 calgary={
  'Iridescent aluminum outer skin':('Opaque insulated panel core',),
  'Opaque insulated panel core':('Opaque unit inner liner',),
  'Opaque unit inner liner':('Aluminum infill receiver',),
  'Vision Solarban 72 outer lite':('IGU peripheral spacer',),
  'Fritted Solarban 72 outer lite':('IGU peripheral spacer',),
  'Starphire center lite':('IGU peripheral spacer',),
  'IGU peripheral spacer':('Starphire center lite','Solarban 60 room-side lite'),
  'Solarban 60 room-side lite':('Aluminum infill receiver',),
  'Aluminum infill receiver':('Split aluminum perimeter frame',),
  'Split aluminum perimeter frame':('Suspension cheek',),
  'Suspension cheek':('Adjustable hanger seat',),
  'Adjustable hanger seat':('Slab edge angle',),
  'Slab edge angle':('Slab edge anchor',),
  'Roof restraint rail':('Sliding wind tongue',),
  'Sliding wind tongue':('Lateral restraint guide',),
  'Lateral restraint guide':('Guide anchor','Suspended wind post'),
  'Guide anchor':('Upper floor 1','Upper floor 2','Roof deck'),
  'Suspended wind post':('Edge girder','Cross girder'),
  'Slab edge anchor':('Upper floor 0','Upper floor 1','Upper floor 2','Edge girder'),
  'Western red cedar batten':('CNC backing rib',),
  'CNC backing rib':('Soffit hanger',)}
 crac={
  'Roll-formed Aluzinc sheet':('Horizontal counter-batten',),
  'Yellow aluminium sun visor':('Visor batten cleat',),
  'Visor batten cleat':('Horizontal counter-batten',),
  'Horizontal counter-batten':('Vertical timber batten',),
  'Vertical timber batten':('Batten screw through sheathing',),
  'Batten screw through sheathing':('Timber cassette stud',),
  'Aluminium window head or sill':('Aluminium jamb',),
  'Aluminium jamb':('Timber cassette stud',),
  'Multiplex return at recessed window':('Aluminium jamb',),
  'Dark exterior spandrel below glazing':('Timber cassette sill',),
  'Timber cassette stud':('Timber cassette sill',),
  'Timber cassette sill':('Sill bearing shelf',),
  'Sill bearing shelf':('Cassette fixing lug',),
  'Cassette fixing lug':('Balcony edge steel arm',),
  'Balcony edge steel arm':('Gable wall plate','Steel post plate'),
  'Diagonal steel tie':('Steel post plate',),
  'Steel post plate':('Column',),'Gable wall plate':('Bearing wall',),
  'Timber cassette head':('Head restraint clip',),
  'Head restraint clip':('Head restraint arm',),
  'Head restraint arm':('Head restraint plate',),
  'Head restraint plate':('Bearing wall','Concrete slab'),
  'Storefront glass':('Storefront rail',),'Storefront jamb':('Storefront rail',)}
 def cassette(p):return (p[11] or '').removeprefix('Mount/').split(' • ')[0]
 jumex=[
  '40 mm travertine facing plate','Rear undercut stud and expansion head','Hooked rear clasp',
  'Horizontal hanger profile','Rail to angle screw','Vertical aluminium angle',
  'Bolt through vertical angle','Wall holder blade','Wall holder fixing plate','Anchor to structural concrete']
 hsib={
  'Hollow P2 section · fixed field':('Ceramic bearing clip',),
  'Hollow P2 cross-section along the transition':('Ceramic bearing clip',),
  'Ceramic bearing clip':('Ceramic carrier rail',),'Ceramic head restraint':('Ceramic carrier rail',),
  'Ceramic carrier rail':('Carrier end shoe',),'Carrier end shoe':('Hollow split-jamb extrusion',),
  'Hollow split-jamb extrusion':('Unit jamb bracket',),'Unit jamb bracket':('Slab embed plate',),
  'Slab embed plate':('Cast-in anchor',),'Cast-in anchor':('Porch slab',),
  'Solarban 90 Starphire exterior lite':('Stack transom between prefabricated units',),
  'Interior insulating-glass lite':('Stack transom between prefabricated units',),
  'Stack transom between prefabricated units':('Hollow split-jamb extrusion',),
 }
 def hsibBay(t):return (t[11] or '').removeprefix('Mount/').split(' · length ')[0].split(' · ceramic fittings ')[0]
 evergreen={
  'Wood sun fin':('Fin outrigger',),'Fin outrigger':('Fin floor cleat',),
  'Fin floor cleat':('Five-ply CLT deck',),
  'Exterior facing':('Side return',),'Side return':('Illustrative concealed fixing flange',),
  'End return':('Side return','Illustrative concealed fixing flange'),
  'Illustrative concealed fixing flange':('Representative fixing behind the folded edge into girt flange',),
  'Representative fixing behind the folded edge into girt flange':('Slotted glass-fibre Z girt',),
  'Slotted glass-fibre Z girt':('Screw through back flange and sheathing into stud',),
  'Screw through back flange and sheathing into stud':('Cold-formed steel C-stud',),
  'Cold-formed steel C-stud':('Folded steel stud track',),
  'Folded steel stud track':('Bearing leg under the stud track','Head track restraint'),
  'Bearing leg under the stud track':('Edge angle at the upper flange',),
  'Head track restraint':('Edge angle at the upper flange',),
  'Edge angle at the upper flange':('Steel transfer girder over gym','Classroom girder'),
  'Timber head slat':('Projecting hood arm',),'Timber jamb slat':('Projecting hood arm',),
  'Projecting hood arm':('Hood jamb anchor',),'Hood jamb anchor':('Cold-formed steel C-stud',),
  'Insulating glass lite':('Window jamb profile',),'Insulating-glass perimeter spacer':('Insulating glass lite',),
  'Window head / sill profile':('Window jamb profile',),'Window jamb profile':('Window jamb clip',),
  'Window jamb clip':('Cold-formed steel C-stud',)}
 while queue:
  cost,i=heapq.heappop(queue)
  if cost!=D[i]:continue
  for j in links[i]:
   if j in shards:continue
   q=records[j];w=(1 if q[3] in ['support','primary','secondary','fixing'] else 3 if q[3] in ['joint','backing'] else 9)
   c=cost+(w if q[2]=='zone' else 24)
   if key=='yale-british-art':
    # Carry the sheet on its returned edges and backing, never on the insulation.
    route={'Pewter finish outside face':['Fold at side of sheet'],
     'Fold at side of sheet':['Marine plywood'],'Fold at head or foot of sheet':['Marine plywood'],
     'Marine plywood':['Galvanized facing laminated to plywood'],
     'Galvanized facing laminated to plywood':['Panel seating strip'],
     'Panel seating strip':['Vertical panel stiffener'],'Vertical panel stiffener':['Sill angle'],
     'Sill angle':['Continuous structural tee'],'Continuous structural tee':['Sill anchor'],
     'Head channel stiffener':['Head angle'],'Head angle':['Head anchor']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    if q[1] in ('Head anchor','Sill anchor') and i not in structural:continue
    if q[1].endswith('glazing surround') and records[i][1]!='Panel seating strip':continue
    c=cost+1
   if key=='van-buren':
    route={'Anodised aluminium face plate · ⅛ in':['R4-500 aluminium perimeter extrusion'],
     'R4-500 aluminium perimeter extrusion':['Concealed receiver'],'Concealed receiver':['Receiver anchor'],
     'Receiver anchor':['Notched precast concrete'],'Flush patterned glazing':['Window frame jamb'],
     'Window frame jamb':['Window frame seat'],
     'Notched precast concrete':['Interior floor','Notched precast concrete'],
     'Window frame seat':['Interior floor','Notched precast concrete','Window frame seat','Window frame jamb','Wall head closure']}
    if q[1]=='Window frame jamb' and q[11]!=records[i][11]:continue
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    c=cost+1
   if key=='tortosa':
    route={'Fluted GRC front shell':['Rear attachment tab'],'Splayed GRC window reveal':['Rear attachment tab'],
     'Rear attachment tab':['Lower bearing seat','Upper restraint'],
     'Lower bearing seat':['Lower bearing seat heel'],'Upper restraint':['Upper restraint heel'],
     'Lower bearing seat heel':['Stainless concrete anchor'],'Upper restraint heel':['Stainless concrete anchor'],
     'GRC screen fin':['GRC screen back','Screen support rail'],'GRC screen back':['Screen support rail']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    if q[1] in ('Stainless concrete anchor','Screen support rail') and i not in structural:continue
    c=cost+1
   if key=='barnes':
    route={'Ramon Gray stone':['Hanging connector to back of limestone'],
     'Hanging connector to back of limestone':['Steel hanging strut behind stone assembly'],
     'Stainless perimeter channel':['Steel hanging strut behind stone assembly'],
     'Stainless jamb channel':['Stainless perimeter channel'],
     'Steel hanging strut behind stone assembly':['Panel cross tube'],
     'Panel cross tube':['Gravity bracket','Restraint bracket'],
     'Gravity bracket':['Steel bearing plate'],'Restraint bracket':['Steel bearing plate'],
     'Steel bearing plate':['Receiver bolt'],'Receiver bolt':['Horizontal support tube'],
     'Window cross rail':['Window tie'],'Timber window jamb':['Window cross rail'],
     'Pavilion glazing':['Timber window jamb'],'Pavilion window lite':['Timber window jamb'],
     'Window tie':['Facade receiver'],'Horizontal support tube':['Facade receiver']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    if q[1]=='Facade receiver' and i not in structural:continue
    c=cost+(10 if q[1]=='Facade receiver' and records[i][1]=='Ground slab' else 1)
   if key=='taubman':
    route={'Exterior coated steel face':['Factory-bonded insulating core'],
     'Interior galvanized steel liner':['Factory-bonded insulating core'],
     'Factory-bonded insulating core':['Clip leg'],'Continuous tongue at horizontal lap':['Clip leg'],
     'Folded steel face return at horizontal joint':['Exterior coated steel face'],
     'Clip leg':['Clip foot'],'Clip foot':['Indicative concealed fixing axis'],
     'Indicative concealed fixing axis':['Girt face'],
     'Girt face':['Girt web'],'Girt web':['Girt return flange'],'Girt return flange':['Girt seat'],
     'Glazing jamb':['Girt face'],'Clerestory glass lite':['Glazing jamb'],
     'Head or sill bound to the steel girt line':['Glazing jamb'],
     'Single-layer tensioned ETFE foil':['Vertical ETFE edge rail'],
     'ETFE perimeter tensioning rail':['Vertical ETFE edge rail'],
     'Return arm':['Return post'],'Return post':['Return seat'],
     'Vertical ETFE edge rail':['Screen outrigger','Return arm'],'Screen outrigger':['Girt face'],
     'Glass fibre shroud':['Moulded joint flange'],'Moulded joint flange':['Landing ring'],
     'Flange bolt':['Moulded joint flange']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    if q[1] in ('Girt seat','Return seat') and i not in structural:continue
    if q[1] in route and q[1] not in ('Glass fibre shroud','Moulded joint flange','Flange bolt','Glazing jamb','Indicative concealed fixing axis','Vertical ETFE edge rail','Screen outrigger') and q[11]!=records[i][11]:continue
    c=cost+1
   if key=='south-mountain':
    route={'Folded copper plank':['Copper hem fixing'],
     'Copper hem fixing':['Vertical plank carrier'],
     'Vertical plank carrier':['Head rail','Sill rail','Head cleat','Sill shoe'],
     'Copper panel lining recessed entrance':['Fixing through copper return'],
     'Fixing through copper return':['Return panel backing'],
     'Return panel backing':['Portal anchor'],'Portal anchor':['Floor girder'],
     'Sill rail':['Sill lug'],'Sill lug':['Shade support'],'Head rail':['Roof girder'],
     'Glazing line at recessed vestibule':['Aluminium mullion at enclosed facade'],
     'Independent shade blade over entrance walk':['Shade support']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    if q[1]=='Sill shoe' and i not in structural:continue
    if q[1]=='Head cleat' and i not in structural and records[i][1]!='Header leg':continue
    if q[1]=='Header leg' and i not in structural and records[i][1]!='Header upstand':continue
   if key=='osu-chiller':
    route={'Concrete body with cast pockets':['Cast-in plate at rear face'],
     'Cast-in plate at rear face':['Panel hanger'],'Panel hanger':['Bearing seat welded to receiver'],
     'Bearing seat welded to receiver':['Facade girder','Crown girder'],
     'Insert at rear face':['Bent restraint plate'],'Bent restraint plate':['Return at primary frame'],
     'Return at primary frame':['Facade girder'],
     'First glass lite':['Stainless pin'],'Second glass lite':['Stainless pin'],'Optical film':['Stainless pin'],
     'Stainless pin':['Clamp cheek through panel notch'],
     'Clamp cheek through panel notch':['Backing leg embedded at precast edge'],
     'Backing leg embedded at precast edge':['Concrete body with cast pockets']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
   if key=='pavillon-le-corbusier' and q[11]:
    # Follow each cassette's own folded carrier and installation screws.
    route={'Enamelled pan':['Returned edge of enamel pan'],
     'Returned edge of enamel pan':['Pan fixing lip'],
     'Pan fixing lip':['Pan fixing lip','Pan-to-carrier screw'],
     'Pan-to-carrier screw':['Carrier outer flange'],
     'Glass lite':['Glazing channel body'],'Glazing channel body':['Carrier outer flange'],
     'Carrier outer flange':['Carrier folded edge'],
     'Carrier folded edge':['Carrier folded edge','Carrier-to-frame screw at edge'],
     'Carrier-to-frame screw at edge':['Module upright','Intermediate upright'],
     'Intermediate upright':['Module rail'],'Intermediate rail':['Module upright']}
    if q[1] in route and records[i][1] not in route[q[1]]:continue
    if i not in structural and records[i][11]!=q[11] and not records[i][1].startswith('Intermediate'):continue
   if key=='national-archives':
    # Keep the lateral connection independent of the stacked gravity bearing.
    route={'Monolithic precast unit with cast relief':'Panel restraint into cast-in insert',
     'Panel restraint into cast-in insert':'Cleat against back of panel',
     'Cleat against back of panel':'Cleat return over receiving deck',
     'Cleat return over receiving deck':'Vertical fixing to deck edge',
     'Vertical fixing to deck edge':'Repository floor'}
    if q[1] in route and records[i][1]!=route[q[1]]:continue
    if q[1]=='Bearing pad at the precast foot' and (records[i][1] not in ('Precast strip footing','Door transfer lintel','Monolithic precast unit with cast relief') or records[i][5]['hi'][1]>q[5]['lo'][1]+.00001):continue
   if key=='museo-jumex':
    path={'Stone slope':'Roof undercut head','Roof undercut head':'Roof stone anchor','Roof stone anchor':'Roof stone rail','Roof stone rail':'Roof rail shoe'}
    if q[1] in path and records[i][1]!=path[q[1]]:continue
    if q[1]=='Roof rail shoe' and i not in structural:continue
   if key=='museo-jumex' and q[1] in jumex:
    dest=jumex.index(q[1])+1
    if dest==len(jumex):
     if i not in structural:continue
    elif records[i][1]!=jumex[dest]:continue
    c=cost+1
   if key=='arizona-hsib' and hsibBay(q):
    if i not in structural and hsibBay(q)!=hsibBay(records[i]):continue
    if q[1] in hsib and records[i][1] not in hsib[q[1]]:continue
    c=cost+1
   if key=='evergreen':
    dest=evergreen.get(q[1])
    if dest and records[i][1] not in dest:continue
    c=cost+(1 if dest else 8)
   if key=='erie':
    to=records[i]
    def owner(t):return (t[11] or '').removeprefix('Mount/').split(' / lite ')[0]
    if q[1] not in ('Recessed joint face','School interface','Entry rail','Entry jamb','Entry glazing','Gym end lining','Roof membrane'):
     if i not in structural and owner(q)!=owner(to):continue
     if q[1]=='Glass lite' and to[1] not in ('Window mullion','Window transom'):continue
     if q[1].endswith('bearing pad') and i in structural and to[1]!='Foundation wall':continue
     if q[1]=='Polished architectural concrete panel' and to[1] not in ('Panel restraint plate','Panel bearing pad'):continue
    c=cost+1
   if key=='crac':
    to=records[i]
    if i not in structural and cassette(q)!=cassette(to):continue
    if q[1] in crac and to[1] not in crac[q[1]]:continue
    if to[1] in ('Mineral wool between studs','Polyethylene vapour-control layer','Multiplex return at recessed window'):continue
    c=cost+1
   if key=='calgary-library_building':
    preferred=calgary.get(q[1])
    target=records[i]
    c=cost+(1 if preferred and target[1] in preferred else 500 if preferred else w)
    if preferred and q[1] not in ('Split aluminum perimeter frame','CNC backing rib','Slab edge anchor','Guide anchor','Suspended wind post') and q[11]!=target[11]:c+=200
   if key=='springsteen':
    dest=springsteen.get(q[1])
    if dest and records[i][1] not in (dest if isinstance(dest,tuple) else (dest,)):continue
    c=cost+(1 if dest else w)
   if key.startswith('artists-ateliers_'):
    destination=atelier.get(q[1])
    if destination:
     if records[i][1] not in (destination if isinstance(destination,tuple) else (destination,)):continue
     c=cost+1
    else:c=cost+w
   if key=='90-100':
    # The shortest geometric contact can lead to a window or a membrane.
    # Use the bearing chain on the selected module and its own mounting plane.
    target=records[i];n=q[1];to=target[1]
    requested=alexander.get(n)
    if requested and to in requested:
     c=cost+1
    elif requested:c=cost+500
    elif i in structural:c=cost+1
    else:c=cost+(25 if target[3] in ('finish','panel','backing') else 4)
    if 'glass' in to and 'glass' not in n:c+=10000
    if q[11] and target[11] and q[11]!=target[11]:c+=150
   if key=='olver':
    requested=via.get(q[1])
    preferred=(records[i][1] in requested if isinstance(requested,tuple) else records[i][1]==requested)
    c=cost+(1 if preferred or (q[1]=='Track anchor into concrete' and i in structural) else
       250 if requested else 80 if q[3]=='backing' else w+3)
    if preferred and q[1]!='Window header' and q[11] and records[i][11] and q[11]!=records[i][11] and q[11].startswith('wall-'):c+=35
   if c<D.get(j,1e10):parent[j]=i;D[j]=c;heapq.heappush(queue,(c,j))
 assert len(parent)==len(records)-len(shards),(key,'no support',cc.Counter(records[i][1] for i in range(len(records)) if i not in shards and i not in parent))
 # One prototype per untranslated shape. Coordinates use the precision of the original cuts.
 ids={j:i for i,j in enumerate(j for j in range(len(records)) if j not in shards)}
 scale=10**precision(key)
 lookup={};shapes=[];packed=[];hist=cc.Counter()
 for j in ids:
  q=records[j];v=np.rint(np.asarray(q[9]).reshape(-1,3)*scale).astype('int64')
  ref=v.min(axis=0);vs=(v-ref).tolist()
  vertices={};index=[]
  for r in vs:index.append(vertices.setdefault(tuple(r),len(vertices)))
  raw=tuple(vertices),tuple(index)
  # Repeated stone hardware has the same solid with different triangle
  # ordering after drilling. Match the complete local vertex set within
  # 10 nanometres and keep the prototype's original 64-bit coordinates.
  if key=='museo-jumex' and q[2]!='structure':
   raw=(q[1],len(index),tuple(sorted(tuple(round(x/100) for x in v) for v in vertices)))
  s=lookup.get(raw)
  if s is None:s=len(shapes);lookup[raw]=s;shapes.append(([x for r in vertices for x in r],index))
  cat=0 if q[2]=='structure' else 1 if q[2]=='enclosure' else 3 if j in structural else 2
  hist[cat]+=1
  near=([ids[k] for k in links[j] if k in ids and records[k][2]!='enclosure'] if cat in [2,3] else [])
  if key=='national-archives' and q[1]=='Bearing pad at the precast foot':
   near=[ids[k] for k in links[j] if k in ids and records[k][5]['hi'][1]<=q[5]['lo'][1]+.00001]
  if key=='museo-jumex' and q[1] in ('Stone slope','Roof stone rail'):
   near=[ids[k] for k in links[j] if k in ids and records[k][1] in ('Roof undercut head','Roof rail shoe')]
  if key=='museo-jumex' and q[1] in jumex:
   near=[ids[k] for k in links[j] if k in ids and records[k][1] in jumex]
  if key=='arizona-hsib' and hsibBay(q):
   near=[ids[k] for k in links[j] if k in ids and hsibBay(records[k])==hsibBay(q)]
  if key=='evergreen' and q[1]=='Wood sun fin':near=[ids[k] for k in links[j] if k in ids and records[k][1]=='Fin outrigger']
  if key=="erie" and q[1].endswith("bearing pad"):near=[ids[k] for k in links[j] if k in ids]
  if key in ('yale-british-art','van-buren','tortosa','barnes','taubman'):
   near=[ids[k] for k in links[j] if k in ids]
  packed.append([cat,q[0],q[1],q[3],q[10],q[11],q[12],s,ref.tolist(),ids.get(parent[j],-1),near])
 raw=json.dumps([shapes,packed]+([1/scale] if scale!=100000000 else []),separators=(',',':'),ensure_ascii=False).encode('utf8')
 b=base64.b64encode(gzip.compress(raw,compresslevel=7,mtime=0)).decode()
 (out/(key+'.js')).write_text('// Installed solids, contact links and pick identifiers. Rebuild with scripts/id3-enclosure.\nexport default "'+b+'";\n')
 print(key,len(packed),len(shapes),len(b),hist,flush=True)
if __name__=='__main__':pack(sys.argv[1])
