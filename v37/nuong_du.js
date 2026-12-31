// Nướng đầy đủ (thử, chỉ bật khi địa chỉ có ?nuong=1) : nắng, bóng đổ và ánh sáng dội tính sẵn cho MỘT giờ, một đoạn Trần Hưng Đạo.
//  - tường, mái, ban công, ảnh mặt tiền, biển : mỗi mặt bốn góc có một ô riêng trong ảnh ánh sáng (10 cm một điểm), chia ô bằng xep() dưới đây ; máy nướng dùng đúng hàm này nên hai bên khớp nhau ;
//  - mặt đường, vỉa hè : một ảnh nhìn từ trên xuống ;
//  - cây, xe, cột : lưới điểm 1 m (ánh sáng dội), nắng của chúng vẫn lấy từ bóng trực tiếp.
// Nhà nào sửa thì khoá (khoa) không khớp nữa, nhà đó tự quay về cách sáng cũ cho tới khi nướng lại.
import * as THREE from 'three';
const Q = new URLSearchParams(location.search);
export const KH = Q.has('kethop'), DU = KH || Q.has('nuong')   // kethop : bóng mềm (bong_mem.js) + ánh sáng dội lưới 1 m + nắng trực tiếp, không có ảnh 10 cm
  , GIO_DU = +Q.get('nang') || 9;
export const VUNG = { x0: -12900, x1: -7899, z0: 9400, z1: 13613, W: 4096, o: 3.937 };   // o : cạnh một điểm (10 cm)
const BO = /^(xe_|bong_xe|den_|vet_ban|goc_cay|cot_|day_|co_nha|ma_nha|nha_xa|cay|rao_cay|thien_tue|uy_ban_la|uy_ban_than|loi_pho_tho)/;
export const layMat = nhom => { const D = []; nhom.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.isBatchedMesh || BO.test(m.name) || BO.test(m.parent.name)) return; const M = [].concat(m.material)[0], g = m.geometry; if (M.transparent || !g.attributes.color && !g.attributes.m1) return; if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere; if (Math.hypot(Math.max(VUNG.x0 - c.center.x, 0, c.center.x - VUNG.x1), Math.max(VUNG.z0 - c.center.z, 0, c.center.z - VUNG.z1)) < c.radius) D.push(m); }); return D; };
export const khoa = m => { const a = m.geometry.attributes.position.array, n = a.length, r = v => Math.round(v); return [m.name, n / 3, m.geometry.index?.count || 0, r(a[0]), r(a[1]), r(a[2]), r(a[n - 3]), r(a[n - 2]), r(a[n - 1])].join(' '); };
// trả về { q : [v0, v1, v2, v3 (−1 = tam giác), x, y, w, h, hai mặt ?], cao } ; ô nằm trong dải rộng W của riêng lưới này
export function xep(m) {
  const g = m.geometry, a = g.attributes.position.array, ix = g.index?.array, n = ix ? ix.length : a.length / 3, V = i => ix ? ix[i] : i, m2 = g.attributes.m2?.array, G = g.groups, M = [].concat(m.material), q = [], dung = new Uint8Array(a.length / 3);
  const bang = (i, j) => i === j || a[i * 3] === a[j * 3] && a[i * 3 + 1] === a[j * 3 + 1] && a[i * 3 + 2] === a[j * 3 + 2], dai = (i, j) => Math.hypot(a[i * 3] - a[j * 3], a[i * 3 + 1] - a[j * 3 + 1], a[i * 3 + 2] - a[j * 3 + 2]);
  for (let t = 0; t + 2 < n;) {
    const A = V(t), B = V(t + 1), C = V(t + 2), bon = t + 5 < n && bang(V(t + 3), A) && bang(V(t + 4), C), D = bon ? V(t + 5) : -1, t0 = t; t += bon ? 6 : 3;
    const cx = (a[A * 3] + a[C * 3]) / 2, cz = (a[A * 3 + 2] + a[C * 3 + 2]) / 2; if (cx < VUNG.x0 || cx > VUNG.x1 || cz < VUNG.z0 || cz > VUNG.z1) continue;
    if (dung[A] || dung[B] || dung[C] || D >= 0 && dung[D]) continue; dung[A] = dung[B] = dung[C] = 1; if (D >= 0) dung[D] = 1;   // đỉnh dùng chung : mặt sau theo lưới điểm
    const l1 = Math.max(dai(A, B), bon ? dai(D, C) : 0), l2 = bon ? Math.max(dai(B, C), dai(A, D)) : dai(B, C), diem = l => l < VUNG.o * 1.2 ? 1 : Math.min(1200, Math.ceil(l / VUNG.o) + 1);
    const vl = M[G.length ? G.findIndex(e => t0 >= e.start && t0 < e.start + e.count) : 0] || M[0], w4 = m2 ? m2[A * 4 + 3] : 0, hai = vl.side === THREE.DoubleSide && !(w4 === 64 || w4 === 191);
    q.push([A, B, C, D, 0, 0, diem(l1), diem(l2), +hai, ix ? 0 : t0]);
  }
  const s = q.map((e, i) => i).sort((i, j) => q[j][7] - q[i][7] || q[j][6] - q[i][6] || i - j); let x = 1, y = 0, hang = 0;
  for (const i of s) { const e = q[i], w = e[6] * (e[8] + 1); if (x + w > VUNG.W) { x = 1; y += hang; hang = 0; } e[4] = x; e[5] = y; x += w; hang = Math.max(hang, e[7]); }
  return { q, cao: y + hang };
}
// bản kết hợp : lưới dội cho màu và độ sáng trung bình, bóng mềm cho biết mặt này nhìn ra phía thoáng hay phía bị che
const khGlsl = la => `if (uDu > 0.) { vec3 lp = vec3((vBongW.xz - uLmP.xy) * uLmP.zw, (vBongW.y - 24.) * uLmH).xzy; vec2 lb = min(lp.xz, 1. - lp.xz); float le = smoothstep(0., .03, min(lb.x, lb.y)) * uDu;
  if (le > 0.) { vec3 ln = normalize(cross(dFdx(vBongW), dFdy(vBongW))), lf = gl_FrontFacing ? ln : -ln, lq = clamp(lp + ln * vec3(uLmP.z, uLmH, uLmP.w) * ${la ? '0.' : '16.'}, 0., 1.), lr = vec3(.5, .53, .58) + vec3(.5, .44, .33) * max(0., dot(lf, uBongS));
    vec4 v = texture(uLmV, lq), a = texture(uMem, lq); float huong = ${la ? '1.55' : 'clamp((a.x + 2. * dot((a.yzw - .50196) / 1.8, ln)) / max(a.x, .12), .15, 2.1)'};
    if (ln.y > .75 && vBongW.y < 42.) lr = vec3(.92); ${la ? 'lr = vec3(.72);' : ''}
    vec3 L = v.rgb * v.rgb * 2.5 * huong + uLmN * mNang * max(${la ? '.35' : '0.'}, dot(ln, uBongS)), lx = og / lr * L * 1.4, ly = max(lx - .5, 0.); lx = min(lx, .5) + .48 * (1. - exp(-ly / .55)); outgoingLight = mix(outgoingLight, lx, le); } }`;
const R1 = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); R1.needsUpdate = true; const R3 = new THREE.Data3DTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1); R3.needsUpdate = true;
const N3 = [127, 24, 107], O3 = 39.37;
export const UN = { uDu: { value: 0 }, uLm: { value: R1 }, uLmD: { value: R1 }, uLmV: { value: R3 }, uLmN: { value: new THREE.Vector3(1.5, 1.28, .96) }, uLmP: { value: new THREE.Vector4(VUNG.x0, VUNG.z0, 1 / (N3[0] * O3), 1 / (N3[2] * O3)) }, uLmH: { value: 1 / (N3[1] * O3) } };
export const DU_DINH = m => m.replace('#include <common>', '#include <common>\nattribute vec4 aLm; varying vec4 vLm3;').replace('#include <project_vertex>', '#include <project_vertex>\nvLm3 = aLm;');
export const DU_DAU = 'uniform highp sampler3D uLmV; uniform sampler2D uLm, uLmD; uniform float uDu, uLmH; uniform vec3 uLmN; uniform vec4 uLmP; varying vec4 vLm3;';
// ảnh ghi căn bậc hai của ánh sáng / 2,5. ref : phần sáng tối cũ đã nằm sẵn trong màu (sang() của thanh_pho.js), chia ra rồi nhân ánh sáng nướng
export const duGlsl = la => KH ? khGlsl(la) : `if (uDu > 0.) { vec3 lp = vec3((vBongW.xz - uLmP.xy) * uLmP.zw, (vBongW.y - 24.) * uLmH).xzy; vec2 lb = min(lp.xz, 1. - lp.xz); float le = smoothstep(0., .03, min(lb.x, lb.y)) * uDu;
  if (le > 0.) { vec3 ln = normalize(cross(dFdx(vBongW), dFdy(vBongW))), lf = gl_FrontFacing ? ln : -ln, L; float ref1 = 1.; vec3 lr = vec3(.5, .53, .58) + vec3(.5, .44, .33) * max(0., dot(lf, uBongS));
    if (vLm3.x > 0.) { vec2 lu = vLm3.xy; if (!gl_FrontFacing) lu.x += vLm3.z; L = texture2D(uLm, lu).rgb; L = L * L * 2.5; }
    else if (ln.y > .75 && vBongW.y < 42.) { L = texture2D(uLmD, lp.xz).rgb; L = L * L * 2.5; lr = vec3(.92); }
    else { vec4 v = texture(uLmV, clamp(lp + ln * vec3(uLmP.z, uLmH, uLmP.w) * ${la ? '0.' : '16.'}, 0., 1.)); L = v.rgb * v.rgb * ${la ? '4.' : '2.6'} * (1. + .25 * ln.y) + uLmN * mNang * max(${la ? '.35' : '0.'}, dot(ln, uBongS)); ${la ? 'lr = vec3(.72);' : ''} }
    vec3 lx = og / lr * L * 1.5, ly = max(lx - .6, 0.); lx = min(lx, .6) + .4 * (1. - exp(-ly / .4)); outgoingLight = mix(outgoingLight, lx, le);   /* chỗ sáng quá cong dần về trắng, không cháy */ } }`;
export async function taiDu(layNhom) {
  if (!DU) return; const T = `../v37/tp/nuong/thd_${GIO_DU}_`, anh = async t => KH && t !== 'luoi' ? null : createImageBitmap(await (await fetch(T + t + '.webp')).blob(), { imageOrientation: 'none', colorSpaceConversion: 'none' });
  const [J, A, D, V] = await Promise.all([fetch('../v37/tp/nuong/thd.json').then(r => r.json()), anh('lm'), anh('dat'), anh('luoi')]);
  const anhTx = I => { const t = new THREE.Texture(I); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  if (!KH) { UN.uLm.value = anhTx(A); UN.uLmD.value = anhTx(D); }
  const c = new OffscreenCanvas(V.width, V.height), k = c.getContext('2d'), B = new Uint8Array(N3[0] * N3[1] * N3[2] * 4); k.drawImage(V, 0, 0); const d = k.getImageData(0, 0, V.width, V.height).data;
  for (let y = 0; y < N3[1]; y++) for (let z = 0; z < N3[2]; z++) { const s = ((Math.floor(y / 5) * N3[2] + z) * V.width + y % 5 * N3[0]) * 4; B.set(d.subarray(s, s + N3[0] * 4), (z * N3[1] + y) * N3[0] * 4); }
  const t3 = new THREE.Data3DTexture(B, ...N3); t3.minFilter = t3.magFilter = THREE.LinearFilter; t3.needsUpdate = true; UN.uLmV.value = t3;
  let xong = 0; const gan = () => { const nhom = layNhom(); if (!nhom?.children?.length) return; for (const m of layMat(nhom)) { if (m.userData.lmOk) continue; m.userData.lmOk = 1; const y0 = J.luoi[khoa(m)]; if (y0 === undefined) { console.warn('chưa nướng', khoa(m)); continue; }
    const n = m.geometry.attributes.position.count, L = new Uint16Array(n * 4), S = (v, h) => Math.round(v / h * 65535); if (m.geometry.attributes.aLm) continue;
    const { q } = xep(m); for (const [a, b, c, e, x, y, w, h, hai, t0] of q) { const u0 = S(x + .5, VUNG.W), u1 = S(x + w - .5, VUNG.W), v0 = S(y0 + y + .5, J.H), v1 = S(y0 + y + h - .5, J.H), du = hai ? S(w, VUNG.W) : 0, dat = (i, u, v) => { L[i * 4] = u; L[i * 4 + 1] = v; L[i * 4 + 2] = du; };
      dat(a, u0, v0); dat(b, u1, v0); dat(c, u1, v1); if (e >= 0) { dat(e, u0, v1); if (!m.geometry.index) { dat(t0 + 3, u0, v0); dat(t0 + 4, u1, v1); } } }
    m.geometry.setAttribute('aLm', new THREE.BufferAttribute(L, 4, true)); xong++; } globalThis.__duSo = xong; };
  UN.uDu.value = 1; globalThis.__du = UN; if (KH) return; for (let i = 0; i < 20; i++) { gan(); await new Promise(r => setTimeout(r, 1500)); }
}
