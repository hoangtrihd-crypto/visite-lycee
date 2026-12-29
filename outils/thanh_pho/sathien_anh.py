"""Tờ ảnh tòa Sathien (quảng trường Độc Lập) : ghép 5 ảnh ChatGPT vẽ lại thành v37/cong_trinh/sathien.webp
python3 sathien_anh.py <thư mục ảnh> <v37/cong_trinh/sathien.webp> ; cắt lề trắng, bỏ bảng nóc sai tên trên ảnh mặt quảng trường, xoá số điện thoại."""
import cv2,sys,numpy as np
D,R=sys.argv[1:3]
# tên : (x0,x1,y0,y1 trong ảnh gốc, x,y,rộng,cao trong tờ)
O={'canh':(36,2136,29,708,0,0,2048,640),'hong_quang':(59,2114,14,714,0,644,2048,640),'bien':(28,2143,217,531,0,1288,2048,300),
   'quang_truong':(75,1648,129,900,0,1592,1300,648),'bang_noc':(48,2122,134,598,1304,1592,744,220),'mai_dua':(34,2138,124,250,1304,1816,744,56),'gam':(34,2138,372,655,1304,1876,744,120)}
T=np.full((2240,2048,3),128,np.uint8)
for k,(a,b,c,d,x,y,w,h) in O.items():
  I=cv2.imread(f"{D}/sathien_{'mai_dua' if k=='gam' else k}.png")[:,:,:3]
  if k=='quang_truong':   # số điện thoại
    m=np.zeros(I.shape[:2],np.uint8); m[600:632,950:1078]=255; I=cv2.inpaint(I,m,5,cv2.INPAINT_TELEA)
  P=I[c:d,a:b]; T[y:y+h,x:x+w]=cv2.resize(P,(w,h),interpolation=cv2.INTER_AREA if P.shape[1]>w else cv2.INTER_CUBIC)
cv2.imwrite(R,T,[cv2.IMWRITE_WEBP_QUALITY,90]); print(T.shape)
