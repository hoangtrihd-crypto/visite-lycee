import sys,json,math
REPO='/home/user/visite-lycee';sys.path.insert(0,'/home/user/hd/src');sys.argv=['x',REPO,REPO+'/v37/tp']
import os;os.chdir('/home/user/hd/src')
s=open('ghep.py').read().split('\n');k=next(i for i,l in enumerate(s) if 'rb=RBFInterpolator' in l);exec('\n'.join(s[:k+1]).replace('print(','(lambda *a:None)('))
import numpy as np
from shapely.geometry import LineString,Point
J=json.load(open('/home/user/hd/hbt/sv_pho.json'));la0,lo0=J['goc'];kn,tim=J['tim']
kx_=math.cos(math.radians(la0))*111320
def H(s):
    s=np.atleast_1d(s);x=np.interp(s,kn,tim);h=LL(lo0+x/kx_,la0+s/110700);return h+rb(h/1e4)
truc=LineString([(-5607,2276),(-5754,731),(-5868,-474),(-5991,-2124),(-6253,-5535),(-6315,-6859),(-6694,-8883),(-7032,-11743),(-7196,-12875)])
for n,p in dict(CN=(-5607,2276),DTD=(-5754,731),TS=(-5991,-2124),CC=(-6253,-5535),PHT=(-6315,-6859),THD=(-7196,-12875)).items():
    d=truc.project(Point(p));ss=np.arange(-185,215,.1);h=H(ss);pr=np.array([truc.project(Point(q)) for q in h]);i=np.argmin(abs(pr-d));side=[(q[0]-truc.interpolate(a).x)/39.37 for q,a in zip(h,pr)]
    print(n,'s=',round(ss[i],1),'lệch xe-đường m',round(side[i],1))
json.dump({b:[[t,truc.project(Point(H(s)[0]))] for t,s,x in L] for b,L in J['tuong'].items()},open('/home/user/hd/hbt/chieu.json','w'))
print('--- trục giữa hai mặt tiền')
kW,kE=np.array(J['dW']),np.array(J['dE'])
for a in list(range(200,-181,-20)):
    h=H(a)[0]; m=(np.interp(a,kn,kE)-np.interp(a,kn,kW))/2; d=truc.project(Point(h)); q=truc.interpolate(d); print(a,'xe',round((h[0]-q.x)/39.37,1),'giữa',round((h[0]-q.x)/39.37+m,1),'bề rộng',round(np.interp(a,kn,kE)+np.interp(a,kn,kW),1),h.round())
