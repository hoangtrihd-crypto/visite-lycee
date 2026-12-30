// Cờ đỏ sao vàng treo trước nhà dân : cán gỗ nghiêng 45° cắm ở mặt tường, vải rủ và phất nhẹ. Chỗ treo : cot_sua.json « co » (outils/thanh_pho/soi/), đã kiểm tra không cắm vào nhà, dây, cây, cột.
import * as THREE from 'three';
const M = 39.37, U = { uCoT: { value: 0 } }; let ANH;
function anh() { if (ANH) return ANH; const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = '#cf1a1c'; g.fillRect(0, 0, 100, 64); g.fillStyle = '#ffffff'; g.fillRect(100, 0, 28, 64); g.fillStyle = '#f7d51d'; g.translate(48, 33); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i & 1 ? 7.4 : 19, t = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(t) * r, Math.sin(t) * r); } g.fill(); ANH = new THREE.CanvasTexture(cv); ANH.colorSpace = THREE.SRGBColorSpace; ANH.anisotropy = 4; return ANH; }
// một lá cờ : [x, y (chân cán ở mặt tường), z m, rx, ry (hướng ra phố), bên vải bay 1 / -1]
export const CAN = 1.55, VAI = [.84, .56];
export function dungCo(ds, { vl, sang, HE, them }) {
  const vat = vl(new THREE.MeshBasicMaterial({ map: anh(), vertexColors: true, side: THREE.DoubleSide }), 1.1), O = new Map(), cu = vat.onBeforeCompile, kh = vat.customProgramCacheKey;
  vat.onBeforeCompile = (sh, r) => { cu.call(vat, sh, r); Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aBay; uniform float uCoT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float t = uCoT * 2.6 + position.x * .05 + position.z * .043 - aBay * 4.; transformed += vec3(sin(t), sin(t * 1.3 + 1.) * .5, cos(t * .9)) * aBay * 2.; }'); };
  vat.customProgramCacheKey = () => kh.call(vat) + '_co';
  for (const e of ds) { const k = Math.floor(e[0] / 4096) + ',' + Math.floor(e[1] / 4096); O.has(k) ? O.get(k).push(e) : O.set(k, [e]); }
  for (const Q of O.values()) {
    const P = [], T = [], C = [], A = [], I = [];
    for (const [x, y, z, rx, ry, b] of Q) {
      const V = (o, h, s) => [x + (rx * o - ry * s) * M, HE + (z + h) * M, -(y + (ry * o + rx * s) * M)], dinh = (p, u, v, m, a) => { P.push(...p); T.push(u, v); C.push(...m); A.push(a); return P.length / 3 - 1; };
      const q = Math.SQRT1_2, go = [.52, .42, .27]; let g = P.length / 3;
      for (const [t, r] of [[-.03, .013], [CAN, .011]]) for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2, c = Math.cos(a) * r, s = Math.sin(a) * r; dinh(V(t * q - c * q, t * q + c * q, s), .9, .5, go.map(v => v * (j === 2 ? .7 : 1)), 0); }
      for (let j = 0; j < 4; j++) { const a = g + j, c = g + (j + 1) % 4; I.push(a, c, a + 4, c, c + 4, a + 4); }
      const [L, H] = VAI, n = 5, s0 = sang(-ry * b * .5 + rx * .4, rx * b * .5 + ry * .4, .6); g = P.length / 3;      // vải : mép trong buộc vào cán, mép ngoài rủ xuống và lệch về một bên
      for (let i = 0; i <= n; i++) for (const v of [0, 1]) { const u = i / n, t = CAN - .03 - v * H, ra = u * L; dinh(V(t * q + ra * .16, t * q - ra * .62 - u * u * .06, b * (ra * .72 + Math.sin(u * 6) * .035)), .01 + u * .76, 1 - v, s0.map(w => w * (1 + .1 * Math.sin(u * 7 + v))), u * u); }
      for (let i = 0; i < n; i++) { const a = g + i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aBay', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, vat); m.name = 'co_nha'; them(m, 4700, g.boundingSphere);      // thấy trong 120 m
  }
  addEventListener('frame', () => { U.uCoT.value = performance.now() / 1000 % 1000; });
}
