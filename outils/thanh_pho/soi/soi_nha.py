import soi,numpy as np,json,collections
from soi import *
from scipy.spatial import cKDTree
N=[e for e in json.load(open(O+'nha.json')) if e[4]]
tam=[[e[4][0][0]+e[4][1][0]*e[4][3]*M/2,-(e[4][0][1]+e[4][1][1]*e[4][3]*M/2)] for e in N];T=cKDTree(tam)
E=np.concatenate([lay(m) for m in meta if m['ten']=='day_nha'])
a=np.concatenate([E[:,0],E[:,1],E[:,2]]);b=np.concatenate([E[:,1],E[:,2],E[:,0]]);l=np.linalg.norm(a-b,axis=1);k=l>8;a,b=a[k],b[k]
t,d=cham(a,b);k=t>=0;print('cạnh dây dọc nhà',len(a),'chạm',k.sum())
_,i=T.query((a[k]+(b[k]-a[k])*(d[k]/np.linalg.norm(b[k]-a[k],axis=1))[:,None])[:,[0,2]]);_,j=T.query((a[:,[0,2]]+b[:,[0,2]])/2)
c=collections.Counter(i.tolist());g=collections.Counter(j.tolist());print('nhà có bó dây',len(g),'nhà bị xuyên',len(c),'nặng (>10% cạnh)',sum(v>.1*g[q] for q,v in c.items()))
print(collections.Counter(meta[ten[q]]['ten'] for q in t[k]).most_common(6))
pr=collections.defaultdict(lambda:[0,0,0])
for q in g: p=N[q][0].split('_')[0] if '_' in N[q][0] else 'HBT/khác';pr[p][0]+=1;pr[p][1]+=q in c;pr[p][2]+=c[q]>.1*g[q]
print(dict(pr))

if len(sys.argv)>1:
  import os; f='/home/user/kt/phat.json'; P=json.load(open(f)) if os.path.exists(f) else {}
  kn=np.array([meta[ten[q]]['ten']!='co_nha' for q in t[k]]); c2=collections.Counter(np.array(i)[kn].tolist()); m=0
  for q,v in c2.items():
    if v>4: P[N[q][0]]=round(P.get(N[q][0],0)+.25,2); m+=1
  json.dump(P,open(f,'w'),ensure_ascii=False); print('phạt',m)
