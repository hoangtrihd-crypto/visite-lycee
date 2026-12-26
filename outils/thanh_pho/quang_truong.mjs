// Nhà quanh quảng trường Độc Lập (26/12/2026). node quang_truong.mjs <v37> : ghi nha/quang_truong.json, thêm khối vào tp/khoi_do.json (sau tran_hung_dao.mjs, trước nan_pho.py).
// Toạ độ là điểm ảnh vệ tinh như trong doc_lap.py (0,349 m). Nhà cao bị ảnh vệ tinh kéo nghiêng về đông khoảng 1,28 điểm mỗi mét cao : chân nhà ở đây đã trừ phần nghiêng.
// Bưu điện, Agribank, VietinBank : đáy nhà sai 2 - 3 m, chiều cao đếm theo tầng.
// Mặt tiền : ảnh ChatGPT 26/12/2026, đã so với ảnh khảo sát (cg_nha.py, anh_doc_lap.py).
import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, dung } = await dayPho(V);
const K = 4353300, KX = K * Math.cos(20.9418 * Math.PI / 180), TH = 2.43 * Math.PI / 180, S = 3.3525e-6, R0 = Math.log(Math.tan(Math.PI / 4 + 20.94005 * Math.PI / 360));
const px = ([x, y]) => { const lo = 106.33085 + (x - 640) * S, la = (2 * Math.atan(Math.exp(R0 - (y - 400) * S * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI, e = (lo - 106.3366481) * KX, n = (la - 20.941861) * K; return [1364 + e * Math.cos(TH) + n * Math.sin(TH), 1836 - e * Math.sin(TH) + n * Math.cos(TH)]; };
const cong = (f, s) => ({ cong: { f: f.map(px), s: s.map(px) } });
// mép mặt tiền dãy nam, từ tây sang đông : mỗi điểm là một vách (đơn vị map). Đo lại 26/12/2026 : giao tia nhìn từ bốn điểm chụp chính thức 6/2025, khớp mái nhà trên vệ tinh trong 1 m ; bản cũ lệch tới 11 m về tây
const TRUC = [[-23204.1, -6731.3], [-22939.9, -6653.6], [-22689.6, -6644.5], [-22488.1, -6652.0], [-22331.8, -6665.7], [-22161.1, -6730.6], [-21869.6, -6869.8], [-21720.7, -6940.8], [-21524.9, -7034.3]], D = [0]; TRUC.slice(1).forEach((p, i) => D.push(D[i] + Math.hypot(p[0] - TRUC[i][0], p[1] - TRUC[i][1])));
const g = (k, q) => mau('cg_' + k, 1, q), NAM = [   // [mã, sâu, thông số]
  ['DL_NG5', 14, g('TNG5', { them: [{ k: 'bondoc', m: '#3c6650', ra: .45, z: 1.7, sau: 8 }], goc: { v: 'trai', n: 3, k: 'cuaso', m: '#3a2a22' } })], ['DL_TAXI', 13, g('TTAXI')], ['DL_T5', 13, g('TT5')], ['DL_MIA', 13, g('TMIA')], ['DL_TKL', 13, g('TTKL')],
  ['DL_DO', 13, g('TDO')],   // biển đỏ và bảng trắng là một nhà (ảnh dl_11, 6/2025)
  ['DL_GL', 13, g('TGL')], ['DL_ML', 13, g('TML')],
];
const LON = [
  // VietinBank : mặt cong nhìn ra quảng trường, cánh dọc Hồng Quang ; Bưu điện tỉnh : khối đế ốp đá, tháp hai hông bo cong ; Agribank : tháp sọc kính, cánh thấp phía nam, tường màn hình phía bắc ; dãy cửa hàng cũ góc Hồng Quang
  ['DL_VTB', { ...g('TDLVTB'), ...cong([[492, 262], [504, 270], [520, 274], [536, 273], [550, 267], [561, 257]], [[506, 238], [552, 238]]) }],
  ['DL_VTB_BEN', { ...g('TDLVTBB'), ...cong([[561, 257], [566, 247], [570, 203]], [[545, 247], [545, 203]]) }],
  ['DL_BD_DE', { ...g('TDLBDD'), ...cong([[522, 478], [537, 469], [545, 454], [547.5, 432], [544.5, 411], [537, 394], [523, 385]], [[480, 478], [480, 385]]) }],
  ['DL_BD', { ...g('TDLBD'), ...cong([[499, 463], [506, 452], [508.5, 426], [506, 400], [499, 388]], [[462, 460], [462, 391]]) }],
  ['DL_AGR', { ...g('TDLAGR'), ...cong([[786, 324], [785, 356], [786, 388]], [[846, 324], [846, 388]]) }],
  ['DL_AGR_DE', { ...g('TDLAGRD'), ...cong([[782, 384], [782, 420], [784, 441], [796, 452]], [[832, 384], [832, 452]]) }],
  ['DL_LED', { ...g('TDLLED'), ...cong([[748.5, 303], [752, 322], [755.5, 339]], [[753, 302], [760, 338]]) }],
  ['DL_CH_T', { ...g('TDLCHT'), ...cong([[653, 190], [654, 218], [657, 244]], [[690, 190], [692, 262]]) }],
  ['DL_CH', { ...g('TDLCH'), ...cong([[657, 244], [672, 259], [688, 272], [712, 271.5], [744, 267]], [[690, 215], [744, 225]]) }],
];
// lưng nhà : vách chung theo đường phân giác, các nhà không đè nhau ở chỗ dãy uốn cong
const LUNG = i => { const a = TRUC[Math.max(0, i - 1)], b = TRUC[Math.min(TRUC.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 13 * 39.37 / l; return [TRUC[i][0] + (b[1] - a[1]) * k, TRUC[i][1] - (b[0] - a[0]) * k]; };
const NHA = [...NAM.map(([ma, sau, N], i) => ['N', ma, D[i], D[i + 1], sau, { ...N, cong: { f: [TRUC[i + 1], TRUC[i]], s: [LUNG(i + 1), LUNG(i)] } }]), ...LON.map(([ma, N], i) => [i % 2 ? 'B' : 'N', ma, 0, 100, 10, N])];
dung({ ten: 'Quảng trường Độc Lập', tep: 'quang_truong', dau: 'DL_', TRUC, CACH: 0, NHA, VIA: {} });
