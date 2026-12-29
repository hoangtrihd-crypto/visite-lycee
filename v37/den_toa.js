// v36 (anh LE) : show ánh sáng trên tòa nhà. Dây đèn LED chạy dọc theo cột, lan can, mép sàn, mép mái (đúng các đường anh LE vẽ ; 2026-12-29 : đến hết trường, tháp tròn, mái hiên, mái tôn), sáng thành sóng theo nhịp nhạc.
// Cách làm như dây đèn thật : mỗi bóng có địa chỉ riêng. Mỗi khung hình JS tính màu từng bóng rồi ghi vào một ảnh nhỏ (một hàng = một đoạn dây, 32 bóng).
// Shader chỉ đọc màu trong ảnh, không rẽ nhánh : một lần vẽ cho cả tòa nhà (card Intel yếu, xem bài học ở ca_dem.js).
// Tọa độ Hammer (x đông, y bắc, z lên). s : quãng đường vòng quanh sân, từ trái sang phải khi nhìn lên sân khấu ; sóng ngang chạy theo s, sóng dọc theo z.
import * as THREE from 'three';

const COT = 0, LAN = 1, SAN = 2, MAI = 3, BANG = 4, THAP = 5, NGAN = 32, DAI = 320;
export const DAY = [];   // { a, b, loai, tang, k (cột thứ mấy), s0, s1 }
{
  const day = (a, b, loai, tang, s0, s1, k = 0) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / DAI - .1)), t = (p, q, u) => p + (q - p) * u; for (let i = 0; i < n; i++) DAY.push({ a: a.map((v, j) => t(v, b[j], i / n)), b: a.map((v, j) => t(v, b[j], (i + 1) / n)), loai, tang, k, s0: t(s0, s1, i / n), s1: t(s0, s1, (i + 1) / n) }); };
  let k = 0;
  // dãy chéo (bên trái sân) : trục cột ở TR + t.d, đèn đưa ra phía sân theo n
  const T = [.787, .617], N = [.617, -.787], ch = (goc, d, ra, z) => [goc[0] + T[0] * d + N[0] * ra, goc[1] + T[1] * d + N[1] * ra, z], D1 = [-1848.5, 625.5], D3 = [-1840, 614.5], ngang = (goc, d0, d1, ra, z, l, t) => day(ch(goc, d0, ra, z), ch(goc, d1, ra, z), l, t, 20 + d0, 20 + d1);
  for (const [z, l, t] of [[104, LAN, 0], [184, SAN, 1], [208, SAN, 1], [248, LAN, 1]]) ngang(D1, 4, 378, 7, z, l, t);
  for (const [z, l, t] of [[320, SAN, 2], [351, SAN, 2], [392, LAN, 2], [496, MAI, 3], [543, MAI, 3]]) ngang(D3, 0, 386, l === MAI ? 10 : 7, z, l, t);
  for (let i = 0; i < 7; i++) { day(ch(D3, i * 64, 7, 354), ch(D3, i * 64, 7, 494), COT, 2, 20 + i * 64, 20 + i * 64, k); k++; }
  for (const d of [0, 192]) day(ch(D1, d, 9, 64), ch(D1, d, 9, 318), COT, 0, 20 + d, 20 + d, d ? 3 : 0);
  // góc nối
  day([-1446, 1044, 248], [-1356, 1120, 248], LAN, 1, 420, 530); day([-1444, 1032, 392], [-1350, 1111, 392], LAN, 2, 420, 530);
  // dãy dài ba tầng (mặt nhìn xuống sân), x −1345 → −62
  const X = x => 535 + x + 1345, dai = (x0, x1, y, z, l, t) => day([x0, y, z], [x1, y, z], l, t, X(x0), X(x1));
  const CHINH = [-1088, -896, -704, -576, -448, -320, -192, -64];
  CHINH.forEach((x, i) => { const x0 = i ? CHINH[i - 1] + 5 : -1212; dai(x0, x - 5, 1126.5, 105, LAN, 0); });   // lan can tầng 1 đứt quãng ở mỗi cột
  dai(-1152, -62, 1126.3, 184, SAN, 1); dai(-1152, -62, 1126.3, 208, SAN, 1); dai(-1276, -62, 1124.4, 249, LAN, 1);
  dai(-1351, -62, 1112.4, 321, SAN, 2); dai(-1351, -62, 1112.4, 351, SAN, 2); dai(-1351, -62, 1113, 392.5, LAN, 2);
  dai(-1280, -62, 1108.4, 489, MAI, 3); dai(-1280, -62, 1108.4, 536, MAI, 3);
  for (let i = 0; i < 21; i++) { const x = -1344 + i * 64; day([x, 1112, 354], [x, 1112, 487], COT, 2, X(x), X(x), k++); }
  for (const x of [-1280, ...CHINH]) day([x, 1124.2, x < -1200 ? 210 : 60], [x, 1124.2, 318], COT, 0, X(x), X(x), 7 + Math.round((x + 1344) / 64));
  for (let i = 0; i < 9; i++) { const x = -1240 + i * 128; day([x, 1112.4, 322], [x, 1112.4, 350], COT, 1, X(x), X(x), 8 + i * 2); if (x > -1150) day([x, 1126.3, 185], [x, 1126.3, 207], COT, 1, X(x), X(x), 8 + i * 2); }   // gióng ngắn giữa hai mép sàn
  // bảng chữ trên mái sân khấu, rồi cột gạch vuông
  const Y = y => 1820 + 1127 - y; for (const z of [294.5, 374]) day([-356.5, 1127, z], [-356.5, 394, z], BANG, z < 300 ? 2 : 2.5, Y(1127), Y(394));
  for (const y of [1127, 394]) day([-356.5, y, 297], [-356.5, y, 371], BANG, 2, Y(y), Y(y), k);
  for (const y of [392, 232]) day([-465.5, y + (y > 300 ? 1.5 : -1.5), 24], [-465.5, y + (y > 300 ? 1.5 : -1.5), 393], THAP, 0, Y(y) + 6, Y(y) + 6, k++);
  day([-465.5, 393.5, 393], [-465.5, 230.5, 393], THAP, 3, Y(393) + 6, Y(230) + 6);
  // ---- 2026-12-29 (anh LE) : nối dài đến hết trường. Số đo lấy từ hình chiếu thẳng của map ----
  // dãy dài phía sau sân khấu, x −62 → 962 (tới mặt phố) ; ô cầu thang và chỗ có mái nối thì không có lan can
  dai(-62, 962, 1108.4, 489, MAI, 3); dai(-62, 962, 1108.4, 536, MAI, 3); dai(-62, 962, 1113, 392.5, LAN, 2); dai(-62, 962, 1112.4, 351, SAN, 2); dai(385, 962, 1112.4, 321, SAN, 2); dai(-62, 385, 1112.4, 337, SAN, 2);
  k = 28; for (let i = 21; i < 36; i++) { const x = -1344 + i * 64; day([x, 1112, 354], [x, 1112, 487], COT, 2, X(x), X(x), k++); }
  for (let x = 64; x < 960; x += 128) day([x, 1124.2, 60], [x, 1124.2, 318], COT, 0, X(x), X(x), 7 + Math.round((x + 1344) / 64));
  day([964, 1106, 60], [964, 1106, 536], COT, 1, X(964), X(964), k);
  dai(69, 315, 1124.4, 249, LAN, 1); for (let x = 448; x < 960; x += 128) { dai(x + 5, x + 123, 1126.5, 105, LAN, 0); dai(x + 5, x + 123, 1124.4, 249, LAN, 1); } for (const z of [184, 208]) dai(448, 962, 1126.3, z, SAN, 1);
  // góc nối hai dãy : mép mái, mép sàn ; đoạn ngắn sát tháp tròn
  for (const [z, l, t] of [[320, SAN, 2], [351, SAN, 2], [496, MAI, 3], [543, MAI, 3]]) { day([-1442, 1026.5, z], [-1343, 1107.5, z], l, t, 425, 535); if (z > 400) day([-1343, 1107.5, z], [-1280, 1107.5, z], l, t, 535, 600); }
  for (const [z, l, t] of [[351, SAN, 2], [392, LAN, 2], [496, MAI, 3], [543, MAI, 3]]) day([-1414, 970, z], [-1441.5, 1026, z], l, t, 408, 425); day([-1431, 964, 248], [-1457, 1018, 248], LAN, 1, 408, 425);
  // tháp gạch tròn : vòng quanh mép trên, hai bên khe kính, cạnh giáp dãy nhà
  const TRON = [[-1549, 855], [-1426.5, 696], [-1411, 683.5], [-1396, 673], [-1362, 667], [-1331, 673], [-1314.5, 681], [-1300.5, 694], [-1300, 726], [-1293.5, 743], [-1293.5, 761], [-1300.5, 781], [-1308, 800], [-1428, 953.5]];
  { let s = 380; for (let i = 1; i < TRON.length; i++) { const [a, b] = [TRON[i - 1], TRON[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 6; day([...a, 606], [...b, 606], THAP, 3, s, s + l, 6); s += l; } }
  for (const [x, y, z, n] of [[-1300.5, 694, 28, 6], [-1306, 711, 28, 7], [-1428, 953.5, 210, 8]]) day([x, y, z], [x, y, 604], THAP, 1, 440, 440, n);
  // mái hiên trên thềm : mép trên, mép dưới
  for (const z of [184, 207]) { day([-1326.5, 819.5, z], [-1150, 991, z], SAN, 1, 440, 560); day([-1150, 991, z], [-1150, 1122, z], SAN, 1, 560, 640); }
  // mái tôn dọc sân, đối diện dãy nhà : sóng chạy cùng chiều với dãy nhà
  for (const z of [113, 143]) dai(-1984, -468, 198.5, z, BANG, 1);
}
const S_DAI = 2740, Z0 = 24, Z1 = 543, SO_COT = 44;

// ---------- số ngẫu nhiên có hạt giống : ai xem cũng thấy cùng một màn ----------
const bam = n => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const mau = h => [0, 4, 2].map(o => Math.min(1, Math.max(0, Math.abs((h * 6 + o) % 6 - 3) - 1)));
const M = { do: [1, .06, .05], cam: [1, .38, .03], vang: [1, .72, .12], luc: [.08, 1, .25], ngoc: [.05, .95, .75], lam: [.08, .28, 1], tim: [.5, .1, 1], hong: [1, .12, .6], trang: [.85, .92, 1], am: [1, .8, .5] };
const BO = [[M.do, M.vang, M.trang], [M.lam, M.ngoc, M.trang], [M.tim, M.hong, M.trang], [M.luc, M.ngoc, M.trang], [M.hong, M.vang, M.lam], [M.lam, M.do, M.trang], [M.cam, M.tim, M.vang], [M.ngoc, M.hong, M.trang], [M.vang, M.am, M.do], [M.do, M.luc, M.trang]];
const khop = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, le = x => x - Math.floor(x), dap = (b, n = 3) => Math.exp(-le(b) * n);
// đầu sóng sáng, đuôi mờ dần phía sau : x = khoảng cách sau đầu sóng (0…1)
const duoi = (x, dai) => (x < 0 ? khop(-.012, 0, x) : Math.exp(-x / dai));

// một màn : f(L, b, C, o) ; L = bóng { s, z (0…1), loai, tang, k, u }, b = số nhịp từ đầu màn, C = bộ ba màu, o = [r, g, b] cộng dồn
const cong = (o, c, a) => { o[0] += c[0] * a; o[1] += c[1] * a; o[2] += c[2] * a; };
export const MAN = {
  ngang: ['Sóng ngang', (L, b, C, o) => { for (let i = 0; i < 3; i++) { const x = le(b / 4 - i / 3 - L.s * .95); cong(o, C[(i + Math.floor(b / 4 - i / 3 - L.s * .95) * 2 + 999) % 3], duoi(x, .22)); } cong(o, C[1], .16); }],
  doc: ['Sóng dọc', (L, b, C, o) => { const w = b / 2 - L.z * .8, x = le(w); cong(o, C[((Math.floor(w) % 3) + 3) % 3], duoi(x, .34)); cong(o, C[0], .15); }],
  cheo: ['Sóng chéo', (L, b, C, o) => { const w = b / 4 + (Math.floor(b / 8) % 2 ? 1 : -1) * L.s * 1.6 - L.z * .5, a = .5 + .5 * Math.sin(w * 6.283); cong(o, C[0], a * a * a); cong(o, C[1], (1 - a) ** 2 * .8 + .06); }],
  toa: ['Tỏa từ sân khấu', (L, b, C, o) => { const d = Math.hypot((L.s - .8) * 2.2, (L.z - .35) * .5), w = b / 2 - d, x = le(w); if (b / 2 > d || b > 2) cong(o, C[((Math.floor(w) % 3) + 3) % 3], duoi(x, .3)); cong(o, C[1], .15); }],
  duoiCot: ['Đuổi cột', (L, b, C, o) => { const n = b * 4, dai = SO_COT, p = n % (2 * dai), d = p < dai ? p : 2 * dai - p, chieu = p < dai ? 1 : -1; if (L.loai === COT || L.loai === THAP) { const x = (d - L.k) * chieu, y = (dai - d - L.k) * -chieu; cong(o, C[2], x >= 0 ? Math.exp(-x * .5) : 0); cong(o, C[0], y >= 0 ? Math.exp(-y * .5) * .9 : 0); } else cong(o, C[0], .2 + .6 * dap(b, 4) * (L.loai === MAI || L.loai === BANG ? 1 : .5)); }],
  cotNhac: ['Cột nhạc', (L, b, C, o) => { const h = k => { const t = b * 2, f = Math.floor(t), a = bam(f * 131 + k * 17), c = bam(f * 131 + 131 + k * 17); return .15 + .85 * (a + (c - a) * khop(.55, 1, le(t))) * (.55 + .45 * dap(b, 2)); }, cot = L.loai === COT || L.loai === THAP, H = h(cot ? L.k : Math.floor(L.s * 43)); const v = khop(0, .05, H - L.z * .95); cong(o, L.z > .66 ? C[1] : L.z > .36 ? C[2] : C[0], cot ? v + .06 : v * .4 + .16); }],
  tang: ['Từng tầng', (L, b, C, o) => { const t = Math.min(3, Math.floor(L.z * 3.9)), n = Math.floor(b), d = n % 8 < 4 ? n % 4 : 3 - n % 4; cong(o, C[(n >> 2) % 2], t === d ? .3 + .7 * dap(b, 1.4) : .13); if (n % 8 === 7) cong(o, C[2], dap(b, 4) * .8); }],
  mua: ['Mưa sao', (L, b, C, o) => { const cot = L.loai === COT || L.loai === THAP; if (cot) { const v = .28 + .25 * bam(L.k * 7 + 3), w = b * v + bam(L.k * 13), x = le(w + L.z) ; cong(o, C[2], Math.exp(-x / .05) * .5); cong(o, C[0], duoi(x, .16)); } else { const n = Math.floor(b * 3), h = bam(L.id * 31 + n * 977); cong(o, C[2], h > .94 ? dap(b * 3, 2.5) : 0); cong(o, C[1], .2 + .12 * Math.sin(L.s * 40 - b)); } }],
  ran: ['Rồng lượn', (L, b, C, o) => { const t = L.loai === MAI ? 3 : Math.min(3, L.tang), p = t + (t % 2 ? 1 - L.s : L.s), v = (b / 3) % 5.2, x = v - p; cong(o, C[1], x > 0 ? Math.exp(-x / .28) : 0); cong(o, C[2], x > 0 ? Math.exp(-x / .03) : 0); const y = ((b / 3 + 2.6) % 5.2) - (4 - p); cong(o, C[0], y > 0 ? Math.exp(-y / .28) : 0); cong(o, C[0], .13); }],
  cauVong: ['Cầu vồng', (L, b, C, o) => { cong(o, mau(le(L.s * 1.3 - b / 16 + L.z * .25)), .5 + .4 * Math.sin((L.s * 3 - b / 4) * 6.283) ); }],
  lapLanh: ['Lấp lánh', (L, b, C, o) => { const n = b * 1.5 + bam(L.id * 57) * 9, h = bam(L.id * 91 + Math.floor(n) * 613); cong(o, C[2], h > .72 ? Math.sin(le(n) * 3.1416) ** 2 : 0); cong(o, C[0], .26 + .18 * Math.sin((L.s * 2 + L.z - b / 8) * 6.283)); }],
  caoTrao: ['Cao trào', (L, b, C, o) => { const w = b / 2, a = le(w - L.s * 1.2), c = le(w - (1 - L.s) * 1.2), d = le(b / 2 - L.z); cong(o, C[0], duoi(a, .24)); cong(o, C[1], duoi(c, .24)); cong(o, C[2], duoi(d, .14) * .8); if (Math.floor(b) % 4 === 0) cong(o, M.trang, dap(b, 5) * .7); }],
};
const TEN = Object.keys(MAN), SONG = ['ngang', 'doc', 'cheo', 'toa'], KHAC = TEN.filter(t => !SONG.includes(t));
export const NHIP_MAN = 16;
// màn thứ i : cứ một màn sóng lại đến một màn kiểu khác ; màu đổi mỗi màn
export function manThu(i) { const v = Math.floor(i / 8), tron = a => a.map((t, j) => [bam(v * 101 + j * 7 + t.length + 5), t]).sort((x, y) => x[0] - y[0]).map(x => x[1]), j = ((i % 8) + 8) % 8, song = v ? tron(SONG) : SONG, khac = v ? tron(KHAC) : ['duoiCot', 'cotNhac', 'ran', 'caoTrao']; return { ten: (j % 2 ? khac : song)[j >> 1], bo: BO[Math.floor(bam(i * 37 + 11) * BO.length + (i % 2) * 5) % BO.length] }; }

export function taoDenToa({ scene, H2T }) {
  const nhom = new THREE.Group(); nhom.name = 'denToa'; nhom.visible = false; scene.add(nhom);
  const n = DAY.length, g = new THREE.InstancedBufferGeometry(), iA = new Float32Array(n * 4), iB = new Float32Array(n * 4), px = new Uint8Array(n * NGAN * 4).fill(255), BONG = [];
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  DAY.forEach((d, i) => { const a = H2T(...d.a), b = H2T(...d.b); iA.set([a.x, a.y, a.z, (i + .5) / n], i * 4); iB.set([b.x, b.y, b.z, a.distanceTo(b)], i * 4);
    for (let j = 0; j < NGAN; j++) { const u = j / (NGAN - 1), z = (d.a[2] + (d.b[2] - d.a[2]) * u - Z0) / (Z1 - Z0); BONG.push({ s: (d.s0 + (d.s1 - d.s0) * u) / S_DAI, z, loai: d.loai, tang: d.tang, k: d.k, u, id: i * NGAN + j }); } });
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 4)); g.instanceCount = n;
  const tex = new THREE.DataTexture(px, NGAN, n, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const U = { tM: { value: tex }, uC: { value: 0 }, uH: { value: 720 } };
  // mỗi đoạn dây = một dải mỏng luôn quay về mắt, không bao giờ mảnh hơn vài điểm ảnh ; gần thì thấy từng bóng, xa thì thành vệt liền
  const day = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: U,
    vertexShader: `attribute vec4 iA, iB; uniform float uH; varying vec3 vP; varying vec4 vK; void main() { vec3 d = iB.xyz - iA.xyz; float L = iB.w; d /= L; vec3 m = mix(iA.xyz, iB.xyz, position.y); float p = max(1.0, -(viewMatrix * vec4(m, 1.0)).z) * 2.0 / (uH * projectionMatrix[1][1]), R = max(15.0, p * 6.5), l = position.y * L + (position.y * 2.0 - 1.0) * R;
      vec3 w = iA.xyz + d * l, s = cross(d, cameraPosition - m); w += s / max(length(s), .001) * position.x * R; vP = vec3(position.x * R, l, L); vK = vec4(iA.w, max(1.0, p * .85), R, clamp(1.6 - p * 1.2, 0.0, 1.0)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `uniform sampler2D tM; uniform float uC; varying vec3 vP; varying vec4 vK; void main() { float l = clamp(vP.y, 0.0, vP.z), d = length(vec2(vP.x, vP.y - l)); vec3 c = texture2D(tM, vec2((l / vP.z * ${NGAN - 1}.0 + .5) / ${NGAN}.0, vK.x)).rgb;
      float e = d / vK.y, q = d / vK.z, b = fract(vP.y * .25) - .5, bong = mix(1.0, .25 + 1.6 * exp(-b * b * 22.0), vK.w), loi = exp(-e * e) * bong, quang = (1.0 - q) * (1.0 - q) * .42 * step(q, 1.0); gl_FragColor = vec4((c * (loi + quang) + dot(c, vec3(.33)) * loi * .55) * uC, 1.0); }` }));
  day.frustumCulled = false; day.renderOrder = 2; nhom.add(day);

  // đèn rọi đặt trên mép mái : quét như quạt ở vài màn, như dãy đèn trên nóc nhà trong video mẫu
  const SO = 9, gT = new THREE.InstancedBufferGeometry(), tG = new Float32Array(SO * 3), tD = new Float32Array(SO * 4), tC = new Float32Array(SO * 3); gT.setAttribute('position', g.attributes.position); gT.setIndex(g.index);
  for (let i = 0; i < SO; i++) H2T(-1210 + i * 140, 1112, 538).toArray(tG, i * 3);
  gT.setAttribute('iG', new THREE.InstancedBufferAttribute(tG, 3)); gT.setAttribute('iD', new THREE.InstancedBufferAttribute(tD, 4).setUsage(THREE.DynamicDrawUsage)); gT.setAttribute('iC', new THREE.InstancedBufferAttribute(tC, 3).setUsage(THREE.DynamicDrawUsage)); gT.instanceCount = SO;
  const roi = new THREE.Mesh(gT, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, uniforms: U,
    vertexShader: 'attribute vec3 iG, iC; attribute vec4 iD; varying vec3 vP; varying vec3 vC; void main() { float l = position.y * 3400.0; vec3 w = iG + iD.xyz * l, s = cross(iD.xyz, cameraPosition - w); float R = 9.0 + l * .05; w += s / max(length(s), .001) * position.x * R; vP = vec3(position.x * R, position.y, R); vC = iC * iD.w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }',
    fragmentShader: 'uniform float uC; varying vec3 vP; varying vec3 vC; void main() { float x = vP.x * vP.x / (vP.z * vP.z), y = 1.0 - vP.y; gl_FragColor = vec4((vC + .35 * exp(-x * 30.0) * dot(vC, vec3(.33))) * exp(-x * 4.0) * y * y * (1.0 - x) * .42 * uC, 1.0); }' }));
  roi.frustumCulled = false; roi.renderOrder = 2; nhom.add(roi);
  let kR = 0; const COROI = { toa: 1, caoTrao: 1, cheo: 1, cotNhac: 1 }, _d = new THREE.Vector3();
  function quet(b, C, ten, dt) {
    kR += ((COROI[ten] ? 1 : 0) - kR) * Math.min(1, dt * 3); roi.visible = kR > .02; if (!roi.visible) return;
    for (let i = 0; i < SO; i++) { const v = (i - (SO - 1) / 2) / SO, xoe = .5 + .5 * Math.sin(b * .39), a = v * 1.9 * xoe + .35 * Math.sin(b * .785 + i * .4) * (1 - xoe), n = .28 + .2 * Math.sin(b * .52 + i * .35); _d.copy(H2T(Math.sin(a), -Math.sin(n), Math.cos(a) * Math.cos(n))).normalize();
      tD.set([_d.x, _d.y, _d.z, kR * (.55 + .45 * (i % 2 === Math.floor(b) % 2 ? dap(b, 2) : .4))], i * 4); tC.set(C[i % 2], i * 3); }
    gT.attributes.iD.needsUpdate = gT.attributes.iC.needsUpdate = true;
  }

  const tb = new THREE.Color(0, 0, 0), o = [0, 0, 0], o2 = [0, 0, 0]; let kieu = 'tuDong', ten = '', lan = -1;
  return {
    // dây đèn của bảng chữ viền quanh màn hình m (bỏ mái che) ; null = chỗ cũ
    datBang(m) { const k = ([x, y, z]) => (m ? H2T(m.x - 3, m.y0 - 3 + (y - 394) / 733 * (m.y1 - m.y0 + 6), m.z0 - 3 + (z - 294.5) / 79.5 * (m.z1 - m.z0 + 6)) : H2T(x, y, z));
      DAY.forEach((d, i) => { if (d.loai !== BANG || d.a[0] !== -356.5) return; const a = k(d.a), b = k(d.b); iA.set([a.x, a.y, a.z], i * 4); iB.set([b.x, b.y, b.z, a.distanceTo(b)], i * 4); }); g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = true; },
    nhom, tb, bong: BONG.length, get ten() { return ten; }, get kieu() { return kieu; }, set kieu(v) { kieu = MAN[v] || v === 'tat' ? v : 'tuDong'; },
    // nhip : số nhịp nhạc ; k : 0…1 độ tối của trời ; cao : chiều cao ảnh (điểm ảnh)
    image(dt, nhip, k, cao) {
      tb.setRGB(0, 0, 0); nhom.visible = k > .02 && kieu !== 'tat'; if (!nhom.visible) return; U.uC.value = k; U.uH.value = cao;
      const i = Math.floor(nhip / NHIP_MAN), b = nhip - i * NHIP_MAN, A = manThu(i), B = manThu(i - 1), rieng = MAN[kieu] ? kieu : null; ten = rieng || A.ten;
      const f = MAN[ten][1], f0 = MAN[rieng || B.ten][1], tr = b < 2 ? b / 2 * 1.15 : 9; let R = 0, G = 0, Bl = 0;
      for (let j = 0, q = 0; j < BONG.length; j++, q += 4) {
        const L = BONG[j]; o[0] = o[1] = o[2] = 0; const m = tr > 2 ? 1 : khop(L.s, L.s + .15, tr);   // sang màn mới : quét từ trái sang phải
        if (m > 0) f(L, b, A.bo, o); if (m < 1) { o2[0] = o2[1] = o2[2] = 0; f0(L, b + NHIP_MAN, B.bo, o2); for (let c = 0; c < 3; c++) o[c] = o[c] * m + o2[c] * (1 - m); }
        const r = Math.min(1, o[0]), g_ = Math.min(1, o[1]), b_ = Math.min(1, o[2]); px[q] = r * 255; px[q + 1] = g_ * 255; px[q + 2] = b_ * 255; R += r; G += g_; Bl += b_;
      }
      tex.needsUpdate = true; tb.setRGB(R, G, Bl).multiplyScalar(1 / BONG.length); quet(nhip, A.bo, ten, dt);
    },
  };
}
