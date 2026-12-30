"""to_tt.py : tự vẽ v37/cong_trinh/anh/to_tt.webp, tờ 2048 x 1024 cho công trường T&T (bạt quảng cáo trên hàng rào, lưới xanh bọc tháp, tôn cổng). Không dùng ảnh Street View, chỉ vẽ lại bố cục và lời trên bạt."""
import math,random,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=random.Random(5);S=Image.new('RGB',(2048,1024),'#c8b040')
F=lambda n,s:ImageFont.truetype(dict(b='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',s='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')[n],s)
NAU='#5c2a1c'
def doc(w,h,a,b):
  I=Image.new('RGB',(1,h));A=Image.new('RGB',(1,1),a).getpixel((0,0));B=Image.new('RGB',(1,1),b).getpixel((0,0))
  for y in range(h):I.putpixel((0,y),tuple(round(p+(q-p)*y/h) for p,q in zip(A,B)))
  return I.resize((w,h))
def hoa(d,x,y,k):
  for i in range(9):
    a=math.radians(-160+i*18+R.uniform(-5,5));l=k*R.uniform(.6,1)
    P=[(x,y)]+[(x+math.cos(a+s*.22*math.sin(math.pi*t))*l*t,y+math.sin(a+s*.22*math.sin(math.pi*t))*l*t) for s,T in((1,(.2,.4,.6,.8,1)),(-1,(.8,.6,.4,.2))) for t in T]
    d.polygon(P,fill=['#ee8a3c','#f2a654','#e8703a','#f6c06a'][i%4])
def giua(d,x,y,t,f,c):
  w=d.textlength(t,font=f);d.text((x-w/2,y),t,font=f,fill=c)
def logo(d,x,y,k,c=NAU):
  d.ellipse((x,y,x+k,y+k),fill=c);d.ellipse((x+k*.16,y+k*.16,x+k*.84,y+k*.84),outline='#e8c050',width=max(1,int(k*.08)));d.text((x+k*1.15,y+k*.08),'T&T GROUP',font=F('s',int(k*.78)),fill=c)
def vang(w,h,L):
  I=doc(w,h,'#d9c55a','#e9d06a');d=ImageDraw.Draw(I);d.polygon([(w*.3,0),(w*.62,0),(w*.35,h),(0,h)],fill='#e2ce66');logo(d,w*.06,h*.06,h*.09)
  for i in(0,1,2):d.ellipse((w*(.62+i*.12),h*.075,w*(.62+i*.12)+h*.05,h*.125),fill=NAU)
  for t,s,y in L:
    f=F('b',int(s*h))
    while d.textlength(t,font=f)>w*.9:f=F('b',f.size-2)
    giua(d,w/2,y*h,t,f,NAU)
  hoa(d,w*.03,h,h*.42);hoa(d,w*.97,h*1.02,h*.4);return I
def thap(d,x,y,w,h,tr='#e8ecee',k='#6d93ab'):
  d.rectangle((x,y,x+w,y+h),fill=tr);n=int(h/9)
  for i in range(n):d.rectangle((x+2,y+3+i*9,x+w-2,y+7+i*9),fill=k)
def phoi(w,h,kieu):
  if kieu==0:   # phối cảnh trên trời xanh
    I=doc(w,h,'#6fa8dc','#d8e8f0');d=ImageDraw.Draw(I);d.rectangle((0,h*.8,w,h),fill='#4e7890')
    for i in range(40):x=R.uniform(0,w);r=R.uniform(6,14);d.ellipse((x-r,h*.78-r,x+r,h*.78+r),fill=R.choice(['#4a7a3a','#3c6a34','#5c8a44']))
    thap(d,w*.3,h*.2,w*.13,h*.45);thap(d,w*.45,h*.28,w*.24,h*.36);d.polygon([(w*.22,h*.6),(w*.62,h*.55),(w*.62,h*.8),(w*.22,h*.78)],fill='#f0ece4');d.polygon([(w*.62,h*.55),(w*.84,h*.62),(w*.84,h*.78),(w*.62,h*.8)],fill='#d0ccc6')
    for i,c in enumerate(['#d84040','#e8b030','#3060a8','#e8e030','#c03878']):d.rectangle((w*(.25+i*.075),h*.63,w*(.31+i*.075),h*.74),fill=c)
  elif kieu==1:   # nhìn từ trên cao
    I=Image.new('RGB',(w,h),'#5c7c44');d=ImageDraw.Draw(I);d.polygon([(0,0),(w*.4,0),(w*.15,h),(0,h)],fill='#2c5a74')
    for i in range(700):x,y=R.uniform(w*.2,w),R.uniform(0,h);r=R.uniform(3,8);d.ellipse((x-r,y-r,x+r,y+r),fill=R.choice(['#3e6a34','#4c7a3c','#6a8a4c']))
    d.line([(w*.2,h),(w*.5,0)],fill='#4a4c50',width=16);d.line([(w*.25,h*.85),(w,h*.6)],fill='#54565a',width=13)
    d.polygon([(w*.42,h*.42),(w*.8,h*.34),(w*.86,h*.62),(w*.45,h*.74)],fill='#f0eee8');thap(d,w*.44,h*.14,w*.14,h*.42);thap(d,w*.58,h*.12,w*.24,h*.3);d.rectangle((w*.6,h*.5,w*.74,h*.55),fill='#38a8d0')
  elif kieu==2:   # khu đô thị nhìn từ trên
    I=Image.new('RGB',(w,h),'#7c9468');d=ImageDraw.Draw(I)
    for y in range(0,h,26):
      for x in range(0,w,16):
        if R.random()<.86:d.rectangle((x+1,y+3,x+13,y+20),fill=R.choice(['#d8d4cc','#c4a898','#e4e0d8','#b8b4ac','#a86a54']))
    d.line([(0,h*.75),(w*.4,h*.62),(w*.7,h*.8),(w,h*.6)],fill='#2f8088',width=44)
  else:   # phố đi bộ ban ngày, ban đêm
    I=Image.new('RGB',(w,h));I.paste(doc(w,h//2,'#b8d4e8','#dce8e4'),(0,0));I.paste(doc(w,h-h//2,'#20304c','#5c4a48'),(0,h//2));d=ImageDraw.Draw(I)
    for g in(0,1):
      y0=h*.36+g*h*.5;d.rectangle((0,y0,w,h*(.5+g*.5)),fill=['#b8b0a0','#6a5c54'][g])
      for i in range(34):x=R.uniform(0,w);r=R.uniform(7,20);d.ellipse((x-r,y0-r*1.4,x+r,y0),fill=[['#4c7a3c','#6a9450'],['#c87a34','#2c4430']][g][i%2])
      for i in range(60):x=R.uniform(0,w);y=y0+R.uniform(2,h*.1);d.rectangle((x,y,x+3,y+11),fill=R.choice(['#d04840','#e8e4dc','#3a5a88','#e0b040','#2c2c30']))
  return I.filter(ImageFilter.GaussianBlur(.7))
O=[]  # x 0 -> 2048 : hàng trên cao 340
def dat(I,x,y):S.paste(I,(x,y));O.append((x,x+I.width,y,y+I.height))
# 0 chủ đầu tư
I=doc(300,340,'#d8a860','#c89850');d=ImageDraw.Draw(I);d.rectangle((0,0,300,34),fill='#6a1c24');giua(d,150,5,'CHỦ ĐẦU TƯ',F('s',21),'#e8d0a0');logo(d,12,58,48);giua(d,150,120,'ĐA LĨNH VỰC - MỘT NIỀM TIN',F('s',17),NAU);I.paste(phoi(300,190,0),(0,150));dat(I,0,0)
dat(vang(400,340,[('TUYẾN PHỐ ĐI BỘ - CHỢ ĐÊM',.085,.4),('BẠCH ĐẰNG',.13,.52)]),304,0)
dat(phoi(300,340,1),708,0)
dat(vang(400,340,[('TINH HOA HỘI TỤ',.1,.38),('BỪNG SÁNG THÀNH ĐÔNG',.11,.52)]),1012,0)
dat(phoi(300,340,3),1416,0)
dat(phoi(324,340,2),1720,0)
dat(vang(400,340,[('KIẾN TẠO',.09,.38),('GIÁ TRỊ TRƯỜNG TỒN',.13,.5)]),0,344)
# 7 cổng : song trắng, tôn trắng, sọc cam, tôn xanh
I=Image.new('RGB',(460,340),'#e8e8e6');d=ImageDraw.Draw(I);d.rectangle((0,0,460,58),fill='#e08a34');logo(d,14,12,32);d.text((205,18),'TRUNG TÂM THƯƠNG MẠI - DỊCH VỤ',font=F('s',14),fill=NAU);d.rectangle((0,58,460,168),fill='#30343a')
for x in range(4,460,15):d.rectangle((x,58,x+6,168),fill='#eceae6')
d.rectangle((60,112,400,124),fill='#2c4fa0');d.rectangle((0,168,460,176),fill='#e0602c');d.rectangle((0,232,460,340),fill='#26408c');d.rectangle((0,224,460,233),fill='#e0602c')
for x in range(0,460,23):d.line([(x,176),(x,340)],fill='#8a92a8',width=1)
dat(I,404,344)
I=Image.new('RGB',(200,340),'#e4eef4');d=ImageDraw.Draw(I);giua(d,100,30,'GENERAL CONTRACTOR',F('s',15),'#2a4a80');giua(d,100,54,'DELTA',F('s',56),'#1f5aa8');d.rectangle((0,118,200,190),fill='#1f4f98');giua(d,100,126,'GROUP',F('s',24),'#fff');giua(d,100,158,'GATE 2',F('s',24),'#fff');d.rectangle((0,190,200,340),fill='#e8eaea');d.rectangle((0,250,200,340),fill='#26408c');dat(I,868,344)
# 9 lưới xanh phủ giàn giáo : 512 x 336, 4 tầng một ô ; 10 giàn giáo lộ
def luoi(w,h,nen,day,dam):
  I=Image.new('RGB',(w,h),nen);d=ImageDraw.Draw(I,'RGBA')
  for k in range(4):
    y=int(h*k/4);d.rectangle((0,y+h/4*.80,w,y+h/4*.98),fill=(150,160,176,58));d.rectangle((0,y+h/4*.16,w,y+h/4*.7),fill=(6,14,40,70 if dam else 110))
    for j in range(1,6):d.line([(0,y+h/4*j/6),(w,y+h/4*j/6+2)],fill=(*day,60),width=1)
  for x in range(0,w,32):d.line([(x,0),(x,h)],fill=(*day,110),width=2);d.line([(x,0),(x+32,h//4)],fill=(*day,38),width=1);d.line([(x+32,h//2),(x,h)],fill=(*day,38),width=1)
  for i in range(26):x=R.uniform(0,w);b=R.uniform(6,34);d.rectangle((x,0,x+b,h),fill=R.choice([(120,160,240,22),(10,20,70,30)]))
  for x in(0,w//2):d.rectangle((x,0,x+3,h),fill=(16,26,70,150))
  return I
dat(luoi(512,336,'#2f55a8',(196,210,236),1),1072,344)
dat(luoi(456,336,'#54627c',(206,214,226),0),1588,344)
S.save(sys.argv[1],quality=86,method=6);print(O)
