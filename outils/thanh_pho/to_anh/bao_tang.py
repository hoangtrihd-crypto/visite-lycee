# tờ ảnh bảo tàng + sảnh Hoa Hồng (chạy ở gốc kho ; D = thư mục ảnh GPT nha_dep)
from PIL import Image
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep/'
W=Image.new('RGB',(2172,2335),(200,196,180))
W.paste(Image.open(D+'bao_tang_tuong.png').convert('RGB'),(0,0));W.paste(Image.open(D+'bao_tang_lan_can_da.png').convert('RGB'),(0,724));
import numpy as np
from scipy import ndimage as N
G=np.array(Image.open(D+'bao_tang_cong.png').convert('RGB'));m=N.binary_dilation(G.min(2)>228,iterations=4);m[225:320,620:1150]=0
t=G[318:340,700:1070];t=np.concatenate([t,t[::-1]]);t=np.concatenate([t,t[:,::-1]],1);T=np.tile(t,(24,4,1))[:G.shape[0],:G.shape[1]];G[m]=T[m]
W.paste(Image.fromarray(G),(0,1448))
W.save('/home/user/visite-lycee/v37/cong_trinh/anh/bao_tang.webp',quality=88,method=6)
Image.open(D+'hoa_hong_sanh.png').convert('RGB').save('/home/user/visite-lycee/v37/cong_trinh/anh/hoa_hong_sanh.webp',quality=88,method=6)
