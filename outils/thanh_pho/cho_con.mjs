// Phố Chợ Con, đoạn Hai Bà Trưng → Phạm Sư Mệnh, hai bên (26/12/2026). node cho_con.mjs <v37> : ghi nha/cho_con.json, thêm khối vào tp/khoi_do.json (sau quang_truong.mjs, trước nan_pho.py).
// Đo : một lượt Street View 7/2017 (9 điểm chụp, nhìn thẳng hai bên) : góc nhìn vách chung → x ; vách thấy từ hai điểm lệch nhau 0,1 - 1,7 m (riêng vách 38 | 38A : 2,6 m), lấy giữa. Chiều cao sàn tính từ góc nhìn, sai chừng 0,3 m ; tầng trên cùng bị che thì đoán.
// Số nhà đọc được : 11A, 19, 21, 23, 23A, 27, 29 ; 14, 18, 28, 34, 36, 38, 46. Số khác suy ra từ thứ tự. Chữ trên biển chỉ cần giống thật.
// Hai góc Hai Bà Trưng là nhà HĐ21, HĐ22 đã có (hai_ba_trung.json), không vẽ lại. Từ x ≈ -2150 sang Thanh Niên không có Street View : giữ khối thô.
import { readFileSync } from 'node:fs'; import { resolve } from 'node:path'; import { dayPho } from './day_pho.mjs';
const V = resolve(process.argv[2]), { mau, bc, tuong, kinh, keo, cuon, cuaK, mo, bien, bat, ton, son, lap, deu, dung } = await dayPho(V);
const S = JSON.parse(readFileSync(new URL('./vong1_so_do.json', import.meta.url), 'utf8')).cho_con, TRUC = S.truc.filter(p => p[0] < -2100);   // tim đường đo trên ảnh, tây → đông ; trái = bắc
const D = [0]; TRUC.slice(1).forEach((p, i) => D.push(D[i] + Math.hypot(p[0] - TRUC[i][0], p[1] - TRUC[i][1])));
const noi = (t, x) => { let i = 0; while (i < t.length - 2 && t[i + 1][0] <= x) i++; const [a, b] = [t[i], t[i + 1]], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * k; };
const d = x => noi(TRUC.map((p, i) => [p[0], D[i]]), x), MC = c => S.mat_cat.slice(1).filter(m => m[c]).map(m => [m[0] * 39.37, m[c]]), BAC = MC(3), NAM = MC(4), CACH = (e, ben) => noi(ben === 'B' ? BAC : NAM, e) * 39.37;
const go = '#6b3a24', bang = { k: 'bang' };
// [mã hoặc số nhà, vách tây, vách đông (x map), sâu (m), thông số]
const LAU13 = [bc('cheo', '#dfe2dc', 'go', '#5a3a32', { vien: son('#cfd0c8') })];
const PHIA_BAC = [
  ['7', -5912, -5743, 12, { ...mau('cg_C7', 1), t1: { anh: 'cg_C7_tret', mai: { k: 'bat', m: '#e8ecec', m2: '#3f7ac4', ra: 1.3, z: 2.85 } } }],
  ['9', -5743, -5586, 13, { ...mau('cg_C9', 1), t1: { anh: 'cg_C9_tret', mai: { k: 'bat', m: '#2f5f50', ra: 1.1, z: 2.95 } } }],
  ['11', -5586, -5424, 13, { ...mau('cg_C11', 1), t1: { anh: 'cg_C11_tret', mai: { k: 'bat', m: '#2f5a9c', ra: 1.2, z: 3.45 } } }],
  ['11A', -5424, -5205, 12, { ...mau('cg_C11A', 1), mai: ton('#8e2f34', .9), t1: { anh: 'cg_C11A_tret', mai: { k: 'bat', m: '#2a5fa8', m2: '#c8d0d4', ra: 1.3, z: 2.5 } } }],
  ['CC_11B', -5205, -5036, 10, mau('cg_C11B', 1)],
  ['13', -5036, -4629, 11, mau('cg_C13', 1)],
  ['15', -4510, -4355, 13, mau('cg_C15', 1)],
  ['17', -4355, -4218, 13, { ...mau('cg_C17', 1), t1: { anh: 'cg_C17_tret', mai: { k: 'ton', m: '#6fa0b8', ra: 1.4, z: 2.75 }, hang: 1 } }],
  ['19', -4218, -4070, 13, mau('cg_C19', 1)],
  ['21', -4070, -3940, 12, mau('cg_C21', 1)],
  ['23A', -3940, -3812, 14, { ...mau('cg_C23A', 1), t1: { anh: 'cg_C23A_tret', mai: { k: 'bat', m: '#e4e8e8', m2: '#1f8a6a', ra: 1.4, z: 2.75 }, hang: 'vai' } }],
  ['23', -3812, -3655, 13, mau('cg_C23', 1)],
  ['25', -3655, -3517, 11, mau('cg_C25', 1)],
  ['CC_25B', -3517, -3300, 10, mau('cg_C25B', 1)],
  ['27', -3300, -3068, 13, mau('cg_C27', 1, { goc: { v: 'phai', n: 3, k: 'go_kinh', m: '#4a2c26' } })],   // góc ngõ
  ['29', -2866, -2668, 13, mau('cg_C29', 1)],
  ['31', -2668, -2542, 12, { ...mau('cg_C31', 1), t: 2, cao: [3.9, 3.5], t1: { anh: 'cg_C31_tret', mai: { k: 'bat', m: '#2a5fb8', ra: 1.4, z: 3.2 }, hang: 'vai' }, l: [bc('tien', '#dcc468', 'go', '#7a4a3a', { vien: son('#6a2c30'), luoi: 1 })], mai: ton('#8a9498', .5) }],
  ['CC_33', -2542, -2425, 5, mau('cg_C33', 1)],
  ['CC_35', -2425, -2150, 16, { t: 2, cao: [3.6, 3.4], mau: '#e8c89c', cu: .3, san: { lui: 5, k: 'sat', m: '#8a9094', r: 2.4, v: 'trai', rao: 'kin', mt: '#e4b48c' }, t1: { cua: { k: 'go_kinh', m: go, r: .4 }, bac: 3, cay: ['bui'] }, l: [bc('tien', '#e0a080', 'go_kinh', '#5a4a3c', { h: 'cong', vien: son('#c87858'), cot: ['cot_tron', '#e8c89c'] })], mai: { k: 'chop_nho', m: '#e8c89c' } }],
];
const PHIA_NAM = [
  ['4', -5984, -5858, 8.2, mau('cg_C4', 1)],
  ['6', -5858, -5695, 12, { ...mau('cg_C6', 1), t1: { anh: 'cg_C6_tret', mai: { k: 'ton', m: '#9aa8b0', ra: 1, z: 3.85 } } }],
  ['8', -5695, -5512, 13, mau('cg_C8', 1)],
  ['10', -5512, -5388, 13, mau('cg_C10', 1)],
  ['12', -5388, -5235, 13, { ...mau('cg_C12', 1), t1: { anh: 'cg_C12_tret', mai: { k: 'ton', m: '#8aa8a8', ra: 1.4, z: 2.85 } } }],
  ['14', -5235, -4976, 13, mau('cg_C14', 1)],
  ['16', -4976, -4840, 13, mau('cg_C16', 1)],
  ['18', -4840, -4685, 13, { ...mau('cg_C18', 1), t1: { anh: 'cg_C18_tret', mai: { k: 'ton', m: '#6f8a80', ra: 1.1, z: 2.8 } } }],
  ['20', -4685, -4571, 13, mau('cg_C20', 1)],
  ['22', -4571, -4434, 13, mau('cg_C22', 1)],
  ['24', -4434, -4296, 13, mau('cg_C24', 1)],
  ['CC_24A', -4296, -4184, 13, mau('cg_C24A', 1)],
  ['26', -4184, -4050, 13, mau('cg_C26', 1)],
  ['28', -4050, -3910, 12, { ...mau('cg_C28', 1), t1: { anh: 'cg_C28_tret', mai: { k: 'bat', m: '#ecc828', ra: 1.5, z: 2.65 }, hang: 'rau' } }],
  ['30', -3910, -3797, 13, mau('cg_C30', 1)],
  ['32', -3797, -3645, 13, mau('cg_C32', 1)],
  ['34', -3645, -3506, 13, { ...mau('cg_C34', 1), t1: { anh: 'cg_C34_tret', hang: 'vai' } }],
  ['36', -3506, -3408, 13, mau('cg_C36', 1)],
  ['CC_38A', -3408, -3240, 13, mau('cg_C38A', 1)],
  ['38', -3240, -3087, 13, mau('cg_C38', 1)],
  ['40', -3087, -2983, 13, { ...mau('cg_C40', 1), t1: { anh: 'cg_C40_tret', mai: { k: 'bat', m: '#2a62b8', m2: '#e4e8ec', ra: 1.4, z: 3.35 }, hang: 1 } }],
  ['CC_38K', -2983, -2868, 6, { t: 1, cao: [3.4], mau: '#8a9aa8', cu: .6, t1: { cua: keo('#b4b0a8'), bien: bien('GAS - NƯỚC UỐNG TINH KHIẾT', '#2a78b8', '#e8443c', { cao: .9 }) }, l: [], mai: { k: 'ngoi', m: '#6a5248' } }],   // quán thấp mái ngói, biển ghi 38 Chợ Con
  ['42', -2868, -2581, 13, mau('cg_C42', 1)],
  ['46', -2581, -2444, 13, mau('cg_C46', 1)],
  // góc Phạm Sư Mệnh : mặt nhà theo đường cong của vỉa hè (vong1_so_do.json, goc SW)
  ['48', -2444, -2280, 4, { t: 4, cao: [4, 3.5, 3.4, 3.3], mau: '#d4d8d8', cu: .45, t1: { op: ['gach_men', '#dcdad6'], cua: mo, mai: { k: 'phang' }, hang: 'vai' }, l: lap(3, () => bc('be_tong', '#c4ccc8', 'kinh', '#4a5454', { h: 'thang', vien: son('#8ac4b8'), cay: ['leo', 'bui'] })), mai: bang, cong: { f: [[-2290, -6095], [-2276, -6030], [-2282, -5996], [-2302, -5973], [-2340, -5966], [-2444, -5961]], s: [[-2294, -6126], [-2444, -6126]] } }],
];
const dat = (ben, L) => L.map(([ma, a, b, sau, N]) => [ben, ma, d(a), d(b), sau, N]);
dung({ ten: 'Chợ Con', tep: 'cho_con', dau: 'CC_', TRUC, CACH, NHA: [...dat('B', PHIA_BAC), ...dat('N', PHIA_NAM)], VIA: {} });   // vỉa hè : vong1.py
