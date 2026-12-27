#!/usr/bin/env python3
# vong7_cay.py : cây, cột, biển, tủ của Hồng Quang, Hoàng Hoa Thám, Đoàn Kết, Cựu Khê, Thanh Niên bắc, Trần Hưng Đạo đông.
# d (đơn vị map dọc tim) đọc trên dãy ảnh dài nắn ở mép bó vỉa ; T = trái theo chiều tim, P = phải. Ghi vào 'cay', 'do_vat', 'day_dien' của vong4 / vong7_so_do.json, chạy lại được nhiều lần.
# '~' trước một dãy = ước đoán (điểm chụp cách nhau 30 m nên có khoảng không nhìn thấy, trồng tiếp theo đúng nhịp cây hai bên).
import json,math,os,random,re
import numpy as np, shapely
from shapely.geometry import Polygon,Point
G=os.path.dirname(os.path.abspath(__file__));M=39.37;TP=json.load(open(G+'/../../v37/tp/thanh_pho.json'))
N=shapely.union_all(shapely.polygons(np.concatenate([np.array(c['n'],float).reshape(-1,3,2) for c in TP['cells'].values() if c['n']])))
S={v:json.load(open(f'{G}/{v}_so_do.json')) for v in('vong4','vong7')}
SAO,XC,LX,BC,TUIM,CV,NON,TAN,BANG=('sấu / sao đen thân thẳng tán thưa',7.5,5),('xà cừ cổ thụ tán rất rộng',14,12),('lim xẹt tán rộng',9,8),('muồng hoàng yến hoa vàng (thân mảnh, tán rộng)',7,6),('bằng lăng hoa tím',6.5,5.5),('cau vua',9,4),('cây non mới trồng',4.5,2.6),('cây tán rậm',7,6),('bàng lá to',7,6)
def nh(s): return ([int(x) for x in s.replace('~','').split()],'~' in s)
# phố, bên, cách bó vỉa (m), loại, các d
CAY=[
('hong_quang','P',1.1,SAO,nh('190 940 1435 1790 2070 3190 3480 3735 4030 4520 5010 5350 5820 6090 6290 6560 6840 8685 10260 10580 10920 11240 12390 12620 12950 13710 14030 14745 14985')),
('hong_quang','P',1.1,NON,nh('615 11610 11870 12130 14380 20175 23245 23595')),
('hong_quang','P',1.4,XC,nh('7790 7990 8140 8330 9140 9990')),
('hong_quang','P',.8,TAN,nh('15895 16205 16530 16825 17900 18180 18320 18700 19020 19290 19590 19840 20545 20665 20725 20985 21060 21560 22085 22380 22670 22710 23920 24230 24470 24655 24750 25150 25635 25950 26350 26805')),
('hong_quang','P',.8,NON,nh('15660 20780')),
('hong_quang','T',1.2,SAO,nh('300 495 790 1640 1860 2150 2440 2670 2730 2960 3410 3735 4030 4335 4570 4845 6045 6400 6800 7200 7790 8115 8385 8960 9115 9380 10085 10470 10865 11200 12870 13200 13600 13980 14210 14485 14690 15000')),
('hong_quang','T',1.2,NON,nh('7590 26620')),('hong_quang','T',1.4,XC,nh('5710 12490 21530')),
('hong_quang','T',.8,TAN,nh('15215 15455 15700 16255 16500 17115 17390 17650 17745 18160 18435 18465 18690 19000 19295 19560 21005 21150 22080 22120 22395 22685 22980 23200 23285 23960 24435 24585 24820 24965 25565 25915 27090')),
('hong_quang','T',.8,NON,nh('23580')),
('hoang_hoa_tham','T',.8,TAN,nh('-310 -90 225 675 1155 1455 1760 2035 2265 2560 2785 2830 3340 3630 3950 4235 4560 4870 5145 5450 5990 6200 6620 7455 8240 8590 9240 9465 9840 10090 10230 10370 10485 10570 10745')),
('hoang_hoa_tham','P',.8,TAN,nh('5150 5440 6130 7040 7535 7810 8110 8345 8620 9490 9700 9760 9940 10110 10570 11095')),
('hoang_hoa_tham','P',4.5,XC,nh('3060 3320 4200 6740 6820')),
('hoang_hoa_tham','P',7,TAN,nh('20 420 800 1060 1480 1870')),('hoang_hoa_tham','P',9,LX,nh('230 600 980 1320 1640 2130 4930')),('hoang_hoa_tham','P',11,CV,nh('985 1190')),
('tran_hung_dao_dong','P',.9,TAN,nh('-150 0 625 805 1010 1175 1400 3180 12985 11600 11395')),
('tran_hung_dao_dong','P',1.1,XC,nh('1935 4960 7430 8870')),
('tran_hung_dao_dong','P',1.1,LX,nh('2150 4390 4680 7760 8075 8265 8380 8550 9050 9165 12560 12750 12850 13405 13600 13690')),
('tran_hung_dao_dong','T',.9,BC,nh('-1390 -1270 -1060 -960 -880 -800 -230 -70 535 605 760 1150 1320 1385 1550 1700 1960 2160 2350 2540 2605 2775 3425 3575 3730 3815 3855 4010 4250 4400 4650 4835 5085 5230 5505 5630 5910 6065 6400 6615 7370 7545 7935 8100 8350 8505 8745 9010 9130 9310 9455 9500 9665 9770 10030 10130 10290 10665 10840 10920 11075 11330 11415 11600 11745 11900 12705 12845 12950 13335 13440')),
('tran_hung_dao_dong','T',.9,NON,nh('9920 10420')),
('thanh_nien_bac','T',.9,TAN,nh('100 725 815 1075 2215 4255 4565 4975 5990 6620 7065 7520 8105 9130 9390 9600 9700 10800 10880 11060 11840 11930 12060 12220 12660 13100 13230 13425 14330 14450 15050 15330 15730 16170 16290 19390')),
('thanh_nien_bac','T',.9,TUIM,nh('330 430 1440 1490 5640 5730 18440 18480')),('thanh_nien_bac','T',.9,NON,nh('2630 3510 10000 11480 13720')),('thanh_nien_bac','T',1.4,CV,nh('10250')),
('thanh_nien_bac','P',1.6,TAN,nh('160 290 420 1345 1440 1515 1605 2500 2630 2690 2810 2865 3770 3885 4035 4140 4930 5020 5085 5215 5380 6090 6190 6230 6330 6450')),
('thanh_nien_bac','P',1.6,TAN,nh('~ 570 720 870 1020 1180 1760 1920 2080 2240 2380 3010 3160 3310 3460 3610 4290 4440 4600 4760 5530 5680 5830 5970 6600 6750 6900 7050 7200')),
('thanh_nien_bac','P',.9,TAN,nh('9400 9600 9700 9760 10840 12220 15720 16790 16960 18125')),('thanh_nien_bac','P',.9,TUIM,nh('11000 11930 11970')),('thanh_nien_bac','P',.9,NON,nh('13270 13440')),
('doan_ket','P',.7,TAN,nh('910 9075 10665 11150 12765 13000 13860 17060 19420 20190 20620 21100 22930 23445 24300 24970 25290 27205')),('doan_ket','P',.7,NON,nh('27030')),
('doan_ket','T',1.6,BC,nh('480 560')),('doan_ket','T',1.6,XC,nh('690 1880 4490 6720 10230 19680 21995')),
('doan_ket','T',1.6,LX,nh('1990 2930 3210 4080 4360 5555 5640 6640 7680 7835 8870 8960 9100 9215 10030 10435 12610 13680 13760 15170 15300 16025 16260 16480 17280 17430 17590 17665 18380 18550 18720 19870 19940 20985 22205 23310 23445 24405 24630 25650 25790 25910 26975 27860 28060 28300')),
('doan_ket','T',3.5,CV,nh('2060 3150 4195 5390 8030 8115 14870 20920 22130')),('doan_ket','T',2.2,NON,nh('12740 24540 26830')),('doan_ket','T',2,('cây xén hình cột (hoàng nam)',2.6,1.2),nh('11300 11380 11450 11530 11600 13810 13880 13950 14020 14080')),
('doan_ket','T',2,LX,nh('~ 1000 1250 1500 2300 2550 2720 3500 3750 4700 4950 5180 5900 6150 6400 7000 7250 7480 8400 8650 9550 9800 10700 10950 11900 12150 12400 13000 13250 13480 14300 14560 15600 15850 16750 17000 17900 18150 18950 19200 19450 20300 20550 21300 21550 21800 22500 22750 23000 23750 24000 24850 25100 25350 26150 26400 26620 27300 27550')),
('cuu_khe','P',1.2,TAN,nh('980 1150 1770 1930 2545 2650 2760 3315 3730 4035 4790 8195 8960 9075 9200 9760 9880 10560 10640 10700')),('cuu_khe','P',1.2,TAN,nh('~ 800 1310 1470 1620 2090 2240 2400 2900 3050 3180 3480 3620 7650 7800 7950 8080 8330 8480 8640 8800 9330 9480 9620 10020 10160 10300 10430')),
('cuu_khe','P',1,CV,nh('4430 4620 4850 5095 5290 6250 6480 6680 6900')),('cuu_khe','P',1,CV,nh('~ 5490 5690 5890 6070')),
('cuu_khe','T',2,SAO,nh('1790 1900 2605 2690 3415 4225 4940 5090 5785 5910 6730 7315 7425 8130 8225 8355 9025 9120 9800 9930')),('cuu_khe','T',2,SAO,nh('~ 2050 2190 2330 2470 2830 2970 3110 3260 3560 3700 3840 3980 4110 4370 4510 4650 4790 5230 5370 5510 5650 6050 6190 6330 6470 6600 6870 7010 7160 7570 7710 7850 7990 8490 8630 8770 8900 9260 9400 9540 9670 10070 10210 10350 10490 10630')),
]
# phố, bên, cách bó vỉa, mẫu, hướng biển thêm (độ, 0 = quay dọc phố), các d ; '~' = ước đoán
VAT=[
('hong_quang','P',.6,'den_xanh_doi_tron',nh('10')),('hong_quang','P',.5,'bien_p',nh('265')),('hong_quang','P',.9,'tu_lon',nh('6980 15640 16950')),('hong_quang','P',.7,'cot_vuong',nh('21135 22175 23280 26970 27090')),('hong_quang','P',.6,'bien_pho',nh('27010 15180')),
('hong_quang','T',.6,'bien_p',nh('15000')),('hong_quang','T',.6,'bien_di_bo',nh('12370 20900')),('hong_quang','T',.9,'tram',nh('16350')),('hong_quang','T',.8,'cot_vuong',nh('20390 20600')),('hong_quang','T',1.4,'tu_lon',nh('1440 5810 14520 16080')),('hong_quang','T',2.6,'nha_cho',nh('3200')),
('hong_quang','P',.6,'cot_vuong',nh('~ 17000 18100 19200 20100 24350 25600')),
('hoang_hoa_tham','T',.6,'den_xanh_can',nh('630 1850 3050 4455 5790 7035 8250 9505')),('hoang_hoa_tham','P',.6,'den_xanh_can',nh('95 1375 2760 4085 5475 8190')),('hoang_hoa_tham','P',.6,'den_xanh_can',nh('~ 6830')),
('hoang_hoa_tham','T',.6,'bien_di_bo',nh('6030')),('hoang_hoa_tham','T',1,'tu_nho',nh('6055')),('hoang_hoa_tham','T',.9,'pa_no_nho',nh('10120')),('hoang_hoa_tham','P',.6,'cot_tron',nh('9035 9475 10340')),('hoang_hoa_tham','P',.6,'den_tin_hieu_can',nh('10490 11080')),('hoang_hoa_tham','T',2.2,'tu_lon',nh('1960')),
('tran_hung_dao_dong','P',.6,'den_xanh_doi_tron',nh('400')),('tran_hung_dao_dong','T',.6,'den_xanh_doi_tron',nh('-1430 -20')),('tran_hung_dao_dong','P',2.6,'nha_cho',nh('4870')),('tran_hung_dao_dong','T',2.6,'nha_cho',nh('2080')),('tran_hung_dao_dong','T',1.2,'tu_lon',nh('11160 11945')),('tran_hung_dao_dong','T',.7,'cot_vuong',nh('13185 13330')),('tran_hung_dao_dong','P',.7,'cot_vuong',nh('11750')),('tran_hung_dao_dong','T',.6,'bien_pho',nh('13240')),('tran_hung_dao_dong','T',2,'pa_no_nho',nh('-290')),
('thanh_nien_bac','P',.6,'den_xanh_can',nh('7720 10850 13140 19310')),('thanh_nien_bac','T',.6,'den_xanh_can',nh('7555 13760 18110')),('thanh_nien_bac','T',.6,'bien_di_bo',nh('7345')),('thanh_nien_bac','T',.6,'bien_tai',nh('11190 13040 13950 15960 16105 18265 19305')),('thanh_nien_bac','P',2.6,'nha_cho',nh('12080')),('thanh_nien_bac','P',.7,'cot_vuong',nh('14690 13530 16900 19140')),('thanh_nien_bac','P',.6,'bien_pho',nh('11050')),('thanh_nien_bac','T',.8,'cot_vuong',nh('15785 16175')),
('doan_ket','P',.4,'cot_vuong',nh('2325 23730 24190 24610 27310')),('doan_ket','P',.4,'cot_vuong',nh('~ 1300 3450 4600 5700 6850 8000 9250 10350 11500 12600 13650 14800 15900 17000 18150 19250 20350 21500 22600 25900 28300')),
('doan_ket','T',.6,'den_kem',nh('1815 2980 4530 9115 13855 18450 20060 22300 23210 25940 27075 28105')),('doan_ket','T',.6,'den_kem',nh('~ 5700 6800 7950 10300 11500 12650 15000 16200 17300 24550')),('doan_ket','T',.6,'bien_pho',nh('28125')),
('cuu_khe','P',.8,'cot_vuong',nh('355')),('cuu_khe','P',.8,'den_kem',nh('2510 3640 4380 4700 6730 10575')),
]
VAT=[(p,s,o,m,d) for p,s,o,m,d in VAT]
# bồn cỏ dọc bó vỉa Hồng Quang : đoạn cỏ [d0, d1] (đứt ở lối vào nhà), rộng 2,3 m ; bụi xén nằm giữa bồn
BON={('hong_quang','P'):[(340,1150),(1330,3250),(3470,5470),(5760,6900),(7090,7900),(8420,8950),(9080,9330),(9640,13080),(13620,14880)],('hong_quang','T'):[(1190,1590),(1660,3090),(3420,4690),(4830,5320),(5660,6270),(7530,7760),(8080,8230),(9000,9060),(9290,9440),(9880,11730),(12300,12660),(12870,13120)]}
XEN={('hong_quang','P'):[(420,560),(700,900),(1480,1700),(2280,2560),(3040,3170),(3540,3700),(5960,6200),(6350,6480),(6560,6780),(7130,7400),(10480,10600),(10700,10900),(11330,11470),(12000,12250),(12740,12860),(13980,14120),(14450,14600)],('hong_quang','T'):[(1390,1560),(1780,1840),(2020,2130),(2200,2400),(2480,2620),(3480,3620),(3860,4000),(4440,4540),(6060,6250),(7560,7720),(9940,10060),(10160,10280),(10360,10450),(10560,10700),(10740,10840),(11130,11260),(11360,11450),(11580,11720),(12980,13080)]}
def noi(v,k): return next(q['pho'][k] for q in S.values() if k in q['pho'])
R=random.Random(7);dem={}
for k in {e[0] for e in CAY}:
  p=noi(S,k);T=np.array([e[:2] for e in p['truc']],float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(T,axis=0).T))];C=p['mat_cat'];D=[c[0]*M for c in C]
  def cho(d,s,o):
    i=min(max(np.searchsorted(L,d)-1,0),len(L)-2);f=(d-L[i])/(L[i+1]-L[i]);u=(T[i+1]-T[i])/(L[i+1]-L[i]);q=T[i]+(T[i+1]-T[i])*f;w=(np.interp(d,D,[c[1 if s=='T' else 2] for c in C])+o)*M*(1 if s=='T' else -1);return q[0]-u[1]*w,q[1]+u[0]*w,math.degrees(math.atan2(u[0],u[1]))%360
  lo,hi=-60,L[-1]+60
  p['cay']=[c for c in p['cay'] if 'hình cầu' in c['loai']]
  for q,s,o,(loai,h,t),(ds,doan) in CAY:
    if q!=k: continue
    for d in ds:
      if not lo<d<hi: continue
      x,y,_=cho(d,s,o+R.uniform(-.15,.15)+(R.uniform(0,2.5) if doan and k=='doan_ket' and s=='T' else 0))
      if N.buffer(-20).contains(Point(x,y)): print('dưới nước',k,s,d);continue
      f=R.uniform(.88,1.12);p['cay'].append(dict(loai=loai+(' (đoán)' if doan else ''),x=round(x),y=round(y),cao_m=round(h*f,1),tan_m=round(t*R.uniform(.9,1.1),1),day=2))
  giu=[e for e in p['do_vat'] if k=='hong_quang' and e['mau'] in('den_xanh_doi_tron','pa_no_nho','thung_rac') and not e.get('ds')]
  p['do_vat']=giu
  for q,s,o,m,(ds,doan) in VAT:
    if q!=k: continue
    for d in ds:
      if not lo<d<hi: continue
      x,y,g=cho(d,s,o);p['do_vat'].append(dict(mau=m,x=round(x),y=round(y),huong_deg=round((g+(180 if s=='P' and m.startswith('bien') else 0))%360),doan=doan,ds=f'{s}{d}'))
  p['day_dien']=[]
  for s in 'TP':
    W=sorted((int(e['ds'][1:]),i) for i,e in enumerate(p['do_vat']) if e.get('ds','')[:1]==s and e['mau'] in('cot_vuong','cot_tron','tram'))
    p['day_dien']+=[[a[1],b[1],'ha'] for a,b in zip(W,W[1:]) if b[0]-a[0]<2600]
  dai=lambda s,a,b,o0,o1:[[round(v,1) for v in cho(d,s,o)[:2]] for d,o in [*((d,o0) for d in np.linspace(a,b,max(2,int((b-a)/300)+1))),*((d,o1) for d in np.linspace(b,a,max(2,int((b-a)/300)+1)))]]
  p['bon_co']=[dai(s,a,b,.2,2.5) for (q,s),D_ in BON.items() if q==k for a,b in D_];p['hang_xen']=[dai(s,a,b,1.7,2.3) for (q,s),D_ in XEN.items() if q==k for a,b in D_]
  print(k,round(L[-1]),len(p['cay']),len(p['do_vat']),len(p['day_dien']))
for v in S: json.dump(S[v],open(f'{G}/{v}_so_do.json','w'),ensure_ascii=False,separators=(',',':'))
