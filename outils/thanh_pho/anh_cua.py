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
for f in sorted(glob.glob(GOC + '/**/*.wad*', recursive=True)):
    for k, v in wad(f).items():
        if k not in W or v.width * v.height > W[k].width * W[k].height: W[k] = v       # cùng tên : lấy bản nét nhất
anh = lambda t: W[t] if t in W else Image.open(f'{GOC}/01_photos/photos_LE/{t}.png').convert('RGB')
def ht(a, b, c, d): return [(a, b), (c, b), (c, d), (a, d)]
def ti(s, x0, y0, g): return [((x - x0) / s, (y - y0) / s) for x, y in g]           # góc đo trên bảng xem thử
def pt(t, a, b, c, d): w, h = W[t].size; return ht(a * w, b * h, c * w, d * h)      # khung cắt theo phần 0..1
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
  ('k_goxanh', 'h43_rdc', ti(1.289, 0, 706, ht(49, 776, 214, 1022)), 'go go_kinh'), ('k_go3', 'm_Ang_B_RDC', pt('m_Ang_B_RDC', 0.665, 0.29, 0.845, 0.97), 'go1 go'),
  ('k_go4', 'rdc_bois66', ti(1.25, 0, 372, ht(5, 398, 268, 708)), 'go go_kinh'),
  ('k_xamgo', '051_sansGC', pt('051_sansGC', 0.375, 0.22, 0.63, 0.93), 'go'), ('k_matxanh', 'M302_DOOR_V1', pt('M302_DOOR_V1', 0.01, 0.02, 0.99, 0.97), 'mo'),
  ('k_chopxanh', 'c1_fen', ht(2, 4, 254, 254), 'chop'), ('k_chopxam', 'm91_rdc', ti(1.289, 672, 14, ht(704, 87, 970, 325)), 'chop'), ('k_chopla', 'et_vert65', ti(1.6, 1486, 372, ht(1511, 458, 1671, 677)), 'chop'),
  ('k_so1', 'm91_bas', ti(1.289, 1008, 14, ht(1194, 108, 1293, 280)), 'cuaso go_kinh'), ('k_so2', 'h43_etage', ti(1.289, 501, 706, ht(584, 797, 714, 964)), 'cuaso go_kinh kinh_t'),
  ('k_so3', 'ag_e0', ti(.645, 1360, 706, ht(1414, 840, 1510, 980)), 'cuaso go_kinh kinh_t'), ('k_so4', 'B9_WOOD', ht(1, 1, 127, 127), 'cuaso'),
  ('k_nhom', 'H189_WIN', ht(1, 1, 127, 127), 'kinh_t'), ('k_rem', 'fa_verre51', ti(1.118, 0, 1088, ht(133, 1141, 252, 1299)), 'kinh_t'), ('k_trangkinh', 'BR305_WHITE7', ht(1, 1, 108, 127), 'kinh_t go_kinh'),
  ('k_toi', 'et_baie59', ti(1.6, 941, 14, ht(1026, 32, 1190, 208)), 'kinh_t'),
  ('k_cuonkinh', 'ab_r1', ti(.645, 336, 1052, ht(357, 1118, 551, 1340)), 'kinh'), ('k_cuon2', '028D_RDC', pt('028D_RDC', 0.1, 0.15, 0.87, 0.92), 'kinh'), ('k_shop', 'VN030_RDC', ti(.508, 1351, 160, ht(1364, 209, 1433, 286)), 'kinh mo'),
  ('k_aoquan', '020_sansGC', pt('020_sansGC', 0.18, 0.42, 0.85, 0.96), 'mo'), ('k_ke', 'BR306_PORTE2', ht(2, 2, 126, 126), 'mo'), ('k_dogiadung', 'CanhNong_19_21_do_gia_dung', ti(.3957, 1089, 0, ht(1360, 158, 1476, 222)), 'mo'),
  # đợt hai : mọi WAD còn lại (nhà trường, Canh Nông, nhà mẫu của anh LE)
  ('k_xep1', 'CN4_101_D', pt('CN4_101_D', 0, 0, 1, 0.97), 'keo'), ('k_xep2', 'CN4_102_D', pt('CN4_102_D', 0, 0, 1, 0.93), 'keo'), ('k_xep3', 'CN4_104_D', pt('CN4_104_D', 0.07, 0.1, 0.955, 0.95), 'keo'),
  ('k_xep4', 'CN4_11C_D', pt('CN4_11C_D', 0, 0, 1, 0.93), 'keo'), ('k_xep5', 'CN4_11D_D', pt('CN4_11D_D', 0, 0, 1, 0.93), 'keo'), ('k_xep6', 'M303_GATE_V2', pt('M303_GATE_V2', 0.01, 0, 0.99, 1), 'keo'),
  ('k_xep7', 'BR304_PORTE1', pt('BR304_PORTE1', 0.04, 0.02, 0.96, 0.97), 'keo'), ('k_xep8', 'tg_rdc_v2', pt('tg_rdc_v2', 0.14, 0.18, 0.87, 0.97), 'keo'), ('k_xep9', 'AS_GRILLE1', pt('AS_GRILLE1', 0, 0, 1, 1), 'keo'),
  ('k_song', 'CN4_11A_D', pt('CN4_11A_D', 0.02, 0.04, 0.98, 0.97), 'sat'), ('k_xepxam', 'H16_FRONT', pt('H16_FRONT', 0.06, 0.42, 0.93, 0.96), 'sat'), ('k_tonxanh', 'H17_SIDERDC', pt('H17_SIDERDC', 0.08, 0.1, 0.92, 0.84), 'sat'),
  ('k_xam2', '019_sansGC', pt('019_sansGC', 0.12, 0.31, 0.93, 0.97), 'sat'), ('k_go5', 'CN4_10B0_D', pt('CN4_10B0_D', 0.04, 0.17, 0.965, 0.99), 'go go_kinh'), ('k_go6', 'CN4_10B1_D', pt('CN4_10B1_D', 0, 0, 1, 0.92), 'go go_kinh'),
  ('k_do1', 'm_Ang_A_RDC', pt('m_Ang_A_RDC', 0.065, 0.12, 0.44, 0.93), 'go'), ('k_cam2', 'm_Ang_A_R1', pt('m_Ang_A_R1', 0.525, 0.32, 0.705, 1), 'go go1'), ('k_cam3', 'm_Ang_doorfull', pt('m_Ang_doorfull', 0.02, 0, 0.98, 1), 'go1'),
  ('k_camb', 'm_Ang_bois', pt('m_Ang_bois', 0, 0, 1, 1), 'go go1'), ('k_den39', 'M39_PORTE', pt('M39_PORTE', 0.02, 0.03, 0.98, 1), 'go go_kinh'), ('k_35', '035_sansGC', pt('035_sansGC', 0.13, 0.38, 0.88, 0.92), 'go_kinh go'),
  ('k_nau6', 'B6_DOOR', pt('B6_DOOR', 0.09, 0, 0.91, 1), 'go go_kinh'), ('k_la1', 'BR306_DOOR2', pt('BR306_DOOR2', 0.05, 0.02, 0.95, 0.98), 'go'), ('k_la2', 'AS_VERT1', pt('AS_VERT1', 0.02, 0.02, 0.98, 0.98), 'go1'),
  ('k_xam1', 'PB_PORTE1', pt('PB_PORTE1', 0.02, 0.02, 0.98, 0.98), 'go1 chop'), ('k_ngoc1', 'tg_up_v1', pt('tg_up_v1', 0.155, 0.37, 0.41, 0.97), 'go1 go'), ('k_nau7', 'CN4_11D_U', pt('CN4_11D_U', 0.17, 0.38, 0.42, 0.86), 'go'),
  ('k_co11', '011_RDC_sansGC', pt('011_RDC_sansGC', 0.18, 0.36, 0.86, 0.97), 'go'), ('k_lop1', 'cualop01', pt('cualop01', 0.04, 0.02, 0.96, 0.98), 'go1 go_kinh'), ('k_lop2', 'cuasolop6o_03', pt('cuasolop6o_03', 0.02, 0.19, 0.98, 0.98), 'cuaso go_kinh'),
  ('k_lop3', 'cuasolop6o_02', pt('cuasolop6o_02', 0.02, 0.19, 0.98, 0.98), 'cuaso go_kinh'), ('k_trang2', 'cuasotrang2', pt('cuasotrang2', 0.03, 0.22, 0.97, 0.95), 'cuaso kinh_t'), ('k_chop1', 'cuasosau', pt('cuasosau', 0.02, 0.02, 0.98, 0.98), 'chop'),
  ('k_chop2', 'B6_SHUTTER', pt('B6_SHUTTER', 0.09, 0, 0.91, 1), 'chop'), ('k_chop3', 'B8_SHUTTER', pt('B8_SHUTTER', 0.02, 0.02, 0.98, 0.98), 'chop'), ('k_chop4', 'tg_up_v1', pt('tg_up_v1', 0.59, 0.37, 0.85, 0.76), 'chop'),
  ('k_chop5', 'ro_mur_n1', pt('ro_mur_n1', 0.15, 0.31, 0.85, 0.97), 'chop'), ('k_chop6', 'bl_mur_n2', pt('bl_mur_n2', 0.1, 0.28, 0.34, 0.63), 'chop'), ('k_chop7', 'PB_FEN1', pt('PB_FEN1', 0.02, 0.02, 0.98, 0.98), 'chop'),
  ('k_chop8', 'm_10_3_v4', pt('m_10_3_v4', 0.12, 0.31, 0.4, 0.84), 'chop'), ('k_chop9', 'm_10_4_v4', pt('m_10_4_v4', 0.18, 0.3, 0.435, 0.82), 'chop go'), ('k_chop10', '011_R1_sansGC', pt('011_R1_sansGC', 0.13, 0.36, 0.365, 0.88), 'chop'),
  ('k_chop11', 'HB_E2_VERT', pt('HB_E2_VERT', 0.095, 0.35, 0.465, 0.75), 'chop'), ('k_so5', 'm_Ang_A_R1', pt('m_Ang_A_R1', 0.055, 0.32, 0.245, 0.78), 'cuaso'), ('k_so6', 'm_11_b_v4', pt('m_11_b_v4', 0.09, 0.31, 0.36, 0.88), 'cuaso go_kinh'),
  ('k_so7', 'A45_REAR', pt('A45_REAR', 0.09, 0.5, 0.42, 0.98), 'cuaso go_kinh'), ('k_so8', 've_mur_n1', pt('ve_mur_n1', 0.17, 0.62, 0.375, 0.89), 'cuaso'), ('k_so9', 'HB_E2_VERT', pt('HB_E2_VERT', 0.525, 0.35, 0.885, 0.75), 'go_kinh sat_hoa'),
  ('k_hoa2', 'm_10_3_v4', pt('m_10_3_v4', 0.62, 0.3, 0.95, 0.84), 'sat_hoa'), ('k_hoa3', 'm_11_b_v4', pt('m_11_b_v4', 0.54, 0.31, 0.88, 0.9), 'sat_hoa chop'), ('k_rem2', 'm_10_2_v4', pt('m_10_2_v4', 0.07, 0.06, 0.93, 0.84), 'go_kinh'),
  ('k_47', 'A47_REAR1', pt('A47_REAR1', 0.09, 0.54, 0.82, 0.97), 'kinh_t'), ('k_thep', 'H17_GRAY', pt('H17_GRAY', 0.12, 0.09, 0.88, 0.43), 'kinh_t'), ('k_nhom2', '028G_R1', pt('028G_R1', 0.79, 0.43, 0.945, 0.78), 'kinh_t'),
  ('k_nhom3', '028D_R1', pt('028D_R1', 0.42, 0.43, 0.755, 0.79), 'kinh_t'), ('k_nhom4', '028G_R1', pt('028G_R1', 0.23, 0.43, 0.405, 0.72), 'kinh_t cuaso'), ('k_kinhdo', 'CN5_15_P', pt('CN5_15_P', 0.1, 0.1, 0.9, 0.97), 'kinh'),
  ('k_thuoc', 'CN4_103_D', pt('CN4_103_D', 0, 0.05, 1, 0.97), 'mo kinh'), ('k_cuahang', '005_sansGC', pt('005_sansGC', 0.17, 0.35, 0.85, 0.97), 'kinh mo'), ('k_photo', 'B9_SHOP', pt('B9_SHOP', 0.02, 0.05, 0.98, 0.98), 'mo'),
  ('k_taphoa', 'H13_FRONT', pt('H13_FRONT', 0.08, 0.36, 0.92, 0.78), 'mo'),
]
MO = {'k_94': [(.38, .4, .62, 1)], 'k_xam2': [(.02, .18, .2, .44)], 'k_dogiadung': []}                  # làm mờ người
def nan(t, src, g):
    I = anh(src); w = (np.hypot(*np.subtract(g[1], g[0])) + np.hypot(*np.subtract(g[2], g[3]))) / 2; h = (np.hypot(*np.subtract(g[3], g[0])) + np.hypot(*np.subtract(g[2], g[1]))) / 2; ty = w / h
    H = 512 if t.startswith('mat_') else int(np.clip(h * 1.15, 160, 288)) // 16 * 16; wb = max(96, min(560, round(H * ty / 8) * 8)); A = []; Bv = []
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
cao = (y + hang + 8 + 3) // 4 * 4; print(len(O), 'ảnh, cao', cao); assert cao <= 4096; T = T.crop((0, 0, S, cao)); T.save(RA + '/anh.webp', quality=84, method=6)
open(RA + '/anh.js', 'w').write('// làm bằng outils/thanh_pho/anh_cua.py : [x, y, rộng, cao trong anh.webp, rộng / cao thật, màu trung bình, loại cửa]\nexport const CO_ANH = [%d, %d];\nexport const ANH = {\n%s\n};\n' % (S, cao, '\n'.join(f'  {k}: {json.dumps(v)},' for k, v in O.items())))
if len(sys.argv) > 3:
    g = ImageDraw.Draw(T); [g.text((v[0] + 3, v[1] + 3), k, fill='red', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)) for k, v in O.items()]; T.save(sys.argv[3], quality=85)
