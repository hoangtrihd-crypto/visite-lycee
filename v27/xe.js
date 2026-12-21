// v27 (anh LE) : xe cộ chạy ngẫu nhiên trên tất cả các con đường của bản đồ.
// Xe Tripo (mét, Y lên trên, đầu xe = +Z, bánh xe là nút banh_* có trục ở moay-ơ) ; bản đồ tính bằng đơn vị Hammer
// (1 m ≈ 39,37 u), hệ Three = (x, z, -y). Mặt đường ở y = 24.
// Mỗi xe đi theo mạng đường (nút = ngã ba, ngã tư, đầu đường), đi bên phải, đến ngã rẽ thì chọn ngẫu nhiên một
// hướng (không quay đầu), đến mép bản đồ thì biến mất rồi xuất hiện ở một đầu đường khác, đến ngõ cụt thì quay đầu.
// Xe giữ khoảng cách với xe trước, dừng trước người đi bộ (người chơi, người khác) và lách qua nếu người đứng mãi.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';

const M = 39.37, Y_DUONG = 24;
const G = await new Promise(r => { const f = () => window.__game ? r(window.__game) : setTimeout(f, 200); f(); });
const $ = id => document.getElementById(id);

// ---------- réglages ----------
const CAI = { on: true, so: 20 };
try { Object.assign(CAI, JSON.parse(localStorage.getItem('lycee-xe') || '{}')); } catch {}
const luu = () => { try { localStorage.setItem('lycee-xe', JSON.stringify(CAI)); } catch {} };

// ---------- mạng đường (relevé dans map.json de v14 : faces PAVEMENT001) ----------
// b = mép bản đồ (xe biến mất / xuất hiện ; Thanh Niên : ngay sau rào chắn), c = ngõ cụt (quay đầu)
const NUT = {
  tnB: [1364, -6620, 'b'], tnCN: [1364, -1836], tnNgo: [1364, 2850], tnN: [1364, 4765, 'b'],
  ngo: [420, 2850, 'c'],
  cnLoi: [-2200, -1836], loi: [-2200, 700, 'c'],
  cnHBT: [-2880, -1836], hbt: [-2880, 128, 'b'],
  cnQT: [-6242, -1836], qtB: [-5887, -3580, 'b'], qtN: [-6603, -62, 'b'],
  cnT: [-14000, -1836], nvtB: [-14000, -2388, 'b'], nvtN: [-14000, -1284, 'b'],
};
// [a, b, bề rộng (u), chỉ xe hai bánh]
const CANH = [
  ['tnB', 'tnCN', 344], ['tnCN', 'tnNgo', 344], ['tnNgo', 'tnN', 344], ['tnNgo', 'ngo', 236],
  ['tnCN', 'cnLoi', 296], ['cnLoi', 'cnHBT', 296], ['cnLoi', 'loi', 208, true], ['cnHBT', 'hbt', 384],
  ['cnHBT', 'cnQT', 296], ['cnQT', 'qtB', 320], ['cnQT', 'qtN', 320], ['cnQT', 'cnT', 296],
  ['cnT', 'nvtB', 320], ['cnT', 'nvtN', 320],
];
const N = {};
for (const [k, [x, z, t]] of Object.entries(NUT)) N[k] = { k, p: new THREE.Vector2(x, z), t: t || '', ra: [] };
const E = CANH.map(([a, b, w, hep], i) => {
  const e = { i, a: N[a], b: N[b], w, hep: !!hep };
  e.len = e.a.p.distanceTo(e.b.p); N[a].ra.push(e); N[b].ra.push(e); return e;
});
// khoảng lùi trước tâm ngã rẽ : nửa bề rộng của đường cắt ngang rộng nhất
const lui = (e, n) => {
  if (n.t === 'b') return 0;
  if (n.t === 'c') return 60;
  return Math.max(...n.ra.filter(f => f !== e).map(f => f.w / 2)) + 10;
};
const BIEN = Object.values(N).filter(n => n.t === 'b');

// ---------- loại xe ----------
const LOAI = [
  { f: 'xe_may_tu_anh', kieu: 'may', v: [6, 8.5] }, { f: 'xe_may_do', kieu: 'may', v: [6, 8.5] },
  { f: 'xe_may_kem', kieu: 'may', v: [5.5, 8] }, { f: 'xe_may_den', kieu: 'may', v: [6, 8.5] },
  { f: 'xe_dap_do', kieu: 'dap', v: [2.8, 3.8] }, { f: 'xe_dap_xanh', kieu: 'dap', v: [2.8, 3.8] },
  { f: 'o_to', kieu: 'oto', v: [6, 7.5] },
];
const KICH = { may: [0.75, 1.95], dap: [0.6, 1.75], oto: [1.75, 4.0] };   // rộng, dài (m)
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
await Promise.all(LOAI.map(async L => {
  const g = await loader.loadAsync('xe/' + L.f + '_chay.glb');
  L.scene = g.scene;
  L.scene.traverse(m => { if (m.isMesh && m.material.metalness > 0) m.material.metalness = 0; });
}));

// bóng mờ dưới xe
const bongTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
const bongMat = new THREE.MeshBasicMaterial({ map: bongTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const bongGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

const groupe = new THREE.Group(); groupe.name = 'xe_co';
G.world.parent.add(groupe);

// ---------- đường đi (chặng thẳng, chặng rẽ Bézier) ----------
const v2 = (x, z) => new THREE.Vector2(x, z);
function chang(pts) {   // pts : điểm của đường gấp khúc ; trả về {pts, L (độ dài tích lũy), len}
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
  return { pts, L, len: L[L.length - 1] };
}
function bezier(p0, p1, p2, p3, n = 14) {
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
function changThang(x) {
  const e = x.e, d = huong(e, x.tu), r = phai(d), o = x.lo;
  const A = x.tu.p.clone().addScaledVector(d, lui(e, x.tu)).addScaledVector(r, o);
  const B = den(e, x.tu).p.clone().addScaledVector(d, -lui(e, den(e, x.tu))).addScaledVector(r, o);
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
  return x.L.kieu === 'oto' ? nua * 0.5 : nua * (x.ke + (e.hep ? -0.2 : 0));
}
function changRe(x, tiep) {
  const e1 = x.e, n = den(e1, x.tu), d1 = huong(e1, x.tu), o1 = x.lo;
  const P0 = n.p.clone().addScaledVector(d1, -lui(e1, n)).addScaledVector(phai(d1), o1);
  const o2 = lechPhai(x, tiep.e), d2 = huong(tiep.e, n);
  const P3 = n.p.clone().addScaledVector(d2, lui(tiep.e, n)).addScaledVector(phai(d2), o2);
  let k;
  if (tiep.e === e1) k = (o1 + o2) * 0.9 + 20;                  // quay đầu
  else k = P0.distanceTo(P3) * 0.45;
  const pts = bezier(P0, P0.clone().addScaledVector(d1, k), P3.clone().addScaledVector(d2, -k), P3);
  return { c: chang(pts), o2 };
}

// ---------- xe ----------
const XE = [];
let idSeq = 0;
function taoXe(L) {
  const o = L.scene.clone(true);
  o.scale.setScalar(M); o.rotation.order = 'YXZ';
  const banh = [];
  o.traverse(m => { if (/^banh_/.test(m.name)) banh.push({ n: m, r: Math.max(0.15, m.position.y) }); });
  const g = new THREE.Group(); g.add(o);
  const [w, l] = KICH[L.kieu];
  const b = new THREE.Mesh(bongGeo, bongMat); b.scale.set(w * 1.3 * M, 1, l * 1.1 * M); b.position.y = 0.6; b.renderOrder = 1;
  g.add(b); g.visible = false; groupe.add(g);
  const x = { id: idSeq++, L, g, o, banh, w: w * M, l: l * M, v: 0, vmax: (L.v[0] + Math.random() * (L.v[1] - L.v[0])) * M,
    ke: 0.45 + Math.random() * 0.35, pos: v2(0, 0), yaw: 0, nghieng: 0, ne: 0, neMuon: 0, ket: 0, chanNguoi: 0, ma: 0, cho: 0, song: false };
  XE.push(x); return x;
}
function datLenCanh(x, e, tu, s0) {
  x.e = e; x.tu = tu; x.lo = lechPhai(x, e);
  x.c = changThang(x); x.re = false; x.s = Math.min(s0, x.c.len);
  x.tiep = chonTiep(x); x.cRe = null;
  if (x.tiep) { const r = changRe(x, x.tiep); x.cRe = r.c; x.o2 = r.o2; }
  x.song = true; x.g.visible = true; dat(x, 0);
}
function viTri(c, s, out) {
  let i = 1; while (i < c.L.length - 1 && c.L[i] < s) i++;
  const a = c.pts[i - 1], b = c.pts[i], t = Math.min(1, Math.max(0, (s - c.L[i - 1]) / Math.max(1e-6, c.L[i] - c.L[i - 1])));
  out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  return Math.atan2(b.x - a.x, b.y - a.y);
}
const trong = (p, r) => XE.every(y => !y.song || y.pos.distanceTo(p) > r);
function xuatHien(x) {   // ở một đầu đường, đi vào bản đồ
  const ds = BIEN.slice().sort(() => Math.random() - 0.5);
  for (const n of ds) {
    const e = n.ra[0]; if (e.hep && x.L.kieu === 'oto') continue;
    const d = huong(e, n), p = n.p.clone().addScaledVector(phai(d), lechPhai(x, e));
    if (!trong(p, 12 * M)) continue;
    datLenCanh(x, e, n, 0); return true;
  }
  return false;
}
function raiNgauNhien(x) {   // lúc đầu : rải xe trên khắp các đường
  const tong = E.reduce((a, e) => a + e.len, 0);
  for (let k = 0; k < 30; k++) {
    let r = Math.random() * tong, e = E[0];
    for (const f of E) { if ((r -= f.len) <= 0) { e = f; break; } }
    if (e.hep && x.L.kieu === 'oto') continue;
    const tu = Math.random() < 0.5 ? e.a : e.b;
    datLenCanh(x, e, tu, 0);
    const s = Math.random() * x.c.len, p = v2(0, 0); viTri(x.c, s, p);
    x.g.visible = false; x.song = false;
    if (!trong(p, 10 * M)) continue;
    x.s = s; x.song = true; x.g.visible = true; x.v = x.vmax * 0.6; dat(x, 0); return;
  }
  x.cho = 1;
}
const _p = v2(0, 0);
function dat(x, dt) {
  const c = x.re ? x.cRe : x.c;
  const yaw = viTri(c, x.s, _p);
  // lách sang trái (về giữa đường) khi có người đứng chắn
  const d = v2(Math.sin(yaw), Math.cos(yaw)), r = phai(d);
  x.pos.copy(_p).addScaledVector(r, -x.ne);
  let dy = yaw - x.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  const w = dt > 0 ? dy / dt : 0;
  x.yaw += dy;
  // xe hai bánh nghiêng vào khúc cua
  const muc = x.L.kieu === 'oto' ? 0 : THREE.MathUtils.clamp(Math.atan(-(x.v / M) * w / 9.8), -0.45, 0.45);
  x.nghieng = dt > 0 ? THREE.MathUtils.damp(x.nghieng, muc, 6, dt) : muc;
  x.g.position.set(x.pos.x, Y_DUONG, x.pos.y);
  x.g.rotation.y = x.yaw;
  x.o.rotation.z = x.nghieng;
}

// ---------- vật cản : xe khác, người chơi, nhân vật khác ----------
let nguoi = [], tNguoi = 0;
const _w = new THREE.Vector3();
function capNhatNguoi() {
  const ds = [];
  const P = G.P?.pos; if (P) ds.push(v2(P[0], -P[1]));
  G.world.parent.traverse(o => { if (o.userData?.perso && o.visible) { o.getWorldPosition(_w); ds.push(v2(_w.x, _w.z)); } });
  nguoi = ds;
}
const A_PHANH = 6 * M, A_TANG = 2.2 * M;
function buoc(x, dt) {
  const d = v2(Math.sin(x.yaw), Math.cos(x.yaw)), r = phai(d);
  // tốc độ cho phép : khúc cua, xe trước, người
  const c = x.re ? x.cRe : x.c;
  let vt = x.re ? Math.min(x.vmax, (x.tiep && x.tiep.e === x.e ? 2.2 : 4) * M) : x.vmax;
  if (!x.re && x.cRe) {
    const con = c.len - x.s, vRe = (x.tiep.e === x.e ? 2.2 : 4) * M;
    vt = Math.min(vt, Math.sqrt(vRe * vRe + 2 * 2.5 * M * Math.max(0, con)));
  }
  let gap = Infinity, laNguoi = false;
  const ban = x.w / 2 + 0.35 * M;
  for (const y of XE) {
    if (y === x || !y.song || x.ma > 0) continue;
    const rel = y.pos.clone().sub(x.pos), doc = rel.dot(d);
    if (doc <= 0 || doc > 30 * M) continue;
    const ngang = Math.abs(rel.dot(r));
    if (ngang > ban + y.w / 2) continue;
    const cung = Math.sin(x.yaw) * Math.sin(y.yaw) + Math.cos(x.yaw) * Math.cos(y.yaw);
    if (cung < -0.6) continue;                                   // ngược chiều : làn bên kia
    if (cung < 0.6 && y.id > x.id) continue;                    // cắt ngang : xe số nhỏ đi trước
    gap = Math.min(gap, doc - (x.l + y.l) / 2);
  }
  for (const p of nguoi) {
    const rel = p.clone().sub(x.pos), doc = rel.dot(d);
    if (doc <= 0 || doc > 25 * M) continue;
    if (Math.abs(rel.dot(r)) > ban + 0.3 * M) continue;
    const g = doc - x.l / 2 - 0.3 * M;
    if (g < gap) { gap = g; laNguoi = true; }
  }
  if (gap < Infinity) {
    const an = gap - 1.5 * M;
    vt = Math.min(vt, an <= 0 ? 0 : Math.sqrt(2 * 3 * M * an));
  }
  x.v += THREE.MathUtils.clamp(vt - x.v, -A_PHANH * dt, A_TANG * dt);
  if (x.v < 0) x.v = 0;
  // kẹt lâu : người đứng chắn → lách ; xe chắn → bỏ qua xe khác một lúc
  if (x.v < 0.1 * M && vt < 0.1 * M) {
    x.ket += dt;
    if (laNguoi && x.ket > 2.5) x.neMuon = 1.6 * M;
    else if (!laNguoi && x.ket > 6) { x.ma = 3; x.ket = 0; }
  } else x.ket = 0;
  if (laNguoi) x.chanNguoi = 3; else x.chanNguoi -= dt;
  if (x.chanNguoi <= 0) x.neMuon = 0;
  x.ma = Math.max(0, x.ma - dt);
  x.ne = THREE.MathUtils.damp(x.ne, x.neMuon, 1.5, dt);
  // tiến
  x.s += x.v * dt;
  for (let k = 0; k < 3 && x.s >= c.len; k++) {
    const du = x.s - (x.re ? x.cRe : x.c).len;
    if (!x.re) {
      if (!x.tiep) { x.song = false; x.g.visible = false; x.cho = 0.5 + Math.random() * 3; return; }
      x.re = true; x.s = du;
    } else {
      const t = x.tiep; x.e = t.e; x.tu = t.tu; x.lo = x.o2;
      x.c = changThang(x); x.re = false; x.s = du;
      x.tiep = chonTiep(x); x.cRe = null;
      if (x.tiep) { const rr = changRe(x, x.tiep); x.cRe = rr.c; x.o2 = rr.o2; }
    }
    if (x.s < (x.re ? x.cRe : x.c).len) break;
  }
  for (const b of x.banh) b.n.rotation.x += (x.v / M) * dt / b.r;
  dat(x, dt);
}

// ---------- số xe ----------
function datSoXe() {
  const n = CAI.on ? CAI.so : 0;
  while (XE.length < n) {
    // khoảng 60 % xe máy, 25 % xe đạp, 15 % ô tô
    const r = Math.random(), ds = r < 0.6 ? LOAI.filter(L => L.kieu === 'may') : r < 0.85 ? LOAI.filter(L => L.kieu === 'dap') : LOAI.filter(L => L.kieu === 'oto');
    raiNgauNhien(taoXe(ds[Math.floor(Math.random() * ds.length)]));
  }
  while (XE.length > n) groupe.remove(XE.pop().g);
  groupe.visible = n > 0;
}
datSoXe();

// ---------- vòng lặp ----------
const clock = new THREE.Clock(), cam = new THREE.Vector3(), XA = 180 * M;
addEventListener('frame', () => {
  const dt = Math.min(clock.getDelta(), 0.1);
  if (!XE.length) return;
  tNguoi -= dt; if (tNguoi <= 0) { tNguoi = 0.25; capNhatNguoi(); }
  G.camera.getWorldPosition(cam);
  for (const x of XE) {
    if (!x.song) { x.cho -= dt; if (x.cho <= 0 && !xuatHien(x)) x.cho = 1; continue; }
    buoc(x, dt);
    if (x.song) x.g.visible = Math.hypot(x.pos.x - cam.x, x.pos.y - cam.z) < XA;
  }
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
window.__xe = { groupe, XE, N, E, CAI, datSoXe };
