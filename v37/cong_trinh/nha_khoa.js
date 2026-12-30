// Phòng khám răng sáu tầng ở góc Thanh Niên × Đoàn Thượng (TB_E06), góc vát, và nhà ống sáu tầng lưng liền kề trên phố Đoàn Thượng.
// Đo bằng giao hai tia nhìn Street View 6/2025 (lệch dưới 0,3 m). Đoán : mặt sau, bên trong, cửa tầng trệt phía sau cây.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
const M = 39.37, G = [2529.1, 28605.8], U = [-.0195, -.9998];   // gốc : chân tường góc trái ; s dọc phố Thanh Niên về phía nam, o ra phía lòng đường
const W = (s, o) => [G[0] + (U[0] * s + U[1] * o) * M, G[1] + (U[1] * s - U[0] * o) * M];
const T = [[0, 0], [10.8, 0], [13.3, -2.4], [13.7, -7.6]], E = [[-.05, .95], [11.3, .95], [14.6, -1.9], [15, -7.6]], S = [[-.6, 1.35], [10.7, 1.6], [15, -1.7], [15.5, -7.6]];
const NHA = [...T, [0, -7.6]], SAU = [[13.7, -7.6], [13.7, -16.8], [1.7, -16.8], [1.7, -7.6]];
export const boNha = DO => { DO.da = DO.da.filter(e => e.ma !== 'TB_E06'); };
export const boThua = J => boKhoiTho(J, [NHA, SAU].map(v => v.map(p => W(...p))));
export const khoi = () => [[NHA, 23], [SAU, 23.2]].map(([v, h]) => langTru({ p: v.map(p => W(...p)), z: [-50, HE + h * M] }));
export const CAY = [[3.2, 1.5, 1.7, 1.5], [8.6, 1.6, 1.9, 1.7], [-.4, 1.6, 1.3, 1.1]].map(([s, o, h, t]) => [...W(s, o).map(Math.round), 'cay_bui', h, t, 2]);
export function dung({ sang, vN, them }) {
  const C = congCu({ W, sang, vN, them }), { son, chuV } = C; let [b, D] = C.mo();
  const TR = son('#ebe9e4'), TRS = son('#f1efe9'), XANH = son('#1f2f78'), VIEN = son('#c9d0e4'), DO = son('#6b3a32'), DA = son('#2d2523'), VANG = '#f0b93a', KINH = ['kinh_o', '#2c3034', '#5d7078'], KLC = ['kinh_o', '#dfe6e8', '#a9bcc2'], DEN = son('#26282b');
  const goc = () => C.khung([0, 0], [1, 0]), dai = (P, Q) => Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  const doan = (V, f) => { for (let i = 0; i + 1 < V.length; i++) f(C.khung(V[i], V[i + 1]), i); };
  const san = (V, z0, z1, mv, md = DO, mt = ['gach_men', '#b9b4aa']) => {   // tấm sàn chạy vòng qua góc : viền, mặt trên, gầm
    doan(V, l => b.tam(0, l, z0, z1, 0, mv)); C.khung(T[0], V[0]); b.tam(0, dai(T[0], V[0]), z0, z1, 0, mv); C.khung(V[3], T[3]); b.tam(0, dai(V[3], T[3]), z0, z1, 0, mv); goc();
    for (let i = 0; i < 3; i++) { const q = [V[i], V[i + 1], T[i + 1], T[i]]; b.mat(...q.map(([s, o]) => [s, z1, o]), mt); b.mat(...q.reverse().map(([s, o]) => [s, z0, o]), md); }
  };
  const lan = (V, z0, z1) => doan(V, l => { b.tam(0, l, z0, z1, -.03, KLC); b.mat([l, z0, -.05], [0, z0, -.05], [0, z1, -.05], [l, z1, -.05], KLC); b.hop(0, l, z1, z1 + .05, -.07, -.01, DEN, ''); const n = Math.ceil(l / 1.4); for (let i = 0; i <= n; i++) { const x = Math.min(l - .02, Math.max(.02, l * i / n)); b.hop(x - .02, x + .02, z0, z1, -.08, -.05, DEN, 'td'); } });
  const cua = (a, e, p, q, r = -.16, m = KINH, n = Math.max(2, Math.round((e - a) / 1.5))) => { b.tam(a, e, p, q, r, m); for (let i = 0; i <= n; i++) { const x = a + (e - a) * i / n; b.hop(Math.max(a, x - .03), Math.min(e, x + .03), p, q, r, r + .05, DEN, 'btd'); } for (const z of [p, q - .06]) b.hop(a, e, z, z + .06, r, r + .05, DEN, 'b'); };
  const tuong = (l, z0, z1, lo, m = TR) => { b.tangZ = [z0, z1]; b.tuong(0, l, z0, z1, 0, m, lo, .16); for (const q of lo) cua(...q); };
  // ---- tường ba mặt, từng tầng
  const L = [0, 3.6, 8.1, 11.7, 15.2, 18.6, 21.6];
  const CUA = [
    [[[.5, 3.1, .05, 3.05], [3.75, 8.6, .4, 3.1], [9.65, 10.6, .1, 3.1]], [[.3, 3.15, .1, 3.1]], [[.5, 4.2, .35, 3.1]]],
    [[[.25, 4.35, 5.2, 7.5], [5.05, 8.6, 5.2, 7.5], [9.25, 10.5, 5.2, 7.5]], [[.75, 3.05, 5.2, 7.5]], [[.35, 1.6, 5.2, 7.5], [2, 4, 5.2, 7.5]]],
    [[[.45, 4.35, 8.72, 11], [5.05, 8.6, 8.72, 11], [9.3, 10.45, 8.72, 11]], [[.75, 3.05, 8.75, 11.05]], [[.35, 1.6, 8.72, 11], [2, 4, 8.72, 11]]],
    ...[12.4, 15.2, 18.6].map((z, i) => i < 2 ? [[[.4, 3, z, 14.35 + i * 3.45], [7.4, 8.65, z, 14.35 + i * 3.45]], [[.6, 2.95, z, 14.45 + i * 3.45]], [[1.35, 2.65, z, 14.3 + i * 3.45], [3.35, 3.95, z + .7, 14.2 + i * 3.45]]] : [[[.4, 3, z, 21.3], [7.4, 10.3, z, 21.3]], [[.3, 3.15, z, 21.3]], [[.5, 4, z, 21.3]]])];
  CUA.forEach((c, t) => doan(T, (l, i) => tuong(l, L[t], L[t + 1], c[i], t ? TR : DA)));
  // khung trắng quanh hai tủ kính tầng trệt
  for (const [i, a, e, p, q] of [[0, 3.65, 8.7, .3, 3.2], [2, .4, 4.3, .25, 3.2]]) { C.khung(T[i], T[i + 1]); b.hop(a, a + .14, p, q, 0, .14, TRS, 'b'); b.hop(e - .14, e, p, q, 0, .14, TRS, 'b'); b.hop(a, e, q - .14, q, 0, .14, TRS, 'b'); b.hop(a, e, p, p + .1, 0, .14, TRS, 'b'); }
  goc(); b.hop(.2, 3.3, 0, .12, 0, 1.1, DA, 'b'); C.khung(T[1], T[2]); b.hop(0, 3.4, 0, .12, 0, .8, DA, 'b');
  goc(); for (const [a, e] of [[3.4, 8.8]]) { b.hop(a, e, 0, .32, .9, 1.5, son('#a07f52'), ''); for (let x = a + .1; x < e; x += .2) b.hop(x - .07, x + .07, 0, .4, 1.5, 1.55, son('#8c6a40'), 'b'); }
  // ---- biển lớn quanh góc trên tầng trệt
  san(S, 3.6, 5.95, XANH, son('#3a3c42'), son('#8f9298')); doan(S, l => { for (const z of [3.6, 5.89]) b.hop(0, l, z, z + .07, 0, .04, VIEN, 'b'); });
  const rang = (s, z, r, q = {}) => {   // đĩa tròn hình chiếc răng
    const tr = (R, n = 28) => Array.from({ length: n }, (_, i) => [s + R * Math.cos(i * 2 * Math.PI / n), z + R * Math.sin(i * 2 * Math.PI / n)]), k = r / 1.0;
    D.tuong(tr(r), [], .1, son('#c4cbd8'), .1); D.tuong(tr(r * .92), [], .12, TRS, .02); const P = [[-.5, .42], [-.28, .55], [0, .45], [.28, .55], [.5, .42], [.52, .1], [.4, -.2], [.3, -.6], [.16, -.62], [.08, -.2], [0, -.1], [-.08, -.2], [-.16, -.62], [-.3, -.6], [-.4, -.2], [-.52, .1]].reverse();
    D.tuong(P.map(([x, y]) => [s + x * k * 1.12, z + y * k * 1.12]), [], .135, XANH, .02); D.tuong(P.map(([x, y]) => [s + x * k * .9, z + y * k * .9 + .02 * k]), [], .15, son('#e8eef6'), .02);
    D.tuong([[-.34, .1], [-.1, .02], [.2, .1], [.4, .3], [.42, .16], [.22, -.04], [-.1, -.12], [-.36, -.02]].reverse().map(([x, y]) => [s + x * k, z + y * k]), [], .165, son('#5d87c4'), .02); };
  C.khung(S[0], S[1]); chuV(2.3, 8.1, 5.15, 5.7, .05, 'PHÒNG KHÁM RĂNG - HÀM - MẶT', VANG, { nen: '#1f2f78' }); chuV(1, 9.1, 3.85, 5.1, .05, 'VINMI SMILE', VANG, { nen: '#1f2f78' });
  { const l = C.khung(S[1], S[2]); rang(l / 2, 4.8, 1); }
  C.khung(S[2], S[3]); [['NIỀNG RĂNG', '#dfe9f3'], ['CẤY GHÉP', '#cfe0ee'], ['RĂNG SỨ', '#e4e6ee']].forEach(([t, m], i) => { const a = .5 + i * 1.75; b.hop(a, a + 1.55, 4.35, 5.6, 0, .04, son(m), 'b'); chuV(a, a + 1.55, 3.85, 4.2, .05, t, VANG, { nen: '#1f2f78' }); });
  // ---- dải biển thứ hai = mép ban công tầng 4
  goc(); san(E, 11.25, 12.4, XANH); doan(E, l => { for (const z of [11.25, 12.35]) b.hop(0, l, z, z + .05, 0, .03, VIEN, 'b'); });
  C.khung(E[0], E[1]); chuV(1, 5.5, 11.5, 12.15, .04, 'TRUNG TÂM CHỈNH NHA', VANG, { nen: '#1f2f78' }); chuV(6.3, 11, 11.5, 12.15, .04, 'CÔNG NGHỆ TIÊN PHONG', VANG, { nen: '#1f2f78' });
  C.khung(E[1], E[2]); chuV(.35, 4, 11.5, 12.15, .04, 'CẤY GHÉP IMPLANT', VANG, { nen: '#1f2f78' }); C.khung(E[2], E[3]); chuV(.3, 4.4, 11.5, 12.15, .04, 'RĂNG SỨ THẨM MỸ', VANG, { nen: '#1f2f78' });
  // hai sườn chéo trắng đỡ dải biển
  goc(); for (const [a0, a1, d0] of [[-.02, .16, 0], [4.42, 4.95, .22]]) { const z = 5.95, y = 11.25, p = a0 + d0; b.mat([p, z, .12], [a1, z, .12], [a1, y, .92], [a0, y, .92], TRS); b.mat([p, z, 0], [p, z, .12], [a0, y, .92], [a0, y, 0], TRS); b.mat([a1, z, .12], [a1, z, 0], [a1, y, 0], [a1, y, .92], TRS); }
  // ---- ban công tầng 5, 6 và mái
  goc(); san(E, 14.72, 15.2, TRS); goc(); san(E, 18.12, 18.6, TRS); goc(); san(E, 21.6, 22.95, XANH, DO, ['bt_loang', '#a8a498']); doan(E, l => { for (const z of [21.6, 22.89]) b.hop(0, l, z, z + .06, 0, .03, VIEN, 'b'); });
  for (const [z, h] of [[12.4, .5], [15.2, 1.05], [18.6, 1.2]]) { lan([[0, .95], [3.5, .95]], z, z + h); lan([[7.2, .95], ...E.slice(1)], z, z + h); }
  goc(); b.mat([0, 22.95, 0], [10.8, 22.95, 0], [13.3, 22.95, -2.4], [0, 22.95, -2.4], ['bt_loang', '#a8a498']); b.mat([0, 22.95, -2.4], [13.3, 22.95, -2.4], [13.7, 22.95, -7.6], [0, 22.95, -7.6], ['bt_loang', '#a8a498']);
  C.khung(E[0], E[1]); chuV(1, 10.4, 21.85, 22.7, .04, 'PHÒNG KHÁM RĂNG - HÀM - MẶT', VANG, { nen: '#1f2f78' }); { const l = C.khung(E[1], E[2]); rang(l / 2, 22.95, .95); D.tuong(Array.from({ length: 20 }, (_, i) => [l / 2 - .93 * Math.cos(i * Math.PI / 10), 22.95 + .93 * Math.sin(i * Math.PI / 10)]), [], .02, son('#c4cbd8'), .02); b.mat([l / 2 + .9, 22.95, 0], [l / 2 - .9, 22.95, 0], [l / 2 - .6, 23.7, 0], [l / 2 + .6, 23.7, 0], son('#8b93a4')); }
  C.khung(E[2], E[3]); chuV(.4, 4.6, 21.85, 22.7, .04, 'VINMI SMILE', VANG, { nen: '#1f2f78' });
  // ---- hai tấm hoa gạch trắng và biển hình răng
  goc(); for (const [a, e] of [[3.5, 5.2], [5.45, 7.2]]) {
    b.tam(a, e, 12.4, 21.6, .78, son('#77787a')); b.hop(a, a + .1, 12.4, 21.6, .74, 1, TRS, 'b'); b.hop(e - .1, e, 12.4, 21.6, .74, 1, TRS, 'b');
    const n = 6, k = 34, c = (e - a - .2) / n, d = 9.2 / k; for (let i = 1; i < n; i++) b.tam(a + .1 + c * i - .075, a + .1 + c * i + .075, 12.4, 21.6, .93, TRS); for (let i = 0; i <= k; i++) b.tam(a + .1, e - .1, Math.max(12.4, 12.4 + d * i - .07), Math.min(21.6, 12.4 + d * i + .07), .925, TRS);
    b.mat([e, 12.4, .95], [e, 12.4, 0], [e, 21.6, 0], [e, 21.6, .95], TRS); b.mat([a, 12.4, 0], [a, 12.4, .95], [a, 21.6, .95], [a, 21.6, 0], TRS); }
  b.hop(5.2, 5.45, 12.4, 21.6, .7, .8, son('#9a9b9c'), 'b'); b.hop(5.29, 5.36, 12.4, 15.8, .95, 1.03, DO, 'b');
  { const R = [[-1.55, 1.2], [-1.1, 1.62], [-.55, 1.5], [0, 1.25], [.55, 1.5], [1.1, 1.62], [1.55, 1.2], [1.62, .5], [1.4, -.3], [1.05, -1.3], [.72, -1.62], [.42, -1.3], [.2, -.75], [0, -.62], [-.2, -.75], [-.42, -1.3], [-.72, -1.62], [-1.05, -1.3], [-1.4, -.3], [-1.62, .5]].reverse(); D.tuong(R.map(([x, y]) => [5.33 + x * 1.03, 17.2 + y * 1.03]), [], 1.12, son('#b9babd'), .16); D.tuong(R.map(([x, y]) => [5.33 + x, 17.2 + y]), [], 1.18, TRS, .06); }
  chuV(4.35, 6.3, 17.75, 18.4, 1.2, 'VINMI', VANG, { nen: '#f1efe9' }); chuV(4.2, 6.45, 17, 17.65, 1.2, 'SMILE', VANG, { nen: '#f1efe9' });
  // ---- cột đỏ nâu cuối mặt phố Đoàn Thượng
  C.khung(T[2], T[3]); b.hop(4.5, 5.2, 5.95, 22.95, 0, 1.6, DO, 'b'); for (const z of [12.9, 16.4, 19.9]) { b.tam(4.62, 5.08, z, z + 1.5, 1.62, TRS); b.mat([4.49, z, .5], [4.49, z, 1.4], [4.49, z + 1.5, 1.4], [4.49, z + 1.5, .5], TRS); }
  // ---- tường hông, tường sau
  const TH = ['s_mua', '#d6d3cb']; { const l = C.khung([0, -7.6], [0, 0]); b.tangZ = [0, 21.6]; b.tam(0, l, 0, 22.95, 0, TH); } { const l = C.khung([13.7, -7.6], [0, -7.6]); b.tam(0, l, 0, 22.95, 0, TH); }
  C.dong('nha_khoa');
  // ---- nhà ống sáu tầng phía sau, mặt nhìn ra phố Đoàn Thượng
  [b, D] = C.mo(); const XM = ['s_mua', '#cfd0ce'], CU = son('#8f9192'); let l = C.khung(SAU[0], SAU[1]);
  [0, 3.7, 7.5, 11.2, 14.8, 18.4, 23.2].forEach((z, i, Z) => { if (i > 5) return; const y = Z[i + 1]; b.tangZ = [z, y]; if (!i) { b.tuong(0, l, 0, y, 0, son('#3a3636'), [[.5, 4.2, .15, 3.25], [4.9, 8.6, .15, 3.25]], .2); for (const [a, e] of [[.5, 4.2], [4.9, 8.6]]) b.tam(a, e, .15, 3.25, -.19, ['cuon', '#d8d8d2']); return; }
    tuong(l, z, y, [[.4, 1.6, z + .8, z + 2.7], [2.7, 5.2, z + .05, z + 2.6], [6.1, 8.3, z + .8, z + 2.6]], XM); b.hop(2.2, l, z - .3, z + .02, 0, 1.25, son('#dcdcd8'), 'b'); b.hop(2.2, l, z + .02, z + .2, 1.15, 1.25, son('#dcdcd8'), 'd');
    b.tam(2.25, l - .05, z + .2, z + 1.05, 1.2, KLC); b.mat([2.25, z + .2, 0], [2.25, z + .2, 1.2], [2.25, z + 1.05, 1.2], [2.25, z + 1.05, 0], KLC); b.mat([l - .05, z + .2, 1.2], [l - .05, z + .2, 0], [l - .05, z + 1.05, 0], [l - .05, z + 1.05, 1.2], KLC); b.hop(2.2, l, z + 1.05, z + 1.1, 1.16, 1.24, CU, ''); b.hop(1.75, 2.15, z + .9, z + 1.5, 0, .32, son('#dedfdc'), 'b'); });
  b.hop(-.05, .15, 3.7, 23.2, 0, .5, XM, 'b'); b.hop(0, l, 22.8, 23.2, 0, 1.25, son('#dcdcd8'), 'b');
  for (const [P, Q] of [[SAU[1], SAU[2]], [SAU[2], SAU[3]], [SAU[3], SAU[0]]]) { const k = C.khung(P, Q); b.tangZ = [0, 23.2]; b.tam(0, k, 0, 23.2, 0, XM); }
  C.khung(SAU[0], SAU[1]); C.bong(23.2, ['bt_loang', '#a8a498'], 0, l, -12, 0); b.hop(3, 5.6, 23.2, 25.2, -7, -4, XM, 'd');
  C.dong('nha_sau_nha_khoa'); return C.chu;
}
