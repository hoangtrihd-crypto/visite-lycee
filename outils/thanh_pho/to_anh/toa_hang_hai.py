# mẩu cửa của các tòa hạng hai (ảnh ChatGPT vẽ lại, thư mục toa_lon) : mỗi tòa một tờ anh/hh_<tên>.webp, tọa độ ghi vào v37/cong_trinh/hang_hai.js
from PIL import Image, ImageOps
import json,re
D='/mnt/user-data/uploads/anh_chatgpt/toa_lon/'; bo={}
def o(n): return bo.setdefault(n,Image.open(D+n+'.png').convert('RGB'))
def noi_duoi(I,v): # phần dưới bị lan can che : lấy lật phần trên
    T=I.crop((0,v,I.width,I.height)); R=Image.new('RGB',(I.width,I.height+T.height)); R.paste(I,(0,0)); R.paste(ImageOps.flip(T),(0,I.height)); return R
S={
 'bao_hiem':[('bao_hiem_than','cua',[(150,238,103,161),(283,370,103,161),(416,504,222,280)]),('bao_hiem_de','cua',[(260,345,204,250),(434,515,204,250),(66,178,688,783)]),
   ('bao_hiem_than','rong',[(566,971,109,188),(566,971,217,302)]),('bao_hiem_de','dai',[(310,480,580,642),(712,915,580,642)]),('bao_hiem_de','sanh',[(375,565,677,832),(790,1060,677,832)])],
 'truong_thanh':[('truong_thanh_thap','cua',[(499,623,103,160),(687,808,103,160),(499,623,224,281)]),('truong_thanh_thap','nho',[(319,354,92,141)]),('truong_thanh_thap','goc',[(28,112,92,163)]),
   ('truong_thanh_de','kinh',[(18+94*k,86+94*k,90,350) for k in range(0,22,2)])],
 'kim_bao':[('kim_bao_mat_chinh','cua',[(91,182,247,308),(316,408,247,308),(541,633,247,302)])],
 'khu_cong_nghiep':[('khu_cong_nghiep_mat_chinh','cua',[(360,505,240,322),(613,765,240,322),(1410,1557,240,322),(360,505,547,640)]),('khu_cong_nghiep_mat_chinh','rong',[(904,1268,240,322)]),('khu_cong_nghiep_mat_chinh','sanh',[(990,1182,553,684)])],
 'cong_chung':[('cong_chung_mat_chinh','cua',[(81,170,123,189),(1603,1692,123,189),(81,170,284,348)]),('cong_chung_mat_chinh','dai',[(252,482,740,825),(515,665,740,825)]),('cong_chung_mat_chinh','sanh',[(808,965,775,870)]),('cong_chung_mat_chinh','di',[(418,467,144,187,8)])],
 'mai_do':[('mai_do_nha_sau','cua',[(309,416,592,668),(334,391,592,668)]),('mai_do_day_truoc','cua',[(325,456,393,490),(335,421,393,490)])],
 'chinh_sach':[('chinh_sach_mat_chinh','chop',[(564,630,206,337),(692,758,206,337),(601,741,475,624)]),('chinh_sach_mat_chinh','cua',[(156,394,206,311),(1786,2020,206,311)]),('chinh_sach_mat_chinh','sanh',[(1006,1169,475,698)]),('chinh_sach_mat_chinh','cuon',[(142,402,474,698)]),
   ('chinh_sach_nha_ba_tang','nau',[(620,749,100,232)])],
 'phuc_hoi':[('phuc_hoi_mat_chinh','cua',[(230,302,211,283),(463,541,211,283),(610,712,211,283),(463,541,386,456)]),('phuc_hoi_mat_chinh','cao',[(840,928,123,260),(1248,1332,123,260)]),('phuc_hoi_mat_chinh','giua',[(1005,1170,123,255),(1005,1170,320,488)]),
   ('phuc_hoi_mat_chinh','dai',[(77,214,570,655),(237,371,570,655),(805,918,570,655)]),('phuc_hoi_mat_chinh','sanh',[(1005,1165,585,700)])],
 'phuong':[('phuong_nha_vom','cua',[(93,222,118,227),(1957,2085,118,227),(93,222,328,436)]),('phuong_nha_vom','di',[(347,424,119,203,34),(753,829,119,203,34)])],
 'nga_nam':[('nga_nam_kinh_goc','kinh',[(782+107*k,884+107*k,92,280) for k in range(5)]+[(110+98*k,200+98*k,96,280) for k in (0,2)]),('nga_nam_mam_non','cua',[(167,537,185,372),(1040,1260,558,718),(937,1280,185,372)]),('nga_nam_xe_dap','cua',[(200,470,100,196)])],
}
KQ={}
for ten,L in S.items():
    M=[]
    for f,k,Q in L:
        for q in Q:
            I=o(f).crop((q[0],q[2],q[1],q[3])); I=noi_duoi(I,q[4]) if len(q)>4 else I
            if ten=='mai_do': I=I.point(lambda v:min(255,int(v*1.45+6)))
            if k=='kinh' and ten=='truong_thanh': I=Image.blend(I,Image.new('RGB',I.size,(150,205,235)),.3)
            M.append((k,I))
    P=[];R={};ke=[];rong=1024
    for k,i in sorted(M,key=lambda q:-q[1].height):
        w,h=i.width+4,i.height+4
        for s in ke:
            if s[2]>=h and s[1]+w<=rong: break
        else: s=[sum(q[2] for q in ke),0,h]; ke.append(s)
        P.append((i,s[1],s[0])); R.setdefault(k,[]).append([s[1]+1,s[1]+i.width-1,s[0]+1,s[0]+i.height-1]); s[1]+=w
    H=sum(q[2] for q in ke); W=Image.new('RGB',(rong,H),(150,150,150)); [W.paste(i,(x,y)) for i,x,y in P]; W.save(f'v37/cong_trinh/anh/hh_{ten}.webp',quality=88,method=6); KQ[ten]=dict(H=H,**R); print(ten,W.size)
f='v37/cong_trinh/hang_hai.js'; s=open(f).read(); d='const TO = '+re.sub(r'"(\w+)"',r'\1',json.dumps(KQ))+';   // to_anh/toa_hang_hai.py\n'
open(f,'w').write(re.sub(r'const TO = .*\n',lambda _:d,s))
