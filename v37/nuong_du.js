// Ánh sáng nướng sẵn của thành phố (cách 2) : nắng, bóng đổ, ánh sáng dội tính trước cho 7 giờ, cùng giờ với trường. Tắt : Cài đặt → Hiệu năng, hoặc ?nuong=0.
// Chia ô 102,4 m cố định trên bản đồ, tên tệp lấy theo vị trí ô (tp/nuong/) :
//  - o_<i>_<j>.json  lưới nào nằm trong ô, chỗ bắt đầu [trang, hàng] của nó ; t_<i>_<j>_<n>.webp  trang ánh sáng 1024² của tường, mái, ban công (10 cm một điểm) ;
//  - b38/ : các ô quanh trường nướng lại theo hình của v38 (đường đôi, hàng cây mới) ; v38 lấy ô trong b38/muc.json từ đó.
//  - d_<i>_<j>.webp  mặt đường, vỉa hè nhìn từ trên xuống (10 cm) ; v_<I>_<J>.webp  lưới điểm 3,2 m của nhóm 8 × 8 ô : ánh sáng dội và chỗ có nắng, cho cây, xe, nhà xa.
// Mỗi mặt bốn góc có chỗ riêng do xep() tính ; máy nướng (outils/thanh_pho/nuong/) gọi đúng hàm này nên hai bên khớp nhau.
// Nhà nào sửa thì khoá (khoa) không khớp nữa, nhà đó dùng lưới điểm cho tới khi nướng lại ô của nó.
import * as THREE from 'three';
const Q = new URLSearchParams(location.search), DD = /Android|iPhone|iPad/.test(navigator.userAgent) || matchMedia('(pointer:coarse)').matches;
let bat = !DD; try { bat = JSON.parse(localStorage.getItem('lycee-hieunang') || '{}').nuong ?? bat; } catch {}
export const DU = Q.has('nuong') ? Q.get('nuong') !== '0' : (bat || Q.get('vung') === 'ngasau') && !Q.has('nang');   // trang thử Ngã Sáu : bật cả trên điện thoại
let DB = {}; try { DB = JSON.parse(localStorage.getItem('nuong-db') || '{}'); } catch {}   // chỉ để thử số
{ const q = new URLSearchParams(location.search), c = { thu1: [7, 1], thu2: [7, 2], thu3: [7, 3], thu9: [9, 3] }[q.get('thu')], g = c ? c[0] : +q.get('g'), m = c ? c[1] : +q.get('m');   // bản thử Ngã Sáu (1/1/2027) : ?g=giờ&m=mức
  if ([7, 8, 9, 10].includes(g) && m >= 0 && m <= 3 && !(g === 7 && m === 0)) { DB.t = `g${g}m${m}/`; DB.h = g; } }
export const GIO_NUONG = +(DB.h || 7);   // giờ đã nướng (thử : DB.h = 9 cùng DB.t = 'thu9/')
const so = (k, v) => (+(DB[k] ?? v)).toFixed(3);
const NANG_MANH = so('d', 1), GIAN = so('i', 1), RAM = so('r', 0), PHOI = so('e', 1),   // cùng công thức với trường (anh LE 1/1/2027 17:04 : bản trước cháy sáng) : màu × ánh sáng, không nâng, không phơi thêm
    ACES = +(DB.a ?? 0);   // 0 : chỉ đường cong ACES chung của máy vẽ, như trường ; 1 : thêm một lần ACES riêng (cũ) ; 2 : gập chỗ sáng (cũ)
const ACES_GLSL = `vec3 acesN(vec3 c) { c = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * (c / .6); c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .432951) + .238081); return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.); }`;
export const CE = 4031.488, TR = 1024, DIEM = 3.937, VO = 8, VN = 32, VT = 10;   // cạnh ô, cạnh trang, cạnh một điểm ; nhóm 8 ô, mỗi ô 32 điểm lưới, 10 tầng 3,2 m
const BO = /^(xe_|bong_xe|den_|vet_|goc_cay|cot_|day_|co_nha|ma_nha|nha_xa|cay|rao_cay|thien_tue|uy_ban_la|uy_ban_than|loi_pho_tho)/;
export const layMat = nhom => { const D = []; nhom.traverse(m => { if (!m.isMesh || m.isInstancedMesh || m.isBatchedMesh || BO.test(m.name) || BO.test(m.parent.name)) return; const M = [].concat(m.material)[0], g = m.geometry, p = g.attributes.position; if (!p || !(p.array instanceof Float32Array) || p.isInterleavedBufferAttribute || M.transparent || !g.attributes.color && !g.attributes.m1) return; D.push(m); }); return D; };
export const khoa = m => { const a = m.geometry.attributes.position.array, n = a.length, r = v => Math.round(v); return [m.name, n / 3, m.geometry.index?.count || 0, r(a[0]), r(a[1]), r(a[2]), r(a[n - 3]), r(a[n - 2]), r(a[n - 1])].join(' '); };
// trả về Map ô « i_j » → các hàng [{ h, q : [[v0, v1, v2, v3 (−1 = tam giác), x, w, h, hai mặt ?, t0, cờ]] }] ; dat() xếp các hàng vào trang từ chỗ bắt đầu
// co(ô) : chuỗi cờ của các mặt trong ô (2 bit một mặt, 3 mặt một chữ) : 0 khuất hẳn, 1 thấy mặt trước, 2 mặt sau, 3 cả hai (máy nướng bắn tia để biết)
export function xep(m, co) {
  const g = m.geometry, a = g.attributes.position.array, ix = g.index?.array, n = ix ? ix.length : a.length / 3, V = i => ix ? ix[i] : i, O = new Map(), dung = new Uint8Array(a.length / 3), o = m.name ? DIEM : DIEM * 3;   // lưới không tên = khối nhà lót phía sau các dãy phố : 30 cm là đủ
  const bang = (i, j) => i === j || a[i * 3] === a[j * 3] && a[i * 3 + 1] === a[j * 3 + 1] && a[i * 3 + 2] === a[j * 3 + 2], dai = (i, j) => Math.hypot(a[i * 3] - a[j * 3], a[i * 3 + 1] - a[j * 3 + 1], a[i * 3 + 2] - a[j * 3 + 2]), diem = (l, max) => l < o * 1.2 ? 1 : Math.min(max, Math.ceil(l / o) + 1);
  for (let t = 0; t + 2 < n;) {
    const A = V(t), B = V(t + 1), C = V(t + 2), bon = t + 5 < n && bang(V(t + 3), A) && bang(V(t + 4), C), D = bon ? V(t + 5) : -1, t0 = t; t += bon ? 6 : 3;
    if (dung[A] || dung[B] || dung[C] || D >= 0 && dung[D]) continue; dung[A] = dung[B] = dung[C] = 1; if (D >= 0) dung[D] = 1;   // đỉnh dùng chung : mặt sau theo lưới điểm
    const k = Math.floor((a[A * 3] + a[C * 3]) / 2 / CE) + '_' + Math.floor((a[A * 3 + 2] + a[C * 3 + 2]) / 2 / CE); let q = O.get(k); if (!q) O.set(k, q = []); q.push([A, B, C, D, ix ? -1 : t0]);
  }
  if (!co) return O;
  for (const [k, q0] of O) { const F = co(k), q = []; if (!F) { O.set(k, []); continue; }
    for (let i = 0; i < q0.length; i++) { const f = F.charCodeAt(i / 3 | 0) - 48 >> i % 3 * 2 & 3; if (!f) continue; const [A, B, C, D, t0] = q0[i], hai = +(f === 3); q.push([A, B, C, D, 0, diem(Math.max(dai(A, B), D >= 0 ? dai(D, C) : 0), hai ? 500 : 1000), diem(D >= 0 ? Math.max(dai(B, C), dai(A, D)) : dai(B, C), 1000), hai, t0, f]); }
    const s = q.map((e, i) => i).sort((i, j) => q[j][6] - q[i][6] || q[j][5] - q[i][5] || i - j), H = []; let h = null, x = 1; for (const i of s) { const e = q[i], w = e[5] * (e[7] + 1); if (!h || x + w > TR) H.push(h = { h: e[6], q: [] }), x = 1; e[4] = x; x += w; h.q.push(e); } O.set(k, H); }
  return O;
}
export const dat = (H, p, y, moi) => { for (const h of H) { if (y + h.h > TR) { p++; y = 0; } moi?.(h.q, p, y); y += h.h; } return [p, y]; };

const R2A = (() => { const t = new THREE.DataArrayTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1); t.needsUpdate = true; return t; })(), NV = VO * VN * 3;
const BW = 256, BH = 256, bang = new Uint8Array(BW * BH * 4), BANG = new THREE.DataTexture(bang, BW, BH); BANG.needsUpdate = true;   // hàng 0…127 : trang nào ở lớp nào [lớp, độ hiện] ; hàng 128… : ô đất nào ở lớp nào
const LUOI = new THREE.Data3DTexture(DU ? new Uint8Array(NV * NV * VT * 4) : new Uint8Array(4), DU ? NV : 1, DU ? VT : 1, DU ? NV : 1); LUOI.minFilter = LUOI.magFilter = THREE.LinearFilter; LUOI.wrapS = LUOI.wrapR = THREE.RepeatWrapping; LUOI.needsUpdate = true;
export const UN = { uDu: { value: 0 }, uLm: { value: R2A }, uLmD: { value: R2A }, uLmV: { value: LUOI }, uLmT: { value: BANG }, uLmN: { value: new THREE.Vector3(1.5, 1.28, .96) }, uLmO: { value: new THREE.Vector2() }, uLmW: { value: new THREE.Vector4(0, 0, 0, 0) }, uTone: { value: new THREE.Vector4(+NANG_MANH, +GIAN, +RAM, +PHOI) } };   // uTone : nắng, dội, nâng chỗ râm, độ phơi (kéo được trong bảng thử)
export const DU_DINH = m => m.replace('#include <common>', '#include <common>\nattribute vec4 aLm; varying vec3 vLm3; flat varying float vLmT;').replace('#include <project_vertex>', '#include <project_vertex>\nvLm3 = aLm.xyz; vLmT = aLm.w * 65535.;');
export const DU_DAU = ACES_GLSL + 'uniform highp sampler3D uLmV; uniform highp sampler2DArray uLm, uLmD; uniform highp sampler2D uLmT; uniform float uDu; uniform vec2 uLmO; uniform vec3 uLmN; uniform vec4 uLmW, uTone; varying vec3 vLm3; flat varying float vLmT;';
// ảnh ghi căn bậc hai của ánh sáng / 2,5. lr : phần sáng tối cũ đã nằm sẵn trong màu (sang() của thanh_pho.js), chia ra rồi nhân ánh sáng nướng. mNang, mVao : nắng theo bóng trực tiếp (bong_pho.js)
const CE1 = CE.toFixed(3), NL = (CE * VO * 3).toFixed(2), HL = (CE / VN * VT).toFixed(2), B1 = (CE / VN).toFixed(2);
export const duGlsl = la => `if (uDu > 0.) { vec2 lb = min(vBongW.xz - uLmW.xy, uLmW.zw - vBongW.xz); float le = smoothstep(0., 2000., min(lb.x, lb.y)) * uDu;
  if (le > 0.) { vec3 ln = normalize(cross(dFdx(vBongW), dFdy(vBongW))), lf = gl_FrontFacing ? ln : -ln, L, lr = vec3(.5, .53, .58) + vec3(.5, .44, .33) * max(0., dot(lf, uBongS)); float lk = 0., lc = max(${la ? '.35' : '0.'}, dot(ln, uBongS)), ns = mix(1., mNang, mVao); vec3 Lk = vec3(0.), Li, Ld;
    ${la ? 'lr = vec3(.72);' : `if (vLm3.x > 0.) { int lt = int(vLmT + .5); vec4 b = texelFetch(uLmT, ivec2(lt % ${BW}, lt / ${BW}), 0); lk = b.y; if (lk > 0.) { vec2 lu = vLm3.xy * ${(65535 / 64 / TR).toFixed(8)}; if (!gl_FrontFacing) lu.x += vLm3.z * ${(65535 / 64 / TR).toFixed(8)}; Lk = texture(uLm, vec3(lu, floor(b.x * 255. + .5))).rgb; } }
    else if (ln.y > .75 && vBongW.y < 42.) { lr = vec3(.92); vec2 lg = vBongW.xz / ${CE1}; ivec2 lo = ivec2(floor(lg - uLmO)); if (lo.x >= 0 && lo.y >= 0 && lo.x < 128 && lo.y < 128) { vec4 b = texelFetch(uLmT, lo + ivec2(0, 128), 0); lk = b.y; if (lk > 0.) Lk = texture(uLmD, vec3(fract(lg), floor(b.x * 255. + .5))).rgb; } }
    Lk *= Lk * 2.5;`}
    vec3 Kd = min(Lk, uLmN * max(0., dot(lf, uBongS)) * ns); Li = Lk - Kd; Ld = Kd;   /* ảnh nướng gộp nắng với ánh sáng dội : tách phần nắng theo bóng trực tiếp, để hai thanh Cài đặt chỉnh riêng */
    if (lk < 1.) { vec3 lp = vBongW + ln * ${la ? '0.' : B1 + ' * .6'}; lp = vec3(lp.x / ${NL}, (lp.y - 24.) / ${HL}, lp.z / ${NL}); lp.y = clamp(lp.y, .05, .95); vec4 v = texture(uLmV, lp); Li = mix(v.rgb * v.rgb * ${la ? '4.' : '2.6'} * (1. + .25 * ln.y), Li, lk); Ld = mix(uLmN * mix(smoothstep(.25, .75, v.a), mNang, mVao) * lc, Ld, lk); }
    Li *= 1. + uTone.z * exp(-3. * dot(Li + Ld, vec3(.3, .5, .2)));   /* chỗ râm sáng thêm : 7 giờ phần lớn lòng phố chưa có nắng */
    L = Li * uFx.y * uTone.y + Ld * uFx.x * uTone.x; vec3 lx = og / lr * L * uTone.w * uFx.z;${ACES == 1 ? ' lx = acesN(lx);' : ACES == 2 ? ' vec3 ly = max(lx - .6, 0.); lx = min(lx, .6) + .4 * (1. - exp(-ly / .4));' : ''} outgoingLight = mix(outgoingLight, lx, le);   /* chỗ sáng quá cong dần về trắng, không cháy */ } }`;

// Thợ riêng : tải ảnh, nén BC1 (nhẹ gấp 8 trên card đồ họa) ; máy không có BC1 thì để nguyên RGBA
const THO = `const nen = (d, W, H) => { const R = new Uint8Array(W * H / 2), K = new DataView(R.buffer); let o = 0; for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4, o += 8) {
  let r0 = 255, g0 = 255, b0 = 255, r1 = 0, g1 = 0, b1 = 0, sr = 0, sg = 0, sb = 0; for (let j = 0; j < 4; j++) for (let i = 0, p = ((y + j) * W + x) * 4; i < 4; i++, p += 4) { const r = d[p], g = d[p + 1], b = d[p + 2]; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; sr += r; sg += g; sb += b; }
  let A = (Math.round(r1 * 31 / 255) << 11) | (Math.round(g1 * 63 / 255) << 5) | Math.round(b1 * 31 / 255), B = (Math.round(r0 * 31 / 255) << 11) | (Math.round(g0 * 63 / 255) << 5) | Math.round(b0 * 31 / 255); if (A === B) { K.setUint16(o, A, true); K.setUint16(o + 2, B, true); continue; } if (A < B) { const t = A; A = B; B = t; }
  const dr = r1 - r0, dg = g1 - g0, db = b1 - b0, n = dr * dr + dg * dg + db * db; let m = 0; for (let j = 3; j >= 0; j--) for (let i = 3; i >= 0; i--) { const p = ((y + j) * W + x + i) * 4, t = ((d[p] - r0) * dr + (d[p + 1] - g0) * dg + (d[p + 2] - b0) * db) / n * 3 + .5 | 0; m = m << 2 | (t >= 3 ? 0 : t === 2 ? 2 : t === 1 ? 3 : 1); }
  K.setUint16(o, A, true); K.setUint16(o + 2, B, true); K.setUint32(o + 4, m >>> 0, true); } return R; };
onmessage = async e => { const { id, u, bc, co } = e.data; try { const r = await fetch(u); if (!r.ok) throw 0; const I = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), W = co || I.width, H = co || I.height, c = new OffscreenCanvas(W, H), k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(I, 0, 0, W, H); I.close(); let d = k.getImageData(0, 0, W, H).data; if (bc) d = nen(d, W, H); postMessage({ id, d, W, H }, [d.buffer]); } catch { postMessage({ id }); } };`;
export function taoDu(renderer, nhom) {
  const GOC = new URL('../v37/tp/nuong/', location.href).href, gl = renderer.getContext(), ext = renderer.extensions.get('WEBGL_compressed_texture_s3tc'), LT = ext ? 160 : 24, LD = ext ? 14 : 6, XA = ext ? 130 * 39.37 : 60 * 39.37;
  const w = new Worker(URL.createObjectURL(new Blob([THO], { type: 'text/javascript' }))), cho = new Map(); let so = 0; w.onmessage = e => { cho.get(e.data.id)(e.data); cho.delete(e.data.id); }; let SUB = DB.t || (globalThis.__ban === 38 ? 'b38/' : ''), B38 = SUB ? { o: {}, v: [] } : null, G38 = GOC + SUB;   // DB.t = 'thu1/' … : thử mức nướng (chỉ để thử)
  const goc = (t, k) => B38 && (t === 'v' ? B38.v.includes(k) : k in B38.o) ? G38 : GOC;
  const anh = (t, bc, co) => new Promise(k => { const [a, i, j] = t.split('_'); cho.set(++so, k); w.postMessage({ id: so, u: goc(a, i + '_' + j) + t + '.webp', bc, co }); });
  const lop = (n, S, bc) => { const t = new THREE.DataArrayTexture(null, S, S, n), g = gl.createTexture(); t.minFilter = t.magFilter = THREE.LinearFilter; renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, g); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, bc ? ext.COMPRESSED_RGB_S3TC_DXT1_EXT : gl.RGBA8, S, S, n); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b);
    const p = renderer.properties.get(t); p.__webglTexture = g; p.__webglInit = true; p.__version = t.version; return { t, g, S, bc, tu: Array.from({ length: n }, (_, i) => n - 1 - i) }; };
  const T = lop(LT, TR, !!ext), D = lop(LD, TR, false)   /* đất màu xám phẳng, nén BC1 thì loang màu : để nguyên RGBA */, nap = (L, l, d) => { renderer.state.bindTexture(gl.TEXTURE_2D_ARRAY, L.g); for (const [a, b] of [[gl.UNPACK_FLIP_Y_WEBGL, 0], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0], [gl.UNPACK_ALIGNMENT, 4], [gl.UNPACK_ROW_LENGTH, 0], [gl.UNPACK_SKIP_PIXELS, 0], [gl.UNPACK_SKIP_ROWS, 0]]) gl.pixelStorei(a, b); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    if (L.bc) gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l, L.S, L.S, 1, ext.COMPRESSED_RGB_S3TC_DXT1_EXT, d); else gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l, L.S, L.S, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(d.buffer)); };
  UN.uLm.value = T.t; UN.uLmD.value = D.t;
  let MUC = null, ds = [], O = new Map(), LK = null, quet = -1e9, viec = [], sang = new Set(), nhomDang = new Map(), lan = 0, xong = 0; const hien = new Set();
  Promise.all([fetch(GOC + 'muc.json').then(r => r.json()), B38 && fetch(G38 + 'muc.json').then(r => r.json()).catch(() => null)]).then(([j, b]) => { if (b) { Object.assign(B38, b); Object.assign(j.o, b.o); } MUC = j; let id = 1; UN.uLmO.value.set(j.i0, j.j0); for (const k in j.o) { const [i, l] = k.split('_').map(Number), e = { k, i, j: l, n: j.o[k][0], dat: j.o[k][1], id, tt: 0, lop: [] }; id += e.n; O.set(k, e); ds.push(e); } }).catch(e => console.warn('ánh sáng nướng', e));
  const ghi = (i, l, a) => { bang[i * 4] = l; bang[i * 4 + 1] = a; BANG.needsUpdate = true; }, oDat = e => (e.j - MUC.j0 + 128) * BW + e.i - MUC.i0;
  const gan = (m, e, cho1) => { const g = m.geometry; let A = g.attributes.aLm; if (!A) { A = new THREE.BufferAttribute(new Uint16Array(g.attributes.position.count * 4), 4, true); } const L = A.array, H = xep(m, k => k === e.k ? cho1[2] : null).get(e.k); if (!H) return;   // 64 = 65536 / 1024 : một điểm ảnh là 64 nấc
    dat(H, cho1[0], cho1[1], (q, p, y) => { for (const [a, b, c, f, x, w1, h, hai, t0] of q) { const u0 = (x + .5) * 64, u1 = (x + w1 - .5) * 64, v0 = (y + .5) * 64, v1 = (y + h - .5) * 64, dd = (i, u, v) => { L[i * 4] = u; L[i * 4 + 1] = v; L[i * 4 + 2] = hai ? w1 * 64 : 0; L[i * 4 + 3] = e.id + p; }; dd(a, u0, v0); dd(b, u1, v0); dd(c, u1, v1); if (f >= 0) { dd(f, u0, v1); if (t0 >= 0) { dd(t0 + 3, u0, v0); dd(t0 + 4, u1, v1); } } } });
    if (!g.attributes.aLm) g.setAttribute('aLm', A); A.needsUpdate = true; (m.userData.lmO ||= new Set()).add(e.k); xong++; };
  const taiO = async e => { e.tt = 1; const r = await fetch(goc('o', e.k) + 'o_' + e.k + '.json').then(r => r.json()).catch(() => null); if (!r) { e.tt = 9; return; }
    if (!LK || performance.now() - quet > 5000 && Object.keys(r).some(k => !LK.has(k))) { quet = performance.now(); LK = new Map(); for (const m of layMat(nhom)) { const k = khoa(m); if (!LK.has(k)) LK.set(k, m); } }
    for (const k in r) { const m = LK.get(k); if (m && !m.userData.lmO?.has(e.k)) viec.push([e, () => gan(m, e, r[k])]); }
    const lay = (L, t, i) => { if (e.tt !== 1 || !L.tu.length) return; const l = L.tu.pop(); e.lop.push([L, l, i]); anh(t, L.bc).then(a => { if (!a.d) return; viec.push([e, () => { if (!e.lop.some(q => q[1] === l && q[0] === L)) return; nap(L, l, a.d); ghi(i, l, 1); hien.add(i); }]); }); };
    if (e.dat) lay(D, 'd_' + e.k, oDat(e)); for (let n = 0; n < e.n; n++) lay(T, 't_' + e.k + '_' + n, e.id + n); };
  const boO = e => { e.tt = 0; for (const [L, l, i] of e.lop) { ghi(i, 0, 0); hien.delete(i); L.tu.push(l); } e.lop = []; viec = viec.filter(v => v[0] !== e); };
  // lưới điểm : 3 × 3 nhóm quanh người chơi, mỗi nhóm có chỗ cố định (chia dư 3) nên khi đi chỉ thay nhóm mới
  const d3 = n => (n % 3 + 3) % 3, S = VO * VN, chepNhom = (I, J, a) => { const B = LUOI.image.data, x0 = d3(I) * S, z0 = d3(J) * S; for (let y = 0; y < VT; y++) for (let z = 0; z < S; z++) { let o = ((z0 + z) * VT + y) * NV * 4 + x0 * 4, p = (y * S + z) * S * 2 * 4; for (let x = 0; x < S; x++, o += 4, p += 4) if (a) { B[o] = a[p]; B[o + 1] = a[p + 1]; B[o + 2] = a[p + 2]; B[o + 3] = a[p + S * 4 + 1]; } else { B[o] = 118; B[o + 1] = 126; B[o + 2] = 140; B[o + 3] = 255; } } };
  const doiNhom = (X, Z) => { const I = Math.floor(X / CE / VO), J = Math.floor(Z / CE / VO), W = [I - 1, J - 1, I + 2, J + 2]; if (nhomDang.tam === I + '_' + J) return; nhomDang.tam = I + '_' + J; const lan1 = ++lan, P = []; for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) { const c = d3(i) + '_' + d3(j), t = i + '_' + j; if (nhomDang.get(c) === t) continue; nhomDang.set(c, t); P.push((MUC.v.includes(t) ? anh('v_' + t, false) : Promise.resolve({})).then(a => () => { if (nhomDang.get(c) === t) chepNhom(i, j, a.d); })); }
    const cu = UN.uLmW.value, g = VO * CE; if (coW) cu.set(Math.max(cu.x, W[0] * g), Math.max(cu.y, W[1] * g), Math.min(cu.z, W[2] * g), Math.min(cu.w, W[3] * g)); Promise.all(P).then(F => { for (const f of F) f(); LUOI.needsUpdate = true; if (lan1 === lan) { cu.set(...W.map(v => v * g)); coW = true; } }); };   // coW : cửa sổ lưới đã có (W.z có thể đúng bằng 0 ở nhóm -2, như Ngã Sáu)
  const doiBan = async sub => {   // đổi bản nướng (cùng giờ) ngay, không tải lại trang : bỏ hết ô đang có rồi tải lại từ thư mục mới
    const b = sub ? await fetch(GOC + sub + 'muc.json').then(r => r.json()).catch(() => null) : null; SUB = sub; G38 = GOC + sub; B38 = b ? { o: b.o, v: b.v } : null;
    for (const e of ds) if (e.tt) boO(e); for (const m of LK?.values() || []) m.userData.lmO?.clear(); nhomDang.clear(); };
  let dem = 0, hienDu = 0, coW = false; globalThis.__du = { doiBan, UN, O, T, D, get viec() { return viec.length; }, get xong() { return xong; }, get bang() { return bang; } };
  return { khung(p, toi) { if (!MUC) return; doiNhom(p.x, p.z); const W = UN.uLmW.value; hienDu = Math.min(1, hienDu + (coW ? .04 : 0)); UN.uDu.value = hienDu * (1 - toi);
    for (const i of hien) { const a = bang[i * 4 + 1] = Math.min(255, bang[i * 4 + 1] + 16); BANG.needsUpdate = true; if (a === 255) hien.delete(i); }   // hiện dần, không nháy
    const t0 = performance.now(); while (viec.length && performance.now() - t0 < 3) viec.shift()[1]();
    if (dem++ % 6) return; for (const e of ds) { const x = Math.max(e.i * CE - p.x, 0, p.x - (e.i + 1) * CE), z = Math.max(e.j * CE - p.z, 0, p.z - (e.j + 1) * CE); e.d = Math.hypot(x, z); if (e.tt && e.d > XA * 1.25) boO(e); }
    let dangTai = 0; for (const e of ds) if (e.tt === 1 && !e.lop.length) dangTai++; if (dangTai > 2) return; let c = null; for (const e of ds) if (!e.tt && e.d < XA && (!c || e.d < c.d)) c = e; if (c && T.tu.length >= c.n && D.tu.length) taiO(c); } };
}
