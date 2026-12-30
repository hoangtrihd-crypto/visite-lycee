// Đường Thanh Niên trước cổng trường (anh LE 30/12/2026) : đường đôi chạy liên tục như thật, hè mới phía hồ, công viên bờ hồ hẹp lại.
// Map trường (v14) dùng chung với các bản cũ nên không sửa tệp : lúc tải thì bỏ mặt đường, hè, cỏ cũ trong dải x = 1192 … mep, rồi dựng hình của tp/truoc_cong.json (outils/thanh_pho/truoc_cong.py).
// Thuộc khu trường : có mặt cả khi chưa tải thành phố.
import { MOI } from './ban.js';   // chỉ ở bản /v38/
import * as NAN from './nan_truong.js';
export const { nx, nanTam } = NAN;
import * as THREE from 'three';
import { dungVia, khoiVia, PHO, HE } from './via_he.js';
import { dungCot, khoiCot, diemDen } from './cot.js';
import { ganBong } from './bong_pho.js';
import { ganDen } from './den_pho.js';
const W = 1192, E = 1885, NAM = -5302, BAC = 7604, MAT = 34;      // MAT : chỉ bỏ mặt phẳng dưới đất, không quá độ cao này
// ghế đá, bồn hoa, bàn ghế của bờ hồ đứng trong dải : [x0, x1, y0, y1, dời x, dời y] ; null : bỏ
const DOI = [[1755, 1845, 700, 745, 267, 130], [1755, 1845, 540, 575, 267, -130], [1935, 2025, 700, 745, 84, 0], [1935, 2025, 540, 575, 84, 0], [1945, 2030, 2340, 2420, 60, 0], [1970, 2050, -510, -430, 45, 0], [1995, 2075, 1260, 1340, 20, 0], [1705, 1915, 560, 590, null], [1705, 1915, 690, 716, null]];
const TRONG = (x, y, [a, b, c, d]) => x >= a && x <= b && y >= c && y <= d;
let D = null;
export async function tai() { if (!MOI || D) return; const r = await fetch('tp/truoc_cong.json'); if (!r.ok) throw new Error('truoc_cong.json : ' + r.status); D = await r.json(); NAN.dat(D.nan); }

// mặt nhựa và mặt hè mới (tam giác phẳng) : cho cay_cho.js soát chỗ đứng của cây
export const mat = () => D ? { duong: D.nhua.map(e => e[2]), he: [...D.lat.map(e => e[2]), D.dao.vien || [], D.dao.co || []] } : { duong: [], he: [] };
// sửa map vừa tải ; trả về { buf, bo } : buf = dữ liệu (thêm các mảnh cắt ở mép), bo : nhóm → tam giác phải bỏ
export function suaHinh(meta, buf) {
  if (!MOI) return { buf, bo: new Map() };
  const bo = new Map(), X = D.mep, them = [];
  meta.groups.forEach(g => {
    if (g.tex === 'R4_WATER') return; const n = g.count, o = g.offset, P = new Float32Array(buf, o, n * 3), dau = new Uint8Array(n / 3); let co = 0;
    if (g.lod) { let t = 0; for (const [k, c] of g.runs) { const q = D.cay[k], [cx, , cz] = meta.lodc[k], vit = cx > 1560 && cx < 1600 && Math.abs(-cz - 1831) < 20, d = vit ? [375, 0, -4] : q;
      if (q === null) { dau.fill(1, t, t + c); co = 1; } else if (d) for (let v = t * 3; v < (t + c) * 3; v++) { P[v * 3] += d[0]; P[v * 3 + 1] += d[2] || 0; P[v * 3 + 2] -= d[1]; } t += c; } if (co) bo.set(g, dau); return; }
    const U = new Float32Array(buf, o + 12 * n, n * 2), N = new Int8Array(buf, o + 20 * n, n * 4), L = new Float32Array(buf, o + 24 * n, n * 2), Q = [];
    const vat = g.model || g.tex.startsWith('R14_');
    for (let t = 0; t < n / 3; t++) {
      const i = t * 9, x = [P[i], P[i + 3], P[i + 6]], y = [-P[i + 2], -P[i + 5], -P[i + 8]], x0 = Math.min(...x), x1 = Math.max(...x), ym = (y[0] + y[1] + y[2]) / 3; if (x1 < W - .1 || x0 > X + 90 || ym < NAM || ym > BAC) continue;
      const h = Math.max(P[i + 1], P[i + 4], P[i + 7]);
      if (vat && h > 32.2 || g.model) { const m = DOI.find(m => [0, 1, 2].every(j => TRONG(x[j], y[j], m))); if (m) { if (m[4] === null) { dau[t] = co = 1; } else for (let j = 0; j < 9; j += 3) { P[i + j] += m[4]; P[i + j + 2] -= m[5]; } continue; } }
      if (g.model) { if (x0 > W + 60 && (x0 + x1) / 2 < X) dau[t] = co = 1; continue; }
      if (h > MAT || x0 < W - .1 || x0 > X - .01) continue;
      dau[t] = co = 1; if (x1 < X + .01) continue;
      // tam giác vắt qua mép : giữ phần phía hồ
      const v = [0, 1, 2].map(j => { const k = t * 3 + j; return [P[k * 3], P[k * 3 + 1], P[k * 3 + 2], U[k * 2], U[k * 2 + 1], L[k * 2], L[k * 2 + 1], N[k * 4], N[k * 4 + 1], N[k * 4 + 2]]; }), r = [];
      v.forEach((a, j) => { const b = v[(j + 1) % 3]; if (a[0] >= X) r.push(a); if ((a[0] >= X) !== (b[0] >= X)) { const k = (X - a[0]) / (b[0] - a[0]); r.push(a.map((w, e) => w + (b[e] - w) * k)); } });
      for (let j = 1; j + 1 < r.length; j++) Q.push(r[0], r[j], r[j + 1]);
    }
    if (co) bo.set(g, dau); if (Q.length) them.push([g, Q]);
  });
  for (const [k, q] of Object.entries(D.cay)) if (q) { meta.lodc[k][0] += q[0]; meta.lodc[k][2] -= q[1]; }
  meta.lodc.forEach(c => { if (c[0] > 1560 && c[0] < 1600 && Math.abs(-c[2] - 1831) < 20) c[0] += 375; });
  let s = buf.byteLength + 3 & ~3; const moi = new Uint8Array(s + them.reduce((a, [, q]) => a + q.length * 32, 0)); moi.set(new Uint8Array(buf));
  for (const [g, q] of them) { const n = q.length, P = new Float32Array(moi.buffer, s, n * 3), U = new Float32Array(moi.buffer, s + 12 * n, n * 2), N = new Int8Array(moi.buffer, s + 20 * n, n * 4), L = new Float32Array(moi.buffer, s + 24 * n, n * 2);
    q.forEach((v, i) => { P.set(v.slice(0, 3), i * 3); U.set(v.slice(3, 5), i * 2); L.set(v.slice(5, 7), i * 2); N.set(v.slice(7), i * 4); }); meta.groups.push({ ...g, offset: s, count: n }); s += n * 32; }
  return { buf: moi.buffer, bo };
}
// va chạm cũ : bỏ sàn hè, lùi sàn công viên về mép mới, dời ghế
export function suaKhoi(b, n, bI, bStart, planes, boKhoi) {
  if (!MOI) return;
  for (let i = 0; i < n; i++) { const [x0, y0, z0, x1, y1, z1] = b.subarray(i * 7, i * 7 + 6); if (x0 > x1 || x1 < W + 1 || x0 > D.mep + 90 || y1 < NAM || y0 > BAC || y1 - y0 > 9000 || z1 > 80 || z0 < -1) continue;
    const mat = f => { for (let j = bStart[i]; j < bStart[i] + bI[i * 7 + 6]; j++) f(planes.subarray(j * 4, j * 4 + 4)); };
    if (z0 > 31) { const m = DOI.find(m => m[4] !== null && TRONG(x0, y0, m) && TRONG(x1, y1, m)); if (m) { b[i * 7] += m[4]; b[i * 7 + 3] += m[4]; b[i * 7 + 1] += m[5]; b[i * 7 + 4] += m[5]; mat(q => { q[3] += q[0] * m[4] + q[1] * m[5]; }); } continue; }
    if (z1 > MAT || x0 < E - 400) continue;
    if (x1 < D.mep) boKhoi(i); else if (x0 < D.mep) { b[i * 7] = D.mep; mat(q => { if (q[0] < -.99) q[3] = -D.mep; }); }
  }
}
const hop = (x0, y0, x1, y1, z) => [[x0, y0, -50], [x1, y1, z], [[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z], [0, 0, -1, 50]]];
export function khoi() {
  if (!MOI) return [];
  const K = []; for (let y = NAM; y < BAC; y += 1500) K.push(...NAN.nanKhoi(...hop(W + 340, y, D.mep + 1, Math.min(BAC, y + 1500), PHO)));
  return [...K, ...khoiVia({ he: {}, lat: D.lat, dao: D.dao, cay: [] }), ...khoiCot({ cot: D.cot }, HE)];
}
// sau cùng, khi các bước khác đã nhận ra khối theo chỗ cũ : dịch khối của map ; trả về các khối cắt khúc để thêm vào
export function nanKhoi(b, n, bI, bStart, planes, boKhoi) {
  const them = []; if (!MOI) return them;
  for (let i = 0; i < n; i++) { const q = b.subarray(i * 7, i * 7 + 6); if (q[0] > q[3]) continue; const mat = []; for (let j = bStart[i]; j < bStart[i] + bI[i * 7 + 6]; j++) mat.push([...planes.subarray(j * 4, j * 4 + 4)]);
    const r = NAN.nanKhoi([...q.subarray(0, 3)], [...q.subarray(3, 6)], mat); if (!r) continue;
    if (r.length > 1) { boKhoi(i); them.push(...r); } else { q.set([...r[0][0], ...r[0][1]]); r[0][2].forEach((m, j) => planes.set(m, (bStart[i] + j) * 4)); } }
  return them;
}
export const den = () => D ? D.cot.flatMap(diemDen) : [];      // bóng đèn đường, cho den_pho.js
export function dung({ patchPost, HO_BO, sunDir, maxAniso }) {
  const nhom = new THREE.Group(); nhom.name = 'truoc_cong'; if (!MOI) return nhom; const nen = [.5, .53, .58], nang = [.5, .44, .33], M = 39.37;
  const sang = (x, y, z) => { const k = Math.max(0, x * sunDir[0] + y * sunDir[1] + z * sunDir[2]); return nen.map((v, i) => v + nang[i] * k); };      // như thanh_pho.js
  const vl = (m, k, lui) => { m.toneMapped = false; if (lui) { m.polygonOffset = true; m.polygonOffsetFactor = lui; m.polygonOffsetUnits = lui * 4; } ganDen(ganBong(m)); patchPost(m); m.userData.k = k; HO_BO.push(m); return m; };
  const them = m => { m.matrixAutoUpdate = false; nhom.add(m); };
  const luoi = (pos, mat, uv) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); them(m); return m; };
  const phang = (a, z, mat, ti) => { const n = a.length / 2; if (!n) return; const p = new Float32Array(n * 3), u = ti && new Float32Array(n * 2); for (let i = 0; i < n; i++) { p.set([a[i * 2], z, -a[i * 2 + 1]], i * 3); if (u) u.set([a[i * 2] / ti, -a[i * 2 + 1] / ti], i * 2); } luoi(p, mat, u); };
  dungVia({ ...D, xam: [], vang: [], cay: [], that: [] }, { vl, phang, luoi, maxAniso, O: 3000, them });
  { // viền bê tông giữa hè mới và cỏ công viên
    const X = y => nx(D.mep, y), p = [], q = (a, b, c, d) => { for (const e of [a, b, c, a, c, d]) p.push(e[0], e[1], -e[2]); };
    for (let y = NAM; y < BAC; y += 160) { const y1 = Math.min(BAC, y + 160), x = X(y), z = X(y1); q([z, 22, y1], [x, 22, y], [x, 33, y], [z, 33, y1]); q([x, 33, y], [x + 6, 33, y], [z + 6, 33, y1], [z, 33, y1]); }
    const m = vl(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), .92); m.userData.mau = new THREE.Color('#96948c'); luoi(new Float32Array(p), m); }
  for (const [k, mau] of [['t', '#b7b5ae'], ['v', '#b8944a']]) if (D.son[k].length) { const a = []; for (const q of D.son[k]) for (const e of [[0, 1, 2], [0, 2, 3]]) { const [i, j, l] = e, s = (q[j * 2] - q[i * 2]) * (q[l * 2 + 1] - q[i * 2 + 1]) - (q[j * 2 + 1] - q[i * 2 + 1]) * (q[l * 2] - q[i * 2]); for (const v of s < 0 ? [i, l, j] : e) a.push(q[v * 2], q[v * 2 + 1]); }
    const m = vl(new THREE.MeshBasicMaterial(), .9, -2); m.userData.mau = new THREE.Color(mau); m.userData.phang = true; phang(a, PHO + .5, m); }
  dungCot({ cot: D.cot, day: [], nha: [] }, { vl, sang, maxAniso, HE, them: (m, xa, q, lod) => { if (lod !== 2) them(m); } });
  return nhom;
}
