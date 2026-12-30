import numpy as np,io
from PIL import Image
A=np.fromfile('ao.raw',np.uint8).reshape(214,48,254,4)
def mo(A):
    n,h,w=A.shape;c=int(np.ceil(n**.5));M=np.zeros((-(-n//c)*h,c*w),np.uint8)
    for j in range(n):M[j//c*h:j//c*h+h,j%c*w:j%c*w+w]=A[j]
    return M
for t,X in(('z',A),('y',A.transpose(1,0,2,3))):
    s=0
    for k in range(4):
        b=io.BytesIO();Image.fromarray(mo(X[...,k])).save(b,'webp',quality=75,method=4);s+=len(b.getvalue())
        if t=='y':open(f'/home/user/visite-lycee/v37/tp/bong_mem/tran_hung_dao_{k}.webp','wb').write(b.getvalue())
    print(t,s//1024)
# bản dùng trong game : gộp 2×2×2 điểm → lưới 1 m
X=A.reshape(107,2,24,2,127,2,4).mean((1,3,5)).round().astype(np.uint8).transpose(1,0,2,3);s=0
for k in range(4):
    b=io.BytesIO();Image.fromarray(mo(X[...,k])).save(b,'webp',quality=75,method=4);s+=len(b.getvalue())
    open(f'/home/user/visite-lycee/v37/tp/bong_mem/tran_hung_dao_{k}.webp','wb').write(b.getvalue())
print('1 m',s/1024,'KB')
