"""Cây đọc trên dãy ảnh khảo sát (Phạm Ngũ Lão 6/2025 và 2019, Bạch Đằng 2022 - 2025), từng cây một.
Mỗi dòng : d dọc phố (đơn vị map, trục quy_hoach.json) | loài | cao m | tán m | gốc cm | nghiêng độ | về phía (+ d tăng, - d giảm, D ra đường, N vào nhà) | dáng | dày 0-2 | chắc 0-2 | ghi chú
dáng : thang, cong, che2 che3 (chẻ thấp 2, 3 nhánh), lech, tron, cao (cao hẹp), tan (tán tầng), tia (đã tỉa cành), cut (vừa cắt trụi), non (có cọc)"""
PNL_E='''620|xoai|8|5.5|22|3|-|cao|2|1|lá dài sẫm rủ, che nhà E01
1690|sau|6.8|6|18|6|-|cong|1|1|cành vươn sang E07
2030|bang|7.6|8|30|2|+|che3|2|2|lá tròn to, tán trùm E08-E10
2475|sau|8.4|5.5|16|5|D|cao|1|0|
3590|phuong|7.8|6|16|6|-|cong|0|0|lá kép mịn, tán thưa
4300|sau|7.4|5.5|15|4|+|thang|1|0|
5235|sau|7.2|6|14|4|-|che3|1|1|nhiều cành mảnh
5440|sau|7.8|8|28|8|+|lech|2|2|thân to chẻ ba, tán lệch về E33
6030|sau|7.2|5|20|7|+|lech|2|1|
6820|muong|7.3|6.5|13|3|D|che3|1|1|lá kép nhỏ xanh sáng
7020|sau|7.3|5.8|15|9|-|che2|1|2|hai thân tách từ gốc
7262|muong|7.1|6.6|13|4|+|che3|1|1|cành mảnh, thưa
7560|sau|6.7|6|14|5|-|cong|1|1|
8090|sau|7.3|6.5|14|6|+|cong|1|2|thân uốn chữ S, chẻ ở 4 m
8390|sau|7.2|5.5|20|1|+|thang|1|2|thân sẫm thẳng
8770|sau|7.5|7|17|2|-|che2|0|2|chẻ chữ V rộng ở 3,2 m
9510|bang|8.4|8|34|17|+|lech|2|2|thân to ngả mạnh về phía ngân hàng
9642|bang|7.2|6|26|1|+|thang|2|2|thân sẫm thẳng
10317|long_nao|8.3|7|18|7|+|cong|2|1|lá bầu sẫm
10950|muong|7.2|6.5|14|8|-|cong|1|2|lá mịn vàng xanh, thân uốn
11135|muong|7.6|6.3|14|3|D|che3|1|1|
11640|muong|8|6|15|12|-|cong|1|2|thân cong ngả về E66
12010|sau|7.2|6|13|7|+|cong|1|1|
12340|nhan|7|6.5|26|6|-|che3|2|2|thân sẫm, vỏ sần
12876|sao_den|7.2|4.6|13|1|+|cao|1|2|tán tháp hẹp
13285|sao_den|8|5|17|0|D|cao|2|2|tán tháp dày
14149|sau|6|5.6|14|2|+|tron|2|2|tán tròn, 2019
14483|sau|6.2|3.8|10|2|-|cao|1|1|
15008|sau|6.5|4.4|11|3|D|cao|1|1|
15395|sau|8.4|6.4|22|0|D|thang|2|1|đứng cạnh cột điện
15690|sau|7.4|5.8|15|1|+|tron|2|2|
16020|sau|6.4|4.6|12|3|-|cao|1|2|
16300|hoa_sua|5.6|3.2|9|2|+|cao|1|1|
16595|hoa_sua|6|3.8|10|2|-|cao|1|2|
16838|sau|5.6|3.8|10|7|+|cong|1|2|
17135|sau|6.4|4|12|2|D|cao|1|1|
17489|sau|7|5.4|14|4|+|lech|2|1|
17715|sau|6|5.2|13|2|+|tron|2|2|tán tròn sáng màu
17960|sau|6.2|4.8|13|3|-|tron|2|2|
18257|sau|6.4|4|12|5|+|lech|1|1|
19090|sau|8.2|6|22|1|D|tron|2|2|
19400|sau|7.6|6|16|5|-|cong|1|1|
19503|sau|8|5.6|15|2|+|cao|1|1|
20020|da_si|9.8|8.5|38|3|+|che2|2|2|hai thân to, lá dài dày sẫm
20365|muong|5.4|3.8|9|10|-|cong|0|2|lá vàng, thân ngả
20800|sao_den|7.6|4.4|17|1|+|cao|2|2|tán tháp dày
21390|nhan|5.6|4.4|14|4|+|tron|2|1|tán thấp trước cổng
22375|bang_lang|5.4|3.2|9|3|-|cao|1|1|
22800|muong|5.6|4|8|13|-|cong|0|2|lá vàng, thân ngả, thưa
23190|sau|6.4|5|14|3|+|che3|1|2|chẻ nhiều cành từ 1,8 m
23470|sau|6.6|4.6|13|2|D|cao|1|1|
23680|sau|7|6|14|4|-|che2|2|2|
24000|sau|6.8|6.4|14|3|+|che3|2|2|tán xoè rộng
24245|sau|6.6|4.4|12|2|-|cao|1|1|
24460|hoa_sua|6|3.8|11|2|+|tron|2|1|'''
PNL_W='''1060|cay_non|4.6|2.4|7|8|-|non|0|2|cây mảnh gần trụi lá
3970|sau|7.2|6.4|13|3|+|che3|1|2|
6390|sau|7.8|6|30|2|D|thang|2|2|gốc sơn trắng đỏ
6600|sau|7|6.4|16|4|+|cong|1|2|
7300|sau|7.5|6.6|18|6|+|che2|2|2|chẻ chữ V
7790|sau|7.4|7|19|2|-|che2|1|2|chẻ chữ V rộng ở 3 m
7983|sau|7|5.8|15|4|D|cong|1|1|
8390|muong|7.1|5.9|13|5|-|che3|1|1|
8542|long_nao|7.6|6.4|24|6|-|cong|2|2|thân nhạt màu, đứng cạnh cột
8905|sau|8.2|6|16|8|+|cong|1|2|
9240|sau|8.2|6|26|3|-|thang|2|2|thân to thẳng
10010|sau|7.8|6.6|20|1|D|thang|2|2|
10400|bang|7.2|6.4|52|4|+|tia|2|2|cây già đã cưa ngọn, mọc chồi lá to
11190|sau|8.6|8.5|30|16|+|lech|2|2|thân ngả mạnh, chẻ chữ Y
11470|loc_vung|5.8|5.4|16|3|-|tron|2|2|tán thấp, lá bóng to
12060|sau|7.4|6.4|19|2|+|che3|1|2|
12720|sau|7|6|16|3|-|cong|1|1|
12980|bang_lang|6|3.6|10|4|+|cao|1|2|
13310|bang_lang|7.4|5|15|2|-|che3|1|2|nhiều cành đứng
13740|sao_den|7.4|4.6|14|5|-|cao|2|2|
14836|cay_cut|4.2|2.4|22|6|+|cut|0|2|vừa cưa trụi, trơ cành
17725|sau|7.2|8|20|7|+|lech|1|2|chẻ thấp, cành xoè ngang
18880|hoa_sua|7.2|4.2|10|7|+|cao|1|2|
19250|sau|7.8|5.8|14|4|-|cong|1|2|
19960|sau|7|5.6|14|3|+|tron|2|2|
20270|sau|7.3|4.4|13|6|-|cong|1|2|
22918|sau|8.4|6.8|24|10|-|cong|2|2|thân cong sẫm
23560|long_nao|8.3|6|20|9|+|cong|2|2|thân cong
24050|bang|9.4|10|40|1|D|tan|2|2|tán vòm rất rộng, sẫm
24440|phuong|9|7|22|4|+|cao|0|2|lá mịn, tán tầng thưa
24600|long_nao|7.7|6|20|3|-|tron|2|0|'''
BD_E='''3420|xoai|9.6|5.4|18|2|+|cao|2|2|lá dài rủ
3640|sau|8.4|6.6|18|10|+|che2|2|2|chẻ chữ V, ngả về E004
3960|cay_non|6.4|2.8|8|2|D|cao|0|2|cây gần khô, lá vàng
4170|bang_lang_hoa|7|5.6|14|4|+|che3|2|2|hoa tím nhiều
4330|sau|8.8|5.8|17|3|-|cao|2|2|
4650|bang_lang_hoa|9|7.6|26|3|+|tron|2|2|hoa tím trên ngọn, tán sẫm
4960|bang_lang|5|4|10|5|-|tron|1|2|lá xám xanh, thân cong
5380|sau|8|6.6|18|2|+|tron|2|2|
6080|da_si|9|7.5|30|3|-|tron|2|1|lá sẫm rủ
6180|nhan|7.6|5.4|18|4|D|cong|2|1|
6500|xa_cu|9.2|8.6|38|3|+|che3|1|2|thân to sẫm, cành xoè
7950|hoang_nam|10|2.6|14|1|D|cao|2|2|trong hàng rào
8120|hoang_nam|10.4|2.2|14|0|D|cao|2|2|trong hàng rào
8230|hoang_nam|9.6|2.4|14|1|N|cao|2|2|trong hàng rào
8380|hoa_sua|9.3|7.4|30|4|-|tia|0|2|thân nhiều nhánh, ngọn trơ, lá mọc lại phía dưới
11900|long_nao|5.6|3.2|10|1|D|non|2|2|trước nhà khách, có cọc
12290|long_nao|5.8|3.4|10|0|D|non|2|2|trước nhà khách, có cọc
12420|long_nao|5.4|3|9|2|+|non|2|2|trước nhà khách, có cọc
12790|cay_cut|4.4|1.4|8|2|-|cut|0|2|cây mới trồng, trơ cành, cọc chống
13110|cay_cut|4.2|1.4|8|1|+|cut|0|2|cây mới trồng, trơ cành, cọc chống
14080|xoai|9.4|6|24|3|-|cong|2|1|lá dài sẫm
14280|nhan|8|5.4|18|3|+|cao|2|2|
14700|sau|9.2|7|24|7|-|cong|0|2|thân quấn dây đèn, cành trơ
15020|phuong|11.5|11|58|2|+|tan|2|2|cây to, thân 0,6 m, lá mịn
15560|muong|10|10|24|5|+|tan|1|2|tán phẳng rộng, thân mảnh
16080|long_nao|9|4.8|16|1|D|cao|2|2|tán cột dày lá nhỏ
16250|long_nao|7.9|7.2|20|5|-|tron|2|2|bụi rậm sát tường
16800|phuong|10.4|8|22|13|+|cong|1|2|thân mảnh ngả
18445|sau|8|7|20|3|+|tron|2|2|
18780|nhan|5|3.8|10|3|-|tron|1|2|
19840|long_nao|8.4|7.2|22|4|+|che2|2|2|hai cụm tán sáng màu
20700|nhan|7|6.6|20|2|-|tron|2|2|lá non vàng
21090|xoai|5.6|4.6|16|2|+|tron|2|2|tán thấp
21400|sau|8.4|9.4|28|3|+|che3|2|2|tán rộng thấp che E032
21850|xa_cu|9.6|7.7|32|2|-|thang|2|2|
28710|xa_cu|12.4|7|36|1|D|thang|2|2|vỏ sần dày
36020|bang_lang_hoa|9.6|8.6|34|8|+|cong|2|2|thân to xoắn, ít hoa
36440|phuong|10|9|30|4|-|che3|2|2|lá mịn, nhiều cành
37100|long_nao|6|6.4|24|3|D|tron|2|2|tán tròn thấp ở góc phố
37270|phuong|10|7.6|28|9|-|cong|0|2|cành trơ, còn ít lá
37500|sau|10.5|8.5|34|4|+|lech|2|2|
37750|sau|11|7|20|9|-|cong|1|2|thân nhạt màu
38070|long_nao|9.6|6.8|22|3|+|cong|1|2|
38390|bang|9.6|9.4|34|11|+|lech|2|2|thân ngả, lá to
38740|sau|9.4|7|20|2|-|thang|1|2|
39000|cay_non|4.5|2.6|7|3|D|non|1|0|
39720|sau|10.5|9|30|3|+|lech|2|2|treo đèn lồng
40150|sau|9.8|7.6|24|10|-|cong|1|2|
40350|xoai|8|7|22|2|+|tron|2|2|tán vòm sáng dày
40863|sau|8.5|6.8|18|4|D|cao|1|1|
40980|sau|8.4|7.6|24|8|+|cong|0|2|thân vặn, nhiều cành
41250|bang_lang_hoa|9.8|7.8|26|4|-|che3|2|2|chùm hoa tím, treo đèn lồng
41480|nhan|9|7|22|3|+|cao|2|1|
41590|sau|10.6|8|26|2|-|tron|2|2|tán sáng
41960|la_ru|7.6|3.6|16|1|D|cao|2|2|thân phủ dây leo
42210|xa_cu|9.6|7.4|30|2|+|thang|1|2|thân đen thẳng
42620|xa_cu|11|7.4|26|6|+|cong|1|2|thân vằn vòng
43300|bang|8.6|8|28|4|-|lech|2|2|
43800|sau|9.4|5.6|20|2|+|cao|1|2|
44560|bang_lang_hoa|9.2|6.8|22|3|-|che3|2|2|chùm hoa tím
44800|bang_lang_hoa|9.6|7.2|28|4|+|cong|2|2|chùm hoa tím
45080|nhan|8.4|6.4|20|3|-|tron|2|2|lá sẫm vàng
45620|sau|8.6|7|22|2|+|tron|2|2|'''
# Phố khác : dáng đọc thêm trên dãy ảnh [phố, x, y gần đúng lấy theo ghi chú của bảng cũ] không cần ; cay_loai.py đọc « nghiêng, cong, hai thân, cọc chống, cổ thụ, cắt tỉa » trong ghi chú.
def doc(t):
  o=[]
  for l in t.strip().split('\n'):
    d,loai,cao,tan,goc,ng,ve,dang,day,ch,gc=l.split('|'); o.append(dict(d=int(d),loai=loai,cao=float(cao),tan=float(tan),goc=int(goc),nghieng=float(ng),ve=ve,dang=dang,day=int(day),chac=int(ch),ghi_chu=gc))
  return o
BANG=[('Phố Phạm Ngũ Lão','E',doc(PNL_E)),('Phố Phạm Ngũ Lão','W',doc(PNL_W)),('Đường Bạch Đằng','E',doc(BD_E))]
