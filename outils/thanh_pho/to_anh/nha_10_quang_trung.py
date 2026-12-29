# Ghép 8 tấm GPT vẽ của nhà 10 Quang Trung thành một tờ : v37/cong_trinh/anh/nha_10_qt.webp ; in bảng ô cho nha_10_quang_trung.js
# python3 outils/thanh_pho/to_anh/nha_10_quang_trung.py <thư mục ảnh nha_dep>
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as N
G=sys.argv[1]
def mo(f,box=None,loang=True,trong=False):
    I=Image.open(f'{G}/qt10_{f}.png').convert('RGB')
    if box: I=I.crop(box)
    a=np.asarray(I).copy(); t=(a.min(2)>236)&(np.ptp(a,2)<14)
    L,_=N.label(t); mep=set(np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]]))-{0}; nen=np.isin(L,list(mep)); nen=N.binary_dilation(nen,iterations=3)
    if loang and nen.any() and not nen.all(): i=N.distance_transform_edt(nen,return_distances=False,return_indices=True); a=a[i[0],i[1]]
    return Image.fromarray(np.dstack([a,np.where(nen&trong,0,255).astype('uint8')]))
B={ 'tang2':(mo('tang_2'),1536,1024),'dinh':(mo('dinh'),2048,683),
 'ao':(mo('tang_tret',(703,215,1207,678),False),760,698),'mu':(mo('tang_tret',(1303,215,1752,678),False),677,698),
 'sat':(mo('cua',(1368,182,1640,820),False),272,638),'tru':(mo('tang_tret',(1218,205,1300,690),False),124,733),'tru_dien':(mo('tang_tret',(566,205,695,690),False),195,733),
 'tuong_v':(mo('tang_tret',(2025,250,2095,690),False),70,440),'nen_tret':(mo('tang_tret',(80,22,2090,72),False),2010,50),
 'bat':(mo('mai_hien',(115,75,2040,475),False),1925,400),'diem':(mo('mai_hien',(36,586,2132,694),True,True),2048,106),
 'che':(mo('tam_che',(72,44,2092,286),True,True),1500,180),'ton':(mo('tam_che',(95,375,2075,665),False),1000,146),
 'ban':(mo('ban_cong',(80,548,1480,686)),1000,99),'gam':(mo('ban_cong',(150,800,1390,965),False),900,120)}
W=2048;x=y=h=0;O={};R=[]
for k,(I,w,e) in sorted(B.items(),key=lambda q:-q[1][2]):
    if x+w>W: x=0;y+=h+4;h=0
    O[k]=[x,y,w,e];R.append((I.resize((w,e),Image.LANCZOS),x,y));x+=w+4;h=max(h,e)
H=y+h;T=Image.new('RGBA',(W,H),(200,190,170,255))
for I,a,b in R: T.paste(I,(a,b))
T.save('v37/cong_trinh/anh/nha_10_qt.webp',quality=88,method=6);T.convert('RGB').resize((W//2,H//2)).save('/tmp/to10.jpg');print(W,H,json.dumps(O))
