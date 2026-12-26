// Phố Nguyễn Văn Tố, phố Canh Nông, các công trình dựng riêng (26/12/2026) : trường THCS Ngô Gia Tự, trường mầm non, chùa Phong Hanh (tường tranh, cổng sen, mái chùa phía sau), trụ sở trắng ba tầng có lối xe giữa nhà, trụ sở trắng góc Quang Trung, trung tâm vàng cũ, khoảnh đất đang xây.
// Chỗ đứng khối nhà : ảnh vệ tinh và vách đo trên dãy ảnh dài ; hình dáng, màu : Street View 6/2025. Nhà dân xen giữa : outils/thanh_pho/nguyen_van_to.mjs.
// Toạ độ [d, o] : d = đơn vị map dọc tim đường kể từ x = -17385 (như nguyen_van_to.mjs), o = mét cách tim đường, dương = bên bắc. Đứng ngoài phố nhìn vào : s sang phải, z lên, khung.o ra phía phố.
// Đoán : mặt sau các nhà, sân trong, nhà lớp học của trường mầm non, chiều cao và các tầng mái chùa (chỉ thấy phần trên từ phố).
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { congCu } from './cong_cu.js';
import { cungGo, moLoiXe } from './via_rieng.js';
const M = 39.37, TRUC = [[-17385, 3146], [-16545, 2996], [-15341, 2910], [-12927, 2738], [-11003, 2608], [-9440, 2501], [-9003, 2470], [-8584, 2440], [-7381, 2300], [-6387, 2250], [-5607, 2207], [-5200, 2180], [-4700, 2112], [-4100, 2013], [-3600, 1927], [-3072, 1836]];
const DAI = TRUC.reduce((r, p, i) => { r.push(i ? r[i - 1] + Math.hypot(p[0] - TRUC[i - 1][0], p[1] - TRUC[i - 1][1]) : 0); return r; }, []);
const tren = d => { let i = 0; while (i < TRUC.length - 2 && DAI[i + 1] <= d) i++; const [a, b] = [TRUC[i], TRUC[i + 1]], k = (d - DAI[i]) / (DAI[i + 1] - DAI[i]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const W = (d, o) => { const [x, y] = tren(d), A = tren(d - 60), B = tren(d + 60), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [x - (B[1] - A[1]) / l * o * M, y + (B[0] - A[0]) / l * o * M]; };
const o4 = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

// ---- khu đất : khối nhà thô nằm trong đó bị bỏ
const DAT = [[[3445, 5], [5215, 5], [5400, 14.5], [5570, 50], [3445, 53]], o4(5638, 6600, 5, 35), o4(1740, 3036, -6, -21), o4(4712, 5228, -6, -23), o4(3780, 4960, -22, -54), [[8600, -4], [9790, -4], [9790, -28.5], [8420, -28.5]]];
// ---- sân lát : [đa giác lồi, vật liệu]
const GACH = ['gach_men', '#c8a898'], NHUA = ['bt_loang', '#8f8f8d'], BT = ['bt_loang', '#b4b0a6'], DATN = ['bt_loang', '#a08a70'];
const SAN = [[[[3766, 6.6], [4995, 6.6], [5000, 15], [5230, 47], [3766, 51]], GACH], [o4(5638, 5952, 6.2, 34), DATN], [o4(5952, 6395, 6.2, 24), GACH], [o4(1740, 3036, -6.5, -10.8), BT], [o4(2435, 2580, -10.8, -21), NHUA], [o4(4712, 5228, -7.2, -23), BT], [o4(3790, 4955, -23, -53), BT], [[[8668, -5], [9177, -5], [9177, -17.5], [8590, -17.5]], NHUA],
  // ngõ nhỏ, lối đi giữa hai nhà
  [o4(1571, 1652, 5.8, 19), BT], [o4(9980, 10060, 4.5, 17), BT], [o4(9713, 9793, -4.7, -17), BT], [o4(3357, 3413, -6, -18), BT], [o4(6052, 6223, -6, -18), BT]];
// ---- lối xe cắt qua vỉa hè : [bên (1 bắc, -1 nam), d0, d1, bó vỉa, cổng]
const LOI = [[1, 4436, 4622, 3.25, 6.6], [-1, 2440, 2600, 3.28, 6.4]];
// ---- cây trong sân : [d, o, mẫu, cao, tán, dày]
const CAY = [[3909, 8.6, 'cau_vua', 12.5, 6, 2], [4085, 8.6, 'cau_vua', 13, 6, 2], [4262, 8.6, 'cau_vua', 12, 6, 2], [4892, 8.6, 'la_ru', 6, 4.6, 2], [3860, 14, 'sau', 10, 9, 2], [3850, 24, 'sau', 11, 10, 2], [3870, 34, 'sau', 10, 9, 2], [3860, 44, 'sau', 10, 9, 2], [4250, 47, 'sau', 11, 11, 2], [4560, 46, 'sau', 10, 10, 2], [4720, 12, 'phuong', 9, 8, 1],
  [2385, -8.6, 'hoang_nam', 7, 3.4, 2], [2262, -8.7, 'hoang_nam', 5.6, 3, 2], [2128, -8.6, 'hoang_nam', 7.4, 3.4, 2], [1968, -8.6, 'hoang_nam', 6, 3, 2], [1800, -8.6, 'hoang_nam', 7.6, 3.6, 2],
  [5170, -10, 'sau', 10, 8, 2], [5060, -15, 'sau', 11, 9, 2], [4915, -13, 'sau', 7, 6, 2], [4800, -10, 'sau', 7, 5, 2], [4745, -16, 'sau', 9, 7, 2], [5150, -24, 'sau', 11, 10, 2], [5010, -28, 'sau', 11, 10, 2],
  [8720, -9, 'sau', 7, 6, 2], [8690, -14, 'sau', 7, 6, 2], [9110, -8, 'hoa_sua', 9, 6, 1]];
// ---- tường rào : [đường gãy từ trái sang phải khi đứng ngoài phố, cao]
const RAO = { tr1: [[3772, 6.5], [4347, 6.9]], tr2: [[4710, 6.8], [4995, 6.4]], mn: [[5952, 6.2], [6198, 6.2]], vp1: [[2422, -6.4], [1740, -6.4]], vp2: [[3036, -6.3], [2617, -6.4]], chua: [[5228, -6.8], [4712, -6.9]], goc: [[9176, -4.85], [8690, -4.85], [8664, -5.2], [8652, -6]], qt1: [[8652, -6], [8600, -13]], qt2: [[8572, -17], [8505, -27.5]] };

// ================ dọn chỗ và khối va chạm, gọi trong taiThanhPho
export const boThua = J => { const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; }, K = DAT.map(p => p.map(q => W(...q))), X = K.flat().map(p => p[0]), Y = K.flat().map(p => p[1]), h = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  for (const o of Object.values(J.cells)) o.k = o.k.filter(([x, y, w, s, a]) => { if (x < h[0] - 900 || x > h[1] + 900 || y < h[2] - 900 || y > h[3] + 900) return true; let n = 0; const c = Math.cos(a), k = Math.sin(a); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = ((i + .5) / 8 - .5) * w, q = ((j + .5) / 8 - .5) * s; if (K.some(e => trong(x + p * c - q * k, y + p * k + q * c, e))) n++; } return n < 8; }); };
export function chuanBi({ V }) {
  const K = [], lt = (p, z0, z1) => K.push(langTru({ p: p.map(q => W(...q)), z: [HE + z0 * M, HE + z1 * M] })), h = (a, b, c, d, z1, z0 = -1) => lt(o4(a, b, c, d), z0, z1);
  for (const [d, o, mau, cao, tan, day] of CAY) { const [x, y] = W(d, o); V.that?.push([Math.round(x), Math.round(y), mau, cao, tan, day]); }
  for (const [k, a, b, bo, o] of LOI) { const go = (d, e) => cungGo(W(d + e * 85, k * (bo - .1)), W(d, k * (bo + .3)), W(d, k * o)), A = go(a, -1), B = go(b, 1); K.push(...(k > 0 ? moLoiXe(V, B, A) : moLoiXe(V, A, B))); }
  for (const [p] of SAN) lt(p, -.6, .02);
  for (const k in RAO) for (let i = 0, P = RAO[k]; i + 1 < P.length; i++) { const A = W(...P[i]), B = W(...P[i + 1]), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = (B[1] - A[1]) / l * 5, v = (A[0] - B[0]) / l * 5; K.push(langTru({ p: [[A[0] - u, A[1] - v], [B[0] - u, B[1] - v], [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]], z: [HE - 20, HE + 2.2 * M] })); }
  h(3455, 3766, 6.4, 51, 11.5); lt([[5000, 15.2], [5320, 13.7], [5555, 46], [5235, 47.5]], -1, 11.5); h(4995, 5213, 6.2, 13.4, 11.5);   // Ngô Gia Tự
  for (const [a, b] of [[4347, 4366], [4425, 4448], [4620, 4643], [4692, 4710]]) h(a, b, 6.4, 7.1, 3); h(4347, 4710, 6, 8, 6, 3.1);
  h(6395, 6604, 6.1, 16, 10.8); h(5860, 6380, 25, 34, 10.6); h(6200, 6214, 6, 6.6, 3); h(6378, 6395, 6, 6.6, 3); h(5760, 5860, 10, 14, 1.2);
  h(1787, 2440, -10.8, -19.8, 11.4); h(2575, 2985, -10.8, -19.8, 11.4); h(2440, 2575, -10.3, -19.8, 12.6, 3.4);   // trụ sở trắng, chừa lối xe
  for (const d of [2422, 2606]) h(d, d + 14, -6.2, -6.7, 2.5);
  h(3950, 4750, -28, -48, 9); h(8727, 9700, -17.5, -27.5, 12); h(9177, 9713, -4.9, -17, 10.6);
  return K;
}

// ================ hình
export function dung({ sang, vN, them }) {
  const { chu, dong, khung, luu, tra, xoay, son, bong, chuV, bienHop, mat, maiBon, maiHoi, maiBang, nha, rao, tru, bui, ...C } = congCu({ W, sang, vN, them, gachSan: GACH }); let b, D; const mo = () => { [b, D] = C.mo(); };
  const DO = ['n_do', '#b4503c'], VANG = ['s_mua', '#e6c878'], VK = son('#d8b868'), TR = son('#eceae4');
  const hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  const co = (s, o, z, k = 1) => { D.tien(s, o, 0, [[.018, 0], [.015, z + .9 * k]], son('#c8b890'), 5); hai([[s, z, o], [s + .28 * k, z - .15, o + .06], [s + .22 * k, z + .62 * k, o + .06], [s, z + .85 * k, o]], son('#cc2018')); };   // cờ đỏ rủ trên hàng rào
  const cs = (lo, kinh, vien) => { for (const [a, e, p, q] of lo) { b.tam(a, e, p, q, .02, kinh); for (const [s, t] of [[a - .1, a], [e, e + .1]]) b.hop(s, t, p, q, 0, .07, vien, 'b'); b.hop(a - .1, e + .1, p - .1, p, 0, .1, vien, 'b'); b.hop(a - .12, e + .12, q, q + .1, 0, .28, vien, 'b'); } };   // cửa sổ phẳng, viền nổi
  // mái ngói hai dốc, đầu hồi quay ra phố : sống mái chạy theo chiều sâu
  const maiDoc = (w, sau, z, h, m, tuongM) => { const K = luu(); xoay(1, w, sau); maiHoi(sau, w, z, h, m, tuongM); tra(K); };

  // ================ trường THCS Ngô Gia Tự
  mo();
  { const cao = [3.8, 3.6, 3.6], q = { m: VANG, vien: VK, nhip: 3.8, khungC: '#7a5038', lc: 'dac', mLc: ['s_mua', '#dcbc6c'] };
    const [w, z] = nha([3455, 6.4], [3766, 6.4], 44.6, cao, [['dac'], ['hanh'], ['dac'], ['cua']], q), K = luu(); maiDoc(w, 44.6, z, 2.7, DO, VANG);   // dãy tây
    // đầu hồi : ô thoáng hành lang bên phải mỗi tầng, bảng đen ghi thành tích, vệt nước mưa
    for (const y of [0, 3.8, 7.4]) { const a = w - 2.35, e = w - .25; b.tam(a, e, y + (y ? .1 : 1.1), y + 3.05, .015, son('#8c7c5c')); if (y) { b.tam(a, e, y, y + .95, .03, ['s_mua', '#d4b05e']); b.hop(a - .1, e + .15, y - .18, y, 0, .35, VK, 'b'); } b.hop(e - .02, e + .23, y, y + 3.3, 0, .12, VK, 'b'); }
    b.hop(-.05, w + .05, 10.8, 11, 0, .12, VK, 'b'); b.hop(3, 5.6, .55, 2.05, .02, .08, son('#4a5450'), 'b'); chuV(3.1, 5.5, .65, 1.95, .1, 'KÍNH CHÀO QUÝ KHÁCH', '#e8e8e0', { nen: '#4a5450', phu: 'TRƯỜNG HỌC THÂN THIỆN' }); b.tam(1.2, 3, .7, 1.5, .02, son('#d8b46a')); tra(K);
    const [w2, z2] = nha([5000, 15.2], [5320, 13.7], 33, cao, [['dac'], ['cua'], ['dac'], ['hanh']], q); maiDoc(w2, 33, z2, 2.6, DO, VANG);
    const [w3, z3] = nha([4995, 6.2], [5213, 6.2], 7.2, cao, [['dac', 'cua', 'cua'], ['dac'], ['cua'], ['cua']], { ...q, khungC: '#7a3a28', kinh: '#5a6a68', nhip: 2.7 }); maiDoc(w3, 7.2, z3, 1.7, ['n_cam', '#d8703c'], VANG); b.hop(-.05, w3 + .05, 7.2, 7.42, 0, .2, VK, 'b'); }
  // cổng : bốn trụ đá nâu, ba mái ngói, biển vàng
  { const l = khung([4347, 6.9], [4710, 6.8]), DA = ['d_granit', '#6a2c26'], KE = son('#e8c890'), P = [.28, 2.22, 7.2, 9]; for (const [i, s] of P.entries()) { b.hop(s - .28, s + .28, 0, 3.1, -.28, .28, DA, 'd'); if (i === 1 || i === 2) chuV(s - .2, s + .2, .7, 2.9, .295, i === 1 ? 'DẠY TỐT' : 'HỌC TỐT', '#e8c860', { nen: '#6a2c26' }); }
    const maiN = (a, e, z, h, o0, o1) => { const m = (o0 + o1) / 2; b.mat([a - .3, z, o1], [e + .3, z, o1], [e + .1, z + h, m], [a - .1, z + h, m], DO); b.mat([e + .3, z, o0], [a - .3, z, o0], [a - .1, z + h, m], [e + .1, z + h, m], DO); b.mat([a - .3, z, o0], [a - .3, z, o1], [a - .1, z + h, m], [a - .1, z + h, m], KE); b.mat([e + .3, z, o1], [e + .3, z, o0], [e + .1, z + h, m], [e + .1, z + h, m], KE); b.hop(a - .3, e + .3, z - .12, z, o0, o1, KE, ''); };
    b.hop(0, 2.5, 3.1, 3.3, -.4, .4, KE, ''); maiN(0, 2.3, 3.42, .75, -.95, .95); b.hop(6.9, l, 3.1, 3.3, -.4, .4, KE, ''); maiN(7.1, l, 3.42, .75, -.95, .95);
    b.hop(1.95, 7.5, 3.1, 4.75, -.3, .3, KE, ''); bienHop(2.3, 7.1, 3.25, 4.6, .42, 'TRƯỜNG THCS NGÔ GIA TỰ', '#e4c078', '#b02a1c', { tren: 'UBND THÀNH PHỐ HẢI DƯƠNG' }); maiN(1.8, 7.6, 4.87, 1.15, -1.25, 1.25);
    const X = ['sat', '#3a4a40']; hai([[.56, .1, 0], [1.94, .1, 0], [1.94, 2, 0], [.56, 2, 0]], X); hai([[7.48, .1, 0], [8.72, .1, 0], [8.72, 2, 0], [7.48, 2, 0]], X); for (const [s, e] of [[2.52, .5], [6.9, -.5]]) hai([[s, .1, 0], [s + e, .1, -2.1], [s + e, 2, -2.1], [s, 2, 0]], X); }
  // hàng rào thấp vàng, song sắt, cờ, bảng
  { const oT = (l, j) => { b.tangZ = [0, 1.2]; b.hop(0, l, 0, .85, -.1, .1, VANG, 'd'); b.hop(0, l, .85, .95, -.15, .15, son('#d8c49c'), ''); hai([[.12, .95, 0], [l, .95, 0], [l, 1.85, 0], [.12, 1.85, 0]], ['sat', '#3a4440']); tru(0, .15, 2.05, ['s_mua', '#dcc08a']); if (j % 2) co(.2, .1, 1.75); };
    rao(RAO.tr1, 2.9, oT); rao(RAO.tr2, 2.4, oT);
    { const l = khung([4015, 6.45], [4285, 6.62]); bienHop(0, l, 1.15, 2.35, .3, 'TRƯỜNG HỌC THÂN THIỆN', '#e4e8ec', '#26408a', { phu: 'HỌC SINH TÍCH CỰC' }); b.hop(0, l, 2.35, 2.55, .12, .32, son('#26408a'), ''); }
    { const l = khung([4300, 6.6], [4342, 6.7]); bienHop(0, l, 1, 1.9, .3, 'PHÒNG CHÁY CHỮA CHÁY', '#2a68b8', '#ffffff'); }
    { const l = khung([4740, 6.6], [4985, 6.3]); bienHop(0, l, 1.15, 1.75, .25, 'VÌ LỢI ÍCH MƯỜI NĂM TRỒNG CÂY, VÌ LỢI ÍCH TRĂM NĂM TRỒNG NGƯỜI', '#b8242a', '#f4e4c0'); }
    khung([3790, 8.4], [4330, 8.4]); for (let s = .8; s < 13; s += 1.3) bui(s, 0, 0, .42 + (Math.round(s * 3) % 3) * .08); 
    { khung([4500, 24], [4520, 24]); D.tien(0, 0, 0, [[.8, 0], [.8, .4], [.06, .42], [.045, 9]], son('#d8dadb'), 8); hai([[.05, 7.4, 0], [1.8, 7.2, .1], [1.8, 8.5, .1], [.05, 8.8, 0]], son('#d01c1c')); } }
  dong('nvt_ngo_gia_tu');

  // ================ khoảnh đất đang xây, trường mầm non
  mo();
  { const l = khung([5640, 6.3], [5950, 6.3]); for (let i = 0; i < 8; i++) { const a = l * i / 8, e = l * (i + 1) / 8, u = i & 1 ? .12 : 0, v = i & 1 ? 0 : .12; hai([[a, 0, u], [e, 0, v], [e, 1.35 - v, v], [a, 1.35 - u, u]], ['t_song', '#dfe4e6']); }
    const g = khung([5760, 12], [5860, 12]); for (let i = 0; i < 9; i++) { const s = (i % 4) * .62, z = Math.floor(i / 4) * .55; b.hop(s, s + .56, z, z + .5, -.5 - (i % 2) * .1, 0, ['bt_loang', '#b0aca4'], ''); } D.tien(g + 1.6, -1, 0, [[1.7, 0], [1, .6], [.3, 1], [0, 1.1]], ['bt_loang', '#b89a70'], 10); }
  { const XA = son('#4a9a68'), KEM = son('#e4e8e4'), oM = (l, j) => { b.hop(0, l, 0, .6, -.1, .1, son('#a8d4b8'), 'd'); hai([[.15, .6, 0], [l, .6, 0], [l, 1.6, 0], [.15, 1.6, 0]], ['sat', '#dfe8e2']); b.hop(-.16, .16, 0, 1.85, -.16, .16, j & 1 ? XA : son('#8ac8a0'), 'd'); }; rao([[5952, 6.2], [6060, 6.2]], 1.4, oM);
    { const l = khung([6060, 6.2], [6198, 6.2]); b.hop(0, l, 0, 1.75, -.1, .1, KEM, 'd'); chuV(.6, l - .5, .45, 1.45, .12, 'TRƯỜNG MẦM NON', '#2a68c0', { nen: '#e4e8e4', phu: 'BÉ NGOAN - KHỎE - ĐẸP' }); for (const [s, z, r, m] of [[.35, .5, .2, '#2a7ac0'], [l - .3, .7, .24, '#e8783a'], [l - .2, .35, .14, '#e8c83a']]) b.tuong2 ? 0 : D.tien(s, .1, z, [[r, 0], [r, .04]], son(m), 10); }
    // cổng vòm vàng viền đỏ
    { const l = khung([6198, 6.2], [6395, 6.2]), V1 = son('#e8b82a'), D1 = son('#c8342a'); b.hop(0, .4, 0, 2.5, -.25, .25, V1, 'd'); b.hop(l - .4, l, 0, 3, -.25, .25, son('#5ab87a'), 'd'); b.hop(l - .16, l, 3, 3.3, -.25, .25, son('#3a8ac0'), ''); const n = 10, f = i => { const t = i / n; return [t * (l - .2), 2.35 + .75 * Math.sin(t * Math.PI * .62)]; }; for (let i = 0; i < n; i++) { const [a, p] = f(i), [e, q] = f(i + 1); for (const o of [.25, -.25]) { const u = o > 0 ? [[a, p - .55, o], [e, q - .55, o], [e, q, o], [a, p, o]] : [[e, q - .55, o], [a, p - .55, o], [a, p, o], [e, q, o]]; b.mat(...u, V1); } b.mat([a, p, .32], [e, q, .32], [e, q, -.32], [a, p, -.32], D1); b.mat([a, p - .02, .32], [e, q - .02, .32], [e, q, .32], [a, p, .32], D1); b.mat([a, p - .55, -.25], [e, q - .55, -.25], [e, q - .55, .25], [a, p - .55, .25], V1, null, .7); }
      hai([[.4, .1, -.05], [l - .4, .1, -.05], [l - .4, 2.1, -.05], [.4, 2.1, -.05]], ['sat', '#8a9490']); }
    // mái vòm tôn che sân
    { const l = khung([5945, 8.4], [6392, 8.4]), s = 12, n = 12, X = i => l * i / n, Z = i => 3.9 + 1.9 * Math.sin(i / n * Math.PI), T = ['t_song', '#9aa4a8'], S = son('#5a4a44'); for (let i = 0; i < n; i++) { b.mat([X(i), Z(i), 0], [X(i + 1), Z(i + 1), 0], [X(i + 1), Z(i + 1), -s], [X(i), Z(i), -s], T); b.mat([X(i + 1), Z(i + 1) - .03, 0], [X(i), Z(i) - .03, 0], [X(i), Z(i) - .03, -s], [X(i + 1), Z(i + 1) - .03, -s], T, null, .6); for (const o of [0, -4, -8, -s]) { b.mat([X(i), Z(i) - .22, o], [X(i + 1), Z(i + 1) - .22, o], [X(i + 1), Z(i + 1) - .1, o], [X(i), Z(i) - .1, o], S); b.mat([X(i + 1), Z(i + 1) - .22, o], [X(i), Z(i) - .22, o], [X(i), Z(i) - .1, o], [X(i + 1), Z(i + 1) - .1, o], S); } }
      for (const s0 of [.1, l - .1]) for (const o of [-.1, -4, -8, -s + .1]) D.tien(s0, o, 0, [[.07, 0], [.07, 3.95]], S, 6); b.hop(0, l, 3.9, 4, -.08, .02, S, ''); b.hop(.1, l * .35, 0, 2.3, -.4, -.35, ['t_song', '#c0c8ca'], ''); }
    // nhà vàng, tầng trên kính ô lưới thấy cầu thang
    { const VM = ['s_mua', '#e4c070'], [w, z] = nha([6395, 6.1], [6604, 6.1], 10, [3.7, 6.6], [['dac'], ['dac'], ['dac'], ['dac']], { m: VM, vien: VK }), K = luu(); b.tuong(0, w, 0, 3.7, .02, VM, [[.3, 1.1, 1.3, 2.9], [1.4, 3.3, 1.3, 2.9], [4.4, 4.9, 1.9, 2.4]], .12); for (const [a, e, p, q] of [[.3, 1.1, 1.3, 2.9], [1.4, 3.3, 1.3, 2.9], [4.4, 4.9, 1.9, 2.4]]) b.tam(a, e, p, q, -.08 + .1 * 0 + .025, ['cua_kinh', '#8a8478', '#5a6260']);
      b.hop(-.1, w + .1, 3.65, 3.95, 0, .35, VK, 'b'); b.tam(.1, w - .1, 3.95, 10.1, .03, ['kinh_o', '#e8e8e4', '#7a8c90']); for (let i = 0; i <= 8; i++) b.hop(.1 + (w - .2) * i / 8 - .03, .1 + (w - .2) * i / 8 + .03, 3.95, 10.1, .03, .1, TR, 'b'); for (let z1 = 4.9; z1 < 10; z1 += 1) b.hop(.1, w - .1, z1 - .02, z1 + .02, .03, .08, TR, 'b'); for (let i = 0; i < 10; i++) b.hop(1.3 + i * .36, 1.66 + i * .36, 4.2 + i * .3, 4.5 + i * .3, .032, .04, son('#c8a45a'), 'b'); maiBang(w, 10, z, VK, .5, .15); tra(K); }
    { const [w, z] = nha([5860, 25], [6380, 25], 8.6, [3.5, 3.4, 3.4], [['hanh'], ['dac'], ['cua'], ['dac']], { m: ['s_mua', '#e4c678'], vien: son('#7ab0d0'), lc: 'dac', mLc: son('#8ab8d4'), nhip: 3.4 }); maiBon(w, 8.6, z, 1.6, ['t_song', '#a85a48'], .6); } }
  dong('nvt_mam_non');

  // ================ trụ sở trắng ba tầng (nam) : hành lang trước, tháp cổng giữa nhà có lối xe chui qua
  mo();
  { const cao = [3.6, 3.5, 3.5], m = ['s_reu', '#e8e6e0'], q = { m, vien: son('#dcdad4'), nhip: 3.35, lc: 'dac', mLc: ['s_mua', '#eceae6'], khungC: '#8a6a5a' };
    for (const [a, e] of [[2985, 2575], [2440, 1787]]) { const [w, z] = nha([a, -10.8], [e, -10.8], 9, cao, [['hanh'], ['dac'], ['cua'], ['dac']], q); maiBang(w, 9, z, ['s_reu', '#dcdad2'], .7, .35); }
    const w = khung([2575, -10.8], [2440, -10.8]), K = luu(), BE = ['da', '#d8c8ac'], BM = son('#d4c4a8'), H = 3.35; b.tangZ = [0, 13]; for (const s of [-.35, w - .15]) b.hop(s, s + .5, 0, 12.9, -.2, .55, BE, 'bd'); b.hop(.1, w - .1, H, 5, -.1, .5, BE, 'b'); b.hop(.1, w - .1, 11.9, 12.9, -.1, .5, BE, ''); b.tam(.1, w - .1, 5, 11.9, .1, son('#cfc0a4')); b.tam(.6, w - .6, 5.2, 7.2, .12, ['kinh_o', '#8a5a44', '#5a5a54']);
    for (let i = 0; i < 6; i++) b.hop(.15, w - .15, 7.5 + i * .72, 7.7 + i * .72, .1, .55, son('#d8a43c'), ''); bong(H, son('#c8c0b0'), 0, w, -9, .1); b.mat([0, H, .1], [w, H, .1], [w, H, -9], [0, H, -9], son('#b8b0a0'), null, .55); for (const e of [0, 1]) { const s = e ? w : 0; e ? b.mat([s, 0, .1], [s, 0, -9], [s, H, -9], [s, H, .1], BM, null, .7) : b.mat([s, 0, -9], [s, 0, .1], [s, H, .1], [s, H, -9], BM, null, .7); } xoay(2, w, 9); b.tam(0, w, H, 11.4, 0, m); tra(K); b.hop(0, w, 10.6, 11.4, -9, 0, m, '');
    for (const [s, t] of [[.35, 'VĂN PHÒNG'], [w - 1.05, 'LƯU TRỮ']]) bienHop(s, s + .75, 4, 4.45, .62, t, '#3a3a34', '#e8c860'); for (let i = 0; i < 6; i++) { const s = .4 + i * (w - .8) / 5; b.hop(s - .012, s + .012, 5, 6.1, .5, .52, son('#c8b890'), 'd'); hai([[s, 5.5, .52], [s + .32, 5.4, .56], [s + .3, 5.85, .56], [s, 6.05, .52]], son(i === 2 ? '#d01c1c' : ['#e0c040', '#3a7ac0', '#d85a8a', '#5aa85a', '#e08a3a'][i % 5])); }
    // hàng rào : bệ vàng, song hoa sắt xám, trụ kem
    const oV = l => { b.tangZ = [0, 1.2]; b.hop(0, l, 0, .5, -.12, .12, ['s_reu', '#c8a86a'], 'd'); b.hop(0, l, .5, .58, -.16, .16, son('#b8b0a0'), ''); hai([[.18, .58, 0], [l, .58, 0], [l, 1.5, 0], [.18, 1.5, 0]], ['sat_hoa', '#8a9092']); b.hop(0, l, 1.45, 1.52, -.03, .03, son('#8a9092'), ''); tru(0, .18, 1.85, ['s_mua', '#dcd0b8']); }; rao(RAO.vp1, 3, oV); rao(RAO.vp2, 3, oV);
    const g = khung([2617, -6.4], [2422, -6.4]); for (const s of [.05, g * .74, g - .05]) { b.hop(s - .26, s + .26, 0, 2.25, -.26, .26, ['s_mua', '#d8b878'], 'd'); b.hop(s - .34, s + .34, 2.25, 2.4, -.34, .34, son('#e4d8c0'), ''); D.tien(s, 0, 2.4, [[.12, 0], [.24, .16], [.24, .3], [0, .5]], son('#e4d8c0'), 10); } hai([[g * .74 + .26, .1, 0], [g - .3, .1, 0], [g - .3, 2, 0], [g * .74 + .26, 2, 0]], ['sat_hoa', '#9aa2a6']); hai([[.3, .1, 0], [.34, .1, -2.2], [.34, 2, -2.2], [.3, 2, 0]], ['sat_hoa', '#9aa2a6']); bienHop(g * .74 - .22, g * .74 + .22, 1.2, 1.75, .32, 'CỔNG', '#2a62b8', '#ffffff');
    khung([2985, -10], [1787, -10]); for (let s = 1; s < 30; s += 1.7) if (s < 9.6 || s > 14.8) bui(s, .2, 0, .36 + (Math.round(s) % 3) * .05, '#4a7a3a'); }
  dong('nvt_tru_so');

  // ================ chùa Phong Hanh : tường tranh hoa, hai bảng thơ, vòm sen ; phía sau là chùa ba tầng mái
  mo();
  { const l = khung(...RAO.chua), n = 4, KM = ['s_mua', '#e4dcc8'], c = l * .5; b.tangZ = [0, 2.4]; b.hop(0, l, 0, 2.3, -.1, .1, KM, 'd'); b.hop(0, l, 2.3, 2.42, -.18, .18, son('#c8b890'), '');
    const T = [[.3, 2.5, 'hoa'], [2.6, 6, 'VÔ LƯỢNG ÂN TÌNH'], [6.15, 9.55, 'MỘT LÒNG HƯỚNG THIỆN'], [9.7, 12.6, 'hoa']]; for (const [a, e, t] of T) { if (t === 'hoa') { b.tam(a, e, .15, 2.2, .12, son('#a8b8d8')); b.tam(a, e, .15, .7, .125, son('#88a878')); const gx = (a + e) / 2, canh = (x0, y0, x1, y1, r) => { const u = [y1 - y0, x0 - x1], k = r / Math.hypot(...u); b.mat([x0 - u[0] * k, y0 - u[1] * k, .127], [x0 + u[0] * k, y0 + u[1] * k, .127], [x1 + u[0] * k * .4, y1 + u[1] * k * .4, .127], [x1 - u[0] * k * .4, y1 - u[1] * k * .4, .127], son('#5a4238')); }; for (const [x0, y0, x1, y1, r] of [[0, .4, .06, 1.2, .07], [.05, 1.1, -.62, 1.65, .04], [.05, 1.15, .66, 1.7, .04], [.05, 1.1, .02, 1.95, .035], [-.3, 1.38, -.85, 1.45, .025], [.35, 1.4, .9, 1.42, .025]]) canh(gx + x0, y0, gx + x1, y1, r);
      for (let i = 0; i < 210; i++) { const r = i * 2.39996, q = Math.sqrt((i + .5) / 210) * (.86 + .14 * Math.sin(i * 7.3)), x = gx + Math.cos(r) * q * (e - a) * .47, y = 1.5 + Math.sin(r) * q * .62, c = .035 + (i * 7 % 5) * .008, o = .13 + i * .00003; b.mat([x - c, y, o], [x, y - c, o], [x + c, y, o], [x, y + c, o], son(['#d8a8dc', '#e8d0ec', '#b07ac0', '#f4e8f4', '#c890d0'][i * 3 % 5])); } continue; }
      b.tam(a, e, .15, 2.2, .12, son('#e8ecec')); b.tam(a, e, .15, .34, .125, son('#7ab85a')); chuV(a + .5, e - .5, 1.78, 2.12, .13, t, '#c8662a', { nen: '#e8ecec', font: 'viet_tay' }); for (const x of [a + .3, (a + e) / 2 + .1]) for (let i = 0; i < 9; i++) b.tam(x, x + 1.1 + ((i * 5) % 4) * .08, 1.62 - i * .135, 1.65 - i * .135, .126, son('#8a92a0')); for (const s of [a, e]) b.hop(s - .03, s + .03, .1, 2.3, .1, .16, son('#b8bcc0'), 'b'); for (let i = 0; i < 6; i++) { const x = a + .4 + i * (e - a - .8) / 5; b.tam(x - .12, x + .12, .3, .46, .13, son('#e88ab0')); } }
    // vòm song đỏ, đoá sen ở giữa
    const R = 1.75, z0 = 2.42, S = son('#a8504a'), TIM = ['#8a7a98', '#a89ab4', '#746488']; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI, e = (i + 1) / 22 * Math.PI, P = (t, r) => [c + Math.cos(t) * r, z0 + .35 + Math.sin(t) * r, 0]; for (const r of [R, R + .32]) hai([P(a, r), P(e, r), P(e, r + .06), P(a, r + .06)], S); hai([P(a, R), P(a + .03, R), P(a + .03, R + .34), P(a, R + .34)], S); }
    for (let i = 0; i < 7; i++) { const t = (i + .5) / 7 * Math.PI, u = [Math.cos(t), Math.sin(t)], v = [-u[1], u[0]], p = (r, k) => [c + u[0] * r + v[0] * k, z0 + .35 + u[1] * r + v[1] * k, .03 + i * .004]; hai([p(.42, -.2), p(.8, -.27), p(1.25, 0), p(.8, .27)], son(TIM[i % 3])); } D.tron(c, z0 + .55, .45); { const n2 = 14; for (let i = 0; i < n2; i++) { const a = i / n2 * 6.2832, e = (i + 1) / n2 * 6.2832, P = t => [c + Math.cos(t) * .46, z0 + .5 + Math.sin(t) * .46, .08]; hai([[c, z0 + .5, .08], P(a), P(e), P(e)], son('#3a6ab8')); } hai([[c - .2, z0 + .28, .1], [c + .2, z0 + .28, .1], [c + .1, z0 + .75, .1], [c - .1, z0 + .75, .1]], son('#e8e4f0')); }
    for (const k of [-1, 1]) { for (let i = 0; i < 6; i++) { const a = c + k * (R + .4 + i * .26), y = z0 + .25 + Math.sin(i * 1.1) * .16, e = c + k * (R + .4 + (i + 1) * .26), y1 = z0 + .25 + Math.sin((i + 1) * 1.1) * .16; hai([[a, y, 0], [e, y1, 0], [e, y1 + .16 - i * .015, 0], [a, y + .18 - i * .015, 0]], son('#6ab0c8')); } for (const [x, y, m] of [[R + 1.6, .75, '#d87a7a'], [R + .7, 1.35, '#e0a83a'], [.75, 2.55, '#d88a7a'], [0, 2.7, '#e0b83a']]) { const s = c + k * x, z = z0 + y, r = .22; hai([[s - r, z, .05], [s, z - r, .05], [s + r, z, .05], [s, z + r, .05]], son(m)); hai([[s - r * .7, z - r * .7, .06], [s + r * .7, z - r * .7, .06], [s + r * .7, z + r * .7, .06], [s - r * .7, z + r * .7, .06]], son(m)); } } }
  // chính điện : ba tầng mái cong, tường vàng, cột đỏ
  { const w = khung([4740, -29], [3960, -29]), s0 = 19, NG = ['n_do', '#8e3c30'], GO = son('#6a2820'), VT = ['s_mua', '#d8a860'], K = luu();
    // mái bốn dốc cụt, góc vểnh : hình chữ nhật tâm (cx, -s0 / 2)
    const cx = w / 2, cy = -s0 / 2, mai = (A, B, a, e, z, h, ven) => { const n = 8, d = [[1, 0], [0, 1]]; for (const [k, L, P, l, p] of [[0, A, B, a, e], [1, B, A, e, a]]) for (const g of [1, -1]) for (let i = 0; i < n; i++) { const Q = (t, u) => { const x = t * (L + (l - L) * u) * (k ? -g : g), y = g * (P + (p - P) * u), zz = z + h * u * (.55 + .45 * u) + ven * Math.abs(t) ** 4 * (1 - u) ** 2; return k ? [cx + y, zz, cy + x] : [cx + x, zz, cy + y]; }, t0 = i / n * 2 - 1, t1 = (i + 1) / n * 2 - 1; for (let j = 0; j < 3; j++) { const u0 = j / 3, u1 = (j + 1) / 3; b.mat(Q(t0, u0), Q(t1, u0), Q(t1, u1), Q(t0, u1), NG); } const lo = v => [v[0], v[1] - .28, v[2]]; b.mat(lo(Q(t0, 0)), lo(Q(t1, 0)), Q(t1, 0), Q(t0, 0), son('#5a2a22')); for (let j = 0; j < 3; j++) b.mat(lo(Q(t1, j / 3)), lo(Q(t0, j / 3)), lo(Q(t0, (j + 1) / 3)), lo(Q(t1, (j + 1) / 3)), GO, null, .55); }
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) D.tien(cx + sx * A, cy + sy * B, z + ven - .1, [[.12, 0], [.18, .2], [.06, .5], [0, .8]], son('#a8584a'), 6); };
    const than = (A, B, z, z1, cot, zc) => { const q = [[cx - A, cy + B], [cx + A, cy + B], [cx + A, cy - B], [cx - A, cy - B]]; b.tangZ = [z, z1]; q.forEach((p, i) => { const e = q[(i + 1) % 4]; b.mat([p[0], z, p[1]], [e[0], z, e[1]], [e[0], z1, e[1]], [p[0], z1, p[1]], VT); const L = Math.hypot(e[0] - p[0], e[1] - p[1]), n = Math.max(2, Math.round(L / 3)); for (let j = 0; j < n; j++) { const f = t => [p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * t], a = f((j + .22) / n), c = f((j + .78) / n), nx = (e[1] - p[1]) / L, nz = -(e[0] - p[0]) / L, o = .04; b.mat([a[0] - nx * o, z + .25, a[1] - nz * o], [c[0] - nx * o, z + .25, c[1] - nz * o], [c[0] - nx * o, zc, c[1] - nz * o], [a[0] - nx * o, zc, a[1] - nz * o], ['cua_go', '#6a3424']); } }); if (cot) for (const sx of [-1, -.5, 0, .5, 1]) for (const sy of [-1, 1]) for (const xoayC of [0, 1]) { const x = cx + (xoayC ? sy * (A + 1.7) : sx * (A + 1.7)), y = cy + (xoayC ? sx * (B + 1.7) : sy * (B + 1.7)); D.tien(x, y, 0, [[.34, 0], [.34, .15], [.22, .2], [.22, 4.6]], son('#7a2a20'), 8); } };
    b.hop(cx - 10.4, cx + 10.4, 0, .5, cy - 10, cy + 10, ['da', '#a8a298'], 'd'); than(7.4, 7, .5, 6.6, 1, 4.1); mai(11, 10.4, 6.6, 6.2, 4.7, 2.6, .9); than(6, 5.6, 7, 9.75, 0, 8.6); mai(8.2, 7.8, 4.4, 4, 8.8, 2, .8); than(3.8, 3.4, 10.4, 12.9, 0, 11.9); mai(5.6, 5.2, 1.6, .25, 12, 2.5, .8); b.hop(cx - 1.9, cx + 1.9, 14.4, 14.75, cy - .16, cy + .16, son('#a8584a'), ''); D.tien(cx, cy, 14.7, [[.16, 0], [.34, .25], [.18, .6], [.1, 1.2], [0, 1.9]], son('#c89a4a'), 8); tra(K); }
  dong('nvt_chua');

  // ================ Canh Nông : trụ sở trắng góc Quang Trung sau rào sắt đen, trung tâm vàng cũ
  mo();
  { const m = ['s_nhe', '#eceeee'], q = { m, vien: TR, nhip: 3.5, lc: 'dac', mLc: TR, khungC: '#dfe4e6', kinh: '#4a6470' }, [w, z] = nha([9700, -17.5], [8727, -17.5], 10, [3.9, 3.6, 3.6], [['hanh'], ['cua'], ['cua'], ['cua']], q), T = ['t_song', '#6a8a9c']; maiBon(w, 10, z, 1.5, T, .5);
    const [w2, z2] = nha([9172, -12.6], [9010, -12.6], 5, [3.9, 3.6, 3.6], [['hanh'], ['hanh'], ['dac'], ['dac']], { ...q, nhip: 2 }); maiBang(w2, 5, z2, TR, .6, .2);
    { const l = khung([8990, -17.3], [8840, -17.3]); b.hop(0, l, 3.7, 4.3, 0, 2.6, TR, ''); for (const s of [.25, l - .25]) D.tien(s, 2.3, 0, [[.26, 0], [.2, .15], [.2, 3.7]], TR, 10); D.tien(l / 2, .3, 8.6, [[.5, 0], [.5, .06]], son('#d01c1c'), 14); }
    const oD = l => { b.hop(0, l, 0, .45, -.1, .1, son('#dcdcd8'), 'd'); hai([[.2, .45, 0], [l, .45, 0], [l, 1.85, 0], [.2, 1.85, 0]], ['sat', '#1f2224']); b.hop(0, l, 1.6, 1.66, -.03, .03, son('#1f2224'), ''); const n = Math.round(l / .16); for (let i = 1; i < n; i++) D.tien(l * i / n, 0, 1.85, [[.03, 0], [0, .14]], son('#1f2224'), 4); b.hop(-.24, .24, 0, 2.1, -.24, .24, TR, 'd'); b.hop(-.3, .3, 2.1, 2.2, -.3, .3, TR, ''); };
    rao(RAO.goc.slice(0, 2), 4.1, oD); rao(RAO.qt1, 3.6, oD); rao(RAO.qt2, 3.6, oD); { const l = khung([8690, -4.85], [8652, -6]); b.hop(0, l, 0, .45, -.1, .1, son('#dcdcd8'), 'd'); hai([[0, .45, 0], [l, .45, 0], [l, 1.85, 0], [0, 1.85, 0]], ['sat', '#1f2224']); }
    { const l = khung([8600, -13], [8572, -17]); for (const s of [0, l]) { b.hop(s - .35, s + .35, 0, 2.6, -.35, .35, TR, 'd'); b.hop(s - .42, s + .42, 2.6, 2.72, -.42, .42, TR, ''); } hai([[.35, .1, 0], [.4, .1, -2], [.4, 2.1, -2], [.35, 2.1, 0]], ['sat', '#1f2224']); hai([[l - .35, .1, 0], [l - .4, .1, -2], [l - .4, 2.1, -2], [l - .35, 2.1, 0]], ['sat', '#1f2224']); }
    // trung tâm vàng : tường loang nước mưa, dải ô thoáng cầu thang, ít cửa sổ
    { const V1 = ['s_loang', '#d8bc78'], cao = [3.6, 3.4, 3.4], [w3, z3] = nha([9713, -4.9], [9177, -4.9], 12, cao, [['dac'], ['cua'], ['cua'], ['cua']], { m: V1, vien: son('#c8a868'), nhip: 3.6, khungC: '#6a3a2c' }), K = luu(); let y = 0; for (const [t, h] of cao.entries()) { cs(t ? [[1.2, 2, y + 1.3, y + 2.2], [5, 6.1, y + 1, y + 2.6], [8.3, 9.4, y + 1, y + 2.6]] : [[1.4, 1.9, 1.7, 2.3], [5.4, 6, 1.7, 2.3], [9, 10.1, 1, 2.6]], ['cua_kinh', '#6a3a2c', '#4a5450'], son('#c8a868')); y += h; } b.hop(0, w3, 3.5, 3.65, 0, .1, son('#c8a868'), 'b');
      for (let i = 0; i < 34; i++) b.hop(w3 - 1.75, w3 - .35, 2.2 + i * .235, 2.32 + i * .235, .01, .07, son('#a8a498'), 'b'); b.hop(w3 - 1.85, w3 - 1.72, 2, 10.3, 0, .1, V1, 'b'); b.hop(w3 - .38, w3 - .25, 2, 10.3, 0, .1, V1, 'b'); b.tam(w3 - 1.5, w3 - .4, .7, 1.4, .02, ['bt_loang', '#b8b0a0']); maiBang(w3, 12, z3, V1, .5, .3); tra(K);
      const g = khung([9793, -5], [9713, -5]); bienHop(-.1, g + .25, 3.1, 3.95, .15, 'TRUNG TÂM GIÁO DỤC NGHỀ NGHIỆP', '#1f52b0', '#f4d84a', { tren: 'UBND THÀNH PHỐ HẢI DƯƠNG' }); bienHop(0, g, 2.45, 3.02, .12, 'TUYỂN SINH LỚP 10', '#d8e4f4', '#b8242a'); hai([[.05, .1, -.2], [g - .05, .1, -.2], [g - .05, 2.3, -.2], [.05, 2.3, -.2]], ['sat', '#5a6468']); } }
  dong('cn_co_quan');

  // ================ sân lát
  mo(); b.datKhung([W(4500, 0)[0], HE, -W(4500, 0)[1]], [1, 0, 0], [0, 0, 1], M);
  for (const [p, m] of SAN) { const Q = p.map(q => { const [x, y] = W(...q); return [(x - b.goc[0]) / M, .006, -(y + b.goc[2]) / M]; }), t = (Q[1][0] - Q[0][0]) * (Q[2][2] - Q[0][2]) - (Q[1][2] - Q[0][2]) * (Q[2][0] - Q[0][0]), R = t < 0 ? Q : [...Q].reverse(); for (let i = 1; i + 1 < R.length; i += 2) b.mat(R[0], R[i], R[i + 1], R[i + 2] || R[i + 1], m); }
  dong('nvt_san');
  return chu;
}
