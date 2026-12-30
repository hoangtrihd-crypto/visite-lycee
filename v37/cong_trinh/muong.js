// Mương Lê Thanh Nghị (30/12/2026), theo lời LE và ảnh phố 6/2025 : hai bờ bê tông xây viên, dốc 60 độ, nước sẫm thấp hơn mặt đường 2 m, bè cây và bèo xanh.
// Cạnh dài của mỗi đa giác là bờ dốc ; cạnh ngắn (đầu cầu) là tường gần đứng có miệng cống tối dưới dầm cầu. Nước soi bờ, tán cây, trời : tính trong shader (không vẽ lại cảnh).
import * as THREE from 'three';
import { HE } from '../via_he.js';
import { gioCay } from '../cay_ve.js';
const M = 39.37;
export const ZN = -2.1;                                      // mặt nước so với mặt hè (hè cao hơn đường 0,1 m)
const GO = .35, DOC = GO + (.12 - ZN) / Math.tan(Math.PI / 3), DUNG = .5;   // gờ, chân bờ dốc 60 độ, chân tường đầu cầu
const huong = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
export const gonP = P => P.filter((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 25; });
export const laDau = (p, q) => Math.abs(q[0] - p[0]) > 1.6 * Math.abs(q[1] - p[1]);   // mương chạy bắc nam : cạnh đông tây = đầu cầu
// đa giác thu vào, mỗi cạnh một khoảng riêng (m)
export function thu(P, r) {
  const n = P.length, h = huong(P), C = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], v = [-u[1] * h, u[0] * h], d = r(p, q) * M; return { a: [p[0] + v[0] * d, p[1] + v[1] * d], u, v, d }; });
  return P.map((p, i) => { const A = C[(i + n - 1) % n], B = C[i], x = A.u[0] * B.u[1] - A.u[1] * B.u[0]; if (Math.abs(x) < .12) return [p[0] + (A.v[0] * A.d + B.v[0] * B.d) / 2, p[1] + (A.v[1] * A.d + B.v[1] * B.d) / 2]; const t = ((B.a[0] - A.a[0]) * B.u[1] - (B.a[1] - A.a[1]) * B.u[0]) / x; return [A.a[0] + A.u[0] * t, A.a[1] + A.u[1] * t]; });
}
const chanBo = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, k = Math.abs(q[0] - p[0]) / l; return DOC + (DUNG - DOC) * Math.max(0, Math.min(1, (k - .25) / .6)); };
// bỏ mặt nước chung (cao −1,2 m) trong lòng mương
export function boNuocChung(J, K) {
  const trong = (x, y, p) => { let k = false; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length]; if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) k = !k; }); return k; };
  for (const o of Object.values(J.cells)) { if (!o.n?.length) continue; const r = []; for (let i = 0; i + 5 < o.n.length; i += 6) { const x = (o.n[i] + o.n[i + 2] + o.n[i + 4]) / 3, y = (o.n[i + 1] + o.n[i + 3] + o.n[i + 5]) / 3; if (!K.some(p => trong(x, y, p))) for (let j = 0; j < 6; j++) r.push(o.n[i + j]); } if (r.length !== o.n.length) o.n = r; }
}
// hình bờ : 5,12 m ngang × trọn chiều cao bờ ; viên xám mạch vữa sáng, dưới sẫm vì nước ngâm, rêu, vệt chảy
function hinhBo(an) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let h = 31; const R = () => (h = h * 16807 % 2147483647) / 2147483647;
  g.fillStyle = '#a19c90'; g.fillRect(0, 0, W, H); const n = 13, ch = H / n;
  for (let i = 0; i < n; i++) { let x = -R() * 50; const dau = x; while (x < W + dau) { const w = Math.min(44 + R() * 30, W + dau - x), v = .84 + R() * .3; for (const d of [0, W]) { g.fillStyle = `rgb(${134 * v | 0},${130 * v | 0},${119 * v | 0})`; g.beginPath(); g.roundRect(x + d + 2, i * ch + 2.5, Math.max(4, w - 4), ch - 5, 5); g.fill(); g.fillStyle = 'rgba(40,38,32,.28)'; g.fillRect(x + d + 5, (i + 1) * ch - 5, Math.max(2, w - 10), 2.5); g.fillStyle = 'rgba(255,250,235,.16)'; g.fillRect(x + d + 5, i * ch + 4, Math.max(2, w - 10), 2); } x += w; } }
  for (let i = 0; i < 5200; i++) { g.fillStyle = R() < .5 ? 'rgba(50,46,38,.12)' : 'rgba(235,228,210,.1)'; g.fillRect(R() * W, R() * H, 1 + R() * 4, 1 + R() * 3); }
  for (let i = 0; i < 26; i++) { const x = R() * W, w = 5 + R() * 26, l = H * (.25 + R() * .7), q = g.createLinearGradient(0, 0, 0, l), m = R() < .6 ? '48,46,38' : '70,82,44'; q.addColorStop(0, `rgba(${m},.34)`); q.addColorStop(1, `rgba(${m},0)`); g.fillStyle = q; g.fillRect(x, 0, w, l); }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${70 + R() * 30 | 0},${96 + R() * 26 | 0},50,${.18 + R() * .3})`; g.beginPath(); g.ellipse(R() * W, R() < .5 ? R() * 60 : H * (.55 + R() * .4), 4 + R() * 16, 3 + R() * 7, 0, 0, 6.3); g.fill(); }
  const q = g.createLinearGradient(0, H * .68, 0, H); q.addColorStop(0, 'rgba(34,36,28,0)'); q.addColorStop(.35, 'rgba(34,36,28,.5)'); q.addColorStop(1, 'rgba(20,22,18,.82)'); g.fillStyle = q; g.fillRect(0, H * .68, W, H * .32);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, an); return t;
}
function vatNuoc() {
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  m.onBeforeCompile = s => { s.uniforms.uTg = gioCay.U.t;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aB; varying vec2 vB; varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB; vW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vB; varying vec3 vW; uniform float uTg;
float mH(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float mN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mH(i), mH(i + vec2(1, 0)), f.x), mix(mH(i + vec2(0, 1)), mH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 p = vW.xz / 39.37; vec3 v = normalize(vW - cameraPosition); float xa = length(vW - cameraPosition) / 39.37, gan = 1. / (1. + xa * .03);
  vec2 s = (vec2(mN(p * vec2(2.1, 1.3) + uTg * .25), mN(p * vec2(1.7, 2.3) + 9. - uTg * .2)) - .5) * .028 * gan;
  vec3 r = normalize(vec3(v.x + s.x, max(-v.y, .012), v.z + s.y)); float w = r.x > 0. ? vB.y : vB.x, t = w / max(abs(r.x), .03), h = t * r.y - 2.1, y = p.y + t * r.z;
  // bờ kè, dải sáng dưới tán, thân cây, tán lá, trời
  float tan1 = 1.9 + 1.1 * mN(vec2(y * .32, 3. + step(0., r.x) * 7.)), dinh = 4. + 2.8 * mN(vec2(y * .17, 21. + step(0., r.x) * 5.)) + 1.2 * mN(vec2(y * 1.1, h * .9)), be = .06 + t * .004;
  float khe = smoothstep(.56, .66, mN(vec2(y * 1.4, h * 1.5 + 40.))) * .5;
  vec3 kTroi = mix(vec3(.80, .85, .87), vec3(.52, .66, .78), clamp(r.y * 1.4, 0., 1.)), kCay = mix(vec3(.045, .075, .035), vec3(.10, .15, .06), mN(vec2(y * 2.3, h * 2.))), kBo = vec3(.15, .145, .12) * (.75 + .4 * mN(vec2(y * 3., h * 6.)));
  float than = smoothstep(.09, .05, abs(fract(y / 7.6 + .3 * mN(vec2(floor(y / 7.6), 5.))) - .5) * 7.6 * .5);
  vec3 k = mix(kBo, mix(kTroi * .92, kCay * .4, than), smoothstep(0., be, h)); k = mix(k, mix(kCay, kTroi, khe), smoothstep(tan1 - .25, tan1 + .25, h)); k = mix(k, kTroi, smoothstep(dinh - .4, dinh + .4, h));
  float F = .30 + .66 * pow(1. - clamp(-v.y, 0., 1.), 2.2);
  vec3 nen = vec3(.030, .040, .034) * (.8 + .5 * mN(p * .4));
  vec3 c = mix(nen, k, F);
  // váng và bèo cám xanh : từng mảng, dày hơn ở sát bờ
  float g = min(vB.x, vB.y), bM = mN(p * .16 + 3.) * .6 + mN(p * .55 + 11.) * .3 + mN(p * 2.4) * .1 + .16 * smoothstep(1.6, 0., g), b1 = smoothstep(.62, .67, bM), hat = mN(p * 16.) * .6 + mN(p * 37.) * .4;
  float beo = b1 * smoothstep(.30, .42, hat + (bM - .66) * 1.6) * mix(1., .8, clamp(xa / 60., 0., 1.));
  c = mix(c, mix(vec3(.17, .27, .07), vec3(.36, .47, .15), hat), beo * .92);
  float rac = smoothstep(.80, .84, mN(p * 5.3 + 60.)) * smoothstep(.55, .7, mN(p * .23 + 30.)); c = mix(c, vec3(.42, .40, .33), rac * .5 * gan);
  diffuseColor.rgb *= (c * c * .55 + c * .45) * .84; }`); };
  m.customProgramCacheKey = () => 'muong_nuoc'; return m;
}
// K : các đa giác bờ trên (toạ độ map)
export function dungMuong(K, { sang, vl, them, maxAniso = 4 }) {
  const mBo = vl(new THREE.MeshBasicMaterial({ map: hinhBo(maxAniso), vertexColors: true }), 1), mNuoc = vl(vatNuoc(), 1); mBo.userData.phang = true;
  const E = [0, 0]; for (const [k, P0] of K.entries()) {
    const P = gonP(P0), n = P.length, h = huong(P), A = thu(P, () => GO), B = thu(P, chanBo), G = { p: [], c: [], u: [], ix: [] }; let s = 0; const zA = HE + .12 * M, zB = HE + (ZN - .12) * M;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, l = Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]) / M, V = [[A[i], zA, 0], [A[j], zA, l], [B[j], zB, l], [B[i], zB, 0]].map(([q, z, x]) => ({ q: [q[0], z, -q[1]], x })), e1 = V[1].q.map((v, t) => v - V[0].q[t]), e2 = V[3].q.map((v, t) => v - V[0].q[t]); let N = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const L = Math.hypot(...N) || 1, d = N[1] < 0 ? -1 : 1; N = N.map(v => v / L * d); const m = sang(...N), o = G.p.length / 3;
      V.forEach((v, t) => { G.p.push(...v.q); G.u.push((s + v.x) / 5.12, t < 2 ? 1 : 0); G.c.push(m[0], m[1], m[2]); }); s += l; G.ix.push(...(d > 0 ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2])); }
    const luoi = (G, m, ten) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); if (G.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(G.u, 2)); if (G.c) g.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3)); if (G.b) g.setAttribute('aB', new THREE.Float32BufferAttribute(G.b, 2)); g.setIndex(G.ix); g.computeBoundingSphere(); const q = new THREE.Mesh(g, m); q.name = ten + k; q.userData.khongBong = true; them(q); };
    luoi(G, mBo, 'muong_bo_');
    // nước : từng dải ngang bắc nam 3 m ; aB = khoảng cách tới chân bờ tây, bờ đông
    const D = thu(P, (p, q) => chanBo(p, q) - .06), Y = D.map(p => p[1]), y0 = Math.min(...Y), y1 = Math.max(...Y), S = { p: [], b: [], ix: [] }, m = Math.max(2, Math.ceil((y1 - y0) / M / 3));
    const cat = y => { const X = []; D.forEach((p, i) => { const q = D[(i + 1) % n]; if ((p[1] > y) !== (q[1] > y)) X.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); }); return X.length > 1 ? [Math.min(...X), Math.max(...X)] : null; };
    let truoc = false; const YY = [...Array.from({ length: m + 1 }, (_, i) => y0 + (y1 - y0) * i / m), ...Y.flatMap(y => [y - .05, y + .05])].map(y => Math.min(y1 - .02, Math.max(y0 + .02, y))).sort((a, c) => a - c); for (const y of YY) { const X = cat(y); if (!X) { truoc = false; continue; } const o = S.p.length / 3, w = (X[1] - X[0]) / M; S.p.push(X[0], HE + ZN * M, -y, X[1], HE + ZN * M, -y); S.b.push(0, w, w, 0); if (truoc) S.ix.push(o - 2, o - 1, o, o - 1, o + 1, o); truoc = true; }
    for (let i = 0; i < S.ix.length; i += 3) { const [a, b, c] = S.ix.slice(i, i + 3), f = t => [S.p[t * 3], S.p[t * 3 + 2]], [p, q, r] = [f(a), f(b), f(c)]; if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0) { S.ix[i + 1] = c; S.ix[i + 2] = b; } }
    luoi(S, mNuoc, 'muong_nuoc_');
  }
}
