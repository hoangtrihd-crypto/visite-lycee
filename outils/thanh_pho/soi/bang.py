import math,collections,numpy as np
import soi,json,sys
from soi import *
from scipy.spatial import cKDTree
C=json.load(open('/home/user/visite-lycee/v37/tp/cot.json'))['cot'];C=C['cot'] if isinstance(C,dict) else C
V=json.load(open('/home/user/visite-lycee/v37/tp/via.json'));T=cKDTree([e[:2] for e in V['that']]);g=json.load(open('ghi.json'))['moi'];T2=cKDTree([e[1:3] for e in g])
O_={}
for c in C:
  if c[0]!='bang_ron': continue
  L=c[5]['dai'];h=c[5].get('cao',5);p=np.array(c[1:3],float);u=np.array(c[3:5]);q=p+u*L*M
  A=[];B=[]
  for y in(-.42,0,.42):
    P=duong([p[0]/M,28/M+h+y,-p[1]/M],[q[0]/M,28/M+h+y,-q[1]/M],.16);A.append(P[:-1]);B.append(P[1:])
  t,d=cham(np.concatenate(A),np.concatenate(B));print(c,'chạm',collections.Counter(meta[ten[k]]['ten'] for k in t[t>=0]))
  for e in(p,q): print('   đầu: cây',round(T.query(e)[0]/M,2),'cột',round(T2.query(e)[0]/M,2),g[T2.query(e)[1]][0])
  m=(p+q)/2;v=np.array([-u[1],u[0]]);a=m+v*13*M;O_['br%d'%m[0]]=[a[0],a[1],1.7,math.degrees(math.atan2(-v[1],-v[0])),.2]
O_['cc0']=[-14500,-9300,1.7,150,.15]
O_['ns']=[-37700,-17450,1.7,190,.15]
json.dump(O_,open('V4.json','w'))
