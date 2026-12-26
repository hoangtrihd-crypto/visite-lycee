// Vỉa hè trước các cổng lớn : cắt gạch, uốn gờ hai bên, trải nhựa vào tận cổng ; và cây cổ thụ thân to, nghiêng.
// Dùng chung cho nhà thờ và Uỷ ban cũ (26/12/2026). Mọi toạ độ là toạ độ map.
import * as THREE from 'three';
import { langTru } from '../canh_nong.js';
import { HE, PHO } from '../via_he.js';
const M = 39.37;
export const dt = p => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2, xuoi = p => dt(p) < 0 ? [...p].reverse() : p;
// phần của đa giác lồi p nằm bên trái (k = 1) hay bên phải (k = -1) của đường a → b
export const nua = (p, a, b, k) => { const f = q => k * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])), o = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length], u = f(q), v = f(r); if (u >= 0) o.push(q); if (u * v < 0) { const t = u / (u - v); o.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } }); return o; };
// khoét đa giác lồi L khỏi danh sách tam giác phẳng [x0, y0, x1, y1, x2, y2, …]
function khoet(ds, L) {
  const o = [], X = L.map(q => q[0]), Y = L.map(q => q[1]), h = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
  for (let i = 0; i < ds.length; i += 6) { const t = [ds[i], ds[i + 1], ds[i + 2], ds[i + 3], ds[i + 4], ds[i + 5]], tx = [t[0], t[2], t[4]], ty = [t[1], t[3], t[5]]; if (Math.max(...tx) < h[0] || Math.min(...tx) > h[1] || Math.max(...ty) < h[2] || Math.min(...ty) > h[3]) { for (const v of t) o.push(v); continue; }
    let trong = xuoi([[t[0], t[1]], [t[2], t[3]], [t[4], t[5]]]); const ra = []; for (let k = 0; k < L.length && trong.length > 2; k++) { const a = L[k], b = L[(k + 1) % L.length], n = nua(trong, a, b, -1); if (n.length > 2 && Math.abs(dt(n)) > .5) ra.push(n); trong = nua(trong, a, b, 1); }
    if (trong.length < 3 || Math.abs(dt(trong)) < .5) { for (const v of t) o.push(v); continue; }
    for (const p of ra) for (let k = 1; k + 1 < p.length; k++) o.push(...p[0], ...p[k], ...p[k + 1]); }
  return o;
}
// cung gờ : từ điểm P trên gờ, vòng theo góc C, vào điểm Q sát cổng
export const cungGo = (P, C, Q, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; return [P[0] * a + C[0] * b + Q[0] * c, P[1] * a + C[1] * b + Q[1] * c]; });
// mở lối xe giữa hai cung E, W (cùng số điểm, đi từ gờ vào cổng). Trả về khối va chạm của đoạn dốc.
export function moLoiXe(V, E, W) {
  // kéo đầu hai cung tới đúng bó vỉa đang có (cách dưới 4 m), phần sát cổng đứng yên
  { let m = null; for (const p of V.bo) { const g = q => { let r = [9e9]; for (let j = 0; j + 3 < p.length; j += 2) { const a = p[j], b = p[j + 1], u = p[j + 2] - a, v = p[j + 3] - b, t = Math.max(0, Math.min(1, ((q[0] - a) * u + (q[1] - b) * v) / (u * u + v * v || 1))), d = Math.hypot(a + u * t - q[0], b + v * t - q[1]); if (d < r[0]) r = [d, a + u * t - q[0], b + v * t - q[1]]; } return r; }, e = g(E[0]), w = g(W[0]), d = Math.max(e[0], w[0]); if (d < 160 && (!m || d < m.d)) m = { d, e, w }; }
    if (m) { const keo = (Q, r) => Q.map((q, i) => { const k = 1 - (i / (Q.length - 1)) ** 2; return [q[0] + r[1] * k, q[1] + r[2] * k]; }); E = keo(E, m.e); W = keo(W, m.w); } }
  const n = E.length - 1, o4 = i => xuoi([E[i], E[i + 1], W[i + 1], W[i]]), O = Array.from({ length: n }, (_, i) => o4(i)), trong = (x, y) => O.some(p => p.every((a, i) => { const b = p[(i + 1) % 4]; return (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0; }));
  for (const L of O) { for (const k in V.he) V.he[k] = khoet(V.he[k], L); for (const e of V.xam || []) e[1] = khoet(e[1], L); for (const e of V.lat || []) e[2] = khoet(e[2], L); }
  if (V.vang) V.vang = V.vang.flatMap(e => { const [x, y, a, b] = e, l = Math.hypot(a - x, b - y), k = Math.max(1, Math.ceil(l / 12)); if (Math.hypot((x + a) / 2 - E[0][0], (y + b) / 2 - E[0][1]) > 900) return [e]; return Array.from({ length: k }, (_, i) => [x + (a - x) * i / k, y + (b - y) * i / k, x + (a - x) * (i + 1) / k, y + (b - y) * (i + 1) / k]); }).filter(([x, y, a, b]) => !trong((x + a) / 2, (y + b) / 2));
  O.slice(0, -1).forEach(p => V.duong.push(...p[0], ...p[1], ...p[2], ...p[0], ...p[2], ...p[3]));
  (V.doc ||= []).push([E[n - 1], W[n - 1], W[n], E[n]]);   // đoạn cuối dốc lên mặt sân
  // gờ : cắt đường gờ giữa hai cung rồi nối hai cung vào
  let tot = null; V.bo.forEach((p, i) => { const gan = q => { let r = [9e9, 0]; for (let j = 0; j + 3 < p.length; j += 2) { const a = p[j], b = p[j + 1], u = p[j + 2] - a, v = p[j + 3] - b, t = Math.max(0, Math.min(1, ((q[0] - a) * u + (q[1] - b) * v) / (u * u + v * v || 1))), d = Math.hypot(a + u * t - q[0], b + v * t - q[1]); if (d < r[0]) r = [d, j / 2 + t]; } return r; }, e = gan(E[0]), w = gan(W[0]), d = Math.max(e[0], w[0]); if (d < 40 && (!tot || d < tot.d)) tot = { d, i, e: e[1], w: w[1] }; });
  if (!tot) { console.warn('lối xe : không thấy gờ'); return []; }
  const p = V.bo[tot.i], [A, B, t0, t1] = tot.e < tot.w ? [E, W, tot.e, tot.w] : [W, E, tot.w, tot.e]; V.bo.splice(tot.i, 1, [...p.slice(0, Math.floor(t0) * 2 + 2), ...A.flat()], [...[...B].reverse().flat(), ...p.slice(Math.floor(t1) * 2 + 2)]);
  return [langTru({ p: O[n - 1], z: [PHO - 40, (HE + PHO) / 2] })];
}
export function dungDoc(V, luoi, mat, ti) { const p = [], u = []; for (const q of V.doc || []) { const z = [PHO, PHO, HE + .45, HE + .45], s = dt(q) > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of s) { p.push(q[i][0], z[i], -q[i][1]); u.push(q[i][0] / ti, q[i][1] / ti); } } if (p.length) luoi(new Float32Array(p), mat, new Float32Array(u)); }
// ---- cây cổ thụ : lấy mẫu cây thật, làm thân to ra và uốn nghiêng. { x, y, mau, cao, tan, day, nghieng: [x, y] m ở ngọn, than: hệ số thân ở gốc, vo: màu vỏ, la: màu lá, xoay }
// vỏ cây già : rãnh dọc nứt sâu, mảng sần, địa y nhạt
function voGia(an) { const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); let h = 77; const R = () => (h = h * 16807 % 2147483647) / 2147483647; g.fillStyle = '#5a4f47'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { const x = R() * S, y = R() * S, w = 3 + R() * 9, l = 10 + R() * 34; g.fillStyle = `rgba(${['122,108,96', '96,84,74', '70,61,54', '138,126,112'][i % 4]},${.25 + R() * .4})`; g.fillRect(x, y, w, l); g.fillStyle = 'rgba(28,23,20,.55)'; g.fillRect(x + w, y, 1.5 + R() * 2, l * 1.1); if (i % 3 === 0) g.fillRect(x, y + l, w, 1.5); }
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(150,152,132,${.08 + R() * .16})`; g.beginPath(); g.ellipse(R() * S, R() * S, 8 + R() * 26, 6 + R() * 18, R() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t; }
export function dungCayGia(V, ds, { vl, them, maxAniso = 4 }) {
  const T = V.mauThat; if (!T) return; const { mau, bin, la } = T, mT = vl(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 1), mL = vl(new THREE.MeshBasicMaterial({ map: la, vertexColors: true, alphaTest: .35, side: THREE.DoubleSide }), 1.1);
  const uon = h => Math.sin(Math.min(1, h / .5) * Math.PI / 2) * .72 + h * .28;
  for (const c of ds) if (c.R) { const n = 22, H = c.dai / c.cao, k = 16, p = [], u = [], col = [], ix = []; for (let j = 0; j <= k; j++) { const h = H * (j / k) ** 1.4, t = uon(h), z = h * c.cao; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, f = Math.max(0, 1 - z / 1.3) ** 2, r = c.R * (1 - .42 * j / k) * (1 + .07 * Math.sin(a * 3 + z * .8) + .04 * Math.sin(a * 7 - z)) + f * (.2 + .24 * Math.max(0, Math.sin(a * 5 + .6)));   // thân có múi, rễ nổi
        p.push(c.x + (Math.cos(a) * r + c.nghieng[0] * t) * M, HE - 2 + z * M, -(c.y + (Math.sin(a) * r + c.nghieng[1] * t) * M)); u.push(i / n * 3, z / 1.4); const s = (.78 + .22 * Math.cos(a - .9)) * (.82 + .18 * Math.min(1, z / .8)); col.push(s, s * .98, s * .95); if (i < n && j < k) { const q = j * (n + 1) + i; ix.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeBoundingSphere(); const I = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ map: voGia(maxAniso), vertexColors: true, side: THREE.DoubleSide }), 1.1)); I.name = 'cay_gia_vo'; them(I, 14000, g.boundingSphere); }
  for (const c of ds) { const m = mau[c.mau]; if (!m) continue; const ky = m.D * M * c.cao / m.cao, kx = m.D * M * c.tan / m.tan, co = Math.cos(c.xoay || 0), si = Math.sin(c.xoay || 0);
    [m.than, m.la].forEach((r, j) => { let n = r[r.length - 1]; if (j) n = Math.round(n / 12 * [.45, .72, 1][c.day]) * 12; const P = new THREE.BufferAttribute(new Int16Array(bin, r[0], n * 3), 3, true), K = new Uint8Array(bin, r[j ? 2 : 1], n * 3), p = new Float32Array(n * 3), k = new Uint8Array(n * 3), mm = j ? c.la : c.vo;
      for (let i = 0; i < n; i++) { const h = P.getY(i) * m.D / m.cao, X = P.getX(i), Z = P.getZ(i), r0 = Math.hypot(X, Z) * m.D, w = !j && r0 < .9 ? 1 + (c.than - 1) * Math.max(0, 1 - h / .42) + Math.max(0, 1 - h / .045) * .55 : 1, x = X * kx, z = Z * kx, t = uon(h);   // gốc to dần, rễ xoè ; nghiêng mạnh ở nửa dưới
        p[i * 3] = c.x + (x * co - z * si) * w + c.nghieng[0] * M * t; p[i * 3 + 1] = HE - 2 + P.getY(i) * ky; p[i * 3 + 2] = -(c.y + (x * si + z * co) * w + c.nghieng[1] * M * t); for (let q = 0; q < 3; q++) k[i * 3 + q] = Math.min(255, K[i * 3 + q] * mm[q]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(k, 3, true)); if (j) g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bin, r[1], n * 2), 2, true)); g.computeBoundingSphere(); const I = new THREE.Mesh(g, j ? mL : mT); I.name = j ? 'cay_gia_la' : 'cay_gia_than'; them(I, 14000, g.boundingSphere); }); }
}
