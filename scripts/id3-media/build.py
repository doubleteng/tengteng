"""Build the course against the Cloudflare media archive, without contacting Drive."""
import json, re
from pathlib import Path
from urllib.request import urlopen
root=Path('dist/teaching/id3')
host='https://ltu-id3-media.teng-portfolio-11e715bd5693.workers.dev/'
import time
for attempt in range(12):
 try:
  archive=json.load(urlopen(host+'manifest.json?build='+str(time.time_ns()),timeout=60))
  if any(len(v)>3 for v in archive.values()):break
 except OSError:
  if attempt==11:raise
 time.sleep(10)
atlas=(root/'morphology/atlas/media.js').read_text()
records=json.loads(atlas[atlas.index('{'):atlas.rindex('}')+1])
docs={x['id'] for group in records.values() for x in group if x['title'].lower().endswith(('.pdf','.skp','.skb'))}
products=(root/'morphology/energy/data.js').read_text().split('export const products = ')[1]
docs.update(re.findall(r'"(1[\w-]{32})"',products))
missing=set()
used=set()
def link(key):
 if key not in archive:
  missing.add(key)
  return 'MISSING/'+key
 name=archive[key][0]
 assert re.fullmatch(re.escape(key)+r'\.(jpg|png|gif|webp|avif|mp4)',name)
 used.add(key)
 return host+name
def reference(m):
 key=m[1]
 if key in docs:return m[0]
 return link(key)+('?id='+key if '/open?' in m[0] else '')
def patch(f,s):
 if f.name=='admission.js':
  s=s.replace('#featured iframe','#featured video')
  s=s[:s.index("  section.ontoggle =")]+s[s.index("  byId('return-overview').hash"):]
 if f.as_posix().endswith('/film/index.html'):
  s=s.replace('<div id="private-player"></div>','').replace('Watch the two-minute preview','Private review')
  s=re.sub(r'<iframe title="Ava Barbat project film".*?</iframe>', '<video controls playsinline preload="metadata" aria-label="Ava Barbat project film" data-preview="'+link('1Q5ypyjT3ZKD988Pl2JVbt1u5DVmXD3H7')+'"></video>',s)
  s=re.sub(r'https://drive\.usercontent\.google\.com/download\?id=([\w-]+)&amp;export=download"',lambda m:link(m[1])+'" download="The-Concordia.mp4"',s)
 if f.name=='film.css':s=s.replace('.featured iframe','.featured video')
 s=re.sub(r'https://lh3\.googleusercontent\.com/d/([\w-]{24,80})=s0',lambda m:link(m[1]),s)
 s=re.sub(r'https://drive\.google\.com/(?:file/d/|open\?id=)([\w-]{24,80})(?:/view(?:\?usp=drivesdk)?)?',reference,s)
 s=s.replace("'https://lh3.googleusercontent.com/d/'+new URL(url).searchParams.get('id')+'=s0'","url")
 s=s.replace("'https://lh3.googleusercontent.com/d/'+id+'=w800'",'id3Asset(id,true)')
 s=re.sub(r"'https://lh3\.googleusercontent\.com/d/'\s*\+\s*id\s*\+\s*'(?:=s0|=w8192|=w800)'","id3Asset(id)",s)
 s=s.replace("'https://lh3.googleusercontent.com/d/'+id+'='+size","id3Asset(id,size==='w800')")
 s=s.replace('https://lh3.googleusercontent.com/d/${id}=w800','${id3Asset(id,true)}')
 s=s.replace("'https://drive.google.com/open?id='+source","id3Asset(source)+'?id='+source")
 s=s.replace("'https://drive.google.com/open?id='+id","id3Asset(id)+'?id='+id")
 s=s.replace("'https://drive.google.com/file/d/'+id+'/view'","id3Asset(id)")
 if 'id3Asset(' in s:
  assert f.suffix=='.js',f
  s="import {id3Asset} from '/teaching/id3/media-map.js';\n"+s
 if 'googleusercontent.com/d/' in s or 'drive.usercontent.google.com' in s or 'drive.google.com/open?' in s:
  raise ValueError(f)
 return s
for f in root.rglob('*'):
 if f.suffix not in ('.css','.html','.js','.mjs','.json','.svg','.txt'):continue
 s=f.read_text()
 raw=set(re.findall(r'''["'](1[a-zA-Z0-9_-]{32})["'|]''',s))
 raw-=set(re.findall(r'''["']?folder["']?\s*:\s*["']([\w-]{33})["']''',s))
 for key in raw-docs:link(key)
 if not ('google' in s or f.name=='film.css'):continue
 new=patch(f,s)
 if new!=s:
  if f.suffix=='.json':json.loads(new)
  f.write_text(new)
print('MEDIA resolved:',len(used),'missing:',len(missing),sorted(missing)[:100])
assert not missing
mapping={k:[v[0],*v[3:]] for k,v in archive.items()}
(root/'media-map.js').write_text('const files='+json.dumps(mapping,separators=(',',':'))+';\nexport const id3Asset = (id,small=false) => '+json.dumps(host)+' + (small && files[id][1] || files[id][0]);\n')
