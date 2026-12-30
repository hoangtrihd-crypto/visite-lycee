// Đèn pha, đèn hậu của xe đang chạy (xe.js) : chỉ sáng khi trời tối. Không dùng đèn thật của three.js :
//  - bóng đèn, quầng sáng : một lưới điểm chung cho mọi xe, một lần vẽ ;
//  - vệt sáng trên mặt đường trước đầu xe : mỗi xe một tấm phẳng, chung một lần vẽ.
import * as THREE from 'three';
import { DEN_PHO } from './den_pho.js';
const M = 39.37, TD = 60;   // TD : số xe tối đa có đèn
// [x, cao, z tính từ đầu / đuôi xe, độ lớn] (m)
const PHA = { may: [[0, .86, -.3, .75]], oto: [[-.6, .68, -.12, 1], [.6, .68, -.12, 1]], dap: [] };
const HAU = { may: [[0, .68, .1, .4]], oto: [[-.62, .82, .04, .5], [.62, .82, .04, .5]], dap: [[0, .62, .12, .16]] };   // xe đạp : chỉ tấm phản quang đỏ
export function taoDenXe(nhom, G) {
  const n = TD * 4, P = new Float32Array(n * 3), N = new Float32Array(n * 2), C = new Float32Array(n * 2), g = new THREE.BufferGeometry(), at = (k, a, c) => { const b = new THREE.BufferAttribute(a, c); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); };
  at('position', P, 3); at('aN', N, 2); at('aC', C, 2); const U = { uK: { value: 0 }, uH: { value: 800 } };
  const q = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `attribute vec2 aN, aC; uniform float uH; varying float vA, vD; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); float l = length(p.xyz); vec3 v = normalize(cameraPosition - (modelMatrix * vec4(position, 1.)).xyz); float c = dot(normalize(v.xz + vec2(1e-5)), aN);
      vA = smoothstep(-.05, .35, c) * mix(.55, 1., pow(max(c, 0.), 6.)); vD = aC.y; p.xyz *= 1. - 6. / max(l, 12.); gl_Position = projectionMatrix * p; float s = (aC.y > .5 ? 30. : 46. * mix(.6, 1.35, pow(max(c, 0.), 8.))) * aC.x * projectionMatrix[1][1] * uH * .5 / l; if (s < 3.) { vA *= s / 3.; } gl_PointSize = clamp(s, 3., 220.); if (vA < .01) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `uniform float uK; varying float vA, vD; void main() { float d = length(gl_PointCoord * 2. - 1.); if (d > 1.) discard; float q = 1. - d; vec3 c = vD > .5 ? vec3(1., .07, .03) * (q * q * q * .6 + smoothstep(.42, .2, d)) : vec3(1., .93, .78) * (q * q * q * .6 + 1.2 * smoothstep(.3, .1, d)); gl_FragColor = vec4(c * uK * vA, 1.); }` }));
  q.name = 'xe_den'; q.frustumCulled = false; q.renderOrder = 3; q.matrixAutoUpdate = false; q.visible = false;
  q.onBeforeRender = r => { const t = r.getRenderTarget(); U.uH.value = t ? t.height : r.getDrawingBufferSize(_v2).y; };
  // vệt đèn : dài 13 m, rộng 5 m, bắt đầu từ đầu xe
  const vg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), v = new THREE.InstancedMesh(vg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    vertexShader: 'varying vec2 vU; varying float vO; void main() { vU = vec2(position.x * 2., position.z); vO = length(instanceMatrix[0].xyz) > 180. ? 1. : 0.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uK; varying vec2 vU; varying float vO; void main() { float r = .16 + .6 * vU.y, x = vU.x, a = vO > .5 ? .5 * (exp(-pow((x - .24) / r, 2.) * 2.) + exp(-pow((x + .24) / r, 2.) * 2.)) : exp(-pow(x / r, 2.) * 2.2);
      a *= smoothstep(1., .7, abs(x)) * smoothstep(0., .1, vU.y) * pow(1. - vU.y, 1.4) * 1.5; gl_FragColor = vec4(vec3(1., .92, .74) * a * uK * .3, 1.); }` }), TD);
  v.name = 'xe_vet_den'; v.frustumCulled = false; v.renderOrder = 2; v.count = 0; v.instanceMatrix.setUsage(THREE.DynamicDrawUsage); nhom.add(q, v);
  const _v2 = new THREE.Vector2(), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), vt = new THREE.Vector3(), co = new THREE.Vector3();
  return (XE, KICH) => {   // mỗi khung
    const k = DEN_PHO.dem; q.visible = v.visible = k > .05; if (!q.visible) return; U.uK.value = k; let i = 0, j = 0;
    for (const x of XE) {
      if (!x.song || !x.g.visible || j >= TD) continue; const s = Math.sin(x.yaw), c = Math.cos(x.yaw), { x: X, y: H, z: Z } = x.g.position, nua = KICH[x.L.kieu][1] / 2, ng = Math.sin(x.nghieng || 0);
      const diem = (ds, d, do_) => { for (const [a, h, z, l] of ds) { const lx = (a - h * ng) * M, lz = (d * nua + z) * M; P.set([X + c * lx + s * lz, H + h * M, Z - s * lx + c * lz], i * 3); N.set([s * d, c * d], i * 2); C.set([l, do_], i * 2); i++; } };
      diem(PHA[x.L.kieu], 1, 0); diem(HAU[x.L.kieu], -1, 1);
      if (PHA[x.L.kieu].length) { const oto = x.L.kieu === 'oto', z = (nua - .1) * M; m4.compose(vt.set(X + s * z, H + 1.2, Z + c * z), qt.setFromAxisAngle(Y, x.yaw), co.set((oto ? 6 : 3.6) * M, 1, (oto ? 15 : 11) * M)); v.setMatrixAt(j++, m4); }
    }
    g.setDrawRange(0, i); for (const t of ['position', 'aN', 'aC']) g.attributes[t].needsUpdate = true; v.count = j; v.instanceMatrix.needsUpdate = true;
  };
}
