import pickle,numpy as np,math,shapely,collections
from shapely import STRtree
from shapely.geometry import Polygon
from pyproj import Transformer
D='/home/user/hd/data/';B=pickle.load(open(D+'built.pkl','rb'));Z=np.load(D+'ht.npz');A=Z['a'];x0,y1=int(Z['x0']),int(Z['y1'])
U=Transformer.from_crs('+proj=tmerc +lat_0=20.941625 +lon_0=106.336191 +k=1 +ellps=WGS84',32648,always_xy=True)
def rect(q,g=0):
  c,s=math.cos(q['a']),math.sin(q['a']); return Polygon([(q['x']+a*(q['w']/2+g)*c-b*(q['d']/2+g)*s,q['y']+a*(q['w']/2+g)*s+b*(q['d']/2+g)*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
out=B['out']; Q=np.array([rect(q) for q in out]); keep=np.ones(len(out),bool)
# trùng nhau > 30% : bỏ khối nhỏ
tr=STRtree(Q); i,j=tr.query(Q,predicate='intersects'); m=i<j; i,j=i[m],j[m]; ar=shapely.area(Q)
for a,b,o in zip(i,j,shapely.area(shapely.intersection(Q[i],Q[j]))):
  s=a if ar[a]<ar[b] else b
  if o>.3*ar[s]: keep[s]=False
out=[q for q,k in zip(out,keep) if k]; Q=Q[keep]; tr=STRtree(Q); surf=B['surf']; shapely.prepare(surf); zone=B['zone']; shapely.prepare(zone)
new=[]; NQ=[]; front=cov=0
for k,r in enumerate(B['roads']):
  l=r['l']; 
  if l.length<8: continue
  t=np.arange(.5,l.length,1.); p=shapely.get_coordinates(shapely.line_interpolate_point(l,t)); q=shapely.get_coordinates(shapely.line_interpolate_point(l,np.minimum(t+2,l.length)));q0=shapely.get_coordinates(shapely.line_interpolate_point(l,np.maximum(t-2,0)))
  v=q-q0; v/=np.linalg.norm(v,axis=1)[:,None]; n=np.column_stack([-v[:,1],v[:,0]])
  dd=np.arange(0,26.)
  for sg in(1,-1):
    P=p[:,None,:]+sg*n[:,None,:]*(r['w']/2+1+dd)[None,:,None]; X,Y=P[...,0],P[...,1]
    u,w=U.transform(X,Y); ii=np.clip((y1-w).astype(int),0,A.shape[1]-1);jj=np.clip((u-x0).astype(int),0,A.shape[2]-1)
    bu=(A[2,ii,jj]>.5)&(A[1,ii,jj]>2.5); pts=shapely.points(X.ravel(),Y.ravel()); a_,b_=tr.query(pts,predicate='intersects'); fp=np.zeros(X.size,bool); fp[a_]=True; fp=fp.reshape(X.shape)
    onr=shapely.contains_xy(surf,X.ravel(),Y.ravel()).reshape(X.shape)
    f=np.full(len(t),-1.); de=np.zeros(len(t)); hh=np.zeros(len(t))
    for a in range(len(t)):
      s=np.nonzero((bu|fp|onr)[a])[0]
      if not len(s): continue
      s=s[0]
      if onr[a,s] or s>14: continue
      front+=1
      if fp[a,s:s+5].any(): cov+=1; continue
      e=s
      while e<26 and bu[a,e] and not fp[a,e] and not onr[a,e] and e-s<16: e+=1
      if e-s>=5: f[a]=s; de[a]=e-s; hh[a]=A[1,ii[a,s:e],jj[a,s:e]].mean()
    a=0
    while a<len(t):
      if f[a]<0: a+=1; continue
      z=a
      while z+1<len(t) and f[z+1]>=0 and abs(f[z+1]-f[z])<=2: z+=1
      L=z-a+1
      if L>=3.5:
        N=max(1,round(L/5))
        for c in range(N):
          lo=a+int(c*L/N); hi=max(lo+1,a+int((c+1)*L/N)); mid=min((lo+hi)//2,len(t)-1); s=np.median(f[lo:hi]); dp=float(np.median(de[lo:hi]))
          C=p[mid]+sg*n[mid]*(r['w']/2+1+s+dp/2)
          b=dict(id=None,x=C[0],y=C[1],w=L/N,d=dp,a=math.atan2(v[mid,1],v[mid,0]),h=float(np.median(hh[lo:hi])),r=k,src='suy',n=None,pr=1)
          g=rect(b,-.3)
          if not zone.contains(g) or surf.intersection(g).area>.02*g.area: continue
          if any(Q[x].intersection(g).area>.2*g.area for x in tr.query(g)): continue
          if any(x.intersects(g) and x.intersection(g).area>.15*g.area for x in NQ[-400:]): continue
          new.append(b); NQ.append(g)
      a=z+1
# trùng nhau giữa các đường
T2=STRtree(NQ); i,j=T2.query(NQ,predicate='intersects'); m=i<j; bad=set()
for a,b in zip(i[m],j[m]):
  if a not in bad and b not in bad and NQ[a].intersection(NQ[b]).area>.15*NQ[a].area: bad.add(b)
new=[q for x,q in enumerate(new) if x not in bad]
print('kept',len(out),'frontage m',front,'covered',cov/front,'filled',len(new),sum(q['w'] for q in new)/front)
B['out']=out+new; pickle.dump(B,open(D+'built2.pkl','wb'))
