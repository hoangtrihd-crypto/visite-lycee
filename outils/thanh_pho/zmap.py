import json,base64,numpy as np,collections
R='/home/user/visite-lycee/v14/'; m=json.load(open(R+'map.json')); b=base64.b64decode(open(R+'map.txt').read()); C=m['collision']
I=np.frombuffer(b,np.float32,C['count']*7,C['offset']).reshape(-1,7)
G=[(g['tex'],np.frombuffer(b,np.float32,g['count']*3,g['offset']).reshape(-1,3,3),g.get('model')) for g in m['groups']]
S=32; X0,Y0=-14700,-5500; W,H=(3800-X0)//S,(7800-Y0)//S
top=np.full((H,W),-999.); low=np.full((H,W),999.)
T=[]
for t,p,mo in G:
  n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]); up=np.abs(n[:,1])>.9*np.linalg.norm(n,axis=1)+1e-9
  if not mo:
    for q in p[up]: T.append((t,q))
from collections import defaultdict
area=defaultdict(float)
for t,q in T:
  if (np.ptp(q[:,1])<1): area[(t,round(float(q[0,1])))]+=abs((q[1,0]-q[0,0])*(q[2,2]-q[0,2])-(q[1,2]-q[0,2])*(q[2,0]-q[0,0]))/2
for k,v in sorted(area.items(),key=lambda a:-a[1])[:28]: print(k,round(v/1e6,2))
def under(x,y):
  r=[]
  for t,q in T:
    a=q[:,[0,2]]*[1,-1]; 
    if x<a[:,0].min() or x>a[:,0].max() or y<a[:,1].min() or y>a[:,1].max(): continue
    d=[(a[(i+1)%3,0]-a[i,0])*(y-a[i,1])-(a[(i+1)%3,1]-a[i,1])*(x-a[i,0]) for i in range(3)]
    if min(d)>=0 or max(d)<=0: r.append((round(float(q[:,1].mean())),t))
  return sorted(set(r))
for n,p in dict(TN_N=(1364,7000),TN_N_he=(1150,7000),dao=(1850,7000),TN_S=(1364,-5000),NVT=(-13000,1836),NVThe=(-13000,2020),QTn=(-5950,3300),QTs=(-6550,400),HBT=(-2880,500),HBT2=(-2190,-600),HBTs=(-2500,-250),yard=(-600,600),slab=(-9000,0),slab2=(-9000,3200),n1=(-2300,2900),n2=(-3300,3000),s1=(-900,-500),dec=(-14000,1836),TNmid=(1750,5000),ngo=(700,5500),ngoS=(700,-2850)).items(): print(n,p,under(*p))
print('entities',collections.Counter(e['classname'] for e in m['entities']))
def near(x0,x1,y0,y1,zmin=0,name=''):
  print('--',name)
  for r in I:
    if r[3]>x0 and r[0]<x1 and r[4]>y0 and r[1]<y1 and r[5]>zmin: print(np.round(r[:6]).tolist())
near(-14700,-13800,1200,2500,40,'NVT end'); near(1100,2400,6500,7700,40,'TN N'); near(1100,3600,-5400,-4650,40,'TN S'); near(-2300,-2060,-900,-700,40,'HBT2 S'); near(-6300,-5500,3380,3800,40,'QT N'); near(-6900,-6200,-150,200,40,'QT S'); near(-3100,-2650,-400,-100,40,'HBT S')
tx=defaultdict(int)
for t,p,mo in G:
  for (nm,bx) in dict(NVT=(-14200,-13835,1260,2410),TNN=(1080,2420,6550,6575),TNS=(1080,3620,-4720,-4700),QTN=(-6440,-5300,3500,3770),QTS=(-7200,-6050,-130,130)).items():
    c=p; inn=(c[:,:,0]>=bx[0]-1).all(1)&(c[:,:,0]<=bx[1]+1).all(1)&(-c[:,:,2]>=bx[2]-1).all(1)&(-c[:,:,2]<=bx[3]+1).all(1)
    if inn.any(): tx[(nm,t,bool(mo))]+=int(inn.sum())
for k,v in tx.items(): print(k,v)
