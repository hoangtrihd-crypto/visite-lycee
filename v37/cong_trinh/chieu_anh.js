// Chiếu ảnh mặt tiền (ChatGPT vẽ lại) thẳng góc lên một công trình đã dựng 3D : khối, trụ, ô cửa lùi vào vẫn là hình thật, ảnh chỉ thay lớp mặt.
// const A = chieuAnh(C, new URL('./anh/ten.webp', import.meta.url).href, rong, cao)
// A.bat(b, { hang: [[z0, z1, v0, v1, [[s0, s1, u0, u1], …]], …], o: [sau nhất, trước nhất], bo }) ; … dựng … ; A.tat(b) ; cuối cùng A.dong('tên')
//   hang : từng dải ngang của tường (mét) ứng với dải nào trong tờ ảnh (điểm ảnh, v từ trên xuống ; v0 ứng với z0, v1 với z1) ; mỗi dải có các cột riêng nên lặp hay bỏ được một khoang.
//   Thành bên lấy màu mảng tường sát mép. bo : vật liệu không phủ ảnh. Tờ ảnh chỉ tải khi người chơi tới gần.
import * as THREE from 'three';
let CH = { vl: m => m, maxAniso: 4 }; export const datChieu = q => { CH = { ...CH, ...q }; };
const XA = 26000, cho = [];
export const noi = (S, U) => S.slice(1).map((s, i) => [S[i], s, U[i], U[i + 1]]);   // dãy mốc mét, dãy mốc điểm ảnh
// mặt nhà có sẵn các ô cửa lo = [[s0, s1, z0, z1]…] : mỗi ô lấy một mẩu cửa trong ảnh, tường lấy mảng tuong, dai = các cột chạy suốt chiều cao ; mẩu ảnh = [u0, u1, v trên, v dưới]
export function oCua({ l, z0, z1, lo = [], tuong, chon, dai = [] }) {
  const Z = [...new Set([z0, z1, ...lo.flatMap(q => [q[2], q[3]])])].filter(z => z >= z0 && z <= z1).sort((a, e) => a - e), [a0, a1, b0, b1] = tuong, R = [], tl = (a, e, k) => a + (e - a) * k;
  for (let i = 0; i + 1 < Z.length; i++) { const p = Z[i], q = Z[i + 1]; if (q - p < .004) continue; const m = (p + q) / 2, O = [...lo.map((L, k) => [L, chon?.(L, k)]).filter(([L, h]) => h && L[2] < m && L[3] > m), ...dai.map(([a, e, h]) => [[a, e, z0, z1], h])].sort((x, y) => x[0][0] - y[0][0]), c = []; let s = 0;
    const tu = (a, e) => { if (e - a > .004) c.push([a, e, tl(a0, a1, a / l), tl(a0, a1, e / l), tl(b1, b0, (p - z0) / (z1 - z0)), tl(b1, b0, (q - z0) / (z1 - z0))]); };
    for (const [L, h] of O) { tu(s, L[0]); c.push([L[0], L[1], h[0], h[1], tl(h[3], h[2], (p - L[2]) / (L[3] - L[2])), tl(h[3], h[2], (q - L[2]) / (L[3] - L[2]))]); s = L[1]; } tu(s, l); R.push([p, q, 0, 0, c]); }
  return R;
}
// đắp thêm từng mẩu L = [[s0, s1, z0, z1, u0, u1, v trên, v dưới]…] lên các dải có sẵn
export const va = (hang, L) => { const tl = (a, e, k) => a + (e - a) * k, R = [];
  for (const [z0, z1, v0, v1, cot] of hang) { const Z = [...new Set([z0, z1, ...L.flatMap(q => [q[2], q[3]])])].filter(z => z >= z0 && z <= z1).sort((a, e) => a - e);
    for (let i = 0; i + 1 < Z.length; i++) { const p = Z[i], q = Z[i + 1]; if (q - p < .003) continue; const m = (p + q) / 2, ok = L.filter(k => k[2] < m && k[3] > m).sort((a, e) => a[0] - e[0]), kp = (p - z0) / (z1 - z0), kq = (q - z0) / (z1 - z0); let C = cot.map(([a, e, u0, u1, w0 = v0, w1 = v1]) => [a, e, u0, u1, tl(w0, w1, kp), tl(w0, w1, kq)]);
      for (const k of ok) { const N = []; for (const c of C) { const [a, e, u0, u1, w0, w1] = c, f = s => tl(u0, u1, (s - a) / (e - a)); if (e <= k[0] || a >= k[1]) { N.push(c); continue; } if (a < k[0] - .003) N.push([a, k[0], u0, f(k[0]), w0, w1]); if (e > k[1] + .003) N.push([k[1], e, f(k[1]), u1, w0, w1]); } N.push([k[0], k[1], k[4], k[5], tl(k[7], k[6], (p - k[2]) / (k[3] - k[2])), tl(k[7], k[6], (q - k[2]) / (k[3] - k[2]))]); C = N.sort((a, e) => a[0] - e[0]); }
      R.push([p, q, 0, 0, C]); } }
  return R; };
export const dai = (Z, V, cot) => Z.slice(1).map((z, i) => [Z[i], z, V[i], V[i + 1], cot]);   // nhiều dải cùng một hàng cột
// cột riêng : mỗi cột [s0, s1, u0, u1, P] có dãy mốc cao P = [[z, v]…] của mình (ngoài dãy thì giữ mốc cuối) ; cộng thêm (du, dv) vào mọi mốc ảnh
export const cotRieng = (cot, du = 0, dv = 0) => { const Z = [...new Set(cot.flatMap(c => c[4].map(p => p[0])))].sort((a, e) => a - e), f = (P, z) => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) { const [[a, u], [e, v]] = [P[i - 1], P[i]]; return u + (v - u) * (z - a) / (e - a); } return P[P.length - 1][1]; }; return Z.slice(1).map((q, i) => [Z[i], q, 0, 0, cot.map(([a, e, u0, u1, P]) => [a, e, u0 + du, u1 + du, dv + f(P, Z[i]), dv + f(P, q)])]); };
export const hen = (c, r, tai) => cho.push({ c, r, tai });   // hẹn tải một tờ ảnh khi người chơi tới gần
export const taiGan = c => { for (let i = cho.length - 1; i >= 0; i--) { const q = cho[i]; if (Math.hypot(c.x - q.c.x, c.z - q.c.z) < q.r + XA) { cho.splice(i, 1); q.tai(); } } };
const cat = (P, k, v, d) => { const R = []; for (let i = 0; i < P.length; i++) { const a = P[i], e = P[(i + 1) % P.length], x = (a[k] - v) * d, y = (e[k] - v) * d; if (x >= 0) R.push(a); if ((x > 0 && y < 0) || (x < 0 && y > 0)) { const t = x / (x - y); R.push(a.map((q, j) => q + (e[j] - q) * t)); } } return R; };
export function chieuAnh(C, url, rong, cao, { trong = 0, lap = 0 } = {}) {   // trong = 1 : tờ ảnh có chỗ trong suốt
  const P = [], U = [], K = [], I = [], sang = C.sang, cu = new Map();
  const ep = (v, a, e) => v < a ? a : v > e ? e : v;
  function bat(b, { hang, o = [-9, 9], bo = null, toi = 1 }) {
    tat(b); const g = b.goc.slice(), r = b.rs.slice(), n = b.ro.slice(), t = b.tl, goc = b.mat; cu.set(b, goc);
    hang = [...hang].sort((a, e) => a[0] - e[0]); const H = hang.map(([z0, z1, v0, v1, c], i) => ({ z0, z1, v0, v1, a: i ? z0 : -1e4, e: i + 1 < hang.length ? hang[i + 1][0] : 1e4, c: c.map(([s0, s1, u0, u1, w0 = v0, w1 = v1], j) => ({ s0, s1, u0, u1, w0, w1, a: j ? s0 : -1e4, e: j + 1 < c.length ? c[j + 1][0] : 1e4 })) }));
    const uu = (q, s) => (q.u0 + (q.u1 - q.u0) * ep((s - q.s0) / (q.s1 - q.s0), 0, 1)) / rong, vv = (h, c, z) => 1 - (c.w0 + (c.w1 - c.w0) * ep((z - h.z0) / (h.z1 - h.z0), 0, 1)) / cao;
    b.mat = (A, B, D, E, m, uv, sm = 1, lat) => {
      if (bo?.(m, A, D)) return goc.call(b, A, B, D, E, m, uv, sm, lat);
      const Q = [A, B, D, E].map(q => { const p = b.ra(...q), x = (p[0] - g[0]) / t, y = (p[1] - g[1]) / t, z = (p[2] - g[2]) / t; return [x * r[0] + y * r[1] + z * r[2], y, x * n[0] + y * n[1] + z * n[2]]; });
      const a = [0, 1, 2].map(i => Q[2][i] - Q[0][i]), e = [0, 1, 2].map(i => Q[3][i] - Q[1][i]); let ns = a[1] * e[2] - a[2] * e[1], nz = a[2] * e[0] - a[0] * e[2], no = a[0] * e[1] - a[1] * e[0]; const L = Math.hypot(ns, nz, no);
      // khung phải thuận tay : (s, z, o)
      if (L < 1e-8) return; ns /= L; nz /= L; no /= L; const om = (Q[0][2] + Q[2][2]) / 2;
      if (om < o[0] || om > o[1] || no < -.3) return goc.call(b, A, B, D, E, m, uv, sm, lat);
      const truoc = no > .4, ngang = !truoc && Math.abs(nz) > .6, S = sang(r[0] * ns + n[0] * no, nz, r[2] * ns + n[2] * no).map(v => Math.min(255, v * 250 * sm * toi * (ngang && nz < 0 ? .75 : 1)));
      const ve = (G, uvt) => { if (G.length < 3) return; const k = P.length / 3; for (const q of G) { P.push(...[0, 1, 2].map(i => g[i] + (r[i] * q[0] + n[i] * q[2] + (i === 1 ? q[1] : 0)) * t)); U.push(...uvt(q)); K.push(...S); } for (let i = 1; i + 1 < G.length; i++) I.push(k, k + i, k + i + 1); };
      const lech = .07, smin = Math.min(...Q.map(q => q[0])), smax = Math.max(...Q.map(q => q[0])), zm = (Q[0][1] + Q[2][1]) / 2, zc = zm - Math.sign(nz) * lech, sc = (smin + smax) / 2 - Math.sign(ns) * lech;
      for (const h of H) { if (ngang) { if (zc < h.a || zc >= h.e) continue; for (const c of h.c) { if (smax <= c.a || smin >= c.e) continue; ve(cat(cat(Q, 0, c.a, 1), 0, c.e, -1), q => [uu(c, q[0]), vv(h, c, zc - Math.sign(nz) * Math.abs(q[2] % .3))]); } continue; }
        let G = Q; if (h.a > -1e4) G = cat(G, 1, h.a, 1); if (h.e < 1e4) G = cat(G, 1, h.e, -1); if (G.length < 3) continue;
        if (truoc) for (const c of h.c) { if (smax <= c.a || smin >= c.e) continue; ve(cat(cat(G, 0, c.a, 1), 0, c.e, -1), q => [uu(c, q[0]), vv(h, c, q[1])]); }
        else { const c = h.c.find(c => sc >= c.a && sc < c.e) || h.c[0]; ve(G, q => [uu(c, sc - Math.sign(ns) * Math.abs(q[2] % .3)), vv(h, c, q[1])]); } }
    };
  }
  // chỉ phủ ảnh lên các tấm kính (kinh_o) : mỗi tấm một mẩu cửa [u0, u1, v trên, v dưới] ; khung, tường giữ như cũ
  function batO(b, chon, loai = 'kinh_o', toi = 1) { tat(b); const goc = b.mat; let k = 0; cu.set(b, goc); b.mat = (A, B, D, E, m, uv, sm = 1, lat) => { if (m[0] !== loai) return goc.call(b, A, B, D, E, m, uv, sm, lat); const h = chon(Math.abs(B[0] - A[0]) / Math.max(.01, E[1] - A[1]), k++, A, D); if (!h) return goc.call(b, A, B, D, E, m, uv, sm, lat);
    const Q = [A, B, D, E].map(q => b.ra(...q)), a = [0, 1, 2].map(i => Q[2][i] - Q[0][i]), e = [0, 1, 2].map(i => Q[3][i] - Q[1][i]), n = [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]], L = Math.hypot(...n) || 1, S = sang(...n.map(v => v / L)).map(v => Math.min(255, v * 250 * sm * toi)), i0 = P.length / 3; [[h[0], h[3]], [h[1], h[3]], [h[1], h[2]], [h[0], h[2]]].forEach(([u, v], i) => { P.push(...Q[i]); U.push(u / rong, 1 - v / cao); K.push(...S); }); I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); }; }
  // một tấm bốn góc G (khung của b, ngược chiều kim đồng hồ nhìn từ ngoài) với mẩu ảnh [u0, u1, v trên, v dưới]
  function manh(b, G, [u0, u1, vt, vd], toi = 1) { const Q = G.map(q => b.ra(...q)), a = [0, 1, 2].map(i => Q[2][i] - Q[0][i]), e = [0, 1, 2].map(i => Q[3][i] - Q[1][i]), n = [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]], L = Math.hypot(...n) || 1, S = sang(...n.map(v => v / L)).map(v => Math.min(255, v * 250 * toi)), k = P.length / 3; [[u0, vd], [u1, vd], [u1, vt], [u0, vt]].forEach(([u, v], i) => { P.push(...Q[i]); U.push(u / rong, 1 - v / cao); K.push(...S); }); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  // mái : mọi tấm có vật liệu được chọn lấy tờ ảnh lặp lại theo uv của chính tấm đó
  function lop(b, dung) { const goc = b.mat; b.mat = (A, B, D, E, m, uv, sm = 1, lat) => { if (!uv || !dung(m)) return goc.call(b, A, B, D, E, m, uv, sm, lat); const Q = [A, B, D, E].map(q => b.ra(...q)), a = [0, 1, 2].map(i => Q[2][i] - Q[0][i]), e = [0, 1, 2].map(i => Q[3][i] - Q[1][i]), n = [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]], L = Math.hypot(...n) || 1, S = sang(...n.map(v => v / L)).map(v => Math.min(255, v * 250 * sm)), k = P.length / 3; uv.forEach(([u, v], i) => { P.push(...Q[i]); U.push(u / rong, v / cao); K.push(...S); }); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }; }
  const tat = b => { if (cu.has(b)) { b.mat = cu.get(b); cu.delete(b); } };
  const dong = ten => { if (!P.length) return; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); G.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(K), 3, true)); G.setIndex(I); G.computeBoundingSphere();
    const t = new THREE.DataTexture(new Uint8Array([190, 188, 182, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; const v = CH.vl(new THREE.MeshBasicMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, alphaTest: trong ? .5 : 0 }), 1), a = new THREE.Mesh(G, v); a.name = ten; C.them(a);
    cho.push({ c: G.boundingSphere.center, r: G.boundingSphere.radius, tai: () => new THREE.TextureLoader().load(url, x => { x.colorSpace = THREE.SRGBColorSpace; if (lap) x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = Math.min(8, CH.maxAniso); v.map = x; document.dispatchEvent(new Event('nha_hinh')); }) }); };
  return { bat, batO, manh, lop, tat, dong };
}
