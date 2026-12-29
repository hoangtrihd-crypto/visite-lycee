# giàn dây leo tòa nhà xanh (ảnh ChatGPT tnx_day_leo) : dải ngang và chùm dọc, mép rách theo tán lá, nền trong suốt → anh/day_leo.webp
from PIL import Image,ImageFilter
import numpy as np
I=Image.open('/mnt/user-data/uploads/anh_chatgpt/nha_dep_3/tnx_day_leo.png').convert('RGB'); g=np.random.default_rng(7)
def nhieu(h,w,c):
    a=g.random((h//c+2,w//c+2)).astype('f4'); return np.asarray(Image.fromarray((a*255).astype('u1')).resize((w,h),Image.BICUBIC),dtype='f4')/255
def la(P,tren,duoi,trai,phai,thua):
    w,h=P.size; a=np.asarray(P,dtype='f4'); L=np.asarray(P.convert('L').filter(ImageFilter.GaussianBlur(1.5)),dtype='f4')/255
    y,x=np.mgrid[0:h,0:w].astype('f4'); n=nhieu(h,w,90)*.5+nhieu(h,w,34)*.3+nhieu(h,w,12)*.2
    e=np.ones((h,w),'f4')*9
    for d,k in ((y,tren),(h-1-y,duoi),(x,trai),(w-1-x,phai)):
        if k: e=np.minimum(e,d/k)
    m=(np.clip(e,0,1)-n*1.1+.18+(L-.35)*.9>0)&((n+L*.35)>thua)
    m=np.asarray(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.MedianFilter(5)))
    a=a*np.array([.8,.8,.7]); return Image.fromarray(np.dstack([np.clip(a,0,255).astype('u1'),m]),'RGBA')
S=Image.new('RGBA',(2048,1560),(90,110,40,0)); A=I.resize((2048,682),Image.LANCZOS)
S.paste(la(A.crop((0,60,2048,570)),130,330,0,0,.36),(0,0))
B=I.crop((0,0,2172,724)).rotate(90,expand=True).resize((560,1680),Image.LANCZOS)
for i in range(6): S.paste(la(B.crop((i%2*270,i*110,i%2*270+290,i*110+1040)),60,240,110,110,.37),(i*340+4,515))
S.save('v37/cong_trinh/anh/day_leo.webp',quality=82,alpha_quality=80,method=6)
S2=Image.new('RGB',S.size,(200,200,205)); S2.paste(S,(0,0),S); S2.resize((1024,780)).save('/tmp/leo.jpg')
