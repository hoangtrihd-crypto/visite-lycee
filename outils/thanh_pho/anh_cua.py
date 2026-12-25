"""Tờ ảnh cửa và mặt tiền tầng trệt : v37/nha/anh.webp + v37/nha/anh.js, lấy từ thư mục rue_HaiBaTrung của anh LE (WAD + 01_photos/photos_LE).

python3 anh_cua.py <rue_HaiBaTrung> <v37/nha/> [ảnh xem thử.jpg]
Mỗi dòng : tên, nguồn, bốn góc trong ảnh gốc (trên trái, trên phải, dưới phải, dưới trái), loại dùng được. Biển có tên cửa hàng / số điện thoại, người, xe đứng chắn : cắt bỏ hoặc làm mờ.
Ảnh có gốc Google Street View ; anh LE quyết định dùng (25/12/2026) và nhận trách nhiệm."""
import sys, glob, struct, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
GOC, RA = sys.argv[1:3]
def wad(f):
    b = open(f, 'rb').read(); n, k = struct.unpack('<ii', b[4:12]); R = {}
    for i in range(n):
        p, *_, nm = struct.unpack('<iiibbh16s', b[k + 32 * i:k + 32 * i + 32]); w, h = struct.unpack('<II', b[p + 16:p + 24]); m = struct.unpack('<4I', b[p + 24:p + 40]); q = p + m[3] + (w // 8) * (h // 8) + 2
        I = Image.frombytes('P', (w, h), b[p + m[0]:p + m[0] + w * h]); I.putpalette(b[q:q + 768]); R[nm.split(b'\0')[0].decode('latin1')] = I.convert('RGB')
    return R
W = {}
for f in glob.glob(GOC + '/**/*.wad', recursive=True): W.update(wad(f))
anh = lambda t: W[t] if t in W else Image.open(f'{GOC}/01_photos/photos_LE/{t}.png').convert('RGB')
def ht(a, b, c, d): return [(a, b), (c, b), (c, d), (a, d)]
def ti(s, x0, y0, g): return [((x - x0) / s, (y - y0) / s) for x, y in g]           # góc đo trên bảng xem thử
D = [
  # cả mặt tiền tầng trệt, đúng nhà
  ('mat_63', 'HBT_63_do_dien', ti(.7645, 1605, 0, [(1618, 14), (1992, 8), (1985, 448), (1626, 446)]), ''),
  ('mat_81', 'HBT_81_83', ti(.564, 0, 0, [(48, 24), (377, 20), (378, 438), (48, 424)]), ''),
  ('mat_83', 'HBT_81_83', ti(.564, 0, 0, [(380, 5), (815, 5), (815, 452), (380, 445)]), ''),
  ('mat_85', 'HBT_85_87_acquy', ti(.5187, 860, 0, [(864, 156), (1158, 150), (1158, 404), (864, 404)]), ''),
  ('mat_100', 'HBT_100_porte_inox', ti(.6449, 0, 0, [(28, 12), (392, 14), (386, 404), (30, 420)]), ''),
  ('mat_104', 'HBT_104_grille_accordeon', ti(.7096, 411, 0, [(420, 24), (905, 22), (905, 466), (420, 466)]), ''),
  ('mat_108', 'HBT_108_110', ti(.5977, 912, 0, [(1274, 122), (1586, 145), (1582, 418), (1274, 416)]), ''),
  ('mat_110', 'HBT_108_110', ti(.5977, 912, 0, [(970, 92), (1270, 88), (1270, 416), (970, 408)]), ''),
  # cửa
  ('k_87', 'HBT_85_87_acquy', ti(.5187, 860, 0, [(1232, 148), (1474, 150), (1466, 382), (1232, 384)]), 'kinh'),
  ('k_94', 'HBT_94_hang_xach_tay', ti(.728, 1551, 0, [(1648, 141), (1905, 141), (1905, 340), (1650, 340)]), ''),
  ('k_81', 'HBT_81_83', ti(.564, 0, 0, [(86, 136), (334, 128), (336, 426), (90, 414)]), 'kinh'),
  ('k_85', 'HBT_85_87_acquy', ti(.5187, 860, 0, [(935, 196), (1148, 196), (1149, 402), (938, 400)]), 'sat_hoa'),
  ('k_100', 'HBT_100_porte_inox', ti(.6449, 0, 0, [(56, 150), (363, 152), (361, 402), (58, 412)]), 'sat'),
  ('k_104', 'HBT_104_grille_accordeon', ti(.7096, 411, 0, [(462, 131), (857, 131), (857, 465), (462, 465)]), 'keo'),
  ('k_110', 'HBT_108_110', ti(.5977, 912, 0, [(1002, 199), (1236, 199), (1238, 340), (1002, 340)]), 'keo'),
  ('k_nau', 'bl_rdc', ti(1.289, 545, 360, ht(592, 431, 834, 683)), 'keo'), ('k_vang', 'ro_rdc', ti(1.289, 881, 360, ht(914, 442, 1178, 688)), 'keo'),
  ('k_be', 've_rdc', ti(1.289, 1217, 360, ht(1262, 455, 1503, 688)), 'keo'), ('k_xam', 'h43_rdc', ti(1.289, 0, 706, ht(261, 775, 456, 1022)), 'keo'),
  ('k_ri', 'ag_r0', ti(.688, 1002, 706, ht(1046, 788, 1350, 1018)), 'keo sat'), ('k_xanhxam', 'c1_grille', ht(1, 1, 127, 206), 'keo'),
  ('k_58', 'VN58_RDC', ti(.508, 802, 306, ht(814, 345, 920, 431)), 'keo'), ('k_18', 'VN018_RDC', ti(.508, 1256, 160, ht(1267, 193, 1333, 284)), 'keo'),
  ('k_xanh', 'rdc_vert142', ti(1.25, 326, 1088, ht(329, 1158, 643, 1415)), 'keo'), ('k_la', 'rdc_vert32', ti(1.328, 564, 730, ht(590, 808, 979, 1052)), 'keo'),
  ('k_cu', 'VN047_RDC', ti(.508, 1836, 160, ht(1849, 208, 1951, 287)), 'keo'), ('k_sat', 'BR305_GATE6', ht(1, 1, 127, 127), 'keo sat'),
  ('k_inox', 'VN007_RDC', ti(.508, 1075, 160, ht(1088, 201, 1175, 284)), 'sat'), ('k_trang', 'c1_porte', ti(1.289, 1515, 14, ht(1531, 22, 1831, 328)), 'sat_hoa sat'),
  ('k_hoa', 'ag_e1', ti(.645, 0, 1052, ht(118, 1184, 298, 1365)), 'sat_hoa go_kinh'), ('k_do', 'm39_rdc', ti(.645, 0, 14, ht(50, 68, 279, 324)), 'go go_kinh'),
  ('k_go2', 'm39_etage', ti(.645, 336, 14, ht(441, 130, 562, 342)), 'go'), ('k_go1', 'm91_bas', ti(1.289, 1008, 14, ht(1052, 107, 1131, 322)), 'go1'),
  ('k_goxanh', 'h43_rdc', ti(1.289, 0, 706, ht(49, 776, 214, 1022)), 'go go_kinh'), ('k_go3', '055_R1_sansGC', ti(1.016, 1052, 160, ht(1121, 204, 1166, 282)), 'go'),
  ('k_go4', 'rdc_bois66', ti(1.25, 0, 372, ht(5, 398, 268, 708)), 'go go_kinh'),
  ('k_xamgo', '051_sansGC', ti(1.354, 1089, 14, ht(1156, 44, 1198, 134)), 'go'), ('k_goden', '060_sansGC', ti(1.016, 1378, 14, ht(1446, 65, 1482, 131)), 'go'),
  ('k_chopxanh', 'c1_fen', ht(2, 4, 254, 254), 'chop'), ('k_chopxam', 'm91_rdc', ti(1.289, 672, 14, ht(704, 87, 970, 325)), 'chop'), ('k_chopla', 'et_vert65', ti(1.6, 1486, 372, ht(1511, 458, 1671, 677)), 'chop'),
  ('k_so1', 'm91_bas', ti(1.289, 1008, 14, ht(1194, 108, 1293, 280)), 'cuaso go_kinh'), ('k_so2', 'h43_etage', ti(1.289, 501, 706, ht(584, 797, 714, 964)), 'cuaso go_kinh kinh_t'),
  ('k_so3', 'ag_e0', ti(.645, 1360, 706, ht(1414, 840, 1510, 980)), 'cuaso go_kinh kinh_t'), ('k_so4', 'B9_WOOD', ht(1, 1, 127, 127), 'cuaso'),
  ('k_nhom', 'H189_WIN', ht(1, 1, 127, 127), 'kinh_t'), ('k_rem', 'fa_verre51', ti(1.118, 0, 1088, ht(133, 1141, 252, 1299)), 'kinh_t'), ('k_trangkinh', 'BR305_WHITE7', ht(1, 1, 108, 127), 'kinh_t go_kinh'),
  ('k_toi', 'et_baie59', ti(1.6, 941, 14, ht(1026, 32, 1190, 208)), 'kinh_t'),
  ('k_cuonkinh', 'ab_r1', ti(.645, 336, 1052, ht(357, 1118, 551, 1340)), 'kinh'), ('k_cuon2', '028D_RDC', ti(1.016, 136, 306, ht(149, 334, 246, 425)), 'kinh'), ('k_shop', 'VN030_RDC', ti(.508, 1351, 160, ht(1364, 209, 1433, 286)), 'kinh mo'),
  ('k_aoquan', '020_sansGC', ti(.812, 527, 14, ht(546, 70, 611, 131)), 'mo'), ('k_ke', 'BR306_PORTE2', ht(2, 2, 126, 126), 'mo'), ('k_dogiadung', 'CanhNong_19_21_do_gia_dung', ti(.3957, 1089, 0, ht(1360, 158, 1476, 222)), 'mo'),
]
MO = {'k_94': [(.38, .4, .62, 1)], 'mat_108': [], 'k_dogiadung': []}                  # làm mờ người
def nan(t, src, g):
    I = anh(src); w = (np.hypot(*np.subtract(g[1], g[0])) + np.hypot(*np.subtract(g[2], g[3]))) / 2; h = (np.hypot(*np.subtract(g[3], g[0])) + np.hypot(*np.subtract(g[2], g[1]))) / 2; ty = w / h
    H = 512 if t.startswith('mat_') else int(np.clip(h * 1.3, 176, 304)) // 16 * 16; wb = max(96, min(560, round(H * ty / 8) * 8)); A = []; Bv = []
    for (x, y), (u, v) in zip([(0, 0), (wb, 0), (wb, H), (0, H)], g): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; Bv += [u, v]
    J = I.transform((wb, H), Image.PERSPECTIVE, np.linalg.solve(np.array(A, float), np.array(Bv, float)), Image.BICUBIC)
    for a, b, c, d in MO.get(t, []): k = (int(a * wb), int(b * H), int(c * wb), int(d * H)); J.paste(J.crop(k).filter(ImageFilter.GaussianBlur(6)), k)
    if w < wb * .8: J = J.filter(ImageFilter.UnsharpMask(2.5, 70, 2))
    x = np.asarray(J, float) / 255; m = x.mean(); q = np.clip(np.log(.40) / np.log(m), .76, 1.1) if m < .4 else 1; J = Image.fromarray((x ** q * 255).astype(np.uint8)); return J, ty   # ảnh chụp trong bóng râm : nâng sáng
S = 2048; T = Image.new('RGB', (S, 2 * S)); x = y = hang = 0; O = {}
L = [(t, *nan(t, s, g), l) for t, s, g, l in D if g]
for t, J, ty, l in sorted(L, key=lambda e: -e[1].height):
    w, h = J.size
    if x + w + 8 > S: x = 0; y += hang + 8; hang = 0
    T.paste(J.resize((w + 8, h + 8)), (x, y)); T.paste(J, (x + 4, y + 4)); hang = max(hang, h); c = np.asarray(J).reshape(-1, 3).mean(0).astype(int)
    O[t] = [x + 4, y + 4, w, h, round(float(ty), 2), '#%02x%02x%02x' % tuple(c), l]; x += w + 8
cao = (y + hang + 8 + 3) // 4 * 4; print(len(O), 'ảnh, cao', cao); assert cao <= 3072; T = T.crop((0, 0, S, cao)); T.save(RA + '/anh.webp', quality=84, method=6)
open(RA + '/anh.js', 'w').write('// làm bằng outils/thanh_pho/anh_cua.py : [x, y, rộng, cao trong anh.webp, rộng / cao thật, màu trung bình, loại cửa]\nexport const CO_ANH = [%d, %d];\nexport const ANH = {\n%s\n};\n' % (S, cao, '\n'.join(f'  {k}: {json.dumps(v)},' for k, v in O.items())))
if len(sys.argv) > 3:
    g = ImageDraw.Draw(T); [g.text((v[0] + 3, v[1] + 3), k, fill='red', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)) for k, v in O.items()]; T.save(sys.argv[3], quality=85)
