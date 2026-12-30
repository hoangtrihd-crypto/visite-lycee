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
export function cuaSang(B, BANG, ra, TANG = {}) {
  const L = B.cuaTret, cu = [B.goc, B.rs, B.ro, B.cong], n0 = ra.length; B.cuaTret = null; for (const C of L || []) { [B.goc, B.rs, B.ro, B.cong] = C[6]; const d = mot(B, C, BANG); if (d) ra.push(d); }
  // đèn soi biển : tắt sau khi cửa hàng đóng cửa một lúc ; nhà cửa kéo đóng kín thì hai phần ba vẫn bật tới 19 giờ 30 – 22 giờ
  const x = cu[0][0] | 0, y = cu[0][2] | 0, r = HN(x + 5, y), dong = ra.length > n0 ? Math.max(...ra.slice(n0).map(d => d.dong)) + r * .4 : r < .33 ? 1 : 18.6 + r * 3.6;
  for (const [ds, k] of [[B.chu, 'nChu'], [B.anh, 'nAnh']]) { for (let i = B[k] || 0; i < ds.length; i++) if (ds[i].den) ds[i].den.dong = dong; }
  for (const [[a0, a1, a2], [b0, b1, b2]] of B.bongDen || []) ra.push({ P: [[[a0, a1, a2], [a0, b1, a2]], [[b0, a1, b2], [b0, b1, b2]]], dong, s: 2.2, am: 1, tren: 1 }); B.bongDen = null;
  if (B.cuaTren) for (const C of B.cuaTren) { [B.goc, B.rs, B.ro, B.cong] = C.khung; tang(B, C, TANG, ra); } B.cuaTren = null;
  [B.goc, B.rs, B.ro, B.cong] = cu; B.nChu = B.chu.length; B.nAnh = B.anh.length;
}
// cửa sổ các tầng trên : khoảng một nửa số ô có người bật đèn lúc 19 – 21 giờ (anh LE : lác đác thôi), rồi tắt dần, sau 23 giờ còn rất ít
export const TY_LE = .5;
const giuaTang = r => r < .5 ? 20.7 + r * 2.4 : r < .9 ? 21.9 + (r - .5) * 3 : 23.1 + (r - .9) * 9;   // giờ tắt đèn đi ngủ
function tang(B, C, TANG, ra) {
  const g = B.ra(0, C.z0 ?? C.lo?.[0]?.[2] ?? 0, 0), hx = (g[0] + g[1] * 3) | 0, hy = (g[2] - g[1]) | 0, phong = HN(hx, hy), giu = i => .72 * phong + .28 * HN(hx + i * 17 + 3, hy) ;   // cùng một phòng thường cùng sáng
  const bat = i => (HN(hx + 77, hy + i * 31) < .75 ? phong : HN(hx + i * 13, hy + 9)) < TY_LE;
  if (C.lo) { C.lo.forEach(([s0, s1, z0, z1], i) => { if (bat(i)) ra.push({ P: [s0, s1].map(s => [B.ra(s, z0, -.12), B.ra(s, z1, -.12)]), dong: giuaTang(giu(i)), s: .7, am: HN(hy, hx) < .7 ? 1 : .3, tren: 1 }); }); return; }
  const K = TANG[C.ten]; if (!K) return; const { w, n, z0, z1, noi } = C, W = w / n, H = z1 - z0;
  for (let t = 0; t < n; t++) K.forEach(([x0, x1, y0, y1, sang], i) => {
    if (!bat(i + t * 8)) return; const lat = t & 1, a = t * W + W * (lat ? 1 - x1 : x0), e = t * W + W * (lat ? 1 - x0 : x1), c = z0 + H * y0, d = z0 + H * y1; let o = .012;
    if (noi) { const s = (a + e) / 2 / w, z = (c + d) / 2 - C.zn; for (const q of noi) if (!/[tgd]/.test(q[7] || '') && q[0] < s && q[1] > s && q[2] < z && q[3] > z) o = q[4] + .012; }
    o += .025; const [u0, u1] = lat ? [x1, x0] : [x0, x1];
    B.anh.push({ ten: C.ten, lat: 0, uv: [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], q: [[a, c], [e, c], [e, d], [a, d]].map(([s, z]) => B.ra(s, z, o)), S: [[0, 0], [1, 0], [1, 1], [0, 1]].map(v => [...v, Math.min(1, (e - a) / 8)]), den: { k: 3, dong: giuaTang(giu(i + t * 8)), hat: HN(hx + (HN(hx, i) < .7 ? 0 : i), hy + 5), sang: sang / 255 } });
  });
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
  let cho = 0; const doi = () => { cho = 0; m.visible = GIO.dem; uG.value = GIO.gio; datDenNha(GIO.dem ? ds.filter(d => !d.tren && d.dong > GIO.gio) : []); };
  addEventListener('gio-toi', () => { cho ||= requestAnimationFrame(doi); }); doi(); return m;
}
