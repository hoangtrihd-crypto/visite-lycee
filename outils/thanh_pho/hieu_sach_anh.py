"""Ghép bốn ảnh ChatGPT của hiệu sách 19 Trần Hưng Đạo thành một tờ : v37/cong_trinh/hieu_sach.webp (đọc trong hieu_sach.js, bảng TO).
Ảnh gốc : tu_lieu_cg/hieu_sach/*.webp. Góc vát : xoá ban công vẽ trong ảnh (dựng 3D) và đổi gạch tầng 1 sang hồng như hai mặt kia."""
import os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); G = D + '/tu_lieu_cg/hieu_sach/'
def mo(ten):
    a = np.array(Image.open(G + ten + '.webp').convert('RGBA')); kin = a[..., 3] > 200
    for y in range(a.shape[0]):   # mép trong suốt : kéo màu điểm kín gần nhất cùng hàng
        x = np.flatnonzero(kin[y])
        if len(x): a[y, :x[0] + 6] = a[y, min(x[0] + 6, a.shape[1] - 1)]; a[y, x[-1] - 5:] = a[y, max(0, x[-1] - 6)]
    return a[..., :3]
thd, goc, ll, bien = (mo(t) for t in ('mat_tran_hung_dao', 'goc_vat', 'mat_le_loi', 'bien'))
k = 2048 / 820; P = lambda v: round(v * k)
def day(a, y0, y1, x0, x1, n0, n1):   # lấp hàng y0-y1 bằng hàng n0-n1 soi gương lặp lại
    n = a[n0:n1, x0:x1].copy(); n = np.concatenate([n, n[::-1]]); a[y0:y1, x0:x1] = np.resize(n, (y1 - y0,) + n.shape[1:])
day(goc, P(350), P(413), P(68), P(212), P(341), P(349))            # cánh cửa kéo xuống tới sàn ban công
for x0, x1 in ((P(38), P(68)), (P(212), P(243))): day(goc, P(350), P(413), x0, x1, P(300), P(345))
day(goc, P(413), P(464), P(38), P(243), P(465), P(473))
y0, x0, x1 = P(517), P(46), P(234); nen = goc[P(560):P(780), 8:x0 - 12].reshape(-1, 3).mean(0); hong = ll[P(560):P(780), 20:150].reshape(-1, 3).mean(0); t = goc[y0:P(800)].astype(np.float32) * (hong / nen); m = np.ones(goc.shape[1], bool); m[x0:x1] = 0
r = goc[y0:P(800)]; r[:, m] = np.clip(t, 0, 255).astype(np.uint8)[:, m]; r[:P(537) - y0, ~m] = np.clip(t, 0, 255).astype(np.uint8)[:P(537) - y0, ~m]
TO = {'bien': (bien, 0, 0, 2048, 357), 'thd': (thd, 0, 360, 1340, 1219), 'goc': (goc, 1350, 360, 690, 1999), 'll': (ll, 0, 1590, 1340, 1357)}
S = Image.new('RGB', (2048, 2948))
for a, x, y, w, h in TO.values(): S.paste(Image.fromarray(a).resize((w, h), Image.LANCZOS), (x, y))
S.save(D + '/../../v37/cong_trinh/hieu_sach.webp', quality=86, method=5); print(S.size)
