# tờ ảnh Trung tâm Văn hóa Xứ Đông (kính, phù điêu, gầm mái) và tờ trường Hồng Quang cũ (cửa, tường, cổng) ; in ra tọa độ từng mẩu
from PIL import Image
import numpy as np, glob
o=lambda n:Image.open(glob.glob('/mnt/user-data/uploads/anh_chatgpt/nha_dep*/'+n+'.png')[0]).convert('RGB')
def xep(ten,rong,M):
    x=y=h=0; R={}; P=[]
    for k,i in M:
        if x+i.width+4>rong: x=0; y+=h+4; h=0
        P.append((i,x,y)); R[k]=[x+1,x+i.width-1,y+1,y+i.height-1]; x+=i.width+4; h=max(h,i.height)
    W=Image.new('RGB',(rong,y+h),(150,150,150)); [W.paste(i,(a,b)) for i,a,b in P]; W.save('v37/cong_trinh/anh/'+ten+'.webp',quality=88,method=6); print(ten,W.size,R)
def doc(i,n):   # nhòe theo chiều dọc : bỏ lam vẽ phẳng, giữ mây và cây soi trong kính (lam 3D đặt trước)
    a=np.asarray(i).astype(float); p=np.pad(a,((n,n),(0,0),(0,0)),'edge'); s=np.concatenate([np.zeros((1,)+p.shape[1:]),p.cumsum(0)]); a=(s[2*n+1:]-s[:-2*n-1])/(2*n+1); return Image.fromarray(a[:i.height].clip(0,255).astype('uint8'))
K=o('xd_vach_kinh'); kinh=lambda b:doc(K.crop(b),13).resize((640,600),Image.LANCZOS)
G=o('xd_gam_mai').resize((1336,752)); g=np.asarray(G).astype(float); G=Image.fromarray((g*196/g.mean()).clip(0,255).astype('uint8'))
xep('xu_dong',2008,[('k1',kinh((300,186,560,424))),('k2',kinh((1200,186,1460,424))),('k3',kinh((700,474,960,664))),('pd',o('xd_phu_dieu').crop((262,42,1062,398)).resize((1200,534),Image.LANCZOS)),('gam',G)])
D=o('hqc_day_lop'); C=o('hqc_cong'); c=lambda I,b,s:I.crop(b).resize((round((b[2]-b[0])*s),round((b[3]-b[1])*s)),Image.LANCZOS)
xep('truong_hong_quang',1024,[('song',c(D,(95,613,214,698),3)),('cua',c(D,(357,603,420,711),2.6)),('nau',c(C,(29,918,53,1004),3)),('nau2',c(C,(108,928,208,999),2.4)),('trang',c(C,(470,918,517,1006),2.4)),('gio',c(C,(1132,520,1180,540),3)),('cong',c(C,(204,646,311,709),2.6)),('ton',c(C,(746,562,929,705),2.4)),('gach',c(C,(148,506,193,714),2)),('rao',c(C,(300,843,480,896),3)),('tuong',c(D,(1524,612,1670,711),3)),('nen',c(D,(2024,611,2156,710),2))])
