// Quanh quảng trường Độc Lập theo ảnh chụp từ trên cao thứ hai của LE (29/12/2026) : nhà thi đấu mái cong lam trắng bên hồ, bể bơi, tháp nước, nhà mái ngói cổ và dãy dài sau Agribank, xưởng ba mái và nhà kho lớn sau Bưu điện.
// Chân nhà đo trên ảnh vệ tinh (trừ độ nghiêng của mái), cao đo trên ảnh. Đoán : mặt khuất. Toạ độ map tuyệt đối.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { boDo } from './toa_lon.js';
const M = 39.37;
// [trái, phải khi đứng ngoài nhìn mặt chính, sâu, cao]
const NHA = {
  ntd: [[-31540, 3112], [-29940, 1982], 35, 11],
  xuong: [[-30040, -7560], [-29040, -8060], 122, 7.2], xuong4: [[-28440, -8380], [-28130, -8535], 33, 6.6], kho: [[-34110, -8020], [-32560, -8790], 70, 11],
};
const day4 = ([A, B, s]) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = -(B[1] - A[1]) / l * s * M, v = (B[0] - A[0]) / l * s * M; return [A, B, [B[0] + u, B[1] + v], [A[0] + u, A[1] + v]]; };
const BE1 = [[-30230, 4560], [-29780, 5060], [-29090, 4560], [-29530, 4010]], BE2 = [[-29070, 4030], [-28870, 4430], [-28370, 4030], [-28610, 3640]], SAN_BE = [[-30500, 4640], [-29880, 5300], [-28260, 4200], [-28760, 3330]];
const THAP = [-27440, 300];
const o8 = (c, r) => Array.from({ length: 8 }, (_, i) => [c[0] + Math.cos(i * Math.PI / 4) * r * M, c[1] + Math.sin(i * Math.PI / 4) * r * M]);
export const boThua = J => boKhoiTho(J, [...Object.values(NHA).map(day4), SAN_BE, o8(THAP, 6)]);
export const khoi = () => [...Object.entries(NHA).map(([k, e]) => langTru({ p: day4(e), z: [HE - M, HE + e[3] * M] })), langTru({ p: o8(THAP, 2.3), z: [HE - M, HE + 12 * M] })];
// cây dày quanh hai hồ và trong công viên, theo ảnh vệ tinh
const L = [], ra = (x, y, k, h, r) => L.push([x, y, k, h, r]), LOAI = ['xa_cu', 'sau', 'xa_cu', 'phuong', 'bang', 'sau', 'muong'];
[[-29000, 700], [-28650, 1000], [-28800, 300], [-28350, 600], [-28500, 1500], [-28050, 250], [-27950, 700], [-28150, 1800], [-27750, 1300], [-27500, 900], [-27700, -100], [-28300, -200], [-27300, -300], [-27850, 2100], [-27300, 2150], [-26850, 1900], [-26700, 900], [-29300, 1500], [-29900, 1500], [-30350, 1650], [-30700, 2000], [-30200, 2000], [-29500, 1050], [-26600, 1700], [-27950, -650], [-28450, -700], [-27400, -900], [-28000, -1200],
  [-29500, -3700], [-29300, -4500], [-29500, -5000], [-30200, -5600], [-30350, -6700], [-30900, -7300], [-31200, -7000], [-29900, -8300], [-29400, -8700], [-31700, -8000], [-28700, -3600], [-30900, -4600], [-26950, -4100], [-26900, -4600]].forEach(([x, y], i) => ra(x, y, LOAI[i % 7], 9.5 + (i * 37 % 10) * .55, 9 + (i * 53 % 10) * .6));
export const CAY = L.map(q => [...q, 2]);

export function dung({ sang, vN, them }) {
  const C = congCu({ W: (x, y) => [x, y], sang, vN, them }), H = boDo(C), { khung, son, luu, tra } = C; let b, D;
  const mo = () => { [b, D] = H.mo(); }, mb = k => [khung(NHA[k][0], NHA[k][1]), NHA[k][2]];
  const hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };

  mo(); { const hai = (q, m) => { b.mat(q[0], q[1], q[2], q[3], m); b.mat(q[1], q[0], q[3], q[2], m); };
  // ---- nhà thi đấu : tường trắng, ô kính bậc thang, cột tròn trắng đỡ giàn thép, mái tôn hai cấp
    const w = khung(NHA.ntd[0], NHA.ntd[1]), sau = NHA.ntd[2], T = ['s_nhe', '#e4e6e4'], V = son('#f8f9f7'), TH = son('#6e6257'), NGOC = ['#3a7a72', '#44887e', '#336c66'], XB = ['#2a4fb0', '#3560c0'], zt = 8.9, zg = 10.9, ra = 5.2;
    const K0 = luu(); H.quanh(w, sau, (i, l) => { b.tangZ = [0, 8]; b.tam(0, l, 0, 8, 0, T); b.hop(0, l, 8, 8.35, -.2, .2, V, ''); b.tam(0, l, 8.35, zg, i ? 0 : -1.2, i ? T : son('#5a5248')); if (i) for (let x = 3; x < l - 3; x += 5) H.kinh(x, x + 2.4, 2.2, 4.4, .02, { k: '#3a7a72', kh: '#dfe4e2', dung: 2, ngang: 1 }); });
    const o1 = (a, n, z, m, i) => { for (let j = 0; j < n; j++) b.tam(a + j * .8 + .03, a + j * .8 + .77, z + .03, z + .77, .04, ['kinh_o', m[(i + j) % m.length], m[(i * 2 + j + 1) % m.length]]); }, bac = (a, L, m, z = 1.4) => { L.forEach(([d, n], i) => { b.tam(a + d * .8 - .04, a + (d + n) * .8 + .04, z + i * .8 - .04, z + i * .8 + .84, .025, son('#e8eceb')); o1(a + d * .8, n, z + i * .8, m, i); }); };
    const c = w / 6, m = w / 2; bac(1.6, [[0, 3], [0, 3], [0, 3]], NGOC); bac(c + .9, [[0, 5], [0, 5], [0, 5]], NGOC); bac(c * 2 - 5.6, [[0, 7], [0, 7], [2, 5], [2, 3], [2, 2]], XB); bac(c * 4 - 7.6, [[0, 8], [1, 7], [4, 4], [5, 3], [6, 2]], NGOC); bac(c * 5 + 2.4, [[0, 3], [0, 3], [0, 3]], NGOC); bac(w - 4.4, [[0, 3], [0, 3], [0, 3]], NGOC);
    b.hop(c * 4 + 3.4, c * 4 + 5.6, 0, 4.6, 0, .25, son('#b8303a'), 'b'); b.hop(c * 4 + 2.6, c * 4 + 6.2, 4.6, 6.4, 0, .3, V, 'b'); b.hop(c + 5.8, c + 7.4, 0, 6.2, 0, .5, V, 'b');
    C.tra(K0);
    // cửa chính xanh, biển ngang, bậc cấp
    b.hop(m - 5.4, m + 5.4, 0, .9, 0, 2.2, ['bt_loang', '#b8aca0'], 'bd'); H.bac(m - 5, m + 5, 2.2, 6, .15, .3, ['gach_men', '#b89a84']); for (const [a, e, k] of [[m - 5, m - 2.3, 0], [m - 1.6, m + .8, 1], [m + 1.6, m + 4.6, 0]]) H.kinh(a, e, .9, 4, .06, { k: k ? '#5a8ae0' : '#24479c', kh: '#1c3a8a', dung: 1, ngang: 1 }); for (let i = 0; i < 2; i++) o1(m - 5, 12, 4.15 + i * .8, NGOC, i); b.hop(m - 3.6, m + 3.6, 4.7, 5.5, .1, .25, son('#cfe4f4'), 'b'); H.chu(m - 3.4, m + 3.4, 4.8, 5.4, .27, 'NHÀ THI ĐẤU THỂ THAO', '#1c4aa0'); H.song(m - 6.5, m + 6.5, 8.35, .1, son('#c8ccc8'));
    // cột tròn, giàn thép ba lớp
    for (let j = 0; j <= 6; j++) { const x = Math.min(w - 1, Math.max(1, c * j)); D.tien(x, 3, 0, [[1, 0], [1, .5], [.68, .55], [.56, zt - .3], [.8, zt]], V, 12); D.tien(x, -1, 8, [[.4, 0], [.4, zt - 8]], V, 8); }
    const thep = (P, Q, r = .07) => { const d = Q.map((v, k) => v - P[k]), L = Math.hypot(...d), n = Math.abs(d[1]) > L * .9 ? [r, 0, 0] : [0, r, 0], u = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]].map(v => v / L), S = [n, u, n.map(v => -v), u.map(v => -v)]; for (let k = 0; k < 4; k++) { const [a, e] = [S[k], S[(k + 1) % 4]], q = (B, f) => B.map((v, t) => v + f[t]); hai([q(P, a), q(P, e), q(Q, e), q(Q, a)], TH); } };
    const n = 22, dx = (w + 4) / n; for (const o of [ra, 2.4]) { for (const z of [zt, zg]) b.hop(-2, w + 2, z - .08, z + .08, o - .08, o + .08, TH, ''); for (let j = 0; j < n; j++) { const x = -2 + dx * j; thep([x, zt, o], [x + dx / 2, zg, o]); thep([x + dx / 2, zg, o], [x + dx, zt, o]); } } for (let j = 0; j <= n; j++) { const x = -2 + dx * j; thep([x, zt, ra], [x, zt, -1]); if (j < n) { thep([x + dx / 2, zg, ra], [x + dx, zt, 2.4], .05); thep([x + dx / 2, zg, 2.4], [x, zt, ra], .05); } } for (const x of [-2, w + 2]) for (let k = 0; k < 8; k++) { const o = ra - 4 * k; thep([x, zt, o], [x, zg, o - 2]); thep([x, zg, o - 2], [x, zt, o - 4]); }
    // mái : hai chái võng gặp nhau ở nóc, viền lam trắng, đầu hồi hai lớp diềm (ảnh từ trên cao của LE)
    C.tra(K0); C.xoay(1, w, sau); const x0 = -5.8, x1 = sau + 1.6, g = (x0 + x1) / 2, r = (x1 - x0) / 2, N = 20, MT = ['s_ton', '#c6cde2'], LAM = son('#5b80c4'), LAM2 = son('#7f9cd2'), TG = ['s_nhe', '#e9ecf2'];
    const cong = (z0, z1) => s => z0 + (z1 - z0) * Math.pow(1 - Math.min(1, Math.abs(s - g) / r), 1.6), Z = cong(11, 18), Z2 = cong(7, 13.6), S = Array.from({ length: N + 1 }, (_, i) => x0 + (x1 - x0) * i / N);
    const maiV = (f, o0, o1, m) => { let u = 0; for (let i = 0; i < N; i++) { const [p, q] = [S[i], S[i + 1]], l = Math.hypot(q - p, f(q) - f(p)); b.mat([p, f(p), o1], [q, f(q), o1], [q, f(q), o0], [p, f(p), o0], m, [[0, u], [0, u + l], [o1 - o0, u + l], [o1 - o0, u]]); u += l; b.mat([q, f(q) - .14, o1], [p, f(p) - .14, o1], [p, f(p) - .14, o0], [q, f(q) - .14, o0], TG, null, .7); } };
    const diem = (f, o, ds, y = 1) => { for (let i = 0; i < N; i++) { const [p, q] = [S[i], S[i + 1]]; let z = 0; for (const [h, m] of ds) { const V2 = [[p, f(p) - z - h, o], [q, f(q) - z - h, o], [q, f(q) - z, o], [p, f(p) - z, o]]; y > 0 ? b.mat(...V2, m) : b.mat(V2[1], V2[0], V2[3], V2[2], m); z += h; } } };
    maiV(Z, -w - 1.6, 1.6, MT); diem(Z, 1.6, [[.4, V], [1, LAM]]); diem(Z, -w - 1.6, [[.4, V], [1, LAM]], -1); maiV(Z2, 0, 4.6, MT); diem(Z2, 4.6, [[.35, V], [.85, LAM2]]); maiV(Z2, -w - 4.6, -w, MT); diem(Z2, -w - 4.6, [[.35, V], [.85, LAM2]], -1);
    for (const [o, y] of [[0, 1], [-w, -1]]) { b.tangZ = [0, 11]; for (let i = 0; i < N; i++) { const [p, q] = [S[i], S[i + 1]].map(v => Math.min(sau, Math.max(0, v))); if (q - p < .01) continue; const G = [[p, 8, o], [q, 8, o], [q, Z(q), o], [p, Z(p), o]]; y > 0 ? b.mat(...G, TG) : b.mat(G[1], G[0], G[3], G[2], TG); } }
    for (const [x, y] of [[x0, -1], [x1, 1]]) { const z = 11, G = [[x, z - .5, 1.6], [x, z - .5, -w - 1.6], [x, z, -w - 1.6], [x, z, 1.6]]; y > 0 ? b.mat(...G, LAM) : b.mat(G[1], G[0], G[3], G[2], LAM); } b.hop(g - .3, g + .3, 17.85, 18.2, -w - 1.6, 1.6, V, '');
    for (let k = 1; k < 6; k++) { const x = sau * k / 6; b.hop(x - .2, x + .2, 0, 8, 0, .3, V, 'td'); b.hop(x - .2, x + .2, 0, 8, -w - .3, -w, V, 'td'); } }
  C.dong('qdl_nha_thi_dau');

  // ================ bể bơi hai ô sau nhà thi đấu, tháp nước tròn trong công viên
  mo(); { khung([0, 0], [100, 0]); const nen = (P, z, m) => { const Q = P.map(([x, y]) => [x / M, z, -y / M]); const t = (Q[1][0] - Q[0][0]) * (Q[2][2] - Q[0][2]) - (Q[1][2] - Q[0][2]) * (Q[2][0] - Q[0][0]); b.mat(...(t < 0 ? Q : [Q[3], Q[2], Q[1], Q[0]]), m, P.map(([x, y]) => [x / M, y / M])); }; nen(SAN_BE, .05, ['gach_men', '#cf9478']); nen(BE1, .1, son('#1f6b4c')); nen(BE2, .1, son('#1f7a58'));
    for (const B of [BE1, BE2]) B.forEach((p, i) => { const l = khung(B[(i + 1) % 4], p); b.hop(-.4, l + .4, 0, .28, -.1, .5, ['gach_men', '#d8dcd8'], 'd'); });
    khung(THAP, [THAP[0] + 100, THAP[1]]); D.tien(0, 0, 0, [[2.3, 0], [1.9, 6.6], [2.2, 7.2], [5.4, 8.5], [5.6, 8.8], [5.6, 12.2], [5.2, 12.5], [0, 13]], ['bt_loang', '#7a6a60'], 24); } C.dong('qdl_be_boi');

  // ================ xưởng : ba mái dài song song, cửa trời trên nóc ; nhà kho hai mái vàng nâu, tường trắng
  mo(); { const [w, sau] = mb('xuong'), n = 3, c = w / n, MX = ['n_do', '#5c524e'], TX = ['s_mua', '#c9c0a8'], KX = son('#6f7468'); H.quanh(w, sau, (i, l) => { b.tangZ = [0, 5.4]; b.tam(0, l, 0, 5.4, 0, TX); b.tam(0, l, 0, .8, .01, ['s_mua', '#9a9484']); const N = Math.round(l / 4.2); for (let j = 0; j <= N; j++) { const x = Math.min(l - .2, l * j / N + .2); b.hop(x - .2, x + .2, 0, 5.4, 0, .16, TX, 'td'); if (j < N) b.tam(l * j / N + 1, l * (j + 1) / N - .6, 2.2, 4.4, .02, ['cua_kinh', '#7c8478', '#3c4644']); } });
    const K = luu(); for (let j = 0; j < n; j++) { tra(K); H.doi(c * j, 0); const m = c / 2, z = 5.4, h = 2.4; for (const [p, q] of [[0, m], [c, m]]) { const V = [[p, z, .4], [q, z + h, .4], [q, z + h, -sau - .4], [p, z, -sau - .4]], uv = [[0, 0], [0, 5], [sau, 5], [sau, 0]]; p < q ? b.mat(V[0], V[1], V[2], V[3], MX, uv) : b.mat(V[1], V[0], V[3], V[2], MX, [uv[1], uv[0], uv[3], uv[2]]); }
      for (const [o, y] of [[0, 1], [-sau, -1]]) { const V = [[0, z, o], [c, z, o], [m, z + h, o]]; y > 0 ? b.mat(V[0], V[1], V[2], V[2], TX) : b.mat(V[1], V[0], V[2], V[2], TX); }
      for (let o = -sau + 3; o < -6; o += 13) { b.hop(m - 1.1, m + 1.1, z + h - .5, z + h + .7, o, o + 9, KX, ''); b.hop(m - 1.35, m + 1.35, z + h + .7, z + h + .82, o - .2, o + 9.2, MX, ''); } b.hop(-.3, .3, z - .15, z + .12, -sau, 0, son('#4a4440'), ''); if (j === 0) { const o = -52; b.mat([.6, z + .32, o], [m - .2, z + h + .0, o], [m - .2, z + h + .0, o - 16], [.6, z + .32, o - 16], ['s_ton', '#3f7ca4']); } } } C.dong('qdl_xuong');
  mo(); { let [w, sau] = mb('xuong4'); const TX = ['s_mua', '#bdb49c']; H.quanh(w, sau, (i, l) => { b.tangZ = [0, 4.6]; b.tam(0, l, 0, 4.6, 0, TX); for (let x = 1.5; x + 1.6 < l; x += 4) b.tam(x, x + 1.6, 1.4, 3.4, .02, ['cua_kinh', '#7c8478', '#3c4644']); }); C.xoay(1, w, sau); C.maiHoi(sau, w, 4.6, 2, ['n_do', '#5c524e'], TX, .4);
    [w, sau] = mb('kho'); const c = w / 2, TK = ['s_nhe', '#ecebe6'], MK = ['s_ton', '#a08066'], K = luu(); H.quanh(w, sau, (i, l) => { b.tangZ = [0, 9]; b.tam(0, l, 0, 9, 0, TK); b.tam(0, l, 0, 1.2, .01, ['s_mua', '#c8c4ba']); const N = Math.round(l / 6); for (let j = 0; j <= N; j++) { const x = Math.min(l - .2, Math.max(.2, l * j / N)); b.hop(x - .2, x + .2, 0, 9, 0, .18, TK, 'td'); if (j < N) b.tam(l * (j + .5) / N - .7, l * (j + .5) / N + .7, 6.6, 7.8, .02, ['cua_kinh', '#d8dcdc', '#4a5a60']); } if (i % 2 === 0) for (const x of [l * .25, l * .75]) { b.hop(x - 2.4, x + 2.4, 0, 4.6, 0, .1, son('#7c98ac'), 'b'); for (let z = .4; z < 4.4; z += .4) b.hop(x - 2.3, x + 2.3, z, z + .05, .1, .13, son('#5f7c90'), 'b'); } });
    for (const p of [0, c]) { tra(K); H.doi(p, 0); C.xoay(1, c, sau); C.maiHoi(sau, c, 9, 2.1, MK, TK, .35); } tra(K); b.hop(c - .5, c + .5, 9, 9.3, -sau, 0, son('#d8d4cc'), ''); } C.dong('qdl_kho');
  return C.chu;
}
