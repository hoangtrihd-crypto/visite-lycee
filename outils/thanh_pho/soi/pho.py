# mỗi phố : số nhà, nhà có đèn / cột điện trong 25 m
import json,collections,numpy as np
from scipy.spatial import cKDTree
N=json.load(open('/home/user/kt/luoi/nha.json'));C=json.load(open('/home/user/visite-lycee/v37/tp/cot.json'));c=C['cot'];M=39.37
f=lambda q:cKDTree([[e[1],e[2]] for e in c if q(e[0])]);den=f(lambda k:k.startswith('den_') and 'tin' not in k);dien=f(lambda k:k.startswith('cot_') and k not in('cot_co','cot_cam','cot_song') or k=='tram')
h=collections.defaultdict(list)
for ma,p,H,mt,K in N:
  q=np.mean(p,0) if not K else np.array(K[0])+np.array(K[1])*K[3]*M/2
  h[ma.split('_')[0] if '_' in ma else 'so'].append((den.query(q)[0]/M,dien.query(q)[0]/M,q))
for k,v in sorted(h.items(),key=lambda e:-len(e[1])):
  d=np.array([e[:2] for e in v]);m=np.mean([e[2] for e in v],0);print(f'{k:6} {len(v):4} nhà  có đèn<30m {np.mean(d[:,0]<30):.0%}  cột điện<30m {np.mean(d[:,1]<30):.0%}  giữa {m.round()}')
