// Mái ngói cong góc kiểu đình chùa, dùng chung (rút từ hong_quang.js) : const { maiDao, thanhXien, daoCuon } = boMai(b)
export function boMai(b) {
  const son = m => ['son', m];
  const maiDao = (w, sau, z, h, m, { ra = .7, cong = .35, noc = son('#6f7a88'), thu = 1, diem = son('#e9dcb4'), bo = .16 } = {}) => {
    const a = -ra, e = w + ra, p = ra, q = -sau - ra, k = Math.min(e - a, p - q) / 2 * thu, ngang = e - a >= p - q, y = (p + q) / 2, x = (a + e) / 2, R = ngang ? [[a + k, y], [e - k, y]] : [[x, q + k], [x, p - k]];
    const [L0, L1] = R, G = [[a, p], [e, p], [e, q], [a, q]], NOC = ngang ? [[L0, L1], [L1, L1], [L1, L0], [L0, L0]] : [[L1, L1], [L1, L0], [L0, L0], [L0, L1]], n = 8, v3 = [0, .35, .7, 1];
    const diemM = (i, t, v) => { const A = G[i], B = G[(i + 1) % 4], [Cc, Dd] = NOC[i], f = Math.abs(2 * t - 1) ** 5 * (1 - v) ** 2, X = A[0] + (B[0] - A[0]) * t, Y = A[1] + (B[1] - A[1]) * t, U = Cc[0] + (Dd[0] - Cc[0]) * t, S = Cc[1] + (Dd[1] - Cc[1]) * t; return [X + (U - X) * v, z + h * (.72 * v + .28 * v * v) + cong * f, Y + (S - Y) * v]; };
    b.hop(a + .06, e - .06, z - .2, z + .01, q + .06, p - .06, diem, '');
    for (let i = 0; i < 4; i++) { const l = Math.hypot(G[(i + 1) % 4][0] - G[i][0], G[(i + 1) % 4][1] - G[i][1]) / 1.2; for (let r = 0; r < 3; r++) for (let j = 0; j < n; j++) { const [t0, t1, u, v] = [j / n, (j + 1) / n, v3[r], v3[r + 1]], P = [diemM(i, t0, u), diemM(i, t1, u), diemM(i, t1, v), diemM(i, t0, v)], H = Math.hypot(k, h) / 1.2; b.mat(...P, m, [[t0 * l, u * H], [t1 * l, u * H], [t1 * l, v * H], [t0 * l, v * H]]); }
      for (let j = 0; j < n; j++) { const A = diemM(i, j / n, 0), B = diemM(i, (j + 1) / n, 0), d = i % 2 ? 0 : 0; b.mat([A[0], A[1] - .14, A[2] + d], [B[0], B[1] - .14, B[2] + d], B, A, noc); }
      for (let r = 0; r < 3; r++) { const A = diemM(i, 0, v3[r]), B = diemM(i, 0, v3[r + 1]); thanhXien(A, B, bo * .5, noc); } }
    const Z = z + h; if (ngang) b.hop(L0[0] - .1, L1[0] + .1, Z - .05, Z + bo * 1.9, y - bo * .6, y + bo * .6, noc, 'd'); else b.hop(x - bo * .6, x + bo * .6, Z - .05, Z + bo * 1.9, L0[1] - .1, L1[1] + .1, noc, 'd');
    return { goc: G.map((g, i) => diemM(i, 0, 0)), noc: R, z: Z + bo * 1.9 };
  };
  // thanh vuông nối hai điểm bất kì
  const thanhXien = (A, B, r, m) => { const d = B.map((v, i) => v - A[i]), l = Math.hypot(...d), n = Math.hypot(d[0], d[2]) || 1e-6, u = [-d[2] / n * r, 0, d[0] / n * r], k = [-(d[0] / l) * (d[1] / n) * r, n / l * r, -(d[2] / l) * (d[1] / n) * r], c = (P, i, j) => P.map((v, q) => v + u[q] * i + k[q] * j), G = [[1, -1], [1, 1], [-1, 1], [-1, -1]]; G.forEach(([i, j], q) => { const [x, y] = G[(q + 1) % 4]; b.mat(c(A, x, y), c(A, i, j), c(B, i, j), c(B, x, y), m); }); };
  // đầu đao cuộn : ba khúc cong dần lên, dir = [ds, do] hướng ra góc
  const daoCuon = ([x, z, o], k, [u, v], m) => { let P = [x - u * .2 * k, z - .05 * k, o - v * .2 * k], a = .2; for (let i = 0; i < 5; i++) { const l = .22 * k, Q = [P[0] + u * l * Math.cos(a), P[1] + l * Math.sin(a), P[2] + v * l * Math.cos(a)]; thanhXien(P, Q, .075 * k * (1 - i * .13), m); P = Q; a += .62; } };
  return { maiDao, thanhXien, daoCuon };
}
