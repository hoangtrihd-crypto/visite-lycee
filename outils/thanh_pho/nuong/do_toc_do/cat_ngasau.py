# Cắt dump cả thành phố còn khu Ngã Sáu (ô -11_4, -10_4 và 200 m quanh) cho gói đo tốc độ trên máy anh LE
import numpy as np,json,os,shutil
from PIL import Image
D='dump/';O='/tmp/goi/do_toc_do/du_lieu/';os.makedirs(O,exist_ok=True);os.makedirs(O+'nha',exist_ok=True)
CE=4031.488;M=json.load(open(D+'meta.json'));KH=[-11,-9,4,5]
g=lambda t,d,s:np.concatenate([np.fromfile(D+f'{t}{k:03d}.{"i32" if d==np.int32 else "f32"}',d) for k in range(M['phan'])]).reshape(s)
P=g('p',np.float32,(-1,3,3));a=P[:,0];k=(a[:,0]>KH[0]*CE-8000)&(a[:,0]<KH[1]*CE+8000)&(a[:,2]>KH[2]*CE-8000)&(a[:,2]<KH[3]*CE+8000)
P=P[k];UV=g('uv',np.float32,(-1,3,2))[k];AL=g('al',np.float32,(-1,3))[k];TX=g('tx',np.int32,(-1,2))[k]
for n,x in(('p',P),('uv',UV),('al',AL),('tx',TX)): x.tofile(O+f'{n}000.{"i32" if n=="tx" else "f32"}')
print('tam giác',len(P))
used=set(np.unique(TX[:,0]).tolist())
for t in used:
    if 0<=t<1000:
        x=M['tex'][t]
        if x['tep']:
            f=x['tep'].split('?')[0];src='/home/user/visite-lycee/v37/nha/'+f
            if os.path.exists(src): os.makedirs(os.path.dirname(O+'nha/'+f),exist_ok=True);shutil.copy(src,O+'nha/'+f)
        elif os.path.exists(D+f't{t}.u8'): shutil.copy(D+f't{t}.u8',O+f't{t}.u8')
shutil.copy(D+'lop.u8',O+'lop.u8')
M2=dict(M);M2['phan']=1;json.dump(M2,open(O+'meta.json','w'))
J=json.load(open(D+'o.json'));QP=np.memmap(D+'qp.f32',np.float32,'r').reshape(-1,4,3);QI=np.memmap(D+'qi.i32',np.int32,'r').reshape(-1,6)
C=['-11_4','-10_4'];qp=[];qi=[];o=0
for t in J:
    e=J[t]
    if t in C: n=e['q1']-e['q0'];qp.append(np.array(QP[e['q0']:e['q1']]));qi.append(np.array(QI[e['q0']:e['q1']]));e['q0'],e['q1']=o,o+n;o+=n
    else: e['q0']=e['q1']=0;e['muc']={}
np.concatenate(qp).tofile(O+'qp.f32');np.concatenate(qi).tofile(O+'qi.i32');json.dump(J,open(O+'o.json','w'))
PH=set(J);K2={f'{int(a)+x}_{int(b)+y}' for a,b in (k.split('_') for k in PH) for x in range(-2,3) for y in range(-2,3)};L=np.load('luoi64.npy');OI=sorted(PH|K2);IJ=np.array([[int(v) for v in k.split('_')] for k in OI])
keep=(IJ[:,0]>=-14)&(IJ[:,0]<=-7)&(IJ[:,1]>=1)&(IJ[:,1]<=8);L[~keep]=.3;np.savez_compressed(O+'luoi.npz',L=L)
print('xong')
