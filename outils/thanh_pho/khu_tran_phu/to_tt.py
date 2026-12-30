"""to_tt.py : tự vẽ v37/cong_trinh/anh/to_tt.webp, tờ 2048 x 1024 cho trung tâm thương mại T&T (trạng thái 11/2026 : kính vàng, lam đứng, lô gia tháp, tôn rào, cổng). Vẽ bằng mã, không dùng ảnh chụp."""
import math,random,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=random.Random(5);S=Image.new('RGB',(2048,1024),'#a89050');N='#5c2a1c'
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',s)
def giua(d,x,y,t,f,c):d.text((x-d.textlength(t,font=f)/2,y),t,font=f,fill=c)
def tr(a,b,k):return tuple(round(p+(q-p)*k) for p,q in zip(a,b))
def vang(w,h,nc,nh):   # vách kính vàng : mỗi ô một sắc, bóng nhà cửa mờ phía dưới
  I=Image.new('RGB',(w,h));d=ImageDraw.Draw(I)
  for i in range(nc):
    for j in range(nh):
      k=j/(nh-1);c=tr((206,172,92),(150,116,50),k);c=tr(c,(236,208,132),R.uniform(0,.24));x0,x1,y0,y1=w*i/nc,w*(i+1)/nc,h*j/nh,h*(j+1)/nh;d.rectangle((x0,y0,x1,y1),fill=c)
  G=I.copy();g=ImageDraw.Draw(G);x=0
  while x<w:b=R.uniform(26,70);t=h*R.uniform(.55,.8);g.rectangle((x,t,x+b,h),fill=tr((120,92,40),(168,132,66),R.random()));x+=b*R.uniform(.7,1.3)
  I=Image.blend(I,G.filter(ImageFilter.GaussianBlur(3)),.5);d=ImageDraw.Draw(I)
  for i in range(nc+1):d.line([(w*i/nc,0),(w*i/nc,h)],fill=(116,92,44),width=2)
  for j in range(nh+1):d.line([(0,h*j/nh),(w,h*j/nh)],fill=(116,92,44),width=2)
  return I
S.paste(vang(1024,340,22,8),(0,0))                      # A 0..1024, 28 m x 13,8 m
I=Image.new('RGB',(160,340),(96,76,40));d=ImageDraw.Draw(I)   # B lam đứng 1028..1188
for x in range(4,160,20):d.rectangle((x,0,x+9,340),fill=(226,206,160));d.rectangle((x+9,0,x+11,340),fill=(150,120,66))
S.paste(I,(1028,0))
I=Image.new('RGB',(460,340),'#e8e8e6');d=ImageDraw.Draw(I);d.rectangle((0,0,460,50),fill='#eceeee');d.rectangle((0,50,460,170),fill='#3a3e44')   # C cổng 1192..1652
for x in range(4,460,15):d.rectangle((x,50,x+6,170),fill='#eceae6')
d.rectangle((0,170,460,178),fill='#d06038');d.rectangle((0,262,460,340),fill='#2c4a8c');d.rectangle((0,254,460,263),fill='#d06038')
for x in range(0,460,23):d.line([(x,178),(x,340)],fill='#9aa2b0',width=1)
S.paste(I,(1192,0))
I=Image.new('RGB',(388,170),'#dff0f6');d=ImageDraw.Draw(I);d.polygon([(40,72),(66,20),(92,72)],fill='#2a9ab8');d.text((104,12),'DELTA',font=F(66),fill='#1c86ac');d.rectangle((0,86,388,122),fill='#2a8cb0');giua(d,194,91,'DELTA GROUP',F(25),'#fff');d.rectangle((14,132,190,162),fill='#58a8c4');d.rectangle((206,132,374,162),fill='#2c5a94');giua(d,290,136,'GATE 1',F(22),'#fff');S.paste(I,(1656,0))   # D
I=Image.new('RGB',(388,166),'#f6f6f8');d=ImageDraw.Draw(I);giua(d,194,10,'TỔNG THẦU',F(26),'#223a7c');giua(d,194,42,'THI CÔNG CƠ ĐIỆN',F(26),'#223a7c');d.text((24,88),'VINADIC',font=F(58),fill='#24408c');d.rectangle((282,92,370,142),fill='#c8202c');giua(d,326,98,'M&E',F(34),'#fff');S.paste(I,(1656,174))   # E
def dai(y,ve):I=Image.new('RGB',(1024,110));ve(ImageDraw.Draw(I),I);S.paste(I,(0,y))
def logia(d,I,xanh=0):    # F : tám gian lô gia 4 m, cửa trượt lùi sâu
  d.rectangle((0,0,1024,110),fill='#8a8a84')
  for i in range(8):
    x=i*128;d.rectangle((x+8,0,x+120,110),fill='#4c4e4c');d.rectangle((x+8,0,x+120,16),fill='#34363a');d.rectangle((x+18,18,x+92,104),fill=['#5a5846','#46505a','#645c40','#3e4850'][(i*3+xanh)%4]);d.line([(x+55,18),(x+55,104)],fill='#c0b078',width=3);d.rectangle((x+18,18,x+92,104),outline='#b8a870',width=2);d.rectangle((x+96,0,x+120,110),fill='#b4b0a6')
    d.line([(x+8,62),(x+120,62)],fill='#d8d8d4',width=3)
    for q in range(x+12,x+120,9):d.line([(q,62),(q,110)],fill='#a8a8a4',width=1)
    d.rectangle((x-8,0,x+8,110),fill='#ecece8')
  d.rectangle((1016,0,1024,110),fill='#ecece8')
dai(344,logia)
def dau(d,I):    # G : mặt đầu hồi 17 m : tấm ốp kem khía đứng, cửa sổ kính vàng
  d.rectangle((0,0,1024,110),fill='#e2ddd0')
  for x in range(0,1024,22):d.line([(x,0),(x,110)],fill='#c4beae',width=2)
  for a,b in((40,170),(230,480)):
    d.rectangle((a,4,b,106),fill='#c8a552');n=max(1,(b-a)//62)
    for i in range(n+1):d.line([(a+(b-a)*i/n,4),(a+(b-a)*i/n,106)],fill='#7c6834',width=4)
    d.line([(a,40),(b,40)],fill='#7c6834',width=4)
dai(458,dau)
def xanh(d,I):   # H : dãy cửa sổ kính xanh giữa trụ trắng
  d.rectangle((0,0,1024,110),fill='#e8e8e4')
  for i in range(16):x=i*64;d.rectangle((x+8,8,x+58,104),fill=['#3f7c9c','#4c8cac','#356c8c'][i%3]);d.line([(x+33,8),(x+33,104)],fill='#1c3444',width=3);d.rectangle((x+8,8,x+58,104),outline='#1c3444',width=3)
dai(572,xanh)
def lui(d,I):    # I : tầng lùi tối, kính vàng nửa dưới
  d.rectangle((0,0,1024,110),fill='#2c2a26')
  for i in range(12):x=i*85;d.rectangle((x+6,46,x+78,110),fill=['#b08c40','#8c7038','#c49c48','#4c4430'][i*5%4]);d.rectangle((x+6,46,x+78,110),outline='#1c1a16',width=3)
dai(686,lui)
def ton(d,I):    # J : tôn rào xám trắng
  d.rectangle((0,0,1024,110),fill='#c4ccd2')
  for x in range(0,1024,8):d.line([(x,0),(x,110)],fill='#aab4bc' if x//8%2 else '#dae0e4',width=3)
  for x in range(0,1024,128):d.line([(x,0),(x,110)],fill='#8c969e',width=3)
  for i in range(60):x=R.uniform(0,1024);d.line([(x,R.uniform(50,90)),(x,110)],fill='#a49c90',width=3)
dai(800,ton)
S.save(sys.argv[1],quality=88,method=6)
