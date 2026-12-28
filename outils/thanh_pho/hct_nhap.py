# Đại lộ Hồ Chí Minh phía tây (HCT_) : cắt ảnh ChatGPT thành E…_tuong.webp và ghi các dòng 'E…' trong cg_nha.py. python3 hct_nhap.py <thư mục anh_chatgpt/ho_chi_minh>
import sys,os,re,numpy as np
from PIL import Image,ImageDraw
G=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));K=HERE+'/tu_lieu_cg/'
def cat(m,dinh=0):   # bỏ lề ; trên hàng « dinh » giữ chỗ trong suốt (đỉnh nhà), dưới đó đặc
    i=Image.open(f'{G}/ho_chi_minh_{m}_mat_tien_sau.png').convert('RGBA');a=np.asarray(i.getchannel('A'))>200;r=np.where(a.sum(1)>40)[0];y0,y1=r[0],r[-1]+1
    L=np.array([np.where(x)[0][0] if x.any() else 9999 for x in a]);R=np.array([np.where(x)[0][-1] if x.any() else 0 for x in a]);s=slice(y0+(y1-y0)*3//10,y0+(y1-y0)*8//10);l,q=int(np.percentile(L[s],70)),int(np.percentile(R[s],30))
    j=np.asarray(i.crop((l+6,y0,q-5,y1))).copy();j[...,3]=np.where(j[...,3]>200,255,0)
    for y in range(dinh,j.shape[0]):
        t=j[y,:,3]>0
        if not t.all() and t.any(): x=np.where(t)[0];k=np.arange(len(t));j[y]=j[y,x[np.abs(k[:,None]-x).argmin(1)]]
    j[dinh:,:,3]=255;return Image.fromarray(j)
def ghi(m,i): i.save(K+f'E{m}_tuong.webp',quality=92,method=4,exact=True);RONG[m]=i.width
RONG={}
i=cat('S10');d=ImageDraw.Draw(i);d.rectangle((14,1262,508,1412),fill=i.getpixel((30,1255)));T=Image.new('RGBA',(i.width,i.height+540));T.paste(i.crop((0,0,i.width,630)),(0,0));T.paste(i.crop((0,90,i.width,i.height)),(0,630));ghi('S10',T)   # thiếu một tầng ; bỏ tên người, số điện thoại trên biển
i=cat('W01');ghi('W01',i.crop((0,0,1067,i.height)));ghi('W01B',i.crop((1068,0,i.width,i.height)))
i=cat('W04');ghi('W04B',i.crop((0,0,1027,i.height)));ghi('W04A',i.crop((1027,0,i.width,i.height)))
i=cat('W10');T=Image.new('RGBA',(377+702,i.height));T.paste(i.crop((815,0,1192,i.height)),(0,0));T.paste(i.crop((490,0,1192,i.height)),(377,0));ghi('W10A',T);ghi('W10B',i.crop((0,0,815,i.height)))
bc=lambda n,mau,song,ra=.95,k=1,h=.9:f"dict(lc=('{n}',{k},{h}),ra={ra},vien='{mau}',song='{song}')"
def bd(n,t,*a,**q): return [bc(*a,**q) if x in t else 'None' for x in range(2,n+1)]
W='W'
# mã : tên, rộng (m), màu, cũ, hàng điểm ảnh, cao từng tầng, đỉnh, biển và hộp nhô, ban công
N={
'S05':('Huyền Fashion, bảng đỏ',4,'#dedad2',.3,[0,590,1255],[4.2],2.4,[(0,600,W,772,0,.3)],[]),
'S06':('Xe đạp trẻ em, nhà trắng dải xanh',4.6,'#e6e4e0',.3,[0,65,420,705,1360],[4.3,2.9,3.25],.55,[(15,707,W,940,0,.35),(125,415,W,498,0,.35)],bd(3,())),
'S07':('GUCCII, nhà xanh da trời',4.2,'#9cc4e4',.25,[0,95,455,835,1420],[4.1,3.25,3.1],.8,[(0,842,W,1032,0,.3),(110,375,642,450,0,.3),(110,746,642,820,0,.3)],bd(3,())),
'S08':('Fujifilm Hữu Nghị, hai tầng',3.85,'#d8cba8',.55,[0,45,470,1345],[4.5,2.9],.35,[(0,482,W,805,0,.45)],['None']),
'S09':('LuxA Mobile, nhà cũ mái ngói',3.85,'#c8b48c',.75,[150,160,520,1262],[4.1,2.75],.1,[(0,540,W,815,0,.35)],['None']),
'S10':('Photocopy Vi tính, nhà kem bốn tầng',4.1,'#e2d0a4',.4,[0,90,630,1170,1650,2490],[4.2,3.2,3.3,3.15],.35,[(4,1690,W,1965,0,.3)],bd(4,())),
'S11':('Kính thuốc Hồng Cường, nhà vàng',4.9,'#dcae50',.5,[0,40,400,770,1055,1512],[4.35,3.3,3.35,3.1],.3,[(0,1060,W,1225,0,.4)],bd(4,(3,4),'ES11_lc','#c8a050','#d8b468')),
'S12':('Ảnh Thành Đông số 4',4.55,'#dcc4a4',.5,[0,90,500,832,1480],[4.7,3.35,3.4],.9,[(0,836,W,1105,0,.55)],bd(3,(3,),'EW17_lc','#c8a888','#d8c4a4')),
'S13':('Nhà vàng nâu đắp hoa, hàng xe đạp',6.6,'#d8a860',.45,[0,130,395,622,882,1090,1487],[4.4,3.25,3.45,3.3,3.2],1.6,[(8,1105,552,1210,0,.3)],bd(5,(2,3,4,5),'ES11_lc','#b8884c','#d0a058',ra=1.0)),
'S14':('Nhà góc trắng năm tầng, tiệm hoa',7,'#e6e6e2',.3,[0,150,385,622,868,1120,1493],[4.1,3.4,3.3,3.35,3.2],1.5,[],bd(5,(2,3,4,5),'ES14_tuong@0,1106,757,1180','#e0e0dc','#e8e8e4',ra=.7,h=.85)),
'W01':('King BBQ, nhà vàng ba tầng',13.6,'#dcac58',.5,[0,12,281,452,800],[4.7,3.4,3.5],.15,[(0,454,W,571,0,.45)],bd(3,())),
'W01B':('Trà sữa',4.4,'#c9c6bc',.4,[440,452,453,454,455,800],[4.7,3.4,3.3,3.2],.1,[(0,454,W,571,0,.45)],bd(4,())),
'W02':('Mykingdom, nhà đỏ',7.5,'#c8202a',.1,[0,30,480,1143],[4.9,3.5],.3,[(0,490,W,682,0,.3),(28,690,975,800,0,.2)],['None']),
'W04A':('Dãy nhà hồng, cửa cuốn xanh',7.6,'#dca4a0',.6,[0,100,400,680],[3.6,3.55],1.1,[(0,398,W,428,0,.45),(0,102,W,142,0,.45)],['None']),
'W04B':('Dãy nhà hồng, cửa sắt xanh',8.4,'#dca4a0',.6,[0,100,400,680],[3.6,3.55],1.1,[(0,398,W,428,0,.45),(0,102,W,142,0,.45)],['None']),
'W09':('Kem Đức Thái Hàn, nhà ống xanh nhạt',4.5,'#d8c8a0',.35,[0,200,505,730,912,1358],[4.0,2.75,3.2,3.3],1.6,[(0,915,W,1070,0,.4),(195,440,425,470,0,.4),(195,703,425,730,0,.4)],bd(4,())),
'W10A':('Nhà điện lực cũ, cửa xếp xanh',13.5,'#e0cfa4',.45,[0,125,410,700,1042],[4.1,3.7,3.7],.9,[(0,316,W,436,0,.6),(0,606,W,698,0,.6)],bd(3,())),
'W10B':('Điện lực thành phố, vách kính xanh',12,'#e0cfa4',.45,[0,125,410,700,1042],[4.1,3.7,3.7],.9,[(0,316,275,436,0,.6),(485,316,W,436,0,.6),(0,606,W,698,0,.6)],bd(3,())),
'W14':('Photocopy Vi tính, nhà xám',3.9,'#9ca0a8',.5,[0,125,463,760,985,1460],[3.9,3.0,3.3,3.5],.95,[(0,1005,W,1110,0,.35)],bd(4,())),
'W15':('Vest Âu, nhà hồng ban công',4.2,'#d89c9c',.4,[0,120,462,780,1050,1467],[4.05,3.15,3.3,3.3],1.2,[(0,1056,W,1198,0,.4)],bd(4,(2,3,4),'EW15_lc','#c88c8c','#d8a0a0')),
'W16':('Adam Store, nhà xanh ngọc năm tầng',10.4,'#58c0b0',.45,[0,165,395,640,885,1080,1447],[4.35,3.1,3.45,3.4,3.3],2.0,[(0,1082,W,1235,0,.5)],bd(5,(2,3,4,5),'EW16_lc','#4fa67c','#3f9c6c',k=2,ra=1.1)),
'W17':('Điện tử dân dụng, nhà kem',5,'#dcc8a0',.5,[0,255,640,1015,1468],[4.05,3.45,3.4],2.0,[(28,1040,537,1187,0,.3)],bd(3,(2,3),'EW17_lc','#cbb48c','#e0d0ac',ra=1.0)),
'W18':('Photocopy, nhà hồng đỉnh tam giác',4,'#dcc0a4',.45,[0,215,585,932,1167,1488],[3.7,2.7,3.35,3.3],1.7,[(0,1170,W,1278,0,.35)],bd(4,(3,4),'EW17_lc','#c89c90','#d8b8a4',ra=.9)),
'W19':('Nguyệt Anh, biển đỏ',4,'#dcc890',.6,[0,215,585,947,1415],[4.15,3.2,3.35],1.7,[(0,950,W,1143,0,.4)],bd(3,(2,3),'EW17_lc','#c8a878','#d8c08c',ra=.8)),
'W20':('Minilab Thành Đông, nhà thấp số 5',7.7,'#d8d2c0',.55,[900,908,1358],[4.3],.25,[(0,918,W,1073,0,.45)],[]),
}
for m,v in N.items():
    if m not in RONG: ghi(m,cat(m,v[4][1]))
R=[]
for m,(ten,rong,mau,cu,c,cao,dinh,bien,l) in N.items():
    w=RONG[m];h=Image.open(K+f'E{m}_tuong.webp').height;assert len(c)==len(cao)+2 and c==sorted(c) and c[-1]<=h,(m,c,h);b=[tuple(w if v=='W' else v for v in x) for x in bien]
    R.append(f" 'E{m}':dict(ten={ten!r},rong={rong},mau='{mau}',cu={cu},cat={c},cao={cao},dinh={dinh},chan=0.9,{f'bien={b},' if b else ''}l=[{','.join(l)}]),")
p=HERE+'/cg_nha.py';s=open(p).read();s=re.sub(r" 'E[SW]\d\d[AB]?':dict\(ten=.*\n",'',s);j=s.index('\n',s.rindex(" 'LE78':dict("))+1;open(p,'w').write(s[:j]+'\n'.join(R)+'\n'+s[j:]);print(len(R))
