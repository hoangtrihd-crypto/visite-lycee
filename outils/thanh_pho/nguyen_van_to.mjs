// Phố Nguyễn Văn Tố, phố Canh Nông (Quang Trung → ngõ cạnh trường) và bốn góc Quang Trung (26/12/2026, thay hẳn dãy nhà v6). node nguyen_van_to.mjs <v37> : ghi nha/nguyen_van_to.json, nha/canh_nong.json, nha/quang_trung_bac.json, thêm khối vào tp/khoi_do.json (sau quang_trung.mjs, trước nan_pho.py).
// Đo : 32 điểm chụp Street View chính thức (6/2025 ; đông Hai Bà Trưng 2019), dãy ảnh dài hai bên, vách chung khớp với mái nhà vệ tinh dưới 0,5 m. d = đơn vị map dọc tim đường kể từ x = -17385, khoảng cách tim đường → mặt nhà ở nvt_cn.json.
// Mã nhà lấy theo số nhà khi đọc được, còn lại là mã tạm (A, B…). Tên cửa hàng chung chung, không ghi số điện thoại, tên riêng. Trường Ngô Gia Tự, mầm non, chùa, các trụ sở : v37/cong_trinh/nguyen_van_to.js.
// Vách khuất, sai tới 0,5 m : NT25, NT33, NT20A, NT20D, CN13, CS08A, CS42, NT06. Nhà QB_ (hai bên Quang Trung, phía bắc) : bề ngang và kiểu ĐOÁN, trừ ngân hàng ở góc nam.
import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho, matCat } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, dung } = await dayPho(V);
const cg = (n, q = {}) => { const { t1, ...N } = mau('cg_' + n, 1), { t1: t, ...k } = q; if (k.mai && N.mai?.anh) k.mai = { ...k.mai, anh: N.mai.anh }; return { ...N, ...k, t1: { ...t1, ...t } }; };   // nhà có ảnh ChatGPT (cg_nha.py) : N… Nguyễn Văn Tố, K… Canh Nông
const NC = JSON.parse(readFileSync(new URL('./nvt_cn.json', import.meta.url), 'utf8')), M = 39.37;
const TRUC = [[-17385, 3146], [-16545, 2996], [-15341, 2910], [-12927, 2738], [-11003, 2608], [-9440, 2501], [-9003, 2470], [-8584, 2440], [-7381, 2300], [-6387, 2250], [-5607, 2207], [-5200, 2180], [-4700, 2112], [-4100, 2013], [-3600, 1927], [-3072, 1836], [-2600, 1836]];   // NVT, CNT, CND trong nan_pho.py
const noi = (T, d) => { if (d <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (d <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (d - a[0]) / (b[0] - a[0]); } return T.at(-1)[1]; };
const CACH = (d, ben) => noi(NC.nha[ben === 'W' ? 'bac' : 'nam'], Math.max(d, 1000)) * M;   // tây Bắc Sơn : NVT chỉ còn là ngõ, bề rộng riêng trong nvt_cn.json
const bang = { k: 'bang' }, trong = { k: 'tuong' }, sm = (lc, lm) => ({ k: 'san_mai', lc, lm });
const cs = (n, m, q = {}) => tuong('cuaso', m, { cuaso: { n, m }, ...q }), tien = (m, k = 'go_kinh', c = '#6b3a24', q = {}) => bc('tien', m, k, c, q), sat = (m, k = 'go_kinh', c = '#6b3a24', q = {}) => bc('sat', m, k, c, q), inox = (m = '#d8dcde', k = 'go_kinh', c = '#6b3a24', q = {}) => bc('inox', m, k, c, q);
const go = (m = '#6b3a24') => ({ k: 'go', m }), goK = (m = '#6b3a24', n = 2) => ({ k: 'go_kinh', m, n }), satC = (m = '#6f7a78', q = {}) => ({ k: 'sat', m, ...q });

// ---- Nguyễn Văn Tố, bắc (trái), tây → đông
const BAC = [
  ['NT01', 889, 1077, 13, cg('N01', { goc: { v: 'trai', n: 3, k: 'cuaso', m: '#5a4a40' }, t1: { mai: { ...bat('#a8242c', null, 1.3), z: 2.75 }, hang: 'ban' } })],
  ['NT03', 1077, 1221, 12, cg('N03')],
  ['NT05', 1221, 1357, 13, cg('N05')],
  ['NT05B', 1357, 1474, 12, cg('N05B')],
  ['NT07', 1474, 1571, 12, cg('N07')],
  ['NT09', 1652, 1847, 13, cg('N09')],
  ['NT11', 1847, 2035, 14, cg('N11', { san: { lui: 3.4, k: 'sat', m: '#2a2c2e', r: 1.5, v: 'phai', rao: 'sat', mt: '#b8583e', op: 'gach', mai: { k: 'ngoi', m: '#b8583e' } } })],
  ['NT13', 2035, 2209, 13, cg('N13', { t1: { mai: { ...bat('#4c5a50', null, 1.1), z: 3.3 } } })],
  ['NT15', 2209, 2320, 12, cg('N15')],
  ['NT17', 2320, 2438, 12, cg('N17', { t1: { mai: { ...bat('#d8d8d0', '#a8b0a8', 1.5), z: 3.2 }, hang: 'rau' } })],
  ['NT19', 2438, 2624, 14, cg('N19', { san: { lui: 4.5, k: 'sat', m: '#9a9ea0', r: 2.6, rao: 'sat', mt: '#c8c4b8', cao: 2.6 } })],
  ['NT21', 2624, 2767, 13, cg('N21')],
  ['NT23', 2767, 2912, 13, cg('N23', { t1: { mai: { ...bat('#c8ccc8', '#a4aaa8', 1.3), z: 2.95 } } })],
  ['NT7A', 3076, 3455, 7, cg('N7A', { t1: { mai: { ...bat('#2a62b0', '#e4e8f0', 1.6), z: 2.75 }, hang: 'vai', cay: ['chau'] } })],
  ['NT13A', 5213, 5380, 8, cg('N13A', { t1: { mai: { ...ton('#c8ccc8', .9), z: 2.65 } } })],
  ['NT13B', 5380, 5511, 13, cg('N13B', { t1: { mai: { ...{ k: 'cang', m: '#2aa8b0', ra: 1 }, z: 2.9 } } })],
  ['NT13C', 5511, 5638, 13, cg('N13C')],
  ['NT25', 6604, 6761, 13, cg('N25', { t1: { mai: { ...bat('#8aa4c0', '#e4e8ea', 1.1), z: 3.45 } } })],
  ['NT27', 6761, 6928, 13, cg('N27', { t1: { mai: { ...bat('#d8a83a', null, 1.5), z: 3.4 } } })],
  ['NT29', 6928, 7091, 13, cg('N29', { t1: { mai: { ...bat('#2a68c0', null, 1.5), z: 3.3 } } })],
  ['NT31', 7091, 7274, 12, cg('N31', { t1: { mai: { ...bat('#dfe4e6', '#8ab0c8', 1.5), z: 2.95 }, hang: 'ban' } })],
  ['NT33', 7274, 7451, 13, cg('N33')],
  ['NT35', 7451, 7601, 13, cg('N35')],
  ['NT37', 7601, 7978, 13, cg('N37', { t1: { mai: { ...bat('#2a62b0', '#7a9ab0', 1.4), z: 3.1 } } })],
  ['NT39', 7978, 8182, 6, cg('N39', { goc: { v: 'phai', n: 3, k: 'kinh', m: '#8a9498' }, theo: { f: [[7978, 236], [8160, 236]], s: [[7978, 455], [8205, 455]] } })]
];
// ---- Nguyễn Văn Tố, nam (phải)
const NAM = [
  ['NT50', 1250, 1604, 3.4, cg('N50')],
  ['NT52', 1604, 1737, 12, cg('N52')],
  ['NT00', 3038, 3193, 12, cg('N00', { t1: { mai: { ...bat('#e4e6e8', null, 0.9), z: 3.35 } } })],
  ['NT02', 3193, 3357, 13, cg('N02', { t1: { mai: { ...bat('#c8ccd8', '#eceef0', 1.3), z: 3.4 }, hang: 'tap_hoa' } })],
  ['NT04', 3413, 3499, 10, cg('N04')],
  ['NT06', 3499, 3648, 12, cg('N06')],
  ['NT08', 3648, 3864, 13, cg('N08', { t1: { mai: { ...bat('#8a8c8c', '#dcdcd8', 1.3), z: 3.5 } } })],
  ['NT10', 3864, 3994, 12, cg('N10', { t1: { mai: { ...bat('#8a8c8c', '#e4e4e0', 1.3), z: 3.3 } } })],
  ['NT12', 3994, 4184, 12, cg('N12', { t1: { mai: { ...bat('#8a8c8c', '#eceae6', 1.5), z: 2.9 }, hang: 'tap_hoa' } })],
  ['NT14', 4184, 4308, 12, cg('N14')],
  ['NT14B', 4308, 4545, 9, cg('N14B', { t1: { mai: { ...bat('#d8c8a8', '#2a62b0', 1.8), z: 3.3 } } })],
  ['NT16', 4545, 4721, 12, cg('N16', { t1: { mai: { ...bat('#3a7ab8', '#e4e8ea', 1.1), z: 3.1 } } })],
  ['NT16A', 5230, 5427, 13, cg('N16A')],
  ['NT16B', 5427, 5658, 11, { t: 1, cao: [3.3], mau: '#d8bc80', cu: .75, t1: { cua: go('#6a4a34'), mai: { ...bat('#1f8a58', null, 1.7) }, bien: bien('BÁNH MỲ - XÔI', '#c0282c', '#ffffff', { cao: .4 }) }, l: [], mai: { k: 'ton', m: '#a83a34', ra: .5 } }],
  ['NT16C', 5658, 5764, 12, { t: 1, cao: [3.8], mau: '#d8d8c8', cu: .3, t1: { cua: mo, bien: bien('HOA TƯƠI', '#1f9a5a', '#f05a3a', { cao: 1.7, phu: 'QUÀ TẶNG - ĐIỆN HOA' }), hang: 'hoa' }, l: [], mai: ton('#5a9a7a', .5) }],
  ['NT18', 5764, 5914, 13, { t: 4, cao: [3.7, 3.2, 3.2, 3], mau: '#dcc48c', cu: .3, t1: { op: ['da', '#c89a5a'], cua: keo('#6a4a3a'), mai: { ...bat('#4a4c5a', null, .8) } }, l: lap(3, () => tien('#e4c494', 'go', '#8a3a24', { vien: son('#c8804a'), rem: { k: 'vai', m: '#c8b8a0' } })), mai: bang }],
  ['NT18B', 5914, 6052, 10, { t: 1, cao: [3.5], mau: '#d8bc8c', cu: .55, t1: { cua: keo('#5a4e48') }, l: [], mai: { k: 'ton', m: '#b05a44', ra: .4 } }],
  ['NT20', 6223, 6619, 12, { t: 2, cao: [3.9, 3.6], mau: '#8ab4dc', cu: .35, t1: { op: son('#2a78c0'), cua: cuon('#c8c4b4'), mai: { ...bat('#8a9aa8', '#dfe4e6', 1.6) }, bien: bien('ĐẠI LÝ TẠP HÓA', '#2458a8', '#ffffff', { cao: .5 }), hang: 'tap_hoa' }, l: [kinh('#eceef0', '#7a8a90', { ra: .5, vien: son('#8ab4dc') })], mai: bang }],
  ['NT20A', 6619, 6805, 13, { t: 3, cao: [3.6, 3.3, 3.2], mau: '#b4b2aa', cu: .5, t1: { cua: cuon('#a8a49a') }, l: [cs(3, '#4a4a48'), kinh('#b4b2aa', '#26282a', { ra: .1 })], mai: bang }],
  ['NT20B', 6805, 7019, 12, { t: 1, cao: [4.2], mau: '#dcd8c4', cu: .5, t1: { cua: satC('#4a8a6c', { r: 1 }), bien: bien('NHÀ CỔ', '#8a6a3a', '#e8c86a', { cao: .5, font: 'viet_tay' }) }, l: [], mai: { k: 'ton', m: '#c8a84a', ra: .4 } }],
  ['NT20C', 7019, 7301, 13, { t: 4, cao: [3.7, 3.3, 3.2, 3], mau: '#7aaedc', cu: .3, t1: { cua: cuon('#8a8580'), mai: bat('#3a6ab0', '#dfe4ea', 1.2), bien: bien('SỮA CHỮA ĐIỆN LẠNH', '#4a90b8', '#ffffff', { cao: .8 }) }, l: [cs(2, '#eceef0'), bc('inox', '#d8dcde', 'cuaso', '#eceef0', { ra: .8, cay: ['chau', 'bui'] }), inox('#d8dcde', 'cuaso', '#eceef0', { ra: .8 })], mai: bang }],
  ['NT20D', 7301, 7450, 12, { t: 2, cao: [3.8, 3.6], mau: '#c8c4b8', cu: .5, t1: { cua: mo, mai: { ...bat('#2a5ca8', '#dfe4ea', 1.4) }, hang: 'ban' }, l: [tuong('cuaso', '#eceeec', { cuaso: { n: 2, k: 'cuaso', m: '#eceeec' } })], mai: { k: 'ton', m: '#a85a48', ra: .6 } }],
  ['NT20E', 7450, 7681, 13, { t: 3, cao: [3.8, 2.8, 3.6], mau: '#dcb46c', cu: .45, t1: { cua: mo, mai: { ...bat('#8ab0dc', '#eceef2', 1.8) }, bien: bien('ỐC ĐẬU - SỮA ĐẬU NÀNH', '#2458a8', '#ffffff', { cao: .7, phu: 'THẠCH ĐEN - TRÂN CHÂU' }), hang: 'ban' }, l: [cs(3, '#a89a80', { vien: son('#c89a54') }), bc('tien', '#d8d4c8', 'cuaso', '#e4e8e0', { ra: 1.2, cua: { k: 'cuaso', n: 3, m: '#e4e8e0' } })], mai: bang }],
  ['NT22', 7681, 8068, 10, { t: 4, cao: [3.8, 3.3, 3.3, 3.1], mau: '#b4ccac', cu: .4, t1: { op: son('#a4c09c'), cua: satC('#6a8a70'), mai: bat('#e08a5a', null, 1) }, l: [cs(2, '#c8a468'), cs(2, '#c8a468', { vien: son('#d0dcc8') }), bc('sat', '#a83a4a', 'cuaso', '#c8a468', { ra: .8 })], mai: bang, goc: { v: 'trai', n: 3, k: 'cuaso', m: '#c8a468' }, theo: { f: [[7681, 244], [8068, 244]], s: [[7681, 595], [8020, 510]] } }]
];
// ---- Canh Nông, bắc
const CNB = [
  ['CN01', 8775, 9196, 7, cg('K01', { goc: { v: 'trai', n: 3, k: 'cuaso', m: '#5a4a5a', vong: 1 }, theo: { f: [[8775, 146], [9196, 151]], s: [[8850, 420], [9196, 420]] } })],
  ['CN03', 9196, 9398, 10, cg('K03')],
  ['CN05', 9398, 9577, 12, cg('K05')],
  ['CN07', 9577, 9775, 12, cg('K07')],
  ['CN09', 9775, 9980, 14, cg('K09', { san: { lui: 5, k: 'sat', m: '#8a9aa0', r: 1.3, v: 'phai', rao: 'sat', mt: '#d8dcdc', cao: 1.7 } })],
  ['CN11', 10060, 10238, 12, cg('K11')],
  ['CN13', 10238, 10502, 13, cg('K13')],
  ['CN15', 10502, 10675, 13, cg('K15')],
  ['CN17', 10675, 10826, 12, cg('K17')],
  ['CN19', 10826, 11033, 14, cg('K19')],
  ['CN21', 11033, 11246, 13, cg('K21')],
  ['CN23', 11246, 11413, 12, cg('K23', { t1: { mai: { ...ton('#a84a3e', .6), z: 3.75 } } })],
  ['CN25', 11413, 11614, 14, cg('K25')],
  ['CN27', 11614, 11753, 13, cg('K27', { san: { lui: 4, k: 'sat', m: '#5a5a5c', r: 1.6, rao: 'kin', mt: '#b05a44', cao: 2.3, mai: { k: 'ngoi', m: '#a84a3a' } } })],
  ['CN29', 11753, 11918, 14, cg('K29', { t1: { mai: { ...bat('#c8ccc8', null, 1.4), z: 3 } } })],
  ['CN31', 11918, 12084, 15, cg('K31', { san: { lui: 5.5, k: 'sat', m: '#4a7a70', r: 2, rao: 'kin', mt: '#d8dcd8', cao: 2.2 } })],
  ['CN33', 12084, 12300, 9, cg('K33', { mai: { k: 'fibro', m: '#8a8880', ra: .7 } })],
  ['CN35', 12300, 12442, 12, cg('K35')],
  ['CN37', 12442, 12572, 12, cg('K37')],
  ['CN39', 12572, 12632, 8, cg('K39')],
  ['CN39B', 12632, 12723, 13, cg('K39B')],
  ['CN41', 12723, 12857, 11, cg('K41', { t1: { mai: { ...ton('#a8aca8', 1), z: 3.5 } } })],
  ['CN43', 12857, 13103, 11, cg('K43', { goc: { v: 'phai', n: 1, k: 'cuaso', m: '#5a4a40' } })],
  ['CN45', 13239, 13402, 12, cg('K45', { goc: { v: 'trai', n: 3, k: 'cuaso', m: '#5a5a5c' } })],
  ['CN49', 13402, 13525, 12, cg('K49')],
  ['CN51', 13525, 13702, 12, cg('K51', { t1: { mai: { ...bat('#2a62b8', null, 1.1), z: 3.7 } } })],
  ['CN53', 13702, 13826, 12, cg('K53')],
  ['CN55', 13826, 13953, 12, cg('K55')],
  ['CN57', 13953, 14080, 12, cg('K57')],
  ['CN59', 14080, 14185, 12, cg('K59')],
  ['CN61', 14185, 14295, 13, cg('K61')],
  ['CN63', 14295, 14419, 13, cg('K63')],
  ['CN65', 14419, 14566, 12, cg('K65')],
  ['CN67', 14566, 14661, 12, cg('K67')]
];
// ---- Canh Nông, nam
const CNN = [
  ['CS04', 9793, 9962, 12, { t: 3, cao: [3.7, 3.3, 3.2], mau: '#dcb8b0', cu: .4, t1: { op: son('#c03a34'), cua: mo, mai: bat('#c83a34', null, 1.2), bien: bien('BÚN - PHỞ', '#c0282c', '#f8e060', { cao: .5 }), hang: 'ban' }, l: lap(2, () => sat('#5a5a58', 'chop', '#8a3a30')), mai: ton('#a84a3e', .6) }],
  ['CS06', 9962, 10093, 12, { t: 3, cao: [3.7, 3.8, 3.2], mau: '#b8dcc8', cu: .45, t1: { cua: keo('#6a5a50') }, l: lap(2, () => tien('#dcccaa', 'cuaso', '#5a4a40', { ra: 1.1, cay: ['bui', 'bong_giay'], vien: son('#b8bcb4') })), mai: bang }],
  ['CS06B', 10093, 10215, 12, { t: 3, cao: [3.7, 3.8, 3.2], mau: '#b8dcc8', cu: .45, t1: { cua: cuon('#b0a898'), bien: bien('SỬA CHỮA XE MÁY', '#c83434', '#ffffff', { cao: .8, phu: 'BẢO DƯỠNG - PHỤ TÙNG' }) }, l: lap(2, () => tien('#dcccaa', 'cuaso', '#5a4a40', { ra: 1.1, cay: ['chau', 'bui'], vien: son('#b8bcb4') })), mai: bang }],
  ['CS08A', 10215, 10454, 13, { t: 4, cao: [3.7, 3.3, 3.2, 3], mau: '#dcdcd8', cu: .3, t1: { cua: mo, bien: bien('VĂN PHÒNG PHẨM', '#2a68c0', '#ffffff', { cao: .9, phu: 'SÁCH VỞ - ĐỒ DÙNG HỌC SINH', hinh: 'sach' }), hang: 'tap_hoa' }, l: lap(3, () => inox('#d8dcde', 'cuaso', '#5a6a74')), mai: bang }],
  ['CS08', 10454, 10628, 13, { t: 4, cao: [3.9, 3.6, 3.3, 3], mau: '#b0bcc4', cu: .2, t1: { op: son('#c8343a'), cua: satC('#4a8a78'), bien: bien('BẢO HIÊN', '#e8b81f', '#c8202a', { cao: 1.8, tren: 'CƠ SỞ SẢN XUẤT', phu: 'BÁNH ĐẬU XANH' }) }, l: lap(3, () => kinh('#e4e8ea', '#4a5a68', { ra: .5, vien: son('#a8b4bc') })), mai: bang }],
  ['CS10', 10628, 10847, 13, { t: 4, cao: [3.9, 3.6, 3.3, 3], mau: '#e0dcd4', cu: .2, t1: { cua: { k: 'go_kinh', m: '#4a2018', n: 6 } }, l: lap(3, () => inox('#d0d4d6', 'cuaso', '#e4e8ea', { ra: 1, vien: son('#a8b4bc') })), mai: bang }],
  ['CS14', 10847, 11019, 12, { t: 3, cao: [3.7, 3.6, 2.9], mau: '#c8ccc4', cu: .4, t1: { op: ['alu', '#1f7a64'], cua: cuaK('#c8ccc8'), mai: bat('#d8dcd8', null, .8), bien: bien('TAI - MŨI - HỌNG', '#1f7a64', '#ffffff', { cao: 1.2, hinh: 'thuoc' }) }, l: [kinh('#dcdcd8', '#4a5458', { ra: .4, vien: son('#d8683a') }), tuong('khong', '#888888', { op: ['ton_song', '#7a9a98'] })], mai: ton('#6a8a88', .4) }],
  ['CS16', 11019, 11233, 12, { t: 3, cao: [3.7, 3.2, 3.1], mau: '#e0dcc8', cu: .4, t1: { op: son('#2f4a90'), cua: { k: 'go_kinh', m: '#5a1f1a' }, mai: { ...bat('#2f72c8', '#dfe6f0', 1.3) }, bien: bien('PHOTOCOPY - IN ẤN', '#2f4a90', '#ffffff', { cao: .5 }) }, l: [bc('ngang', '#d4d4cc', 'go', '#6b2a24', { ra: .9 }), bc('ngang', '#d4d4cc', 'go', '#6b2a24', { ra: .9, rem: { k: 'soc', m: '#3f6fa0', m2: '#e4e4dc' } })], mai: ton('#8a9498', .5) }],
  ['CS18', 11233, 11359, 12, { t: 3, cao: [4, 3.4, 3.2], mau: '#dcb878', cu: .4, t1: { cua: keo('#3a2a24'), bien: bien('KHUNG TRANH', '#5a4028', '#e8c84a', { cao: 1.2, phu: 'TRANH SƠN DẦU - SƠN MÀI' }) }, l: [tien('#d89a50', 'go_kinh', '#6b3a24', { h: 'cong' }), tien('#d89a50', 'go_kinh', '#6b3a24')], mai: bang }],
  ['CS20', 11359, 11540, 11, { t: 3, cao: [4.1, 3.4, 3.1], mau: '#dc8a48', cu: .3, t1: { op: ['da', '#b8b4ac'], cua: cuon('#c8a484') }, l: [tien('#d87a34', 'cuaso', '#5a4a44', { ra: 1, vien: son('#dc8a48') }), tien('#d87a34', 'cuaso', '#5a4a44', { ra: 1, vien: son('#dc8a48') })], mai: bang, goc: { v: 'trai', n: 4, k: 'cuaso', m: '#5a4a44', vong: 1 } }],
  ['CS22', 12189, 12353, 12, { t: 4, cao: [3.8, 3.6, 3.2, 3], mau: '#e4e4e4', cu: .3, t1: { cua: keo('#5a5c5e') }, l: [tien('#ececec', 'go_kinh', '#5a4034', { h: 'cong', ra: 1.1, cay: ['bui', 'chau', 'chau'], cot: ['cot_tron', '#ececec'] }), tien('#ececec', 'go_kinh', '#5a4034'), cs(2, '#5a4034')], mai: bang, goc: { v: 'phai', n: 3, k: 'cuaso', m: '#5a4a40' } }],
  ['CS24', 12353, 12480, 12, { t: 3, cao: [3.9, 3.3, 3.1], mau: '#e4d4a8', cu: .35, t1: { cua: keo('#3a3a3c') }, l: [tien('#d8b868', 'kinh', '#4a4a4c', { h: 'cong' }), tien('#d8b868', 'kinh', '#4a4a4c')], mai: bang }],
  ['CS26', 12480, 12612, 12, { t: 4, cao: [3.9, 3.3, 3.2, 3], mau: '#dcb8a8', cu: .35, t1: { cua: cuaK('#c8ccce'), bien: bien('RƯỢU CỔ TRUYỀN', '#26388a', '#f0e06a', { cao: .9 }) }, l: [sat('#5a5a5c', 'go', '#4a4a4c', { ra: .4, vien: son('#a8503e') }), cs(1, '#5a4a40'), cs(1, '#5a4a40')], mai: { k: 'mu_tam_giac', m: '#dcb8a8', vien: '#a8503e' } }],
  ['CS28', 12612, 12731, 12, { t: 2, cao: [3.7, 4], mau: '#a8d0c4', cu: .55, t1: { op: son('#c8a85a'), cua: { k: 'vom', m: '#4a3a2c' } }, l: [bc('sat', '#8a9a90', 'chop', '#2f5a4a', { ra: .5, cua: { k: 'chop', n: 2, m: '#2f5a4a' }, vien: son('#d8d4c4') })], mai: { k: 'bang', vien: '#c8c8bc' } }],
  ['CS30A', 12731, 12867, 12, { t: 3, cao: [3.8, 3.2, 3], mau: '#e4dcc8', cu: .3, t1: { cua: keo('#8a8c8e'), cay: ['cau_chau'] }, l: [inox('#c8ccce', 'go_kinh', '#a86a34'), bc('be_tong', '#e4e0d4', 'cuaso', '#5a5a5c', { vien: son('#d8683a') })], mai: bang }],
  ['CS30', 12867, 12989, 13, { t: 4, cao: [4, 3.3, 3.2, 3], mau: '#e4702a', cu: .15, t1: { cua: cuon('#b0aca4'), bien: bien('CẦM ĐỒ', '#26221f', '#f0b83a', { cao: 1.2, phu: 'THỦ TỤC NHANH GỌN' }) }, l: lap(3, () => kinh('#e4702a', '#2f7a68', { ra: .5, vien: son('#d8501f') })), mai: bang }],
  ['CS32', 12989, 13122, 10, { t: 1, cao: [3.8], mau: '#c8c4b4', cu: .3, t1: { cua: cuaK('#8a9294'), bien: bien('CHO THUÊ', '#d8d4c8', '#7a7468', { cao: .6 }) }, l: [], mai: { k: 'bang', cao: .5 } }],
  ['CS34', 13122, 13252, 12, { t: 2, cao: [3.7, 3.3], mau: '#c4bcac', cu: .6, t1: { cua: cuaK('#c8a49c'), bien: bien('CẮT TÓC', '#eae0dc', '#c8303a', { cao: .9, font: 'viet_tay', hinh: 'keo' }) }, l: [tien('#b8b0a0', 'go', '#4a3a30', { cay: ['bui'] })], mai: { k: 'ton', m: '#8a9498', ra: .7 } }],
  ['CS36', 13252, 13357, 12, { t: 2, cao: [3.7, 3.6], mau: '#c8c0b0', cu: .5, t1: { cua: mo, mai: bat('#d8582a', null, .9) }, l: [bc('sat', '#d8d8d4', 'go', '#5a4a40', { luoi: 1, cay: ['chau', 'bui'] })], mai: { k: 'ngoi', m: '#6a5a50', ra: .4 } }],
  ['CS38', 13357, 13482, 12, { t: 3, cao: [3.8, 3.5, 3.2], mau: '#dcdcd4', cu: .4, t1: { cua: cuon('#d8c8a4'), hang: 'tap_hoa' }, l: [bc('tien', '#d8cfb8', 'cuaso', '#5a5a5c', { luoi: 1, cay: ['bui', 'chau'] }), bc('sat_hoa', '#e4e4e4', 'cuaso', '#5a5a5c')], mai: bang }],
  ['CS40', 13482, 13611, 12, { t: 3, cao: [3.8, 3.4, 3.2], mau: '#c0ccd8', cu: .3, t1: { cua: cuon('#a4a8aa'), bien: bien('SỮA CÁC LOẠI', '#dfe4ea', '#2f5fa8', { cao: .7 }) }, l: [bc('sat_hoa', '#8a9a90', 'cuaso', '#dfe4ea', { cay: ['bui'], cua: { k: 'cuaso', n: 2, m: '#dfe4ea' } }), sat('#8a9a90', 'cuaso', '#dfe4ea')], mai: bang }],
  ['CS42', 13611, 13702, 11, { t: 2, cao: [3.7, 3.3], mau: '#c8ccd0', cu: .45, t1: { cua: mo, mai: bat('#c8ccc8', '#3a5a90', 1) }, l: [cs(1, '#3a5a80')], mai: ton('#8a9498', .5) }],
  ['CS44', 13702, 13823, 13, { t: 4, cao: [3.7, 3.4, 3.2, 3], mau: '#dc9a98', cu: .25, t1: { cua: mo, mai: { ...bat('#2a7ac0', null, 1.3) }, bien: bien('CHÁO DINH DƯỠNG', '#c0282c', '#ffffff', { cao: .4 }), hang: 'ban' }, l: lap(3, () => bc('be_tong', '#dc9a98', 'go_kinh', '#8a3a2a', { ra: 1, vien: son('#d08a88') })), mai: bang }],
  ['CS46', 13823, 13955, 13, { t: 4, cao: [3.8, 3.4, 3.3, 2.6], mau: '#c4c8cc', cu: .1, t1: { op: ['alu', '#c8ccd0'], cua: cuon('#c0c0bc') }, l: [kinh('#c4c8cc', '#a8b0b8', { ra: .5, h: 'cong' }), kinh('#c4c8cc', '#a8b0b8', { ra: .5, h: 'cong' }), tuong('khong', '#888888', { vien: son('#c89a5a') })], mai: { k: 'mu_cong', m: '#e4d8b0', vien: '#b8803a' } }],
  ['CS48', 13955, 14185, 14, { t: 3, cao: [3.6, 3.3, 3], mau: '#d8d8d4', cu: .4, t1: { cua: go('#5a4a40') }, san: { lui: 3.5, k: 'sat', m: '#d8dce0', r: 2.6, rao: 'kin', mt: '#d4d4d0', cao: 2.3 }, l: [bc('be_tong', '#dcdcd8', 'cuaso', '#5a5a5c', { cay: ['bui'] }), sat('#a8aca8', 'cuaso', '#5a5a5c')], mai: bang }],
  ['CS50', 14185, 14321, 13, { t: 3, cao: [3.6, 3.2, 3], mau: '#c8c4bc', cu: .4, t1: { cua: keo('#5a5c60') }, l: [sat('#8a5a4a', 'go_kinh', '#6b3a24', { vien: son('#a85a48') }), cs(2, '#6b3a24')], mai: bang, goc: { v: 'trai', n: 3, k: 'cuaso', m: '#5a4a40' } }]
];
// đầu đông dãy bắc : tim đường gãy 10° vào map trường, vách nhà xoay dần từng nhà một (không thì phần sau đè nhau)
{ const D0 = 13826, D1 = 14661, dai = TRUC.reduce((r, p, i) => { r.push(i ? r[i - 1] + Math.hypot(p[0] - TRUC[i - 1][0], p[1] - TRUC[i - 1][1]) : 0); return r; }, []), huong = i => Math.atan2(TRUC[i + 1][1] - TRUC[i][1], TRUC[i + 1][0] - TRUC[i][0]), k = dai.findIndex(v => v > 14384), h0 = huong(k - 1);
  const truoc = d => { const i = d < dai[k] ? k - 1 : k, [x, y] = TRUC[i], a = huong(i), t = d - dai[i], o = CACH(d, 'W'), g = Math.tan(h0 / 2) * o * (i === k ? -1 : 1), t1 = i === k ? Math.max(t, -g) : Math.min(t, dai[k] - dai[i] - g); return [x + Math.cos(a) * t1 - Math.sin(a) * o, y + Math.sin(a) * t1 + Math.cos(a) * o]; }, goc = d => h0 * (1 - (d - D0) / (D1 - D0));
  for (const e of CNB) if (e[1] >= D0) { const [, a, b, sau, N] = e, f = [truoc(a), truoc(b)]; N.cong = { f, s: [[f[0], a], [f[1], b]].map(([p, d]) => [p[0] - Math.sin(goc(d)) * sau * M, p[1] + Math.cos(goc(d)) * sau * M]) }; } }
const xep = (ben, L) => L.map(([ma, ...r]) => [ben, ma, ...r]), dat = (pre, L) => L.map(([b, ma, ...r]) => [b, pre + ma, ...r]);
dung({ ten: 'Nguyễn Văn Tố', tep: 'nguyen_van_to', dau: 'NVT_', TRUC, CACH, NHA: dat('NVT_', [...xep('W', BAC), ...xep('E', NAM)]), VIA: {} });   // vỉa hè do ghep.py, via.py lát (nan_pho.MAT)
dung({ ten: 'Canh Nông', tep: 'canh_nong', dau: 'CNG_', TRUC, CACH, NHA: dat('CNG_', [...xep('W', CNB), ...xep('E', CNN)]), VIA: {} });
// ---- Quang Trung, hai bên ngã Nguyễn Văn Tố - Canh Nông : lấp chỗ mấy khối v6 đã gỡ ; d từ (-9487, 755)
const TQ = [[-9487, 755], [-8992, 2510], [-8540, 4153]];
const QB = [
  ['W', 'QB_NH', 760, 1060, 7, { cong: { f: [[-9532, 1558], [-9457, 1848]], s: [[-9795, 1627], [-9715, 1802]] }, t: 4, cao: [4.2, 3.5, 3.4, 3.2], mau: '#e4e8e8', cu: .1, t1: { op: ['alu', '#1f8a94'], cua: cuaK('#c8ccce'), bien: bien('NGÂN HÀNG', '#1f8a94', '#ffffff', { cao: 1.4, phu: 'PHÒNG GIAO DỊCH' }), bac: 3 }, l: lap(3, () => kinh('#e4e8e8', '#3f6a78', { ra: .3 })), mai: bang }],
  ['W', 'QB_W1', 1060, 1162, 7, { cong: { f: [[-9457, 1848], [-9432, 1947]], s: [[-9715, 1802], [-9715, 1932]] }, t: 3, cao: [3.7, 3.3, 3.1], mau: '#e0d4b8', cu: .4, t1: { cua: keo('#6a6460'), mai: bat('#2a68c0', '#eef0ec', 1.3) }, l: lap(2, () => inox('#d8dcde')), mai: bang }],
  ['W', 'QB_W2', 2300, 2456, 5.4, { t: 4, cao: [3.8, 3.3, 3.2, 3], mau: '#e8e4d8', cu: .3, t1: { cua: cuaK('#3a3e42'), bien: bien('ĐIỆN THOẠI', '#2a68c0', '#ffffff', { cao: 1 }) }, l: [kinh('#d8dcdc', '#4a5a62', { ra: .4 }), ...lap(2, () => inox('#d8dcde'))], mai: bang }],
  ['W', 'QB_W3', 2456, 2612, 5.4, { t: 3, cao: [3.8, 3.3, 3.2], mau: '#d8c49c', cu: .45, t1: { cua: mo, bien: bien('THỜI TRANG', '#c0282c', '#ffffff', { cao: .9 }), hang: 'vai' }, l: lap(2, () => tien('#e4d8bc')), mai: ton('#8a9498', .5) }],
  ['E', 'QB_E1', 2325, 2490, 7, { t: 4, cao: [3.8, 3.3, 3.2, 3], mau: '#dcdcd4', cu: .35, t1: { cua: mo, mai: bat('#3a6a9a', '#e4e8ea', 1.3), bien: bien('QUÁN ĂN', '#e8b83a', '#a8201c', { cao: .8 }), hang: 'ban' }, l: lap(3, () => sat('#5a5a5c')), mai: bang }],
  ['E', 'QB_E2', 2490, 2655, 7, { t: 3, cao: [3.8, 3.3, 3.2], mau: '#e8dcb8', cu: .4, t1: { cua: cuon('#a8aaa8'), bien: bien('VẬT TƯ Y TẾ', '#17864f', '#ffffff', { cao: .9 }) }, l: lap(2, () => tien('#e8e0c8')), mai: ton('#8a9498', .5) }]
], CQ = matCat('QT');
dung({ ten: 'Quang Trung', tep: 'quang_trung_bac', dau: 'QB_', TRUC: TQ, CACH: (d, ben) => CQ(d + 11757, ben), NHA: QB, VIA: {} });
