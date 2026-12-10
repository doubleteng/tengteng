# Pair-specific seat and fastener interfaces. Unmatched penetrations remain visible for review.
import re
R=lambda p,s:bool(re.search(p,s,re.I))
shank=r'\b(shank|screw|bolt|dowel|stainless pin|fixing axis|fastening through|lower rail anchor|fixing shaft|anchor axis|undercut stud|indicative fixing position|indicative folded-edge fixing|fixing head and shank|concrete edge anchor|rear fixing|fixing at rear|anchor position|vertical fixing to deck|panel restraint into cast-in insert)\b'
soft=r'insulation|insulating core|bonded.*core|backing board|sheathing|vapour|vapor|membrane|air and water barrier|acoustic backing|wind paper|moisture.control layer|waterproof mortar'
# (seated part, part that stays continuous); used only when their actual material volumes meet.
zone_pairs={
 '90-100':[(r'clip at back',r'folded.*projecting|corner return|vertical carrier'),(r'corner return leg',r'folded.*projecting'),(r'seat at floor receiver',r'vertical carrier|perimeter receiver')],
 'arizona-hsib':[(r'interface from ceramic',r'hollow P2|receiving horizontal member|jamb'),(r'receiving horizontal member',r'hollow P2|jamb')],
 'artists-ateliers':[(r'reynaers transom',r'reynaers curtain-wall mullion'),(r'bracket.*blade|cantilever blade',r'rail stem|backplate')],
 'barnes':[(r'hanging connector',r'steel hanging strut|Ramon Gray stone'),(r'structural seat fixed',r'concrete roof edge'),(r'stand-off from concrete',r'concrete roof edge|hanging strut')],
 'biberach':[(r'formed blind slat',r'suspension line'),(r'rail (web|flange)',r'projecting vertical blade|side flange'),(r'horizontal edge flange',r'projecting vertical blade|side flange'),(r'bracket web',r'rail web|bracket foot')],
 'calgary-library':[(r'backing-plate|hanger cheek|suspension seat',r'jamb chamber|slab.edge angle')],
 'crac':[(r'multiplex return',r'cassette head or sill|timber stud'),(r'counter-batten|vertical timber batten',r'sun visor')],
 'erie':[(r'continuous perimeter seal',r'window jamb|window transom'),(r'seat extension',r'seat horizontal leg|plate at concrete')],
 'euravenir':[(r'connection tab',r'continuous U carrier|folded sheet return'),(r'folded sheet return',r'through-punched copper')],
 'evergreen':[(r'window head / sill',r'window jamb'),(r'illustrative concealed fixing flange|side return|end return',r'exterior facing'),(r'head return',r'side return')],
 'm9-c':[(r'guide shoe',r'upper pivot'),(r'short vertical hinge barrel',r'SHS|folded sheet jamb'),(r'rail flange',r'rail mounting web')],
 'mjostarnet':[(r'timber wall stud|end stud',r'continuous cassette edge rail|framing around factory-fitted window'),(r'framing around factory-fitted window',r'continuous cassette edge rail')],
 'museo-jumex':[(r'hooked rear clasp',r'horizontal C-shaped profile'),(r'travertine facing plate|travertine edge',r'undercut stud')],
 'national-archives':[(r'cleat return',r'floor edge|cleat against back'),(r'cleat against back',r'monolithic precast')],
 'olver':[(r'clip inside leg',r'clip outside leg'),(r'channel web|furring face',r'side return of the same sheet'),(r'cassette head return|side return|lower inward turn',r'formed aluminium face')],
 'osu-chiller':[(r'backing leg embedded',r'clamp cheek'),(r'back of the bracket recess|concrete body|cast panel edge',r'backing leg embedded|cast-in plate|insert at rear')],
 'pavillon-le-corbusier':[(r'seal rib between',r'carrier folded edge|module upright'),(r'glazing channel body',r'glass lite|nylon lock strip'),(r'returned edge of enamel pan',r'enamelled pan')],
 'south-mountain':[(r'side frame at infilled strip|transverse bar',r'horizontal mesh strand|vertical mesh strand'),(r'lower receiver|screen head rail',r'folded copper plank|independent shade blade')],
 'spiez':[(r'transverse hollow floor-box rib',r'timber edge rib')],
 'springsteen':[(r'indicative rail cleat|indicative cleat bearing leg',r'folded metal course rail|indicative vertical channel')],
 'taubman':[(r'clip leg|clip foot',r'girt face|continuous tongue|clip foot'),(r'folded steel face return',r'exterior coated steel face'),(r'interior galvanized steel liner',r'clip leg|continuous tongue')],
 'tortosa':[(r'stainless-steel support from panel tab',r'cast-in-place inner concrete pier|rear attachment tab|support heel'),(r'stainless-steel support heel',r'cast-in-place inner concrete pier'),(r'fluted GRC front shell',r'rear attachment tab')],
 'van-buren':[(r'receiver return under perimeter',r'perimeter extrusion'),(r'recessed reveal',r'projecting receiver leg|receiver return'),(r'projecting receiver leg',r'receiver return')],
 'yale-british-art':[(r'channel flange',r'channel web|head angle vertical leg'),(r'channel web|channel flange',r'fold at side'),(r'horizontal angle leg',r'upright leg')],
}
zone_pairs['erie'] += [(r'ground and polished architectural concrete',r'plate at concrete rear face')]
zone_pairs['olver'] += [(r'head return',r'side return'),(r'lower inward turn',r'folded hook'),(r'hooked tip',r'folded hook')]
zone_pairs['pavillon-le-corbusier'] += [(r'glazing channel body',r'insulating glass perimeter spacer')]
zone_pairs['m9-c'] += [(r'shs|folded sheet|perforated folded',r'upper pivot|lower pivot|hinge tang'),(r'guide shoe',r'upper pivot'),(r'hinge tang',r'short vertical hinge barrel')]
zone_pairs['biberach'] += [(r'metal head cover',r'suspension line')]
# Per-project members that terminate at the continuous bearing, opening trimmer,
# chord or aperture shown in that project's plan/section (receiver is on the right).
frame_pairs={
 '90-100':[(r'heavy plank mill floor|historic timber roof deck',r'historic brick pier'),(r'residential cross-wall|concrete lift shaft wall',r'residential floor plate')],
 'arizona-hsib':[(r'clear-span steel girder',r'west concrete receiving beam|east concrete edge beam'),(r'west concrete receiving beam|east concrete edge beam',r'loft bearing')],
 'artists-ateliers':[(r'stair-floor landing|cast stair flight',r'RC floor')],
 'barnes':[(r'gallery beam along room wall|perimeter gallery steel beam',r'gallery support at wall line'),(r'gallery balcony floor|pavilion .*floor',r'gallery support|court-edge concrete support')],
 'biberach':[(r'truss web diagonal',r'truss panel upright|steel truss .*chord'),(r'truss panel upright',r'steel truss .*chord'),(r'point support',r'teaching gallery around')],
 'calgary-library':[(r'level .*atrium|level .*separate polygon',r'plan-marked column|concrete core|precast double tee'),(r'precast double tee',r'concrete sidewall')],
 'crac':[(r'existing .*concrete post|existing concrete end wall',r'concrete floor around|concrete roof slab')],
 'erie':[(r'cross beam between',r'steel floor-edge beam|steel frame support'),(r'steel floor-edge beam',r'steel frame support'),(r'deep girder at raised gym roof',r'gym roof .*plate')],
 'euravenir':[(r'reinforced concrete lift wall|perimeter / podium post',r'slab at level'),(r'perimeter beam at plate',r'perimeter / podium post')],
 'evergreen':[(r'douglas-fir pergola beam',r'solar pergola upper chord'),(r'truss web',r'bowstring truss curved chord'),(r'classroom wing .*floor',r'classroom column line')],
 'm9-c':[(r'apartment stair / lift enclosure|housing crosswall',r'housing slab'),(r'concrete balcony between',r'concrete balcony between')],
 'mjostarnet':[(r'trä8 joist|lower timber flange|Trä8 deck',r'glulam column|CLT shaft wall')],
 'museo-jumex':[(r'core wall beside access opening|elevator and service core wall',r'concrete gallery slab|below-grade concrete floor')],
 'national-archives':[(r'archive row gallery stair',r'partial gallery at storage-room doors')],
 'olver':[(r'north wing .*floor|west wing .*floor',r'glulam column at framing axis')],
 'osu-chiller':[(r'equipment-level transverse steel framing',r'continuous equipment-level longitudinal girder|galvanized steel column'),(r'continuous equipment-level longitudinal girder',r'galvanized steel column')],
 'pavillon-le-corbusier':[(r'module sill|welded frame head',r'module upright'),(r'upper gallery floor|roof terrace',r'module upright')],
 'south-mountain':[(r'transverse steel beam',r'grid-line floor or roof girder|steel support'),(r'grid-line floor or roof girder',r'steel support')],
 'spiez':[(r'timber box rib, pitch indicative',r'perimeter closing rib|closing rib along stair'),(r'timber box rib|interior glulam girder',r'cast concrete stair core')],
 'springsteen':[(r'upper CLT floor',r'steel column on perimeter|column on the upper gallery'),(r'glulam floor beam',r'glulam girder below occupied')],
 'taubman':[(r'secondary floor or roof beam|transverse primary girder',r'longitudinal edge or spine girder'),(r'level .*slab|longitudinal edge or spine girder',r'steel column')],
 'tortosa':[(r'concrete pier behind south GRC|concrete circulation wall',r'setback upper floor|upper floor with circulation|concrete floor over open')],
 'van-buren':[(r'transverse roof steel terminating',r'longitudinal roof steel|steel trimmer'),(r'steel rooflight header',r'steel trimmer')],
 'yale-british-art':[(r'concrete beam|cast concrete floor|roof coffer',r'cast-in-place concrete column'),(r'roof coffer',r'concrete beam')]
}
def fit(slug,a,b,portion):
 n,m=a[1],b[1]
 if a[4]==b[4]=='zone':
  # Through-fastener receivers get the bore occupied by the modeled shank.
  if R(shank,m) and not R(shank,n) and not R(r'head of|bolt head|washer|nut at',n):return True
  if R(soft,n) and not R(soft,m):return True
  if R(r'(head or sill spacer|horizontal edge spacer|horizontal spacer)',n) and R(r'vertical edge spacer|jamb spacer',m):return True
  if any(R(x,n) and R(y,m) for x,y in zone_pairs[slug]):return True
 if a[4]==b[4]=='enclosure':
  if R(r'transom|head rail|window head',n) and R(r'mullion|jamb|vertical frame',m):return True
  if R(r'glazing|glazed|glass lite|vision glass',n) and not R(r'frame|mullion|transom|head|jamb|rail|spacer',n) and R(r'mullion|transom|window frame|glazing surround|vertical frame',m):return True
 if a[4]==b[4]=='structure':
  if any(R(x,n) and R(y,m) for x,y in frame_pairs[slug]):return True
  # Cope beam ends at their supports. Exclude monolithic concrete boundaries and
  # interior crossings of long undivided members (unpublished splices).
  if R(r'concrete|masonry',n) and R(r'concrete|masonry',m):return False
  receiving=R(r'column|\bpost\b|pier|core wall|bearing wall|shaft wall|truss chord|glulam girder|edge girder|longitudinal girder|primary girder|perimeter.*girder',m)
  linear=R(r'beam|girder|joist|purlin|truss web|truss panel upright|trimmer|rafter|flange|cross.brace|truss diagonal|tee #?\d',n)
  if receiving and linear:
   box,other=a[7],b[7];axis=max([0,1,2],key=lambda k:box['hi'][k]-box['lo'][k])
   near=min(abs(other['lo'][axis]-box['hi'][axis]),abs(other['hi'][axis]-box['lo'][axis]),abs(other['hi'][axis]-box['hi'][axis]),abs(other['lo'][axis]-box['lo'][axis]))
   return near<min(.65,(box['hi'][axis]-box['lo'][axis])*.15)
 return False
