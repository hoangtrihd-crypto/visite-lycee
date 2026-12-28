// Đường Hồng Quang, đợt hai (28/12/2026) : Thành ủy, tòa kem năm tầng (phòng giao dịch), Vietinbank, bến xe khách, trường THCS Trần Phú (tây) ; KSFinance, khu đang phá dỡ và nhà trắng ba tầng (đông).
// Số đo : bề ngang theo mái trên ảnh vệ tinh, chiều cao và nhịp cửa theo Street View 6/2025. Toạ độ [d, o] như hong_quang.js. Đoán : mặt sau, mặt bên khuất, sân trong trường.
// Tấm bề mặt ChatGPT : ảnh cg_hq_… nếu có, chưa có thì dùng vật liệu thường. Không ghi số điện thoại lên biển.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { coAnh } from '../nha/nha.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { W, khoiNha } from './hong_quang.js';
const M = 39.37;
// [đầu trái, đầu phải khi đứng ngoài nhìn vào, sâu, cao]
const NHA = {
  bd: [[7960, 23.5], [8625, 23.5], 14, 12.2],
  tu: [[9470, 31], [10785, 31], 17, 15.6], kem: [[8650, 26], [9365, 26], 17, 17], vt: [[21240, 30], [22010, 30], 9, 14.4],
  bx: [[25880, 33], [27330, 33], 11.5, 7.4], tpA: [[16355, 21.5], [16660, 21.5], 30, 10], tpB: [[16700, 23.5], [17115, 23.5], 38, 10.6], tpC: [[18505, 21.5], [18845, 21.5], 19, 10.6],
  ks: [[6845, -14.9], [6005, -14.9], 8.5, 8.2], pd: [[14500, -37], [13400, -37], 12, 10.5], tr: [[15090, -18.5], [14655, -18.5], 9.5, 11.5],
};
// sân phải trống : khối thô ở đây chỉ là xe đỗ hay tán cây trên ảnh vệ tinh
const SAN = [[[7850, 18], [8640, 18], 6], [[25100, 17.5], [27440, 17.5], 14.5], [[16110, 18], [18840, 18], 40], [[15180, -15.5], [13360, -15.5], 44], [[20900, 17.5], [21900, 17.5], 12.5], [[8620, 18], [10780, 18], 12]];
const RAO = { bd: [[8085, 17.7], [8455, 17.7]], kem1: [[8640, 17.7], [8800, 17.7]], kem2: [[8925, 17.7], [9440, 17.7]], tu: [[9830, 17.7], [10700, 17.7]], vt: [[20900, 17], [21600, 17]], bx: [[25385, 17], [27400, 17]], tp1: [[16105, 17.7], [17800, 17.7]], tp2: [[18290, 17.7], [18850, 17.7]] };
export const boThua = J => boKhoiTho(J, [...Object.values(NHA), ...SAN].map(e => khoiNha(e)[0]));
// hoa giấy uốn tán sau rào Thành ủy : cây hoa tím hồng cỡ nhỏ
const CAY = [...[9880, 10010, 10170, 10330, 10480, 10620].map((d, i) => [d, 19.5, 'bang_lang_hoa', 2.7 + (i % 3) * .2, 3 + (i % 2) * .4, 1]), [9395, 24, 'hoang_nam', 9.5, 2.2, 2], [9395, 27, 'hoang_nam', 10, 2.2, 2], [9400, 30, 'hoang_nam', 9.6, 2.2, 2], [9400, 33.5, 'hoang_nam', 10.4, 2.4, 2], [9405, 37, 'hoang_nam', 9.8, 2.2, 2], [9405, 41, 'hoang_nam', 10, 2.3, 2], [10860, 24, 'sau', 11, 9, 2], [10870, 34, 'sau', 13, 11, 2],
  [21080, 24, 'sau', 9, 9, 2], [21150, 31, 'nhan', 7, 7, 2],
  [16690, 20, 'sau', 14, 12, 2], [17010, 20.5, 'sau', 15, 13, 2], [17230, 22, 'sau', 13, 11, 2], [17330, 30, 'phuong', 11, 10, 2], [17620, 23, 'cau_vua', 11, 5, 2], [17960, 31, 'cau_vua', 12, 5, 2], [17700, 36, 'bang', 9, 9, 2], [18080, 38, 'phuong', 10, 10, 2], [18300, 24, 'sau', 11, 9, 2], [18390, 21, 'cau_vua', 12, 5, 2], [18470, 20, 'cau_vua', 13, 5.5, 2],
  [13700, -18.5, 'cau_vua', 12, 6, 2], [14020, -18.5, 'cau_vua', 13, 6.5, 2], [14480, -18.5, 'cau_vua', 12, 6, 2], [14820, -16.6, 'cau_vua', 12, 6, 2], [13480, -30, 'bang', 7, 7, 2]];
// xe khách đỗ trong bến : [d tâm, o mép ngoài (m), mẫu màu]
const XE = [[25640, 24, 0], [26030, 23.2, 1], [26440, 24.1, 2], [25700, 28.2, 3]];
// bụi quanh sân : [d, o, bán kính]
const BUI = [[8860, 18.7, .5], [9180, 18.6, .42], [21890, 18.6, .7]];
export function chuanBi({ V }) {
  if (V.that) for (const [d, o, m, h, t, k] of CAY) { const [x, y] = W(d, o); V.that.push([Math.round(x), Math.round(y), m, h, t, k]); }
  if (V.dao?.bui) for (const [d, o, r] of BUI) { const [x, y] = W(d, o); V.dao.bui.push([x, y, r]); }
  const K = [...Object.values(NHA), ...XE.map(([d, o]) => [[d - 175, o], [d + 175, o], 2.45, 3]), [[9960, 26.6], [10295, 26.6], .7, 4], [[8925, 21.4], [9090, 21.4], 4.6, 2.6]].map(khoiNha);
  for (const [k, [P, Q]] of Object.entries(RAO)) K.push(khoiNha([P, Q, .26, k === 'bx' ? 2.4 : 2]));
  return K.map(([p, z0, z1]) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] }));
}
export function dung({ sang, vN, them }) {
  const C = congCu({ W, sang, vN, them }), { khung, luu, tra, xoay, son, bong, chuV, bienHop, mat, maiBon, maiHoi, maiBang, rao } = C, anhs = []; let b, D;
  const mo = () => { [b, D] = C.mo(); }, dong = t => { anhs.push(...b.anh); C.dong(t); }, hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  const dan = (ten, s0, s1, z0, z1, o, cat = [0, 0, 1, 1]) => { const t = 'cg_hq_' + ten; if (!coAnh(t)) return false; const [a, c, e, d] = cat; b.manh([[s0, z0, o], [s1, z0, o], [s1, z1, o], [s0, z1, o]], t, [[a, c], [e, c], [e, d], [a, d]], [1, 1, 1, 1]); return true; };
  const doi = (s, o, z = 0) => { const [g, r, n, t] = luu(); b.datKhung([g[0] + (r[0] * s + n[0] * o) * t, g[1] + z * t, g[2] + (r[2] * s + n[2] * o) * t], r, n, t); }, trong = f => { const K = luu(), z = b.tangZ; f(); tra(K); b.tangZ = z; };
  const song = (a, e, z0, z1, m, buoc = .14, r = .012) => { const n = Math.max(2, Math.round((e - a) / buoc)); b.nho(() => { for (let i = 1; i < n; i++) { const x = a + (e - a) * i / n; b.hop(x - r, x + r, z0, z1, -r, r, m, 'td'); } }); for (const z of [z0 + .08, z1 - .14]) b.hop(a, e, z, z + .04, -.02, .02, m, ''); };
  const o = (a, e, c, d, k, g = 0) => b.tam(a, e, c, d, g - .13, k), tuong = (a, e, z0, z1, g, m, lo, k) => { b.tuong(a, e, z0, z1, g, m, lo.map(q => q.slice(0, 4)), .14); for (const q of lo) o(q[0], q[1], q[2], q[3], q[4] || k, g); };
  const hop4 = (w, sau, f) => { const K = luu(); for (let i = 0; i < 4; i++) { tra(K); f(i, xoay(i, w, sau)); } tra(K); };
  // cờ treo cột nghiêng, sao hoặc búa liềm giản lược
  const co = (s, z, g, sao, huong) => { b.nho(() => hai([[s - .02, z - .5, g], [s + .02, z - .5, g], [s + huong * .35 + .02, z + 1.5, g + .8], [s + huong * .35 - .02, z + 1.5, g + .8]], son('#d8dadc'))); const x = s + huong * .3, y = g + .7; hai([[x, z + .25, y], [x + huong * 1.5, z - .15, y + .25], [x + huong * 1.5, z + .85, y + .25], [x, z + 1.3, y]], son('#cf2018')); const cx = x + huong * .75, cz = z + .57; const v = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? .1 : .26) * (sao ? 1 : .8); return [cx + Math.cos(a) * r, cz + Math.sin(a) * r, y + .16]; }); D.tamGiac(v, son('#f6d32a')); };
  // cổng xếp inox
  const congXep = (a, e, h, m = son('#c9cccb')) => { const n = Math.max(3, Math.round((e - a) / .42)); b.nho(() => { for (let i = 0; i < n; i++) { const x = a + (e - a) * i / n, y = a + (e - a) * (i + 1) / n; for (const g of [-.09, .09]) b.hop(x - .02, x + .02, .06, h, g - .02, g + .02, m, 'd'); for (const z of [.2, h * .55]) { hai([[x, z, 0], [x + .03, z, 0], [y + .03, z + h * .36, 0], [y, z + h * .36, 0]], m); hai([[x, z + h * .36, 0], [x + .03, z + h * .36, 0], [y + .03, z, 0], [y, z, 0]], m); } } }); };

  // ================ Thành ủy : hai cánh nhô có nẹp gạch sẫm, khối giữa vách kính, sảnh cột đôi
  mo();
  { const [P, Q, sau, H] = NHA.tu, w = khung(P, Q), K = luu(), X = ['s_nhe', '#f1f2f1'], G = ['gach', '#5c5250'], DA = ['d_granit', '#3e3e42'], KH = ['kinh_o', '#5a5450', '#8a8474'], CH = ['cua_chop', '#3c3a3a'], F = 3.45, Z = [1.15, 4.6, 8.05, 11.5, 14.95], c = 9.1, l0 = 14, l1 = w - 14, gi = w / 2;
    // cửa sổ khung vàng xám bốn ô
    const cua = (x, r, z, g, k = KH) => { const a = x - r, e = x + r; if (!dan('TU_cua', a, e, z, z + 2, g + .02)) { b.tam(a, e, z, z + 2, g + .015, k); } b.hop(a - .06, e + .06, z - .1, z, g, g + .1, son('#d8d8d6'), 'b'); };
    b.tangZ = [0, H];
    // thân chính lùi, ba mặt còn lại
    b.tam(0, w, 0, H - .4, -.02, X);
    { tra(K); hop4(w, sau, (i, l) => { if (!i) return; b.tam(0, l, 0, 1.15, .03, DA); b.tangZ = [0, H]; mat(l, [[1.15, 'dac'], [F, 'cua'], [F, 'cua'], [F, 'cua'], [F, 'cua']], { m: X, vien: son('#dcdedd'), nhip: 4, khungC: '#5a5450', kinh: '#6a6c64' }); b.tam(0, l, Z[4], H, 0, X); }); tra(K); }
    // cánh hai bên : nhô 1,3 m
    for (const [a, e] of [[0, c], [w - c, w]]) { b.tangZ = [0, H]; b.hop(a, e, 1.15, H, -.02, 1.3, X, ''); b.hop(a - .04, e + .04, 0, 1.15, -.02, 1.36, DA, '');
      const m = (a + e) / 2; b.hop(m - 2.75, m - 1.95, 1.7, 14.1, 1.3, 1.36, G, 'b'); b.hop(m + 1.95, m + 2.75, 1.7, 14.1, 1.3, 1.36, G, 'b'); b.tam(m - .95, m + .95, 1.7, 14.1, 1.31, G);
      for (const x of [m - 1.35, m + 1.35]) b.hop(x - .4, x + .4, 1.2, 14.6, 1.3, 1.62, X, 'd'); for (const x of [a + .45, e - .45]) b.hop(x - .4, x + .4, 1.2, 14.6, 1.3, 1.5, X, 'd');
      for (let f = 0; f < 4; f++) cua(m, .85, Z[f] + .75, 1.32); }
    // hai khoảng lùi : ba tầng nẹp gạch, tầng trên là hiên có cột
    for (const [a, e] of [[c, l0], [l1, w - c]]) { b.tam(a, e, 0, 1.15, .03, DA); b.hop(a, e, 11.1, 11.7, -.02, .5, X, ''); for (let f = 0; f < 3; f++) for (const x of [a + (e - a) * .27, a + (e - a) * .75]) { b.tam(x - .95, x + .95, Z[f] + 2.7, Z[f + 1] + .65, .012, G); cua(x, .95, Z[f] + .7, .01, CH); } b.tam(a + (e - a) * .27 - .95, a + (e - a) * .27 + .95, 1.15, Z[0] + .7, .012, G); b.tam(a + (e - a) * .75 - .95, a + (e - a) * .75 + .95, 1.15, Z[0] + .7, .012, G);
      for (const x of [a + .3, (a + e) / 2, e - .3]) b.hop(x - .2, x + .2, 1.15, H - .4, .01, .34, X, 'd'); for (const x of [a + 1.3, e - 1.3]) cua(x, .75, 12.3, .01); b.hop(a, e, 11.7, 12.5, .38, .48, X, 'd'); }
    // mái đua, lan can con tiện chữ nhật
    b.tangZ = [H - .4, H + 1.9]; const dua = (a, e, g) => { b.hop(a, e, H - .55, H - .2, -1, g, X, ''); b.hop(a - .25, e + .25, H - .2, H + .1, -1, g + .28, son('#d6d8d8'), ''); };
    dua(-.7, c + .5, 2.1); dua(w - c - .5, w + .7, 2.1); dua(c, l0, .9); dua(l1, w - c, .9);
    b.hop(-.7, w + .7, H - .5, H + .1, -sau - .7, -.5, X, ''); bong(H + .12, ['bt_loang', '#a8a498'], 0, w, -sau, 0);
    const lanCan = (a, e, g) => { b.hop(a, e, H + .1, H + .3, g - .12, g + .12, X, 'd'); b.nho(() => { const n = Math.round((e - a) / .36); for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n; b.hop(x - .06, x + .06, H + .3, H + 1.05, g - .06, g + .06, X, 'td'); } }); b.hop(a - .05, e + .05, H + 1.05, H + 1.25, g - .16, g + .16, X, ''); for (const x of [a, (a + e) / 2, e]) b.hop(x - .22, x + .22, H + .1, H + 1.3, g - .2, g + .2, X, 'd'); };
    lanCan(.1, c - .3, 1.3); lanCan(w - c + .3, w - .1, 1.3); lanCan(c + .2, l0 - .3, .3); lanCan(l1 + .3, w - c - .2, .3); { tra(K); hop4(w, sau, (i, l) => i && lanCan(.2, l - .2, -.2)); tra(K); }
    // mái ngói đỏ, dãy tấm pin
    { trong(() => { doi(4, -3); maiBon(w - 8, sau - 6, H + .7, 2.6, ['n_do', '#a8483a'], .2); }); b.nho(() => { for (let i = 0; i < 6; i++) { const x = 8 + i * 3; hai([[x, H + 1.35, -4.1], [x + 2.6, H + 1.35, -4.1], [x + 2.6, H + 2.9, -6.8], [x, H + 2.9, -6.8]], son('#26304a')); } }); }
    // khối giữa : hai trụ, vách kính nâu, huy hiệu, mũ mái
    b.tangZ = [0, 18.4]; b.hop(l0, l1, 0, 17.6, -3, 1.9, X, 'd'); b.hop(l0 - .5, l1 + .5, 17.6, 17.95, -3.4, 2.5, X, ''); b.hop(l0 - .85, l1 + .85, 17.95, 18.3, -3.7, 2.9, son('#d6d8d8'), '');
    { const a = gi - 1.75, e = gi + 1.75; if (!dan('TU_kinh', a, e, 5.4, 15.2, 1.93)) { b.tam(a, e, 5.4, 15.2, 1.92, son('#6e5a50')); b.nho(() => { for (let r = 0; r < 8; r++) for (let q = 0; q < 4; q++) { const x = a + q * .875, z = 5.4 + r * 1.225; b.tam(x + .035, x + .84, z + .035, z + 1.19, 1.93, ['kinh', ['#5a5558', '#665c58', '#74584c', '#524e52'][(r * 3 + q * 5) % 4]]); } }); } }
    const tron = (r, m, g) => D.tamGiac(D.tron(gi, 16.35, r, 24).map(q => [...q, g]), m); tron(.66, son('#d8b23a'), 1.93); tron(.58, son('#b81e1c'), 1.95);
    { const V = son('#f3cf3a'); hai([[gi - .3, 16.05, 1.98], [gi - .2, 15.97, 1.98], [gi + .26, 16.5, 1.98], [gi + .16, 16.6, 1.98]], V); hai([[gi - .02, 16.65, 1.98], [gi + .14, 16.78, 1.98], [gi + .36, 16.52, 1.98], [gi + .2, 16.4, 1.98]], V); for (let i = 0; i < 8; i++) { const f = t => { const a = -2.2 + t * .5; return [[gi + Math.cos(a) * .4, 16.35 + Math.sin(a) * .4], [gi + Math.cos(a) * (.4 - .11 * Math.sin((t + .4) / 8.8 * Math.PI)), 16.35 + Math.sin(a) * (.4 - .11 * Math.sin((t + .4) / 8.8 * Math.PI))]]; }, [p, q] = f(i), [r, s] = f(i + 1); hai([[...p, 1.98], [...r, 1.98], [...s, 1.98], [...q, 1.98]], V); } }
    // sảnh : mái phẳng, bốn cột đôi, bậc thềm đá, cửa kính
    b.tangZ = [0, 5.4]; b.hop(l0 - 2.3, l1 + 2.3, 4.55, 5.3, 1.9, 6.4, X, ''); b.hop(l0 - 2.5, l1 + 2.5, 5.12, 5.36, 1.9, 6.6, son('#d2d4d4'), ''); for (const x of [l0 - 1.6, l0 - .7, l1 + .7, l1 + 1.6]) { b.hop(x - .3, x + .3, 0, 4.55, 5.3, 5.9, X, 'dt'); b.tam(x - .09, x + .09, .4, 4.4, 5.91, son('#4a4a4c')); }
    for (let i = 0; i < 6; i++) b.hop(l0 - 1.2, l1 + 1.2, i * .19, (i + 1) * .19, 1.9, 5.2 - i * .32, ['d_granit', '#6a6664'], 'bd'); b.tam(l0 + .6, l1 - .6, 1.15, 4.4, 1.93, ['cua_kinh', '#8a8c8c', '#2c3432']); b.tam(l0 + 1.6, l1 - 1.6, 1.15, 3.5, 1.95, ['cua_kinh', '#b8babb', '#3c4644']);
    co(l0 - 1.3, 7.6, 1.6, false, 1); co(l1 + 1.2, 7.8, 1.6, true, 1); }
  dong('hq_thanh_uy');

  // ================ tường rào Thành ủy, bốt gác, cổng xếp
  mo();
  { const KE = ['s_nhe', '#e6dcc0'], MU = son('#d4c7a4'), XA = son('#4a4e50');
    rao(RAO.tu, 3.7, (l, j, n) => { b.tangZ = [0, 2]; b.hop(0, l, 0, .55, -.12, .12, KE, 'd'); if (j) { b.hop(.3, l - .3, .55, .62, -.15, .15, MU, ''); song(.3, l - .3, .62, 1.55, XA, .13); } else b.hop(-.1, l - .3, 0, 2.2, -.18, .18, KE, 'd'); for (const x of j === n - 1 ? [0, l] : [0]) { b.hop(x - .3, x + .3, 0, 1.85, -.22, .22, KE, 'd'); b.hop(x - .36, x + .36, 1.85, 1.97, -.28, .28, MU, ''); }
      if (!j) { b.hop(.2, l - .5, .75, 2, .18, .22, son('#f2f2ec'), ''); chuV(.3, l - .6, 1.4, 1.9, .235, 'THÀNH ỦY', '#8a7434', { nen: '#f2f2ec' }); chuV(.3, l - .6, .95, 1.4, .235, 'HẢI DƯƠNG', '#8a7434', { nen: '#f2f2ec' }); chuV(.5, l - .8, .78, .93, .235, 'ĐƯỜNG HỒNG QUANG', '#8a7434', { nen: '#f2f2ec' }); } });
    // bốt gác mái phẳng trắng bên trái cổng
    { const l = khung([9462, 21.4], [9590, 21.4]); b.tangZ = [0, 3]; hop4(l, 3, (i, q) => { b.tam(0, q, 0, 2.6, 0, KE); b.tam(.3, q - .3, 1, 2.2, .02, ['cua_kinh', '#dfe2e2', '#44545a']); }); b.hop(-.9, l + 1.8, 2.6, 2.95, -3.6, 1.1, son('#eceeed'), ''); b.hop(l + 1.3, l + 1.6, 0, 2.6, .5, .8, KE, 'dt'); }
    { const l = khung([9560, 17.7], [9820, 17.7]); b.tangZ = [0, 2]; congXep(.3, l * .62, 1.45); b.hop(l * .62, l * .62 + .35, 0, 1.3, -.2, .2, son('#d8a020'), 'd'); for (const x of [0, l]) b.hop(x - .25, x + .25, 0, 1.9, -.25, .25, KE, 'd'); } }
  // ================ rào tòa kem : trụ kem, song đen, đèn cầu trắng
  { const T = ['s_nhe', '#ead9ae'], DE = son('#2c3234'), tru = x => { b.hop(x - .2, x + .2, 0, 1.9, -.2, .2, T, 'd'); b.hop(x - .27, x + .27, 1.9, 2.02, -.27, .27, son('#d8c593'), ''); b.hop(x - .13, x + .13, 2.02, 2.12, -.13, .13, T, 'd'); };
    for (const k of ['kem1', 'kem2']) rao(RAO[k], 3.2, (l, j, n) => { b.tangZ = [0, 2]; b.hop(.2, l - .2, 0, .4, -.1, .1, T, 'd'); song(.2, l - .2, .4, 1.55, DE, .13); tru(0); if (j === n - 1) tru(l); });
    { const l = khung([8800, 17.7], [8925, 17.7]); congXep(.2, l - .2, 1.4, son('#b8b0a0')); } { khung([8640, 17.7], [8800, 17.7]); b.hop(-.42, .34, 0, 2.2, -.38, .38, ['s_nhe', '#efeadb'], 'd'); b.hop(-.52, .44, 2.2, 2.35, -.48, .48, son('#e2dac4'), ''); D.tien(-.04, 0, 2.35, [[.1, 0], [.12, .08], [.27, .22], [.32, .42], [.24, .62], [0, .72]], son('#fbfbf6'), 12); } }
  dong('hq_thanh_uy_rao');

  // ================ số 5 : ngân hàng BIDV và Bảo Minh, ốp tấm nhôm, như ảnh tháng 7/2017
  mo();
  { const [P, Q, sau, H] = NHA.bd, w = khung(P, Q), X1 = 4.5, X2 = 10.75, KEM = ['s_loang', '#d8cfb4'], TR = son('#e6e9e8'), XL = son('#8fb4d2'), XT = son('#c9d2cf'), XD = son('#22398f'), DO = son('#c8161d'), CK = ['cua_kinh', '#e8eae8', '#2c3436'], MACH = son('#aab4b6'), MD = son('#e8b8b4');
    const o4 = (q, m, g) => b.mat([...q[0], g], [...q[1], g], [...q[2], g], [...q[3], g], m), thoi = (x, z, r, m, g) => o4([[x, z - r], [x + r, z], [x, z + r], [x - r, z]], m, g);
    // hông, lưng : tường vữa cũ
    hop4(w, sau, (i, l) => { if (!i) return; b.tangZ = [0, H]; const lo = []; for (let x = 2.4; x < l - 2.5; x += 3.6) lo.push([x, x + 1.5, 1.2, 2.8], [x, x + 1.5, 4.8, 6.6], [x, x + 1.5, 8.4, 10.2]); tuong(0, l, 0, H - .3, 0, ['s_mua', '#ddd5bd'], lo, CK); b.hop(-.05, l + .05, H - .75, H - .3, 0, .12, KEM, ''); });
    bong(H - .5, ['bt_loang', '#a8a294'], .2, w - .2, -sau + .2, -1.5); b.tangZ = [0, H];
    // cánh trái lùi : ô nhôm xanh nhạt viền ngoài, trắng xám ở giữa
    { const g = -1.3, cot = [0, 1, 1.9, 2.8, 3.7, X1], Z = [0, 1.55, 3.1, 4.45, 5.8, 7.15, 8.5, 9.85, 11]; for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) b.tam(cot[i], cot[i + 1], Z[j], Z[j + 1], g, i && i < 4 && j > 1 && j < 7 ? XT : XL); b.nho(() => { for (const x of cot.slice(1, 5)) b.tam(x - .012, x + .012, 0, 11, g + .01, MACH); for (const z of Z.slice(1, 8)) b.tam(0, X1, z - .012, z + .012, g + .01, MACH); }); b.hop(-.12, X1, 11, 11.92, g - .3, .06, KEM, ''); b.mat([0, 0, -1.5], [0, 0, g], [0, 11, g], [0, 11, -1.5], XL); b.mat([X1, 0, g], [X1, 0, 0], [X1, 12, 0], [X1, 12, g], TR); }
    // tấm biển lớn BIDV nhô trước cửa
    b.hop(X1 - .05, X2, 3.3, 11.5, -.9, .12, TR, ''); b.tam(X1 - .05, X2, 3.82, 5.12, .13, XD); o4([[X2 - .75, 5.12], [X2, 4.55], [X2, 5.12], [X2, 5.12]], DO, .14); b.tam(X1 - .05, X2, 3.76, 3.84, .14, DO);
    chuV(X1 + .25, X2 - .45, 4.12, 4.85, .15, 'NGÂN HÀNG TMCP ĐẦU TƯ VÀ PHÁT TRIỂN VIỆT NAM', '#ffffff', { nen: '#22398f' }); chuV(X1 + 1.5, X2 - 1.5, 3.42, 3.7, .135, 'HỒNG QUANG - TP HẢI DƯƠNG', '#3a4048', { nen: '#e6e9e8' });
    chuV(X1 + .7, X2 - .9, 5.75, 7.75, .135, 'BIDV', '#22398f', { nen: '#e6e9e8' });
    { const x = X1 + 2.95, z = 9.15; thoi(x, z, 1.32, DO, .135); thoi(x, z, 1.24, TR, .14); const q = (a, m, g) => o4(a.map(([u, v]) => [x + u, z + v]), m, g); q([[0, -1.06], [1.06, 0], [.62, .06], [0, -.5]], DO, .15); q([[-1.06, 0], [0, -1.06], [0, -.5], [-.62, .06]], DO, .15); q([[-.2, -.35], [.22, -.35], [.22, .85], [-.2, .85]], DO, .155); q([[-.46, .02], [-.26, -.14], [-.26, .62], [-.46, .62]], XD, .15); q([[.28, -.14], [.5, .06], [.56, .34], [.28, .34]], XD, .15); q([[.28, .34], [.56, .34], [.46, .6], [.28, .64]], XD, .15); }
    b.nho(() => { for (const z of [6, 7.8, 9.6]) b.tam(X1, X2, z - .006, z + .006, .131, son('#d4d8d8')); });
    // tầng trệt dưới biển : tấm trắng, cổng vòm xanh ngày hội, cửa kính tối
    { const g = -.9, a = 6.85, e = 10.1, m = (a + e) / 2; b.tam(X1, X2, 0, 3.3, g, TR); b.nho(() => { for (const x of [5.55, 6.6]) b.tam(x - .01, x + .01, 0, 3.3, g + .01, MACH); b.tam(X1, X2, 1.64, 1.66, g + .01, MACH); });
      b.hop(a, e, 0, 2.75, g, g + .22, son('#3f86c6'), 'b'); D.tamGiac(D.tron(m, 2.62, .72, 18).map(q => [...q, g + .225]), son('#3f86c6')); D.tamGiac(D.tron(m, 2.82, .34, 14).map(q => [...q, g + .235]), son('#eef4f8')); chuV(m - .3, m + .3, 2.7, 2.95, g + .245, '60', '#c8161d', { nen: '#eef4f8' });
      b.tam(a + .42, e - .42, 0, 2.2, g + .23, ['cua_kinh', '#3a4a58', '#1c2224']); b.hop(m - .02, m + .02, 0, 2.2, g + .23, g + .26, son('#8a9296'), ''); b.tam(5.75, 6.25, 1.2, 2, g + .02, XD); b.hop(X1, X2, 0, .12, g, .9, ['gach_men', '#a8584a'], 'b'); }
    // cánh phải Bảo Minh : ô nhôm đỏ mạch trắng
    { const a = X2, e = w; b.hop(a, e, 3.35, 11.5, -.9, .05, DO, ''); b.nho(() => { for (let i = 1; i < 5; i++) { const x = a + (e - a) * i / 5; b.tam(x - .014, x + .014, 5.6, 11.5, .06, MD); } for (const z of [5.6, 7.07, 8.55, 10.02]) b.tam(a, e, z - .014, z + .014, .06, MD); });
      const x = a + (e - a) * .48; b.hop(x - .95, x + .95, 8, 10.3, .05, .2, TR, 'b'); const L = (q, m, g) => o4(q.map(([u, v]) => [x + u, 9.25 + v]), m, g), XA = son('#2f8a4a'), HO = son('#b01f56');
      L([[0, -.42], [.34, .02], [.26, .42], [0, .8]], HO, .21); L([[0, -.42], [0, .8], [-.26, .42], [-.34, .02]], HO, .21); for (const k of [1, -1]) { const q = [[[.05 * k, -.62], [.62 * k, -.5], [.46 * k, -.2], [.05 * k, -.46]], [[.62 * k, -.5], [.78 * k, .35], [.62 * k, .3], [.46 * k, -.2]]]; for (const y of q) L(k > 0 ? y : [...y].reverse(), XA, .205); } chuV(x - .82, x + .82, 8.08, 8.5, .21, 'BẢO MINH', '#b01f28', { nen: '#e6e9e8' });
      b.hop(a + .3, a + 1.15, 4.05, 5.2, .05, .12, TR, 'b'); o4([[a + .72, 4.4], [a + .95, 4.7], [a + .72, 5.05], [a + .49, 4.7]], HO, .13); b.tam(a, e, 3.85, 4.02, .07, TR);
      chuV(a + 1.7, e - .4, 4.95, 5.3, .07, 'TỔNG CÔNG TY CỔ PHẦN BẢO MINH', '#ffffff', { nen: '#c8161d' }); chuV(a + 1.4, e - .3, 4.2, 4.85, .07, 'BẢO MINH HẢI DƯƠNG', '#ffffff', { nen: '#c8161d' });
      const g = -.9; tuong(a, e, 0, 3.35, g, DO, [[a + .35, a + 2.35, .75, 3], [a + 3, e - .55, .12, 2.9]], CK); b.hop(a, e, 0, .12, g, 1.2, ['gach_men', '#a8584a'], 'b'); b.mat([e, 0, g], [e, 0, 0], [e, 3.35, 0], [e, 3.35, g], DO); }
    b.hop(X1 - .15, w + .1, 11.5, H, -1.2, .35, KEM, ''); }
  { khung([7990, 17.6], [8640, 17.6]); bong(.014, ['gach_men', '#9a5a48'], 0, 650 / M, -5.4, 0); }
  // rào thấp trụ kem hoa văn, băng rôn xanh ; trụ cổng bên trái
  { const T = ['s_mua', '#e2d8bb'], MU = son('#d6cbac'), DE = son('#3a3a38'), tru = (x, h = 1.75, r = .22) => { b.hop(x - r, x + r, 0, h, -r, r, T, 'd'); b.hop(x - r - .07, x + r + .07, h, h + .14, -r - .07, r + .07, MU, ''); };
    rao(RAO.bd, 3.2, (l, j, n) => { b.tangZ = [0, 2]; b.hop(.2, l - .2, 0, .55, -.11, .11, T, 'd'); b.hop(.2, l - .2, .5, .6, -.15, .15, MU, ''); b.nho(() => { for (const x of [l * .3, l * .7]) b.hop(x - .5, x + .5, .15, .42, .1, .14, MU, 'b'); }); song(.2, l - .2, .6, 1.6, DE, .14); tru(0); if (j === n - 1) tru(l, 2, .28);
      if (!j) { b.hop(.7, l + .2, .75, 1.75, .24, .26, son('#1f4aa8'), ''); chuV(1, l - .1, 1.15, 1.6, .27, 'TỐT NHẤT VIỆT NAM', '#ffffff', { nen: '#1f4aa8' }); } });
    { const l = khung([7990, 17.7], [8075, 17.7]); b.tangZ = [0, 2.2]; b.hop(0, l, .012, .02, -.4, .4, ['gach_men', '#9a5a48'], ''); } }
  dong('hq_bidv');

  // ================ tòa kem năm tầng : tầng trệt để xe, cầu thang ngoài lên sảnh cột ốp nhôm
  mo();
  { const [P, Q, sau, H] = NHA.kem, w = khung(P, Q), K = luu(), T = ['s_mua', '#ecd9a6'], T2 = son('#e2cd96'), NAU = ['gach_men', '#7a3a2c'], KH = ['cua_kinh', '#f0efe8', '#4c5a5a'], Z = [0, 2.8, 6.1, 9.4, 12.7], a0 = 3.4, e0 = w - 3.7, XAM = ['son', '#b9bcbc'];
    // hông, lưng : hai dải cửa đứng, tầng trên cửa nhỏ
    hop4(w, sau, (i, l) => { if (!i) return; b.tangZ = [0, H]; if (i === 2) { const z = mat(l, [[2.8, 'dac'], [3.3, 'cua'], [3.3, 'cua'], [3.3, 'cua'], [4.3, 'dac']], { m: T, vien: T2, kinh: '#4c5a5a', khungC: '#f0efe8' }); return z; } const lo = []; for (const x of [2.2, l / 2, l - 2.6]) for (let f = 1; f < 5; f++) lo.push([x - .6, x + .6, Z[f] + .9, Z[f] + 2.5]); tuong(0, l, 0, H, 0, T, lo, KH); for (const [a, e, z] of lo) b.hop(a - .08, e + .08, z - .1, z, 0, .1, T2, 'b'); if (i === 1) for (const f of [1, 2, 3]) b.hop(l / 2 + 1.2, l / 2 + 2.1, Z[f] + .6, Z[f] + 1.2, .05, .4, son('#e2e2dc'), 'b'); });
    // hai trụ tường ngoài cùng, vát lên đỉnh
    b.tangZ = [0, H]; tuong(0, a0, 0, H - .5, 0, T, [[1, 2.3, 3.7, 5.3], [.4, 3, .1, 2.3, ['sat', '#a8a498']]], KH); tuong(e0, w, 0, H, 0, T, [[e0 + 2.1, e0 + 2.95, 4, 6.2], [e0 + 2.1, e0 + 2.95, 6.5, 8.7], [e0 + 2.1, e0 + 2.95, 9.6, 12], [e0 + .5, w - .4, 1, 2.3]], KH);
    // tầng trệt giữa : cửa cuốn, trụ gạch nâu
    b.tangZ = [0, 2.8]; tuong(a0, e0, 0, 2.8, 0, T, [[a0 + .5, a0 + 3.3, .05, 2.35, ['sat', '#a9a79e']], [e0 - 3.2, e0 - .4, .05, 2.35, ['sat', '#a9a79e']]], KH); for (const x of [a0, a0 + 3.8, e0 - 3.7, e0]) b.hop(x - .22, x + .22, 0, 2.8, 0, .16, NAU, 'bd');
    // tầng một : cửa chính sau sảnh ; tầng hai : băng cửa trắng ; tầng ba : cửa nhỏ sau biển
    const m = (a0 + e0) / 2; b.tangZ = [2.8, 6.1]; tuong(a0, e0, 2.8, 6.1, 0, T, [[a0 + .4, a0 + 3, 3.7, 5.3], [m - 1.3, m + 1.3, 2.85, 5.4, ['cua_kinh', '#c8cccc', '#3a4646']], [e0 - 3, e0 - .4, 3.7, 5.3]], KH);
    b.tangZ = [6.1, 9.4]; tuong(a0, e0, 6.1, 9.4, 0, T, [[a0 + .3, a0 + 3.2, 7, 8.9], [m - 1.7, m + 1.7, 7, 8.9], [e0 - 3.2, e0 - .3, 7, 8.9]], ['kinh_o', '#f2f1ea', '#55645f']); b.hop(a0, e0, 8.95, 9.1, 0, .35, T2, 'b');
    b.tangZ = [9.4, 12.7]; tuong(a0, e0, 9.4, 12.2, 0, T, [[a0 + .8, a0 + 2.1, 10.5, 11.6], [m - .8, m + .8, 10.5, 11.6], [e0 - 2.1, e0 - .8, 10.5, 11.6]], KH); b.hop(a0, e0, 11.9, 12.05, 0, .3, T2, 'b');
    // hiên tầng bốn, mái bản dày nghiêng nhẹ
    b.tangZ = [12.2, H]; b.hop(a0, e0, 12.2, 13.5, -.15, .5, T, ''); tuong(a0, e0, 12.7, 15.3, -2.2, T, [[a0 + .9, a0 + 2.3, 13.4, 14.6], [m - .8, m + .8, 13.4, 14.6], [e0 - 2.4, e0 - 1, 13.4, 14.6]], KH); b.mat([a0, 12.7, -2.2], [a0, 12.7, 0], [a0, 15.3, 0], [a0, 15.3, -2.2], T); b.mat([e0, 12.7, 0], [e0, 12.7, -2.2], [e0, 15.3, -2.2], [e0, 15.3, 0], T); bong(12.72, ['gach_men', '#b8a088'], a0, e0, -2.2, 0);
    b.hop(a0 - .02, e0 + .02, 15.3, H - .1, -2.4, .75, T, ''); b.hop(-.1, w + .1, H - .12, H + .08, -sau - .1, .1, T2, ''); bong(H + .1, ['n_do', '#a03c30'], .3, w - .3, -sau + .3, -2.6);
    // sảnh : hai cột ốp nhôm xám, mái dày, cầu thang gạch nâu
    b.tangZ = [0, 7]; b.hop(m - 2.9, m + 2.9, 5.95, 6.75, 0, 4.7, XAM, ''); b.nho(() => { for (const x of [m - 1.4, m, m + 1.4]) b.tam(x - .012, x + .012, 5.95, 6.75, 4.71, son('#8e9292')); }); for (const x of [m - 1.75, m + 1.75]) { b.hop(x - .36, x + .36, 0, 5.95, 3.5, 4.2, XAM, 'dt'); b.nho(() => { for (const z of [1.5, 3, 4.5]) b.hop(x - .37, x + .37, z, z + .025, 3.49, 4.21, son('#8e9292'), ''); }); }
    for (let i = 0; i < 15; i++) { const y = 2.8 * (i + 1) / 15; b.hop(m - 1.35, m + 1.35, 0, y, 1 + (14 - i) * .28, 1 + (15 - i) * .28, NAU, 'bd'); } b.hop(m - 2.8, m + 2.8, 2.6, 2.8, 0, 1, NAU, '');
    for (const x of [m - 1.4, m + 1.4]) { const I = son('#a87c48'); hai([[x, .75, 5.2], [x, 3.6, 1], [x, 3.68, 1], [x, .83, 5.2]], I); b.nho(() => { for (let i = 0; i < 9; i++) { const t = i / 8, y = 5.2 - 4.2 * t, z = 2.8 * t; b.hop(x - .02, x + .02, z, z + .8, y - .02, y + .02, I, 'td'); } }); D.tien(x, 5.25, 0, [[.06, 0], [.06, .85], [.1, .9], [0, 1.02]], I, 8); }
    // biển xanh dài tên ngân hàng (không số điện thoại)
    b.hop(a0 + .2, e0 - .2, 9.15, 10.35, .06, .2, son('#2060b4'), ''); chuV(a0 + 1.6, e0 - .8, 9.86, 10.26, .215, 'NGÂN HÀNG PHÁT TRIỂN VIỆT NAM', '#e8f0fa', { nen: '#2060b4' }); chuV(a0 + 1.5, e0 - .7, 9.22, 9.82, .215, 'PHÒNG GIAO DỊCH HẢI DƯƠNG', '#ffffff', { nen: '#2060b4' }); D.tamGiac(D.tron(a0 + .85, 9.75, .4, 14).map(q => [...q, .215]), son('#e8f0fa')); D.tamGiac(D.tron(a0 + .85, 9.75, .28, 14).map(q => [...q, .225]), son('#2060b4')); }
  dong('hq_toa_kem');

  // ================ Vietinbank : khung trắng, bảy cột kính cao, sảnh mái ngói mỏng
  mo();
  { const [P, Q, sau, H] = NHA.vt, w = khung(P, Q), X = ['s_mua', '#eeede6'], KH = ['kinh_o', '#3c4042', '#6d787a'], XM = son('#5a6062'), BC = [[.8, 2.15], [2.75, 4.7], [5.3, 7.3], [7.9, 9.9], [10.5, 12.5], [13.1, 15.1], [15.9, 18.2]];
    hop4(w, sau, (i, l) => { if (!i) return; b.tangZ = [0, H]; const lo = [], n = i === 2 ? 6 : 3; for (let j = 0; j < n; j++) lo.push([l * (j + .25) / n, l * (j + .75) / n, 4.7, 11.8]); tuong(0, l, 0, H, 0, X, lo, KH); for (const q of lo) b.hop(q[0], q[1], 7.9, 8.5, -.12, -.04, son('#c4c8c6'), 'b'); });
    b.tangZ = [0, H]; const lo = [...BC.map(([a, e]) => [a, e, 4.7, 11.9]), [.8, 2.15, .5, 3.5], [2.75, 4.7, .5, 3.5], [13.3, 15.1, .5, 3.5], [15.9, 18.2, .5, 3.5], [5.6, 12.4, .15, 3.3, son('#8f8a82')]]; tuong(0, w, 0, H, 0, X, lo, KH);
    b.nho(() => { for (const [a, e] of BC) { b.hop(a, e, 7.9, 8.55, -.12, -.03, son('#d8dcd8'), 'b'); for (const z of [9.6, 6.3]) b.hop(a, e, z, z + .06, -.12, -.06, XM, ''); b.hop((a + e) / 2 - .035, (a + e) / 2 + .035, 4.7, 11.9, -.12, -.06, XM, ''); for (let x = a + .12; x < e; x += .14) b.hop(x - .01, x + .01, 4.75, 5.5, -.1, -.08, son('#b8bcbc'), 'td'); } });
    for (const x of [2.45, 5, 7.6, 10.2, 12.8, 15.5]) b.hop(x - .22, x + .22, 0, 12.2, 0, .14, X, 'bd'); b.hop(-.05, w + .05, 4, 4.35, 0, .16, X, 'b');
    b.hop(-.12, w + .12, H - .3, H, -sau - .12, .22, son('#e2e0d6'), ''); bong(H - .1, ['t_song', '#a89c84'], .4, w - .4, -sau + .4, -.4);
    // băng xanh nhạt trên đầu
    b.hop(5, 14.8, 12.25, 14.15, .02, .2, son('#8fc4e2'), ''); chuV(8.2, 12.4, 12.85, 13.75, .215, 'VietinBank', '#1a4f94', { nen: '#8fc4e2' }); chuV(9.2, 12.4, 12.45, 12.75, .215, 'Nâng giá trị cuộc sống', '#1a4f94', { nen: '#8fc4e2' }); D.tamGiac(D.tron(13.2, 13.4, .42, 16).map(q => [...q, .215]), son('#1a4f94')); D.tamGiac(D.tron(13.2, 13.52, .17, 12).map(q => [...q, .225]), son('#d8322c'));
    // sảnh : bản mái, rìa ngói đỏ sẫm, bậc thềm, biển trên vách
    b.hop(4.7, 13.4, 3.55, 4.05, 0, 3.2, X, ''); b.mat([4.5, 4.05, 3.4], [13.6, 4.05, 3.4], [13.6, 4.5, 0], [4.5, 4.5, 0], ['n_do', '#6e3038']); b.hop(4.5, 13.6, 4, 4.08, 3.3, 3.42, son('#5e2a30'), ''); for (const x of [5.2, 12.9]) b.hop(x - .2, x + .2, 0, 3.55, 2.6, 3, X, 'dt'); b.hop(4.7, 13.4, 0, .15, 0, 3.4, ['d_granit', '#8a8680'], 'bd');
    chuV(7, 10.6, 1.75, 2.5, -.11, 'VietinBank', '#22365c', { nen: '#8f8a82' }); D.tamGiac(D.tron(11.2, 2.25, .36, 14).map(q => [...q, -.1]), son('#22365c')); D.tamGiac(D.tron(11.2, 2.35, .14, 10).map(q => [...q, -.09]), son('#d8322c')); b.nho(() => { for (const x of [.6, 6.4, 13.6, w - .4]) b.hop(x - .16, x + .16, H, H + .3, -.3, 0, son('#2a2c2e'), ''); });
    // rào : chân gạch đỏ, trụ trắng, song xám ; trụ cổng đá xám có đèn, cổng xếp
    rao(RAO.vt, 3.3, (l, j, n) => { b.tangZ = [0, 2]; b.hop(0, l, 0, .55, -.12, .12, ['gach', '#9a4e40'], 'd'); song(.15, l - .15, .55, 1.95, son('#b4b8b8'), .15, .016); for (const x of j === n - 1 ? [0, l] : [0]) { b.hop(x - .14, x + .14, 0, 2.05, -.14, .14, X, 'd'); } });
    { const l = khung([21620, 17], [21850, 17]), DX = ['da', '#a09c98']; b.tangZ = [0, 2.6]; for (const x of [0, l]) { b.hop(x - .4, x + .4, 0, 2.4, -.4, .4, DX, 'd'); b.hop(x - .5, x + .5, 2.4, 2.52, -.5, .5, son('#c8c4be'), ''); b.nho(() => { for (const y of [-.22, .22]) D.tien(x + y, 0, 2.52, [[.05, 0], [.12, .1], [.12, .22], [0, .32]], son('#f6f4ea'), 8); }); } song(.45, l * .34, .1, 1.6, son('#c4c8c8'), .13); b.hop(l * .34, l * .34 + .3, 0, 1.5, -.18, .18, son('#5a5648'), 'd'); congXep(l * .34 + .35, l - .45, 1.5, son('#d2c8a4')); } }
  dong('hq_vietinbank');

  // ================ bến xe khách : tường vàng cũ mốc đen, lam đứng tầng hai, mái đua, chữ trên nóc
  mo();
  { const [P, Q, sau, H] = NHA.bx, w = khung(P, Q), V = ['s_loang', '#d6b160'], MOC = ['s_reu', '#8c7c58'], VA = ['s_mua', '#e8bc4c'], KH = ['cua_kinh', '#4a4438', '#2e3432'], LAM = ['s_loang', '#cfc8b4'];
    hop4(w, sau, (i, l) => { if (!i) return; b.tangZ = [0, H]; const lo = []; for (let x = 1.6; x < l - 2; x += 3.4) lo.push([x, x + 1.8, 4.6, 5.8], [x, x + 1.8, 1, 2.4]); tuong(0, l, 0, H, 0, V, lo, KH); });
    // tầng trệt lùi 2,6 m dưới mái đua, cột chữ V đầu nam
    b.tangZ = [0, 3]; { const lo = []; for (let i = 0; i < 9; i++) { const x = .9 + i * 4; lo.push(i % 3 === 1 ? [x, x + 2.4, .05, 2.5, ['cua_go_kinh', '#5a4030', '#2a2e2c']] : [x, x + 2.6, 1, 2.4]); } tuong(0, w, 0, 3, -2.6, VA, lo, KH); b.tam(0, w, 0, .4, -2.58, son('#a8482e')); b.mat([0, 0, -2.6], [0, 0, 0], [0, 3, 0], [0, 3, -2.6], VA); b.mat([w, 0, 0], [w, 0, -2.6], [w, 3, -2.6], [w, 3, 0], VA); }
    b.mat([0, 3, -2.6], [w, 3, -2.6], [w, 3, .9], [0, 3, .9], son('#b0a488'), null, .7); b.hop(-.1, w + .1, 3, 3.95, 0, .95, MOC, ''); bong(3.97, ['bt_loang', '#7c7664'], 0, w, 0, .9);
    for (let i = 0; i <= 9; i++) { const x = Math.min(w - .2, .2 + i * w / 9); b.hop(x - .16, x + .16, 0, 3, -.5, -.18, VA, 'dt'); } for (const y of [-1, 1]) hai([[-.02 + .9, 0, .2], [1.2, 0, .2], [1.05 + y * 1 + .15, 3, .2], [1.05 + y * 1 - .15, 3, .2]], VA);
    // tầng hai : dải cửa sâu, lam bê tông đứng
    b.tangZ = [3.9, H]; b.tuong(0, w, 3.9, H, 0, V, [[.9, w - 3.4, 4.25, 6]], .5); b.tam(.9, w - 3.4, 4.25, 6, -.5, son('#4a4436')); b.nho(() => { for (let x = 1.4, i = 0; x < w - 4.6; x += 2.1, i++) if (i % 7 !== 2) b.tam(x, x + 1.3, 4.6, 5.85, -.48, KH); });
    for (let x = 1, i = 0; x < w - 3.5; x += .62, i++) if (i % 11 !== 7) b.hop(x - .05, x + .05, 4.2, 6.05, -.45, .22, LAM, 'td'); b.hop(.8, w - 3.3, 6, 6.15, 0, .3, MOC, 'b'); b.hop(.8, w - 3.3, 4.1, 4.25, 0, .3, MOC, 'b');
    // vệt mốc chảy, nóc tường, khúc giữa cao hơn mang chữ
    b.hop(-.08, w + .08, H - .22, H + .02, -sau - .05, .12, MOC, ''); const a = 6.2, e = 19; b.hop(a, e, H, H + .45, -.5, .1, MOC, 'd'); chuV(a + .3, e - .3, H + .5, H + 1.25, .05, 'BẾN XE KHÁCH HẢI DƯƠNG', '#a8281e', { nen: 'khong' }); chuV(e - .3, a + .3, H + .5, H + 1.25, .02, 'BẾN XE KHÁCH HẢI DƯƠNG', '#6e2018', { nen: 'khong' }); b.nho(() => { for (let x = a + .7; x < e; x += 1) b.hop(x - .02, x + .02, H + .4, H + 1, -.06, -.02, son('#5a3a30'), 'd'); });
    maiHoi(w, sau, H - .1, 1.4, ['t_song', '#b8523a'], V, -.4);
    // cờ đuôi nheo nhiều màu, biển, điều hòa đầu bắc
    ['#e88a2a', '#e04a8a', '#e8e4b0', '#d8322c', '#4a4aa8', '#4aa84a', '#c83a3a'].forEach((m, i) => { const x = 8 + i * 1.3; b.nho(() => { b.hop(x - .015, x + .015, 3.9, 7, .5, .53, son('#d0d0cc'), 'd'); hai([[x, 6.1, .52], [x + .32, 6.35, .6], [x + .32, 6.6, .6], [x, 6.95, .52]], son(m)); }); });
    bienHop(w - 3.3, w + .1, 4.7, 6.6, .16, 'TAXI RẠNG ĐÔNG', '#b8322c', '#f4ecd8'); b.hop(w - 1.6, w - .7, 3.95, 4.55, .1, .5, son('#dcdcd4'), ''); 
    // khu nhà nhỏ mái ngói sẫm phía nam, nhà chờ mái cong
    { const l = khung([25560, 36], [25780, 36]); b.tangZ = [0, 3]; hop4(l, 6, (i, q) => { b.tam(0, q, 0, 2.8, 0, VA); if (!i) for (const x of [.6, 2.4, 4.1]) b.tam(x, x + 1.1, .6, 2.3, .02, KH); }); maiBon(l, 6, 2.8, 1.7, ['n_do', '#6e3a34'], .7); }
    { const l = khung([25150, 52], [25640, 52]), CO = ['s_mua', '#d8b058']; b.tangZ = [0, 3.8]; b.hop(-.3, l + .3, 3.3, 3.75, -5, 1, CO, ''); for (let i = 0; i <= 3; i++) for (const y of [-4, 0]) b.hop(l * i / 3 - .18, l * i / 3 + .18, 0, 3.3, y - .18, y + .18, CO, 'dt'); } }
  dong('hq_ben_xe');
  // xe khách : thân trắng, dải xanh, kính sẫm, bốn bánh ; dài 9 m
  mo();
  for (const [d, y, k] of XE) { const l = khung([d - 175, y], [d + 175, y]), r = 2.45, [M1, M2, M3] = [['#eef1f0', '#2a5cae', '#4a9a4a'], ['#e9edf0', '#1f4f9c', '#3f8a48'], ['#f1f1ea', '#3a78c0', '#58a040'], ['#e8eef0', '#2458a4', '#d8a428']][k], L0 = son('#1c1d20'), KX = ['kinh', '#28343a']; b.tangZ = [0, 3.1];
    b.hop(0, l, .42, .95, -r, 0, son(M3), ''); b.hop(0, l, .95, 1.55, -r, 0, son(M2), ''); b.hop(.03, l - .03, 1.55, 2.95, -r + .02, -.02, son(M1), 'd'); b.hop(1.2, l - .9, 2.95, 3.12, -r + .35, -.35, son('#e4e6e2'), 'd'); b.hop(0, l, .28, .42, -r + .1, -.1, L0, '');
    for (const [q, h] of [[.012, 1], [-r - .012, -1]]) { const n = 6, c = (l - 1.6) / n; for (let i = 0; i < n; i++) { const a = 1.2 + c * i + .05, e = a + c - .1, f = [[a, 1.62, q], [e, 1.62, q], [e, 2.55, q], [a, 2.55, q]]; h > 0 ? b.mat(...f, KX) : b.mat(f[1], f[0], f[3], f[2], KX); }
      for (const x of [1.75, l - 2]) { const v = D.tron(x, .46, .46, 16).map(t => [...t, q * 1.6]), u = D.tron(x, .46, .24, 10).map(t => [...t, q * 2.4]); D.tamGiac(h > 0 ? v : v.reverse(), L0); D.tamGiac(h > 0 ? u : u.reverse(), son('#b8bcbe')); } }
    chuV(1.4, l - 1.2, 2.62, 2.88, .012, ['HẢI DƯƠNG - LAI CÁCH - PHỐ NỐI', 'HẢI DƯƠNG - NINH GIANG', 'HẢI DƯƠNG - CHÍ LINH - SAO ĐỎ', 'HẢI DƯƠNG - THANH HÀ'][k], '#c82a22', { nen: M1 });
    // đầu xe : kính lái lớn, đèn ; đuôi
    b.mat([-.012, 1.35, -r + .12], [-.012, 1.35, -.12], [-.012, 2.7, -.2], [-.012, 2.7, -r + .2], KX); b.mat([l + .012, 1.75, -.25], [l + .012, 1.75, -r + .25], [l + .012, 2.6, -r + .25], [l + .012, 2.6, -.25], KX); for (const y1 of [-.35, -r + .35]) { b.hop(-.03, 0, .7, .92, y1 - .16, y1 + .16, son('#f4f2e4'), ''); b.hop(l, l + .03, .75, 1.05, y1 - .1, y1 + .1, son('#b8241e'), ''); } b.hop(-.12, 0, .3, .55, -r, 0, son('#2a2c30'), '');
    b.nho(() => { for (const y1 of [.12, -r - .12]) { b.hop(-.22, -.16, 1.7, 2.15, y1 - .09, y1 + .09, L0, ''); hai([[-.18, 2.1, y1], [.2, 2.5, y1 * .6 - (y1 < 0 ? r * .4 : 0)], [.2, 2.54, y1 * .6 - (y1 < 0 ? r * .4 : 0)], [-.18, 2.14, y1]], L0); } }); }
  dong('hq_xe_khach');
  mo();
  { const V = ['s_reu', '#c8a660'], SX = son('#c8ccc8'), DO = ['gach_men', '#7a2226'];
    rao(RAO.bx, 3.6, (l, j, n) => { b.tangZ = [0, 2.4]; b.hop(0, l, 0, .85, -.14, .14, V, 'd'); b.hop(0, l, .85, .93, -.17, .17, ['s_reu', '#b89a5c'], ''); song(.12, l - .12, .93, 2.15, SX, .17, .018); for (const x of j === n - 1 ? [0, l] : [0]) { b.hop(x - .24, x + .24, 0, .95, -.2, .2, V, 'd'); b.hop(x - .1, x + .1, .95, 2.35, -.1, .1, ['be_tong', '#a8a498'], 'd'); } });
    { const l = khung([25085, 17], [25370, 17]); b.tangZ = [0, 3]; for (const x of [0, l]) { b.hop(x - .45, x + .45, 0, 2.7, -.45, .45, DO, 'd'); b.hop(x - .52, x + .52, 2.7, 2.82, -.52, .52, son('#5e1a1e'), ''); } bienHop(-.4, .4, 1.3, 1.9, .6, 'BẾN XE', '#1f4fa0', '#ffffff'); }
    // pa nô tuyên truyền cạnh rào
    { const l = khung([26880, 16.6], [27190, 16.6]), DP = son('#8a2a22'); b.tangZ = [0, 4]; for (const x of [1, l - 1]) b.hop(x - .07, x + .07, 0, 1.2, -.07, .07, DP, 'd'); b.hop(0, l, 1.1, 4.1, -.08, .08, son('#e8eeea'), ''); const N = (z0, z1, m, g = .09) => b.tam(.06, l - .06, z0, z1, g, son(m)); N(3.2, 4.04, '#c8e4d8'); N(1.7, 3.2, '#8ac46a'); N(2.5, 3.2, '#a8d4ec', .092); N(1.16, 1.7, '#e87a30'); chuV(.3, l - .3, 3.62, 3.98, .1, 'ĐẢNG BỘ, CHÍNH QUYỀN VÀ NHÂN DÂN CHUNG TAY XÂY DỰNG', '#c0281e', { nen: '#c8e4d8' }); chuV(.3, l - .3, 3.24, 3.6, .1, 'THÀNH PHỐ XANH, THÔNG MINH, THÂN THIỆN', '#c0281e', { nen: '#c8e4d8' }); b.nho(() => { for (let i = 0; i < 15; i++) { const x = .4 + i * .5, h = .25 + (i * 7 % 5) * .1; b.tam(x, x + .34, 2.05, 2.05 + h, .095, son(['#f2f4f4', '#d0dce4', '#e4d8c4'][i % 3])); } }); } }
  dong('hq_ben_xe_rao');

  // ================ trường THCS Trần Phú : ba dãy đầu hồi ra phố, cổng khung nâu, tường tên đỏ
  mo();
  { const KE = ['s_mua', '#ece2bc'], VA = ['s_mua', '#ecc668'], VI = son('#e2d6a4'), q = { nhip: 3.6, khungC: '#7a5a3a', kinh: '#4a5452', lc: 'sat_hoa', mLc: son('#d8c890') };
    const day = (k, m, hanh, mai, mm) => { const [A, B, sau] = NHA[k], w = khung(A, B); hop4(w, sau, (i, l) => mat(l, [[3.5, i === hanh ? 'hanh' : i % 2 ? 'cua' : 'dac'], [3.4, i === hanh ? 'hanh' : i % 2 ? 'cua' : 'dac'], [3.4, i === hanh ? 'hanh' : i % 2 ? 'cua' : 'dac']], { ...q, m, vien: VI, mLc: m })); return [w, sau, mai, mm]; };
    // mái hai dốc, nóc chạy vào trong
    const mai = (w, sau, z, h, m, tm) => { const r = .6, u = (sau + 2 * r) / 1.2; b.hop(-r, w + r, z - .3, z + .02, -sau - r, r, VI, ''); b.mat([-r, z, -sau - r], [-r, z, r], [w / 2, z + h, r], [w / 2, z + h, -sau - r], m, [[0, 0], [u, 0], [u, 4], [0, 4]]); b.mat([w + r, z, r], [w + r, z, -sau - r], [w / 2, z + h, -sau - r], [w / 2, z + h, r], m, [[0, 0], [u, 0], [u, 4], [0, 4]]); for (const [y, s] of [[.02, 1], [-sau - .02, -1]]) { const t = [[0, z], [w, z], [w / 2, z + h * .9], [w / 2, z + h * .9]].map(([a, c]) => [a, c, y]); s > 0 ? b.mat(...t, tm) : b.mat(t[1], t[0], t[3], t[2], tm); } };
    { const [w, sau] = day('tpA', KE, 1); mai(w, sau, 10.3, 1.7, ['t_song', '#a03a36'], KE); }
    { const [w, sau] = day('tpB', KE, 1); mai(w, sau, 10.3, 2, ['n_do', '#d86440'], KE); }
    { const [w, sau] = day('tpC', VA, 3); mai(w, sau, 10.3, 2, ['n_do', '#d0683e'], VA); }
    // cầu thang ngoài trời của dãy nam
    { const w = khung([16660, 24], [16700, 24]); khung([16665, 22.6], [16900, 22.6]); for (let i = 0; i < 12; i++) b.hop(i * .3, (i + 1) * .3, 0, 3.5 - i * .29, -1.3, 0, ['bt_loang', '#b8b09c'], 'd'); b.nho(() => { for (let i = 0; i < 12; i++) for (const y of [-1.25, -.05]) b.hop(i * .3 + .1, i * .3 + .2, 3.5 - i * .29, 4.35 - i * .29, y - .04, y + .04, KE, 'd'); }); for (const y of [-1.25, -.05]) hai([[0, 4.3, y], [3.6, .85, y], [3.6, 1, y], [0, 4.45, y]], KE); }
    // rào : chân tường vàng kem, song xám uốn
    for (const k of ['tp1', 'tp2']) rao(RAO[k], 3.3, (l, j, n) => { b.tangZ = [0, 2]; b.hop(0, l, 0, .65, -.12, .12, ['s_mua', '#e6c876'], 'd'); song(.08, l - .08, .65, 1.9, son('#a4aaae'), .15, .015); b.nho(() => { for (let x = .4; x < l - .4; x += .6) hai([[x, 1.1, .02], [x + .3, 1.4, .02], [x + .3, 1.44, .02], [x, 1.14, .02]], son('#a4aaae')); }); for (const x of j === n - 1 ? [0, l] : [0]) b.hop(x - .07, x + .07, .65, 2.05, -.07, .07, son('#8e9498'), 'd'); });
    // bảng khẩu hiệu treo rào
    { const l = khung([18300, 17.55], [18400, 17.55]); b.tam(.1, l - .1, .75, 1.75, 0, son('#4a9ad8')); chuV(.3, l - .3, 1.2, 1.6, .01, 'TRƯỜNG HỌC', '#ffffff', { nen: '#4a9ad8' }); chuV(.3, l - .3, .85, 1.15, .01, 'HẠNH PHÚC', '#ffe84a', { nen: '#4a9ad8' }); }
    { const l = khung([17800, 17.7], [18030, 17.7]), NA = ['gach_men', '#7a3a30'], SX = son('#8a94a0'); b.tangZ = [0, 5]; for (const x of [.25, l - .25]) b.hop(x - .28, x + .28, 0, 4.9, -.3, .3, NA, 'd'); b.hop(-.03, l + .03, 4.5, 5, -.32, .32, NA, ''); for (const [a, e] of [[.55, l / 2], [l / 2, l - .55]]) { b.hop(a + .03, e - .03, .1, .95, -.02, .02, SX, ''); song(a + .03, e - .03, .95, 1.95, SX, .13, .014); } }
    { const l = khung([18060, 17.6], [18290, 17.6]), DO = '#a8202a'; b.tangZ = [0, 3]; b.hop(0, l, 0, 2.3, -.16, .16, ['gach_men', DO], 'd'); b.hop(-1.1, l + .1, 2.45, 2.8, -1.9, .5, son('#f0f0ec'), ''); b.hop(0, l, 2.3, 2.45, -1.6, .1, son('#d8d8d2'), ''); chuV(.8, l - .8, 1.78, 2.02, .175, 'ỦY BAN NHÂN DÂN THÀNH PHỐ HẢI DƯƠNG', '#f0c850', { nen: DO }); chuV(.35, l - .35, 1.08, 1.68, .175, 'TRƯỜNG THCS TRẦN PHÚ', '#f6d25a', { nen: DO }); chuV(.9, l - .9, .72, .98, .175, 'ĐƯỜNG HỒNG QUANG', '#f0c850', { nen: DO }); } }
  dong('hq_tran_phu');

  // ================ phía đông : KSFinance ốp nhôm trắng, kính bo góc, biển tím
  mo();
  { const [P, Q, sau, H] = NHA.ks, w = khung(P, Q), X = ['son', '#dcdedd'], BAN = ['s_mua', '#d4d6d4'], KM = ['kinh_o', '#cfd4d0', '#a9b8ac'], KT = ['kinh_o', '#c8ccca', '#6a7878'], TI = '#2c2344', NAU = son('#5a2a24'), g0 = 8.2, g1 = 13.4;
    hop4(w, sau, (i, l) => { if (!i) return; b.tangZ = [0, H]; if (i === 2) return void mat(l, [[4, 'cua'], [4.2, 'cua']], { m: BAN, vien: BAN }); tuong(0, l, 0, H, 0, i === 3 ? ['s_mua', '#a8d0e4'] : BAN, [[1, l * .45, 1.1, 3.5], [1, l * .45, 4.5, 6.4]], KM); });
    b.tangZ = [0, H]; tuong(0, g0, 0, H, 0, X, [[.7, 4.2, 1.1, 3.55, KM], [4.4, g0 - .15, 1.1, 3.55, KM], [.7, 4.2, 4.5, 6.5, KT], [4.4, g0 - .15, 4.5, 6.5, KT]], KM); tuong(g1, w, 0, H, 0, X, [[g1 + .2, g1 + 3.8, 1.1, 3.55, KM], [g1 + 4, w - .7, 1.1, 3.55, KM], [g1 + .2, g1 + 3.8, 4.5, 6.5, KT], [g1 + 4, w - .7, 4.5, 6.5, KT]], KM);
    // khối giữa : cửa kính khung nhôm, màn hình đen giữa khung xanh
    b.tam(g0, g1, 0, 3.5, -.3, KM); b.tam(g0, g1, 3.5, H - .5, -.05, ['t_song', '#6a6e70']); b.hop(g0 + .7, g1 - .7, 0, 2.95, -.3, .15, X, 'd'); b.tam(g0 + 1.1, g1 - 1.1, .1, 2.6, .16, ['cua_kinh', '#c4c8c6', '#7e8e84']); for (let i = 0; i < 2; i++) b.hop(g0, g1, i * .13, (i + 1) * .13, -.3, .75 - i * .35, NAU, 'bd');
    b.hop(g0 + .15, g1 - .15, 4.35, 6.75, -.05, .35, son('#2f7ac0'), ''); b.tam(g0 + .5, g1 - .5, 4.55, 5.75, .36, son('#17181c')); hai([[g0 + 1.8, 6, .4], [g0 + 3.4, 6.05, .75], [g0 + 3.4, 6.7, .5], [g0 + 1.8, 6.75, .38]], son('#dfe6ea'));
    // đường gân tấm nhôm
    b.nho(() => { const S = son('#a8acac'); for (const [a, e] of [[0, g0], [g1, w]]) { for (let x = a + 1.3; x < e; x += 1.3) { b.tam(x - .01, x + .01, .05, 1.05, .008, S); b.tam(x - .01, x + .01, 6.55, H, .008, S); } for (const z of [1.02, 6.6, 7.4]) b.tam(a, e, z, z + .02, .008, S); } });
    // mảng tôn hở phía bắc nơi biển cũ đã gỡ
    b.tam(.8, 5.6, 7.1, H - .1, .015, ['t_song', '#5c5f60']); b.tam(.8, 5.6, 6.6, 7.1, .015, ['s_mua', '#4aa8d8']); b.tam(.5, 1.7, .1, 1, .012, son('#4aa0d4'));
    // băng tím KSFinance phủ khối giữa và nửa nam
    b.hop(g0, w, 3.6, 4.4, 0, .22, son(TI), ''); for (const [a, e] of [[g0 + 1.3, g0 + 3.9], [g1 + 3, g1 + 5.8]]) { chuV(a, e, 3.75, 4.25, .235, 'KSFinance', '#e8866a', { nen: TI }); D.tamGiac(D.tron(e + .2, 4.12, .12, 8).map(q => [...q, .235]), son('#f0a088')); } b.nho(() => { for (const x of [g0 + .4, g0 + 4.7, g1 + 1, g1 + 7]) D.tamGiac(D.tron(x, 3.86, .13, 8).map(q => [...q, .235]), son('#e0563c')); });
    b.hop(-.06, w + .06, H - .08, H + .06, -sau - .05, .06, X, ''); b.mat([0, H - .3, -.4], [w, H - .3, -.4], [w, H - 1, -sau], [0, H - 1, -sau], ['t_song', '#7a4038'], [[0, 0], [18, 0], [18, 7], [0, 7]]); }
  dong('hq_ksfinance');

  // ================ khu đang phá dỡ : nhà cũ xanh nhạt hành lang ngoài, đầu bắc đổ dở, đống gạch, bảng dự án
  mo();
  { const [P, Q, sau] = NHA.pd, w = khung(P, Q), K = luu(), X = ['s_loang', '#c4dce4'], BT = ['bt_loang', '#a89e92'], q = { m: X, vien: ['s_loang', '#d8d4c8'], nhip: 3.6, khungC: '#5a7484', kinh: '#2e3a40', mLc: X }, g = 7.2;
    trong(() => { doi(g, 0); const l = w - g; hop4(l, sau, (i, r) => mat(r, [[3.5, i ? 'cua' : 'hanh'], [3.4, i ? 'cua' : 'hanh'], [3.4, i ? 'dac' : 'hanh']], q)); maiBang(l, sau, 10.5, ['s_loang', '#cfcabd'], .5, .5); });
    // phần đổ dở : sàn trơ, cột gãy, tường vỡ
    tra(K); b.tangZ = [0, 10]; b.hop(0, g, 6.6, 6.95, -sau, .3, BT, ''); b.hop(2.2, g, 3.2, 3.5, -sau, 0, BT, ''); b.hop(3.4, g, 10.1, 10.5, -sau, .3, BT, ''); for (const [x, z0, z1] of [[.4, 0, 6.6], [3.6, 0, 10.1], [6.9, 0, 10.1]]) for (const y of [-.3, -sau + .3, -sau / 2]) b.hop(x - .18, x + .18, z0, z1, y - .18, y + .18, BT, 'd'); b.tam(3.6, g, 6.95, 10.1, -2.2, X); b.tam(1.4, g, .4, 3.2, -4, X); b.nho(() => { for (let i = 0; i < 14; i++) { const x = .2 + i * .5; b.hop(x - .012, x + .012, 6.9, 7.5 + (i * 5 % 4) * .15, -.4, -.376, son('#6e4a3a'), 'td'); } });
    // đống gạch vụn : khối vỡ xếp ngẫu nhiên cố định
    const vun = (cx, cy, R, H2, n) => { D.tien(cx, cy, 0, [[R, 0], [R * .8, H2 * .4], [R * .45, H2 * .8], [0, H2]], ['bt_loang', '#a4887a'], 9); b.nho(() => { for (let i = 0; i < n; i++) { const a = i * 2.399, r = R * Math.sqrt((i + .5) / n), z = H2 * (1 - r / R) * .9, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, k = .12 + (i * 7 % 5) * .06; b.hop(x - k, x + k, z - .1, z + k, y - k * .7, y + k * .7, ['bt_loang', ['#b8a898', '#a8604a', '#c8c0b4', '#8e8478'][i % 4]], 'd'); } }); }; vun(4, 4.5, 4.2, 2.1, 60); vun(11.5, 6, 3.4, 1.5, 44); vun(17.5, 5, 2.6, 1.1, 30);
    { const l = khung([14180, -20], [13960, -20]); b.tangZ = [0, 5]; for (const x of [.4, l - .4]) b.hop(x - .05, x + .05, 0, 2, -.05, .05, son('#6a6e70'), 'd'); b.hop(0, l, 1.9, 4.6, -.05, .05, son('#eef2f2'), ''); b.tam(.15, l * .46, 2.05, 4.45, .06, son('#9cc4d8')); b.tam(.5, l * .4, 2.1, 3.9, .065, son('#d8dee0')); chuV(l * .5, l - .2, 4, 4.4, .06, 'DỰ ÁN XÂY DỰNG', '#1d4fa0', { nen: '#eef2f2' }); b.nho(() => { for (let i = 0; i < 6; i++) b.tam(l * .5, l - .3 - (i % 3) * .3, 3.7 - i * .26, 3.78 - i * .26, .06, son('#5a7aa8')); }); }
    // trụ sắt hoa văn xanh của hàng rào tôn
    { const l = khung([15210, -14.62], [13680, -14.62]), n = Math.round(l / 3.6), XL = son('#4a7a54'); b.nho(() => { for (let i = 0; i <= n; i++) { const x = l * i / n; for (const y of [-.14, .14]) b.hop(x + y - .02, x + y + .02, 0, 2.35, 0, .05, XL, 'd'); for (let z = .1; z < 2.2; z += .28) { hai([[x - .12, z, .03], [x - .08, z, .03], [x + .12, z + .28, .03], [x + .08, z + .28, .03]], XL); hai([[x + .08, z, .03], [x + .12, z, .03], [x - .08, z + .28, .03], [x - .12, z + .28, .03]], XL); } b.hop(x - .22, x + .22, 2.35, 2.42, -.08, .12, XL, ''); D.tien(x, .03, 2.42, [[.12, 0], [.07, .1], [.1, .2], [0, .34]], XL, 6); } }); } }
  // nhà trắng ba tầng sau rào : băng cửa khung gỗ, ban công có khung vát góc, bạt sọc
  { const [P, Q, sau, H] = NHA.tr, w = khung(P, Q), X = ['s_mua', '#ecece6'], GO = ['kinh_o', '#6a4a34', '#c8bc98'], T = son('#f4f4f0');
    hop4(w, sau, (i, l) => { if (i) mat(l, [[3.8, 'cua'], [3.7, 'cua'], [4, 'dac']], { m: X, vien: X, khungC: '#6a4a34' }); }); b.tangZ = [0, H]; tuong(0, w, 0, H, -1.2, X, [[.6, w - .6, 1, 3.4], [.6, w - .6, 4.3, 6.8], [2.6, w - 2.6, 8, 10.2, son('#d8d2bc')]], GO); b.hop(0, w, 7.3, 8.6, -1.2, .3, X, ''); b.hop(-.1, w + .1, 10.7, H, -sau, .4, X, ''); for (const x of [.2, w - .2]) b.hop(x - .2, x + .2, 0, 10.7, -1.2, 0, X, 'd');
    for (const x of [2.2, w - 2.2]) b.hop(x - .06, x + .06, 8.6, 10.7, .1, .22, T, 'td'); b.hop(2.2, w - 2.2, 10.3, 10.42, .1, .22, T, ''); for (const [x, y] of [[2.2, 1], [w - 2.2, -1]]) hai([[x, 9.6, .16], [x, 9.75, .16], [x + y * .75, 10.4, .16], [x + y * .6, 10.4, .16]], T);
    trong(() => { doi(0, 2.6); const m = ['#c8a89a', '#7aa0a8', '#dcd4cc']; for (let i = 0; i < 9; i++) { const z = 2.2 + i * .19; hai([[-1, z + .05, 0], [w * .5, z - .15, .12], [w * .5, z + .04, .12], [-1, z + .24, 0]], son(m[i % 3])); hai([[w * .5, z - .15, .12], [w + 1, z + .08, 0], [w + 1, z + .27, 0], [w * .5, z + .04, .12]], son(m[i % 3])); } for (const x of [-1, w * .5, w + 1]) b.hop(x - .04, x + .04, 0, 4.1, -.1, -.02, son('#6a5a48'), 'd'); }); }
  // cổng hai trụ đá đen mang bảng điện, bốt gác mái ngói
  { const l = khung([13320, -14.7], [13120, -14.7]), DE = ['d_granit', '#26272a']; b.tangZ = [0, 5]; for (const x of [0, l]) { b.hop(x - .42, x + .42, 0, 3.1, -.42, .42, DE, 'd'); b.hop(x - .52, x + .52, 3.1, 3.3, -.52, .52, DE, ''); b.nho(() => { for (const y of [-.25, .25]) hai([[x + y - .02, 3.3, 0], [x + y + .02, 3.3, 0], [x + .02, 3.8, 0], [x - .02, 3.8, 0]], son('#a8acae')); }); } b.hop(-.3, l + .3, 3.8, 4.7, -.12, .12, son('#c8cccc'), ''); b.tam(-.22, l + .22, 3.88, 4.62, .13, son('#1a1b1e')); b.tam(-.22, l + .22, 3.88, 4.62, -.13, son('#1a1b1e'));
    const m = khung([13270, -19.5], [13150, -19.5]), X = ['s_nhe', '#eef0ec']; b.tangZ = [0, 3]; hop4(m, 3, (i, q) => { b.tam(0, q, 0, 2.6, 0, X); b.tam(.4, q - .4, 1, 2.1, .02, ['cua_kinh', '#6a4a3a', '#3a4442']); }); maiBon(m, 3, 2.6, .9, ['n_do', '#6e3a34'], .5); }
  dong('hq_dong_pha_do');
  return { chu: C.chu, anh: anhs };
}
