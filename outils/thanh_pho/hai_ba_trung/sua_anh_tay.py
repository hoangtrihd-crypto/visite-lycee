"""Sửa ảnh ChatGPT của Hai Bà Trưng phía tây (sau « chatgpt.py nhap », trước chatgpt.py) : bỏ mã nhà bị vẽ thành biển số, bỏ phần của nhà bên cạnh, ghép lại tầng vẽ thiếu.
python3 hai_ba_trung/sua_anh_tay.py    chạy một lần sau mỗi lần nhập lại các ảnh này"""
import os
from PIL import Image,ImageDraw,ImageFont
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tu_lieu_cg','A'); F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
mo=lambda m:Image.open(f'{K}{m}_tuong.webp').convert('RGBA'); luu=lambda I,m:I.save(f'{K}{m}_tuong.webp',quality=92,method=6,exact=True)
lat=lambda I:I.transpose(Image.FLIP_LEFT_RIGHT)
def va(I,o,n): I.paste(I.crop(n).resize((o[2]-o[0],o[3]-o[1]),Image.LANCZOS),o[:2])   # che ô o bằng mảnh tường n
XANH=(28,58,112,255)
def to(m,*o):   # biển số : để trống, trò chơi tự gắn số nhà
  I=mo(m); d=ImageDraw.Draw(I)
  for r in o: d.rectangle(r,fill=XANH)
  luu(I,m)
to('HT64',(26,1440,66,1466)); to('HT66',(23,1256,56,1280)); to('HT63',(404,1035,436,1058)); to('HT71',(373,1254,427,1282))
# HT50 : nửa phải là nhà HT49, thay bằng tường cũ lật ngược
I=mo('HT50'); T=I.crop((4,0,512,I.height)); P=T.copy(); va(P,(312,1075,508,1230),(312,1232,508,1350)); va(P,(70,1370,245,1515),(250,1370,425,1515)); J=Image.new('RGBA',(1016,I.height)); J.paste(T,(0,0)); J.paste(lat(P),(508,0)); luu(J,'HT50')
# HT53 : cửa cuốn bên phải là của nhà HT52
I=mo('HT53'); t=I.crop((418,1012,566,1572)); 
for i,x in enumerate(range(566,982,148)): I.paste((lat(t) if i%2==0 else t).crop((0,0,min(148,982-x),560)),(x,1012))
va(I,(0,1012,418,1572),(566,1012,984-2,1572)); D=mo('HT54').crop((86,716,330,1094)); I.paste(D.resize((236,470),Image.LANCZOS),(105,1100)); luu(I,'HT53')   # cổng sân dựng 3D phía trước, sau cổng là cửa nhà
# HT56 : khung cửa bị thủng nền, bỏ biển mã
I=mo('HT56'); d=ImageDraw.Draw(I); d.rectangle((284,1262,592,1760),fill=(17,17,18,255)); d.rectangle((120,1258,188,1308),fill=XANH); luu(I,'HT56')
I=mo('HT58'); J=Image.new('RGBA',I.size,(74,96,118,255)); J.paste(I,(0,0),I); I.paste(J.crop((14,160,666,1310)),(14,160)); ImageDraw.Draw(I).rectangle((14,1490,64,1542),fill=(196,190,182,255)); luu(I,'HT58')
# HT60 : nhà rộng hai gian, ảnh chỉ vẽ một gian ; gian phải không có biển
I=mo('HT60'); va(I,(6,1405,62,1470),(6,1475,62,1540)); w=I.width; P=I.copy(); s=I.crop((8,962,72,1232))
for i,x in enumerate(range(0,w,64)): P.paste((s if i%2 else lat(s)).crop((0,0,min(64,w-x),270)),(x,962))
J=Image.new('RGBA',(2*w,I.height)); J.paste(I,(0,0)); J.paste(P,(w,0)); luu(J,'HT60')
# HT67 : biển có số điện thoại, tên riêng
I=mo('HT67'); d=ImageDraw.Draw(I); d.rectangle((412,42,1092,250),fill=(52,120,160,255)); d.text((752,112),'IN ẤN - BAO BÌ',font=F(66),fill=(236,238,232,255),anchor='mm'); d.text((752,196),'thùng carton, hộp giấy, in offset',font=F(30),fill=(236,238,232,255),anchor='mm'); d.rectangle((352,232,406,262),fill=XANH); luu(I,'HT67')
# số 1 : ChatGPT vẽ hai tấm bạt thành tường ; hai tầng trên lấy của nhà 1B liền kề, cùng kiểu
I=mo('1'); B=mo('1B').crop((0,80,757,1135)); B=B.resize((I.width,round(B.height*I.width/757)),Image.LANCZOS); y=1150-B.height; J=I.copy(); J.paste(Image.new('RGBA',(I.width,1150)),(0,0)); J.paste(I.crop((0,0,I.width,60)),(0,y-60)); J.paste(B,(0,y)); luu(J,'1'); print('số 1 : hàng',y-60,y,y+round(520*I.width/757),1150)
# HT71 : tầng 3 khuất sau ban công, vẽ bằng tường vàng của nhà và cửa sổ nhà 1B
I=mo('HT71'); w=I.width; J=Image.new('RGBA',(w,2575)); J.paste(I,(0,0)); J.paste(I.crop((0,760,w,1220)).resize((w,600),Image.LANCZOS),(0,1975)); J.paste(mo('1B').crop((85,232,680,596)),(86,2120)); luu(J,'HT71')
# 77B : bỏ địa chỉ sai và chữ thừa
I=mo('77B'); va(I,(130,1015,330,1068),(330,1015,530,1068)); d0=ImageDraw.Draw(I); d0.rectangle((60,1228,600,1260),fill=I.getpixel((640,1245))); d=ImageDraw.Draw(I); d.text((235,1046),'NHÀ MAY',font=F(38),fill=(34,31,28,255),anchor='mm')
for o,q in (((10,1296,82,1530),('NHẬN','MAY','ĐO','ÁO')),((686,1384,762,1530),('SỬA','QUẦN','ÁO'))):
  d.rectangle(o,fill=(232,214,204,255))
  for i,c in enumerate(q): d.text(((o[0]+o[2])/2,o[1]+34+i*(44 if len(q)<4 else 54)),c,font=F(22),fill=(176,52,58,255),anchor='mm')
luu(I,'77B')
