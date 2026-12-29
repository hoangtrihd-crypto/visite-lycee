// Phố Bắc Sơn, bốn cơ quan dựng riêng (26/12/2026) : nhà vàng ba tầng số 30 (dọc phố, sau lan can con tiện), hai trụ sở có sân số 20 và 16 (cổng, rào, nhà cũ đầu hồi, nhà để xe mái vòm), nhà vàng số 45 và sân cây bên cạnh.
// Chỗ đứng khối nhà : mái trên ảnh vệ tinh, trừ độ ngả khoảng 0,35 m mỗi mét cao ; cổng, rào, cửa : dãy ảnh dài 7/2017 và 6/2019. Nhà dân xen giữa : outils/thanh_pho/bac_son.mjs.
// Toạ độ [d, o] : d như bảng của bac_son.mjs (0 = 20 đơn vị sau nút Nguyễn Văn Tố, đi về nam), o = mét cách tim đường, dương = bên đông. Đứng ngoài phố nhìn vào : s sang phải, z lên, khung.o ra phía phố.
// Đoán : mặt sau, cửa tầng dưới của hai trụ sở (cây che), cổng số 45, dãy nhà ngang số 16.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import { mangTuong } from './mang_tuong.js';
import { cungGo, moLoiXe } from './via_rieng.js';
// tim đường : trùng truc của bac_son trong outils/thanh_pho/vong3_so_do.json
const M = 39.37, TRUC = [[-16431, 2988], [-16456, 2814], [-16501, 2535], [-16629, 2119], [-16805, 1600], [-17085, 467], [-17358, -611], [-17570, -1420], [-17688, -1928], [-17874, -2942], [-18138, -4112], [-18342, -5308], [-18454, -7058], [-18440, -7450]];
const DAI = TRUC.reduce((r, p, i) => { r.push(i ? r[i - 1] + Math.hypot(p[0] - TRUC[i - 1][0], p[1] - TRUC[i - 1][1]) : -20); return r; }, []);
const tren = d => { let i = 0; while (i < TRUC.length - 2 && DAI[i + 1] <= d) i++; const [a, b] = [TRUC[i], TRUC[i + 1]], k = (d - DAI[i]) / (DAI[i + 1] - DAI[i]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const W = (d, o) => { const [x, y] = tren(d), A = tren(d - 60), B = tren(d + 60), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x - (B[1] - A[1]) / l * o * M, y + (B[0] - A[0]) / l * o * M]; };
const o4 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

// ---- khu đất : khối nhà thô nằm trong đó bị bỏ
const DAT = [o4(2945, 4400, 5, 19), o4(6122, 7070, 5, 46), o4(7070, 7830, 5, 43), o4(7830, 8230, 13, 43), o4(3910, 4650, -5, -34)];
// ---- sân lát : [đa giác lồi, vật liệu]
const BT = ['bt_loang', '#b4b0a6'], GACH = ['gach_men', '#c0a090'];
const SAN = [[o4(2960, 4370, 6.1, 8), BT], [o4(6125, 7070, 6.4, 36), BT], [o4(7070, 7850, 6.7, 32), BT], [o4(7850, 8230, 12.8, 32), BT], [o4(3910, 4645, -5.5, -34), GACH]];
// ---- lối xe cắt qua vỉa hè : [bên (1 đông, -1 tây), d0, d1, bó vỉa, cổng]
const LOI = [[1, 6440, 6620, 2.85, 6.4], [1, 7570, 7835, 2.8, 6.7]];
// ---- cây trong sân : [d, o, mẫu, cao, tán, dày]
const CAY = [[6190, 10, 'sau', 9, 8, 2], [6310, 9.5, 'sau', 8, 7, 2], [6240, 17, 'sau', 9, 8, 2], [6840, 17, 'sau', 9, 7, 2], [7040, 10, 'sau', 9, 8, 1], [7030, 22, 'sau', 10, 9, 2], [7120, 29, 'sau', 9, 7, 2],
  [7400, 11, 'sau', 9, 8, 2], [7500, 15, 'sau', 9, 9, 2], [7520, 9.6, 'sau', 8, 7, 2], [7700, 25, 'sau', 7, 6, 2], [7345, 20, 'sau', 8, 6, 1],
  [4350, -12, 'sau', 8, 7, 2], [4500, -17, 'sau', 9, 9, 2], [4440, -27, 'sau', 9, 8, 2], [4590, -11, 'sau', 7, 6, 2], [3935, -9, 'sau', 5, 3.4, 2]];
// ---- tường rào : đường gãy từ trái sang phải khi đứng ngoài phố
const RAO = { s30: [[2960, 6], [4370, 6]], a20: [[6125, 6.3], [6350, 6.4]], b20: [[6622, 6.5], [7070, 6.6]], s16: [[7078, 6.6], [7560, 6.8]], s45: [[4645, -5.5], [4420, -5.5]], t45: [[4300, -5.5], [3910, -5.5]] };

// ================ dọn chỗ và khối va chạm, gọi trong taiThanhPho
export const boThua = J => { const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; }, K = DAT.map(p => p.map(q => W(...q))), X = K.flat().map(p => p[0]), Y = K.flat().map(p => p[1]), h = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  for (const o of Object.values(J.cells)) o.k = o.k.filter(([x, y, w, s, a]) => { if (x < h[0] - 900 || x > h[1] + 900 || y < h[2] - 900 || y > h[3] + 900) return true; let n = 0; const c = Math.cos(a), k = Math.sin(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = ((i + .5) / 8 - .5) * w, q = ((j + .5) / 8 - .5) * s; if (K.some(e => trong(x + p * c - q * k, y + p * k + q * c, e))) n++; } return n < 8; }); };
export function chuanBi({ V }) {
  const K = [], lt = (p, z0, z1) => K.push(langTru({ p: p.map(q => W(...q)), z: [HE + z0 * M, HE + z1 * M] })), h = (a, b, c, d, z1, z0 = -1) => lt(o4(a, b, c, d), z0, z1);
  for (const [d, o, mau, cao, tan, day] of CAY) { const [x, y] = W(d, o); V.that?.push([Math.round(x), Math.round(y), mau, cao, tan, day]); }
  for (const [k, a, b, bo, o] of LOI) { const go = (d, e) => cungGo(W(d + e * 85, k * (bo - .1)), W(d, k * (bo + .3)), W(d, k * o)), A = go(a, -1), B = go(b, 1); K.push(...(k > 0 ? moLoiXe(V, B, A) : moLoiXe(V, A, B))); }
  for (const [p] of SAN) lt(p, -.6, .02);
  for (const k in RAO) for (let i = 0, P = RAO[k]; i + 1 < P.length; i++) { const A = W(...P[i]), B = W(...P[i + 1]), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = (B[1] - A[1]) / l * 5, v = (A[0] - B[0]) / l * 5; K.push(langTru({ p: [[A[0] - u, A[1] - v], [B[0] - u, B[1] - v], [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]], z: [HE - 20, HE + 2 * M] })); }
  h(2965, 4185, 7.7, 17.5, 12); h(6180, 7000, 35.5, 44, 13); h(6395, 6575, 33, 36, 13); h(6605, 6735, 13, 23, 5); h(7050, 7950, 32, 41, 12.4); h(7900, 8150, 13.5, 30.5, 7.6); h(3990, 4255, -7.2, -32.2, 8.5);
  for (const d of [6350, 6435, 6622, 7565, 7838]) h(d - 13, d + 13, 6.1, 6.9, 2.7);
  return K;
}

// ================ hình
export function dung({ sang, vN, them }) {
  const { chu, dong, khung, luu, tra, xoay, son, bong, chuV, bienHop, maiBon, maiHoi, nha, rao, tru, bui, ...C } = congCu({ W, sang, vN, them, gachSan: GACH }); let b, D; const mo = () => { [b, D] = C.mo(); };
  const N = mangTuong({ sang, them }, { khoi: () => b, datNan() {} }, 'bac_son'), g16 = m => m[0] === 'cua_go_kinh' ? 'di16' : m[0] === 'cua_kinh' ? 'cs16' : null;
  const NGOI = ['n_do', '#b4503c'], KEM = son('#ece0bc'), CHOP = '#8a3226';
  const hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  const co = (s, o, z, k = 1) => { D.tien(s, o, 0, [[.018, 0], [.015, z + .9 * k]], son('#c8b890'), 5); hai([[s, z, o], [s + .28 * k, z - .15, o + .06], [s + .22 * k, z + .62 * k, o + .06], [s, z + .85 * k, o]], son('#cc2018')); };
  const maiDoc = (w, sau, z, h, m, tuongM) => { const K = luu(); xoay(1, w, sau); maiHoi(sau, w, z, h, m, tuongM); tra(K); };   // đầu hồi quay ra phố
  const cs = (lo, mat, vien, o = .02) => { for (const [a, e, p, q] of lo) { b.tam(a, e, p, q, o, mat); b.hop(a - .12, a, p, q, 0, .07, vien, 'b'); b.hop(e, e + .12, p, q, 0, .07, vien, 'b'); b.hop(a - .16, e + .16, p - .12, p, 0, .14, vien, 'b'); b.hop(a - .16, e + .16, q, q + .12, 0, .22, vien, 'b'); } };
  const lanh = (s, z) => { b.hop(s - .4, s + .4, z, z + .56, 0, .32, son('#dcdcd6'), 'b'); b.tam(s - .4, s + .4, z, z + .56, .33, ['dieu_hoa', '#dedfda', '#4a4a48']); };
  const song = (l, z0, z1, m = '#2a2c2c') => { for (const z of [z0 + .12, z1 - .12]) b.hop(.1, l, z - .018, z + .018, -.018, .018, son(m), ''); const n = Math.round(l / .17); for (let i = 1; i < n; i++) { D.tien(l * i / n, 0, z0, [[.012, 0], [.012, z1 - z0]], son(m), 4); D.tien(l * i / n, 0, z1, [[.028, 0], [0, .15]], son(m), 4); } };

  // ================ số 30 : nhà vàng ba tầng, đai đỏ sẫm, cửa chớp gụ, ô kính cầu thang
  mo(); N.vat(b, m => m[0] === 'cua_kinh' && m[1] === CHOP ? 'chop' : null);
  { const TV = ['s_mua', '#ecdcaa'], [w, z] = nha([2965, 7.7], [4185, 7.7], 9.8, [3.8, 3.7, 3.7], [['trong'], ['cua'], ['cua'], ['dac']], { m: TV, vien: KEM, nhip: 3.4, khungC: CHOP }), K = luu(), X = d => (d - 2965) / 1220 * w, DOS = son('#7e2e2a'), CV = son('#a8483a'); b.tangZ = [0, z];
    // mỗi cửa một cột cửa đúng 1,25 m, giữa hai cửa là cột tường (có đảo), đủ vết ố của ảnh
    { const S = [3105, 3240, 3340, 3425, 3760, 3870, 3980].map(X), cua = [[.0755, .2345], [.42, .5795], [.7644, .9245]], g = [[.24, .41], [.5859, .76]], h = .64; for (const [k, z0, z1] of [['b30', 3.8, 11.15], ['tr30', 0, 2.95]]) { const L = []; let s = 0, n = 0; const P = k === 'b30' ? cua : [[.043, .267], [.389, .616], [.736, .957]], T = k === 'b30' ? g : [[.272, .384], [.62, .732]]; const tuong = e => { const m = Math.max(1, Math.round((e - s) / 2)), a = s; for (let i = 0; i < m; i++) { const [p, q] = T[n++ % 2]; L.push([a + (e - a) * i / m, a + (e - a) * (i + 1) / m, ...(n & 2 ? [q, p] : [p, q])]); } }; S.forEach((c, i) => { tuong(c - h); L.push([c - h, c + h, ...P[i % 3]]); s = c + h; }); tuong(w); N.mang(b, k, z0, z1, L); } }
    b.hop(-.02, w + .02, 2.85, 3.65, 0, .05, DOS, 'b'); b.hop(-.05, w + .05, 3.65, 3.8, 0, .14, KEM, 'b'); b.hop(-.05, w + .05, 7.45, 7.6, 0, .1, KEM, 'b');
    const t1 = [], tren_ = []; for (const d of [3105, 3240, 3340, 3425, 3760, 3870, 3980]) { const s = X(d); t1.push([s - .5, s + .5, .75, 2.55]); tren_.push([s - .55, s + .55, 4.6, 6.4], [s - .55, s + .55, 8.4, 10.2]); }
    const nho = []; for (const d of [3022, 3058, 4120]) for (const y of [2, 5.7, 9.4]) nho.push([X(d) - .3, X(d) + .3, y, y + .6]); cs(nho, ['cua_kinh', '#7a3428', '#3a4444'], CV, .035); cs([[X(4058) - .28, X(4058) + .28, 4.6, 6.5], [X(4058) - .28, X(4058) + .28, 8.4, 10.3]], ['kinh_o', '#c8b080', '#6a7a70'], KEM, .035);
    { const a = X(3605), e = X(3680); b.tam(a, e, .9, 10.6, .06, ['kinh_o', '#dfe0dc', '#8a9ca0']); for (const s of [a, e]) b.hop(s - .1, s + .1, .9, 10.7, 0, .16, KEM, 'b'); for (let y = 1.9; y < 10.6; y += 1.15) b.hop(a, e, y - .03, y + .03, .06, .11, son('#e4e4e0'), 'b'); }
    for (const [d, y] of [[3185, 1.6], [3385, 4], [3425, 2.7], [3480, 4], [3725, 3.9], [3815, 1.7], [3925, 2], [4020, 1.4]]) lanh(X(d), y);
    b.hop(-.35, w + .35, z - .35, z, -10.1, .5, KEM, ''); maiBon(w, 9.8, z, 2.6, NGOI, .5); tra(K);
    // lan can con tiện, trụ vuông, mũi sắt trên tay vịn
    const oL = l => { b.tangZ = [0, 1.4]; b.hop(0, l, 0, .42, -.11, .11, ['s_mua', '#dcc48c'], 'd'); N.phu(.17, l, 0, .42, .115, 'chan30'); b.hop(0, l, .98, 1.12, -.12, .12, KEM, ''); const n = Math.round((l - .4) / .3); for (let i = 0; i < n; i++) D.tien(.32 + (l - .42) * (i + .5) / n, 0, .42, [[.06, 0], [.085, .14], [.04, .32], [.07, .5], [.05, .56]], KEM, 6); b.hop(.15, l, 1.24, 1.27, -.015, .015, son('#3a4a44'), ''); const k = Math.round(l / .24); for (let i = 1; i < k; i++) D.tien(l * i / k, 0, 1.12, [[.012, 0], [.012, .16], [.032, .18], [0, .34]], son('#3a4a44'), 4); b.hop(-.17, .17, 0, 1.42, -.17, .17, ['s_mua', '#e0c890'], 'd'); N.phu(-.17, .17, 0, 1.42, .175, 'tru30'); b.hop(-.23, .23, 1.42, 1.54, -.23, .23, KEM, ''); };
    rao(RAO.s30, 3.05, oL);
    // lán tôn đỏ đầu nam
    { const l = khung([4205, 7.2], [4365, 7.2]), T = ['t_song', '#8a2a2a']; b.mat([0, 3.2, 0], [l, 2.75, 0], [l, 3.6, -4.6], [0, 4, -4.6], T); b.mat([l, 2.72, 0], [0, 3.17, 0], [0, 3.97, -4.6], [l, 3.57, -4.6], T, null, .6); b.mat([0, 2.1, .02], [l, 1.9, .02], [l, 2.75, .02], [0, 3.2, .02], T); for (const s of [.1, l / 2, l - .1]) for (const o of [-.1, -4.4]) D.tien(s, o, 0, [[.05, 0], [.05, 3]], son('#6a4a42'), 6); } }
  dong('bs_30');

  // ================ số 20 : trụ sở mái ngói, sảnh giữa có cửa vòm và đầu hồi, nhà vàng cũ cạnh cổng
  mo(); N.vat(b, g16);
  const TS = ['s_nhe', '#ecdcb4'], VS = son('#d8a88c');
  { const cao = [4.4, 4.2, 4.2], q = { m: TS, vien: VS, nhip: 3.5, lc: 'dac', mLc: TS, khungC: '#5a4a40', kinh: '#4a5a60' };
    for (const [a, e] of [[6180, 6395], [6575, 7000]]) { const [w, z] = nha([a, 35.5], [e, 35.5], 8.5, cao, [['trong'], ['cua'], ['cua'], ['cua']], q); const n = Math.round(w / 3.6), L = []; for (let i = 0; i < n; i++) L.push([w * i / n, w * (i + 1) / n, i & 1 ? .4986 : 0, i & 1 ? 1 : .4986]); N.mang(b, 'c20', 0, z, L); }
    khung([6180, 35.5], [7000, 35.5]); { const w = 820 / M; maiBon(w, 8.5, 12.8, 3.1, NGOI, .7); }
    const [w, z] = nha([6395, 33.4], [6575, 33.4], 10.6, cao, [['trong'], ['dac'], ['dac'], ['dac']], q), K = luu(); N.mang(b, 'g20', 0, z, [[0, w, 0, 1]]);
    maiDoc(w, 10.6, z, 1.9, NGOI, TS); b.hop(-.3, w + .3, z - .2, z + .05, 0, .35, VS, 'b'); D.tien(w / 2, .1, z + 1, [[.42, 0], [.42, .05]], son('#c8a060'), 12); co(w / 2, .1, z + 2, 1.6);
    b.hop(-.6, w + .6, 3.35, 3.65, 0, 2.6, TS, ''); for (const s of [-.35, w + .35]) D.tien(s, 2.3, 0, [[.24, 0], [.19, .2], [.19, 3.35]], TS, 10); bienHop(-.3, w + .3, 3.7, 4.3, 2.55, 'NHIỆT LIỆT CHÀO MỪNG', '#c02a22', '#f0d84a'); for (let i = 0; i < 3; i++) b.hop(-.8, w + .8, 0, .45 - i * .15, 0, 2.6 + i * .32, ['da', '#a8a298'], ''); tra(K);
    // nhà vàng cũ một tầng, đầu hồi quay ra phố, ô tròn nổi
    const VC = ['s_mua', '#dcb264'], [w2, z2] = nha([6605, 13], [6738, 13], 10, [3.7], [['dac'], ['cua'], ['cua'], ['cua']], { m: VC, vien: son('#c89c54'), nhip: 3.2, khungC: '#5a4a38' }), K2 = luu(); maiDoc(w2, 10, z2, 1.75, ['n_do', '#8a5040'], VC); b.hop(-.1, w2 + .1, 3.55, 3.75, 0, .14, son('#c89c54'), 'b'); D.tien(w2 / 2, .02, 4.15, [[.3, 0], [.3, .02]], son('#e4c88a'), 10); bienHop(w2 * .34, w2 * .72, 1.75, 2.4, .06, 'PHÒNG THƯỜNG TRỰC', '#1f3f98', '#ffffff'); tra(K2);
    // giàn lối đi cột trắng dọc nhà cũ
    { const l = khung([6570, 12.5], [6600, 12.5]), KG = son('#dcd8cc'); b.hop(-.35, l + .2, 2.9, 3.1, -19, .4, KG, ''); for (let o = 0; o > -19; o -= 3.1) b.hop(-.12, .14, 0, 2.9, o - .13, o + .13, KG, 'd'); }
    // nhà xe mái tôn xanh
    { const l = khung([6770, 9.2], [7050, 9.2]), T = ['t_song', '#2f6a54']; b.mat([0, 2.5, 0], [l, 2.5, 0], [l, 3.3, -3], [0, 3.3, -3], T); b.mat([l, 2.5, -6], [0, 2.5, -6], [0, 3.3, -3], [l, 3.3, -3], T); b.mat([l, 2.47, 0], [0, 2.47, 0], [0, 3.27, -3], [l, 3.27, -3], T, null, .55); b.mat([0, 2.47, -6], [l, 2.47, -6], [l, 3.27, -3], [0, 3.27, -3], T, null, .55); for (let i = 0; i < 4; i++) for (const o of [-.1, -5.9]) D.tien(.1 + i * (l - .2) / 3, o, 0, [[.05, 0], [.05, 2.5]], son('#4a5a54'), 6); }
    // rào : bệ hồng xám, song sắt đen ; cổng ba trụ
    const oH = l => { b.tangZ = [0, 1.3]; b.hop(0, l, 0, .85, -.12, .12, ['s_mua', '#b8a094'], 'd'); b.hop(0, l, .85, .94, -.17, .17, son('#c8b8a8'), ''); song(l, .94, 1.85); b.hop(-.14, .14, 0, 2, -.14, .14, ['s_mua', '#b09488'], 'd'); }; rao(RAO.a20, 2.9, oH); rao(RAO.b20, 2.85, oH);
    const g = khung([6350, 6.4], [6622, 6.5]), X = d => (d - 6350) / 272 * g; for (const d of [6350, 6435, 6622]) { const s = X(d); b.hop(s - .33, s + .33, 0, 2.45, -.33, .33, ['s_nhe', '#e8dcb4'], 'd'); for (const y of [.5, 1.1, 1.7]) b.hop(s - .345, s + .345, y, y + .04, -.345, .345, son('#c8b484'), ''); b.hop(s - .4, s + .4, 2.45, 2.65, -.4, .4, son('#8a4a3a'), ''); b.hop(s - .47, s + .47, 2.65, 2.78, -.47, .47, son('#a8604c'), ''); }
    hai([[.33, .1, 0], [X(6435) - .33, .1, 0], [X(6435) - .33, 2, 0], [.33, 2, 0]], ['sat_hoa', '#22282a']); b.hop(X(6435) - .24, X(6435) + .24, 1.35, 1.85, .33, .38, son('#c8a050'), 'b'); hai([[X(6435) + .35, .1, 0], [X(6435) + .45, .1, -2.3], [X(6435) + .45, 2, -2.3], [X(6435) + .35, 2, 0]], ['sat_hoa', '#22282a']); hai([[g - .35, .1, 0], [g - .45, .1, -2.3], [g - .45, 2, -2.3], [g - .35, 2, 0]], ['sat_hoa', '#22282a']); }
  dong('bs_20');

  // ================ số 16 : nhà ba tầng ba cửa mái xanh, dãy ngang bên phải, nhà xe mái vòm, cờ trên rào
  mo(); N.vat(b, g16);
  { const T16 = ['s_nhe', '#ecd8a4'], V16 = son('#e4c890'), q = { m: T16, vien: V16, nhip: 3.7, lc: 'dac', mLc: T16, khungC: '#5a4a40', kinh: '#4a585c' }, [w, z] = nha([7050, 32], [7950, 32], 9, [4.2, 4, 4], [['hanh'], ['cua'], ['cua'], ['cua']], q), K = luu(); maiBon(w, 9, z, 2.8, NGOI, .7);
    for (const d of [7400, 7545, 7690]) { const s = (d - 7050) / 900 * w, X = son('#3a7a5c'); b.mat([s - 1.1, z + .5, -.7], [s + 1.1, z + .5, -.7], [s, z + 2, -.7], [s, z + 2, -.7], X); b.mat([s + 1.1, z + .5, -.6], [s + 1.1, z + .5, -3.4], [s, z + 2.1, -4], [s, z + 2.1, -.6], NGOI); b.mat([s - 1.1, z + .5, -3.4], [s - 1.1, z + .5, -.6], [s, z + 2.1, -.6], [s, z + 2.1, -4], NGOI); } tra(K);
    const [w2, z2] = nha([7900, 13.5], [8150, 13.5], 17, [3.9, 3.7], [['cua'], ['dac'], ['cua'], ['hanh']], { ...q, nhip: 3.2 }), K2 = luu(); b.hop(-.6, w2 + .3, z2 - .25, z2, -17.3, .6, V16, ''); b.hop(-.05, w2 + .05, z2, z2 + .7, -.15, .05, T16, 'd'); D.tien(1.6, -2.4, z2, [[.62, 0], [.62, 1.1], [.45, 1.5], [0, 1.65]], son('#b8c0c4'), 12); tra(K2);
    { const l = khung([7095, 9], [7305, 9]), s = 14, n = 12, X = i => l * i / n, Z = i => 2.3 + 1.15 * Math.sin(i / n * Math.PI), T = ['t_song', '#8a8884'], S = son('#e4e0d8'); for (let i = 0; i < n; i++) { b.mat([X(i), Z(i), 0], [X(i + 1), Z(i + 1), 0], [X(i + 1), Z(i + 1), -s], [X(i), Z(i), -s], T); b.mat([X(i + 1), Z(i + 1) - .03, 0], [X(i), Z(i) - .03, 0], [X(i), Z(i) - .03, -s], [X(i + 1), Z(i + 1) - .03, -s], T, null, .6); for (const o of [0, -4.7, -9.4, -s]) hai([[X(i), Z(i) - .2, o], [X(i + 1), Z(i + 1) - .2, o], [X(i + 1), Z(i + 1) - .08, o], [X(i), Z(i) - .08, o]], S); } for (const s0 of [.08, l - .08]) for (const o of [-.1, -4.7, -9.4, -s + .1]) D.tien(s0, o, 0, [[.06, 0], [.06, 2.3]], S, 6); }
    const oV = (l, j) => { b.tangZ = [0, 1.2]; b.hop(0, l, 0, .7, -.12, .12, ['s_mua', '#e4c07c'], 'd'); b.hop(0, l, .7, .8, -.17, .17, son('#d8a878'), ''); song(l, .8, 1.9, '#26302e'); if (j) co(.1, .12, 1.8, 1.3); }; rao(RAO.s16, 2.45, oV); { khung([7560, 6.8], [7600, 6.8]); }
    const g = khung([7565, 6.8], [7838, 6.8]); for (const s of [0, g]) { b.hop(s - .34, s + .34, 0, 2.7, -.34, .34, ['s_nhe', '#ecd8a4'], 'd'); for (const y of [.35, .95, 1.55, 2.15]) b.hop(s - .36, s + .36, y, y + .3, -.36, .36, son('#c87858'), ''); b.hop(s - .44, s + .44, 2.7, 2.9, -.44, .44, son('#c87858'), ''); } bienHop(-.3, .3, 1.15, 1.75, .4, 'TRỤ SỞ', '#1f3f98', '#ffffff'); hai([[.4, .1, 0], [2.4, .1, -.5], [2.4, 2, -.5], [.4, 2, 0]], ['sat_hoa', '#2a3432']); hai([[g - .4, .1, 0], [g - .5, .1, -2.6], [g - .5, 2, -2.6], [g - .4, 2, 0]], ['sat_hoa', '#2a3432']);
    khung([7050, 31], [7950, 31]); for (let s = .8; s < 22; s += 1.8) if (s < 10 || s > 13) bui(s, 0, 0, .42 + (Math.round(s) % 3) * .06, '#4a7a3a'); }
  dong('bs_16');

  // ================ số 45 : nhà vàng hai tầng đầu hồi quay ra phố, hành lang nhìn ra sân cây ; tường bê tông kem mũi sắt
  mo(); N.vat(b, g16);
  { const V45 = ['s_nhe', '#ecc870'], KE = son('#ecdca8'), [w, z] = nha([4255, -7.2], [3990, -7.2], 25, [4.4, 4.1], [['dac'], ['cua'], ['cua'], ['hanh']], { m: V45, vien: KE, nhip: 3.6, lc: 'dac', mLc: KE, khungC: '#4a2a28', kinh: '#4a4a44' }), K = luu(), c = w * .47; b.tangZ = [0, z];
    for (let y = .9; y < z - .4; y += .82) b.hop(0, w, y, y + .035, 0, .025, KE, 'b'); b.hop(-.02, .45, 0, z, 0, .08, KE, 'b'); b.hop(w - .45, w + .02, 0, z, 0, .08, KE, 'b'); b.hop(-.05, w + .05, 4.3, 4.5, 0, .12, KE, 'b');
    N.phu(.45, c, 0, z, .008, 'da45'); N.phu(c, w - .45, 0, z, .008, 'da45', 1); N.phu(c - .72, c + .72, .55, 3.6, .04, 'di45'); N.phu(c - .85, c + .85, 5.25, 7.35, .04, 'cua45'); b.hop(c - .95, c + .95, 5.13, 5.25, 0, .14, KE, 'b'); b.hop(c - .95, c + .95, 7.35, 7.47, 0, .22, KE, 'b'); b.hop(c - .82, c + .82, 3.6, 3.72, 0, .22, KE, 'b'); lanh(c - 1.35, 2.1); b.hop(-.75, w + .75, z - .1, z + .3, -25.6, .85, KE, ''); maiBon(w, 25, z + .3, 1.9, ['t_song', '#7a4a5c'], .5);
    { const a = c - .1, e = c + 1.4; b.hop(a, e, z + .3, z + 2, -1.6, .1, V45, ''); b.tam(a + .4, e - .4, z + .6, z + 1.7, .12, ['cua_kinh', '#4a2a28', '#8a9aa0']); b.hop(a - .2, e + .2, z + 2, z + 2.15, -1.8, .3, KE, ''); } tra(K);
    const oB = l => { b.tangZ = [0, 1.4]; b.hop(0, l, 0, .3, -.13, .13, ['s_mua', '#e0c078'], 'd'); b.hop(0, l, .3, 1.35, -.07, .07, V45, ''); N.phu(.18, l, 0, 1.35, .135, 'chan45'); const n = Math.round(l / .62); for (let i = 0; i < n; i++) { const a = .24 + (l - .3) * i / n, e = .24 + (l - .3) * (i + 1) / n - .14; b.tam(a, e, .45, 1.2, .075, son('#e8d090')); b.hop(a, e, 1.17, 1.22, .07, .1, KE, 'b'); } b.hop(0, l, 1.35, 1.48, -.14, .14, KE, ''); const k = Math.round(l / .22); for (let i = 1; i < k; i++) D.tien(l * i / k, 0, 1.48, [[.012, 0], [.012, .24], [.035, .27], [0, .45]], son('#4a5450'), 4); b.hop(0, l, 1.62, 1.65, -.015, .015, son('#4a5450'), ''); tru(0, .18, 1.7, son('#dca45c')); N.phu(-.18, .18, 0, 1.7, .185, 'tru45'); };
    rao(RAO.s45, 2.9, oB); rao(RAO.t45, 3.1, oB); const g = khung([4420, -5.5], [4300, -5.5]); for (const s of [0, g]) tru(s, .26, 2.3, son('#dca45c')); hai([[.26, .1, 0], [g / 2, .1, 0], [g / 2, 1.95, 0], [.26, 1.95, 0]], ['sat_hoa', '#1f3a34']); hai([[g / 2, .1, 0], [g - .26, .1, 0], [g - .26, 1.95, 0], [g / 2, 1.95, 0]], ['sat_hoa', '#1f3a34']); }
  dong('bs_45');

  N.dong('bs_anh');

  // ================ sân lát
  mo(); b.datKhung([W(5000, 0)[0], HE, -W(5000, 0)[1]], [1, 0, 0], [0, 0, 1], M);
  for (const [p, m] of SAN) { const Q = p.map(q => { const [x, y] = W(...q); return [(x - b.goc[0]) / M, .006, -(y + b.goc[2]) / M]; }), t = (Q[1][0] - Q[0][0]) * (Q[2][2] - Q[0][2]) - (Q[1][2] - Q[0][2]) * (Q[2][0] - Q[0][0]), R = t < 0 ? Q : [...Q].reverse(); for (let i = 1; i + 1 < R.length; i += 2) b.mat(R[0], R[i], R[i + 1], R[i + 2] || R[i + 1], m); }
  dong('bs_san');
  return chu;
}
