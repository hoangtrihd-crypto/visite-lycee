# đợt 3 (ảnh ChatGPT, thư mục nha_dep_3) : Bắc Sơn, Cung thiếu nhi, Thống Nhất. Mỗi khu một tờ rộng 2048, anh/hh_<tên>.webp ; tọa độ ghi vào v37/cong_trinh/mang_tuong.js
# MAU : loại -> [(file, thu nhỏ, u0, u1, v trên, v dưới)] ; MANG : mảng tường có ô cửa, trụ, gờ (điểm ảnh gốc) để dựng nổi 3D
from PIL import Image
import json,re
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_3/'; bo={}
def o(n): return bo.setdefault(n,Image.open(D+n+'.png').convert('RGB'))
MAU={
 'bac_son':{'chop':[('bs30_tuong',1,126,350,110,446),('bs30_tuong',1,655,880,110,446)],'chan30':[('bs30_rao',.7,250,1740,500,775)],'tru30':[('bs30_rao',.7,45,215,60,770)],
   'cua45':[('bs45_mat',.8,385,838,268,612)],'di45':[('bs45_mat',.8,425,800,755,1270)],'da45':[('bs45_mat',.7,12,380,330,1262)],'chan45':[('bs45_rao',.7,200,1335,600,1000)],'tru45':[('bs45_rao',.7,45,180,70,1005)],
   'di16':[('bs16_hien',.8,74,326,106,702),('bs16_hien',.8,940,1210,106,702)],'cs16':[('bs16_hien',.8,526,786,106,522),('bs16_hien',.8,1408,1672,106,522)]},
 'cung_thieu_nhi':{'cua':[('ctn_day_dai',1,68,222,78,300),('ctn_day_dai',1,398,549,78,300),('ctn_day_dai',1,1008,1160,418,640),('ctn_day_dai',1,702,856,753,975)],
   'rong':[('ctn_nha_chinh',.9,100,538,90,344),('ctn_nha_chinh',.9,676,1112,522,772),('ctn_nha_chinh',.9,1240,1678,90,344)]},
 'thong_nhat':{'cua':[('tnhc_cua',.5,390,1152,34,952)],'di':[('tnhc_cua_di',.6,286,1256,50,1000)],'kinh':[('tnhc_kinh',.7,60,818,74,1738)],
   'xcua':[('tnx_tuong',1.6,190,290,182,302),('tnx_tuong',1.6,1180,1280,182,302)],'xdi':[('tnx_tuong',1.6,506,604,182,322),('tnx_tuong',1.6,1504,1596,188,322)],'xkinh':[('tnx_kinh',.7,40,935,30,1592)],
   'skinh':[('tns_mat',.8,152,664,205,648),('tns_mat',.8,1506,2020,205,648)],'sdi':[('tns_mat',.8,868,1306,205,705)],
   'kk':[('tnk_duoi',.8,356,640,304,664),('tnk_duoi',.8,742,1026,304,664),('tnk_duoi',.8,1116,1368,304,664),('tnk_duoi',.8,1458,1606,304,664),('tnk_duoi',.8,1806,2056,304,664)],'ktren':[('tnk_tren',.8,66,304,160,858),('tnk_tren',.8,1476,1712,160,858)],
   'gv':[('tnv_cua',.35,112,912,106,1346),('tnv_tuong',.8,130,482,60,316)],'sanh':[('tnv_sanh',.6,86,1690,100,832)]},
}
MANG={  # file, thu nhỏ, khung (u0,u1,v0,v1), ô cửa, trụ đứng (u0,u1,nhô), gờ ngang (v0,v1,nhô)
 'bac_son':{'b30':('bs30_tuong',.75,(0,1536,0,1024),[(126,350,110,446),(655,880,110,446),(1184,1410,110,446),(126,350,642,972),(655,880,642,972),(1184,1410,642,972)],[],[(542,566,.1)]),
   'tr30':('bs30_tret',.65,(0,1774,84,880),[(86,464,130,875),(700,1082,130,875),(1316,1690,130,875)],[],[]),
   'c20':('bs20_canh',.75,(0,1448,0,1086),[(u,u+290,v,v+185) for u in (238,926) for v in (118,476,816)],[(14,64,.14),(694,750,.14),(1386,1436,.14)],[(388,410,.12),(732,756,.12),(0,50,.3)]+[]),
   'g20':('bs20_giua',.8,(0,1024,0,1536),[(114,242,234,464),(780,912,234,464),(114,242,712,948),(780,912,712,948),(270,750,1148,1518)],[(6,70,.16),(956,1020,.16)],[(1046,1076,.16),(598,618,.1),(10,66,.3)])},
 'cung_thieu_nhi':{'vang':('ctn_day_dai',.8,(0,1536,0,1024),[(u,u+154,v,v+224) for u in (68,396,702,1008,1326) for v in (76,416,752)],[],[(352,380,.14),(694,722,.14),(0,44,.2)]),
   'cam':('ctn_nha_chinh',.8,(0,1774,0,887),[(u,u+440,v,v+254) for u in (98,674,1238) for v in (88,520)],[(0,50,.24),(568,634,.24),(1136,1200,.24),(1718,1774,.24)],[(450,476,.14)])},
 'thong_nhat':{'khoang':('tnhc_khoang',.8,(0,1024,192,1536),[(u,u+188,v,v+228) for u in (190,642) for v in (288,722,1150)],[(22,76,.1),(490,536,.1),(944,1002,.1)],[(610,648,.16),(1034,1074,.16),(1480,1536,.2)]),
   'tren':('tnv_tuong',.9,(20,1700,48,512),[(u,u+148,60,316) for u in (130,334,684,888,1246,1450)],[],[(452,508,.12)]),'duoi':('tnv_tuong',.9,(20,1700,518,905),[(u,u+148,536,774) for u in (130,334,684,888,1246,1450)],[],[])},
}
KQ={};KM={}
for ten in MAU:
    M=[]
    for k,L in MAU[ten].items():
        for f,s,a,e,c,d in L: I=o(f).crop((a,c,e,d)); M.append((k,I.resize((int(I.width*s),int(I.height*s)),Image.LANCZOS)))
    KM[ten]={}
    for k,(f,s,(a,e,c,d),lo,tru,go) in MANG[ten].items():
        I=o(f).crop((a,c,e,d)); M.append((k,I.resize((int(I.width*s),int(I.height*s)),Image.LANCZOS))); X=lambda u:round((u-a)/(e-a),4); Y=lambda v:round((v-c)/(d-c),4)
        KM[ten][k]=dict(lo=[[X(p),X(q),Y(r),Y(t)] for p,q,r,t in lo],tru=[[X(p),X(q),n] for p,q,n in tru],go=[[Y(p),Y(q),n] for p,q,n in go])
    P=[];R={};ke=[];rong=2048
    for k,i in sorted(M,key=lambda q:-q[1].height):
        w,h=i.width+4,i.height+4
        for s in ke:
            if s[2]>=h and s[1]+w<=rong: break
        else: s=[sum(q[2] for q in ke),0,h]; ke.append(s)
        P.append((i,s[1],s[0])); R.setdefault(k,[]).append([s[1]+1,s[1]+i.width-1,s[0]+1,s[0]+i.height-1]); s[1]+=w
    H=sum(q[2] for q in ke); W=Image.new('RGB',(rong,H),(150,150,150)); [W.paste(i,(x,y)) for i,x,y in P]; W.save(f'v37/cong_trinh/anh/hh_{ten}.webp',quality=86,method=6); KQ[ten]=dict(W=rong,H=H,**R); print(ten,W.size)
g=lambda d:re.sub(r'"(\w+)"',r'\1',json.dumps(d,separators=(', ',': ')))
f='v37/cong_trinh/mang_tuong.js'; s=open(f).read(); d='const TO = '+g(KQ)+';   // to_anh/toa_mang.py\nconst MO = '+g(KM)+';\n'
open(f,'w').write(re.sub(r'const TO = .*\nconst MO = .*\n',lambda _:d,s))
# ngói cam, tôn xanh : hai tờ riêng, lặp lại trên mặt mái
o('ctn_mai_ngoi').crop((8,20,1528,1010)).resize((1024,668),Image.LANCZOS).save('v37/cong_trinh/anh/mai_ngoi_cam.webp',quality=84); o('ctn_mai_xanh').resize((768,512),Image.LANCZOS).save('v37/cong_trinh/anh/mai_ton_xanh.webp',quality=84)
