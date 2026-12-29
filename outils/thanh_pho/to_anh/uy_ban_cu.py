# tờ ảnh Ủy ban cũ 45 Quang Trung ; D = thư mục ảnh GPT nha_dep
from PIL import Image
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep/'
W=Image.new('RGB',(3310,2798),(200,190,160))
for n,p in {'ub1_mat_truoc':(0,0),'ub1_chi_tiet':(0,1024),'ub1_mat_hong':(1536,0),'ub8_mat_truoc':(1536,887),'ub2_mat_truoc':(1536,1774)}.items(): W.paste(Image.open(D+n+'.png').convert('RGB'),p)
W=W.crop((0,0,3310,2661))
# mảng vữa trơn 600 x 580 ở (0,2048) : 360 điểm trên là tường, 220 dưới là chân tường loang
import numpy as np
I=np.array(Image.open(D+'ub2_mat_truoc.png').convert('RGB')).astype(float); X=[(345,448),(676,782),(1002,1106),(1334,1448)]
def day(y0,y1):
    L=[I[y0:y1,a:e] for a,e in X]; m=np.mean([l.mean((0,1)) for l in L],0); R=None
    for l in L:
        l=(l-l.mean((0,1)))*.6+m
        if R is None: R=l; continue
        k=np.linspace(0,1,24)[None,:,None]; R=np.concatenate([R[:,:-24],R[:,-24:]*(1-k)+l[:,:24]*k,l[:,24:]],1)
    return np.array(Image.fromarray(R.clip(0,255).astype('uint8')).resize((600,y1-y0))).astype(float)
A,B=day(24,384),day(630,850); d=np.array([240,221,176])-A.mean((0,1)); T=np.concatenate([A+d,B+d]).clip(0,255).astype('uint8'); W.paste(Image.fromarray(T),(0,2048)); W.save('v37/cong_trinh/anh/uy_ban_cu.webp',quality=86,method=6)
print(W.size)
