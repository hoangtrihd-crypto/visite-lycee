// Nhà quanh quảng trường Độc Lập (26/12/2026). node quang_truong.mjs <v37> : ghi nha/quang_truong.json, thêm khối vào tp/khoi_do.json (sau tran_hung_dao.mjs, trước nan_pho.py).
// Toạ độ là điểm ảnh vệ tinh như trong doc_lap.py (0,349 m). Nhà cao bị ảnh vệ tinh kéo nghiêng về đông khoảng 1,28 điểm mỗi mét cao : chân nhà ở đây đã trừ phần nghiêng.
// Dãy nam : bề ngang tính từ góc nhìn ở điểm chụp BanGDB0XNNkc9ijAvnNwDw (6/2025), sai khoảng 1 m. Bưu điện, Agribank, VietinBank : đáy nhà sai 2 - 3 m, chiều cao đếm theo tầng.
// Mặt tiền tạm dựng bằng thông số ; ảnh ChatGPT (DL_VTB, DL_BD, DL_AGR, DL_CH, NG5, T5, MIA, TKL, DO, GL, ML) về thì thay bằng mau('cg_…').
import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { bc, tuong, kinh, cuon, cuaK, mo, bien, ton, son, lap, deu, dung } = await dayPho(V);
const K = 4353300, KX = K * Math.cos(20.9418 * Math.PI / 180), TH = 2.43 * Math.PI / 180, S = 3.3525e-6, R0 = Math.log(Math.tan(Math.PI / 4 + 20.94005 * Math.PI / 360));
const px = ([x, y]) => { const lo = 106.33085 + (x - 640) * S, la = (2 * Math.atan(Math.exp(R0 - (y - 400) * S * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI, e = (lo - 106.3366481) * KX, n = (la - 20.941861) * K; return [1364 + e * Math.cos(TH) + n * Math.sin(TH), 1836 - e * Math.sin(TH) + n * Math.cos(TH)]; };
const cong = (f, s) => ({ cong: { f: f.map(px), s: s.map(px) } }), bang = { k: 'bang' };
// mép mặt tiền dãy nam, từ tây sang đông : mỗi điểm là một vách
const VACH = [[595.3, 526], [614.4, 519.5], [627, 517.2], [637.6, 515.8], [646.7, 515.2], [655.5, 515.5], [662.3, 518.2], [668.9, 521.1], [679, 525.4], [689.4, 529.9]], TRUC = VACH.map(px), D = [0]; TRUC.slice(1).forEach((p, i) => D.push(D[i] + Math.hypot(p[0] - TRUC[i][0], p[1] - TRUC[i][1])));
const NAM = [
  ['DL_NG5', 14, { t: 5, cao: [3.8, 3.2, 3.2, 3.2, 3], mau: '#e0a040', cu: .35, t1: { cua: cuaK('#c8ccce'), bien: bien('KÍNH MẮT', '#f4f4f0', '#1c3f9e', { cao: 1.1, hinh: 'kinh' }) }, l: lap(4, () => bc('tien', '#e0a85a', 'kinh', '#3a2a22', { ra: .8, vien: son('#c88a3a') })), mai: { k: 'san', lc: 'tien', ton: '#2f5a50' }, goc: { v: 'trai', n: 3, k: 'cuaso', m: '#3a2a22', vong: 1, dai: 8 } }],
  ['DL_TAXI', 13, { t: 2, cao: [3.6, 3.2], mau: '#e8eae8', cu: .3, t1: { cua: cuon('#3f8a6a'), bien: bien('SIM THẺ', '#17864f', '#ffffff', { cao: .9 }) }, l: [bc('inox', '#e4e6e6', 'go_kinh', '#8a8f90', { bien: bien('TAXI 24H', '#1c5fc0', '#ffffff', { cao: 2, led: 'TAXI' }) })], mai: bang }],
  ['DL_T5', 13, { t: 6, cao: [3.8, 3.3, 3.3, 3.3, 3.3, 3], mau: '#c4c4be', cu: .3, t1: { cua: cuaK(), bien: bien('VIỄN THÔNG', '#c8202c', '#ffffff', { cao: 1.4 }) }, l: lap(5, i => i === 4 ? kinh('#2f3234', '#4a5054') : kinh('#c4c4be', '#5a6468')), mai: bang }],
  ['DL_MIA', 13, { t: 6, cao: [4, 3.4, 3.4, 3.4, 3.4, 3.2], mau: '#8a2f55', cu: .1, t1: { op: ['alu', '#8a2f55'], cua: cuaK('#8a2f55'), bien: bien('TÚI XÁCH', '#8a2f55', '#ffffff', { cao: 1.1, font: 'manh' }) }, l: lap(5, i => kinh('#8a2f55', i % 2 ? '#c8d89a' : '#3a4248', i === 4 ? { bien: bien('THỜI TRANG', '#8a2f55', '#ffffff', { cao: 1.4 }) } : {})), mai: bang }],
  ['DL_TKL', 13, { t: 7, cao: [4, 3.2, 3.2, 3.2, 3.2, 3.2, 3], mau: '#d4cfc4', cu: .2, t1: { op: ['alu', '#e8e2d2'], cua: cuaK(), bien: bien('HÀNG NHẬT', '#efe8d8', '#3a3a3c', { cao: 1.1, font: 'manh' }) }, l: lap(6, () => kinh('#d4cfc4', '#5a7078')), mai: bang }],
  ['DL_DO', 13, { t: 3, mau: '#e4e6e4', cu: .35, t1: { cua: mo, bien: bien('ĐỒNG HỒ', '#e8ecee', '#2a68c0', { cao: 1.6 }) }, l: lap(2, () => tuong('khong', '#e4e6e4')), mai: bang }],
  ['DL_LUX', 12, { t: 2, mau: '#a89a88', cu: .7, t1: { op: ['alu', '#8a1f24'], cua: mo, bien: bien('LUX', '#a8242a', '#ffffff', { cao: 1.4 }) }, l: [bc('sat', '#6f7478', 'go', '#6b3a24')], mai: ton('#8a9498', .5) }],
  ['DL_GL', 13, { t: 2, mau: '#b08a72', cu: .4, t1: { op: ['alu', '#2a2f8a'], cua: cuaK(), bien: bien('GALLE', '#2a2f8a', '#f0d890', { cao: 1.5, font: 'co_chan' }) }, l: [tuong('khong', '#b08a72')], mai: { k: 'ngoi', huong: 'doc', m: '#8a8478' } }],
  ['DL_ML', 13, { t: 2, mau: '#a8482c', cu: .2, t1: { op: ['alu', '#c8401e'], cua: cuaK('#7a1d12'), bien: bien('MELYA', '#c8401e', '#f0c890', { cao: 1.6, font: 'manh' }) }, l: [tuong('khong', '#b0482c')], mai: bang }],
];
const kem = '#e6dcc6', xam = '#c9c8c4', cat = '#d8b884', LON = [
  // VietinBank : mặt cong nhìn ra quảng trường, cánh dọc Hồng Quang
  ['DL_VTB', { t: 4, cao: [5, 4, 4, 4], mau: kem, cu: .15, t1: { op: ['da', '#a8604a'], cua: cuaK('#4a4e52'), bien: bien('NGÂN HÀNG', kem, '#1c4f9e', { cao: 1.2 }), bac: 5 }, l: [kinh(kem, '#3f4a50'), kinh(kem, '#3f4a50'), tuong('khong', kem)], mai: bang, phan: deu(7), ...cong([[492, 262], [504, 270], [520, 274], [536, 273], [550, 267], [561, 257]], [[506, 238], [552, 238]]) }],
  ['DL_VTB_BEN', { t: 4, cao: [4, 3.8, 3.8, 3.6], mau: kem, cu: .15, t1: { op: ['da', '#a8604a'], cua: cuon('#8a9498') }, l: lap(3, () => tuong('kinh', '#4a5a62')), mai: bang, phan: deu(5), ...cong([[561, 257], [566, 247], [570, 203]], [[545, 247], [545, 203]]) }],
  // Bưu điện tỉnh : khối đế ốp đá, tháp hai hông bo cong
  ['DL_BD_DE', { t: 2, cao: [4.6, 4], mau: '#b98a74', cu: .2, t1: { op: ['da', '#a8705c'], cua: cuaK('#3a3e42'), bien: bien('BƯU ĐIỆN TỈNH', '#1c5fae', '#ffffff', { cao: 1.4 }), bac: 6 }, l: [tuong('kinh', '#4a5a62')], mai: bang, phan: deu(7), ...cong([[522, 478], [537, 469], [545, 454], [547.5, 432], [544.5, 411], [537, 394], [523, 385]], [[480, 478], [480, 385]]) }],
  ['DL_BD', { t: 10, cao: [4.6, 4, ...Array(8).fill(3.4)], mau: xam, cu: .15, t1: { cua: cuaK() }, l: lap(9, i => i === 8 ? tuong('khong', xam) : kinh('#8a9296', '#4a565c')), mai: bang, phan: deu(5), ...cong([[499, 463], [506, 452], [508.5, 426], [506, 400], [499, 388]], [[462, 460], [462, 391]]) }],
  // Agribank : tháp sọc kính xanh, khối đế đá vàng cát, tường màn hình phía bắc
  ['DL_AGR', { t: 12, cao: [5, 4, ...Array(10).fill(3.4)], mau: '#e4d4b4', cu: .08, t1: { op: ['da', cat], cua: cuaK('#5a4a3a') }, l: lap(11, () => kinh('#e4d4b4', '#4fa09a')), mai: bang, phan: deu(7), ...cong([[786, 324], [785, 356], [786, 388]], [[846, 324], [846, 388]]) }],
  ['DL_AGR_DE', { t: 2, cao: [5.2, 4.6], mau: cat, cu: .08, t1: { op: ['da', '#c8a468'], cua: cuaK('#5a4a3a'), bien: bien('NGÂN HÀNG', cat, '#7a1f2a', { cao: 1.3 }), bac: 4 }, l: [kinh(cat, '#4fa09a')], mai: bang, phan: deu(5), ...cong([[782, 384], [782, 420], [784, 441], [796, 452]], [[832, 384], [832, 452]]) }],
  ['DL_LED', { t: 1, cao: [9.5], mau: '#c4c8ca', cu: .1, t1: { cua: { k: 'khong' }, op: ['alu', '#3a3e40'], bac: 0 }, l: [], mai: bang, ...cong([[748.5, 303], [752, 322], [755.5, 339]], [[753, 302], [760, 338]]) }],
  // dãy cửa hàng cũ góc Hồng Quang
  ['DL_CH_T', { t: 2, cao: [4, 3.8], mau: '#cfc8b8', cu: .85, t1: { cua: cuon('#a4a08a'), mai: { k: 'phang', m: '#b8b2a4', ra: 1.6 } }, l: [bc('be_tong_lo', '#d8d4c8', 'cuaso', '#6f7478', { ra: 1 })], mai: bang, phan: deu(6), ...cong([[653, 190], [654, 218], [657, 244]], [[690, 190], [692, 262]]) }],
  ['DL_CH', { t: 2, cao: [4, 3.8], mau: '#cfc8b8', cu: .85, t1: { cua: cuon('#a4a08a'), mai: { k: 'phang', m: '#b8b2a4', ra: 1.6 }, bien: bien('CỬA HÀNG', '#17864f', '#ffffff', { cao: 1.2 }) }, l: [bc('be_tong_lo', '#d8d4c8', 'cuaso', '#6f7478', { ra: 1 })], mai: bang, phan: deu(9), ...cong([[657, 244], [672, 259], [688, 272], [712, 271.5], [744, 267]], [[690, 215], [744, 225]]) }],
];
const NHA = [...NAM.map(([ma, sau, N], i) => ['N', ma, D[i], D[i + 1], sau, N]), ...LON.map(([ma, N], i) => [i % 2 ? 'B' : 'N', ma, 0, 100, 10, N])];
dung({ ten: 'Quảng trường Độc Lập', tep: 'quang_truong', dau: 'DL_', TRUC, CACH: 0, NHA, VIA: {} });
