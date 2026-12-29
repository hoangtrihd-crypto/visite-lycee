// Cầu Phú Lương cũ (29/12/2026) : cầu sắt đường sắt 381 m qua sông Thái Bình, giàn thép hở phía trên, hai lối đi bộ và xe máy hai bên ; đường sắt đắp cao, bốn dốc lên cầu, tháp canh và cầu chui bờ đông.
// Đo : ảnh vệ tinh z20 nắn thẳng dọc cầu (vị trí trụ, bề rộng), Street View 2019 hai đầu cầu, ảnh báo. Đoán : cao mặt cầu 5 m trên đất (đất trong map phẳng, thật cao 8 - 10 m trên nước), kết cấu dưới sàn, thời điểm sơn từng nhịp.
// Khung cầu : s dọc đường ray từ tây sang đông, o ngang (+ phía nam), mét ; gốc cách bờ tây 15 m.
import { langTru } from '../canh_nong.js';
import { HE } from '../via_he.js';
import * as CL from '../nha/cay_leo.js';
import { boKhoiTho, congCu } from './cong_cu.js';
import { boDo } from './toa_lon.js';
const M = 39.37, H = 5, A0 = [65000, 8990], B0 = [80500, 5680], L0 = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), e = [(B0[0] - A0[0]) / L0, (B0[1] - A0[1]) / L0], n = [e[1], -e[0]];
const O = [A0[0] + n[0] * 2 * M, A0[1] + n[1] * 2 * M], F = (s, o) => [O[0] + (e[0] * s + n[0] * o) * M, O[1] + (e[1] * s + n[1] * o) * M], G = (x, y) => { const a = x - O[0], c = y - O[1]; return [(a * e[0] + c * e[1]) / M, (a * n[0] + c * n[1]) / M]; };
const TRU = [15, 48, 93, 126, 165, 188, 221, 266, 311, 357, 396], S0 = TRU[0], S1 = TRU.at(-1);
const cx = (x, T) => { for (let i = 0; i + 1 < T.length; i++) if (x <= T[i + 1][0]) return T[i][1] + (T[i + 1][1] - T[i][1]) * Math.max(0, (x - T[i][0]) / (T[i + 1][0] - T[i][0])); return T.at(-1)[1]; };
const caoRay = x => cx(x, [[47000, 0], [64000, H], [85800, H], [97300, .05]]);
// đường sắt : điểm map ; [x, y, cao m] ; chia nhỏ 25 m
const chia = (P, b) => { const o = []; for (let i = 0; i + 1 < P.length; i++) { const [p, q] = [P[i], P[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) / M, k = Math.max(1, Math.round(l / b)); for (let j = 0; j < k; j++) o.push(p.map((v, c) => v + (q[c] - v) * j / k)); } o.push(P.at(-1)); return o; };
const RAY_T = chia([[31500, 15964], [35496, 15100], [39420, 14320], [43500, 13420], [47000, 12650], [51000, 11904], [54920, 11040], [59000, 10260], [62900, 9390], F(S0 - 14, 0), F(S0, 0)], 24).map(p => [...p, caoRay(p[0])]);
const RAY_D = chia([F(S1, 0), F(S1 + 14, 0), [82750, 5250], [84730, 4722], [85000, 4680]], 24).concat([[85360, 4630]], chia([[85360, 4630], [86600, 4480], [88360, 4447], [89900, 4623], [91440, 4920], [92990, 5382], [97500, 6800]], 24).slice(1)).map(p => [...p, caoRay(p[0])]);
const CHUI = [85000, 85360];
// bốn dốc : [điểm giữa, cao, rộng]
const doc = (P, w) => P.map(([p, z]) => [...p, z, w]);
const DOC = [
  doc([[F(S0, 4.4), H], [F(S0 - 24, 4.9), H], [[63600, 8790], 3.7], [[62600, 8850], 2], [[61700, 8990], .5], [[61180, 9070], -.09]], 3.9),
  doc([[F(S0, -4.4), H], [F(S0 - 18, -5.2), H], [[64200, 9470], 3.6], [[63300, 9690], 1.7], [[62500, 9850], -.03]], 3.2),
  doc([[F(S1, 4.4), H], [F(S1 + 26, 5.2), H], [[82413, 4900], 3.9], [[83151, 4600], 2.9], [[83800, 4060], 1.7], [[84130, 3500], .9], [[84390, 2840], .1], [[84500, 2400], -.09]], 4.4),
  doc([[F(S1, -4.4), H], [[81050, 5868], H], [[81950, 5815], H - .7], [[82700, 5745], 3], [[83600, 5670], 1.3], [[84500, 5640], -.09]], 4.4)];
const khoi8 = (T, B) => {   // khối lồi tám đỉnh : bốn đỉnh trên T, bốn đỉnh dưới B, cùng chiều
  const V = [...T, ...B], g = [0, 1, 2].map(k => V.reduce((a, v) => a + v[k], 0) / 8), lo = [0, 1, 2].map(k => Math.min(...V.map(v => v[k]))), hi = [0, 1, 2].map(k => Math.max(...V.map(v => v[k]))), P = [];
  const mat = (a, b, c) => { const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...q); if (l < 1) return; let m = q.map(v => v / l), d = m[0] * a[0] + m[1] * a[1] + m[2] * a[2]; if (m[0] * g[0] + m[1] * g[1] + m[2] * g[2] > d) { m = m.map(v => -v); d = -d; } d = Math.max(...V.map(v => m[0] * v[0] + m[1] * v[1] + m[2] * v[2])); P.push([...m, d]); };
  mat(T[0], T[1], T[2]); if (Math.abs(T[3][2] - T[0][2] + T[1][2] - T[2][2]) > 2) mat(T[0], T[2], T[3]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; mat(B[i], B[j], Math.hypot(...T[i].map((v, k) => v - B[i][k])) > 1 ? T[i] : T[j]); }
  return [lo, hi, [...P, [1, 0, 0, hi[0]], [-1, 0, 0, -lo[0]], [0, 1, 0, hi[1]], [0, -1, 0, -lo[1]], [0, 0, 1, hi[2]], [0, 0, -1, -lo[2]]]];
};
// mặt cắt đắp : mặt trên rộng w, mái dốc 1 : 1,35 ; trả về [trái trên, phải trên, trái chân, phải chân] cho từng điểm
const DOCMAI = 1.35, bien = (P, w0) => P.map((p, i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [(c[1] - a[1]) / l, (a[0] - c[0]) / l], w = (p[3] ?? w0) / 2, r = w + p[2] * DOCMAI, q = (k, z) => [p[0] + u[0] * k * M, p[1] + u[1] * k * M, z]; return [q(-w, p[2]), q(w, p[2]), q(-r, 0), q(r, 0)]; });
const mapZ = ([x, y, z]) => [x, y, HE + z * M], o4 = (s0, s1, o0, o1) => [F(s0, o0), F(s1, o0), F(s1, o1), F(s0, o1)];
const LAP = [[S0 - 18, S0, -6.4, 6.4], [S1, S1 + 27, -6.6, 6.8]];   // đất lấp giữa đường ray và hai dốc sát đầu cầu
const THAP = G(81900, 5592);
export const boThua = J => {
  const K = []; for (const [P, w] of [[RAY_T, 7], [RAY_D, 7], ...DOC.map(d => [chia(d, 30), 6])]) { const q = bien(P, w).map(v => [v[2], v[3]]); for (let i = 0; i + 1 < q.length; i++) K.push([q[i][0], q[i + 1][0], q[i + 1][1], q[i][1]]); } K.push(o4(S0 - 40, S1 + 46, -10, 10));
  for (const o of K) { const h = [Math.min(...o.map(v => v[0])) - 1500, Math.max(...o.map(v => v[0])) + 1500]; if (h[1] < h[0]) return; }
  for (let i = 0; i < K.length; i += 12) boKhoiTho(J, K.slice(i, i + 12));
  if (J.chan) for (const c of J.chan) { const p = G(c[0], c[1]), q = G(c[2], c[3]); if (Math.max(p[0], q[0]) > 20 && Math.min(p[0], q[0]) < 400 && Math.min(p[1], q[1]) < 8 && Math.max(p[1], q[1]) > -8) c[4] = HE + (H - 1.2) * M; }   // tường chắn mép nước hạ xuống dưới mặt cầu để đi qua được
};
export const khoi = () => {
  const K = [], lt = (p, z0, z1) => K.push(langTru({ p, z: [HE + z0 * M, HE + z1 * M] })), dap = (P, w) => { const q = bien(P, w); for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]]; if (P[i][2] < .06 && P[i + 1][2] < .06) continue; const T = [a[0], a[1], b[1], b[0]].map(mapZ), B = [a[2], a[3], b[3], b[2]].map(v => [v[0], v[1], HE - 30]); K.push(khoi8(T, B)); } };
  dap(RAY_T, 5); const i = RAY_D.findIndex(p => p[0] >= CHUI[1]); dap(RAY_D.slice(0, i), 5); dap(RAY_D.slice(i), 5); for (const d of DOC) dap(chia(d, 14), 4);
  for (const [a, b, c, d] of LAP) lt(o4(a, b, c, d), -1, H);
  { const [p, q] = [RAY_D[i - 1], RAY_D[i]], l = 2.6 * M; lt([[p[0], p[1] - l], [q[0], q[1] - l], [q[0], q[1] + l], [p[0], p[1] + l]], H - .9, H); }
  lt(o4(S0 - .5, S1 + .5, -4.95, 4.95), H - .9, H);
  for (let i = 0; i + 1 < TRU.length; i++) for (const k of [-1, 1]) { lt(o4(TRU[i] + .4, TRU[i + 1] - .4, k * 2.6 - .25, k * 2.6 + .25), H, H + 4); lt(o4(TRU[i], TRU[i + 1], k * 4.95 - .08, k * 4.95 + .08), H, H + 2.4); }
  for (const s of TRU.slice(1, -1)) lt(o4(s - 1.1, s + 1.1, -4, 4), -3, H - .9);
  lt(o4(THAP[0] - 1.7, THAP[0] + 1.7, THAP[1] - 1.7, THAP[1] + 1.7), 0, H + 8);
  return K;
};
const R = i => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };
export const CAY = (() => { const o = [], th = (P, w, buoc, k, ben = [-1, 1]) => { const Q = chia(P, buoc), q = bien(Q, w); q.forEach((v, i) => ben.forEach((b, j) => { const r = R(i * 7 + j * 3 + k); if (r < .3) return; const g = v[b < 0 ? 2 : 3], t = v[b < 0 ? 0 : 1], l = Math.hypot(g[0] - t[0], g[1] - t[1]) || 1, x = (1.2 + R(i + k + j * 50) * 3.4) * M; o.push([Math.round(g[0] + (g[0] - t[0]) / l * x), Math.round(g[1] + (g[1] - t[1]) / l * x), ['cau_bui', 'xoai', 'bang', 'nhan', 'sau', 'cay_cut', 'muong', 'da_si'][Math.floor(R(i * 3 + k + j) * 8)], +(2.6 + R(i * 5 + k) * 4.4).toFixed(1), +(2.4 + R(i * 11 + k) * 3.4).toFixed(1), 2]); })); };
  th(RAY_T.filter(p => p[0] > 48500 && p[0] < 64000), 5, 13, 1, [-1]); th(DOC[0].slice(1, 4), 4, 12, 5, [-1]); th(DOC[2].slice(1, 6), 4, 11, 9, [-1]); th(DOC[3].slice(1, 4), 4, 12, 13, [1]); th(RAY_D.filter(p => p[0] > 85700 && p[0] < 96000), 5, 14, 17);
  for (const [s, k, a] of [[S0, -1, 1], [S0, 1, 4], [S1, -1, 7], [S1, 1, 10]]) for (let i = 0; i < 7; i++) { const x = s + (s === S0 ? 6 + i * 6 : -4 - i * 3.6), p = F(x, k * (8 + R(i + a) * 12)); o.push([Math.round(p[0]), Math.round(p[1]), ['cau_bui', 'bang', 'sau', 'cay_non'][Math.floor(R(i * 3 + a) * 4)], +(3 + R(i * 9 + a) * 3.6).toFixed(1), +(2.6 + R(i * 4 + a) * 2.8).toFixed(1), 2]); }
  return o; })();

export function dung({ sang, vN, them }) {
  const C = congCu({ W: (x, y) => [x, y], sang, vN, them }), BD = boDo(C), { son } = C; let b, D;
  const mo = () => { [b, D] = BD.mo(); C.khung(F(0, 0), F(100, 0)); }, hai = (q, m, uv) => { b.mat(...q, m, uv); b.mat(q[1], q[0], q[3], q[2], m, uv && [uv[1], uv[0], uv[3], uv[2]]); };
  const g = ([x, y, z]) => { const [s, o] = G(x, y); return [s, z, o]; };
  const RI = '#75503f', RI2 = '#5d4438', XAM = '#97a0a5', GI = son('#6b4a3a'), RAYM = son('#6a4c3c'), TAVET = ['be_tong', '#958a7c'], DA = ['da', '#a59c92'], COM = ['co', '#5f7243'], NHUA = ['nhua', '#a8a49b'], BT = ['bt_loang', '#a9a498'];
  // thanh trong mặt giàn (s, z), bề rộng w, dày từ o0 tới o1 ; hai mặt lớn và hai cạnh
  const thanh = (p, q, w, o0, o1, m, lech = 0) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), a = [-dz / l, dx / l], P = [[p[0] + a[0] * (lech - w / 2), p[1] + a[1] * (lech - w / 2)], [q[0] + a[0] * (lech - w / 2), q[1] + a[1] * (lech - w / 2)], [q[0] + a[0] * (lech + w / 2), q[1] + a[1] * (lech + w / 2)], [p[0] + a[0] * (lech + w / 2), p[1] + a[1] * (lech + w / 2)]]; if (dx < 0) { P.reverse(); }
    b.mat(...P.map(v => [...v, o1]), m); b.mat(...[1, 0, 3, 2].map(i => [...P[i], o0]), m); b.mat([...P[0], o0], [...P[1], o0], [...P[1], o1], [...P[0], o1], m, null, .7); b.mat([...P[3], o1], [...P[2], o1], [...P[2], o0], [...P[3], o0], m); };
  const khau = (p, q, w, o, m) => { for (const k of [-1, 1]) thanh(p, q, .1, o - .13, o + .13, m, k * (w / 2 - .05)); b.nho(() => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = Math.round(l / .62), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l; for (let i = 1; i < c; i++) { const t = i / c, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; for (const k of [-.12, .12]) thanh([x + dz * w / 2, z - dx * w / 2], [x - dz * w / 2, z + dx * w / 2], .17, o + k - .008, o + k + .008, m); } }); };
  const day = (p, q, vong, r = .022) => { const m = son('#2c2c2e'), c = 7; for (let i = 0; i < c; i++) { const f = t => p.map((v, k) => v + (q[k] - v) * t - (k === 1 ? 4 * vong * t * (1 - t) : 0)), a = f(i / c), e2 = f((i + 1) / c); hai([[a[0], a[1] - r, a[2]], [e2[0], e2[1] - r, e2[2]], [e2[0], e2[1] + r, e2[2]], [a[0], a[1] + r, a[2]]], m); } };
  // ---- từng hai nhịp một lưới
  TRU.slice(0, -1).forEach((s0, i) => {
    if (i % 2 === 0) mo(); const s1 = TRU[i + 1], L = s1 - s0, a = s0 + .35, z1 = s1 - .35, np = Math.max(4, Math.round((z1 - a) / 5 / 2) * 2), c = (z1 - a) / np, ht = L > 40 ? 4.1 : 3.5, mau = i > 6 ? XAM : i === 3 || i === 5 ? '#86776c' : i % 3 ? RI : RI2, m = son(mau), m2 = son(i > 6 ? '#858e93' : '#614639');
    b.tangZ = [0, H + ht + 6];
    for (const k of [-1, 1]) { const o = k * 2.6, X = j => a + j * c;
      b.hop(a, z1, H - .5, H - .1, o - .17, o + .17, m, ''); b.hop(X(1) - .2, X(np - 1) + .2, H + ht - .36, H + ht, o - .19, o + .19, m, '');
      khau([X(0) + .1, H - .2], [X(1), H + ht - .18], .42, o, m); khau([X(np) - .1, H - .2], [X(np - 1), H + ht - .18], .42, o, m);
      for (let j = 1; j < np; j++) { khau([X(j), H - .2], [X(j), H + ht - .2], .28, o, m); if (j < np - 1) { const len = j % 2; khau([X(j), len ? H + ht - .2 : H - .2], [X(j + 1), len ? H - .2 : H + ht - .2], .34, o, m); } }
      b.nho(() => { for (let j = 1; j < np; j++) for (const z of [H - .32, H + ht - .5]) for (const q of [-.205, .195]) b.hop(X(j) - .42, X(j) + .42, z - .3, z + .34, o + q, o + q + .012, m2, ''); });
      // lối đi : tấm thép gân, lan can ngoài ba thanh, dây trắng phía trong, ống nước
      const x0 = k > 0 ? 2.85 : -4.9, x1 = k > 0 ? 4.9 : -2.85, og = k * 4.92; b.hop(s0, s1, H - .07, H, x0, x1, [i % 2 ? 's_ton' : 'be_tong', i % 2 ? '#8b7a6c' : '#9d9184'], ''); b.hop(s0, s1, H - .42, H - .07, og - .1, og + .1, m2, 'd');
      const nl = Math.round(L / 2); for (let j = 0; j < nl; j++) b.hop(s0 + j * L / nl - .04, s0 + j * L / nl + .04, H - .1, H + 1.12, og - .04, og + .04, son('#b9b9b2'), 'd'); b.hop(s0, s1, H + 1.06, H + 1.14, og - .04, og + .04, son('#c9c9c4'), ''); b.nho(() => { for (const z of [.3, .56, .82]) b.hop(s0, s1, H + z, H + z + .035, og - .018, og + .018, son('#8c6a55'), ''); for (const z of [.5, .95]) b.hop(s0, s1, H + z, H + z + .03, k * 2.86 - .015, k * 2.86 + .015, son('#dcdcd8'), ''); });
      b.hop(s0, s1, H - .34, H - .14, k * 5.12 - .1, k * 5.12 + .1, son(k > 0 ? '#5c6468' : '#3f4a52'), '');
    }
    // sàn : dầm ngang, hai dầm dọc, tà vẹt, ray
    for (let j = 0; j <= np; j++) b.hop(a + j * c - .13, a + j * c + .13, H - .95, H - .4, -4.9, 4.9, m2, ''); for (const o of [-.62, .62]) { b.hop(s0, s1, H - .75, H - .28, o - .12, o + .12, m2, 'd'); b.hop(s0, s1, H - .02, H + .13, o - .12, o - .05, RAYM, 'd'); b.hop(s0, s1, H - .02, H + .13, o * .62 - .03, o * .62 + .03, RAYM, 'd'); }
    b.nho(() => { const q = Math.round(L / .62); for (let j = 0; j < q; j++) b.hop(s0 + (j + .5) * L / q - .11, s0 + (j + .5) * L / q + .11, H - .27, H - .03, -1.15, 1.15, son(j % 5 ? '#4f443a' : '#6a5c4e'), ''); });
    // trụ : hai cột tròn bê tông, tường nối, mũ trụ ; trụ thứ sáu là giá thép
    if (i) { const T = son('#9f998c'), Tr = ['bt_loang', '#a59f92']; if (i !== 5) { for (const k of [-1, 1]) D.tien(s0, k * 2.7, -4, [[1.25, 0], [1.25, 3.4], [.98, 3.5], [.95, H + 2.75]], Tr, 14); b.hop(s0 - .7, s0 + .7, -4, .9, -2.7, 2.7, Tr, 'd'); b.hop(s0 - .55, s0 + .55, H - 2.6, H - 1.9, -2.7, 2.7, Tr, ''); b.hop(s0 - 1.1, s0 + 1.1, H - 1.55, H - 1.08, -4, 4, Tr, ''); }
      else { D.tien(s0, 0, -4, [[4.2, 0], [4.2, 3.3], [3.8, 3.6]], Tr, 14); b.hop(s0 - 1, s0 + 1, H - 1.4, H - 1.08, -3.6, 3.6, GI, ''); for (const k of [-1, 1]) for (const u of [-.7, .7]) b.hop(s0 + u - .16, s0 + u + .16, -.6, H - 1.4, k * 2.6 - .16, k * 2.6 + .16, GI, ''); }
      for (const k of [-1, 1]) b.hop(s0 - .7, s0 + .7, H - 1.08, H - .5, k * 2.6 - .26, k * 2.6 + .26, T, ''); }
    // cột dây điện thoại chữ H trên giàn phía nam
    if ([0, 2, 4, 6, 8, 9].includes(i)) { const s = i === 9 ? z1 - c : a + c, z = H + ht, X = son('#59665f'); for (const u of [-.38, .38]) b.hop(s - .06, s + .06, z, z + 4.6, 2.6 + u - .06, 2.6 + u + .06, X, ''); for (const h of [.8, 1.7, 2.6, 3.5]) b.hop(s - .03, s + .03, z + h, z + h + .06, 2.22, 2.98, X, ''); b.hop(s - .05, s + .05, z + 4.5, z + 4.62, 1.2, 4, X, ''); }
    // biển đường sông, đèn báo phía bắc
    if (i === 4 || i === 7) { const s = (s0 + s1) / 2; b.hop(s - .9, s + .9, H - 2, H - .4, -5.4, -5.34, son('#c23a2e'), ''); b.hop(s - .9, s + .9, H - 1.35, H - 1.05, -5.42, -5.4, son('#eee'), ''); }
    if (i % 2 || i === TRU.length - 2) C.dong('cầu Phú Lương');
  });
  // dây chạy dọc cầu
  mo(); const cot = [0, 2, 4, 6, 8, 9].map(i => { const s0 = TRU[i], s1 = TRU[i + 1], np = Math.max(4, Math.round((s1 - s0 - .7) / 5 / 2) * 2), c = (s1 - s0 - .7) / np, ht = s1 - s0 > 40 ? 4.1 : 3.5; return [i === 9 ? s1 - .35 - c : s0 + .35 + c, H + ht + 4.66]; });
  const cotD = [[84100, 4300], [82900, 4960], [81500, 5330]].map(p => G(...p)), cotT = [[60800, 9690], [62100, 9380], [63600, 9060]].map(p => G(...p)), DAY = [...cotT.map(([s, o]) => [s, 9.6, o]), ...cot.map(([s, z]) => [s, z, 2.6]), ...cotD.reverse().map(([s, o]) => [s, 12.4, o])];
  for (const [s, z, o] of [...DAY.slice(0, 3), ...DAY.slice(-3)]) { b.hop(s - .13, s + .13, 0, z, o - .13, o + .13, ['be_tong', '#a9a79f'], 'd'); b.hop(s - .05, s + .05, z - .12, z, o - 1.3, o + 1.3, son('#5c6460'), ''); }
  for (let i = 0; i + 1 < DAY.length; i++) [-1.1, -.5, .1, .6, 1.2].forEach((u, j) => { const [p, q] = [DAY[i], DAY[i + 1]]; day([p[0], p[1], p[2] + u], [q[0], q[1], q[2] + u], Math.hypot(q[0] - p[0], q[2] - p[2]) * (.018 + j * .003)); });
  C.dong('dây dọc cầu Phú Lương');
  // ---- nền đắp, ray, dốc
  const dap = (P, w, m, mMai = COM) => { const q = bien(P, w).map(v => v.map(g)); for (let i = 0; i + 1 < q.length; i++) { const [a, c] = [q[i], q[i + 1]], l = Math.hypot(c[0][0] - a[0][0], c[0][2] - a[0][2]); hai([a[0], a[1], c[1], c[0]].map(v => [v[0], v[1] + .02, v[2]]), m, [[0, 0], [w / 3, 0], [w / 3, l / 3], [0, l / 3]]); if (P[i][2] + P[i + 1][2] > .12) for (const [t, d] of [[0, 2], [1, 3]]) hai([a[d], c[d], c[t], a[t]].map((v, k) => k < 2 ? [v[0], -.1, v[2]] : v), mMai, [[0, 0], [l / 2, 0], [l / 2, P[i][2] * .85], [0, P[i][2] * .85]]); } return q; };
  const QUA = G(44870, 13119), ray = P => { for (let i = 0; i + 1 < P.length; i++) { const p = P[i], q = P[i + 1], K = C.luu(), l = C.khung(p, q), cat = Math.hypot(...G((p[0] + q[0]) / 2, (p[1] + q[1]) / 2).map((v, k) => v - QUA[k])) < 16, zz = [p[2], q[2]], t = s => zz[0] + (zz[1] - zz[0]) * s / l, sb = (s0, s1, o0, o1, h0, h1, m, ben) => { const A = [[s0, t(s0) + h1, o1], [s1, t(s1) + h1, o1], [s1, t(s1) + h1, o0], [s0, t(s0) + h1, o0]]; b.mat(...A, m); if (ben) { b.mat([s0, t(s0) + h0, o1], [s1, t(s1) + h0, o1], A[1], A[0], m); b.mat([s1, t(s1) + h0, o0], [s0, t(s0) + h0, o0], A[3], A[2], m); } };
      sb(0, l, -1.75, 1.75, 0, cat ? .03 : .16, cat ? NHUA : DA, 1); for (const u of [-.5, .5]) sb(0, l, u - .035, u + .035, cat ? 0 : .16, cat ? .05 : .36, RAYM, 1); if (!cat) b.nho(() => { for (let s = .35; s < l; s += .72) sb(s - .12, s + .12, -.95, .95, .1, .23, TAVET, 1); }); C.tra(K); } };
  const cum = (P, k = 22) => { for (let i = 0; i < P.length - 1; i += k) { mo(); const q = P.slice(i, i + k + 1); dap(q, 5, ['da', '#9a9488']); ray(q); C.dong('đường sắt Phú Lương'); } };
  cum(RAY_T); const ic = RAY_D.findIndex(p => p[0] >= CHUI[1]); cum(RAY_D.slice(0, ic)); cum(RAY_D.slice(ic));
  // cầu chui bờ đông : hai mố, sàn, tường chéo sọc trắng đen
  mo(); { const p = RAY_D[ic - 1], q = RAY_D[ic], l = C.khung(p, q); ray([p, q]); C.khung(p, q); b.hop(-.6, l + .6, H - 1, H - .02, -2.7, 2.7, BT, ''); for (const k of [-1, 1]) b.hop(-.6, l + .6, H - 1, H + .35, k * 2.7 - .14, k * 2.7 + .14, BT, '');
    for (const [s0, s1] of [[-1, 0], [l, l + 1]]) b.hop(s0, s1, -.5, H - .02, -2.7, 2.7, BT, '');
    for (const [s, h] of [[-.02, -1], [l + .02, 1]]) for (const k of [-1, 1]) { const R0 = H * DOCMAI, tam = (a, c, m, d) => hai([[s + h * d * -1, 0, k * (2.7 + a * R0)], [s - h * d, 0, k * (2.7 + c * R0)], [s - h * d, H * (1 - c), k * (2.7 + c * R0)], [s - h * d, H * (1 - a), k * (2.7 + a * R0)]], m); tam(0, 1, BT, 0); for (let i = 0; i < 7; i++) { const u = i / 7.6, z = H * (1 - u), w = .07; hai([[s - h * .02, 0, k * (2.7 + Math.max(0, u - .3 * (1 - u)) * R0)], [s - h * .02, 0, k * (2.7 + Math.max(.04, u - .3 * (1 - u) + w) * R0)], [s - h * .02, (z - H * w) * .96, k * (2.7 + (u + w) * R0)], [s - h * .02, z * .96, k * (2.7 + u * R0)]], son(i % 2 ? '#e4e2da' : '#dddbd2')); } } }
  C.dong('cầu chui Phú Lương');
  // dốc, đất lấp, lan can lưới cọc bê tông
  for (const [i, d] of DOC.entries()) { mo(); const P = chia(d, 9), q = dap(P, 4, NHUA); const X = son('#b7ada0'), LUOI = ['luoi', '#8f8579'];
    const rao = (k, tu, den) => { for (let j = tu; j < Math.min(den, q.length - 1); j++) { const [a, c] = [q[j][k], q[j + 1][k]], K = C.luu(); const m0 = [a[0], a[1], a[2]], m1 = [c[0], c[1], c[2]], n2 = 4; hai([[m0[0], m0[1], m0[2]], [m1[0], m1[1], m1[2]], [m1[0], m1[1] + 1.05, m1[2]], [m0[0], m0[1] + 1.05, m0[2]]], LUOI, [[0, 0], [9, 0], [9, 1.05], [0, 1.05]]); for (let h = 0; h < n2; h++) { const t = h / n2, s = m0[0] + (m1[0] - m0[0]) * t, z = m0[1] + (m1[1] - m0[1]) * t, o = m0[2] + (m1[2] - m0[2]) * t; b.hop(s - .06, s + .06, z - .2, z + 1.15, o - .06, o + .06, R(h + j * 5) > .5 ? X : son('#8d6a52'), 'd'); } C.tra(K); } };
    // phía đường ray có lưới ; phía ngoài lan can ở đoạn cao gần cầu
    const trong = i === 0 || i === 2 ? (Math.abs(q[2][0][2]) < Math.abs(q[2][1][2]) ? 0 : 1) : (Math.abs(q[2][0][2]) < Math.abs(q[2][1][2]) ? 0 : 1); rao(trong, 0, 7); rao(1 - trong, 0, 3);
    b.nho(() => { for (let j = 1; j < q.length - 1; j++) for (const k of [0, 1]) for (let h = 0; h < 2; h++) { const [t, f] = [q[j][k], q[j][k + 2]]; if (t[1] < .8) continue; const u = .12 + R(j * 9 + k * 3 + h) * .7, v = 1 - 0, r = .35 + R(j + h * 7 + k) * .55, p = t.map((w, c) => w + (f[c] - w) * u * v); CL.tanLa(b, p[0] + (R(j * 4 + h) - .5) * 5, p[1] + r * .5, p[2], r, ['long_nao', 'giay_la'][h], 9, 1); } });
    C.dong('dốc lên cầu Phú Lương'); }
  mo(); for (const [a, c, o0, o1] of LAP) { b.hop(a, c, -.2, H - .07, o0, o1, ['da', '#a39c8e'], ''); }
  for (const k of [0, 1]) { const s = k ? S1 : S0, h = k ? 1 : -1; b.hop(Math.min(s, s + h), Math.max(s, s + h), -3, H - .05, -5.4, 5.4, BT, ''); for (const o of [-4.8, 4.8]) b.hop(Math.min(s, s + h * 1.2), Math.max(s, s + h * 1.2), H - .1, H + 1.3, o - .16, o + .16, BT, ''); }
  // kè đá hai bờ
  for (const [s, h] of [[S0 + 1, 1], [S1 - 1, -1]]) hai([[s, H - 1.6, -7], [s, H - 1.6, 7], [s + h * 7, -1, 8.5], [s + h * 7, -1, -8.5]], ['da', '#8f897d'], [[0, 0], [7, 0], [7, 4], [0, 4]]);
  // tháp canh
  { const [s, o] = THAP, V = ['s_loang', '#dcc58c'], T = ['bt_loang', '#a8a190'], z = H; b.tangZ = [0, z + 9]; b.hop(s - 1.9, s + 1.9, 0, z, o - 1.9, o + 1.9, ['da', '#9f988a'], 'd'); b.hop(s - 1.5, s + 1.5, z, z + 4.6, o - 1.5, o + 1.5, V, ''); b.hop(s - 1.95, s + 1.95, z + 2.7, z + 2.82, o - 2.1, o + 1.6, T, ''); b.hop(s - 2.2, s + 2.2, z + 4.5, z + 4.68, o - 2.2, o + 2.2, T, ''); b.hop(s - 1.5, s + 1.5, z + 4.68, z + 5.5, o - 1.5, o + 1.5, V, 'd'); for (const u of [-1.32, 0, 1.32]) for (const v of [-1.32, 0, 1.32]) if (u || v) b.hop(s + u - .16, s + u + .16, z + 5.5, z + 7.2, o + v - .16, o + v + .16, V, ''); b.hop(s - 2.3, s + 2.3, z + 7.2, z + 7.4, o - 2.3, o + 2.3, T, '');
    for (const k of [-1, 1]) { hai([[s - .45, z + .02, o + k * 1.515], [s + .45, z + .02, o + k * 1.515], [s + .45, z + 2.1, o + k * 1.515], [s - .45, z + 2.1, o + k * 1.515]], ['cua_go', '#7fa7b4']); hai([[s + k * 1.515, z + 1, o - .4], [s + k * 1.515, z + 1, o + .4], [s + k * 1.515, z + 2, o + .4], [s + k * 1.515, z + 2, o - .4]], ['cua_chop', '#7fa7b4']); hai([[s - .3, z + 3.2, o + k * 1.515], [s + .3, z + 3.2, o + k * 1.515], [s + .3, z + 4.1, o + k * 1.515], [s - .3, z + 4.1, o + k * 1.515]], ['cua_chop', '#7fa7b4']); } }
  // vườn tam giác lát xi măng, ba bồn hoa, giữa dốc phía nam và đường 85111
  { const nen = (P, z, m, k = 3) => { const q = P.map(p => g([...p, z])); for (let i = 1; i + 1 < q.length; i++) hai([q[0], q[i], q[i + 1], q[i + 1]], m, [q[0], q[i], q[i + 1], q[i + 1]].map(v => [v[0] / k, v[2] / k])); };
    nen([[83960, 4480], [84920, 4430], [84870, 3500], [84600, 2820]], .06, BT); for (const [x, y, r] of [[84280, 4180, 4], [84660, 4180, 3.8], [84500, 3640, 5]]) { const v = k => Array.from({ length: 14 }, (_, i) => [x + Math.cos(i / 7 * Math.PI) * k * M, y + Math.sin(i / 7 * Math.PI) * k * M]); const [s, o] = G(x, y); D.tien(s, o, 0, [[r, 0], [r, .32], [r - .18, .32], [r - .18, .2]], ['be_tong', '#d8d4c8'], 14); nen(v(r - .18), .21, ['co', '#6f9450'], 2); }
    { const [s, o] = G(43710, 6610); D.tien(s, o, .02, [[11.2, 0], [11.2, .5], [10.6, .55], [10.5, .34]], ['co', '#5d8a3c'], 32); D.tien(s, o, .02, [[10.5, .3], [7, .5], [6.9, .34]], ['co', '#8a4a44'], 32); D.tien(s, o, .02, [[6.9, .3], [3, .55], [2.9, .3]], ['co', '#7d9a3e'], 24); D.tien(s, o, .02, [[2.9, 0], [2.9, .5], [2, 1.2], [.8, 1.6], [0, 1.7]], ['co', '#4d7a38'], 12); }   // bồn hoa bùng binh đầu Trần Hưng Đạo
    // đường đất bãi sông
    const loi = (P, w, m = ['da', '#b49a78']) => { const q = bien(chia(P.map(p => [...p, 0]), 12), w).map(v => v.map(g)); for (let i = 0; i + 1 < q.length; i++) hai([q[i][0], q[i][1], q[i + 1][1], q[i + 1][0]].map(v => [v[0], .035, v[2]]), m, [[0, 0], [w / 3, 0], [w / 3, 4], [0, 4]]); };
    loi([[66050, 13500], [66150, 11600], [66200, 10300], [66250, 9200], [65950, 8650], [65450, 8050], [64700, 7300], [64300, 6590]], 3.4); loi([[65350, 9380], [65800, 9280], [66230, 9250]], 3.4); loi([[79650, 6400], [79560, 5700], [79500, 4600], [79200, 3300], [80800, 3050], [82600, 3200], [83700, 2800], [84250, 2000], [84400, 1500]], 5); }
  C.dong('hai đầu cầu Phú Lương'); return C.chu;
}
