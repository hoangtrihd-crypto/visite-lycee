// v34 (anh LE) : đêm ca nhạc. Đèn chiếu lên trời từ đỉnh hai cột gạch, và pháo hoa trên mặt hồ.
// Tất cả tính trong shader : cột sáng = 1 lần vẽ, pháo hoa = 2 lần vẽ. Mặt hồ tự phản chiếu (game.js vẽ lại cả cảnh trong nước).
// Kịch bản pháo hoa tính từ đồng hồ chung (gio) : ai xem cũng thấy cùng một quả, và các màn không lặp lại.
import * as THREE from 'three';

const COT = [[-1362, 748, 612], [-355, 320, 366]];   // đỉnh hai cột gạch (Hammer) : cột tròn cạnh thềm, cột vuông cạnh sân khấu

// ---------- số ngẫu nhiên có hạt giống ----------
const bam = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) >>> 0; };
const xucXac = s => { let a = bam(s) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- pháo hoa : các mẫu ----------
// R : bán kính (u), song : giây sáng, roi : sức rơi, can : sức cản, duoi : độ dài vệt (giây), sang : độ sáng, nhay : nhấp nháy
export const MAU = {
  mauDon: { id: 0, R: 1900, song: 2.3, roi: 336, can: 2.6, duoi: 0.2, sang: 1 },          // mẫu đơn : quả cầu tròn
  cuc: { id: 1, R: 2300, song: 2.9, roi: 384, can: 2.1, duoi: 0.75, sang: .8 },            // hoa cúc : tia dài
  lieu: { id: 2, R: 2200, song: 5.2, roi: 672, can: 1.5, duoi: .95, sang: .62, nhay: .5 },  // liễu rủ : vàng, rơi chậm xuống mặt hồ
  dua: { id: 3, R: 2400, song: 3.2, roi: 672, can: 1.7, duoi: .5, sang: 1.1 },             // cây dừa : vài tia to
  vong: { id: 4, R: 2000, song: 2.5, roi: 320, can: 2.4, duoi: 0.22, sang: 1.1 },           // sao Thổ : vòng tròn quanh quả cầu
  haiLop: { id: 5, R: 2150, song: 2.6, roi: 336, can: 2.4, duoi: 0.4, sang: 1 },            // hai lớp hai màu
  tim: { id: 6, R: 1700, song: 2.7, roi: 272, can: 2.6, duoi: 0.16, sang: 1.25 },           // trái tim
  lachTach: { id: 7, R: 2000, song: 3.3, roi: 416, can: 2.0, duoi: 0.3, sang: .8 },        // cuối cùng nổ lách tách trắng
  chuThap: { id: 8, R: 1950, song: 2.8, roi: 368, can: 2.0, duoi: 0.35, sang: .95 },        // mỗi tia tách làm bốn
  phun: { id: 9, R: 3300, song: 2.7, roi: 1760, can: .9, duoi: .28, sang: .85 },           // phun từ mặt nước lên, hình quạt
  sao: { id: 10, R: 1800, song: 2.6, roi: 272, can: 2.6, duoi: 0.16, sang: 1.25 },          // ngôi sao năm cánh
  nhapNhay: { id: 11, R: 2050, song: 4.2, roi: 368, can: 1.8, duoi: 0.12, sang: 1.3, nhay: 1 },   // đốm trắng chớp tắt
  xoan: { id: 12, R: 2100, song: 2.9, roi: 304, can: 2.0, duoi: 0.3, sang: 1 },             // xoắn ốc
};
const TEN = Object.keys(MAU), QUA = TEN.filter(t => t !== 'phun');
const SAC = [[.0, .9, .55], [.04, 1, .55], [.09, 1, .55], [.13, 1, .6], [.33, .95, .5], [.45, 1, .55], [.53, 1, .6], [.6, 1, .62], [.75, 1, .65], [.83, 1, .62], [.92, 1, .62]], VANG = [.105, 1, .6], TRANG = [.6, .25, .92];
const HO = { x: [5600, 7400], y: [-2600, 4000], z: -23 };

// một màn dài 8 giây : trả về danh sách quả pháo { t (giây trong màn, lúc nổ), ten, x, y, z, R, a, b (màu), hat }
export const DAI_MAN = 8;
const KIEU_MAN = 12;
export function manPhao(i) {
  // thứ tự các kiểu màn : xáo lại sau mỗi vòng ; bên trong mỗi màn, mẫu, màu, chỗ và lúc nổ đều ngẫu nhiên
  const v = Math.floor(i / KIEU_MAN), rv = xucXac(v * 7919 + 17), tt = Array.from({ length: KIEU_MAN }, (_, k) => k); for (let k = KIEU_MAN - 1; k > 0; k--) { const j = Math.floor(rv() * (k + 1)); [tt[k], tt[j]] = [tt[j], tt[k]]; }
  const kieu = tt[((i % KIEU_MAN) + KIEU_MAN) % KIEU_MAN], r = xucXac(i * 104729 + 31), ds = [], chon = a => a[Math.floor(r() * a.length)], giua = (a, b) => a + (b - a) * r();
  const mau = () => chon(SAC), hai = () => { const a = mau(); let b; do b = r() < .25 ? VANG : r() < .2 ? TRANG : mau(); while (b === a); return [a, b]; };
  const them = (t, ten, y, z, o = {}) => { const [a, b] = o.m || hai(); ds.push({ t: 1.7 + t, ten, x: (o.x ?? giua(5600, 7400) - 1100) + 1100, y: ym + (y - ym) * (o.x || y !== ym ? 1.35 : 1), z: ten === 'phun' ? HO.z : z, R: MAU[ten].R * (o.R || giua(.8, 1.2)), a: ten === 'lieu' && r() < .75 ? VANG : a, b, hat: r() }); };
  const Y = () => giua(...HO.y), Z = () => giua(4700, 7600), ym = giua(200, 1300);
  if (kieu === 0) for (let k = 0; k < 6; k++) them(k * 1.05 + r() * .4, chon(QUA), Y(), Z());                                            // từng quả, mỗi quả một kiểu
  else if (kieu === 1) { const m = hai(), t = chon(['mauDon', 'cuc', 'haiLop', 'vong']); for (let k = 0; k < 7; k++) them(k * .42, t, ym + (k - 3) * 800, 4700 + 1900 * Math.sin(k / 6 * Math.PI), { m, x: 5400, R: .8 }); them(5, 'lieu', ym, 7300, { R: 1.3 }); }   // cầu vồng từ trái sang phải
  else if (kieu === 2) { for (let k = 0; k < 4; k++) them(k * 1.5, 'lieu', ym + (k % 2 ? 1 : -1) * giua(500, 2200), giua(5800, 7600), { R: giua(1, 1.35) }); }       // rừng liễu vàng
  else if (kieu === 3) { const m = hai(); for (let l = 0; l < 3; l++) for (const s of [-1, 1]) them(l * 1.7 + (s > 0 ? .12 : 0), l === 2 ? 'dua' : chon(['cuc', 'chuThap', 'xoan']), ym + s * (900 + l * 700), 4900 + l * 950, { m, x: 5200 }); }   // đối xứng hai bên
  else if (kieu === 4) { for (let k = 0; k < 5; k++) them(k * .22 - .9, 'phun', ym + (k - 2) * 900, HO.z, { x: 5000 }); const m = hai(); for (let k = 0; k < 5; k++) them(2.6 + (4 - k) * .22, 'phun', ym + (k - 2) * 900, HO.z, { x: 5000, m }); them(4.6, 'mauDon', ym, 6800, { R: 1.5 }); }   // đài phun trên mặt nước
  else if (kieu === 5) { them(.2, 'tim', ym - 1500, 5900, { x: 5200, m: [SAC[0], SAC[10]], R: 1.15 }); them(1.0, 'tim', ym + 1500, 5900, { x: 5200, m: [SAC[10], SAC[0]], R: 1.15 }); them(3.2, chon(['cuc', 'vong']), ym, 7000, { R: 1.3 }); them(4.8, 'nhapNhay', ym, 5400, { R: 1.4 }); }
  else if (kieu === 6) { const m = [mau(), TRANG]; for (let k = 0; k < 9; k++) them(k * .3 + r() * .12, 'lachTach', Y(), Z(), { m: r() < .5 ? m : undefined, R: giua(.6, .95) }); them(4.6, 'dua', ym, 7200, { R: 1.3 }); }   // lách tách dồn dập
  else if (kieu === 7) { for (let k = 0; k < 3; k++) them(k * 1.6, 'vong', ym + (k - 1) * 2000, 5700 + (k % 2) * 1000, { R: 1.25 }); them(5, 'haiLop', ym, 7100, { R: 1.4 }); }
  else if (kieu === 8) { them(.3, 'sao', ym - 1500, 6000, { x: 5200, m: [VANG, SAC[0]] }); them(.9, 'sao', ym + 1500, 6000, { x: 5200, m: [VANG, SAC[0]] }); them(2.4, 'sao', ym, 7200, { x: 5200, R: 1.3, m: [SAC[0], VANG] }); for (let k = 0; k < 3; k++) them(4.2 + k * .25, 'chuThap', ym + (k - 1) * 1700, 5200); }
  else if (kieu === 9) { for (let k = 0; k < 5; k++) them(k * .9, 'xoan', ym + (k - 2) * 1100, 4800 + 600 * k, { R: giua(.75, 1.05) }); them(5.2, 'cuc', ym, 7200, { R: 1.4, m: [VANG, SAC[0]] }); }
  else if (kieu === 10) { them(1.2, chon(QUA), ym, 6900, { R: 1.6 }); them(5, chon(QUA), Y(), Z(), { R: 1.3 }); }                               // lắng lại : hai quả thật to
  else { for (let k = 0; k < 14; k++) them(k * .38 + r() * .2, chon(QUA), Y(), Z(), { R: giua(.75, 1.25) }); for (let k = 0; k < 3; k++) them(5.6 + k * .1, 'lieu', ym + (k - 1) * 2000, 7200, { R: 1.35 }); }   // cao trào
  // lót thêm cho đầy trời : hai ba quả nhỏ ở xa, và cứ ba màn lại có một hàng đài phun trên mặt nước
  if (kieu !== 11) for (let k = 0, n = 2 + Math.floor(r() * 2); k < n; k++) them(.6 + k * 2.4 + r() * 1.2, chon(['mauDon', 'cuc', 'haiLop', 'lachTach', 'nhapNhay']), Y(), giua(3000, 4600), { x: giua(6000, 7000), R: giua(.5, .75) });
  if (kieu !== 4 && r() < .35) { const m = hai(), t = giua(0, 4); for (let k = 0; k < 5; k++) them(t + Math.abs(k - 2) * .18, 'phun', ym + (k - 2) * 1000, HO.z, { x: 5000, m, R: .8 }); }
  return ds.sort((a, b) => a.t - b.t);
}

export function taoDem({ scene, H2T, nhe = false }) {
  const nhom = new THREE.Group(); nhom.name = 'demCaNhac'; nhom.visible = false; scene.add(nhom);
  const U = { uT: { value: 0 }, uNhip: { value: 0 }, uC: { value: 0 }, uH: { value: 720 } };

  // ---------- đèn chiếu trời ----------
  const SO = nhe ? 3 : 4, nT = COT.length * SO, gT = new THREE.InstancedBufferGeometry(), iG = new Float32Array(nT * 4), iD = new Float32Array(nT * 4);
  gT.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, .12, 0, -1, .12, 0, 1, 1, 0, -1, 1, 0], 3)); gT.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5]);
  const chan = COT.map(c => H2T(...c)); for (let i = 0; i < nT; i++) { const c = chan[Math.floor(i / SO)], a = i * 2 * Math.PI / SO; iG.set([c.x + Math.cos(a) * 26, c.y + 10, c.z + Math.sin(a) * 26, i], i * 4); }
  gT.setAttribute('iG', new THREE.InstancedBufferAttribute(iG, 4)); gT.setAttribute('iD', new THREE.InstancedBufferAttribute(iD, 4).setUsage(THREE.DynamicDrawUsage)); gT.instanceCount = nT;
  const tia = new THREE.Mesh(gT, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: U,
    vertexShader: `attribute vec4 iG, iD; uniform float uNhip; varying vec2 vP; varying vec3 vC; varying float vX; vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
      void main() { float l = position.y * position.y * 16000.0; vec3 w = iG.xyz + iD.xyz * l, c = cameraPosition - w, s = normalize(cross(iD.xyz, c)); w += s * position.x * (15.0 + l * .021); vP = vec2(position.x, l);
        vC = mix(hue(iD.w), vec3(1.0), .16); vX = smoothstep(20.0, 400.0, length(c)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `uniform float uC; varying vec2 vP; varying vec3 vC; varying float vX; void main() { float x = abs(vP.x), a = (exp(-x * x * 9.0) * .7 + exp(-x * x * 60.0) * .5) * smoothstep(1.0, .7, x); a *= (.62 * exp(-vP.y / 2600.0) + .2) * smoothstep(16000.0, 6000.0, vP.y); gl_FragColor = vec4((vC + exp(-x * x * 90.0) * .25) * a * uC * vX, 1.0); }` }));
  tia.frustumCulled = false; tia.renderOrder = 2; nhom.add(tia);
  // vỏ đèn và quầng sáng ở chân
  const vo = new THREE.InstancedMesh(new THREE.CylinderGeometry(15, 11, 26, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x16181d, side: THREE.DoubleSide }), nT); vo.frustumCulled = false; nhom.add(vo);
  const gQ = new THREE.BufferGeometry(); gQ.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nT * 3), 3)); gQ.setAttribute('mau', new THREE.BufferAttribute(new Float32Array(nT * 3), 3)); for (let i = 0; i < nT; i++) gQ.attributes.position.setXYZ(i, iG[i * 4], iG[i * 4 + 1] + 8, iG[i * 4 + 2]);
  const quang = new THREE.Points(gQ, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'attribute vec3 mau; uniform float uH; varying vec3 vC; void main() { vC = mau; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(130.0 * uH * projectionMatrix[1][1] * .5 / -v.z, 4.0, 220.0); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'uniform float uC; varying vec3 vC; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); gl_FragColor = vec4((vC * exp(-d * 5.0) * .7 + exp(-d * 40.0)) * uC * smoothstep(1.0, .6, d), 1.0); }' })); quang.frustumCulled = false; quang.renderOrder = 2; nhom.add(quang);
  const _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _c = new THREE.Color();
  function chieuTroi(T, nhip) {
    for (let i = 0; i < nT; i++) {
      const cot = Math.floor(i / SO), k = i % SO, a = T * (.17 + .05 * k) * (cot ? -1 : 1) + k * 2 * Math.PI / SO, f = Math.floor(T / 14 + cot * .5) % 3, u = Math.min(1, (T / 14 + cot * .5) % 1 * 7), ng = f => f === 0 ? .34 + .16 * Math.sin(T * .43 + k) : f === 1 ? .16 + .1 * Math.sin(T * .8) : .5 + .14 * Math.sin(T * .6 + k * 1.7), n = ng((f + 2) % 3) * (1 - u) + ng(f) * u;   // xoay, chụm lại, xòe ra
      _d.set(Math.cos(a) * Math.sin(n), Math.cos(n), Math.sin(a) * Math.sin(n)); const h = (k / SO + cot * .13 + T * .021 + Math.floor(nhip / 16) * .19) % 1;
      iD.set([_d.x, _d.y, _d.z, h], i * 4); _q.setFromUnitVectors(_y, _d); _m.compose(_p.set(iG[i * 4], iG[i * 4 + 1] - 2, iG[i * 4 + 2]), _q, _s); vo.setMatrixAt(i, _m); _c.setHSL(h, 1, .6); gQ.attributes.mau.setXYZ(i, _c.r, _c.g, _c.b);
    }
    gT.attributes.iD.needsUpdate = vo.instanceMatrix.needsUpdate = gQ.attributes.mau.needsUpdate = true;
  }

  // ---------- pháo hoa ----------
  const O = nhe ? 13 : 26, L = nhe ? 7 : 14, TIA = nhe ? 90 : 170, N = TIA * L, LEN = 14;   // O quả cùng lúc, mỗi quả TIA tia, mỗi tia L đốm nối đuôi ; LEN đốm cho vệt bay lên
  const n = O * (N + LEN), pos = new Float32Array(n * 3), aS = new Float32Array(n * 4), rr = xucXac(5);
  for (let o = 0, i = 0; o < O; o++) {
    for (let t = 0; t < TIA; t++) { const y = 1 - 2 * (t + .5) / TIA, g = t * 2.399963 + (rr() - .5) * .25, q = Math.sqrt(1 - y * y), k = .9 + rr() * .12, h = rr(); for (let l = 0; l < L; l++, i++) { pos.set([Math.cos(g) * q * k, y * k, Math.sin(g) * q * k], i * 3); aS.set([o, t, l / L, h], i * 4); } }
    for (let l = 0; l < LEN; l++, i++) { pos.set([rr() - .5, rr() - .5, rr() - .5], i * 3); aS.set([o, -1, l / LEN, rr()], i * 4); }
  }
  const vec4s = () => Array.from({ length: O }, () => new THREE.Vector4()), UP = { ...U, uP: { value: vec4s() }, uK: { value: vec4s() }, uQ: { value: vec4s() }, uA: { value: vec4s() }, uB: { value: Array.from({ length: O }, () => new THREE.Vector3()) }, uNhe: { value: nhe ? 1.25 : 1 } };
  for (const p of UP.uP.value) p.w = -99;
  const KHAI = `uniform float uH, uC, uT; uniform vec4 uP[${O}], uK[${O}], uQ[${O}], uA[${O}]; uniform vec3 uB[${O}];`;   // uP : chỗ nổ, tuổi (< 0 : đang bay lên) ; uK : mẫu, bán kính, giây sáng, hạt ; uQ : rơi, cản, đuôi, nhấp nháy ; uA : màu 1, độ sáng ; uB : màu 2
  const gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gP.setAttribute('aS', new THREE.BufferAttribute(aS, 4));
  const phao = new THREE.Points(gP, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: UP,
    vertexShader: KHAI + `uniform float uNhe; attribute vec4 aS; varying vec3 vC;
      float hat(float n) { return fract(sin(n * 91.345) * 47453.5453); }
      vec3 xoay(vec3 p, float a, float b) { float c = cos(a), s = sin(a); p.xz = mat2(c, -s, s, c) * p.xz; c = cos(b); s = sin(b); p.xy = mat2(c, -s, s, c) * p.xy; return p; }
      void main() {
        int o = int(aS.x + .5); vec4 P = uP[o], K = uK[o], Q = uQ[o], A = uA[o]; float a = P.w, ty = K.x, t = aS.y, h = aS.w, tia = t / ${TIA}.0, s = 0.0, sz = 32.0; vec3 w = P.xyz, c = A.rgb;
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vC = vec3(0.0);
        if (t < -.5) {   // vệt sáng bay từ mặt hồ lên
          if (ty > 8.5 && ty < 9.5 || a > .1 || a < -1.6) return; float u = 1.0 + (a - aS.z * .34) / 1.6; if (u < 0.0 || u > 1.0) return; float e = 1.0 - (1.0 - u) * (1.0 - u);
          w = vec3(P.x + (K.w - .5) * 500.0 * (1.0 - e), mix(-23.0, P.y, e), P.z + (hat(K.w) - .5) * 700.0 * (1.0 - e)) + position * 40.0 * aS.z; s = (1.0 - aS.z) * .8 * (.7 + .3 * hat(h + floor(uT * 30.0))); c = vec3(1.0, .75, .4); sz = 20.0;
        } else {
          if (a < 0.0 || a > K.z) return; float lag = aS.z * Q.z * (1.0 + a * 1.3), b = a - lag; if (b < 0.0) return;
          vec3 d = position; float R = K.y, k = Q.y, long_ = aS.z;
          if (ty > 2.5 && ty < 3.5) { float n = mod(t, 9.0), g = n * .698 + K.w * 6.28; d = normalize(vec3(cos(g), .28 + .5 * hat(n + K.w * 9.0), sin(g))) * (1.0 - .1 * h); long_ = (floor(t / 9.0) + aS.z) / ${Math.ceil(TIA / 9)}.0; b = a - long_ * Q.z * 1.4; if (b < 0.0) return; d += position * .035; sz = 42.0 * (1.0 - .6 * long_); }
          else if (ty > 3.5 && ty < 4.5) { if (tia < .5) { float g = tia * 2.0 * 6.2832; d = xoay(vec3(cos(g), 0.0, sin(g)) * 1.08, K.w * 6.28, .5 + K.w * .5); c = uB[o]; } else d *= .55; }
          else if (ty > 4.5 && ty < 5.5) { if (mod(t, 2.0) < .5) { d *= .52; c = uB[o]; } }
          else if (ty > 5.5 && ty < 6.5) { float g = tia * 6.2832; vec2 q = vec2(16.0 * pow(sin(g), 3.0), 13.0 * cos(g) - 5.0 * cos(2.0 * g) - 2.0 * cos(3.0 * g) - cos(4.0 * g)) / 16.0; float y = (K.w - .5) * .6; if (mod(t, 4.0) < .5) { q *= .6; c = uB[o]; } d = vec3(q.x * sin(y), q.y, q.x * cos(y)); }
          else if (ty > 8.5 && ty < 9.5) { float g = (tia - .5) * 1.5; d = normalize(vec3((h - .5) * .16, 1.0, g)) * (.72 + .3 * hat(t)); }
          else if (ty > 9.5 && ty < 10.5) { float g = tia * 5.0, i = floor(g), f = fract(g), a0 = i * 1.25664, a1 = a0 + .62832, a2 = a0 + 1.25664; vec2 p0 = vec2(sin(a0), cos(a0)), p1 = vec2(sin(a1), cos(a1)) * .4, p2 = vec2(sin(a2), cos(a2)); vec2 q = f < .5 ? mix(p0, p1, f * 2.0) : mix(p1, p2, f * 2.0 - 1.0); if (mod(t, 5.0) < .5) { q *= .45; c = uB[o]; } d = vec3(0.0, q.y, q.x); }
          else if (ty > 11.5) { float g = tia * 6.2832 * 3.0 + K.w * 6.28, q = .25 + .75 * tia; d = xoay(vec3(cos(g) * q, (tia - .5) * .5, sin(g) * q), K.w * 9.0, .4); c = mix(c, uB[o], tia); }
          float e = 1.0 - exp(-k * b); vec3 di = d * R * e; if (ty > 8.5 && ty < 9.5) di = d * R * (1.0 - exp(-k * b)) / k * 1.35;
          if (ty > 7.5 && ty < 8.5 && b > .75) { float g = floor(h * 4.0) * 1.5708 + K.w * 3.0; vec3 n = normalize(d + .001), x = normalize(cross(n, vec3(.31, .9, .2))), y = cross(n, x); float m = floor(t / 4.0) * 4.0; di += (x * cos(mod(t, 4.0) * 1.5708) + y * sin(mod(t, 4.0) * 1.5708)) * R * .32 * (1.0 - exp(-3.0 * (b - .75))); c = uB[o]; }
          w += di; w.y -= Q.x * (b / k - e / (k * k));
          if (ty > 8.5 && ty < 9.5 && w.y < -24.0) return; w.y = max(w.y, -22.0);
          float u = a / K.z; s = pow(1.0 - u, .85) * 1.25 * mix(1.35, .22, long_) * (1.0 + 2.2 * exp(-a * 7.0)); sz *= mix(1.0, .55, long_);
          c = mix(c, vec3(1.0), .75 * exp(-a * 6.0)); if (ty > .5 && ty < 1.5) c = mix(c, uB[o], smoothstep(.3, .55, u + long_ * .05)); if (ty < .5) c = mix(c, uB[o], smoothstep(.55, .8, u) * step(.5, K.w));
          float nh = hat(h * 13.0 + t + floor(uT * (ty > 10.5 && ty < 11.5 ? 9.0 : 22.0) + h * 7.0)); s *= mix(1.0, step(.55, nh) * 2.0, Q.w * smoothstep(.12, .35, u));
          if (ty > 6.5 && ty < 7.5 && u > .5) { float z = step(.78, hat(t * 3.1 + aS.z * 17.0 + floor(uT * 24.0))); s = z * 1.7 * (1.0 - u) * 1.8; w += (vec3(hat(t + aS.z), hat(t + 2.0 + aS.z), hat(t + 5.0 + aS.z)) - .5) * 260.0; c = mix(vec3(1.0, .95, .85), uB[o], .25); }
        }
        vec4 v = viewMatrix * vec4(w, 1.0); if (v.z > -10.0) return; float px = sz * uNhe * uH * projectionMatrix[1][1] * 1.5 / -v.z; s *= min(1.0, px / 2.2 + .15); gl_PointSize = clamp(px, 2.0, 46.0); vC = c * s * A.a * uC; gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'varying vec3 vC; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p), g = exp(-d * 3.2) - .04, l = exp(-d * 16.0); if (g < 0.0) discard; gl_FragColor = vec4(vC * g * 1.25 + dot(vC, vec3(.4)) * l, 1.0); }' }));
  phao.frustumCulled = false; phao.renderOrder = 2; nhom.add(phao);
  // chớp sáng lúc nổ và quầng khói sáng nhẹ
  const gC = new THREE.BufferGeometry(), sC = new Float32Array(O * 3); for (let o = 0; o < O; o++) sC[o * 3] = o; gC.setAttribute('position', new THREE.BufferAttribute(sC, 3));
  const chop = new THREE.Points(gC, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: UP,
    vertexShader: KHAI + 'varying vec3 vC; void main() { int o = int(position.x + .5); vec4 P = uP[o], K = uK[o]; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vC = vec3(0.0); if (P.w < 0.0 || P.w > K.z) return; float phun = step(8.5, K.x) * step(K.x, 9.5), s = (exp(-P.w * 8.0) * .75 + .2 * exp(-P.w * .9)) * mix(1.0, .35, phun); vec4 v = viewMatrix * vec4(P.xyz - vec3(0.0, uQ[o].x * P.w * .12, 0.0), 1.0); if (v.z > -10.0) return; gl_PointSize = clamp(K.y * 2.1 * mix(1.0, .4, phun) * uH * projectionMatrix[1][1] * .5 / -v.z, 8.0, 900.0); vC = mix(uA[o].rgb, vec3(1.0), .35 * exp(-P.w * 8.0)) * s * uC; gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying vec3 vC; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); if (d > 1.0) discard; gl_FragColor = vec4(vC * (exp(-d * 5.0) - .0067), 1.0); }' })); chop.frustumCulled = false; chop.renderOrder = 1.9; nhom.add(chop);

  let manNay = null, hang = [], o = 0; const dang = Array(O).fill(null), loe = new THREE.Color(0, 0, 0); let khiNo = null, batPhao = true;
  const cong = h => _c.setHSL(...h);
  function phong(q, T) {
    const M = MAU[q.ten], i = o; o = (o + 1) % O; dang[i] = { ...q, song: M.song, no: false }; const p = H2T(q.x, q.y, q.z); UP.uP.value[i].set(p.x, p.y, p.z, T - q.T); UP.uK.value[i].set(M.id, q.R, M.song, q.hat); UP.uQ.value[i].set(M.roi, M.can, M.duoi, M.nhay || 0);
    cong(q.a); UP.uA.value[i].set(_c.r, _c.g, _c.b, M.sang); cong(q.b); UP.uB.value[i].set(_c.r, _c.g, _c.b);
  }
  return {
    nhom, U, loe, dang, get bat() { return batPhao; }, set bat(v) { batPhao = v; if (!v) hang = []; else manNay = null; }, set khiNo(f) { khiNo = f; },
    // T : đồng hồ chung (giây) ; nhip : số nhịp nhạc ; k : 0…1 độ tối của trời
    image(dt, T, nhip, k, cao) {
      nhom.visible = k > .02; if (!nhom.visible) return; U.uT.value = T % 1000; U.uC.value = k; U.uH.value = cao; U.uNhip.value = nhip; chieuTroi(T % 100000, nhip);
      const i = Math.floor(T / DAI_MAN);
      if (batPhao && i !== manNay) { const moi = j => manPhao(j).map(q => ({ ...q, T: j * DAI_MAN + q.t })); if (manNay == null || i !== manNay + 1) { hang = [...moi(i - 1), ...moi(i)].filter(q => q.T + MAU[q.ten].song * .6 > T); for (const p of UP.uP.value) p.w = -99; dang.fill(null); } else hang.push(...moi(i)); manNay = i; }
      while (hang.length && hang[0].T - 1.65 <= T) phong(hang.shift(), T);
      loe.setRGB(0, 0, 0);
      for (let j = 0; j < O; j++) { const q = dang[j]; if (!q) continue; const a = T - q.T; UP.uP.value[j].w = a; if (a >= 0 && !q.no) { q.no = true; if (a < .5) khiNo?.(q); } if (a > q.song) { dang[j] = null; UP.uP.value[j].w = -99; } else if (a >= 0) { const s = Math.exp(-a * 2.2) * q.R / 2000 * (q.ten === 'phun' ? .4 : 1); cong(q.a); loe.r += (_c.r * .7 + .3) * s; loe.g += (_c.g * .7 + .3) * s; loe.b += (_c.b * .7 + .3) * s; } }
      phao.visible = chop.visible = dang.some(Boolean);
      const m = Math.max(loe.r, loe.g, loe.b); if (m > 1.2) loe.multiplyScalar(1.2 / m);
    },
  };
}
