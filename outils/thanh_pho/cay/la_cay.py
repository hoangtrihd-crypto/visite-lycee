"""Tờ lá, hoa, vỏ cây cho cây phố và cây leo (v37/cay_ve.js, v37/nha/cay_leo.js) : 8 x 8 ô 256 px, mỗi ô một CÀNH (gốc cành ở giữa cạnh dưới), vẽ từng lá có gân, có mặt sáng mặt tối.
python3 la_cay.py <v37/tp/>  →  cay_la2.webp, cay_la2.json {tên: [ô…]}"""
import sys,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.spatial import cKDTree
import colorsys
O=sys.argv[1]; C=256; S=640; R=np.random.default_rng(11); TO=Image.new('RGBA',(C*8,C*8)); O_={}; dem=0
def them(ten,ims,kin=0):
  global dem; O_[ten]=[]
  for a in ims:
    v=0 if kin else 5; TO.paste(a.resize((C-2*v,C-2*v),Image.LANCZOS),(dem%8*C+v,dem//8*C+v)); O_[ten].append(dem); dem+=1
hsv=lambda h,s,v:tuple(int(255*x) for x in colorsys.hsv_to_rgb(h%1,min(1,max(0,s)),min(1,max(0,v))))
class Canh:
  def __init__(s): s.im=Image.new('RGBA',(S,S)); s.d=ImageDraw.Draw(s.im)
  def que(s,P,w0,w1,m=(84,72,52)):
    n=len(P)
    for i in range(n-1): w=w0+(w1-w0)*i/max(1,n-2); s.d.line([tuple(P[i]),tuple(P[i+1])],fill=(*m,255),width=max(1,round(w)))
  # lá : gốc (x,y), hướng a (độ, 90 = lên), dài l, rộng w (phần của l), dang : vị trí bụng lá 0.3 thuôn .5 bầu .7 trứng ngược ; mũi nhọn ; cong
  def la(s,x,y,a,l,w,m,bung=.45,nhon=1.3,cong=0,gan=1):
    n=9; t=np.linspace(0,1,n); t=np.linspace(0,1,n); f=np.where(t<bung,np.sin(t/bung*math.pi/2)**.8,np.cos(np.clip((t-bung)/(1-bung),0,1)*math.pi/2).clip(0)**(1/nhon) if nhon<1 else np.cos(np.clip((t-bung)/(1-bung),0,1)*math.pi/2).clip(0)**.75*(1-(t-bung)/(1-bung)*.25*(nhon-1)))
    f[-1]=0; f[0]=.06; a=math.radians(a); g=a+np.cumsum(np.full(n,math.radians(cong)/n)); X=x+np.concatenate([[0],np.cumsum(np.cos(g)[:-1])])*l/(n-1); Y=y-np.concatenate([[0],np.cumsum(np.sin(g)[:-1])])*l/(n-1)
    nx,ny=np.sin(g),np.cos(g); r=f*l*w/2; L=[(X[i]-nx[i]*r[i],Y[i]-ny[i]*r[i]) for i in range(n)]; Q=[(X[i]+nx[i]*r[i],Y[i]+ny[i]*r[i]) for i in range(n)]; T=[(X[i],Y[i]) for i in range(n)]
    k=1 if R.random()<.5 else -1; sg=lambda q:tuple(int(min(255,c*q)) for c in m)
    s.d.polygon(L+T[::-1],fill=(*sg(1+.1*k),255)); s.d.polygon(Q+T[::-1],fill=(*sg(1-.13*k),255))
    if gan and l>26:
      s.d.line(T[:-1],fill=(*sg(1.32),255),width=max(1,int(l/45)))
      if l>70:
        for i in range(2,n-2): 
          for A in(L,Q): s.d.line([T[i-1],((T[i][0]+A[i][0]*3)/4,(T[i][1]+A[i][1]*3)/4)],fill=(*sg(1.12),255),width=1)
def mau(h,s,v,dh=.012,dv=.09):
  if .16<h<.36: h-=.022; s*=.74; v*=1.02   # lá ngoài đời ngả vàng, ít rực hơn
  return hsv(h+R.normal(0,dh),s+R.normal(0,.06),v*(1+R.normal(0,dv)*1.5))
def nhanh(c,x,y,a,l,k=5,cong=0,run=9):   # đường cành cong nhẹ
  P=[(x,y)]
  for i in range(k): a+=cong/k+R.normal(0,run); x+=math.cos(math.radians(a))*l/k; y-=math.sin(math.radians(a))*l/k; P.append((x,y))
  return P,a
def doc(P,t): i=min(int(t*(len(P)-1)),len(P)-2); f=t*(len(P)-1)-i; return P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f,math.degrees(math.atan2(P[i][1]-P[i+1][1],P[i+1][0]-P[i][0]))
def tia(n=6,l=(.42,.62),xoe=75,ru=0):   # khung chung : một cành chính, n nhánh hai bên ; ru : ngọn rủ
  c=Canh(); g,_=nhanh(c,S/2,S-6,90+R.normal(0,6),S*.66,6,0,5); N=[(g,1.0)]; c.que(g,7,3)
  for i in range(n):
    t=.12+.8*i/n; x,y,a=doc(g,t); s=1 if i%2 else -1; P,_=nhanh(c,x,y,a+s*R.uniform(xoe*.6,xoe),S*R.uniform(*l)*(1.12-.55*t),5,-s*ru if ru else s*-12,7); c.que(P,4,1.5); N.append((P,.8))
  return c,N
def sprig(ln,w,m,buoc,bung=.45,nhon=1.3,xoe=52,n=6,ru=0,la_ru=0,l=(.42,.62),khung=75,gia=0,non=None,sang=(.68,1.12)):
  c,N=tia(n,l,khung,ru)
  for lop in range(2):    # lớp sau tối, lớp trước sáng
    for P,k in N:
      dai=sum(math.dist(p,q) for p,q in zip(P,P[1:])); j=max(3,int(dai/buoc))
      for i in range(j+1):
        t=min(.999,(i+.3)/j); x,y,a=doc(P,t); s=1 if(i+lop)%2 else -1; g=a+s*R.uniform(xoe*.6,xoe*1.3)*(1-.75*max(0,t-.75)*4*.6)
        if la_ru: g=g+((-90-g+180)%360-180)*R.uniform(la_ru*.6,la_ru)
        f=R.uniform(*sang)*(.72 if lop==0 else 1); q=m if not(non and t>.8 and R.random()<.55) else non; q=(.12,.75,.62) if gia and R.random()<gia else q; h=mau(*q); h=tuple(min(255,int(v*f)) for v in h)
        c.la(x,y,g,S*ln*R.uniform(.75,1.15)*(1-.25*max(0,t-.8)*5*.5),w*R.uniform(.85,1.12),h,bung,nhon,R.uniform(-22,22))
  return c.im
def kep(ln,w,m,doi,rn,n=7,ru=20,nhon=1.4,non=None,bung=.42,gop=.75):   # lá kép lông chim : n sống lá xoè từ cành, mỗi sống doi đôi lá chét
  c=Canh(); g,_=nhanh(c,S/2,S-6,90+R.normal(0,8),S*.5,5,0,6); c.que(g,7,3)
  D=[]
  for i in range(n): D.append((.1+.9*i/(n-1),1 if i%2 else -1))
  for lop in range(2):
    for t,s in D:
      if lop==0 and R.random()<.35: continue
      x,y,a=doc(g,min(.99,t)); a0=a+s*R.uniform(25,88)*(1.05-gop*max(0,t-.6)*1.6); L=S*rn*R.uniform(.8,1.12); P,_=nhanh(c,x,y,a0,L,7,-s*ru,3); f=.62 if lop==0 else R.uniform(.82,1.12); q=non if non and R.random()<.25 else m; c.que(P,3,1.5,tuple(int(v*f) for v in hsv(m[0],m[1]*.7,m[2]*1.1)))
      for i in range(doi):
        u=(i+1.2)/(doi+.6); x1,y1,b=doc(P,min(.99,u)); e=ln*(.65+.5*math.sin(math.pi*min(1,u*.9+.12)))
        for k in(-1,1): h=mau(*q); c.la(x1,y1,b+k*R.uniform(48,66),S*e*R.uniform(.88,1.1),w,tuple(min(255,int(v*f*R.uniform(.85,1.1))) for v in h),bung,nhon,-k*12,gan=ln>.05)
      h=mau(*q); x1,y1,b=doc(P,.99); c.la(x1,y1,b,S*ln,w,h,bung,nhon)
  return c.im
def hoa_thi(n,ln,w,m,so,gia=0,bung=.68,nhon=.8,ban=.4):   # vòng lá xoè ở đầu cành : bàng, hoa sữa
  c=Canh(); g,_=nhanh(c,S/2,S-6,90,S*.5,5,0,6); c.que(g,8,4); T=[]
  for i in range(so): a=R.uniform(-15,195); t=R.uniform(.35,1); x,y,_=doc(g,min(.99,t)); P,_=nhanh(c,x,y,a if i else 90,S*R.uniform(.12,ban),4); c.que(P,4,2); T.append(P[-1])
  T.sort(key=lambda p:p[1]); 
  for j,(x,y) in enumerate(T):
    f=.66+.42*j/len(T); a0=R.uniform(0,360); q=n+R.integers(-1,2)
    for i in range(q):
      a=a0+i*360/q+R.normal(0,9); d=abs(math.sin(math.radians(a)))*.0+1; e=.62+.38*abs(math.cos(math.radians(a)))   # nhìn nghiêng : lá dựng ngắn lại
      h=mau(*((.03,.75,.55) if gia and R.random()<gia else m)); c.la(x,y,a,S*ln*e*R.uniform(.85,1.12),w*(1.25-.25*e),tuple(min(255,int(v*f*R.uniform(.85,1.12))) for v in h),bung,nhon,R.uniform(-15,15))
  return c.im
def rang(n,m,l=(.42,.62)):  # lá li ti hai lần kép (phượng, lim xẹt) : sống lá có hai hàng lông mịn
  c=Canh(); g,_=nhanh(c,S/2,S-6,90,S*.5,5,0,7); c.que(g,6,3)
  for lop in range(2):
    for i in range(n):
      t=.1+.9*i/(n-1); s=1 if i%2 else -1; x,y,a=doc(g,min(.99,t)); L=S*R.uniform(*l); P,_=nhanh(c,x,y,a+s*R.uniform(20,85)*(1.1-.7*t),L,7,-s*24,3); f=.6 if lop==0 else R.uniform(.85,1.15)
      if lop==0 and i%2: continue
      c.que(P,3,1,tuple(int(v*f) for v in hsv(.23,.5,.42)))
      for k in range(13):
        u=(k+1)/14; x1,y1,b=doc(P,u); l1=S*.115*math.sin(math.pi*(u*.86+.1))
        for z in(-1,1):
          b1=math.radians(b+z*R.uniform(52,64)); h=mau(*m,.012,.07); h=tuple(min(255,int(v*f)) for v in h); x2,y2=x1+math.cos(b1)*l1,y1-math.sin(b1)*l1; c.d.line([(x1,y1),(x2,y2)],fill=(*h,255),width=9)
          for e in np.linspace(.15,1,6): 
            for z2 in(-1,1): b2=b1+z2*1.1; q=(x1+(x2-x1)*e,y1+(y2-y1)*e); c.d.line([q,(q[0]+math.cos(b2)*8,q[1]-math.sin(b2)*8)],fill=(*tuple(int(v*R.uniform(.8,1.15))&255 if v*1.15<255 else v for v in h),255),width=3)
  return c.im
def rac(c,n,hop,ve):
  for i in range(n): x=R.uniform(hop[0],hop[2])*S; y=R.uniform(hop[1],hop[3])*S; ve(x,y,i/n)
G=(.295,.62,.44)
them('sau',[kep(.115,.36,(.29,.66,.42),6,.47,8,non=(.24,.66,.60)),kep(.105,.38,(.305,.66,.37),6,.5,9),kep(.12,.34,(.27,.66,.5),5,.45,7,non=(.22,.68,.66))])
them('xoai',[sprig(.27,.2,(.285,.64,.37),30,.42,1.6,xoe=62,n=5,la_ru=.62,non=(.12,.5,.6)),sprig(.29,.19,(.27,.66,.42),32,.42,1.6,xoe=62,n=5,la_ru=.7)])
them('nhan',[kep(.17,.33,(.28,.62,.40),4,.42,9,non=(.2,.62,.62)),kep(.16,.34,(.262,.64,.47),4,.4,9)])
them('bang',[hoa_thi(8,.22,.42,(.27,.64,.46),9,.004),hoa_thi(8,.21,.44,(.25,.66,.53),10,.012),hoa_thi(7,.24,.42,(.29,.62,.38),9,0)])
them('bang_lang',[sprig(.17,.46,(.285,.58,.42),33,.45,1.1,n=6),sprig(.165,.48,(.265,.6,.48),34,.45,1.1,n=6,gia=.015)])
them('hoa_sua',[hoa_thi(7,.2,.3,(.305,.6,.36),11,bung=.6,nhon=1.1),hoa_thi(7,.19,.3,(.29,.62,.43),12,bung=.6,nhon=1.1)])
them('sao_den',[sprig(.115,.42,(.29,.55,.38),21,.38,1.6,n=8,l=(.35,.55),khung=60,la_ru=.2),sprig(.11,.42,(.27,.58,.45),21,.38,1.6,n=8,l=(.35,.55),khung=60,la_ru=.25)])
them('long_nao',[sprig(.1,.52,(.262,.62,.5),18,.45,1.3,n=9,l=(.35,.55)),sprig(.1,.52,(.245,.64,.57),18,.45,1.3,n=9,l=(.35,.55),non=(.06,.55,.6))])
them('phuong',[rang(8,(.27,.6,.45)),rang(8,(.25,.62,.5))])
def hoa_do(m,m2,n):
  c=Canh(); g,_=nhanh(c,S/2,S-6,90,S*.55,5); c.que(g,5,3)
  def ve(x,y,t):
    r=S*R.uniform(.028,.046); a0=R.uniform(0,72)
    for i in range(5): h=mau(*(m if i else m2)); c.la(x,y,a0+i*72+R.normal(0,8),r*1.5,.85,h,.65,.7,gan=0)
  pts=[(S*(.5+R.normal(0,.17)),S*(.38+R.normal(0,.15))) for _ in range(n)]; [ve(x,y,0) for x,y in pts]; return c.im
them('phuong_hoa',[hoa_do((.005,.86,.78),(.03,.6,.86),46)])
def chum_tim(k):
  c=Canh(); g,_=nhanh(c,S/2,S-6,90+k*8,S*.86,6,0,4); c.que(g,5,2)
  for i in range(150):
    t=R.random()**.8; x,y,_=doc(g,.22+.77*t); r=(1-t)*S*.2+S*.04; x+=R.normal(0,r*.55); y+=R.normal(0,S*.02); a0=R.uniform(0,60); f=R.uniform(.75,1.1); h=mau(.80+R.normal(0,.02),.40,.80,.015,.08); h=tuple(int(min(255,v*f)) for v in h)
    for j in range(6): c.la(x,y,a0+j*60,S*.036,.95,h,.6,.7,gan=0)
    c.d.ellipse([x-3,y-3,x+3,y+3],fill=(214,178,92,255))
  return c.im
them('bang_lang_hoa',[chum_tim(-1),chum_tim(1)])
def vang_ru():
  c=Canh()
  for k in range(5):
    x=S*(.2+.15*k)+R.normal(0,10); P,_=nhanh(c,x,S*.04,-90,S*R.uniform(.55,.85),7,0,4); c.que(P,3,1,(120,130,60))
    for i in range(34): 
      t=R.random(); x1,y1,_=doc(P,min(.99,t)); r=S*.05*(1.1-t); x1+=R.normal(0,r); a0=R.uniform(0,72); h=mau(.145,.78,.92,.008,.05)
      for j in range(5): c.la(x1,y1,a0+72*j,S*.034,.9,h,.6,.7,gan=0)
  return c.im
_=vang_ru(); R0=R; R=np.random.default_rng(5)   # (giữ nguyên dãy số ngẫu nhiên của các ô sau)
def vang_dung():   # lim xẹt : chuỳ hoa vàng dựng đứng, nhiều bông nhỏ, nụ nâu ở ngọn ; gốc chuỳ ở cạnh TRÊN (cay_ve.js cắm ngược tấm)
  c=Canh()
  for k in range(9):
    x=S*(.5+R.normal(0,.05)); P,_=nhanh(c,x,S*.03,-90+(k-4)*13+R.normal(0,4),S*R.uniform(.55,.86)*(1-.05*abs(k-4)),6,0,4); c.que(P,4,2,(112,116,58))
    for i in range(46):
      t=.22+.78*R.random(); x1,y1,_=doc(P,min(.99,t)); r=S*.05*(1.25-t); x1+=R.normal(0,r); y1+=R.normal(0,r*.6); a0=R.uniform(0,72); f=R.uniform(.72,1.08)*(1 if t<.86 else .8)
      for j in range(5): h=mau(.138 if t<.88 else .105,.86,.93,.008,.05); c.la(x1,y1,a0+72*j,S*.026,.9,tuple(int(min(255,v*f)) for v in h),.6,.7,gan=0)
  return c.im
them('muong_hoa',[vang_dung()]); R=R0
them('la_nho',[sprig(.042,.55,(.26,.55,.46),9,.6,.8,xoe=70,n=11,l=(.3,.55),khung=70),sprig(.042,.55,(.28,.55,.39),9,.6,.8,xoe=70,n=11,l=(.3,.55),khung=70)])
them('da_si',[sprig(.16,.5,(.30,.58,.36),28,.45,1.2,n=7,la_ru=.3),sprig(.15,.5,(.285,.6,.44),27,.45,1.2,n=7,la_ru=.3)])
them('hoang_nam',[sprig(.26,.15,(.30,.62,.36),22,.4,1.7,xoe=50,n=5,la_ru=.85),sprig(.25,.15,(.285,.64,.43),22,.4,1.7,xoe=50,n=5,la_ru=.85)])
def tau(rong,ru,m):
  c=Canh(); P=[(S/2+math.sin(t*2)*6,S-4-t*S*.96) for t in np.linspace(0,1,12)]; 
  for i in range(74):
    t=.1+.89*i/74; x,y,_=doc(P,t); l=S*rong*math.sin(math.pi*(.18+.78*t))
    for k in(-1,1): h=mau(*m); f=R.uniform(.7,1.1); c.la(x,y,90-k*R.uniform(48,62),l*R.uniform(.85,1.05),.055,tuple(int(min(255,v*f)) for v in h),.4,1.6,-k*ru,gan=0)
  c.que(P,9,3,(112,128,62)); return c.im
them('cau',[tau(.46,40,(.27,.55,.42)),tau(.42,60,(.24,.58,.5))])
def tro():   # cành trơ lá
  c,N=tia(9,(.35,.6),62)
  for P,k in N[1:]:
    for t in(.3,.5,.7,.9): x,y,a=doc(P,t); Q,_=nhanh(c,x,y,a+R.choice([-1,1])*R.uniform(25,60),S*R.uniform(.08,.2),3); c.que(Q,2,1,(98,84,66))
  return c.im
them('tro',[tro()])
# hoa giấy : bẹ hoa ba cánh mỏng, xen lá ; giàn rủ xuống nên gốc ở trên cũng dùng được
def giay(m,day,ru):
  c,N=tia(7,(.4,.62),70,ru)
  for lop in range(3):
    for P,k in N:
      for i in range(12):
        t=min(.99,(i+R.random())/12); x,y,a=doc(P,t); x+=R.normal(0,16); y+=R.normal(0,16)
        if lop==0 or R.random()>day*(.55+.6*t): h=mau(.27,.6,.42 if lop else .3); c.la(x,y,R.uniform(0,360),S*.085,.62,h,.42,1.3)
        else:
          a0=R.uniform(0,120); f=R.uniform(.72,1.12)
          for j in range(3): h=mau(*m,.01,.05); c.la(x,y,a0+j*120+R.normal(0,10),S*.072,.92,tuple(int(min(255,v*f)) for v in h),.45,1.0)
          c.d.ellipse([x-3,y-3,x+3,y+3],fill=(238,230,190,255))
  return c.im
them('giay_do',[giay((.912,.70,.76),.85,0),giay((.93,.72,.74),.6,0)]); them('giay_cam',[giay((.055,.70,.90),.75,0)]); them('giay_trang',[giay((.12,.08,.93),.7,0)]); them('giay_la',[giay((.9,.7,.8),0,0)])
def day_leo(ln,m,k,tim=0):   # dây rủ từ trên xuống : gốc ở cạnh TRÊN
  c=Canh()
  for i in range(k):
    P,_=nhanh(c,S*(.12+.76*(i+R.random()*.6)/k),4,-90,S*R.uniform(.55,.95),8,0,9); c.que(P,3,1,(92,96,54)); n=int(17*.12/ln)
    for lop in range(2):
      for j in range(n): t=min(.99,(j+R.random())/n); x,y,a=doc(P,t); h=mau(*m); f=(.68 if lop==0 else 1)*R.uniform(.8,1.12); c.la(x,y,-90+R.normal(0,48),S*ln*(1.1-.35*t)*R.uniform(.8,1.1),.78,tuple(int(min(255,v*f)) for v in h),.32,1.2)
  return c.im
them('leo',[day_leo(.12,(.29,.6,.42),8),day_leo(.085,(.262,.6,.5),10)])
def dan():   # dây bám tường : phủ kín, mép lỗ chỗ
  c=Canh()
  for i in range(520): x=R.beta(1.4,1.4)*S; y=R.beta(1.3,1.3)*S; h=mau(.285+R.normal(0,.015),.6,.42); f=.6+.5*i/520; c.la(x,y,-90+R.normal(0,55),S*.085*R.uniform(.7,1.15),.85,tuple(int(min(255,v*f)) for v in h),.3,1.1)
  return c.im
them('dan',[dan()])
def co():
  c=Canh()
  for i in range(110): h=mau(.2+R.random()*.06,.55,.52); f=R.uniform(.65,1.1); c.la(S*(.5+R.normal(0,.16)),S-4,90+R.normal(0,28),S*R.uniform(.3,.9),.035,tuple(int(min(255,v*f)) for v in h),.3,1.6,R.normal(0,60),gan=0)
  return c.im
them('co',[co()]); them('la_dai',[(lambda c:([c.la(S/2+R.normal(0,18),S-6,90+R.normal(0,36),S*R.uniform(.5,.92),.13,tuple(int(v*(.65+.5*i/26)) for v in mau(.28,.6,.48)),.45,1.5,R.normal(0,45)) for i in range(26)],c.im)[1])(Canh())])
# vỏ cây : ô kín, nối ngang được (vẽ lặp hai mép)
def vo(nen,nut,n,cao,kieu):
  im=Image.new('RGB',(C*2,C*2),nen); d=ImageDraw.Draw(im); W=C*2
  for i in range(n):
    x,y=R.random()*W,R.random()*W; f=R.uniform(.7,1.28); m=tuple(int(min(255,v*f)) for v in nen); w=R.uniform(3,13); h=R.uniform(.4,1)*cao
    for e in(-W,0,W): d.ellipse([x+e,y,x+e+w,y+h],fill=m)
  if kieu=='nut':
    for i in range(170):
      x=R.random()*W; y=-20; 
      while y<W+20:
        y2=y+R.uniform(20,50); x2=x+R.normal(0,7)
        for e in(-W,0,W): d.line([(x+e,y),(x2+e,y2)],fill=nut,width=int(R.integers(2,5))) if R.random()<.55 else 0
        x,y=x2,y2
  if kieu=='vong':
    for i in range(26): y=i*W/26+R.normal(0,2); d.line([(0,y),(W,y+R.normal(0,2))],fill=nut,width=int(R.integers(2,5)))
  if kieu=='loang':
    for i in range(70):
      x,y,r=R.random()*W,R.random()*W,R.uniform(10,46); z=R.choice([.84,1.14]); m=tuple(int(v*z) for v in nen)
      for e in(-W,0,W): d.ellipse([x+e-r,y-r*1.3,x+e+r,y+r*1.3],fill=tuple(min(255,v) for v in m))
  if kieu=='voi':
    for i in range(300): x,y=R.random()*W,R.random()*W; d.line([(x,y),(x+R.normal(0,4),y+R.uniform(8,50))],fill=tuple(int(v*R.uniform(.72,.95)) for v in nen),width=2)
  return im.filter(ImageFilter.GaussianBlur(1.1)).convert('RGBA')
them('vo',[vo((112,98,84),(48,40,34),2400,46,'nut'),vo((146,136,120),(96,88,76),900,30,'loang'),vo((92,80,68),(38,32,28),2600,70,'nut'),vo((158,140,112),(118,102,80),900,24,'loang'),vo((206,203,192),(150,146,136),500,40,'voi'),vo((138,130,118),(94,86,76),800,16,'vong')],1)
# ---- TÁN (30/12/2026) : một chùm tán nhìn từ ngoài vào, nhiều cành nhỏ xoè quạt, lá đúng cỡ thật khi tấm rộng 1,3 - 1,6 m ; dùng cho dungTan trong cay_ve.js
def chumTan(ve,n,ru=0,dep=.62,rong=.47):   # ve(c,x,y,a,f) vẽ một lá hay một lá kép ; vẽ từ sau ra trước, sau tối trước sáng
  c=Canh(); L=[]; n=int(n*1.2)
  for i in range(n):
    t=R.uniform(0,2*math.pi); r=math.sqrt(R.random()); mep=1+.16*math.sin(t*3+1)+.12*math.sin(t*5+n)+.08*math.sin(t*9)
    x=S*(.5+rong*r*mep*math.cos(t)*.86); y=S*(.5-dep*.72*r*mep*math.sin(t)); L.append((x,y,r))
  g=(S/2,S-6)
  for x,y,r in L[::max(1,n//8)]: P=[g,((g[0]+x)/2+R.normal(0,12),(g[1]+y)/2+20),(x,y)]; c.que(P,5,2)
  for k,(x,y,r) in enumerate(L):
    u=k/len(L); a=math.degrees(math.atan2(S*.62-y,x-S/2))+R.normal(0,28)
    if ru: a+=((-90-a+180)%360-180)*R.uniform(ru*.5,ru)
    f=(.56+.52*u)*(1.08-.22*y/S); ve(c,min(S-30,max(30,x)),min(S-30,max(30,y)),a,f)
  return c.im
sg=lambda h,f:tuple(int(min(255,max(0,v*f))) for v in h)
def veKep(ln,w,doi,rn,m,non,ti=.18,ru=24):
  def ve(c,x,y,a,f):
    q=non if R.random()<ti else m; P,_=nhanh(c,x,y,a,S*rn*R.uniform(.8,1.15),5,R.choice([-1,1])*ru,4); c.que(P,2,1,sg(hsv(q[0],q[1]*.8,q[2]),f*.9))
    for i in range(doi):
      x1,y1,b=doc(P,min(.99,(i+1)/(doi+.4)))
      for k in(-1,1): c.la(x1,y1,b+k*R.uniform(45,66),S*ln*R.uniform(.8,1.1),w,sg(mau(*q),f*R.uniform(.86,1.12)),.42,1.4,gan=0)
    x1,y1,b=doc(P,.99); c.la(x1,y1,b,S*ln,w,sg(mau(*q),f),.42,1.4,gan=0)
  return ve
def veLa(ln,w,m,non,ti=.12,bung=.45,nhon=1.3,so=3,gia=0,xoe=38):
  def ve(c,x,y,a,f):
    for i in range(so): q=(.03,.72,.6) if gia and R.random()<gia else non if R.random()<ti else m; c.la(x,y,a+(i-(so-1)/2)*xoe+R.normal(0,9),S*ln*R.uniform(.78,1.12),w*R.uniform(.88,1.1),sg(mau(*q),f*R.uniform(.88,1.12)),bung,nhon,R.uniform(-18,18),gan=1)
  return ve
def veRang(m,non,ln=.16):
  def ve(c,x,y,a,f):
    q=non if R.random()<.25 else m; P,_=nhanh(c,x,y,a,S*ln*R.uniform(.9,1.4),5,R.choice([-1,1])*20,3)
    for i in range(9):
      x1,y1,b=doc(P,(i+.6)/9.6); l=S*.045*math.sin(math.pi*(i+1.4)/11)
      for k in(-1,1): b1=math.radians(b+k*58); c.d.line([(x1,y1),(x1+math.cos(b1)*l,y1-math.sin(b1)*l)],fill=(*sg(mau(*q),f*R.uniform(.85,1.12)),255),width=5)
  return ve
def xoay(n,ln,w,m,non,ti,gia=0,bung=.68,nhon=.8):   # hoa thị lá : bàng, hoa sữa
  def ve(c,x,y,a,f):
    a0=R.uniform(0,360)
    for i in range(n): b=a0+i*360/n+R.normal(0,8); e=.6+.4*abs(math.cos(math.radians(b))); q=(.03,.75,.62) if gia and R.random()<gia else non if R.random()<ti else m; c.la(x,y,b,S*ln*e*R.uniform(.85,1.1),w*(1.2-.2*e),sg(mau(*q),f*R.uniform(.85,1.13)),bung,nhon,R.uniform(-12,12))
  return ve
them('t_sau',[chumTan(veKep(.05,.4,5,.165,(.30,.68,.42),(.262,.68,.53)),100),chumTan(veKep(.047,.4,5,.165,(.29,.68,.47),(.25,.7,.57),.22),100)])
them('t_bang',[chumTan(xoay(8,.112,.46,(.285,.68,.46),(.255,.7,.56),.16,.008),46),chumTan(xoay(8,.108,.46,(.275,.7,.5),(.24,.7,.6),.22,.018),48)])
them('t_xa_cu',[chumTan(veKep(.056,.36,4,.17,(.31,.64,.39),(.28,.66,.48),.12),104),chumTan(veKep(.053,.36,4,.17,(.30,.66,.43),(.265,.68,.53),.2),104)])
them('t_phuong',[chumTan(veRang((.285,.64,.52),(.255,.66,.62)),125,dep=.5),chumTan(veRang((.27,.66,.56),(.24,.66,.66)),115,dep=.46)])
them('t_xoai',[chumTan(veLa(.125,.21,(.30,.66,.39),(.265,.66,.5),.14,.42,1.6,4,xoe=32),92,.6)])
them('t_nhan',[chumTan(veKep(.066,.33,4,.16,(.285,.64,.44),(.245,.66,.57),.18),88)])
them('t_bang_lang',[chumTan(veLa(.08,.48,(.285,.62,.44),(.25,.64,.55),.15,.45,1.1,3,gia=.008),135)])
them('t_hoa_sua',[chumTan(xoay(7,.09,.3,(.31,.64,.4),(.285,.64,.5),.2,0,.6,1.1),62)])
them('t_sao_den',[chumTan(veLa(.06,.44,(.295,.6,.4),(.26,.62,.5),.15,.38,1.6,3),170,.3)])
them('t_long_nao',[chumTan(veLa(.055,.5,(.272,.64,.49),(.235,.68,.6),.22,.45,1.3,3),180)])
them('t_da_si',[chumTan(veLa(.07,.5,(.305,.62,.4),(.28,.62,.48),.15,.45,1.2,3),145)])
print(dem,O_)
A=np.asarray(TO).copy(); a=A[...,3]>30; ds=cKDTree(np.argwhere(a)); q=np.argwhere(~a); _,j=ds.query(q,workers=-1); p=np.argwhere(a)[j]; A[q[:,0],q[:,1],:3]=A[p[:,0],p[:,1],:3]
Image.fromarray(A).save(O+'/cay_la2.webp',quality=80,exact=True); json.dump(O_,open(O+'/cay_la2.json','w'),separators=(',',':'))
b=Image.new('RGBA',TO.size,(205,205,215,255)); b.alpha_composite(TO); b.convert('RGB').save('/tmp/atlas2.jpg',quality=88)
import subprocess,os; subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/la_bang.py',O],check=True)   # lá bàng vẽ riêng (cay_bang.js)

subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/la_sau.py',O],check=True)   # lá sấu (cay_sau.js)
subprocess.run([sys.executable,os.path.dirname(os.path.abspath(__file__))+'/la_loai.py',O],check=True)   # phượng, bằng lăng, nhãn, xoài, hoa giấy (cay_cum.js)
