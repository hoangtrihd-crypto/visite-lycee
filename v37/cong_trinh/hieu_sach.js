// Hiệu sách Nhân dân, 19 Trần Hưng Đạo, góc Lê Lợi : dựng khối thật theo hai ảnh của anh LE (mặt Trần Hưng Đạo, góc vát, mặt Lê Lợi), 26/12/2026.
// Góc giữa hai mặt = góc của hai con đường (79°), góc nhà vát 2,8 m. Mặt bằng HS_F, HS_S cũng dùng cho khối của số 19 trong outils/thanh_pho/tran_hung_dao.mjs.
// Đoán : phần bị cây che của mặt Lê Lợi (lấy theo mặt Trần Hưng Đạo), mặt sau, bên trong. Biển không ghi số điện thoại.
import { moKhoi, luoiNha } from '../nha/nha.js';
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { dungCu } from './nha_tho.js';
const M = 39.37;
export const HS_F = [[-15764.1, -8802.1], [-15441, -8936.6], [-15343.3, -8885.2], [-15279, -8577]], HS_S = [[-15610, -8432], [-15281, -8575]];
const P0 = HS_F[0], L = HS_F.map(([x, y]) => [(x - P0[0]) / M, -(y - P0[1]) / M]);   // mét, hệ thẳng trục : s = đông, o = nam
const huong = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; };
// ---- màu
const VANG = ['s_mua', '#f0d58c'], VANG2 = ['son', '#efd68f'], PHAO = ['son', '#ecd088'], GACH = ['gach_men', '#e2c4ab'], BAC = ['d_rua', '#c8694a'], NGOI = ['n_tay', '#a8523c'], VIEN_DO = ['son', '#8c2a26'], TRAN = ['bt_loang', '#d6cba8'], DUA = ['bt_loang', '#c3b487'], REU = ['bt_loang', '#8f8566'],
  CHOP = ['cua_chop', '#5b2f2a'], GO = ['cua_go', '#54302a'], GOS = ['son', '#4a2723'], TOI = ['son', '#1b1816'], KINH = ['son', '#39424a'], SATV = ['son', '#d9b13c'], ONG = ['son', '#c9c7be'], XANH = '#1c50b4';
const Z = { nen: .2, cua: 2.95, hien: [3.5, 4.12], t2: 4.15, so: [4.85, 6.75], doc: [7.35, 7.72], tran: 8.15, dinh: 8.72 };

export const boNha = DO => { DO.da = DO.da.filter(e => e.ma !== 'THD19'); };
export function khoi() {
  const lt = (p, z0, z1) => langTru({ p, z: [HE + z0 * M, HE + z1 * M] });
  return [lt([...HS_F, HS_S[0]], -2, 8.8), lt([...ngoai(.32), HS_S[0]], -2, Z.nen)];
}
// đường mặt tiền đẩy ra o mét (góc nối vát), toạ độ map
function doi(o) { const D = L.slice(1).map((q, i) => huong(L[i], q)), r = D.map(d => [-d[1], d[0]]); return L.map((p, i) => { const a = r[Math.max(0, i - 1)], b = r[Math.min(D.length - 1, i)], n = [a[0] + b[0], a[1] + b[1]], k = 2 / (n[0] ** 2 + n[1] ** 2); return [p[0] + n[0] * k * o, p[1] + n[1] * k * o]; }); }
const ngoai = o => doi(o).map(([s, q]) => [P0[0] + s * M, P0[1] - q * M]);

export function dungHieuSach({ sang, vN, them }) {
  const b = moKhoi(sang), D = dungCu(b), nen = () => b.datKhung([P0[0], HE, -P0[1]], [1, 0, 0], [0, 0, 1], M);
  const mat = i => { const p = L[i], [x, y, l] = huong(p, L[i + 1]); b.datKhung([P0[0] + p[0] * M, HE, -P0[1] + p[1] * M], [x, 0, y], [-y, 0, x], M); return l; };
  // ---- dải chạy vòng ba mặt : từ (o0, z0) tới (o1, z1)
  const dai = (o0, z0, o1, z1, m, sm) => { const A = doi(o0), B = doi(o1); for (let i = 0; i + 1 < A.length; i++) { const l = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]), h = Math.hypot(z1 - z0, o1 - o0), [lx, ly] = m[0][0] === 'n' ? [1.2, 1.2] : [0, 0]; b.mat([A[i][0], z0, A[i][1]], [A[i + 1][0], z0, A[i + 1][1]], [B[i + 1][0], z1, B[i + 1][1]], [B[i][0], z1, B[i][1]], m, lx ? [[0, 0], [l / lx, 0], [l / lx, h / ly], [0, h / ly]] : null, sm); } };
  const go = (z0, z1, o, m, tren = 1, duoi = 1) => { dai(o, z0, o, z1, m); if (tren) dai(o, z1, 0, z1, m); if (duoi) dai(0, z0, o, z0, m, .7); };   // gờ
  nen(); b.tangZ = [0, 8];
  go(0, Z.nen, .32, BAC, 1, 0);
  go(4.12, 4.3, .06, PHAO); go(6.98, 7.06, .05, PHAO); go(7.24, 7.32, .07, PHAO); go(7.78, 7.88, .08, PHAO);
  { const V = (x, y) => [(x - P0[0]) / M, .012, -(y - P0[1]) / M]; b.mat(V(-15470, -8925), V(-15352, -8974), V(-15312, -8780), V(-15420, -8800), ['gach_men', '#77797d']); }   // hè trước góc vát
  // mái ngói chạy vòng, diềm đỏ, trần dưới
  dai(.95, Z.hien[0] + .06, 0, Z.hien[1], NGOI); dai(.95, Z.hien[0] - .1, .95, Z.hien[0] + .06, VIEN_DO); dai(0, Z.hien[0] - .08, .95, Z.hien[0] - .1, TRAN, .65);
  { const A = doi(.95), B = doi(0); for (const [i, k] of [[0, 1], [3, -1]]) { const a = [A[i][0], Z.hien[0] - .1, A[i][1]], c = [B[i][0], Z.hien[0] - .1, B[i][1]], e = [B[i][0], Z.hien[1], B[i][1]]; k > 0 ? b.mat(c, a, e, e, VANG2) : b.mat(a, c, e, e, VANG2); } }
  // mái đua bê tông : trần nghiêng nhẹ, ba nấc, mặt trên có rêu
  dai(0, Z.tran, 1.05, Z.tran + .06, TRAN, .78); dai(1.05, Z.tran + .06, 1.05, Z.tran + .2, DUA); dai(1.05, Z.tran + .2, 1.17, Z.tran + .27, DUA, .9); dai(1.17, Z.tran + .27, 1.17, Z.tran + .43, DUA); dai(1.17, Z.tran + .43, 1.24, Z.tran + .47, DUA, .9); dai(1.24, Z.tran + .47, 1.24, Z.dinh, REU); dai(1.24, Z.dinh, -.2, Z.dinh, REU);
  // lan can sắt vàng quanh sân thượng
  { const Q = doi(.95); for (let i = 0; i < 3; i++) { const [x, y, l] = huong(Q[i], Q[i + 1]); b.datKhung([P0[0] + Q[i][0] * M, HE, -P0[1] + Q[i][1] * M], [x, 0, y], [-y, 0, x], M); for (const [z, r] of [[.12, .025], [.38, .02], [.62, .035]]) b.hop(0, l, Z.dinh + z, Z.dinh + z + r, -.02, .02, SATV, ''); const n = Math.max(1, Math.round(l / 1.9)); for (let k = 0; k < n; k++) b.hop(l * k / n - .025, l * k / n + .025, Z.dinh, Z.dinh + .65, -.025, .025, SATV, 'd'); } }

  // ---- một ô cửa trên lầu : cánh chớp, bệ, cổ tường, khoá vòm, phào hoa xoắn
  const so = (c, w, mo = 0) => {
    const [z0, z1] = Z.so, a = c - w / 2, e = c + w / 2;
    for (const [x, y] of [[a, c], [c, e]]) { b.tam(x + .03, y - .03, z0, z1, -.1, CHOP, [[0, 0], [1, 0], [1, 1], [0, 1]]); if (mo) b.tam(x + .13, y - .13, z0 + .75, z1 - .28, -.09, KINH); }
    b.hop(c - .035, c + .035, z0, z1, -.1, -.05, GOS); for (const x of [a, e - .06]) b.hop(x, x + .06, z0, z1, -.14, -.03, GOS); b.hop(a, e, z1 - .07, z1, -.14, -.03, GOS);
    b.hop(a - .1, e + .1, z0 - .12, z0, 0, .13, PHAO); for (const x of [a + .08, e - .2]) b.hop(x, x + .12, z0 - .3, z0 - .12, 0, .09, PHAO);
    b.hop(a - .26, a - .08, 6.55, 6.98, 0, .06, VANG2); b.hop(e + .08, e + .26, 6.55, 6.98, 0, .06, VANG2);   // tai hai bên
    for (const x of [a - .17, e + .17]) b.tru(x, .06, 6.62, 6.78, .06, PHAO, 6);
    D.phang([[c - .16, 6.77], [c + .16, 6.77], [c + .27, 7.22], [c - .27, 7.22]], .1, VANG2); b.mat([c + .16, 6.77, .1], [c + .16, 6.77, 0], [c + .27, 7.22, 0], [c + .27, 7.22, .1], PHAO); b.mat([c - .16, 6.77, 0], [c - .16, 6.77, .1], [c - .27, 7.22, .1], [c - .27, 7.22, 0], PHAO);
    const f = w / 2 + .12, n = 7, r = f / n; b.hop(c - f, c + f, Z.doc[0], Z.doc[1], 0, .02, ['son', '#e0c47c'], 'b'); for (const z of Z.doc) b.hop(c - f, c + f, z - .02, z + .02, 0, .06, VANG2);
    for (let i = 0; i < n; i++) { const x = c - f + r * (2 * i + 1), g = i % 2; D.vanh(x, 7.535, r * .62, r * .95, .02, .06, VANG2, 6, g ? Math.PI : 0, g ? Math.PI * 2 : Math.PI); D.vanh(x + r * .3, 7.535, r * .2, r * .5, .02, .05, VANG2, 5, 0, Math.PI * 2); }
  };
  const lo2 = (c, w) => [c - w / 2, c + w / 2, ...Z.so], lo1 = (c, w, z = Z.cua) => [c - w / 2, c + w / 2, Z.nen, z];
  const tuong = (l, T1, T2) => { b.tuong(0, l, 0, Z.hien[1], 0, GACH, T1, .28); b.tuong(0, l, Z.hien[1], Z.tran + .02, 0, VANG, T2, .14); };
  const truAp = (s0, s1) => { b.hop(s0, s1, 4.3, 6.98, 0, .035, VANG2); b.hop(s0 - .03, s1 + .03, 4.3, 4.5, 0, .055, PHAO); };
  const conSon = s => { b.hop(s - .05, s + .05, 7.3, Z.tran, 0, .08, GOS); b.hop(s - .05, s + .05, Z.tran - .12, Z.tran - .01, .08, .85, GOS); for (const e of [-1, 1]) { const x = s + e * .05, V = [[x, 7.42, .08], [x, Z.tran - .1, .72], [x, Z.tran - .1, .6], [x, 7.58, .08]]; e > 0 ? b.mat(V[0], V[1], V[2], V[3], GOS) : b.mat(V[3], V[2], V[1], V[0], GOS); } b.mat([s - .05, 7.42, .08], [s + .05, 7.42, .08], [s + .05, Z.tran - .1, .72], [s - .05, Z.tran - .1, .72], GOS); };
  const ong = s => { b.tru(s, .1, .25, 3.35, .05, ONG, 6); b.tru(s, .1, 4.2, 7.6, .05, ONG, 6); };
  const canhGo = (a, e, z1, o = -.24) => { const w = (e - a) / 2; for (const x of [a, a + w]) b.tam(x + .02, x + w - .02, Z.nen, z1, o, GO, [[0, 0], [1, 0], [1, 1], [0, 1]]); };
  const cuaKhung = (a, e, z1) => { b.hop(a, a + .09, Z.nen, z1, -.26, -.06, GOS); b.hop(e - .09, e, Z.nen, z1, -.26, -.06, GOS); b.hop(a, e, z1 - .09, z1, -.26, -.06, GOS); };
  // trong nhà : nền gạch, kệ sách đầy
  const gian = (a, e, z1, sau, ke) => { b.mat([a, Z.nen + .01, 0], [e, Z.nen + .01, 0], [e, Z.nen + .01, -sau], [a, Z.nen + .01, -sau], ['gach_bong', '#d8b878'], null, .75); b.tam(a - .8, e + .8, 0, 3.4, -sau, ['son', '#6a5c48'], null, .55); b.mat([a, 0, 0], [a - .8, 0, -sau], [a - .8, 3.4, -sau], [a, 3.4, 0], ['son', '#5c503e'], null, .45); b.mat([e + .8, 0, -sau], [e, 0, 0], [e, 3.4, 0], [e + .8, 3.4, -sau], ['son', '#5c503e'], null, .45); b.mat([a - .8, z1 + .05, -sau], [e + .8, z1 + .05, -sau], [e, z1 + .05, 0], [a, z1 + .05, 0], TOI);
    if (!ke) return; const C = ['#b8402f', '#2f5f9c', '#e0b23c', '#3f8a5a', '#e6e0d0', '#7a4a86', '#d87a3a', '#4aa0b0']; let h = 17; const R = () => (h = h * 16807 % 2147483647) / 2147483647, k0 = b.k; b.k = .8;
    for (let z = .35; z < 2.5; z += .42) { b.hop(a - .7, e + .7, z - .04, z, -sau, -sau + .3, GOS, 'b'); for (let x = a - .66; x < e + .6;) { const w = .09 + R() * .16; b.tam(x, x + w - .01, z, z + .24 + R() * .1, -sau + .26, ['son', C[R() * 8 | 0]]); x += w; } }
    for (const [x, o] of [[a + .45, -1], [e - .5, -1.3]]) { b.hop(x - .4, x + .4, Z.nen, .85, o - .3, o + .3, ['son', '#c8bfae'], 'd'); for (let i = 0; i < 6; i++) { const s = x - .36 + (i % 3) * .25, q = o - .27 + (i / 3 | 0) * .28; b.hop(s, s + .21, .85, .9 + R() * .14, q, q + .25, ['son', C[R() * 8 | 0]], 'd'); } } b.k = k0; };

  // ================ mặt Trần Hưng Đạo
  { const l = mat(0), T1 = [[2.1, 4.85, Z.nen, 2.9], [5.85, 7.5, Z.nen, 3.05]], S = [[.95, 1.22], [2.6, 1.3], [4.3, 1.25], [7.05, 1.25]]; tuong(l, T1, S.map(q => lo2(...q)));
    S.forEach(([c, w], i) => so(c, w, i === 1)); truAp(.06, .22); truAp(5.35, 5.95); truAp(l - .32, l - .06);
    for (const s of [.18, 1.77, 3.45, 5.65, l - .15]) conSon(s); ong(.12); ong(l - .1);
    gian(2.1, 4.85, 2.9, 3.6, 1); gian(5.85, 7.5, 3.05, 2.4, 0); cuaKhung(...T1[0].slice(0, 2), 2.9); cuaKhung(...T1[1].slice(0, 2), 3.05); b.hop(5.85, 7.5, 2.55, 2.63, -.24, -.06, GOS); b.tam(5.94, 7.41, 2.63, 2.96, -.2, KINH);
    for (const [x, e] of [[2.19, 1], [4.76, -1], [5.94, 1], [7.41, -1]]) { const q = [x + e * .12, -.9], z1 = x < 5 ? 2.8 : 2.55, V = [[x, Z.nen, -.2], [q[0], Z.nen, q[1]], [q[0], z1, q[1]], [x, z1, -.2]], U = [[0, 0], [1, 0], [1, 1], [0, 1]]; e > 0 ? b.mat(V[1], V[0], V[3], V[2], GO, U) : b.mat(V[0], V[1], V[2], V[3], GO, U); }   // cánh mở vào trong
    // biển lớn : hộp xanh lồi ra trước mái ngói ; biển nhỏ trên cửa
    const bx = [.05, l + .55], z0 = 3.28, z1 = 4.92, o = 1.06; b.hop(bx[0], bx[1], z0, z1, o - .16, o, ['son', XANH], ''); for (const [z, h] of [[z0, .04], [z1 - .04, .04], [z0 + .33, .025]]) b.hop(bx[0], bx[1], z, z + h, o, o + .02, ['son', '#d9b44a']);
    const chu = (s0, s1, a, e, t) => b.viet([s0, a, o + .015], [s1, a, o + .015], [s1, e, o + .015], [s0, e, o + .015], { nen: XANH, m: '#e8c65a', font: 'dam', ...t });
    chu(bx[0] + .25, bx[1] - .25, z0 + .4, z0 + 1.12, { chu: 'HIỆU SÁCH NHÂN DÂN THÀNH PHỐ HẢI DƯƠNG' }); chu(2.3, bx[1] - 1.6, z0 + 1.16, z0 + 1.55, { chu: 'CÔNG TY CỔ PHẦN PHÁT HÀNH SÁCH HẢI DƯƠNG' }); chu(bx[0] + .15, 3.2, z0 + .05, z0 + .32, { chu: '19 TRẦN HƯNG ĐẠO' });
    b.tru(1.75, o + .02, z0 + 1.18, z0 + 1.52, .16, ['son', '#d9b44a'], 8);
    for (const s of [.7, 3.4, 5.7, 8.2]) { b.hop(s - .02, s + .02, z1, z1 + .1, o - .1, o + .5, ['son', '#3a3a38'], ''); b.hop(s - .12, s + .12, z1 + .06, z1 + .2, o + .42, o + .56, ['son', '#2c2c2a'], ''); }   // đèn hắt
    b.hop(2.05, 4.9, 2.72, 3.12, 0, .08, ['son', '#174f8c']); b.viet([2.1, 2.75, .09], [4.85, 2.75, .09], [4.85, 3.09, .09], [2.1, 3.09, .09], { chu: 'CHÀO MỪNG NGÀY SÁCH VIỆT NAM', nen: '#174f8c', m: '#f2d23c', font: 'dam' });
    b.hop(.15, .65, 2.55, 3.05, 0, .2, ['son', '#c9c6b8']); b.hop(1.05, 1.5, 2.3, 2.6, 0, .02, ['son', '#eeeae2']); b.hop(1.6, 2, 2.25, 2.6, 0, .02, ['son', '#eeeae2']); b.hop(1.62, 1.98, 1.5, 2.05, 0, .02, ['son', '#7fb0d0']);
    b.hop(5.2, 5.42, 2.4, 2.56, 0, .02, ['son', '#1f4fa0']); b.viet([5.2, 2.4, .025], [5.42, 2.4, .025], [5.42, 2.56, .025], [5.2, 2.56, .025], { chu: '19', nen: '#1f4fa0', m: '#ffffff', font: 'dam' }); }
  // ================ góc vát
  { const l = mat(1), c = l / 2, w = 1.6; tuong(l, [lo1(c, w, 2.95)], [[c - .72, c + .72, 4.45, 6.85]]);
    const k = Z.so[0]; Z.so[0] = 4.45; Z.so[1] = 6.85; so(c, 1.44, 1); Z.so[0] = k; Z.so[1] = 6.75; for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const s = c + e * (.98 + i * .115); b.hop(s - .035, s + .035, 4.5, 6.95, 0, .05, VANG2); }   // tường kẻ rãnh hai bên
    b.hop(c - 1.05, c + 1.05, 4.28, 4.42, 0, .62, PHAO, 'b'); b.hop(c - 1.05, c + 1.05, 5.05, 5.15, .44, .64, PHAO, 'b'); for (const e of [-1, 1]) { b.hop(c + e * 1.05 - (e > 0 ? .1 : 0), c + e * 1.05 + (e > 0 ? 0 : .1), 5.05, 5.15, 0, .5, PHAO, 'b'); b.hop(c + e * .98 - .08, c + e * .98 + .08, 4.42, 5.05, .46, .62, PHAO, ''); for (const o of [.14, .32]) D.tien(c + e * .98, o, 4.42, [[.05, 0], [.035, .1], [.075, .28], [.035, .5], [.05, .63]], PHAO, 6); }
    for (let i = 0; i < 9; i++) D.tien(c - .8 + i * .2, .54, 4.42, [[.055, 0], [.035, .1], [.08, .28], [.035, .5], [.055, .63]], PHAO, 6);
    conSon(c - .85); conSon(c + .85); ong(.1);
    gian(c - w / 2, c + w / 2, 2.95, 1.6, 0); b.tam(c - w / 2, c + w / 2, 2.5, 2.95, -.12, ['son', '#8b8f92']); for (let i = 0; i < 5; i++) b.hop(c - w / 2 + .15 + i * .32, c - w / 2 + .18 + i * .32, 2.5, 2.95, -.12, -.09, GOS);
    for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const s = c + e * (w / 2 - .03 - i * .055); b.hop(s - .012, s + .012, Z.nen, 2.5, -.1, -.05, ['son', '#9a9c9a'], ''); if (i) for (let z = .35; z < 2.4; z += .42) { const a = s - .02 * e, d = s + .05 * e; b.hop(Math.min(a, d), Math.max(a, d), z + (i & 1) * .2, z + (i & 1) * .2 + .025, -.09, -.06, ['son', '#8a8c8a'], ''); } } }   // cửa xếp sắt mở
  // ================ mặt Lê Lợi
  { const l = mat(2), S = [[1.3, 1.2], [3.85, 1.2], [6.55, 1.2]]; tuong(l, S.map(([c]) => lo1(c, 1.35)), S.map(q => lo2(...q)));
    for (const [c, w] of S) { so(c, w); const a = c - .675, e = c + .675; canhGo(a, e, 2.5); b.tam(a, e, 2.5, 2.95, -.22, KINH); cuaKhung(a, e, 2.95); for (let i = 0; i < 8; i++) b.hop(a + .1 + i * .165, a + .115 + i * .165, Z.nen, 2.9, -.06, -.04, ['son', '#6c6e6c'], ''); for (const z of [.6, 1.6, 2.5]) b.hop(a, e, z, z + .03, -.06, -.04, ['son', '#6c6e6c'], ''); }
    truAp(.06, .3); truAp(2.38, 2.76); truAp(5, 5.4); truAp(l - .28, l - .06); for (const s of [.15, 2.57, 5.2, l - .12]) conSon(s); ong(l - .1); }
  // ================ mặt sau, mặt giáp nhà 13G, sân thượng, tum mái ngói
  nen(); const T = p => [(p[0] - P0[0]) / M, -(p[1] - P0[1]) / M], W = T(HS_S[0]), S3 = L[3], day = (p, q, z0, z1, m) => b.mat([p[0], z0, p[1]], [q[0], z0, q[1]], [q[0], z1, q[1]], [p[0], z1, p[1]], m);
  day(S3, W, 0, Z.dinh, ['s_den', '#cfb877']); day(W, L[0], 0, Z.dinh, ['s_den', '#cdb98a']);
  { const Q = [...L, W], san = ['bt_loang', '#9a937f']; for (let i = 1; i + 1 < Q.length; i++) b.mat([Q[0][0], Z.dinh - .03, Q[0][1]], [Q[i][0], Z.dinh - .03, Q[i][1]], [Q[i + 1][0], Z.dinh - .03, Q[i + 1][1]], [Q[i + 1][0], Z.dinh - .03, Q[i + 1][1]], san); }
  { mat(0); const s0 = 1.6, s1 = 8.2, o0 = -7.6, o1 = -2.8, z = Z.dinh, h = .7, c = (s0 + s1) / 2, zc = z + h + 1.7; b.tuong(s0, s1, z, z + h, o1, VANG, []); b.mat([s1, z, o0], [s0, z, o0], [s0, z + h, o0], [s1, z + h, o0], VANG); b.mat([s0, z, o0], [s0, z, o1], [s0, z + h, o1], [s0, z + h, o0], VANG); b.mat([s1, z, o1], [s1, z, o0], [s1, z + h, o0], [s1, z + h, o1], VANG);
    const a = s0 - .35, e = s1 + .35, p = o0 - .35, q = o1 + .35, y = z + h - .1, r = [[a + 2.4, zc, (p + q) / 2], [e - 2.4, zc, (p + q) / 2]], uv = (w, d) => [[0, 0], [w / 1.2, 0], [w / 1.2 - 2, d / 1.2], [2, d / 1.2]];   // mái bốn dốc, đầu hồi nhìn ra góc phố
    b.mat([a, y, q], [e, y, q], r[1], r[0], NGOI, uv(e - a, 3.2)); b.mat([e, y, p], [a, y, p], r[0], r[1], NGOI, uv(e - a, 3.2)); b.mat([a, y, p], [a, y, q], r[0], r[0], NGOI, uv(q - p, 3)); b.mat([e, y, q], [e, y, p], r[1], r[1], NGOI, uv(q - p, 3)); b.hop(r[0][0], r[1][0], zc - .04, zc + .08, r[0][2] - .1, r[0][2] + .1, ['son', '#7c3a2c'], ''); }
  const m = luoiNha(b.xong(), vN); m.name = 'hieu_sach'; them(m); return b.chu;
}
