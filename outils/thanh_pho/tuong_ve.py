"""Tường cũ tự vẽ : vết bẩn đặt đúng chỗ theo chiều cao một tầng (mái hắt nước ở trên, ẩm ở chân), thêm vào thư viện của vat_lieu.py.

Không dùng điểm ảnh nào của Street View : chỉ nhìn ảnh để biết vết bẩn nằm ở đâu, đậm nhạt ra sao, rồi vẽ bằng nhiễu ngẫu nhiên.
Tên bắt đầu bằng s_ : nha.js kéo hình vừa khít từ sàn đến trần (b.tangZ), chỉ lặp theo chiều ngang.
python3 tuong_ve.py xem.jpg : vẽ thử cả bộ."""
import sys, numpy as np
from scipy.ndimage import gaussian_filter as G
S, KN = 256, 2                                   # vẽ gấp đôi rồi thu nhỏ
N = S * KN
def nhieu(r, sy, sx):   # nhiễu mịn 0..1 (trung bình .5), liền mép theo chiều ngang
    a = G(r.standard_normal((N, N)), (sy * KN, sx * KN), mode=('nearest', 'wrap')); return np.clip(.5 + a / a.std() * .2, 0, 1)
def tang(r, *co): return sum(nhieu(r, s, s) / (i + 1) ** .5 for i, s in enumerate(co)) / sum(1 / (i + 1) ** .5 for i in range(len(co)))
buoc = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
Y, X = np.mgrid[0:N, 0:N] / N                    # Y = 0 ở trần, 1 ở sàn
def tron(c, mau, k): return c * (1 - k[..., None]) + np.array(mau) * k[..., None]
def vet(r, day, dai, hep=2.2):   # vệt nước chảy từ trên xuống ; day = tỉ lệ cột có vệt, dai = dài trung bình
    m = np.zeros((N, N))
    for s, w in ((hep, 1), (hep * 3, .8), (hep * 9, .7)):
        d = nhieu(r, 1e-3, s)[0]; d = buoc(d, .72 - day * .5, .95 - day * .3); L = dai * (.35 + 1.3 * nhieu(r, 1e-3, s * 1.5)[0]); lech = (nhieu(r, 40, 6) - .5) * .02
        m = np.maximum(m, w * d * np.exp(-(Y / np.maximum(L, .03)) ** 1.6) * (.75 + .5 * nhieu(r, 14, .8))); m = np.take_along_axis(m, (np.arange(N)[None] + (lech * N).astype(int)) % N, 1)
    return np.clip(m, 0, 1)
def nen(r, do=.07): return np.repeat((1 + do * 2 * (tang(r, 30, 9, 3) - .5) + .05 * (nhieu(r, .6, .6) - .5))[..., None], 3, 2)
DEN, NAU, XANH, XI = (.2, .19, .18), (.52, .43, .32), (.42, .44, .3), (.66, .65, .62)
def s_nhe(r): c = nen(r, .05); c = tron(c, NAU, .3 * vet(r, .35, .22)); return tron(c, XANH, .18 * buoc(Y + .12 * nhieu(r, 5, 12), .93, 1.08))
def s_mua(r): c = nen(r); c = tron(c, DEN, .62 * vet(r, .6, .42)); c = tron(c, DEN, .35 * buoc(.09 - Y + .06 * tang(r, 9, 3), 0, .08)); return tron(c, NAU, .3 * buoc(Y + .16 * tang(r, 12, 4), .94, 1.12))
def s_den(r): c = nen(r, .12); k = buoc(.34 - Y + .5 * (tang(r, 26, 8, 3) - .5), -.06, .3); c = tron(c, NAU, .5 * buoc(.6 - Y + .5 * (tang(r, 30, 9) - .5), 0, .5)); c = tron(c, DEN, .82 * k * (.6 + .6 * nhieu(r, 3, 2))); return tron(c, DEN, .6 * vet(r, .7, .6))
def s_chan(r): c = nen(r); h = Y + .3 * (tang(r, 16, 5, 2) - .5); c = tron(c, XANH, .55 * buoc(h, .66, .95)); c = tron(c, DEN, .5 * buoc(h, .88, 1.05)); v = np.exp(-((h - .68) / .02) ** 2); c = tron(c, (1.16, 1.15, 1.1), .5 * v); return tron(c, DEN, .25 * vet(r, .3, .2))
def bong(r, muc, co=(26, 8, 2.5)): d = tang(r, *co) + muc; k = buoc(d, .56, .575); vien = buoc(d, .535, .556) * (1 - k); return k, vien
def s_troc(r): c = nen(r); k, v = bong(r, .1 * (Y - .5) - .035); c = tron(c, NAU, .35 * vet(r, .4, .4)); c = c * (1 + .1 * v[..., None]); l = np.repeat((.72 + .3 * (tang(r, 8, 2) - .5))[..., None], 3, 2) * np.array((1, .96, .9)); c = c * (1 - k[..., None]) + l * k[..., None]; b = np.roll(k, 3, 0) * 0 + np.clip(np.roll(1 - k, 4, 0) - (1 - k), 0, 1); return tron(c, DEN, .45 * b)
def gach(r):
    h, w = N // 46, N // 16; j = (Y * N / h).astype(int); x = X * N + (j % 2) * w / 2; i = (x / w).astype(int) % 16; q = r.random((60, 17)); s = .55 + .35 * q[j % 60, i]; hd = r.random((60, 17))[j % 60, i]
    c = np.stack([s * 1.05, s * (.6 + .12 * hd), s * (.45 + .1 * hd)], -1); mach = ((Y * N) % h < 2.6) | (x % w < 2.6); c[mach] = (.72, .69, .62); return c * (.85 + .3 * nhieu(r, 2, 2))[..., None]
def s_gach(r): c = nen(r); c = tron(c, NAU, .3 * vet(r, .4, .3)); k, v = bong(r, .34 * (Y - .72)); c = c * (1 + .12 * v[..., None]); g = gach(r); bo = np.clip(np.roll(1 - k, 7, 0) - (1 - k), 0, 1); c = c * (1 - k[..., None]) + g * k[..., None]; return tron(c, DEN, .55 * bo + .25 * buoc(Y, .92, 1.02))
def s_va(r):
    c = nen(r); c = tron(c, NAU, .3 * vet(r, .4, .3))
    for _ in range(5): x, y, w, h = r.random(), .15 + .75 * r.random(), .05 + .12 * r.random(), .04 + .12 * r.random(); dx = np.abs((X - x + .5) % 1 - .5); d = np.maximum(dx / w, np.abs(Y - y) / h) + .35 * (tang(r, 12, 4) - .5); k = buoc(-d, -1, -.86); c = tron(c, np.array(XI) * (.9 + .25 * r.random()), .5 * k)
    for _ in range(2):   # vết nứt
        x, y, a = r.random() * N, r.random() * N * .6, 1.57 + r.normal() * .5
        for _ in range(int(N * .45)): x += np.cos(a); y += np.sin(a); a += r.normal() * .16; a += (1.57 - a) * .03; i, j = int(y), int(x) % N; c[min(max(i, 0), N - 1), [j, (j + 1) % N]] *= .5
    return c
def s_hong(r):   # tường hông trát xi măng : vệt đen lớn từ đỉnh, đường ngang từng tầng
    c = np.repeat((.98 + .3 * (tang(r, 40, 12, 3) - .5))[..., None], 3, 2) * np.array((1, .98, .94)); c = tron(c, DEN, .75 * np.maximum(vet(r, .75, .7, 4), .8 * buoc(.16 - Y + .3 * (tang(r, 20, 6) - .5), 0, .14))); m = np.exp(-(((Y * 3 + .02 * nhieu(r, 1, 30)) % 1 - .5) / .008) ** 2); return tron(c, DEN, .3 * m + .25 * buoc(Y + .2 * tang(r, 14, 4), .98, 1.12))
def s_reu(r): c = nen(r, .1); k = buoc(tang(r, 24, 7, 2) + .35 * np.abs(Y - .5), .52, .75); c = tron(c, XANH, .75 * k); return tron(c, DEN, .65 * np.maximum(vet(r, .6, .5), buoc(.12 - Y + .2 * (tang(r, 12, 4) - .5), 0, .12)))
# tên, tên tiếng Việt, cách vẽ, rộng (m), tuổi, màu gợi ý
BO = [('s_nhe', 'Tường sạch, bụi dưới mái', s_nhe, 5, .25, '#ddd6c6'), ('s_mua', 'Vệt nước mưa từ mái', s_mua, 5, .5, '#d8cfbc'), ('s_chan', 'Ẩm mốc chân tường', s_chan, 4.6, .55, '#d6cbb0'), ('s_va', 'Vá xi măng, nứt', s_va, 5, .65, '#d2c8b4'),
      ('s_troc', 'Sơn bong mảng, lộ vữa', s_troc, 4.4, .75, '#cfc6b0'), ('s_den', 'Mốc đen từ mái xuống', s_den, 5, .85, '#c9c0ac'), ('s_reu', 'Rêu xanh và mốc', s_reu, 4.6, .95, '#b8b89c'), ('s_gach', 'Vữa rụng, lộ gạch chân tường', s_gach, 4, .95, '#cfc6b0'), ('s_hong', 'Tường hông xi măng, vệt đen', s_hong, 7, .7, '#b4aea2')]
def ve(f, hat): c = f(np.random.default_rng(hat)); c = c.reshape(S, KN, S, KN, 3).mean((1, 3)); t = np.sqrt(np.clip(c / 2, 0, 1)); return (np.concatenate([t, np.ones((S, S, 1))], -1) * 255).round().astype(np.uint8)
def tat_ca(): return [(ten, [w, 0, mau, 'lieu', viet, tuoi, mau], ve(f, 11 + i)) for i, (ten, viet, f, w, tuoi, mau) in enumerate(BO)]
if __name__ == '__main__':
    from PIL import Image
    O = Image.new('RGB', (3 * 520, 3 * 270), 'white')
    for i, (ten, v, a) in enumerate(tat_ca()):
        m = np.array([int(v[2][j:j + 2], 16) / 255 for j in (1, 3, 5)]) ** 2.2; c = np.clip((a[..., :3] / 255.) ** 2 * 2 * m, 0, 1) ** (1 / 2.2); J = Image.fromarray((np.concatenate([c, c], 1) * 255).astype(np.uint8)); O.paste(J, (i % 3 * 520, i // 3 * 270))
    O.save(sys.argv[1], quality=90)
