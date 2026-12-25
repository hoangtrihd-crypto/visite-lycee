"""Bảng các nhà ChatGPT vẽ lại, từ đợt 3 : mỗi nhà một dòng, chatgpt.py đọc để cắt ảnh và ghi mẫu nhà (v37/nha/mau_cg.js).
rong : bề rộng nhà (m) ; cat : các hàng cắt của ảnh mặt tiền (điểm ảnh, từ trên xuống ; khúc đầu là đỉnh nhà, khúc cuối là tầng trệt) ; cao : [trệt, tầng 2, …] (m) ; dinh : cao phần đỉnh (m, 0 = bỏ)
l : từng tầng từ tầng 2 lên ; lc = (ảnh lan can, lặp mấy lần, cao m), dac = (ảnh mép sàn, hàng đầu, hàng cuối, cao m), ra = nhô ra (m), s = [từ, đến] phần bề rộng có ban công, t1.mai.z = mái che gắn ở độ cao nào (m, tính từ nền) ; hop = hộp nhô ra cả tầng ; None = tầng phẳng."""
bat=lambda m,ra=1.4,**q:{'k':'bat','m':m,'ra':ra,**q}
NHA={
 'Q10':dict(ten='Nhà phố cổ vàng, đỉnh đắp hoa',rong=6.7,mau='#dcb978',lieu='v_vang',cu=.6,cat=[0,268,880,1446],cao=[4,4.2],dinh=1.9,chan=.42,t1={'mai':bat('#e6dccb',1.5),'do':['cay_canh','xe_may']},l=[dict(lc=('Q10_lc',2,.95),dac=('Q10_dac',0,100,.3),ra=.7,vien='#c9a86a',song='#6f8a74')]),
 'Q18':dict(ten='Nhà trắng cửa kính băng, cửa cuốn',rong=9.4,mau='#f0f0ee',cu=.05,cat=[0,90,312,538,768,995,1619],cao=[4.6,3.3,3.3,3.3,3.3],dinh=.9,chan=.95,l=[dict(lc=('Q18_lc',1,1),dac=('Q18_dac',40,130,.3),ra=1,vien='#eceeec',song='#2a2b2e')]*4),
 'Q21':dict(ten='Nhà gạch men hồng, hai ban công cong',rong=4.65,mau='#ecc8c4',cu=.25,cat=[0,198,500,795,1391],cao=[4.1,3.4,3.4],dinh=1.1,chan=.95,t1={'mai':{'k':'ngoi','m':'#2f2f33','ra':1.1,'z':2.95}},l=[dict(lc=('Q21_lc',1,1),dac=('Q21_dac',110,190,.28),ra=1,vien='#e6e0dc')]*2),
 'Q32B':dict(ten='Nhà ống hộp kính cong bạc màu',rong=4,mau='#e6e8e6',cu=.45,lieu='s_mua',cat=[0,120,690,1392,2115],cao=[4.6,4.4,4.2],dinh=.8,chan=.6,l=[dict(hop=1,ra=.8,vien='#e6e8e6'),dict(lc=('Q32B_lc',1,.95),dac=('Q32B_dac',0,110,.3),ra=.85,vien='#e2e4e2',song='#e2e4e2')]),
 'Q33':dict(ten='Nhà xám ba tầng, biển đen mái ngói',rong=6.7,mau='#d8dad8',cu=.15,cat=[0,120,372,622,905,1328],cao=[4.3,3.3,3.2,3.2],dinh=1.1,chan=.95,t1={'mai':{'k':'ngoi','m':'#3a3432','ra':1.2,'z':3.35}},l=[dict(lc=('Q33_lc',1,.95),dac=('Q33_dac',10,155,.4),ra=1.2,vien='#3a3e42',song='#c8ccce')]+[dict(lc=('Q33_lc',1,.95),ra=1,vien='#d8dad8',song='#c8ccce')]*2),
 'Q60':dict(ten='Nhà sách hai tầng, bạt sọc xanh',rong=10.1,mau='#e8d49a',cu=.35,cat=[0,95,545,988],cao=[3.9,3.6],dinh=.7,chan=.95,t1={'mai':bat('#2f6fb8',1.6,soc=1,m2='#f2efe6'),'do':['sach','xe_may']},l=[None]),
 'Qbiet_thu':dict(ten='Biệt thự kem viền cam, ba vòm',rong=10,mau='#efe0c4',cu=.25,t1={'do':['chau']},cat=[0,215,690,1314],cao=[4.7,4.3],dinh=1.6,chan=.5,l=[dict(lc=('Qbiet_thu_lc',1,1),dac=('Qbiet_thu_dac',60,160,.35),ra=1.2,s=[.3,.7],vien='#e2a050',song='#efe0c4')]),
 'Q47':dict(ten='Dinh thự kem, cầu thang đôi',rong=16.5,mau='#e9dcbc',cu=.3,cat=[0,132,572,1222],cao=[6.4,4.6],dinh=1.4,chan=.1,l=[None]),
 'Q15A':dict(ten='Tiệm hai tầng trắng, chữ vàng',rong=3,mau='#eeede9',cu=.12,cat=[0,86,841,1717],cao=[4,3.7],dinh=.4,chan=.95,l=[None]),
 'Q17':dict(ten='Tiệm ốp đen, kính hai tầng',rong=4.25,mau='#1f2126',cu=.05,cat=[0,367,1274,2061],cao=[4.8,5.2],dinh=2,chan=.95,l=[None]),
 'Q19':dict(ten='Nhà ống viền xanh, ban công con tiện',rong=4.2,mau='#dfe6d2',cu=.3,cat=[0,225,768,1480,2133],cao=[4.1,4.2,3.6],dinh=1.4,chan=.95,t1={'mai':bat('#e3c04a',1.2,soc=1,m2='#9fb0a4',z=3.55)},l=[dict(lc=('Q19_lc',1,1),dac=('Q19_dac',95,165,.28),ra=1,vien='#7f9f86',song='#e6e8e0')]*2),
}
