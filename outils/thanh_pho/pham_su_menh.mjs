// Phố Phạm Sư Mệnh, Trần Hưng Đạo → Chợ Con, hai bên. node pham_su_menh.mjs <v37> : ghi nha/pham_su_menh.json, thêm khối vào tp/khoi_do.json (chạy lại được, sau tran_hung_dao.mjs, trước nan_pho.py ; góc Chợ Con khớp với cho_con.mjs).
// Đo : một lượt Street View (15 điểm chụp, 7/2017), góc nhìn từng vách cắt với đường mặt nhà của vong1_so_do.json ; vách thấy từ hai điểm lệch nhau dưới 0,6 m, trừ quanh nhà 5B - 7 (tới 1,5 m, nhà lùi sau sân).
// Hai nhà góc Trần Hưng Đạo (THD_NH2, THD_KTX) vẽ ở tran_hung_dao.mjs : ở đây bắt đầu ngay phía bắc chúng. Vỉa hè đã có trong vong1.py.
// Đoán : chiều sâu và khoảng lùi của các trụ sở (đo theo cỡ nhà trên ảnh, sai 3 - 5 m), tầng trên bị cây che (13B, 14B), nhà xám xây dở số 3 nay chắc đã xong. Giàn cổng sắt « CHỢ CON » và biển cong của trường mầm non chưa dựng được bằng thông số : chữ đặt lên mặt nhà.
import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const M = 39.37, J = JSON.parse(readFileSync(new URL('./vong1_so_do.json', import.meta.url), 'utf8')).pham_su_menh, TRUC = [...J.truc].reverse(), L = [0]; TRUC.slice(1).forEach((p, i) => L.push(L[i] + Math.hypot(p[0] - TRUC[i][0], p[1] - TRUC[i][1])));
// vong1 đo từ Chợ Con xuống : cột 3 = tim đường → mặt nhà phía đông, cột 4 = phía tây
const CACH = (d, ben) => { const c = ben === 'E' ? 3 : 4, t = J.mat_cat.filter(r => r[c] != null), x = (L.at(-1) - d) / M; let i = 0; while (i < t.length - 1 && t[i + 1][0] <= x) i++; const [a, b] = [t[i], t[i + 1]]; return (!b || x <= a[0] ? a[c] : a[c] + (b[c] - a[c]) * (x - a[0]) / (b[0] - a[0])) * M; };
const P = (m, ben, sau = 0) => { const d = m * M; let i = 0; while (i < TRUC.length - 2 && L[i + 1] < d) i++; const a = TRUC[i], b = TRUC[i + 1], l = L[i + 1] - L[i], u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], k = (ben === 'E' ? -1 : 1) * (CACH(d, ben) + sau * M); return [a[0] + u[0] * (d - L[i]) - u[1] * k, a[1] + u[1] * (d - L[i]) + u[0] * k]; };
const bang = { k: 'bang' }, chop = '#7a4638', do_ = '#7a2a26', tran = { k: 'tuong' }, ngoi = m => ({ k: 'ngoi', huong: 'ngang', m }), tuongRao = (mau, cao, cu = .4) => ({ t: 1, cao: [cao], mau, cu, t1: { cua: tran }, l: [], mai: bang });
const dauHoi = (mau, m, q = {}) => ({ t: 3, mau, cu: .35, t1: { cua: tran, op: son(mau) }, l: lap(2, () => tuong('chop', m, { cua: { k: 'chop', n: 2, m, cs: 1 }, vien: son('#c89a7a') })), mai: bang, phan: deu(2, () => ({ l: lap(2, () => tuong('chop', m, { cua: { k: 'chop', n: 1, m, cs: 1 }, vien: son('#c89a7a') })) })), ...q });   // đầu hồi trụ sở quay ra phố : tường phẳng, mỗi tầng trên hai cửa sổ chớp ; cửa sổ tầng trệt chờ ảnh mặt tiền
// [bên, mã hoặc số nhà, vách nam, vách bắc (m, dọc tim đường, từ Trần Hưng Đạo), sâu (m), thông số]
const G15 = P(175.4, 'W'), G15b = P(179.5, 'W'), K3 = P(186.5, 'E');
const NHA = [
  // ---- phía tây (số lẻ)
  ['W', 'PSM_TR1', 34, 41.3, .3, tuongRao('#e8eae8', 2.2)],   // tường trắng sau ngân hàng ; tiếp theo là ngõ bê tông 41,3 - 45,5
  ['W', '1', 45.5, 58.7, 26, { t: 3, cao: [3.7, 3.4, 3.4], mau: '#ecdfae', cu: .3, san: { lui: 11, k: 'sat', m: '#1f6a4a', r: 3.6, v: 'phai', rao: 'sat', mt: '#7a2028', op: 'gach_men' }, t1: { cua: { k: 'go_kinh', m: '#6b3a24', r: .6 }, bien: bien('TRƯỜNG MẦM NON', '#f4efe0', '#c0285a', { cao: 1 }) }, l: [bc('ngang', '#eceae2', 'go_kinh', '#6b3a24', { rem: { k: 'soc', m: '#3f6fb8', m2: '#e8ecf2' } }), bc('ngang', '#eceae2', 'go_kinh', '#6b3a24')], mai: bang, phan: deu(3) }],
  ['W', '3', 59.4, 65, 14, { t: 3, cao: [4.1, 3.2, 3.2], mau: '#a3a5a4', cu: .35, lieu: 'be_tong', t1: { op: ['be_tong', '#a3a5a4'], cua: { k: 'cuon', m: '#8f9698', r: .5 } }, l: lap(2, () => tuong('cuaso', '#4a4e52', { cuaso: { n: 1, k: 'cuaso', m: '#4a4e52' } })), mai: bang }],
  ['W', '5', 65, 69.1, 15, mau('cg_P5', 1)],
  ['W', '5B', 69.1, 73.4, 15, mau('cg_P5B', 1)],
  ['W', '7', 73.4, 77.1, 14, mau('cg_P7', 1, { san: { lui: 1.8, k: 'sat', m: '#1f4f4a', r: 1.8, rao: 'sat', mt: '#e4d8c0' } })],
  ['W', '7B', 77.1, 80.1, 14, mau('cg_P7B', 1, { san: { lui: 1.2, k: 'khong' } })],
  ['W', '9', 80.2, 83.1, 14, mau('cg_P9', 1, { san: { lui: 1.8, k: 'sat', m: '#2f5a58', r: 1.6, rao: 'sat', mt: '#d8c8a8' } })],
  ['W', 'PSM_TR2', 83.2, 87.4, .3, tuongRao('#c8c2b4', 1.1, .7)],   // tường thấp cạnh sân ; ngõ 87,6 - 92,4
  ['W', '11', 92.4, 97.6, 13, { ...mau('cg_P11', 1), t1: { anh: 'cg_P11_tret', mai: { k: 'ton', m: '#7a2f34', ra: 1.6, z: 2.85 } } }],
  ['W', '13', 97.6, 103.4, 11, mau('cg_P13', 1)],
  // Liên minh Hợp tác xã : chữ U ba khối quanh sân, hàng rào sắt xanh ngọc
  ['W', 'PSM_13S', 103.6, 112, 30, { t: 2, cao: [3.8, 3.6], mau: '#e4e8e4', cu: .35, san: { lui: 6, k: 'sat', m: '#3f8f84', r: 1.4, rao: 'sat', mt: '#c4c8c0' }, t1: { cua: { k: 'go_kinh', m: do_, r: .4 }, cay: ['bui', 'cau'] }, l: [bc('cheo', '#d8d4c8', 'go_kinh', do_, { ra: 1, cot: ['son', '#dfe8e0'] })], mai: { ...bang, ra: .6, vien: '#d4ddd4' }, phan: deu(2) }],
  ['W', '13A', 112, 157.6, 32, mau('cg_P13A', 1, { san: { lui: 18, k: 'sat', m: '#3f8f84', r: 4.6, v: 'trai', rao: 'sat', mt: '#c4c8c0' } })],
  ['W', '13B', 157.6, 164.6, 17, mau('cg_P13B', 1, { san: { lui: 2.4, k: 'sat', m: '#3f8f84', r: 1.2, v: 'trai', rao: 'sat', mt: '#b0b6b0' }, goc: { v: 'phai', n: 6, k: 'go_kinh', m: do_ } })],
  // ngã ba Phạm Hồng Thái 165 - 175,4 ; nhà góc uốn theo hai mặt phố
  ['W', 'PSM_15', 174.6, 179.5, 7.2, { t: 4, mau: '#e0c88a', cu: .6, t1: { op: ['gach_men', '#cfc4cc'], cua: keo('#6f7a78'), mai: { k: 'phang', m: '#c8909c', ra: .9 } }, l: lap(3, () => bc('be_tong', '#c8909c', 'cuaso', '#8f9ea8', { ra: .8, vien: son('#c8909c'), cay: ['leo'] })), mai: bang, phan: [{ r: .62 }, { r: .38, t1: { op: son('#e0c88a'), cua: { k: 'chop', m: '#8a8a92', r: .3 } }, l: lap(3, i => i ? tuong('cuaso', '#8f9ea8', { cua: { k: 'chop', n: 2, m: '#8f9ea8', cs: 1 } }) : tuong('khong', '#e0c88a')) }], cong: { f: [[G15[0] - 290, G15[1] + 14], [G15[0] - 40, G15[1] + 2], [G15[0] - 8, G15[1] + 12], [G15[0], G15[1] + 45], G15b], s: [[G15[0] - 300, G15[1] + 40], [G15b[0] - 300, G15b[1]]] } }],
  ['W', 'PSM_15B', 179.5, 182.7, 3.3, mau('cg_P15B', 1)],
  // hông nhà 48 Chợ Con (mặt tiền và góc cong vẽ ở cho_con.mjs) : tường trơn, một cửa hàng quần áo mở ra Phạm Sư Mệnh
  ['W', 'PSM_17', 182.7, 187.9, 3.3, { ...mau('cg_P17', 1), t1: { anh: 'cg_P17_tret', mai: { k: 'ton', m: '#a8443a', ra: .7, z: 3.65 }, hang: 'vai' } }],
  // ---- phía đông (số chẵn)
  ['E', '2', 19.5, 29.9, 45, { t: 2, cao: [3.8, 3.5], mau: '#eee2c0', cu: .3, san: { lui: 33, k: 'sat', m: '#1f5a48', r: 3.6, v: 'trai', rao: 'sat', mt: '#8f969a', op: 'da' }, t1: { cua: { k: 'go_kinh', m: '#6b3a24', r: .6 }, bien: bien('SỞ TƯ PHÁP', '#8a2a26', '#f2d68a', { cao: .8 }) }, l: [bc('tien', '#f0e8d0', 'go_kinh', '#6b3a24', { ra: 1.1, cot: ['cot_tron', '#f0e8d0'] })], mai: ngoi('#a8453a'), phan: deu(3) }],
  ['E', '2B', 29.9, 38.6, 30, mau('cg_P2B', 1)],
  ['E', '4', 38.6, 61.1, 48, mau('cg_P4', 1, { san: { lui: 36, k: 'sat', m: '#d8dad8', r: 4, rao: 'sat', mt: '#9fb0ba', op: 'son' } })],
  ['E', '4B', 61.1, 71.6, 33, mau('cg_P4B', 1)],
  ['E', '6', 72.2, 83.2, 32, mau('cg_P6', 1, { san: { lui: 20, k: 'sat', m: '#3a2a2a', r: 5, rao: 'sat', mt: '#8a2a2c', op: 'gach_men' } })],
  ['E', '8A', 83.4, 94.9, 24, { t: 3, cao: [3.9, 3.6, 3.6], mau: '#dcae5c', cu: .6, lieu: 's_mua', san: { lui: 1.6, k: 'sat', m: '#3a2a2a', r: 1.3, v: 'trai', rao: 'sat', mt: '#a8583a', op: 'gach' }, t1: { cua: tran }, l: lap(2, () => tuong('khong', '#dcae5c')), mai: bang, phan: [{ r: .33, mau: '#c4beb0' }, { r: .67 }] }],
  ['E', 'PSM_BV', 94.9, 99.3, 5, { t: 1, cao: [3.2], mau: '#e6e0cc', cu: .55, t1: { cua: tran }, l: [], mai: { ...bang, ra: .4 } }],   // nhà bảo vệ, lưng quay ra phố
  ['E', '8', 99.3, 122.4, 40, { t: 4, cao: [4, 3.6, 3.6, 3.6], mau: '#f0eee2', cu: .2, san: { lui: 26, k: 'sat', m: '#1f3a38', r: 5, v: 'phai', rao: 'sat', mt: '#8a8e90', op: 'gach' }, t1: { cua: { k: 'go_kinh', m: '#6b3a24', r: .5 }, bac: 3, cay: ['cau', 'bui'] }, l: lap(3, () => bc('tien', '#f0eee2', 'go_kinh', '#7a3a2a', { ra: 1.1, cot: ['son', '#f4f2ea'] })), mai: { ...bang, ra: .5, vien: '#c88a6a' }, phan: deu(6) }],
  ['E', '8B', 122.4, 132.8, 40, mau('cg_P8B', 1, { san: { lui: 1.8, k: 'sat', m: '#5a2a2a', r: 1.3, v: 'trai', rao: 'sat', mt: '#a8583a', op: 'gach' } })],
  ['E', 'PSM_CHO', 135.6, 149.6, 42, { ...mau('cg_PCHO', 1), them: [{ k: 'thang', s: [0, 1], tren: [0, 1], z: .06, n: 1, d: 15.9, m: '#a8a49c' }], cong: { f: [P(149.6, 'E', 16), P(142.6, 'E', 16), P(135.6, 'E', 16)], s: [P(149.6, 'E', 42), P(135.6, 'E', 42)] }, t1: { anh: 'cg_PCHO_tret', hang: 'rau' } }],
  ['E', 'PSM_TR3', 149.8, 153.4, .3, tuongRao('#d8d2c0', 2.4, .7)],
  ['E', '10', 153.6, 158.5, 11, mau('cg_P10', 1, { mai: ton('#9a3a34', .8) })],
  ['E', '12', 158.9, 166.3, 11, mau('cg_P12', 1)],
  ['E', 'PSM_TR4', 166.4, 168.8, .3, tuongRao('#a8a89e', 2.2, .6)],
  ['E', '14', 168.9, 175.1, 12, mau('cg_P14', 1)],
  // dãy sạp vải mái tôn đỏ, vòng qua góc Chợ Con ; ngõ 175,1 - 176,7
  ['E', 'PSM_K1', 176.7, 181.3, 5, { t: 1, cao: [3.3], mau: '#c8bca8', cu: .5, t1: { cua: mo, mai: bat('#e4e6e8', '#8a9298', 1.8), hang: 'vai' }, l: [], mai: ton('#8e3230', .5) }],
  ['E', 'PSM_K2', 181.3, 186.5, 5, { t: 1, cao: [3.4], mau: '#c4b8a4', cu: .5, t1: { cua: mo, mai: bat('#eceef0', '#2a5ab0', 1.9), hang: 'vai' }, l: [], mai: ton('#8e3230', .5) }],
  ['E', 'PSM_K3', 186.5, 191, 5, { t: 1, cao: [3.35], mau: '#c8bca8', cu: .5, t1: { cua: mo, mai: bat('#e8ecec', '#5f97a4', 1.5), hang: 'vai' }, l: [], mai: ton('#8e3230', .5), cong: { f: [[-1765, -5984], [-1880, -5987], [-1925, -6000], [-1934, -6040], K3], s: [[-1755, -6000], [K3[0] + 195, K3[1]]] } }],
].map(([b, ma, d0, d1, s, N]) => [b, ma, d0 * M, d1 * M, s, N]);
dung({ ten: 'Phạm Sư Mệnh', tep: 'pham_su_menh', dau: 'PSM_', TRUC, CACH, NHA, VIA: {} });
