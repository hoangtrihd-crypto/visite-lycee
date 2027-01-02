"""Gói dữ liệu cả thành phố cho máy anh LE nướng bằng Blender : python3 goi_tp.py <dump> <thư mục gói>
Ghi du_lieu_tp/ (p.f32, al.f16, loai.u8, meta.json, o.json, qp.f32, qi.i32), lo.txt (nhóm 3 × 3 ô mỗi dòng : số, danh sách ô), nuong_bl.py, NUONG_THANH_PHO.bat."""
import sys,os,json,shutil,numpy as np
DU=sys.argv[1].rstrip('/')+'/';RA=sys.argv[2].rstrip('/')+'/';D=RA+os.environ.get('DL','du_lieu_tp')+'/';os.makedirs(D,exist_ok=True)
M=json.load(open(DU+'meta.json'));n=M['phan'];g=lambda t,d:np.concatenate([np.fromfile(DU+f'{t}{k:03d}.{"i32" if d==np.int32 else "f32"}',d) for k in range(n)])
P=g('p',np.float32).reshape(-1,3,3);k=np.ones(len(P),bool)
if os.environ.get('CELLS'):   # chỉ giữ tam giác trong vòng 200 m quanh các ô cần nướng
    IJ=np.array([[int(v) for v in c.split('_')] for c in os.environ['CELLS'].split(',')]);CE=4031.488;a=P[:,0];k=(a[:,0]>IJ[:,0].min()*CE-8200)&(a[:,0]<(IJ[:,0].max()+1)*CE+8200)&(a[:,2]>IJ[:,1].min()*CE-8200)&(a[:,2]<(IJ[:,1].max()+1)*CE+8200)
P[k].tofile(D+'p.f32');g('al',np.float32).reshape(-1,3)[k].astype(np.float16).tofile(D+'al.f16');g('tx',np.int32).reshape(-1,2)[k,1].astype(np.int8).tofile(D+'loai.u8')
for f in ['meta.json','o.json','qp.f32','qi.i32']: shutil.copy(DU+f,D+f)
J=json.load(open(DU+'o.json'));L={};CH=set(os.environ['CELLS'].split(',')) if os.environ.get('CELLS') else None;TEN=os.environ.get('LO','lo')   # CELLS : chỉ các ô này (b38)
J={k:v for k,v in J.items() if not CH or k in CH}
for k in J: i,j=map(int,k.split('_'));L.setdefault((i//3,j//3),[]).append(k)
with open(RA+TEN+'.txt','w',newline='\r\n') as f:
    for s,(k,v) in enumerate(sorted(L.items())): f.write(f'{s+1:03d} {",".join(sorted(v))}\n')
H=os.path.dirname(os.path.abspath(__file__));shutil.copy(H+'/nuong_bl.py',RA);shutil.copy(H+'/NUONG_THANH_PHO.bat',RA)
print(len(J),'ô',len(L),'nhóm')
