// Sửa trường theo ảnh của anh LE (30/12/2026), chỉ ở /v38/ : nóc lát gạch đỏ có lan can, tường và cổng phía Chu Văn An, dãy nhà Chu Văn An nâng hai bậc, nhà có cổng lùi vào, thanh sắt vàng ở ba cầu thang.
// Số liệu do outils/truong/dung.py làm ra (truong_tex/sua.json, sua.bin) ; map v14 không đổi, chỉ sửa lúc tải.
import * as THREE from 'three';
import { MOI } from './ban.js';
let D = null, B = null, A = null;
export const NANG = 13, X_DAY = [-2400, -2262], Y_DAY = [-168, 1600];
export async function tai() {
  if (!MOI || D) return; const lay = async f => { const r = await fetch('truong_tex/' + f); if (!r.ok) throw new Error(f + ' : ' + r.status); return r; };
  const [j, b] = await Promise.all([lay('sua.json').then(r => r.json()), lay('sua.bin').then(r => r.arrayBuffer())]);
  A = {}; await Promise.all([...new Set(j.mat.map(m => m.anh).filter(Boolean)), 'noc_d', 'noc_i'].map(async t => { A[t] = await new THREE.ImageBitmapLoader().loadAsync('truong_tex/' + t + (t.startsWith('noc_') ? '.png' : '.webp')); })); B = b; D = j;
}
const quet = (r, f) => { for (let i = 0; i < r.length; i += 2) for (let t = r[i]; t < r[i] + r[i + 1]; t++) f(t); };
// sửa map vừa tải ; trả về { buf, bo } như truoc_cong.js
export function suaHinh(meta, buf) {
  const bo = new Map(); if (!MOI) return { buf, bo };
  for (const [gi, r] of Object.entries(D.bo)) { const g = meta.groups[gi], d = new Uint8Array(g.count / 3); quet(r, t => { d[t] = 1; }); bo.set(g, d); }
  const P = gi => new Float32Array(buf, meta.groups[gi].offset, meta.groups[gi].count * 3);
  for (const [gi, r] of Object.entries(D.luiT)) { const p = P(gi); quet(r, t => { for (let i = t * 9; i < t * 9 + 9; i += 3) if (p[i] > -2600) p[i] -= D.dLui; }); }
  for (const [gi, r] of Object.entries(D.nangT)) { const p = P(gi); quet(r, t => { for (let i = t * 9 + 1; i < t * 9 + 9; i += 3) p[i] += D.nang; }); }
  let s = buf.byteLength + 3 & ~3; const moi = new Uint8Array(s + D.nhom.reduce((a, q) => a + q[1] * 32, 0)); moi.set(new Uint8Array(buf));
  for (const [gi, n, o] of D.nhom) {
    const q = new Float32Array(B, o, n * 10), p = new Float32Array(moi.buffer, s, n * 3), u = new Float32Array(moi.buffer, s + 12 * n, n * 2), N = new Int8Array(moi.buffer, s + 20 * n, n * 4), l = new Float32Array(moi.buffer, s + 24 * n, n * 2);
    for (let i = 0; i < n; i++) { const v = q.subarray(i * 10, i * 10 + 10); p.set(v.subarray(0, 3), i * 3); for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(v[3 + k] * 127); u.set(v.subarray(6, 8), i * 2); l.set(v.subarray(8, 10), i * 2); }
    meta.groups.push({ ...meta.groups[gi], offset: s, count: n }); s += n * 32;
  }
  return { buf: moi.buffer, bo };
}
export function dung(lmMaterial, aniso) {
  const nhom = new THREE.Group(); nhom.name = 'chu_van_an'; if (!MOI) return nhom;
  const bang = (b, truc) => { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; if (truc) { t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; } else t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return { value: t }; };
  const d = bang(A.noc_d, true), i = bang(A.noc_i, false), LMP = { dA: d, dB: d, iA: i, iB: i }, anh = {};
  for (const m of D.mat) {
    let t = null; if (m.anh) { t = anh[m.anh] ||= new THREE.Texture(A[m.anh]); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, aniso); t.needsUpdate = true; }
    const ib = new THREE.InterleavedBuffer(new Float32Array(B, m.o, m.n * 10), 10), g = new THREE.BufferGeometry(); for (const [k, n, o] of [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6], ['lmuv', 2, 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, n, o));
    const v = lmMaterial(t, false, null, m.atlas ? null : LMP); if (m.mau) v.color.set(m.mau); v.customProgramCacheKey = () => 'cva' + (t ? 1 : 0);
    const e = new THREE.Mesh(g, v); e.name = 'cva_' + m.ten; nhom.add(e);
  }
  return nhom;
}
export function suaKhoi(b, bI, bStart, planes, boKhoi) {
  if (!MOI) return; const mat = (i, f) => { for (let j = bStart[i]; j < bStart[i] + bI[i * 7 + 6]; j++) f(planes.subarray(j * 4, j * 4 + 4)); };
  for (const i of D.kLui) { b[i * 7 + 3] -= D.dLui; if (b[i * 7] > -2600) b[i * 7] -= D.dLui; const giu = b[i * 7] < -2600; mat(i, q => { if (!(giu && q[0] < -.9)) q[3] -= q[0] * D.dLui; }); }
  for (const i of D.kNang) { b[i * 7 + 2] += D.nang; b[i * 7 + 5] += D.nang; mat(i, q => { q[3] += q[2] * D.nang; }); }
  for (const i of D.kBo) boKhoi(i);
}
export const khoi = () => MOI ? [...D.khoi, ...CAY.map(([x, y]) => [[x - 7, y - 7, 0], [x + 7, y + 7, 130], [[1, 0, 0, x + 7], [-1, 0, 0, 7 - x], [0, 1, 0, y + 7], [0, -1, 0, 7 - y], [0, 0, 1, 130], [0, 0, -1, 0]]])] : [];
// « lưng » nhà của thành phố : đi theo nhà
export const lung = L => MOI ? L.map(t => { const x = [t[0], t[3], t[6]], y = [t[1], t[4], t[7]]; if (Math.min(...x) < -2624 || Math.max(...x) > -2300 || Math.min(...y) < -170 || Math.max(...y) > 1602) return t;
  const q = [...t]; for (const k of [2, 5, 8]) q[k] += NANG; if (Math.max(...y) < -8) for (const k of [0, 3, 6]) if (q[k] > -2600) q[k] -= 66; return q; }) : L;

// hai cây bằng lăng tím hai bên cổng sau (anh LE 31/12/2026) : bên nam đúng chỗ cây cũ trong map, bên bắc đối xứng ; bồn tròn ở dung.py (CAY_CONG)
export const CAY = [[-2010, 75, 'bang_lang_hoa', 8.6, 6.8, 2, 0, { h: 0, d: 2, giu: 1 }], [-2014, 555, 'bang_lang_hoa', 8.2, 6.6, 2, 0, { h: 0, d: 0, giu: 1 }],
  // sáu bồn đỏ dọc mái che phía nam sân : cây nhỏ, xen kẽ phượng đỏ và bằng lăng tím
  ...[-1806, -1578, -1354, -1118, -874, -640].map((x, i) => [x, 224, i % 2 ? 'bang_lang_hoa' : 'phuong_hoa', [4.3, 4, 4.5, 3.8, 4.2, 4.1][i], [3.9, 3.1, 4.1, 3, 3.8, 3.2][i], 2, 0, { h: 90, d: i % 4, giu: 1 }])];
// đồ vỉa hè hai bên Chu Văn An (quanh_truong_dl.js) : lên thềm mới phía tây, theo bó vỉa mới phía đông
export function doHe(D) {
  const tay = (x, y) => x > -2330 && x < -2255 && y > -168 && y < 1600;
  for (const c of D.cay) if (tay(c[0], c[1])) c[0] -= 30;
  D.cay.push(...CAY);
  for (const m of D.mon) if (tay(m[1], m[2])) { m[1] = /^(vision|lead|wave|dream)$/.test(m[0]) ? -2349 : -2340; m[5] = .229; } else if (m[0] === 'mazda3' && m[1] === -2136) m[1] = -2152;
  for (const v of D.vet) if (tay(v[1], v[2])) { if (v[6] < 26) v[1] -= 31; else { v[1] = v[0] === 10 && v[2] % 10 === 0 ? v[1] - 30 : Math.min(v[1] - 33, -2338); v[6] = 37.8; } } else if (v[1] > -2130 && v[1] < -2095 && v[2] < 1620 && v[2] > -170) v[1] -= v[6] < 26 ? 16 : 0;
  for (const c of D.cot) if (c[1] === -2082 && c[2] === 520) c[2] = 850;   // ảnh toàn cảnh : cột cách trụ cổng chừng 9 m về phía bắc
}
export const boCay = c => MOI && Math.abs(c[0] + 2034) < 2 && Math.abs(c[2] + 54) < 2;   // cây cũ của map ở góc nam, thay bằng bằng lăng
// chưa có thành phố (vào bằng khu trường) : tự dựng hai cây ; thành phố tới thì cây phố (cay_ve.js) thay vào
export async function dungCay(world, vl) {
  if (!MOI) return; let bo = false; const nhom = new THREE.Group(); nhom.name = 'cay_cong_sau'; addEventListener('khu-pho', () => { bo = true; world.remove(nhom); }, { once: true });
  try {
    const [{ dungMau, LOAI_CAY }, la, o] = await Promise.all([import('./cay_ve.js'), new THREE.TextureLoader().loadAsync('tp/cay_la2.webp'), fetch('tp/cay_la2.json').then(r => r.json())]); if (bo) return;
    la.flipY = false; la.colorSpace = THREE.SRGBColorSpace; la.anisotropy = 4; la.needsUpdate = true; const vat = vl(new THREE.MeshBasicMaterial({ map: la, vertexColors: true, alphaTest: .32, side: THREE.DoubleSide, toneMapped: false })); vat.userData.k = 1.12;
    for (const [x, y, k, cao, tan, , , e] of CAY) {
      const L = LOAI_CAY[k], key = k + e.d, m = dungMau(L, L.dang[e.d], key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), o), v = Math.sin(x * 12.9898 + y * 78.233 + 1) * 43758.5453, r = v - Math.floor(v);
      const { P, U, C, I } = m.muc[cao > 6 ? 0 : 1], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); g.setIndex(I);
      const sy = cao / m.cao, sx = Math.min(sy * 1.7, Math.max(sy * .5, tan / m.tan)) * (.95 + .1 * (r * 13 % 1)), sz = sx * (.86 + .3 * (r * 31 % 1)) * (r * 7 % 1 < .5 ? -1 : 1), n = [(r * 17 % 1 - .5) * .09, (r * 23 % 1 - .5) * .09], t = (e.h + (r - .5) * 46) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), q = new THREE.Mesh(g, vat);   // cùng phép đặt với cay_ve.js
      q.matrixAutoUpdate = false; q.matrix.set(c * sx, n[0] * sy, s * sz, x, 0, sy, 0, 26, -s * sx, -n[1] * sy, c * sz, -y, 0, 0, 0, 1); nhom.add(q);
    }
    world.add(nhom); nhom.updateMatrixWorld(true);
  } catch (err) { console.warn('cây cổng sau', err); }
}
