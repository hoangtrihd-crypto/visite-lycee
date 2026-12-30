// Gốc cây trên vỉa hè (LE, 30/12/2026 : « xem trên map người ta vẽ vỉa hè như thế nào »). Theo 290 gốc cây xem trên ảnh phố :
// hè đá xám mới → ô vuông viền đá sát mặt hè, đất lá hoặc cỏ ; hè gạch cũ → hố méo, gạch long, ô xi măng, khe đất sát thân ; lác đác bồn đá thấp, bồn gạch, vòng bê tông.
// Mỗi phố một kiểu chính (theo số gờ), cứ vài cây khác một kiểu. Cây trên cỏ, dải phân cách, bãi đất : không vẽ gì. Hình : outils/thanh_pho/cay/goc_cay.py → tp/goc_cay.webp.
import * as THREE from 'three';
import { HE } from './via_he.js';
import { Mat } from './cay_cho.js';
import { gioGo } from './nha/he_that.js';
import { PHO_GOC } from './goc_cay_pho.js';
import * as TC from './truoc_cong.js';
const T = 39.37, XA = 75 * T, DAU = 90000;
const HN = (a, b) => { let x = Math.imul((a | 0) + 517, 2246822519) ^ Math.imul((b | 0) + 77, 3266489917); x = Math.imul(x ^ x >>> 14, 1274126177); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
const chon = (ds, r) => { let t = r * ds.reduce((s, d) => s + d[1], 0); for (const d of ds) if ((t -= d[1]) < 0) return d[0]; return ds[0][0]; };
// dat, la, co, co_goc : ô viền đá ; vo_x, vo_d : hố vỡ gạch xám, đỏ ; xm : ô xi măng ; khe : khe đất ; bon_da, bon_gach, vong : bồn nổi
const O = { dat: 0, la: 1, co: 2, co_goc: 3, vo_x: 4, vo_d: 5, xm: 6, khe: 7 }, NOI = { bon_da: [.62, .14, 11], bon_gach: [.58, .26, 10], vong: [.56, .2, 12] };
const KIEU = {
  da: [['dat', 26], ['la', 28], ['co_goc', 18], ['co', 14], ['bon_da', 5], ['khe', 5]],
  gach: [['vo', 34], ['khe', 20], ['xm', 16], ['co_goc', 14], ['bon_da', 5], ['bon_gach', 4], ['vong', 2]],
  ximang: [['khe', 48], ['xm', 16], ['vo', 12], ['co_goc', 10], ['bon_gach', 5], ['vong', 3]] };

// chọn kiểu, hướng, cỡ cho từng cây (chỉ tính) ; mon : đồ đạc trên hè, bồn nổi phải tránh ; tranh : [[x, y, bán kính]] chỗ công trình đã tự vẽ hố
export function xepGoc({ V, mon = [], tranh = [] }) {
  const he = V.he || {}, L = gioGo(V), xm = (V.lat || []).filter(e => e[0] === 'xm'), M = [['da', new Mat([...(V.xam || []).map(e => e[1]), ...TC.mat().he])], ['ximang', new Mat(xm.map(e => e[2]))], ['gach', new Mat([...Object.values(he), ...(V.lat || []).filter(e => e[0] !== 'xm').map(e => e[2])])]];
  const loai = (x, y) => { for (const [k, m] of M) if (m.co(x, y)) return k; }, dao = new Mat([V.dao?.co || [], V.dao?.vien || []]);
  const G = new Map(), k = (x, y) => Math.floor(x / 200) + ',' + Math.floor(y / 200); for (const m of mon) { const q = k(m.p[0], -m.p[2]); (G.get(q) || G.set(q, []).get(q)).push(m.p); }
  const vuong = (x, y) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of G.get(k(x + i * 200, y + j * 200)) || []) if (Math.hypot(p[0] - x, -p[2] - y) < 1.25 * T) return true; return false; };
  // phố đã xem ảnh : điểm mốc gần nhất trong vòng 30 m
  const PG = new Map(), O3 = 30 * T; for (const [ds, ...p] of Object.values(PHO_GOC)) for (let i = 0; i < p.length; i += 2) { const q = Math.floor(p[i] / O3) + ',' + Math.floor(p[i + 1] / O3); (PG.get(q) || PG.set(q, []).get(q)).push([p[i], p[i + 1], ds]); }
  const pho = (x, y) => { let h = O3, r = null; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of PG.get((Math.floor(x / O3) + i) + ',' + (Math.floor(y / O3) + j)) || []) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < h) { h = d; r = p[2]; } } return r; };
  const ra = [], DA_ = new Map(); for (const c of [...(V.that || []), ...V.cay]) { const [x, y, l] = c; if (l === 'cay_bui' || l === 'bui' || dao.co(x, y) || tranh.some(t => Math.hypot(t[0] - x, t[1] - y) < t[2])) continue; const nen = loai(x, y); if (!nen) continue;
    let g = null, hay = 7 * T; for (const e of L.gan(x, y, 7 * T)) { const ex = e[2] - e[0], ey = e[3] - e[1], t = Math.max(0, Math.min(1, ((x - e[0]) * ex + (y - e[1]) * ey) / (ex * ex + ey * ey))), d = Math.hypot(e[0] + ex * t - x, e[1] + ey * t - y); if (d < hay) { hay = d; g = e; } }
    let dx = 1, dy = 0; if (g) { const l = Math.hypot(g[2] - g[0], g[3] - g[1]); dx = (g[2] - g[0]) / l; dy = (g[3] - g[1]) / l; }
    const r = i => HN(Math.round(x) + i * 31, Math.round(y) - i * 17); const PH = pho(x, y); let ki = chon(PH || KIEU[nen], g && r(1) < (PH ? .4 : .7) ? HN(g[7] * 13 + 5, Math.floor(g[6] / 220)) : r(2));
    // nửa cạnh : không lấn qua bó vỉa, bốn góc còn nằm trên hè
    let s = .46 + .12 * r(3); if (NOI[ki]) s = NOI[ki][0]; if (g) s = Math.min(s, hay / T - .16); while (s > .24 && ![[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, b]) => loai(x + (dx * a - dy * b) * s * T, y + (dy * a + dx * b) * s * T))) s -= .05;
    if (NOI[ki] && (s < .42 || vuong(x, y))) ki = nen === 'da' ? 'co_goc' : 'vo'; if (s < .36 && ki !== 'khe') ki = 'khe'; if (ki === 'khe') s = Math.max(.34, Math.min(.5, s + .1)); if (ki === 'vo') { ki = r(4) < (nen === 'da' || nen === 'ximang' ? 1 : .4) ? 'vo_x' : 'vo_d'; s = Math.min(.62, s * 1.12); }
    // hai cây sát nhau : hố thứ hai chỉ còn khe đất, khỏi chồng viền
    { let sat = false; const [a, b] = [Math.floor(x / 200), Math.floor(y / 200)]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of DA_.get((a + i) + ',' + (b + j)) || []) if (Math.hypot(p[0] - x, p[1] - y) < 1.35 * T) sat = true; if (sat) { ki = 'khe'; s = .36; } const q = a + ',' + b; (DA_.get(q) || DA_.set(q, []).get(q)).push([x, y]); }
    ra.push([x, y, ki, s, dx, dy, r]); }
  return ra; }

function luoi(ten, mat) { const g = new THREE.BufferGeometry(), A = { position: new THREE.BufferAttribute(new Float32Array(DAU), 3), uv: new THREE.BufferAttribute(new Float32Array(DAU / 3 * 2), 2), color: new THREE.BufferAttribute(new Float32Array(DAU), 3) }, N = DAU / 12, ix = new Uint16Array(N * 6);
  for (let i = 0; i < N; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); for (const k in A) { A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, 0);
  const m = new THREE.Mesh(g, mat); m.name = ten; m.frustumCulled = false; m.matrixAutoUpdate = false; let n = 0;
  return { m, lai() { n = 0; }, o(P, U, s = 1) { if (n >= N) return; for (let i = 0; i < 4; i++) { const q = n * 4 + i; A.position.setXYZ(q, ...P[i]); A.uv.setXY(q, ...U[i]); A.color.setXYZ(q, s, s, s); } n++; }, xong() { g.setDrawRange(0, n * 6); for (const k in A) { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, n * 4 * A[k].itemSize); A[k].needsUpdate = true; } m.visible = n > 0; m.userData.so = n; } }; }
const uv = (o, u, v) => [(o % 4 + .003 + u * .994) / 4, 1 - ((o >> 2) + .997 - v * .994) / 4];

export function dungGoc({ V, mon, tranh, vl, maxAniso }) {
  const ds = xepGoc({ V, mon, tranh }), map = new THREE.TextureLoader().load('tp/goc_cay.webp'); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = Math.min(8, maxAniso);
  const P1 = luoi('goc_cay', vl(new THREE.MeshBasicMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), .95)), P2 = luoi('goc_cay_noi', vl(new THREE.MeshBasicMaterial({ map, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide }), .95));
  P1.m.material.userData.phang = true; const nhom = new THREE.Group(); nhom.name = 'goc_cay'; nhom.add(P1.m, P2.m); nhom.userData.ds = ds;
  const phang = (o, x, y, dx, dy, s, z, q) => { const D = [[-1, -1], [1, -1], [1, 1], [-1, 1]], [ax, ay] = [[dx, dy], [-dy, dx], [-dx, -dy], [dy, -dx]][q]; P1.o(D.map(([a, b]) => [x + (ax * a - ay * b) * s, z, -(y + (ay * a + ax * b) * s)]), D.map(([a, b]) => uv(o, (a + 1) / 2, (b + 1) / 2))); };
  const bui = (o, con, x, y, g, w, h, z, s) => { for (let i = 0; i < 2; i++) { const c = Math.cos(g + i * 1.571) * w / 2, d = Math.sin(g + i * 1.571) * w / 2, [u0, u1, v0, v1] = con < 0 ? [0, 1, 0, 1] : [(con & 1) / 2 + .01, (con & 1) / 2 + .49, con < 2 ? .515 : .015, con < 2 ? .99 : .49]; P2.o([[x - c, z, -(y - d)], [x + c, z, -(y + d)], [x + c, z + h, -(y + d)], [x - c, z + h, -(y - d)]], [uv(o, u0, v0), uv(o, u1, v0), uv(o, u1, v1), uv(o, u0, v1)], s); } };
  function noi(ki, x, y, dx, dy, s, r) { const [, cao, o] = NOI[ki], n = ki === 'vong' ? 14 : 4, day = ki === 'bon_da' ? .1 : .11, h = HE + cao * T * (.85 + .3 * r(5)), R = n === 4 ? s * Math.SQRT2 : s, R2 = n === 4 ? (s - day) * Math.SQRT2 : s - day, t0 = n === 4 ? Math.PI / 4 : 0;
    const V3 = (i, q, z) => { const t = t0 + i * 2 * Math.PI / n, a = Math.cos(t) * q * T, b = Math.sin(t) * q * T; return [x + dx * a - dy * b, z, -(y + dy * a + dx * b)]; }, dai = n === 4 ? Math.min(1, 2 * s / 1.1) : 1 / n;
    for (let i = 0; i < n; i++) { const u0 = n === 4 ? 0 : i * dai, u1 = u0 + dai, b = .74 + .16 * ((i * 7) % 4) / 3; P2.o([V3(i, R, HE - 1), V3(i + 1, R, HE - 1), V3(i + 1, R, h), V3(i, R, h)], [uv(o, u0, 0), uv(o, u1, 0), uv(o, u1, 1), uv(o, u0, 1)], b);
      P2.o([V3(i, R, h), V3(i + 1, R, h), V3(i + 1, R2, h), V3(i, R2, h)], [uv(o, u0, .52), uv(o, u1, .52), uv(o, u1 - .04 * dai, .73), uv(o, u0 + .04 * dai, .73)], 1.02); P2.o([V3(i, R2, h - .09 * T), V3(i + 1, R2, h - .09 * T), V3(i + 1, R2, h), V3(i, R2, h)], [uv(o, u0, .5), uv(o, u1, .5), uv(o, u1, .74), uv(o, u0, .74)], .55); }
    const zd = h - .05 * T, od = r(6) < .5 ? 8 : 9, q = (a, b) => [x + (dx * a - dy * b) * T, zd, -(y + (dy * a + dx * b) * T)], w = R2 / (n === 4 ? Math.SQRT2 : 1);   // ruột đất ; vòng tròn : lát quạt
    if (n === 4) P2.o([q(-w, -w), q(w, -w), q(w, w), q(-w, w)], [uv(od, 0, 0), uv(od, 1, 0), uv(od, 1, 1), uv(od, 0, 1)], .92); else for (let i = 0; i < n; i += 2) P2.o([[x, zd, -y], V3(i, R2, zd), V3(i + 1, R2, zd), V3(i + 2, R2, zd)], [[0, 0], ...[i, i + 1, i + 2].map(j => [Math.cos(j * 2 * Math.PI / n), Math.sin(j * 2 * Math.PI / n)])].map(([a, b]) => uv(od, .5 + a * .5, .5 + b * .5)), .92);
    const so = Math.floor(r(7) * 7) - (ki === 'bon_da' ? 2 : 0), la = r(8) < .45 ? 0 : r(8) < .7 ? 3 : 1; for (let i = 0; i < so; i++) { const g = i * 2.4 + r(9) * 6, d = w * .66 * T, k = .24 + .2 * r(10 + i); bui(15, la, x + Math.cos(g) * d, y + Math.sin(g) * d, g, k * T, k * T, zd - 1, .82 + .2 * r(20 + i)); } }
  function dung(px, py) { P1.lai(); P2.lai(); for (const [x, y, ki, s, dx, dy, r] of ds) { if (Math.abs(x - px) > XA || Math.abs(y - py) > XA) continue; if (NOI[ki]) { noi(ki, x, y, dx, dy, s, r); continue; }
      phang(O[ki], x, y, dx, dy, s * T / .7, HE + 1.1, Math.floor(r(11) * 4)); if (ki[0] === 'v' && r(12) < .4) phang(13, x + (r(13) - .5) * 34, y + (r(14) - .5) * 34, dx, dy, .6 * T, HE + 1.3, 0);
      const so = ki === 'co' ? 5 : ki === 'co_goc' || ki[0] === 'v' ? 3 : ki === 'khe' ? Math.floor(r(15) * 2.4) : r(15) < .25 ? 1 : 0; for (let i = 0; i < so; i++) { const g = r(16) * 6.3 + i * 2.1, d = s * T * (.55 + .35 * r(17 + i)), h = (.13 + .17 * r(24 + i)) * T; bui(14, -1, x + Math.cos(g) * d, y + Math.sin(g) * d, g * 1.7, h * 1.25, h, HE - .5, .85 + .2 * r(30 + i)); } }
    P1.xong(); P2.xong(); }
  let cu = null; nhom.capNhat = p => { if (cu && Math.hypot(cu[0] - p.x, cu[1] + p.z) < 9 * T) return; cu = [p.x, -p.z]; dung(...cu); };
  return nhom; }
