// 19 nhà đường Thanh Niên : mô hình ChatGPT dựng theo ảnh Street View 6/2025 (anh LE giao), đặt đúng chỗ đo trên ảnh.
// Dữ liệu : thanh_nien/dat.json (vị trí), nha.json + nha.bin (hình), NN.webp (ảnh) ; làm bằng outils/thanh_pho/thanh_nien_nha (dong.py, dat.py).
import * as THREE from 'three';
import { langTru } from '../canh_nong.js';
import { MOI } from '../ban.js';
import { nx as nan } from '../nan_truong.js';
const dich = (x, y) => MOI && y > 6500 && y < 7690 ? nan(x, Math.min(y, 7600)) : x, dq = p => p.map(([x, y, ...z]) => [dich(x, y), y, ...z]);      // v38 : ba nhà nằm trong map trường dịch theo đường
const M = 39.37, HE = 28, HE_TRUONG = 32, D = new URL('./thanh_nien/', import.meta.url).href;
let DAT, HINH, BIN; const lay = (f, k) => fetch(D + f).then(r => { if (!r.ok) throw new Error(f + ' : ' + r.status); return r[k](); });

// ===== nhà vẽ tạm ở đầu bắc map trường (v5) nhường chỗ : lô trống y 6560-6755, ba nhà y 6990-7600 ; quán Hàn Quốc ở giữa giữ nguyên
export const trong = (x, y) => x > 530 && x < 1100 && (y > 6560 && y < 6754 || y > 6991 && y < 7606);
export function boVe(pos, i) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let k = 0; k < 9; k += 3) { const x = pos[i + k], y = -pos[i + k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x0 < 539 || x1 > 1168 || y0 < 6554 || y1 > 7605) return false; if (x0 > 1130 && x1 < 1151) return false;
  return y1 > 6561 && y1 < 6761 && (y0 + y1) / 2 < 6754.5 && x1 < 1099 || y0 >= 6989.5 && !(pos[i + 1] < 33 && pos[i + 4] < 33 && pos[i + 7] < 33 && x0 > 1097);
}
export const boCay = c => { const x = c[0], y = -c[2]; return x > 700 && x < 1090 && y > 6556 && y < 6756; };
export const boCham = (b, i) => { const x0 = b[i * 7], y0 = b[i * 7 + 1], x1 = b[i * 7 + 3], y1 = b[i * 7 + 4]; return x0 > 539 && x1 < 1168 && y0 > 6554 && y1 < 7605 && (y1 < 6761 && x1 < 1099 || y0 > 6989); };

export async function tai(DO, V) {
  [DAT, HINH, BIN] = await Promise.all([lay('dat.json', 'json'), lay('nha.json', 'json'), lay('nha.bin', 'arrayBuffer')]);
  V.cay = V.cay.filter(c => !(Math.abs(c[0] - 2408) < 2 && Math.abs(c[1] - 29342) < 2));   // cây đứng trong nền nhà 20
  DO.bo.push(...DAT.bo); DO.da.push(...DAT.da);
  if (MOI) { for (const q of Object.values(DAT.nha)) q[0] = dich(q[0], (q[1] + q[2]) / 2); for (const e of DAT.da) { const y = Math.min(...e.p.map(q => q[1])); if (y > 6500 && y < 7604) { const x = Math.max(...e.p.map(q => q[0])), d = dich(x, y) - x; for (const q of e.p) q[0] += d; } } }
}
// khung của một nhà : gốc giữa mặt tiền, hệ số kéo theo số đo
function khung(ma) {
  const [x, y0, y1, cao, sau, s] = DAT.nha[ma], [n, o] = HINH[ma], P = new Int16Array(BIN, o, n * 10), a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
  for (let v = 0; v < n; v++) for (let j = 0; j < 3; j++) { const q = P[v * 10 + j] / 1000; if (q < a[j]) a[j] = q; if (q > b[j]) b[j] = q; }
  const kx = (y1 - y0) / M / (b[0] - a[0]), ky = cao / b[1], kz = Math.min(1.35, Math.max(1, kx)), z = y0 < 7600 ? HE_TRUONG : HE;   // chiều sâu ban công kéo vừa phải
  return { x, s, z, yg: s > 0 ? y0 - a[0] * kx * M : y1 + a[0] * kx * M, kx, ky, kz, sau: -a[2] * kz };
}
export const khoi = () => {
  const K = []; for (const [ma, [x, y0, y1, cao, , s]] of Object.entries(DAT.nha)) { const F = khung(ma), x1 = x - s * F.sau * M; K.push(langTru({ p: [[x, y0], [x, y1], [x1, y1], [x1, y0]], z: [-50, F.z + cao * M * .96] })); }
  K.push(langTru({ p: dq([[540, 6990], [1097, 6990], [1097, 7604], [540, 7604]]), z: [-50, HE_TRUONG] }));   // nền sân trước nhà 02
  for (const [a, b, c, d, z0, z1] of RAO) K.push(langTru({ p: dq([[a, b], [c, b], [c, d], [a, d]]), z: [z0, z1] }));
  return K;
};
// hàng rào sắt, trụ cổng trước nhà 02 : [x0, y0, x1, y1, z0, z1, màu]
const RAO = [[1088, 7075, 1094, 7152, 32, 52, '#cfc8bc'], [1088, 7244, 1094, 7326, 32, 52, '#cfc8bc'], [1089, 7075, 1092, 7326, 90, 93, '#5a5e62']];
const TRU = [7075, 7152, 7244, 7322];

export function dung({ vl, sang, maxAniso, camPos, them }) {
  const mau = new THREE.Color();
  for (const ma of Object.keys(DAT.nha)) {
    const F = khung(ma), [n, o] = HINH[ma], P = new Int16Array(BIN, o, n * 10), U = new Uint16Array(BIN, o, n * 10), N = new Int8Array(BIN, o, n * 20), C = new Uint8Array(BIN, o, n * 20);
    const p = new Float32Array(n * 3), u = new Float32Array(n * 2), c = new Uint8Array(n * 3);
    for (let v = 0; v < n; v++) {   // trục mô hình : x phải (nhìn từ phố), y lên, z ra phố
      p[v * 3] = F.x + F.s * P[v * 10 + 2] / 1000 * F.kz * M; p[v * 3 + 1] = F.z + P[v * 10 + 1] / 1000 * F.ky * M; p[v * 3 + 2] = -(F.yg + F.s * P[v * 10] / 1000 * F.kx * M);
      u[v * 2] = U[v * 10 + 6] / 65535; u[v * 2 + 1] = U[v * 10 + 7] / 65535;
      const nx = F.s * N[v * 20 + 10] / 127, ny = F.s * N[v * 20 + 8] / 127, nz = N[v * 20 + 9] / 127, S = sang(nx, ny, nz); mau.setRGB(C[v * 20 + 16] / 255, C[v * 20 + 17] / 255, C[v * 20 + 18] / 255, THREE.SRGBColorSpace);
      c[v * 3] = Math.min(255, mau.r * S[0] * 255); c[v * 3 + 1] = Math.min(255, mau.g * S[1] * 255); c[v * 3 + 2] = Math.min(255, mau.b * S[2] * 255);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); g.computeBoundingSphere();
    const trang = new THREE.DataTexture(new Uint8Array([214, 208, 196, 255]), 1, 1); trang.colorSpace = THREE.SRGBColorSpace; trang.needsUpdate = true;
    const m = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ map: trang, vertexColors: true, alphaTest: .5, side: THREE.DoubleSide }), 1)); m.name = 'thanh_nien_' + ma; let goi = 0;
    m.onBeforeRender = () => { if (goi || g.boundingSphere.center.distanceTo(camPos) > 7000) return; goi = 1; new THREE.TextureLoader().load(D + ma + '.webp', t => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, maxAniso); m.material.map = t; trang.dispose(); }); };   // ảnh chỉ tải khi lại gần (chừng 180 m)
    them(m, undefined, g.boundingSphere);
  }
  // sân, rào trước nhà 02 ; tường bắc của quán Hàn Quốc cũ
  const p = [], c = [], ix = [], tu = (q, m, t) => { const k = p.length / 3, S = sang(...t); mau.set(m); for (const e of q) { p.push(dich(e[0], e[1]), e[2], -e[1]); c.push(...[mau.r, mau.g, mau.b].map((v, i) => Math.min(255, v * S[i] * 255))); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const hop = (a, b, d, e, z0, z1, m) => { tu([[d, b, z0], [d, e, z0], [d, e, z1], [d, b, z1]], m, [1, 0, 0]); tu([[a, e, z0], [a, b, z0], [a, b, z1], [a, e, z1]], m, [-1, 0, 0]); tu([[a, b, z0], [d, b, z0], [d, b, z1], [a, b, z1]], m, [0, -1, 0]); tu([[d, e, z0], [a, e, z0], [a, e, z1], [d, e, z1]], m, [0, 1, 0]); tu([[a, b, z1], [d, b, z1], [d, e, z1], [a, e, z1]], m, [0, 0, 1]); };
  tu([[540, 6990, 32], [1097, 6990, 32], [1097, 7604, 32], [540, 7604, 32]], '#a8a49a', [0, 0, 1]); tu([[762, 7075, 32.6], [1088, 7075, 32.6], [1088, 7326, 32.6], [762, 7326, 32.6]], '#a4583c', [0, 0, 1]);
  tu([[1096, 6990.2, 32], [540, 6990.2, 32], [540, 6990.2, 308], [1037, 6990.2, 308]], '#a45c48', [0, 1, 0]);
  for (const [ma, [x, y0, y1, , , s]] of Object.entries(DAT.nha)) if (y0 > 7600 && ma !== '19') { const a = x, b = x + s * (ma === '20' ? 45 : 150), z = HE - .5; tu(s > 0 ? [[a, y0 - 4, z], [b, y0 - 4, z], [b, y1 + 4, z], [a, y1 + 4, z]] : [[b, y0 - 4, z], [a, y0 - 4, z], [a, y1 + 4, z], [b, y1 + 4, z]], '#a9a59b', [0, 0, 1]); }   // nền xi măng từ vỉa hè vào tới mặt tiền
  for (const r of RAO) hop(...r); for (let y = 7082; y < 7322; y += 6.5) if (!TRU.some(t => Math.abs(t - y) < 9)) hop(1089.6, y, 1091.4, y + 1.6, y > 7152 && y < 7244 ? 34 : 52, 98, '#4a4e54');
  for (const y of TRU) { hop(1083, y - 8, 1099, y + 8, 32, 112, '#d8cfc4'); hop(1080, y - 11, 1102, y + 11, 112, 116, '#a4583c'); const a = [[1080, y - 11, 116], [1102, y - 11, 116], [1102, y + 11, 116], [1080, y + 11, 116]]; for (let i = 0; i < 4; i++) tu([a[i], a[(i + 1) % 4], [1091, y, 128], [1091, y, 128]], '#a4583c', [[0, -.7, .7], [.7, 0, .7], [0, .7, .7], [-.7, 0, .7]][i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(c), 3, true)); g.setIndex(ix); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, vl(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 1)); m.name = 'thanh_nien_san'; them(m, 6000, g.boundingSphere);
}
