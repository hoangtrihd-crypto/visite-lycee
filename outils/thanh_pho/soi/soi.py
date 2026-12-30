import json,sys,numpy as np,collections,trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
O='/home/user/kt/luoi_tho/' if 'giai' in sys.argv[0] else '/home/user/kt/luoi/';M=39.37;meta=json.load(open(O+'meta.json'));V=np.fromfile(O+'v.bin','f4')
lay=lambda m:V[m['off']//4:m['off']//4+m['n']*3].reshape(-1,3,3)
BO=('cot_dien','day_','vet_ban','cay','bui','mã','ma_nha')+(('co_nha',) if 'giai' in sys.argv[0] else ())
vat=[];ten=[]
for i,m in enumerate(meta):
  if m['ten'].startswith(BO): continue
  T=lay(m); 
  if len(T)==0: continue
  hi=T[:,:,1].max(1); T=T[hi>40]   # bỏ mặt đất, đường
  if len(T): vat.append(T); ten+=[i]*len(T)
F=np.concatenate(vat).astype('f8'); ten=np.array(ten); ok=np.linalg.norm(np.cross(F[:,1]-F[:,0],F[:,2]-F[:,0]),axis=1)>1e-3; F=F[ok]; ten=ten[ok]
C=np.array([F.reshape(-1,3).mean(0)[0],0,F.reshape(-1,3).mean(0)[2]])
ms=trimesh.Trimesh((F-C).reshape(-1,3),np.arange(len(F)*3).reshape(-1,3),process=False); R=RayMeshIntersector(ms)
def cham(A,B):   # đoạn A→B (đơn vị map, trục three) có xuyên mặt nào ; trả chỉ số tam giác (-1 : không) và chỗ
  A=np.asarray(A,'f8')-C;D=np.asarray(B,'f8')-C-A;l=np.linalg.norm(D,axis=1);l[l==0]=1e-9;U=D/l[:,None]
  t=np.full(len(A),-1);d=np.full(len(A),np.inf)
  loc,ir,it=R.intersects_location(A,U,multiple_hits=False); q=np.linalg.norm(loc-A[ir],axis=1);k=q<=l[ir]; t[ir[k]]=it[k];d[ir[k]]=q[k]
  return t,d
def duong(a,b,vong):
  a,b=np.array(a),np.array(b);n=max(5,min(14,int(np.ceil(np.hypot(a[0]-b[0],a[2]-b[2])/2.5))));t=np.linspace(0,1,n+1)[:,None];P=a+(b-a)*t;P[:,1]-=4*vong*(t*(1-t))[:,0];return P*M
if __name__=='__main__':
  cot=json.load(open('/home/user/visite-lycee/v37/tp/cot.json'))['cot'];D=json.load(open(O+'day.json'))
  A=[];B=[];W=[]
  for w,(i,j,k,a,b,r,vo) in enumerate(D):
    P=duong(a,b,vo); 
    if k=='nha': # bỏ 0,1 m cuối, chỗ mắc vào tường
      pass
    for q in range(len(P)-1): A.append(P[q]);B.append(P[q+1]);W.append(w)
  t,d=cham(A,B);W=np.array(W)
  x=np.zeros(len(D),bool);x[W[t>=0]]=1
  print('sợi dây',len(D),'xuyên',x.sum())
  cap=collections.defaultdict(lambda:[0,0]);ngu=collections.Counter()
  for w,e in enumerate(D): c=cap[(e[0],e[1],str(e[2]))];c[0]+=1;c[1]+=int(x[w])
  for i in np.where(t>=0)[0]: ngu[meta[ten[t[i]]]['ten']]+=1
  for loai in('ha','cap','trung','3','nha'):
    q=[v for k,v in cap.items() if k[2]==loai];print(loai,'nhịp',len(q),'nhịp có dây xuyên',sum(v[1]>0 for v in q),'xuyên hơn nửa',sum(v[1]>v[0]/2 for v in q))
  print(ngu.most_common(15))
  json.dump([[*k,*v] for k,v in cap.items()],open('/home/user/kt/day_xau.json','w'))
  # cột
  E=np.concatenate([lay(m) for m in meta if m['ten']=='cot_dien_xa']);E=E[E[:,:,1].max(1)>30]
  a=np.concatenate([E[:,0],E[:,1],E[:,2]]);b=np.concatenate([E[:,1],E[:,2],E[:,0]]);t,d=cham(a,b);k=t>=0
  from scipy.spatial import cKDTree
  T=cKDTree([[c[1],-c[2]] for c in cot]);_,ii=T.query((a[k]+b[k])[:,[0,2]]/2)
  h=collections.defaultdict(lambda:[0,1e9,collections.Counter()])
  for c,y,tt in zip(ii,(a[k]+b[k])[:,1]/2,t[k]): e=h[int(c)];e[0]+=1;e[1]=min(e[1],y/M);e[2][meta[ten[tt]]['ten']]+=1
  print('cột chạm vật khác',len(h));cc=collections.Counter(cot[i][0] for i in h);print(cc)
  json.dump({i:[cot[i][0],cot[i][1:3],v[0],round(float(v[1]),2),v[2].most_common(2)] for i,v in h.items()},open('/home/user/kt/cot_xau.json','w'),ensure_ascii=False)
