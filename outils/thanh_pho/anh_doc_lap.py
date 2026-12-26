"""Ảnh ChatGPT của các toà nhà lớn quanh quảng trường Độc Lập : ghép lại cho đúng tỉ lệ đáy nhà đo trên vệ tinh, ghi vào tu_lieu_cg/.
python3 anh_doc_lap.py <thư mục ảnh đã tách nền goc<mã>_tuong.webp>   (tách nền bằng chatgpt.py nhap)"""
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageOps
from sua_chu import phang,viet
KHO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tu_lieu_cg'); mo=lambda t:Image.open(f'{sys.argv[1]}/goc{t}_tuong.webp').convert('RGBA')
def luu(I,t): I.save(f'{KHO}/{t}_tuong.webp',quality=92,method=6,exact=True); print(t,I.size)
def noi(I,*q): C=[I.crop((a,0,b,I.height)) for a,b in q]; T=Image.new('RGBA',(sum(c.width for c in C),I.height)); x=0; [(T.paste(c,(sum(d.width for d in C[:i]),0))) for i,c in enumerate(C)]; return T
def bo_trang(I,o,n=225):   # nền trắng còn sót trong ô → trong suốt
  a=np.asarray(I).copy(); q=a[o[1]:o[3],o[0]:o[2]]; q[...,3]=np.where(q[...,:3].min(-1)>n,0,q[...,3]); return Image.fromarray(a)
# VietinBank : mặt cong 890 điểm ảnh đầu, chữ trên mái dời vào giữa ; mặt dọc Hồng Quang bỏ mảng tường trống bên trái
I=bo_trang(mo('VTB'),(150,0,940,203)); T=I.crop((0,0,890,I.height)); T.paste((0,0,0,0),(0,0,890,202)); T.alpha_composite(I.crop((190,0,945,203)),(68,0)); a=np.asarray(T).copy(); a[203:225,:,:]=np.where(a[203:225,:,3:]>0,a[203:225],a[225:247]); luu(Image.fromarray(a),'TDLVTB')
I=mo('VTB_BEN'); T=I.crop((440,0,1420,I.height)); a=np.asarray(T).copy(); a[:34,305:]=a[34:68,305:]; luu(Image.fromarray(a),'TDLVTBB')
# Bưu điện : tháp cắt từ dưới vòm ; hông tháp lấy dãy cửa sổ bên trái ảnh nhìn chéo, đổi về màu xám của mặt trước
B=mo('BD').crop((25,205,1135,1207)); luu(B,'TDLBD'); luu(mo('BD_DE'),'TDLBDD')
s=mo('BD_BEN').crop((12,330,228,1255)); a=np.asarray(s).astype(float); g=a[...,:3].mean(-1,keepdims=True); a[...,:3]=np.clip(g*.9+np.array([2,1,-4]),0,255); s=Image.fromarray(a.astype(np.uint8)); luu(noi(Image.merge('RGBA',s.split()),(0,216)) if 0 else Image.fromarray(np.hstack([np.asarray(s),np.asarray(ImageOps.mirror(s))])),'TDLBDH')
# Agribank : tháp chồng lên phần đế có cửa ; cánh thấp lặp thêm gian cho đủ bề ngang ; hông tháp nới mảng tường trống
I=mo('AGR').crop((155,0,965,1359)); a=np.asarray(I).copy(); q=a[:68]; q[(q[...,:3].min(-1)>225)|(q[...,3]<200)]=(168,160,148,255); q=a[68:112]; q[(q[...,:3].min(-1)>235)|(q[...,3]<200)]=(70,84,84,255); a[...,3]=255; I=Image.fromarray(a).resize((1070,1795),Image.LANCZOS); D=mo('AGR_DE'); T=Image.new('RGBA',(1070,1795+D.height)); T.paste(I,(0,0)); T.paste(D.crop((0,0,1070,D.height)),(0,1795)); a=np.asarray(T).copy(); m=a[...,3]<200; m[:1700]=0; a[m]=(216,170,110,255); luu(Image.fromarray(a),'TDLAGR')
luu(noi(D,(1070,1712),(1290,1712),(1500,1712),(1712,1950)).crop((0,45,1514,D.height)),'TDLAGRD')
H=mo('AGR_BEN').crop((0,150,715,2051)); luu(noi(H,(112,470),(115,470),(112,715)),'TDLAGRH')
luu(mo('LED'),'TDLLED')
# dãy cửa hàng cũ : phần dọc Hồng Quang ghép từ đoạn giữa, bỏ chữ để không lặp biển
C=bo_trang(mo('CH'),(0,0,1450,120),246); luu(C,'TDLCH'); a=np.asarray(C).copy(); phang(a,(545,428,1262,478)); luu(noi(Image.fromarray(a),(435,1355),(1000,1355)),'TDLCHT')
# dãy nam : biển taxi ghi nhầm Quảng Ngãi, tấm ảnh người mẫu ở cửa Mia Lala
I=Image.open(f'{KHO}/TTAXI_tuong.webp').convert('RGBA'); d=ImageDraw.Draw(I); [d.rectangle(o,fill=(18,62,142,255)) for o in((230,78,830,160),(28,222,242,348),(240,168,850,355),(240,362,838,422))]
viet(I,(235,88,825,152),'TAXI THÀNH ĐÔNG','oswald','#f2dc3c'); viet(I,(36,240,232,330),'(0220)','oswald','#f4f4f4'); viet(I,(250,185,840,340),'3.836.836','oswald','#e23a34'); viet(I,(250,375,830,410),'TRẦN HƯNG ĐẠO - HẢI DƯƠNG','oswald','#f4f4f4'); luu(I,'TTAXI')
I=Image.open(f'{KHO}/TMIA_tuong.webp').convert('RGBA'); d=ImageDraw.Draw(I); d.rectangle((70,1868,152,2048),fill='#e6b9c6'); viet(I,(78,1930,144,1948),'MIA LALA','montserrat','#ffffff'); viet(I,(84,1962,138,1974),'SALE','montserrat','#a8407a'); luu(I,'TMIA')
I=Image.open(f'{KHO}/TNG5_tuong.webp').convert('RGBA'); a=np.asarray(I).copy(); q=a[195:300]; q[(q[...,:3].min(-1)>225)|(q[...,3]<200)]=(150,116,70,255); luu(Image.fromarray(a),'TNG5')
