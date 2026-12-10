from pathlib import Path
from functools import lru_cache
import re,json
ROOT=Path(__file__).parent
SITE=ROOT.parents[2]
lines=(ROOT/'cases.txt').read_text().strip().splitlines()
CASES=[]
for start in range(0,len(lines),6):
 a=lines[start].split('|');i=start//6+1
 CASES.append(dict(id=i,slug=a[0],title=a[1],architect=a[2],location=a[3],category=a[4],system=a[5],width=float(a[6]),height=float(a[7]),cols=int(a[8]),rows=int(a[9]),frame=a[10],text=[s.split('|') for s in lines[start+1:start+5]],parts=lines[start+5].split('|')))
