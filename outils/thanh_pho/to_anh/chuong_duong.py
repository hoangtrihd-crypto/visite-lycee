# tờ ảnh Chương Dương : băng trắng, vách kính nhà thi đấu ; đĩa và thân tháp ; cửa Đài truyền hình, nhà xám, vách kính thư viện
from PIL import Image
import numpy as np
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_2/'; o=lambda n:Image.open(D+n+'.png').convert('RGB')
W=Image.new('RGB',(2172,3142),(200,200,196)); V=o('cd_vanh_trang'); T=o('cd_than_thap')
v=np.asarray(V).astype(float); t=np.asarray(T.crop((0,300,1024,900)).resize((1086,636))).astype(float); t=np.concatenate([t,t[:,::-1]],1)[:,:2172]; t=np.concatenate([t,t[::-1]],0)[:724]
t=t+(v[600:700].mean((0,1))-t.mean((0,1)))           # vữa trơn thay sáu ô tròn, hòa mép
y=np.arange(724); k=np.clip(np.minimum((y-120)/70,(640-y)/70),0,1)[:,None,None]; W.paste(Image.fromarray((v*(1-k)+t*k).clip(0,255).astype('uint8')),(0,0))
W.paste(o('cd_vach_kinh').crop((0,160,2172,560)),(0,724)); W.paste(o('cd_dia').crop((0,395,2172,705)),(0,1124)); W.paste(T,(0,1434)); W.paste(o('cd_truyen_hinh').crop((0,0,1000,1024)),(1024,1434))
W.paste(o('cd_nha_xam').crop((80,180,720,560)),(1024,2458)); W.paste(o('cd_nha_trang').crop((708,238,1068,872)).resize((355,630)),(1700,2458)); W.paste(V.crop((1123,186,1423,498)).resize((300,300)),(1024,2842))
W.save('v37/cong_trinh/anh/chuong_duong.webp',quality=86,method=6)
