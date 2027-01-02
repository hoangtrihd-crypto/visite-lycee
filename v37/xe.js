// v27 (anh LE) : xe cộ chạy ngẫu nhiên trên tất cả các con đường của bản đồ.
// Xe Tripo (mét, Y lên trên, đầu xe = +Z, bánh xe là nút banh_* có trục ở moay-ơ) ; bản đồ tính bằng đơn vị Hammer
// (1 m ≈ 39,37 u), hệ Three = (x, z, -y). Mặt đường ở y = 24.
// Luật chạy (anh LE, 30/12/2026) : làn đường, chiều đi, bùng binh, vỉa hè ở lan_duong.js (tự lập từ dữ liệu phố) ;
// cách lái, tránh người, giữ khoảng cách ở xe_lai.js. File này lo hình xe, bóng, còi, rải xe quanh người chơi.
import { veTay, DAO_NHO } from './re_ve_tay.js';
import * as THREE from 'three';
import { ganSang } from './bong_pho.js';
import { DEN } from './khan_gia.js';
import { taiDoi, phepDoi } from './thanh_pho.js';
import { dungMang, goRao, datDo, moDuong, O } from './lan_duong.js';
import { nghiengXe, buocLai, khoiHanh } from './xe_lai.js';
import { TRUONG, HOP, camVong } from './xe_truong.js';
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

// ---------- mạng đường : map trường vẽ tay (xe_truong.js), thành phố đọc từ dữ liệu phố ----------
const DOI = phepDoi(await taiDoi());
let MG = dungMang({ hop: HOP, truong: TRUONG() });
async function noiPho() {   // khi thành phố đã tải
  const { J, V } = G.TPh, vao = { duong: J.duong, bo: [...V.bo, ...(V.dao?.bo || [])], rao: goRao(G.TPh.COT?.cot || []), cam: camVong(J.ten), ve: veTay(J.ten), dao: DAO_NHO, hop: HOP, truong: TRUONG() };
  try {
    MG = await new Promise((r, loi) => { const t = new Worker(new URL('./lan_tho.js', import.meta.url), { type: 'module' }); t.onmessage = e => { t.terminate(); r(e.data); }; t.onerror = e => { t.terminate(); loi(e); }; t.postMessage(vao); });
    Object.setPrototypeOf(MG.G, O.prototype); Object.setPrototypeOf(MG.Gh, O.prototype); Object.setPrototypeOf(MG.oDo, O.prototype);
  } catch (e) { MG = dungMang(vao); }
  doDs = null;
}
let doDs = null;   // danh sách ô tô đỗ sát gờ (nha/he_that.js) : xe chạy dạt sang trái cho khỏi xuyên qua
if (G.khu.pho) await noiPho();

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
  L.scene.traverse(m => { if (m.isMesh && m.material.metalness > 0) m.material.metalness = 0; if (m.isMesh) [].concat(m.material).forEach(ganSang); });   // nắng bị nhà, cây che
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
const lopTam = () => { const m = LOP_TAM.clone(), U = globalThis.__bongU; if (U) for (const k of ['uBong', 'uBongM', 'uBongK', 'uBongP']) m.uniforms[k] = U[k]; return m; };   // dùng chung tấm bóng nhà, cây của bong_pho.js
const LOP_TAM = new THREE.ShaderMaterial({
  uniforms: { tB: { value: null }, uMo: { value: 1 }, uHe: { value: new THREE.Vector4(0, 0, 0, -1) }, uBong: { value: (() => { const t = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.needsUpdate = true; return t; })() }, uBongM: { value: new THREE.Matrix4() }, uBongK: { value: 0 }, uBongP: { value: new THREE.Vector2(1e-4, 1e-3) } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  vertexShader: 'uniform mat4 uBongM; varying vec2 vU, vW; varying vec3 vBg; void main() { vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; vBg = (uBongM * w).xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tB; uniform float uMo; uniform vec4 uHe; uniform highp sampler2DShadow uBong; uniform float uBongK; uniform vec2 uBongP; varying vec2 vU, vW; varying vec3 vBg;
    void main() { if (uHe.w > 0.0 && abs(dot(vW, uHe.xy) - uHe.z) < uHe.w) discard;   // tấm trên vỉa hè : chỉ vẽ ngoài lòng đường
      float a = 0.0; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) a += texture2D(tB, vU + vec2(i, j) / ${CO}.0).r; float n = 1.0; if (uBongK > 0.0 && all(greaterThan(vBg, vec3(0.0))) && all(lessThan(vBg, vec3(1.0)))) n = mix(1.0, texture(uBong, vec3(vBg.xy, vBg.z - uBongP.x * 3.0)), uBongK);   // chỗ nhà, cây đã che nắng thì xe không đổ bóng nữa (anh LE 2/1/2027)
      gl_FragColor = vec4(.01, .012, .02, a / 9.0 * uMo * n); }`,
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
  return (x, y) => { if (x < -2900) [x, y] = DOI.ve(x, y); const u = (x + 14200) / 32, v = (y + 4900) / 32; if (u < 0 || v < 0 || u > c.width - 1 || v > c.height - 1) return 1;   // ngoài bản đồ trường : để tấm bóng nhà, cây quyết định
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return (o(i, j) * (1 - a) + o(i + 1, j) * a) * (1 - b) + (o(i, j + 1) * (1 - a) + o(i + 1, j + 1) * a) * b; };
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
  // vỉa hè cao hơn mặt đường : tấm thứ hai ở độ cao vỉa hè, chỉ hiện ngoài lòng đường (không vẽ trong ngã rẽ)
  const v = t.children[0], cao = Math.max(h.y, .28), q = x.Q[x.i]; v.visible = !q.ga;
  if (v.visible) {
    const u = v.material.uniforms, w = x.rong / 2 * M, sn = Math.sin(q.h), cs = Math.cos(q.h), a = -(q.ph + w), b1 = q.hai ? 2 * q.tr + q.ph + 3 * w : q.tr + w;   // mép phải, mép trái của lòng đường so với xe
    u.tB.value = b.rt.texture; u.uMo.value = t.material.uniforms.uMo.value; u.uHe.value.set(-sn, -cs, -sn * q.x + cs * q.y + (a + b1) / 2, (b1 - a) / 2);
    v.position.set(h.x / cao * HE / (b.w * M), HE, h.z / cao * HE / (b.d * M));
  }
  t.position.set(x.g.position.x + b.cx * M, Y_DUONG + 1, x.g.position.z + b.cz * M); t.scale.set(b.w * M, 1, b.d * M);
}

const groupe = new THREE.Group(); groupe.name = 'xe_co';
G.world.parent.add(groupe); const denXe = taoDenXe(groupe, G);

const v2 = (x, z) => new THREE.Vector2(x, z);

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
  const bn = new THREE.Mesh(bongGeo, lopTam()); bn.renderOrder = 1; bn.visible = false; groupe.add(bn);
  const bh = new THREE.Mesh(bongGeo, lopTam()); bh.renderOrder = 1; bn.add(bh);
  const x = { id: idSeq++, L, g, o, banh, zSau, zS: zSau, zT: zTruoc, lai: 0, than: 0, kThan: 0, tru: null, kieu: L.kieu, oto: L.kieu === 'oto', rong: w, dai: l, ke: Math.random(),
    vmax: (L.v[0] + Math.random() * (L.v[1] - L.v[0])) * M, v: 0, a: 0, w: 0, tCoi: 0, tChu: 0, pos: v2(0, 0), yaw: 0, nghieng: 0, cho: 0, song: false, bongNang: bn, nang: 0 };
  if (L.dap) { x.mix = new THREE.AnimationMixer(o); x.dap = x.mix.clipAction(L.dap); x.dap.play(); }
  XE.push(x); return x;
}
const trong = (p, r) => XE.every(y => !y.song || y.pos.distanceTo(p) > r);
// cả thành phố rất rộng (hơn 160 km đường) : xe chỉ chạy quanh người chơi, trong vòng GAN_MAX ; đi xa quá GAN_BO thì biến mất và hiện lại gần
const GAN_MAX = 260 * M, GAN_BO = 330 * M, _cg = new THREE.Vector3();
let cho = [], choX = 1e9, choY = 1e9, choMG = null;   // các điểm đường quanh người chơi : [hướng, quãng đường, x, y]
function raiGan(x, xaToiThieu) {   // đặt xe lên một đường gần người chơi (cách ít nhất xaToiThieu để không hiện ra ngay trước mắt)
  G.camera.getWorldPosition(_cg); const cx = _cg.x, cy = -_cg.z;
  if (choMG !== MG || Math.hypot(cx - choX, cy - choY) > 25 * M) {
    cho = []; choX = cx; choY = cy; choMG = MG;
    for (const h of MG.huong) if (h.tot && h.len > 14 * M) { const c = h.c; for (let j = 4; j < c.n - 6; j += 6) { const i = h.d > 0 ? j : c.n - 1 - j; if (Math.hypot(c.X[i] - cx, c.Y[i] - cy) < GAN_MAX) cho.push([h, j / (c.n - 1) * h.len, c.X[i], c.Y[i]]); } }
  }
  for (let k = 0; k < 30 && cho.length; k++) {
    const [h, s, X, Y] = cho[Math.floor(Math.random() * cho.length)], d = Math.hypot(X - cx, Y - cy), p = v2(X, -Y);
    if (s > h.len - (h.ve || h.tat ? 34 : 6) * M || h.veRa && s < 34 * M || h.camVong && s < 25 * M || h.hep && x.oto || d < xaToiThieu || d > GAN_MAX || !trong(p, 10 * M)) continue;
    moDuong(MG, x, h, Math.max(0, s - 3 * M)); if (!x.Q.length || x.Q.at(-1).s < 6 * M) continue;
    khoiHanh(x, 3 * M); x.vao = null; x.w = x.goc = 0; for (const b of x.banh) b.px = null;
    x.v = x.vmax * .5; x.song = true; x.g.visible = true; dat(x, 0); return true;
  }
  return false;
}
const xuatHien = x => raiGan(x, 70 * M);
function raiNgauNhien(x) { if (!raiGan(x, 0)) x.cho = 1; }
const _cd = new THREE.Vector3();
function xaNguoiXem(x) { G.camera.getWorldPosition(_cd); return Math.hypot(x.pos.x - _cd.x, x.pos.y - _cd.z); }
function dat(x, dt) {
  // như xe thật : bánh sau lăn đúng theo hướng thân, bánh trước xoay theo tay lái (tính trong datViTri của xe_lai.js), nên không bánh nào trượt ngang
  const c = Math.cos(x.than), n = Math.sin(x.than), ox = x.tru[0] - c * x.zS * M, oz = -(x.tru[1] - n * x.zS * M);
  x.pos.set(x.x, -x.y); x.yaw = x.than + Math.PI / 2;
  const w = x.v * x.kThan; x.w = dt > 0 ? THREE.MathUtils.damp(x.w, w, 8, dt) : 0;
  nghiengXe(x, dt);   // xe hai bánh nghiêng vào khúc cua theo công thức anh LE (xe_lai.js)
  const sy = Math.sin(x.yaw), cy = Math.cos(x.yaw);
  x.g.position.set(ox, Y_DUONG, oz);
  x.g.rotation.y = x.yaw;
  x.goc = dt > 0 ? THREE.MathUtils.damp(x.goc || 0, x.lai, 12, dt) : 0;
  // mỗi bánh quay đúng bằng quãng đường nó lăn trên mặt đất (theo hướng của chính bánh đó) ÷ bán kính
  for (const b of x.banh) {
    const bx = ox + (cy * b.lx + sy * b.lz) * M, bz = oz + (-sy * b.lx + cy * b.lz) * M;
    const lai = b.truoc ? x.goc : 0;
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
let nguoi = [], tNguoi = 0;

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
const _w = new THREE.Vector3(), TOI = { x: 0, y: 0, vx: 0, vy: 0, toi: true, moi: true };
// người trên đường : vị trí mỗi khung hình, vận tốc làm mượt (nhảy chỗ thì coi như đứng yên) ; ai ở trên cao (tầng lầu, mái nhà) thì không tính
function theoNguoi(p, x, y, dt) {
  if (p.moi || dt <= 0) { p.moi = false; p.vx = p.vy = 0; } else { let vx = (x - p.x) / dt, vy = (y - p.y) / dt; if (Math.hypot(vx, vy) > 12 * M) vx = vy = 0; const k = Math.min(1, 6 * dt); p.vx += (vx - p.vx) * k; p.vy += (vy - p.vy) * k; }
  p.x = x; p.y = y; return p;
}
const NGUOI = new Map();   // nhân vật khác → { x, y, vx, vy }
function capNhatNguoi(dt) {
  tNguoi -= dt; if (tNguoi <= 0) { tNguoi = .25; const con = new Set(); G.world.parent.traverse(o => { if (o.userData?.perso && o.visible) { con.add(o); if (!NGUOI.has(o)) NGUOI.set(o, { moi: true }); } }); for (const o of NGUOI.keys()) if (!con.has(o)) NGUOI.delete(o); }
  nguoi = []; const P = G.P?.pos; if (P) { theoNguoi(TOI, P[0], P[1], dt); if (P[2] < Y_DUONG + 4.2 * M) nguoi.push(TOI); }
  for (const [o, p] of NGUOI) { o.getWorldPosition(_w); if (Math.hypot(_w.x - cam.x, _w.z - cam.z) > GAN_BO + 40 * M) { p.moi = true; continue; } theoNguoi(p, _w.x, -_w.z, dt); if (_w.y < Y_DUONG + 2.5 * M && !(P && Math.hypot(p.x - P[0], p.y - P[1]) < .5 * M)) nguoi.push(p); }
}
function sauBuoc(x, dt) {   // sau khi lái : còi, chữ, hình
  if (!x.song) { x.g.visible = false; x.cho = .5 + Math.random() * 3; return; }
  // mình đứng chắn đường : xe bấm còi (xe đạp : chuông + « Cẩn thận! »), nhắc lại sau 4 s nếu vẫn chắn
  x.tCoi -= dt; if (x.toi !== null && x.toi < 12 * M && x.tCoi <= 0 && x.g.visible) { x.tCoi = 4; coi(x); }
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
  G.camera.getWorldPosition(cam); trongSang(); capNhatNguoi(dt);
  if (G.TPh?.oDo !== doDs) { doDs = G.TPh?.oDo; datDo(MG, doDs); }
  for (const x of XE) x.toi = null;
  const n = Math.ceil(dt / .04 - 1e-6); for (let k = 0; k < n; k++) buocLai(MG, XE, nguoi, dt / n);   // máy chậm : chia nhỏ bước tính
  for (const x of XE) {
    if (!x.song) { if (x.g.visible) sauBuoc(x, dt); x.bongNang.visible = false; x.cho -= dt; if (x.cho <= 0 && !xuatHien(x)) x.cho = 1; continue; }
    sauBuoc(x, dt);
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
if (!LOAI.at(-1).scene) { const them = async () => { if (choPho) { const n = CAI.so; CAI.so = 0; datSoXe(); CAI.so = n; await noiPho(); } await taiXe(LOAI.filter(L => !L.scene)).catch(e => console.warn('xe phố', e)); toiCu = -1; ghiMau(); const n = CAI.so; CAI.so = 0; datSoXe(); CAI.so = n; datSoXe(); };
  const choPho = !G.khu.pho; if (G.khu.pho) them(); else addEventListener('khu-pho', them, { once: true }); }
window.__xe = { KHO, matTroi, groupe, XE, get MG() { return MG; }, get nguoi() { return nguoi; }, CAI, datSoXe };
