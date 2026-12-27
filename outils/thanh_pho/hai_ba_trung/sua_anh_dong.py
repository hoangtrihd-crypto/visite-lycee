"""Nhập và sửa ảnh ChatGPT của Hai Bà Trưng phía đông + 95, 51, 44, 30A, 18 (chạy lại được) : bỏ trần ban công, tách lan can, bỏ số điện thoại, tường nhà góc HĐ55.
python3 hai_ba_trung/sua_anh_dong.py <thư mục ảnh ChatGPT của phố>"""
import os,sys,subprocess
from PIL import Image,ImageDraw
D=os.path.dirname(os.path.abspath(__file__)); K=D+'/../tu_lieu_cg/A'
subprocess.run([sys.executable,D+'/../chatgpt.py','nhap',sys.argv[1]]+[f'hai_ba_trung_{a}=A{b}_tuong' for a,b in (('65_mat_tien_sau','65'),('75_mat_tien_sau','75'),('69_mat_tien_sau','69'),('79_mat_tien_sau','HD55'),('79_078_mat_tien_sau','79'),('18_mat_tien_phang','18'))],check=True,stdout=subprocess.DEVNULL)
mo=lambda m:Image.open(f'{K}{m}_tuong.webp').convert('RGBA'); luu=lambda I,m:I.save(f'{K}{m}_tuong.webp',quality=92,method=6,exact=True)
def va(I,o,n): I.paste(I.crop(n).resize((o[2]-o[0],o[3]-o[1]),Image.LANCZOS),o[:2])   # che ô o bằng mảnh tường n
I=mo('65'); va(I,(32,205,612,418),(32,1080,612,1200)); luu(I,'65')
I=mo('75'); va(I,(34,225,556,410),(34,755,556,790)); va(I,(34,405,100,560),(500,405,556,560)); luu(I,'75')
I=mo('69'); I.crop((4,512,769,698)).save(K+'69_lc.webp',quality=92); va(I,(8,510,766,702),(8,740,766,940)); luu(I,'69')
I=mo('18'); d=ImageDraw.Draw(I); c=I.getpixel((330,1408)); d.rectangle((44,1424,628,1447),fill=(196,70,120,255)); luu(I,'18')
# HĐ55 : quán rượu ở góc, là mặt hông của nhà 79 Trần Hưng Đạo ; cửa sổ phía trên ảnh là của nhà phía sau (không có trên ảnh khảo sát), thay bằng tường
I=mo('HD55'); w=I.width; L=I.crop((262,386,546,554)); I.paste(I.crop((4,602,w-4,636)).resize((w,640),Image.LANCZOS),(0,0)); I.paste(L,(262,330)); luu(I,'HD55'); luu(I.crop((4,150,w-4,1336)),'HD55H')
# 45 : chữ « n » của « Quang » bị cây che trên ảnh chụp, lấy lại từ chữ « Nguyễn »
subprocess.run([sys.executable,D+'/../chatgpt.py','nhap',sys.argv[1],'hai_ba_trung_45_mat_tien_sau=A45_tuong'],check=True,stdout=subprocess.DEVNULL)
I=mo('45'); I.paste(I.crop((1246,180,1318,260)).resize((54,80),Image.LANCZOS),(675,180)); luu(I,'45')
