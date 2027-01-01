# Đo tốc độ máy nướng Embree (giống máy nướng của game trên cloud) : python do_embree.py <1|3>
# mức 1 : điểm 10 cm, 24 tia ; mức 3 : điểm 10 cm, 64 tia ; mái luôn 40 cm 24 tia ; 7 giờ 15/9 ; ô -11_4 và -10_4 (Ngã Sáu)
import os,sys,subprocess,time,json,platform
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(os.path.dirname(H),'du_lieu')
muc=sys.argv[1] if len(sys.argv)>1 else '1';tia={'1':'24','3':'64'}[muc]
e=dict(os.environ,GOC=D+os.sep,DUMP=D,LUOI=os.path.join(D,'luoi.npz'),CELLS='-11_4,-10_4',GT='1',KT=tia,DN='1024',KD=tia,GR='4',KR='24',GIO='7',SUB=f'muc{muc}/',NP=str(os.cpu_count() or 4),PYTHONIOENCODING='utf-8')
print(f'Máy nướng Embree, mức {muc} (10 cm, {tia} tia), {os.cpu_count()} nhân CPU. Đang chạy...',flush=True)
t=time.time();tk={}
p=subprocess.Popen([sys.executable,os.path.join(H,'nuong.py'),'o'],env=e,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding='utf-8',errors='replace')
for l in p.stdout:
    if l.startswith('THONGKE'): _,o,j=l.split(' ',2);tk[o]=json.loads(j);print('  xong ô',o,flush=True)
    elif 'Error' in l or 'Traceback' in l or l.startswith(' '): print(l.rstrip(),flush=True)
p.wait();dt=time.time()-t
m2=sum(v.get('m2_tuong',0)+v.get('m2_mai',0)+v.get('m2_dat',0) for v in tk.values())
kq={'cach':'Embree','muc':muc,'tia':int(tia),'giay':round(dt,1),'m2':round(m2),'giay_10000m2':round(dt/max(m2,1)*1e4,1),'cpu':platform.processor(),'nhan':os.cpu_count(),'cloud_cung_muc_giay':{'1':277,'3':726}[muc]}
print('KET_QUA',json.dumps(kq,ensure_ascii=False),flush=True)
open(os.path.join(os.path.dirname(H),'ket_qua.txt'),'a',encoding='utf-8').write(time.strftime('%Y-%m-%d %H:%M ')+json.dumps(kq,ensure_ascii=False)+'\n')
print(f'\n==> Mức {muc}: {dt:.0f} giây trên máy này (trên cloud 4 nhân: {kq["cloud_cung_muc_giay"]} giây)\n')
