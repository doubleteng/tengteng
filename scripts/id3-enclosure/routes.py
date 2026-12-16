from pathlib import Path
import json,sys
folder=Path('unified/components')
source=Path(__file__).with_name('paths.json')
paths=json.loads(source.read_text())
def select(label,name):return [label,name,None]
paths['spiez'][-1]=select('Wood post','Glulam post')
paths['spiez'].append(select('Concrete base','Concrete base'))
paths['erie']=[select('Gym deck','Gym roof deck'),select('Roof beams','Gym roof beam'),select('Gym girders','Deep gym girder'),select('Steel posts','Column'),select('Column bases','Column footing')]
paths['euravenir']=[select('Arcade roof','Office slab 1'),select('Inset girder','Arcade girder'),select('Street posts','Arcade post'),select('Ground floor','Office slab 0')]
paths['tortosa']+=[['Street level','Concrete floor',[0]],select('Basement wall',['Basement bearing wall','Basement wall','Concrete column']),select('Basement floor','Basement floor')]
def level(label,name,y):return [label,name,{'base':y}]
plazaRoute=[select('Round columns','Concrete column'),select('Plaza slab','Public plaza'),select('Plaza beams','Plaza girder'),select('Lower columns','Lower concrete column'),select('Basement','Basement')]
paths['museo-jumex']=[level('Event floor','Gallery slab',4.66),level('Ribs','Concrete floor beam',3.67),select('Perimeter','Column line girder')]+plazaRoute
paths['museo-jumex_rail']=[select('Steel rafters','Secondary rafter'),select('Truss chords','Roof truss chord'),select('End posts','Roof end post'),select('Ring beam','Roof bearing'),level('Upper walls','Gallery wall',16),level('Floor','Gallery slab',15.76),level('Edge beams','Gallery perimeter beam',15.2),level('Walls','Gallery wall',10.8),level('Floor','Gallery slab',10.56),level('Edge beams','Gallery perimeter beam',9.42),level('Terrace piers','Gallery wall',4.9),level('Event floor','Gallery slab',4.66),select('Perimeter','Column line girder')]+plazaRoute
for key in ['artists-ateliers_a1','artists-ateliers_d4']:
 paths[key]=[['Roof slab','Studio slab',[4]]]
 paths[key+'_rail']=[['Roof slab','Studio slab',[4]]]
 for j,y in enumerate([12.6,8.4,4.2,0]):
  paths[key+'_rail']+=[level('Column','Studio column',y),['Ground floor' if j==3 else 'Floor below','Studio slab',[3-j]]]
  paths[key]+=[level('Core walls','Concrete core',y),['Ground floor' if j==3 else 'Floor below','Studio slab',[3-j]]]
paths['arizona-hsib']=[level('Topping','Final concrete topping',4.572-.0762),level('Deep deck','Versa Deep-Dek composite floor',4.572-.2794),level('90 ft girders','90 foot plate girder',4.572-1.2194),level('Seats','Girder bearing seat',4.572-1.2744),level('Concrete bands','Concrete support band',4.572-1.28),level('Columns','Loft support column',0),select('Base','Base slab')]
paths['arizona-hsib_rail']=[level('Porch slab','Porch slab',3*4.572-.32),level('Porch columns','Porch column',2*4.572),level('Transfer slab','Porch slab',2*4.572-.32),select('Transfer beam','V transfer beam'),select('V columns','V column'),select('Base','Base slab')]
paths['evergreen']=[select('Topping','Concrete topping'),select('Acoustic mat','Rubber acoustic underlayment'),level('Five-ply CLT','Five-ply CLT deck',4.0372),select('Joists','Gym ceiling joist'),select('Transfer girders','Steel transfer girder over gym'),select('Perimeter columns','Gym perimeter column'),select('Lower floor','Below grade floor')]
paths['evergreen_rail']=[level('Mezzanine','Dining wing floor',4.0672),select('Edge beams','Hung mezzanine beam'),select('Hangers','Mezzanine hanger'),select('Upper girders','Upper dining girder'),select('Dining columns','Dining steel column'),select('Lower floor','Below grade floor')]
paths['national-archives']=[level('Roof','Repository floor',17.69),level('Roof girders','Stack girder',17.15),level('Top columns','Repository column',9.8),level('Storage floor','Repository floor',9.54),level('Girders','Stack girder',9),level('Columns','Repository column',5.15),level('Lower slab','Repository floor',4.89),level('Lower girders','Stack girder',4.35),level('Lower posts','Repository column',0),level('Grade','Repository floor',-.26)]
paths['national-archives_rail']=[level('Office roof','Office floor',9.79),level('Steel beams','Office beam',9.39),level('Posts','Office column',5),level('Office slab','Office floor',4.79),level('Lower beams','Office beam',4.39),level('Lower posts','Office column',0),level('Grade','Office floor',-.21)]
plantBase=[select('Columns','Steel column'),select('Ground floor','Ground slab'),select('Concrete beams','Ground floor beam'),
 select('Piers and buttresses',['Wall buttress','Basement pier']),select('Base slab','Basement slab')]
paths['barnes']=[select('Canopy deck','Light box deck'),select('Cross beams','Roof cross beam'),select('Top chords','Top chord'),select('Web members',['Truss web','Truss vertical']),select('Bottom chords','Bottom chord'),select('Bearings','Truss bearing arm'),select('Court piers','Court pier'),select('Base pads','Base pad')]
paths['barnes_rail']=[select('Gallery decks','Gallery deck'),select('Steel beams','Gallery beam'),select('Edge girders','Gallery edge girder'),select('Columns','Gallery column'),select('Base pads','Base pad')]
paths['taubman']=[select('Bridge deck','Bridge deck'),select('Cross beams','Secondary steel'),select('Longitudinal steel',['Bridge chord','Spine girder']),select('Inclined legs','Steel raker'),select('Shared bases','Raker footing')]
paths['taubman_rail']=[select('Lab deck','Laboratory deck'),select('Secondary beams','Secondary steel'),select('Edge girders','Edge girder'),select('Transfer beams','Transverse girder'),select('Inset columns','Inset column'),select('Footings','Column footing')]
paths['south-mountain']=[select('Lantern roofs','Lantern lid'),select('Joists','Monitor joist'),select('Head beams','Lantern head'),select('Posts','Lantern post'),select('Curbs','Monitor curb'),select('Roof girders','Roof girder'),select('Columns','Steel column'),select('Footings','Column footing')]
paths['south-mountain_rail']=[select('Upper floor','Floor deck'),select('Floor girders','Floor girder'),select('Overhang beams','Overhang girder'),select('Porch columns','Porch column'),select('Footings','Column footing')]
paths['osu-chiller']=[select('Tower feet','Equipment bearing'),select('Rails','Equipment rail'),select('Transfer beams','Tower transfer beam')]+plantBase
paths['osu-chiller_rail']=[select('Crown girders','Crown girder'),level('Ties','Facade tie beam',37.63),
 select('Heads','Crown head block'),select('Screen posts','Screen post')]+plantBase
paths['pavillon-le-corbusier']=[
 select('Steel sheets',['Welded canopy sheet','Link sheet']),
 select('Welded ribs',['Welded stiffener','Canopy spine','Link seam']),
 select('Plate girders',['Canopy edge girder','Link girder']),
 select('Seats','Canopy seat'),select('Nine supports',['Canopy column','Canopy wall pier','Link wall pier']),
 select('Base plates','Canopy base plate'),select('Footings','Canopy footing')]
paths['pavillon-le-corbusier_rail']=[
 select('Floor cassettes','Gallery cassette'),level('Seat angles','Cassette bearing angle',2.428),
 level('Frame rails','Module rail',2.383),level('Frame joints','Bolted frame node',2.32),
 level('Uprights','Module upright',.06),level('Feet','Bolted frame node',-.06),
 select('Concrete deck',['Ground deck','Basement lid']),select('Basement walls','Bearing wall'),select('Base slab','Basement')]
def truss(prefix):return [prefix+' '+name for name in ('chord','diagonal','vertical')]
paths['calgary-library_building']=[select('Library floor','Upper floor 0'),select('30 m truss',truss('Branch truss')),select('55 m truss',truss('Entrance truss')),select('Steel bearings','Transfer support'),select('Concrete piers','Concrete support')]
paths['calgary-library_building_rail']=[select('53 flanges','Double tee flange'),select('106 stems','Precast stem'),select('Track walls','Rail enclosure wall')]
for j in [1,3,5]:paths['tortosa'][j]=level(paths['tortosa'][j][0],'Concrete pier',{1:10.61,3:7.13,5:3.65}[j])
paths['tortosa']=paths['tortosa'][:7]+[select('Street wall','Ground bearing wall'),['Street slab','Concrete floor',[0]],select('Basement wall','Basement wall'),select('Basement floor','Basement floor')]
paths['tortosa'][0][0]='Waffle roof'
paths['tortosa_rail']=[['Floor over glass','Concrete floor',[1]],select('Entrance beam','Entrance beam'),select('Street jambs','Street jamb'),['Street slab','Concrete floor',[0]],select('Basement jambs','Basement jamb'),select('Basement floor','Basement floor')]
paths['springsteen']=[select('CLT roof','Three-ply CLT roof'),level('Secondary beams','Glulam secondary',9.144-.4),level('Twin girders','Paired glulam girder',9.144-.88),level('Bearing caps','Girder bearing cap',9.144-.98),level('Upper posts','Glulam post',4.48),select('Post bearing','Glulam transfer block'),level('Lower girders','Paired glulam girder',4.375-.88),level('Bearing caps','Girder bearing cap',4.375-.98),level('Lower posts','Glulam post',0),select('Ground','Ground slab')]
paths['springsteen_rail']=[select('Composite deck','Composite roof deck'),select('70 ft span','70 ft steel beam'),select('Edge girders','Theater edge girder'),select('Masonry walls','Masonry shear wall'),select('Ground','Ground slab')]
paths['van-buren']=[select('Roof deck','Roof deck'),select('Cross beams','Cross beam'),select('Girders','Canopy girder'),select('Head plates','Head plate'),select('Steel columns','Steel column'),select('Base plates','Base plate'),select('Ground supports',['Interior floor','Column bearing at grade'])]
paths['yale-british-art']=[select('Coffers','Concrete coffer'),select('Coffer bearings','Coffer bearing'),select('Roof grid','Roof beam grid')]
for k in range(4,-1,-1):
 paths['yale-british-art'].append(select('Supports '+str(k),['Concrete column '+str(k)]+(['Basement wall'] if not k else [])+(['Lecture hall wall'] if k==1 else [])))
 if k:paths['yale-british-art'].append(select('Floor '+str(k),['Gallery slab '+str(k-1),'Perimeter beam '+str(k-1),'Gallery beam '+str(k-1)]+(['Transfer beam'] if k==2 else [])))
paths['yale-british-art'].append(select('Basement','Basement'))
out={}
for key,path in paths.items():
 if len(sys.argv)>1 and key not in sys.argv:continue
 k=key.removesuffix('_rail')
 q=json.loads((folder/(k+'.json')).read_bytes())
 adj,shards,orphan=json.loads((folder/(k+'.contact')).read_bytes())
 skip={i for group in shards for i in group}
 ids={j:i for i,j in enumerate(j for j in range(len(q)) if j not in skip)}
 groups=[];labels=[]
 for label,name,spec in path:
  candidates={j for j in ids if q[j][2]=='structure' and (q[j][1] in name if isinstance(name,list) else q[j][1]==name and (spec==None or (abs(q[j][5]['lo'][1]-spec['base'])<.01 if isinstance(spec,dict) else int(q[j][0].split('/')[-1]) in spec)))}
  groups.append(candidates);labels.append(label)
 def connected(prev,group):
  # Keep the part of each named assembly bearing on its next support.
  found={j for i in prev for j in adj[i] if j in group}
  edge=list(found)
  for j in edge:
   for i in adj[j]:
    if i in group and i not in found:found.add(i);edge.append(i)
  return found
 for j in range(1,len(groups)):
  viable=connected(groups[j-1],groups[j])
  if not viable:
   print('GAP',key,j,labels[j-1:j+1],len(groups[j-1]),len(groups[j]))
   continue
  groups[j]=viable
 for j in range(len(groups)-2,-1,-1):
  groups[j]=connected(groups[j+1],groups[j])
 if not all(groups):continue
 if key=='yale-british-art':
  groups=[set.union(*groups[:3])]+groups[3:]
  labels=['Roof + coffers']+labels[3:]
 if key=='osu-chiller_rail':
  groups=groups[:1]+[groups[1]|groups[2]]+groups[3:]
  labels=labels[:1]+['Ties and heads']+labels[3:]
 if key=='pavillon-le-corbusier_rail':
  groups=groups[:2]+[groups[2]|groups[3]]+groups[4:]
  labels=labels[:2]+['Rails + joints']+labels[4:]
 if key=="national-archives":
  groups=groups[:3]+[groups[3]|groups[4],groups[5],groups[6]|groups[7]]+groups[8:]
  labels=["Roof","Roof girders","Top columns","Upper floor + beams","Middle columns","Lower floor + beams","Lower columns","Grade"]
 if key=='museo-jumex_rail':
  # Keep every checked intermediate bearing, grouping contiguous steps for display.
  spans=[('Rafters',0,1),('Trusses',1,3),('Roof bearing',3,4),('Upper walls',4,5),('Gallery floors',5,10),('Terrace',10,13),('Columns',13,14),('Below grade',14,18)]
  groups=[set().union(*groups[a:b]) for _,a,b in spans]
  labels=[name for name,_,_ in spans]
 assert len(set().union(*groups))==sum(map(len,groups)),key
 out[key]=[[label,sorted(ids[j] for j in group)] for label,group in zip(labels,groups)]
 print(key,','.join(str(len(g)) for g in groups))
if len(out)==len(paths):
 Path('hb/load-paths.js').write_text("""// Gravity examples. Each step references installed component ids, filtered
// in both directions through measured surface contacts by routes.py.
export const paths={\n"""+',\n'.join('  '+json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in out.items())+"""
};
export function loadGroups(parts,path){
 const groups=new Map();
 path.forEach(([,ids],step)=>{for(const id of ids)if(parts[id]?.frame)groups.set(id,step);});
 return groups;
}
""")

elif len(sys.argv)>1 and len(out)==len(sys.argv)-1:
 import re
 file=Path('hb/load-paths.js')
 text=file.read_text()
 for key,groups in out.items():
  line='  '+json.dumps(key)+':'+json.dumps(groups,separators=(',',':'))
  if '  '+json.dumps(key)+':' in text:
   text=re.sub('^  '+json.dumps(key)+':.*?(,?)$',lambda m:line+m[1],text,flags=re.M)
  else:text=text.replace('export const paths={\n','export const paths={\n'+line+',\n')
 file.write_text(text)
else:raise SystemExit('Some load examples do not touch. See GAP above.')
