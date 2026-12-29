# tờ ảnh quán cà phê góc Ngã Sáu : mặt trước (0,0), cửa chớp và cửa vòm (1260,0)
from PIL import Image
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_2/'
W=Image.new('RGB',(2084,1254),(214,206,192)); W.paste(Image.open(D+'cp_dau_hoi.png').convert('RGB'),(0,0)); W.paste(Image.open(D+'cp_mat_ben.png').convert('RGB').crop((100,300,924,760)),(1260,0))
W.save('v37/cong_trinh/anh/ca_phe_nga_sau.webp',quality=87,method=6)
