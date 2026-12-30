// Đèn đường ngoài phố : tự sáng khi trời tối (thanh giờ, hoặc đêm có chương trình). Không dùng đèn thật của three.js :
//  - vệt sáng trên mặt đường, tường, cây : một tấm ảnh nhìn từ trên xuống (mỗi điểm 1,2 m) đọc trong shader của mọi vật liệu thành phố, chỉ đọc khi trời tối ;
//  - bóng đèn và quầng sáng : một lưới điểm, một lần vẽ cho cả thành phố.
import * as THREE from 'three';
const M = 39.37, O = 1.2 * M, TAM = 17;      // O : cạnh một điểm ảnh ; TAM : đèn chiếu xa tối đa (m)
export const DEN_PHO = { dem: 0, so: 0 };
const RONG = new THREE.DataTexture(new Uint8Array(4), 1, 1); RONG.needsUpdate = true;
const U = { uDen: { value: RONG }, uDenK: { value: 0 }, uDenO: { value: new THREE.Vector4(0, 0, 1, 1) }, uDenM: { value: new THREE.Color(1, 1, 1) } }, UQ = { uK: { value: 0 }, uH: { value: 800 } };
let quang = null, ANH_DEN = null;
export function ganDen(m) {      // gọi sau ganBong (dùng chung chỗ đứng vBongW)
  const cu = m.onBeforeCompile, k = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { cu?.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDen; uniform float uDenK; uniform vec4 uDenO; uniform vec3 uDenM;')
      .replace('#include <opaque_fragment>', `if (uDenK > 0.) { vec3 dn = normalize(cross(dFdx(vBongW), dFdy(vBongW))); vec2 dl = texture2D(uDen, (vBongW.xz - uDenO.xy) * uDenO.zw).rg; float dh = (vBongW.y - 28.) / 39.37; dl *= vec2(smoothstep(10., 4., dh) * (.6 + .4 * abs(dn.y)), smoothstep(4.6, .6, dh) * (.75 + .25 * abs(dn.y)));
        outgoingLight *= 1. + uDenK * (dl.r * vec3(1., .83, .58) + dl.g * vec3(1., .93, .8)) / max(uDenM, vec3(.012)); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => k.call(m) + '_den'; return m;
}
// ds : [x, y, z, sức sáng] theo toạ độ map
export function dungDen(ds) {
  DEN_PHO.so = ds.length; const g = new THREE.BufferGeometry(), P = [], S = []; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y, z, s] of ds) { P.push(x, z, -y); S.push(s); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, -y); y1 = Math.max(y1, -y); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
  if (ds.length) {
    const le = (TAM + 3) * M; x0 -= le; y0 -= le; const w = Math.ceil((x1 + le - x0) / O), h = Math.ceil((y1 + le - y0) / O), A = new Float32Array(w * h), n = Math.ceil(TAM * M / O);
    for (const [x, y, , s] of ds) { const cx = (x - x0) / O - .5, cy = (-y - y0) / O - .5; for (let j = Math.max(0, Math.floor(cy) - n); j <= Math.min(h - 1, cy + n); j++) for (let i = Math.max(0, Math.floor(cx) - n); i <= Math.min(w - 1, cx + n); i++) { const d = Math.hypot(i - cx, j - cy) * O / M; if (d < TAM) A[j * w + i] += s * 1.25 * (1 - d / TAM) ** 1.3 / (1 + d * d / 26); } }
    const B = new Uint8Array(w * h * 2); for (let i = 0; i < A.length; i++) B[i * 2] = Math.min(255, A[i] * 255);
    const t = new THREE.DataTexture(B, w, h, THREE.RGFormat); ANH_DEN = { t, B, w, h, x0, y0 }; t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U.uDen.value = t; U.uDenO.value.set(x0, y0, 1 / (w * O), 1 / (h * O));
  }
  quang = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: UQ, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute float aS; uniform float uH; varying float vA; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); float l = length(p.xyz); p.xyz *= max(.2, 1. - 22. / l); gl_Position = projectionMatrix * p; float s = 190. * sqrt(aS) * projectionMatrix[1][1] * uH * .5 / l; vA = clamp(s / 8., .3, 1.); gl_PointSize = clamp(s, 5., 260.); }`,
    fragmentShader: `uniform float uK; varying float vA; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1.) discard; float q = 1. - d; gl_FragColor = vec4(vec3(1., .8, .5) * q * q * q * .55 + vec3(1., .95, .82) * smoothstep(.13, .05, d), 1.) * uK * vA; }` }));
  quang.name = 'den_quang'; quang.matrixAutoUpdate = false; quang.frustumCulled = false; quang.visible = false; quang.renderOrder = 3;
  quang.onBeforeRender = (r, s, c) => { const t = r.getRenderTarget(); UQ.uH.value = t ? t.height : r.getDrawingBufferSize(new THREE.Vector2()).y; };
  return quang;
}
// mỗi khung : dem 0 → 1, mau × k = màu trời đang nhuộm lên thành phố
export function denTheoGio(dem, mau, k) { DEN_PHO.dem = dem = Math.max(0, Math.min(1, dem)); U.uDenK.value = UQ.uK.value = dem; U.uDenM.value.copy(mau).multiplyScalar(k); if (quang) quang.visible = dem > .01; }
// ánh cửa hàng hắt ra (den_nha.js), kênh thứ hai của ảnh : ds = [{ x, y chân cửa (toạ độ map), nx, ny hướng ra đường, w, h (m), s sức sáng }]
export function datDenNha(ds) {
  if (!ANH_DEN) return; const { t, B, w, h, x0, y0 } = ANH_DEN, A = new Float32Array(w * h), R = 9, n = Math.ceil(R * M / O);
  for (const d of ds) { const cx = (d.x - x0) / O - .5, cy = (-d.y - y0) / O - .5, nua = d.w / 2;
    for (let j = Math.max(0, Math.floor(cy) - n); j <= Math.min(h - 1, cy + n); j++) for (let i = Math.max(0, Math.floor(cx) - n); i <= Math.min(w - 1, cx + n); i++) {
      const dx = (i - cx) * O / M, dy = -(j - cy) * O / M, o = dx * d.nx + dy * d.ny, s = Math.abs(dx * d.ny - dy * d.nx); if (o < -1.3 || o > R) continue;
      const p = Math.max(0, o), ngang = Math.max(0, s - nua), l = d.s * 1.05 * Math.min(1.4, .5 + d.w / 6) * Math.exp(-p / 3) * (1 - p / R) * Math.exp(-((ngang / (.7 + p * .7)) ** 2)); A[j * w + i] += l; } }
  for (let i = 0; i < A.length; i++) B[i * 2 + 1] = Math.min(255, A[i] * 255); t.needsUpdate = true;
}
