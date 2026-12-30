// Đèn cửa hàng buổi tối : cửa kính, cửa đang mở sáng lên và hắt ra hè, lòng đường ; mỗi nhà tắt đèn, đóng cửa vào một giờ riêng (gio_toi.js).
//  - cửa sáng : mỗi cửa một tấm áp trước mặt kính, cả thành phố một lưới, một lần vẽ ;
//  - ánh hắt ra : ghi thêm vào ảnh ánh đèn nhìn từ trên của den_pho.js (kênh thứ hai), không dùng đèn thật của three.js.
// tp/den_nha.json : tên ảnh tầng trệt → khung cửa sáng [x0, x1, z0, z1] theo phần ảnh (outils/thanh_pho/soi/khung.py) ; ảnh không có tên ở đây là cửa kéo, cửa gỗ đóng : không sáng.
import * as THREE from 'three';
import { GIO } from './gio_toi.js';
import { datDenNha } from './den_pho.js';
const M = 39.37, kep = (v, a, b) => Math.max(a, Math.min(b, v));
const HN = (a, b) => { let x = Math.imul((a | 0) + 911, 2246822519) ^ Math.imul((b | 0) + 31, 3266489917); x = Math.imul(x ^ x >>> 14, 1274126177); return ((x ^ x >>> 16) >>> 0) / 4294967296; };
const KHUYA = /PHỞ|BÚN|CƠM|LẨU|ỐC|BIA|QUÁN|NHẬU|CÀ PHÊ|COFFEE|CAFE|TRÀ|KARAOKE|HOTEL|KHÁCH SẠN|THUỐC|CHÈ|KEM/i;
// gọi ngay sau dungNha(B, e.N) : B.cuaTret = [[s0, s1, z0, z1, o, t1, khung toạ độ, tên ảnh]] do nha.js ghi, mỗi gian một phần tử
export function cuaSang(B, BANG, ra) {
  const L = B.cuaTret, cu = [B.goc, B.rs, B.ro, B.cong]; B.cuaTret = null; for (const C of L || []) { [B.goc, B.rs, B.ro, B.cong] = C[6]; const d = mot(B, C, BANG); if (d) ra.push(d); } [B.goc, B.rs, B.ro, B.cong] = cu;
}
function mot(B, C, BANG) {
  let [s0, s1, z0, z1, o, G, , anh] = C;
  if (anh) { const k = BANG[anh]; if (!k) return null; const w = s1 - s0, h = z1 - z0; [s0, s1, z0, z1] = [s0 + w * k[0], s0 + w * k[1], z0 + h * k[2], z0 + h * k[3]]; }
  else if (!(/^(mo|kinh|go_kinh)$/.test(G.cua?.k) && (G.bien || G.hang || G.cua.k === 'mo'))) return null;
  const n = B.cong ? 6 : 1, P = Array.from({ length: n + 1 }, (_, i) => { const s = s0 + (s1 - s0) * i / n; return [B.ra(s, z0, o + .035), B.ra(s, z1, o + .035)]; });
  const g = B.ra((s0 + s1) / 2, z0, o), q = B.ra((s0 + s1) / 2, z0, o + 1), x = g[0] | 0, y = g[2] | 0, r = HN(x, y), r2 = HN(y, x), chu = String(G.bien?.chu || G.cho?.chu || '');
  // giờ đóng cửa : phần lớn 20 giờ 30 đến 22 giờ ; hàng ăn, cà phê, nhà thuốc muộn hơn ; vài nhà sáng suốt
  const dong = r > .95 ? 25 : KHUYA.test(chu) || G.hang === 'ban' ? 21.75 + r * 1.9 : r < .2 ? 18.6 + r * 7 : r < .75 ? 20.4 + (r - .2) * 2.6 : 21.8 + (r - .75) * 5;
  return { P, x: g[0], y: -g[2], nx: (q[0] - g[0]) / M, ny: -(q[2] - g[2]) / M, w: Math.abs(s1 - s0), h: z1 - z0, dong, s: .75 + r2 * .5, am: r2 < .38 ? 1 : r2 < .65 ? .55 : .1 };
}
export function dungDenNha(ds) {
  const P = [], U = [], A = [], I = [];
  for (const d of ds) d.P.forEach(([a, b], i) => { const n = d.P.length - 1, k = P.length / 3; P.push(...a, ...b); U.push(i / n, 0, i / n, 1); for (let j = 0; j < 2; j++) A.push(d.dong, d.s, d.am); if (i < n) I.push(k, k + 2, k + 3, k, k + 3, k + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I);
  const uG = { value: 0 }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uG }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    vertexShader: 'attribute vec3 aD; uniform float uG; varying vec2 vU; varying float vK, vA; void main() { vU = uv; vA = aD.z; vec4 p = modelViewMatrix * vec4(position, 1.); vK = aD.y * smoothstep(aD.x + .04, aD.x - .04, uG) * smoothstep(18000., 9000., length(p.xyz)); gl_Position = projectionMatrix * p; }',
    // sáng nhất ở trần, dịu dần xuống nền ; mép mờ để không lộ khung vuông
    fragmentShader: 'varying vec2 vU; varying float vK, vA; void main() { if (vK < .01) discard; float e = smoothstep(0., .05, vU.x) * smoothstep(1., .95, vU.x) * smoothstep(0., .06, vU.y) * smoothstep(1., .95, vU.y), t = .26 + .42 * vU.y * vU.y + .3 * exp(-pow((vU.y - .9) / .07, 2.)); gl_FragColor = vec4(mix(vec3(.92, 1., .98), vec3(1., .8, .5), vA) * e * t * vK, 1.); }' }));
  m.name = 'den_nha'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 2; m.visible = false;
  let cho = 0; const doi = () => { cho = 0; m.visible = GIO.dem; uG.value = GIO.gio; datDenNha(GIO.dem ? ds.filter(d => d.dong > GIO.gio) : []); };
  addEventListener('gio-toi', () => { cho ||= requestAnimationFrame(doi); }); doi(); return m;
}
