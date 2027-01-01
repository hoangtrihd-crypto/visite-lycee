// Module dựng nhà phố : đưa vào một bộ thông số (xem thu_vien.js và README.md), máy dựng ra cả ngôi nhà.
// Trục riêng của nhà, tính bằng mét : s từ trái sang phải khi đứng ngoài phố nhìn vào, z lên trên (0 = vỉa hè), o từ mặt tiền ra phố (âm = vào trong).
import * as THREE from 'three';
import { ANH, CO_ANH } from './anh.js';
import { ANH2, TO_ANH2 } from './anh2.js';
Object.assign(ANH, ANH2);   // các tờ sau : mặt tiền ChatGPT vẽ lại, có chỗ trong suốt
import { lamDay, veBien as veTam, taiChu, CHU_XONG } from './bien.js';
import * as CL from './cay_leo.js';   // cây trên ban công, dây leo, cỏ mái
import { xepDo, doNgau, xepRieng } from './do_dac.js';
import { bam, cuaSo as cuaSoMau } from './cua_so.js';
import { HINH, SO_LOP, VAT, veHinh, thayWad, thayVat, thuNho } from './thu_vien.js';

const lin = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; }, NHO = new Map(), mau3 = c => { let v = NHO.get(c); if (!v) NHO.set(c, v = lin(c)); return v; };
const dam = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString(), kep = (v, a, b) => Math.max(a, Math.min(b, v)), LOP = l => SO_LOP[l === 'son' ? 'tron' : l] ?? SO_LOP.tron;

// ---- gom hình : mỗi mặt có lớp vật liệu, màu chính, màu phụ ; ánh sáng tính sẵn theo hướng
export const NHO_XA = 30;   // m : xa hơn thì chi tiết nhỏ chỉ còn hình phẳng
export function moKhoi(sang) {
  let truoc = null, P = [], M1 = [], M2 = [], U = [], I = [], F = [], C = [], kia = [[], [], [], [], [], []];   // F : mỗi mặt một cờ, 1 = mặt hộp kín (vẽ một mặt được, xem luoiNha)
  const doiKho = () => { [[P, M1, M2, U, I, F], kia] = [kia, [P, M1, M2, U, I, F]]; }, goi = (P, M1, M2, U, I, F) => { const J = [], J1 = []; for (let i = 0; i < I.length; i += 6) (F[i / 6] ? J1 : J).push(I[i], I[i + 1], I[i + 2], I[i + 3], I[i + 4], I[i + 5]); const X = J.concat(J1); return { pos: new Float32Array(P), m1: new Uint8Array(M1), m2: new Uint8Array(M2), uv: new Float32Array(U), idx: P.length / 3 > 65535 ? new Uint32Array(X) : new Uint16Array(X), n2: J.length }; };
  const b = { sang, chu: C, anh: [], xe: [], doi: null, l: (t, c) => b.doi ? b.doi(t, c) : t, k: 1, toi: null, goc: [0, 0, 0], rs: [1, 0, 0], ro: [0, 0, 1], tl: 1,
    datKhung(goc, rs, ro, tl) { Object.assign(b, { goc, rs, ro, tl }); },
    ra: (s, z, o) => { const p = [b.goc[0] + (b.rs[0] * s + b.ro[0] * o) * b.tl, b.goc[1] + z * b.tl, b.goc[2] + (b.rs[2] * s + b.ro[2] * o) * b.tl]; return b.cong ? b.cong.uon(p) : p; },
    cong: null,   // mặt tiền uốn theo góc phố, xem uonCong ; cac = các lát cắt đứng trên lưới chung để các mặt liền nhau
    cac(A, B) { const f = q => b.cong.s([b.goc[0] + (b.rs[0] * q[0] + b.ro[0] * q[2]) * b.tl, 0, b.goc[2] + (b.rs[2] * q[0] + b.ro[2] * q[2]) * b.tl]), a = f(A), e = f(B), d = e - a, t = [0], g = .6; if (Math.abs(d) > g * .5) for (let k = Math.floor(Math.min(a, e) / g) + 1; k * g < Math.max(a, e) - .02; k++) { const v = (k * g - a) / d; if (v > .02 && v < .98) t.push(v); } return [...t.sort((x, y) => x - y), 1]; },
    // bốn góc ngược chiều kim đồng hồ khi nhìn từ ngoài ; vl = [vật liệu, màu, màu phụ] ; uv : null = trải theo mét
    mat(A, B, D, E, [l, c1, c2], uv, sm = 1, lat) {
      if (b.cong && !lat) {
        const tr = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), doc = Math.abs(B[0] - A[0]) + Math.abs(D[0] - E[0]) < Math.abs(E[0] - A[0]) + Math.abs(D[0] - B[0]), t = doc ? b.cac(A, E) : b.cac(A, B);
        if (t.length > 2) { for (let i = 0; i + 1 < t.length; i++) { const [p, q] = [t[i], t[i + 1]], cat = ([a, e, d, c]) => doc ? [tr(a, c, p), tr(e, d, p), tr(e, d, q), tr(a, c, q)] : [tr(a, e, p), tr(a, e, q), tr(c, d, q), tr(c, d, p)]; b.mat(...cat([A, B, D, E]), [l, c1, c2], uv && cat(uv), sm, 1); } return; } }
      const l0 = l; l = b.l(l, c1); if (l !== l0 && l !== 'son' && uv && HINH[l0]?.[1]) uv = null; const V = VAT[l]; if (V) c1 = V[2] ? c1 || V[2] : '#ffffff';
      let ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2]; const vx = E[0] - A[0], vy = E[1] - A[1], vz = E[2] - A[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if (L < 1e-7) return; nx /= L; ny /= L; nz /= L;
      const lop = LOP(l), a = mau3(c1), d = c2 ? mau3(c2) : a, h = HINH[l === 'son' ? 'tron' : l] || HINH.tron, [ma, mb] = b.uon ? b.uon((A[0] + B[0] + D[0] + E[0]) / 4, nx, nz) : [nx, nz], [mx, mz] = b.cong ? b.cong.quay(b.goc, b.rs, b.ro, b.tl, (A[0] + D[0]) / 2, (A[2] + D[2]) / 2, ma, mb) : [ma, mb], S = sang(b.rs[0] * mx + b.ro[0] * mz, ny, b.rs[2] * mx + b.ro[2] * mz), k0 = P.length / 3;
      if (!uv && h[0]) { const lu = Math.hypot(ux, uy, uz) || 1; ux /= lu; uy /= lu; uz /= lu; const wx = ny * uz - nz * uy, wy = nz * ux - nx * uz, wz = nx * uy - ny * ux, to = l0 === 'hong' && V ? 1.8 : 1, th = (h[1] || 1) * to; uv = [A, B, D, E].map(q => [(q[0] * ux + q[1] * uy + q[2] * uz) / h[0] / to, (q[0] * wx + q[1] * wy + q[2] * wz) / th]); }
      if (uv && b.tangZ && l[0] === 's' && l[1] === '_' && Math.abs(ny) < .3) { const [y0, y1] = b.tangZ, u0 = (b.hat || 0) * .137 % 1; uv = [A, B, D, E].map((q, i) => [uv[i][0] + u0, kep((q[1] - y0) / (y1 - y0), 0, 1)]); }   // vết bẩn theo chiều cao tầng
      uv ||= [[0, 0], [1, 0], [1, 1], [0, 1]]; if (!h[1]) { const e = V ? .018 : .006, g = v => kep(v, e, 1 - e); uv = uv.map(([x, y]) => [V && !h[0] && !uv.some(q => q[0] > 1) ? g(x) : x, g(y)]); }   // hình một lần : không để mép trên dính mép dưới
      [A, B, D, E].forEach((q, i) => { P.push(...b.ra(...q)); const k = sm * b.k * (b.toi ? b.toi(...q) : 1); for (let j = 0; j < 3; j++) { M1.push(Math.min(255, Math.sqrt(a[j] * S[j] * k) * 255)); M2.push(Math.min(255, Math.sqrt(d[j] * S[j] * k) * 255)); } M1.push(lop); M2.push(V ? 255 : 0); U.push(uv[i][0], uv[i][1]); });
      I.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); F.push(b.kin ? 1 : 0);
      // hai mặt lưng áp lưng (tấm mỏng dưới 7 cm) : mỗi mặt chỉ hiện từ phía của nó, không thì hai mặt trùng nhau tranh chỗ và lấp lánh ; cờ nằm ở m2.a, xem vatLieu
      const nay = { P, M2, k0, n: [nx, ny, nz], ro: b.ro }, t = truoc; truoc = nay;
      if (t && t.P === P && t.ro === b.ro && t.n[0] * nx + t.n[1] * ny + t.n[2] * nz < -.95) {
        const e = (.07 * b.tl) ** 2, da = [0, 0, 0, 0]; let n = 0;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = (k0 + i) * 3, v = (t.k0 + j) * 3; if (!da[j] && (P[u] - P[v]) ** 2 + (P[u + 1] - P[v + 1]) ** 2 + (P[u + 2] - P[v + 2]) ** 2 < e) { da[j] = 1; n++; break; } }
        if (n === 4) for (const k of [t.k0, k0]) for (let i = 0; i < 4; i++) { const u = (k + i) * 4 + 3; M2[u] = M2[u] > 127 ? 191 : 64; }
      }
    },
    // hộp thẳng trục ; bo = các mặt không vẽ : t(rên) d(ưới) l(trái) r(phải) f(trước) b(sau)
    hop(s0, s1, z0, z1, o0, o1, m, bo = 'b') {
      const V = (s, z, o) => [s, z, o], kin0 = b.kin; b.kin = !/[flrt]/.test(bo);   // hộp chỉ hở sau / dưới (áp vào tường, nền) : nhìn từ ngoài không thấy mặt trong
      if (!bo.includes('f')) b.mat(V(s0, z0, o1), V(s1, z0, o1), V(s1, z1, o1), V(s0, z1, o1), m);
      if (!bo.includes('b')) b.mat(V(s1, z0, o0), V(s0, z0, o0), V(s0, z1, o0), V(s1, z1, o0), m);
      if (!bo.includes('l')) b.mat(V(s0, z0, o0), V(s0, z0, o1), V(s0, z1, o1), V(s0, z1, o0), m);
      if (!bo.includes('r')) b.mat(V(s1, z0, o1), V(s1, z0, o0), V(s1, z1, o0), V(s1, z1, o1), m);
      if (!bo.includes('t')) b.mat(V(s0, z1, o1), V(s1, z1, o1), V(s1, z1, o0), V(s0, z1, o0), m);
      if (!bo.includes('d')) b.mat(V(s0, z0, o0), V(s1, z0, o0), V(s1, z0, o1), V(s0, z0, o1), m);
      b.kin = kin0;
    },
    tam(s0, s1, z0, z1, o, m, uv, sm) { b.mat([s0, z0, o], [s1, z0, o], [s1, z1, o], [s0, z1, o], m, uv, sm); },   // tấm đứng nhìn ra phố
    tru(s, o, z0, z1, r, m, n = 8) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832; b.mat([s + Math.sin(a) * r, z0, o + Math.cos(a) * r], [s + Math.sin(e) * r, z0, o + Math.cos(e) * r], [s + Math.sin(e) * r, z1, o + Math.cos(e) * r], [s + Math.sin(a) * r, z1, o + Math.cos(a) * r], m); } },
    // chữ : để vào danh sách, vẽ chung một tờ (xem veChu)
    viet(A, B, D, E, t) { const chia = b.cong && b.cac(A, B).map(k => [k, b.ra(...A.map((v, i) => v + (B[i] - v) * k)), b.ra(...E.map((v, i) => v + (D[i] - v) * k))]); C.push({ chia, q: [A, B, D, E].map(q => b.ra(...q)), w: Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), h: Math.hypot(E[0] - A[0], E[1] - A[1], E[2] - A[2]), ...t }); },
    // ảnh chụp nguyên màu : vào danh sách, vẽ chung một lần (xem veAnh) ; n = lặp ngang mấy lần, lật xen kẽ
    hinh4(G, ten, sm = 1) { const u = G[1].map((v, i) => v - G[0][i]), v = G[3].map((v, i) => v - G[0][i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1, S = sang(b.rs[0] * n[0] / L + b.ro[0] * n[2] / L, n[1] / L, b.rs[2] * n[0] / L + b.ro[2] * n[2] / L).map(q => q * sm); b.anh.push({ ten, lat: 0, q: G.map(q => b.ra(...q)), S: G.map(() => S) }); },   // tấm ảnh nghiêng (mái bạt)
    hinh(s0, s1, z0, z1, o, ten, n = 1) { const S = sang(b.ro[0], 0, b.ro[2]); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, e = s0 + (s1 - s0) * (i + 1) / n; if (b.cong) { const t = b.cac([a, z0, o], [e, z0, o]); for (let j = 0; j + 1 < t.length; j++) { const [x, y] = [t[j], t[j + 1]].map(k => a + (e - a) * k), G = [[x, z0, o], [y, z0, o], [y, z1, o], [x, z1, o]], [mx, mz] = b.cong.quay(b.goc, b.rs, b.ro, b.tl, (x + y) / 2, o, 0, 1), S = sang(b.rs[0] * mx + b.ro[0] * mz, 0, b.rs[2] * mx + b.ro[2] * mz); b.anh.push({ ten, lat: i & 1, u: [t[j], t[j + 1]], q: G.map(q => b.ra(...q)), S: G.map(q => { const k = b.k * (b.toi ? .35 + .65 * b.toi(...q) : 1); return S.map(v => v * k); }) }); } continue; } const G = [[a, z0, o], [e, z0, o], [e, z1, o], [a, z1, o]]; b.anh.push({ ten, lat: i & 1, q: G.map(q => b.ra(...q)), S: G.map(q => { const k = b.k * (b.toi ? .35 + .65 * b.toi(...q) : 1); return S.map(v => v * k); }) }); } },
    // mảnh cắt từ tờ ảnh ten : G bốn góc, uv bốn toạ độ trong ảnh (0..1, gốc dưới trái), k độ sáng từng góc
    manh(G, ten, uv, k = [1, 1, 1, 1]) { const u = G[1].map((v, i) => v - G[0][i]), v = G[3].map((v, i) => v - G[0][i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1, [mx, mz] = b.cong ? b.cong.quay(b.goc, b.rs, b.ro, b.tl, (G[0][0] + G[1][0]) / 2, G[0][2], n[0] / L, n[2] / L) : [n[0] / L, n[2] / L], S = sang(b.rs[0] * mx + b.ro[0] * mz, n[1] / L, b.rs[2] * mx + b.ro[2] * mz); b.anh.push({ ten, lat: 0, uv, q: G.map(q => b.ra(...q)), S: G.map((q, i) => S.map(e => e * k[i] * b.k * (b.toi ? .35 + .65 * b.toi(...q) : 1))) }); },
    // tường có lỗ : lo = [[s0, s1, z0, z1]…]
    tuong(s0, s1, z0, z1, o, m, lo = [], day = .18) {
      const X = [...new Set([s0, s1, ...lo.flatMap(l => [l[0], l[1]])])].filter(s => s >= s0 && s <= s1).sort((a, c) => a - c);
      for (let i = 0; i + 1 < X.length; i++) { const g = (X[i] + X[i + 1]) / 2, cot = lo.filter(l => l[0] < g && l[1] > g).sort((a, c) => a[2] - c[2]); let z = z0; for (const l of cot) { if (l[2] > z + .005) b.tam(X[i], X[i + 1], z, l[2], o, m); z = Math.max(z, l[3]); } if (z < z1 - .005) b.tam(X[i], X[i + 1], z, z1, o, m); }
      for (const [a, e, c, d] of lo) { const i = o - day; b.mat([a, c, o], [a, c, i], [a, d, i], [a, d, o], m, null, .8); b.mat([e, c, i], [e, c, o], [e, d, o], [e, d, i], m, null, .8); b.mat([a, d, i], [e, d, i], [e, d, o], [a, d, o], m, null, .7); b.mat([a, c, o], [e, c, o], [e, c, i], [a, c, i], m); }
    } };
  // chi tiết nhỏ (con tiện tròn, hộp mỏng) vẽ trong nho() vào một lưới riêng, chỉ hiện khi đứng gần (NHO_XA) ; xongNho() lấy ra rồi làm trống
  b.nho = ve => { doiKho(); try { ve(); } finally { doiKho(); } };
  b.xongNho = () => { const k = kia; kia = [[], [], [], [], [], []]; return k[0].length ? goi(...k) : null; };
  b.xong = () => { if (kia[0].length) { const n = P.length / 3; P = P.concat(kia[0]); M1 = M1.concat(kia[1]); M2 = M2.concat(kia[2]); U = U.concat(kia[3]); I = I.concat(kia[4].map(v => v + n)); F = F.concat(kia[5]); kia = [[], [], [], [], [], []]; } return goi(P, M1, M2, U, I, F); };
  return b;
}

// nhà góc phố có mặt tiền uốn cong : dựng nhà thẳng rồi uốn. f = điểm mặt tiền đi từ trái sang phải khi nhìn từ ngoài phố, sau = [góc sau trái, góc sau phải] (toạ độ hình), sâu = độ sâu lúc còn thẳng (m)
export function uonCong(goc, u, r, tl, f, sau, sau_m) {
  const D = [0], n = f.length; for (let i = 1; i < n; i++) D.push(D[i - 1] + Math.hypot(f[i][0] - f[i - 1][0], f[i][1] - f[i - 1][1]) / tl); const w = D[n - 1];
  const doan = s => { let i = 0; while (i < n - 2 && D[i + 1] < s) i++; const k = (s - D[i]) / (D[i + 1] - D[i]); return [i, k]; }, tt = i => { const a = f[Math.max(0, i - 1)], b = f[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const tiep = s => { const [i, k] = doan(s), e = kep(k, 0, 1), a = tt(i), b = tt(i + 1), v = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e], l = Math.hypot(...v); return [v[0] / l, v[1] / l]; }, S = p => ((p[0] - goc[0]) * u[0] + (p[2] - goc[2]) * u[2]) / tl;
  return { w, s: S,
    thang: f.length === 2,   // mặt tiền thẳng : dựng được chi tiết nổi
    uon(p) { const s = S(p), o = ((p[0] - goc[0]) * r[0] + (p[2] - goc[2]) * r[2]) / tl, [i, k] = doan(s), P = [f[i][0] + (f[i + 1][0] - f[i][0]) * k, f[i][1] + (f[i + 1][1] - f[i][1]) * k], t = tiep(s); if (o >= 0) return [P[0] - t[1] * o * tl, p[1], P[1] + t[0] * o * tl]; const q = s / w, e = -o / sau_m; return [0, 1].map(j => P[j] + (sau[0][j] + (sau[1][j] - sau[0][j]) * q - P[j]) * e).flatMap((v, j) => j ? [p[1], v] : [v]); },
    quay(g, rs, ro, m, s, o, nx, nz) { const t = tiep(S([g[0] + (rs[0] * s + ro[0] * o) * m, 0, g[2] + (rs[2] * s + ro[2] * o) * m])), c = t[0] * u[0] + t[1] * u[2], d = t[0] * r[0] + t[1] * r[2]; return [nx * c - nz * d, nz * c + nx * d]; } };
}

// ---- đường viền ban công : điểm [s, o], đi từ trái sang phải
function vien(h, a, e, ra) {
  const w = e - a, D = (n, f) => Array.from({ length: n + 1 }, (_, i) => [a + w * i / n, f(i / n)]);
  if (h === 'vat') { const c = Math.min(.55 * ra + .1, w * .22); return [[a, 0], [a, ra - c], [a + c, ra], [e - c, ra], [e, ra - c], [e, 0]]; }
  if (h === 'cong') return [[a, 0], ...D(12, t => ra * (.45 + .55 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)))), [e, 0]];
  if (h === 'cong_giua') return [[a, 0], [a, ra * .6], ...Array.from({ length: 11 }, (_, i) => [a + w * (.2 + .06 * i), ra * (.6 + .4 * Math.sin(Math.PI * i / 10) ** .7)]), [e, ra * .6], [e, 0]];
  if (h === 'song') return [[a, 0], ...D(16, t => ra * (.42 + .58 * Math.abs(Math.sin(t * Math.PI * 2)) ** .6)), [e, 0]];
  if (h === 'lech') return [[a, 0], [a, ra], [a + w * .5, ra], [a + w * .64, ra * .55], [e, ra * .55], [e, 0]];
  return [[a, 0], [a, ra], [e, ra], [e, 0]];
}
// dịch vào trong d mét (góc nối chéo), hai đầu nằm ở tường
function thut(P, d) {
  return P.map((p, i) => { const N = []; for (const [a, b] of [[P[i - 1], p], [p, P[i + 1]]]) if (a && b) { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); if (l > 1e-6) N.push([y / l, -x / l]); }
    if (N.length < 2) return [p[0] + (N[0]?.[0] || 0) * d, p[1]]; const [m, n] = N, k = d / Math.max(.35, 1 + m[0] * n[0] + m[1] * n[1]); return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k]; });
}
const taiS = (P, s) => { for (let i = 1; i + 2 < P.length; i++) if (s >= P[i][0] - 1e-6 && s <= P[i + 1][0] + 1e-6) { const k = (s - P[i][0]) / (P[i + 1][0] - P[i][0] || 1); return P[i][1] + (P[i + 1][1] - P[i][1]) * k; } return P[1][1]; };
function dai(b, P, z0, z1, m, lop) {   // dải đứng chạy theo đường viền, mặt nhìn ra ngoài
  const l = b.l(lop || m[0], m[1]); m = [l, m[1], m[2]]; const h = HINH[l === 'son' ? 'tron' : l] || HINH.tron; let u = 0;
  for (let i = 0; i + 1 < P.length; i++) { const [a, c] = P[i], [d, e] = P[i + 1], l = Math.hypot(d - a, e - c); if (l < 1e-4) continue; const v = u + l / (h[0] || 1), y0 = h[1] ? z0 / h[1] : 0, y1 = h[1] ? z1 / h[1] : 1; b.mat([a, z0, c], [d, z0, e], [d, z1, e], [a, z1, c], m, [[u, y0], [v, y0], [v, y1], [u, y1]]); u = v; }
}
const nap = (b, P, z, m, tren) => { for (let i = 0; i + 1 < P.length; i++) { const [a, c] = P[i], [d, e] = P[i + 1]; if (d - a < 1e-4) continue; if (tren) b.mat([a, z, c], [d, z, e], [d, z, 0], [a, z, 0], m); else b.mat([a, z, 0], [d, z, 0], [d, z, e], [a, z, c], m); } };
// màu mặt dưới sàn : nhà còn khá thì sơn phẳng, nhà cũ giữ vữa loang
const sonDuoi = (b, m) => [b.cu > .6 ? 'son' : 'min', m];
// mặt dưới ban công : tối dần về phía tường, có rãnh chắn nước chạy sát mép ngoài
function matDuoi(b, s0, s1, ra, z, m, g0) {
  if (ANH[g0]) { const q = [[s0, z, ra], [s1, z, ra], [s1, z, 0], [s0, z, 0]]; b.anh.push({ ten: g0, lat: 0, q: q.map(e => b.ra(...e)), S: [.92, .92, .7, .7].map(v => [v, v, v]) }); return; }   // ảnh gầm do ChatGPT vẽ : mép trên ảnh sát tường
  const M = sonDuoi(b, m), g = ra - .1, O = [0, .12, .35, .65, 1].map(k => k * g), T = [.44, .55, .66, .74, .8], k0 = b.toi, day = (a, e, k) => b.mat([s0, z, a], [s1, z, a], [s1, z, e], [s0, z, e], M, null, k);
  b.toi = (_s, _z, o) => { let i = 0; while (i < 3 && o > O[i + 1]) i++; return T[i] + (T[i + 1] - T[i]) * kep((o - O[i]) / (O[i + 1] - O[i]), 0, 1); };
  for (let i = 0; i < 4; i++) day(O[i], O[i + 1], 1); b.toi = null; day(g, g + .02, .5); day(g + .02, ra, .82); b.toi = k0;
}
// hàng công-xôn chữ S đỡ dưới ban công : C = { b : khoảng cách m, r : bề rộng m, h : cao m, m : màu }
function congXon(b, s0, s1, ra, z, { b: buoc = .3, r = .1, h = .34, m = '#d9dad6' }) {
  const n = Math.max(1, Math.round((s1 - s0) / buoc)), P = [[.94, 0], [.9, .3], [.5, .55], [.32, 1]].map(([o, y]) => [o * ra, z - y * h]), son = ['son', m];
  for (let i = 0; i < n; i++) {
    const c = s0 + (s1 - s0) * (i + .5) / n, a = c - r / 2, e = c + r / 2;
    for (let j = 0; j < 3; j++) { const [o1, z1] = P[j], [o0, z0] = P[j + 1]; b.mat([a, z0, o0], [e, z0, o0], [e, z1, o1], [a, z1, o1], son); b.mat([a, z0, 0], [a, z0, o0], [a, z1, o1], [a, z1, 0], son); b.mat([e, z0, o0], [e, z0, 0], [e, z1, 0], [e, z1, o1], son); }
    b.mat([a, P[3][1], 0], [e, P[3][1], 0], [e, P[3][1], P[3][0]], [a, P[3][1], P[3][0]], son);
  }
}
// đèn ốp dưới ban công, chỉ vẽ khi đứng gần : L = [[kiểu, x, y (phần bề rộng, bề sâu tính từ tường), cạnh m, màu vành, màu kính]] ; tròn (o) 22 tam giác, hộp (v) 10
function denGam(b, s0, s1, ra, z, L) {
  b.nho(() => { for (const [k, x, y, c, vanh, kinh] of L) {
    const s = s0 + x * (s1 - s0), o = y * ra, R = Math.min(c, .42) / 2, h = .05 + R * .3, V = ['son', vanh], K = ['son', kinh];
    if (k === 'v') { b.hop(s - R, s + R, z - h, z, o - R, o + R, V, 'td'); b.mat([s - R, z - h, o - R], [s + R, z - h, o - R], [s + R, z - h, o + R], [s - R, z - h, o + R], K); continue; }
    const f = (i, r, q) => [s + Math.cos(i * .7854) * r, z - q, o + Math.sin(i * .7854) * r], d = i => f(i, R * .74, h);
    for (let i = 0; i < 8; i++) b.mat(f(i, R, 0), f(i + 1, R, 0), d(i + 1), d(i), V);
    for (const i of [1, 3, 5]) b.mat(d(0), d(i), d(i + 1), d(i + 2), K);
  } });
}
// diềm sàn ban công cao d, mép trên ở z ; rang : hàng răng cưa phào cổ điển ; den : số đèn ốp nhỏ ở mặt dưới
function diemSan(b, s0, s1, r, z, m, { d, rang, den, g }) {
  const M = ['min', m], dai1 = (z0, z1, v) => b.hop(s0 + v, s1 - v, z0, z1, 0, r - v, M, 'btd'), nac = (y, v0, v1) => b.hop(s0 + v0, s1 - v0, y, y + .001, r - v1 - .02, r - v0, M, 'btfr' + 'l');
  let v = 0; if (rang) {
    const y1 = z - d * .36, y0 = y1 - .075; v = .075; dai1(y1, z, 0); b.k = .8; nac(y1, 0, v); b.k = .86; dai1(y0, y1, v); b.k = 1;
    const n = Math.round((s1 - s0) / .12), o = Math.round(r / .12); for (let i = 0; i < n; i++) { const x = s0 + .02 + (s1 - s0 - .04) * (i + .5) / n; b.hop(x - .032, x + .032, y0, y1, r - v, r - .015, M, 'bt'); }
    for (let i = 0; i < o; i++) { const q = r * (i + .5) / o; b.hop(s0 + .015, s0 + v, y0, y1, q - .032, q + .032, M, 'rt'); b.hop(s1 - v, s1 - .015, y0, y1, q - .032, q + .032, M, 'lt'); }
    v = .04; dai1(z - d, y0, v);
  } else dai1(z - d, z, 0);
  matDuoi(b, s0 + v, s1 - v, r - v, z - d, m, g);
  for (let i = 0; i < (den || 0); i++) { const x = s0 + (s1 - s0) * (i + .5) / den; b.hop(x - .055, x + .055, z - d - .07, z - d, r * .62 - .055, r * .62 + .055, ['son', '#1c1c1e'], 't'); }
}
function thanh(b, P, z0, z1, ra, vao, m) {   // thanh chạy theo viền : ra / vào = độ dày hai bên
  const N = thut(P, -ra), T = thut(P, vao); dai(b, N, z0, z1, m); dai(b, [...T].reverse(), z0, z1, m);
  for (let i = 0; i + 1 < P.length; i++) { b.mat([N[i][0], z1, N[i][1]], [N[i + 1][0], z1, N[i + 1][1]], [T[i + 1][0], z1, T[i + 1][1]], [T[i][0], z1, T[i][1]], m); b.mat([T[i][0], z0, T[i][1]], [T[i + 1][0], z0, T[i + 1][1]], [N[i + 1][0], z0, N[i + 1][1]], [N[i][0], z0, N[i][1]], m); }
}

// ---- ban công, mái che chạy vòng qua góc phố. b.vong = [{g -1 trái / 1 phải, K vị trí góc, th góc quẹo, D dài theo phố bên, bc, mai}]
// Vẽ như một dải thẳng dài thêm về phía góc, rồi uốn : tới góc thì xoay quanh góc, hết đoạn cong thì đi thẳng theo mặt bên.
function uonGoc(b, V, Ko, ve) {
  const ra = b.ra, uon = b.uon, tim = s => { for (const v of V) { const d = v.g * (s - v.K); if (d > 0) return [v, d, v.g * v.th * Math.min(1, d / v.A)]; } return null; };
  b.ra = (s, z, o) => { const t = tim(s); if (!t) return ra(s, z, o); const [v, d, f] = t, q = o - Ko, x = Math.max(0, d - v.A) * v.g; return ra(v.K + x * Math.cos(f) + q * Math.sin(f), z, Ko - x * Math.sin(f) + q * Math.cos(f)); };
  b.uon = (s, nx, nz) => { const f = tim(s)?.[2] || 0; return [nx * Math.cos(f) + nz * Math.sin(f), nz * Math.cos(f) - nx * Math.sin(f)]; };
  ve(); b.ra = ra; b.uon = uon;
}
const NAC = 6, cung6 = (v, ds) => { for (let i = 0; i <= NAC; i++) ds.push(v.K + v.g * v.A * i / NAC); ds.push(v.K + v.g * (v.A + v.D)); return ds; };
function vongVien(b, P, bo, ve) {   // P : viền ban công ở mặt trước ; ve(Q) vẽ theo viền đã nối dài
  const V = (b.vong || []).filter(v => v.bc && !bo(v.g)).map(v => { const p = P[v.g < 0 ? 1 : P.length - 2]; return { ...v, o: p[1], A: p[1] * v.th, lech: Math.abs(p[0] - v.K) }; }).filter(v => v.o > .2 && v.lech < .3); if (!V.length) return ve(P);
  let Q = P; for (const v of V) { const X = cung6(v, []).map(s => [s, v.o]); X.push([X[X.length - 1][0], 0]); Q = v.g < 0 ? [...X.reverse(), ...Q.slice(1)] : [...Q.slice(0, -1), ...X]; }
  uonGoc(b, V, 0, () => ve(Q));
}
const MAI_VONG = /^(bat|ton|nhua|ngoi|phang)$/;
function maiVong(b, M, w, z, o0) {   // mái che nối tiếp quanh góc, cùng độ dốc với mái mặt trước
  if (!MAI_VONG.test(M.k) || (M.r || 1) < .98) return; const ra = M.ra || 1.2, m = M.m || '#b0b0a8', phang = M.k === 'phang', o1 = o0 + ra, z0 = phang ? z : z - ra * (M.k === 'bat' ? .32 : M.k === 'ngoi' ? .5 : .2);
  const l0 = M.k === 'bat' ? M.hinh || (M.soc ? 'soc' : 'bat') : M.k === 'nhua' ? 'ton' : phang ? 'be_tong' : M.k, bh = M.k === 'bat' ? b.l('@' + l0, m) : l0, l = VAT[bh] ? bh : l0, h = M.k === 'bat' ? (M.chu ? .42 : .24) : phang ? .16 : .1, nen = M.k === 'bat' ? [l, M.nen || m, M.m2] : phang ? [l, m] : ['son', dam(m, .8)];
  const V = (b.vong || []).filter(v => v.mai).map(v => ({ ...v, A: ra * v.th })); if (!V.length) return;
  uonGoc(b, V, o0, () => { for (const v of V) { const X = [v.K - v.g * .035, ...cung6(v, [])]; if (v.g < 0) X.reverse(); for (let i = 0; i + 1 < X.length; i++) { const [a, e] = [X[i], X[i + 1]]; if (e - a < 1e-3) continue; b.mat([a, z0, o1], [e, z0, o1], [e, z, o0], [a, z, o0], [l, m, M.m2], VAT[l] && !HINH[l][1] ? khit(l, e - a) : null); b.mat([a, z - .02, o0], [e, z - .02, o0], [e, z0 - .02, o1], [a, z0 - .02, o1], [l, m, M.m2], null, .75); b.tam(a, e, z0 - h, z0, o1, nen, VAT[l] && M.k === 'bat' ? khit(l, e - a, .25) : null); }
    const c = v.K + v.g * (v.A + v.D); b.mat([c, z0 - .03, o1], [c, z0 - .03, o1 - .03], [c, z - .03, o0], [c, z, o0], ['son', dam(m, .7)]); if (M.k === 'ton' || M.k === 'nhua') for (let d = v.A + .1; d < v.A + v.D; d += 1.6) { const q = v.K + v.g * d; b.mat([q - .02, z0 - .05, o1], [q + .02, z0 - .05, o1], [q + .02, z - .05, o0], [q - .02, z - .05, o0], ['son', '#6a6a66']); } } });
}

// ---- cây
const LA = ['#3f7a34', '#4c8a3a', '#356a30', '#5a8f42'];
function tan(b, s, z, o, r, h, l, m, m2) { for (const g of [0, 1.05, 2.1]) { const c = Math.cos(g) * r, d = Math.sin(g) * r; b.mat([s - c, z, o - d], [s + c, z, o + d], [s + c, z + h, o + d], [s - c, z + h, o - d], [l, m, m2]); } }
const chau = (b, s, z, o, r, h, m = '#a85f45') => b.hop(s - r, s + r, z, z + h, o - r, o + r, ['son', m], 'd');
function cayBanCong(b, ds, P, z, zr) {   // rải đều dọc lan can
  if (CL.bat()) return CL.banCong(b, ds, P, z, zr, taiS);
  const a = P[1][0], w = P[P.length - 2][0] - a;
  ds.forEach((k, i) => { const s = a + w * (ds.length === 1 ? .22 : .14 + .72 * i / (ds.length - 1)), o = taiS(P, s) - .22, l = LA[i % 4];
    if (k === 'bui') tan(b, s, zr - .1, o + .08, .34, .5, 'la', l); else if (k === 'chau') { chau(b, s, z, o, .14, .3); tan(b, s, z + .28, o, .28, .75, 'la', l); }
    else if (k === 'bong_giay' && b.doi && i % 2 === 0) { b.tam(s - .5, s + .5, zr - 1, zr + .25, o + .29, ['c_giay']); tan(b, s, zr - .15, o + .15, .4, .5, 'la_hoa', l, '#d2307c'); }
    else if (k === 'bong_giay') { tan(b, s, zr - .35, o + .15, .5, .85, 'la_hoa', l, '#d2307c'); tan(b, s + .4, zr - .55, o + .25, .32, .6, 'la_hoa', l, '#d2307c'); }
    else if (k === 'leo') { const q = o + .27; b.tam(s - .6, s + .6, zr - 1.5, zr + .15, q, ['la', l]); b.tam(s - .15, s + .75, zr - .9, zr + .25, q + .06, ['la', LA[(i + 1) % 4]]); }
    else if (k === 'mai') { chau(b, s, z, o, .16, .35, '#c8b89a'); b.hop(s - .02, s + .02, z + .35, zr + .3, o - .02, o + .02, ['son', '#6a5238'], 'td'); tan(b, s, zr + .1, o, .36, .6, 'la', l); }
    else if (k === 'co') { chau(b, s, zr + 1, o, .1, .14, '#e6e2d8'); tan(b, s, zr + .75, o, .22, .45, 'la', '#6fa04a'); }
    else if (k === 'cau_chau' || k === 'cau') { chau(b, s, z, o, .16, .35); tan(b, s, z + .3, o, .55, 1.3, 'cau', l); }
    else tan(b, s, zr - .1, o, .35, .55, 'la', l); });
}
function cayDat(b, ds, w, bac) {   // trước nhà, trên vỉa hè
  if (CL.bat() && !ds.includes('cay_pho')) return CL.truocNha(b, ds, w);
  ds.forEach((k, i) => { const l = LA[i % 4];
    if (k === 'cay_pho') { const s = w * .3, o = 2.35; b.tru(s, o, 0, 3.6, .1, ['go', '#8a7a66'], 6); b.hop(s - .4, s + .4, 0, .03, o - .4, o + .4, ['son', '#6a5a48'], 'd'); for (const [x, z, y, r] of [[0, 3, 0, 1.5], [.8, 3.6, .3, 1.1], [-.8, 3.5, -.2, 1.15], [.1, 4.3, 0, 1.2]]) tan(b, s + x, z, o + y, r, r * 1.45, 'la', LA[(i + Math.round(z * 3)) % 4]); }
    else if (k === 'cau') { const s = ds.length > 1 ? (i ? w - .5 : .5) : w - .5, o = 1.5; b.tru(s, o, 0, 3.4, .08, ['be_tong', '#a89c86'], 6); tan(b, s, 2.9, o, 1.2, 1.9, 'cau', l); }
    else if (k === 'leo') { b.tam(.05, .9, 1.2, 3.6, .08, ['la', l]); b.tam(.02, .55, .1, 1.7, .12, ['la', LA[1]]); }
    else { const s = i ? .4 : w - .4; chau(b, s, 0, .45, .2, .4); tan(b, s, .35, .45, .4, k === 'bui' ? .7 : 1.1, 'la', l); } });
}

// ---- cửa
const CUA = { keo: 'keo', cuon: 'cuon', kinh: 'cua_kinh', go: 'cua_go', go_kinh: 'cua_go_kinh', sat: 'cua_sat', sat_hoa: 'cua_sat_hoa', chop: 'cua_chop', cuaso: 'cua_kinh', vom: 'cua_vom', go6: 'cua_go6', go_hoa: 'cua_go_hoa', nua_chop: 'cua_nua_chop', lach: 'cua_lach', vom_kinh: 'cua_vom_kinh', vom_go: 'cua_vom_go' }, CA_BO = { go6: 3.2, nua_chop: 3, lach: 3, vom_kinh: 3.2, vom_go: 1.9, go_hoa: 1.8 }, TOI = '#2a2826', KINH = '#55636b';
const phu = (k, m, kinh) => k === 'kinh' || k === 'cuaso' || k === 'go_kinh' || /^(vom|go6|go_hoa|nua_chop)/.test(k) ? kinh || KINH : k === 'keo' ? dam(m, .28) : TOI;
// ảnh thật hợp nhất cho một cửa : đúng loại, màu gần, tỉ lệ gần ; cùng một nhà thì luôn ra cùng một ảnh. anh = tên ảnh, 'khong' = không dùng ảnh
export const coAnh = t => !!ANH[t];   // công trình lớn hỏi xem tấm ảnh đã có chưa
const LOAI_ANH = { keo: 'keo', sat: 'sat', sat_hoa: 'sat_hoa', go: 'go', go_kinh: 'go_kinh', chop: 'chop', kinh: 'kinh', cuaso: 'cuaso', mo: 'mo' }, DS_ANH = {}; for (const t in ANH) for (const l of ANH[t][6].split(' ')) if (l) (DS_ANH[l] ||= []).push(t);
const RGB = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function chonAnh(k, w, h, m, tren, hat = 0) {
  let l = LOAI_ANH[k]; if (!l) return null; if (tren && l === 'kinh') l = 'kinh_t'; if (l === 'go' && w / h < .5) l = 'go1'; const c = RGB(m), t = w / h; let g = null, d = 1e9;
  (DS_ANH[l] || []).forEach((n, i) => { const A = ANH[n], a = RGB(A[5]), lap = Math.max(1, Math.round(t / A[4] / 1.15)), v = (/kinh|mo/.test(l) ? .12 : .5) * Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / 60 + 1.6 * Math.abs(Math.log(t / A[4] / lap)) + (lap > 1 ? .25 : 0) + ((Math.sin((hat + 1) * 12.9898 + i * 78.233) * 43758.5453 % 1 + 1) % 1) * .55; if (v < d) { d = v; g = [n, lap]; } });
  return g;
}
function cua(b, k, s0, s1, z0, z1, o, m, kinh, anh, tren) {
  if (k === 'cuaso' && !anh && !b.doi && bam('cs', b.hat) < .55) return cuaSoMau(b, s0, s1, z0, z1, o, { khung: m || '#e8e8e4', kinh: kinh || KINH, hat: b.hat });   // nửa số nhà dùng ảnh chụp, nửa dùng các mẫu vẽ
  const A = anh === 'khong' ? null : ANH[anh] ? [anh, Math.max(1, Math.round((s1 - s0) / (z1 - z0) / ANH[anh][4] / 1.3))] : chonAnh(k, s1 - s0, z1 - z0, m || '#888888', tren, b.hat); if (A) return b.hinh(s0, s1, z0, z1, o, ...A);
  const l = CUA[k] || 'cua_go', w = s1 - s0; if (k === 'cuon') return b.tam(s0, s1, z0, z1, o, [l, m]);
  const u = k === 'keo' ? Math.max(1, Math.round(w / 2.4)) : CA_BO[k] ? Math.max(1, Math.round(w / CA_BO[k])) : k === 'vom' ? Math.max(1, Math.round(w / 1.4)) / 2 : Math.max(1, Math.round(w / .75)) / 4;
  b.tam(s0, s1, z0, z1, o, [l, m, phu(k, m, kinh)], [[0, 0], [u, 0], [u, 1], [0, 1]]);
}
const DH = (b, s, z, o) => { b.hop(s - .4, s + .4, z, z + .56, o, o + .3, ['son', '#dcdcd6'], 'bf'); b.tam(s - .4, s + .4, z, z + .56, o + .3, b.doi ? ['c_dh'] : ['dieu_hoa', '#dedfda', '#4a4a48'], [[0, 0], [1, 0], [1, 1], [0, 1]]); b.hop(s - .34, s - .3, z - .05, z, o, o + .3, ['son', '#777'], 'b'); b.hop(s + .3, s + .34, z - .05, z, o, o + .3, ['son', '#777'], 'b'); };
// cục nóng, ống đồng bọc bảo ôn trắng, ống thoát nước dọc mép tường. N.dh = [[s, z dưới, o]…] theo ảnh, 0 = không ; nhà khác tự chọn theo số nhà
function mayLanh(b, N, w, zn, h, L) {
  const r = i => { const v = Math.sin((b.hat + i * 17.3) * 12.9898) * 43758.5453; return v - Math.floor(v); }, P = N.dh || [], k0 = b.toi; b.toi = null;
  if (!N.dh && N.dh !== 0 && w > 2.7) { let z = zn; for (let i = 0; i < h.length; i++) { const F = i && (L[i - 1] || L[L.length - 1]); if (F && !F.dh && F.k !== 'kinh' && !F.lam && h[i] > 2.7 && r(i) < .42) { const g = r(i + 9) < .5 ? .5 : w - .5; P.push([g, z + (F.k === 'bc' || F.lca ? Math.min(2.15, h[i] - .95) : .22), 0]); if (F.k === 'bc' && r(i + 20) < .3 && w > 3.6) P.push([w - g, z + Math.min(2.15, h[i] - .95), 0]); } z += h[i]; } }
  for (const [s, z, o = 0] of P) { DH(b, s, z, o + .03); const x = s + (s < w / 2 ? -.43 : .43); if (x > .03 && x < w - .03) { b.tru(x, o + .06, z - .5 - r(s) * .5, z + .3, .022, ['son', '#e6e4dc'], 5); b.hop(Math.min(x, s), Math.max(x, s), z + .26, z + .3, o + .04, o + .08, ['son', '#e6e4dc'], 'b'); } }
  if (!N.dh && r(31) < .5) { const x = r(32) < .5 ? .07 : w - .07, Z = zn + h.reduce((a, v) => a + v, 0); b.tru(x, .07, zn + h[0] * .1, Z - .2, .045, ['son', ['#d8d8d2', '#9aa0a0', '#c8c2b0'][Math.floor(r(33) * 3)]], 6); }
  b.toi = k0;
}
const viTri = (v, w, r) => v === 'trai' ? .08 + r / 2 : v === 'phai' ? w - .08 - r / 2 : w / 2;
const anhTuong = (m, d) => Array.isArray(m) ? [m[0], m[1] || d] : ['tuong', m || d];

// đèn soi biển hiệu buổi tối (den_nha.js, den_pho.js) : trả về { k, n } gắn vào tấm chữ, tấm ảnh của biển. k = 1 đèn cần cong gắn trên nóc biển rọi xuống (dựng luôn cần và chao đèn, n cái), 2 hộp đèn sáng từ bên trong
export function denBien(b, s0, s1, z1, o) {
  const w = s1 - s0, r = Math.abs(Math.sin((b.hat || 0) * 7.13 + w * 3.7) * 43758.5453) % 1; if (w < .9 || r > .8) return { k: 2, n: 1 };
  const n = Math.max(1, Math.round(w / 1.25)), m = ['son', r < .45 ? '#2c2c2e' : '#c9cbca'], D = (b.bongDen ||= []);
  for (let i = 0; i < n; i++) { const x = s0 + w * (i + .5) / n; b.hop(x - .012, x + .012, z1 - .02, z1 + .15, o - .05, o - .02, m, 'bd'); b.hop(x - .012, x + .012, z1 + .13, z1 + .155, o - .05, o + .38, m, 'b'); b.hop(x - .075, x + .075, z1 + .06, z1 + .13, o + .3, o + .44, m, ''); D.push([[x - .06, z1 + .045, o + .443], [x + .06, z1 + .085, o + .443]].map(([s, z, q]) => b.ra(s, z, q))); }
  return { k: 1, n };
}
// biển hiệu : hộp nhô ra khỏi tường, chữ ở mặt trước
function bienHieu(b, B, s0, s1, z0, z1, o, ra = .16) {
  const cr = z1 - z0; B = lamDay(B, b.hat || 0, b.soNha, cr, b.pho); const nen = B.nen || '#e8e8e4';
  if (B.l === 'lam') { b.hop(s0, s1, z0, z1, o, o + ra, ['son', nen], 'bf'); b.tam(s0, s1, z0, z1, o + ra, ['lam', nen]); }
  else b.hop(s0, s1, z0, z1, o, o + ra, [B.l === 'alu' ? 'alu' : 'son', nen]);
  if (B.vien) { const m = ['son', B.vien], q = o + ra; for (const [a, c, d, e] of [[s0, s1, z1 - .06, z1], [s0, s1, z0, z0 + .06], [s0, s0 + .06, z0, z1], [s1 - .06, s1, z0, z1]]) b.hop(a, c, d, e, q, q + .03, m); }
  if (B.led && B.led !== 1) { const e = o + ra + .03, W = Math.min(s1 - s0 - .3, 2.6), a = (s0 + s1) / 2 - W / 2; b.hop(a, a + W, z0 - .3, z0 - .03, e - .1, e, ['son', '#141416'], ''); b.viet([a, z0 - .29, e + .008], [a + W, z0 - .29, e + .008], [a + W, z0 - .04, e + .008], [a, z0 - .04, e + .008], { chu: B.led, led: 1, nen: '#0c0c0e', m: '#ff3a24' }); }
  if (B.chu) b.viet([s0, z0, o + ra + .01], [s1, z0, o + ra + .01], [s1, z1, o + ra + .01], [s0, z1, o + ra + .01], { ...B, led: 0, nen, m: B.m || '#c0282c', cr, den: denBien(b, s0, s1, z1, o + ra) });
}
// hình vẽ trên biển lớn, khung 100 × 100, gốc ở góc trên bên trái
const duong = (g, c, r, ...P) => { g.strokeStyle = c; g.lineWidth = r; g.beginPath(); P.forEach((p, i) => i ? (p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)) : g.moveTo(...p)); g.stroke(); }, mang = (g, c, ...P) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? (p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)) : g.moveTo(...p)); g.closePath(); g.fill(); }, dia = (g, c, x, y, r, q = r, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, q, a, 0, 7); g.fill(); };
const HINH_BIEN = {
  xe: g => { for (const x of [20, 80]) { dia(g, '#1c1c20', x, 74, 16); dia(g, '#c8ccd2', x, 74, 10); dia(g, '#3a3c42', x, 74, 4); } mang(g, '#2a2c32', [18, 66], [52, 62], [56, 74], [30, 78]); mang(g, '#f4f4f2', [10, 52], [30, 42, 50, 50], [54, 66], [38, 68], [26, 58, 8, 62]); mang(g, '#26262a', [12, 46], [28, 38, 50, 44], [50, 50], [14, 52]); mang(g, '#f4f4f2', [54, 72], [58, 60, 66, 56], [68, 28], [76, 26], [84, 58], [74, 62, 70, 76]); mang(g, '#c8282c', [70, 34], [75, 33], [80, 54], [73, 56]); duong(g, '#26262a', 4, [70, 24], [60, 20]); duong(g, '#26262a', 4, [70, 24], [80, 70]); dia(g, '#ffe9a0', 77, 30, 5); dia(g, '#26262a', 60, 12, 5); duong(g, '#26262a', 2, [64, 20], [60, 13]); },
  hoa: g => { for (const [x, y, s, c] of [[42, 44, 1, '#e888b8'], [70, 68, .7, '#f0a8cc'], [24, 76, .55, '#d868a4']]) { for (let i = 0; i < 6; i++) { const a = i * 1.047; dia(g, c, x + Math.cos(a) * 17 * s, y + Math.sin(a) * 17 * s, 15 * s, 9 * s, a); } dia(g, '#f8e070', x, y, 7 * s); } duong(g, '#5a9a58', 3, [42, 62], [44, 84, 58, 96]); mang(g, '#6aa860', [46, 84], [62, 74, 74, 86], [60, 96, 46, 84]); },
  lau: g => { mang(g, '#8a2a20', [12, 48], [88, 48], [80, 82, 62, 84], [38, 84], [20, 82, 12, 48]); dia(g, '#e8662c', 50, 48, 38, 11); for (const [x, y, c] of [[34, 46, '#f8e0b0'], [52, 51, '#5a9a40'], [66, 45, '#f8e0b0'], [46, 43, '#c82c24']]) dia(g, c, x, y, 7, 4); for (const x of [34, 50, 66]) duong(g, '#fff4e0', 3, [x, 34], [x - 8, 26, x, 20], [x + 8, 14, x, 6]); },
  ao: g => { mang(g, '#e0407a', [36, 12], [44, 22, 56, 22], [64, 12], [70, 32], [60, 44], [84, 92], [50, 98, 16, 92], [40, 44], [30, 32]); duong(g, '#ffd8e8', 4, [40, 44], [60, 44]); },
  kinh: g => { for (const x of [28, 72]) { dia(g, '#1c2430', x, 50, 22, 18); dia(g, '#5a8ab8', x, 50, 17, 13); } duong(g, '#1c2430', 5, [48, 46], [50, 40, 52, 46]); },
  thuoc: g => { dia(g, '#ffffff', 50, 50, 44); g.fillStyle = '#1f9a50'; g.fillRect(40, 20, 20, 60); g.fillRect(20, 40, 60, 20); },
  rang: g => { mang(g, '#ffffff', [22, 20], [36, 8, 50, 22], [64, 8, 78, 20], [90, 40, 74, 58], [72, 92, 64, 92], [56, 92, 56, 66], [50, 58, 44, 66], [44, 92, 36, 92], [28, 92, 26, 58], [10, 40, 22, 20]); duong(g, '#7ab8d8', 4, [30, 24], [24, 36, 30, 46]); },
  keo: g => { for (const [x, d] of [[30, 1], [70, -1]]) { duong(g, '#c8286a', 6, [x, 78], [50 + d * 22, 8]); g.beginPath(); g.ellipse(x - d * 2, 82, 11, 13, 0, 0, 7); g.stroke(); } dia(g, '#5a5a60', 50, 45, 4); },
  oto: g => { mang(g, '#e8262a', [4, 62], [6, 48, 22, 46], [34, 28], [70, 28], [82, 46], [96, 48, 96, 64], [92, 70], [8, 70]); mang(g, '#dff0ff', [30, 45], [38, 33], [50, 33], [50, 45]); mang(g, '#dff0ff', [54, 45], [54, 33], [67, 33], [75, 45]); for (const x of [26, 74]) { dia(g, '#1c1c20', x, 70, 12); dia(g, '#c8ccd2', x, 70, 6); } },
  bia: g => { mang(g, '#f1b51c', [24, 30], [66, 30], [63, 92], [27, 92]); for (const [x, y, r] of [[28, 26, 10], [42, 20, 12], [56, 24, 11], [66, 30, 7]]) dia(g, '#ffffff', x, y, r); duong(g, '#e8e8e4', 6, [66, 42], [88, 44, 84, 64], [80, 76, 64, 74]); },
  dt: g => { mang(g, '#1c1c20', [30, 6], [70, 6], [70, 94], [30, 94]); mang(g, '#4a9ae0', [34, 14], [66, 14], [66, 82], [34, 82]); dia(g, '#d8d8dc', 50, 88, 3); mang(g, '#a8d8ff', [34, 60], [66, 30], [66, 82], [34, 82]); },
  may: g => { mang(g, '#26282e', [8, 16], [92, 16], [92, 70], [8, 70]); mang(g, '#4a9ae0', [13, 21], [87, 21], [87, 65], [13, 65]); mang(g, '#8a8e96', [40, 70], [60, 70], [66, 86], [34, 86]); },
  sach: g => { for (const [y, c] of [[72, '#c8282c'], [54, '#1d5fae'], [36, '#2a8a4a']]) { mang(g, c, [14, y], [86, y], [86, y + 16], [14, y + 16]); mang(g, '#ffffff', [20, y + 4], [86, y + 4], [86, y + 12], [20, y + 12]); } duong(g, '#f1b51c', 7, [30, 30], [70, 8]); },
  den: g => { dia(g, '#ffd83a', 50, 40, 27); mang(g, '#ffd83a', [34, 58], [66, 58], [60, 74], [40, 74]); mang(g, '#8a8e96', [40, 76], [60, 76], [57, 92], [43, 92]); duong(g, '#ffffff', 5, [36, 34], [40, 22, 52, 20]); },
  ca_phe: g => { mang(g, '#ffffff', [18, 42], [74, 42], [72, 82, 58, 84], [34, 84], [20, 82, 18, 42]); duong(g, '#ffffff', 6, [74, 50], [94, 52, 70, 72]); dia(g, '#5a3420', 46, 42, 27, 6); for (const x of [36, 54]) duong(g, '#f4e8d8', 3, [x, 32], [x - 7, 24, x, 18], [x + 7, 12, x, 5]); },
};

const khit = (l, w, v = 1) => { const n = Math.max(1, Math.round(w / HINH[l][0])); return [[0, 0], [n, 0], [n, v], [0, v]]; };
// ---- mái che tầng trệt
function maiChe(b, M, w, z, o0, raT = 0) {
  const k = M.k, chop = /chop|mu_/.test(k), ra = chop ? Math.max(M.ra || 1.2, raT + .12) : M.ra || 1.2, r = M.r || 1, s0 = w * (1 - r) / 2 + (r < 1 ? 0 : .03), s1 = w - s0, m = M.m || '#b0b0a8', o1 = o0 + ra;
  const doc = (l, m1, m2, z0, z1, day, a = s0, e = s1) => { b.mat([a, z0, o1], [e, z0, o1], [e, z1, o0], [a, z1, o0], [l, m1, m2], VAT[l] && !HINH[l][1] ? khit(l, e - a) : null); b.mat([a, z1 - day, o0], [e, z1 - day, o0], [e, z0 - day, o1], [a, z0 - day, o1], [l, m1, m2], VAT[l] && !HINH[l][1] ? khit(l, e - a).reverse() : null, .8); };
  if (k === 'cang') {   // bạt căng dài : mép trước võng giữa các cọc, dây chằng về tường
    const n = Math.max(1, Math.round((s1 - s0) / 2.6)) * 4, l = b.l('@' + (M.soc ? 'soc' : 'bat'), m), v = (s, t) => { const k = Math.abs(Math.sin((s - s0) / (s1 - s0) * Math.PI * n / 4)); return [s, z - ra * .3 * t - .22 * k * t * t - .06 * Math.sin(Math.PI * t), o0 + ra * t]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = s0 + (s1 - s0) * i / n, e = s0 + (s1 - s0) * (i + 1) / n, t = j / 3, u = (j + 1) / 3, x = n / 4, uv = [[i / 4, 1 - u], [(i + 1) / 4, 1 - u], [(i + 1) / 4, 1 - t], [i / 4, 1 - t]], sm = .86 + .14 * Math.abs(Math.cos(i / 4 * Math.PI)); b.mat(v(a, u), v(e, u), v(e, t), v(a, t), [l, m, M.m2], VAT[l] || M.soc ? uv : null, sm); b.mat(v(a, t), v(e, t), v(e, u), v(a, u), [l, m, M.m2], VAT[l] || M.soc ? [uv[3], uv[2], uv[1], uv[0]] : null, .7); }
    for (let i = 0; i <= n; i += 4) { const s = kep(s0 + (s1 - s0) * i / n, s0 + .03, s1 - .03), y = v(s, 1)[1]; b.hop(s - .02, s + .02, 0, y + .06, o1 - .04, o1, ['son', '#8a8a86'], 'td'); }
    return;
  }
  if (k === 'bat' || k === 'ton' || k === 'nhua' || k === 'ngoi') {
    const sut = ra * (k === 'bat' ? .32 : k === 'ngoi' ? .5 : .2), z0 = z - sut, l = k === 'bat' ? (M.hinh || (M.soc ? 'soc' : 'bat')) : k === 'nhua' ? 'ton' : k, bh = k === 'bat' ? b.l('@' + l, m) : l; doc(VAT[bh] ? bh : l, m, M.m2, z0, z, .02);
    for (const [s, d] of [[s0, 1], [s1, -1]]) b.mat([s, z0, o1], [s, z0, o1 - .03], [s, z - .03, o0], [s, z, o0], ['son', dam(m, .7)]);
    if (k === 'bat' && M.diem && !M.chu) b.tam(s0, s1, z0 - .34, z0 + .02, o1 + .01, ['b_diem', M.m2 && !M.soc ? M.m2 : m], khit('b_diem', s1 - s0)); else if (k === 'bat') { const nen = M.nen || (M.chu ? m : M.m2 && !M.soc ? M.m2 : m), h = M.chu ? .42 : .24; b.tam(s0, s1, z0 - h, z0, o1, VAT[bh] && !M.chu ? [bh, m] : [M.soc && !M.chu ? 'soc' : 'bat', nen, M.m2], VAT[bh] && !M.chu ? khit(bh, s1 - s0, .25) : null); if (M.chu) b.viet([s0, z0 - h, o1 + .012], [s1, z0 - h, o1 + .012], [s1, z0, o1 + .012], [s0, z0, o1 + .012], { chu: M.chu, nen, m: M.cm || '#fff', font: 'dam', cr: h }); }
    else if (k === 'ngoi') b.hop(s0, s1, z0 - .1, z0, o1 - .1, o1, ['be_tong', '#d8d0c0'], ''); else for (const s of [s0 + .06, (s0 + s1) / 2, s1 - .06]) b.mat([s - .02, z0 - .05, o1], [s + .02, z0 - .05, o1], [s + .02, z - .05, o0], [s - .02, z - .05, o0], ['son', '#6a6a66']);
    if (k === 'bat' || k === 'ton') for (const s of [s0 + .08, s1 - .08]) b.mat([s - .015, z - sut - .55, o0], [s + .015, z - sut - .55, o0], [s + .015, z0 - .02, o1 - .05], [s - .015, z0 - .02, o1 - .05], ['son', '#77777a']);
  } else if (k === 'phang') { b.hop(s0, s1, z - .16, z, o0, o1, ['be_tong', m], 'b'); if (M.vien) b.hop(s0 - .02, s1 + .02, z - .2, z + .02, o1 - .06, o1 + .02, ['son', M.vien], ''); }
  else {   // chóp : hai mái dốc sang hai bên, mặt tam giác nhìn ra phố
    const g = (s0 + s1) / 2, cao = Math.min(1, (s1 - s0) * (k === 'mu_tam_giac' || M.duoi ? .16 : .24)), z0 = z - (k === 'mu_tam_giac' ? .15 : .3), la = k === 'chop' ? 'ngoi' : 'son', v = M.vien || (k === 'chop' ? '#d8d0c0' : m), c = ['son', v];
    b.hop(s0, s1, z0 - .14, z0, o0, o1, ['son', M.m && k !== 'chop' ? m : v], 'b');
    b.mat([s0, z0, o1 - .04], [s1, z0, o1 - .04], [g, z0 + cao, o1 - .04], [g, z0 + cao, o1 - .04], ['son', k === 'chop' ? '#e6ded0' : m]);
    b.mat([s0 - .08, z0, o1 + .05], [g, z0 + cao + .06, o1 + .05], [g, z0 + cao + .06, o0], [s0 - .08, z0, o0], [la, m], null); b.mat([g, z0 + cao + .06, o1 + .05], [s1 + .08, z0, o1 + .05], [s1 + .08, z0, o0], [g, z0 + cao + .06, o0], [la, m], null);
    for (const [a, za, e, ze] of [[s0 - .08, z0, g, z0 + cao + .06], [g, z0 + cao + .06, s1 + .08, z0]]) b.mat([a, za - .12, o1 + .05], [e, ze - .12, o1 + .05], [e, ze, o1 + .05], [a, za, o1 + .05], c);
    if (M.tt) b.tam(g - .35, g + .35, z0 + .02, z0 + cao * .75, o1 - .03, ['tt_hoa', dam(m, .7)]);
  }
}

// lan can chụp thật : mỗi đoạn chia đủ số nhịp tròn ; loại xây (có bề dày) vẽ thêm mặt trong và mặt trên
const XAY = /^l_(vomgach|khetrang|khoetcam|panoxanh|panohoa|eo|bac|tien\w*|h43|u|khoi|nau|giatri|pano|boncanh|agbalus|acro)$/, PHANG = /^l_(vomgach|khetrang|panoxanh|panohoa|tien\w*|khoi|pano|boncanh|agbalus|acro)$/;
function lanCanAnh(b, l, m, P, z) {
  const V = VAT[l], xay = XAY.test(l), cao = xay ? .92 : .95, c = V[2] ? m : null, ve = (Q, day) => { for (let i = 0; i + 1 < Q.length; i++) { const [a, o] = Q[i], [d, e] = Q[i + 1], L = Math.hypot(d - a, e - o); if (L < .02) continue; const n = L > V[0] * .6 ? Math.max(1, Math.round(L / V[0])) : L / V[0]; b.mat([a, z, o], [d, z, e], [d, z + cao, e], [a, z + cao, o], [l, c], [[0, 0], [n, 0], [n, 1], [0, 1]], day); } };
  const cong = P.length > 7; let Q = thut(P, .05); if (cong) { let u = 0, T = 0; for (let i = 0; i + 1 < Q.length; i++) T += Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]); const k = Math.max(1, Math.round(T / V[0])) / T; const cc = (R, sm) => { u = 0; for (let i = 0; i + 1 < R.length; i++) { const [a, o] = R[i], [d, e] = R[i + 1], L = Math.hypot(d - a, e - o); if (L < 1e-4) continue; const v = u + L * k; b.mat([a, z, o], [d, z, e], [d, z + cao, e], [a, z + cao, o], [l, c], [[u, 0], [v, 0], [v, 1], [u, 1]], sm); u = v; } }; cc(Q, 1); if (xay && !globalThis.__lc1) cc(thut(P, .15), .8); }
  else { ve(Q, 1); if (xay && !globalThis.__lc1) ve(thut(P, .15), .8); }   // __lc1 (Hiệu năng) : lan can xây chỉ một tấm ảnh
  if (PHANG.test(l)) thanh(b, P, z + cao - .015, z + cao + .03, -.03, .17, ['son', c || V[6]]); return z + cao;
}

// ---- lan can theo đường viền
function lanCan(b, F, P, z, tuongM) {
  const lc = F.lc || 'khong', m = F.lm || (Array.isArray(F.vien) ? F.vien[1] : tuongM), cao = lc === 'khong' ? .12 : .92, dac = /tien|cheo|be_tong|ban_lon/.test(lc); if (lc === 'khong') { thanh(b, P, z, z + .12, 0, .1, ['son', m]); return z + .12; }
  const hl = b.l('@' + lc, F.lm); if (VAT[hl]) return lanCanAnh(b, hl, F.lm, P, z);
  const Q = thut(P, .05), z0 = z + (dac ? .1 : .04), z1 = z + cao, day = F.tay?.[2] || (lc.startsWith('tien') || lc === 'cheo' ? .1 : /^be_tong|ban_lon/.test(lc) ? .08 : .045);
  if (dac) thanh(b, P, z, z + .1, .01, .14, ['son', Array.isArray(F.vien) ? F.vien[1] : m]);
  const lop = lc === 'be_tong' ? 'tron' : lc, c2 = lc === 'ban_lon' ? '#5a5a5c' : lc === 'kinh' ? '#c4c8ca' : undefined, c1 = lc === 'kinh' && !F.lm ? '#9fb4b8' : lc === 'inox' && !F.lm ? '#c9ced2' : m;
  dai(b, Q, z0, z1 - day * .5, [lop, c1, c2], lop); if (dac) { const T = thut(P, .15); dai(b, [...T].reverse(), z0, z1 - day * .5, [lop, c1, c2], lop); }
  const tl = F.tay ? F.tay[0] : dac ? 'be_tong' : 'inox', tm = F.tay?.[1] || c1; thanh(b, P, z1 - day * .5, z1 + day * .5, dac ? .03 + day * .15 : 0, dac ? .19 : day * 1.3, [tl === 'go' ? 'go' : 'son', tm]);
  if (F.tru) { const t = F.trum || (Array.isArray(F.tru) ? F.tru[1] : m), n = P.length - 2, dinh = [P[1], P[n]], w = P[n][0] - P[1][0]; if (F.h === 'cong_giua' && w > 3) dinh.push(P[2], P[n - 1]); for (const [s, o] of dinh) { const x = kep(s, P[1][0] + .1, P[n][0] - .1); b.hop(x - .11, x + .11, z, z1 + .12, o - .2, o + .03, ['son', t], 'd'); b.hop(x - .14, x + .14, z1 + .12, z1 + .17, o - .23, o + .06, ['son', dam(t, 1.02)], ''); } }
  return z1;
}

// ---- cửa sổ : chia n cửa vào các khoảng tường trống ; S = {n, k loại, v bên, r rộng, c cao, b bậu cửa, m màu, hoa hoa sắt, van ô văng, phao viền}
function cuaSo(b, S, khoang, zs, dinh, kc, mc, kinhm, lo, ve) {
  const K = khoang.map(([a, e], i) => ({ a, e, i, n: 0 })).filter(q => q.e - q.a > .55 && (khoang.length < 2 || !/trai|phai/.test(S.v) || q.i === (S.v === 'trai' ? 0 : 1))), k = S.k || ({ chop: 'chop', go: 'cuaso', go_kinh: 'go_kinh', go6: 'go_kinh', vom: 'vom' }[kc] || 'cuaso'), m = S.m || mc;
  for (let i = 0; i < (S.n ?? 1) && K.length; i++) K.reduce((x, y) => (y.e - y.a) / (y.n + 1) > (x.e - x.a) / (x.n + 1) + .01 ? y : x).n++;
  const zt = zs + (S.b !== undefined && S.c ? S.b + S.c : dinh), z0 = Math.max(zs + .1, S.c ? zt - S.c : zs + (S.b ?? .9));
  for (const q of K) for (let j = 0; j < q.n; j++) { const o = (q.e - q.a) / q.n, r = Math.min(S.r || (k === 'vom' ? 1.2 : 1.15), o - (q.n > 1 ? .2 : 0)), g = q.a + o * (j + .5), a = g - r / 2, e = g + r / 2; if (r < .4) continue;
    if (k === 'vom') ve.push(() => cua(b, 'vom', a, e, z0, zt + .2, .03, m, kinhm)); else { lo.push([a, e, z0, zt]); ve.push(() => cua(b, k, a, e, z0, zt, -.18, m, kinhm, S.anh, 1)); }
    if (S.hoa) ve.push(() => b.tam(a, e, z0, zt, k === 'vom' ? .06 : -.03, ['sat_hoa', S.hm || '#e8e8e2'], [[0, 0], [Math.max(1, Math.round(r)), 0], [Math.max(1, Math.round(r)), 1], [0, 1]]));
    if (S.van) ve.push(() => b.hop(a - .15, e + .15, zt + .12, zt + .2, 0, .45, ['son', '#d8d4c8'], 'b'));
    if (S.phao) ve.push(() => { const M = ['son', typeof S.phao === 'string' ? S.phao : '#f0eadc']; b.hop(a - .1, a, z0, zt, 0, .05, M, 'b'); b.hop(e, e + .1, z0, zt, 0, .05, M, 'b'); b.hop(a - .16, e + .16, zt, zt + .12, 0, .08, M, 'b'); b.hop(a - .16, e + .16, z0 - .1, z0, 0, .1, M, 'b'); });
    else ve.push(() => b.hop(a - .06, e + .06, z0 - .06, z0, 0, .06, ['son', '#cfcabd'], 'b')); }
}

// ---- lam chắn nắng : L = {k kiểu, v bên, r rộng so với nhà, m màu, d bước (m), s sâu (m), ca cả chiều cao tầng} ; tấm đứng trong khung a..e, z0..z1, mặt ngoài ở o
export const LAM_TAM = { hoa: 'lam_hoa', la: 'lam_la', thoi: 'lam_thoi', bong: 'lam_bong', bong2: 'c_bong', bong3: 'c_bong2' };
function lamChan(b, L, a, e, z0, z1, o) {
  const k = L.k || 'tam', m = L.m || '#eceeee', W = e - a, H = z1 - z0; if (W < .15 || H < .3) return; const khung = (d, s, l = 'son') => { for (const x of [a, e - d]) b.hop(x, x + d, z0, z1, o - s, o, [l, m], 'td'); b.hop(a, e, z1 - d, z1, o - s, o, [l, m], ''); b.hop(a, e, z0, z0 + d, o - s, o, [l, m], ''); };
  const chia = (D, d) => { const n = Math.max(1, Math.round(D / d)); return Array.from({ length: n }, (_, i) => (i + .5) * D / n); };
  if (LAM_TAM[k]) { const l = LAM_TAM[k], xay = k.startsWith('bong'), s = L.s || (xay ? .12 : .04), h = HINH[l], n = Math.max(1, Math.round((W - .1) / h[0])), t = Math.max(1, Math.round((H - .1) / h[1])), uv = [[0, 0], [n, 0], [n, t], [0, t]]; khung(xay ? .07 : .05, s + .03); b.tam(a + .04, e - .04, z0 + .04, z1 - .04, o - .02, [l, m], uv); if (xay) b.tam(a + .04, e - .04, z0 + .04, z1 - .04, o - .02 - s * .8, [l, m], uv, .62); b.mat([e - .04, z0 + .04, o - s], [a + .04, z0 + .04, o - s], [a + .04, z1 - .04, o - s], [e - .04, z1 - .04, o - s], [l, m], uv, .75); return; }
  if (k === 'dung' || k === 'go') { const s = L.s || (k === 'go' ? .07 : .2), d = L.d || (k === 'go' ? .13 : .22), r = k === 'go' ? .07 : .045, l = k === 'go' ? 'go' : 'son'; for (const x of chia(W, d)) b.hop(a + x - r / 2, a + x + r / 2, z0, z1, o - s, o, [l, m], 'td'); for (const z of k === 'go' ? [z0 + .12, (z0 + z1) / 2, z1 - .12] : [z0 + .03, z1 - .03]) b.hop(a, e, z - .03, z + .03, o - s - .04, o - s, ['son', dam(m, .8)], ''); return; }
  if (k === 'be_tong') { const s = L.s || .35; for (const x of [a, e - .1]) b.hop(x, x + .1, z0, z1, o - s, o, ['tuong', m], 'td'); for (const z of chia(H, L.d || .55)) b.hop(a, e, z0 + z - .05, z0 + z + .05, o - s, o, ['tuong', m], 'lr'); return; }
  if (k === 'o') { const s = L.s || .3; for (const x of chia(W + (L.d || .7), L.d || .7)) { const c = a + x - (L.d || .7) / 2; b.hop(kep(c - .04, a, e - .08), kep(c + .04, a + .08, e), z0, z1, o - s, o, ['son', m], 'td'); } for (const z of chia(H, L.d || .7)) b.hop(a, e, z0 + z - .04, z0 + z + .04, o - s, o - .01, ['son', m], 'lr'); return; }
  if (k === 'xien') { const d = L.d || .16, s = L.s || .13; for (const x of [a, e - .05]) b.hop(x, x + .05, z0, z1, o - s - .02, o, ['son', m], 'td'); for (const z of chia(H, d)) { const y = z0 + z; b.mat([a, y - .06, o], [e, y - .06, o], [e, y + .06, o - s], [a, y + .06, o - s], ['son', m]); b.mat([a, y + .055, o - s], [e, y + .055, o - s], [e, y - .065, o], [a, y - .065, o], ['son', m], null, .75); } return; }
  { const s = L.s || .15, d = L.d || .2, r = .045; for (const x of W > 2.4 ? [a, (a + e) / 2 - .025, e - .05] : [a, e - .05]) b.hop(x, x + .05, z0, z1, o - s, o - .02, ['son', dam(m, .9)], 'td'); for (const z of chia(H, d)) b.hop(a, e, z0 + z - r / 2, z0 + z + r / 2, o - s, o, ['son', m], ''); }
}
const lamKhuc = (L, bn, wb) => { const r = L.r || .32, a = L.v === 'phai' ? 1 - r : L.v === 'giua' ? (1 - r) / 2 : 0; return [bn + a * wb, bn + (a + r) * wb]; };
// giàn nan nằm ngang, đua ra khỏi tường như một mái hắt
function lamNgang(b, a, e, z, o, ra, m, l = 'son') { for (const x of [a + .05, e - .1]) b.hop(x, x + .06, z, z + .1, o, o + ra, [l, m], 'b'); const n = Math.max(3, Math.round(ra / .14)); for (let i = 0; i < n; i++) { const q = o + ra * (i + .5) / n; b.hop(a, e, z + .02, z + .08, q - .025, q + .025, [l, m], ''); } }

// ---- mặt tiền nổi : ảnh một tầng cắt thành nhiều mảng, mỗi mảng một độ sâu, chỗ lệch nhau có thành thật. Không thêm ảnh, không cần lùi thân nhà
// N.noi = [[s0, s1 (phần bề ngang), z0, z1 (m trên nền nhà), d (m, âm = thụt vào), m màu thành của mảng, mv màu tường quanh, kiểu, dn độ sâu chỗ gắn]…], mảng sau đè mảng trước
// kiểu : '' phẳng ; 'v' phần cong trên đầu ô cửa vòm ; 't' trụ tròn, vách cong ; 'g' vách gập ba cạnh ; 'd' ô văng, mái hắt dốc (sát tường ở mép trên, ra d ở mép dưới)
const NOI_ROI = /[tgd]/;
function noiTang(b, N, w, zA, zB, zn, ten, tren) {
  const D = N.noi, da = D.map((q, i) => i).filter(i => !NOI_ROI.test(D[i][7] || '')), R = da.filter(i => D[i][2] + zn < zB - .01 && D[i][3] + zn > zA + .01), sau = i => i < 0 ? 0 : D[i][4], mc = i => ['son', i < 0 ? N.mau : D[i][5]], tret = zA < zn + .01;
  const tim = (s, z) => { for (let j = da.length - 1; j >= 0; j--) { const q = D[da[j]]; if (q[0] * w < s && q[1] * w > s && q[2] + zn < z && q[3] + zn > z) return da[j]; } return -1; }, uv = (s, z) => [s / w, (z - zA) / (zB - zA)];
  const L = tren?.lca, bong = L && ANH[L.a] && !L.san ? { s: L.s ? L.s.map(v => v * w) : [0, w], h: Math.min(1.5, (tren.ra || .5) * 1.1) } : null, che = (s, z) => bong && z > zB - bong.h && s > bong.s[0] && s < bong.s[1], tb = z => bong ? 1 - .42 * kep((z - zB + bong.h) / bong.h, 0, 1) : 1;   // bóng ban công tầng trên
  const loc = V => [...new Set(V.map(v => Math.round(v * 1000) / 1000))].sort((a, c) => a - c), X = loc([0, w, ...R.flatMap(i => [D[i][0] * w, D[i][1] * w]), ...(bong ? bong.s : [])]), Z = loc([zA, zB, ...R.flatMap(i => [kep(D[i][2] + zn, zA, zB), kep(D[i][3] + zn, zA, zB)]), ...(bong ? [zB - bong.h] : [])]), nx = X.length - 1, nz = Z.length - 1;
  const gx = i => (X[i] + X[i + 1]) / 2, gz = j => (Z[j] + Z[j + 1]) / 2, O = Array.from({ length: nz }, (_, j) => Array.from({ length: nx }, (_, i) => tim(gx(i), gz(j)))), K = O.map((h, j) => h.map((v, i) => v * 2 + (che(gx(i), gz(j)) ? 1 : 0))), xong = O.map(h => h.map(() => 0));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (!xong[j][i]) {   // gom các ô cùng mảng thành hình chữ nhật lớn
    const k = K[j][i], q = O[j][i], o = sau(q); let e = i + 1, f = j + 1; while (e < nx && K[j][e] === k && !xong[j][e]) e++; while (f < nz && K[f].slice(i, e).every((v, n) => v === k && !xong[f][i + n])) f++; for (let y = j; y < f; y++) for (let x = i; x < e; x++) xong[y][x] = 1;
    const [a, c, y0, y1] = [X[i], X[e], Z[j], Z[f]], t = k & 1, h = o < -.1 ? .93 : 1; b.tam(a, c, y0, y1, o, mc(q)); b.manh([[a, y0, o + .012], [c, y0, o + .012], [c, y1, o + .012], [a, y1, o + .012]], ten, [uv(a, y0), uv(c, y0), uv(c, y1), uv(a, y1)], t ? [tb(y0) * h, tb(y0) * h, tb(y1) * h, tb(y1) * h] : [h, h, h, h]);
  }
  const toiDan = (a, c, y1, day, o, cao) => { const y0 = Math.max(day, y1 - cao), v = t => .5 + .5 * t, t1 = che((a + c) / 2, y1 - .01) ? .75 : 1; if (y1 - y0 > .02) b.manh([[a, y0, o + .02], [c, y0, o + .02], [c, y1, o + .02], [a, y1, o + .02]], ten, [uv(a, y0), uv(c, y0), uv(c, y1), uv(a, y1)], [v((y1 - y0) / cao) * t1, v((y1 - y0) / cao) * t1, .5 * t1, .5 * t1]); };   // bóng đổ dưới mép nhô ra
  for (let i = 0; i <= nx; i++) for (let j = 0; j < nz;) {   // thành đứng
    const p = i ? O[j][i - 1] : -9, q = i < nx ? O[j][i] : -9; let f = j + 1; while (f < nz && (i ? O[f][i - 1] : -9) === p && (i < nx ? O[f][i] : -9) === q) f++; const y0 = Z[j], y1 = Z[f], x = X[i], dp = sau(p), dq = sau(q); j = f; if (Math.abs(dp - dq) < .004) continue;
    const cao = dp > dq ? p : q, thap = dp > dq ? q : p; if (D[thap]?.[7] === 'v') continue; const m = cao >= 0 ? mc(cao) : ['son', D[thap]?.[6] || N.mau]; if (dp < dq) b.mat([x, y0, dp], [x, y0, dq], [x, y1, dq], [x, y1, dp], m); else b.mat([x, y0, dp], [x, y0, dq], [x, y1, dq], [x, y1, dp], m, null, .9);
  }
  for (let j = tret ? 0 : 1; j <= nz; j++) for (let i = 0; i < nx;) {   // mặt trên, mặt dưới
    const lay = x => [j ? O[j - 1][x] : -9, j < nz ? O[j][x] : tren ? tim(gx(x), zB + .02) : -9], [p, q] = lay(i); let e = i + 1; while (e < nx && lay(e)[0] === p && lay(e)[1] === q) e++; const a = X[i], c = X[e], y = Z[j], dp = sau(p), dq = sau(q), i0 = i; i = e; if (Math.abs(dp - dq) < .004) continue;
    if (!j) { if (dq < 0) b.mat([a, y, 0], [c, y, 0], [c, y, dq], [a, y, dq], ['gach_men', '#b0a898'], null, .85); else b.hop(a, c, -.1, y, 0, dq, mc(q), 'bt'); continue; }
    if (dp > dq) { b.mat([a, y, dp], [c, y, dp], [c, y, dq], [a, y, dq], p >= 0 ? mc(p) : ['son', D[q]?.[6] || N.mau]); continue; } if (D[p]?.[7] === 'v') continue;
    b.mat([a, y, dp], [c, y, dp], [c, y, dq], [a, y, dq], q >= 0 ? mc(q) : ['son', D[p]?.[6] || N.mau], null, .75); let f = j - 1; while (f > 0 && O[f - 1][i0] === p) f--; if (dq - dp > .03) toiDan(a, c, y, Z[f], dp, .1 + (dq - dp) * .9);
  }
  for (const i of R) if (D[i][7] === 'v') {   // đầu vòm : hai góc tường còn lại và lòng vòm
    const q = D[i], [x0, x1] = [q[0] * w, q[1] * w], [y0, y1] = [q[2] + zn, q[3] + zn], o = q[4], e = q[8] || 0, n = 8, P = Array.from({ length: n + 1 }, (_, k) => [x0 + (x1 - x0) * (1 - Math.cos(k / n * Math.PI)) / 2, y0 + (y1 - y0) * Math.sin(k / n * Math.PI)]);
    for (let k = 0; k < n; k++) { const [a, c] = P[k], [d, f] = P[k + 1], G = [[a, c, e], [d, f, e], [d, y1, e], [a, y1, e]]; b.mat(...G, ['son', q[6]]); b.manh(G.map(([s, z, u]) => [s, z, u + .012]), ten, G.map(([s, z]) => uv(s, z)), G.map(g => che((x0 + x1) / 2, y1 - .01) ? tb(g[1]) : 1)); b.mat([a, c, o], [d, f, o], [d, f, e], [a, c, e], ['son', q[6]], null, .8); }
  }
  const nem = (N.bia || []).filter(B => B.o + B.d > .1).map(B => [B.s[0] * w / (N.bw || w), B.s[1] * w / (N.bw || w), B.z[0] + zn, B.o + B.d]);   // vật đổ bóng xuống tường : biển hiệu, ô văng
  for (const q of D) if (NOI_ROI.test(q[7] || '') && q[2] + zn < zB - .01 && q[3] + zn > zA + .01) {
    const [x0, x1] = [q[0] * w, q[1] * w], y0 = Math.max(zA, q[2] + zn), y1 = Math.min(zB, q[3] + zn), d = q[4], e = q[8] || 0, m = ['son', q[5]], cat = q[2] + zn > zA - .01, dinh = q[3] + zn < zB + .01;
    if (q[7] === 'd') { const G = [[x0, y0, d], [x1, y0, d], [x1, y1, e + .02], [x0, y1, e + .02]]; b.manh(G, ten, G.map(([s, z]) => uv(s, z)), [1.05, 1.05, 1.05, 1.05]); b.mat([x0, y0 - .03, e], [x1, y0 - .03, e], [x1, y0 - .03, d], [x0, y0 - .03, d], m, null, .6); b.mat([x0, y0 - .03, d], [x1, y0 - .03, d], [x1, y0, d], [x0, y0, d], m); for (const [x, u] of [[x0, 0], [x1, 1]]) { const T = [[x, y0 - .03, e], [x, y0 - .03, d], [x, y1, e + .02], [x, y1, e]]; b.mat(...(u ? [T[1], T[0], T[3], T[2]] : T), m); } nem.push([x0, x1, y0 - .03, d]); continue; }
    const n = q[7] === 'g' ? 3 : x1 - x0 > 1 ? 10 : 6, P = q[7] === 'g' ? [[0, 0], [.17, 1], [.83, 1], [1, 0]] : Array.from({ length: n + 1 }, (_, k) => [(1 - Math.cos(k / n * Math.PI)) / 2, Math.sin(k / n * Math.PI)]), T = P.map(([s, o]) => [x0 + (x1 - x0) * s, e + (d - e) * o]);
    for (let k = 0; k < n; k++) { const [a, o] = T[k], [c, u] = T[k + 1], G = z => [[a, y0, o + z], [c, y0, u + z], [c, y1, u + z], [a, y1, o + z]]; b.mat(...G(0), m); b.manh(G(.012), ten, [uv(a, y0), uv(c, y0), uv(c, y1), uv(a, y1)]); if (dinh) b.mat([a, y1, o], [c, y1, u], [c, y1, e], [a, y1, e], m); if (cat) b.mat([a, y0, e], [c, y0, e], [c, y0, u], [a, y0, o], m, null, .7); }
    if (cat) nem.push([x0, x1, y0, d]);
  }
  for (const [s0, s1, y, d] of nem) if (y > zA + .03 && y <= zB) { const j = Z.findIndex((v, k) => k < nz && Z[k + 1] >= y - .02 && v < y - .02); if (j >= 0) for (let i = 0; i < nx;) { const q = O[j][i]; let e = i + 1; while (e < nx && O[j][e] === q) e++; const a = Math.max(s0, X[i]), c = Math.min(s1, X[e]), i0 = i; i = e; if (c - a < .02 || d - sau(q) < .06) continue; let f = j; while (f > 0 && O[f - 1][i0] === q) f--; toiDan(a, c, y, Z[f], sau(q), .15 + (d - sau(q)) * .8); } }
}

// ---- một tầng trên
function tang(b, N, F, w, z, H, i, tren) {
  const nen = anhTuong(F.tuong, F.tuongm || F.mau || (F.k === 'bc' && N.trong) || N.mau), ma = N.mau, M = ['tuong', F.mau || ma], C = F.cua || {}, v2 = Array.isArray(F.vien) ? F.vien : ['son', F.vien || ma], vS = v2[0] === 'son' ? ['vien', v2[1]] : v2;
  const raT = tren ? (tren.k === 'tuong' ? 0 : tren.ra || 0) : N.mai?.ra || 0, zt = z + H, che = Math.max(raT, F.k === 'bc' ? .5 : 0), hd = F.vd ?? .28;
  b.toi = che > .3 ? (s, y, o) => o < .3 ? .62 + .38 * kep((zt - .3 - y) / 2.4, 0, 1) : 1 : null;
  if (F.k === 'kinh') {   // tầng bịt kính, nhô ra khỏi mặt tiền
    const P = vien(F.h || 'thang', .02, w - .02, Math.max(.08, F.ra ?? .5)), hop = v2, zc = z + .12, hz = z - hd + .12; const P0 = P; vongVien(b, P0, () => 0, P => { nap(b, P, hz, hop, false); dai(b, P, hz, zc, hop); }); const bt = F.h === 'phang' || F.mang ? 0 : .75; b.toi = null;
    vongVien(b, P0, () => 0, P => { if (bt) dai(b, P, zc, zc + bt, ['son', F.khungm || v2[1]]); if (!F.quay) dai(b, P, zc + bt, zt - .12, ['kinh_o', F.m || '#e6e8e8', F.kinhm || '#4a5a64']); dai(b, P, zt - .12, zt, ['son', F.khungm || F.m || ma]); nap(b, P, zt, ['be_tong', '#b8b4aa'], true); });
    if (F.quay) { const h0 = zc + bt, h1 = zt - .12; dai(b, P, h0, h1, [F.quay, F.m]); const o = taiS(P, w / 2) + .015, a = w * .32, e = w * .68, y = h0 + (h1 - h0) * .3, y1 = h0 + (h1 - h0) * .8; b.hop(a - .05, e + .05, y - .05, y1 + .05, o - .02, o + .015, ['son', '#c9ccca'], 'b'); b.tam(a, e, y, y1, o + .02, ['cua_kinh', '#c9ccca', F.kinhm || '#4a5a64'], [[0, 0], [.5, 0], [.5, 1], [0, 1]]); b.mat([a - .1, y1 + .1, o + .4], [e + .1, y1 + .1, o + .4], [e + .1, y1 + .28, o], [a - .1, y1 + .28, o], ['ton', '#8a9298']); }
    b.tam(0, w, z, zt, 0, M);
    if (F.rem) dai(b, thut(P, -.015).slice(1, -1), zt - .12 - (F.rem.cao || .45) * 1.4, zt - .14, [F.rem.k === 'vai' ? 'vai' : 'bat', F.rem.m, F.rem.m2]);
    const n = P.length - 2, og = Math.min(...P.slice(1, -1).map(p => p[1])); (F.dh || []).forEach(v => DH(b, viTri(v, w, 1), zc + .1, F.dh.length && (og + .02))); if (F.bien) bienHieu(b, F.bien, .1, w - .1, zc + .1, zc + .1 + Math.min(H - .4, F.bien.cao || .8), F.ra ?? .5, .08);
    return;
  }
  // lô gia : tường và cửa lùi vào F.lui mét, hai bên và trần là tường nhà
  const LG = F.lui || 0, goc0 = b.goc; if (LG) { const x = .001, sm = .82, Mt = nen; b.mat([x, z, 0], [x, z, -LG], [x, zt, -LG], [x, zt, 0], Mt, null, sm); b.mat([w - x, z, -LG], [w - x, z, 0], [w - x, zt, 0], [w - x, zt, -LG], Mt, null, sm); b.mat([0, z + .04, 0], [w, z + .04, 0], [w, z + .04, -LG], [0, z + .04, -LG], ['gach_men', '#b8a894'], null, .9); b.mat([0, zt - .02, -LG], [w, zt - .02, -LG], [w, zt - .02, 0], [0, zt - .02, 0], ['son', '#e4e0d6'], null, .7); if (F.k === 'tuong') lanCan(b, F, [[.02, -.2], [.02, .02], [w - .02, .02], [w - .02, -.2]], z + .04, ma); const p = b.ra(0, 0, -LG); b.goc = p; b.toi = (s, y, o) => o < .3 ? .55 + .4 * kep((zt - .2 - y) / 2.6, 0, 1) : 1; }
  const troLai = () => { b.goc = goc0; };
  const HA = ANH[F.anh]; if (HA && N.noi && (!b.cong || b.cong.thang)) noiTang(b, N, w, z, zt, N.zn, F.anh, tren); else if (HA) { const n = Math.max(1, Math.round(w / H / HA[4] / 1.35)); b.tuong(0, w, z - .02, zt, 0, nen); const k = HA[7] ? 0 : .02; b.hinh(.01, w - .01, z + k, zt - k, .012, F.anh, n); }
  if (HA) (b.cuaTren ||= []).push({ khung: [b.goc, b.rs, b.ro, b.cong], ten: F.anh, noi: N.noi && (!b.cong || b.cong.thang) ? N.noi : null, w, zn: N.zn, z0: z, z1: zt, n: N.noi && (!b.cong || b.cong.thang) ? 1 : Math.max(1, Math.round(w / H / HA[4] / 1.35)) });   // tờ ChatGPT : ảnh các tầng nối liền nhau
  // cửa
  const lo = [], ve = []; let kc = HA ? 'khong' : C.k || 'kinh'; const cs = C.cs || kc === 'cuaso', n = C.n || (cs ? 1 : 2), rong = kep(n * (kc === 'vom' ? 1.35 : kc === 'kinh' ? 1.05 : .82), .7, w - .5), zs = z + (F.k === 'bc' ? .05 : .02), za = cs || (F.k === 'tuong' && kc === 'kinh') ? zs + .85 : zs, zh = zs + 2.35 + (kc === 'vom' ? .35 : 0);
  const MG = Array.isArray(F.mang) ? { m: F.mang[0], r: F.mang[1], v: 'phai' } : F.mang, mg = MG && MG.r < .9 ? MG.r * w : 0, mgT = MG?.v === 'trai';
  const CS = HA ? null : F.cuaso || (n === 1 && kc !== 'khong' && !cs && w >= 2.9 && !F.so_ && !F.lo && !mg && !F.hopm ? { n: 1 } : null), nS = CS ? CS.n ?? 1 : 0;   // cửa đi một cánh thì tự thêm một cửa sổ bên cạnh ; cuaso.n = 0 để bỏ
  let vc = C.v || (nS === 1 ? (CS.v === 'trai' || (!CS.v && b.hat & 1) ? 'phai' : 'trai') : 'giua'), giua = viTri(vc, w, rong + (nS ? .6 : .3)); if (mg) giua = mgT ? Math.max(giua, mg + rong / 2 + .15) : Math.min(giua, w - mg - rong / 2 - .15); if (F.hopm) giua = kep(F.hopm[2] === 'trai' ? w - rong / 2 - .2 : rong / 2 + .2, .4, w - .4);
  const s0 = giua - rong / 2, s1 = giua + rong / 2, mc = C.m || '#5a4a42';
  if (kc !== 'khong') { if (/^vom_/.test(kc)) ve.push(() => cua(b, kc, s0, s1, zs, zh + .25, .035, mc, F.kinhm)); else if (kc === 'vom') ve.push(() => { b.tam(s0 - .1, s1 + .1, zs, zh + .1, .02, ['cua_vom', dam(mc, 1.5)], [[0, 0], [n / 2, 0], [n / 2, 1], [0, 1]], .8); cua(b, 'vom', s0, s1, zs, zh, .035, mc); }); else { lo.push([s0, s1, za, zh]); ve.push(() => cua(b, kc, s0, s1, za, zh, -.18, mc, F.kinhm, C.anh, 1)); }
    if (F.thoang && !/^vom/.test(kc)) { lo.push([s0, s1, zh + .1, zh + .5]); ve.push(() => b.tam(s0, s1, zh + .1, zh + .5, -.18, ['o_kinh', mc, KINH], [[0, 0], [n, 0], [n, 1], [0, 1]])); } }
  const bn = F.r ? w * F.r[0] : .02, be = F.r ? w * F.r[1] : w - .02;
  if (nS && kc !== 'khong') cuaSo(b, CS, [[(mgT ? mg : 0) + .22, s0 - .22], [s1 + .22, w - (mgT ? 0 : mg) - .22]], zs, 2.35, kc, mc, F.kinhm, lo, ve); else if (nS) cuaSo(b, CS, [[(mgT ? mg : 0) + .22, w - (mgT ? 0 : mg) - .22]], zs, 2.35, 'kinh', mc, F.kinhm, lo, ve);
  for (let j = 0; j < (F.so_ || 0); j++) { const x = j ? s1 + .3 : s0 - .3, a = j ? x : x - .7, e = a + .7; if (a > .1 && e < w - .1) { lo.push([a, e, zs + .85, zs + 2.35]); ve.push(() => cua(b, kc === 'vom' ? 'go_kinh' : kc, a, e, zs + .85, zs + 2.35, -.18, mc)); } }
  if (F.lo) { const a = F.lo.v === 'phai' ? w - 1.1 : .3; lo.push([a, a + .8, z + 1.2, z + 2.1]); ve.push(() => b.tam(a, a + .8, z + 1.2, z + 2.1, -.18, ['nan', F.lo.m || '#777'])); }
  if (!HA) b.tuong(0, w, z - .02, zt, 0, F.k === 'bc' || F.tuong || F.tuongm ? nen : M, lo); ve.forEach(f => f()); if (!HA && lo.length && !/chop|^go$|cuon|sat/.test(kc)) (b.cuaTren ||= []).push({ khung: [b.goc, b.rs, b.ro, b.cong], lo: lo.filter(l => l[3] - l[2] > .8) });
  if (F.tt === 'phao' && kc !== 'khong') { const x = .25; b.tam(s0 - x, s1 + x, zs, zh + .75, .025, ['tt_phao', F.ttm || dam(ma, 1.15)]); }
  if (F.den) for (const x of [s1 + .28]) if (x < w - .15) b.hop(x - .07, x + .07, zh - .15, zh + .1, 0, .16, ['son', '#fff6da'], 'b');
  if (F.soc_doc) for (let j = 0; j < F.soc_doc; j++) { const x = s1 + .35 + j * .22; if (x < w - .15) b.hop(x - .05, x + .05, z + .2, zt - .2, 0, .06, ['son', dam(ma, .8)]); }
  if (N.bong) { const B = N.bong, W = Math.min(B.r || .9, w * .4), a = B.v === 'trai' ? .08 : B.v === 'giua' ? (w - W) / 2 : w - W - .08, l = B.l || 'c_bong', h = VAT[l]; b.tam(a, a + W, z + .6, zt - .5, .012, ['son', '#3a3630']); b.tam(a, a + W, z + .6, zt - .5, .05, [l, B.m || ma], [[0, 0], [Math.max(1, Math.round(W / h[0])), 0], [Math.max(1, Math.round(W / h[0])), Math.max(1, Math.round((H - 1.1) / h[1]))], [0, Math.max(1, Math.round((H - 1.1) / h[1]))]]); }
  if (F.od) b.tru(w - .15, .08, z - H, zt, .05, ['son', '#d8d8d2'], 6);
  if (F.mh) { b.mat([s0 - .4, zh + .6, .6], [s1 + .4, zh + .6, .6], [s1 + .4, zh + .9, 0], [s0 - .4, zh + .9, 0], ['ton', '#8a9298']); }
  if (F.hopm) { const [m, r, v, k] = F.hopm, W = w * r, a = v === 'trai' ? .05 : w - W - .05, e = a + W, zz = zt - .5; b.hop(a, e, z + .1, zz, 0, .55, ['son', m]); cua(b, 'kinh', a + .35, e - .35, z + .9, zz - .35, .565, mc); b.hop(a - .06, e + .06, zz, zz + .08, 0, .63, ['son', dam(m, .9)]); if (k === 'chop') b.mat([a, zz + .08, .55], [e, zz + .08, .55], [(a + e) / 2, zz + .55, .55], [(a + e) / 2, zz + .55, .55], ['son', m]); }
  if (F.tru && F.k !== 'bc') for (const s of [.12, w - .12]) b.hop(s - .12, s + .12, z, zt, 0, .1, anhTuong(F.tru === 1 ? null : F.tru, F.trum || ma), 'btd');

  troLai(); if (F.k === 'tuong' && F.lam) { const [a, e] = lamKhuc(F.lam, .03, w - .06); lamChan(b, F.lam, a, e, F.lam.ca ? z : z + .15, F.lam.ca ? zt : zt - .15, (F.lam.s || .15) + .08); }
  if (ANH[F.lca?.a]) {   // mặt trước ban công là một tấm ảnh (mép sàn + lan can) : sàn, hai má bên dựng khối
    const ra = F.ra ?? 1, [sa, sb] = F.lca.s ? F.lca.s.map(v => v * w) : [.02, w - .02], A = ANH[F.lca.a], y0 = zt - H + (F.lca.z ?? -.3), y1 = y0 + (F.lca.cao || (sb - sa) / A[4]), m = F.vien || ['son', dam(ma, 1)], r = ra - .01, z = zt - H + (F.lca.san || 0);   // s : [từ, đến] phần bề rộng có ban công ; san : sàn cao hơn chân tầng (biển lớn dưới ban công, hộp kính kín)
    b.toi = null; const mm = m[0] === 'son' ? sonDuoi(b, m[1]) : m; b.hop(sa, sb, y0 + .02, z + .03, 0, r, mm, 'bfd'); if (F.lca.d) diemSan(b, sa, sb, r, y0 + .03, m[1], F.lca); else matDuoi(b, sa, sb, r, y0 + .02, m[1], F.lca.g); if (F.lca.con) congXon(b, sa, sb, r, y0 + .02, F.lca.con); if (F.lca.den) denGam(b, sa, sb, r, y0 + .02, F.lca.den); b.hinh(sa, sb, y0, y1, ra, F.lca.a);
    for (const [s, e] of [[sa, sa + .08], [sb - .08, sb]]) if (F.lca.song) { for (let o = .12; o < r; o += .13) b.hop(s, s + .03, z, z + .86, o - .012, o + .012, ['son', F.lca.song], 'td'); for (const q of [.05, .8]) b.hop(s, s + .03, z + q, z + q + .03, 0, r, ['son', F.lca.song], 'bf'); } else b.hop(s, e, z, y0 + (y1 - y0) * (F.lca.ma ?? .95), 0, r, mm, 'bd'); b.mat([sa, z + .035, r], [sb, z + .035, r], [sb, z + .035, 0], [sa, z + .035, 0], ['gach_men', '#b8a894'], null, .9);
  }
  if (F.gian) lamNgang(b, .05, w - .05, zt - .18, F.k === 'bc' ? 0 : 0, F.gian.ra || 1, F.gian.m || '#eceeee', F.gian.go ? 'go' : 'son');

  if (mg && F.k === 'tuong') { const a = mgT ? .03 : w - mg - .03; b.hop(a, a + mg, z - .1, zt, 0, .3, ['kinh_o', '#d8dcdc', MG.m]); }
  if (F.k === 'tuong') { if (F.vien) b.hop(0, w, z - hd + .1, z + .1, 0, .12, v2, 'b'); (F.dh || []).forEach(v => DH(b, v === 'giua' ? (kc === 'khong' ? w / 2 : kep(s1 + .55, .5, w - .5)) : viTri(v, w, 1), z + .35, .03));
    if (F.bien) bienHieu(b, F.bien, .1, w - .1, z + .3, z + .3 + Math.min(H - .5, F.bien.cao || .8), 0); if (F.cay) cayBanCong(b, F.cay, [[.2, 0], [.2, .4], [w - .2, .4], [w - .2, 0]], z, z + .7); if (F.rem) remChe(b, F, [[.1, 0], [.1, .3], [w - .1, .3], [w - .1, 0]], w, z, zt); return; }

  // ban công
  const ra = F.ra ?? 1, P = vien(F.h || 'thang', bn, be, ra); b.toi = null; const zc = z + .05;
  const boV = g => mg && mgT === g < 0; vongVien(b, P, boV, P => { dai(b, P, zc - hd, zc, vS); nap(b, P, zc, ['gach_men', '#b8a894'], true); b.toi = (_s, _z, o) => .46 + .32 * kep(o / Math.max(.3, ra), 0, 1); nap(b, P, zc - hd, sonDuoi(b, '#e4e0d6'), false); b.toi = null;
    if (v2[0] !== 'gach') thanh(b, P, zc - .07, zc, .04, .02, ['son', v2[1]]); });
  if (F.trong !== 0 && tren?.k === 'bc' && F.am) { const Q = thut(vien(tren.h || 'thang', bn, be, tren.ra ?? 1), .18), y = zt - (tren.vd ?? .28) + .05; dai(b, Q, y - .16, y, ['son', dam(tren.vien?.[1] || ma, .95)]); nap(b, Q, y - .16, [F.am === 'nan' ? 'lam' : 'son', '#dedad0'], false); }
  let zr; vongVien(b, P, boV, P => { zr = lanCan(b, F, P, zc, ma); }); const nP = P.length - 2, of = Math.max(...P.map(p => p[1])), wb = be - bn;
  if (F.tt && F.tt !== 'phao') { const t = F.tt === 'tron' ? 1 : F.tt === 'hoa' ? 1.1 : .9, lx = 'tt_' + F.tt, x = bn + wb / 2, y = taiS(P, x) + (/be_tong/.test(F.lc) ? .02 : .035), m = F.ttm || dam(F.lm || v2[1], F.lc?.startsWith('be_tong') ? .72 : 1.05); b.tam(x - t * .75, x + t * .75, zc + .14, zr - .1, y, [lx, m]); }
  if (F.bon) { const B = F.bon, W = wb * (B.v === 'giua' ? .45 : .36), a = B.v === 'giua' ? bn + (wb - W) / 2 : B.v === 'phai' ? be - W : bn, e = a + W, o = Math.min(taiS(P, a + .05), taiS(P, e - .05)); b.hop(a, e, zc - .1, zc + .5, o - .05, o + .32, [B.l === 'gach' ? 'gach' : B.l || 'son', B.m || ma], ''); for (let s = a + .25; s < e; s += .45) tan(b, s, zc + .42, o + .14, .3, .5, 'la', LA[Math.round(s * 7) % 4]); }
  const zT = zt - (tren?.k === 'bc' || tren?.k === 'kinh' ? (tren.vd ?? .28) - .05 : 0), oT = Math.max(.35, Math.min(of, raT || of)), khuc = a => [bn + a[0] * wb, bn + a[1] * wb];
  if (F.lam?.k) { const [a, e] = lamKhuc(F.lam, bn, wb), o = Math.min(taiS(P, a + .02), taiS(P, e - .02)) + (F.lam.ca ? .06 : -.02); lamChan(b, F.lam, a, e, F.lam.ca ? zc - hd : zr, F.lam.ca ? zt - hd + .05 : zT, o); }
  else if (F.lam) { const [a, e] = khuc(F.lam.v === 'phai' ? [.68, 1] : [0, .32]); const o = Math.min(taiS(P, a + .02), oT) - .06, sl = Math.round((zT - zr) / .5); b.tam(a, e, zr, zT, o, ['lam', F.lam.m || '#eee'], [[0, 0], [Math.round((e - a) / .7) || 1, 0], [Math.round((e - a) / .7) || 1, sl], [0, sl]]); }
  if (F.cot) { const m = anhTuong(F.cot, ma); for (const [s, o] of [[P[1][0] + .17, P[1][1]], [P[nP][0] - .17, P[nP][1]]]) { const q = Math.min(o, oT) - .16; if (m[0] === 'cot_tron') { b.tru(s, q, zc, zT, .13, ['son', m[1]]); b.hop(s - .19, s + .19, zc, zc + .14, q - .19, q + .19, ['son', m[1]], 'd'); b.hop(s - .19, s + .19, zT - .16, zT, q - .19, q + .19, ['son', m[1]], 't'); } else { b.hop(s - .16, s + .16, zc, zT, q - .16, q + .16, m, 'td'); } } }
  if (F.vom) { const a = P[1][0] + .1, e = P[nP][0] - .1, o = Math.min(P[1][1], oT) - .15, k = Math.max(1, Math.round((e - a) / 2.4)), y = zT - .85; for (const q of [o, o - .16]) b.tam(a, e, y, zT, q, ['vom', F.cot ? anhTuong(F.cot, ma)[1] : ma], [[0, 0], [k, 0], [k, 1], [0, 1]]); }
  if (mg) { const a = mgT ? .03 : w - mg - .03, e = a + mg, o = Math.max(P[nP][1], .3) + .08; b.hop(a, e, z - .1, zt, 0, o, ['kinh_o', '#d8dcdc', MG.m]); }
  if (F.luoi || F.chuong) { const a = P[1][0] + .02, e = P[nP][0] - .02, o = Math.min(P[1][1], P[nP][1]) - .03; b.tam(a, e, zr, zT, o, ['luoi', F.chuong ? '#8a8a86' : '#9a9a96']); b.mat([a, zr, 0], [a, zr, o], [a, zT, o], [a, zT, 0], ['luoi', '#8a8a86']); b.mat([e, zr, o], [e, zr, 0], [e, zT, 0], [e, zT, o], ['luoi', '#8a8a86']); }
  if (F.rem) remChe(b, F, P, w, zr, zT, oT);
  if (F.bien) { const c = F.bien.cao || .85, o = taiS(P, w / 2); bienHieu(b, F.bien, bn + .08, be - .08, zc + .02, zc + .02 + Math.min(c, H - .3), o, .1); }
  if (F.phu) { const B = F.phu, r = B.r || .6, W = wb - .1, a = bn + .05 + (B.v === 'phai' ? W * (1 - r) : B.v === 'giua' ? W * (1 - r) / 2 : 0), n = 6, x = i => a + W * r * i / n, y = i => zc - .12 - .16 * Math.sin(i * 2.1 + w * 7), q = i => taiS(P, x(i)); for (let i = 0; i < n; i++) { const g = i & 1 ? .8 : 1; b.mat([x(i), y(i), q(i) + (i & 1 ? .1 : .2)], [x(i + 1), y(i + 1), q(i + 1) + (i & 1 ? .2 : .1)], [x(i + 1), zr + .03, q(i + 1) + .06], [x(i), zr + .03, q(i) + .06], ['bat', B.m || '#2a68c0'], null, g); b.mat([x(i), zr + .03, q(i) + .06], [x(i + 1), zr + .03, q(i + 1) + .06], [x(i + 1), zr + .04, q(i + 1) - .25], [x(i), zr + .04, q(i) - .25], ['bat', B.m || '#2a68c0'], null, g); } }
  if (F.phoi) b.tam(bn + .2, Math.min(be - .2, bn + 2.8), zT - 1.05, zT - .4, of * .5, ['c_phoi']);
  if (F.long) b.tam(bn + .1, be - .1, zT - .75, zT - .02, Math.min(oT, of) - .04, ['c_den'], [[0, 0], [Math.max(1, Math.round(wb / 2.2)), 0], [Math.max(1, Math.round(wb / 2.2)), 1], [0, 1]]);
  if (F.co) { const s = P[1][0] + .1, o = P[1][1] + .06; b.mat([s, zr - .15, o], [s + .7, zr - .15, o + .55], [s + .7, zr + .85, o + .55], [s, zr + .85, o], ['c_co']); }
  (F.dh || []).forEach(v => v === 'giua' ? DH(b, kep(s1 + .55, .5, w - .5), zh - .1, .03) : DH(b, viTri(v, w, 1), zh - .1 - (F.den ? .4 : 0), .03));
  if (F.cay) cayBanCong(b, F.cay, P, zc, zr);
}
function remChe(b, F, P, w, z0, z1, oT = 9) {
  const R = F.rem, k = R.k, r = R.r || [0, 1], a = P[1][0], W = P[P.length - 2][0] - a, s0 = a + W * r[0] + .03, s1 = a + W * r[1] - .03, cao = R.cao || { vai: .85, soc: .42, bat: .35, tre: .6, luoi: .9 }[k] || .5, o = Math.min(Math.min(P[1][1], P[P.length - 2][1]), oT) - (R.ngoai ? -.04 : .08), y = z1 - (z1 - z0) * cao, l = k === 'luoi' ? 'luoi_che' : k;
  const xien = k === 'soc' || k === 'bat' ? .22 : 0, bh = R.hinh || (k === 'soc' || k === 'bat' ? b.l('@' + k, R.m) : 0); if (VAT[bh]) { b.mat([s0, y, o + xien], [s1, y, o + xien], [s1, z1, o], [s0, z1, o], [bh, R.m || '#ddd'], khit(bh, s1 - s0)); return; } b.mat([s0, y, o + xien], [s1, y, o + xien], [s1, z1, o], [s0, z1, o], [l, R.m || '#ddd', R.m2]); if (xien) b.tam(s0, s1, y - .16, y, o + xien, [l, R.m || '#ddd', R.m2]);
}

// ---- hàng bày trước nhà : vải, quần áo treo và trải ; bàn ghế nhựa ; sạp rau quả
const VAI = ['#b3364a', '#2f5a8c', '#d9a23c', '#4f8a58', '#7a3f78', '#e0d2bc', '#1f2f4a', '#d8748a', '#5fa0a8'], QUA = ['#d8922c', '#5f9a3a', '#c8402c', '#e0c23a', '#7fae4a'];
function bayHang(b, k, w, lui) {
  const o = lui + .75, h = i => Math.floor((Math.sin((b.hat + 1) * 7.31 + i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 97);
  if (k === 'vai') {
    for (const [a, e] of [[.12, w * .3], [w * .7, w - .12]]) { for (const s of [a, e]) b.hop(s - .02, s + .02, 0, 1.72, o - .02, o + .02, ['son', '#8c9094'], 'td'); b.hop(a, e, 1.68, 1.72, o - .02, o + .02, ['son', '#a8acb0'], ''); const n = Math.max(3, Math.round((e - a) / .17)); for (let i = 0; i < n; i++) { const s = a + (e - a) * (i + .05) / n, t = a + (e - a) * (i + .95) / n, c = VAI[h(i + a * 9) % 9], y = .35 + h(i + 40) / 260; b.tam(s, t, y, 1.69, o + .03 * (i & 1), ['vai', c]); b.mat([t, y, o - .01], [s, y, o - .01], [s, 1.69, o - .01], [t, 1.69, o - .01], ['vai', c], null, .7); } }
    b.mat([w * .12, .02, lui + 2.1], [w * .88, .02, lui + 2.1], [w * .88, .02, lui + .95], [w * .12, .02, lui + .95], ['bat', '#c8622c']);
    for (let i = 0; i < 10; i++) { const s = w * .15 + (w * .7 - .4) * (i % 5) / 4.2, q = lui + (i < 5 ? 1.05 : 1.55); b.hop(s, s + .42, .02, .08 + h(i) / 420, q, q + .4, ['vai', VAI[h(i + 7) % 9]], 'd'); }
  } else if (k === 'ban') {
    for (const [i, s] of (w > 5 ? [.22, .5, .78] : [.27, .73]).entries()) { const x = w * s, q = lui + 1.15, c = ['#2f8a52', '#c23a30', '#2f62a8'][h(i) % 3]; b.hop(x - .42, x + .42, .47, .51, q - .3, q + .3, ['son', '#d8d6cf'], ''); for (const [a, d] of [[-.36, -.24], [.36, -.24], [-.36, .24], [.36, .24]]) b.hop(x + a - .015, x + a + .015, 0, .47, q + d - .015, q + d + .015, ['son', '#9a9d9f'], 'td');
      for (const [a, d] of [[-.22, .55], [.22, .55], [-.22, -.55], [.22, -.55]]) { const u = x + a, v = q + d; b.mat([u - .16, 0, v + .16], [u + .16, 0, v + .16], [u + .12, .4, v + .12], [u - .12, .4, v + .12], ['son', c]); b.mat([u + .16, 0, v - .16], [u - .16, 0, v - .16], [u - .12, .4, v - .12], [u + .12, .4, v - .12], ['son', c]); b.mat([u + .16, 0, v + .16], [u + .16, 0, v - .16], [u + .12, .4, v - .12], [u + .12, .4, v + .12], ['son', c]); b.mat([u - .16, 0, v - .16], [u - .16, 0, v + .16], [u - .12, .4, v + .12], [u - .12, .4, v - .12], ['son', c]); b.mat([u - .12, .4, v + .12], [u + .12, .4, v + .12], [u + .12, .4, v - .12], [u - .12, .4, v - .12], ['son', c]); } }
  } else {
    for (let j = 0; j < 2; j++) for (let i = 0; i < Math.floor(w * .8 / .55); i++) { const x = w * .1 + .28 + i * .55, q = lui + 1 + j * .55, y = j ? .22 : .42; b.tru(x, q, 0, y, .23, ['tre', '#b08a58'], 7); b.hop(x - .16, x + .16, y - .04, y + .07, q - .16, q + .16, ['la_hoa', dam(QUA[h(i + j * 9) % 5], .8), QUA[h(i + j * 9) % 5]], 'd'); b.mat([x - .2, y, q + .2], [x + .2, y, q + .2], [x + .2, y, q - .2], [x - .2, y, q - .2], ['son', QUA[h(i + j * 9) % 5]]); }
  }
}

// ---- biển hiệu, mái bạt dựng khối, mặt ngoài là ảnh thật. B = {a ảnh, s [từ, đến] m, z [dưới, trên] m, o cách tường, d dày, m màu cạnh}
// M = {a ảnh mặt mái, r ảnh diềm, s, z mép trên, sut phần dốc, h cao diềm, ra, m màu cạnh} ; s đo trên bề rộng N.bw của ảnh, tự co theo nhà
function bienAnh(b, B, zn) { if (!ANH[B.a]) return; const [s0, s1] = B.s, z0 = zn + B.z[0], z1 = zn + B.z[1], o = B.o || 0, d = B.d || .15; if (B.m) b.hop(s0, s1, z0, z1, o, o + d, ['son', B.m]); const i0 = b.anh.length; b.hinh(s0, s1, z0, z1, o + d + .012, B.a); if (s1 - s0 > .5) { const den = denBien(b, s0, s1, z1, o + d); for (let i = i0; i < b.anh.length; i++) b.anh[i].den = den; } }
// ban công bụng cong : hai đầu đua ra ra mét, giữa phình thêm bung ; a = ảnh mép sàn, d dày sàn, cao lan can, n con tiện tròn, m màu con tiện, mt màu tay vịn, g ảnh gầm
function bcBung(b, q, k, zn) {
  const [s0, s1] = q.s.map(v => v * k), z = zn + q.z, N = 14, at = (u, e = 0) => [s0 + (s1 - s0) * u, q.ra + q.bung * Math.sin(Math.PI * u) ** .8 + e], P = Array.from({ length: N + 1 }, (_, i) => at(i / N)), m = ['son', q.m], mt = ['son', q.mt];
  const dai = (z0, z1, e, mm) => { for (let i = 0; i < N; i++) { const [A, B] = [P[i], P[i + 1]], F = (p, y, x) => [p[0], y, p[1] + x]; b.mat(F(A, z0, e), F(B, z0, e), F(B, z1, e), F(A, z1, e), mm); b.mat(F(A, z1, e), F(B, z1, e), F(B, z1, -.1 - e), F(A, z1, -.1 - e), mm); b.mat(F(B, z0, -.1 - e), F(A, z0, -.1 - e), F(A, z1, -.1 - e), F(B, z1, -.1 - e), mm); b.mat(F(A, z0, -.1 - e), F(B, z0, -.1 - e), F(B, z0, e), F(A, z0, e), mm, null, .75); } };
  const L = P.map((p, i) => i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0).map((_, i, D) => D.slice(0, i + 1).reduce((a, v) => a + v, 0)), T = L[N];
  for (let i = 0; i < N; i++) { const [A, B] = [P[i], P[i + 1]];
    b.mat([A[0], z, A[1]], [B[0], z, B[1]], [B[0], z, 0], [A[0], z, 0], ['gach_men', '#b8a894']); b.mat([A[0], z - q.d, 0], [B[0], z - q.d, 0], [B[0], z - q.d, B[1]], [A[0], z - q.d, A[1]], ['son', q.mg || '#cfc8b8'], null, .85);
    if (ANH[q.a]) { const nx = A[1] - B[1], no = B[0] - A[0], l = Math.hypot(nx, no), S = b.sang((b.rs[0] * nx + b.ro[0] * no) / l, 0, (b.rs[2] * nx + b.ro[2] * no) / l); b.anh.push({ ten: q.a, lat: 0, u: [L[i] / T, L[i + 1] / T], q: [[A[0], z - q.d, A[1]], [B[0], z - q.d, B[1]], [B[0], z, B[1]], [A[0], z, A[1]]].map(v => b.ra(...v)), S: [S, S, S, S] }); } }
  dai(z, z + .06, .01, mt); dai(z + q.cao - .1, z + q.cao, .025, mt);
  const H = q.cao - .16, HD = [[0, .05], [.1, .036], [.32, .06], [.8, .03], [1, .05]], C6 = 6;   // dáng con tiện : [cao, bán kính], 48 tam giác ; hình phẳng nằm gọn bên trong, luôn vẽ, 8 tam giác
  for (let i = 0; i < q.n; i++) { const [x, o] = at((i + .5) / q.n, -.05); const t = at((i + .5) / q.n + .01), u = at((i + .5) / q.n - .01), l = Math.hypot(t[0] - u[0], t[1] - u[1]), [tx, to] = [(t[0] - u[0]) / l, (t[1] - u[1]) / l], p = ([h, r], k) => [x + tx * r * .8 * k, z + .06 + h * H, o + to * r * .8 * k];
    for (let j = 0; j + 1 < HD.length; j++) { b.mat(p(HD[j], -1), p(HD[j], 1), p(HD[j + 1], 1), p(HD[j + 1], -1), m); b.nho(() => { for (let g = 0; g < C6; g++) { const f = (e, [h, r]) => [x + Math.sin(e / C6 * 6.2832) * r, z + .06 + h * H, o + Math.cos(e / C6 * 6.2832) * r]; b.mat(f(g, HD[j]), f(g + 1, HD[j]), f(g + 1, HD[j + 1]), f(g, HD[j + 1]), m); } }); } }
}
function maiAnh(b, M, zn) {
  if (!ANH[M.a]) return; const [s0, s1] = M.s, z1 = zn + M.z, z0 = z1 - M.sut, o1 = M.ra, day = M.h || .08, m = ['son', M.m || '#8a8a86'];
  b.hinh4([[s0, z0, o1], [s1, z0, o1], [s1, z1, .02], [s0, z1, .02]], M.a); b.mat([s0, z1 - .03, .02], [s1, z1 - .03, .02], [s1, z0 - .03, o1], [s0, z0 - .03, o1], m, null, .6);
  if (M.r) { b.hinh4([[s0, z0 - day, o1 + .01], [s1, z0 - day, o1 + .01], [s1, z0, o1 + .01], [s0, z0, o1 + .01]], M.r); b.mat([s1, z0 - day, o1 - .01], [s0, z0 - day, o1 - .01], [s0, z0, o1 - .01], [s1, z0, o1 - .01], m, null, .7); } else b.hop(s0, s1, z0 - .07, z0 + .01, o1 - .06, o1 + .01, m, '');
  for (const s of [s0 + .06, s1 - .06]) b.mat([s - .015, z0 - .5, .02], [s + .015, z0 - .5, .02], [s + .015, z0 - .03, o1 - .04], [s - .015, z0 - .03, o1 - .04], ['son', '#77777a']);
}

// ---- tầng trệt
const HANG = [['#e6dcc8', '#b0503c'], ['#d8e0e4', '#4a7aa8'], ['#ecd9a0', '#4f8a58'], ['#e4c4c8', '#5a4a78']];
function trem(b, N, w, H, zn, tren) {
  const G = N.t1 || {}, C = G.cua || {}, op = G.op ? anhTuong(G.op[0] === 'son' ? ['tuong', G.op[1]] : G.op, N.mau) : ['tuong', N.mau], ra = tren && tren.k !== 'tuong' ? tren.ra || 0 : 0, lui = -(G.lui || 0), day = H - (tren?.vd && tren.k !== 'tuong' ? tren.vd - .05 : 0), B = G.bien || G.cho, cb = B ? kep(B.cao || .7, .3, 1.6) : 0;
  b.toi = (s, y, o) => o < .4 ? .6 + .4 * kep((H - .4 - y) / 2.6, 0, 1) : 1;
  const zb = Math.min(H - .12, day - .02) - (G.ha || 0) - cb, tran = B ? zb - .06 : Math.min(H - .35, day - .15), k = C.k || 'cuon', T = G.thoang, ht = T ? kep(tran - zn - 2.45, .3, .65) : 0, zc = Math.min(tran - (T ? ht + .1 : 0), zn + (k === 'cuon' || k === 'keo' ? 3.1 : 2.75));
  const treoMai = () => { const M = G.mai, z = (M.z ? zn + M.z : G.cao0 ? day - .02 : B ? zb : Math.min(tran + .25, day - .02)) - (/^(bat|ton)$/.test(M.k) ? .02 : 0) + (/chop|mu/.test(M.k) ? .1 : 0), o = lui + (B ? .02 : 0); if (B && /chop|mu_/.test(M.k)) maiChe(b, { ...M, duoi: 1 }, w, zb - .25, lui, ra); else { maiChe(b, M, w, z, o, ra); maiVong(b, M, w, z, o); } };
  const veBien = () => { const r = G.bien.r || [0, 1]; bienHieu(b, G.bien, w * r[0] + .04, w * r[1] - .04, zb, zb + cb, Math.max(0, ra > .9 && B?.l !== 'alu' ? .05 : .02) + lui, .18); };
  const bayDo = () => { if (G.phan || b.khongDo && !N.dat) return; if (N.dat) { xepRieng(b, N.dat); return; } const d = G.do || doNgau(b.hat, B?.chu); if (!d.includes('khong') && !(G.lui > 1)) xepDo(b, d, w, lui, G.hang || G.cay?.length > 1, N.he); };
  if (G.chung) { b.toi = null; if (G.bien) veBien(); if (G.mai) treoMai(); if (!b.khongDo && /vai|ban|rau/.test(G.hang)) bayHang(b, G.hang, w, lui); if (G.lui && G.cong) congRao(b, G.cong, w, G.lui, N.mau); if (G.cay) cayDat(b, G.cay, w, zn); bayDo(); return; }   // phần chung của mặt tiền chia nhiều gian
  if (ANH[G.anh] && N.noi && (!b.cong || b.cong.thang)) noiTang(b, N, w, zn, H, zn, G.anh, tren); else if (ANH[G.anh]) { const zt = B ? zb - .04 : Math.min(H - .1, day - .06); b.tuong(0, w, -.1, H, lui, op); b.hinh(.03, w - .03, zn, zt, lui + .012, G.anh); }
  if (ANH[G.anh]) (b.cuaTret ||= []).push([.03, w - .03, zn, B ? zb - .04 : Math.min(H - .1, day - .06), lui + .012, G, [b.goc, b.rs, b.ro, b.cong], G.anh]);   // khung cửa cho đèn buổi tối (den_nha.js)
  const lo = [], ve = [], tr = G.tru ? .3 : .16, trong = w - 2 * tr; let W = trong * (C.r || (k === 'go' && !C.n ? .6 : 1)); if (C.n && C.r === undefined && k !== 'sat') W = Math.min(trong, C.n * .95);
  let g = C.v === 'trai' ? tr + W / 2 : C.v === 'phai' ? w - tr - W / 2 : w / 2; const Q = G.cuaphu; if ((Q || G.so_) && !C.v) g = Q?.v === 'trai' || G.so_ ? w - tr - W / 2 : tr + W / 2; const s0 = g - W / 2, s1 = g + W / 2, m = C.m || '#7a7672', o = lui - .22; if (!ANH[G.anh]) (b.cuaTret ||= []).push([s0, s1, zn + .05, zc, o, G, [b.goc, b.rs, b.ro, b.cong]]);
  if (!ANH[G.anh]) { if (k !== 'tuong') {
    if (!/^vom_/.test(k)) lo.push([s0, s1, zn, zc]); const mo = k === 'mo' ? 1 : C.mo || 0, trongNha = C.trong || (k === 'mo' ? 'mo' : 'mo');
    ve.push(() => {
      if (mo) { const e = k === 'cuon' ? 0 : W * mo; const [a, c, y0, y1] = k === 'cuon' ? [s0, s1, zn, zn + (zc - zn) * mo] : [s1 - e, s1, zn, zc];
        if (trongNha === 'mo') { const d = o - 2.2, tm = ['son', '#8f8a80'], cu = b.toi; b.toi = (s, y, q) => .3 + .4 * kep((q - d) / 2.2, 0, 1); { const A = C.anh === 'khong' ? null : ANH[C.anh] ? [C.anh, 1] : chonAnh('mo', c - a, y1 - y0, '#888888', 0, b.hat); if (A) b.hinh(a, c, y0, y1, d, ...A); else b.tam(a, c, y0, y1, d, ['ke_hang', ...HANG[Math.round(w * 97) % HANG.length]]); } b.mat([a, y0, o], [a, y0, d], [a, y1, d], [a, y1, o], tm); b.mat([c, y0, d], [c, y0, o], [c, y1, o], [c, y1, d], tm); b.mat([a, y0, o], [c, y0, o], [c, y0, d], [a, y0, d], ['gach_men', '#b0a898']); b.mat([a, y1, d], [c, y1, d], [c, y1, o], [a, y1, o], tm); b.toi = cu; }
        else cua(b, trongNha === 'go' ? 'go' : 'kinh', a, c, y0, y1, o - .25, trongNha === 'go' ? '#6b3a24' : '#b8bcbe', '#4a565c');
        if (k === 'cuon') { if (mo < 1) b.tam(a, c, y1, zc, o, ['cuon', m]); } else if (mo < 1) cua(b, k, s0, a, zn, zc, o, m, null, C.anh); }
      else if (k === 'cong_chua' || k === 'vom3') { const n = 3; for (let i = 0; i < n; i++) { const a = s0 + W * i / n + .15, e = s0 + W * (i + 1) / n - .15; b.tam(a - .15, e + .15, zn, zc, o + .1, ['vom', op[1]], [[0, 0], [1, 0], [1, 1], [0, 1]]); cua(b, 'go', a, e, zn, zc, o, m); } }
      else cua(b, k, s0, s1, zn, zc, /^vom_/.test(k) ? lui + .03 : o, m, null, C.anh);
      if (k === 'cuon') b.hop(s0, s1, zc - .02, zc + .001, o, o + .12, ['son', dam(m, .7)], '');
      if (k === 'keo') b.hop(s0, s1, zn, zn + .05, o, o + .1, ['son', dam(m, .6)], 'b');
    });
    if (T) { const a = s0, e = s1, y0 = zc + .1, y1 = zc + .1 + ht, no = T.o || 1, tm = T.m || m; lo.push([a, e, y0, y1]); const lt = { vom: 'cua_vom', hoa_sat: 'hoa_sat', nan: 'nan', c_o: 'c_o', c_bong: 'c_bong' }[T.k] || 'o_kinh'; ve.push(() => { for (let i = 0; i < no; i++) { const x = a + (e - a) * i / no, y = a + (e - a) * (i + 1) / no; b.tam(x, y, y0, y1, o + .04, lt === 'cua_vom' ? ['cua_vom', tm, KINH] : [lt, tm, KINH], lt === 'cua_vom' ? [[0, .72], [.5, .72], [.5, 1], [0, 1]] : lt[1] === '_' && lt[0] === 'c' ? [[0, 0], [Math.max(1, Math.round((y - x) / (lt === 'c_o' ? .8 : ht))), 0], [Math.max(1, Math.round((y - x) / (lt === 'c_o' ? .8 : ht))), 1], [0, 1]] : null); } if (lt === 'cua_vom') b.tam(a, e, y0, y1, o, op); }); }
  }
  if (Q || G.so_) { const kq = Q?.k || (C.k === 'cuon' || C.k === 'keo' ? 'kinh' : k), mq = Q?.m || '#5a4a42', trai = Q ? Q.v === 'trai' : !C.v || C.v === 'phai', ho = trai ? [tr, s0 - .25] : [s1 + .25, w - tr], r = Math.min(ho[1] - ho[0], kq === 'vom' ? 1.5 : 1.3), x = (ho[0] + ho[1]) / 2; if (r > .45) { const a = x - r / 2, e = x + r / 2, y = zn + (Q && !Q.cs ? 0 : .85), y1 = zn + 2.4; if (kq === 'vom') ve.push(() => cua(b, 'vom', a, e, y, y1, lui + .02, mq)); else { lo.push([a, e, y, y1]); ve.push(() => cua(b, kq, a, e, y, y1, o, mq)); } } }
  b.tuong(0, w, -.1, H, lui, op, lo, .22); ve.forEach(f => f()); }
  if (G.rem) b.tam(s0, s1, zn + 1.4, zc + .1, .3, ['tre', G.rem.m]);
  if (G.cuaxep) for (const [a, e] of [[s0 - .04, s0 + .1], [s1 - .1, s1 + .04]]) b.hop(a, e, zn, zc, o, lui + .28, ['cua_sat', G.cuaxep, dam(G.cuaxep, .4)]);
  b.toi = null;
  // bậc vào nhà
  const nb = Math.round(zn / .16); for (let i = 0; i < nb; i++) { const y = zn - i * .16; b.hop(Math.max(.02, s0 - .1), Math.min(w - .02, s1 + .1), y - .16 - (i === nb - 1 ? .1 : 0), y, lui, lui + .02 + (i + 1) * .27, ['da', '#a8a29a'], 'bd'); }
  if (G.tru) { const t = anhTuong(G.tru, N.mau); for (const s of [.16, w - .16, ...(G.trug ? [w / 2] : [])]) if (t[0] === 'cot_tron') { b.tru(s, lui + .16, 0, tran + (B ? 0 : .3), .15, ['son', t[1]]); b.hop(s - .2, s + .2, 0, .2, lui, lui + .37, ['son', t[1]], 'bd'); } else b.hop(s - .16, s + .16, -.1, B ? zb : H - .02, lui, lui + .12, t, 'bd'); }
  if (G.vienm) { const t = anhTuong(G.vienm, N.mau); b.hop(s0 - .15, s1 + .15, zc, zc + .15, lui, lui + .06, t); for (const s of [s0 - .15, s1]) b.hop(s, s + .15, zn, zc, lui, lui + .06, t); }
  if (G.bien) veBien(); if (G.mai) treoMai();
  (G.doc || []).forEach((D, i) => { const a = D.v === 'trai' ? .03 : w - .5, t = B ? zb - .05 : tran, h = Math.min(2.1, t - zn - .5); b.hop(a, a + .47, t - h, t, lui, lui + .16, ['son', D.nen || '#eee']); b.viet([a, t - h, lui + .172], [a + .47, t - h, lui + .172], [a + .47, t, lui + .172], [a, t, lui + .172], { chu: D.chu, nen: D.nen || '#eee', m: D.m || '#c0282c', font: 'dam', doc: 1, tu: D.tu, den: { k: 2, n: 1 } });  });
  if (G.treo) { const D = G.treo, y = H + .1, s = w - .12, o0 = Math.max(ra, .1) + .05, q = { chu: D.chu, nen: D.nen, m: D.m, font: 'dam', den: { k: 2, n: 1 } }; b.hop(s - .05, s + .05, y, y + .6, o0, o0 + .9, ['son', D.nen], ''); b.viet([s - .056, y, o0], [s - .056, y, o0 + .9], [s - .056, y + .6, o0 + .9], [s - .056, y + .6, o0], q); b.viet([s + .056, y, o0 + .9], [s + .056, y, o0], [s + .056, y + .6, o0], [s + .056, y + .6, o0 + .9], q); }
  (G.dh || []).forEach(v => DH(b, viTri(v, w, .9), Math.min(zc - .1, H - .9), lui + .04));
  if (b.khongDo) ;   // hàng bày trước nhà : he_that.js đặt mô hình có ảnh
  else if (/vai|ban|rau/.test(G.hang)) bayHang(b, G.hang, w, lui);
  else if (G.hang) for (let i = 0; i < 4; i++) { const s = i < 2 ? .15 + i * .5 : w - 1.15 + (i - 2) * .5, h = [.75, .5, .45, .85][i]; b.hop(s, s + .44, 0, h, lui + .05, lui + .5, [i & 1 ? 'go' : 'son', ['#c98f52', '#a8794a', '#5f86a8', '#c4604a'][i]], 'bd'); b.tam(s, s + .44, .05, h, lui + .505, ['ke_hang', '#d8c8a8', '#b0503c'], [[i * .2, 0], [i * .2 + .25, 0], [i * .2 + .25, .25], [i * .2, .25]]); }
  if (G.lui && G.cong) congRao(b, G.cong, w, G.lui, N.mau);
  if (G.dientu) { b.hop(w - .15, w - .01, 1.75, 2.2, lui, lui + .13, ['son', '#b8b4aa'], 'bf'); b.tam(w - .3, w - .02, 1.6, 2.35, lui + .135, ['c_dientu']); }
  if (G.cay) cayDat(b, G.cay, w, zn); bayDo();
}

// ---- sân trước : tường rào và cổng sát mặt đường. g = [kiểu, màu cổng, màu tường] hoặc {k, m, mt, op, rao, cao, r, v, mai, chop}
const CONG_ANH = { ton: 'k_tonxanh', go: 'k_camb' };
export const chuan = N => { if (!N.san) return N; const { lui = 3, ...g } = N.san; return { ...N, t1: { ...N.t1, lui, cong: g.k === 'khong' ? undefined : g } }; };
// cổng chùa là một tấm ảnh cắt theo hình, sau lưng dựng tường, trụ, mái : số đo tính theo điểm ảnh của tấm ảnh (rộng 1670), nửa bên trái, nửa kia đối xứng
const CHUA_KHOI = [[0, 80, 478, .4], [75, 300, 372, .9], [100, 300, 245, .7], [355, 440, 125, .55], [300, 560, 480, .4], [440, 560, 368, .4]], CHUA_GIUA = [[555, 235, .9], [597, 110, .7]], CHUA_MAI = [[40, 345, 366, 300], [70, 330, 240, 185], [527, 1143, 236, 165], [555, 1115, 106, 50]];
function congChua(b, g, w, L) {
  const [, , W, H] = ANH[g.anh], X = x => x / W * w, Z = y => (H - y) / W * w, T = ['tuong', g.mt || '#cf9a45'], g0 = b.toi; b.toi = null; b.hinh(0, w, 0, Z(0), .02, g.anh);
  const khoi = (x0, x1, y, s) => b.hop(X(x0), X(x1), -.1, Z(y), -s, .005, T, 'fd'); for (const [x0, x1, y, s] of CHUA_KHOI) { khoi(x0, x1, y, s); khoi(W - x1, W - x0, y, s); } for (const [x, y, s] of CHUA_GIUA) khoi(x, W - x, y, s);
  for (const [x0, x1, y0, y1] of CHUA_MAI) for (const [a, e] of x0 < 500 ? [[x0, x1], [W - x1, W - x0]] : [[x0, x1]]) { const p = X(a), q = X(e), z0 = Z(y0), z1 = Z(y1), o = -.45; b.mat([p + .1, z0, .015], [q - .1, z0, .015], [q - .3, z1, o], [p + .3, z1, o], ['ngoi', '#9a7258']); b.mat([q - .1, z0, 2 * o - .2], [p + .1, z0, 2 * o - .2], [p + .3, z1, o], [q - .3, z1, o], ['ngoi', '#9a7258']); }
  b.mat([0, .02, 0], [w, .02, 0], [w, .02, -L], [0, .02, -L], ['gach_men', '#b07a62']); b.toi = g0;
}
function congRao(b, g, w, L, ma) {
  if (ANH[g.anh]) return congChua(b, g, w, L);
  if (Array.isArray(g)) g = { k: g[0] === 'sat_hoa' ? 'sat_hoa' : 'sat', m: g[1], mt: g[2] };
  const k = g.k || 'sat_hoa', m = g.m || '#1f4f42', mt = g.mt || ma, T = g.op ? [g.op, mt] : ['tuong', mt], H = g.cao || 2, r = Math.min(g.r || 2.4, w - .75), c = g.v === 'trai' ? .36 + r / 2 : g.v === 'phai' ? w - .36 - r / 2 : w / 2, a = c - r / 2, e = c + r / 2, rao = g.rao || 'sat';
  const boQ = VAT[k]?.[3] === 'cong', thep = boQ ? 'l_songla' : /^l_/.test(k) ? k : k === 'sat' ? 'l_gang' : k === 'luoi' ? 'l_luoi' : 'sat_hoa', tam = (x, y, z0, z1, o, l) => { const n = Math.max(1, Math.round((y - x) / (VAT[l]?.[0] || 1))), q = [[0, 0], [n, 0], [n, 1], [0, 1]], M = [l, VAT[l] && !VAT[l][2] ? null : m]; b.tam(x, y, z0, z1, o, M, q); b.mat([y, z0, o - .03], [x, z0, o - .03], [x, z1, o - .03], [y, z1, o - .03], M, q, .8); };
  for (const [x, y] of [[0, a - .15], [e + .15, w]]) { if (y - x < .1) continue; const h = rao === 'kin' ? H - .1 : .85; b.hop(x, y, -.1, h, -.2, 0, T, 'd'); b.hop(x, y, h, h + .07, -.24, .04, ['son', dam(mt, .92)], 'd'); if (rao === 'tien') lanCan(b, { lc: 'tien', lm: '#efe6cf' }, [[x + .02, -.18], [x + .02, 0], [y - .02, 0], [y - .02, -.18]], h + .05, mt); else if (rao !== 'kin') tam(x, y, h + .05, H, -.1, thep); }
  for (const s of [a - .15, e + .15]) { b.hop(s - .17, s + .17, -.1, H + .15, -.3, .04, T, 'd'); b.hop(s - .22, s + .22, H + .15, H + .25, -.35, .09, ['son', dam(mt, .9)], ''); if (g.chop && !g.mai) { b.hop(s - .1, s + .1, H + .25, H + .33, -.23, -.03, ['son', dam(mt, .9)], 'd'); tan(b, s, H + .3, -.13, .13, .28, 'la', '#d8c8a0'); } }
  const A = CONG_ANH[k]; if (boQ) tam(a, e, .06, H + .05, -.12, k); else if (A) { b.hinh(a, e, .05, H, -.1, A); b.mat([e, .05, -.14], [a, .05, -.14], [a, H, -.14], [e, H, -.14], ['son', '#5a5a58']); } else { tam(a, c, .08, H - .02, -.12, thep); tam(c, e, .08, H - .02, -.12, thep); for (const s of [a + .03, c, e - .03]) b.hop(s - .03, s + .03, .05, H, -.16, -.1, ['son', m], ''); b.hop(a, e, .06, .5, -.15, -.11, ['son', m], ''); }
  if (g.mai) { const x = a - .45, y = e + .45, z = H + .25, q = .75; b.hop(a - .3, e + .3, H, z, -.28, .02, T, ''); b.mat([x, z - .05, q - .13], [y, z - .05, q - .13], [y, z + .5, -.13], [x, z + .5, -.13], ['ngoi', '#a8503a']); b.mat([y, z - .05, -q - .13], [x, z - .05, -q - .13], [x, z + .5, -.13], [y, z + .5, -.13], ['ngoi', '#a8503a']); for (const [s, d] of [[x, 1], [y, -1]]) { const t = [[s, z - .05, d > 0 ? -q - .13 : q - .13], [s, z - .05, d > 0 ? q - .13 : -q - .13], [s, z + .5, -.13], [s, z + .5, -.13]]; b.mat(...t, ['son', mt]); } b.mat([x, z - .06, -q - .13], [y, z - .06, -q - .13], [y, z - .06, q - .13], [x, z - .06, q - .13], ['son', '#cfc6b4'], null, .8); b.hop(x, y, z + .46, z + .56, -.2, -.06, ['son', '#8a4030'], ''); }
  b.mat([0, .02, 0], [w, .02, 0], [w, .02, -L], [0, .02, -L], ['gach_men', '#b0a898']); for (const s of [.06, w - .06]) b.hop(s - .06, s + .06, -.1, H - .1, -L, -.2, ['be_tong', mt], 'd');
}

// ---- mặt tiền thứ hai của nhà góc : dựng trên cạnh hông nhìn ra phố bên. M = {v bên, n số cửa sổ một tầng, k loại, m màu, cua cửa tầng trệt, mai mái che, lc lan can ban công (lm màu, lr sâu, lct từ tầng thứ mấy, 1 = tầng 2), k1 loại cửa riêng của tầng trệt}
function matBen(b, N, M, T, h, zn) {
  const ph = M.v !== 'trai'; let q = null, tot = 0; T.forEach((p, i) => { const t = T[(i + 1) % T.length], ds = t[0] - p[0], d = t[1] - p[1], l = Math.hypot(ds, d), nx = d / l; if ((ph ? nx > .7 : nx < -.7) && l > tot) { tot = l; q = [p, t]; } }); if (!q || tot < 1.5) return null;
  const [p, t] = q; let L = tot; const u = [(t[0] - p[0]) / L, (t[1] - p[1]) / L]; let n = [-u[1], u[0]]; if ((n[0] > 0) !== ph) n = [-n[0], -n[1]]; const x = [n[1], -n[0]], A = x[0] * u[0] + x[1] * u[1] > 0 ? p : t;
  const cu = [b.goc, b.rs, b.ro], X = ([s, o]) => [b.rs[0] * s + b.ro[0] * o, 0, b.rs[2] * s + b.ro[2] * o]; const G0 = b.ra(A[0], 0, A[1]), cg = b.cong; let rs = X(x), ro = X(n);
  if (cg) { const G1 = b.ra(...(A === p ? [t[0], 0, t[1]] : [p[0], 0, p[1]])), l = Math.hypot(G1[0] - G0[0], G1[2] - G0[2]), e = [(G1[0] - G0[0]) / l, 0, (G1[2] - G0[2]) / l], k = -e[2] * ro[0] + e[0] * ro[2] > 0 ? 1 : -1; L = l / b.tl; rs = e; ro = [-e[2] * k, 0, e[0] * k]; b.cong = null; }   // nhà uốn cong : hông là vách thẳng từ góc trước tới góc sau
  b.goc = G0; b.tangZ = [0, h.reduce((x, y) => x + y, zn)]; b.rs = rs; b.ro = ro;
  const V = { g: ph ? 1 : -1, K: (p[1] > t[1] ? p : t)[0], th: Math.acos(kep(n[1], -1, 1)), D: Math.min(M.dai || 8, L - .05), bc: !!M.vong, mai: !!M.vongm && MAI_VONG.test(N.t1?.mai?.k) }; const W = (M.n || Math.max(1, Math.round(L / 3.4))), S = { n: W, k: M.k || 'cuaso', m: M.m, r: M.r, b: M.b, c: M.c, hoa: M.hoa, van: M.van, phao: M.phao }, lop = ['tuong', N.mau]; let z = 0;
  h.forEach((H, i) => { const lo = [], ve = [], z0 = i ? z : 0, z1 = z + H + (i ? 0 : zn), nen = i ? z : zn; let kh = [[.3, L - .3]];
    if (!i && M.cua && M.cua !== 'khong') { const r = M.cua === 'cuon' || M.cua === 'keo' ? Math.min(3, L * .45) : 1, c = ph ? .5 + r / 2 : L - .5 - r / 2; lo.push([c - r / 2, c + r / 2, nen, nen + (r > 1 ? 2.8 : 2.4)]); ve.push(() => cua(b, M.cua, c - r / 2, c + r / 2, nen, nen + (r > 1 ? 2.8 : 2.4), -.18, M.cm || M.m || '#7a5a44')); kh = ph ? [[c + r / 2 + .3, L - .3]] : [[.3, c - r / 2 - .3]]; }
    cuaSo(b, !i && M.k1 ? { ...S, k: M.k1, m: M.cm || M.m } : S, kh, nen + .02, i ? 2.35 : 2.5, 'kinh', M.m || '#6b4a38', null, lo, ve); b.tuong(0, L, i ? z0 : -.3, z1, 0, lop, lo); ve.forEach(f => f()); if (i) b.hop(0, L, z0 - .12, z0 + .06, 0, .1, ['son', dam(N.mau, .92)], 'b');
    if (i && M.lc && i >= (M.lct ?? 1)) { const q = M.lr || .8; b.hop(.15, L - .15, z0 - .14, z0 + .02, 0, q, ['son', dam(N.mau, .9)], ''); lanCan(b, { lc: M.lc, lm: M.lm }, [[.18, 0], [.18, q], [L - .18, q], [L - .18, 0]], z0 + .02, N.mau); } z = z1; });
  if (M.mai && !V.mai) maiChe(b, { k: M.mai, m: M.mm || '#2f6a58', ra: 1.3 }, L, zn + h[0] - .45, 0, 0); [b.goc, b.rs, b.ro] = cu; b.cong = cg; return { p: q[0], V };
}

// ---- mặt hông là một tấm ảnh : N.hongAnh = { trai, phai : { a ảnh, z từ độ cao nào (m), lat } }
function hongAnh(b, N, p, q, Z) {
  const ds = q[0] - p[0], d = q[1] - p[1], l = Math.hypot(ds, d), nx = d / l; if (Math.abs(nx) < .7 || l < 3) return; const M = N.hongAnh[nx > 0 ? 'phai' : 'trai']; if (!ANH[M?.a]) return;
  const x = nx > 0 ? -1 : 1, [A, B] = d * x > 0 ? [p, q] : [q, p], S = b.sang(b.rs[0] * Math.sign(nx), 0, b.rs[2] * Math.sign(nx)), z = M.z || 0; b.anh.push({ ten: M.a, lat: M.lat || 0, q: [b.ra(A[0], z, A[1]), b.ra(B[0], z, B[1]), b.ra(B[0], Z, B[1]), b.ra(A[0], Z, A[1])], S: [S, S, S, S] });
}
// ---- phần dựng thêm trước mặt tiền, trên nóc của nhà lớn (N.them)
const THEM = {
  // bậc thềm : s = [trái, phải] ở chân, tren = [trái, phải] ở bậc trên cùng (tỉ lệ bề ngang), z cao, n số bậc, d bề sâu một bậc, m màu, tham màu thảm giữa
  thang(b, t, w) { const n = t.n || 10, r = t.d || .3; for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1), s0 = (t.s[0] + (t.tren[0] - t.s[0]) * k) * w, s1 = (t.s[1] + (t.tren[1] - t.s[1]) * k) * w, z0 = t.z * i / n, z1 = t.z * (i + 1) / n, o = (n - i) * r + (t.chieu || 0); b.hop(s0, s1, i ? z0 : -.3, z1, 0, o, ['da', t.m], 'bd'); if (t.tham) { const [a, e] = t.tham.map(v => v * w); b.hop(a, e, z0, z1 + .015, o - r - (i === n - 1 ? t.chieu || 0 : 0) - .02, o + .015, ['son', '#9a1f26'], 'bd'); } } },
  // đường dốc : s = [trái, phải], z = [cao trái, cao phải], d bề sâu
  doc(b, t, w) { const [a, e] = t.s.map(v => v * w), [y, z] = t.z, n = 8; for (let i = 0; i < n; i++) { const s0 = a + (e - a) * i / n, s1 = a + (e - a) * (i + 1) / n, z0 = y + (z - y) * i / n, z1 = y + (z - y) * (i + 1) / n; b.mat([s0, -.3, t.d], [s1, -.3, t.d], [s1, z1, t.d], [s0, z0, t.d], ['son', t.m]); b.mat([s0, z0, t.d], [s1, z1, t.d], [s1, z1, 0], [s0, z0, 0], ['be_tong', '#a8a49a']); b.mat([s0, z0 - .02, t.d + .04], [s1, z1 - .02, t.d + .04], [s1, z1 + .3, t.d + .04], [s0, z0 + .3, t.d + .04], ['be_tong', '#c8c0b4']); } b.mat([e, -.3, t.d], [e, -.3, 0], [e, z, 0], [e, z, t.d], ['son', t.m]); },
  // mái ngói bốn dốc : ra đua ra, z cao, sau bề sâu mái (m)
  bondoc(b, t, w, Z, sau) { const r = t.ra || .4, a = -r, e = w + r, f = r, g = -Math.min(t.sau || sau, sau) - r, c = Math.min((f - g) / 2, (e - a) / 2), z = Z + .1, y = z + t.z, m = ['ngoi', t.m], dai = f - g > e - a, P = dai ? [w / 2, f - c] : [a + c, (f + g) / 2], Q = dai ? [w / 2, g + c] : [e - c, (f + g) / 2], V = (s, o) => [s, z, o], N1 = [P[0], y, P[1]], N2 = [Q[0], y, Q[1]];
    b.hop(a, e, Z - .12, z, g, f, ['son', dam(t.m, .7)], ''); const [L, R] = dai ? [[N1, N2], [N1, N2]] : [[N1, N1], [N2, N2]], [F, B] = dai ? [[N1, N1], [N2, N2]] : [[N1, N2], [N1, N2]];
    b.mat(V(a, f), V(e, f), F[1], F[0], m); b.mat(V(e, g), V(a, g), B[0], B[1], m); b.mat(V(a, g), V(a, f), L[0], L[1], m); b.mat(V(e, f), V(e, g), R[1], R[0], m); },
  // vòm tròn trên nóc : r bán kính, z cao vòm, cot cao cột ăng ten
  vom(b, t, w, Z, sau) { const c = w / 2, o = -sau / 2, m = ['be_tong', t.m], n = 14, k = 4, P = (i, j) => { const a = i / n * 6.2832, g = j / k * 1.5708; return [c + Math.sin(a) * Math.cos(g) * t.r, Z + 1.3 + Math.sin(g) * t.z, o + Math.cos(a) * Math.cos(g) * t.r]; }; b.tru(c, o, Z, Z + 1.3, t.r * 1.04, m, n); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) b.mat(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), m); if (t.cot) for (const [x, y, h] of [[0, 0, 1], [.7, .3, .7], [-.6, .5, .6], [.2, -.7, .65]]) b.tru(c + x, o + y, Z + t.z, Z + 1.3 + t.z + t.cot * h, .07, ['son', '#8a4a42'], 5); },
  // tấm mái bê tông đua ra : s = [trái, phải] tỉ lệ bề ngang, z mặt dưới tính từ nền tầng 1, d dày, ra đua ra
  tam_mai(b, t, w, Z, sau, zn) { b.hop(t.s[0] * w, t.s[1] * w, zn + t.z, zn + t.z + t.d, -.3, t.ra, ['min', t.m], 'd'); matDuoi(b, t.s[0] * w, t.s[1] * w, t.ra, zn + t.z, t.m); },
  // giàn lam bê tông ngang tầng : n thanh dọc theo hướng ra phố, một dầm ngoài
  dan(b, t, w, Z, sau, zn) { const [a, e] = t.s.map(v => v * w), z = zn + t.z, m = ['min', t.m]; b.hop(a, e, z - .22, z, t.ra - .14, t.ra, m, ''); for (let i = 0; i < t.n; i++) { const x = a + (e - a) * (i + .5) / t.n; b.hop(x - .035, x + .035, z - .2, z - .02, 0, t.ra - .14, m, 'bf'); } },
  // cây trên ban công có ảnh lan can
  cay(b, t, w, Z, sau, zn) { const [a, e] = t.s.map(v => v * w); cayBanCong(b, t.ds, [[a, 0], [a, t.ra], [e, t.ra], [e, 0]], zn + t.z, zn + t.z + .9); },
  // ban công nửa tròn, đáy khía hình vỏ sò : x tâm (tỉ lệ), z mặt sàn, r nửa bề ngang, ra đua ra, cao bầu dưới, lm màu lan can
  vo_so(b, t, w, Z, sau, zn) {
    const c = t.x * w, y = zn + t.z, n = 24, k = 7, m = ['min', t.m], vien = (f, g = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * (t.r * f + g), Math.sin(a) * (t.ra * f + g)]; }), P = vien(1, .05), Q = [[P[0][0], 0], ...P.slice(1, -1), [P[n][0], 0]];
    dai(b, Q, y - .14, y + .05, m); nap(b, Q, y + .05, ['gach_men', '#c8c0b4'], true); nap(b, Q, y - .14, m, false); dai(b, vien(1.0), y - .22, y - .14, m);
    // bầu dưới : 13 múi lồi toả từ chân lên, rãnh giữa hai múi tối hơn
    const mui = 13, c1 = 4, N1 = mui * c1, phong = i => Math.abs(Math.sin(Math.PI * i / c1)), D = (i, j) => { const g = j / k, f = (1 - g) ** .8 * .97 + .03, a = Math.PI * (1 - i / N1), q = 1 - .1 * (1 - phong(i)) * Math.min(1, 6 * (1 - g)); return [c + Math.cos(a) * t.r * .97 * f * q, y - .22 - t.cao * g ** .85, Math.sin(a) * t.ra * .97 * f * q + .01]; };
    for (let i = 0; i < N1; i++) for (let j = 0; j < k; j++) b.mat(D(i, j + 1), D(i + 1, j + 1), D(i + 1, j), D(i, j), m, null, (.6 + .42 * (phong(i) + phong(i + 1)) / 1.71) * (1 - .16 * j / k) * (j ? 1 : .9));
    const R = vien(.95), s = ['son', t.lm], L = vien(.95, -.03), T = (z0, z1) => { dai(b, R, z0, z1, s); for (let i = 0; i < n; i++) b.mat([R[i][0], z1, R[i][1]], [R[i + 1][0], z1, R[i + 1][1]], [L[i + 1][0], z1, L[i + 1][1]], [L[i][0], z1, L[i][1]], s); };
    T(y + .12, y + .15); T(y + .88, y + .93); for (let i = 0; i <= n; i++) { const [x, o] = R[i]; b.hop(x - .011, x + .011, y + .05, y + .88, o - .011, o + .011, s, 'td'); if (i % 3 === 1 && i < n) b.mat([x, y + .3, o + .012], [R[i + 1][0], y + .3, R[i + 1][1] + .012], [R[i + 1][0], y + .72, R[i + 1][1] + .012], [x, y + .72, o + .012], ['sat_hoa', t.lm], [[0, 0], [1, 0], [1, 1], [0, 1]]); } },
  // ban công tròn : ba ảnh lan can a, viền sàn v, gầm g uốn theo nửa bầu dục rộng 2r, đua ra ra ; z mặt sàn, d dày sàn, cao lan can
  bc_cung(b, t, w, Z, sau, zn) {
    const c = t.x * w, y = zn + t.z, n = 18, d = t.d || .22, P = Array.from({ length: n + 1 }, (_, i) => { const q = Math.PI * (1 - i / n); return [c + Math.cos(q) * t.r, Math.sin(q) * t.ra + .02]; }), m = ['min', t.m];
    const tam = (ten, z0, z1) => { for (let i = 0; i < n; i++) { const [A, B] = [P[i], P[i + 1]], nx = -(B[1] - A[1]), no = B[0] - A[0], L = Math.hypot(nx, no), S = b.sang(b.rs[0] * nx / L + b.ro[0] * no / L, 0, b.rs[2] * nx / L + b.ro[2] * no / L); b.anh.push({ ten, lat: 0, u: [i / n, (i + 1) / n], q: [[A[0], z0, A[1]], [B[0], z0, B[1]], [B[0], z1, B[1]], [A[0], z1, A[1]]].map(q => b.ra(...q)), S: [S, S, S, S] }); } };
    nap(b, P, y, ['gach_men', '#a89c8c'], true); if (ANH[t.v]) tam(t.v, y - d, y); else dai(b, P, y - d, y, m);
    if (ANH[t.g]) for (let i = 0; i < n; i++) { const [A, B] = [P[i], P[i + 1]], u = x => (x - c + t.r) / 2 / t.r; b.anh.push({ ten: t.g, lat: 0, u: [u(A[0]), u(B[0])], q: [[A[0], y - d, A[1]], [B[0], y - d, B[1]], [B[0], y - d, 0], [A[0], y - d, 0]].map(q => b.ra(...q)), S: [.92, .92, .7, .7].map(v => [v, v, v]) }); } else nap(b, P, y - d, m, false);
    if (ANH[t.a]) tam(t.a, y, y + t.cao); },
  // khối nổi : từng mảng của mặt tiền dựng thành khối riêng, thò ra (o > 0) hoặc thụt vào. w = bề rộng khi đo ; ds = danh sách mảng, đơn vị mét :
  //   hộp { s, z, o: [sau, trước], m: màu cạnh, a: ảnh mặt trước, lo: ô khoét [[s0, s1, z0, z1]], phang: chỉ có ảnh (song sắt), duoi: ảnh gầm }
  //   đa giác { v: [[s, z]…] ngược chiều kim đồng hồ, s, z: khung của ảnh a (đã cắt trong suốt theo đa giác), lo: ô khoét cũng là đa giác }
  //   { k: 'tru', x, y: cách tường, z, r, m } trụ tròn ; { k: 'bat', … } mái bạt như maiAnh ; { k: 'bc', … } ban công bụng cong, xem bcBung
  khoi(b, t, w, Z, sau, zn) { const k = w / (t.w || w), ke = (V, o0, o1, m, trong, sm = 1) => V.forEach((A, i) => { const B = V[(i + 1) % V.length], [P, Q] = trong ? [B, A] : [A, B]; b.mat([P[0], P[1], o0], [Q[0], Q[1], o0], [Q[0], Q[1], o1], [P[0], P[1], o1], m, null, sm); });
    for (const q of t.ds) { const m = ['son', q.m];
      if (q.k === 'tru') {   // cột cao : xa còn 6 cạnh ; đầu cột, chóp trang trí : xa còn một tấm phẳng
        const [y0, y1] = q.z.map(v => zn + v), x = q.x * k; if (y1 - y0 > .8) b.tru(x, q.y, y0, y1, q.r * .94, m, 6); else b.mat([x - q.r * .9, y0, q.y], [x + q.r * .9, y0, q.y], [x + q.r * .9, y1, q.y], [x - q.r * .9, y1, q.y], m);
        b.nho(() => { b.tru(q.x * k, q.y, zn + q.z[0], zn + q.z[1], q.r, m, Math.min(12, q.n || 12)); if (q.nap) for (let i = 0; i < 12; i++) { const g = i / 12 * 6.2832, h = (i + 1) / 12 * 6.2832, f = (e, z) => [q.x * k + Math.sin(e) * q.r, zn + z, q.y + Math.cos(e) * q.r], c = z => [q.x * k, zn + z, q.y]; b.mat(f(g, q.z[1]), f(h, q.z[1]), c(q.z[1]), c(q.z[1]), m); b.mat(f(h, q.z[0]), f(g, q.z[0]), c(q.z[0]), c(q.z[0]), m); } }); continue; }
      if (q.k === 'bat') { maiAnh(b, { ...q, s: q.s.map(v => v * k) }, zn); continue; }
      if (q.k === 'bc') { bcBung(b, q, k, zn); continue; }
      const [s0, s1] = q.s.map(v => v * k), z0 = zn + q.z[0], z1 = zn + q.z[1], [o0, o1] = q.o, dg = V => V.map(([s, z]) => [s * k, zn + z]);
      if (q.v) { if (!q.lo && o0 >= 0 && o1 - o0 <= .2) b.nho(() => ke(dg(q.v), o0, o1, m)); else ke(dg(q.v), o0, o1, m); } else if (!q.phang) { const ve = () => b.hop(s0, s1, z0, z1, o0, o1, m, 'b' + (q.lo ? 'f' : '') + (q.duoi ? 'd' : '')); if (!q.lo && q.a && o0 >= 0 && o1 - o0 <= .2) b.nho(ve); else ve(); }
      for (const l of q.lo || []) ke(dg(l[0].length ? l : [[l[0], l[2]], [l[1], l[2]], [l[1], l[3]], [l[0], l[3]]]), o0, o1, m, 1, .82);
      if (q.duoi && ANH[q.duoi]) b.hinh4([[s0, z0, o0], [s1, z0, o0], [s1, z0, o1], [s0, z0, o1]], q.duoi, .9); if (q.a && ANH[q.a]) b.hinh(s0, s1, z0, z1, o1 + .012, q.a); } },
  // mái kính hình hoa : ảnh a xoè từ tường ra phố, z chỗ gắn tường, cao độ dài cánh, ra đua ra
  mai_hoa(b, t, w, Z, sau, zn) { if (!ANH[t.a]) return; const c = t.x * w, y = zn + t.z, o = t.ra, h = Math.sqrt(Math.max(.01, t.cao ** 2 - o * o)), G = [[c - t.r, y, .05], [c + t.r, y, .05], [c + t.r, y + h, o], [c - t.r, y + h, o]], s = ['son', t.m]; b.hinh4(G, t.a, 1.05); for (const x of [c - t.r * .8, c + t.r * .8]) { b.mat([x - .02, y + .05, .02], [x + .02, y + .05, .02], [x + .02, y + h * .55, o * .55], [x - .02, y + h * .55, o * .55], s); b.mat([x - .02, y + h * .55, .02], [x + .02, y + h * .55, .02], [x + .02, y + h * .55 + .04, o * .55], [x - .02, y + h * .55 + .04, o * .55], s); } },
  // mái sắt uốn trên cửa hàng : mép trước lượn sóng, diềm hoa sắt, hai tay đỡ hoa sắt, khung chữ phía trên
  mai_sat(b, t, w, Z, sau, zn) {
    const z = zn + t.z, n = 32, a = .02, e = w - .02, s = ['son', t.m], h = ['sat_hoa', t.m], P = Array.from({ length: n + 1 }, (_, i) => [a + (e - a) * i / n, t.ra + .13 * Math.abs(Math.sin(i / n * Math.PI * 4))]), k = '#23282a';
    nap(b, P, z, ['son', t.m], true); nap(b, P, z - .05, ['son', dam(t.m, .75)], false); dai(b, P, z - .05, z + .03, s); dai(b, P, z - .27, z - .05, h); dai(b, P, z - .29, z - .27, s);
    for (const x of [a + .04, e - .04]) { b.mat([x, z - 1.05, .02], [x, z - .3, t.ra * .82], [x, z - .05, t.ra * .82], [x, z - .05, .02], h, [[0, 0], [1, .7], [1, 1], [0, 1]]); b.hop(x - .02, x + .02, z - 1.1, z - .05, .01, .05, s, 'b'); b.mat([x - .02, z - 1.08, .04], [x + .02, z - 1.08, .04], [x + .02, z - .3, t.ra * .84], [x - .02, z - .3, t.ra * .84], s); }
    const f = ['son', k], o = t.ra - .1; for (const y of [z + .03, z + .55]) { b.hop(a + .1, e - .1, y, y + .025, o - .025, o, f, ''); for (const x of [a + .1, e - .125]) b.hop(x, x + .025, y, y + .025, 0, o, f, 'b'); } for (let i = 0; i <= 5; i++) { const x = a + .1 + (e - a - .225) * i / 5; b.hop(x, x + .02, z + .03, z + .55, o - .022, o - .002, f, 'td'); } },
};

// chống nóng trên mái bằng : khung mái tôn lùi sau mặt tiền, bồn nước inox ; tỉ lệ màu theo ảnh chụp trung tâm Hải Dương từ trên cao (LE, 29/12/2026), nhà nào có là đoán
function chongNong(b, w, Z, d, diem, lui) {
  const h = b.hat || 7, r = n => (Math.sin((h + 5) * 12.9898 * n) * 43758.5453 % 1 + 1) % 1, toi = b.toi; b.toi = null; let z = Z;
  if (r(1) < .68) {
    const m = ['ton', r(2) < .55 ? ['#b4443c', '#c4524a', '#a83c34'][h % 3] : r(2) < .78 ? ['#4c8474', '#3f766c'][h % 2] : r(2) < .88 ? '#4c7ca4' : '#8c9294'], o0 = lui + r(3) * d * .3, o1 = d - .3, z0 = Z + 2.2, z1 = z0 + .5, P = (o, i, y) => { const q = diem(o, y, i); q[0] += i ? -.12 : .12; return q; }, L = [[0, 0], [w, 0], [w, o1 - o0], [0, o1 - o0]];
    if (o1 - o0 > 2) { z = z0; b.mat(P(o0, 0, z0), P(o0, 1, z0), P(o1, 1, z1), P(o1, 0, z1), m, L); b.mat(P(o1, 0, z1 - .03), P(o1, 1, z1 - .03), P(o0, 1, z0 - .03), P(o0, 0, z0 - .03), m, L, .6); for (const o of [o0 + .15, o1 - .15]) for (const i of [0, 1]) { const [s, , t] = P(o, i, 0), e = i ? -.09 : .09; b.hop(Math.min(s + e / 3, s + e), Math.max(s + e / 3, s + e), Z, z0 + (o - o0) / (o1 - o0) * .5, t - .03, t + .03, ['son', '#7c8284'], 'td'); } }
  }
  if (r(4) < .5) { const [s, , t] = diem(d * .72, 0, 0), x = s + .5 + r(5) * Math.max(0, w - 2.4), y = z > Z ? z + .5 : Z + 1.1, I = ['son', h % 3 ? '#cfd6d8' : '#dfe3e4']; for (const e of [.1, 1.2]) b.hop(x + e, x + e + .08, Z, y, t - .3, t + .3, ['son', '#8a8e8c'], 'td'); const n = 6, g = i => { const a = i / n * Math.PI * 2; return [y + .48 + Math.sin(a) * .46, t + Math.cos(a) * .46]; }; for (let i = 0; i < n; i++) { const [p, q] = g(i), [u, v] = g(i + 1); b.mat([x, p, q], [x + 1.4, p, q], [x + 1.4, u, v], [x, u, v], I); } for (const [j, k, l, q] of [[0, 1, 2, 3], [3, 4, 5, 0]]) { const c = [j, k, l, q].map(g); b.mat(...c.map(v => [x + 1.4, ...v]), I); b.mat(...[...c].reverse().map(v => [x, ...v]), I); } }
  b.toi = toi;
}
// khối sau tấm ảnh đỉnh nhà, mặt trên đi theo đường viền thật (tam giác, vòm, giật cấp) : bo = [[bề ngang 0..1, cao m], …]
function veBo(b, bo, w, Z, o0, o1, m) {
  for (let i = 0; i + 1 < bo.length; i++) { const [s0, h0] = bo[i], [s1, h1] = bo[i + 1], a = s0 * w, e = s1 * w, y0 = Z + h0, y1 = Z + h1; if (h0 + h1 < .02) continue;
    b.mat([a, y0, o1], [e, y1, o1], [e, y1, o0], [a, y0, o0], m); b.mat([e, Z, o0], [a, Z, o0], [a, y0, o0], [e, y1, o0], m); }
  const [, l] = bo[0], [, r] = bo.at(-1); if (l > .02) b.mat([0, Z, o0], [0, Z, o1], [0, Z + l, o1], [0, Z + l, o0], m); if (r > .02) b.mat([w, Z, o1], [w, Z, o0], [w, Z + r, o0], [w, Z + r, o1], m);
}
// ---- mái ; cat(o) = [s trái, s phải] của thân nhà ở độ sâu o
function mai(b, N, w, Z, sau, truoc, cat, tren) {
  const M = N.mai || {}, k = M.k || 'bang', m = M.m || '#9a9a94', ra = M.ra || 0, ma = N.mau, vm = M.vien || (typeof M.chan === 'string' ? M.chan : dam(ma, .93)), t0 = truoc, d = Math.max(1, sau + t0), S = o => cat(t0 - o), diem = (o, z, ben) => [S(o)[ben], z, t0 - o];
  const nap2 = (z, l) => { for (let i = 0; i < 2; i++) { const a = .02 + d * .96 * i / 2, e = .02 + d * .96 * (i + 1) / 2; b.mat(diem(a, z, 0), diem(a, z, 1), diem(e, z, 1), diem(e, z, 0), l); } };
  if (ANH[M.anh?.a]) {   // đỉnh nhà là một tấm ảnh, sau lưng dựng khối : chan = cao phần gờ ngang, noc = [trái, chân mái, phải, đỉnh] tính theo tấm ảnh
    const { a, chan = .3, noc, khoi, bo, xuong = 0, sau: sb, ra: d = 0 } = M.anh, h = w / ANH[a][4], o = t0 + d, d0 = Math.max(.2, (sau + t0) * .9), son = ['son', vm]; b.toi = null; b.hinh(0, w, Z, Z + h, o + .01, a); if (!bo) b.hop(0, w, Z, Z + h * chan, t0 - .2, o, son, 'f'); else veBo(b, bo, w, Z, t0 - (sb ? Math.min(sb, d0) : .2), o, son); if (d && xuong) { const t = N.l?.at(-1)?.anh, y = Z - xuong, c = caoTang(N).at(-1), v = 1 - xuong / c; if (ANH[t]) { const e = o + .01; b.manh([[0, y, e], [w, y, e], [w, Z, e], [0, Z, e]], t, [[0, v], [1, v], [1, 1], [0, 1]]); } b.hop(0, w, y, Z, t0, o, son, ANH[t] ? 'bf' : 'b'); }
    if (N.noi && (!b.cong || b.cong.thang)) for (const [s0, s1, z0, z1, e, m] of N.noi) if (e > 0 && z0 + N.zn > Z - .02) { const [a0, a1, y0, y1] = [s0 * w, s1 * w, z0 + N.zn, Math.min(Z + h, z1 + N.zn)], v = z => (z - Z) / h; b.hop(a0, a1, y0, y1, o, o + e, ['son', m], 'bf'); b.manh([[a0, y0, o + e + .012], [a1, y0, o + e + .012], [a1, y1, o + e + .012], [a0, y1, o + e + .012]], a, [[s0, v(y0)], [s1, v(y0)], [s1, v(y1)], [s0, v(y1)]]); }   // gờ, trụ trên tường mái
    if (noc) { const [x0, y, x1, y1] = noc, s0 = x0 * w, s1 = x1 * w, c = (s0 + s1) / 2, z0 = Z + y * h, z1 = Z + y1 * h, e = o - 2.6, v = .05; b.hop(s0 + .08, s1 - .08, Z + h * chan, z0, e, o, son, 'ft'); b.mat([s1, z0, e], [s0, z0, e], [c, z1, e], [c, z1, e], son);
      b.mat([s0 - v, z0 - v, o + .02], [c, z1 - .02, o + .02], [c, z1 - .02, e - .1], [s0 - v, z0 - v, e - .1], ['n_cam', null]); b.mat([c, z1 - .02, o + .02], [s1 + v, z0 - v, o + .02], [s1 + v, z0 - v, e - .1], [c, z1 - .02, e - .1], ['n_cam', null]); for (const s of [0, w * .91]) b.hop(s, s + w * .09, Z + h * chan, Z + h * .74, o - .4, o, son, 'f'); }
    for (const [x0, x1, y] of khoi || []) b.hop(x0 * w, x1 * w, Z + h * chan, Z + h * y, o - 1.2, o, son, 'f');
  }
  if (M.hoa && VAT[M.hoa]) { const ty = { c_vom: .5, c_fronton: .5, c_m91: .36 }[M.hoa] || .42, W = M.hoa === 'c_m91' ? w : Math.min(w * .72, 3.2), h = Math.min(W * ty, 1.9), z = Z + (/^(ton|fibro|ngoi|chop|chua)/.test(k) ? 0 : /^san|gian/.test(k) ? .9 : .74); b.tam(w / 2 - W / 2, w / 2 + W / 2, z - .04, z + h, t0 + .04, [M.hoa, M.hoa === 'c_fronton' ? vm : null]); }
  const go = z => {   // M.dua = { a : ảnh mép, g : ảnh gầm } : tấm mái đua bê tông chạy quanh nhà
    const o = t0 + Math.max(.18, Math.min(ra, 1.1)); if (!ANH[M.dua?.a]) return b.hop(0, w, z - .16, z, t0, o, ['son', vm], 'b');
    b.hop(0, w, z - .16, z, t0, o, ['son', vm], 'bfd'); matDuoi(b, 0, w, o, z - .16, vm, M.dua.g); b.hinh(0, w, z - .16, z, o, M.dua.a);
  };
  const chanMai = (h, z = Z) => { b.hop(0, w, z - .02, z + h, t0 - .12, t0, ['tuong', ma], 'd'); b.hop(-.02, w + .02, z + h, z + h + .06, t0 - .15, t0 + .05, ['son', vm], ''); };
  const quanh = h => { for (const [i, g] of [[0, 1], [1, -1]]) for (const s of [0, .1]) { const A = diem(.1, 0, i), B = diem(d * .98, 0, i), x = s * g, q = [[A[0] + x, Z, A[2]], [B[0] + x, Z, B[2]], [B[0] + x, Z + h, B[2]], [A[0] + x, Z + h, A[2]]]; b.mat(...((i === 0) !== (s > 0) ? [q[1], q[0], q[3], q[2]] : q), ['hong', N.hong || ma]); } };
  const doc = (z0, cao, o1, sau2, l, mm, r1 = 0) => {   // mái dốc, nóc chạy ngang phố : từ mép trước (o1 ngoài mặt tiền) lên nóc rồi xuống phía sau
    const n = sau2 / 2, f = o => z0 + cao * (o < n ? (o + o1) / (n + o1) : (sau2 - o) / (sau2 - n)), v = [0, r1]; const T = (o, z, i) => { const c = cat(Math.min(0, t0 - Math.max(0, o))); return [c[i] + (i ? .08 : -.08), z, t0 - o]; };
    b.mat(T(-o1, f(-o1), 0), T(-o1, f(-o1), 1), T(n, f(n), 1), T(n, f(n), 0), [l, mm]); b.mat(T(n, f(n), 0), T(n, f(n), 1), T(sau2, f(sau2), 1), T(sau2, f(sau2), 0), [l, mm]);
    b.hop(T(0, 0, 0)[0], T(0, 0, 1)[0], f(-o1) - .1, f(-o1) - .005, t0 + o1 - .03, t0 + o1, ['son', dam(mm, .75)], ''); return f;
  };
  const hoi = (f, sau2, z0) => { for (const i of [0, 1]) { const n = sau2 / 2, A = diem(0, z0, i), B = diem(n, z0, i), C = diem(sau2 * .99, z0, i), q = [[A, B, f(0), f(n)], [B, C, f(n), f(sau2)]]; for (const [x, y, zx, zy] of q) { const p = [[x[0], x[1], x[2]], [y[0], y[1], y[2]], [y[0], zy - .02, y[2]], [x[0], zx - .02, x[2]]]; b.mat(...(i ? p : [p[1], p[0], p[3], p[2]]), ['hong', N.hong || ma]); } } b.tam(0, w, z0 - .02, f(0) - .02, t0, ['son', ma]); };
  if (k === 'ton' || k === 'fibro') { nap2(Z, ['be_tong', '#a8a49a']); const L = Math.min(d, 9), h = .32, f = doc(Z + h, Math.min(1.1, L * .12), Math.max(.15, ra), L, k, m); hoi(f, L, Z); return Z + h + 1; }
  if (k === 'ngoi' && M.huong === 'ngang') { const L = Math.min(d, 9), f = doc(Z + .05, L * .26, Math.max(.3, ra), L, 'ngoi', m); hoi(f, L, Z); return Z + L * .26; }
  if (k === 'ngoi' || k === 'chop' || k === 'chop_nho') {   // nóc chạy theo chiều sâu, mặt tam giác nhìn ra phố
    const nho = k === 'chop_nho', L = nho ? Math.min(1, d) : Math.min(d, k === 'chop' ? 5 : 30), r = nho ? .6 : 1, a = w * (1 - r) / 2, e = w - a, g = w / 2, cao = (e - a) * (nho ? .3 : .34), z0 = Z + (nho ? .35 : 0), l = k === 'ngoi' || M.m ? 'ngoi' : 'son', o1 = t0 + (k === 'ngoi' ? Math.max(.2, ra) : .1), ln = L * .98, A = S(ln), dl = nho ? a : A[0], dr = nho ? e : A[1], dg = (dl + dr) / 2, oS = t0 - ln, mm = M.m || vm;
    if (nho || k === 'chop') { nap2(Z, ['be_tong', '#a8a49a']); } if (nho) { chanMai(.35); quanh(.3); }
    b.mat([a, z0, t0], [e, z0, t0], [g, z0 + cao, t0], [g, z0 + cao, t0], ['tuong', ma]); b.mat([dr, z0, oS], [dl, z0, oS], [dg, z0 + cao, oS], [dg, z0 + cao, oS], ['son', ma]);
    const q = .1, dz = q * cao / (g - a); b.mat([a - q, z0 - dz + .04, o1], [g, z0 + cao + .04, o1], [dg, z0 + cao + .04, oS], [dl - q, z0 - dz + .04, oS], [l, mm]); b.mat([g, z0 + cao + .04, o1], [e + q, z0 - dz + .04, o1], [dr + q, z0 - dz + .04, oS], [dg, z0 + cao + .04, oS], [l, mm]);
    for (const [x, zx, y, zy] of [[a - q, z0 - dz, g, z0 + cao], [g, z0 + cao, e + q, z0 - dz]]) { b.mat([x, zx - .16, o1 + .01], [y, zy - .16, o1 + .01], [y, zy + .06, o1 + .01], [x, zx + .06, o1 + .01], ['son', vm]); b.mat([x, zx - .16, t0], [y, zy - .16, t0], [y, zy - .16, o1], [x, zx - .16, o1], ['son', vm]); }
    if (!nho) b.hop(g - .3, g + .3, z0 + cao * .3, z0 + cao * .55, t0, t0 + .04, ['nan', dam(ma, .7)]); return z0 + cao;
  }
  if (k === 'chua') {   // mái chùa : hai tầng mái cong đầu đao
    nap2(Z, ['be_tong', '#a8a49a']); let z = Z; for (const [r, o1, h] of [[1, .8, .9], [.6, .1, .8]]) { const a = w * (1 - r) / 2 - .4, e = w - a, L = Math.min(d, 5) * r, n = 6; for (let i = 0; i < n; i++) { const x0 = a + (e - a) * i / n, x1 = a + (e - a) * (i + 1) / n, y = t => z + .35 * Math.abs(2 * t - 1) ** 3; b.mat([x0, y(i / n), t0 + o1], [x1, y((i + 1) / n), t0 + o1], [x1, z + h, t0 - L / 2], [x0, z + h, t0 - L / 2], ['ngoi', m]); b.mat([x0, z + h, t0 - L / 2], [x1, z + h, t0 - L / 2], [x1, y((i + 1) / n), t0 - L], [x0, y(i / n), t0 - L], ['ngoi', m]); b.mat([x0, y(i / n) - .14, t0 + o1], [x1, y((i + 1) / n) - .14, t0 + o1], [x1, y((i + 1) / n), t0 + o1], [x0, y(i / n), t0 + o1], ['son', '#d8c08a']); }
        b.hop(a + .3, e - .3, z + h, z + h + .15, t0 - L / 2 - .08, t0 - L / 2 + .08, ['son', '#c8a86a'], ''); if (r === 1) { z += h; b.hop(w * .22, w * .78, z - .5, z + .35, t0 - L * .75, t0 - .6, ['son', ma], ''); z += .35; } } return z + .9; }
  nap2(Z, ['be_tong', '#a8a49a']); go(Z);
  if (k === 'khung') { chanMai(.5); const L = Math.min(4, d * .5), h = M.h || 2.6, S2 = ['son', M.m || ma]; for (const s of [.02, w - .22]) for (const o of [t0, t0 - L]) b.hop(s, s + .2, Z, Z + h, o - .2, o, S2, 'td'); b.hop(0, w, Z + h, Z + h + .25, t0 - .22, t0 + .02, S2, ''); b.hop(0, w, Z + h, Z + h + .25, t0 - L - .2, t0 - L, S2, ''); for (const s of [0, w - .22]) b.hop(s, s + .22, Z + h, Z + h + .25, t0 - L, t0, S2, ''); if (M.lam) for (let o = t0 - .5; o > t0 - L; o -= .4) b.hop(.1, w - .1, Z + h + .08, Z + h + .2, o - .04, o + .04, S2, ''); return Z + h + .25; }
  if (k === 'tum') { chanMai(.8); quanh(.5); const L = Math.min(4, d * .45), a = diem(L * .5, 0, 0)[0] + .1, e = diem(L * .5, 0, 1)[0] - .1, o1 = t0 - Math.min(1.8, d * .3), h = 2.6; b.hop(a, e, Z, Z + h, o1 - L, o1, ['son', M.m || ma], 'd'); cua(b, 'kinh', w * .35, w * .65, Z + .05, Z + 2.1, o1 + .01, '#6a5a50'); b.hop(a - .25, e + .25, Z + h, Z + h + .12, o1 - L - .1, o1 + .5, ['son', vm], ''); return Z + h; }
  if (k === 'san' || k === 'san_mai' || k === 'gian') {
    const P = [[.06, t0 - Math.min(3, d * .4)], [.06, t0], [w - .06, t0], [w - .06, t0 - Math.min(3, d * .4)]]; let zr = Z + .92; if (M.lc && M.lc !== 'khong') zr = lanCan(b, { lc: M.lc, lm: M.lm || vm, vien: ['son', vm] }, P.slice(), Z, ma); else chanMai(.85); quanh(.6);
    if (M.ton) { const L = Math.min(5, d * .6); b.mat([-.05, Z + 2.5, t0 + .5], [w + .05, Z + 2.5, t0 + .5], [w + .05, Z + 3, t0 - L], [-.05, Z + 3, t0 - L], ['ton', M.ton]); for (const s of [.1, w - .1]) for (const o of [t0 - .1, t0 - L + .1]) b.hop(s - .04, s + .04, Z, Z + 2.55 + (t0 - o) * .09, o - .04, o + .04, ['son', '#8a8a88'], 'td'); const c = diem(L, 0, 0)[0], e = diem(L, 0, 1)[0]; b.hop(c + .1, e - .1, Z, Z + 2.9, t0 - L - 2.5 > t0 - d ? t0 - L - 2.5 : t0 - d + .1, t0 - L, ['son', ma], 'd'); }
    if (k === 'gian' && CL.bat()) CL.gian(b, w, Z, t0); if (k === 'gian') { for (const s of [.2, w - .2]) for (const o of [t0 - .2, t0 - 2.4]) b.hop(s - .05, s + .05, Z, Z + 2.3, o - .05, o + .05, ['go', '#8a7a62'], 'td'); for (let o = t0 - .1; o > t0 - 2.6; o -= .4) b.hop(0, w, Z + 2.3, Z + 2.38, o - .04, o + .04, ['go', '#8a7a62'], ''); b.mat([0, Z + 2.45, t0 + .2], [w, Z + 2.5, t0 + .2], [w, Z + 2.5, t0 - 2.6], [0, Z + 2.45, t0 - 2.6], ['la', '#4c8a3a'], [[0, 0], [2, 0], [2, 1.5], [0, 1.5]]); b.tam(0, w, Z + 1.9, Z + 2.6, t0 + .2, ['la_hoa', '#4c8a3a', '#d2307c'], [[0, 0], [3, 0], [3, 1], [0, 1]]); }
    if (M.luoi) b.tam(.05, w - .05, zr, Z + 2.4, t0 - .05, ['luoi', M.luoi]); if (M.cay) cayBanCong(b, M.cay, [[.1, t0], [.1, t0], [w - .1, t0], [w - .1, t0]], Z, zr); return Z + (M.ton ? 3 : 1);
  }
  if (k === 'bang' && !M.cay && !b.cong && d > 5 && w > 2.4) chongNong(b, w, Z, d, diem, M.anh?.noc ? 3 : 1.6);
  chanMai(M.bien ? 1.2 : M.cao ?? .7); quanh(Math.min(.45, M.cao ?? 1)); if (M.cay) cayBanCong(b, M.cay, [[.1, t0], [.1, t0], [w - .1, t0], [w - .1, t0]], Z, Z + .7); if (M.lc) { b.hop(0, w, Z + .7, Z + .74, t0 - .1, t0, ['son', vm], ''); } return Z + .76;
}

// ---- tự chọn vật liệu thật cho từng nhà : hợp tuổi nhà, hợp màu, mỗi nhà một khác nhưng lần nào cũng ra như nhau
const NHOM = {}; for (const k in VAT) (NHOM[k.slice(0, 2)] ||= []).push(k);
// lan can vẽ (hoặc sắt) → các lan can chụp thật cùng kiểu ; số = điểm trừ cho bản vẽ, càng lớn càng ít dùng
const LC_THAT = { tien: ['l_tienda l_tienreu l_tientrang l_tienvt l_tienvang l_agbalus l_tienco l_tienxam l_tiencam l_tienkem l_tienhai l_tienloe l_tienmoc l_tienxanh l_tienden l_tiendet', .75], tien_lun: ['l_tienda l_agbalus l_tienvang l_tienvt l_tienxam l_tienkem l_tiencam l_tienhai l_tienmoc l_tienden', .7], inox: ['l_inox l_ong5 l_ong', .5], ngang: ['l_ngang l_ri l_ong', .5], ngang_cong: ['l_ngang', .2], sat: ['l_xanh l_gang l_luoi l_songden l_bungsong l_vongnau l_chuv', .45], sat_hoa: ['l_hoavang l_hoacam l_dong l_xanh l_hoaden l_bungsong l_xoantrang l_xanhtim', .8], cheo: ['l_x l_acro', .6], ban_lon: ['l_eo l_bac l_giatri l_khoetcam', .8], be_tong_lo: ['l_khoi l_h43 l_u l_khetrang l_vomgach l_panohoa', .8], be_tong_hoa: ['l_pano l_boncanh l_acro l_panoxanh l_panohoa', .7], lc_vong_la: ['l_thoat l_vomtrang', .6], lc_nhon: ['l_vomtrang', .5], lc_xoan: ['l_hoavang l_dong l_hoacam', .6] };
const cachMau = (a, c) => { if (!a) return .5; a = RGB(a); c = RGB(c); return Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) / 170; };
export const tuoiNha = (N, hat) => { if (N.cu !== undefined) return N.cu; const r = (Math.sin((hat + 3) * 12.9898) * 43758.5453 % 1 + 1) % 1, L = N.l || []; return kep(r * .75 + (/ngoi|fibro/.test(N.mai?.k) ? .25 : 0) - (/alu|^da$/.test(N.t1?.op?.[0]) ? .22 : 0) - (L.some(F => F.k === 'kinh' || F.lc === 'kinh') ? .15 : 0) - (/kinh/.test(N.t1?.cua?.k) ? .08 : 0), 0, 1); };
function tuChon(N, hat) {
  const cu = tuoiNha(N, hat), nh = new Map(), R = t => { let h = hat * 7 + 11; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 99991; return (Math.sin(h * 78.233) * 43758.5453 % 1 + 1) % 1; };
  const boc = (ds, tuoi, mau, ve, phat, la = .5) => { let g = ve, d = ve ? phat : 1e9; for (const k of ds) { const V = VAT[k]; if (!V) continue; const v = Math.abs(V[5] - tuoi) + (mau && !V[2] ? cachMau(mau, V[6]) : 0) + R(k) * la; if (v < d) { d = v; g = k; } } return g; };
  const chon = (t, c) => {
    if (t === 'tuong') return N.lieu && N.lieu !== 'son' ? N.lieu : cu < .16 ? 'son' : boc([...NHOM.v_, ...NHOM.s_, ...NHOM.s_.map(k => k + ' ')].map(k => k.trim()).filter(k => k !== 's_hong' && (cu > .8 || !/reu|troc|gach/.test(k))), cu, null, 'son', cu < .3 ? .26 : cu < .5 ? .3 : .9, .4);
    if (t === 'hong') return N.lieuHong || boc([...NHOM.v_, 'bt_xam', 'bt_loang', 'bt_moi', 's_hong', 's_mua', 's_den', 's_va'].filter(k => !/reu|troc/.test(k)), Math.min(1, cu + .25), null, 'be_tong', .42);
    if (t === 'vien') return boc(NHOM.m_.filter(k => k !== 'm_ngoi' && k !== 'm_305'), cu, c, 'son', cu < .42 ? .24 : .42, .4);
    if (t === 'gach_men') return boc(['o_trang', 'o_xam', 'o_vuong', 'o_hong', 'd_hong'], .2, null, 'gach_men', .3, .6);
    if (t === 'gach_hoa') return boc(NHOM.h_.filter(k => k !== 'h_day'), .2, c, null, 0, .6);
    if (t === 'gach') return boc(['g_do', 'g_nau'], cu, null, 'gach', .4); if (t === 'da') return boc(['d_granit', 'd_hong'], .1, null, 'da', .3); if (t === 'be_tong') return boc(['bt_xam', 'bt_loang', 'bt_moi'], cu, null, 'be_tong', .35);
    if (t === 'ngoi') return boc(NHOM.n_, cu, null, 'ngoi', .2, .35); if (t === 'ton') return boc(cu > .55 ? ['t_ri', 't_do', 't_ngoc', 't_loang'] : ['t_ngoc', 't_la', 't_song'], cu, null, 'ton', .4);
    if (t[0] === '@') { const k = t.slice(1); if (VAT[k]) return k; if (k === 'soc') return boc(['b_socxanh', 'b_lam', 'b_be', 'b_soccam', 'b_socnau', 'b_socdam'], .3, c, 'soc', .75, .4); if (k === 'bat') return boc(['b_gan', 'b_toile', 'b_vang', 'b_nhua'], .2, null, 'bat', .28); const q = LC_THAT[k]; return q ? boc(q[0].split(' '), cu, c || '#c8c4b8', k, q[1]) : k; }
    return t;
  };
  return (t, c) => { if (VAT[t] || t === 'son') return t; const k = t + (c || ''); let v = nh.get(k); if (!v) nh.set(k, v = chon(t, c)); return v; };
}
// không tự chọn : chỉ đổi các tên chung về hình vẽ
const NEN = { tuong: 'son', hong: 'be_tong', vien: 'son' }, chiVe = N => t => t === 'tuong' && N.lieu ? N.lieu : NEN[t] || (t[0] === '@' ? t.slice(1) : t);

export const caoTang = N => { const t = N.t || 1, c = N.cao || []; return Array.from({ length: t }, (_, i) => c[i] || (i ? 3.7 : N.t1?.cao || 4.4)); };
// cắt đa giác [s, o] lấy phần o ≤ m
const cat1 = (P, m) => { const R = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = p[1] <= m + 1e-6, c = q[1] <= m + 1e-6; if (a) R.push(p); if (a !== c) { const k = (m - p[1]) / (q[1] - p[1]); R.push([p[0] + (q[0] - p[0]) * k, m]); } }); return R; };

// khung lớn bao các tầng trên : K = {k vuong / vom, ra, m, d bề rộng khung}
function veKhung(b, N, w, z0, Z) {
  const K = N.khung, ra = K.ra || 1.2, m = K.m || N.mau, d = K.d || .3, M = ['tuong', m], z1 = Z + .1; b.toi = null; b.tangZ = [z0, Z];
  for (const x of [0, w - d]) b.hop(x, x + d, z0 - .15, z1, 0, ra, M, ''); b.hop(0, w, z1 - .02, z1 + d, 0, ra, M, ''); if (K.k !== 'vom') { b.hop(0, w, z0 - .15 - d, z0 - .15, 0, ra, M, ''); return; }
  const n = 16, r = (w - 2 * d) / 2, c = w / 2, h = Math.min(r, (z1 - z0) * .45), P = Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * (1 - i / n); return [c + r * Math.cos(t), z1 - h + (h - .05) * Math.sin(t)]; });
  for (let i = 0; i < n; i++) { const [a, y] = P[i], [e, t] = P[i + 1]; b.mat([a, y, ra], [e, t, ra], [e, z1, ra], [a, z1, ra], M); b.mat([a, y, ra - .4], [e, t, ra - .4], [e, t, ra], [a, y, ra], M, null, .75); b.mat([e, t, ra - .4], [a, y, ra - .4], [a, z1, ra - .4], [e, z1, ra - .4], M, null, .7); }
}
// N : thông số ; w : bề ngang mặt tiền (m) ; than : đáy nhà, đa giác lồi [s, o] (mặt tiền nằm trên o = 0, từ s = 0 đến w) ; trả về chiều cao
export function dungNha(b, N, { w, sau = 12, than }) {
  N = chuan(N);   than ||= [[0, 0], [w, 0], [w, -sau], [0, -sau]]; const lui = -(N.t1?.lui || 0); than = cat1(than, lui); const h = caoTang(N), zn = (N.t1?.bac ?? 1) * .16, hong = N.hong || N.mau, L = (N.l || []).slice(0, h.length - 1);
  N.zn = zn; const goc1 = b.goc; if (N.xe && !b.cong && !N.goc) b.goc = [goc1[0] + b.ro[0] * N.xe * b.tl, goc1[1], goc1[2] + b.ro[2] * N.xe * b.tl];   // xe : cả mặt tiền thò ra, thụt vào so với nhà bên (m, trong ± 0,2)
  b.cu = 0; const oMin = Math.min(...than.map(p => p[1])), cat = o => { let a = 1e9, e = -1e9; const y = kep(o, oMin + .02, lui - .001); than.forEach((p, i) => { const q = than[(i + 1) % than.length]; if ((p[1] - y) * (q[1] - y) <= 0 && Math.abs(p[1] - q[1]) > 1e-6) { const s = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); a = Math.min(a, s); e = Math.max(e, s); } }); return [a, e]; };
  const Z = h.reduce((s, v) => s + v, zn);
  let dt = 0; than.forEach((p, i) => { const q = than[(i + 1) % than.length]; dt += p[0] * q[1] - q[0] * p[1]; }); const T = dt > 0 ? than : [...than].reverse();   // s sang phải, o ra phố
  b.pho = N.pho; b.soNha = N.so && /^\d/.test(N.so) ? N.so : ''; b.hat = [...String(N.ma || N.so || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7); b.doi = N.ve ? chiVe(N) : tuChon(N, b.hat); b.cu = tuoiNha(N, b.hat);
  const ben = (N.goc ? [].concat(N.goc) : []).map(M => matBen(b, N, M, T, h, zn)).filter(Boolean);
  b.tangZ = [0, Z]; T.forEach((p, i) => { const q = T[(i + 1) % T.length]; if (p[1] > lui - .01 && q[1] > lui - .01 || ben.some(e => e.p === p)) return; b.mat([q[0], -.3, q[1]], [p[0], -.3, p[1]], [p[0], Z, p[1]], [q[0], Z, q[1]], ['hong', hong]); });
  if (N.hongAnh) for (const [p, q] of T.map((p, i) => [p, T[(i + 1) % T.length]])) hongAnh(b, N, p, q, Z);
  if (N.them) N.them.forEach(t => (THEM[t.k](b, t, w, Z, -oMin, zn)));
  b.tangZ = [0, zn + h[0]]; const goc = b.goc, vong = ben.map(e => e.V), hat = b.hat, PH = N.phan?.length > 1 ? N.phan : null, tong = PH && PH.reduce((s, p) => s + (p.r || 1), 0); b.vong = vong;
  // mặt tiền chia nhiều phần cạnh nhau : mỗi phần vẽ như một nhà hẹp ; góc phố chỉ thuộc phần ngoài cùng
  const chia = ve => { const g = b.goc; let x = 0; PH.forEach((p, i) => { const W = w * (p.r || 1) / tong; b.goc = [g[0] + b.rs[0] * x * b.tl, g[1], g[2] + b.rs[2] * x * b.tl]; b.vong = vong.filter(v => i === (v.g < 0 ? 0 : PH.length - 1)).map(v => ({ ...v, K: v.K - x })); b.hat = hat + i * 131; ve(p, W); x += W; }); b.goc = g; b.vong = vong; b.hat = hat; }, T1 = N.t1 || {}, caoMai = !!T1.mai && !T1.bien && !!PH?.some(p => p.t1?.bien);   // mái che chung nằm trên các biển riêng
  if (PH?.some(p => p.t1 || p.mau)) { chia((p, W) => trem(b, { ...N, mau: p.mau || N.mau, t1: { ...(p.t1 || { ...T1, bien: undefined, mai: undefined, cay: undefined, hang: undefined, cong: undefined }), lui: T1.lui, cao: T1.cao, bac: T1.bac, cho: T1.bien, ha: caoMai ? .35 : 0, phan: 1 } }, W, zn + h[0], zn, p.l?.[0] || L[0])); trem(b, { ...N, t1: { ...T1, chung: 1, cao0: caoMai } }, w, zn + h[0], zn, L[0]); }
  else trem(b, N, w, zn + h[0], zn, L[0]);
  if (lui) b.goc = [goc[0] + b.ro[0] * lui * b.tl, goc[1], goc[2] + b.ro[2] * lui * b.tl];   // cả thân nhà lùi vào, các tầng trên theo mặt tiền mới
  const chiaTren = PH?.some(p => p.l || p.mau), LF = i => L[i] || L[L.length - 1] || { k: 'tuong' };
  let z = zn + h[0]; for (let i = 1; i < h.length; i++) { b.toi = null; b.k = 1; b.tangZ = [z, z + h[i]]; const F = LF(i - 1); if (chiaTren) chia((p, W) => tang(b, { ...N, mau: p.mau || N.mau }, p.l?.[i - 1] || F, W, z, h[i], i, L[i] && (p.l?.[i] || L[i]))); else tang(b, N, F, w, z, h[i], i, L[i]); z += h[i]; }
  if (N.khung) veKhung(b, N, w, zn + h[0], Z);
  if (!lui) mayLanh(b, N, w, zn, h, L);
  if (N.bia || N.bam) { b.toi = null; b.k = 1; const k = w / (N.bw || w), co = B => k === 1 ? B : { ...B, s: B.s.map(v => v * k) }; (N.bam || []).forEach(M => maiAnh(b, co(M), zn)); (N.bia || []).forEach(B => bienAnh(b, co(B), zn)); }
  if (PH?.some(p => p.nhon)) chia((p, W) => p.nhon && maiChe(b, { k: 'chop', m: p.nhon === 1 ? N.mai?.m || '#a8503a' : p.nhon, ra: 1 }, W, Z + .3, 0)); b.vong = null;
  b.goc = goc; b.toi = null; b.k = 1; b.tangZ = [Z - .3, Z + 1.6]; const top = mai(b, N, w, Z, -oMin + lui < 1 ? 1 - lui : -oMin, 0 + lui, cat);
  const cu = tuoiNha(N, b.hat); if (CL.bat() && !b.cong) CL.them(b, N, { w, H: h, zn, Z, top, cu }); b.doi = null; b.tangZ = null; b.goc = goc1; return { cao: Z, dinh: top, tang: h, nen: zn, cu };
}

// ---- vật liệu chung : một tập hình xếp lớp, trộn hai màu
let TEX; export function vatLieu(maxAniso = 4, side = THREE.DoubleSide) {
  if (!TEX) { const h = veHinh(), nho = typeof screen !== 'undefined' && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 700, tai = t => new Promise((ok, k) => { const a = new Image(); a.onload = () => ok(a); a.onerror = k; a.src = new URL(t, import.meta.url); });
    const dat = d => { const s = nho ? h.S / 2 : h.S; TEX.image = { data: nho ? thuNho(d, h.S, h.n) : d, width: s, height: s, depth: h.n }; TEX.needsUpdate = true; }; let xong = 0; TEX = new THREE.DataArrayTexture(null, 1, 1, 1); TEX.format = THREE.RGBAFormat; TEX.wrapS = TEX.wrapT = THREE.RepeatWrapping; TEX.magFilter = THREE.LinearFilter; TEX.minFilter = THREE.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = Math.min(4, maxAniso); dat(h.data); TEX.onUpdate = () => { if (xong) { TEX.image.data = null; h.data = null; } };
    Promise.allSettled([tai('wad.webp').then(a => thayWad(h.data, a)), tai('vat_lieu.webp').then(a => thayVat(h.data, a))]).then(() => { xong = 1; dat(h.data); document.dispatchEvent(new Event('nha_hinh')); }); }
  const m = new THREE.MeshBasicMaterial({ side, alphaTest: .4 });
  m.onBeforeCompile = sh => { sh.uniforms.tNha = { value: TEX };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 m1; attribute vec4 m2; attribute vec2 uvn; varying vec3 vN1; varying vec3 vN2; varying vec4 vNu;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvN1 = m1.rgb; vN2 = m2.rgb; vNu = vec4(uvn, floor(m1.a * 255. + .5), m2.a);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray tNha; varying vec3 vN1; varying vec3 vN2; varying vec4 vNu;')
      .replace('#include <map_fragment>', 'if (!gl_FrontFacing && abs(vNu.w - .5) < .4) discard; vec3 nhaUv = vec3(vNu.xy, floor(vNu.z + .5)); vec4 nh = texture(tNha, nhaUv); vec2 nhD = max(abs(dFdx(vNu.xy)), abs(dFdy(vNu.xy))) * 256.; float nhL = max(0., log2(max(max(nhD.x, nhD.y), 1e-4))); diffuseColor *= vec4(vNu.w > .5 ? vN1 * vN1 * nh.rgb * nh.rgb * 2. : mix(vN1 * vN1, vN2 * vN2, nh.r) * nh.g * 1.25 * mix(vec3(1.), vec3(.52, .47, .38), nh.b), min(1., nh.a * (1. + .3 * nhL)));'); };
  m.customProgramCacheKey = () => 'nha_tham_so3'; return m;
}
export function luoiNha(K, vl, vl1) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(K.pos, 3)); g.setAttribute('m1', new THREE.BufferAttribute(K.m1, 4, true)); g.setAttribute('m2', new THREE.BufferAttribute(K.m2, 4, true)); g.setAttribute('uvn', new THREE.BufferAttribute(K.uv, 2)); g.setIndex(new THREE.BufferAttribute(K.idx, 1)); g.computeBoundingSphere(); if (!vl1 || K.n2 == null || K.n2 >= K.idx.length) return new THREE.Mesh(g, vl); g.addGroup(0, K.n2, 0); g.addGroup(K.n2, K.idx.length - K.n2, 1); return new THREE.Mesh(g, [vl, vl1]); }   // vl1 : vật liệu một mặt cho mặt hộp kín

// ---- chữ trên biển, mái bạt : tất cả vẽ chung một tờ
export function veChu(ds, sang, rong = 2048, maxAniso = 4, pxDat = 0) {   // pxDat : nét chữ định sẵn ; tờ cao quá 8192 thì trả về null để nơi gọi chia nhỏ
  if (!ds.length) return null; const px = pxDat || (ds.length > 60 ? 88 : 150), o = []; let x = 0, y = 0, hang = 0;
  const xep = ds.map((t, i) => { let k = px; k = Math.min(k, rong / 2 / t.w, 360 / t.h); return { t, i, w: Math.max(24, Math.ceil(t.w * k)), h: Math.max(20, Math.ceil(t.h * k)) }; }).sort((a, b) => b.h - a.h);
  for (const e of xep) { if (x + e.w + 4 > rong) { x = 0; y += hang + 4; hang = 0; } e.x = x; e.y = y; x += e.w + 4; hang = Math.max(hang, e.h); } const cao = Math.ceil((y + hang) / 4) * 4; if (pxDat && cao > 8192 && ds.length > 1) return null; const cv = document.createElement('canvas'); cv.width = rong; cv.height = cao; const g = cv.getContext('2d'); 
  const P = [], U = [], M = [], Z = [], bien = (t, k, v) => t.den ? Z.push(t.den.dong ?? 22.5, t.den.k, k * t.den.n, v) : Z.push(0, 0, 0, 0);   // Z : đèn soi biển buổi tối (den_pho.js)
  const veHet = () => { g.clearRect(0, 0, rong, cao); for (const { t, x, y, w, h } of xep) veTam(g, t, x, y, w, h, HINH_BIEN); }; veHet();
  for (const e of xep) { const { t, y, h } = e, x0 = e.x, w0 = e.w;
    const [A, B, C, D] = t.q, u = B.map((v, i) => v - A[i]), v = D.map((q, i) => q - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1, S = sang(n[0] / L, n[1] / L, n[2] / L), uv = [[x0 + .5, y + h - .5], [x0 + w0 - .5, y + h - .5], [x0 + w0 - .5, y + .5], [x0 + .5, y + .5]].map(([a, b]) => [a / rong, 1 - b / cao]);
    if (t.chia) { for (let i = 0; i + 1 < t.chia.length; i++) { const [a, a0, a1] = t.chia[i], [c, c0, c1] = t.chia[i + 1], X = k => uv[0][0] + (uv[1][0] - uv[0][0]) * k, W = [[a0, X(a), uv[0][1]], [c0, X(c), uv[0][1]], [c1, X(c), uv[2][1]], [a1, X(a), uv[2][1]]]; for (const k of [0, 1, 2, 0, 2, 3]) { bien(t, k % 3 ? c : a, k >> 1); P.push(...W[k][0]); U.push(W[k][1], W[k][2]); M.push(...S.map(v => Math.min(255, v * 255 * .95))); } } continue; }
    for (const k of [0, 1, 2, 0, 2, 3]) { bien(t, k % 3 ? 1 : 0, k >> 1); P.push(...t.q[k]); U.push(...uv[k]); M.push(...S.map(v => Math.min(255, v * 255 * .95))); } }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = maxAniso; if (!CHU_XONG) taiChu.then(() => { veHet(); tx.needsUpdate = true; document.dispatchEvent(new Event('nha_hinh')); }); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); geo.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(M), 3, true)); geo.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(Z), 4)); geo.computeBoundingSphere();
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
}

// ---- ảnh cửa, ảnh mặt tiền : một tờ anh.webp, một lần vẽ
const DT_NHO = typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent);   // điện thoại : tờ ảnh thu còn một nửa, đỡ bốn lần bộ nhớ card hình
function thuTo(t) { const I = t.image, c = document.createElement('canvas'); c.width = I.width >> 1; c.height = I.height >> 1; c.getContext('2d').drawImage(I, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; }
const TOS = []; export const tachAnh = ds => Array.from({ length: TO_ANH2.length + 1 }, (_, t) => ds.filter(e => (ANH[e.ten][7] || 0) === t)).filter(q => q.length);   // mỗi tờ ảnh vẽ riêng một lần
export function veAnh(ds, maxAniso = 4, xaGan = 0) {   // xaGan = 1 : trong thành phố, tờ mặt tiền bắt đầu bằng bản nhỏ, theoGan đổi sang bản nét khi lại gần
  if (!ds.length) return null; const to = ANH[ds[0].ten][7] || 0, nho = xaGan && to, CO = to ? TO_ANH2[to - 1].slice(1) : CO_ANH; let TO = nho ? 0 : TOS[to]; if (!TO) { TO = new THREE.TextureLoader().load(new URL(to ? nho ? TO_ANH2[to - 1][0].replace('.', '_nho.') : TO_ANH2[to - 1][0] : 'anh.webp', import.meta.url).href, t => { if (DT_NHO && !nho) thuTo(t); document.dispatchEvent(new Event('nha_hinh')); }); TO.colorSpace = THREE.SRGBColorSpace; TO.anisotropy = maxAniso; if (!nho) TOS[to] = TO; }
  const n = ds.length, P = new Float32Array(n * 12), U = new Float32Array(n * 8), M = new Uint8Array(n * 12), I = new Uint32Array(n * 6), Z = ds.some(e => e.den) ? new Float32Array(n * 16) : null;
  ds.forEach(({ q, ten, S, lat, u: cat, uv, den: D }, i) => { if (D) for (let j = 0; j < 4; j++) Z.set(D.k === 3 ? [D.dong, 3, D.hat, D.sang] : [D.dong ?? 22.5, D.k, (cat || [0, 1])[j % 3 ? 1 : 0] * D.n, j >> 1], (i * 4 + j) * 4); const [x, y, w, h] = ANH[ten], a = (x + 1) / CO[0], e = (x + w - 1) / CO[0], d = 1 - (y + h - 1) / CO[1], t = 1 - (y + 1) / CO[1], [v0, v1] = lat ? [e, a] : [a, e], [u0, u1] = cat ? cat.map(k => v0 + (v1 - v0) * k) : [v0, v1]; q.forEach((p, j) => { P.set(p, (i * 4 + j) * 3); M.set(S[j].map(v => Math.min(255, v * 245)), (i * 4 + j) * 3); }); U.set(uv ? uv.flatMap(([k, l]) => [a + (e - a) * k, d + (t - d) * l]) : [u0, d, u1, d, u1, t, u0, t], i * 8); I.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(M, 3, true)); if (Z) g.setAttribute('aB', new THREE.BufferAttribute(Z, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
  const M3 = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: TO, vertexColors: true, ...(to ? { alphaTest: .5, side: THREE.DoubleSide } : {}), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  if (nho) { const O = new Map(); for (let i = 0; i < n; i++) { const x = P[i * 12], z = P[i * 12 + 2]; O.set(Math.round(x / 800) + ' ' + Math.round(z / 800), [x, z]); } M3.userData.gan = { tep: TO_ANH2[to - 1][0], nho: TO, net: null, dang: 0, o: [...O.values()], maxAniso }; }
  return M3;
}
// tờ mặt tiền nét chỉ nằm trong bộ nhớ khi người chơi còn gần : dưới 90 m thì tải (tờ ở phía trước mặt, theo hướng đang đi, được ưu tiên), quá 150 m thì bỏ, giữ tối đa GIU tờ
// gửi lên card từng dải ~4 MB mỗi khung (cả các mức mipmap, đã thu nhỏ sẵn ở luồng phụ) : trước đây gửi cả tờ 4096 (~85 MB với mipmap) trong một khung, giật nửa giây
const NET_VAO = 90 / .0254, NET_RA = 150 / .0254, GIU = 6, DAI = 1 << 20; let dangTai = 0, viec = null; const camCu = { x: 0, z: 0, hx: 0, hz: 0, co: 0 };
const taoNet = (R, I, G, nua) => {   // R : renderer ; I : ImageBitmap đã lật ; trả về hàm gửi một dải, xong thì trả THREE.Texture
  const gl = R.getContext(), W = I.width, H = I.height, N = Math.floor(Math.log2(Math.max(W, H))) + 1, tx = gl.createTexture(), t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false;
  const P = R.properties.get(t); P.__webglTexture = tx; R.state.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, N, gl.SRGB8_ALPHA8, W, H);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = R.extensions.get('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(G.maxAniso, R.capabilities.getMaxAnisotropy()));
  t.userData.nua = nua; t.userData.xoa = () => { gl.deleteTexture(tx); R.properties.remove(t); };
  const muc = [], dai = []; for (let l = 0; l < N; l++) { const w = Math.max(1, W >> l), h = Math.max(1, H >> l), n = Math.max(1, Math.min(h, Math.floor(DAI / w))); muc.push(l ? createImageBitmap(I, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }) : Promise.resolve(I)); for (let y = 0; y < h; y += n) dai.push([l, y, Math.min(n, h - y)]); }
  let k = 0, loi = false; const B = new Map(); Promise.all(muc).then(M => muc.splice(0, N, ...M), () => { loi = true; });
  return () => { if (loi) return -1; if (!(muc[0] instanceof ImageBitmap) || muc.some(m => m instanceof Promise)) return 0; const [l, y, h] = dai[k], m = muc[l], key = l + ' ' + y;
    let b = B.get(key); if (b === undefined) { B.set(key, null); (h === m.height ? Promise.resolve(m) : createImageBitmap(m, 0, y, m.width, h)).then(x => B.set(key, x), () => { loi = true; }); return 0; } if (!b) return 0;   // cắt dải ở luồng phụ
    R.state.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, l, 0, y, b.width, b.height, gl.RGBA, gl.UNSIGNED_BYTE, b); if (b !== m) b.close(); B.delete(key);
    if (++k < dai.length) { const [l2, y2, h2] = dai[k], m2 = muc[l2], k2 = l2 + ' ' + y2; if (!B.has(k2)) { B.set(k2, null); (h2 === m2.height ? Promise.resolve(m2) : createImageBitmap(m2, 0, y2, m2.width, h2)).then(x => B.set(k2, x), () => { loi = true; }); } return 0; }   // cắt sẵn dải sau
    for (const m of muc) m.close(); return t; };
};
const boNet = (k, G) => { k.material.map = G.nho; G.net.userData.xoa(); G.net = null; };
export function theoGan(ds, cam) {   // ds : các lưới mặt tiền
  if (globalThis.__matNet === false) { for (const k of ds) { const G = k.userData.gan; if (G.net) boNet(k, G); } return; }   // Hiệu năng : chỉ bản nhỏ
  const R = globalThis.__game?.renderer; if (!R) return; const NUA = DT_NHO || !!globalThis.__mat2k;   // nửa : điện thoại hoặc ô « chỉ dùng 2048 »
  for (const k of ds) { const G = k.userData.gan; if (G.net && G.net.userData.nua !== NUA) boNet(k, G); }
  if (viec) { const r = viec.gui(); if (r === -1) { viec.G.dang = 0; viec = null; } else if (r) { viec.k.material.map = viec.G.net = r; viec.G.dang = 0; viec = null; } }   // mỗi khung gửi một dải
  { const dx = cam.x - camCu.x, dz = cam.z - camCu.z, l = Math.hypot(dx, dz); if (l > 40) { camCu.hx = dx / l; camCu.hz = dz / l; camCu.x = cam.x; camCu.z = cam.z; camCu.co = 1; } }   // hướng đang đi (mỗi 1 m)
  let m = null, gan = NET_VAO, so = 0; const L = [];
  for (const k of ds) { const G = k.userData.gan; let d = 1e12, bx = 0, bz = 0; for (const [x, z] of G.o) { const e = (x - cam.x) ** 2 + (z - cam.z) ** 2; if (e < d) { d = e; bx = x; bz = z; } } d = Math.sqrt(d);
    const tr = camCu.co && d > 1 ? ((bx - cam.x) * camCu.hx + (bz - cam.z) * camCu.hz) / d : 0, uu = d * (1 - .45 * tr);   // phía trước : coi như gần hơn gần một nửa
    G.uu = uu; if (G.net) { so++; L.push(k); } else if (!G.dang && uu < gan && d < NET_VAO) { m = k; gan = uu; } }
  if (so > GIU) { L.sort((a, b) => b.userData.gan.uu - a.userData.gan.uu); const k = L[0], G = k.userData.gan; if (G.uu > NET_RA * .6) boNet(k, G); }   // quá nhiều tờ nét : bỏ tờ xa nhất (phía sau)
  else for (const k of L) { const G = k.userData.gan; if (G.uu > NET_RA) { boNet(k, G); break; } }
  if (!m || dangTai || so >= GIU + 1) return; const G = m.userData.gan; G.dang = dangTai = 1;
  fetch(new URL(G.tep, import.meta.url).href).then(r => r.blob()).then(b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
    .then(I => NUA ? createImageBitmap(I, { resizeWidth: I.width >> 1, resizeHeight: I.height >> 1, resizeQuality: 'high' }).then(J => { I.close(); return J; }) : I)
    .then(I => new Promise(ok => { const cho = () => { if (viec) return setTimeout(cho, 100); viec = { gui: taoNet(R, I, G, NUA), G, k: m }; ok(); }; cho(); }), () => { setTimeout(() => { G.dang = 0; }, 8000); }).finally(() => { dangTai = 0; });
}
