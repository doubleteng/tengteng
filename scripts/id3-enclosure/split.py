from solve import *
from contact import audit,linksFor
# Do not treat two pieces of a clipped solid as joined through a common part id.
def main(f):
 key=Path(f).stem
 src=json.load(open(f))
 out=[];broken=cc.Counter()
 for i,p in enumerate(src):
  arr=np.array(p[9]).reshape(-1,3,3)
  vs={};conn=list(range(len(arr)))
  def root(i):
   while conn[i]!=i:i=conn[i]
   return i
  for j,t in enumerate(arr.tolist()):
   for point in t:
    k=tuple(point)
    if k in vs:conn[root(j)]=root(vs[k])
    else:vs[k]=j
  g=cc.defaultdict(list)
  for j in range(len(arr)):g[root(j)].append(j)
  if len(g)==1:
   # Boolean operations can leave zero-thickness shells at coplanar contacts.
   a,b,c=(arr-arr[0,0]).transpose((1,0,2))
   volume=abs((np.cross(a,b)*c).sum())/6
   if volume<1e-7:
    area=np.linalg.norm(np.cross(b-a,c-a),axis=1).sum()*.5
    if volume<1e-14 or volume<area*5e-8:continue
   out.append(p)
   continue
  pieces=[];holes=[]
  for l in g.values():
   t=arr[l];lo=t.min((0,1));hi=t.max((0,1))
   a,b,c=(t-lo).transpose((1,0,2));vol=(np.cross(a,b)*c).sum()/6
   if abs(vol)<1e-11 or (hi-lo).min()<2e-7:continue
   if abs(vol)<1e-7 and abs(vol)<np.linalg.norm(np.cross(b-a,c-a),axis=1).sum()*2.5e-8:continue
   (holes if vol<0 else pieces).append((t,lo,hi,vol))
  # Inner shells delimit a void in the smallest enclosing body.
  voids=cc.defaultdict(list)
  for t,a,b,v in holes:
   hosts=[(w,j) for j,(_,lo,hi,w) in enumerate(pieces) if (lo<=a+1e-7).all() and (b<=hi+1e-7).all()]
   if not hosts and abs(v)<1e-7:continue
   host=min(hosts)[1];voids[host].append(t)
  for j,(t,lo,hi,v) in enumerate(pieces):
   q=p[:];q[9]=np.concatenate([t]+voids[j]).flatten().tolist();q[5]={'lo':lo.tolist(),'hi':hi.tolist()};out.append(q)
   broken[p[1]]+=1
 links=linksFor(out)
 sf=audit(key,out,links,True);gaps=audit(key,out,links)
 path=Path('unified/components',key+'.json')
 path.with_suffix('.contact').write_text(json.dumps([links,sf,gaps]))
 path.write_text(json.dumps(out,separators=(',',':'),ensure_ascii=False))
 path.with_suffix('.log').write_text(str(broken.most_common(10)))
if __name__=='__main__':main(sys.argv[1])
