"""Thư viện vật liệu chụp thật : v37/nha/vat_lieu.webp + v37/nha/vat_lieu.js, lấy từ tất cả các WAD của map CS 1.6 của anh LE.

python3 vat_lieu.py <rue_HaiBaTrung> <v37/nha/> [ảnh xem thử.jpg]
Mỗi dòng : tên, tên tiếng Việt, hình trong WAD, khung cắt (phần 0..1 : trái, trên, phải, dưới ; None = cả hình), rộng (m), cao (m, 0 = kéo vừa khít), cách tô, tuổi (0 sạch .. 1 mốc).
Cách tô : 'm' = chia cho màu trung bình, nhà tô màu gì cũng được mà vẫn giữ vết bẩn thật ; 't' = giữ nguyên màu trong ảnh.
Lưu căn bậc hai của (độ sáng / 2) : trong nha.js, màu = màu tô × hình² × 2."""
import sys, glob, struct, json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter as G
S = 256
D = {
 'lieu': [
  ('v_loang', 'Vữa bong loang lổ', 'm_Ang_murB', None, 2.6, 2.6, 'm', .75), ('v_vang', 'Vữa cũ, mốc chân tường', 'CN_YELLOW', None, 2.8, 2.8, 'm', .8), ('v_ket', 'Vữa cũ có vết ố', 'cuwllb', (0, .06, 1, .92), 3, 2.6, 'm', .55),
  ('v_troc', 'Vữa tróc, lộ gạch', 'cuwllm', (0, .05, 1, .8), 2.6, 2, 'm', .95), ('v_muaro', 'Vệt nước mưa', 'H189_PARAPET', None, 3, 1.5, 'm', .7), ('v_mocden', 'Mốc đen', 'AS_MUR21', None, 3.2, 3.2, 'm', .9),
  ('v_lacham', 'Bong từng mảng', 'AS_END1', None, 2.7, 2.7, 'm', .85), ('v_xanh', 'Sơn xanh bong lấm tấm', 'B6_BLUE', None, 2.6, 2.6, 'm', .45), ('v_son', 'Sơn cũ rỗ nhẹ', 'B8_YELLOW', None, 2.6, 2.6, 'm', .4),
  ('v_san', 'Vữa sần', 'ab_crepi', None, 1.6, 1.6, 'm', .6), ('v_trang', 'Vôi trắng ố', 'residwall04b', None, 2.6, 2.6, 'm', .5), ('v_min', 'Sơn mịn', 'm_Ang_soffit', None, 3, 3, 'm', .1), ('v_nhan', 'Vữa có vết nứt nhỏ', 'rue_jaunevieux', None, 3, 3, 'm', .45),
  ('v_reu', 'Rêu phủ', 'wet_wall01', None, 2.4, 2.4, 'm', 1), ('v_reuxanh', 'Tường rêu xanh', 'hpe_aztec_stoAF', None, 2.4, 2.4, 'm', 1), ('bt_xam', 'Bê tông xám vệt đứng', 'HB6_CON128', None, 2.2, 2.2, 'm', .7), ('bt_loang', 'Bê tông loang', 'concrete_flooAF', None, 2.6, 2.6, 'm', .7), ('bt_moi', 'Bê tông còn mới', 'rue_gris', None, 3, 3, 'm', .3),
  ('g_do', 'Gạch thẻ đỏ', 'gachtuongdo128', None, 1.2, 1.2, 'm', .3), ('g_nau', 'Gạch thẻ nâu cũ', 'rue_brique', None, 1.2, 1.2, 'm', .5), ('g_lo', 'Gạch trần, tường xây dở', 'HANGXOM3', (.05, .2, .95, .95), 2.6, 1.7, 'm', .9),
  ('o_trang', 'Gạch ốp trắng cũ', 'ag_blanc', None, 2, 1, 'm', .3), ('o_hong', 'Gạch ốp hồng', 'ag_rose', None, 2, 1, 'm', .3), ('o_hong2', 'Gạch ốp hồng to', 'HB_T083', None, 1.6, 1.6, 'm', .2), ('o_do', 'Gạch ốp đỏ', 'banghieu03', (.08, .05, .9, .95), 2, .7, 'm', .2), ('o_xam', 'Gạch ốp xám', 'B6_GRAYTILE', None, 1.2, 1.2, 'm', .1), ('o_vuong', 'Gạch vuông nhỏ', 'rue_carreaux', None, 1, 1, 'm', .1), ('o_kem', 'Gạch ốp đỏ nâu', 'CN_TILE', None, 1.2, 1.2, 'm', .1),
  ('h_banhxe', 'Gạch hoa vàng, bánh xe', 'gachhoa04c', (0, 0, .5, .5), .8, .8, 't', .3), ('h_ngoc', 'Gạch hoa xanh ngọc', 'B8_FLOOR64', None, .4, .4, 't', .2), ('h_hong', 'Gạch hoa hồng, hình thoi', 'B8_PINK', None, .4, .4, 't', .2), ('h_sao', 'Gạch bông sao đen trắng', 'gh_san02_64', None, .8, .8, 't', .1), ('h_xam', 'Gạch hoa xám li ti', 'gachhoa01_256b', None, 1.6, 1.6, 't', .2), ('h_nau', 'Gạch hoa nâu cổ', 'AS_CARRELAGE1', None, .8, .8, 't', .4), ('h_day', 'Gạch viền dây lá', 'PB_PLINT3', None, 1.6, .4, 't', .3), ('h_lucgiac', 'Gạch lục giác đỏ trắng', 'B912_PAVING', None, 2, 2, 't', .2),
  ('d_granit', 'Đá granit', 'rue_granit', None, 1, 1, 'm', .1), ('d_hong', 'Đá granit hồng', 'rue_granitrose', None, 1.2, 1.2, 'm', .1), ('d_rua', 'Đá rửa', 'm_Ang_retomb', (0, 0, .25, 1), .4, .4, 'm', .3), ('d_go', 'Gỗ cũ', 'm_Ang_boisNu', (.36, .02, .62, .98), .9, 1.6, 'm', .5),
  ('n_do', 'Ngói đỏ sẫm', 'BR306_TUILE2', None, 2, 2, 'm', .5), ('n_vay', 'Ngói ta cũ', 'AS_TUILES1', None, 1.8, 1.8, 'm', .4), ('n_cam', 'Ngói cam mới', 'PB_TUILES1', None, 1.8, 1.8, 'm', .2), ('n_reu', 'Ngói vảy cá', 'BR306_DESSUS3', None, 2, 2, 'm', .9),
  ('t_ngoc', 'Tôn sóng cũ', 'metalwall016a', None, 2, 2, 'm', .3), ('t_ri', 'Tôn rỉ', 'milroof002', None, 2.4, 2.4, 't', .9), ('t_do', 'Tôn đỏ bong', 'AS_TOLE1', None, 1.8, 1.8, 'm', .7), ('n_tay', 'Ngói tây đỏ cũ', 'B8_TILEL', None, 1.2, 1.2, 'm', .6), ('n_go', 'Ngói vảy gỗ đen', 'tides_roof_1', None, 2, 2, 'm', .7), ('t_song', 'Tôn sóng tròn mới', 'db_tole', None, .8, .8, 'm', .1), ('t_loang', 'Tôn loang, ố vàng', 'metal_corrugaAB', None, 2, 2, 'm', .7), ('t_van', 'Ván gỗ xám mục', 'c1_tole', None, 3, 1.4, 'm', .9), ('t_la', 'Tôn hàng rào, rỉ chấm', 'CN_FENCE', None, 1.6, 1.6, 'm', .5)],
 'viem': [   # dải viền sàn, chân tường : kéo vừa khít theo chiều cao
  ('m_den', 'Viền mốc đen', 'H17_CONCRETE', None, 2, 0, 'm', 1), ('m_vang', 'Viền bong, mốc đáy', 'M302_CAP_V1', (.1, .05, .5, .95), 2.4, 0, 'm', .8), ('m_mua', 'Viền vệt nước', 'M303_CAP_V1', (.1, .05, .5, .95), 2.4, 0, 'm', .6), ('m_nau', 'Viền ố nâu', 'HB_LINT_D4', None, 1.6, 0, 'm', .8), ('m_rive', 'Viền phào ố', 'M15_RIVE', None, 2, 0, 'm', .9),
  ('m_a45', 'Phào trắng xám, mốc', 'A45_NOSE', None, 2.6, 0, 't', .8), ('m_a47', 'Phào vàng, ố dưới', 'A47_NOSE', None, 2.6, 0, 't', .6), ('m_xam', 'Mép xám mốc lâu năm', 'ab_rive', None, 4.5, 0, 't', .9), ('m_gach', 'Viền gạch ốp trắng', 'ag_rive', None, 2, 0, 'm', .15), ('m_loang', 'Viền sơn loang nhẹ', 'bl_d0', (.02, .06, .98, .94), 2.6, 0, 'm', .5),
  ('m_302', 'Gờ vàng cổ, mốc nặng', 'BR302_CAP1', (.03, 0, .97, 1), 1.5, 0, 't', 1), ('m_303', 'Gờ vàng cổ, bong vôi', 'BR303_CAP1', None, 1.6, 0, 't', .85), ('m_305', 'Hàng ngói úp nâu', 'BR305_CAP1', None, 2.6, 0, 't', .9), ('m_ngoi', 'Riềm ngói âm dương', 'BR306_RIVE2', None, 1.9, 0, 't', .5),
  ('m_39', 'Đá đen', 'M39_SEUIL', (0, .06, 1, .94), 1.6, 0, 't', .05), ('m_phao', 'Phào kem, chỉ kép', 'm39_bandeau', (0, .02, 1, .98), 2, 0, 'm', .05), ('m_91', 'Viền xám, chỉ kem', 'm91_bande', None, 2, 0, 't', .1), ('m_10', 'Phào cam kem', 'm_10_1_nez', None, 2.8, 0, 't', .3), ('m_14', 'Gờ xanh nhạt, có hoa', 'm_10_4_nez', None, 3, 0, 't', .5), ('m_11', 'Viền trắng, mốc đen', 'm_11_a_nez', None, 3, 0, 't', .95),
  ('m_vangg', 'Gạch thẻ đứng', 'm_Ang_nez', None, 1.1, 0, 'm', .2), ('m_rose', 'Gạch vuông nhỏ', 'm_Ang_rose', None, 2, 0, 'm', .2), ('m_ro0', 'Viền trắng tróc', 'ro_d0', (.02, .04, .98, .96), 2.6, 0, 'm', .8), ('m_ro1', 'Gạch xanh rêu, dây leo', 'ro_d1', (.02, 0, .98, 1), 2.6, 0, 't', .5), ('m_ta', 'Viền vàng, mốc loang', 'ta_c1', None, 2.6, 0, 't', .85)],
 'bat_che': [
  ('b_gan', 'Bạt căng, có gân', 'ST_WHITE', (0, .5, 1, .8), 1.6, 0, 'm', .1), ('b_socxanh', 'Bạt sọc xanh trắng', 'ST_CANVAS', (.12, .32, .88, .82), 2.6, 0, 't', .6), ('b_socnau', 'Bạt sọc cũ', 'M303_AWN_V1', (.16, .4, .84, .92), 2.2, 0, 'm', .7), ('b_soccam', 'Bạt sọc cam trắng', 'rue_rayures', None, 1.2, 0, 'tx', .2), ('b_lam', 'Bạt sọc xanh dương', 'VN050_ETAGE', (.04, .16, .47, .66), 1.6, 0, 't', .2), ('b_be', 'Bạt sọc be', 'VN050_ETAGE', (.545, .15, .965, .72), 1.6, 0, 't', .2), ('b_toile', 'Bạt vải', 'rue_toile', None, 1, 0, 'm', .3), ('b_tonhong', 'Mái tôn hồng', 'A45_ROOF', (.02, .4, .42, .98), 1.5, 0, 'm', .3),
  ('b_ton', 'Mái tôn sóng vuông', 'm_Ang_tole', None, 1.6, 0, 'm', .3), ('b_vang', 'Bạt căng, nếp dày', 'ST_BLUE13', None, 1.9, 0, 'm', .15), ('b_socdam', 'Bạt sọc xanh đậm', 'rue_store_bleu', None, .9, 0, 't', .1), ('b_diem', 'Diềm vải lượn sóng', '{c1_lambr', None, 2.6, 0, 'm', .4), ('b_nhua', 'Tấm nhựa trắng', 'D202810586d6cd5', (.06, .36, .94, .92), 1.9, 0, 'm', .5), ('b_xep', 'Mái tôn xanh cũ', '{sg_toit', (.08, .2, .92, .55), 2.4, 0, 't', .6)],
 'lan_can': [
  ('l_hoavang', 'Sắt uốn hoa, điểm vàng', '{M39_GCC', None, 1.8, 0, 't', .1), ('l_eo', 'Tường khoét cong, ống thép', '{m_10_1_r4', None, 2, 0, 't', .2), ('l_bac', 'Tường giật bậc, sắt đen', '{m_10_2_r4', None, 2, 0, 't', .2), ('l_ong', 'Ống thép tròn', '{m_10_3_r4', (0, 0, .5, 1), 1, 0, 'm', .2), ('l_tienreu', 'Con tiện xi măng rêu', '{m_10_4_r4', None, 2, 0, 't', .8), ('l_ong5', 'Năm ống inox', '{m_11_a_r4', (0, 0, .5, 1), 1, 0, 'm', .1), ('l_vomtrang', 'Sắt trắng hình vòm', '{m_11_b_r4', None, 2, 0, 'm', .1), ('l_xanh', 'Gang xanh đậm', '{m_11_c_r4', None, 2, 0, 'm', .2), ('l_ngang', 'Ống trắng nằm ngang', '{m_11_d_r4', None, 2, 0, 'm', .1),
  ('l_tienvt', 'Con tiện vàng trắng, mốc', '{A45_BAL', (.06, 0, .5, 1), 1.7, 0, 't', .8), ('l_tienco', 'Con tiện đá cổ', '{A47_BAL', (.15, 0, .57, 1), 1.9, 0, 't', .9), ('l_hoacam', 'Sắt cam, thoi và hoa', '{B8_RAIL', (0, 0, .5, 1), 2.6, 0, 'm', .3), ('l_thoat', 'Sắt vòng tròn', '{HB_RAIL1', (0, 0, .5, 1), 1.6, 0, 'm', .1), ('l_h43', 'Bê tông khoét, trụ xoắn', '{h43_gc', None, 1.9, 0, 't', .8), ('l_u', 'Vòm chữ U bê tông', '{h43_u', None, 1.7, 0, 't', .8), ('l_dong', 'Sắt hoa rỉ đồng', '{011_GC', (.0, 0, .5, 1), 1.9, 0, 't', .6), ('l_khoi', 'Bê tông có ô, mốc', '{035_GC', None, 3.6, 0, 't', .9), ('l_nau', 'Tường gạch nâu, inox trên', '{050_GC', (0, 0, .5, 1), 1.9, 0, 't', .2), ('l_giatri', 'Giật bậc, sắt rỉ', '{051_GC', None, 3.7, 0, 't', .7), ('l_ri', 'Ống sắt trắng rỉ', '{052_GC', (0, 0, .58, 1), 2, 0, 't', .7),
  ('l_tienda', 'Con tiện đá kem', '{028D_GC_V4', None, 2, 0, 'm', .3), ('l_inox', 'Inox bóng, chân đá', '{028G_GC', (0, 0, .48, 1), 1, 0, 'm', .1), ('l_pano', 'Trụ xi măng, pa nô sắt', '{M303_GC1', (.02, 0, .66, 1), 2.8, 0, 't', .8), ('l_boncanh', 'Bê tông hoa bốn cánh, mốc', '{M303_GC2', (.03, 0, .62, 1), 3, 0, 't', 1), ('l_gang', 'Song gang cổ', '{M302_GC1', (0, 0, .5, 1), 2.8, 0, 't', .5), ('l_luoi', 'Lưới sắt mắt cáo', '{M39_GRIL2', None, 2.4, 0, 'm', .3), ('l_tienvang', 'Con tiện vàng, tay trắng', '{m_Ang_gcorps', None, 3, 0, 't', .3), ('l_tientrang', 'Con tiện trắng, chân ố', '{ve_ct_v3', None, 3.3, 0, 'm', .5), ('l_x', 'Lan can chữ X trắng', '{gc_losanges', (0, 0, .5, 1), 1.5, 0, 'm', .3), ('l_agbalus', 'Con tiện vàng cũ', '{ag_balus', (0, 0, .5, 1), 1.6, 0, 't', .7), ('l_acro', 'Tường mắt cáo mốc', 'AS_ACRO1', (.1, .05, .4, .97), 2.2, 0, 't', 1),
  ('l_tienhai', 'Con tiện hai màu kem cam', '{gc_bicolore', None, 3.4, 0, 't', .15), ('l_tienloe', 'Con tiện dẹt hình thoi', '{gc_balfins', None, 3.4, 0, 'm', .3), ('l_khoetcam', 'Tường khoét cong, viền cam', '{gc_muretarc', None, 2.6, 0, 't', .1), ('l_xoantrang', 'Sắt uốn hoa bốn xoắn', '{gc_volblanc', None, 3.2, 0, 'm', .1), ('l_tienmoc', 'Con tiện kem ố', '{gcb_creme', None, 3.2, 0, 't', .7), ('l_tienxanh', 'Con tiện xanh, mốc nặng', '{gcb_vert', None, 3.2, 0, 't', 1),
  ('l_panoxanh', 'Trụ xi măng, pa nô xanh', '{BR303_GC11', None, 3.6, 0, 't', .7), ('l_panohoa', 'Xi măng đúc hoa, cổ', '{BR303_GC21', None, 3.6, 0, 't', .95), ('l_tienden', 'Con tiện đá, mốc đen', '{BR304_GC1', None, 3.2, 0, 't', 1), ('l_vongnau', 'Song sắt, vòng tròn giữa', '{ro_gc0', None, 3.2, 0, 'm', .3), ('l_tiendet', 'Con tiện dẹt hình thoi to', '{rue_balustj', None, 1.9, 0, 'm', .4), ('l_chuv', 'Song sắt chữ V', '{rue_ferbrun', None, 3.2, 0, 'm', .3), ('l_xanhtim', 'Sắt xanh tím, hoa dây đồng', '{OPT_4', None, 1.7, 0, 't', .4), ('l_songla', 'Song sắt có mũi giáo, bậc thang', '{h43_cloture', None, 1.9, 0, 'm', .3)],
 'cong': [   # cổng cả bộ : kéo vừa khít ô cổng
  ('q_b6', 'Cổng sắt rỉ, chân tôn', '{B6_GATE128', None, 1.7, 0, 't', .7), ('q_be', 'Cổng vàng một cánh, hoa', '{congbe256x416a', None, 1.2, 0, 't', .2), ('q_vang', 'Cổng tôn vàng rỉ', '{congphu1', None, 2, 0, 't', .9), ('q_to', 'Cổng vàng hai cánh, hoa', '{congto292x256a', None, 2.2, 0, 'm', .2), ('q_h43', 'Cổng sắt xanh, đỉnh cong', '{h43_portail', None, 2, 0, 'm', .3)],
 'chi': [   # chi tiết đặt một lần
  ('c_co', 'Cờ đỏ sao vàng', '{HB6_FLAG0L', None, 0, 0, 't', 0), ('c_den', 'Dây đèn lồng', '{BR308_LANT1', (0, 0, .5, 1), 0, 0, 't', 0), ('c_phoi', 'Dây phơi quần áo', '{culaundryc', None, 0, 0, 't', 0), ('c_giay', 'Hoa giấy rủ', '{HB6_CLIMB', None, 0, 0, 't', 0), ('c_la', 'Chậu lá', '{m91_plante', None, 0, 0, 't', 0), ('c_dientu', 'Công tơ điện', 'HB6_METER', (0, .02, 1, .5), 0, 0, 't', 0), ('c_dh', 'Cục nóng điều hòa', 'm_clim_face', None, 0, 0, 't', 0), ('c_vom', 'Chóp vòm hoa vàng', '{M39_FRONT', None, 0, 0, 't', 0), ('c_chop', 'Chóp tam giác hoa', '{A47_TOP', None, 0, 0, 't', 0), ('c_fronton', 'Chóp vòm trắng, hoa vàng', '{m39_fronton', None, 0, 0, 'm', 0), ('c_m91', 'Tường mái có ô vòm', '{m91_toit', None, 0, 0, 't', 0),
  ('c_bong', 'Gạch thông gió hoa', '{B6_SCREEN64', None, .4, .4, 'm', 0), ('c_bong2', 'Gạch thông gió nhỏ', '{B8_SCREEN2', None, .9, 1.2, 'm', 0), ('c_o', 'Ô thoáng con tiện', 'AS_IMP1', None, .8, 0, 't', 0), ('c_cung', 'Vòm cung trắng', '{h43_arc', None, 0, 0, 'm', 0), ('c_tet', 'Băng rôn Tết', 'B8_BANNER', None, 0, 0, 't', 0), ('c_dang', 'Cờ đôi', '{HB_DRAP_V3', None, 0, 0, 't', 0)],
}
NHE = {'AS_END1': .6, 'AS_MUR21': .75, 'ab_crepi': .6, 'rue_jaunevieux': .5, 'rue_gris': .5, 'CN_YELLOW': .8, 'wet_wall01': .8}      # vết quá đậm thì lặp lộ ra : giảm tương phản
def wad(f):
    b = open(f, 'rb').read(); n, k = struct.unpack('<ii', b[4:12]); R = {}
    for i in range(n):
        p, *_, nm = struct.unpack('<iiibbh16s', b[k + 32 * i:k + 32 * i + 32]); nm = nm.split(b'\0')[0].decode('latin1'); w, h = struct.unpack('<II', b[p + 16:p + 24]); m = struct.unpack('<4I', b[p + 24:p + 40]); q = p + m[3] + (w // 8) * (h // 8) + 2
        d = b[p + m[0]:p + m[0] + w * h]; I = Image.frombytes('P', (w, h), d); I.putpalette(b[q:q + 768]); I = I.convert('RGBA')
        if nm[0] == '{': I.putalpha(Image.frombytes('L', (w, h), d).point(lambda v: 0 if v == 255 else 255))
        R[nm] = I
    return R
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 0) ** (1 / 2.4) - .055)
def lien(a, n=.18):   # hai mép khớp nhau : trộn dải mép với bản dời nửa hình, theo từng chiều
    for ax in (0, 1):
        L = a.shape[ax]; r = np.roll(a, L // 2, ax); x = np.minimum(np.arange(L), L - 1 - np.arange(L)) / L; k = np.clip(1 - x / n, 0, 1); k = k * k * (3 - 2 * k); a = a * (1 - np.expand_dims(k, (1 - ax, 2))) + r * np.expand_dims(k, (1 - ax, 2))
    return a
def hinh(W, ten, cat, w, h, cach, nhom, vua=False):
    I = W[ten] if isinstance(ten, str) else ten; ten = ten if isinstance(ten, str) else '{'; Wd, Hd = I.size
    if cat: I = I.crop((round(cat[0] * Wd), round(cat[1] * Hd), round(cat[2] * Wd), round(cat[3] * Hd)))
    if 'x' in cach: I = I.transpose(Image.ROTATE_90)                                                              # sọc nằm : xoay đứng
    a = np.asarray(I, float) / 255
    if ten[0] == '{' and nhom in ('lan_can', 'chi', 'cong') and not h:   # bỏ lề trống ; lan can giữ nguyên bề ngang nếu đã cắt theo nhịp
        y = np.where(a[..., 3].sum(1) > .02 * a.shape[1])[0]; x = np.where(a[..., 3].any(0))[0]; a = a[y[0]:y[-1] + 1]
        if not cat: a = a[:, x[0]:x[-1] + 1]
    c, al = lin(a[..., :3]), a[..., 3:]
    if al.min() < 1:                                                                                              # màu lan vào chỗ trống, để viền không bị quầng
        f = c * al; g = al.copy()
        for s in (1, 3, 9): m = g < .5; f = np.where(m, G(c * al, (s, s, 0)), f); g = np.where(m, G(al, (s, s, 0)), g)
        c = f / np.maximum(g, 1e-3)
    if nhom == 'lieu' and ten[0] != '{' and not ten.startswith(('gachhoa', 'gach', 'B8_', 'gh_', 'AS_CARR', 'B912', 'm_Ang_retomb', 'PB_PL')) or ten == 'B8_YELLOW': c = lien(c)
    if cach == 'm':
        k = (c * al).sum((0, 1)) / al.sum()
        if nhom == 'lieu': t = c.mean(-1, keepdims=True); n = min(a.shape[:2]) / 2.5; c = c * (t.mean() / G(t, (n, n, 0), mode='wrap')) ** .6      # mảng sáng tối lớn : bớt đi, để lặp không lộ
        c = c / k; mau = srgb(k)
        if vua: t = (c * (.3, .59, .11)).sum(-1, keepdims=True); c = t * (1 + .3 * (np.clip(c / np.maximum(t, .05), .6, 1.4) - 1))      # vữa, sơn : giữ sáng tối, bớt màu, để khi nhuộm màu khác mảng bong không thành xanh tím
        c = 1 + (c - 1) * NHE.get(ten, 1)
    else: mau = None; k = (c * al).sum((0, 1)) / al.sum()
    t = np.sqrt(np.clip(c / 2, 0, 1)); f = lambda v: np.asarray(Image.fromarray(v.astype(np.float32)).resize((S, S), Image.LANCZOS))
    o = np.stack([f(t[..., i]) for i in range(3)] + [f(al[..., 0]) if al.min() < 1 else np.ones((S, S))], -1)
    if a.shape[0] < 100: o[..., :3] += .5 * (o[..., :3] - G(o[..., :3], (2, 2, 0)))                                                           # hình nhỏ : nét thêm một chút
    return (np.clip(o, 0, 1) * 255).round().astype(np.uint8), mau is not None, '#%02x%02x%02x' % tuple(int(round(v * 255)) for v in srgb(k))
if __name__ == '__main__':
    GOC, RA = sys.argv[1:3]; W = {}
    for f in sorted(glob.glob(GOC + '/**/*.wad*', recursive=True)):
        for k, v in wad(f).items():
            if k not in W or v.width * v.height > W[k].width * W[k].height: W[k] = v
    O, B = [], {}
    for nhom, ds in D.items():
        for ten, viet, src, cat, w, h, cach, tuoi in ds: a, to, m = hinh(W, src, cat, w, h, cach, nhom, ten.startswith('v_')); O.append(a); B[ten] = [w, h, m if to else None, nhom, viet, tuoi, m]
    import thanh_nien as TN                                                                                        # bộ tư liệu Thanh Niên của anh LE
    for ten, viet, w, cach, tuoi in TN.LAN_CAN: a, to, m = hinh(W, TN.mo(ten).convert('RGBA'), (0, 0, 1, 1), w, 0, cach, 'lan_can'); O.append(a); B[ten] = [w, 0, m if to else None, 'lan_can', viet, tuoi, m]
    for ten, viet, w, h, cach, tuoi in TN.NGOI: a, to, m = hinh(W, TN.mo(ten).convert('RGBA'), None, w, h, cach, 'lieu'); O.append(a); B[ten] = [w, h, m if to else None, 'lieu', viet, tuoi, m]
    from tuong_ve import tat_ca
    for ten, v, a in tat_ca(): O.append(a); B[ten] = v                                                             # tường cũ tự vẽ, vết bẩn theo chiều cao tầng
    cot = 10; hang = -(-len(O) // cot); T = np.zeros((hang * S, cot * S, 4), np.uint8)
    for i, a in enumerate(O): T[i // cot * S:i // cot * S + S, i % cot * S:i % cot * S + S] = a
    Image.fromarray(T).save(RA + '/vat_lieu.webp', quality=82, alpha_quality=90, method=6, exact=True)
    open(RA + '/vat_lieu.js', 'w').write('// làm bằng outils/thanh_pho/vat_lieu.py : [rộng m, cao m (0 = kéo vừa khít), màu tự nhiên (null = giữ màu trong ảnh), nhóm, tên, tuổi, màu trung bình]\nexport const COT_VL = %d;\nexport const VAT = {\n%s\n};\n' % (cot, '\n'.join(f'  {k}: {json.dumps(v, ensure_ascii=False)},' for k, v in B.items())))
    print(len(O), 'hình')
    if len(sys.argv) > 3:
        C = Image.new('RGB', (10 * 200, hang * 216), (110, 150, 190)); g = ImageDraw.Draw(C); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
        for i, (a, (k, v)) in enumerate(zip(O, B.items())):
            c = (a[..., :3] / 255.) ** 2 * 2 * (lin(np.array([int(v[2][j:j + 2], 16) / 255 for j in (1, 3, 5)])) if v[2] else 1); J = Image.fromarray((np.clip(srgb(np.clip(c, 0, 1)), 0, 1) * 255).astype(np.uint8)).resize((196, 196)); x, y = i % 10 * 200, i // 10 * 216
            C.paste(J, (x, y + 16), Image.fromarray(a[..., 3]).resize((196, 196))); g.text((x + 2, y + 1), k + ' ' + v[4][:22], fill='black', font=F)
        C.save(sys.argv[3], quality=88)
