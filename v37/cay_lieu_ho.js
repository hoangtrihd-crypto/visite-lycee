// Liễu quanh hồ Bạch Đằng, và cây bờ bên kia khi nhìn từ xa.
// Liễu : vài dáng dựng bằng thuật toán, mành lá rủ là dải mỏng dán ảnh vẽ bằng canvas ; một lưới gộp (BatchedMesh), bốn mức chi tiết theo thanh « Vẽ mô hình đầy đủ trong vòng » ; gió tính trong shader.
// Cây xa : cay_ve.js chỉ vẽ cây trong vòng 280 m, hồ dài 726 m ; ngoài vòng đó mỗi cây của hồ là hai tấm ảnh bắt chéo, shader tự bật tắt theo khoảng cách.
import * as THREE from 'three';
import { HE } from './via_he.js';
import { gioCay } from './cay_ve.js';
const M = 39.37, BANG = .875;   // phần tờ ảnh dành cho lá ; bên phải là vỏ cây
const hatR = h => () => (h = h * 16807 % 2147483647) / 2147483647;
function toLa() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), R = hatR(4321);
  // ba kiểu mành, mỗi mành chừng mười sợi, lá hẹp dài rủ xuống so le
  for (let o = 0; o < 3; o++) { const x0 = o * 149.3; for (let s = 0; s < 13; s++) { let x = x0 + 14 + R() * 121; const dai = 1024 * (.5 + R() * .5), pha = R() * 6, sang = .72 + R() * .5, y0 = R() * 30; g.strokeStyle = `rgb(${120 * sang | 0},${118 * sang | 0},${58 * sang | 0})`; g.lineWidth = 2.2; g.beginPath(); const X = y => x + Math.sin(y * .006 + pha) * 7; for (let y = y0; y < dai; y += 16) g.lineTo(X(y), y); g.stroke();
      for (let y = y0 + 4; y < dai; y += 7 + R() * 6) { const k = R() < .5 ? -1 : 1, l = 30 + R() * 24, a = 1.57 - k * (.25 + R() * .42), w = 3.2 + R() * 2.2, v = sang * (.8 + R() * .4); g.save(); g.translate(X(y), y); g.rotate(a); g.fillStyle = `rgb(${104 * v | 0},${142 * v | 0},${52 * v | 0})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -w, l, 0); g.quadraticCurveTo(l * .4, w, 0, 0); g.fill(); g.restore(); } } }
  const x0 = 448; g.fillStyle = '#6b5f50'; g.fillRect(x0, 0, 64, 1024); for (let i = 0; i < 700; i++) { const v = R(); g.strokeStyle = v < .55 ? `rgba(38,32,26,${.25 + R() * .4})` : `rgba(158,146,126,${.2 + R() * .35})`; g.lineWidth = 1 + R() * 3; const x = x0 + R() * 64, y = R() * 1024; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (R() - .5) * 12, y + 20, x + (R() - .5) * 8, y + 28 + R() * 60); g.stroke(); }
  // màu dưới lá trong suốt : cho mép lá khỏi viền đen
  const A = g.getImageData(0, 0, 448, 1024), d = A.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 92; d[i + 1] = 122; d[i + 2] = 46; d[i + 3] = 1; } g.putImageData(A, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// một dáng, cây mẫu cao 8 m : bốn mức
function mau(hat) {
  const R0 = hatR(hat), V = (x, y, z) => new THREE.Vector3(x, y, z), lech = R0() * 6.28, cao = 2.1 + R0() * .7, ng = .35 + R0() * .5, goc = [];
  for (let i = 0; i <= 5; i++) { const t = i / 5; goc.push(V(Math.cos(lech) * ng * Math.sin(t * 1.6) * t, -.1 + t * (cao + .1), Math.sin(lech) * ng * Math.sin(t * 1.6) * t)); }
  const dinh = goc[5], canh = [], n = 5 + Math.floor(R0() * 3), moc = [];
  for (let i = 0; i < n; i++) { const a = lech + (i + R0() * .5) / n * 6.283, r = 1.5 + R0() * 1, h = 3.4 + R0() * 1.7, P = []; for (let k = 0; k <= 5; k++) { const t = k / 5; P.push(V(dinh.x + Math.cos(a) * r * t ** 1.25, dinh.y + h * Math.sin(t * 1.75) * .98 * (t < 1 ? 1 : .985), dinh.z + Math.sin(a) * r * t ** 1.25)); } canh.push([P, .085, .02]);
    for (let j = 0; j < 4; j++) { const p = P[2 + Math.floor(R0() * 3.4)], b = a + (R0() - .5) * 2.4, l = .6 + R0() * .9, Q = [0, 1, 2, 3].map(k => { const t = k / 3; return V(p.x + Math.cos(b) * l * t, p.y + .5 * Math.sin(t * 2.4), p.z + Math.sin(b) * l * t); }); canh.push([Q, .032, .012]); for (const q of Q.slice(1)) moc.push([q, b]); } for (const q of P.slice(2)) moc.push([q, a]); }
  return [0, 1, 2, 3].map(iv => { const R = hatR(hat + 77), P = [], U = [], C = [], I = [], dinhM = (p, u, v, s) => { P.push(p.x * M, p.y * M, p.z * M); U.push(u, v); C.push(Math.min(255, 255 * s[0]), Math.min(255, 255 * s[1]), Math.min(255, 255 * s[2])); return P.length / 3 - 1; };
    const ong = (Q, a, b, m, trang) => { let cu = null; Q.forEach((p, i) => { const t = i / (Q.length - 1), r = a + (b - a) * t + (trang && !i ? .06 : 0), h = Q[Math.min(i + 1, Q.length - 1)].clone().sub(Q[Math.max(0, i - 1)]).normalize(), u = V(0, 0, 1).cross(h).normalize(), w = h.clone().cross(u), vg = []; for (let k = 0; k <= m; k++) { const g = k / m * 6.283, s = .74 + .3 * Math.cos(g - 1); vg.push(dinhM(p.clone().addScaledVector(u, Math.cos(g) * r).addScaledVector(w, Math.sin(g) * r), .885 + .105 * k / m, (p.y * .35 + 5) % 1 * .5 + .2, trang && p.y < 1.1 ? [1.9 * s, 1.95 * s, 2 * s] : [s, s, s])); } if (cu) for (let k = 0; k < m; k++) I.push(cu[k], vg[k], cu[k + 1], cu[k + 1], vg[k], vg[k + 1]); cu = vg; }); };
    if (iv < 3) { ong(goc, .17, .13, iv ? 5 : 9, true); if (iv < 2) for (const [Q, a, b] of canh) if (!iv || a > .05) ong(iv ? [Q[0], Q[2], Q[5] || Q[3]] : Q, a, b, iv ? 3 : 5); }
    const sl = [230, 96, 40, 9][iv], doan = [4, 2, 1, 1][iv], rong = [.42, .68, 1.1, 2.6][iv];
    for (let i = 0; i < sl; i++) { const [p0, a0] = moc[(i * 7 + (i * 3 % 5)) % moc.length], a = a0 + (R() - .5) * 1.6, ra = .25 + R() * .55, p = iv < 3 ? p0.clone().add(V((R() - .5) * .3, (R() - .3) * .22, (R() - .5) * .3)) : V(dinh.x + Math.cos(i * 2.4) * .9, dinh.y + 4.6 - i % 3 * .7, dinh.z + Math.sin(i * 2.4) * .9), l = Math.min(p.y - .45 - R() * 1.1, iv < 3 ? 1.6 + R() * 3.2 : 5), b = a + 1.57 + (R() - .5) * 1.3, bx = Math.cos(b) * rong / 2 * (.75 + R() * .5), bz = Math.sin(b) * rong / 2 * (.75 + R() * .5), o = i % 3, u0 = o * .2916 + .004, u1 = u0 + .283, k0 = .72 + .42 * Math.min(1, Math.max(0, (p.y - 2.5) / 4.5)) + (R() - .5) * .16, xoan = (R() - .5) * .9; let cu = null;
      const vmax = Math.min(1, .45 + l / 5.5);
      for (let j = 0; j <= doan; j++) { const t = j / doan, r = ra * Math.sin(Math.min(1, t * 2.2) * 1.57), y = p.y + .12 * Math.sin(Math.min(1, t * 4) * 3.14) - l * t, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, cx = Math.cos(xoan * t), sx = Math.sin(xoan * t), X = bx * cx - bz * sx, Z = bx * sx + bz * cx, s = k0 * (1 - .16 * t), m = [s * 1.04, s, s * .92], e = [dinhM(V(x - X, y, z - Z), u0, 1 - t * vmax, m), dinhM(V(x + X, y, z + Z), u1, 1 - t * vmax, m)]; if (cu) I.push(cu[0], e[0], cu[1], cu[1], e[0], e[1]); cu = e; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); g.setIndex(I); return g; });
}
export function dungLieu({ ds, khac, vl, them, phu, maxAniso, MOBILE }) {
  const t = toLa(); t.anisotropy = Math.min(4, maxAniso); const vat = vl(new THREE.MeshBasicMaterial({ map: t, vertexColors: true, alphaTest: .3, side: THREE.DoubleSide }), 1.1), cu = vat.onBeforeCompile, k = vat.customProgramCacheKey;
  vat.onBeforeCompile = (sh, r) => { cu?.call(vat, sh, r); sh.uniforms.uGio = gioCay.U.t; sh.uniforms.uGioK = gioCay.U.k;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGio, uGioK;').replace('#include <project_vertex>', `
#ifdef USE_BATCHING
{ vec3 g = batchingMatrix[3].xyz; float ph = dot(g.xz, vec2(.0041, .0053)), con = .5 + .5 * sin(uGio * .21 + g.x * .0002) * sin(uGio * .34 + g.z * .00017), ru = vMapUv.x < ${BANG} ? (1. - vMapUv.y) : 0., h = max(0., position.y - 80.) / 240.;
  vec3 d = vec3(sin(uGio * 1.05 + ph), 0., .7 * sin(uGio * .8 + ph * 1.4)) * h * h * 2.2;
  d += vec3(sin(uGio * 1.5 + ph + position.x * .012) + .5 * sin(uGio * 2.7 + position.z * .03), 0., .8 * sin(uGio * 1.25 + ph * 1.7 + position.z * .014)) * pow(ru, 1.4) * (7. + 16. * con) + vec3(6., 0., 2.) * con * ru;
  transformed += d * uGioK; }
#endif
#include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `#ifdef USE_MAP
{ vec2 q = vMapUv * vec2(textureSize(map, 0)), a = dFdx(q), b = dFdy(q); diffuseColor.a *= 1. + .3 * max(0., .5 * log2(max(dot(a, a), dot(b, b)))); }
#endif
#include <alphatest_fragment>`); };
  vat.customProgramCacheKey = () => k.call(vat) + '_lieu_ho';
  const D = [11, 523, 1907, 7331].map(mau), G = D.flat(), B = new THREE.BatchedMesh(ds.length, G.reduce((s, g) => s + g.attributes.position.count, 0), G.reduce((s, g) => s + g.index.count, 0), vat), id = D.map(m => m.map(g => B.addGeometry(g))), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), mc = new THREE.Color(); B.name = 'cay_lieu_ho'; B.sortObjects = true; B.frustumCulled = false;
  const L = ds.map(([x, y, h, tan], i) => { const r = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453, f = r - Math.floor(r), j = B.addInstance(id[i % 4][3]), s = h / 8, st = tan / 5; m4.compose(new THREE.Vector3(x, HE - 5, -y), q.setFromAxisAngle(Y, f * 6.283), new THREE.Vector3(st, s, st)); B.setMatrixAt(j, m4); B.setColorAt(j, mc.setRGB(.92 + f * .2, .94 + (f * 7 % 1) * .16, .84 + (f * 13 % 1) * .2)); return { x, y, k: i % 4, j }; });
  const goc = B.onBeforeRender, p = new THREE.Vector3(), truoc = new THREE.Vector3(1e9, 0, 0); let n0 = 0;
  B.onBeforeRender = function (r, sc, cam, ...a) { if (cam.isPerspectiveCamera) { p.setFromMatrixPosition(cam.matrixWorld); const N = window.__lod?.uLodR.value || 1900; if (p.distanceToSquared(truoc) > 25600 || N !== n0) { truoc.copy(p); n0 = N; for (const e of L) { const d = Math.hypot(e.x - p.x, e.y + p.z, p.y - 200); B.setGeometryIdAt(e.j, id[e.k][d < N * (MOBILE ? .4 : .55) ? 0 : d < Math.max(2600, N * 1.5) ? 1 : d < Math.max(5200, N * 2.2) ? 2 : 3]); } } } goc.call(this, r, sc, cam, ...a); };
  them(B, 1e12, new THREE.Sphere(new THREE.Vector3(), 1e12));

  // ---- cây khác, nhìn từ xa
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'), R = hatR(99);
  for (const o of [0, 1]) { const x0 = o * 256 + 128; g.fillStyle = '#4a4034'; g.fillRect(x0 - 5, 150, 10, 106); if (o) { g.fillStyle = '#8a8578'; g.fillRect(x0 - 5, 70, 10, 186); for (let i = 0; i < 26; i++) { const a = -2.9 + 2.65 * i / 25 + (R() - .5) * .1, v = .6 + R() * .5; g.strokeStyle = `rgb(${58 * v | 0},${88 * v | 0},${40 * v | 0})`; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, 70); g.quadraticCurveTo(x0 + Math.cos(a) * 60, 70 + Math.sin(a) * 58, x0 + Math.cos(a) * 118, 82 + Math.sin(a) * 34 + 26); g.stroke(); } continue; }
    for (let i = 0; i < 620; i++) { const a = R() * 6.283, l = Math.sqrt(R()), x = x0 + Math.cos(a) * l * 112, y = 100 + Math.sin(a) * l * (Math.sin(a) > 0 ? 66 : 92), v = (.52 + .5 * (1 - (y - 8) / 160) + (R() - .5) * .26); g.fillStyle = `rgb(${66 * v | 0},${92 * v | 0},${44 * v | 0})`; g.beginPath(); g.ellipse(x, y, 6 + R() * 9, 4 + R() * 6, R() * 3, 0, 6.3); g.fill(); } }
  { const A = g.getImageData(0, 0, 512, 256), d = A.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 56; d[i + 1] = 78; d[i + 2] = 40; d[i + 3] = 1; } g.putImageData(A, 0, 0); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const P = [], U = [], C = [], I = [], N = [];
  for (const [x, y, l, h, tan] of khac) { const f = Math.abs(Math.sin(x * 3.7 + y * 9.1)), cau = l === 'cau_vua' ? .5 : 0, s = .82 + f * .36; for (let k = 0; k < 2; k++) { const a = f * 3 + k * 1.57, w = tan / 2 * M * 1.06, dx = Math.cos(a) * w, dy = Math.sin(a) * w, i = P.length / 3; for (const [e, z] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(x + dx * e, HE - 4 + z * h * M * 1.02, -(y + dy * e)); U.push(cau + (e + 1) * .25, z); C.push(255 * Math.min(1, s * (l === 'phuong' ? 1.04 : 1)), 255 * Math.min(1, s), 235 * Math.min(1, s)); N.push(x, -y); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); } }
  const gx = new THREE.BufferGeometry(); gx.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gx.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gx.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); gx.setAttribute('aGoc', new THREE.Float32BufferAttribute(N, 2)); gx.setIndex(I); gx.computeBoundingSphere();
  const vx = new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, alphaTest: .4, side: THREE.DoubleSide }); vx.toneMapped = false;
  vx.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aGoc;').replace('#include <project_vertex>', 'float zc = max(0., cameraPosition.y - 700.); if (length(vec3(aGoc - cameraPosition.xz, zc)) < min(36000., 11000. + zc * 3.) - 80.) transformed = vec3(0.);\n#include <project_vertex>'); };
  vx.customProgramCacheKey = () => 'cay_ho_xa'; phu(vx, 1.05); const X = new THREE.Mesh(gx, vx); X.name = 'cay_ho_xa'; X.userData.khongBong = true; them(X, 1e12, gx.boundingSphere);
}
