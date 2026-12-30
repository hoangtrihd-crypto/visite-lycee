# Tờ hình vết trên mặt đất : nắp thu nước, hố ga, lá rụng, hoa phượng, vết dầu, vệt nước, vá xi măng, rác vụn, cỏ… → v37/tp/ve_dat.webp (2048 x 2048, có độ trong)
# python3 ve_dat.py ra.webp ; vẽ to gấp đôi rồi thu nhỏ. Mỗi ô 512 (4 x 4) ; tên ô và cỡ thật ở v37/nha/he_that.js (O_DAT)
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
rg=np.random.default_rng(7); S=1024
def noi(s,buoc,n=S):  # nhiễu mịn 0-1
    a=rg.random((max(2,n//buoc)+1,)*2); im=Image.fromarray((a*255).astype('u1')).resize((n,n),Image.BICUBIC); return np.asarray(im)/255.
def nh(*b): 
    t=sum(noi(0,s)*k for s,k in b)/sum(k for _,k in b); return (t-t.min())/(t.max()-t.min())
def anh(rgb,a): return Image.fromarray(np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]).astype('u1'),'RGBA')
def day(c,a): return anh(np.ones((S,S,3))*np.array(c),a)
Y,X=np.mgrid[0:S,0:S]/S
def sm(a,b,t): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)
def hop(d,q,mau,bk=6,**k): d.rounded_rectangle(q,bk,fill=mau,**k)
def hatda(im,lo=.8,hi=1.12):   # hạt, bẩn cho mặt bê tông / gang
    A=np.asarray(im).astype('f4'); n=nh((4,1),(16,1),(90,2),(260,2)); g=rg.normal(0,1,(S,S)); A[...,:3]*=(lo+(hi-lo)*n)[...,None]; A[...,:3]+=(g*7)[...,None]; return Image.fromarray(np.clip(A,0,255).astype('u1'),'RGBA')
O={}
# 0 nắp thu nước gang trong khung bê tông : ô 1,0 x 0,5 m nằm giữa (nửa cao)
def thu(nx,ny,x0,y0,x1,y1,kim,khung):
    im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    hop(d,(x0,y0,x1,y1),khung+(255,),8); g=26; hop(d,(x0+g,y0+g,x1-g,y1-g),tuple(int(v*.45) for v in khung)+(255,),4); g=34; hop(d,(x0+g,y0+g,x1-g,y1-g),kim+(255,),4)
    im=hatda(im,.72,1.12); d=ImageDraw.Draw(im); W=(x1-x0-2*g)/nx; H=(y1-y0-2*g)/ny
    for i in range(nx):
        for j in range(ny):
            a,b=x0+g+i*W+W*.2,y0+g+j*H+H*.13; e,f=a+W*.6,b+H*.74
            d.rounded_rectangle((a-4,b-4,e+4,f+4),int(W*.25),fill=(150,146,136,255)); d.rounded_rectangle((a,b,e,f),int(W*.22),fill=(9,9,8,255)); d.rounded_rectangle((a+3,f-14,e-3,f-3),6,fill=(34,32,28,255))
    return im
im=thu(9,2,90,290,934,734,(118,112,103),(158,154,145)); O[0]=im
# 1 nắp bê tông vuông 60 cm có hai lỗ móc
im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im); hop(d,(110,110,914,914),(120,116,108,255),10); hop(d,(140,140,884,884),(40,38,34,255),6); hop(d,(152,152,872,872),(168,164,154,255),8)
im=hatda(im,.74,1.1); d=ImageDraw.Draw(im)
for x in (300,724): d.ellipse((x-26,488,x+26,540),fill=(14,13,12,255)); d.arc((x-30,484,x+30,544),200,340,fill=(120,70,40,255),width=7)
O[1]=im
# 2 nắp gang tròn : vân quả trám
im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im); d.ellipse((92,92,932,932),fill=(122,118,110,255)); d.ellipse((140,140,884,884),fill=(20,19,18,255)); d.ellipse((152,152,872,872),fill=(86,80,74,255))
for i in range(-9,10):
    for j in range(-9,10):
        x,y=512+i*44+(j&1)*22,512+j*38
        if (x-512)**2+(y-512)**2<318**2: d.polygon([(x-17,y),(x,y-11),(x+17,y),(x,y+11)],fill=(128,121,111,255)); d.line([(x-17,y),(x,y+11),(x+17,y)],fill=(44,40,36,255),width=4)
d.ellipse((180,180,844,844),outline=(118,110,100,255),width=9); O[2]=hatda(im,.7,1.14)
# lá, hoa
def la(im,x,y,l,w,goc,mau,cong):
    k=int(l*2.6); t=Image.new('RGBA',(k,k)); d=ImageDraw.Draw(t); c=k/2; n=16; T=[]; D=[]
    for i in range(n+1):
        u=i/n; b=w*np.sin(np.pi*u**.8)*(1-.12*u); px=c-l/2+l*u; py=c+cong*l*np.sin(np.pi*u); T.append((px,py-b/2)); D.append((px,py+b/2))
    P=T+D[::-1]; b=Image.new('L',(k,k)); ImageDraw.Draw(b).polygon(P,fill=150); bong=Image.new('RGBA',(k,k)); bong.putalpha(b.filter(ImageFilter.GaussianBlur(3)))
    d.polygon(T+[(q[0],(q[1]+r[1])/2) for q,r in zip(T,D)][::-1],fill=tuple(int(min(255,v*1.1)) for v in mau)+(255,)); d.polygon(D+[(q[0],(q[1]+r[1])/2) for q,r in zip(T,D)][::-1],fill=tuple(int(v*.84) for v in mau)+(255,))
    d.line([(q[0],(q[1]+r[1])/2) for q,r in zip(T,D)],fill=tuple(int(v*.62) for v in mau)+(255,),width=2)
    for q in T[3:-3:3]: d.line([(q[0]-6,c+cong*l*.6),(q[0]+4,q[1]+2)],fill=tuple(int(v*.74) for v in mau)+(130,),width=1)
    if rg.random()<.5:
        for _ in range(3): e=rg.random(2)*[l*.7,w*.5]; d.ellipse((c-l*.35+e[0]-3,c-w*.25+e[1]-3,c-l*.35+e[0]+3,c-w*.25+e[1]+3),fill=(70,48,26,150))
    A=np.asarray(t).copy(); A[...,3]=np.minimum(A[...,3],np.asarray(t.split()[3])); r=Image.fromarray(A); 
    im.alpha_composite(bong.rotate(goc),(int(x-c+4),int(y-c+5))) if 0<=x-c+4 and x+c+4<=S and 0<=y-c+5 and y+c+5<=S else None
    if 0<=x-c and x+c<=S and 0<=y-c and y+c<=S: im.alpha_composite(r.rotate(goc,Image.BICUBIC),(int(x-c),int(y-c)))
VANG=[(196,158,58),(176,132,48),(160,116,52),(140,98,50),(206,176,80),(150,134,56),(122,84,46),(112,120,48),(184,120,44)]
def rung(n,rx,ry,lm=(38,74),nen=0):
    im=Image.new('RGBA',(S,S))
    if nen: im=day((74,62,46),nen*sm(1,.35,np.hypot((X-.5)/rx/1.9,(Y-.5)/ry/1.9))*nh((60,1),(20,1)))
    for _ in range(n):
        l=rg.uniform(*lm); m=np.array(VANG[rg.integers(len(VANG))])*rg.uniform(.82,1.12); la(im,512+rg.normal()*rx*S*.5,512+rg.normal()*ry*S*.5,l,l*rg.uniform(.34,.52),rg.uniform(0,360),tuple(int(min(255,v)) for v in m),rg.uniform(-.09,.09))
    return im
O[3]=rung(48,.55,.5); O[4]=rung(17,.62,.62); O[5]=rung(150,.62,.17,(30,64),.7)   # rải vừa, thưa, dồn thành dải ở rãnh
im=Image.new('RGBA',(S,S))   # 6 hoa phượng rụng
for _ in range(120):
    x,y=512+rg.normal()*250,512+rg.normal()*250; m=[(196,44,30),(214,70,36),(168,30,28),(206,96,60)][rg.integers(4)]; la(im,x,y,rg.uniform(14,30),rg.uniform(10,17),rg.uniform(0,360),m,.05)
for _ in range(10): la(im,512+rg.normal()*240,512+rg.normal()*240,rg.uniform(36,60),18,rg.uniform(0,360),VANG[rg.integers(9)],.05)
O[6]=im
# 7, 8 vết dầu ; 9 vệt nước ; 10 mảng đen ; 11 vá xi măng
def loang(r0,ria,buoc=((180,3),(70,2),(24,1))): n=nh(*buoc); return sm(ria,0,np.hypot(X-.5,Y-.5)*2-r0+(.5-n)*1.0)
def giot(n,a):
    A=np.zeros((S,S))
    for _ in range(n): x,y=.5+rg.normal(0,.17,2); r=abs(rg.normal(0,.012))+.004; A=np.maximum(A,sm(r*1.4,r*.7,np.hypot(X-x,Y-y))*a*rg.uniform(.4,1))
    return A
O[7]=day((22,20,19),np.maximum(loang(.16,.45)*.5+loang(-.1,.3)*.3,giot(60,.6))); O[8]=day((28,25,22),np.maximum(loang(.3,.6)*.26,giot(110,.5)))
n=nh((120,2),(40,1)); W=np.zeros((S,S))
for _ in range(9):
    x0=rg.uniform(.3,.7); w=rg.uniform(.012,.06); l=rg.uniform(.55,1); lx=x0+(noi(0,200)[:,0]-.5)[:,None]*.12+(noi(0,90)[:,3]-.5)[:,None]*.05; W=np.maximum(W,sm(w*1.5,w*.6,abs(X-lx))*sm(l,l-.3,Y)*rg.uniform(.4,1))
W=np.maximum(W,sm(.3,.05,np.hypot((X-.5)*1.1,Y-.1))*.9*sm(0,.06,Y)); O[9]=day((34,33,33),W*(.5+.5*n)*.5*sm(0,.05,Y))
O[10]=day((36,32,27),loang(.42,.7,((130,2),(40,2),(12,1)))*.36*(.6+.4*nh((9,1),(4,1))))
m=nh((200,2),(60,1)); a=sm(.0,.03,.36-np.maximum(abs(X-.5),abs(Y-.5)*1.25)+(m-.5)*.1); t=np.array([168,163,152])*(.84+.24*nh((300,2),(50,1),(6,1)))[...,None]+rg.normal(0,5,(S,S))[...,None]; vet=1-.25*sm(.012,0,abs(X-Y*.6-.2+(noi(0,60)-.5)*.1)); O[11]=anh(t*vet[...,None],a*.93)
# 12, 13 rác vụn
def rac(n,l=1.):
    im=rung(5,.6,.6); 
    for _ in range(n):
        k=rg.choice(['thuoc','giay','coc','tui','ong','ve','nilon','kt','vo'],p=[.3,.17,.05,.07,.08,.1,.09,.06,.08]); t=Image.new('RGBA',(260,260)); d=ImageDraw.Draw(t); s=rg.uniform(.85,1.15)
        if k=='thuoc': d.rounded_rectangle((112,126,140,134),3,fill=(226,222,210,255)); d.rounded_rectangle((138,126,150,134),3,fill=(196,132,62,255))
        elif k in('giay','ve'): c=(232,229,220) if k=='giay' else [(226,150,160),(150,196,216),(226,206,120)][rg.integers(3)]; q=[(98,104),(160+rg.integers(9),108),(156,150),(96,146+rg.integers(9))]; d.polygon(q,fill=c+(255,)); d.polygon([q[0],(130,126),q[3]],fill=tuple(int(v*.86) for v in c)+(255,)); [d.line((106,114+i*8,144,116+i*8),fill=(90,90,110,150),width=2) for i in range(4)]
        elif k=='coc': d.polygon([(90,100),(172,112),(168,146),(92,162)],fill=(232,234,232,225)); d.ellipse((78,98,106,164),fill=(210,214,212,240)); d.ellipse((84,106,100,156),fill=(110,84,60,230)); d.line((60,70,96,130),fill=(196,48,52,255),width=6)
        elif k=='tui': 
            c=[(206,60,60),(70,120,190),(226,226,222),(34,34,36),(60,150,90)][rg.integers(5)]; P=[(130+rg.uniform(34,62)*np.cos(a)*1.3,130+rg.uniform(26,52)*np.sin(a)) for a in np.linspace(0,6.2,15)]; d.polygon(P,fill=c+(235,)); 
            for _ in range(9): a=rg.integers(0,14,2); d.line([P[a[0]],(130+rg.normal()*12,130+rg.normal()*12),P[a[1]]],fill=tuple(int(min(255,v*rg.choice([.75,1.22])+8)) for v in c)+(190,),width=3)
        elif k=='ong': d.line((92,130,168,136),fill=[(220,60,60),(240,240,236),(90,170,90)][rg.integers(3)]+(255,),width=5)
        elif k=='nilon': P=[(130+rg.uniform(16,34)*np.cos(a),130+rg.uniform(14,28)*np.sin(a)) for a in np.linspace(0,6,11)]; d.polygon(P,fill=(224,228,230,150)); d.line(P[:6],fill=(250,250,250,210),width=2)
        elif k=='kt': d.polygon([(84,96),(176,104),(168,168),(80,156)],fill=(172,132,86,255)); d.line((84,128,172,136),fill=(140,102,62,255),width=3); d.polygon([(84,96),(110,98),(104,158),(80,156)],fill=(192,150,102,255))
        else: d.rounded_rectangle((98,112,158,146),4,fill=[(206,40,44),(240,196,40),(40,110,180)][rg.integers(3)]+(255,)); d.rectangle((110,120,146,132),fill=(240,236,226,255))
        t=t.filter(ImageFilter.GaussianBlur(.6)).resize((int(260*s*l),)*2,Image.LANCZOS).rotate(rg.uniform(0,360),Image.BICUBIC); b=Image.new('RGBA',t.size); b.putalpha(t.split()[3].point(lambda v:v*.45).filter(ImageFilter.GaussianBlur(4)))
        w=t.size[0]; x,y=(np.clip(512+rg.normal(0,220,2),w/2+8,S-w/2-8)-w/2).astype(int); im.alpha_composite(b,(int(x)+4,int(y)+5)); im.alpha_composite(t,(int(x),int(y)))
    return im
O[12]=rac(13); O[13]=rac(22,.9)
# 14 cỏ mọc kẽ gạch ; 15 đất cát dồn sát gờ (lặp ngang)
im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im)
for (x,y) in [(512+rg.normal()*60,512+rg.normal()*190) if rg.random()<.6 else (512+rg.normal()*230,512+rg.normal()*40) for _ in range(46)]:
    for _ in range(rg.integers(5,13)): a=rg.uniform(0,6.28); l=rg.uniform(14,46); g=rg.uniform(.7,1.2); d.line([(x,y),(x+np.cos(a)*l*.6,y+np.sin(a)*l*.6),(x+np.cos(a+.3)*l,y+np.sin(a+.3)*l)],fill=(int(78*g),int(112*g),int(42*g),255),width=4)
b=Image.new('RGBA',(S,S)); b.putalpha(im.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v:v*.6)); b.alpha_composite(im); O[14]=b
n=np.asarray(Image.fromarray((rg.random((40,11))*255).astype('u1')).resize((S//2,S),Image.BICUBIC))/255.; n=np.hstack([n,n[:,::-1]]); a=sm(.0,.35,Y)*sm(1,.55+.0,Y+(n-.5)*.7); O[15]=anh(np.array([104,92,74])*(.8+.4*nh((8,1),(30,1),(3,1)))[...,None]+rg.normal(0,8,(S,S))[...,None],a*(.35+.5*n)*.85)
T=Image.new('RGBA',(2048,2048))
for i,o in O.items():
    A=np.asarray(o).astype('f4'); a=A[...,3:]/255; p=Image.fromarray(np.dstack([A[...,:3]*a,A[...,3:]]).clip(0,255).astype('u1')).resize((512,512),Image.BOX); A=np.asarray(p).astype('f4'); a=A[...,3:]/255; c=np.where(a>.004,A[...,:3]/np.maximum(a,.004),0); 
    tb=(A[...,:3].sum((0,1))/max(1e-6,a.sum())); c=np.where(a>.02,c,tb); T.paste(Image.fromarray(np.dstack([c,A[...,3:]]).clip(0,255).astype('u1')),(i%4*512,i//4*512))
T.save(sys.argv[1],quality=88,method=6,exact=True); nen=Image.new('RGBA',T.size,(132,136,140,255)); nen.alpha_composite(T); nen.convert('RGB').resize((1400,1400)).save('/tmp/w/dc/xem.jpg')
