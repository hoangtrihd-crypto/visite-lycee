// Đại lộ Hồ Chí Minh, quảng trường Độc Lập → Trần Bình Trọng, hai bên (26/12/2026). node ho_chi_minh.mjs <v37> : ghi nha/ho_chi_minh.json, thêm khối vào tp/khoi_do.json (sau quang_truong.mjs, trước nan_pho.py).
// Đo : Street View 6/2025, mười ba điểm chụp cách nhau 10 m, tổng chiều dài đối chiếu chân tường trên ảnh vệ tinh : dãy lẻ 39 → 93 dài 107,6 m, dãy chẵn 24 → 64 dài 120 m kể cả miệng phố Minh Khai. Dãy ảnh dài : releve/day_mat_tien (không đăng).
// Vách ghi bằng mét dọc tim đường, 0 = mép quảng trường (vong4_so_do.json), số âm nằm trong vòng quảng trường. Dãy lẻ (tây bắc) và dãy chẵn (đông nam) dùng ảnh ChatGPT (M… trong cg_nha.py), mái bạt dựng thêm bằng 3D.
// Số 28 đang xây : vẽ lại sáu nhà cũ theo ảnh 6/2023, rạp chiếu phim theo ảnh 6/2019 (anh LE chọn). Số 66 trên dãy ảnh là tường hông của nhà góc quảng trường DL_NG5 nên không vẽ. Chiều sâu nhà : đọc trên vệ tinh, sai 2 m.
import { readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, dung } = await dayPho(V);
const M = 39.37, S = JSON.parse(readFileSync(new URL('./vong4_so_do.json', import.meta.url), 'utf8')).pho.ho_chi_minh.truc, l0 = Math.hypot(S[1][0] - S[0][0], S[1][1] - S[0][1]), u0 = [(S[1][0] - S[0][0]) / l0, (S[1][1] - S[0][1]) / l0], T0 = 25;
const TRUC = [[S[0][0] - u0[0] * T0 * M, S[0][1] - u0[1] * T0 * M], ...S.slice(0, 6)], CACH = (d, ben) => (ben === 'E' ? 8.3 : 7.8) * M;
const bang = { k: 'bang' }, tran = { k: 'tuong' }, xeo = (dau, a, b, r) => ({ xeo: { dau, h: [u0[0] * a - u0[1] * b, u0[1] * a + u0[0] * b], r } });   // hông nhà góc chạy theo phố ngang : a m dọc trục khi lùi vào b m
const cg = (n, q = {}) => { const { t1, ...N } = mau('cg_M' + n, 1), { t1: t, ...k } = q; if (k.mai && N.mai?.anh) k.mai = { ...k.mai, anh: N.mai.anh }; return { ...N, ...k, t1: { ...t1, ...t } }; };
// [số nhà, vách gần quảng trường, vách kia (m), sâu (m), thông số]
const LE = [
  ['93', 17.33, 23.07, 17, cg('93')], ['91', 23.07, 28.04, 14, cg('91')], ['89', 28.04, 32.62, 15, cg('89')], ['87', 32.62, 37.35, 16, cg('87')], ['83', 37.35, 42.99, 16, cg('83')], ['81', 42.99, 46.55, 11, cg('81')], ['79', 46.55, 51.95, 11, cg('79')], ['77', 51.95, 57.22, 18, cg('77')],
  ['75', 58.12, 62.95, 15, cg('75')], ['73', 62.95, 67.75, 15, cg('73')], ['71', 67.75, 75.65, 18, cg('71', { mai: ton('#8a4a3a') })], ['65', 75.65, 77.26, 12, cg('65')], ['61', 77.26, 82.22, 14, cg('61')], ['59', 82.22, 84.16, 14, cg('59')], ['57', 84.16, 86.67, 14, cg('57')], ['55', 86.67, 90.01, 12, cg('55')], ['53', 90.01, 92.9, 12, cg('53')],
  ['49', 92.9, 98.87, 14, cg('49')], ['47', 98.87, 104.07, 13, cg('47', { t1: { mai: bat('#3f6fa8', '#d8e0e4', 1.5) } })], ['43', 104.07, 107.61, 12, cg('43', { t1: { mai: { ...bat('#3f7fb8', '#6a9cc8', 1.3), z: 3.1 } } })], ['45', 107.61, 111.04, 12, cg('45')], ['39B', 111.04, 115.5, 14, cg('39B')], ['39A', 115.5, 120.02, 14, cg('39A')], ['39', 120.02, 123.49, 12, cg('39')]
];
const bd = (m, k = 'sat', c = '#4a3028', q = {}) => bc('tien', m, k, c, q), sua = (n, m, q = {}) => tuong('cuaso', m, { cuaso: { n, m }, ...q });
const CHAN = [
  ['64', -18.25, -10.95, 9, cg('64', { theo: { f: [[-18.25, 7.95], [-10.95, 7.8]].map(([d, o]) => [(d + T0) * M, o * M]), s: [[-12.9, 15.2], [-10.95, 16.3]].map(([d, o]) => [(d + T0) * M, o * M]) }, t1: { mai: { ...bat('#4a6a98', null, 1.8), z: 3.2 } } })],
  ['62', -10.95, -7.81, 12, cg('62', { t1: { mai: { ...bat('#4a6a98', null, 1.8), z: 3.1 } } })],
  ['60', -7.81, -4.73, 12, cg('60', { t1: { mai: { ...bat('#2f4a8a', null, 1.7), z: 2.5 } } })],
  ['58', -4.73, -1.69, 12, cg('58', { t1: { mai: { ...bat('#5a7a94', '#c8d0d4', 1.5), z: 3.3 } } })],
  ['56', -1.69, 1.4, 12, cg('56', { t1: { mai: { ...bat('#5a7a94', '#c8d0d4', 1.5), z: 3.0 } } })],
  ['54', 1.4, 3.83, 12, cg('54', { t1: { mai: { ...bat('#5a7a94', '#c8d0d4', 1.5), z: 2.6 } } })],
  ['52', 3.83, 6.37, 12, cg('52', { t1: { mai: { ...bat('#5a7a94', '#c8d0d4', 1.5), z: 3.1 } } })],
  ['50A', 6.37, 9.06, 12, cg('50A', { t1: { mai: { ...bat('#5a7a94', '#c8d0d4', 1.5), z: 3.4 } } })],
  ['50', 9.06, 12.34, 12, cg('50', { ...xeo('dong', -.9, 12, 1.4), t1: { mai: { ...bat('#5a7a94', '#c8d0d4', 1.5), z: 3.1 } } })],
  ['27MK', 21.12, 32.72, 18, cg('27MK', { ...xeo('tay', -1.35, 18, 2.4) })],
  ['46A', 32.72, 38.14, 14, cg('46A')],
  ['46B', 38.14, 42.96, 13, cg('46B')],
  ['42', 42.96, 47.14, 14, cg('42')],
  ['38', 47.14, 54.21, 24, cg('38')],
  ['34', 54.21, 57.69, 14, cg('34')],
  ['32', 57.69, 60.98, 14, cg('32')],
  ['30', 60.98, 66.06, 14, cg('30', { mai: { k: 'ngoi', m: '#8a4a3a' } })],
  ['28A', 66.06, 70.48, 14, cg('28A', { mai: { k: 'ton', m: '#8a8c88' } })],
  ['28', 70.48, 83.17, 30, cg('28', { mai: { k: 'vom', m: '#b8b4a8' } })],
  ['28B', 83.17, 86.01, 12, cg('28B')], ['28C', 86.01, 88.74, 12, cg('28C')], ['28D', 88.74, 91.43, 12, cg('28D')],
  ['28E', 91.43, 94.97, 11, cg('28E', { mai: { k: 'ton', m: '#8a8c88' } })],
  ['24', 94.97, 102.23, 12, cg('24', { goc: { v: 'phai', n: 3, k: 'cuaso', m: '#5a4a40', cua: 'kinh', mai: 'ton', mm: '#8a8c90' }, ...xeo('dong', -.2, 12, .6), t1: { mai: { ...ton('#8a8c90', 1.6), z: 3.6 } } })]
];
const met = ben => ([n, a, b, sau, N]) => [ben, n, (a + T0) * M, (b + T0) * M, sau, N];
dung({ ten: 'Đại lộ Hồ Chí Minh', tep: 'ho_chi_minh', dau: 'HCM_', TRUC, CACH, NHA: [...CHAN.map(met('W')), ...LE.map(met('E'))], VIA: {} });   // vỉa hè : via.py (vong4_so_do.json)
// khối thô đứng trên vỉa hè trước số 71
{ const f = V + '/tp/khoi_do.json', D = JSON.parse(readFileSync(f, 'utf8')); const B = ['NSSCAX', 'QXLPEK'].filter(k => !D.bo.includes(k)); if (B.length) { D.bo.push(...B); D.bo.sort(); writeFileSync(f, JSON.stringify(D)); } }
