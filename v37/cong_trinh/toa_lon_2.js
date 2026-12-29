// Tòa lớn đặc trưng, đợt hai (28/12/2026), dựng theo ảnh Street View 6/2025 : khách sạn Trường Thành, Kim Bảo Hotel, Ban quản lý các khu công nghiệp, Phòng Công chứng số 1.
// Cách ghi như toa_lon.js : s = trái sang phải khi nhìn từ phố, z = cao (m), o = nhô ra phố (m). Chỗ đứng, bề ngang, cao đo bằng giao hai tia nhìn. Đoán : mặt sau, mặt phải khách sạn, trong sân.
import { boDo } from './toa_lon.js';
import { nanAnh } from './hang_hai.js';
const KE = '#e6e9ea', TRONG = '#58707c';

// cờ đuôi nheo đỏ trên cán, bay sang phải
const co = (b, son, s, o, z, h = 1.5, r = .75) => { b.hop(s - .02, s + .02, z, z + h, o - .02, o + .02, son('#d8dadc'), ''); const q = [[s, z + h - .75, o], [s + r, z + h - .62, o + .16], [s + r, z + h - .2, o + .16], [s, z + h, o]], m = son('#d0221a'); b.mat(...q, m); b.mat(q[1], q[0], q[3], q[2], m); };

// ================ Khách sạn Trường Thành : đế kính xanh hai tầng, thân mười tầng đỏ và trắng, lòng máng đỏ giữa mặt tiền
export function truongThanh(C) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C; const N = nanAnh(C, H, 'truong_thanh', ({ k }) => k === '#3a3226' || k === '#2c4a5c' ? null : k === '#7d939c' ? 'goc' : k === '#6c6f6c' ? 'nho' : 'cua'); let [b, D] = H.mo();
  const DO = ['s_nhe', '#aa5450'], TR = ['s_nhe', '#f1ece0'], KEM = son('#e8dcc0'), XAM = son('#c9c6bc'), KX = ['#3f86bc', '#5a9ccc', '#3378ae', '#68a8d2'], DAN = ['da_che', '#4a4644'], NAU = son('#8a3a2e'), CAM = son('#b9753f');
  const w = khung([26569, 39.8], [27647, 32.1]), wt = 25.3, st = 30, lui = 18, zs = 1.8, zd = 11.3, zt = 48.6, F = Array.from({ length: 9 }, (_, k) => 15.3 + 3.67 * k);
  const oKinh = (a, e, c, d, o, nx, nz, t = 0) => { const p = (e - a) / nx, q = (d - c) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) N.o(a + p * i, a + p * (i + 1), c + q * j, c + q * (j + 1), o, 'kinh', i * 3 + j * 5 + t) || b.tam(a + p * i, a + p * (i + 1), c + q * j, c + q * (j + 1), o, ['kinh_o', KX[(i * 3 + j * 5 + t) % 4], KX[(i * 5 + j * 7 + t + 1) % 4]]); };
  // ---- đế
  b.tangZ = [0, zd]; const G = Math.round(w / 1.18);
  H.quanh(w, lui, (i, l) => {
    if (i === 2) return;
    if (i) {   // hông : trụ đỏ nâu, cửa kính cao hai tầng
      const L = []; for (const c of [2.4, 6.6, 10.8, 15]) L.push([c - 1.35, c + 1.35, 2.3, 5.4], [c - 1.35, c + 1.35, 6.4, 9.6]); b.tuong(0, l, 0, zd, 0, TR, L, .2); for (const q of L) H.kinh(...q, -.18, { k: '#2c4a5c', kh: '#26343c', dung: 1, ngang: 1 }); for (const x of [4.5, 8.7, 12.9]) b.hop(x - .42, x + .42, 0, zd - .3, 0, .22, DO, 'bd'); b.hop(0, l, 0, 1.7, 0, .25, ['da_che', '#8c8c88'], 'b'); b.hop(0, l, zd - .3, zd, 0, .25, KEM, 'b'); return;
    }
    b.tam(0, l, 0, zs, 0, DAN); oKinh(0, l, zs, 5.7, -.06, G / 2 | 0, 2); oKinh(0, l, 5.7, 9.2, -.06, G, 1, 2); b.tam(0, l, 9.2, zd, 0, TR);
    for (let k = 0; k <= G; k++) { const x = l * k / G; b.hop(x - .05, x + .05, 5.7, zd, -.06, .24, son('#eceae4'), 'btd'); if (!(k & 1)) b.hop(x - .035, x + .035, zs, 5.7, -.06, .06, son('#c8d4da'), 'btd'); }
    for (const z of [3.75, 5.7, 9.2]) b.hop(0, l, z - .06, z + .06, -.06, .1, son('#d8dee0'), 'blr'); b.hop(-.1, l + .1, zd - .1, zd + .12, -.2, .36, KEM, '');
  });
  for (const x of [0, w]) b.hop(x - .14, x + .14, 0, zd, -.2, .1, son('#eceae4'), '');
  bong(zd - .02, ['bt_loang', '#a8a49a'], 0, w, -lui, 0); for (let k = 0; k < 14; k++) co(b, son, 1 + k * (w - 2) / 13, -.3, zd, 1.7);
  // sảnh : dầm màu đồng, bốn trụ nâu, chữ vàng, bảng chữ chạy, bậc 15 × 30
  { const a = 4.4, e = 20.6, m = (a + e) / 2, ra = 5.2; b.hop(a, e, 6.05, 7.35, 0, ra, CAM, ''); b.hop(a - .06, e + .06, 7.35, 7.45, 0, ra + .06, son('#d8b080'), ''); H.chu(m - 5.6, m + 5.6, 6.35, 7.1, ra + .02, 'KHÁCH SẠN TRƯỜNG THÀNH', '#4a3a14'); H.chu(m - 5.62, m + 5.58, 6.38, 7.13, ra + .05, 'KHÁCH SẠN TRƯỜNG THÀNH', '#e0c060');
    for (const x of [a + 1.9, e - 1.9]) for (const o of [ra - 1, .5]) { b.hop(x - .5, x + .5, zs, 6.05, o - .5, o + .5, NAU, 'd'); b.hop(x - .56, x + .56, zs, zs + .7, o - .56, o + .56, DAN, 'd'); }
    b.hop(a + 2.4, e - 2.4, 5.25, 5.95, ra - .9, ra - .75, son('#140e10'), ''); H.chu(m - 4.6, m + 4.6, 5.36, 5.84, ra - .73, 'HÂN HẠNH ĐƯỢC PHỤC VỤ QUÝ KHÁCH', '#f0302a');
    b.tam(m - 4.4, m + 4.4, zs, 5.2, .02, son('#5a2a22')); H.kinh(m - 3.2, m + 3.2, zs, 4.5, .06, { k: '#3a3226', kh: '#c8a040', dung: 5, ngang: 0 });
    bong(zs + .005, ['da_che', '#8a4a40'], a - .4, e + .4, 0, ra); b.tam(a - .4, a + 2.8, 0, zs, ra, DAN); b.tam(e - 2.8, e + .4, 0, zs, ra, DAN); H.bac(a + 2.8, e - 2.8, ra, 12, .15, .3, ['da_che', '#8a4038']);
    for (const x of [a + 2.6, e - 2.6]) b.mat(...(x < m ? [[x, 0, ra], [x, 0, ra + 3.6], [x, .15, ra + 3.6], [x, zs, ra]].reverse() : [[x, 0, ra], [x, 0, ra + 3.6], [x, .15, ra + 3.6], [x, zs, ra]].reverse()), DAN);
    // dốc xe lên hai bên, thành đá đen
    for (const [x0, x1] of [[a - .4, -5.5], [e + .4, w + 5]]) { const n = x1 < x0, q = [[x0, zs, .4], [x0, zs, ra], [x1, .02, ra], [x1, .02, .4]]; b.mat(...(n ? [...q].reverse() : q), ['bt_loang', '#9a968c']); const v = [[x1, 0, ra + .15], [x0, 0, ra + .15], [x0, zs + .55, ra + .15], [x1, .5, ra + .15]], u = v.map(p => [p[0], p[1], ra - .1]); b.mat(...(n ? v : [...v].reverse()), DAN); b.mat(...(n ? [...u].reverse() : u), DAN); const t = [v[3], v[2], u[2], u[3]]; b.mat(...(n ? t : [...t].reverse()), DAN); for (let k = 0; k < 5; k++) C.bui(x0 + (x1 - x0) * (.12 + k * .17), ra + .75, 0, .55 + (k % 3) * .1, ['#4f7a3a', '#3f6a34'][k & 1]); } }
  C.dong('ks_truong_thanh_de'); [b, D] = H.mo();
  // ---- thân
  khung([26569, 39.8], [27647, 32.1]); H.doi(0, -lui); const T = luu(), so = (a, e, z, o, h = 1.45) => H.kinh(a, e, z - h / 2, z + h / 2, o, { k: TRONG, kh: KE, dung: 1 });
  // cửa lồi ở góc : hộp kính ngắn có mũ và bệ kem
  const goc = (a, e, z) => { b.hop(a, e, z - .85, z + .8, 0, .35, son('#8fa2aa'), 'b'); H.kinh(a + .06, e - .06, z - .75, z + .72, .36, { k: '#7d939c', kh: KE, dung: 1 }); b.hop(a - .1, e + .1, z + .8, z + .98, 0, .5, KEM, 'b'); b.hop(a - .1, e + .1, z - 1, z - .85, 0, .5, KEM, 'b'); };
  H.quanh(wt, st, (i, l) => {
    const y0 = i ? 0 : zd; b.tangZ = [y0, zt];
    if (!i) {
      const X = [0, .15, .35, .65, .85, 1].map(k => k * l), S = 1.3, ztr = 42.6;
      const cot = (a, e, m, L) => { b.tuong(a, e, y0, zt, 0, m, L, .18); };
      cot(X[0], X[1], DO, []); cot(X[4], X[5], DO, []); for (const z of F) { goc(.02, 1.9, z); goc(l - 1.9, l - .02, z); }
      for (const [a, e] of [[X[1], X[2]], [X[3], X[4]]]) { const c = (a + e) / 2, L = F.map(z => [c - .32, c + .32, z - .55, z + .55]); cot(a, e, TR, L); for (const q of L) H.kinh(...q, -.16, { k: '#6c6f6c', kh: '#d8d4c8', dung: 0 }); }
      // lòng máng đỏ lùi vào, phần trắng khép trên
      { const a = X[2], e = X[3], c = (a + e) / 2, L = [[c - 2.1, c - .45, F[8] - .5, F[8] + .3], [c + .45, c + 2.1, F[8] - .5, F[8] + .3]]; b.tuong(a, e, ztr, zt, 0, TR, L, .18); for (const q of L) H.kinh(...q, -.16, { k: '#3c4850', kh: '#c8c4b8', dung: 1 }); const R = F.slice(0, 8).flatMap(z => [[c - 2.6, c - .75, z - .6, z + .6], [c + .75, c + 2.6, z - .6, z + .6]]); b.tuong(a, e, y0, ztr, -S, DO, R, .15); for (const q of R) H.kinh(...q, -S - .13, { k: '#8a9a9e', kh: '#f2f2ee', dung: 1 }); b.mat([a, y0, -S], [a, y0, 0], [a, ztr, 0], [a, ztr, -S], DO, null, .82); b.mat([e, y0, 0], [e, y0, -S], [e, ztr, -S], [e, ztr, 0], DO, null, .82); b.mat([a, ztr, -S], [e, ztr, -S], [e, ztr, 0], [a, ztr, 0], DO, null, .6); }
      for (const x of X.slice(1, 5)) b.hop(x - .06, x + .06, y0, x === X[2] || x === X[3] ? ztr : zt, 0, .05, KEM, 'btd');
      H.chu(l * .5 - 5.4, l * .5 + 5.4, 45.9, 48.1, .06, '长 城 酒 店', '#9c2420'); H.chu(l * .5 - 5.35, l * .5 + 5.45, 45.95, 48.15, .16, '长 城 酒 店', '#cf3a30');
      return;
    }
    // hông và sau : góc đỏ, mảng trắng hai cột cửa, dải kính xanh giữa
    const g = 4.6, m = l / 2, k = 2.4, dv = i === 1 ? 1 : 0; b.tuong(0, g, y0, zt, 0, DO, []); b.tuong(l - g, l, y0, zt, 0, DO, []);
    for (const [a, e] of [[g, m - k], [m + k, l - g]]) { const L = []; for (const z of [6.2, 10.4, ...F]) for (const p of [.27, .73]) { const c = a + (e - a) * p; L.push([c - .62, c + .62, z - .72, z + .72]); } b.tuong(a, e, y0, zt, 0, TR, L, .18); for (const q of L) H.kinh(...q, -.16, { k: TRONG, kh: KE, dung: 1 }); }
    b.tuong(m - k, m + k, y0, 4, 0, TR, []); oKinh(m - k, m + k, 4, 46.4, -.05, 4, 23, i); for (let x = 0; x <= 4; x++) b.hop(m - k + x * k / 2 - .04, m - k + x * k / 2 + .04, 4, 46.4, -.05, .06, son('#a8b8c4'), 'btd'); b.tam(m - k, m + k, 46.4, zt, 0, TR); for (const z of F) { goc(.02, 1.9, z); goc(l - 1.9, l - .02, z); }
  });
  tra(T); b.tangZ = null; b.hop(-.45, wt + .45, zt, zt + .35, -st - .45, .45, KEM, ''); bong(zt + .37, ['bt_loang', '#a8a49a'], 0, wt, -st, 0);
  // khung chữ trên mái
  { const a = 5, e = 21.4, z = zt + .35, B = son('#8d9aa4'); b.hop(a, e, z + .5, z + 3.4, -.75, -.6, ['lc_sat', '#8d9aa4'], ''); for (let k = 0; k <= 8; k++) { const x = a + (e - a) * k / 8; b.hop(x - .05, x + .05, z, z + 3.5, -.85, -.72, B, ''); b.hop(x - .04, x + .04, z, z + .08, -2.6, -.8, B, ''); } for (const y of [.5, 1.9, 3.4]) b.hop(a, e, z + y - .05, z + y + .05, -.6, -.5, B, ''); H.chu(a + .4, e - .4, z + .8, z + 3.1, -.42, 'KHÁCH SẠN TRƯỜNG THÀNH', '#8a1c1c'); H.chu(a + .45, e - .35, z + .84, z + 3.14, -.34, 'KHÁCH SẠN TRƯỜNG THÀNH', '#d4483e');
    for (const [p, q, r, t] of [[0, wt, -.1, -.06], [0, wt, -st + .06, -st + .1], [.06, .1, -st, 0], [wt - .1, wt - .06, -st, 0]]) for (const y of [.5, 1]) b.hop(p, q, z + y - .02, z + y + .02, r, t, B, ''); b.hop(9, 17, z, z + 3.2, -20, -12, TR, 'd'); b.hop(8.7, 17.3, z + 3.2, z + 3.45, -20.3, -11.7, KEM, ''); }
  // ---- sân trước : bể nước bầu dục, vòng cung chữ, bồn cỏ
  khung([26569, 39.8], [27647, 32.1]); { const x0 = 5.5, y0 = 17.5, ex = (r, k) => [x0 + Math.cos(k) * r, y0 + Math.sin(k) * r * .62], n = 20, DB = ['da_che', '#a8584c']; for (let k = 0; k < n; k++) { const p = -k * 2 * Math.PI / n, q = -(k + 1) * 2 * Math.PI / n, A = ex(3.4, p), B = ex(3.4, q), E = ex(2.8, p), F_ = ex(2.8, q), v = (P, z) => [P[0], z, P[1]]; b.mat(v(B, 0), v(A, 0), v(A, .62), v(B, .62), DB); b.mat(v(A, .62), v(E, .62), v(F_, .62), v(B, .62), DB); b.mat(v(A, .62), v(B, .62), v(F_, .62), v(E, .62), DB); b.mat(v(E, .1), v(F_, .1), v(F_, .62), v(E, .62), son('#5a4a40')); b.mat(v(E, .34), v(F_, .34), [x0, .34, y0], [x0, .34, y0], son('#6f7f4c')); b.mat(v(F_, .34), v(E, .34), [x0, .34, y0], [x0, .34, y0], son('#6f7f4c')); }
    const V = son('#8f7c48'), R = 6.2, f = (r, t) => [x0 + Math.cos(Math.PI * t) * -r * 1.15, .2 + Math.sin(Math.PI * t) * r * .52]; for (const r of [R, R - 1.15]) for (let k = 0; k < 16; k++) { const A = f(r, k / 16), B = f(r, (k + 1) / 16), q = [[A[0], A[1] - .04, y0 - 3], [B[0], B[1] - .04, y0 - 3], [B[0], B[1] + .04, y0 - 3], [A[0], A[1] + .04, y0 - 3]]; b.mat(...q, V); b.mat(q[1], q[0], q[3], q[2], V); }
    [...'GREAT WALL HOTEL'].forEach((c, k, A) => { if (c === ' ') return; const t = .12 + .76 * k / (A.length - 1), [x, z] = f(R - .58, t); H.chu(x - .42, x + .42, z - .5, z + .5, y0 - 2.94, c, '#8a6c2c'); H.chu(x + .42, x - .42, z - .5, z + .5, y0 - 3.06, c, '#8a6c2c'); }); }
  C.dong('ks_truong_thanh'); N.dong('anh_truong_thanh');
}

// ================ Kim Bảo Hotel : tháp trắng mười ba tầng phía sau, chỉ thấy từ xa
export function kimBao(C) {
  const H = boDo(C), { khung, son, bong } = C, [b, D] = H.mo(), TR = ['s_nhe', '#f2f3f3'], V = son('#fbfbfa'), w = khung([25506, 92.4], [26125, 91.9]), sau = 21, zt = 45.4, F = Array.from({ length: 12 }, (_, k) => 7.4 + k * 3.1); const N = nanAnh(C, H, 'kim_bao');
  H.quanh(w, sau, (i, l) => { b.tangZ = [0, zt]; const n = i % 2 ? 6 : 3, c = l / n, L = []; for (const z of F) for (let k = 0; k < n; k++) L.push([c * (k + .5) - .62, c * (k + .5) + .62, z, z + 1.35]); if (i !== 2) for (let k = 0; k < n; k++) L.push([c * (k + .5) - 1, c * (k + .5) + 1, .6, 4.6]); b.tuong(0, l, 0, zt, 0, TR, L, .18); for (const q of L) H.kinh(...q, -.16, { k: '#33434e', kh: '#dfe3e5', dung: 1 }); for (const x of [.35, l - .35]) b.hop(x - .35, x + .35, 0, zt, 0, .14, V, 'bd'); });
  for (const z of [5.4, 39.4]) b.hop(-.35, w + .35, z, z + .35, -sau - .35, .35, V, ''); H.go(w, sau, zt - .7, [[.25, .25], [.25, .5], [.2, .8]], V); bong(zt + .02, ['bt_loang', '#b0aea8'], 0, w, -sau, 0);
  { const m = w * .56; b.hop(2, w - 1, zt, zt + 1.8, -6, -.3, TR, 'd'); D.tamGiac(D.cung(m, zt + 1, 1.7, 12).map(p => [...p, -.1]), V); D.vanh(m, zt + 1, .7, 1, -.1, .05, son('#c8ccce'), 12, 0, 2 * Math.PI); for (let k = 0; k <= 6; k++) b.hop(3 + k * 1.95, 3.06 + k * 1.95, zt + 1.8, zt + 4.6, -.6, -.54, son('#9aa2a8'), ''); H.chu(2.8, w - 1.4, zt + 2.3, zt + 4.7, -.45, 'KIMBAO HOTEL', '#dfe6ea'); H.chu(w - 1.4, 2.8, zt + 2.3, zt + 4.7, -.65, 'KIMBAO HOTEL', '#dfe6ea'); }
  C.dong('ks_kim_bao'); N.dong('anh_kim_bao');
}

// ================ Ban quản lý các khu công nghiệp : bốn tầng trắng, mái đua loe rộng, hai cánh ốp lam xám
export function khuCongNghiep(C) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C; const N = nanAnh(C, H, 'khu_cong_nghiep', ({ k, dung }) => k === '#3a3c38' ? 'sanh' : k === '#8fb0a8' || dung === 5 ? 'rong' : 'cua'); let [b, D] = H.mo();
  const TR = ['s_nhe', '#f3f1ea'], KEM = ['s_nhe', '#ece2c8'], V = son('#fbfaf5'), LAM = son('#8b8f92'), NEN = son('#5c6064'), KN = '#8e8778', KH = '#d8d2c4', w = khung([24260, 34], [25427, 34]), sau = 15, c = 4.9, zt = 17.1;
  H.quanh(w, sau, (i, l) => {
    if (!i) return; const n = i === 2 ? 8 : 4, p = l / n, L = []; b.tangZ = [0, zt]; for (const z of [2.2, 5.6, 9.1, 14.9]) for (let k = 0; k < n; k++) L.push([p * k + .8, p * (k + 1) - .8, z, z + 1.6]); b.tuong(0, l, 0, zt, i === 2 ? 0 : -.01, TR, L, .16); for (const q of L) H.kinh(...q, -.15, { k: KN, kh: KH, dung: 1 });
  });
  const K = luu(), bang = (a, e, z0, z1, L, m, o = 0) => { b.tangZ = [z0, z1]; b.tuong(a, e, z0, z1, o, m, L, .18); };
  // thân giữa lùi 1 m so với hai cánh
  { const o = -1, X = [c, c + 3.1, c + 6.3, w - c - 6.3, w - c - 3.1, w - c], L3 = [], L4 = []; for (let k = 0; k < 5; k++) { L3.push([X[k] + .3, X[k + 1] - .3, 11.65, 13.35]); L4.push([X[k] + .3, X[k + 1] - .3, 15, 16.6]); } bang(c, w - c, 11.3, 14.2, L3, TR, o); bang(c, w - c, 14.2, zt, L4, TR, o); L3.forEach((q, k) => H.kinh(...q, o - .15, { k: k === 2 ? '#8fb0a8' : KN, kh: k === 2 ? '#7a9a92' : KH, dung: k === 2 ? 5 : 2, ngang: 1 })); L4.forEach((q, k) => H.kinh(...q, o - .15, { k: '#a39c8c', kh: KH, dung: k === 2 ? 5 : 2, ngang: 1 })); for (const x of X) b.hop(x - .22, x + .22, 11.3, zt, o, o + .3, V, 'bd');
    // mảng kem nhô có chữ vàng, ô lõm giữa, cửa sổ nhỏ
    const a = c + .5, e = w - c - .5, m = w / 2, P = []; for (const x of [a + 1.6, a + 4.4, e - 1.6, e - 4.4]) P.push([x - .45, x + .45, 8.1, 9.2], [x - .6, x + .6, 2.4, 4.4]); P.push([m - 2.9, m + 2.9, 1.2, 10]); bang(c, w - c, 0, 11.3, [], TR, o - .02); bang(a, e, 0, 11.3, P, KEM, -.3); P.slice(0, 8).forEach(q => H.kinh(...q, -.46, { k: '#6e6a60', kh: KH, dung: 1 }));
    b.tam(m - 2.9, m + 2.9, 7, 10, -.95, KEM); H.kinh(m - 1.9, m - .5, 8.1, 9.2, -.93, { k: '#6e6a60', kh: KH }); H.kinh(m + .5, m + 1.9, 8.1, 9.2, -.93, { k: '#6e6a60', kh: KH }); b.tam(m - 2.9, m + 2.9, 1.2, 7, -.95, son('#4a443a')); H.kinh(m - 2.3, m + 2.3, 1.2, 4, -.9, { k: '#3a3c38', kh: '#a89a78', dung: 3 }); for (const x of [m - 2.9, m + 2.9]) { const q = [[x, 1.2, -.95], [x, 1.2, -.3], [x, 10, -.3], [x, 10, -.95]]; b.mat(...(x < m ? q : [...q].reverse()), KEM, null, .8); } b.mat([a, 11.3, -.3], [e, 11.3, -.3], [e, 11.3, -1], [a, 11.3, -1], V); b.hop(a, e, 9.85, 9.95, -.3, -.18, V, 'b');
    H.chu(a + .5, e - .5, 10.2, 11.05, -.27, 'BAN QUẢN LÝ CÁC KHU CÔNG NGHIỆP TỈNH HẢI DƯƠNG', '#a8842c'); H.chu(a + .53, e - .47, 10.23, 11.08, -.22, 'BAN QUẢN LÝ CÁC KHU CÔNG NGHIỆP TỈNH HẢI DƯƠNG', '#d8b452'); for (let k = 0; k < 10; k++) co(b, son, a + .6 + k * (e - a - 1.4) / 9, .05, 8.7, 1.25, .6);
    // sảnh : bốn trụ vuông, mái hai cấp, bậc
    b.hop(m - 5.4, m + 5.4, 7.15, 7.5, -.3, 4.4, KEM, ''); b.hop(m - 5.7, m + 5.7, 7.5, 7.85, -.3, 4.7, V, ''); bong(7.86, ['bt_loang', '#a8a498'], m - 5.7, m + 5.7, -.3, 4.7); for (const x of [-4.6, 4.6]) for (const y of [3.7, .3]) { b.hop(m + x - .35, m + x + .35, 1.2, 7.15, y - .35, y + .35, KEM, 'd'); b.hop(m + x - .45, m + x + .45, 1.2, 1.9, y - .45, y + .45, V, 'd'); } b.hop(m - 2.4, m + 2.4, 5.6, 6.3, 1, 1.12, son('#180c0c'), ''); H.chu(m - 2.2, m + 2.2, 5.72, 6.18, 1.14, 'BAN QUẢN LÝ', '#f03a2a'); b.hop(m - 5.4, m + 5.4, 0, 1.2, -.3, 4.2, ['da_che', '#8c8478'], 'bd'); H.bac(m - 3.6, m + 3.6, 4.2, 8, .15, .3, ['da_che', '#8a5a4c']); for (const x of [-4.5, 4.5]) { D.tien(m + x, 5, 0, [[.45, 0], [.32, .15], [.3, .7], [.55, 1.15], [.5, 1.25], [0, 1.2]], son('#dcdad2'), 12); C.bui(m + x, 5, 1.1, .42); } }
  // hai cánh : hốc lam xám từ 1,6 tới 13,8 m
  for (const a of [0, w - c]) { const e = a + c, x0 = a + .75, x1 = e - .75, z0 = 1.4, z1 = 13.9; b.tangZ = [0, 14.9]; b.tuong(a, e, 0, 14.9, .9, TR, [[x0, x1, z0, z1]], .3); b.tam(x0, x1, z0, z1, .6, NEN); const n = 44; for (let k = 0; k < n; k++) { const z = z0 + (z1 - z0) * (k + .5) / n; b.mat([x0, z - .1, .84], [x1, z - .1, .84], [x1, z + .06, .68], [x0, z + .06, .68], LAM); } for (const x of [(x0 * 2 + x1) / 3, (x0 + x1 * 2) / 3]) b.hop(x - .04, x + .04, z0, z1, .8, .88, son('#a8acae'), 'btd');
    b.hop(a - .1, e + .1, 14.75, 14.95, -.9, 1.05, V, ''); for (const [x, s] of [[a, 1], [e, 0]]) { const q = [[x, 0, -1], [x, 0, .9], [x, 14.8, .9], [x, 14.8, -1]]; b.mat(...(s ? q : [...q].reverse()), TR, null, .92); }
    const L = [[a + .55, e - .55, 15.1, 16.6]]; bang(a, e, 14.9, zt, L, TR, -.6); H.kinh(...L[0], -.76, { k: '#a39c8c', kh: KH, dung: 3, ngang: 1 }); }
  // mái đua loe : dạ dốc từ đầu tường ra mép mỏng
  { const r = 2.1, z0 = 16.7, z1 = 17.75, M = son('#d9d3c2'); H.quanh(w, sau, (i, l) => { b.mat([0, z0, 0], [-r, z1, r], [l + r, z1, r], [l, z0, 0], M, null, .85); b.mat([l, z0, 0], [l + r, z1, r], [-r, z1, r], [0, z0, 0], M); b.tam(-r, l + r, z1, z1 + .28, r, V); b.mat([-r, z1 + .28, r], [l + r, z1 + .28, r], [l - 1.5, z1 + .55, -1.5], [1.5, z1 + .55, -1.5], son('#c8c2b2')); }); bong(z1 + .55, ['bt_loang', '#a8a498'], 1.5, w - 1.5, -sau + 1.5, -1.5); }
  tra(K); C.dong('kcn_nha'); [b, D] = H.mo();
  // ---- tường rào : ô trát có đồng tiền nổi, trụ mũ chóp, chông sắt ; cổng gạch đỏ, băng rôn, chốt bảo vệ mái ngói
  const TU = ['s_mua', '#dcd6c4'], VT = son('#e8e2d2'), SAT = son('#cfcdc4');
  for (const X of [[24060, 24560, 25060], [25440, 25770]]) C.rao(X.map(d => [d, 13.8]), 3.1, l => { b.tangZ = [0, 1.75]; b.hop(0, l, 0, 1.65, -.1, .1, TU, 'd'); b.hop(0, l, 0, .4, -.16, .16, TU, 'd'); b.hop(0, l, 1.65, 1.75, -.15, .15, VT, ''); for (const [o, f] of [[.1, 1], [-.1, 0]]) if (f) { H.khungNoi(.4, l - .3, .52, 1.52, o, VT, .05, .035); D.vanh(l / 2 + .05, 1.02, .27, .32, o, o + .04, VT, 14, 0, 2 * Math.PI); H.khungNoi(l / 2 - .12, l / 2 + .22, .85, 1.19, o, VT, .035, .035); } b.hop(-.2, .2, 0, 1.95, -.2, .2, TU, 'd'); D.tien(0, 0, 1.95, [[.32, 0], [.32, .06], [0, .3]], VT, 4); const n = Math.round(l / .2); for (let k = 1; k < n; k++) { const x = l * k / n; b.hop(x - .018, x + .018, 1.75, 2.35, -.018, .018, SAT, ''); } for (const z of [1.86, 2.2]) b.hop(.2, l, z - .015, z + .015, -.02, .02, SAT, ''); });
  { const l = khung([25080, 13.8], [25420, 13.8]), GD = ['gach_trat', '#a4533c']; for (const x of [0, l]) { b.hop(x - .5, x + .5, 0, 2.2, -.35, .35, GD, 'd'); b.hop(x - .58, x + .58, 2.2, 2.35, -.43, .43, VT, ''); for (const s of [-.35, .35]) b.hop(x + s - .08, x + s + .08, 0, 2.2, -.38, .38, VT, 'td'); } const R = son('#d6281e'); b.hop(-.5, l + .5, 3, 4.1, -.03, .03, R, ''); H.chu(-.3, l + .3, 3.25, 3.85, .05, 'PHÁT HUY SỨC MẠNH ĐẠI ĐOÀN KẾT TOÀN DÂN', '#ffe24a'); for (const x of [-.5, l + .5]) b.hop(x - .05, x + .05, 0, 4.3, -.05, .05, son('#c8c8c4'), '');
    for (const x of [.6, l - 3.1]) { for (let k = 0; k <= 12; k++) { const y = x + k * 2.5 / 12; b.hop(y - .02, y + .02, .1, 1.95, -.72, -.68, son('#3a4244'), ''); } for (const z of [.2, 1, 1.85]) b.hop(x, x + 2.5, z - .035, z + .035, -.73, -.67, son('#3a4244'), ''); } }
  { const l = khung([25480, 16.6], [25640, 16.6]), s = 3.6; b.hop(0, l, 0, 2.9, -s, 0, TR, 'd'); b.tam(.8, l - .8, 1.1, 2.2, .02, ['cua_kinh', '#e8e8e4', '#5c7078']); b.hop(-.9, l + .9, 2.9, 3.35, -s - .9, .9, V, ''); C.maiBon(l, s, 3.35, 1, ['n_do', '#a04434'], .4); }
  // hai cột cờ
  { khung([24840, 20], [25000, 20]); for (const x of [0, 1.7]) { D.tien(x, 0, 0, [[.4, 0], [.4, .4], [.06, .4], [.04, 11.4], [.09, 11.5], [0, 11.6]], son('#d8dadc'), 8); const q = [[x, 9.6, 0], [x + 1.5, 8.7, .3], [x + 1.6, 10, .3], [x, 11, 0]], m = son('#d0221a'); b.mat(...q, m); b.mat(q[1], q[0], q[3], q[2], m); } }
  C.dong('kcn_rao'); N.dong('anh_khu_cong_nghiep');
}

// ================ Phòng Công chứng số 1 : năm tầng, hành lang bốn gian giữa hai cánh vàng kem, chữ đỏ trên mái
export function congChung(C) {
  const H = boDo(C), { khung, luu, tra, son, bong } = C, [b, D] = H.mo(); const N = nanAnh(C, H, 'cong_chung', ({ k }) => k === '#2c3438' ? 'sanh' : k === '#3c484c' || k === '#7a9498' ? 'dai' : 'cua');
  const V = ['s_nhe', '#efe2b4'], TR = ['s_nhe', '#f2f3f2'], TT = son('#fbfbf9'), GO = '#4a241e', SAT = son('#22282a'), w = khung([14390, -27], [13440, -27]), sau = 13, F = [0, 4.4, 8.1, 11.35, 14.6], zt = 17.9, a = 5.1, e = 18.8, S = 2;
  const cs = q => H.kinh(...q, -.15, { k: '#6c7e84', kh: GO, dung: 2, ngang: 2 });
  H.quanh(w, sau, (i, l) => { if (!i) return; const n = i === 2 ? 7 : 3, p = l / n, L = []; for (const z of F) for (let k = 0; k < n; k++) L.push([p * (k + .5) - .7, p * (k + .5) + .7, z + 1, z + 2.5]); b.tangZ = [0, zt]; b.tuong(0, l, 0, zt, 0, V, L, .16); for (const q of L) cs(q); });
  // hai cánh : bốn tầng dưới vàng nhô nhẹ, tầng trên trắng
  for (const [x0, x1] of [[0, a], [e, w]]) { const m = (x0 + x1) / 2, L = F.map(z => [m - .75, m + .75, z + 1, z + 2.55]); b.tangZ = [0, 14.4]; b.tuong(x0, x1, 0, 14.4, .35, V, L.slice(0, 4), .3); b.tangZ = [14.4, zt]; b.tuong(x0, x1, 14.4, zt, 0, TR, L.slice(4), .16); L.forEach((q, k) => { const o = k < 4 ? .35 : 0; H.kinh(...q, o - .15, { k: '#6c7e84', kh: GO, dung: 2, ngang: 2 }); b.hop(q[0] - .12, q[1] + .12, q[3], q[3] + .14, o, o + .3, TT, 'b'); b.hop(q[0] - .12, q[1] + .12, q[2] - .12, q[2], o, o + .12, TT, 'b'); }); b.hop(x0, x1, 14.3, 14.45, 0, .45, TT, ''); for (const [x, s] of [[x0, 1], [x1, 0]]) { const q = [[x, 0, 0], [x, 0, .35], [x, 14.4, .35], [x, 14.4, 0]]; b.mat(...(s ? q : [...q].reverse()), V, null, .9); } }
  // tầng một lùi tối, tầng hai băng trắng có bốn cửa và chữ
  b.tangZ = [0, 8.1]; b.tam(a, e, 0, 4.4, -1.8, son('#6a6c6c')); H.kinh(a + 4.6, e - 4.6, .3, 3.2, -1.75, { k: '#2c3438', kh: '#b8bcbe', dung: 3 }); H.kinh(a + .6, a + 3.6, .9, 3.2, -1.75, { k: '#3c484c', kh: '#d8dcdc', dung: 2 }); H.kinh(e - 3.6, e - .6, .9, 3.2, -1.75, { k: '#3c484c', kh: '#d8dcdc', dung: 2 }); b.mat([a, 4.4, -1.8], [e, 4.4, -1.8], [e, 4.4, .8], [a, 4.4, .8], TT, null, .6); for (let k = 0; k <= 4; k++) { const x = a + (e - a) * k / 4; b.hop(x - .22, x + .22, 0, 4.4, -.4, .1, TR, 'd'); } b.hop(a, e, 0, .3, -1.8, .3, ['da_che', '#8a8480'], 'd'); b.hop(a + 4, e - 4, 0, .15, .3, .6, ['da_che', '#8a8480'], '');
  { const L = [0, 1, 2, 3].map(k => { const c = a + (e - a) * (k + .5) / 4; return [c - 1.05, c + 1.05, 5.15, 6.75]; }); b.tuong(a, e, 4.4, 8.5, .8, TR, L, .2); for (const q of L) H.kinh(...q, .62, { k: '#7a9498', kh: '#e4e8e8', dung: 3 }); for (const [x, s] of [[a, 1], [e, 0]]) { const q = [[x, 4.4, 0], [x, 4.4, .8], [x, 8.5, .8], [x, 8.5, 0]]; b.mat(...(s ? q : [...q].reverse()), TR, null, .9); } b.hop(a, e, 4.4, 4.7, .8, .95, TT, 'b'); b.hop(a, e, 6.85, 6.95, .8, .92, TT, 'b'); H.chu(a + .8, e - .8, 7.25, 8.1, .83, 'PHÒNG CÔNG CHỨNG SỐ 1 TỈNH HẢI DƯƠNG', '#c8202a'); bong(8.5, ['gach_men', '#c8a894'], a, e, 0, .8); }
  // ba tầng hành lang
  for (let f = 2; f < 5; f++) { const z = F[f], z1 = f < 4 ? F[f + 1] : zt, o = f === 2 ? .7 : 0, L = []; b.tangZ = [z, z1]; for (let k = 0; k < 4; k++) { const c = a + (e - a) * k / 4; L.push([c + .5, c + 1.5, z + .06, z + 2.4], [c + 1.95, c + 3, z + 1, z + 2.4]); } b.tuong(a, e, z, z1, -S, V, L, .12); L.forEach(([p, q, r, t], k) => { if (k & 1) H.kinh(p, q, r, t, -S - .1, { k: '#6c7e84', kh: GO, dung: 1, ngang: 2 }); else N.o(p, q, r, t, -S - .1, 'di') || b.tam(p, q, r, t, -S - .1, ['cua_go_kinh', '#5a2a22', '#4a5a5c']); });
    for (const [x, s] of [[a, 1], [e, 0]]) { const q = [[x, z, -S], [x, z, 0], [x, z1, 0], [x, z1, -S]]; b.mat(...(s ? [...q].reverse() : q), V, null, .85); } bong(z + .01, ['gach_men', '#b89a84'], a, e, -S, 0); b.mat([a, z1 - .12, -S], [e, z1 - .12, -S], [e, z1 - .12, 0], [a, z1 - .12, 0], TT, null, .7); b.hop(a, e, z1 - .5, z1, -.22, 0, V, ''); if (f > 2) b.hop(a, e, z - .12, z + .06, -.1, .16, TT, '');
    for (let k = 0; k <= 4; k++) { const x = Math.min(e - .16, Math.max(a + .16, a + (e - a) * k / 4)); b.hop(x - .16, x + .16, z, z1 - .5, -.3, .03, V, 'dt'); } H.song(a, e, z + (o ? .4 : .05), o, SAT, .95); for (const k of [.2, 1.3, 2.4, 3.7]) if ((f + k * 10 | 0) % 3) C.bui(a + (e - a) * k / 4, o - .3, z + .35 + (o ? .1 : 0), .3 + (k * 10 % 3) * .08, ['#4f7a3a', '#3f6a34', '#6a8a44'][(f + k * 10 | 0) % 3]); }
  { const m = (a + e) / 2 - 1.8; const q = [[m, 9.4, .85], [m + .9, 9.1, 1.1], [m + .9, 10, 1.1], [m, 10.4, .85]], R = son('#d0221a'); b.hop(m - .02, m + .02, 8.8, 10.7, .83, .87, son('#d8dadc'), ''); b.mat(...q, R); b.mat(q[1], q[0], q[3], q[2], R); }
  // mái bằng đua, chữ đỏ trên khung sắt
  b.tangZ = null; b.hop(-.9, w + .9, zt, zt + .3, -sau - .5, 1, TT, ''); bong(zt + .32, ['bt_loang', '#a8a49a'], -.4, w + .4, -sau, .6); { const z = zt + .3, p = a - .4, q = e + .6, B = son('#9aa2a6'); for (let k = 0; k <= 10; k++) { const x = p + (q - p) * k / 10; b.hop(x - .025, x + .025, z, z + 1.9, .3, .35, B, ''); } for (const y of [.35, .75, 1.6]) b.hop(p, q, z + y - .02, z + y + .02, .35, .39, B, ''); H.chu(p, q, z + .75, z + 1.85, .45, 'PHÒNG CÔNG CHỨNG SỐ 1 TỈNH HẢI DƯƠNG', '#d02430'); }
  C.dong('bd_cong_chung'); N.dong('anh_cong_chung');
}
