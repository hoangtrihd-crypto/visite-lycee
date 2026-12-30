"""Tường cũ phía Chu Văn An (/v38/) : nắn phẳng ảnh LE gửi ngày 30/12/2026 thành ảnh nền tường, vữa, sơn.
python3 -I tuong_anh.py <ảnh gần> <ảnh toàn cảnh> <v37/truong_tex> [ảnh nóc] [ảnh gốc cây] [ảnh bậc thang IMG_1485] [ảnh biển IMG_1484]"""
import sys,cv2,numpy as np
A,B,O=cv2.imread(sys.argv[1]),cv2.imread(sys.argv[2]),sys.argv[3]
rng=np.random.default_rng(5)
def nan(im,q,w,h): return cv2.warpPerspective(im,cv2.getPerspectiveTransform(np.float32(q),np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_CUBIC)
def hat(im,k):      # thêm hạt vữa cho chỗ ảnh mờ
    n=cv2.GaussianBlur(rng.normal(0,1,im.shape[:2]).astype(np.float32),(0,0),1.1)*2.2+cv2.GaussianBlur(rng.normal(0,1,im.shape[:2]).astype(np.float32),(0,0),4)*6
    return np.clip(im.astype(np.float32)+(n*k)[...,None],0,255).astype(np.uint8)
def ghi(ten,im,q=86):
    if ten in('tuong_bac','tuong_nam','vua_cam'): im=np.clip(im.astype(np.float32)*np.float32([.88,1.1,1.14]),0,255).astype(np.uint8)   # bù ánh sáng trời xanh của game : giữ màu cam như ảnh
    if ten=='xi_mang': im=np.clip(im.astype(np.float32)*np.float32([1.2,1.32,1.32]),0,255).astype(np.uint8)
    cv2.imwrite(f'{O}/{ten}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
# tường bắc : cả 29 m từ trụ cổng tới Canh Nông ; bên phải ảnh = phía cổng
W,H=4096,320
t=nan(A,[(30,700),(1548,652),(1562,1118),(30,812)],W,H)
M=cv2.getPerspectiveTransform(np.float32([(30,700),(1548,652),(1562,1118),(30,812)]),np.float32([[0,0],[W,0],[W,H],[0,H]]))
px=lambda x,y:(M@[x,y,1])[0]/(M@[x,y,1])[2]
a=int(min(px(648,800),px(655,700)))-12; b=int(max(px(738,1000),px(735,700)))+14; n=b-a; print('cột điện che',a,b)
m=t[:,b+20:b+20+n][:,::-1].copy(); w=26                       # lấp chỗ cột điện bằng mảng tường bên cạnh
al=np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/w,0,1)[None,:,None]
t[:,a:b]=(t[:,a:b]*(1-al)+m*al).astype(np.uint8)
ghi('tuong_bac',hat(t,.8))
# tường nam : ảnh toàn cảnh
t=nan(B,[(1290,198),(1583,203),(1583,331),(1290,380)],1024,320); ghi('tuong_nam',hat(t,1.6))
# vữa cam (trụ), xi măng (đỉnh, bệ), hè : mảng lấy từ tường bắc
def lat(im,s):   # ghép liền mép
    h,w=im.shape[:2]; k=s; f=im.astype(np.float32); r=np.linspace(0,1,k)[None,:,None]; f[:,:k]=f[:,:k]*r+f[:,w-k:]*(1-r); f=f[:,:w-k]; r=r.reshape(-1,1,1); f[:k]=f[:k]*r+f[h-k:]*(1-r); return f[:h-k].astype(np.uint8)
def phang(im): f=im.astype(np.float32); return np.clip(f-cv2.GaussianBlur(f,(0,0),im.shape[0]/3)+f.mean((0,1)),0,255).astype(np.uint8)
ghi('vua_cam',hat(cv2.resize(lat(phang(A[770:900,488:640]),24),(256,256)),.8))
ghi('xi_mang',hat(cv2.resize(lat(phang(A[1010:1085,900:1060]),16),(256,256)),1.6))
# tường xanh nhạt đầu hồi : màu đo trên ảnh, vệt rêu dọc
g=A[450:600,560:640].reshape(-1,3).mean(0); print('xanh BGR',g)
S=512; f=np.ones((S,S,3),np.float32)*g; per=lambda sx,sy:cv2.GaussianBlur(np.tile(rng.normal(0,1,(S,S)).astype(np.float32),(3,3)),(0,0),sigmaX=sx,sigmaY=sy)[S:2*S,S:2*S]
no=lambda z:(z-z.mean())/z.std()
v=no(per(5,60)); l=no(per(40,40)); h=no(per(1.2,1.2)); r=np.clip(no(per(14,22))-1,0,2)
f+=(v*4+l*5+h*2.2)[...,None]; f-=r[...,None]*np.float32([26,14,26]); ghi('xanh_nhat',np.clip(f,0,255).astype(np.uint8))
f=np.ones((256,256,3),np.float32)*np.float32([70,160,205]); f+=(no(cv2.GaussianBlur(rng.normal(0,1,(256,256)).astype(np.float32),(0,0),14))*9+no(cv2.GaussianBlur(rng.normal(0,1,(256,256)).astype(np.float32),(0,0),1))*3)[...,None]; ghi('vang',np.clip(f,0,255).astype(np.uint8))
n2=lambda a:no(cv2.GaussianBlur(np.tile(rng.normal(0,1,(S,S)).astype(np.float32),(3,3)),(0,0),a)[S:2*S,S:2*S])
f=np.ones((S,S,3),np.float32)*np.float32([128,140,146]); f+=(n2(30)*7+n2(6)*4+n2(1)*4)[...,None]; k=np.abs(n2(26)); f-=np.clip(1-k/.035,0,1)[...,None]*38; r=np.clip(n2(24)-1.1,0,2); f-=r[...,None]*np.float32([26,12,20]); ghi('he',np.clip(f,0,255).astype(np.uint8))
if len(sys.argv)>4:      # ảnh nóc : tường lan can (phía bắc) → xi măng rêu
    C=cv2.imread(sys.argv[4]); t=nan(C,[(785,850),(1208,775),(1208,1050),(790,1180)],512,256); t=np.clip(t.astype(np.float32)*1.35+8,0,255).astype(np.uint8)
    h=t.copy(); h=np.hstack([t,t[:,::-1]]); ghi('lan_can',hat(h,.8))

# lá khô trong bồn cây : cắt từ ảnh gốc cây (tham số 5), nắn cho nhìn từ trên xuống, soi gương hai chiều cho liền mép
if len(sys.argv)>5:
    a=cv2.imread(sys.argv[5]); q=cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32([[215,640],[500,640],[560,790],[190,790]]),np.float32([[0,0],[128,0],[128,128],[0,128]])),(128,128),flags=cv2.INTER_AREA)
    q=np.vstack([np.hstack([q,q[:,::-1]]),np.hstack([q[::-1],q[::-1,::-1]])]).astype(np.float32)*np.float32([.62,.8,.95]); ghi('la_kho',np.clip(q,0,255).astype(np.uint8))
# lan can và dốc dắt xe ở bậc thang đầu hồi (tham số 6 : ảnh IMG_1485)
if len(sys.argv)>6:
    a=cv2.imread(sys.argv[6]).astype(np.float32); w=lambda q,x,y:cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32(q),np.float32([[0,0],[x,0],[x,y],[0,y]])),(x,y),flags=cv2.INTER_AREA)
    ghi('lan_can_do',np.clip(w([[836,936],[1058,664],[1056,790],[836,1150]],256,96)*np.float32([.68,.92,1.02]),0,255).astype(np.uint8)); ghi('doc_xe',np.clip(w([[770,812],[840,815],[590,1160],[448,1160]],64,512)*np.float32([1.0,1.22,1.25]),0,255).astype(np.uint8))
# biển trên trụ trái cổng sau (tham số 7 : ảnh IMG_1484), cả khung đá
if len(sys.argv)>7:
    a=cv2.imread(sys.argv[7]); q=cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32([[42,142],[1568,206],[1486,1108],[92,1136]]),np.float32([[0,0],[768,0],[768,512],[0,512]])),(768,512),flags=cv2.INTER_AREA).astype(np.float32); ghi('bien_truong',np.clip(q*np.float32([.92,1.05,1.08]),0,255).astype(np.uint8),90)
