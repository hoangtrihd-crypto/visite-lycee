import numpy as np,io
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
z=np.load('ao.npz');V=z['V'].astype(np.float32);B=z['B'];print('hỏng',B.mean(),'tb',V[~B][:,0].mean(),'L1',np.abs(V[...,1:]).max())
i=edt(B,return_distances=False,return_indices=True);V=V[tuple(i)]
A=np.empty(V.shape,np.uint8);A[...,0]=np.clip(V[...,0]*255+.5,0,255);A[...,1:]=np.clip((V[...,1:]*1.8+.5)*255+.5,0,255)
A.tofile('/tmp/n/ao.raw');nz,ny,nx,_=A.shape
def khao(A,q):
    nz,ny,nx,_=A.shape;c=int(np.ceil(nz**.5));s=0
    for k in range(4):   # bốn ảnh xám : bốn kênh không lẫn nhau
        M=np.zeros((ny*-(-nz//c),nx*c),np.uint8)
        for j in range(nz): M[j//c*ny:j//c*ny+ny,j%c*nx:j%c*nx+nx]=A[j,...,k]
        b=io.BytesIO();Image.fromarray(M).save(b,'webp',quality=q,method=4);s+=len(b.getvalue())
        if A.shape[0]==48: open(f'/tmp/n/ao_{k}_{q}.webp','wb').write(b.getvalue())
    return s
for q in (50,75,90): print('0.5 m q',q,khao(A,q)//1024,'KB')
A1=A[:nz//2*2,:ny//2*2,:nx//2*2].reshape(nz//2,2,ny//2,2,nx//2,2,4).mean((1,3,5)).astype(np.uint8)
for q in (50,75): print('1 m q',q,khao(A1,q)//1024,'KB')
