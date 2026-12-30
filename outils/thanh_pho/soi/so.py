import json,collections,numpy as np
from scipy.spatial import cKDTree
M=39.37;S=json.load(open('/home/user/visite-lycee/v37/tp/cot_sua.json'));G=json.load(open('ghi.json'));N=json.load(open('luoi_tho/nha.json'))
ten=lambda m:m.split('_')[0] if '_' in m else 'số nhà'
g=[np.mean(e[1],0) for e in N];T=cKDTree(g);ph=lambda p:ten(N[T.query(p)[1]][0]); K=lambda k:[float(v) for v in k.split(',')[1:3]]
C=collections.defaultdict(collections.Counter);P=collections.defaultdict(list)
for e,q in zip(N,g): C[ten(e[0])]['nha']+=1;P[ten(e[0])].append(q)
for k,ly,lam in G['ghi']:
  p=K(k);t=ph(p);C[t]['bien' if 'xoay' in lam else 'bangron' if 'băng rôn' in ly[0] else 'day' if 'dây' in ' '.join(ly) else 'doi']+=1
for k,q in S['cot'].items(): C[ph(K(k))]['den']+=bool(q.get('den'))
for e in S['them']: C[ph(e[2:4])]['dencot' if e[1]=='den_kem' else 'cotmoi']+=1; C[ph(e[2:4])]['den']+=bool(e[6].get('den')) if len(e)>6 else 0
for e in S['co']: C[ph(e[:2])]['co']+=1
mv=dict([('m%d'%i,e[2:4]) for i,e in enumerate(S['them'])]); 
for e in S['nha']: C[ph(e[1:3])]['daynha']+=1
for t,c in sorted(C.items(),key=lambda e:-e[1]['nha']): print(t,np.mean(P[t],0).round().tolist(),dict(c),N[[ten(e[0]) for e in N].index(t)][0])
json.dump({t:dict(c) for t,c in C.items()},open('so.json','w'))
