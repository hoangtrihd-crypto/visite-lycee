#!/usr/bin/env python3
"""vong18.py : ghi vong18_so_do.json (30/12/2026) : ngõ rộng 8,5 m từ Trần Hưng Đạo (d 1060 m, giữa XTHAP và CTY3) đi lên phía bắc cạnh khu tháp viễn thông. Không có trên OSM ; tim, bề rộng đo trên ảnh vệ tinh, cây bên đông theo vệ tinh, đầu bắc đoán."""
import json,os
import numpy as np
M=39.37; T=np.array([[39696.7,4247],[39460,4760],[39160,5320],[38780,5960],[38330,6700],[37920,7430],[37560,8150],[37330,8900],[37200,9700]],float)
L=np.r_[0,np.cumsum(np.hypot(*np.diff(T,axis=0).T))]/M
def at(d,o):   # o dương = bên trái khi đi lên phía bắc (tây)
  i=min(max(int(np.searchsorted(L,d))-1,0),len(T)-2); u=(T[i+1]-T[i])/np.hypot(*(T[i+1]-T[i])); q=T[i]+u*(d-L[i])*M+np.array([-u[1],u[0]])*o*M; return [round(float(v),1) for v in q]
D=[0,*range(12,int(L[-1]),9),round(float(L[-1]),1)]; truc=[at(d,0) for d in D]
CAY=[(30,-5.4,8,'bàng'),(37,-5.6,9,'sấu'),(45,-5.4,8,'xoài'),(53,-5.5,9,'sấu'),(62,-5.6,8,'bàng'),(74,-5.4,9,'sấu'),(82,-5.6,10,'cây tán rậm'),(90,-5.5,9,'sấu'),(99,-5.5,9,'nhãn'),(108,-5.6,10,'cây tán rậm'),(117,-5.5,9,'sấu'),(64,5.5,8,'cây tán rậm'),(88,5.6,9,'cây tán rậm'),(96,5.4,8,'cây tán rậm')]
cay=[dict(loai=l,x=at(d,o)[0],y=at(d,o)[1],cao_m=h,tan_m=round(h*(.6+i%3*.07),1),day=2) for i,(d,o,h,l) in enumerate(CAY)]
do=[]; 
for d in (26,58,90,122):
  q=at(d,5.1); n=np.array(at(d,0))-q; do.append(dict(mau='cot_vuong',x=q[0],y=q[1],huong_deg=round(float(np.degrees(np.arctan2(n[1],n[0])))),doan=True))
p=dict(ten='Ngõ tháp viễn thông',truc=truc,mat_cat=[[d,4.2,4.2,6.3,6.6] for d in D],goc=[],vach=[],do_vat=do,day_dien=[[i,i+1,'ha'] for i in range(3)],cay=cay,dai_phan_cach=[],chac=dict(do=['miệng ngõ','bề rộng'],doan=['cột','loài cây','đầu bắc']),gach=['xam','xam'],nhua='bac',moi='Ngõ tháp viễn thông',mau_osm='Phố Nguyễn Hữu Cầu',dau=truc[0],cuoi=truc[-1])
json.dump(dict(ghi_chu='Vòng 18 (30/12/2026) : ngõ cạnh tháp viễn thông, Trần Hưng Đạo đông. Do vong18.py ghi ra.',nut=[],bo=[],pho=dict(ngo_thap_vien_thong=p)),open(os.path.dirname(os.path.abspath(__file__))+'/vong18_so_do.json','w'),ensure_ascii=False)
print(L[-1],truc[:3])
