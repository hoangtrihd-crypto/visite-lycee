# Ghép ảnh GPT vẽ lại của các nhà cổ thành tờ bề mặt : v37/cong_trinh/anh/nha_co_*.webp, và bảng ô v37/cong_trinh/nha_co_to.js
# python3 outils/thanh_pho/to_anh/nha_co.py <thư mục ảnh nha_co>   (ảnh gốc : dự án, Map-ecole/releve/nha_co/gpt)
# Mỗi ô : hang = [[z0, z1, 0, 0, [[s0, s1, u0, u1, v dưới, v trên]…]]…] cho chieuAnh.bat
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as N
G=sys.argv[1];A='v37/cong_trinh/anh/'
mo=lambda f:np.asarray(Image.open(f).convert('RGB')).copy()
def cat(a,x0,y0,x1,y1): return a[y0:y1,x0:x1]
def trong(a):   # nền trắng nối với mép → trong suốt
    t=(a.min(2)>232)&(np.ptp(a,2)<16);L,_=N.label(t);m=set(np.unique(np.r_[L[0],L[:,0],L[:,-1]]))-{0};n=N.binary_dilation(np.isin(L,list(m)),iterations=2)
    i=N.distance_transform_edt(n,return_distances=False,return_indices=True);return np.dstack([a[i[0],i[1]],np.where(n,0,255).astype('uint8')])
def vua(h,mau,seed=1):   # mảng vữa trơn : màu từng hàng lấy ở một dải tường trống, thêm vết loang
    r=np.random.default_rng(seed);w=220;m=N.gaussian_filter1d(mau.astype(float),6,axis=0);k=sum(N.gaussian_filter(r.normal(size=(h,w)),s,mode='wrap')*s*g for s,g in((1,2.),(5,5.),(18,7.)))
    return np.clip(m[:,None,:]+k[...,None],0,255).astype('uint8')
def ghep(L,W,H):
    T=np.zeros((H,W,4),'uint8');T[...,:3]=(214,180,120);T[...,3]=255
    for a,x,y in L: h,w=a.shape[:2];T[y:y+h,x:x+w,:a.shape[2]]=a
    return Image.fromarray(T)
def hang(Z,V,cot):   # cot = [(S,U) hoặc (S,U,V riêng)] ; dời gốc đã cộng sẵn
    R=[]
    for i in range(len(Z)-1):
        c=[]
        for q in cot:
            S,U=q[:2];v=q[2] if len(q)>2 else V
            c+=[[S[j],S[j+1],U[j],U[j+1],v[i],v[i+1]] for j in range(len(S)-1)]
        R.append([Z[i],Z[i+1],0,0,sorted(c)])
    return {'hang':R}
TO={}
# ---- 83C Phạm Hồng Thái : một tấm vẽ cả mặt nhà, khớp từng mốc
a=mo(f'{G}/pht83c_trong.png');h,w=a.shape[:2];e=vua(h,a[:,62:66].mean(1));e[:200]=e[205:405]
W=w+4+220;dinh=trong(cat(a,308,0,728,104));ghep([(a,0,0),(e,w+4,0),(dinh,0,h+4)],W,h+4+104).save(A+'nha_co_pht.webp',quality=90,method=6)
E0,E1=w+8,w+216
f=lambda Z,V,S,U,s0,s1:hang(Z,V,[([.1,s0],[E0,E1]),(S,U),([s1,7.8],[E0,E1])])
TO['pht']={'tep':'nha_co_pht.webp','w':W,'h':h+108,
 'tret':f([0,.08,.98,1.3,2.5,3.0,3.24,3.8,4.02,4.24,4.3],[1505,1478,1370,1318,1152,1102,1015,968,945,905,895],[.7,.87,2.4,2.71,3.02,4.78,5.09,5.4,6.95,7.12],[66,101,311,360,414,620,672,722,930,966],.7,7.12),
 'tang2':f([4.24,4.52,4.78,5.26,5.52,5.61,5.98,7.2,7.46,7.82,8.06,8.4,8.52,8.78,9.08],[905,868,836,765,748,735,665,485,433,376,335,308,285,240,200],[.62,.905,2.355,2.7,3.05,4.72,5.06,5.4,6.95,7.2],[66,100,312,361,410,620,673,726,932,966],.62,7.2),
 'trong':hang([4.5,7.05,7.47,7.6,8.5],[733,548,523,495,410],[([.2,.75,1.03,2.07,2.35,3.1,3.37,4.57,4.84,5.55,5.83,6.87,7.15,7.7],[101,106,136,290,310,418,438,595,618,728,743,898,922,928])]),
 'dinh':[2,418,h+6,h+106],'chu':[[383,447,116,199],[583,652,116,199]],'huy':[466,568,110,204]}
# ---- 8 Bắc Kinh : tấm mặt góc, tấm Nguyễn Du đã có (UEP), đỉnh và biển tròn cắt từ tấm có nền trắng
a=mo(f'{G}/bk8_dinh.png');a[1205:1231,228:802]=a[1236:1237,228:802]*0+a[1203,300]   # bỏ dòng số điện thoại trên biển
c=mo(f'{G}/bk8_cua_nho.png');u=mo('outils/thanh_pho/tu_lieu_cg/UEP_tuong.webp');h,w=a.shape[:2];hu,wu=u.shape[:2];X=w+4
d=trong(cat(c,390,0,630,130));k=cat(c,852,1122,968,1236);kk=np.hypot(*(np.mgrid[:114,:116]-np.array([57,58])[:,None,None]));k=np.dstack([k,np.where(kk<56,255,0).astype('uint8')])
ghep([(a,0,0),(u,X,0),(d,X,hu+4),(k,X+250,hu+4)],X+wu,h).save(A+'nha_co_bk.webp',quality=90,method=6)
Z2=[4.6,4.66,7.1,7.44,7.67,7.7,8.12,8.5];V2=[792,785,462,430,374,358,312,268];x=lambda L:[X+q for q in L]
bay=lambda s,q:(([s-q[0],s-q[1],s+q[1],s+q[2]],[117,306,538,705]))
ZN=[4.28,5.05,6.62,7.15,7.4,8.5,9.05];VT=[755,632,380,303,262,150,20];VP=[755,632,358,290,228,150,20]
TO['bk']={'tep':'nha_co_bk.webp','w':X+wu,'h':h,
 'goc_tang2':hang(Z2,V2,[([0,.22,.85,1.99,2.5,2.7],[75,117,306,538,705,740])]),
 'cua_nho':hang([4.6,6.64,6.84,7.36,7.5,7.7,8.12,8.5],[788,546,530,428,405,358,312,268],[([0,.29,.95,1.32],[728,745,905,935])]),
 'ngo_tang2':hang(Z2,V2,[([0,.25],[75,117]),([.25,1.1,2.2,2.85],[117,306,538,705]),([2.85,3.5,4.6,5.47],[117,306,538,705]),([5.47,5.7],[705,740])]),
 'goc_tret':{'hang':hang([0,.15,2.46,2.97],[1519,1512,1238,1122],[([0,.36,.62,.86,2.74,2.98,3.24,3.57],[20,85,217,237,795,815,950,1005])])['hang']+hang([2.97,3.62],[640,560],[([0,3.57],[545,668])])['hang']+hang([3.62,4.3],[358,300],[([0,3.57],[110,700])])['hang']},
 'vat':hang([0,4.3],[1325,795],[([0,1.485],x([28,178]))]),
 'nd_tret':hang([0,.1,2.35,2.98,4.3],[1328,1320,995,888,800],[([0,.1,1.95,2.2,2.42,5.08,5.17],x([190,207,520,546,561,915,930]))]),
 'nd_tang2':hang(ZN,VT,[([0,.38,1.2,1.7,2.62,3.0],x([28,78,253,303,477,522]),VT),([3.0,3.95],x([527,690]),[755,632,358,290,228,150,20]),([3.95,6.76,7.14],x([641,928,945]),[755,632,358,290,228,226,224])]),
 'nd_kinh':1,'tru':[318,352,100,262],'tru2':[684,722,100,262],'dinh':[X+2,X+238,hu+6,hu+132],'coffee':[X+250,X+366,hu+4,hu+118],'bat':[112,930,966,1052],'diem':[95,945,1066,1118]}
TO['bk']['ngo_tret']=hang([0,2.2,4.3],[770,560,770],[([0,1.45,2.9,4.35,5.8],[545,668,545,668,545])])
# băng kính lớn : cột riêng vì nằm chung hàng với khối vuông
for r in TO['bk']['nd_tang2']['hang']:
    if r[1]<=7.4: r[4]=[q for q in r[4] if q[0]<3]+[[3.0,3.2,X+527,X+541,*r[4][-1][4:]],[3.2,6.76,X+541,X+928,*r[4][-1][4:]],[6.76,7.14,X+928,X+945,*r[4][-1][4:]]]
open('v37/cong_trinh/nha_co_to.js','w').write('// tờ ảnh của các nhà cổ : outils/thanh_pho/to_anh/nha_co.py ghi ra, không sửa tay\nexport const TO = '+json.dumps(TO)+';\n')
