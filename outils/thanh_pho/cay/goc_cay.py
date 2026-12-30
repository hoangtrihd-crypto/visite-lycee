# Tờ hình gốc cây trên vỉa hè (v37/goc_cay.js), vẽ theo các gốc cây thấy trên phố Hải Dương : ô vuông viền đá, ô cỏ, hố vỡ gạch, ô xi măng, khe đất sát thân, bồn xây.
# python3 goc_cay.py ra.webp  → 2048 x 2048, 4 x 4 ô 512, có độ trong. Hố chiếm 70 % bề rộng ô (ô 0 đến 7), phần còn lại cho cỏ, đất tràn ra.
import sys,os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); src=open(H+'/../ve_dat.py').read().split('# 0 nắp thu nước')[0]+'\n'+open(H+'/../ve_dat.py').read().split('# lá, hoa\n')[1].split('O[3]=')[0]
sys.argv=[sys.argv[0]]+sys.argv[1:]; exec(src); rg=np.random.default_rng(23); K=.35   # nửa hố
def mau(n,a,b): return np.array(a)*(1-n[...,None])+np.array(b)*n[...,None]
def dat(kho=.5,soi=500):     # đất : mảng ẩm, khô, sỏi, rễ con
    n=nh((200,2),(70,2),(24,1.5),(8,1),(3,.7)); A=mau(n,(66,51,37),(150,126,97))*(.8+.35*kho); im=Image.fromarray(np.clip(A+rg.normal(0,7,(S,S))[...,None],0,255).astype('u1')).convert('RGBA'); d=ImageDraw.Draw(im)
    for _ in range(soi):
        x,y=rg.random(2)*S; r=abs(rg.normal(0,4))+2; m=rg.choice([90,120,150,170]); q=r*rg.uniform(.6,1); d.ellipse((x-r+2,y-q+3,x+r+2,y+q+3),fill=(38,28,20,130)); d.ellipse((x-r,y-q,x+r,y+q),fill=(int(m),int(m*.94),int(m*.84),255))
    for _ in range(int(soi*.25)):
        x,y=rg.random(2)*S; g=rg.uniform(0,6.3); l=rg.uniform(14,46); d.line((x,y,x+l*np.cos(g),y+l*np.sin(g)),fill=(96,76,52,200),width=int(rg.integers(1,4)))
    return im
def rai(im,n,K=K,lm=(30,62),nau=0):   # lá rụng
    for _ in range(n):
        m=np.array(VANG[rg.integers(len(VANG))])*rg.uniform(.7,1.02)*(1 if rg.random()>nau else np.array([.72,.6,.62])); l=rg.uniform(*lm); la(im,S/2+rg.uniform(-1,1)*S*K,S/2+rg.uniform(-1,1)*S*K,l,l*rg.uniform(.3,.5),rg.uniform(0,360),tuple(int(min(255,v)) for v in m),rg.uniform(-.12,.12))
    return im
XA=[(74,108,40),(92,128,48),(110,142,58),(60,90,34),(128,148,70),(146,146,84)]
def co(im,n,vung,l=(34,86)):   # cỏ nhìn từ trên : từng ngọn cong, gốc sẫm
    d=ImageDraw.Draw(im)
    for i in range(n):
        x,y=vung(); g=rg.uniform(0,6.3); L=rg.uniform(*l); c=rg.uniform(-.7,.7); m=np.array(XA[rg.integers(6)])*(.55+.55*i/n)*rg.uniform(.85,1.15); P=[(x,y)]
        for k in range(1,5): g+=c/4; P.append((P[-1][0]+np.cos(g)*L/4,P[-1][1]+np.sin(g)*L/4))
        w=rg.uniform(3,6.5)
        for k in range(4): d.line((*P[k],*P[k+1]),fill=tuple(int(min(255,v*(.72+.12*k))) for v in m)+(255,),width=max(1,int(w*(1-k/5))))
    return im
def bui(tam,r): return lambda:(lambda c:(S/2+(c[0]+rg.normal()*r)*S,S/2+(c[1]+rg.normal()*r)*S))(tam[rg.integers(len(tam))])
def deu(k): return lambda:(S/2+rg.uniform(-k,k)*S,S/2+rg.uniform(-k,k)*S)
def cat(im,m): A=np.asarray(im).astype('f4').copy(); A[...,3]*=np.clip(m,0,1); return Image.fromarray(A.astype('u1'),'RGBA')
def toi(im,m): A=np.asarray(im).astype('f4').copy(); A[...,:3]*=m[...,None]; return Image.fromarray(np.clip(A,0,255).astype('u1'),'RGBA')
D8=np.maximum(abs(X-.5),abs(Y-.5)); RR=np.hypot(X-.5,Y-.5)
def vien(rong,m,mach=6):   # viền đá quanh hố : bốn thanh, mạch hở, sứt
    im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im); a,b=S*(.5-K),S*(.5+K); w=rong*S
    d.rectangle((a-w-5,a-w-5,b+w+5,b+w+5),fill=(44,41,37,230))
    for i in range(4):
        n=2 if rg.random()<.7 else 3; L=[a-w+(b+w-(a-w)-w)*k/n for k in range(n+1)]
        for k in range(n):
            e=rg.uniform(.88,1.08); c=tuple(int(v*e) for v in m); q=(L[k]+mach/2,a-w,L[k+1]-mach/2,a-3); t=Image.new('RGBA',(S,S)); ImageDraw.Draw(t).rounded_rectangle(q,5,fill=c+(255,)); im.alpha_composite(t.rotate(90*i))
    return hatda(im,.72,1.12)
def hovuong(ruot,vi,sau=.55):   # đất trũng hơn mặt hè : tối sát viền phía trên và trái
    im=vi.copy(); m=sm(K+.002,K-.004,D8); b=sau+(1-sau)*sm(0,.07,np.minimum(X-.5+K,Y-.5+K)); b=np.minimum(b,.8+.2*sm(0,.02,K-D8)); im.alpha_composite(cat(toi(ruot,b),m)); return im
O={}
DA=(134,136,134)
O[0]=hovuong(rai(dat(.65,420),16),vien(.035,DA))
t=dat(.5,200); t=rai(t,240,.37,(26,58),.75); O[1]=hovuong(t,vien(.03,(142,140,134)))
v=vien(.03,DA); im=hovuong(dat(.4,60),v); O[2]=co(im,2600,deu(.335))
im=hovuong(rai(dat(.6,300),12),vien(.035,(150,142,130))); O[3]=co(im,900,bui([(-.27,-.25),(.25,.2),(-.1,.28),(.28,-.24),(.02,-.29)],.045),(28,70))
def ho_vo(m1,m2,hat_):    # gạch con sâu bị gỡ quanh gốc : hố méo, viên long, viên nghiêng, đất cỏ tràn
    n=nh((220,3),(80,2),(26,1)); bien=.27+(n-.5)*.16; im=dat(.55,420); lan=sm(.12,0,RR-bien)*(.35+.65*nh((60,1),(14,1))); im=cat(im,np.where(RR<bien,1,lan*.8))
    im=toi(im,np.where(RR<bien,.66+.34*sm(0,.08,bien-RR),1))
    for _ in range(hat_):
        g=rg.uniform(0,6.3); r=rg.uniform(.27,.39); x,y=S/2+np.cos(g)*r*S,S/2+np.sin(g)*r*S; t=Image.new('RGBA',(240,240)); d=ImageDraw.Draw(t); c=np.array(m1 if rg.random()<.55 else m2)*rg.uniform(.82,1.1); w,h=rg.uniform(62,80),rg.uniform(38,46)
        P=[(120-w,120-h*.7),(120-w*.5,120-h),(120,120-h*.72),(120+w*.5,120-h),(120+w,120-h*.7),(120+w*.86,120),(120+w,120+h*.7),(120+w*.5,120+h),(120,120+h*.72),(120-w*.5,120+h),(120-w,120+h*.7),(120-w*.86,120)]
        if rg.random()<.4: P=P[:int(rg.integers(5,8))]+[(120+rg.uniform(-14,14),120+h*.4)]
        d.polygon([(p[0]+7,p[1]+9) for p in P],fill=(30,24,18,150)); d.polygon(P,fill=tuple(int(min(255,v)) for v in c)+(255,)); d.line(P+[P[0]],fill=tuple(int(v*.7) for v in c)+(255,),width=3); t=np.asarray(t).astype('f4').copy(); t[...,:3]+=rg.normal(0,8,(240,240))[...,None]; t=Image.fromarray(np.clip(t,0,255).astype('u1'),'RGBA').rotate(rg.uniform(0,360),Image.BICUBIC)
        if 120<x<S-120 and 120<y<S-120: im.alpha_composite(t,(int(x-120),int(y-120)))
    return co(rai(im,18,.3),700,bui([(-.2,-.1),(.17,.17),(.2,-.18),(-.12,.22)],.05),(24,64))
O[4]=ho_vo((138,140,140),(120,122,124),15); O[5]=ho_vo((160,106,92),(140,122,114),15)
# 6 ô xi măng trát quanh gốc, nứt ; 7 khe đất ôm sát thân, rêu cỏ
n=nh((200,2),(50,1),(6,1)); m=sm(.012,0,D8-K-.01+(nh((90,1),(20,1))-.5)*.035); a=mau(n,(140,136,126),(186,182,170))+rg.normal(0,6,(S,S))[...,None]; im=anh(a,m); d=ImageDraw.Draw(im)
for g in (.4,1.9,3.6,5.1):
    x,y=S/2,S/2; P=[(x,y)]
    for k in range(9): g+=rg.normal(0,.22); x+=np.cos(g)*44; y+=np.sin(g)*44; P.append((x,y))
    d.line([p for p in P if max(abs(p[0]-S/2),abs(p[1]-S/2))<K*S],fill=(60,56,48,230),width=4)
im=cat(im,m); im.alpha_composite(cat(dat(.4,200),sm(.03,0,RR-.17-(nh((60,1),(18,1))-.5)*.05))); O[6]=co(rai(im,9,.3),160,bui([(-.14,.08),(.13,-.1)],.03),(20,48))
n=nh((120,2),(40,1),(12,1)); im=cat(dat(.35,200),sm(.1,0,RR-.2-(n-.5)*.18)); O[7]=co(rai(im,14,.26,(26,48)),420,bui([(-.18,-.1),(.15,.15),(-.06,.2),(.2,-.08)],.035),(20,52))
O[8]=co(rai(dat(.5,300),46,.5),500,bui([(-.3,-.3),(.3,.24),(-.2,.3)],.09),(24,60)); O[9]=co(dat(.4,10),5200,deu(.5),(30,72))
# 10 tường gạch cũ (4 hàng dọc 28 cm, 1,1 m ngang) ; 11 đá xám ; 12 bê tông cũ rêu
im=Image.new('RGBA',(S,S),(150,144,130,255)); d=ImageDraw.Draw(im); hh=S/4; ww=S/5
for j in range(4):
    for i in range(-1,6):
        c=np.array([(150,74,52),(166,88,62),(134,64,48),(176,104,78),(120,72,60)][rg.integers(5)])*rg.uniform(.85,1.1); x=i*ww+(j&1)*ww/2; d.rounded_rectangle((x+6,j*hh+9,x+ww-6,(j+1)*hh-9),9,fill=tuple(int(v) for v in c)+(255,))
def ban(im,lo,reu=.5):
    im=toi(im,lo+(1.12-lo)*nh((260,2),(80,2),(18,1),(4,1))); g=np.asarray(im).astype('f4').copy(); g[...,:3]+=rg.normal(0,7,(S,S))[...,None]; r=np.clip(sm(.5,.8,nh((120,2),(30,1)))*reu,0,1)[...,None]; g[...,:3]=g[...,:3]*(1-r)+np.array((84,92,58))*r; return Image.fromarray(np.clip(g,0,255).astype('u1'),'RGBA')
O[10]=ban(im,.6,.45)
im=Image.new('RGBA',(S,S),(168,168,162,255)); d=ImageDraw.Draw(im); [d.line((x,0,x,S),fill=(70,68,62,255),width=7) for x in (S*.5,S-4)]; O[11]=ban(im,.78,.12); O[12]=ban(Image.new('RGBA',(S,S),(158,154,142,255)),.62,.5)
# 13 gạch vỡ, xà bần rải ; 14 bụi cỏ đứng ; 15 bốn bụi nhỏ lấy ở cay_la2
im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im)
for _ in range(150):
    x,y=S/2+rg.normal()*S*.17,S/2+rg.normal()*S*.17; r=rg.uniform(8,34); k=int(rg.integers(4,7)); g=rg.uniform(0,6.3); P=[(x+np.cos(g+i*6.283/k)*r*rg.uniform(.6,1.1),y+np.sin(g+i*6.283/k)*r*rg.uniform(.5,.9)) for i in range(k)]; c=np.array([(160,92,68),(176,172,160),(140,136,126),(150,80,60),(196,190,176)][rg.integers(5)])*rg.uniform(.8,1.1); d.polygon([(p[0]+4,p[1]+6) for p in P],fill=(34,28,22,140)); d.polygon(P,fill=tuple(int(min(255,v)) for v in c)+(255,))
O[13]=im
im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im)
for i in range(230):
    x=S/2+rg.normal()*S*.13; g=-np.pi/2+(x-S/2)/S*1.6+rg.normal()*.28; L=S*rg.uniform(.3,.86); y=S-4; P=[(x,y)]; c=np.sign(np.cos(g))*rg.uniform(.1,.9)
    for k in range(1,9): g+=c/8; P.append((P[-1][0]+np.cos(g)*L/8,P[-1][1]+np.sin(g)*L/8))
    m=np.array(XA[rg.integers(6)])*rg.uniform(.7,1.2)
    for k in range(8): d.line((*P[k],*P[k+1]),fill=tuple(int(min(255,v*(.5+.08*k))) for v in m)+(255,),width=max(2,int(11*(1-k/8.5))))
O[14]=im
L2=Image.open(H+'/../../../v37/tp/cay_la2.webp').convert('RGBA'); im=Image.new('RGBA',(S,S))
for i,o in enumerate((42,41,38,59)): im.alpha_composite(L2.crop((o%8*256,o//8*256,o%8*256+256,o//8*256+256)).resize((S//2-8,S//2-8),Image.LANCZOS),(i%2*S//2+4,i//2*S//2+4))
O[15]=im
T=Image.new('RGBA',(2048,2048))
for i,q in O.items(): T.paste(q.resize((512,512),Image.LANCZOS),(i%4*512,i//4*512))
T.save(sys.argv[1],quality=86,alpha_quality=90,method=6); b=Image.new('RGBA',T.size,(128,130,130,255)); b.alpha_composite(T); b.convert('RGB').resize((1400,1400)).save('/tmp/goc.jpg'); print(os.path.getsize(sys.argv[1])//1024,'KB')
