// Nhà quanh quảng trường Độc Lập (26/12/2026). node quang_truong.mjs <v37> : ghi nha/quang_truong.json, thêm khối vào tp/khoi_do.json (sau tran_hung_dao.mjs, trước nan_pho.py).
// Toạ độ là điểm ảnh vệ tinh như trong doc_lap.py (0,349 m). Nhà cao bị ảnh vệ tinh kéo nghiêng về đông khoảng 1,28 điểm mỗi mét cao : chân nhà ở đây đã trừ phần nghiêng.
// Mặt tiền : ảnh ChatGPT 26/12/2026, đã so với ảnh khảo sát (cg_nha.py, anh_doc_lap.py).
import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, dung } = await dayPho(V);
const K = 4353300, KX = K * Math.cos(20.9418 * Math.PI / 180), TH = 2.43 * Math.PI / 180, S = 3.3525e-6, R0 = Math.log(Math.tan(Math.PI / 4 + 20.94005 * Math.PI / 360));
const px = ([x, y]) => { const lo = 106.33085 + (x - 640) * S, la = (2 * Math.atan(Math.exp(R0 - (y - 400) * S * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI, e = (lo - 106.3366481) * KX, n = (la - 20.941861) * K; return [1364 + e * Math.cos(TH) + n * Math.sin(TH), 1836 - e * Math.sin(TH) + n * Math.cos(TH)]; };
const cong = (f, s) => ({ cong: { f: f.map(px), s: s.map(px) } });
// mép mặt tiền dãy nam, từ tây sang đông : mỗi điểm là một vách (đơn vị map). Đo lại 26/12/2026 : giao tia nhìn từ bốn điểm chụp chính thức 6/2025, khớp mái nhà trên vệ tinh trong 1 m ; bản cũ lệch tới 11 m về tây
const TRUC = [[-23224.5, -6599.5], [-22930.2, -6609.2], [-22689.6, -6644.5], [-22488.1, -6652.0], [-22331.8, -6665.7], [-22161.1, -6730.6], [-21869.6, -6869.8], [-21720.7, -6940.8], [-21524.9, -7034.3]], D = [0]; TRUC.slice(1).forEach((p, i) => D.push(D[i] + Math.hypot(p[0] - TRUC[i][0], p[1] - TRUC[i][1])));
const g = (k, q) => mau('cg_' + k, 1, q), NAM = [   // [mã, sâu, thông số]
  ['DL_NG5', 14, g('TNG5', { hong: '#c4b9a4', lieuHong: 'v_min', them: [{ k: 'bondoc', m: '#3c6650', ra: .45, z: 1.7, sau: 8 }], goc: { v: 'trai', n: 3, k: 'cuaso', m: '#3a2a22' } })], ['DL_TAXI', 13, g('TTAXI')], ['DL_T5', 13, g('TT5')], ['DL_MIA', 13, g('TMIA')], ['DL_TKL', 13, g('TTKL')],
  ['DL_DO', 13, g('TDO')],   // biển đỏ và bảng trắng là một nhà (ảnh dl_11, 6/2025)
  ['DL_GL', 13, g('TGL')], ['DL_ML', 13, g('TML')],
];
const LON = [
  // VietinBank, Bưu điện, Agribank, tường màn hình, dãy cửa hàng cũ góc Hồng Quang : dựng khối riêng ở v37/cong_trinh/doc_lap.js (28/12/2026)
];
// lưng nhà : vách chung theo đường phân giác, các nhà không đè nhau ở chỗ dãy uốn cong
const LUNG = i => { if (!i) return px([593.6, 541]);   // nhà vàng cam : tường tây chỉ sâu tới lưng nhà số 64 Hồ Chí Minh
  const a = TRUC[Math.max(0, i - 1)], b = TRUC[Math.min(TRUC.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = 13 * 39.37 / l; return [TRUC[i][0] + (b[1] - a[1]) * k, TRUC[i][1] - (b[0] - a[0]) * k]; };
const NHA = [...NAM.map(([ma, sau, N], i) => ['N', ma, D[i], D[i + 1], sau, { ...N, cong: { f: [TRUC[i + 1], TRUC[i]], s: [LUNG(i + 1), LUNG(i)] } }]), ...LON.map(([ma, N], i) => [i % 2 ? 'B' : 'N', ma, 0, 100, 10, N])];
dung({ ten: 'Quảng trường Độc Lập', tep: 'quang_truong', dau: 'DL_', TRUC, CACH: 0, NHA, VIA: {} });
