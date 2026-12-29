# tờ mảng ảnh Uỷ ban 93 Trần Hưng Đạo (GPT nha_dep_2) ; bảng ô ghi lại trong uy_ban.js (TO)
from PIL import Image
import numpy as np
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_2/'
L,S,H,T=[Image.open(D+f'ub93_{n}.png').convert('RGB') for n in ('lam','sanh','hoa','tru_cong')]
W=Image.new('RGB',(2048,1024),(150,146,138))
def cb(im,mean=None,ph=0,tp=1.0):   # đưa về màu trung bình mean ; ph>0 : san phẳng mảng loang lớn
    a=np.asarray(im).astype(float)
    if ph:
        s=im.resize((max(1,im.width//ph),max(1,im.height//ph)),Image.BOX).resize(im.size,Image.BICUBIC); s=np.asarray(s).astype(float); a=a-s*tp+s.mean((0,1))*tp
    if mean: a=a*(np.array(mean)/a.mean((0,1)))
    return Image.fromarray(a.clip(0,255).astype('uint8'))
def gan(im,x,y,w,h): W.paste(im.resize((w,h),Image.LANCZOS),(x,y))
def lap(im):   # soi gương để lặp không thấy mối
    b=Image.new('RGB',(im.width*2,im.height)); b.paste(im,(0,0)); b.paste(im.transpose(0),(im.width,0)); return b
def lapd(im):
    b=Image.new('RGB',(im.width,im.height*2)); b.paste(im,(0,0)); b.paste(im.transpose(1),(0,im.height)); return b
X=[(0,13),(44,59),(87,101),(133,146),(179,193),(227,240),(274,287),(320,332),(369,380),(415,426),(462,472),(507,518),(553,563),(599,608),(646,655),(692,701),(737,745),(783,792),(829,838),(874,883),(920,930),(965,976),(1012,1022),(1057,1066),(1104,1114),(1149,1160),(1194,1206),(1240,1251),(1285,1297),(1329,1341),(1373,1386),(1419,1432),(1464,1478),(1510,1523),(1556,1569),(1602,1614),(1645,1658),(1690,1703),(1734,1747),(1780,1791),(1822,1831)]
for i in range(40):   # tường sau lam : bỏ lam đứng, lam ngang, ghép 40 ô ; cao 3,49 m
    a,e=X[i][1]+3,X[i+1][0]-2
    for v0,v1,z0,z1 in ((831,854,0,1.02),(738,813,1.02,2.62),(699,719,2.62,3.49)):
        y0,y1=round(232*(1-z1/3.49)),round(232*(1-z0/3.49)); gan(L.crop((a,v0,e,v1)),i*50,y0,50,y1-y0)
k=S.width/1100
c=lambda x0,y0,x1,y1:S.crop(tuple(round(v*k) for v in (x0,y0-892,x1,y1-892)))
# tầng trệt 4,33 × 5,3 m : tường đá hồng, hai cửa sổ, dưới là khoảng để xe
da=cb(c(830,1212,1070,1282)); t=Image.new('RGB',(420,512)); g=lap(da.resize((210,256),Image.LANCZOS)); t.paste(g,(0,0)); t.paste(g,(0,256))
v=c(893,1060,1074,1209).resize((166,158),Image.LANCZOS); t.paste(v,(30,36)); t.paste(v.transpose(0),(224,36))
t.paste(c(830,985,1070,1040).resize((420,24)),(0,0)); b=np.asarray(t).astype(float)
b[302:]=np.array([24,21,20])+np.linspace(14,0,210)[:,None,None]; b[292:302]*=.55; b[470:]=[92,86,82]; gan(Image.fromarray(b.astype('uint8')),0,240,420,512)
gan(c(370,1072,731,1286),430,240,600,356)
gan(L.crop((833,226,1016,474)),1040,240,376,512)
p=c(829,916,1098,983); gan(cb(p,(214,190,184)),1430,240,440,105); gan(cb(p.crop((0,10,p.width,54)),(214,190,184)),1430,350,440,46)
q=H.crop((1290,20,1322,700)); q=cb(q,(206,202,195),8,.7); gan(q,1900,240,30,512); gan(q.rotate(90,expand=True),1430,402,440,30)
gan(H.crop((135,257,341,466)),0,760,206,206)
gan(lapd(lap(cb(c(277,1010,320,1330).crop((0,60,68,128)),(169,165,160),4))),210,760,256,256)
gan(lapd(lap(cb(T.crop((300,460,500,540)).resize((128,64)),(216,197,154),3,.6))),470,760,256,256)
W.save('v37/cong_trinh/anh/uy_ban_93.webp',quality=88,method=6); W.save('/tmp/to.png')
