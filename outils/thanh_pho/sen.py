#!/usr/bin/env python3
# sen.py : lá và hoa sen trên ba ao cạnh đường Hồng Quang (chỗ rải ngẫu nhiên, mức phủ nhìn theo ảnh 6/2025) → v37/cong_trinh/sen_so_do.js
import json,os,random
import numpy as np,shapely
G=os.path.dirname(os.path.abspath(__file__))+'/../../v37/';M=39.37
N=shapely.union_all(shapely.polygons(np.concatenate([np.array(c['n'],float).reshape(-1,3,2) for c in json.load(open(G+'tp/thanh_pho.json'))['cells'].values() if c['n']])))
AO=[((-26629,-1837,-23491,1527),.8,2.6),((-28500,3370,-24069,7451),.35,2.8),((-23257,7608,-19973,10410),.97,2.2)]      # khung, phần được phủ, m² mỗi lá
R=random.Random(11);O=[]
for b,phu,dt in AO:
  P=max(shapely.get_parts(N.intersection(shapely.box(*b))),key=lambda g:g.area).buffer(-.9*M);n=int(P.area/M**2/dt);X=[];tam=[(R.uniform(b[0],b[2]),R.uniform(b[1],b[3])) for _ in range(26)];trong=tam[:round(26*(1-phu))]
  shapely.prepare(P)
  while len(X)<n*phu:
    x,y=R.uniform(*b[::2]),R.uniform(*b[1::2])
    if not P.contains(shapely.Point(x,y)) or min(tam,key=lambda t:(t[0]-x)**2+(t[1]-y)**2) in trong: continue
    X.append([round(x),round(y)])
  O.append([v for q in X for v in q]);print(len(X))
open(G+'cong_trinh/sen_so_do.js','w').write('// Sinh từ outils/thanh_pho/sen.py : [x, y, x, y, …] mỗi ao\nexport const SEN = '+json.dumps(O,separators=(',',':'))+';\n')
