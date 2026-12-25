"""Nhà có hình khối chi tiết, đo trên Street View (m). Mỗi nhà : list khối (tên, màu, [o0, o1], [[s, z]…] đa giác lồi).
s = từ trái sang phải khi đứng ngoài phố nhìn vào, o = nhô ra phố (âm = thụt vào), z = cao từ vỉa hè, 0 = mặt trụ tầng trệt."""
KEM, TRANG, CUA, THEP, DA, NGOI, GO, BONG, BONG2 = '#e9dcbd', '#f3eee0', '#dcd5c4', '#aaa598', '#4a4643', '#9c4434', '#5c2f26', '#c9bb99', '#dacdac'      # BONG : tường nằm trong bóng ban công
V = -.3                                              # mặt tường thụt sau trụ


def hop(ten, m, s0, s1, o0, o1, z0, z1): return ten, m, [o0, o1], [[s0, z0], [s1, z0], [s1, z1], [s0, z1]]


# 92 : pano lJUXa5hx3fxYQHms16PsWw (hướng 100 độ ngẩng 0 / 45, hướng 116 độ ngẩng 48), JH2QR3eUiHlswXvdDVOldQ (55 / 25), 06-2019.
# Máy ảnh cách mặt trụ 4,85 m, cao 2,42 m so với vỉa hè ; hai cách tính tỉ lệ (bề ngang nhà, độ cao máy) khớp nhau.
W, S, C, M = 4.33, 14.35, 13.1, 14.65; G = W / 2
N92 = [
    ('thân nhà', KEM, [-S, V], [[0, -.3], [W, -.3], [W, C], [G, M], [0, C]]),
    hop('bậc thềm', DA, 0, W, 0, .25, -.3, .18),
    hop('trụ trái', TRANG, 0, .42, V, 0, -.3, 3.08), hop('trụ phải', TRANG, 3.75, W, V, 0, -.3, 3.08),
    hop('cửa cuốn', THEP, .42, 3.75, V, -.15, 0, 2.8), hop('đà cửa', KEM, .42, 3.75, V, 0, 2.8, 3.08),
    hop('tường trên cửa', KEM, 0, W, V, 0, 3.08, 4.75), hop('gờ ngang', TRANG, 0, W, 0, .12, 3.08, 3.5),
    hop('bóng ban công tầng 2', BONG, 0, W, 0, .02, 4.4, 4.75), hop('bóng nhạt tầng 2', BONG2, 0, W, 0, .01, 4.0, 4.4),
    ('mũ tam giác', TRANG, [0, .12], [[0, 3.5], [W, 3.5], [G, 4.47]]),
    hop('sàn ban công tầng 2', TRANG, 0, W, V, .95, 4.75, 5.15), hop('gờ ban công tầng 2', KEM, 0, W, V, 1.03, 5.15, 5.3),
    hop('lan can tầng 2', KEM, .42, 3.91, .8, .95, 5.3, 5.82),
    hop('trụ lan can trái', TRANG, 0, .42, .55, .97, 5.3, 6.3), hop('trụ lan can phải', TRANG, 3.91, W, .55, .97, 5.3, 6.3),
    ('lượn trái', TRANG, [.78, .97], [[.42, 5.82], [1.5, 5.82], [1.5, 6.1], [.95, 6.0], [.42, 5.92]]), ('lượn phải', TRANG, [.78, .97], [[2.83, 5.82], [3.91, 5.82], [3.91, 5.92], [3.38, 6.0], [2.83, 6.1]]),
    hop('giữa lan can', TRANG, 1.5, 2.83, .76, 1.0, 5.3, 6.02), hop('bệ giữa', TRANG, 1.95, 2.38, .76, 1.0, 6.02, 6.2),
    hop('hông lan can trái', KEM, 0, .15, 0, .55, 5.3, 5.82), hop('hông lan can phải', KEM, 4.18, W, 0, .55, 5.3, 5.82),
    hop('trụ tường trái', TRANG, 0, .6, V, 0, 5.3, 11.5), hop('trụ tường phải', TRANG, 3.73, W, V, 0, 5.3, 11.5),
    hop('đầu trụ trái', TRANG, 0, .66, V, .08, 11.5, 11.7), hop('đầu trụ phải', TRANG, 3.67, W, V, .08, 11.5, 11.7),
    hop('khung cửa tầng 2', TRANG, .72, 3.37, V, -.22, 5.3, 8.0), hop('cánh cửa tầng 2 trái', CUA, .84, 2.02, V, -.18, 5.3, 7.88), hop('cánh cửa tầng 2 phải', CUA, 2.07, 3.25, V, -.18, 5.3, 7.88),
    hop('gờ trên cửa tầng 2', TRANG, .58, 3.51, V, -.02, 8.0, 8.28),
    hop('bóng ban công tầng 3', BONG, .6, 3.73, V, V + .02, 8.28, 8.8), hop('tường thụt tầng 2', BONG2, .6, 3.73, V, V + .01, 5.3, 8.28), hop('tường thụt tầng 3', BONG2, .6, 3.73, V, V + .01, 9.1, 12.4), hop('bóng mái', BONG, 0, W, V, V + .02, 12.4, C),
    hop('sàn ban công tầng 3', TRANG, .6, 3.73, V, 1.05, 8.8, 9.1), hop('gờ ban công tầng 3', TRANG, .55, 3.78, V, 1.12, 9.1, 9.22),
    hop('trụ con trái', TRANG, .6, .92, .75, 1.07, 9.22, 10.02), hop('trụ con phải', TRANG, 3.41, 3.73, .75, 1.07, 9.22, 10.02),
    hop('tay vịn trước', TRANG, .92, 3.41, .86, 1.04, 9.78, 9.92), hop('tay vịn trái', TRANG, .62, .8, V, .75, 9.78, 9.92), hop('tay vịn phải', TRANG, 3.53, 3.71, V, .75, 9.78, 9.92),
    *[hop('con tiện', TRANG, x - .055, x + .055, .9, 1.0, 9.22, 9.78) for x in [1.08 + .241 * i for i in range(10)]],
    *[hop('con tiện hông', TRANG, x - .05, x + .05, o, o + .1, 9.22, 9.78) for x in (.71, 3.62) for o in (-.1, .15, .4)],
    ('đầu hồi nhô ra', KEM, [V, .85], [[0, C], [W, C], [G, M]]),
    hop('con sơn trái', GO, .2, .32, V, .2, 12.45, C), hop('con sơn phải', GO, 4.01, 4.13, V, .2, 12.45, C),
    ('mái ngói trái', NGOI, [-S - .1, .97], [[0, C], [G, M], [G, M + .16], [0, C + .16]]), ('mái ngói phải', NGOI, [-S - .1, .97], [[W, C], [W, C + .16], [G, M + .16], [G, M]]),
]
NHA = {'92': dict(rong=W, cao=M + .16, khoi=N92)}
