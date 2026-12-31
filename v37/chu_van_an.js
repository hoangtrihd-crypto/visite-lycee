// Sửa trường theo ảnh của anh LE (30/12/2026), chỉ ở /v38/ : nóc lát gạch đỏ có lan can, tường và cổng phía Chu Văn An, dãy nhà Chu Văn An nâng hai bậc, nhà có cổng lùi vào, thanh sắt vàng ở ba cầu thang.
// Số liệu do outils/truong/dung.py làm ra (truong_tex/sua.json, sua.bin) ; map v14 không đổi, chỉ sửa lúc tải.
import * as THREE from 'three';
import { MOI } from './ban.js';
import { hinhPho } from './via_he.js';
let D = null, B = null, A = null;
export const NANG = 13, X_DAY = [-2400, -2262], Y_DAY = [-168, 1600];
export async function tai() {
  if (!MOI || D) return; const lay = async f => { const r = await fetch('truong_tex/' + f); if (!r.ok) throw new Error(f + ' : ' + r.status); return r; };
  const [j, b] = await Promise.all([lay('sua.json').then(r => r.json()), lay('sua.bin').then(r => r.arrayBuffer())]);
  A = {}; await Promise.all([...new Set(j.mat.map(m => m.anh).filter(Boolean)), 'noc_d', 'noc_i'].map(async t => { A[t] = await new THREE.ImageBitmapLoader().loadAsync('truong_tex/' + t + (t.startsWith('noc_') ? '.png' : '.webp')); })); B = b; D = j;
}
const quet = (r, f) => { for (let i = 0; i < r.length; i += 2) for (let t = r[i]; t < r[i] + r[i + 1]; t++) f(t); };
// sửa map vừa tải ; trả về { buf, bo } như truoc_cong.js
export function suaHinh(meta, buf) {
  const bo = new Map(); if (!MOI) return { buf, bo };
  for (const [gi, r] of Object.entries(D.bo)) { const g = meta.groups[gi], d = new Uint8Array(g.count / 3); quet(r, t => { d[t] = 1; }); bo.set(g, d); }
  const P = gi => new Float32Array(buf, meta.groups[gi].offset, meta.groups[gi].count * 3);
  for (const [gi, r] of Object.entries(D.luiT)) { const p = P(gi); quet(r, t => { for (let i = t * 9; i < t * 9 + 9; i += 3) if (p[i] > -2600) p[i] -= D.dLui; }); }
  for (const [gi, r] of Object.entries(D.nangT)) { const p = P(gi); quet(r, t => { for (let i = t * 9 + 1; i < t * 9 + 9; i += 3) p[i] += D.nang; }); }
  let s = buf.byteLength + 3 & ~3; const moi = new Uint8Array(s + D.nhom.reduce((a, q) => a + q[1] * 32, 0)); moi.set(new Uint8Array(buf));
  for (const [gi, n, o] of D.nhom) {
    const q = new Float32Array(B, o, n * 10), p = new Float32Array(moi.buffer, s, n * 3), u = new Float32Array(moi.buffer, s + 12 * n, n * 2), N = new Int8Array(moi.buffer, s + 20 * n, n * 4), l = new Float32Array(moi.buffer, s + 24 * n, n * 2);
    for (let i = 0; i < n; i++) { const v = q.subarray(i * 10, i * 10 + 10); p.set(v.subarray(0, 3), i * 3); for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(v[3 + k] * 127); u.set(v.subarray(6, 8), i * 2); l.set(v.subarray(8, 10), i * 2); }
    meta.groups.push({ ...meta.groups[gi], offset: s, count: n }); s += n * 32;
  }
  return { buf: moi.buffer, bo };
}
export function dung(lmMaterial, aniso) {
  const nhom = new THREE.Group(); nhom.name = 'chu_van_an'; if (!MOI) return nhom;
  const bang = (b, truc) => { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; if (truc) { t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; } else t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return { value: t }; };
  const d = bang(A.noc_d, true), i = bang(A.noc_i, false), LMP = { dA: d, dB: d, iA: i, iB: i }, anh = {};
  for (const m of D.mat) {
    let t = null; if (m.anh) { t = anh[m.anh] ||= new THREE.Texture(A[m.anh]); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, aniso); t.needsUpdate = true; } else if (m.pho || m.gach) t = anh[m.pho + '/' + m.gach] ||= hinhPho(m.pho, m.gach, aniso);   // mặt nhựa, gạch vẽ như các phố của thành phố
    const ib = new THREE.InterleavedBuffer(new Float32Array(B, m.o, m.n * 10), 10), g = new THREE.BufferGeometry(); for (const [k, n, o] of [['position', 3, 0], ['normal', 3, 3], ['uv', 2, 6], ['lmuv', 2, 8]]) g.setAttribute(k, new THREE.InterleavedBufferAttribute(ib, n, o));
    const v = lmMaterial(t, false, null, m.atlas ? null : LMP); if (m.mau) v.color.set(m.mau); v.customProgramCacheKey = () => 'cva' + (t ? 1 : 0);
    const e = new THREE.Mesh(g, v); e.name = 'cva_' + m.ten; nhom.add(e);
  }
  return nhom;
}
export function suaKhoi(b, bI, bStart, planes, boKhoi) {
  if (!MOI) return; const mat = (i, f) => { for (let j = bStart[i]; j < bStart[i] + bI[i * 7 + 6]; j++) f(planes.subarray(j * 4, j * 4 + 4)); };
  for (const i of D.kLui) { b[i * 7 + 3] -= D.dLui; if (b[i * 7] > -2600) b[i * 7] -= D.dLui; const giu = b[i * 7] < -2600; mat(i, q => { if (!(giu && q[0] < -.9)) q[3] -= q[0] * D.dLui; }); }
  for (const i of D.kNang) { b[i * 7 + 2] += D.nang; b[i * 7 + 5] += D.nang; mat(i, q => { q[3] += q[2] * D.nang; }); }
  for (const i of D.kBo) boKhoi(i);
}
export const khoi = () => MOI ? [...D.khoi, ...CAY.map(([x, y]) => [[x - 7, y - 7, 0], [x + 7, y + 7, 130], [[1, 0, 0, x + 7], [-1, 0, 0, 7 - x], [0, 1, 0, y + 7], [0, -1, 0, 7 - y], [0, 0, 1, 130], [0, 0, -1, 0]]])] : [];
// « lưng » nhà của thành phố : đi theo nhà
const KHOI_BO = [[-2064, -768, -512, -640], [-3072, -768, -2400, -256]], trongBo = t => { const x = (t[0] + t[3] + t[6]) / 3, y = (t[1] + t[4] + t[7]) / 3; return KHOI_BO.some(([a, b, c, d]) => x > a - 3 && x < c + 3 && y > b - 3 && y < d + 3); };   // hai khối phía nam trường, đã bỏ
export const lung = L => MOI ? L.filter(t => !trongBo(t)).map(t => { const x = [t[0], t[3], t[6]], y = [t[1], t[4], t[7]]; if (Math.min(...x) < -2624 || Math.max(...x) > -2300 || Math.min(...y) < -170 || Math.max(...y) > 1602) return t;
  const q = [...t]; for (const k of [2, 5, 8]) q[k] += NANG; if (Math.max(...y) < -8) for (const k of [0, 3, 6]) if (q[k] > -2600) q[k] -= 66; return q; }) : L;

// hai cây bằng lăng tím hai bên cổng sau (anh LE 31/12/2026) : bên nam đúng chỗ cây cũ trong map, bên bắc đối xứng ; bồn tròn ở dung.py (CAY_CONG)
export const CAY = [[-2010, 75, 'bang_lang_hoa', 8.6, 6.8, 2, 0, { h: 0, d: 2, giu: 1 }], [-2014, 555, 'bang_lang_hoa', 8.2, 6.6, 2, 0, { h: 0, d: 0, giu: 1 }],
  // sáu bồn đỏ dọc mái che phía nam sân : cây nhỏ, xen kẽ phượng đỏ và bằng lăng tím
  ...[-1806, -1578, -1354, -1118, -874, -640].map((x, i) => [x, 224, i % 2 ? 'bang_lang_hoa' : 'phuong_hoa', [4.3, 4, 4.5, 3.8, 4.2, 4.1][i], [3.9, 3.1, 4.1, 3, 3.8, 3.2][i], 2, 0, { h: 90, d: i % 4, giu: 1 }])];
// đồ vỉa hè hai bên Chu Văn An (quanh_truong_dl.js) : lên thềm mới phía tây, theo bó vỉa mới phía đông
export function doHe(D) {
  const tay = (x, y) => x > -2330 && x < -2255 && y > -168 && y < 1600, bac = (x, y) => x > -3000 && x < 1100 && y > 1905 && y < 2240;
  // cây (anh LE 31/12/2026) : bỏ cây phía nhà dân Chu Văn An ; Canh Nông đếm lại trên ảnh 7/2017
  D.cay = D.cay.filter(c => !tay(c[0], c[1]) && !(c[0] < 1100 && c[1] > 1600 && c[1] < 2000)); D.cay.push(...CAY, ...CAY_CN);
  // cột : Chu Văn An hai cột (đầu đường, cạnh cổng) ; Canh Nông bốn cột điện, ba cột đèn
  const giu = new Map(), cot = []; D.cot.forEach((c, i) => { const q = COT_CN[i]; if (q === 0) return; if (q) { c[1] = q[0]; c[2] = q[1]; if (q[2] !== undefined) c[5].z = q[2]; } giu.set(i, cot.length); cot.push(c); });
  D.cot = cot; const bp = cot.find(c => c[0] === 'bien_pho' && c[1] === -2062); if (bp) { bp[1] = -2040; bp[2] = 1652; }   // góc hè bó cong
  const i = k => k === 't' ? k : giu.get(k); D.day = D.day.filter(([a, b]) => a > 14 || (a === 't')).map(([a, b, k]) => [i(a), i(b), k]);
  D.day.push([i(0), i(11), 'ha'], [i(11), i(5), 'ha'], [i(5), i(15), 'ha'], [i(11), i(13), 'ha']);   // anh LE 31/12/2026 : bỏ ba cột ở ngã ba
  D.mon = D.mon.filter(m => !(/^(ranger|mazda3)$/.test(m[0]) && m[1] < 0));
  const trong = (x, y) => x > -2877 && x < -1760 && y > 1905 && y < 2240; D.mon = D.mon.filter(m => !trong(m[1], m[2]) || m[0] === 'ma_no');      // trước tòa nhà xanh không còn hè
  for (const m of D.mon) if (m[1] < -3060 && m[1] > -3142 && m[2] < 1523 && m[2] > -128) { m[1] = -3114; m[5] = .229; }      // ngõ sau : sân bê tông cao 37
  D.vet = D.vet.filter(v => !(v[2] < 1600 && v[2] > -128 && (v[1] > -3142 && v[1] < -3045 || v[1] > -2885 && v[1] < -2780)));
  for (const m of D.mon) if (m[0] === 'vision' && m[1] === -2416) { m[1] = -2450; m[2] = 1664; }
  for (const m of D.mon) if (tay(m[1], m[2])) { m[1] = /^(vision|lead|wave|dream)$/.test(m[0]) ? -2349 : -2340; m[5] = .229; }
    else if (m[2] > 1905 && m[2] < 2240 && m[1] < -2820) { m[1] = m[0] === 'ma_no' ? m[1] - 300 : m[1] - 105; if (m[0] === 'ma_no') m[2] = 2064; m[5] = 0; }      // chỗ đầu ngõ nhỏ phải trống
    else if (bac(m[1], m[2]) && m[5] < .05) m[5] = 0;      // hè bắc Canh Nông nay một mặt cao 28
  for (const v of D.vet) if (tay(v[1], v[2])) { if (v[6] < 26) v[1] -= 31; else { v[1] = v[0] === 10 && v[2] % 10 === 0 ? v[1] - 30 : Math.min(v[1] - 33, -2338); v[6] = 37.8; } } else if (v[1] > -2130 && v[1] < -2095 && v[2] < 1620 && v[2] > -170) v[1] -= v[6] < 26 ? 16 : 0;
    else if (bac(v[1], v[2])) v[6] = 28.8; else if (v[1] > -3072 && v[1] < 1190 && v[2] > 1690 && v[2] < 1905 && v[6] < 27) v[6] = 24.9;
  D.vet = D.vet.filter(v => !trong(v[1], v[2]) && !(v[6] > 30 && v[1] > -2400 && v[1] < -2030 && v[2] > 1625 && v[2] < 1735) && !(v[0] === 10 && v[1] > -2900 && v[1] < 1100 && v[2] > 1600 && v[2] < 2000));      // gốc cây cũ : cây mới tự có gốc (goc_cay.js)
}
// Canh Nông theo ảnh 7/2017 : bên trường 11 cây, bên nhà dân 4 cây, một cây phía tây Chu Văn An
const CAY_CN = [[-2560, 'sau', 7.2, 6.2, 2], [-1290, 'hoa_sua', 8.4, 6, 2], [-1150, 'sau', 8.6, 7, 2], [-960, 'sau', 9.2, 7.4, 2], [-800, 'hoa_sua', 9.6, 6.2, 1], [-690, 'sau', 8.4, 6.2, 2], [-570, 'sau', 9.4, 7.6, 2], [-430, 'hoa_sua', 9.8, 6.6, 2], [140, 'hoa_sua', 10.6, 6.8, 2], [265, 'hoa_sua', 10.2, 6.2, 1], [520, 'sau', 9.4, 7.6, 2], [852, 'bang', 9.2, 8.2, 2]].map(([x, k, h, t, m], i) => [x, 1662, k, h, t, m, 0, { h: 90, d: i % 4 }])
  .concat([[-816, 'bang', 9.4, 8, 2], [-70, 'bang', 9, 7.6, 2], [146, 'bang', 9.6, 8.4, 2], [1046, 'sau', 9, 7.6, 2]].map(([x, k, h, t, m], i) => [x, 1928, k, h, t, m, 0, { h: 270, d: (i + 1) % 4 }]));
// chỉ số cột trong quanh_truong_dl.js → 0 : bỏ ; [x, y, z] : dời
const COT_CN = { 1: 0, 2: 0, 3: 0, 4: 0, 5: [-140, 1932, 0], 6: 0, 7: 0, 8: 0, 9: [-311, 1668], 10: [945, 1668], 12: 0, 13: [-2082, 850], 14: 0 };
// ngõ nhỏ 2,2 m cạnh tòa nhà xanh (đo trên ảnh 5 Canh Nông, 7/2017) : 11 nhà từ CN45 tới CN67 chia lại bề rộng (m) cho cân nhau, đầu tây (bó vỉa phố ngang) giữ nguyên, nhà cuối dừng ở x = -2964 (dung.py : NG0)
const NGO = { x0: -4162.9, toi: -2964, rong: { 45: 3.5, 49: 2.6, 51: 3.5, 53: 2.6, 55: 2.7, 57: 2.7, 59: 2.4, 61: 2.5, 63: 2.65, 65: 2.75, 67: 2.65 } };
export function doNha(DO, TH) {
  if (!MOI) return; const so = e => +(/^CNG_CN(\d+)$/.exec(e.ma || '') || [])[1], ds = DO.da.filter(e => NGO.rong[so(e)] && e.p.length === 4).sort((a, b) => a.p[0][0] - b.p[0][0]); if (ds.length !== 11) return;
  const cu = [ds[0].p[0], ...ds.map(e => e.p[1])].map(q => [...q]), k = (NGO.toi - NGO.x0) / ds.reduce((t, e) => t + NGO.rong[so(e)], 0), moi = [cu[0][0]]; for (const e of ds) moi.push(moi[moi.length - 1] + NGO.rong[so(e)] * k);
  const noi = (x, A, B) => { let i = 1; while (i < A.length - 1 && x > A[i]) i++; return B[i - 1] + (B[i] - B[i - 1]) * (x - A[i - 1]) / (A[i] - A[i - 1]); }, cx = cu.map(q => q[0]), cy = cu.map(q => q[1]), Y = x => noi(x, cx, cy), X = x => noi(x, cx, moi);
  ds.forEach((e, i) => {      // mặt trước theo mốc mới, góc sau giữ nguyên độ lệch so với góc trước
    const p = e.p.map(q => [...q]), d = j => [moi[j] - cu[j][0], Y(moi[j]) - cu[j][1]], T = [d(i), d(i + 1), d(i + 1), d(i)], F = q => { let g = 0, m = 1e9; p.forEach((r, j) => { const h = Math.hypot(r[0] - q[0], r[1] - q[1]); if (h < m) { m = h; g = j; } }); return [q[0] + T[g][0], q[1] + T[g][1]]; };
    for (const t of ['p', 'f', 's']) if (e[t]) e[t] = e[t].map(F);
  });
  const x1 = cx[cx.length - 1]; for (const m of TH?.pho?.nguyen_van_to_canh_nong?.mon || []) if (m[1] > NGO.x0 && m[1] < x1 + 40 && m[2] > Y(m[1]) - 60 && m[2] < Y(m[1]) + 260) { const u = X(Math.min(m[1], x1)); m[2] += Y(u) - Y(m[1]); m[1] = u; }
}
// khối số 2 phía nam (anh LE 31/12/2026) : ba nhà ống nhìn ra Chu Văn An, hai nhà nhìn vào ngõ sau ; mượn mặt tiền của các nhà đã vẽ
const NHA_ONG = [['BS_29', [-2400, -256, -2400, -427], -2736], ['CC_23', [-2400, -427, -2400, -598], -2736], ['PSM_5', [-2400, -598, -2400, -768], -2736], ['XD_23', [-3072, -256, -2904, -256], -768], ['DK_E50', [-2904, -256, -2736, -256], -768]];
export function themNha(DO, PN) {
  if (!MOI) return; NHA_ONG.forEach(([ma, mt, s], i) => {
    const q = PN.find(q => q.nha.some(n => n.ma === ma)), g = DO.da.find(e => e.ma === ma); if (!q || !g) { console.warn('nhà ống', ma); return; }
    const [a, b, c, d] = mt, m = 'CVA_S' + (i + 1); q.nha.push({ ...structuredClone(q.nha.find(n => n.ma === ma)), ma: m });
    DO.da.push({ p: a === c ? [[a, b], [c, d], [s, d], [s, b]] : [[a, b], [c, d], [c, s], [a, s]], mt, h: g.h, g: 0, m: g.m, w: g.w, ma: m, ph: g.ph });
  });
}
export const rao = R => MOI ? R.map(e => e[0] === -2880 && e[1] === 2130 ? [-2880, 3060, ...e.slice(2)] : e) : R;   // tường chắn cũ đứng dọc ngõ nhỏ : chỉ giữ đoạn sau tòa nhà xanh
export const boCay = c => MOI && Math.abs(c[0] + 2034) < 2 && Math.abs(c[2] + 54) < 2;   // cây cũ của map ở góc nam, thay bằng bằng lăng
// chưa có thành phố (vào bằng khu trường) : tự dựng hai cây ; thành phố tới thì cây phố (cay_ve.js) thay vào
export async function dungCay(world, vl) {
  if (!MOI) return; let bo = false; const nhom = new THREE.Group(); nhom.name = 'cay_cong_sau'; addEventListener('khu-pho', () => { bo = true; world.remove(nhom); }, { once: true });
  try {
    const [{ dungMau, LOAI_CAY }, la, o] = await Promise.all([import('./cay_ve.js'), new THREE.TextureLoader().loadAsync('tp/cay_la2.webp'), fetch('tp/cay_la2.json').then(r => r.json())]); if (bo) return;
    la.flipY = false; la.colorSpace = THREE.SRGBColorSpace; la.anisotropy = 4; la.needsUpdate = true; const vat = vl(new THREE.MeshBasicMaterial({ map: la, vertexColors: true, alphaTest: .32, side: THREE.DoubleSide, toneMapped: false })); vat.userData.k = 1.12;
    for (const [x, y, k, cao, tan, , , e] of CAY) {
      const L = LOAI_CAY[k], key = k + e.d, m = dungMau(L, L.dang[e.d], key.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), o), v = Math.sin(x * 12.9898 + y * 78.233 + 1) * 43758.5453, r = v - Math.floor(v);
      const { P, U, C, I } = m.muc[cao > 6 ? 0 : 1], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 3, true)); g.setIndex(I);
      const sy = cao / m.cao, sx = Math.min(sy * 1.7, Math.max(sy * .5, tan / m.tan)) * (.95 + .1 * (r * 13 % 1)), sz = sx * (.86 + .3 * (r * 31 % 1)) * (r * 7 % 1 < .5 ? -1 : 1), n = [(r * 17 % 1 - .5) * .09, (r * 23 % 1 - .5) * .09], t = (e.h + (r - .5) * 46) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), q = new THREE.Mesh(g, vat);   // cùng phép đặt với cay_ve.js
      q.matrixAutoUpdate = false; q.matrix.set(c * sx, n[0] * sy, s * sz, x, 0, sy, 0, 26, -s * sx, -n[1] * sy, c * sz, -y, 0, 0, 0, 1); nhom.add(q);
    }
    world.add(nhom); nhom.updateMatrixWorld(true);
  } catch (err) { console.warn('cây cổng sau', err); }
}
