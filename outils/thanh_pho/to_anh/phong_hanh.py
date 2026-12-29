# tờ ảnh chùa Phong Hanh ; D = thư mục ảnh GPT nha_dep
from PIL import Image
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep/'
W=Image.new('RGB',(2172,1700),(120,110,100))
L=Image.open(D+'ph_lan_can_da.png').convert('RGB').crop((0,120,2172,640)); W.paste(L,(0,0))
W.paste(Image.open(D+'ph_tuong_tang_2.png').convert('RGB'),(0,520))
T=Image.open(D+'ph_go_tran.png').convert('RGB'); print(T.size); W.paste(T.crop((28,570,1508,1000)),(0,1250))
W.save('v37/cong_trinh/anh/phong_hanh.webp',quality=86,method=6)
