"""Đặt 19 nhà Thanh Niên (mô hình GLB của anh LE nhờ ChatGPT dựng) vào map. python3 dat.py <v37>
Vị trí đo bằng giao tia nhìn từ 2 - 6 ảnh Street View 6/2025 (sai chừng 0,5 m), cao đo trên ảnh ; bề rộng kéo theo số đo vì số của GPT là ước lượng.
Ghi v37/cong_trinh/thanh_nien/dat.json (nhà, khối thô phải bỏ, phần khối còn lại) và v37/nha/thanh_nien.json (cửa hàng thấp xen giữa, dựng bằng thông số)."""
import json,sys,math
from shapely.geometry import Polygon,box
V=sys.argv[1];M=39.37;J=json.load(open(V+'/tp/thanh_pho.json'));S=json.load(open(V+'/cong_trinh/thanh_nien/nha.json'))
# bề rộng và chỗ đứng theo vách đo trên dãy ảnh cả phố (day_anh_cac_pho/thanh_nien_bac), 28/12/2026 : anh LE giữ 19 nhà này, x dời về đúng hàng mặt tiền của dãy (quy_hoach.json), nhà khối chồng lên đã bỏ
# mã : x mặt tiền, y nam, y bắc, cao tới đỉnh (m), sâu (m), hướng (1 : bên tây, nhìn ra phía đông)
NHA={'01':(1096,6562,6753,4.65,8,1),'02':(760,7075,7318,13.6,9,1),'03':(735,7320,7482,13.7,9,1),'04':(949,7692,8214,15,12,1),
'05':(961,11214,11338,15.5,13,1),'06':(965,11338,11545,14.9,12,1),'07':(970,11545,11745,9.7,12,1),
'08':(1021,13606,14086,22.5,15,1),'09':(1022,14086,14301,21.3,13,1),'10':(1023,14301,14776,21.8,14,1),'12':(1033,15490,16196,11.3,14,1),'11':(1046,16196,16716,26,14,1),
'14':(1108,20105,20280,19.9,14,1),'13':(1121,20605,21164,21.5,16,1),
'17':(2487,23119,23738,10.8,11,-1),'16':(2479,23738,23874,11.5,10,-1),'15':(2479,23874,24138,15.8,11,-1),'19':(3130,27090,27575,14.9,8,-1),'20':(2551,29213,29603,15.1,10,-1)}
BO={'GNA9H2','L8FDS3','GDD7L2','WHEJ25','83HF7D'}   # chỗ này ngoài thật là sân trống trước nhà 19 ; siêu thị một tầng
def o(k): x,a,b,_,d,s=NHA[k]; return box(min(x,x-s*d*M),a,max(x,x-s*d*M),b)
FP={k:o(k) for k in NHA};them=[];bo=[]
# cửa hàng thấp : mã, x, y nam, y bắc, sâu, thông số
son=lambda m:['son',m]
QUAN=[('TN_DO',1092,6991,7070,9,dict(t=1,cao=[3.3],mau='#8a3a32',cu=.7,t1=dict(cua=dict(k='tuong'),do=['khong']),l=[],mai=dict(k='ton',m='#7a3230'))),
('TN_92',1090,7328,7500,8.4,dict(t=1,cao=[4.1],mau='#e8e8e4',cu=.3,t1=dict(op=son('#e4e4de'),cua=dict(k='cuon',m='#b8b498'),bien=dict(chu='QUÁN HÀN QUỐC',nen='#f4f4f0',m='#26282c',font='dam',cao=1.2),mai=dict(k='bat',m='#2a62b0',ra=1.5),cay=['chau']),l=[],mai=dict(k='ton',m='#3a6a9a'))),
('TN_90',1070,7504,7688,8,dict(t=1,cao=[3.7],mau='#1f6a4c',cu=.35,t1=dict(op=son('#1f6a4c'),cua=dict(k='cuon',m='#c8b890'),bien=dict(chu='GIẢI KHÁT',nen='#eef0ec',m='#1f6a4c',font='dam',cao=1),cay=['chau']),l=[],mai=dict(k='ton',m='#2f7a5a'))),
('TN_WM',950,14790,15180,14,dict(t=1,cao=[4.6],mau='#d8d4c8',cu=.2,t1=dict(op=['alu','#c81f28'],cua=dict(k='kinh',m='#5a6464'),bien=dict(chu='SIÊU THỊ MINI',nen='#d2222a',m='#ffffff',font='dam',cao=1.3)),l=[],mai=dict(k='ton',m='#8a9498'))),
('TN_30',945,15184,15486,13,dict(t=1,cao=[4],mau='#a83a34',cu=.5,t1=dict(op=son('#b03a34'),cua=dict(k='cuon',m='#c8ccce'),bien=dict(chu='BÁNH NGỌT',nen='#b8262c',m='#ffe9a0',font='dam',cao=.8),mai=dict(k='ton',m='#8e3230',ra=1.2)),l=[],mai=dict(k='ton',m='#7a3a38')))]
FQ={q[0]:box(q[1]-q[4]*M,q[2],q[1],q[3]) for q in QUAN};CAM=list(FP.values())+list(FQ.values())
for c in J['cells'].values():
  for x,y,w,d,a,h,m,ma in c['k']:
    if ma in BO: bo.append(ma); continue
    P=Polygon([(x+i*w/2*math.cos(a)-j*d/2*math.sin(a),y+i*w/2*math.sin(a)+j*d/2*math.cos(a)) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))])
    H=[f for f in CAM if f.intersection(P).area>200]
    # khối đứng chắn trước nhà
    H+=[f for k,f in FP.items() if f not in H and P.intersection(box(f.bounds[2] if NHA[k][5]>0 else f.bounds[0]-300,f.bounds[1]+10,f.bounds[2]+250 if NHA[k][5]>0 else f.bounds[0],f.bounds[3]-10)).area>200]
    if not H: continue
    bo.append(ma);tay=x<1500;ys=sorted({P.bounds[1],P.bounds[3],*[min(max(v,P.bounds[1]),P.bounds[3]) for f in H for v in(f.bounds[1],f.bounds[3])]})
    for y0,y1 in zip(ys,ys[1:]):
      if y1-y0<60: continue
      L=[f for f in H if f.bounds[1]<y1-1 and f.bounds[3]>y0+1];g=box(-1e5,y0+2,1e5,y1-2)
      if L: g=g.intersection(box(-1e5,-1e5,min(f.bounds[0] for f in L)-3,1e5) if tay else box(max(f.bounds[2] for f in L)+3,-1e5,1e5,1e5))
      q=P.intersection(g)
      if q.is_empty or q.area<90*90 or q.bounds[2]-q.bounds[0]<70: continue
      them.append(dict(p=[[round(u,1),round(v,1)] for u,v in list(q.exterior.coords)[:-1]],h=h,g=0,m=['xam','be','cam','mo'][m%4],ma='TNK_'+ma+str(len(them))))
# mảnh khối cũ nằm đè lên mặt tiền dãy đông (nhà thông số đã có ở đó) : bỏ ; khối nam nhà 17 : lùi về thẳng dãy
them=[e for e in them if e['ma'][4:10] not in ('CELDGG','3KA7AS','DP38UM')]
for e in them:
    if e['ma'].startswith('TNK_T3S6RL'): e['p']=[[max(x,2495),y] for x,y in e['p']]
print('bỏ',bo,'còn lại',len(them))
QP=[dict(p=[[x,a],[x,b],[round(x-d*M,1),b],[round(x-d*M,1),a]],h=round(N['cao'][0]*M),g=0,m='xam',ma=k) for k,x,a,b,d,N in QUAN]
json.dump(dict(nha=NHA,bo=bo,da=[e for e in QP+them if e['ma'][4:10] not in ('WCKCBS','ZLA8N8') and e['ma']!='TNK_GWGQWT5']),open(V+'/cong_trinh/thanh_nien/dat.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(dict(ten='Đường Thanh Niên',truc=[[1364,6500],[1364,30000]],nha=[dict(ma=k,**N,rong=round((b-a)/M,2)) for k,x,a,b,d,N in QUAN]),open(V+'/nha/thanh_nien.json','w'),ensure_ascii=False,indent=0)
C=json.load(open(V+'/tp/cot.json'))['cot'];VI=json.load(open(V+'/tp/via.json'))
from shapely.geometry import Point
for n,L in(('cột',[(i,q[1],q[2]) for i,q in enumerate(C)]),('cây',[(i,q[0],q[1]) for i,q in enumerate(VI['that'])])):
  print(n,[(i,x,y) for i,x,y in L if any(f.buffer(15).contains(Point(x,y)) for f in CAM)])
print('cây hàng',[q for q in VI['cay'] if any(f.buffer(30).contains(Point(q[0],q[1])) for f in CAM)])
