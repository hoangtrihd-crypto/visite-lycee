import sys;from khoi_lib import *
I=Image.open('/mnt/user-data/uploads/anh_chatgpt/bach_dang/bach_dang_E016_mat_tien_phang.png').convert('RGB');G=I.copy()
H=Nha('DE016',I,40,683,2163,3.2,1.18);Z,S=H.Z,H.S
KEM='#e2d9c6';NAU='#9a6448';TR='#dfd7c8'
# mảng tường trơn để lấp chỗ sau mảng nổi
mau=G.crop((160,822,212,886));mau=np.asarray(mau).astype(float);mau=np.clip(mau-np.stack([N.gaussian_filter(mau[:,:,c],9,mode='nearest') for c in range(3)],-1)+np.array([228,218,200]),0,255).astype('uint8');mm=np.vstack([np.hstack([np.asarray(mau),np.asarray(mau)[:,::-1]])]*1);mm=np.vstack([mm,mm[::-1]])
def tron(x0,y0,x1,y1):
    h,w=y1-y0,x1-x0;t=np.tile(mm,(h//mm.shape[0]+1,w//mm.shape[1]+1,1))[:h,:w];I.paste(Image.fromarray(t),(x0,y0))
# ---- vá ảnh tường
do=G.crop((280,1700-1700+1165-60,350,1165)) # ô kính dưới của cửa
tron(147,1166,578,1265);tron(116,700,612,905-60)                         # sau lan can, gầm ban công
for x0,x1 in ((147,227),(267,457),(497,578)):                              # cửa tầng 2 kéo xuống sàn
    for y in range(1127,1265,38): I.paste(G.crop((x0,1089,x1,1127)).crop((0,0,x1-x0,min(38,1265-y))),(x0,y))
for x0,x1 in ((227,267),(457,497)): I.paste(G.crop((x0,1040,x1,1140)),(x0,1165))
tron(116,1310,612,1530)                                                    # tường sau trán tam giác
tron(40,1530,683,1745);[I.paste(G.crop((118,1745,553,1850)),(118,1640+0)) ]
I.paste(G.crop((58,1745,112,1900)),(58,1560));I.paste(G.crop((647,1745,683,1900)),(647,1560))
tron(147,150,578,330)
# trán tường tam giác tầng 3 lấy lại đúng ảnh
M=Image.new('L',I.size);ImageDraw.Draw(M).polygon([(203,324),(203,300),(362,176),(522,300),(522,324)],fill=255);I.paste(G,(0,0),M)
# ---- thân nhà (sau lô gia) : tường trong tầng 3 có cửa gỗ đỏ
nen=Image.new('RGB',(643,1908));w=np.tile(mm,(16,8,1))[:1908,:643];nen.paste(Image.fromarray((w*.9).astype('uint8')))
c=G.crop((205,352,515,602));m=Image.new('L',(310,250));ImageDraw.Draw(m).polygon([(12,250)]+[(x-205,y-352) for x,y in cung(217,505,410,355)]+[(300,250)],fill=255)
nen.paste(c,(165,97),m);[nen.paste(G.crop((217,531,505,562)).crop((0,0,288,min(31,702-y))),(177,y-255)) for y in range(562,702,31)];nen.save(K+'DE016_tuong.webp',quality=92,method=4)
sau=-1.3
# ---- tầng trệt
gate=(118,1640,553,2113);bien=(553,1738,645,2118)
J=I.crop((40,1310,683,2145)).convert('RGBA');J.paste((0,0,0,0),(gate[0]-40,gate[1]-1310,gate[2]-40,gate[3]-1310))
H.hop('tret',40,1310,683,2145,[sau,0],KEM,J=J,lo=[[S(118),S(553),Z(2113),Z(1640)]])
H.hop('cua',*gate,[sau,-.32],'#4a4640')
H.hop('bien',*bien,[0,.07],'#7fae48')
H.hop('tru_a',58,1560,112,2030,[0,.1],TR);H.hop('de_a',50,2010,114,2140,[0,.14],TR);H.hop('de_b',645,2010,683,2140,[0,.14],TR)
H.hop('bac',38,2113,687,2145,[-.3,.16],'#a87a70');H.hop('bac2',38,2145,687,2163,[-.3,.42],'#a87a70')
H.D.append({'k':'bat','a':H.tep('bat',G.crop((58,1573,684,1726)),620,290),'r':H.tep('diem',G.crop((52,1722,688,1736)),620,14),'s':[S(46),S(684)],'z':Z(1570),'sut':.85,'ra':1.4,'h':.12,'m':'#b8c4cc'})
# gờ, trán tam giác trên cửa hàng
H.hop('go',38,1481,686,1566,[sau,.34],KEM);H.hop('go2',38,1481,118,1503,[.3,.42],NAU);H.hop('go3',605,1481,686,1503,[.3,.42],NAU)
H.dg('tran',[(118,1503),(362,1356),(606,1503)],[0,.34],KEM,J=G)
H.dg('tran_vien',[(112,1488),(362,1356),(614,1488),(614,1506),(590,1506),(362,1380),(136,1506),(112,1506)],[.2,.46],NAU,J=G)
def hoa(n,x0,y0,x1,y1,o):   # phù điêu nâu : tách theo màu
    a=np.asarray(G.crop((x0,y0,x1,y1))).astype(int);k=(a[:,:,0]-a[:,:,2]>62);k=N.binary_closing(k,iterations=3);k=N.binary_fill_holes(k);l,c=N.label(k);z=N.sum(k,l,range(c+1));k=z[l]>300
    k=N.binary_opening(k,iterations=1);R=Image.fromarray(np.dstack([a.astype('uint8'),k.astype('uint8')*255]))
    for i,d in enumerate(o): H.hop(n if not i else n,x0,y0,x1,y1,[0,d],NAU,J=R,phang=1)
hoa('hoa1',216,1405,502,1502,(.36,.38,.4));
for i,(x0,x1) in enumerate(((52,107),(616,668))): H.hop(f'tc{i}',x0,1372,x1,1481,[0,.16],TR)
# ---- tầng 2
V2=cung(267,457,945,903);lo2=[[(147,1262),(147,921),(227,921),(227,1262)],[(267,1262)]+V2+[(457,1262)],[(497,1262),(497,921),(578,921),(578,1262)]]
H.dg('t2',[(40,1310),(40,702),(683,702),(683,1310)],[sau,0],KEM,lo=lo2)
H.hop('t2_cua',140,900,585,1265,[sau,-.2],'#6a2a26')
H.dg('t2_vom',[(219,935),(219,890)]+[(x,y) for x,y in cung(232,492,890,850)]+[(506,890),(506,935),(455,935),(455,918)]+cung(268,456,918,882)[::-1]+[(268,935)],[0,.16],NAU,J=G)
for i,(x0,x1) in enumerate(((227,268),(456,498))): H.hop(f't2_cot{i}',x0,905,x1,1265,[0,.12],TR)
for i,(x0,x1,y) in enumerate(((60,106,870),(618,664,870))): H.hop(f't2_tru{i}',x0,835,x1,1168,[0,.2],TR)
for i,(x0,x1) in enumerate(((50,113),(612,672))): H.hop(f't2_mu{i}',x0,815,x1,836,[0,.28],NAU)
for i,(x0,x1) in enumerate(((106,146),(578,618))): H.hop(f't2_g{i}',x0,812,x1,1165,[0,.08],TR)
# ---- tầng 3 : lô gia, vòm, hai cột tròn
V3=cung(208,515,372,352);lo3=[[(147,700),(147,388)]+cung(168,556,386,350)+[(578,388),(578,700)]]
H.dg('t3',[(40,702),(40,255),(147,255),(200,226),(362,96),(524,226),(578,255),(683,255),(683,702)],[-.32,0],KEM,lo=lo3)
H.dg('t3_vom',[(147,388),(147,364)]+cung(180,545,364,316)+[(578,364),(578,388),(520,388)]+cung(205,518,386,346)[::-1]+[(203,388)],[0,.12],NAU,J=G)
H.dg('khoa',[(346,340),(343,306),(381,306),(376,340)],[0,.18],NAU,J=G);H.dg('khoa2',[(352,880),(347,850),(379,850),(373,880)],[0,.22],NAU,J=G)
for x in (187,533):
    H.D+= [{'k':'tru','x':S(x),'y':-.16,'z':[Z(702),Z(432)],'r':.105,'m':'#ddd6c8','n':16},{'k':'tru','x':S(x),'y':-.16,'z':[Z(432),Z(424)],'r':.13,'m':NAU,'nap':1,'n':16},{'k':'tru','x':S(x),'y':-.16,'z':[Z(424),Z(406)],'r':.115,'m':'#a8764e','n':16},{'k':'tru','x':S(x),'y':-.16,'z':[Z(406),Z(388)],'r':.15,'m':'#b07c50','nap':1,'n':16}]
for i,(x0,x1) in enumerate(((60,106),(618,664))): H.hop(f't3_tru{i}',x0,336,x1,604,[0,.2],TR)
for i,(x0,x1) in enumerate(((52,113),(611,670))): H.hop(f't3_mu{i}',x0,318,x1,337,[0,.28],NAU)
for i,(x0,x1) in enumerate(((106,147),(578,618))): H.hop(f't3_g{i}',x0,318,x1,604,[0,.08],TR)
hoa('hoa3',272,206,454,280,(.03,.05,.07))
# ---- ban công : trụ hai đầu, sàn, con tiện tròn
def bc(n,yr,ys,yd,sb):
    H.D.append({'k':'bc','s':[S(112),S(612)],'z':Z(ys),'ra':.62,'bung':.3,'d':round(Z(ys)-Z(yd),3),'cao':round(Z(yr)-Z(ys),3),'n':14,'m':'#e4ddd0','mt':'#a26c50','a':H.tep(n+'san',G.crop((122,ys+2,606,yd)),500,yd-ys)})
    for i,(x0,x1) in enumerate(((39,122),(610,684))):
        H.hop(f'{n}t{i}',x0+(21 if i==0 else 0),yr,x1-(0 if i==0 else 21),ys+13,[.3,.74],TR);H.hop(f'{n}d{i}',x0,ys+12,x1,sb,[0,.8],TR)
        for j in range(3): H.hop('',x0+4+j*3,sb+j*14,x1-4-j*3,sb+j*14+14,[0,.62-j*.18],'#cbc3b4',anh=0)
        H.hop(f'{n}h{i}',x0+(21 if i==0 else 0),yr,x1-(0 if i==0 else 21),yr+20,[.26,.79],NAU);H.hop('',x0+(26 if i==0 else 5),yr+6,x0+(40 if i==0 else 19),ys,[0,.34],'#d9d1c2',anh=0)
    H.D.append({'k':'tru','x':S(362),'y':.45,'z':[Z(yd)-.07,Z(yd)],'r':.12,'m':'#f2efe6','nap':1})
bc('b3',602,702,754,776);bc('b2',1166,1265,1320,1342)
# ---- mái : diềm, đầu cột, chóp, mái dốc hai phía
for i,(x0,x1) in enumerate(((36,112),(610,686))):
    H.hop(f'm{i}',x0,207,x1,282,[-.6,.86],TR)
    for j in range(3): H.hop('',x0+5+j*3,282+j*12,x1-5-j*3,294+j*12,[0,.66-j*.18],'#cbc3b4',anh=0)
    c=(80,642)[i];H.hop(f'mt{i}',c-26,170,c+26,208,[.3,.78],TR);H.hop(f'mc{i}',c-39,140,c+39,171,[.2,.88],NAU);H.hop('',c-39,140,c+39,143,[.2,.9],NAU,anh=0)
    for a,b_,r in ((140,132,.1),(132,126,.05),(126,116,.085),(116,108,.075),(108,100,.04)): H.D.append({'k':'tru','x':S(c),'y':.54,'z':[Z(a),Z(b_)],'r':r,'m':'#ad7650','nap':1})
ng=[(112,212),(148,212),(362,32),(574,212),(612,212),(612,256),(548,256),(362,82),(178,256),(112,256)]
H.dg('mai',ng,[-3.2,.78],'#d8d2c4',J=G)
H.dg('mai_vien',[(118,208),(146,208),(362,26),(576,208),(610,208),(610,232),(566,232),(362,56),(158,232),(118,232)],[-3.3,.86],NAU,J=G)
H.D.append({'k':'tru','x':S(362),'y':.9,'z':[Z(30),Z(12)],'r':.06,'m':'#ad7650','nap':1})
H.ghi(f"ten='Nhà thiết bị điện, ban công con tiện, mái dốc',rong=3.2,mau='#e2d9c6',mau_hong='#cfc4ae',cu=.35,cat=[0,0,447,1010,1908],cao=[{Z(1265)},{round(Z(702)-Z(1265),3)},{round(Z(255)-Z(702),3)}],gm=.1,dinh=0,chan=0,t1={{'lui':1.3}},l=[None,None]")
I.resize((362,1086)).save('/tmp/s5.jpg');nen.crop((0,0,643,700)).save('/tmp/s7.jpg')
