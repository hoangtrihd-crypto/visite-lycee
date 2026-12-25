"""Hình cho module dựng nhà (v37/nha/wad.webp), lấy từ thư mục rue_HaiBaTrung (map CS 1.6 của anh LE).

python3 hinh_wad.py <rue_HaiBaTrung> <v37/nha/wad.webp>
Chỉ dùng : ảnh Poly Haven (CC0) ở 01_photos/textures_cc0_polyhaven và các bộ cửa vẽ lại ở 04_textures/portes (pf_*, không phải portes_photo).
KHÔNG dùng ph_*, rdc_*, fa_*, et_*, m1_*, VN*, portes_photo : đó là ảnh chụp Google Street View (có dấu © Google), không được đưa lên trang công khai.
Mỗi ô 256 × 256, xếp hàng ngang theo thứ tự HINH_WAD trong thu_vien.js : đỏ = trộn màu chính → màu phụ (kính, bóng tối), lục = sáng tối (204 = đúng màu), lam = vết bẩn, alpha = chỗ trống.
Lan can của garde_corps.wad chỉ cao 64 điểm ảnh, phóng to thì mờ : họa tiết được vẽ lại nét hơn thẳng trong thu_vien.js (lc_*)."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, uniform_filter
GOC, RA = sys.argv[1:3]; S = 256
def anh(p, n=S): return np.asarray(Image.open(f'{GOC}/{p}').convert('RGB').resize((n, n), Image.LANCZOS), float)
def xam(a): return a @ [.3, .59, .11]
def phang(l, r): m = G(l, r, mode='wrap'); return l / np.maximum(m, 1)          # bỏ mảng sáng tối lớn, giữ chi tiết
def o(r, g, b, a=1): return np.stack([np.clip(v, 0, 1) * 255 for v in np.broadcast_arrays(r, g, b, a)], -1).astype(np.uint8)
def ph(t): return anh(f'01_photos/textures_cc0_polyhaven/ph_{t}.jpg')
def vet(l):                                                                     # vệt nước, bụi : loang nhẹ theo chiều đứng, không thành đốm
    d = G(l, (20, 3), mode='wrap') + .7 * G(l, (9, 9), mode='wrap'); d = (d.mean() - d) / d.std(); return np.clip(.4 + .3 * d, 0, 1)
O = {}
a = xam(ph('painted_plaster_wall')); b = xam(ph('white_plaster_rough_02')); O['tron'] = o(0, .8 * (1 + 1.1 * (phang(a, 30) - 1)) * (1 + .3 * (phang(b, 6) - 1)), .3 * vet(a))
a = xam(ph('concrete_wall_007')); b = xam(ph('concrete_wall_008')); O['be_tong'] = o(0, .78 * (1 + 1.0 * (phang(a, 25) - 1)) * (1 + .8 * (phang(b, 15) - 1)), .45 * vet(a))
a = xam(ph('worn_shutter')); O['cuon'] = o(0, .8 * (1 + 1.5 * (phang(a, 35) - 1)), .3 * vet(a))
# ---- cửa : bản đỏ và bản lục của cùng một cửa khác nhau ở phần gỗ, giống nhau ở kính và tường
def cua(t, c, vom=None):
    q = [np.asarray(Image.open(f'{GOC}/04_textures/portes/pf_{t}_{k}.png').convert('RGB'), float) for k in 'rvg']
    go = uniform_filter((np.maximum(abs(q[0] - q[1]).max(-1), abs(q[0] - q[2]).max(-1)) > 26).astype(float), 3) > .45; H, W = go.shape; x0, y0, x1, y1 = c; T = np.zeros((H, W), bool); T[y0:y1, x0:x1] = True
    if vom: Y, X = np.mgrid[0:H, 0:W]; T &= (Y > vom) | (((X - (x0 + x1 - 1) / 2) / ((x1 - x0) / 2)) ** 2 + ((Y - vom) / (vom - y0)) ** 2 <= 1)
    l = xam(q[2]); sang = l > 135; kinh = T & ~go & ~sang; kinh &= uniform_filter(kinh.astype(float), 5) > .3; mk = np.median(l[kinh]) if kinh.any() else 40
    g = np.where(kinh, np.clip(.8 * l / mk, .3, 1), np.clip(.82 * l / np.median(l[go & T]), 0, 1)); f = lambda v: np.asarray(Image.fromarray(v.astype(np.float32)).crop(c).resize((S, S), Image.BICUBIC))
    return o(f(kinh), f(g), 0, f(T) > .5)
ghep = lambda ds: np.concatenate([np.asarray(Image.fromarray(v).resize((S // len(ds), S), Image.BICUBIC)) for v in ds], 1)
O['cua_go'] = ghep([cua('eventail', (19, 75, 61, 240)), cua('eventail', (64, 75, 106, 240))] * 2)
O['cua_go_kinh'] = ghep([cua('claustra', (10, 82, 62, 238)), cua('claustra', (65, 82, 113, 238))] * 2)
O['cua_chop'] = ghep([cua('persvert', (18, 74, 61, 240)), cua('persvert', (64, 74, 106, 240))] * 2)
O['cua_go6'] = cua('baie6', (6, 18, 250, 240)); O['cua_vom_kinh'] = cua('cintre', (18, 24, 239, 240), 95); O['cua_vom_go'] = cua('eventail', (16, 24, 112, 241), 73)
O['cua_go_hoa'] = cua('claustra', (10, 12, 118, 240)); O['cua_nua_chop'] = cua('mixte', (8, 10, 248, 240)); O['cua_lach'] = cua('persbrun', (8, 28, 248, 240))
Image.fromarray(np.concatenate(list(O.values()), 1)).save(RA, quality=90, alpha_quality=100, method=6); print(list(O))
if len(sys.argv) > 3: Image.fromarray(np.concatenate([np.concatenate((list(O.values()) + [np.zeros((S, S, 4), np.uint8)] * 9)[i:i + 6], 1) for i in (0, 6)], 0)).save(sys.argv[3])
