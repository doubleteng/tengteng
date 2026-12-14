"""Refresh the per-case import maps after emitting installed models."""
from pathlib import Path
import hashlib,json,re
base='/teaching/id3/morphology/enclosure/handbook/'
def stamp(file):
 return hashlib.sha256(Path(file).read_bytes()).hexdigest()[:12]
for page in Path('teaching/id3/enclosure').glob('*/index.html'):
 s=page.read_text()
 m=re.search(r'<script type="importmap">(.*?)</script>',s)
 obj=json.loads(m[1])
 table=obj['imports']
 for f in Path(base[1:]).glob('installed/*.js'):
  key='/'+str(f)
  table[key]=key+'?v='+stamp(f)
 key=base+'load-paths.js'
 table[key]=key+'?v='+stamp(key[1:])
 page.write_text(s[:m.start(1)]+json.dumps(obj,separators=(',',':'))+s[m.end(1):])
