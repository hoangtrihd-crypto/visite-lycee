"""Chữ ảnh ChatGPT vẽ sai so với ảnh khảo sát : xóa rồi viết lại đúng, chỗ nào ảnh khảo sát không đọc được thì làm mờ, không bịa.
SUA[mã] = [việc, …] ; tọa độ (x0, y0, x1, y1) là điểm ảnh trong <mã>_tuong.webp
('xoa', ô[, 'n' | 'p']) xóa, lấp bằng nền trên dưới ('n' : nền hai bên ; 'p' : một màu) ; ('mo', ô) làm mờ ; ('chu', ô, chữ, phông, màu[, 'trai' | 'giua']) xóa rồi viết ; ('to', ô, màu) tô lại nền biển"""
import io,os,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from fontTools.ttLib import TTFont
CHU=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../v37/nha/chu'); _p={}
def phong(t):   # phông của trò chơi chia hai tệp (chữ thường, chữ Việt) : chọn tệp có chữ đó
  if t not in _p:
    _p[t]=[]
    for q in('vietnamese','latin'):
      f=TTFont(f'{CHU}/{t}-{q}.woff2'); f.flavor=None; b=io.BytesIO(); f.save(b); b.seek(0); _p[t].append((set(f.getBestCmap()),ImageFont.truetype(b,120)))
  return _p[t]
def ve_chu(s,t,mau):
  J=Image.new('RGBA',(140*len(s)+80,300),mau+'00'); d=ImageDraw.Draw(J); x=30
  for c in s:
    F=next((f for m,f in phong(t) if ord(c) in m),phong(t)[1][1]); d.text((x,200),c,font=F,fill=mau+'ff',anchor='ls'); x+=F.getlength(c)
  return J.crop(J.getchannel('A').getbbox())
def xoa(a,o,ngang=0):
  x0,y0,x1,y1=o; g=5; r=np.random.default_rng(x0*7+y0)
  if ngang: A=a[y0:y1,max(0,x0-g):x0,:3].mean(1)[:,None]; B=a[y0:y1,x1:x1+g,:3].mean(1)[:,None]; k=np.linspace(0,1,x1-x0)[None,:,None]
  else: A=a[max(0,y0-g):y0,x0:x1,:3].mean(0)[None]; B=a[y1:y1+g,x0:x1,:3].mean(0)[None]; k=np.linspace(0,1,y1-y0)[:,None,None]
  a[y0:y1,x0:x1,:3]=np.clip(A*(1-k)+B*k+r.normal(0,2.5,(y1-y0,x1-x0,1)),0,255)
def phang(a,o):   # nền một màu (mặt biển) : tô bằng màu chiếm nhiều nhất trong ô
  x0,y0,x1,y1=o; q=a[y0:y1,x0:x1,:3].reshape(-1,3).astype(int); k=(q//12)@np.array([1,40,1600]); v,n=np.unique(k,return_counts=True); m=q[k==v[n.argmax()]].mean(0); r=np.random.default_rng(x0*7+y0); a[y0:y1,x0:x1,:3]=np.clip(m+r.normal(0,2.5,(y1-y0,x1-x0,1)),0,255)
def viet(I,o,s,t,mau,can='giua'):
  J=ve_chu(s,t,mau); w,h=o[2]-o[0],o[3]-o[1]; k=h/J.height; b=min(w,round(J.width*k)); J=J.resize((max(1,b),h),Image.LANCZOS); J.putalpha(J.getchannel('A').point(lambda v:round(v*.94))); I.alpha_composite(J,(o[0]+(0 if can=='trai' else (w-b)//2),o[1]))
def bien32(I):   # biển sơn tường nhà 32 : nền giữ vết ố, chữ theo ảnh khảo sát
  o=(338,108,1032,487); N=I.crop(o).convert('RGB'); a=np.asarray(N).astype(int); sat=a.max(-1)-a.min(-1); t=np.array([214,212,204]); a=np.where((sat>26)[...,None]|(a.min(-1)<165)[...,None],t,a).astype(np.uint8); I.paste(Image.fromarray(a).filter(ImageFilter.MedianFilter(15)).filter(ImageFilter.GaussianBlur(2)),o[:2])
  viet(I,(560,140,800,205),'Xin chào!','lobster','#d0709a'); viet(I,(400,240,1000,295),'DỊCH VỤ CHUYỂN PHÁT NHANH','oswald','#3f6ea8'); viet(I,(400,322,1000,377),'DỊCH VỤ ĐƯA ĐÓN KHÁCH TẬN NƠI','oswald','#3f6ea8')
  d=ImageDraw.Draw(I); d.polygon([(862,196),(872,176),(892,172),(910,152),(958,152),(978,172),(1000,178),(1004,196)],fill='#46505a'); d.polygon([(896,172),(913,157),(932,157),(932,172)],fill='#a9bac4'); d.polygon([(937,172),(937,157),(955,157),(970,172)],fill='#a9bac4')
  for x in(888,976): d.ellipse((x-13,184,x+13,210),fill='#26282b'); d.ellipse((x-6,191,x+6,203),fill='#9a9ea2')
SUA={
 'A62':[('chu',(180,114,1820,224),'LẨU NƯỚNG','slab','#e8dcc8')],
 'A64':[('chu',(56,364,200,410),'BÁN BUÔN','oswald','#3a2018')],
 'A98':[('xoa',(180,486,279,520),'p'),('chu',(182,492,277,519),'TRƯNG','oswald','#d8d4d2')],
 'A84':[('chu',(58,1080,128,1138),'QUẦN','oswald','#f0a020')],
 'Q53B':[('chu',(138,1274,604,1316),'BÁN BUÔN - BÁN LẺ','oswald','#b01c24')],
 'P14':[('xoa',(700,276,1346,294)),('chu',(800,168,1240,212),'NHÀ SINH HOẠT','oswald','#6a3420'),('chu',(700,216,1346,276),'KHU DÂN CƯ SỐ 14','oswald','#8a2c1c'),('chu',(436,646,480,672),'14','oswald','#f0f2f4')],
 'P6':[('xoa',(800,142,1255,192))],
 'C19':[('chu',(429,1376,478,1402),'19','slab','#d8b468')],
 'C8':[('chu',(112,1478,142,1498),'8','oswald','#f0f2f4')],
 'C9':[('chu',(270,1112,770,1212),'Phương Makeup','lobster','#a8325a')],
 'C12':[('chu',(150,1262,800,1330),'VẢI NHẬT BẢN - HÀN QUỐC','oswald','#a8302c')],
 'C21':[('chu',(150,1256,900,1302),'NEM CHUA - NEM RÁN','slab','#a0282c')],
 'TQT':[('chu',(50,1251,620,1319),'KÍNH THUỐC - THỜI TRANG','oswald','#f4f0ee'),('chu',(178,1424,490,1466),'KÍNH MẮT','montserrat','#ee1c12'),('xoa',(24,1670,98,1880),'p'),('chu',(28,1700,94,1745),'KÍNH','oswald','#ee1c12'),('chu',(28,1762,94,1807),'MẮT','oswald','#ee1c12'),('xoa',(570,1670,641,1880),'p'),('chu',(574,1700,638,1745),'KÍNH','oswald','#ee1c12'),('chu',(574,1762,638,1807),'MẮT','oswald','#ee1c12')],
 'TBNB':[('chu',(164,1458,656,1517),'BÁNH NGỌT NHẬT BẢN','oswald','#ffffff'),('chu',(214,1529,610,1571),'BÁNH MÌ - CÀ PHÊ','montserrat','#1c2f86'),('chu',(52,1839,154,1893),'Bánh Nhật','oswald','#5a2a1c')],
 'TNDU':[('chu',(62,1545,630,1646),'ĐIỆN THOẠI','montserrat','#e01818')],
 'TRG':[('chu',(28,1608,506,1673),'TRỒNG RĂNG GIẢ','oswald','#23272c'),('chu',(530,1588,620,1678),'NHA KHOA','oswald','#12301a'),('chu',(34,1726,592,1778),'NIỀNG RĂNG - TẨY TRẮNG','oswald','#f0e6e0')],
 'TKG':[('chu',(26,1178,472,1290),'Rồng Vàng','lobster','#f6e2b0'),('chu',(34,1292,458,1352),'BÁNH ĐẬU XANH','oswald','#f5c518'),('chu',(28,1447,467,1486),'ĐẶC SẢN HẢI DƯƠNG','oswald','#f0dcae')],
 'TDD':[('chu',(215,1684,425,1748),'GIA DỤNG','slab','#e0d4c4')],
 'TKXL':[('chu',(372,1640,443,1671),'ĐIỆN','oswald','#c0282c')],
 'TQU':[('xoa',(244,1398,508,1520),'p'),('chu',(270,1415,500,1500),'ẮC QUY','montserrat','#f4ece8')],
 'TSP':[('chu',(90,1400,403,1470),'SHOPOLIVE','montserrat','#e4e8ec')],
 'Q11B':[('xoa',(465,944,620,976),'p'),('chu',(41,1089,198,1108),'11B QUANG TRUNG','montserrat','#d6a856')],
 'Q12A':[('chu',(62,1416,166,1443),'May Skin','oswald','#26282a'),('chu',(250,1416,350,1441),'0987 689','oswald','#26282a'),('chu',(433,1414,606,1444),'12A Quang Trung','oswald','#26282a'),('chu',(68,1484,558,1510),'MAKEUP - SKINCARE - HEALTHCARE','montserrat','#35302a'),('chu',(588,1620,613,1644),'12A','oswald','#33363a')],
 'Q2':[('xoa',(863,714,878,872),'n'),('xoa',(812,659,923,721))],
 'Q10':[('chu',(411,1120,456,1146),'GAP','slab','#20201e')],
 'Q15B':[('chu',(36,898,270,926),'Add: 15B Quang Trung','oswald','#2c2a26','trai'),('chu',(36,929,214,952),'Tel: 0934 255 220','oswald','#2c2a26','trai'),('chu',(530,911,750,938),'Fanpage: pingponggift','oswald','#2c2a26')],
 'Q17':[('chu',(12,1561,95,1580),'Quang Trung','montserrat','#dcdad2')],
 'Q18':[('xoa',(682,1556,740,1572))],
 'Q21':[('chu',(97,1199,296,1220),'CS 2: 21 Quang Trung - TPHD','montserrat','#e6bf62','trai')],
 'Q23':[('chu',(48,823,334,852),'Đ/C: 23 QUANG TRUNG - TPHD','oswald','#e8f2e4','trai'),('chu',(62,1085,160,1100),'QUANG TRUNG','montserrat','#eef2ea'),('mo',(44,1141,101,1154)),('mo',(728,1141,785,1154))],
 'Q24':[('xoa',(98,824,514,846),'p'),('chu',(98,846,508,894),'THÁI DƯƠNG','slab','#b3211f'),('mo',(70,904,490,931))],
 'Q25':[('mo',(40,1431,545,1454))],
 'Q26':[('chu',(33,1381,57,1398),'26','oswald','#f0f2f4')],
 'Q28A':[('mo',(455,1309,670,1328))],
 'Q2B':[('xoa',(50,1948,94,1986))],
 'Q32':[('ham',bien32),('xoa',(28,720,64,756))],
 'Q32B':[('chu',(24,1483,300,1510),'THẠCH DỪA - BÁN BUÔN, BÁN LẺ','oswald','#eef2ea','trai'),('mo',(18,1524,575,1546)),('xoa',(270,1275,322,1311))],
 'Q33':[('xoa',(704,624,806,650)),('xoa',(764,1232,862,1300),'p'),('chu',(768,1235,856,1253),'elyby.com','montserrat','#26221c','trai'),('chu',(768,1259,856,1275),'0912 666 399','montserrat','#26221c','trai'),('chu',(768,1281,856,1298),'33 Quang Trung','montserrat','#26221c','trai')],
 'Q34':[('xoa',(34,1454,84,1498))],
 'Q35E':[('xoa',(820,1205,868,1233))],
 'Q35G':[('chu',(50,1047,226,1080),'35G Quang Trung','montserrat','#2a2b2c','trai')],
 'Q35H':[('chu',(524,1231,744,1253),'35H QUANG TRUNG - TP HẢI DƯƠNG','oswald','#202224','trai'),('mo',(215,1230,305,1254)),('xoa',(632,1480,680,1512))],
 'Q36':[('chu',(138,883,352,904),'36 QUANG TRUNG - TPHD','oswald','#e8ecf2','trai'),('mo',(500,880,726,908)),('xoa',(3,1212,54,1259)),('chu',(12,1222,42,1249),'36','oswald','#e8ecf2')],
 'Q47':[('xoa',(617,684,676,716),'p')],
 'Q3':[('chu',(171,262,862,370),'Quang Nguyệt','chan','#a89a80'),('chu',(773,727,998,752),'Tel: 0986.702.055','montserrat','#e6e6e4','trai'),('mo',(28,826,100,870)),('mo',(24,935,98,1190))],
 'Q27':[('xoa',(388,844,542,876)),('xoa',(545,1300,690,1330))],
 'Q60':[('xoa',(1300,448,1330,458),'p'),('chu',(1119,460,1486,536),'PHÁT HÀNH SÁCH HẢI DƯƠNG','oswald','#e2c06a'),('xoa',(1115,559,1490,589),'p'),('chu',(1127,564,1322,583),'60 QUANG TRUNG - TPHD','oswald','#e6c878','trai')],
 'Q2':[('xoa',(808,658,926,722),'n'),('xoa',(858,712,882,868),'n')],
 # Phạm Hồng Thái số lẻ : bỏ số điện thoại
 'H87':[('xoa',(1140,360,1950,440),'p')],
 # Bắc Sơn : bỏ số điện thoại, tên bác sĩ, chữ vô nghĩa
 'B12':[('chu',(323,1197,930,1258),'Chắp Cánh Cho Vẻ Đẹp Thăng Hoa','lobster','#3c3a96'),('xoa',(1022,1235,1206,1273),'p')],
 'B59':[('xoa',(6,1355,378,1584),'p'),('chu',(60,1362,324,1382),'CÔNG TY CỔ PHẦN DỊCH VỤ NHÂN LỰC','oswald','#e8f2f8'),('chu',(80,1398,304,1422),'TRUNG TÂM TƯ VẤN','oswald','#eef4f8'),('chu',(14,1436,370,1476),'XUẤT KHẨU LAO ĐỘNG','oswald','#ffffff'),('chu',(50,1492,334,1532),'VÀ ĐÀO TẠO NGHỀ','oswald','#ffffff'),('chu',(90,1558,294,1574),'ĐC: 59 BẮC SƠN - TPHD','oswald','#e8f2f8')],
 'B11B':[('xoa',(26,1118,797,1266),'p'),('chu',(140,1140,680,1180),'SIÊU ÂM - NỘI SOI - XÉT NGHIỆM','oswald','#1f8a50'),('chu',(200,1205,620,1240),'KHÁM TỪ THỨ HAI ĐẾN CHỦ NHẬT','oswald','#1f8a50')],
 'B25':[('chu',(378,582,1194,640),'CHI CỤC THUẾ THÀNH PHỐ HẢI DƯƠNG','oswald','#f4f0ea'),('xoa',(275,684,1290,822),'p'),('chu',(283,712,1281,797),'BỘ PHẬN TIẾP NHẬN VÀ TRẢ KẾT QUẢ','oswald','#f4d23c'),('xoa',(275,846,1010,890),'p'),('chu',(283,852,900,884),'ĐỊA CHỈ : 25 BẮC SƠN - THÀNH PHỐ HẢI DƯƠNG','oswald','#e8ecf4','trai')],
 'B17':[('xoa',(438,966,502,1016),'p'),('chu',(448,972,492,1010),'17','slab','#9a4a2c')],
 'B15':[('xoa',(860,1003,1012,1040),'p'),('chu',(660,1040,1120,1122),'HÀN QUỐC','montserrat','#e8c020')],
 'B13':[('xoa',(238,1688,402,1756),'p'),('xoa',(424,1688,600,1756),'p'),('chu',(237,1698,405,1720),'RĂNG SỨ THẨM MỸ','oswald','#e04a48'),('chu',(237,1728,405,1750),'NIỀNG RĂNG','oswald','#e04a48'),('chu',(428,1698,594,1720),'RĂNG TRẺ EM','oswald','#e04a48'),('chu',(428,1728,594,1750),'TIỂU PHẪU','oswald','#e04a48')],
 'B49':[('xoa',(700,1446,820,1504),'p'),('chu',(712,1462,808,1492),'MAY ĐO','oswald','#b03a48')],
 # Bắc Sơn, đợt 2 : biển Miền Bắc là của số 48, ảnh số 46 chép nhầm nên lát lại gạch hồng
 'B46':[('ham',lambda I:[I.paste(I.crop((0,676,417,752)).transpose(Image.FLIP_TOP_BOTTOM) if k%2 else I.crop((0,676,417,752)),(0,1284+k*71)) for k in range(4)])],
 'B48':[('xoa',(12,1445,572,1467),'p'),('chu',(150,1448,440,1464),'ĐC: BẮC SƠN - TP HẢI DƯƠNG','oswald','#e8f2f8')],
 'B38B':[('chu',(235,532,800,662),'RƯỢU MỰC','montserrat','#1c5a9c')],
 'B32A':[('xoa',(0,1510,506,1572))],
 'B8':[('chu',(170,1448,590,1465),'NHÀ PHÂN PHỐI ĐẬU XANH','slab','#58c070'),('chu',(262,1518,515,1532),'ĐẶC SẢN HẢI DƯƠNG','oswald','#f4d23c')],
 'B10A':[('xoa',(708,1630,808,1734)),('xoa',(676,1864,774,1968))],
 'B11Dg':[('xoa',(28,24,512,114),'p'),('chu',(90,30,450,50),'TRUNG TÂM Y TẾ THÀNH PHỐ HẢI DƯƠNG','oswald','#2a2f8c'),('chu',(48,62,492,104),'PHÒNG DÂN SỐ VÀ PHÁT TRIỂN','oswald','#d0302c'),('xoa',(28,121,512,142),'p'),('chu',(50,124,330,138),'ĐỊA CHỈ : 11D BẮC SƠN - TP HẢI DƯƠNG','oswald','#e8ecf4','trai')],
 'B40':[('xoa',(24,1596,134,1634),'p'),('chu',(26,1610,130,1631),'TẮM TRẮNG','oswald','#e4eaf2')],
 # Trần Hưng Đạo vẽ lại : biển ChatGPT chép nhầm của nhà bên, viết lại theo ảnh Street View 2025
 'T93':[('to',(4,1540,472,1706),'#4fb596'),('chu',(14,1552,462,1626),'BẾP VƯƠNG 2H','montserrat','#ffffff'),('chu',(14,1642,462,1692),'BÚN BÒ HUẾ - BÚN CÁ HẢI DƯƠNG','oswald','#1f4a86')],
 'T95':[('to',(50,1530,378,1638),'#e4e4e6'),('chu',(50,1575,366,1635),'CHUNG TRẦN','montserrat','#1c1c1e')],
 'TLCD':[('to',(8,1548,508,1596),'#1f8a4a'),('chu',(24,1552,492,1590),'KHÁM CHỮA BỆNH','oswald','#f0f4f0')],
 'T48':[('to',(14,1588,628,1634),'#c8201f')],
 'T50':[('to',(16,748,1402,1088),'#f2be18'),('chu',(60,770,1356,826),'ĐẶC SẢN HẢI DƯƠNG','montserrat','#1f4f9a'),('chu',(60,850,1356,995),'HỮU BÌNH','slab','#c8242c'),('chu',(60,1020,1356,1076),'BÁNH ĐẬU XANH','montserrat','#1f4f9a'),('to',(14,1118,1402,1294),'#0b5a30'),('chu',(50,1160,1366,1254),'BÁNH ĐẬU XANH - BÁNH KHẢO - BÁNH GAI','oswald','#f4d21e')],
 'THAN':[('xoa',(14,1478,186,1652),'p'),('chu',(18,1535,180,1580),'THỜI TRANG','oswald','#2a2c30')],
 'TNGH':[('to',(34,1022,1766,1342),'#e2dbd2'),('chu',(150,1040,1010,1200),'Nguyễn Store','lobster','#c0282c'),('chu',(120,1235,1040,1325),'THỜI TRANG NỮ','oswald','#c0282c')],
 'TSUN':[('to',(94,1090,1764,1392),'#f0682a'),('chu',(420,1125,1440,1285),'SUNFLY','montserrat','#ffffff'),('chu',(560,1312,1300,1360),'HOME WEAR - PYJAMAS','oswald','#ffffff')],
 'TPN':[('to',(540,1096,1441,1438),'#1a1a1c'),('chu',(620,1140,1380,1250),'PHỤ KIỆN','montserrat','#f0f0ee'),('chu',(620,1300,1380,1360),'ĐIỆN THOẠI - SIÊU CẤP','oswald','#c8a860')],
 # Phạm Hồng Thái số chẵn : bỏ số điện thoại, tên người, mặt người, chữ vô nghĩa
 'H4':[('xoa',(300,1506,660,1668),'p'),('chu',(340,1536,630,1642),'Bống','lobster','#d8dadc')],
 'H8':[('xoa',(110,1568,520,1590),'p')],
 'H22':[('xoa',(155,1514,620,1586),'p'),('chu',(170,1528,600,1574),'MADAM LUXURY','montserrat','#d4d6d8')],
 'H28':[('xoa',(40,868,400,970),'p'),('xoa',(355,1105,1115,1190),'p'),('chu',(380,1118,1090,1180),'VẢI THỜI TRANG CAO CẤP','oswald','#24406c')],
 'H30':[('xoa',(500,478,1920,640),'p'),('chu',(640,492,1770,572),'VỊT LỘN - GÀ TẦN LÁ NGẢI','oswald','#1c2448'),('chu',(900,592,1510,630),'ĂN SÁNG - ĂN ĐÊM - BÁN MANG VỀ','oswald','#1c2448'),('xoa',(170,672,408,796),'n'),('chu',(190,690,384,768),'QUÁN','oswald','#c02820')],
 'H62':[('xoa',(9,1764,74,1900),'p'),('chu',(12,1774,71,1804),'MẮM TÉP','oswald','#d83070'),('chu',(12,1816,71,1846),'CHƯNG','oswald','#d83070'),('chu',(12,1858,71,1888),'RUỐC THỊT','oswald','#d83070')],
 'H66':[('xoa',(20,1354,168,1466),'n')],
 'H74':[('xoa',(262,1512,424,1556),'p')],
 # Hồ Chí Minh : địa chỉ vẽ bừa
 'M61':[('chu',(100,893,680,918),'ĐỊA CHỈ: ĐẠI LỘ HỒ CHÍ MINH, TP HẢI DƯƠNG','oswald','#2a5aa8')],'M89':[('chu',(80,1288,590,1310),'ĐẠI LỘ HỒ CHÍ MINH, TP HẢI DƯƠNG','oswald','#cdbf9a')],
}
def sua_chu(ma,I):
  for v in SUA.get(ma,[]):
    if v[0]=='ham': v[1](I); continue
    o=v[1]
    if v[0]=='to': a=np.asarray(I).copy(); m=np.array([int(v[2][j:j+2],16) for j in(1,3,5)]); a[o[1]:o[3],o[0]:o[2],:3]=np.clip(m+np.random.default_rng(o[0]+o[1]).normal(0,3,(o[3]-o[1],o[2]-o[0],1))+np.linspace(5,-7,o[3]-o[1])[:,None,None],0,255); I=Image.fromarray(a); continue
    if v[0]=='mo': I.paste(I.crop(o).filter(ImageFilter.GaussianBlur(5)),o[:2]); continue
    a=np.asarray(I).copy(); g=4 if v[0]=='chu' else 0; O=(max(0,o[0]-g),o[1]-g,min(I.width,o[2]+g),o[3]+g); phang(a,O) if g or v[2:]==('p',) else xoa(a,O,v[2:]==('n',)); I=Image.fromarray(a)
    if v[0]=='chu': viet(I,o,*v[2:])
  return I
if __name__=='__main__':   # xem thử : python3 sua_chu.py ra.jpg mã …  (trái : ảnh ChatGPT, phải : đã sửa)
  import sys
  K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tu_lieu_cg'); R=[]
  for m in sys.argv[2:]:
    A=Image.open(f'{K}/{m}_tuong.webp').convert('RGBA'); B=sua_chu(m,A.copy()); o=[v[1] for v in SUA[m] if v[0]!='ham'] or [(0,0,A.width,A.height)]; b=(max(0,min(q[0] for q in o)-30),max(0,min(q[1] for q in o)-30),min(A.width,max(q[2] for q in o)+30),min(A.height,max(q[3] for q in o)+30)); R+=[(A.crop(b),B.crop(b))]
  k=lambda q:min(1.4,960/q.width,420/q.height); T=Image.new('RGB',(1960,sum(round(a.height*k(a))+8 for a,_ in R)),'#555'); y=0
  for a,b in R:
    for i,q in enumerate((a,b)): T.paste(q.convert('RGB').resize((round(q.width*k(q)),round(q.height*k(q)))),(i*980,y))
    y+=round(a.height*k(a))+8
  T.save(sys.argv[1],quality=90); print(T.size)
