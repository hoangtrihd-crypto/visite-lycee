# Ghép ảnh vải bạt, cuộn, tường, cửa của ngã tư Trần Phú × Bùi Thị Cúc thành một tấm : python3 atlas.py <thư mục ảnh GPT> <v37/cong_trinh>
import sys,math,random
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from scipy import ndimage as nd
S,R=sys.argv[1:3]; mo=lambda n:Image.open(f'{S}/{n}.png').convert('RGB'); random.seed(3); rng=np.random.default_rng(3)
C={}
def dat(ten,a,w,h): C[ten]=a.resize((w,h),Image.LANCZOS)
vo=mo('cuon_vo'); W=vo.width/16; dai=lambda i:vo.crop((round(i*W)+5,6,round((i+1)*W)-5,718))
for i in (0,1,2,3,5,13): dat(f'v{i}',dai(i),132,700)
dat('v0',mo('goc_nam_tang_2').crop((1078,150,1300,868)),220,700)   # vàng cam ít bong hơn
t=mo('ton_do'); dat('v14',t.crop((10,10,640,1244)),200,392)
mai=mo('mai_bat'); w=mai.width/6
MB=[mai.crop((round(i*w)+8,8,round((i+1)*w)-8,mai.height-8)) for i in range(6)]
mt=lambda:MB
for i,a in enumerate(MB): dat(f'm{i}',a if i!=4 else a,280,620)
# bạt xanh m4 còn được nhuộm : để nhạt lại cho dễ nhuộm màu
a=np.asarray(C['m4']).astype(float); l=a.mean(2); l=l/l.mean(); C['m4']=Image.fromarray(np.clip(l[...,None]*np.array([205,208,212]),0,255).astype('uint8'))
b=mo('bat_dun'); n=b.width//2
D=[b.crop((x*n+6,y*n+6,(x+1)*n-6,(y+1)*n-6)) for y in (0,1) for x in (0,1)]
for i,a in enumerate(D): dat(f'dun{i}',a,280,280)
# vỏ cuộn : 132 × 420 ứng với một vòng × khoảng 2 m
cw,ch=132,420; X,Y=np.meshgrid(np.arange(cw),np.arange(ch))
def nhan(a,k):   # nếp nhăn nhẹ lấy từ ảnh bạt
    g=np.asarray(a.convert('L').resize((cw,ch),Image.LANCZOS)).astype(float); g=g/nd.gaussian_filter(g,25); return 1+(g-1)*k
det=1+.05*((X//2+Y//2)%2-.5)+rng.normal(0,.02,(ch,cw)); dai_=[(1+.10*(np.sin(Y/ch*2*math.pi*k+p))) for k,p in ((2,0),(3,1),(1.5,2))]
def mau(c,k=.35,src=2,them=1): return Image.fromarray(np.clip(np.array(c)[None,None]*(det*nhan(D[src],k)*them)[...,None],0,255).astype('uint8'))
def soc(cs,ngang=True,k=.3,src=3):
    L=[];[L.extend([c]*n) for c,n in cs]; T=np.array(L); V=T[(Y if ngang else X)%len(L)]
    return Image.fromarray(np.clip(V*(det*nhan(D[src],k))[...,None],0,255).astype('uint8'))
TR,LA,DO,LU,VA=(226,228,226),(44,92,178),(190,44,44),(28,120,80),(222,190,70)
luoi=lambda nen,soi,o:Image.fromarray(np.clip(np.where(((X%o<2)|(Y%o<2))[...,None],np.array(soi),np.array(nen))*(nhan(D[2],.4))[...,None],0,255).astype('uint8'))
V={0:soc([(LA,16),(TR,12)]),1:soc([(DO,9),(TR,6),(LA,9),(TR,6)]),2:mau((34,128,78)),3:luoi((18,66,44),(46,136,92),6),4:luoi((26,27,28),(62,64,66),5),5:mau((226,96,34)),6:mau((38,84,176)),7:mau((214,218,220),.9,3),9:mau((172,176,180),.55,0),11:soc([(LU,14),(TR,10)]),13:Image.fromarray(np.clip(np.array([150,146,138])*(1+nd.gaussian_filter(rng.normal(0,1,(ch,cw)),3)*.9*.6)[...,None],0,255).astype('uint8')),14:mau((168,38,40)),15:soc([(VA,8),(LU,8),(VA,3),(DO,3)])}
g=((X%8-4)**2+((Y+0)%8-4)**2); V[8]=Image.fromarray(np.clip(np.array([206,212,216])*((.86+.2*np.exp(-((X%8-2.5)**2+(Y%8-2.5)**2)/3)+.05*(g<9))*nhan(D[3],.5))[...,None],0,255).astype('uint8'))
t2=mo('long_tiem_2'); V[10]=t2.crop((1425,770,1505,960)); V[12]=t2.crop((1222,350,1296,960))
for i in range(16): C[f'c{i}']=V[i].resize((cw,ch),Image.LANCZOS)
# đầu cuộn
dau=mo('cuon_dau'); n=dau.width/4; tu=[1,4,2,2,3,8,9,12,13,6,10,5,11,7,8,5]
for i,k in enumerate(tu):
    x,y=k%4,k//4; a=dau.crop((round(x*n)+6,round(y*n)+6,round((x+1)*n)-6,round((y+1)*n)-6))
    if i==14: q=np.asarray(a).astype(float); q[...,1]*=.45; a=Image.fromarray(q.astype('uint8'))
    dat(f'd{i}',a,112,112)
# túi treo : bỏ nền trắng
tui=mo('tui_treo'); w,h=tui.width/8,tui.height/2
for i in range(16):
    a=tui.crop((round(i%8*w),round(i//8*h),round((i%8+1)*w),round((i//8+1)*h))); q=np.asarray(a).astype(int); tr=(q.min(2)>218)&(q.max(2)-q.min(2)<14)
    L,_=nd.label(tr); H=q.shape[0]; bo=set(np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]]))-{0}; al=~np.isin(L,list(bo))
    giua={L[y,q.shape[1]//2] for y in range(int(H*.12),int(H*.38),3)}-{0}; al[:int(H*.385)]&=~np.isin(L,list(giua))[:int(H*.385)]   # khoảng trống giữa quai
    if i%8==2:   # túi chấm xanh nền trắng : lấp cả thân túi
        k=np.where(((q.max(2)-q.min(2))>60).sum(0)>6)[0]; k=k[(k>q.shape[1]*.09)&(k<q.shape[1]*.91)]; al[int(H*.40):int(H*.93),k[0]:k[-1]+1]=True
    al=nd.binary_erosion(al,iterations=1); ys,xs=np.where(al); r=np.dstack([q,al*255]).astype('uint8')
    C[f'tui{i}']=Image.fromarray(r).crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)).resize((128,280),Image.LANCZOS)
for i in (1,2): dat(f't{i}',mo(f'long_tiem_{i}').crop((6,6,1530,1018)),720,478)
dat('t3',mo('long_tiem_3').crop((40,150,1500,1000)),720,420)
s=mo('goc_nam_tang_2'); dat('cw2',s.crop((329,332,549,866)),160,388); dat('cw4',s.crop((622,332,1060,866)),310,378)
s=mo('goc_bac_tang'); dat('cn2',s.crop((212,276,474,856)),170,376); s=mo('goc_bac_tang3'); dat('cn8',s.crop((530,194,1642,590)),520,186)
s=mo('goc_nam_canh'); dat('cs',s.crop((280,418,742,964)),200,236); dat('ch',s.crop((290,976,734,1216)),220,119)
s=mo('goc_tay_cua'); dat('ck',s.crop((104,76,1432,854)),460,270); 
s=mo('tuong_xanh_cu'); dat('tx',s,280,280)
f=Image.new('RGB',(90,120),(200,30,34)); d=ImageDraw.Draw(f); d.polygon([(45+22*(1 if k%2==0 else .4)*math.sin(k*math.pi/5),58-22*(1 if k%2==0 else .4)*math.cos(k*math.pi/5)) for k in range(10)],fill=(245,210,60)); C['co']=f
k=4; f=Image.new('RGB',(150*k,175*k),(28,84,164)); d=ImageDraw.Draw(f); p=lambda *q:[(x*k,y*k) for x,y in q]
d.rectangle((4*k,4*k,146*k,171*k),outline=(240,242,244),width=2*k); d.polygon(p((75,22),(134,136),(16,136)),fill=(242,244,245)); N=(24,26,30)
d.ellipse((70*k,48*k,82*k,60*k),fill=N)
for (x0,y0,x1,y1,w) in ((75,62,72,90,9),(72,88,84,102,6),(84,102,88,118,5),(71,88,64,104,6),(64,104,54,117,5),(76,65,88,80,4),(74,65,62,79,4)): d.line((x0*k,y0*k,x1*k,y1*k),fill=N,width=w*k)
for i in range(5): d.polygon(p((30+i*19,130),(40+i*19,130),(42+i*19,122),(34+i*19,122)),fill=N)
C['di_bo']=f.resize((150,175),Image.LANCZOS)
# chùm lá : « la » lá kép của cây sấu, « xoai » túm lá xoài non (vẽ to rồi thu lại)
def la1(d,x,y,g,l,w,c):
    P=[];n=9
    for sg in (1,-1):
        for i in (range(n+1) if sg>0 else range(n,-1,-1)):
            t=i/n; r=w*math.sin(math.pi*t**.8)*sg; P.append((x+math.cos(g)*l*t-math.sin(g)*r,y+math.sin(g)*l*t+math.cos(g)*r))
    d.polygon(P,fill=c+(255,)); k=tuple(min(255,int(v*1.25)) for v in c); d.line((x,y,x+math.cos(g)*l*.92,y+math.sin(g)*l*.92),fill=k+(255,),width=3)
def xanh(a): k=random.uniform(.78,1.2); return tuple(min(255,int(v*k)) for v in a)
f=Image.new('RGBA',(1024,1024),(84,122,52,0)); d=ImageDraw.Draw(f)
for j in range(7):   # 7 nhánh lá kép toả từ gốc
    g=-math.pi/2+(j-3)*.52+random.uniform(-.1,.1); L=random.uniform(380,500); x0,y0=512+random.uniform(-40,40),640
    for t in range(18): pass
    d.line((x0,y0,x0+math.cos(g)*L,y0+math.sin(g)*L),fill=(98,104,58,255),width=6)
    for i in range(2,9):
        for sg in (1,-1): t=i/8.6; la1(d,x0+math.cos(g)*L*t,y0+math.sin(g)*L*t,g+sg*random.uniform(.75,1.05),random.uniform(95,135),random.uniform(17,23),xanh((92,136,56)))
C['la']=f.resize((256,256),Image.LANCZOS)
f=Image.new('RGBA',(1024,1024),(84,122,52,0)); d=ImageDraw.Draw(f)
for i in range(17): la1(d,512,600,i*2.399,random.uniform(330,480),random.uniform(34,46),xanh((104,146,62) if i%4 else (150,160,80)))
C['xoai']=f.resize((256,256),Image.LANCZOS)
# xếp kệ
BW=3072; pad=4; x=y=hh=0; O={}; T=Image.new('RGBA',(BW,4096),(128,128,128,255))
for ten,a in sorted(C.items(),key=lambda e:-e[1].height):
    w,h=a.size
    if x+w+2*pad>BW: x=0; y+=hh; hh=0
    a=a.convert('RGBA'); q=np.pad(np.asarray(a),((pad,pad),(pad,pad),(0,0)),mode='edge'); T.paste(Image.fromarray(q),(x,y)); O[ten]=[x+pad,y+pad,w,h]; x+=w+2*pad; hh=max(hh,h+2*pad)
H=(y+hh+3)//4*4; T=T.crop((0,0,BW,H)); T.save(f'{R}/anh/nga_tu_tp.webp',quality=88,method=6,exact=False)
import json; open(f'{R}/nga_tu_so_do.js','w').write('// Ô ảnh của anh/nga_tu_tp.webp : tên : [x, y, rộng, cao]. Do outils/thanh_pho/nga_tu_tran_phu_anh.py viết.\nexport const TO = { w: %d, h: %d, o: %s };\n'%(BW,H,json.dumps(O,separators=(',',':'))))
print(BW,H); T2=Image.new('RGB',T.size,(255,0,255)); T2.paste(T,mask=T.split()[3]); T2.thumbnail((2000,2000)); T2.save('/tmp/ng/atlas.jpg')
