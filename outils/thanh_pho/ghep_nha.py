import sys,os,glob
from PIL import Image,ImageDraw,ImageFont,ImageOps
K='/home/user/visite-lycee/outils/thanh_pho/tu_lieu_cg/'; U='/mnt/user-data/uploads/anh_chatgpt/'; A='/mnt/project-files/Map-ecole/releve/day_mat_tien/anh_gpt_30_31_12/'
R=200; OUT='/tmp/tk/moi/'; os.makedirs(OUT,exist_ok=True)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def src(s):
  if s[0]=='=': return Image.open(glob.glob((U if 'phang' in s else A)+s[1:])[0]).convert('RGBA')
  return Image.open(K+s+'_tuong.webp').convert('RGBA')
class Nha:
  def __init__(o,ma,ten,rong,cao,mau,dinh=0,z=()):
    o.ma,o.ten,o.w,o.cao,o.mau,o.dinh=ma,ten,rong,cao,mau,dinh; o.H=sum(cao)+dinh; o.I=Image.new('RGBA',(round(rong*R),round(o.H*R)),mau); o.noi=[]
  def y(o,z): return round((o.H-z)*R)
  def d(o,s,b,x0,x1,z0,z1,lat=0):   # dán mảnh b (phần trăm x0,x1,y0,y1 của ảnh s) vào x0..x1 (phần trăm bề ngang), z0..z1 (m)
    I=src(s); w,h=I.size; J=I.crop((round(b[0]*w/100),round(b[2]*h/100),round(b[1]*w/100),round(b[3]*h/100)))
    if lat: J=ImageOps.mirror(J)
    X0,X1=round(x0/100*o.I.width),round(x1/100*o.I.width); J=J.resize((X1-X0,o.y(z0)-o.y(z1)),Image.LANCZOS)
    o.I.alpha_composite(J,(X0,o.y(z1))); return o
  def trong(o,x0,x1,z0,z1): o.I.paste((0,0,0,0),(round(x0/100*o.I.width),o.y(z1),round(x1/100*o.I.width),o.y(z0))); return o
  def to(o,x0,x1,z0,z1,m): ImageDraw.Draw(o.I).rectangle((round(x0/100*o.I.width),o.y(z1),round(x1/100*o.I.width)-1,o.y(z0)-1),fill=m); return o
  def chu(o,x0,x1,z0,z1,nen,mau,t,font=F):   # biển phẳng, chữ co cho vừa
    o.to(x0,x1,z0,z1,nen); X0,X1,Y0,Y1=x0/100*o.I.width,x1/100*o.I.width,o.y(z1),o.y(z0); D=t.split('|'); h=(Y1-Y0)/(len(D)+.5); g=ImageDraw.Draw(o.I)
    for i,l in enumerate(D):
      n=int(h*.8)
      while n>8 and g.textlength(l,font=ImageFont.truetype(font,n))>(X1-X0)*.9: n-=1
      g.text(((X0+X1)/2,Y0+h*(i+.75)),l,fill=mau,font=ImageFont.truetype(font,n),anchor='mm')
    return o
  def luu(o): o.I.save(OUT+o.ma+'_tuong.webp',quality=92); return o
N=[]
def n(*a,**k): o=Nha(*a,**k); N.append(o); return o
TRE='=tuy_hoa/E24.webp'; W34='=tuy_hoa/W34.webp'; AP='=thong_nhat/thong_nhat_AP_mat_tien_phang.png'; XA='=thong_nhat/thong_nhat_XANH_mat_tien_phang.png'
# --- bốn nhà dùng được ảnh GPT
o=n('TOE24','Minh Hồng, vật liệu quảng cáo',3.5,[3.9,3.3],'#e8d9c4',.5); o.d(TRE,(11.3,88.6,46.8,97.2),0,100,0,3.9).d(TRE,(11.3,88.6,10.2,46.8),0,100,3.9,7.2).d(TRE,(11.3,88.6,2.9,10.2),0,100,7.2,7.7)
g=o.y(3.9)+(3.9)*R*(1-0); o.d(TRE,(40,62,57.9,59.6),3,97,2.9,3.02)
o=n('TOW34','Nhà vàng cũ mái ngói, cửa cuốn, cửa nâu',2.6,[3.4,3.1],'#e8c888',.3); o.d(W34,(17.6,82.4,46.9,97.7),0,100,0,3.4).d(W34,(17.6,82.4,4.8,46.9),0,100,3.4,6.5).d(W34,(17.6,82.4,2.4,4.8),0,100,6.5,6.8); o.d(W34,(65,75.5,82,87),73.5,90,1.6,2.0)
o.d(W34,(23,59,75,79),9,64,2.05,2.55); o.d(W34,(23,59,84,87),9,64,.3,.6)
o=n('YTAP','A&P thiết bị điện, quà tặng',4.6,[3.8,2.2],'#c83c44',.5); o.d(AP,(28.2,72.4,65,93.4),0,100,0,3.8).d(AP,(27.6,72.6,47.6,64.9),0,100,3.8,6).d('HW17',(0,100,2,20),0,100,6,6.5)
o=n('YTAR','Thiết bị vệ sinh, nhà hồng viền trắng',5.0,[4.2,3.9,3.3],'#e8b8a8',2.4); o.d('AHT55',(16,82,41,99.5),0,100,0,3.3,1).chu(0,100,3.3,4.2,'#c9b99a','#f6f2e8','THIẾT BỊ VỆ SINH|SEN VÒI · BỒN CẦU · GẠCH MEN').d(AP,(28.2,72.4,34.5,47.4),0,100,4.2,8.1).d(AP,(28.2,72.4,19,31),0,100,8.1,11.4).d(AP,(28.2,72.4,1.4,14.8),0,100,11.4,13.8)
o=n('YTXANH','Nhà hẹp xanh lơ, ghế nhựa',2.0,[4,3.2,3.3,3.3,3.1],'#4a90b8',.6); o.d(XA,(30,70,76.5,94.4),0,100,0,2.9).chu(0,100,2.9,4,'#c0282c','#f6f2e8','GHẾ NHỰA|TRE · GỖ · INOX')
for i,(a,b) in enumerate([(50.5,62.3),(38,50.5),(26.5,38),(10,26.5)]): z=[4,7.2,10.5,13.8,16.9]; o.d(XA,(28,72,a,b),0,100,z[i],z[i+1])
o.d(XA,(28,72,8.3,10),0,100,16.9,17.5)
# --- ghép từ mảnh
o=n('NBE06','Nhà kho một tầng, cửa cuốn, diềm tôn xanh',5.1,[3.5],'#cfc9b8',.7); o.d('A38',(18,78,49,97),3,97,0,3.1).d('A44',(12,88,27,43),0,100,3.1,3.5).d('HW17',(0,100,4.5,20),0,100,3.5,4.2)
o=n('MBW18','Quán gà ta, nhà trắng cửa kính',3.9,[4.0,3.5,3.4],'#e4e6e4',.4); o.d('AHT55',(18,80,41,99.5),0,100,0,2.9).chu(0,100,2.9,3.35,'#1f7a4a','#f2f0ea','GÀ TA · GÀ ĐỒI · NGAN · VỊT').to(0,100,3.35,4,'#dfe1df').d('AHD16',(4,96,43.5,67),0,100,4,7.5).d('AHD16',(4,96,15,43.5),0,100,7.5,10.9).d('AHD16',(4,96,43,44.5),0,100,10.9,11.3)
o=n('TOW14','Tuấn Hùng, cửa cuốn nâu, nhà hẹp xám',2.4,[4.0,3.3],'#8f9098',.5); o.d('HW10',(2,98,73.5,99),0,100,0,2.9).chu(0,100,2.9,4,'#17161a','#e0c070','TUẤN HÙNG|COMPLE · SƠ MI').d('K55',(12,88,36,63),0,100,4,7.3).d('K55',(12,88,1,5),0,100,7.3,7.8)
o=n('TOW25','Nhà sinh hoạt khu dân cư, cửa gỗ xếp',3.0,[3.9],'#e6d9ba',.7); o.d('AE30',(0,100,1,22),0,100,2.7,4.6).to(0,7,0,2.8,'#e0d2b2').to(93,100,0,2.8,'#e0d2b2').d('P9',(18,81,67.5,97),7,50,0,2.7).d('P9',(18,81,67.5,97),50,93,0,2.7,1).chu(4,96,2.95,3.75,'#b8232a','#f0d060','NHÀ SINH HOẠT CỘNG ĐỒNG|KHU DÂN CƯ')
o=n('TOW28','Tiệm nhỏ ốp nâu, tầng trên cửa gỗ',2.2,[3.7,3.4],'#dcb8a4',.4); o.d('Q35D',(5,95,61.5,97),0,100,0,2.8).d('LW09',(0,100,31,34),0,100,2.8,3.7).chu(8,92,2.95,3.5,'#2c2320','#e8d8c0','THỜI TRANG NỮ').d('Q54',(8,96,12,34.5),0,100,3.7,7.1).d('Q54',(8,96,3,8),0,100,7.1,7.5)
o=n('QBVG','Nhà góc kem ba tầng, cửa cuốn',4.0,[4.2,4.1,4.0],'#ece0c0',.4); o.d('AE30',(0,100,0,99.5),0,100,0,4.2)
o.d('Q54',(2,98,37,62.5),0,100,4.2,8.3,1).d('Q54',(2,98,11,36.5),0,100,8.3,12.3,1).d('Q54',(2,98,2,8),0,100,12.3,12.7)
o=n('QBTR','Photocopy, nhà trắng hẹp',3.6,[4.2,4.1,3.6],'#ecebe6',.4); o.d('A44',(2,98,43,97.5),0,100,0,2.9).chu(0,100,2.9,4.2,'#f2f0ea','#1f5fa8','ĐOÀN TÚ|PHOTOCOPY · IN ẤN').d('LW23',(5,95,2,40),0,100,4.2,7.9) if 0 else o.d('A44',(2,98,43,97.5),0,100,0,2.9).chu(0,100,2.9,4.2,'#f2f0ea','#1f5fa8','ĐOÀN TÚ|PHOTOCOPY · IN ẤN').d('LW57',(6,94,32,58),0,100,4.2,8.3).d('LW57',(6,94,3,29),0,100,8.3,11.9).d('LW57',(6,94,0.6,3),0,100,11.9,12.3)
o=n('QBKA','Họa Bi, biển be, nhà bê tông xám',2.8,[4,3.5,3.4],'#b8b4aa',.4); o.d('Q11B',(18,83,65,99),6,94,0,2.7).to(0,6,0,2.7,'#d8ccb4').to(94,100,0,2.7,'#d8ccb4').chu(0,100,2.7,4,'#d8ccb4','#3a342c','HỌA BI').d('K55',(8,92,36,63),0,100,4,7.5).d('K55',(8,92,8,34),0,100,7.5,10.9).d('K55',(8,92,0.6,4),0,100,10.9,11.3)
o=n('QBVGX2','Xe đạp điện, nhà vàng cũ',2.7,[4.5,4.4,3.6],'#e0bc50',.4); o.d('AHT55',(20,77,42,99.5),6,94,0,3).chu(0,6,0,3,'#1f5fa8','#f2f0ea','').chu(94,100,0,3,'#1f5fa8','#f2f0ea','').chu(0,100,3,3.8,'#1f5fa8','#f2f0ea','MUA BÁN XE ĐẠP ĐIỆN').d('LE67',(3,97,37,40),0,100,3.8,4.5).d('LE67',(3,97,37.5,60),0,100,4.5,8.9).d('LE67',(3,97,5.5,23),0,100,8.9,12.5).d('LE67',(3,97,.6,5.5),0,100,12.5,12.9)
o=n('QBCAY2','Nhà trắng sau cổng sắt trắng',5.3,[4,3.6,3.3],'#e4e0d4',.5); o.d('HW17',(0,100,39,99),0,100,0,4).d('LW32',(4,96,52.5,73.5),0,100,4,7.6).d('LW32',(4,96,30,52.5),0,100,7.6,10.9).d('LW32',(4,96,18,21),0,100,10.9,11.4)
o=n('QBXEPE','Nhà hẹp xám nhạt, cửa sắt đen',2.9,[4.5,3.9,3.4],'#d8d6d0',.4); o.d('P9',(14,85,66,97),4,96,0,3).to(0,4,0,3,'#b4b2ac').to(96,100,0,3,'#b4b2ac').to(0,100,3,4.5,'#d2d0ca').d('DE054',(12,68,10,36),0,100,4.5,8.4).d('KS48',(8,92,10,28),0,100,8.4,11.8).d('KS48',(8,92,1,4),0,100,11.8,12.2)
o=n('QBVSAUE','Nhà be ba tầng sau cổng xanh',3.1,[4.3,3.1,2.9],'#e8d4a0',.4); o.d('LW84',(1,84,46,98),4,96,0,2.9).to(0,4,0,2.9,'#d8c594').to(96,100,0,2.9,'#d8c594').to(0,100,2.9,4.3,'#e4d0a0').d('B25B',(2,98,28.5,43.5),0,100,4.3,7.4).d('B25B',(2,98,7.5,25),0,100,7.4,10.3).d('B25B',(2,98,0.8,7.5),0,100,10.3,10.7)
o=n('YTAO','Hàng gia dụng, nhà vàng cam cửa gỗ',3.1,[3.7,3.4,3.2],'#d8a468',.4); o.d('YTKK',(26,89,71,99),0,100,0,2.8,1).to(0,100,2.8,3.7,'#c89860').d('P9',(12,88,37,55),0,100,3.7,7.1).d('P9',(12,88,11.5,31.5),0,100,7.1,10.3).d('P9',(12,88,3,7),0,100,10.3,10.7)
o=n('YTMTO','Mô tô, biển đen, cửa cuốn xám',4.0,[4,2.6],'#b8b0a4',.6); o.d('DK30B',(3,97,34.5,99),0,100,0,3).chu(0,12,0,3,'#1c1c20','#f2f0ea','Ô|M|Ô|T|Ô').chu(88,100,0,3,'#1c1c20','#f2f0ea','X|E|M|Á|Y').to(0,100,3,4,'#1c1c20').chu(0,100,3.1,5.4,'#1c1c20','#d8a030','MÔ TÔ|SƠN XE · PHỤ TÙNG').to(0,100,5.4,6.6,'#777').d('HW17',(0,100,4.5,20),0,100,5.4,6.6).d('A44',(2,98,1,6),0,100,6.6,7.2)
o=n('DKE96','Thế giới kem, cổng sắt, hộp kính',3.8,[3.46,3.3,3.1],'#d0b8b0',.5); o.d('KS48',(3,97,63.5,99),0,100,0,2.7).chu(0,100,2.7,4.7,'#1f6a50','#f0d050','THẾ GIỚI KEM|COFFEE · TRÀ CHANH').d('H12',(2,98,33.5,49.5),0,100,4.7,6.76).d('H12',(2,98,4,18.5),0,100,6.76,9.86).d('H12',(2,98,.5,4),0,100,9.86,10.36)
o=n('DKE98','Gara mái tôn xanh, cửa cuốn kem',3.5,[3.0],'#e4e4e0',.9); o.trong(0,100,3.0,3.9).d('AE30',(1,99,23,99.5),0,100,0,3.0).d('HW23',(0,100,0.8,14.5),0,100,3.0,3.9)
o=n('DKE106','Cổng trắng, nhà xám cũ, tôn xanh',2.9,[3.46,2.9,3.15],'#b0acbc',.4); o.d('HW17',(6,91,39,97),3,97,0,2.8).to(0,3,0,2.8,'#a08070').to(97,100,0,2.8,'#a08070').d('YDRAOB',(3,97,49,62.5),0,100,2.8,3.46).d('M45',(2,64,37,60),0,100,3.46,6.36).d('M45',(2,98,8.5,26),0,100,6.36,9.51).d('M45',(2,98,1,8),0,100,9.51,9.91)
o=n('DKE108','Cổng sắt đen, tường xanh, diềm ngói đỏ',3.4,[3.0],'#a8b8c4',.6); o.d('DK82',(2,98,54.5,98.5),0,100,0,3.0).d('DK58',(0,86,1,19.5),0,100,3.0,3.6)
NOI={   # khối nổi : mét từ nền nhà ; C cửa x đỉnh, số = thụt/thò x z0:z1, M mái ra z, L ban công
'TOE24':'C 14:86 2.88/.15 0:100 2.92:3.85/-.2 17:83 4.35:6.6/L 2 6:94 .9 inox','TOW34':'C 8:64 2.88/C 72:92 2.85/-.18 18:44 4.1:5.6/-.18 66:88 4.1:5.6/.12 0:100 2.95:3.35/L 2 0:100 .8 kem',
'YTAP':'C 8:92 2.9/.3 0:100 3.82:5.95/M ton #6a7a70 .8 6.4','YTAR':'C 8:92 3 -1/.2 0:100 3.35:4.15/-.5 10:90 4.6:7.6/-.5 10:90 8.5:10.9/L 2 0:100 .9 kem','YTXANH':'C 4:96 2.85/.2 0:100 2.95:3.95/-.15 14:70 5:6.5/-.15 14:70 8:9.6/-.15 14:70 11.3:12.8/-.7 6:92 14.4:16.4',
'NBE06':'C 4:96 3.0/.5 0:100 3.5:4.15','MBW18':'C 9:91 2.9 -1/M bat #5a7fb0,#e6ebf0 1.4 3.75/-.2 10:90 4.6:6.3/-.2 10:90 7.9:9.6','TOW14':'C 13:87 2.85/.25 0:100 2.95:3.95/-.2 18:82 4.9:6.8/L 2 0:100 .7 den',
'TOW25':'C 8:92 2.68/.12 4:96 2.95:3.75/M ton #6b5f58 .9 2.93','TOW28':'C 10:90 2.75/.2 0:100 2.9:3.65/-.2 10:40 4:6.6/-.2 54:92 4.6:6.6/L 2 0:100 .8 cam',
'QBVG':'C 8:92 3.0/M bat #3f6fae,#e8eef4 1.2 3.7/-.2 12:46 5:7.4/-.2 62:90 4.3:7.4/-.2 12:46 9:11.4/-.2 62:90 8.4:11.4/L 2,3 0:100 .9 den','QBTR':'C 10:90 2.8/.2 0:100 3:4.1/-.2 8:92 4.9:7.5/-.2 8:92 8.8:11.2/L 2,3 0:100 .8 ngang',
'QBKA':'C 8:92 2.68/.35 0:100 2.75:3.9/-.2 14:86 4.9:6.8/-.2 14:86 8.4:10.2','QBVGX2':'C 8:92 2.95 -1/.15 0:100 3.02:3.78/M bat #2f62a8,#dfe8f2 1.5 4.3/-.15 15:43 5:7.5/-.15 60:88 5:7.5/-.15 18:82 9.6:11.6/L 2 0:100 .8 den',
'QBCAY2':'-.25 14:86 4.5:6.7/-.25 14:86 8:10.1/L 2 0:100 .8 ngang','QBXEPE':'C 5:95 2.95/M bat #3f6fae,#e8eef4 1.3 3.9/-.2 12:98 4.6:7.4/-.2 14:76 8.8:11.1/L 2 0:100 .9 den',
'QBVSAUE':'C 5:95 2.85/M ton #b9a878 .8 4.1/-.2 8:44 5.2:6.8/-.2 56:92 5.2:6.8/-.2 8:92 7.7:9.6/L 2,3 0:100 .8 den','YTAO':'C 5:95 2.75 -1/M bat #35568c,#dfe5ee 1.3 3.5/-.2 9:91 4.1:6.7/-.2 9:91 7.4:10/L 2,3 0:100 .8 den',
'YTMTO':'C 13:87 2.95/.3 0:100 3.05:5.35','DKE96':'C 4:80 2.65/.35 0:100 2.75:4.65','DKE98':'C 7:93 2.75/.3 0:100 3.0:3.1','DKE106':'C 6:94 2.75/M ton #7a5a48 .9 3.4/-.15 18:98 4.4:6/-.12 16:74 7:8.4/L 2 0:100 .7 kem','DKE108':'C 10:90 2.75/.35 0:100 3.0:3.55'}
import re
def phan(o):   # mét → phần trăm
  P=lambda z:'%.1f'%(100*(1-float(z)/o.H)); L=[o.ma[2:]+' .05']
  for t in NOI[o.ma].split('/'):
    a=t.split()
    if a[0]=='C': L.append(' '.join(['C',a[1],P(a[2])]+a[3:]))
    elif a[0]=='M': L.append(' '.join(a[:4]+[P(a[4])]))
    elif a[0]=='L': L.append(t)
    else: z0,z1=a[2].split(':'); L.append(f'{a[0]} {a[1]} {P(z1)}:{P(z0)}')
  return '\n'.join(L)
def bang(o):
  c=[0,round(o.dinh*R)]; z=o.H-o.dinh
  for h in o.cao[::-1]: z-=h; c.append(round((o.H-z)*R))
  c[-1]=o.I.height; mai=''
  return f" '{o.ma}':dict(ten='{o.ten}',rong={o.w},mau='{o.mau}',cu=0.5,cat={c},cao={o.cao},dinh={o.dinh},chan=.35,l=[{','.join(['None']*(len(o.cao)-1))}]),"
if __name__=='__main__':
  assert set(NOI)=={o.ma for o in N}
  T=Image.new('RGB',(2000,1120),'white');D=ImageDraw.Draw(T);x=y=0
  for o in N:
    o.luu(); B=Image.new('RGB',o.I.size,'#f0f'); B.paste(o.I,mask=o.I.split()[3]); s=38/R if o.H>8 else 60/R; s=45/R; B=B.resize((round(B.width*s),round(B.height*s)),Image.LANCZOS)
    if x+B.width>2000: x=0;y+=560
    T.paste(B,(x,y+14)); D.text((x,y),o.ma,fill='red'); x+=max(B.width,50)+8
  T.save('/tmp/tk/moi.jpg',quality=90)
