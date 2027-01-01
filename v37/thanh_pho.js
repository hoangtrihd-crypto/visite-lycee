// v37 (anh LE) : cả thành phố Hải Dương nối liền với map trường, từ trường chạy ra được mọi phố chính và các phố nhỏ quanh trường.
// Dữ liệu tp/thanh_pho.json do outils/thanh_pho/ghep.py làm ra (toạ độ Hammer) ; mỗi mái nhà là một khối, có mã riêng để sau này gắn ảnh.
import { dungMaNha, congTacSo } from './ma_nha.js';
import * as THREE from 'three';
import { langTru } from './canh_nong.js';
import * as CL from './nha/cay_leo.js';
import { xepCay, khoiCay } from './cay_cho.js';   // cây không đứng giữa đường, không chắn cổng
import { dungGoc } from './goc_cay.js';   // ô đất, viền, bồn quanh gốc cây trên hè
import { taiVia, khoiVia, khoiLap, dungVia, hinhDuong, HE } from './via_he.js';
import { lapHe } from './lap_he.js';   // lát nốt hè tới chân nhà
import { taiCot, khoiCot, dungCot, suaCot } from './cot.js';
import { ganDen, dungDen } from './den_pho.js';   // đèn đường sáng khi trời tối
import { dungCo } from './co_pho.js';   // cờ trước nhà dân
import { ganBong, taoBong } from './bong_pho.js';
import { cuaSang, dungDenNha } from './den_nha.js';   // đèn cửa hàng buổi tối
import { veXe } from './nha/xe_dung.js';
import { xepHe, dungVet } from './nha/he_that.js';   // vỉa hè như thật : xe đỗ, hàng quán, rác, nắp cống, vết bẩn
import { taoCheKhuat } from './che_khuat.js';   // bỏ vẽ khối bị nhà che
import { dungDayNha, dungVetBan } from './nha/lon_xon.js';
import { dungDoc } from './cong_trinh/via_rieng.js';   // dốc nhựa trước cổng nhà thờ, Uỷ ban cũ
import { chuanBiUyBan, dungUyBan } from './cong_trinh/uy_ban.js';   // [UY_BAN] trụ sở Uỷ ban cũ, 93 Trần Hưng Đạo
import { moKhoi, dungNha, uonCong, caoTang, chuan, vatLieu, luoiNha, veChu, veAnh, tachAnh, theoGan, NHO_XA } from './nha/nha.js';

import * as NT from './cong_trinh/nha_tho.js';   // nhà thờ Hải Dương
import * as HS from './cong_trinh/hieu_sach.js';   // hiệu sách Nhân dân, 19 Trần Hưng Đạo
import * as QT from './cong_trinh/quang_trung.js';   // phố Quang Trung : khu Tỉnh ủy, Sở Tài chính, Sở Y tế, nhà văn hóa
import * as HT from './cong_trinh/ho_chi_minh_tay.js';   // đại lộ Hồ Chí Minh đoạn tây : điện lực, công an, nhà thờ Tin Lành, trường Võ Thị Sáu, tường sân vận động, chùa
import * as NVT from './cong_trinh/nguyen_van_to.js';   // Nguyễn Văn Tố, Canh Nông : trường Ngô Gia Tự, mầm non, chùa Phong Hanh, các trụ sở
import * as BS from './cong_trinh/bac_son.js';   // Bắc Sơn : cơ quan số 30, 20, 16, 45
import * as QH from './cong_trinh/quy_hoach.js';   // Hồng Quang, Hoàng Hoa Thám, Thanh Niên, Trần Hưng Đạo bờ hồ : khối lớn, rào, cổng
import * as CP from './cong_trinh/nha_ca_phe.js';   // nhà kiểu Pháp góc Ngã Sáu, Nguyễn Trãi
import * as VK from './cong_trinh/vuon_nha_khach.js';
import * as CDG from './cong_trinh/chuong_duong.js';
import { taiLoi, chiaO, locLoi, dungLoi } from './loi_pho.js';
import * as HQ3 from './cong_trinh/hong_quang_3.js';
import * as Q10 from './cong_trinh/nha_10_quang_trung.js';   // nhà 10 Quang Trung, nhà cổ mặt vàng
import * as H8 from './cong_trinh/nha_8_bac_kinh.js';
import * as H83 from './cong_trinh/nha_83c_pham_hong_thai.js';
import * as CTN from './cong_trinh/cung_thieu_nhi.js';   // Cung thiếu nhi bên hồ sen, trụ sở mái ngói cam
import * as XDO from './cong_trinh/xu_dong.js';   // Trung tâm Văn hóa Xứ Đông, vườn, quảng trường
import * as DSA from './cong_trinh/duong_sat.js';   // đường sắt qua thành phố, chắn tàu Thanh Niên
import * as THD from './cong_trinh/tran_hung_dao_dong.js';   // Trần Hưng Đạo phía đông : tường công viên, khách sạn, khu thể thao, cây xăng
import * as TGI from './cong_trinh/tam_giang.js';   // hồ Nguyễn Thiện Thuật, khu tiệc cưới và đền trên Nguyễn Hữu Cầu
import * as CPL from './cong_trinh/cau_phu_luong.js';   // cầu Phú Lương cũ, đường sắt đắp cao, bốn dốc lên cầu
import * as CPH from './cong_trinh/chua_phong_hanh.js';   // chùa Phong Hanh, ao tròn, tháp giữa ao
import * as HQC from './cong_trinh/truong_hong_quang_cu.js';   // trường Hồng Quang bản cũ
import * as QHT from './cong_trinh/quanh_hoi_truong.js';   // sân, bồn cỏ, nhà phụ quanh hội trường Đảng
import * as UBQ from './cong_trinh/uy_ban_quang_trung.js';   // ủy ban tỉnh cũ 45 Quang Trung : tòa 1, 2, 8, vườn
import * as KSH from './cong_trinh/khach_san_hoa_hong.js';   // khuôn viên khách sạn Hoa Hồng
import * as SVD from './cong_trinh/san_van_dong.js';   // sân vận động, trường Võ Thị Sáu, chùa cạnh sân
import * as QDL from './cong_trinh/quanh_doc_lap.js';   // nhà thi đấu bên hồ, bể bơi, tháp nước, xưởng và kho sau Bưu điện
import * as HQ4 from './cong_trinh/hong_quang_4.js';   // khu trụ sở và chùa Phong Hanh, nhà giữa hai hồ
import * as TNT from './cong_trinh/thong_nhat_pho.js';
import * as KTP from './cong_trinh/khu_tran_phu.js';
import * as NLG from './cong_trinh/khu_nguyen_luong_bang.js';   // Vietcombank, siêu thị, Mazda, tháp đang xây, Ngô Quyền
import * as LTG from './cong_trinh/khu_le_thanh_nghi.js';   // BIDV, Agribank, công viên hồ Bình Minh, bờ kênh, Cầu Cất
import * as KTM from './cong_trinh/khu_truong_my.js';   // Nguyễn Trãi, Trương Mỹ, Bình Minh, vườn hoa Lê Chân
import * as PNL from './cong_trinh/pham_ngu_lao.js';   // Ngã Sáu, tranh cổ động, bảng tin, biển lớn Phạm Ngũ Lão
import { datChieu, taiGan } from './cong_trinh/chieu_anh.js';   // ảnh mặt tiền chiếu lên tòa lớn
import * as BD from './cong_trinh/bach_dang.js';   // Bạch Đằng : nhà lớn, đồ đạc bờ hồ
import * as DLP from './cong_trinh/doc_lap.js';   // quảng trường Độc Lập : VietinBank, Bưu điện, Agribank, tường màn hình
import * as GA from './cong_trinh/ga.js';   // ga Hải Dương, đường sắt, trường nghề
import * as HQ2 from './cong_trinh/hong_quang_2.js';   // Hồng Quang : Thành ủy, tòa kem, Vietinbank, bến xe, THCS Trần Phú, KSFinance
import * as HQ from './cong_trinh/hong_quang.js';   // Hồng Quang : khách sạn Hoa Hồng, hội trường, bảo tàng, số 12
import * as TNH from './cong_trinh/thong_nhat.js';
import * as BAN from './ban.js';
import * as TC from './truoc_cong.js';   // đường đôi trước cổng trường : đèn của dải phân cách
import * as HBD from './cong_trinh/ho_bach_dang.js';   // hồ Bạch Đằng : bờ kè, lối dạo, bán đảo, công viên, liễu
import * as QY7 from './cong_trinh/quan_y_7.js';   // bệnh viện Quân y 7, phố Tuệ Tĩnh
import * as NTP from './cong_trinh/nga_tu_tran_phu.js';   // ngã tư Trần Phú × Bùi Thị Cúc : phố bạt, nylon
import * as NKH from './cong_trinh/nha_khoa.js';   // phòng khám răng góc Thanh Niên × Đoàn Thượng
import * as CVA from './chu_van_an.js';
import * as QTR from './cong_trinh/quanh_truong.js';   // vỉa hè quanh trường
import * as TN from './cong_trinh/thanh_nien.js';   // 19 nhà đường Thanh Niên (mô hình ChatGPT dựng)

const DAT = 22, PHO = 24, NUOC = -24;      // cao độ : đất, mặt đường (bằng mặt đường của map), nước
// phần cũ của map phải bỏ để mở đường ra : phố ngang giả, rào chắn, phông nền ở các đầu phố [x0, x1, y0, y1]
const BO_VE = [[-14184, -13834, 1260, 2410], [-6430, -5320, 3512, 3765], [-7170, -6060, -122, 130], [1090, 1700, 6555, 6572], [1090, 1700, -4715, -4700], [-2436, -2044, -836, -766],
  [-6190, -5682, 3280, 3396], [-6808, -6300, 246, 362], [-6506, -6420, 3440, 3750], [-5394, -5308, 3214, 3524], [-7182, -7096, 118, 428], [-6070, -5984, -107, 202]];
const NHO_CAO = 480;                       // chỉ bỏ những gì nằm trọn trong ô và thấp hơn mức này
// khối va chạm cũ phải bỏ (tường vô hình bao quanh map, trần) : [mins, maxs]
const BO_CHAM = [[-3462, -896, 1024, 2176, 3392, 1088], [1096, 6560, 0, 2400, 6568, 1000], [1088, -4713, 0, 3600, -4705, 1000], [-3526, -960, -64, 240, -896, 1088], [176, -5428, -64, 3764, -5364, 1088],
  [176, -5428, 1024, 3764, -896, 1088], [-14180, 1284, 0, -14160, 2388, 420], [-14180, 1268, 0, -13840, 1284, 300], [-14180, 2388, 0, -13840, 2404, 300], [-13848, 1264, 0, -13840, 2408, 1000],
  [-13840, 1590, 32, -13834, 1674, 72], [-13840, 1708, 24, -13834, 1964, 72], [-13840, 1998, 32, -13834, 2082, 72], [-6780, 3164, 0, -5093, 3515, 1000], [-6426, 3518, 0, -5324, 3761, 420],
  [-7397, 128, 0, -5710, 479, 1000], [-7166, -118, 0, -6064, 125, 420], [-14600, -896, 1024, -3462, 3392, 1088], [-14664, -960, -64, -14600, 3456, 1088], [-14664, 3392, -64, -3526, 3456, 1088],
  [-14664, -960, -64, -3526, -896, 1088], [240, 7664, -192, 3700, 7728, 1088], [240, 2224, 1024, 3700, 7664, 1088], [-2432, -832, -64, -2048, -768, 136],
  [1104, 6560, 32, 1184, 6566, 72], [1210, 6560, 24, 1520, 6566, 72], [1552, 6560, 32, 1690, 6566, 72], [1096, -4711, 32, 1176, -4705, 72], [1210, -4711, 24, 1520, -4705, 72], [1552, -4711, 32, 1690, -4705, 72],
  [-6185.9, 3370, 32, -6106.3, 3391.8, 72], [-6074.2, 3307.4, 24, -5798.6, 3369.1, 72], [-5766.5, 3284.6, 32, -5686.9, 3306.5, 72], [-6803.1, 336.1, 32, -6723.5, 358, 72], [-6691.4, 273.5, 24, -6415.8, 335.2, 72], [-6383.7, 250.8, 32, -6304.1, 272.6, 72],
  [-6501, 3447, 0, -6426, 3744, 300], [-5388, 3220, 0, -5313, 3518, 300], [-7177, 125, 0, -7102, 422, 300], [-6064, -101, 0, -5989, 196, 300]];
export const boVe = (tex, pos, i) => tex === 'R7_GRASS' || TN.boVe(pos, i) || BO_VE.some(([x0, x1, y0, y1]) => {
  for (let j = i; j < i + 9; j += 3) if (pos[j] < x0 || pos[j] > x1 || -pos[j + 2] < y0 || -pos[j + 2] > y1 || pos[j + 1] > NHO_CAO) return false; return true; });
// dãy nhà phía tây (Canh Nông → Quang Trung → Nguyễn Văn Tố, dựng từ v6) từng đặt nhầm ngay sau cái ngõ : lùi về đúng chỗ thật,
// sau Hai Bà Trưng (tp/doi.json do outils/thanh_pho/doi.py làm ra : tam giác, khối va chạm, tâm cây phải dời)
export async function taiDoi() { const r = await fetch('tp/doi.json'); if (!r.ok) throw new Error('doi.json : ' + r.status); return r.json(); }
// nắn theo số đo (outils/thanh_pho/nan_pho.py) : N.c tim cũ, N.m mặt cắt cũ [mặt nhà nam, bó vỉa nam, bó vỉa bắc, mặt nhà bắc], N.b mặt cắt mới theo x ; trả về phần dời bắc nam ở (x, y)
const noiB = (x, T, j) => { if (x <= T[0][0]) return T[0][j]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[j] + (b[j] - a[j]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][j]; };
export function nanDoi(N, x, y) {
  if (!N || x > -3072 || x < N.dau[0]) return 0;
  const d = y - noiB(x, N.c, 1), q = [1, 2, 3, 4].map(j => noiB(x, N.b, j)), m = N.m, kep = v => Math.min(1, Math.max(0, v)), k = kep((N.f[1] - Math.abs(d)) / (N.f[1] - N.f[0])) * kep((x - N.dau[0]) / (N.dau[1] - N.dau[0]));
  if (d <= m[0]) return k * (q[0] - m[0]); if (d >= m[3]) return k * (q[3] - m[3]);
  const i = d < m[1] ? 0 : d < m[2] ? 1 : 2; return k * (q[i] + (q[i + 1] - q[i]) * (d - m[i]) / (m[i + 1] - m[i]) - d);
}
const DAT_V6 = new Set(['PAVEMENT001', 'SOL_CARROUGE', 'OPT_CUGROUNDA', 'SILO2_WET1B', 'SOL_HEXGRIS']);   // mặt đường, vỉa hè v6 : bỏ, thành phố vẽ lại theo số đo
export function phepDoi({ goc: [gx, gy], toi: [tx, ty], quay, nan }) {
  const c = Math.cos(quay * Math.PI / 180), s = Math.sin(quay * Math.PI / 180), lui = (x, y) => [tx + c * (x - gx) - s * (y - gy), ty + s * (x - gx) + c * (y - gy)];
  return { c, s, lui, toi: (x, y) => { const p = lui(x, y); p[1] += nanDoi(nan, p[0], p[1]); return p; }, ve: (x, y) => [gx + c * (x - tx) + s * (y - ty), gy - s * (x - tx) + c * (y - ty)] };
}
// nhà, cây v6 bỏ hẳn : đa giác theo toạ độ cũ (XOA trong nan_pho.py)
const trongXoa = (DOI, x, y) => (DOI.nan?.xoa || []).some(p => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; });
// dời hình vẽ ngay trong dữ liệu map vừa tải (cái gì phải bỏ thì bỏ trước, theo toạ độ cũ) ; trả về g → tam giác đã dời ?
export function doiHinh(DOI, meta, buf) {
  const F = phepDoi(DOI), da = new Map(), dz = DOI.nan?.z || 0;
  for (const [gi, r] of Object.entries(DOI.tam)) {
    const g = meta.groups[gi], n = g.count, pos = new Float32Array(buf, g.offset, n * 3), nor = new Int8Array(buf, g.offset + 20 * n, n * 4), dau = new Uint8Array(n / 3); da.set(g, dau);
    // cây, cột (nhóm có lod) : dời nguyên cả cái theo tâm, không nắn từng đỉnh
    const tam = t => { let k = 0; for (const [i, m] of g.runs) { if (t < k + m) { const c = meta.lodc[i], p = F.lui(c[0], -c[2]); return trongXoa(DOI, c[0], -c[2]) ? null : nanDoi(DOI.nan, p[0], p[1]); } k += m; } return 0; };   // null : cây bỏ hẳn
    for (let q = 0; q < r.length; q += 2) for (let t = r[q]; t < r[q] + r[q + 1]; t++) {
      if (!g.model && (boVe(g.tex, pos, t * 9) || DAT_V6.has(g.tex) && Math.max(pos[t * 9 + 1], pos[t * 9 + 4], pos[t * 9 + 7]) < 34)) { dau[t] = 2; continue; }
      if (!g.lod && trongXoa(DOI, (pos[t * 9] + pos[t * 9 + 3] + pos[t * 9 + 6]) / 3, -(pos[t * 9 + 2] + pos[t * 9 + 5] + pos[t * 9 + 8]) / 3)) { dau[t] = 2; continue; }
      dau[t] = 1; const rieng = g.lod ? tam(t) : null; if (g.lod && rieng === null) { dau[t] = 2; continue; }
      for (let v = t * 3; v < t * 3 + 3; v++) {
        const p = rieng === null ? F.toi(pos[v * 3], -pos[v * 3 + 2]) : F.lui(pos[v * 3], -pos[v * 3 + 2]); pos[v * 3] = p[0]; pos[v * 3 + 1] += dz; pos[v * 3 + 2] = -p[1] - (rieng || 0);
        const a = nor[v * 4], b = -nor[v * 4 + 2]; nor[v * 4] = Math.round(F.c * a - F.s * b); nor[v * 4 + 2] = -Math.round(F.s * a + F.c * b);
      }
    }
  }
  for (const i of DOI.lod) { const c = meta.lodc[i], [x, y] = F.toi(c[0], -c[2]); c[0] = x; c[2] = -y; }
  return da;
}
export function doiKhoi(DOI, bInfo, bInfoI, bStart, planes) {
  const F = phepDoi(DOI), [ox, oy] = F.lui(0, 0);
  for (const i of DOI.khoi) {
    const b = i * 7; if (bInfo[b] > bInfo[b + 3]) continue;   // đã bỏ
    if (bInfo[b + 5] < 33.5 || trongXoa(DOI, (bInfo[b] + bInfo[b + 3]) / 2, (bInfo[b + 1] + bInfo[b + 4]) / 2)) { bInfo[b] = 1e9; bInfo[b + 3] = -1e9; continue; }   // sàn đường, vỉa hè v6
    const tc = F.lui((bInfo[b] + bInfo[b + 3]) / 2, (bInfo[b + 1] + bInfo[b + 4]) / 2), dy = nanDoi(DOI.nan, tc[0], tc[1]), dz = DOI.nan?.z || 0;
    const q = [[0, 1], [3, 1], [3, 4], [0, 4]].map(([k, l]) => F.lui(bInfo[b + k], bInfo[b + l])), X = q.map(e => e[0]), Y = q.map(e => e[1]);
    bInfo[b] = Math.min(...X); bInfo[b + 3] = Math.max(...X); bInfo[b + 1] = Math.min(...Y) + dy; bInfo[b + 4] = Math.max(...Y) + dy; bInfo[b + 2] += dz; bInfo[b + 5] += dz;
    for (let j = bStart[i]; j < bStart[i] + bInfoI[b + 6]; j++) { const nx = planes[j * 4], ny = planes[j * 4 + 1], u = F.c * nx - F.s * ny, v = F.s * nx + F.c * ny; planes[j * 4] = u; planes[j * 4 + 1] = v; planes[j * 4 + 3] += u * ox + v * (oy + dy) + planes[j * 4 + 2] * dz; }
  }
}
export const boCham = (b, i) => TN.boCham(b, i) || QTR.boCham(b, i) || BO_CHAM.some(h => h.every((v, k) => Math.abs(b[i * 7 + k] - v) < 1.2));

// khối hộp xoay quanh trục đứng → [mins, maxs, các mặt] cho hàm trace (kèm các mặt vuông góc trục, để hộp người không vướng góc)
export function hop(x, y, w, d, a, z0, z1) {
  const c = Math.cos(a), s = Math.sin(a), rx = Math.abs(c) * w / 2 + Math.abs(s) * d / 2, ry = Math.abs(s) * w / 2 + Math.abs(c) * d / 2, u = c * x + s * y, v = -s * x + c * y;
  return [[x - rx, y - ry, z0], [x + rx, y + ry, z1], [[c, s, 0, u + w / 2], [-c, -s, 0, w / 2 - u], [-s, c, 0, v + d / 2], [s, -c, 0, d / 2 - v],
    [1, 0, 0, x + rx], [-1, 0, 0, rx - x], [0, 1, 0, y + ry], [0, -1, 0, ry - y], [0, 0, 1, z1], [0, 0, -1, -z0]]];
}
const canh = ([a, b, c, d], day, z0, z1) => hop((a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) + day, day, Math.atan2(d - b, c - a), z0, z1);

// khối của nhà vẽ chi tiết (outils/thanh_pho/chi_tiet.py) : va chạm bằng lăng trụ đứng bao quanh
const khoiCT = ([, a, b]) => { const s = a.map((q, i) => [q, b[i]]), d = ([q]) => (q[0] - a[0][0]) * (a[1][0] - a[0][0]) + (q[1] - a[0][1]) * (a[1][1] - a[0][1]), c = [...s].sort((x, y) => d(x) - d(y)), [A, B] = [c[0], c[c.length - 1]], z = a.map(q => q[2]);
  return langTru({ p: [A[0], B[0], B[1], A[1]].map(q => q.slice(0, 2)), z: [PHO + Math.min(...z), PHO + Math.max(...z)] }); };

// phố có nhà dựng theo thông số (v37/nha) : tìm cạnh mặt tiền của từng nhà, tính chiều cao và khối va chạm từng tầng
const MET = 39.37, PHO_NHA = ['hai_ba_trung', 'le_thanh_nghi', 'quang_trung', 'quang_trung_bac', 'nguyen_van_to', 'canh_nong', 'tran_hung_dao', 'quang_truong', 'pham_su_menh', 'cho_con', 'bac_son', 'pham_hong_thai', 'le_loi', 'ho_chi_minh_tay', 'thanh_nien', 'ho_chi_minh', 'doan_ket', 'hong_quang', 'hoang_hoa_tham', 'thanh_nien_bac', 'tran_hung_dao_dong', 'pham_ngu_lao', 'mac_thi_buoi', 'ngan_son', 'nga_sau', 'bach_dang', 'nguyen_du', 'xuan_dai', 'an_ninh_ga', 'thong_nhat_nha', 'chuong_duong_nha', 'quang_trung_bac_nha', 'tue_tinh_nha', 'tam_giang_nha', 'nguyen_thien_thuat_nha', 'tran_hung_dao_dong_xa', 'bung_binh_phu_luong', 'tran_phu_nha', 'tuy_hoa_nha', 'ngan_son_nam_nha', 'bui_thi_cuc_nha', 'mac_thi_buoi_nam_nha', 'bo_ho_mac_thi_buoi_nha', 'hoang_van_thu_nha', 'dong_xuan_nha', 'minh_khai_nha', 'doi_can_nha', 'tran_binh_trong_nha', 'nguyen_trai_nha', 'truong_my_nha', 'le_chan_nha', 'binh_minh_nha', 'hao_thanh_nha', 'hao_thanh_dong_nha', 'le_thanh_nghi_dong_nha', 'le_thanh_nghi_tay_nha', 'cau_cat_nha', 'nguyen_luong_bang_bac_nha', 'nguyen_luong_bang_nam_nha', 'ngo_quyen_nha'];
// lưới ô 500 cho các điểm gờ vỉa hè : mỗi nhà chỉ xét điểm ở gần (trước đây mỗi nhà duyệt hết mọi điểm của cả thành phố, mất vài giây lúc tải)
const LUOI_BO = new WeakMap(); function luoiBo(bo, x, y, r) { let G = LUOI_BO.get(bo); if (!G) { G = new Map(); for (const p of bo) { const k = Math.floor(p[0] / 500) * 100003 + Math.floor(p[1] / 500); let c = G.get(k); if (!c) G.set(k, c = []); c.push(p); } LUOI_BO.set(bo, G); }
  const R = []; for (let i = Math.floor((x - r) / 500); i <= Math.floor((x + r) / 500); i++) for (let j = Math.floor((y - r) / 500); j <= Math.floor((y + r) / 500); j++) { const c = G.get(i * 100003 + j); if (c) for (const p of c) R.push(p); } return R; }
function datNha(e, N, truc, bo) {
  N = chuan(N); if (e.f) return datCong(e, N, bo); const n = e.p.length, g = e.p.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]); let hay = null;
  if (e.mt) hay = e.mt; else { let gan = 1e9, t = null; for (let i = 0; i + 1 < truc.length; i++) { const [a, b] = truc[i], dx = truc[i + 1][0] - a, dy = truc[i + 1][1] - b, k = Math.max(0, Math.min(1, ((g[0] - a) * dx + (g[1] - b) * dy) / (dx * dx + dy * dy))), x = a + k * dx, y = b + k * dy, d = Math.hypot(x - g[0], y - g[1]); if (d < gan) { gan = d; t = [x - g[0], y - g[1]]; } }
    let tot = -1; e.p.forEach((A, i) => { const B = e.p[(i + 1) % n], l = Math.hypot(B[0] - A[0], B[1] - A[1]), mx = (A[0] + B[0]) / 2 - g[0], my = (A[1] + B[1]) / 2 - g[1]; let u = (B[1] - A[1]) / l, v = (A[0] - B[0]) / l; if (u * mx + v * my < 0) { u = -u; v = -v; } const k = (u * t[0] + v * t[1]) / gan * (l < 50 ? .3 : 1); if (k > tot) { tot = k; hay = [...A, ...B]; } }); }
  let [ax, ay, bx, by] = hay; const L = Math.hypot(bx - ax, by - ay); let ux = (bx - ax) / L, uy = (by - ay) / L; if (uy * (g[0] - ax) - ux * (g[1] - ay) > 0) { [ax, ay] = [bx, by]; ux = -ux; uy = -uy; }   // đứng ngoài phố nhìn vào : A bên trái, (uy, -ux) hướng ra phố
  const rx = uy, ry = -ux, T = ([x, y]) => [((x - ax) * ux + (y - ay) * uy) / MET, ((x - ax) * rx + (y - ay) * ry) / MET];
  e.N = N; e.w = L / MET; e.K = { a: [ax, ay], u: [ux, uy], r: [rx, ry], than: e.p.map(T) }; const h = caoTang(N), zn = (N.t1?.bac ?? 1) * .16; e.h = (h.reduce((s, v) => s + v, zn) + .3) * MET;
  const V = (s, o) => [ax + (ux * s + rx * o) * MET, ay + (uy * s + ry * o) * MET], hopN = (s0, s1, o0, o1, z0, z1) => langTru({ p: [V(s0, o0), V(s1, o0), V(s1, o1), V(s0, o1)], z: [HE + z0 * MET, HE + z1 * MET] }), K = [], lui = N.t1?.lui || 0;
  if (lui) { const q = e.p.map(p => { const [s, o] = T(p); return o > -lui ? V(s, -lui) : p; }); K.push(langTru({ p: q, z: [-50, HE + e.h] })); if (N.t1.cong) K.push(hopN(0, e.w, -.3, 0, -1, 2)); } else K.push(langTru({ p: e.p, z: [-50, HE + e.h] }));
  if (bo) { const mx = ax + ux * L / 2, my = ay + uy * L / 2; let gan = 160; for (const [x, y] of luoiBo(bo, mx, my, L / 2 + 200)) { const s = (x - mx) * ux + (y - my) * uy, d = (x - mx) * rx + (y - my) * ry; if (Math.abs(s) < L / 2 + 20 && d > 8 && d < gan) gan = d; } N.he = gan / MET; }   // bề rộng vỉa hè trước nhà, để bày đồ
  let z = zn + h[0]; (N.l || []).forEach((F, i) => { if (i + 1 >= h.length) return; if (F.k !== 'tuong') { const ra = Math.max(.08, F.ra ?? 1); K.push(hopN(0, e.w, -lui, -lui + ra, z - .3, z + (F.k === 'kinh' ? h[i + 1] : 1))); } z += h[i + 1]; });
  for (let i = 0, nb = N.t1?.bac ?? 1; i < nb; i++) K.push(hopN(.1, e.w - .1, -lui, -lui + .02 + (i + 1) * .27, -1, (nb - i) * .16));
  return K;
}

// nhà góc phố, mặt tiền uốn cong : e.f = đường mặt tiền, từ trái sang phải khi nhìn từ ngoài phố ; e.s = hai góc sau
function datCong(e, N, bo) {
  const f = []; e.f.forEach((p, i) => { const q = e.f[i + 1]; if (!q) { f.push(p); return; } const a = e.f[i - 1] || p.map((v, j) => 2 * v - q[j]), c = e.f[i + 2] || q.map((v, j) => 2 * v - p[j]), n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 24)); for (let k = 0; k < n; k++) { const t = k / n; f.push([0, 1].map(j => .5 * (2 * p[j] + (q[j] - a[j]) * t + (2 * a[j] - 5 * p[j] + 4 * q[j] - c[j]) * t * t + (3 * p[j] - a[j] - 3 * q[j] + c[j]) * t * t * t))); } });
  const L = f.reduce((s, p, i) => i ? s + Math.hypot(p[0] - f[i - 1][0], p[1] - f[i - 1][1]) : 0, 0), A = f[0], B = f[f.length - 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], r = [u[1], -u[0]], w = L / MET, sau = 12, h = caoTang(N), zn = (N.t1?.bac ?? 1) * .16;
  e.N = N; e.w = w; e.h = (h.reduce((s, v) => s + v, zn) + .3) * MET; e.K = { a: A, u, r, than: [[0, 0], [w, 0], [w, -sau], [0, -sau]], cong: [f.map(([x, y]) => [x, -y]), e.s.map(([x, y]) => [x, -y]), sau] };
  if (bo) { const m = f[f.length >> 1]; let gan = 200; for (const [x, y] of bo) gan = Math.min(gan, Math.hypot(x - m[0], y - m[1])); N.he = gan / MET; }
  const n = Math.max(2, Math.round(w / 1.5)), P = Array.from({ length: n + 1 }, (_, i) => f[Math.round(i * (f.length - 1) / n)]), S = Array.from({ length: n + 1 }, (_, i) => e.s[0].map((v, j) => v + (e.s[1][j] - v) * i / n)), K = [], lui = N.t1?.lui || 0; let z = zn + h[0];
  const lat = (o0, o1, z0, z1) => { for (let i = 0; i < n; i++) { const [a, b] = [P[i], P[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), v = [(b[1] - a[1]) / d * MET, (a[0] - b[0]) / d * MET], q = (p, o) => [p[0] + v[0] * o, p[1] + v[1] * o]; K.push(langTru({ p: [q(a, o0), q(b, o0), q(b, o1), q(a, o1)], z: [HE + z0 * MET, HE + z1 * MET] })); } };
  for (let i = 0; i < n; i++) K.push(langTru({ p: [P[i], P[i + 1], S[i + 1], S[i]], z: [-50, HE + e.h] }));
  (N.l || []).forEach((F, i) => { if (i + 1 >= h.length) return; if (F.k !== 'tuong' || F.ra) lat(-lui, -lui + Math.max(.08, F.ra ?? 1), z - .3, z + (F.k === 'kinh' ? h[i + 1] : 1)); z += h[i + 1]; });
  for (let i = 0, nb = N.t1?.bac ?? 1; i < nb; i++) lat(0, .02 + (i + 1) * .27, -1, (nb - i) * .16);
  return K;
}

// tien(đã tải, tổng) : số tệp dữ liệu
// ?vung=ngasau : chỉ dựng khu quanh Ngã Sáu (bán kính ~50 m), để thử ánh sáng cho nhanh (anh LE 1/1/2027)
export const VUNG = new URLSearchParams(location.search).get('vung') === 'ngasau' ? [-39250 - 2000, -39250 + 2000, -17850 - 2000, -17850 + 2000] : null;   // tâm bùng binh, bán kính ~50 m (anh LE) : dữ liệu ngoài vòng bỏ trước khi dựng
export const trongV = (x, y) => !VUNG || Math.hypot(x + 39250, y + 17850) < 2000;
export async function taiThanhPho(tien = () => {}) {
  let xong = 0; const TEP = PHO_NHA.length + 4, dem = p => p.then(v => { tien(++xong, TEP); return v; });
  const pTH = fetch('tp/he_that.json').then(r => r.json()).catch(() => ({})), pDN = Promise.all(['den_nha', 'den_tang'].map(t => fetch(`tp/${t}.json`).then(r => r.json()).catch(() => ({}))));   // pDN : khung cửa sáng buổi tối
  const [r, V, COT, DO, ...PN] = await Promise.all([dem(fetch('tp/thanh_pho.json')), dem(taiVia()), dem(taiCot().catch(e => { console.warn('cột', e); return null; })), dem(fetch('tp/khoi_do.json').then(r => r.json())), ...PHO_NHA.map(t => dem(fetch(`nha/${t}.json`).then(r => r.json())))]); if (!r.ok) throw new Error('thanh_pho.json : ' + r.status);
  if (VUNG) { DO.da = DO.da.filter(e => trongV(e.p.reduce((s, q) => s + q[0], 0) / e.p.length, e.p.reduce((s, q) => s + q[1], 0) / e.p.length)); for (const k of ['cay', 'that']) if (V[k]) V[k] = V[k].filter(e => trongV(e[0], e[1]));
    const oK = k => { const [i, j] = k.split(',').map(Number); return i * 12288 < VUNG[1] && (i + 1) * 12288 > VUNG[0] && j * 12288 < VUNG[3] && (j + 1) * 12288 > VUNG[2]; };
    if (V.he) for (const k of Object.keys(V.he)) if (!oK(k)) delete V.he[k];
    if (COT) { const moi = new Map(); COT.cot = COT.cot.filter((c, i) => { const ok = trongV(c[1], c[2]); if (ok) moi.set(i, moi.size); return ok; });   // cột ngoài vòng : bỏ, đánh số lại dây và dây vào nhà
      COT.day = COT.day.filter(d => moi.has(d[0]) && moi.has(d[1])).map(d => [moi.get(d[0]), moi.get(d[1]), ...d.slice(2)]); COT.nha = COT.nha.filter(n => moi.has(n[0])).map(n => [moi.get(n[0]), ...n.slice(1)]); } }
  await HBD.tai(); await TC.tai(); await BAN.tai(); BAN.tra('via', V); BAN.tra('cot', COT);
  await TN.tai(DO, V);   // nhà Thanh Niên : bỏ khối thô ở chỗ đó
  CP.boNha(DO); NTP.boNha(DO); NTP.donCay(V); V.that?.push(...CP.CAY, ...VK.CAY, ...CDG.CAY, ...TNT.CAY, ...KTP.CAY, ...KTM.CAY, ...LTG.CAY, ...NLG.CAY, ...HQ3.CAY, ...HQ4.CAY, ...QDL.CAY, ...SVD.CAY, ...KSH.CAY, ...UBQ.CAY, ...CPH.CAY, ...HQC.CAY, ...QHT.CAY, ...CPL.CAY, ...XDO.CAY, ...CTN.CAY, ...TGI.CAY, ...THD.CAY, ...NKH.CAY, ...QY7.CAY, ...DSA.CAY, ...HBD.CAY);
  Q10.boNha(DO); NKH.boNha(DO); QY7.boNha(DO); H83.boNha(DO, V); H8.boNha(DO, V); HS.boNha(DO);   // số 19 : dựng riêng
  NT.sua(DO, V, COT);   // nhà thờ : bỏ nhà tạm và khối thô đứng trong khu đất (cong_trinh/nha_tho.js)
  const khoiHT = [...HT.chuanBi({ V }), ...QT.chuanBi({ V }), ...NVT.chuanBi({ V }), ...BS.chuanBi({ V }), ...QH.chuanBi({ V }), ...TNH.chuanBi({ V, COT, DO }), ...PNL.chuanBi(), ...BD.chuanBi(), ...HQ.chuanBi({ V }), ...HQ2.chuanBi({ V }), ...GA.chuanBi({ V }), ...DLP.chuanBi({ V })];
  const khoiUB = chuanBiUyBan({ V, COT, DO });   // [UY_BAN] bỏ nhà tạm, cây đứng vào chỗ, trả khối va chạm
  let nhap = {}; try { nhap = JSON.parse(localStorage.getItem('lycee-nha') || '{}'); } catch { /* bản nháp hỏng thì bỏ qua */ }   // nhà vừa sửa ở nha/ trên máy này
  const TH = await pTH; CVA.doNha(DO, TH); CVA.themNha(DO, PN);   // ngõ nhỏ Canh Nông (/v38/)
  const TS = new Map(PN.flatMap((q, i) => q.nha.map(N => [N.ma || N.so, [{ pho: q.ten.toUpperCase(), ...(nhap[PHO_NHA[i]]?.[N.ma || N.so] || N) }, q.truc]]))), KN = new Map();
  const nhaTS = DO.da.filter(e => TS.has(e.ma || e.so)), trongP = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; };
  DO.da = DO.da.filter(e => { if (!e.cua) return true; const n = e.p.length, x = e.p.reduce((s, q) => s + q[0], 0) / n, y = e.p.reduce((s, q) => s + q[1], 0) / n; return !nhaTS.some(q => trongP(x, y, q.p)); });   // tum cũ của nhà đã có thông số
  const HOP = PN.flatMap(q => q.truc.map(([a, b], i) => { const [c, d] = q.truc[Math.min(i + 1, q.truc.length - 1)]; return [Math.min(a, c) - 900, Math.max(a, c) + 900, Math.min(b, d) - 900, Math.max(b, d) + 900]; }));
  const bo = V.bo.flatMap(p => { const o = []; for (let i = 0; i + 3 < p.length; i += 2) { const [x0, y0, x1, y1] = p.slice(i, i + 4), hop = HOP.filter(([a, b, c, d]) => Math.max(x0, x1) > a && Math.min(x0, x1) < b && Math.max(y0, y1) > c && Math.min(y0, y1) < d); if (!hop.length) continue; const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]), n = Math.ceil(l / 40); for (let j = 0; j < n; j++) { const x = x0 + (x1 - x0) * j / n, y = y0 + (y1 - y0) * j / n; if (hop.some(([a, b, c, d]) => x > a && x < b && y > c && y < d)) o.push([x, y]); } } return o; });   // điểm trên gờ, gần phố có nhà theo thông số
  for (const e of DO.da) { const q = TS.get(e.ma || e.so); if (q) { delete e.ct; KN.set(e, datNha(e, ...q, bo)); } }
  if (COT) suaCot(COT, COT.S);
  QTR.them(V, COT, TH);
  const J = BAN.tra('thanh_pho', await r.json()), khoi = [...khoiUB, ...khoiHT, ...khoiVia(V), ...(lapHe(V, DO.da.filter(e => e.N && e.K)), khoiLap(V)), ...(COT ? khoiCot(COT, HE) : []), ...DO.da.flatMap(e => KN.get(e) || (e.ct ? e.ct.map(khoiCT) : [langTru({ p: e.p, z: [-50, PHO + e.h] })]))], [bx0, by0, bx1, by1] = J.bien;
  khoi.push(...HS.khoi(), ...Q10.khoi(), ...NKH.khoi(), ...NTP.khoi(), ...QY7.khoi(), ...H83.khoi(), ...H8.khoi(), ...CP.khoi(), ...VK.khoi(), ...CDG.khoi(), ...TNT.khoi(), ...KTP.khoi(), ...KTM.khoi(), ...LTG.khoi(), ...NLG.khoi(), ...HQ3.khoi(), ...HQ4.khoi(), ...QDL.khoi(), ...SVD.khoi(), ...KSH.khoi(), ...UBQ.khoi(), ...CPH.khoi(), ...HQC.khoi(), ...QHT.khoi(), ...CPL.khoi(), ...XDO.khoi(), ...CTN.khoi(), ...TGI.khoi(), ...THD.khoi(), ...DSA.khoi(), ...HBD.khoi());
  khoi.push(...NT.khoi());   // nhà thờ : va chạm
  khoi.push(...TN.khoi()); J.lung = J.lung.filter(t => !TN.trong((t[0] + t[3] + t[6]) / 3, (t[1] + t[4] + t[7]) / 3));
  J.lung = CVA.lung(J.lung); J.rao = CVA.rao(J.rao);
  if (BAN.MOI) J.lung = J.lung.map(t => { const q = [...t]; for (const i of [0, 3, 6]) q[i] = TC.nx(t[i], t[i + 1]); return q; });   // lưng nhà của map trường dịch theo nhà
  if (VUNG) for (const k of Object.keys(J.cells)) { const [i, j] = k.split(',').map(Number); if (!(i * 12288 < VUNG[1] && (i + 1) * 12288 > VUNG[0] && j * 12288 < VUNG[3] && (j + 1) * 12288 > VUNG[2])) delete J.cells[k]; }
  const boTho = new Set(DO.bo);
  for (const o of Object.values(J.cells)) o.k = o.k.filter(k => !boTho.has(k[7]));   // khối thô đã có nhà vẽ kỹ thay vào
  const LOI = await taiLoi().then(chiaO).catch(e => { console.warn('lõi phố', e); return { cells: {} }; }); J.loi = LOI; if (VUNG) for (const o of Object.values(LOI.cells)) o.k = o.k.filter(k => trongV(k[0], k[1]));
  for (const Q of [J, LOI]) for (const T of [HT, QT, NVT, BS, QH, HQ, HQ2, GA, DLP, TNH, CDG, TNT, KTP, KTM, LTG, NLG, HQ3, HQ4, QDL, SVD, KSH, UBQ, CPH, QHT, CPL, XDO, CTN, TGI, THD, NKH, NTP, QY7, DSA, HBD]) T.boThua(Q);
  locLoi(LOI, khoi, PHO + 70);
  for (const o of Object.values(LOI.cells)) for (const k of o.k) khoi.push(hop(k[0], k[1], k[2], k[3], k[4], -50, PHO + k[5]));
  for (const o of Object.values(J.cells)) for (const k of o.k) khoi.push(hop(k[0], k[1], k[2], k[3], k[4], -50, PHO + k[5]));
  xepCay(V, khoi); khoi.push(...khoiCay(V));
  V.khoiNha = khoi.slice();   // cho cây tránh nhà (cay_ve.js), chưa gồm tường chắn vô hình
  for (const e of J.chan) khoi.push(canh(e, 16, -300, e[4] || 400));
  for (const e of J.rao) khoi.push(canh(e, 16, -64, 1000));
  // mặt đất phẳng ngoài map trường (map trường giữ sàn riêng của nó) : ít khối mà rất rộng nên để riêng, lúc nào cũng xét
  const san = (x0, y0, x1, y1) => hop((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, 0, -400, PHO);
  const luon = [san(bx0, by0, -3526, by1), ...J.san.map(e => san(...e)), san(-3526, by0, 1100, -768), san(-3526, 3392, 1100, by1), san(1100, by0, bx1, -4700), san(1100, 6560, bx1, by1), san(3600, -4700, bx1, 6560)];
  NTP.donHe(TH);   // ngã tư phố bạt : hàng hóa dựng riêng, bỏ quầy hàng chung
  const HT_ = xepHe({ V, COT, nha: DO.da.filter(e => e.N), TH });   // vỉa hè như thật
  HT_.denNha = await pDN;
  for (const [x, y, dx, dy, d, w, h] of HT_.oto) khoi.push(hop(x, y, d * MET, w * MET, Math.atan2(dy, dx), PHO - 8, PHO + h * MET));
  return { J, V, COT, khoi, luon, DO, HT_ };
}

const TUONG = ['#e6d8b8', '#dcc698', '#e8e4da', '#d0d8d4', '#dcbca2', '#bfccba', '#c4cfd8', '#e2cdc0', '#d4cebc', '#e0d9c0'], MAI = ['#9a4e38', '#a85f45', '#80878a', '#989c9a', '#637d73', '#6c8294', '#b0aca0', '#87482f'];
const MAI_DO = { xanh: '#8ea3ad', xanh2: '#6d8fae', tim: '#8b8494', cam: '#c9744f', hong: '#b06a62', do: '#8e4038', kem: '#cfcdb4', xam: '#9a9a9c', trang: '#e4e9e4', be: '#b9b7ad', mo: '#7d7a78' };
const rgb = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };

// map trường : hai ô, và dãy nhà đã lùi (theo toạ độ cũ) ; khoảng cách từ (x, y) tới đó, 0 = đang ở trong
export const VUNG_TRUONG = [[-3430, 1100, -900, 3400], [240, 2900, -5300, 7600]];
const VT = [-13840, -2877, 1000, 2700];
export function cachTruong(DOI, x, y) {
  const o = ([a, b, c, e], u, v) => Math.hypot(Math.max(a - u, 0, u - b), Math.max(c - v, 0, v - e));
  return Math.min(...VUNG_TRUONG.map(q => o(q, x, y)), o(VT, ...phepDoi(DOI).ve(x, y)));
}
const CAY_TP = /^cay|^bui|thien_tue|_la$|_cay$|^rao_cay|cay_leo/;   // Hiệu năng « Cây cối » tắt : không vẽ cây, bụi, lá của thành phố
// nhà ở xa : một khối lăng trụ theo mặt bằng (than), cao bằng nhà thật, sơn màu mặt tiền, mái màu mái ; ảnh mặt tiền (anh_cua) vẫn dán lên trên
function khoiXa(b, e, kq) {
  const N = chuan(e.N), w = e.w, T0 = e.K.than || [[0, 0], [w, 0], [w, -12], [0, -12]], Z = kq?.cao || 6; let dt = 0; T0.forEach((p, i) => { const q = T0[(i + 1) % T0.length]; dt += p[0] * q[1] - q[0] * p[1]; }); const T = dt > 0 ? T0 : [...T0].reverse();
  const mt = ['son', N.mau || '#d9d0bf'], hg = ['son', N.hong || N.mau || '#cfc6b6'];
  T.forEach((p, i) => { const q = T[(i + 1) % T.length], truoc = p[1] > -.05 && q[1] > -.05; b.mat([q[0], -.3, q[1]], [p[0], -.3, p[1]], [p[0], Z, p[1]], [q[0], Z, q[1]], truoc ? mt : hg); });
  const mai = ['son', N.mai?.m || '#8d8780']; for (let i = 1; i + 1 < T.length; i++) { const A = T[0], B2 = T[i], C = T[i + 1]; b.mat([A[0], Z, A[1]], [C[0], Z, C[1]], [B2[0], Z, B2[1]], [B2[0], Z, B2[1]], mai); }
}
export function dungThanhPho({ J, V, COT, DO, HT_ }, { TPh, DOI, world, texSeule, patchPost, HO_BO, sunDir, camPos, PERF, scene, maxAniso, renderer, MOBILE }) {
  const nhom = new THREE.Group(); nhom.name = 'thanh_pho'; world.add(nhom); let xeDung = null, vetDat = null, gocCay = null;
  const O = J.o, o = [], T = TUONG.map(rgb), M = MAI.map(rgb), nen = [.5, .53, .58], nang = [.5, .44, .33];
  const sang = (nx, ny, nz) => { const k = Math.max(0, nx * sunDir[0] + ny * sunDir[1] + nz * sunDir[2]); return nen.map((v, i) => v + nang[i] * k); };
  const vl = (m, k, lui) => { m.toneMapped = false; if (lui) { m.polygonOffset = true; m.polygonOffsetFactor = lui; m.polygonOffsetUnits = lui * 4; } ganDen(ganBong(m)); patchPost(m); m.userData.k = k; HO_BO.push(m); return m; };
  const mDat = vl(new THREE.MeshBasicMaterial({ map: texSeule('MILGROUND002') }), .75, 3), mDuong = vl(new THREE.MeshBasicMaterial({ map: hinhDuong(maxAniso) }), .92, 1), mNuoc = vl(new THREE.MeshBasicMaterial(), 1), mKhoi = vl(new THREE.MeshBasicMaterial({ vertexColors: true }), 1);
  mNuoc.userData.mau = new THREE.Color('#6d93a3');
  const mXom = vl(new THREE.MeshBasicMaterial({ map: mDuong.map }), .9, 3); mXom.userData.mau = new THREE.Color('#d9cfbd');   // đất trong xóm nhà dày : bê tông, gạch vụn, không phải cỏ
  const luoi = (pos, mat, uv, mau, idx) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (mau) g.setAttribute('color', new THREE.BufferAttribute(mau, 3, true)); if (idx) g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, c: g.boundingSphere.center, r: g.boundingSphere.radius }); return m;
  };
  const phang = (a, z, mat, ti) => {
    const n = a.length / 2, p = new Float32Array(n * 3), u = ti && new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { p[i * 3] = a[i * 2]; p[i * 3 + 1] = z; p[i * 3 + 2] = -a[i * 2 + 1]; if (u) { u[i * 2] = a[i * 2] / ti; u[i * 2 + 1] = -a[i * 2 + 1] / ti; } }
    luoi(p, mat, u);
  };
  phang(V.dat, DAT, mDat, 128); phang(V.duong, PHO, mDuong, 12 * MET); dungDoc(V, luoi, mDuong, 12 * MET);   // lấp dải hở ở đầu phố Chu Văn An
  dungVia(V, { vl, phang, luoi, maxAniso, O: J.o, them: (m, xa, q) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, c: q.center, r: q.radius }); } });
  if (COT) { const them = (m, xa, q, lod) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, lod, c: q.center, r: q.radius }); };   // cột, biển báo, dây điện
    nhom.add(dungDen([...dungCot(COT, { vl, sang, maxAniso, HE, them }), ...HBD.DEN, ...TC.den()])); if (COT.S?.co) dungCo(COT.S.co, { vl, sang, HE, them }); }
  dungUyBan({ V }, { vl, sang, maxAniso, MOBILE, them: (m, xa, q) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, c: q.center, r: q.radius }); } });   // [UY_BAN]
  // hình khối : nhà, kè bờ nước, tường rào, lưng nhà của map ; gộp theo ô, màu tính sẵn theo hướng nắng
  function gom() {
    const p = [], c = [], ix = [];
    const mat4 = (A, B, C, E, m, n) => { const k = p.length / 3, s = sang(...n); for (const q of [A, B, C, E]) { p.push(q[0], q[2], -q[1]); for (let i = 0; i < 3; i++) c.push(Math.min(255, m[i] * s[i] * 255)); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    return { p, c, ix, mat4, xong: () => p.length && luoi(new Float32Array(p), mKhoi, null, new Uint8Array(c), p.length / 3 > 65535 ? new Uint32Array(ix) : new Uint16Array(ix)) };
  }
  for (const [oo, v] of Object.entries(J.cells)) {
    const xom = (J.loi?.cells[oo]?.k.length || 0) + v.k.length > 45; if (v.d.length) phang(v.d, DAT, xom ? mXom : mDat, xom ? 9 * MET : 128); if (v.r.length) phang(v.r, PHO, mDuong, 12 * MET); if (v.n.length) phang(v.n, NUOC, mNuoc);
    const G = gom();
    for (const [x, y, w, d, a, h, b] of v.k) {
      const s = Math.sin(a), k = Math.cos(a), t = T[b % T.length], m = M[(b >> 6) % M.length], z = PHO - 12, z1 = PHO + h;
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * k - j * d / 2 * s, y + i * w / 2 * s + j * d / 2 * k]);
      for (let i = 0; i < 4; i++) { const A = q[i], B = q[(i + 1) % 4], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; G.mat4([...A, z], [...B, z], [...B, z1], [...A, z1], t, [(B[1] - A[1]) / l, (A[0] - B[0]) / l, 0]); }
      G.mat4(...q.map(e => [...e, z1]), m, [0, 0, 1]);
    }
    v.tho = G.xong();   // khối thô trơn, chỉ còn để nhìn xa ; lại gần thì loi_pho.js vẽ kỹ hơn
  }
  TN.dung({ vl, sang, maxAniso, camPos, them: (m, xa, q) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, c: q.center, r: q.radius }); } });
  { // khối đo theo ảnh vệ tinh (outils/thanh_pho/do_anh.py) : đáy là đa giác lồi bất kì, mái bằng hoặc mái dốc hai bên (nóc chạy theo chiều dài)
    const G = gom(), tam = (A, B, C, m, n) => G.mat4(A, B, C, C, m, n), phap = (A, B, C) => { const u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l); };
    DO.da.forEach(({ p, h, m: mau, g, w, ct, N }, i) => {
      if (N) return;
      if (ct) { for (const [m, a, b] of ct) { const G3 = [0, 1, 2].map(i => [...a, ...b].reduce((s, q) => s + q[i], 0) / a.length / 2), c = rgb(m);
        const mat = q => { let n = phap(q[0], q[1], q[2]); if (n.reduce((s, v, i) => s + v * (q[0][i] - G3[i]), 0) < 0) { q = [...q].reverse(); n = n.map(v => -v); } q = q.map(([x, y, z]) => [x, y, z + PHO]); for (let j = 1; j + 1 < q.length; j++) tam(q[0], q[j], q[j + 1], n[2] < -.5 ? c.map(v => v * .62) : c, n); };
        mat(a); mat(b); a.forEach((A, j) => { const k = (j + 1) % a.length; mat([A, a[k], b[k], b[j]]); }); } return; }
      const t = w ? rgb(w) : T[i * 7 % T.length], m = rgb(MAI_DO[mau]), z1 = PHO + h, n = p.length; let dai = 0, ux = 1, uy = 0;
      p.forEach(([x, y], j) => { const [a, b] = p[(j + 1) % n], l = Math.hypot(a - x, b - y); if (l > dai) { dai = l; ux = (a - x) / l; uy = (b - y) / l; } });
      const ngang = p.map(([x, y]) => -uy * x + ux * y), v0 = Math.min(...ngang), v1 = Math.max(...ngang), vg = (v0 + v1) / 2, cao = g ? Math.min(70, (v1 - v0) * .24) : 0, z = v => z1 + cao * (1 - Math.abs(v - vg) / ((v1 - v0) / 2));
      const q = []; p.forEach((A, j) => { const B = p[(j + 1) % n], a = ngang[j], b = ngang[(j + 1) % n]; q.push([...A, z(a), a]); if (g && (a - vg) * (b - vg) < 0) { const k = (vg - a) / (b - a); q.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, z(vg), vg]); } });
      q.forEach((A, j) => { const B = q[(j + 1) % q.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; G.mat4([A[0], A[1], PHO - 12], [B[0], B[1], PHO - 12], [B[0], B[1], B[2]], [A[0], A[1], A[2]], t, [(B[1] - A[1]) / l, (A[0] - B[0]) / l, 0]); });
      for (const ben of g ? [q.filter(e => e[3] >= vg - .01), q.filter(e => e[3] <= vg + .01)] : [q]) for (let j = 1; j + 1 < ben.length; j++) { const n3 = phap(ben[0], ben[j], ben[j + 1]); tam(ben[0].slice(0, 3), ben[j].slice(0, 3), ben[j + 1].slice(0, 3), m, n3); }
    });
    G.xong();
    // nhà dựng theo thông số : cứ 18 nhà gần nhau một lưới
    const nhaTS = DO.da.filter(e => e.N).sort((a, b) => a.K.r[0] - b.K.r[0] > 1 ? 1 : a.K.r[0] - b.K.r[0] < -1 ? -1 : a.K.a[1] - b.K.a[1]), vN = vl(vatLieu(maxAniso), 1), vN1 = vl(vatLieu(maxAniso, THREE.FrontSide), 1), sangT = (x, y, z) => sang(x, -z, y), chu = [], anh = [], xeD = [];
    const them = m => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, c: m.geometry.boundingSphere.center, r: m.geometry.boundingSphere.radius }); };
    CL.mo(V.mauThat?.o2); const DN_ = HT_?.denNha, denNha = [];
    // lô theo ô 120 m (trước đây theo hướng mặt tiền, một lô trải tới 900 m nên không bao giờ bị che hết) : bỏ vẽ khối bị che dùng được
    const OLO = 120 * MET, LO = new Map(); for (const e of nhaTS) { const k = Math.floor(e.K.a[0] / OLO) + ',' + Math.floor(e.K.a[1] / OLO); (LO.get(k) || LO.set(k, []).get(k)).push(e); }
    const LO18 = []; for (const ds of LO.values()) for (let i = 0; i < ds.length; i += 18) LO18.push(ds.slice(i, i + 18));
    for (const lo of LO18) { const B = moKhoi(sangT), BX = moKhoi(sangT); B.khongDo = !!HT_; for (const e of lo) { const { a, u, r, than } = e.K; B.datKhung([a[0], HE, -a[1]], [u[0], 0, -u[1]], [r[0], 0, -r[1]], MET); B.cong = e.K.cong ? uonCong(B.goc, B.rs, B.ro, MET, ...e.K.cong) : null; const kq = dungNha(B, e.N, { w: e.w, than }); if (DN_) cuaSang(B, DN_[0], denNha, DN_[1]); B.cong = null; BX.datKhung([a[0], HE, -a[1]], [u[0], 0, -u[1]], [r[0], 0, -r[1]], MET); BX.cong = e.K.cong ? uonCong(BX.goc, BX.rs, BX.ro, MET, ...e.K.cong) : null; khoiXa(BX, e, kq); BX.cong = null;   /* khối xa cũng uốn theo góc phố như nhà thật, nếu không thì lòi ra giữa đường */ const nho = B.xongNho(); if (nho) { const m = luoiNha(nho, vN, vN1); m.name = 'nha_nho'; them(m); o.at(-1).xa = NHO_XA * MET; } } chu.push(...B.chu); anh.push(...B.anh); xeD.push(...B.xe); const m = luoiNha(B.xong(), vN, vN1); m.name = 'nha'; them(m); o.at(-1).lod = 1; o.at(-1).lt = 'nha'; const mx = luoiNha(BX.xong(), vN); mx.name = 'nha_xa'; them(mx); o.at(-1).lod = 2; o.at(-1).lt = 'nha'; }
    if (denNha.length) nhom.add(dungDenNha(denNha));
    TPh.nha1 = { vN, ds: nhom.children.filter(m => Array.isArray(m.material) && m.material[0] === vN), bat: true };   // Hiệu năng « khối nhà chỉ vẽ mặt ngoài » : tắt = một vật liệu hai mặt, một lần vẽ
    const veHet = anh => { for (const ds of tachAnh(anh)) { const m = veAnh(ds, maxAniso, 1), v = vl(new THREE.MeshBasicMaterial({ userData: { bien: m.geometry.attributes.aB ? 1 : 0 }, vertexColors: true, alphaTest: m.material.alphaTest, side: m.material.side, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 1); v.map = m.material.map; m.material = v; m.name = 'anh_cua'; them(m); } }; veHet(anh);
    datChieu({ vl, maxAniso }); chu.push(...Q10.dung({ sang: sangT, vN, them })); xeD.push(...Q10.XE, ...QY7.XE); chu.push(...H8.dung({ sang: sangT, vN, them })); chu.push(...H83.dung({ sang: sangT, vN, them })); xeD.push(...H83.XE);
    if (HT_) { xeD.push(...HT_.mon); vetDat = dungVet({ ...HT_, V, vl, maxAniso }); nhom.add(vetDat); TPh.oDo = HT_.oto; TPh.viaHe = HT_; }
    { const c = dungGoc({ V, mon: HT_?.mon, tranh: NT.HO_CAY, vl, maxAniso }); nhom.add(c); TPh.gocCay = c; gocCay = c; }
    TPh.xeThem = ds => veXe(ds, { ti: MET, nang: sunDir, XA: 150, sua: m => vl(m, 1), luon: true });      // đồ, xe đỗ của trò chơi, cùng màu trời với thành phố
    TPh.boXeThem = g => { for (const m of g.bo()) { const i = HO_BO.indexOf(m); if (i >= 0) HO_BO.splice(i, 1); } };
    veXe(xeD, { ti: MET, nang: sunDir, sua: m => vl(m, 1) }).then(g => { nhom.add(g); xeDung = g; g.capNhat(camPos); }).catch(e => console.warn('xe dựng', e));
    { // bó dây dọc mặt nhà ở phố có dây hạ thế đi nổi, vết bẩn trên tường mọi phố
      const D = COT ? COT.day.filter(d => d[2] === 'ha').map(([i, j]) => [COT.cot[i], COT.cot[j]].flatMap(c => [c[1], c[2]])) : [], gan = e => { const x = e.K.a[0] + e.K.u[0] * e.w * MET / 2, y = e.K.a[1] + e.K.u[1] * e.w * MET / 2; return D.some(([a, b, c, d]) => { const p = c - a, q = d - b, t = Math.max(0, Math.min(1, ((x - a) * p + (y - b) * q) / (p * p + q * q || 1))); return Math.hypot(a + p * t - x, b + q * t - y) < 14 * MET; }); };
      const chung = { vl, HE, it: MOBILE ? 1 : 0, them: (m, xa, q) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, c: q.center, r: q.radius }); } };
      dungDayNha(nhaTS.filter(e => !e.K.cong && !(e.N.t1?.lui > .5)), { ...chung, lay: gan, TN: COT?.S?.tn }); dungVetBan(nhaTS, chung);
    }
    TPh.loi = dungLoi({ J: J.loi, tho: J.cells, sang: sangT, vN, nhom, camPos, ds: o, che: c => !!TPh.ck?.an(c) });
    chu.push(...HS.dungHieuSach({ sang: sangT, vN, them, vl, maxAniso }));
    chu.push(...NT.dung({ V, sang: sangT, vN, vl, them, maxAniso }).chu);   // nhà thờ : hình
    chu.push(...HT.dung({ V, sang: sangT, vN, vl, them, maxAniso }));
    { const q = HQ.dung({ V, sang: sangT, vN, vl, them, maxAniso }); chu.push(...q.chu); veHet(q.anh); const r = HQ2.dung({ sang: sangT, vN, them }); chu.push(...r.chu); veHet(r.anh); }
    chu.push(...DLP.dung({ sang: sangT, vN, them, vl, maxAniso }).chu);
    { const q = GA.dung({ sang: sangT, vN, them }); chu.push(...q.chu); veHet(q.anh); }
    chu.push(...QT.dung({ sang: sangT, vN, them }), ...NKH.dung({ sang: sangT, vN, them }), ...NTP.dung({ sang: sangT, vN, them, vl, maxAniso }), ...QY7.dung({ sang: sangT, vN, them })); chu.push(...NVT.dung({ sang: sangT, vN, them })); chu.push(...BS.dung({ sang: sangT, vN, them }), ...QH.dung({ sang: sangT, vN, them }), ...TNH.dung({ sang: sangT, vN, them }), ...PNL.dung({ sang: sangT, vN, them }), ...CP.dung({ sang: sangT, vN, them }), ...(VK.dung({ sang: sangT, vN, them }) || []), ...CDG.dung({ sang: sangT, vN, them }), ...TNT.dung({ sang: sangT, vN, them }), ...KTP.dung({ sang: sangT, vN, them }), ...KTM.dung({ sang: sangT, vN, them }), ...LTG.dung({ sang: sangT, vN, them, vl, maxAniso }), ...NLG.dung({ sang: sangT, vN, them }), ...HQ3.dung({ sang: sangT, vN, them }), ...HQ4.dung({ sang: sangT, vN, them }), ...QDL.dung({ sang: sangT, vN, them }), ...SVD.dung({ sang: sangT, vN, them }), ...UBQ.dung({ sang: sangT, vN, them }), ...CPL.dung({ sang: sangT, vN, them }), ...XDO.dung({ sang: sangT, vN, them }), ...CTN.dung({ sang: sangT, vN, them }), ...TGI.dung({ sang: sangT, vN, them }), ...THD.dung({ sang: sangT, vN, them }), ...DSA.dung({ sang: sangT, vN, them }), ...CPH.dung({ sang: sangT, vN, them }), ...HQC.dung({ sang: sangT, vN, them }), ...QHT.dung({ sang: sangT, vN, them }), ...KSH.dung({ sang: sangT, vN, them }), ...BD.dung({ sang: sangT, vN, them }));
    chu.push(...HBD.dung({ sang: sangT, vN, them, vl, ngoai: { MOBILE, maxAniso, them: (m, xa, q) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, c: q.center, r: q.radius }); }, phu: (m, k) => { patchPost(m); m.userData.k = k; HO_BO.push(m); return m; } } }));
    TPh.cayLeo = CL.dong({ vat: V.vatCay, them: (m, xa, q) => { m.matrixAutoUpdate = false; nhom.add(m); o.push({ m, xa, c: q.center, r: q.radius }); } });   // sau mọi công trình : bụi, cây thế của chúng cũng dùng lá thật
    { // chữ, biển hiệu : mỗi ô 200 m một tờ, không tờ nào cao quá 8192 ; quá 450 m thì không vẽ, tờ chưa tới gần thì chưa lên card hình
      const O = new Map(); for (const t of chu) { const k = Math.floor(t.q[0][0] / 7874) + ' ' + Math.floor(t.q[0][2] / 7874); O.has(k) ? O.get(k).push(t) : O.set(k, [t]); }
      const ve = ds => { const m = veChu(ds, sangT, ds.length > 60 ? 2048 : 1024, maxAniso, 88); if (!m) { const g = ds.length >> 1; ve(ds.slice(0, g)); ve(ds.slice(g)); return; }
        const v = vl(new THREE.MeshBasicMaterial({ userData: { bien: 1 }, map: m.material.map, alphaTest: .4, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), 1); m.material.dispose(); m.material = v; m.name = 'bien_hieu'; m.matrixAutoUpdate = false; nhom.add(m); const q = m.geometry.boundingSphere; o.push({ m, xa: 17700, c: q.center, r: q.radius }); };
      for (const ds of O.values()) ve(ds);
    }
    // biển số nhà xanh trên mặt tiền : một tấm ảnh chung cho cả dãy
    const bien = DO.da.filter(e => e.mt), O = 128, C = 64, cot = 8, cv = document.createElement('canvas'); cv.width = O * cot; cv.height = C * Math.ceil(bien.length / cot);
    const b = cv.getContext('2d'), p = [], u = []; b.textAlign = 'center'; b.textBaseline = 'middle'; b.font = '700 46px sans-serif';
    bien.forEach((e, i) => {
      const X = i % cot * O, Y = Math.floor(i / cot) * C; b.fillStyle = '#17479e'; b.fillRect(X, Y, O, C); b.strokeStyle = '#fff'; b.lineWidth = 4; b.strokeRect(X + 5, Y + 5, O - 10, C - 10); b.fillStyle = '#fff'; b.fillText(e.so, X + O / 2, Y + C / 2 + 3);
      const [ax, ay, bx, by] = e.mt, l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l, tx = e.p.reduce((s, q) => s + q[0], 0) / e.p.length - (ax + bx) / 2, ty = e.p.reduce((s, q) => s + q[1], 0) / e.p.length - (ay + by) / 2, d = -uy * tx + ux * ty > 0 ? 1 : -1;
      const vx = ux * d, vy = uy * d, no = e.N ? 5.5 - (e.N.t1?.lui || 0) * MET : 1.5, lg = e.N ? l / 2 - 7.5 : 0, co = e.N ? .28 : 1, nx = vy * no + vx * lg, ny = -vx * no + vy * lg, mx = (ax + bx) / 2 + nx, my = (ay + by) / 2 + ny, z = HE + (e.N ? 88 : 118);   // (vx, vy) : từ trái sang phải khi đứng ngoài phố nhìn vào
      const q = [[-24, 0], [24, 0], [24, 24], [-24, 24]].map(([s, h]) => [mx + vx * s * co, z + h * co, -(my + vy * s * co)]), uv = [[X, Y + C], [X + O, Y + C], [X + O, Y], [X, Y]].map(([s, h]) => [s / cv.width, 1 - h / cv.height]);
      for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...q[k]); u.push(...uv[k]); }
    });
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = maxAniso; if (p.length) { const vS = vl(new THREE.MeshBasicMaterial({ map: tx }), 1), n0 = nhom.children.length; luoi(new Float32Array(p), vS, new Float32Array(u)); congTacSo(nhom, nhom.children.slice(n0)); } }
  { const G = gom(), da = rgb('#a9a59a'), tr = rgb('#cfc4a4'), H = (e, z0, z1, m) => { const [a, b, c, d] = e, l = Math.hypot(c - a, d - b) || 1, n = [(d - b) / l, (a - c) / l, 0]; G.mat4([a, b, z0], [c, d, z0], [c, d, z1], [a, b, z1], m, n); G.mat4([c, d, z0], [a, b, z0], [a, b, z1], [c, d, z1], m, [-n[0], -n[1], 0]); };
    for (const e of J.bo) H(e, NUOC - 10, PHO, da);
    for (const e of J.rao) H(e, 0, PHO + 100, tr);
    
    const veCu = phepDoi(DOI).ve;
    for (const t of J.lung) { if (trongXoa(DOI, ...veCu((t[0] + t[3] + t[6]) / 3, (t[1] + t[4] + t[7]) / 3))) continue; const u = [t[3] - t[0], t[4] - t[1], t[5] - t[2]], v = [t[6] - t[0], t[7] - t[1], t[8] - t[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, s = sang(n[0] / l, n[1] / l, n[2] / l), k = G.p.length / 3, lg = T[t[9] % T.length];
      for (let i = 0; i < 9; i += 3) { G.p.push(t[i], t[i + 2], -t[i + 1]); for (let j = 0; j < 3; j++) G.c.push(Math.min(255, lg[j] * s[j] * 255)); } G.ix.push(k, k + 1, k + 2); }
    G.xong(); }
  { // vạch đứt giữa đường hai chiều : 3 m vạch, 6 m trống ; bỏ trong lòng ngã tư Quang Trung – Trần Hưng Đạo
    const a = [], D1 = 118, D2 = 354;
    for (const p of J.vach) { let du = 0; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy); if (!L) continue; const ux = dx / L, uy = dy / L, nx = -uy * 3, ny = ux * 3;
      for (let s = -du; s < L; s += D2) { const b = Math.max(s, 0), e = Math.min(s + D1, L); if (e <= b) continue; const x0 = p[i] + ux * b, y0 = p[i + 1] + uy * b, x1 = p[i] + ux * e, y1 = p[i + 1] + uy * e; if (Math.hypot((x0 + x1) / 2 + 12383, (y0 + y1) / 2 + 10571) < 560) continue; a.push(x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x0 - nx, y0 - ny, x1 + nx, y1 + ny, x0 + nx, y0 + ny); }
      du = (du + L) % D2; } }
    const m = vl(new THREE.MeshBasicMaterial(), .9, -1); m.userData.mau = new THREE.Color('#d8d4c8'); phang(a, PHO + .5, m); }

  for (const [k, mau] of [['t', '#b7b5ae'], ['v', '#b8944a']]) if (COT?.son?.[k]?.length) {   // vạch sơn từng phố đo trên ảnh (cot_pho.py) : t trắng, v vàng
    const a = []; for (const q of COT.son[k]) a.push(q[0], q[1], q[2], q[3], q[4], q[5], q[0], q[1], q[4], q[5], q[6], q[7]);
    for (let i = 0; i < a.length; i += 6) if ((a[i + 2] - a[i]) * (a[i + 5] - a[i + 1]) - (a[i + 3] - a[i + 1]) * (a[i + 4] - a[i]) < 0) [a[i + 2], a[i + 3], a[i + 4], a[i + 5]] = [a[i + 4], a[i + 5], a[i + 2], a[i + 3]];
    const m = vl(new THREE.MeshBasicMaterial(), .9, -1); m.userData.mau = new THREE.Color(mau); phang(a, PHO + .5, m); }

  // đất ngoài rìa thành phố, chỉ thấy khi nhìn từ trên cao
  const ngoai = new THREE.Mesh(new THREE.PlaneGeometry(6e6, 6e6).rotateX(-Math.PI / 2).translate(0, -60, 0), vl(new THREE.MeshBasicMaterial(), .75)); ngoai.material.userData.mau = new THREE.Color('#4a563d'); ngoai.visible = false; ngoai.renderOrder = -1; nhom.add(ngoai);

  // tên phố đang đứng
  const DP = J.duong.map(([t, r, p]) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return { t, r, p, x0, y0, x1, y1 }; });
  function tenPho(x, y) {
    let hay = 420, kq = '';
    for (const q of DP) { if (x < q.x0 - 700 || x > q.x1 + 700 || y < q.y0 - 700 || y > q.y1 + 700) continue;
      for (let i = 0; i + 3 < q.p.length; i += 2) { const ax = q.p[i], ay = q.p[i + 1], dx = q.p[i + 2] - ax, dy = q.p[i + 3] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(ax + t * dx - x, ay + t * dy - y) - q.r; if (d < hay) { hay = d; kq = J.ten[q.t]; } } }
    return kq;
  }
  // k = 0 trong map trường (tầm nhìn như cũ), → 1 khi ra xa hơn 60 m : nhìn xa gấp ba, vì thành phố chỉ là khối đơn giản
  const bang = document.getElementById('tenPho'); let luc = 0, cuTen = '';
  // tên từng nhà để đọc khi nhìn từ trên cao : số nhà thật (đã đếm trên Street View) hoặc mã tạm N…
  const toAnh = o.map(e => e.m).filter(m => m.userData.gan);   // tờ mặt tiền tải nét khi lại gần
  const SO = DO.da.filter(e => e.mt || e.ma).map(e => ({ s: e.so || e.ma, that: !!e.mt, x: e.p.reduce((s, q) => s + q[0], 0) / e.p.length, y: e.p.reduce((s, q) => s + q[1], 0) / e.p.length, z: PHO + e.h }));
  dungMaNha({ nha: DO.da, nhom, vl, HE, maxAniso });
  const DAT_PHANG = new Set([mDat, mXom, mDuong, mNuoc]), bong = taoBong({ renderer, nhom, sunDir, camPos, MOBILE, bo: m => m.userData.khongBong || DAT_PHANG.has(m.material) || m === ngoai || [].concat(m.material)[0].transparent || [].concat(m.material)[0].userData.phang });
  Object.assign(TPh, { k: 0, kn: 0, nhom, bong, tenPho, J, V, COT, o, SO, NHA: DO.da,
    khung(cao) { this.khung0(cao); TPh.loi?.khung(cao); }, khung0(cao) {    // cao : đang nhìn từ trên cao, vẽ hết cả thành phố
      ngoai.visible = !!cao; if (xeDung) { xeDung.visible = !cao; if (!cao) xeDung.capNhat(camPos); } if (vetDat) { if (cao) vetDat.visible = false; else { vetDat.visible = true; vetDat.capNhat(camPos); } } if (gocCay) { gocCay.visible = !cao; if (!cao) gocCay.capNhat(camPos); } if (cao) { TPh.k = TPh.kn = 1; const g = PERF.cotXa !== false; for (const c of o) if (!c.rieng) c.m.visible = !c.lod || (c.lod === 2) === (c.lt === 'nha' || g); return; }
      theoGan(toAnh, camPos); taiGan(camPos);
      const x = camPos.x, y = -camPos.z, d = cachTruong(DOI, x, y);
      const t = Math.min(1, d / 2400); TPh.k = t * t * (3 - 2 * t); { const h = Math.max(0, Math.min(1, (x - 1300) / 800)) * (d ? 1 : +(y > -5300 && y < 7600)); TPh.kn = Math.max(TPh.k, .6 * h * h * (3 - 2 * h)); } bong.khung(PERF.bong, d < 6e4);   // kn : tầm nhìn ; đứng bờ hồ trước cổng trường cũng nhìn được sang bờ bên kia
      const xa = Math.min(12000, PERF.xa) * (1 + 2 * TPh.kn);
      const N1 = TPh.nha1, b1 = PERF.nha1 !== false; if (N1 && N1.bat !== b1) { N1.bat = b1; for (const m of N1.ds) { if (b1) m.material = m.userData.vl2 || m.material; else { m.userData.vl2 = m.material; m.material = N1.vN; } } }   // nhà : mặt hộp kín vẽ một mặt (nha.js luoiNha)
      const gian = PERF.cotXa !== false, T = Math.max(30, +PERF.lod || 50) * 39.37; const TN = Math.max(30, +PERF.nhaXa || 120) * 39.37;   // nhà : bản đầy đủ trong vòng « Nhà vẽ đầy đủ trong vòng », xa hơn là khối (khoiXa)   // không đổi sang bản giản lược trong vòng 30 m   // cột điện : bản đầy đủ trong vòng « Vẽ mô hình đầy đủ », ngoài đó bản giản lược (cot.js)
      if (!TPh.ck) TPh.ck = taoCheKhuat({ renderer, scene, o, MET: 39.37 }); if (TPh.ck.o !== o) { TPh.ck.datO(o); TPh.ck.o = o; }   // phép đo do game.js tạo và gọi mỗi khung (cả khi chưa có thành phố)
      for (const c of o) { if (c.m.userData.oCay && !c.m.userData.an) { TPh.ck.them(c.m.userData.oCay); c.m.userData.an = TPh.ck.an; }   // cây phố : bỏ vẽ ô cây bị che (cay_ve.js)
        if (c.rieng) continue; const d = c.c.distanceTo(camPos) - c.r; let v = d < Math.min(xa, c.xa || xa); if (!PERF.cay && CAY_TP.test(c.m.name)) v = false; else if (c.lt === 'nha') v &&= (c.lod === 1) === (d < TN); else if (c.lod) v &&= gian ? (c.lod === 1) === (d < T) : c.lod === 1; c.xaOk = v; c.m.visible = v && !TPh.ck.an(c); }
      const gio = performance.now();
      if (bang && gio - luc > 400) { luc = gio; const s = d > 0 || x < -3072 ? tenPho(x, y) : ''; if (s !== cuTen) { cuTen = s; bang.textContent = s; bang.hidden = !s; } }
    } });
  return TPh;
}
