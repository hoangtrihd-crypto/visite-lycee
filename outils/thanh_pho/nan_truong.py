"""Bản /v38/ : đường Thanh Niên trước trường chạy đúng hướng thật (chéo khoảng 2 độ so với map trường), nên dãy nhà phía tây, hè và mép công viên của map trường dịch ngang theo.
Chỗ cũ (map trường, đường thẳng đứng x 1192 - 1885) → chỗ mới : với mỗi y một hàm x bậc nhất từng khúc qua các mốc CU → MOI(y). Trường (y -836 … 1250, x < 1097) đứng yên.
bang() ghi vào tp/truoc_cong.json (khoá nan) ; v37/nan_truong.js đọc."""
import numpy as np
import vong1 as V1
M=39.37; tim,mep,mem=V1.tim0,V1.mep,V1.mem
from shapely.geometry import LineString
import json,os
_d=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/vong1_so_do.json'))['thanh_nien']; _T=LineString(_d['truc'])
_m=np.array([[_T.interpolate(a[0]*M).y,a[4]*M] for a in _d['mat_cat']])[::-1]
MAT=1097.; HE_D=115.      # chân mặt nhà của map trường ; bề rộng hè gạch phía hồ
def nha(y):      # chân mặt nhà mới
  k=float(mem((-836-y)/700) if y<200 else mem((y-1250)/750)); return MAT+k*(float(tim(y)-np.interp(y,_m[:,0],_m[:,1]))-MAT)
def cuoi(y): return float(np.interp(y,[-1700,-900,1400,2000,7604],[2350,2045,2045,2150,2040]))      # từ đây ra hồ không đổi
def moc(y):
  w,e=mep(y); f=nha(y)
  return [480,900,MAT,1192,1546,1885,2000,cuoi(y)],[480,900+f-MAT,f,float(w),float(tim(y)),float(e),float(e)+HE_D,cuoi(y)]
Y0,Y1,DY=-5302,7604,1290.6/8
def bang(): return dict(y0=Y0,dy=DY,m=[[[round(v,1) for v in c] for c in moc(Y0+i*DY)] for i in range(81)])
def nx(x,y):
  if not(Y0<=y<=Y1) or not 480<x<2350: return x
  a,b=moc(y); return x if x>a[-1] else float(np.interp(x,a,b))
if __name__=='__main__':
  for y in range(-5302,7700,600): a,b=moc(y); print(y,[round(v) for v in b],'ok' if np.all(np.diff(b)>5) else 'LỘN')
