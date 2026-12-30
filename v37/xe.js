// v27 (anh LE) : xe cộ chạy ngẫu nhiên trên tất cả các con đường của bản đồ.
// Xe Tripo (mét, Y lên trên, đầu xe = +Z, bánh xe là nút banh_* có trục ở moay-ơ) ; bản đồ tính bằng đơn vị Hammer
// (1 m ≈ 39,37 u), hệ Three = (x, z, -y). Mặt đường ở y = 24.
// Mỗi xe đi theo mạng đường (nút = ngã ba, ngã tư, đầu đường), đi bên phải, đến ngã rẽ thì chọn ngẫu nhiên một
// hướng (không quay đầu), đến mép bản đồ thì biến mất rồi xuất hiện ở một đầu đường khác, đến ngõ cụt thì quay đầu.
// Xe giữ khoảng cách với xe trước, dừng trước người đi bộ (người chơi, người khác) và lách qua nếu người đứng mãi.
import * as THREE from 'three';
import { DEN } from './khan_gia.js';
import { taiDoi, phepDoi } from './thanh_pho.js';
import { luoiPho } from './xe_duong.js';
import { GIO } from './gio_toi.js';
import { taoDenXe } from './xe_den.js';   // đèn pha, đèn hậu khi trời tối
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import { clone as cloneXuong } from '../lib/addons/SkeletonUtils.js';

const M = 39.37, Y_DUONG = 24;
const G = await new Promise(r => { const f = () => window.__game ? r(window.__game) : setTimeout(f, 200); f(); });
const $ = id => document.getElementById(id);

// ---------- réglages ----------
const CAI = { on: true, so: 20 };
try { Object.assign(CAI, JSON.parse(localStorage.getItem('lycee-xe') || '{}')); } catch {}
const luu = () => { try { localStorage.setItem('lycee-xe', JSON.stringify(CAI)); } catch {} };

// ---------- mạng đường (relevé dans map.json de v14 : faces PAVEMENT001) ----------
// b = mép bản đồ (xe biến mất / xuất hiện ; Thanh Niên : ngay sau rào chắn), c = ngõ cụt (quay đầu)
const DOI = phepDoi(await taiDoi()), luiDay = (x, z, t) => { const [a, b] = DOI.toi(x, -z); return [a, -b, t]; };   // v37 : Quang Trung, Nguyễn Văn Tố đã lùi về chỗ thật
const NUT = {
  tnB: [1364, -6620, 'b'], tnCN: [1364, -1836], tnNgo: [1364, 2850], tnN: [1364, 4765, 'b'],
  ngo: [420, 2850, 'c'],
  cnLoi: [-2200, -1836], loi: [-2200, 700, 'c'],
  cnHBT: [-2880, -1836], hbt: [-2880, 128, 'b'],
  cnW: [-3430, -1898, 'b'],   // mép tây map trường : từ đây nối vào Canh Nông của thành phố
};
// [a, b, bề rộng (u), chỉ xe hai bánh]
const CANH = [
  ['tnB', 'tnCN', 344], ['tnCN', 'tnNgo', 344], ['tnNgo', 'tnN', 344], ['tnNgo', 'ngo', 236],
  ['tnCN', 'cnLoi', 296], ['cnLoi', 'cnHBT', 296], ['cnLoi', 'loi', 208, true], ['cnHBT', 'hbt', 384],
  ['cnHBT', 'cnW', 296],
];
const N = {};
for (const [k, [x, z, t]] of Object.entries(NUT)) N[k] = { k, p: new THREE.Vector2(x, z), t: t || '', ra: [] };
const E = [];
const themCanh = (a, b, w, hep) => { const e = { i: E.length, a: N[a], b: N[b], w, hep: !!hep }; e.len = e.a.p.distanceTo(e.b.p); N[a].ra.push(e); N[b].ra.push(e); E.push(e); return e; };
for (const [a, b, w, hep] of CANH) themCanh(a, b, w, hep);
// ---------- phố của thành phố (v37) : lưới đường đọc từ dữ liệu phố, bỏ phần trong map trường ----------
const VUNG_TRUONG = [[-3430, 1100, -900, 3400], [240, 2900, -5300, 7600]];   // Hammer [x0, x1, y0, y1], như thanh_pho.js
function noiPho() {   // khi thành phố đã tải
try {
  const LP = luoiPho(G.TPh.J, VUNG_TRUONG);
  for (const n of LP.nut) N[n.k] = { k: n.k, p: new THREE.Vector2(n.x, n.z), t: n.t, ra: [], pho: true };
  for (const [a, b, w] of LP.canh) themCanh(a, b, w, w < 200);   // phố hẹp (< 5 m) : chỉ xe hai bánh
  // nối đầu đường của map trường với đầu phố bị cắt ở mép map (cùng hướng, gần nhau)
  const dauPho = LP.nut.filter(n => n.t === 'b').map(n => N[n.k]);
  for (const n of Object.values(N)) {
    if (n.pho || n.t !== 'b') continue;
    const e = n.ra[0], ra = n.p.clone().sub((e.a === n ? e.b : e.a).p).normalize();
    let tot = null, dTot = 1200;
    for (const m of dauPho) { if (m.t !== 'b') continue; const v = m.p.clone().sub(n.p), d = v.length(); if (d < dTot && (d < 150 || v.dot(ra) / d > 0.85)) { tot = m; dTot = d; } }
    if (tot) { themCanh(n.k, tot.k, e.w, e.hep); n.t = tot.t = ''; }
  }
} catch (e) { console.warn('xe : không đọc được phố thành phố', e); }
}
if (G.khu.pho) noiPho();
// khoảng lùi trước tâm ngã rẽ : nửa bề rộng của đường cắt ngang rộng nhất
const lui = (e, n) => {
  if (n.t === 'b') return 0;
  if (n.t === 'c') return Math.min(60, 0.4 * e.len);
  return Math.min(Math.max(...n.ra.filter(f => f !== e).map(f => f.w / 2)) + 10, 0.4 * e.len);   // cạnh ngắn (phố cong) : không lùi quá 40 %
};

// ---------- loại xe ----------
const LOAI = [
  { f: 'xe_may_tu_anh', kieu: 'may', v: [6, 8.5] }, { f: 'xe_may_do', kieu: 'may', v: [6, 8.5] },
  { f: 'xe_may_kem', kieu: 'may', v: [5.5, 8] }, { f: 'xe_may_den', kieu: 'may', v: [6, 8.5] },
  { f: 'xe_dap_do', kieu: 'dap', v: [2.8, 3.8] }, { f: 'xe_dap_xanh', kieu: 'dap', v: [2.8, 3.8] },
  { f: 'o_to', kieu: 'oto', v: [6, 7.5] },
  // 2026-12-26 : 10 xe từ ảnh phố anh LE gửi (Tripo, bánh dựng lại bằng phép quay), để trong v37/xe/
  ...['01', '02', '04', '06', '07', '08', '09', '10', '11'].map(s => ({ f: 'xe2612_' + s, kieu: 'may', v: [5.5, 8], d: 'xe/' })),
  { f: 'xe2612_03', kieu: 'dap', v: [2.8, 3.8], d: 'xe/' },
  // 2026-12-26 (đợt 2) : 3 xe máy điện / tay ga, 2 xe đạp
  ...['02', '03', '05'].map(s => ({ f: 'xeb_' + s, kieu: 'may', v: [5, 7.5], d: 'xe/' })),
  ...['01', '06'].map(s => ({ f: 'xeb_' + s, kieu: 'dap', v: [2.6, 3.6], d: 'xe/' })),
  // 2026-12-26 (đợt 3) : 14 xe đạp ; 01, 02, 08 là xe trẻ em (đi chậm hơn)
  ...['03', '04', '05', '06', '07', '09', '10', '11', '12', '13', '14'].map(s => ({ f: 'xec_' + s, kieu: 'dap', v: [2.6, 3.8], d: 'xe/' })),
  ...['01', '02', '08'].map(s => ({ f: 'xec_' + s, kieu: 'dap', v: [2.2, 3.0], d: 'xe/' })),
];
const KICH = { may: [0.75, 1.95], dap: [0.6, 1.75], oto: [1.75, 4.0] };   // rộng, dài (m)
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const taiXe = ds => Promise.all(ds.map(async L => {
  const g = await loader.loadAsync((L.d || '../v27/xe/') + L.f + '_chay.glb');
  L.scene = g.scene;
  L.dap = g.animations.find(a => a.name === 'dap') || null;   // xe đạp có chân đạp (xương hông, gối, cổ chân)
  L.scene.traverse(m => { if (m.isMesh && m.material.metalness > 0) m.material.metalness = 0; });
}));
await taiXe(G.khu.pho ? LOAI : LOAI.filter(L => !L.d));   // chỉ thăm trường : bảy kiểu xe của v27, các kiểu khác tải cùng thành phố
// xe chở lồng gà (ảnh 05) : anh LE muốn xe đứng yên, chân chống xuống đường, sát mép phố Thanh Niên
loader.loadAsync('xe/xe2612_05_dung.glb').then(g => {
  const o = g.scene; o.scale.setScalar(M); o.position.set(1364 - 344 / 2 + 26, Y_DUONG, -1150); o.rotation.y = Math.PI; o.name = 'xe_long_ga';
  o.traverse(m => { if (m.isMesh && m.material.metalness > 0) m.material.metalness = 0; });
  G.world.parent.add(o);
}).catch(e => console.warn('xe lồng gà', e));

// ---------- bóng (anh LE) : bóng mờ sát đất dưới gầm xe + bóng nắng đúng dáng xe và người ----------
// Bóng nắng : nhìn xe từ phía mặt trời, vẽ hình đen của xe lên một ảnh nhỏ, rồi trải ảnh đó xuống mặt đường.
// Mỗi loại xe và mỗi góc quay (5° một nấc) chỉ vẽ một lần, sau đó dùng lại cho mọi xe cùng loại.
const matTroi = new THREE.Vector3(), MO = { value: 1 };   // hướng tới mặt trời ; MO = độ đậm chung (0 khi trời tối)
const bongTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
const bongMat = new THREE.MeshBasicMaterial({ map: bongTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const bongGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const HE = 8;   // vỉa hè cao hơn mặt đường (u)
const NAC = 72, CO = 128, KHO = new Map();
const matBong = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false, toneMapped: false });
const canhBong = new THREE.Scene(); canhBong.overrideMaterial = matBong;
const mayBong = new THREE.OrthographicCamera(-1, 1, 1, -1, -20, 20); mayBong.matrixAutoUpdate = false;
const LOP_TAM = new THREE.ShaderMaterial({
  uniforms: { tB: { value: null }, uMo: { value: 1 }, uHe: { value: new THREE.Vector4(0, 0, 0, -1) } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  vertexShader: 'varying vec2 vU, vW; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB; uniform float uMo; uniform vec4 uHe; varying vec2 vU, vW;
    void main() { if (uHe.w > 0.0 && abs(dot(vW, uHe.xy) - uHe.z) < uHe.w) discard;   // tấm trên vỉa hè : chỉ vẽ ngoài lòng đường
      float a = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) a += texture2D(tB, vU + vec2(i, j) / ${CO}.0).r; gl_FragColor = vec4(.01, .012, .02, a / 9.0 * uMo); }`,
});
function bongNang(L, nac) {   // → { tex, w, d, cx, cz } : ảnh bóng trên mặt đất (mét) quanh gốc xe, xe quay góc nac × 5°
  const k = L.f + nac; let b = KHO.get(k); if (b) return b;
  const h = matTroi, cao = Math.max(h.y, .28), dx = -h.x / cao, dz = -h.z / cao;   // mặt trời thấp thì bóng dài tối đa ~3,5 lần chiều cao
  const [w, l] = KICH[L.kieu], R = Math.hypot(w, l) / 2 + .15, H = L.kieu === 'oto' ? 1.6 : 1.75;
  const x0 = Math.min(0, dx * H) - R, x1 = Math.max(0, dx * H) + R, z0 = Math.min(0, dz * H) - R, z1 = Math.max(0, dz * H) + R;
  b = { w: x1 - x0, d: z1 - z0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, rt: new THREE.WebGLRenderTarget(CO, CO, { generateMipmaps: false }) };
  // chiếu xiên theo tia nắng : điểm (x, y, z) rơi xuống (x + y·dx, z + y·dz) ; viết thẳng thành ma trận của máy ảnh
  const g = new THREE.Group(), o = L.scene.clone(true); o.traverse(m => { m.matrixAutoUpdate = true; m.frustumCulled = false; }); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); g.add(o); g.rotation.y = nac * Math.PI * 2 / NAC; g.updateMatrixWorld(true); canhBong.add(g);
  mayBong.projectionMatrix.set(2 / b.w, 2 * dx / b.w, 0, -2 * b.cx / b.w, 0, -2 * dz / b.d, -2 / b.d, 2 * b.cz / b.d, 0, .1, 0, -.5, 0, 0, 0, 1); mayBong.projectionMatrixInverse.copy(mayBong.projectionMatrix).invert();
  const r = G.renderer, cu = r.getRenderTarget(), xr = r.xr.enabled, sm = r.shadowMap.autoUpdate, mau = r.getClearColor(new THREE.Color()), al = r.getClearAlpha();
  r.xr.enabled = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(b.rt); r.setClearColor(0, 0); r.clear(); r.render(canhBong, mayBong);
  r.setRenderTarget(cu); r.setClearColor(mau, al); r.xr.enabled = xr; r.shadowMap.autoUpdate = sm; canhBong.remove(g);
  KHO.set(k, b); return b;
}
// chỗ nào trên mặt đường có nắng lúc 7 giờ (tính sẵn, outils/cua_anh_sang.py) : ô 32 u, x từ -14200, y từ -4900
const NANG = await (async () => {
  const im = new Image(); im.src = '../v29/cua/nang_duong.png'; await im.decode();
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, o = (i, j) => d[(Math.min(c.height - 1, Math.max(0, j)) * c.width + Math.min(c.width - 1, Math.max(0, i))) * 4] / 255;
  return (x, y) => { if (x < -2900) [x, y] = DOI.ve(x, y); const u = (x + 14200) / 32, v = (y + 4900) / 32, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (o(i, j) * (1 - a) + o(i + 1, j) * a) * (1 - b) + (o(i, j + 1) * (1 - a) + o(i + 1, j + 1) * a) * b; };
})().catch(() => () => 1);
function datBongNang(x, dt) {
  const t = x.bongNang, h = matTroi; let muon = 0;
  if (MO.value > .02 && h.y > .03) {
    muon = NANG(x.pos.x, -x.pos.y);   // trong bóng nhà, bóng cây thì xe không có bóng nắng
  }
  x.nang += THREE.MathUtils.clamp(muon - x.nang, -4 * dt, 4 * dt);
  t.visible = x.nang * MO.value > .02; if (!t.visible) return;
  const nac = ((Math.round(x.yaw / (Math.PI * 2) * NAC) % NAC) + NAC) % NAC, b = bongNang(x.L, nac);
  t.material.uniforms.tB.value = b.rt.texture; t.material.uniforms.uMo.value = .62 * x.nang * MO.value;
  // vỉa hè cao hơn mặt đường : tấm thứ hai ở độ cao vỉa hè, chỉ hiện ngoài lòng đường (trên đoạn thẳng)
  const v = t.children[0], cao = Math.max(h.y, .28), d = huong(x.e, x.tu); v.visible = !x.re;
  if (v.visible) {
    const u = v.material.uniforms; u.tB.value = b.rt.texture; u.uMo.value = t.material.uniforms.uMo.value; u.uHe.value.set(-d.y, d.x, -d.y * x.e.a.p.x + d.x * x.e.a.p.y, x.e.w / 2);
    v.position.set(h.x / cao * HE / (b.w * M), HE, h.z / cao * HE / (b.d * M));
  }
  t.position.set(x.g.position.x + b.cx * M, Y_DUONG + 1, x.g.position.z + b.cz * M); t.scale.set(b.w * M, 1, b.d * M);
}

const groupe = new THREE.Group(); groupe.name = 'xe_co';
G.world.parent.add(groupe); const denXe = taoDenXe(groupe, G);

// ---------- đường đi (chặng thẳng, chặng rẽ Bézier) ----------
const v2 = (x, z) => new THREE.Vector2(x, z);
function chang(pts) {   // pts : điểm của đường gấp khúc ; trả về {pts, L (độ dài tích lũy), len, h (hướng tại mỗi điểm), k (độ cong 1/u)}
  const n = pts.length, L = [0], seg = [];
  for (let i = 1; i < n; i++) { L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); seg.push(Math.atan2(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)); }
  const goc = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const h = [], k = [];
  for (let i = 0; i < n; i++) {
    if (i === 0) h.push(seg[0]); else if (i === n - 1) h.push(seg[n - 2]);
    else h.push(seg[i - 1] + goc(seg[i - 1], seg[i]) / 2);
    if (i === 0 || i === n - 1) k.push(0);
    else k.push(Math.abs(goc(seg[i - 1], seg[i])) / Math.max(1e-6, (L[i + 1] - L[i - 1]) / 2));
  }
  // độ cong làm mượt (trung bình 3 điểm) : tốc độ giới hạn không nhảy bậc
  const km = k.map((v, i) => (k[Math.max(0, i - 1)] + 2 * v + k[Math.min(n - 1, i + 1)]) / 4);
  return { pts, L, len: L[n - 1], h, k: km };
}
function bezier(p0, p1, p2, p3, n = 28) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push(v2(u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y));
  }
  return out;
}
const huong = (e, tu) => (tu === e.a ? e.b.p.clone().sub(e.a.p) : e.a.p.clone().sub(e.b.p)).normalize();
const phai = d => v2(-d.y, d.x);
const den = (e, tu) => (tu === e.a ? e.b : e.a);

// chặng thẳng trên cạnh e, đi từ nút « tu », lệch phải o (u)
// (đầu chặng lùi thêm x.themDau = phần cua vừa qua, cuối chặng rút bớt x.themCuoi = phần cua sắp tới : khớp đúng chỗ, không giật)
function changThang(x) {
  const e = x.e, d = huong(e, x.tu), r = phai(d), o = x.lo;
  const A = x.tu.p.clone().addScaledVector(d, lui(e, x.tu) + (x.themDau || 0)).addScaledVector(r, o);
  const B = den(e, x.tu).p.clone().addScaledVector(d, -lui(e, den(e, x.tu)) - (x.themCuoi || 0)).addScaledVector(r, o);
  return chang([A, B]);
}
// chọn cạnh tiếp theo ở nút n (đến từ cạnh e) ; null = mép bản đồ
function chonTiep(x) {
  const n = den(x.e, x.tu);
  if (n.t === 'b') return null;
  if (n.t === 'c') return { e: x.e, tu: n };                     // quay đầu
  const c = n.ra.filter(f => f !== x.e && !(f.hep && x.L.kieu === 'oto'));
  if (!c.length) return { e: x.e, tu: n };
  return { e: c[Math.floor(Math.random() * c.length)], tu: n };
}
function lechPhai(x, e) {   // khoảng lệch phải trong làn (xe máy, xe đạp sát lề hơn ô tô)
  const nua = e.w / 2;
  const o = x.L.kieu === 'oto' ? nua * 0.5 : nua * (x.ke + (e.hep ? -0.2 : 0));
  return coDo(e) ? Math.max(0.15 * nua, Math.min(o, nua - (3.1 + KICH[x.L.kieu][0] / 2) * M)) : o;
}
// đường có ô tô đỗ sát gờ (nha/he_that.js) : xe chạy dạt vào giữa cho khỏi xuyên qua ; đường vẽ lại mỗi khi danh sách đổi
function coDo(e) {
  const ds = G.TPh?.oDo; if (!ds) return false; if (e.doDs === ds) return e.coDo; e.doDs = ds; const p = v2(0, 0);
  return e.coDo = ds.some(([x, y]) => { p.set(x, -y); return khoangCach(e, p) < nua2(e); });
}
const nua2 = e => e.w / 2 + 0.5 * M;
function changRe(x, tiep) {
  const e1 = x.e, n = den(e1, x.tu), d1 = huong(e1, x.tu), o1 = x.lo;
  // vòng cua rộng : bắt đầu cua sớm hơn, ra khỏi cua xa hơn (rẽ trái rộng hơn rẽ phải, vì rẽ phải sát góc vỉa hè)
  const d2t = huong(tiep.e, n), traiRe = d1.x * d2t.y - d1.y * d2t.x < 0;
  const them = themRe(e1, n, tiep.e, traiRe);
  const P0 = n.p.clone().addScaledVector(d1, -lui(e1, n) - them).addScaledVector(phai(d1), o1);
  const o2 = lechPhai(x, tiep.e), d2 = huong(tiep.e, n);
  const P3 = n.p.clone().addScaledVector(d2, lui(tiep.e, n) + them).addScaledVector(phai(d2), o2);
  let k;
  if (tiep.e === e1) k = (o1 + o2) * 0.9 + 20;                  // quay đầu
  else k = P0.distanceTo(P3) * 0.5;
  const pts = bezier(P0, P0.clone().addScaledVector(d1, k), P3.clone().addScaledVector(d2, -k), P3);
  return { c: chang(pts), o2, them };
}
// phần đường thẳng mỗi bên dành cho vòng cua rộng : không quá 45 % đoạn thẳng còn lại của mỗi cạnh
const phanThang = e => Math.max(0, e.len - lui(e, e.a) - lui(e, e.b));
function themRe(e1, n, e2, traiRe) {
  if (e1 === e2) return 0;
  return Math.min((traiRe ? 0.55 : 0.3) * Math.min(e1.w, e2.w), 0.45 * phanThang(e1), 0.45 * phanThang(e2));
}
// chọn ngả rẽ tiếp theo rồi dựng chặng thẳng (rút ngắn cho vòng cua) và chặng cua
function dungChang(x) {
  x.tiep = chonTiep(x); x.cRe = null; x.themCuoi = 0;
  if (x.tiep) {
    const n = den(x.e, x.tu), d1 = huong(x.e, x.tu), d2 = huong(x.tiep.e, n);
    x.themCuoi = themRe(x.e, n, x.tiep.e, d1.x * d2.y - d1.y * d2.x < 0);
  }
  x.c = changThang(x);
  if (x.tiep) { const r = changRe(x, x.tiep); x.cRe = r.c; x.o2 = r.o2; x.themSau = r.them; }
}

// ---------- xe ----------
const XE = [];
let idSeq = 0;
function taoXe(L) {
  const o = L.dap ? cloneXuong(L.scene) : L.scene.clone(true);
  o.scale.setScalar(M); o.rotation.order = 'YXZ';
  const banh = [];
  // trục bánh = nút banh_* nằm ngay dưới gốc xe (nút con « banh_…_1 » là lưới của bánh, quay theo trục, không quay thêm)
  o.traverse(m => { if (/^banh_/.test(m.name) && !/^banh_/.test(m.parent?.name || '')) banh.push({ n: m, r: m.position.y, lx: m.position.x, lz: m.position.z, ang: m.rotation.x, truoc: /truoc/.test(m.name), px: null, pz: 0 }); });
  for (const b of banh) b.n.rotation.order = 'YXZ';                 // lái (quanh Y) rồi lăn (quanh X)
  const zs = banh.map(b => b.lz), zSau = Math.min(...zs), zTruoc = Math.max(...zs);
  const g = new THREE.Group(); g.add(o);
  const [w, l] = KICH[L.kieu];
  const b = new THREE.Mesh(bongGeo, bongMat); b.scale.set(w * 1.3 * M, 1, l * 1.1 * M); b.position.y = 0.6; b.renderOrder = 1;
  g.add(b); g.visible = false; groupe.add(g);
  const bn = new THREE.Mesh(bongGeo, LOP_TAM.clone()); bn.renderOrder = 1; bn.visible = false; groupe.add(bn);
  const bh = new THREE.Mesh(bongGeo, LOP_TAM.clone()); bh.renderOrder = 1; bn.add(bh);
  const x = { id: idSeq++, L, g, o, banh, zSau, chieuDaiCs: (zTruoc - zSau) * M, lai: 0, w0: w * M, l: l * M, w: 0, a: 0, vn: 0, tCoi: 0, tChu: 0, v: 0, vmax: (L.v[0] + Math.random() * (L.v[1] - L.v[0])) * M,
    ke: 0.45 + Math.random() * 0.35, pos: v2(0, 0), yaw: 0, nghieng: 0, ne: 0, neMuon: 0, ket: 0, chanNguoi: 0, ma: 0, cho: 0, song: false, bongNang: bn, nang: 0 };
  if (L.dap) { x.mix = new THREE.AnimationMixer(o); x.dap = x.mix.clipAction(L.dap); x.dap.play(); }
  XE.push(x); return x;
}
function datLenCanh(x, e, tu, s0) {
  x.e = e; x.tu = tu; x.lo = lechPhai(x, e); x.ne = x.vn = x.neMuon = x.a = x.w = x.lai = 0; x.ket = 0;
  for (const b of x.banh) b.px = null;
  x.themDau = 0; dungChang(x); x.re = false; x.s = Math.min(s0, x.c.len);
  x.song = true; x.g.visible = true; dat(x, 0);
}
function viTri(c, s, out) {   // vị trí và hướng (nội suy mượt giữa các điểm)
  let i = 1; while (i < c.L.length - 1 && c.L[i] < s) i++;
  const a = c.pts[i - 1], b = c.pts[i], t = Math.min(1, Math.max(0, (s - c.L[i - 1]) / Math.max(1e-6, c.L[i] - c.L[i - 1])));
  out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  const h0 = c.h[i - 1], dh = Math.atan2(Math.sin(c.h[i] - h0), Math.cos(c.h[i] - h0));
  return h0 + dh * t;
}
const trong = (p, r) => XE.every(y => !y.song || y.pos.distanceTo(p) > r);
// cả thành phố rất rộng (hơn 160 km đường) : xe chỉ chạy quanh người chơi, trong vòng GAN_MAX ; đi xa quá GAN_BO thì biến mất và hiện lại gần
const GAN_MAX = 260 * M, GAN_BO = 330 * M, _cg = new THREE.Vector3();
const _q = v2(0, 0);
function khoangCach(e, c) {   // từ điểm c tới đoạn thẳng của cạnh e
  const a = e.a.p, b = e.b.p, dx = b.x - a.x, dz = b.y - a.y, t = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(a.x + t * dx - c.x, a.y + t * dz - c.y);
}
function raiGan(x, xaToiThieu) {   // đặt xe lên một đường gần người chơi (cách ít nhất xaToiThieu để không hiện ra ngay trước mắt)
  G.camera.getWorldPosition(_cg); const c = v2(_cg.x, _cg.z);
  const ds = E.filter(e => !(e.hep && x.L.kieu === 'oto') && khoangCach(e, c) < GAN_MAX);
  if (!ds.length) return false;
  const tong = ds.reduce((a, e) => a + Math.min(e.len, 60 * M), 0);
  for (let k = 0; k < 20; k++) {
    let r = Math.random() * tong, e = ds[0];
    for (const f of ds) { if ((r -= Math.min(f.len, 60 * M)) <= 0) { e = f; break; } }
    const tu = Math.random() < 0.5 ? e.a : e.b;
    datLenCanh(x, e, tu, 0);
    const s = Math.random() * x.c.len, p = v2(0, 0); viTri(x.c, s, p);
    x.g.visible = false; x.song = false;
    const d = p.distanceTo(c);
    if (d > GAN_MAX || d < xaToiThieu || !trong(p, 10 * M)) continue;
    x.s = s; x.song = true; x.g.visible = true; x.v = Math.min(vChoPhep(x), x.vmax * 0.6); dat(x, 0); return true;
  }
  return false;
}
const xuatHien = x => raiGan(x, 70 * M);
function raiNgauNhien(x) { if (!raiGan(x, 0)) x.cho = 1; }
const _p = v2(0, 0);
const _cd = new THREE.Vector3();
function xaNguoiXem(x) { G.camera.getWorldPosition(_cd); return Math.hypot(x.pos.x - _cd.x, x.pos.y - _cd.z); }
function dat(x, dt) {
  const c = x.re ? x.cRe : x.c;
  const yawDuong = viTri(c, x.s, _p);
  // lách : xe dời sang trái (về giữa đường) bằng cách đánh lái — hướng xe lệch theo tốc độ dời ngang
  const d = v2(Math.sin(yawDuong), Math.cos(yawDuong)), r = phai(d);
  x.pos.copy(_p).addScaledVector(r, -x.ne);
  const yaw = yawDuong + Math.atan2(x.vn, Math.max(x.v, 0.5 * M));
  let dy = yaw - x.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  x.yaw += dy;
  // xe hai bánh nghiêng vào khúc cua (anh LE) : a = v² / R = v · ω (ω = tốc độ quay hướng, R = v / ω), tan(góc) = a / g
  const w = dt > 0 ? dy / dt : 0;
  x.w = dt > 0 ? THREE.MathUtils.damp(x.w, w, 8, dt) : 0;
  const muc = x.L.kieu === 'oto' ? 0 : THREE.MathUtils.clamp(Math.atan(-(x.v / M) * x.w / 9.8), -0.6, 0.6);
  x.nghieng = dt > 0 ? THREE.MathUtils.damp(x.nghieng, muc, 4, dt) : muc;
  // như xe thật : bánh sau đi đúng theo đường, thân xe hướng theo bánh sau, bánh trước lái (ô tô)
  const sy = Math.sin(x.yaw), cy = Math.cos(x.yaw);
  const ox = x.pos.x - sy * x.zSau * M, oz = x.pos.y - cy * x.zSau * M;
  x.g.position.set(ox, Y_DUONG, oz);
  x.g.rotation.y = x.yaw;
  if (x.L.kieu === 'oto') {
    const laiMuon = Math.atan(x.chieuDaiCs * x.w / Math.max(x.v, 0.3 * M));
    x.lai = dt > 0 ? THREE.MathUtils.damp(x.lai, THREE.MathUtils.clamp(laiMuon, -0.6, 0.6), 10, dt) : laiMuon;
  }
  // mỗi bánh quay đúng bằng quãng đường nó lăn trên mặt đất (theo hướng của chính bánh đó) ÷ bán kính
  for (const b of x.banh) {
    const bx = ox + (cy * b.lx + sy * b.lz) * M, bz = oz + (-sy * b.lx + cy * b.lz) * M;
    const lai = b.truoc ? x.lai : 0;
    if (b.px !== null && dt > 0) {
      const dx = bx - b.px, dz = bz - b.pz;
      if (dx * dx + dz * dz < (3 * M) ** 2) b.ang += (dx * Math.sin(x.yaw + lai) + dz * Math.cos(x.yaw + lai)) / (b.r * M);
    }
    b.px = bx; b.pz = bz;
    b.n.rotation.x = b.ang; b.n.rotation.y = lai;
  }
  x.o.rotation.z = x.nghieng;
  // chân đạp : chỉ đạp khi xe cách người xem > 20 m (đến gần thì thả trôi, chân đứng yên để không lộ lỗi lưới) ;
  // vào cua hoặc đang phanh cũng thả trôi (giò đứng yên, bánh vẫn quay). Một vòng giò = 2,6 vòng bánh sau.
  if (x.dap) {
    const sau = x.banh.find(b => !b.truoc) || x.banh[0];
    const d = x.gocTruoc === undefined ? 0 : sau.ang - x.gocTruoc; x.gocTruoc = sau.ang;
    if (x.gio === undefined) x.gio = 0;   // đơn vị : vòng giò ; số nguyên = tư thế xuất phát của animation
    const dap = Math.abs(x.w) < 0.12 && x.a >= -0.05 * M && xaNguoiXem(x) > 20 * M;
    const g = x.gio + Math.max(0, d) / (2 * Math.PI * 2.6);
    if (dap) x.gio = g;
    else if (x.gio !== Math.floor(x.gio)) x.gio = Math.floor(g) > Math.floor(x.gio) ? Math.floor(g) : g;   // đạp nốt tới tư thế xuất phát rồi mới dừng
    const t = x.gio;
    x.dap.time = (t - Math.floor(t)) * x.dap.getClip().duration; x.mix.update(0);
  }
}

// ---------- vật cản : xe khác, người chơi, nhân vật khác ----------
let nguoi = [], tNguoi = 0, nguoiToi = false;

// ---------- còi, chuông, « Cẩn thận! » (âm thanh tổng hợp bằng Web Audio, không cần file) ----------
let AC = null;
const _cr = new THREE.Vector3(), _cp = new THREE.Vector3();
function amThanh(x) {   // nút âm lượng + trái/phải theo vị trí xe so với camera
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (AC.state === 'suspended') AC.resume();
  G.camera.getWorldPosition(_cp);
  const dx = x.pos.x - _cp.x, dz = x.pos.y - _cp.z, d = Math.hypot(dx, dz) / M;
  const vol = 0.55 * Math.max(0.05, 1 - d / 45);
  _cr.set(1, 0, 0).applyQuaternion(G.camera.getWorldQuaternion(new THREE.Quaternion()));
  const pan = THREE.MathUtils.clamp((dx * _cr.x + dz * _cr.z) / Math.max(1, Math.hypot(dx, dz)), -1, 1) * 0.8;
  const g = AC.createGain(); g.gain.value = vol;
  const st = AC.createStereoPanner ? AC.createStereoPanner() : null;
  if (st) { st.pan.value = pan; g.connect(st); st.connect(AC.destination); } else g.connect(AC.destination);
  return g;
}
function tiengCoi(out, t0, dai, f1, f2, kieu, loc) {
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = loc; lp.connect(out);
  const env = AC.createGain(); env.connect(lp);
  env.gain.setValueAtTime(0, t0); env.gain.linearRampToValueAtTime(0.5, t0 + 0.015);
  env.gain.setValueAtTime(0.5, t0 + dai - 0.03); env.gain.linearRampToValueAtTime(0, t0 + dai);
  for (const f of [f1, f2]) { const o = AC.createOscillator(); o.type = kieu; o.frequency.value = f; o.connect(env); o.start(t0); o.stop(t0 + dai + 0.02); }
}
function tiengChuong(out, t0) {   // chuông xe đạp « reng reng »
  for (const [f, a] of [[2350, 0.5], [3150, 0.3], [4900, 0.15]]) {
    const o = AC.createOscillator(), e = AC.createGain(); o.frequency.value = f; o.connect(e); e.connect(out);
    e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(a, t0 + 0.005); e.gain.exponentialRampToValueAtTime(0.001, t0 + 0.7);
    o.start(t0); o.stop(t0 + 0.75);
  }
}
let giongVi = null;
const timGiong = () => { giongVi = speechSynthesis?.getVoices?.().find(v => /^vi/i.test(v.lang)) || null; };
try { timGiong(); speechSynthesis.addEventListener('voiceschanged', timGiong); } catch {}
const bongChu = (() => {   // bóng chữ « Cẩn thận! » trên đầu người đi xe đạp
  const c = document.createElement('canvas'); c.width = 256; c.height = 72; const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,.93)'; g.beginPath(); g.roundRect(4, 4, 248, 52, 18); g.fill();
  g.beginPath(); g.moveTo(112, 54); g.lineTo(128, 70); g.lineTo(144, 54); g.fill();
  g.fillStyle = '#c0392b'; g.font = 'bold 34px "Be Vietnam Pro", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('Cẩn thận!', 128, 31);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true });
})();
function coi(x) {
  const out = amThanh(x);
  if (out) {
    const t = AC.currentTime + 0.02;
    if (x.L.kieu === 'may') { tiengCoi(out, t, 0.17, 470, 590, 'square', 2600); tiengCoi(out, t + 0.26, 0.22, 470, 590, 'square', 2600); }
    else if (x.L.kieu === 'oto') { tiengCoi(out, t, 0.45, 400, 505, 'sawtooth', 1800); tiengCoi(out, t + 0.55, 0.25, 400, 505, 'sawtooth', 1800); }
    else { tiengChuong(out, t); tiengChuong(out, t + 0.22); }
  }
  if (x.L.kieu !== 'dap') return;
  if (!x.chu) { x.chu = new THREE.Sprite(bongChu); x.chu.scale.set(1.5 * M, 0.42 * M, 1); x.chu.position.y = 2.25 * M; x.chu.renderOrder = 5; x.g.add(x.chu); }
  x.chu.visible = true; x.tChu = 2.5;
  try {
    if (giongVi && window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance('Cẩn thận!'); u.voice = giongVi; u.lang = giongVi.lang; u.rate = 1.15; u.pitch = 1.15;
      u.volume = Math.min(1, out ? out.gain.value * 1.8 : 1); speechSynthesis.speak(u);
    }
  } catch {}
}
const _w = new THREE.Vector3();
function capNhatNguoi() {
  const ds = [];
  const P = G.P?.pos; nguoiToi = !!P; if (P) ds.push(v2(P[0], -P[1]));
  G.world.parent.traverse(o => { if (o.userData?.perso && o.visible) { o.getWorldPosition(_w); ds.push(v2(_w.x, _w.z)); } });
  nguoi = ds;
}
const A_EM = 1.8 * M;          // giảm tốc êm (sau xe khác)
const A_CUA = 0.9 * M;         // giảm tốc từ từ trước khúc cua
const A_GAP = 6 * M;           // phanh gấp
const A_TANG = 1.0 * M;        // tăng tốc dần
const GIAT = 1.5 * M;            // độ biến thiên gia tốc tối đa (m/s³) : không phanh / ga đột ngột
const NGANG = 0.6 * M;         // tốc độ dời ngang tối đa khi lách
// tốc độ cho phép trên một khúc cua : v² / R ≤ 2,4 m/s² cho xe máy, xe đạp (nghiêng ~14°), 1,2 cho ô tô
const vCong = (x, k) => k < 1e-6 ? x.vmax : Math.min(x.vmax, Math.max((x.L.kieu === 'oto' ? 1.3 : 2.2) * M, Math.sqrt((x.L.kieu === 'oto' ? 1.2 : 2.4) * M / k)));
function vChoPhep(x) {   // nhìn trước trên chặng này và chặng sau : giảm tốc dần để vào cua đúng tốc độ
  let vt = x.vmax;
  const c = x.re ? x.cRe : x.c;
  const xet = (cc, base, s0) => {
    for (let i = 0; i < cc.pts.length; i++) {
      const du = base + cc.L[i] - s0; if (du < -1) continue;
      const vk = vCong(x, cc.k[i]);
      if (vk < vt) vt = Math.min(vt, Math.sqrt(vk * vk + 2 * A_CUA * Math.max(0, du)));
    }
  };
  xet(c, 0, x.s);
  if (!x.re && x.cRe) xet(x.cRe, c.len - x.s, 0);
  return vt;
}
function buoc(x, dt) {
  const d = v2(Math.sin(x.yaw), Math.cos(x.yaw)), r = phai(d);
  const c = x.re ? x.cRe : x.c;
  let vt = vChoPhep(x);
  let gap = Infinity, laNguoi = false, ganNguoi = false;
  const ban = x.w0 / 2 + 0.35 * M;
  for (const y of XE) {
    if (y === x || !y.song || x.ma > 0) continue;
    const rel = y.pos.clone().sub(x.pos), doc = rel.dot(d);
    if (doc <= 0 || doc > 30 * M) continue;
    const ngang = Math.abs(rel.dot(r));
    if (ngang > ban + y.w0 / 2) continue;
    const cung = Math.sin(x.yaw) * Math.sin(y.yaw) + Math.cos(x.yaw) * Math.cos(y.yaw);
    if (cung < -0.6) continue;                                   // ngược chiều : làn bên kia
    if (cung < 0.6 && y.id > x.id) continue;                    // cắt ngang : xe số nhỏ đi trước
    gap = Math.min(gap, doc - (x.l + y.l) / 2);
  }
  // người : so với chỗ xe sẽ tới sau khi lách xong (x.neMuon)
  let chanToi = Infinity;                                        // khoảng cách tới người chơi (máy này) đang chắn xe
  for (const [ip, p] of nguoi.entries()) {
    const rel = p.clone().sub(x.pos), doc = rel.dot(d);
    if (doc <= -x.l / 2 || doc > 25 * M) continue;
    const ngang = rel.dot(r), canh = ban + 0.3 * M;
    if (Math.abs(ngang) < canh + 1.2 * M && doc < 10 * M) ganNguoi = true;   // đi ngang qua người : chậm lại
    if (doc <= 0) continue;
    const ngangSau = ngang + (x.neMuon - x.ne);
    if (Math.abs(ngang) > canh && Math.abs(ngangSau) > canh) continue;
    if (ip === 0 && nguoiToi) chanToi = Math.min(chanToi, doc);
    if (Math.abs(ngangSau) > canh && x.neMuon > 0) { laNguoi = true; continue; }   // đang lách : chỉ đi chậm
    const g = doc - x.l / 2 - 0.3 * M;
    if (g < gap) { gap = g; laNguoi = true; }
  }
  if (gap < Infinity) {
    const an = gap - 1.5 * M;
    vt = Math.min(vt, an <= 0 ? 0 : Math.sqrt(2 * A_EM * an));
  }
  if (ganNguoi || Math.abs(x.neMuon - x.ne) > 0.1 * M) vt = Math.min(vt, 2.2 * M);
  if (vt < 0.35 * M) vt = 0;                                   // gần đến chỗ dừng : dừng hẳn, không bò mãi
  // gia tốc mượt : gia tốc muốn có, rồi gia tốc thật tiến dần tới đó (giới hạn độ giật) ; gần va chạm thì phanh gấp
  const gapNho = gap < 2.5 * M;
  let aMuon = THREE.MathUtils.clamp((vt - x.v) * 1.4, gapNho ? -A_GAP : -A_EM * 1.4, A_TANG);
  if (vt === 0 && x.v > 0) aMuon = Math.min(aMuon, -0.8 * M);
  const giat = (gapNho ? 6 : 1) * GIAT * dt;
  x.a += THREE.MathUtils.clamp(aMuon - x.a, -giat, giat);
  if (x.a < 0 && vt > x.v) x.a = Math.min(0, x.a + giat);     // hết lí do phanh : nhả phanh
  x.v = Math.max(0, x.v + x.a * dt);
  if (x.v === 0 && x.a < 0) x.a = 0;
  // kẹt lâu : người đứng chắn → lách ; xe chắn → bỏ qua xe khác một lúc
  if (x.v < 0.1 * M && vt < 0.1 * M) {
    x.ket += dt;
    if (laNguoi && x.ket > 2.5) x.neMuon = 1.6 * M;
    else if (!laNguoi && x.ket > 6) { x.ma = 3; x.ket = 0; }
  } else x.ket = 0;
  if (laNguoi) x.chanNguoi = 2.5; else x.chanNguoi -= dt;
  // mình đứng chắn đường : xe bấm còi (xe đạp : chuông + « Cẩn thận! »), nhắc lại sau 4 s nếu vẫn chắn
  x.tCoi -= dt;
  if (chanToi < 12 * M && x.tCoi <= 0 && x.g.visible) { x.tCoi = 4; coi(x); }
  if (x.chanNguoi <= 0) x.neMuon = 0;
  x.ma = Math.max(0, x.ma - dt);
  // dời ngang mượt (lách ra, rồi về làn) : chỉ khi xe đang chạy, nhanh nhất NGANG và 30 % tốc độ tiến
  const conLai = x.neMuon - x.ne, vnMax = Math.min(NGANG, 0.3 * x.v);
  const vnMuon = THREE.MathUtils.clamp(conLai * 0.9, -vnMax, vnMax);
  x.vn = THREE.MathUtils.damp(x.vn, vnMuon, 2.5, dt);
  x.ne += x.vn * dt;
  // tiến
  x.s += x.v * dt;
  for (let k = 0; k < 3 && x.s >= (x.re ? x.cRe : x.c).len; k++) {
    const du = x.s - (x.re ? x.cRe : x.c).len;
    if (!x.re) {
      if (!x.tiep) { x.song = false; x.g.visible = false; x.cho = 0.5 + Math.random() * 3; return; }
      x.re = true; x.s = du;
    } else {
      const t = x.tiep; x.e = t.e; x.tu = t.tu; x.lo = x.o2; x.themDau = x.themSau;
      dungChang(x); x.re = false; x.s = du;
    }
  }
  if (x.chu && x.chu.visible && (x.tChu -= dt) <= 0) x.chu.visible = false;
  dat(x, dt);
}

// ---------- số xe ----------
function datSoXe() {
  const n = CAI.on ? CAI.so : 0;
  while (XE.length < n) {
    // khoảng 60 % xe máy, 25 % xe đạp, 15 % ô tô
    const r = Math.random(), kieu = r < 0.6 ? 'may' : r < 0.85 ? 'dap' : 'oto', ds = LOAI.filter(L => L.scene && L.kieu === kieu);
    raiNgauNhien(taoXe(ds[Math.floor(Math.random() * ds.length)]));
  }
  while (XE.length > n) { const x = XE.pop(); groupe.remove(x.g, x.bongNang); x.bongNang.material.dispose(); x.bongNang.children[0].material.dispose(); }
  groupe.visible = n > 0;
}
datSoXe();

// ---------- ánh sáng trên xe : trời tối thì xe tối theo (đèn sân khấu ở xa, không chiếu tới đường) ----------
const VL = new Map(), ghiMau = () => { for (const L of LOAI) L.scene?.traverse(m => { if (m.isMesh && !VL.has(m.material)) VL.set(m.material, m.material.color.clone()); }); }; ghiMau();
let toiCu = -1, demCu = false; addEventListener('gio-toi', () => { if (GIO.dem !== demCu) { demCu = GIO.dem; toiCu = -1; } });
function trongSang() {
  const k = Math.min(1, DEN.uSk.value), h = G.H2T(...G.sunDir).normalize();   // k : 0 = ban ngày, 1 = đã tối
  if (h.distanceToSquared(matTroi) > 1e-5 && k < .5) { matTroi.copy(h); for (const b of KHO.values()) b.rt.dispose(); KHO.clear(); }
  MO.value = (1 - k) * (1 - k);
  if (k !== toiCu) { toiCu = k; for (const [m, c] of VL) m.color.copy(c).multiply(GIO.dem ? _mt.setRGB(.36, .33, .3) : _mt.setRGB(1 - .87 * k, 1 - .86 * k, 1 - .78 * k)); bongMat.opacity = 1 - .5 * k; }
}
const _mt = new THREE.Color();

// ---------- vòng lặp ----------
const clock = new THREE.Clock(), cam = new THREE.Vector3(), XA = 180 * M;
addEventListener('frame', () => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (!XE.length) return;
  tNguoi -= dt; if (tNguoi <= 0) { tNguoi = 0.25; capNhatNguoi(); }
  G.camera.getWorldPosition(cam); trongSang();
  for (const x of XE) {
    if (!x.song) { x.bongNang.visible = false; x.cho -= dt; if (x.cho <= 0 && !xuatHien(x)) x.cho = 1; continue; }
    buoc(x, dt);
    if (x.song && Math.hypot(x.pos.x - cam.x, x.pos.y - cam.z) > GAN_BO) { x.song = false; x.g.visible = false; x.cho = 0.3; }
    if (x.song) x.g.visible = Math.hypot(x.pos.x - cam.x, x.pos.y - cam.z) < XA;
    if (x.g.visible) datBongNang(x, dt); else x.bongNang.visible = false;
  }
  denXe(XE, KICH);
});

// ---------- bảng Cài đặt ----------
{
  const on = $('xe-on'), so = $('xe-so'), sov = $('xe-sov');
  if (on) { on.checked = CAI.on; on.addEventListener('change', () => { CAI.on = on.checked; luu(); datSoXe(); on.blur(); }); }
  if (so) {
    so.value = CAI.so; sov.textContent = CAI.so;
    so.addEventListener('input', () => { CAI.so = +so.value; sov.textContent = CAI.so; luu(); datSoXe(); });
    so.addEventListener('change', () => so.blur());
  }
}
// thành phố tải sau : nối thêm đường phố, thêm các kiểu xe rồi rải lại
if (!LOAI.at(-1).scene) { const them = async () => { noiPho(); await taiXe(LOAI.filter(L => !L.scene)).catch(e => console.warn('xe phố', e)); toiCu = -1; ghiMau(); const n = CAI.so; CAI.so = 0; datSoXe(); CAI.so = n; datSoXe(); };
  if (G.khu.pho) them(); else addEventListener('khu-pho', them, { once: true }); }
window.__xe = { KHO, matTroi, groupe, XE, N, E, CAI, datSoXe };
