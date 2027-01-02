"""Lá bàng (Terminalia catappa) cho v37/cay_ve.js : vẽ đè lên các ô bàng của tp/cay_la2.webp, không đụng ô khác.
python3 la_bang.py <v37/tp/>  (la_cay.py tự gọi ở cuối)
Ô 7, 8, 9 : mỗi ô HAI lá rời, gốc ở giữa cạnh dưới, lá dài 74 % ô (lá trứng ngược, đầu tròn, thắt dần về cuống). Ô 51 : một hoa thị nhìn từ trên. Ô 52 : đầu cành nhiều hoa thị, dùng cho cây ở xa."""
import sys,json,numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter
O=sys.argv[1]; C=256; rg=np.random.default_rng(5)
def nhieu(h,w,b): g=rg.random((h//b+3,w//b+3)); y,x=np.mgrid[0:h,0:w]/b; return map_coordinates(g,[y,x],order=3,mode='nearest')
def nua(t,be=.66): # nửa bề rộng (0..1) theo vị trí từ cuống (0) tới đầu (1)
    a=np.clip(t/be,0,1); b=np.clip((t-be)/(1-be),0,1); return np.where(t<be,.07+.93*np.sin(a*np.pi/2)**1.8,np.sqrt(np.clip(1-b**2.3,0,1)))
def la(m,m2,loang=.5,be=.68,rong=.455,dai=.74,sau=0):   # 1024 x 512 rồi thu lại ; m màu lá, m2 màu thứ hai loang từ mép
    H,W=1024,512; y,x=np.mgrid[0:H,0:W]; t=(H-1-y)/H/dai; u=(x-W/2)/(W)   # u : phần của bề rộng nửa ô
    u=u-.035*np.sin(t*2.6)*rg.choice([-1,1]); r=nua(t,be)*rong*(1+.035*(nhieu(H,W,90)-.5)*2); s=u/np.maximum(r,1e-3); trong=(t>=0)&(t<=1)&(abs(s)<=1)
    gan=np.zeros((H,W))   # gân bên : 8 đôi, cong lên đầu lá
    for k in range(7):
        g=.1+k*.118
        for b in(-1,1):
            g1=g+rg.normal(0,.008); d=t-(g1+.17*np.abs(u)/.38*(1+.6*np.abs(s))); gan=np.maximum(gan,np.exp(-(d/.0052)**2)*(np.sign(u)==b)*(1-.45*np.abs(s)))
    giua=np.exp(-(u/(.0135*(1.25-t*.9)))**2); n=nhieu(H,W,120)*.55+nhieu(H,W,34)*.3+nhieu(H,W,9)*.15
    f=.9+.26*(n-.5)+.07*np.sin((t*8.5-np.abs(u)*3.2)*2*np.pi/.86)*.5; c=np.array(m,float)[None,None]*f[...,None]
    q=np.clip((np.abs(s)**2*.7+(t-.45)*.5+(n-.5)*1.5-(1-loang))*2.2,0,1)[...,None]; c=c*(1-q)+np.array(m2,float)*q*f[...,None]
    sg=np.array([214,224,130.]); c=c*(1-.5*gan[...,None])+sg*.5*gan[...,None]; c=c*(1-.72*giua[...,None])+sg*.72*giua[...,None]
    mep=np.clip((1-np.abs(s))*9,0,1); c*=(.86+.14*mep)[...,None]
    for _ in range(sau): cx,cy,rr=W/2+rg.normal(0,70),H*(1-dai*rg.uniform(.35,.85)),rg.uniform(7,20); d=np.hypot(x-cx,y-cy)+18*(nhieu(H,W,14)-.5); k=np.clip((rr-d)/8,0,1)[...,None]; c=c*(1-k)+np.array([112,78,34.])*k
    cu=(t<.1)&(t>=-.02)&(np.abs(u)<.022); a=(trong|cu)*255.; c=np.where((cu&~trong)[...,None],np.array([150,160,70.]),c)
    return Image.fromarray(np.dstack([np.clip(c,0,255),a]).astype('u1'),'RGBA')
BO=[la((70,148,54),(112,174,60),.4),la((56,132,52),(88,158,56),.35,be=.7,rong=.47),la((150,194,58),(186,210,84),.5,be=.66,rong=.43),la((222,120,46),(206,56,34),.55,be=.68),la((82,150,54),(160,176,58),.4,be=.7,rong=.46,sau=3),la((214,58,36),(232,112,44),.4,be=.67)]
TO=Image.open(O+'/cay_la2.webp').convert('RGBA'); J=json.load(open(O+'/cay_la2.json'))
def loang_mau(im):   # kéo màu lá ra vùng trong suốt để thu nhỏ không bị viền đen
    A=np.asarray(im).copy(); i=distance_transform_edt(A[...,3]<40,return_distances=False,return_indices=True); A[...,:3]=A[i[0],i[1],:3]; return Image.fromarray(A)
def dat(o,im): TO.paste(loang_mau(im),(o%8*C,o//8*C))
for k in range(3):
    o=Image.new('RGBA',(C,C)); [o.paste(loang_mau(BO[k*2+j].resize((C//2,C),Image.LANCZOS)),(j*C//2,0)) for j in(0,1)]; dat(7+k,o)
# hoa thị nhìn từ trên : lá già ở dưới nằm ngang, lá non ở giữa ngắn và dựng
def hoa(S,n,co,det=1,bo=(0,1,2,4,1),do=.03,sang=1):
    im=Image.new('RGBA',(S,S)); a=rg.uniform(0,360)
    for i in range(n):
        u=i/max(1,n-1); l=co*S*(1-.42*u)*rg.uniform(.9,1.08); k=3 if rg.random()<do and i<4 else rg.choice(bo) if u<.7 else 2; a+=137.5; e=det+(1-det)*abs(np.cos(np.radians(a))); L=int(l*e/.74); w=int(l/.74*.5)
        b=BO[k].resize((max(8,w),max(8,L)),Image.LANCZOS); A=np.asarray(b).astype('f4').copy(); g=np.linspace(1,.55,b.size[1])[:,None,None]; A[...,:3]*=g*(.62+.38*u)*sang*rg.uniform(.88,1.08); b=Image.fromarray(np.clip(A,0,255).astype('u1'),'RGBA')
        t=Image.new('RGBA',(S,S)); t.alpha_composite(b,(S//2-b.size[0]//2,max(0,S//2-b.size[1]))); im.alpha_composite(t.rotate(a,Image.BICUBIC))
    return im
dat(51,hoa(768,9,.47).resize((C,C),Image.LANCZOS))
im=Image.new('RGBA',(1024,1024)); P=sorted([(512+rg.normal(0,190),470+rg.normal(0,170)) for _ in range(34)],key=lambda p:-p[1])
for i,(x,y) in enumerate(P):
    h=hoa(360,8,.47,det=.62,sang=.5+.5*i/len(P)); im.alpha_composite(h,(int(np.clip(x-180,0,664)),int(np.clip(y-180,0,664))))
dat(52,im.resize((C,C),Image.LANCZOS)); J['bang_la']=[7,8,9]
TO.save(O+'/cay_la2.webp',quality=88,exact=True); json.dump(J,open(O+'/cay_la2.json','w'),separators=(',',':'))
b=Image.new('RGBA',(1280,256),(190,205,225,255)); [b.alpha_composite(TO.crop((o%8*C,o//8*C,o%8*C+C,o//8*C+C)),(i*C,0)) for i,o in enumerate((7,8,9,51,52))]; b.convert('RGB').save('/tmp/bang_la.jpg',quality=92)
