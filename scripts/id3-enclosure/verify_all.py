from solve import *
for file in sys.argv[1:]:
 q=json.load(open(file))
 invalid=[]
 for p in q:
  m=make(p[9])
  if not m.is_empty() and m.status().name=='NoError':continue
  a=np.array(p[9]).reshape(-1,3,3);A,B,C=(a-a[0,0]).transpose(1,0,2);invalid.append((p[0],float((np.cross(A,B)*C).sum()/6)))
 if invalid:print(Path(file).stem,len(invalid),max(invalid,key=lambda p:abs(p[1])),flush=True)

 if invalid:raise ValueError(file)
