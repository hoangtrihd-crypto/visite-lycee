# tờ ảnh nhà thờ ; D = thư mục ảnh GPT nha_dep_2
from PIL import Image
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_2/'
W=Image.new('RGB',(2814,1977),(150,146,138))
for n,p in {'nt_mat_tien':(0,0),'nt_suon':(0,1090),'nt_thap_chuong':(1790,0)}.items(): W.paste(Image.open(D+n+'.png').convert('RGB'),p)
W.save('v37/cong_trinh/anh/nha_tho.webp',quality=86,method=6)
