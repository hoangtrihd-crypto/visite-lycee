"""v32 : bầu trời xanh, mây trắng rõ (ảnh HDR 360° của Poly Haven, giấy phép CC0).
python3 -I outils/troi_xanh.py <ảnh_8k.hdr> <v31/ho/bo_kia.webp> <ra.jpg> [độ sáng] [độ đậm] [xoay thêm, độ] [mây tối nhất]
may_trang : kloofendal_48d_partly_cloudy_puresky .5 1.2 5 1.45 ; may_nhieu : sunflowers_puresky .46 1.5 0 1.0

Mặt trời của ảnh được xoay về hướng mặt trời 7 giờ của game ; phía thành phố (tây) có thêm hàng cây xa như v31.
Ra : dải −3°…90°, 6144 điểm ảnh một vòng, u = góc từ +Y (bắc) sang +X (đông)."""
import sys, math, numpy as np, cv2
VAO, BO, RA = sys.argv[1:4]
SANG = float(sys.argv[4]) if len(sys.argv) > 4 else .36
DAM = float(sys.argv[5]) if len(sys.argv) > 5 else 1.15
W = 6144; D = W / 360; EB = -3.; H = int(round((90 - EB) * D)); AZ = 94.4 + (float(sys.argv[6]) if len(sys.argv) > 6 else 0)      # hướng mặt trời 7 giờ (map.json, keys[0].sun)

def xoa_mat_troi(h, R=30., tam=2.2, day=1.45):
    """Bỏ mặt trời và quầng chói trong ảnh HDR (chưa cháy sáng nên chi tiết mây vẫn còn) :
    chia độ sáng cho quầng trời theo góc, nén mây sáng chói, trả lại màu xanh cho trời, lấp đĩa mặt trời."""
    H,W=h.shape[:2];L=h.mean(2);q=cv2.resize(L,(W//4,H//4),interpolation=cv2.INTER_AREA)
    y,x=np.unravel_index(cv2.GaussianBlur(q,(0,0),3).argmax(),q.shape);x=(x+.5)*4;y=(y+.5)*4
    e0=np.pi/2-y/H*np.pi;y1=int(min(H*.5,y+(R+15)/180*H));ys=slice(0,y1)
    a=(np.arange(W)+.5-x)/W*2*np.pi;e=np.pi/2-(np.arange(y1)+.5)/H*np.pi
    an=np.degrees(np.arccos(np.clip(np.sin(e)[:,None]*np.sin(e0)+np.cos(e)[:,None]*np.cos(e0)*np.cos(a)[None],-1,1))).astype(np.float32)
    P=h[ys].copy();l=np.maximum(P.mean(2),1e-6);sub=(slice(None,None,4),slice(None,None,4));al,ll=an[sub],l[sub];cl=P[sub]
    r=np.array([0,.4,.7,1,1.5,2,3,4,5,6.5,8,10,12,15,18,21,25,30,36,45]);g=[]
    for k in r:
        m=abs(al-k)<max(.25,k*.06);g.append(np.percentile(ll[m],12))
    g=np.minimum.accumulate(np.array(g));ref=np.interp(R,r,g);lg=np.log(np.maximum(g/ref,1))
    G=np.exp(np.interp(an,r,lg)).astype(np.float32)
    n=l/G                                                   # độ sáng đã bỏ quầng ; trời ≈ ref, mây > ref
    # mây còn chói hơn mây ở xa : nén phần nền (làm mờ), giữ chi tiết
    lo=np.log(n/ref);s=W/360
    f=lambda I,sg:cv2.resize(cv2.GaussianBlur(cv2.resize(I,(W//8,y1//8),interpolation=cv2.INTER_AREA),(0,0),sg*s/8),(W,y1),interpolation=cv2.INTER_LINEAR)
    # nền theo guided filter (không loang ra ngoài mép mây)
    m1=f(lo,1.);v1=np.maximum(f(lo*lo,1.)-m1*m1,0);aa=v1/(v1+.04);bb=m1*(1-aa);B=f(aa,.7)*lo+f(bb,.7)
    T=np.log(2.6);k=np.where(B>T*.6,T*.6+T*.55*np.tanh((B-T*.6)/(T*.55)*.45),B)
    w=np.clip((R+12-an)/12,0,1);w=w*w*(3-2*w)
    ln=np.exp(k+(lo-B)*.9)*ref
    # mây hay trời ? mây xám hơn trời ở cùng khoảng cách tới mặt trời (gần sát mặt trời trời cũng trắng : xét độ sáng)
    sat=(P[...,0]-P[...,2])/np.maximum(P[...,0],1e-6);sl=sat[sub];rs=np.array([3,5,8,12,16,21,27,34,45.]);es=np.array([np.percentile(sl[abs(al-k)<k*.12],85) for k in rs])
    mt=1-sat/np.maximum(np.interp(an,rs,es),.02);mt=np.clip((mt-0.17)/0.33,0,1)
    ml=np.clip((np.log(np.maximum(ln/ref,1e-3))-.12)/.45,0,1);gan=np.clip((7-an)/4,0,1)
    may=cv2.GaussianBlur(mt*(1-gan)+ml*gan,(0,0),.05*s)[...,None];may=may*may*(3-2*may)
    # bụng mây tối không được tối hơn trời : nâng nhẹ
    lt=np.log(np.maximum(ln/ref,1e-3));san=np.log(day);lt=lt*(1-may[...,0])+may[...,0]*(san+.2*np.log1p(np.exp((lt-san)/.2)));ln=ref*np.exp(lt)
    ring=(al>R-6)&(al<R+4)&(sl>np.percentile(sl[(al>R-6)&(al<R+4)],70));c0=np.median(cl[ring]/ll[ring][:,None],0)
    ch=P/l[...,None];mc=(cl/ll[...,None])[(al>R-8)&(al<R+4)&(sl<np.percentile(sl[(al>R-8)&(al<R+4)],15))];cm=.5*np.median(mc,0)+.5   # mây gần mặt trời : gần như trắng
    xa=np.clip((an-6)/20,0,1)[...,None]                   # xa mặt trời thì giữ màu thật
    ch2=(c0*(1-xa*.7)+ch*xa*.7)*(1-may)+may*(cm*(1-xa*.7)+ch*xa*.7)
    Q=ch2*ln[...,None];o=h.copy();o[ys]=P*(1-w[...,None])+Q*w[...,None]
    # đĩa mặt trời : lấp
    hole=(an<tam).astype(np.uint8);yy,xx=np.where(hole);p=int(6*s)
    a0,a1,b0,b1=max(0,yy.min()-p),yy.max()+p,xx.min()-p,xx.max()+p
    t=np.sqrt(o[a0:a1,b0:b1]);mx=t.max();u=cv2.inpaint((t/mx*255).clip(0,255).astype(np.uint8),hole[a0:a1,b0:b1],int(1.2*s),cv2.INPAINT_TELEA)/255.*mx
    ho=cv2.GaussianBlur(hole[a0:a1,b0:b1].astype(np.float32),(0,0),.15*s)[...,None]
    o[a0:a1,b0:b1]=(t*(1-ho)+u*ho)**2
    return o, x / W * 360
h = cv2.imread(VAO, -1)[..., :3]; h = cv2.resize(h, (W, W // 2), interpolation=cv2.INTER_AREA); hh, hw = h.shape[:2]
med = np.median(h[:hh * 93 // 180] @ np.array([.0722, .7152, .2126], np.float32))   # độ sáng chung : đo trước khi xoá mặt trời
h, xs = xoa_mat_troi(h, day=float(sys.argv[7]) if len(sys.argv) > 7 else 1.45)     # game đã có mặt trời riêng (anh LE)
h = np.minimum(h, np.percentile(h[:hh // 2], 99.7) * 2)                        # mặt trời : tránh viền răng cưa khi thu nhỏ
s = cv2.resize(h, (W, W // 2), interpolation=cv2.INTER_AREA); del h
s = np.roll(s, int(round((AZ - xs) * D)), 1)
e = 90 - (np.arange(H) + .5) / D
i = np.clip(np.round((90 - np.maximum(e, .4)) * D - .5).astype(int), 0, W // 2 - 1)
s = s[i]
# tông màu theo độ sáng (giữ nguyên sắc xanh, không ngả tím), rồi tăng độ đậm
L = s @ np.array([.0722, .7152, .2126], np.float32)
x = L * SANG / med; y = x * (1 + x / 2.6 ** 2) / (1 + x)
s = s * (y / np.maximum(L, 1e-6))[..., None]; y = y[..., None]
bl = np.clip((s[..., 0] - s[..., 2]) / np.maximum(s[..., 0], 1e-6), 0, 1)       # càng xanh càng thêm lục
s = y + (s - y) * DAM; s[..., 1] *= 1 + .16 * bl
v = np.clip(s, 0, 1); v = np.where(v < .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055) * 255

# hàng cây lấy từ ảnh hồ của anh LE, đặt ở chân trời phía thành phố
b = cv2.imread(BO, -1).astype(np.float32); TH, TW = b.shape[:2]
a0, a1, HT, za, zb, k = -11., 187., 7.5, 128., 149., .55
Z = (np.arange(W) + .5) / D; t = ((Z - 184) / k / (zb - za)) % 2; t = np.where(t < 1, t, 2 - t)
mx = np.broadcast_to((((za + t * (zb - za)) - a0) / (a1 - a0) * TW - .5)[None], (H, W)).astype(np.float32)
my = np.broadcast_to(((1 - np.clip((e + .25) / k, .7, HT) / HT) * TH - .5)[:, None], (H, W)).astype(np.float32)
c = cv2.remap(b, mx, my, cv2.INTER_LINEAR); m = c[..., 3] / 255; c = c[..., :3] * .8 + v * .2
dat = (e < .15)[:, None]
c = np.where(dat[..., None], np.array([92, 112, 100], np.float32), c); m = np.where(dat, 1, m)
m = (m * np.clip((Z - 184) / 2, 0, 1) * np.clip((349 - Z) / 2, 0, 1))[..., None]
v = v * (1 - m) + c * m
cv2.imwrite(RA, v.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90])
