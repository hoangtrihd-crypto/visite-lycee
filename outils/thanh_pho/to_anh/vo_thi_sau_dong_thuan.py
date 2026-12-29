# hai tờ ảnh : hcm_tay (tường, cổng chùa Đông Thuần, cổng trường) ; vo_thi_sau (dãy tây của trường, đầu hồi, nhà Trường Hạ)
from PIL import Image
D='/mnt/user-data/uploads/anh_chatgpt/nha_dep_2/'
def to(ds,w,h,ten):
    W=Image.new('RGB',(w,h),(200,170,110))
    for n,x,y in ds: W.paste(Image.open(D+n+'.png').convert('RGB'),(x,y))
    W.save(f'v37/cong_trinh/anh/{ten}.webp',quality=86,method=6)
to([('dt_tuong',0,0),('dt_cong',0,724),('vts_cong',0,1748)],2172,2635,'hcm_tay')
to([('vts_mat_dai',0,0),('dt_nha',0,724),('vts_dau_hoi',1199,724)],2285,2172,'vo_thi_sau')
