"""Cửa, lan can, ngói cắt từ bộ tư liệu Thanh-Nien-Rebuild của anh LE (19 nhà đường Thanh Niên), để sẵn trong tu_lieu_tn/.

Nguồn : các hình « Rear-clean », « Railing-trim », « Side » do ImageGen vẽ lại (xem Provenance.json của bộ đó), không phải ảnh chụp ; tên cửa hàng, số điện thoại không cắt vào.
anh_cua.py thêm CUA vào anh.webp, vat_lieu.py thêm LAN_CAN và NGOI vào vat_lieu.webp."""
import os
from PIL import Image
KHO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tu_lieu_tn')
mo = lambda t: Image.open(f'{KHO}/{t}.webp')
# tên, loại cửa dùng được (xem chonAnh trong nha.js)
CUA = {
  'k_t04cong': 'sat',
  'k_t04vom': 'go_kinh kinh',
  'k_t04so': 'cuaso go_kinh',
  'k_t05so': 'cuaso go_kinh',
  'k_t05o': 'kinh_t',
  'k_t05kinh': 'kinh',
  'k_t06xep': 'keo',
  'k_t06so': 'go_kinh',
  'k_t06so2': 'cuaso go_kinh',
  'k_t08b': 'kinh_t',
  'k_t08c': 'kinh_t cuaso',
  'k_t08d': 'kinh_t',
  'k_t08cafe': 'kinh mo',
  'k_t09a': 'kinh_t',
  'k_t09b': 'kinh_t',
  'k_t09c': 'kinh_t',
  'k_t09cua': 'kinh',
  'k_t10b': 'kinh_t',
  'k_t10c': 'kinh_t',
  'k_t11a': 'go_kinh kinh',
  'k_t11b': 'kinh',
  'k_t13a': 'kinh_t',
  'k_t13b': 'kinh_t cuaso',
  'k_t14a': 'kinh_t',
  'k_t14b': 'kinh_t',
  'k_t15a': 'sat',
  'k_t15b': 'kinh_t',
  'k_t15d': 'go1',
  'k_t16a': 'kinh_t go_kinh',
  'k_t16b': 'go1',
  'k_t16c': 'kinh',
  'k_t17a': 'go_kinh kinh',
  'k_t17b': 'go_kinh go',
  'k_t17c': 'go_kinh kinh',
  'k_t17d': 'cuaso go_kinh',
  'k_t17e': 'cuaso go_kinh',
  'k_t17f': 'go1',
  # cả mặt tường một tầng (tg_), cả tầng trệt (mat_)
  'tg_t05': '', 'tg_t05r': '', 'tg_t06': '', 'mat_t06': '', 'tg_t08a': '', 'tg_t08b': '', 'mat_t08': '', 'tg_t09a': '', 'tg_t09b': '', 'tg_t09c': '', 'mat_t09': '', 'tg_t10': '', 'mat_t10': '', 'tg_t11': '', 'tg_t11v': '', 'mat_t11': '', 'tg_t13v': '', 'tg_t13': '', 'tg_t14': '', 'mat_t14': '', 'tg_t15a': '', 'tg_t15b': '', 'mat_t15': '', 'tg_t16': '', 'mat_t16': '', 'tg_t17': '', 'mat_t17': '', 'mat_t04': '',
}
# tên, tên tiếng Việt, bề rộng một nhịp hình (m), 'm' = nhuộm được / 't' = giữ màu, tuổi
LAN_CAN = [
  ('l_tienxam', 'Con tiện đá sáng', 1.41, 'm', .1), ('l_tiencam', 'Con tiện hồng, tay cam', 1.44, 't', .2), ('l_tienkem', 'Con tiện kem', 1.81, 'm', .1), ('l_vomgach', 'Vòm nhỏ, tay đất nung', 1.31, 't', .2),
  ('l_khetrang', 'Tường trắng khoét khe', 1.46, 'm', .1), ('l_bungsong', 'Song sắt phình bụng', 1.04, 'm', .1), ('l_songden', 'Song đứng mảnh', 1.71, 'm', .05), ('l_hoaden', 'Sắt uốn hoa cổ điển', 1.37, 'm', .15)]
NGOI = [('n_da', 'Ngói đá đen, vảy', 2.4, .6, 'm', .15)]
