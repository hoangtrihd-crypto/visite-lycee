"""Lá và hoa vẽ từng chiếc cho v37/cay_cum.js : phượng, bằng lăng, nhãn, xoài, hoa giấy. Vẽ đè các ô cũ không còn loài nào dùng của tp/cay_la2.webp.
python3 la_loai.py <v37/tp/>  (la_cay.py tự gọi ở cuối, sau la_sau.py).  Mỗi ô hai nửa (128 x 256), gốc ở giữa cạnh dưới."""
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
O=sys.argv[1]; C=256; S=6; W,H=C//2*S,C*S; rg=np.random.default_rng(23); A=np.array
tr=lambda m:tuple(int(v) for v in np.clip(m,0,255))+(255,)
def moi(): im=Image.new('RGBA',(W,H)); return im,ImageDraw.Draw(im)
xong=lambda im:im.resize((C//2,C),Image.LANCZOS)
def phien(d,p,g,l,b,mau,uon=.07,nhon=.72,gan=7,day=7,song=(205,215,130)):   # một phiến lá : gốc p, góc g, dài l, nửa rộng b ; nhon < .7 : phình gần gốc
    n=26; u=np.linspace(0,1,n); r=b*np.sin(np.pi*u**nhon)**.8; c,s=np.cos(g),np.sin(g); w=uon*l*np.sin(u*3)*rg.choice([-1,1]); q=lambda a,v:(p[0]+a*c-v*s,p[1]+a*s+v*c)
    t=[q(a*l,x+y) for a,x,y in zip(u,w,r)]; e=[q(a*l,x-y) for a,x,y in zip(u,w,r)]; m=[q(a*l,x) for a,x in zip(u,w)]; mau=A(mau)*rg.uniform(.88,1.12)
    d.polygon(t+e[::-1],fill=tr(mau*1.07)); d.polygon(e+m[::-1],fill=tr(mau*.85))
    for a in np.linspace(.14,.84,gan):
        i=int(a*(n-1)); j=min(n-1,i+4)
        for k in(t,e): d.line([m[i],(m[j][0]+(k[j][0]-m[j][0])*.86,m[j][1]+(k[j][1]-m[j][1])*.86)],fill=tr(mau*1.18),width=3)
    d.line(m,fill=tr(mau*.55+A(song)*.45),width=day)
pha=lambda a,b,q:A(a)*(1-q)+A(b)*q
def truc(k): f=lambda t:(W*(.5+k*np.sin(t*2.6)),H*(.99-t*.95)); return f,lambda t:np.arctan2(*(np.subtract(f(min(1,t+.01)),f(t-.01))[::-1]))
# phượng : lá kép hai lần, 13 đôi nhánh, mỗi nhánh hai hàng lá chét li ti
def la_phuong(m,m2,doi=9):
    im,d=moi(); f,h=truc(rg.choice([-1,1])*.02)
    for i in range(doi):
        t=.13+.7*i/(doi-1); l=W*.47*np.sin(np.pi*(.2+.68*(i+.5)/doi))**.8; mo=np.radians(76-46*i/doi)
        for b in(-1,1):
            p=f(t); g=h(t)+b*mo; q=np.clip(rg.normal(.35,.25),0,1); mau=pha(m,m2,q); c,s=np.cos(g),np.sin(g); k=11; cong=-b*.10*l
            for j in range(k):
                u=(j+.6)/k; y=cong*u*u; x=p[0]+u*l*c-y*s; z=p[1]+u*l*s+y*c; L=W*.046*(1-.45*u); 
                for a in(-1,1): e=g+a*1.25; d.line([(x,z),(x+L*np.cos(e),z+L*np.sin(e))],fill=tr(mau*rg.uniform(.85,1.15)*(1.05 if a>0 else .88)),width=int(l/k*.66))
            d.line([(p[0]+u*l*c-cong*u*u*s,p[1]+u*l*s+cong*u*u*c) for u in np.linspace(0,1,8)],fill=tr(mau*.7+A((190,200,110))*.35),width=5)
    d.line([f(t) for t in np.linspace(0,.84,30)],fill=(150,160,80,255),width=10,joint='curve'); return xong(im)
# chùm hoa : cuống toả từ gốc, hoa 5 cánh thìa, một cánh trắng vằn ; nụ xanh vàng
def hoa_phuong(n=11):
    im,d=moi(); g0=(W*.5,H*.99); P=[(W*rg.uniform(.16,.84),H*rg.uniform(.1,.62)) for _ in range(60)]; K=[]
    for p in P:
        if all(np.hypot(p[0]-q[0],p[1]-q[1])>W*.2 for q in K) and len(K)<n: K.append(p)
    for p in K: d.line([g0,(W*.5+(p[0]-W*.5)*.35,H*.72),p],fill=(128,150,62,255),width=9,joint='curve')
    for i,p in enumerate(sorted(K,key=lambda p:p[1])):
        if i<2:
            for _ in range(3): x,y=p[0]+rg.normal(0,26),p[1]+rg.normal(0,26); d.ellipse([x-15,y-20,x+15,y+20],fill=tr(A((150,170,60))*rg.uniform(.85,1.15)))
            continue
        a0=rg.uniform(0,6.3); R=W*rg.uniform(.13,.17); m=pha((214,38,22),(236,86,30),rg.uniform(0,1))
        for j in range(5):
            a=a0+j*1.257+rg.normal(0,.12); mm=m*rg.uniform(.85,1.12); c,s=np.cos(a),np.sin(a); d.line([p,(p[0]+R*.5*c,p[1]+R*.5*s)],fill=tr(mm*.8),width=10); x,y=p[0]+R*.78*c,p[1]+R*.78*s; r=R*rg.uniform(.4,.5)*(.82 if j==0 and i%2==0 else 1); trang=j==0 and i%2==0
            d.polygon([(x+r*(1+.12*np.sin(5*t))*(np.cos(t)*.85*c-np.sin(t)*s),y+r*(1+.12*np.sin(5*t))*(np.cos(t)*.85*s+np.sin(t)*c)) for t in np.linspace(0,6.28,22)],fill=(246,226,188,255) if trang else tr(mm))
            if trang: d.ellipse([x-r*.45,y-r*.45,x+r*.45,y+r*.45],fill=(232,150,60,255))
        for j in range(6): a=rg.uniform(0,6.3); d.line([p,(p[0]+R*.8*np.cos(a),p[1]+R*.8*np.sin(a))],fill=(150,20,24,255),width=4)
    return xong(im)
# nhành lá đơn mọc so le hai hàng (bằng lăng, hoa giấy)
def nhanh(m,m2,n,l,b,mo=58,nhon=.72,q0=.3,tren=None):
    im,d=moi(); f,h=truc(rg.choice([-1,1])*.04); d.line([f(t) for t in np.linspace(0,.86,24)],fill=(112,92,66,255),width=10,joint='curve')
    for i in range(n): t=.1+.74*i/(n-1); k=1 if i%2 else -1; phien(d,f(t),h(t)+k*np.radians(mo-22*i/n+rg.normal(0,6)),W*l*(1-.25*i/n)*rg.uniform(.9,1.1),W*b*rg.uniform(.9,1.05),pha(m,m2,np.clip(rg.normal(q0,.25),0,1)*(.5+i/n)),nhon=nhon)
    phien(d,f(.84),h(.84),W*l*.8,W*b*.85,pha(m,m2,min(1,q0+.3)),nhon=nhon)
    return xong(im)
# chuỳ hoa bằng lăng : tháp hoa tím nhăn, nhạt dần ở hoa già
def hoa_bang_lang(m,m2):
    im,d=moi(); f,h=truc(rg.choice([-1,1])*.03); d.line([f(t) for t in np.linspace(0,.97,20)],fill=(120,120,70,255),width=9)
    L=[]
    for i in range(62): t=rg.uniform(.16,1)**.9; r=W*.43*np.sin(np.pi*min(1,.12+.8*(1-t)+.1))**.7; x=rg.uniform(-1,1); L.append((abs(x),f(t)[0]+x*r,f(t)[1]+rg.normal(0,20),t))
    for _,x,y,t in sorted(L,reverse=True):
        if t>.93: d.ellipse([x-13,y-13,x+13,y+13],fill=tr(A((142,150,92))*rg.uniform(.85,1.1))); continue
        R=W*.082*(1.15-.35*t); mm=pha(m,m2,np.clip(rg.normal(.35,.3),0,1))*rg.uniform(.82,1.12); a0=rg.uniform(0,6)
        for j in range(6): a=a0+j*1.047; u,v=x+R*.62*np.cos(a),y+R*.62*np.sin(a); r=R*.46; d.polygon([(u+r*(1+.2*np.sin(7*w))*np.cos(w),v+r*(1+.2*np.sin(7*w))*np.sin(w)) for w in np.linspace(0,6.28,16)],fill=tr(mm*rg.uniform(.88,1.1)))
        d.ellipse([x-R*.2,y-R*.2,x+R*.2,y+R*.2],fill=(232,206,90,255))
    return xong(im)
# nhãn : lá kép 4, 5 đôi lá chét dày, thuôn bầu, không có lá chét ngọn
def la_nhan(m,m2,doi=5,q0=.25):
    im,d=moi(); f,h=truc(rg.choice([-1,1])*.03); d.line([f(t) for t in np.linspace(0,.8,24)],fill=(122,108,64,255),width=11)
    for i in range(doi):
        t=.2+.6*i/(doi-1)
        for b in(-1,1): phien(d,f(t+b*.02),h(t)+b*np.radians(64-34*i/doi+rg.normal(0,4)),W*.47*rg.uniform(.9,1.06),W*.098,pha(m,m2,np.clip(rg.normal(q0,.2),0,1)),gan=9)
    return xong(im)
# xoài : một lá dài hình mác, mép lượn
def la_xoai(m,m2,q0=.2): im,d=moi(); d.line([(W*.5,H*.99),(W*.5,H*.9)],fill=(150,150,80,255),width=12); phien(d,(W*.5,H*.93),-np.pi/2,H*.9,W*.34,pha(m,m2,q0),uon=.025,nhon=.82,gan=16,day=12,song=(214,216,140)); return xong(im)
# hoa giấy : nhành đầy lá bắc mỏng, ba lá bắc một hoa, lẫn vài lá xanh
def hoa_giay(m,m2,day=46):
    im,d=moi(); f,h=truc(rg.choice([-1,1])*.06); d.line([f(t) for t in np.linspace(0,.94,24)],fill=(120,98,66,255),width=9)
    for i in range(9): t=rg.uniform(.04,.5); phien(d,f(t),h(t)+rg.choice([-1,1])*rg.uniform(.7,1.4),W*.3,W*.1,pha((58,110,44),(104,150,60),rg.uniform(0,1)),nhon=.62,gan=4)
    L=[(rg.uniform(-1,1),rg.uniform(.16,1)) for _ in range(day)]
    for x,t in sorted(L,key=lambda e:-abs(e[0])):
        p=(f(t)[0]+x*W*.33*np.sin(np.pi*(.18+.68*t)),f(t)[1]+rg.normal(0,30)); a0=rg.uniform(0,6.3); q=rg.uniform(0,1)
        for j in range(3): phien(d,p,a0+j*2.09+rg.normal(0,.15),W*.125*rg.uniform(.85,1.1),W*.058,pha(m,m2,q)*rg.uniform(.85,1.1),nhon=.6,gan=3,day=4,song=tuple(pha(m,(255,240,240),.3)))
        d.ellipse([p[0]-7,p[1]-7,p[0]+7,p[1]+7],fill=(250,244,206,255))
    return xong(im)
# muồng hoàng yến : chùm hoa vàng buông thõng (gốc ở cạnh dưới ô, lúc vẽ cây thì lật xuống), hoa năm cánh thưa dần về ngọn, cuối chùm là nụ
def hoa_muong(n=46):
    im,d=moi(); f,h=truc(rg.choice([-1,1])*.05); d.line([f(t) for t in np.linspace(0,.97,24)],fill=(140,160,60,255),width=9)
    for t in sorted(rg.uniform(.08,.97,n)):
        b=rg.choice([-1,1]); x0,y0=f(t); R=W*.34*(1-.75*t)*rg.uniform(.3,1); p=(x0+b*R,y0+rg.normal(0,20)); d.line([(x0,y0),p],fill=(150,165,70,255),width=5)
        if t>.82: r=W*.032; d.ellipse([p[0]-r,p[1]-r,p[0]+r,p[1]+r],fill=tr(A((176,186,60))*rg.uniform(.9,1.1))); continue
        a0=rg.uniform(0,6.3); l=W*.145*(1-.35*t)
        for j in range(5): phien(d,p,a0+j*1.257,l,l*.36,pha((236,184,20),(252,220,70),rg.uniform(0,1))*rg.uniform(.9,1.06),nhon=.9,gan=2,day=4,song=(250,220,90))
        for j in range(4): a=rg.uniform(0,6.3); d.line([p,(p[0]+l*.5*np.cos(a),p[1]+l*.5*np.sin(a))],fill=(196,130,24,255),width=4)
    return xong(im)
loang=lambda im:(lambda a:(lambda i:Image.fromarray(np.dstack([a[...,:3][i[0],i[1]],a[...,3]])))(distance_transform_edt(a[...,3]<60,return_distances=False,return_indices=True)))(np.asarray(im).copy())
BO={'muong_bong':((23,),[hoa_muong(),hoa_muong(36)]),
 'phuong_la':((18,19),[la_phuong((66,136,50),(104,172,62)),la_phuong((92,164,56),(138,196,74)),la_phuong((54,114,48),(84,150,56)),la_phuong((132,160,58),(178,172,70))]),
 'phuong_bong':((14,15),[hoa_phuong(),hoa_phuong(13),hoa_phuong(9),hoa_phuong(12)]),
 'bang_lang_la':((10,11),[nhanh((48,98,42),(76,130,52),9,.42,.115),nhanh((70,126,50),(112,160,62),8,.43,.12),nhanh((52,104,44),(96,142,54),9,.4,.115,62),nhanh((98,120,44),(186,112,48),8,.42,.118,q0=.5)]),
 'bang_lang_bong':((12,13),[hoa_bang_lang((150,66,176),(190,120,208)),hoa_bang_lang((168,84,186),(212,160,220)),hoa_bang_lang((136,58,168),(176,104,200)),hoa_bang_lang((178,108,190),(222,184,226))]),
 'nhan_la':((5,6),[la_nhan((44,86,40),(66,112,46)),la_nhan((58,106,44),(92,138,54)),la_nhan((40,80,40),(70,116,50),4),la_nhan((112,150,58),(168,140,74),4,.5)]),
 'xoai_la':((3,4),[la_xoai((40,88,40),(60,110,44)),la_xoai((56,110,46),(84,136,54)),la_xoai((104,154,58),(150,176,78),.4),la_xoai((152,112,66),(178,120,80),.4)]),
 'giay_la_nhanh':((26,),[nhanh((60,112,46),(100,150,60),12,.27,.1,nhon=.62),nhanh((74,128,50),(128,168,70),11,.28,.1,nhon=.62)]),
 'giay_bong':((27,16,17),[hoa_giay((196,24,112),(226,60,146)),hoa_giay((176,20,96),(214,44,128)),hoa_giay((222,92,46),(240,142,82)),hoa_giay((238,232,222),(250,246,240)),hoa_giay((206,44,60),(232,84,90)),hoa_giay((214,106,178),(238,168,210))])}
TO=Image.open(O+'/cay_la2.webp').convert('RGBA'); J=json.load(open(O+'/cay_la2.json')); xem=[]
for k,(o,L) in BO.items():
    J[k]=list(o)
    for i,c in enumerate(o): q=Image.new('RGBA',(C,C)); [q.paste(loang(L[i*2+j]),(j*C//2,0)) for j in(0,1)]; TO.paste(q,(c%8*C,c//8*C)); xem.append(q)
for k in('xoai','nhan','bang_lang','hoa_sua','sao_den','long_nao','phuong','da_si'): J.pop(k,None)   # tên ô cũ, nay không còn
TO.save(O+'/cay_la2.webp',quality=88,exact=True); json.dump(J,open(O+'/cay_la2.json','w'),separators=(',',':'))
b=Image.new('RGBA',(8*256,2*256),(190,205,225,255)); [b.alpha_composite(q,(i%8*256,i//8*256)) for i,q in enumerate(xem)]; b.convert('RGB').save('/tmp/loai_la.jpg',quality=92)
