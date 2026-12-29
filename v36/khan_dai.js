// v34 (anh LE) : học sinh đứng kín hành lang nhìn xuống sân, như ảnh hội thao ngày xưa.
//   gần : người 3D (1 900 rồi 800 tam giác) ; xa : 2 tấm ảnh chụp sẵn từ chính người 3D đó (8 hướng × 4 tư thế).
// Dáng đứng (tì lan can, chống tay, chống cằm, khoanh tay…) nướng sẵn : outils/khan_dai/nuong.cjs → khan_dai/nguoi.bin.
// Vỗ tay, giơ tay, quay đầu tính trong shader. Tọa độ Hammer (x đông, y bắc, z lên), 1 m = 39,37.
import * as THREE from 'three';
import { DEN, DEN_GLSL, taoDenTay } from './khan_gia.js';

const M = 39.37, HUONG = 8, TU = 4, RONG = 1.1, CAO = 2.1, DX = 0.36 * M, R = 1.03;   // R : mặt trên lan can (m)
// lan can nhìn ra sân : a → b = tâm lan can, n = hướng ra sân, z = mặt sàn (đo trong khối va chạm của bản đồ ; lan can cao 40)
const LAN = [];
const lan = (a, b, z) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; LAN.push({ a, d, t, n: [t[1], -t[0]], z }); };   // n = bên phải của a → b
for (const z of [64, 208]) lan([-1845, 627], [-1549, 859], z);                       // dãy chéo, tầng 1 và 2
lan([-1838, 616], [-1539, 850], 352);
lan([-1210, 1131], [-64, 1131], 64); lan([-1338, 1131], [-64, 1131], 208); lan([-1350, 1118], [-64, 1118], 352);   // dãy dài ba tầng
lan([-1450, 1048], [-1360, 1124], 208); lan([-1448, 1036], [-1352, 1115], 352);   // góc nối
lan([-1435, 963], [-1463, 1015], 208); lan([-1423, 966], [-1451, 1020], 352);
lan([-64, 1108], [-64, 330], 208);                                                 // hành lang trên hội trường
// đêm ca nhạc (anh LE) : thêm các bạn đứng trên thềm và bậc thềm cạnh cột gạch tròn ; bỏ hành lang ngay sau phông sân khấu
const SAU_PHONG = LAN[LAN.length - 1], THEM = [];
{ const c = Math.SQRT1_2, hang = (a, b, n, z) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); THEM.push({ a, d, t: [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n, z, them: true }); };
  for (const [l, z] of [[0, 65], [30, 65], [58, 65], [-34, 53], [-60, 41]]) { hang([-1310 + l * -c + 4, 870 + l * c], [-1214 - l * c, 966 + l * c], [c, -c], z); hang([-1212 - l, 984], [-1212 - l, 1096], [1, 0], z); } }   // l : lùi vào trong thềm (âm : xuống bậc)
// màu áo như trong ảnh : phần lớn sơ mi trắng, xen áo khoác vàng, xanh, đen, đỏ
const AO = [[0xffffff, 50], [0xeef2ff, 8], [0x2b2d35, 9], [0xd9a93a, 6], [0xc9b48a, 4], [0x3f6fb5, 6], [0x8fb4e0, 4], [0xb3202c, 4], [0xd96a86, 2], [0x5a4636, 2]];
// tóc và da của mẫu bạn nữ hơi xám : tóc đen lại, da ấm lên (ô dưới bên trái của ảnh chung)
const DAU = `vec3 dauNu(vec3 c, vec2 u, float ao) { if (ao > .5 || u.x > .5 || u.y < .5) return c; float l = dot(c, vec3(.3, .6, .1)); return mix(c * .4, min(c * vec3(1.5, 1.22, 1.08), vec3(1.0)), smoothstep(.07, .2, l)); }
`;
// các bạn đứng dưới sân, vòng ra sau và bên phải hàng ghế (anh LE khoanh trong ảnh). xSau : mép sau của hàng ghế cuối
const SK = [-215, 755], VONG = { dong: [5, 4], vua: [3, 2], thua: [2, 1] };
function choSan(xSau, muc, rnd) {
  const [n0, nB] = VONG[muc] || VONG.dong, ds = [], x0 = xSau - 52, nS = Math.max(n0, Math.ceil((x0 + 1240) / 34)) /* ít ghế thì đứng thêm hàng : phía sau sân luôn đông như lúc 450 ghế (anh LE) */, xa = (x, y) => THEM.some(l => { const s = Math.max(0, Math.min(l.d, (x - l.a[0]) * l.t[0] + (y - l.a[1]) * l.t[1])); return Math.hypot(x - l.a[0] - l.t[0] * s, y - l.a[1] - l.t[1] * s) < 46; });
  const them = (x, y) => { x += (rnd() - .5) * 9; y += (rnd() - .5) * 9; if (Math.abs(y - 755) > 34 && !xa(x, y) && rnd() < .93) ds.push([x, y]); };   // chừa lối đi giữa, và bậc thềm
  for (let r = 0; r < nS; r++) for (let y = 392 - r * 8 + (r % 2) * 12; y < 1082; y += 25) them(x0 - r * 34 - 40 * Math.max(0, 1 - ((y - 755) / 330) ** 2), y);   // phía sau, hơi cong
  for (let r = 0; r < nB; r++) for (let x = x0 + 20 + (r % 2) * 12; x < -500 - r * 14; x += 25) them(x, 386 - r * 34);                                              // bên phải, tới gần cột gạch vuông
  return ds;
}
const MUC_DONG = { dong: { buoc: .5, day: .97, sau: .88, nhom: 0 }, vua: { buoc: .56, day: .9, sau: .22, nhom: .38 }, thua: { buoc: .62, day: .85, sau: .04, nhom: .68 } };

export async function taoKhanDai({ renderer, scene, patch, trace, H2T, LM, sunDir, nhe = false }) {
  const goc = new URL('../v34/khan_dai/nguoi.bin', import.meta.url).href;
  const [b, tex] = await Promise.all([fetch(goc).then(r => { if (!r.ok) throw new Error('nguoi.bin ' + r.status); return r.arrayBuffer(); }), new THREE.TextureLoader().loadAsync(new URL('../v33/khan_gia/nguoi.jpg', import.meta.url).href)]);
  tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const lt = new Uint32Array(b, 0, 1)[0], T = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lt))), O = 4 + lt, NK = T.kieu.length;
  const OW = nhe ? 56 : 80, OH = OW * CAO / RONG | 0;
  const nhom = new THREE.Group(); nhom.name = 'khanDai'; nhom.visible = false; scene.add(nhom);
  const U = { uT: { value: 0 }, uVo: { value: .06 }, uGio: { value: .03 }, uTroi: { value: new THREE.Color(.42, .45, .5) }, uMt: { value: new THREE.Vector3(0, 1, 0) }, map: { value: tex }, sunC: LM.sunC, kD: LM.kD, kI: LM.kI, lmK: LM.lmK, ...DEN };

  // ---------- hình người ----------
  const geoNguoi = (k, m) => {
    const c = T.kieu[k].muc[m], g = new THREE.InstancedBufferGeometry();
    c.pos.forEach((o, i) => g.setAttribute(i ? 'p' + i : 'position', new THREE.BufferAttribute(new Int16Array(b, O + o, c.n * 4), 4)));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, O + c.nor, c.n * 4), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b, O + c.uv, c.n * 2), 2, true));
    g.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(b, O + c.ao, c.n), 1));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, O + c.idx, c.i), 1)); return g;
  };
  const MAX = 1400, TOI_DA = nhe ? [5, 18] : [16, 70], XA = nhe ? [3, 8] : [4, 14];
  const themTung = (g, max) => { for (const a of ['iV', 'iM', 'iL']) g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0; return g; };
  // iV : chỗ đứng, hướng × 100 + cỡ người ; iM : màu áo, số riêng ; iL : nắng, góc đầu quay về giữa sân, hàng đầu (1) / hàng sau (0), kiểu
  const DONG = `uniform float uT, uVo, uGio; attribute vec4 iV, iM, iL;
    float hat(float n) { return fract(sin(n * 91.345) * 47453.5453); }
    // x = mức vỗ tay, y = hai tay khép, z = giơ tay, w = nghiêng người ; cứ vài giây lại đến lượt bạn khác
    vec4 dong(float s) { float q = (uT + s * 37.0) / (6.0 + 4.0 * hat(s)), ph = fract(q), e = smoothstep(0.0, .06, ph) * smoothstep(1.0, .94, ph), r = hat(s * 7.0 + floor(q) * 1.37), h = hat(s * 3.0 + floor(q) * 2.11);
      float g = step(h, uGio) * e, a = step(r, uVo) * e * (1.0 - g), f = 3.2 + 1.6 * hat(s + 9.0), v = abs(sin((uT * f + s * 40.0) * 3.14159)); return vec4(a, smoothstep(.15, .75, v), g, sin(uT * (.35 + .4 * hat(s + 2.0)) + s * 60.0) * .012 + g * .05 * sin(uT * 5.0 + s * 30.0)); }
  `;
  const SANG = `uniform vec3 uTroi, uMt, sunC; uniform float kD, kI, lmK;
    // ánh trời vào từ phía sân (f = hướng ra sân), nắng tính riêng từng người, đèn sân khấu nếu có chương trình buổi tối
    vec3 sang(vec3 n, vec3 f, float nang, vec3 p) { vec3 l = uTroi * kI * (.55 + .45 * max(0.0, dot(n, f)) + .22 * n.y) + sunC * kD * nang * .72 * max(0.0, dot(n, uMt)); l *= lmK; if (uSk > 0.0) l = l * uSkT + denSK(p, n); return l; }
  `;
  const RA = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
  const matNguoi = new THREE.ShaderMaterial({ uniforms: U, fog: false,
    vertexShader: DONG + `attribute vec4 p1, p2, p3; attribute float ao; varying vec2 vUv; varying vec3 vN, vW, vM, vF; varying float vAo, vNg;
      void main() { vec4 d = dong(iM.w); vec3 p = position.xyz, c = mix(p1.xyz, p2.xyz, d.y), n = normal; p = mix(p, c, d.x); p = mix(p, p3.xyz, d.z); p /= 12000.0;
        // quay đầu quanh trục cổ : nhìn về giữa sân, thỉnh thoảng nhìn sang bên
        float dau = clamp(p3.w / 12000.0, 0.0, 1.0), t = uT * .22 + iM.w * 50.0, a = dau * clamp(iL.y + .35 * (smoothstep(.3, .7, hat(floor(t) + iM.w)) - .5) * smoothstep(0.0, .12, fract(t)) * smoothstep(1.0, .88, fract(t)), -.8, .8);
        vec2 k = vec2(p1.w, p2.w) / 12000.0, q = p.xz - k; float ca = cos(a), sa = sin(a); p.xz = k + vec2(q.x * ca + q.y * sa, -q.x * sa + q.y * ca); n.xz = vec2(n.x * ca + n.z * sa, -n.x * sa + n.z * ca);
        p.z += d.w * max(0.0, p.y - .3); p.y += d.z * .025 * abs(sin(uT * 6.0 + iM.w * 30.0));
        p *= fract(iV.w) + .5; float y = floor(iV.w) * .01, cy = cos(y), sy = sin(y); mat3 R = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
        vec4 w = vec4(R * p * ${M.toFixed(2)} + iV.xyz, 1.0); vW = w.xyz; vN = R * n; vF = R * vec3(1.0, 0.0, 0.0); vNg = iL.x; vUv = uv; vM = iM.rgb; vAo = ao; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#include <common>\n` + DEN_GLSL + SANG + DAU + `uniform sampler2D map; varying vec2 vUv; varying vec3 vN, vW, vM, vF; varying float vAo, vNg;
      void main() { vec3 c = dauNu(texture2D(map, vUv).rgb, vUv, vAo), n = normalize(vN); if (vAo > .5 && vAo < 1.5) { float da = smoothstep(.04, .12, c.r - c.g) * smoothstep(.01, .05, c.g - c.b); c *= mix(vM, vec3(1.0), da); }
        gl_FragColor = vec4(c * sang(n, vF, vNg, vW), 1.0); ${RA} }` });
  const LUOI = [0, 1].map(m => T.kieu.map((_, k) => { const o = new THREE.Mesh(themTung(geoNguoi(k, m), TOI_DA[m]), matNguoi); o.frustumCulled = false; o.visible = false; nhom.add(o); return o; }));

  // ---------- chụp sẵn ảnh từng kiểu người ----------
  const COT = HUONG * TU, rt = new THREE.WebGLRenderTarget(COT * OW, NK * OH, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 0 });
  rt.texture.anisotropy = 4;
  {
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-RONG / 2, RONG / 2, CAO, 0, 0.1, 10), q = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, tu: { value: 0 } }, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 p1, p2, p3; attribute float ao; uniform float tu; varying vec2 vUv; varying vec3 vN; varying float vAo; void main() { vec3 p = (tu < .5 ? position.xyz : tu < 1.5 ? p1.xyz : tu < 2.5 ? p2.xyz : p3.xyz) / 12000.0; vUv = uv; vN = mat3(modelMatrix) * normal; vAo = ao; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: DAU + `uniform sampler2D map; varying vec2 vUv; varying vec3 vN; varying float vAo; void main() { float a = .72; vec3 c = dauNu(texture2D(map, vUv).rgb, vUv, vAo); float da = smoothstep(.04, .12, c.r - c.g) * smoothstep(.01, .05, c.g - c.b); if (vAo > .5 && vAo < 1.5 && da < .5) a = 1.0;
        vec3 n = normalize(vN); gl_FragColor = vec4(sqrt(c * (.62 + .22 * n.y + .22 * max(0.0, n.z))), a); }` });
    const cu = { t: renderer.getRenderTarget(), a: renderer.autoClear, xr: renderer.xr.enabled, sm: renderer.shadowMap.enabled, c: renderer.getClearColor(new THREE.Color()), ca: renderer.getClearAlpha() };
    renderer.xr.enabled = false; renderer.shadowMap.enabled = false; renderer.setClearColor(0, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.autoClear = false;
    cam.position.set(0, 0, 4); cam.updateMatrixWorld(true);
    T.kieu.forEach((_, k) => {
      const g0 = geoNguoi(k, 0), g = new THREE.BufferGeometry(); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.setIndex(g0.index); const o = new THREE.Mesh(g, q); o.frustumCulled = false; sc.clear(); sc.add(o);
      for (let t = 0; t < TU; t++) for (let h = 0; h < HUONG; h++) {
        q.uniforms.tu.value = t; o.rotation.y = -Math.PI / 2 + h * 2 * Math.PI / HUONG;   // h = 0 : nhìn thẳng mặt
        rt.viewport.set((t * HUONG + h) * OW + 1, k * OH + 1, OW - 2, OH - 2); renderer.setRenderTarget(rt); renderer.render(sc, cam);
      }
      g.dispose();
    });
    rt.viewport.set(0, 0, rt.width, rt.height); renderer.setRenderTarget(cu.t); renderer.autoClear = cu.a; renderer.xr.enabled = cu.xr; renderer.shadowMap.enabled = cu.sm; renderer.setClearColor(cu.c, cu.ca); q.dispose();
  }
  // hai tấm : chân (sau lan can) và thân trên ; khi nhìn từ sân, thân trên đưa ra ngang lan can cho tay nằm trên lan can chứ không bị che
  const cat = R / CAO, geoXa = new THREE.InstancedBufferGeometry();
  geoXa.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, cat, 0, -.5, cat, 0, -.5, cat, 1, .5, cat, 1, .5, 1, 1, -.5, 1, 1], 3)); geoXa.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); themTung(geoXa, MAX);
  const matXa = new THREE.ShaderMaterial({ uniforms: { ...U, tAnh: { value: rt.texture } }, side: THREE.DoubleSide,
    vertexShader: DONG + `varying vec2 vUv; varying vec3 vW, vM, vN, vF; varying float vNg;
      void main() { vec4 d = dong(iM.w); vec3 v = cameraPosition - iV.xyz; v.y = 0.0; v = normalize(v); vec3 r = vec3(v.z, 0.0, -v.x);
        float s = fract(iV.w) + .5, y = floor(iV.w) * .01, nh = atan(-v.z, v.x) - y, h = mod(floor(-nh / 6.283185 * ${HUONG}.0 + .5), ${HUONG}.0);
        float t = d.z > .5 ? 3.0 : d.x > .5 ? (d.y > .5 ? 1.0 : 2.0) : 0.0; vF = vec3(cos(y), 0.0, -sin(y));
        vec3 w = iV.xyz + (r * (position.x * ${RONG} + d.w * position.y * 1.5) + vec3(0.0, position.y * ${CAO}, 0.0)) * s * ${M.toFixed(2)};
        w += v * position.z * iL.z * max(0.0, dot(vF, v)) * ${(DX + 4).toFixed(1)};
        vW = w; vN = v; vM = iM.rgb; vNg = iL.x; vUv = vec2((t * ${HUONG}.0 + h + position.x + .5) / ${COT}.0, (iL.w + position.y) / ${NK}.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `#include <common>\n` + DEN_GLSL + SANG + `uniform sampler2D tAnh; varying vec2 vUv; varying vec3 vW, vM, vN, vF; varying float vNg;
      void main() { vec4 t = texture2D(tAnh, vUv); if (t.a < .4) discard; vec3 c = t.rgb / max(.72, t.a < .72 ? .72 : 1.0); c = c * c; c *= mix(vec3(1.0), vM, smoothstep(.84, .95, t.a));
        gl_FragColor = vec4(c * 1.25 * sang(vN, vF, vNg, vW), 1.0); ${RA} }` });
  const xa = new THREE.Mesh(geoXa, matXa); xa.frustumCulled = false; nhom.add(xa);
  const geoB = new THREE.InstancedBufferGeometry(); geoB.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, .5, .5, 0, .5, .5, 0, -.5, -.5, 0, -.5], 3)); geoB.setIndex([0, 1, 2, 0, 2, 3]); themTung(geoB, MAX);
  const bong = new THREE.Mesh(geoB, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute vec4 iV; varying vec2 vP; void main() { vP = position.xz * 2.0; gl_Position = projectionMatrix * viewMatrix * vec4(iV.xyz + position * vec3(24.0, 1.0, 24.0) + vec3(0.0, .4, 0.0), 1.0); }`,
    fragmentShader: `varying vec2 vP; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, .5 * (1.0 - smoothstep(.2, 1.0, length(vP)))); }` })); bong.frustumCulled = false; bong.renderOrder = 1; nhom.add(bong);
  for (const m of [matNguoi, matXa]) patch?.(m);
  U.uNhip = { value: 2 }; const den = taoDenTay(U, MAX, true); nhom.add(den.mesh); let demCa = false;

  // ---------- chỗ đứng ----------
  let NG = [];
  const TRUOC = T.kieu.map((x, i) => [x, i]).filter(([x]) => x.truoc).map(x => x[1]), SAU = T.kieu.map((x, i) => [x, i]).filter(([x]) => !x.truoc).map(x => x[1]);
  function xep(muc = 'dong', ca = false, xSau = null) {
    demCa = ca;
    let gieo = 20021; const rnd = () => (gieo = (gieo * 16807) % 2147483647) / 2147483647, D = MUC_DONG[muc] || MUC_DONG.dong, tong = AO.reduce((a, x) => a + x[1], 0), mau = new THREE.Color(); NG = [];
    const them = (L, s, lui, ds, lechYaw) => {
      const px = L.a[0] + L.t[0] * s - L.n[0] * lui, py = L.a[1] + L.t[1] * s - L.n[1] * lui, z = L.z;
      if (NG.length >= MAX) return false;
      if (trace([px, py, z + (L.them ? 44 : 24)], [px, py, z + 60], [6, 6, 20]).frac < 1 || !L.them && trace([px, py, z + 24], [px, py, z + 24], [5, 5, 18]).start) return false;   // vướng cột, tường
      if (trace([px, py, z + 60], [px + L.n[0] * (lui + 6), py + L.n[1] * (lui + 6), z + 60], [4, 4, 4]).frac < 1) return false;   // cột ngay trước mặt
      const san = trace([px, py, z + 20], [px, py, z - 12], [2, 2, 2]); if (san.frac >= 1) return false;
      let k, thu = 0; do k = ds[Math.floor(rnd() * ds.length)]; while (++thu < 4 && (T.kieu[k].ten === 'nu1' && rnd() < .6 || NG.length && NG[NG.length - 1].k === k));
      const K = T.kieu[k]; let r = rnd() * tong, c = 0xffffff; for (const [m, w] of AO) if ((r -= w) < 0) { c = m; break; }
      if (K.ten === 'nu1' || (K.ten === 'nam3' || K.ten === 'nu3') && rnd() < .6) c = 0xffffff; mau.set(c);
      const giua = Math.atan2(620 - py, -800 - px), y0 = Math.atan2(L.n[1], L.n[0]); let ve = giua - y0; ve = Math.atan2(Math.sin(ve), Math.cos(ve));
      let y = y0 + (rnd() - .5) * lechYaw + (K.truoc ? 0 : Math.max(-.45, Math.min(.45, ve * .5))); y = ((y % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const p = H2T(px, py, san.end[2] - 2), dau = [px + L.n[0] * 6, py + L.n[1] * 6, z + 58], h = 420 / Math.max(.05, Math.hypot(sunDir[0], sunDir[1]));
      const nang = trace(dau, [dau[0] + sunDir[0] * h, dau[1] + sunDir[1] * h, dau[2] + sunDir[2] * h], [1, 1, 1]).frac >= 1 ? 1 : 0;
      NG.push({ p, k, x: px, y: py, z, v: [p.x, p.y, p.z, Math.floor(y * 100) + (.475 + rnd() * .045)], m: [mau.r, mau.g, mau.b, .02 + rnd() * .96], l: [nang, Math.max(-.6, Math.min(.6, K.truoc && K.dang !== 'quay' ? ve * .55 : 0)), K.truoc ? 1 : 0, k], d: 0 });
      return true;
    };
    for (const L of ca ? [...LAN.filter(l => l !== SAU_PHONG), ...THEM] : LAN) {
      // nhom > 0 : đứng thành từng nhóm, chỗ đông chỗ vắng
      let s = .22 * M, con = 0, nghi = 0;
      while (s < L.d - .2 * M) {
        if (D.nhom && con <= 0 && nghi <= 0) { if (rnd() < D.nhom) nghi = 1 + rnd() * 4.5 * D.nhom; else con = 2 + Math.floor(rnd() * 5); }
        const b = D.buoc * M * (.88 + rnd() * .26);
        if (nghi > 0) { nghi -= b / M; s += b; continue; }
        con--; if (L.them) { if (rnd() < .9) them(L, s, (rnd() - .5) * 8, SAU, .8); }
        else if (rnd() < D.day) them(L, s, DX, TRUOC, .16);
        if (!L.them && rnd() < D.sau) them(L, s + b * .5, DX + (.5 + rnd() * .08) * M, SAU, .5);
        s += b;
      }
    }
    if (ca && xSau != null) for (const [x, y] of choSan(xSau, muc, rnd)) { const d = Math.hypot(SK[0] - x, SK[1] - y), n = [(SK[0] - x) / d, (SK[1] - y) / d]; them({ a: [x, y], t: [0, 0], n, z: 22, them: true }, 0, 0, SAU, .5); }
    NG.forEach((x, i) => geoB.attributes.iV.array.set(x.v, i * 4)); geoB.instanceCount = NG.length; geoB.attributes.iV.needsUpdate = true; den.xep(NG); luc = -9;
  }
  let luc = -9; const cu = new THREE.Vector3(1e9, 0, 0);
  function chiaMuc(cam) {
    if (luc > 0 && cu.distanceTo(cam) < 12) return; cu.copy(cam); luc = 1;
    for (const x of NG) x.d = x.p.distanceTo(cam);
    const ds = [...NG].sort((a, c) => a.d - c.d), dem = LUOI.map(l => l.map(() => 0)), so = [0, 0]; let nx = 0;
    const ghi = (g, i, x) => { g.attributes.iV.array.set(x.v, i * 4); g.attributes.iM.array.set(x.m, i * 4); g.attributes.iL.array.set(x.l, i * 4); };
    for (const x of ds) {
      const m = x.d < XA[0] * M && so[0] < TOI_DA[0] ? 0 : x.d < XA[1] * M && so[1] < TOI_DA[1] ? 1 : 2;
      if (m < 2) { ghi(LUOI[m][x.k].geometry, dem[m][x.k]++, x); so[m]++; } else ghi(geoXa, nx++, x);
    }
    LUOI.forEach((l, m) => l.forEach((o, k) => { o.geometry.instanceCount = dem[m][k]; o.visible = dem[m][k] > 0; })); geoXa.instanceCount = nx;
    for (const g of [...LUOI.flat().filter(o => o.visible).map(o => o.geometry), geoXa]) for (const a of ['iV', 'iM', 'iL']) g.attributes[a].needsUpdate = true;
  }
  // thỉnh thoảng cả hành lang cùng reo lên vài giây
  let dot = 9, reo = 0;
  return {
    nhom, U, rt, xep, get so() { return NG.length; }, get nguoi() { return NG; },
    reo(giay = 5) { reo = giay; },
    image(dt, cam) {
      if (!nhom.visible) return; U.uT.value += dt; U.uMt.value.copy(H2T(sunDir[0], sunDir[1], sunDir[2])).normalize();
      if (reo > 0) reo -= dt; else if ((dot -= dt) < 0) { dot = 16 + Math.random() * 14; reo = 4 + Math.random() * 3; }
      const k = Math.min(1, dt * 1.6); U.uVo.value += ((reo > 0 ? .5 : .05) - U.uVo.value) * k; U.uGio.value += ((reo > 0 ? .28 : .025) - U.uGio.value) * k;
      den.uGay.value += ((demCa ? 1 : 0) - den.uGay.value) * k; den.mesh.visible = den.uGay.value > .02;
      chiaMuc(cam);
    },
    // người chơi không đi xuyên qua các bạn : đẩy nhẹ ra khỏi vòng tròn chỗ đứng
    chan(P, ext) {
      if (!nhom.visible) return; const z = P.pos[2] - ext[2]; let q = P.pos;
      for (const x of NG) { if (Math.abs(x.z - z) > 30) continue; const dx = q[0] - x.x, dy = q[1] - x.y, d = Math.hypot(dx, dy), r = 20; if (d >= r) continue;
        const e = d < .1 ? [0, 0] : [dx / d * (r - d), dy / d * (r - d)]; q = trace(q, [q[0] + e[0], q[1] + e[1], q[2]]).end; }
      P.pos = [...q];
    },
  };
}
