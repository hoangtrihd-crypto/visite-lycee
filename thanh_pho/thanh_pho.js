// Thành phố Hải Dương : đường chính + mỗi mái nhà hai bên đường là một khối chữ nhật.
// Đơn vị: mét. x = đông, y = cao, z = nam ; gốc = trường (20.941625, 106.336191).
import * as THREE from 'three';
import { OrbitControls } from '../lib/addons/OrbitControls.js';

const $ = id => document.getElementById(id);
const D = await (await fetch('du_lieu.json')).json();
const cham = matchMedia('(pointer:coarse)').matches;

const re = new THREE.WebGLRenderer({ antialias: true });
re.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(re.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#bcd6e6');
const cam = new THREE.PerspectiveCamera(50, 1, 2, 45000);
scene.add(new THREE.HemisphereLight('#f3f8ff', '#8d8a78', 1.9));
const nang = new THREE.DirectionalLight('#fff1d8', 2.1);
nang.position.set(.75, 1, .45); // buổi sáng, nắng từ phía hồ
scene.add(nang);

// ---- mặt đất : các lớp phẳng chồng nhau, vẽ theo thứ tự nên không bị nhấp nháy
function lop(viTri, mau, thuTu) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(viTri, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, depthWrite: false }));
  m.renderOrder = thuTu; m.frustumCulled = false;
  scene.add(m);
}
function phang(a) {
  const p = new Float32Array(a.length / 2 * 3);
  for (let i = 0, j = 0; i < a.length; i += 2, j += 3) { p[j] = a[i]; p[j + 2] = -a[i + 1]; }
  return p;
}
{
  const s = new THREE.Shape(D.vung.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ShapeGeometry(s), v = g.attributes.position, chi = g.index.array, a = [];
  for (const i of chi) a.push(v.getX(i), v.getY(i));
  lop(phang(a), '#b9c4a2', -9);
}
lop(phang(D.nuoc), '#7fb0c6', -8);
lop(phang(D.he), '#cfc9bd', -7);
lop(phang(D.mat), '#62676b', -6);
{ // vạch đứt giữa đường hai chiều : 3 m vạch, 6 m trống
  const a = [];
  for (const [p, , mot] of D.duong) {
    if (mot) continue;
    let du = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L = Math.hypot(dx, dy);
      if (!L) continue;
      const ux = dx / L, uy = dy / L, nx = -uy * .08, ny = ux * .08;
      for (let s = -du; s < L; s += 9) {
        const b = Math.max(s, 0), e = Math.min(s + 3, L);
        if (e <= b) continue;
        const x0 = p[i] + ux * b, y0 = p[i + 1] + uy * b, x1 = p[i] + ux * e, y1 = p[i + 1] + uy * e;
        a.push(x0 - nx, y0 - ny, x1 - nx, y1 - ny, x1 + nx, y1 + ny, x0 - nx, y0 - ny, x1 + nx, y1 + ny, x0 + nx, y0 + ny);
      }
      du = (du + L) % 9;
    }
  }
  lop(phang(a), '#eeeae0', -5);
}

// ---- khối nhà : [mã, x, y, rộng, sâu, góc, cao, đường, mái: 0 = khối đoán, 1 = mái thật, 2 = mái thật nhưng chưa có chiều cao, tên?]
const K = D.khoi, N = K.length;
const TUONG = ['#f0e3c4', '#e9d3a5', '#f3efe6', '#dfe6e3', '#e8c9b0', '#cfdccb', '#d5dfe8', '#f1dcd0', '#e2dccb', '#efe9d2'].map(c => new THREE.Color(c));
const MAI = ['#a8563f', '#b9694e', '#8f9698', '#a9adab', '#6f8b80', '#7990a3', '#c2bdb1', '#96503c'].map(c => new THREE.Color(c));
const hop = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
const tuongG = hop.clone(), maiG = hop.clone();
{ // mặt +y (nhóm 2) là mái, còn lại là tường ; bỏ mặt đáy
  const ix = [...hop.index.array];
  maiG.setIndex(ix.slice(12, 18));
  tuongG.setIndex([...ix.slice(0, 12), ...ix.slice(24, 36)]);
}
const tuong = new THREE.InstancedMesh(tuongG, new THREE.MeshLambertMaterial(), N);
const mai = new THREE.InstancedMesh(maiG, new THREE.MeshLambertMaterial(), N);
const DOAN = new THREE.Color('#e08a2e'), CHON = new THREE.Color('#d8234a');
let hienDoan = false, chon = -1;
const bam = i => { let h = 0; for (const c of K[i][0]) h = h * 31 + c.charCodeAt(0) >>> 0; return h; };
function to(i) {
  const h = bam(i), c = i === chon ? CHON : hienDoan && !K[i][8] ? DOAN : null;
  tuong.setColorAt(i, c || TUONG[h % TUONG.length]);
  mai.setColorAt(i, c || MAI[(h >>> 8) % MAI.length]);
}
{
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const k = K[i];
    m.compose(p.set(k[1], 0, -k[2]), q.setFromAxisAngle(Y, k[5]), s.set(k[3], k[6], k[4]));
    tuong.setMatrixAt(i, m); mai.setMatrixAt(i, m); to(i);
  }
}
tuong.computeBoundingSphere(); mai.computeBoundingSphere();
scene.add(tuong, mai);
function toLai() { tuong.instanceColor.needsUpdate = mai.instanceColor.needsUpdate = true; ve(); }

// ---- lưới tìm nhanh, cho va chạm khi đi bộ
const O = 40, luoi = new Map();
K.forEach((k, i) => {
  const r = Math.hypot(k[3], k[4]) / 2 + 1;
  for (let a = Math.floor((k[1] - r) / O); a <= Math.floor((k[1] + r) / O); a++)
    for (let b = Math.floor((k[2] - r) / O); b <= Math.floor((k[2] + r) / O); b++) {
      const c = a + ',' + b; (luoi.get(c) || luoi.set(c, []).get(c)).push(i);
    }
});
function vuong(x, y) { // người (bán kính 0,35 m) có chạm khối nào không
  for (const i of luoi.get(Math.floor(x / O) + ',' + Math.floor(y / O)) || []) {
    const k = K[i], dx = x - k[1], dy = y - k[2], c = Math.cos(k[5]), s = Math.sin(k[5]);
    if (Math.abs(dx * c + dy * s) < k[3] / 2 + .35 && Math.abs(-dx * s + dy * c) < k[4] / 2 + .35) return true;
  }
  return false;
}
function trongVung(x, y) {
  let t = false; const V = D.vung;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++)
    if ((V[i][1] > y) !== (V[j][1] > y) && x < (V[j][0] - V[i][0]) * (y - V[i][1]) / (V[j][1] - V[i][1]) + V[i][0]) t = !t;
  return t;
}

// ---- nhìn bản đồ
const oc = new OrbitControls(cam, re.domElement);
oc.screenSpacePanning = false; oc.maxPolarAngle = 1.5; oc.minDistance = 15; oc.maxDistance = 24000; oc.zoomToCursor = true;
oc.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
oc.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
oc.addEventListener('change', () => ve());
function nhinToan() {
  const hep = Math.max(1, 1.45 / cam.aspect);
  oc.target.set(-1500, 0, 250); cam.position.set(-1500, 5600 * hep, 250 + 4300 * hep); oc.update();
}
function veTruong() { thoatDi(); oc.target.set(0, 0, 0); cam.position.set(330, 260, 330); oc.update(); ve(); }

// ---- đi bộ
let di = false, quay = 0, ngang = 0; const phim = {}, cg = { x: 0, y: 0 };
function vaoDi() {
  let tot = null, xa = 1e18;
  for (const [p] of D.duong) for (let i = 0; i + 3 < p.length; i += 2) {
    const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((oc.target.x - p[i]) * dx + (-oc.target.z - p[i + 1]) * dy) / L2));
    const x = p[i] + t * dx, y = p[i + 1] + t * dy, d = (x - oc.target.x) ** 2 + (y + oc.target.z) ** 2;
    if (d < xa && !vuong(x, y)) { xa = d; tot = [x, y, Math.atan2(-dx, dy)]; }
  }
  di = true; oc.enabled = false; dong();
  cam.near = .15; cam.far = 6000; cam.fov = 65; scene.fog = new THREE.Fog('#bcd6e6', 500, 3500); cam.updateProjectionMatrix();
  cam.position.set(tot[0], 1.6, -tot[1]); quay = tot[2]; ngang = 0;
  $('bdi').textContent = 'Xem từ trên cao'; $('bdi').classList.add('bat'); $('can').hidden = !cham; $('thuoc').hidden = true;
  phuDe(); ve();
}
function thoatDi() {
  if (!di) return;
  di = false; oc.enabled = true; scene.fog = null; cam.near = 2; cam.far = 45000; cam.fov = 50; cam.rotation.set(0, 0, 0); cam.updateProjectionMatrix();
  const { x, z } = cam.position;
  oc.target.set(x, 0, z); cam.position.set(x + Math.sin(quay) * 170, 190, z + Math.cos(quay) * 170); oc.update();
  for (const k in phim) delete phim[k]; cg.x = cg.y = 0;
  $('bdi').textContent = 'Đi bộ'; $('bdi').classList.remove('bat'); $('can').hidden = true; $('thuoc').hidden = false;
  phuDe(); ve();
}
function phuDe() {
  $('phu').textContent = di ? (cham ? 'Cần tròn để đi, vuốt để nhìn quanh.' : 'Phím mũi tên hoặc WASD để đi, Shift đi nhanh, kéo chuột để nhìn quanh.')
    : cham ? 'Một ngón để dời, hai ngón để phóng và xoay, chạm một nhà để xem mã khối.' : 'Kéo để dời, chuột phải để xoay, lăn để phóng, bấm một nhà để xem mã khối.';
}
const HUONG = { ArrowUp: 't', KeyW: 't', ArrowDown: 'l', KeyS: 'l', ArrowLeft: 'xt', KeyA: 'tr', ArrowRight: 'xp', KeyD: 'p' };
addEventListener('keydown', e => { phim.nhanh = e.shiftKey; if (di && HUONG[e.code]) { phim[HUONG[e.code]] = true; e.preventDefault(); ve(); } if (e.code === 'Escape') di ? thoatDi() : dong(); });
addEventListener('keyup', e => { phim.nhanh = e.shiftKey; if (HUONG[e.code]) phim[HUONG[e.code]] = false; });
addEventListener('blur', () => { for (const k in phim) delete phim[k]; });
{
  const c = $('can'), n = c.firstElementChild; let id = null;
  const mv = e => {
    if (e.pointerId !== id) return;
    const r = c.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.max(1, Math.hypot(x, y));
    cg.x = x / l; cg.y = y / l; n.style.transform = `translate(${cg.x * 37}px,${cg.y * 37}px)`; ve();
  };
  c.addEventListener('pointerdown', e => { id = e.pointerId; c.setPointerCapture(id); mv(e); });
  c.addEventListener('pointermove', mv);
  for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, () => { id = null; cg.x = cg.y = 0; n.style.transform = ''; });
}
function buoc(dt) {
  quay -= ((phim.xp ? 1 : 0) - (phim.xt ? 1 : 0)) * 1.7 * dt;
  let t = (phim.t ? 1 : 0) - (phim.l ? 1 : 0) - cg.y, n = (phim.p ? 1 : 0) - (phim.tr ? 1 : 0) + cg.x;
  const l = Math.max(1, Math.hypot(t, n)), v = (phim.nhanh ? 16 : 4.5) * dt; t *= v / l; n *= v / l;
  const s = Math.sin(quay), c = Math.cos(quay), dx = -s * t + c * n, dz = -c * t - s * n, p = cam.position;
  const so = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .3));
  for (let i = 0; i < so; i++) {
    if (!vuong(p.x + dx / so, -p.z) && trongVung(p.x + dx / so, -p.z)) p.x += dx / so;
    if (!vuong(p.x, -p.z - dz / so) && trongVung(p.x, -p.z - dz / so)) p.z += dz / so;
  }
  cam.rotation.set(ngang, quay, 0, 'YXZ');
  return t || n || phim.xp || phim.xt;
}

// ---- bấm vào một khối
const tia = new THREE.Raycaster(), nhanXuong = new Map(); let keo = 0;
re.domElement.addEventListener('pointerdown', e => { if (!nhanXuong.size) keo = 0; nhanXuong.set(e.pointerId, [e.clientX, e.clientY]); if (nhanXuong.size > 1) keo = 99; });
addEventListener('pointermove', e => {
  const q = nhanXuong.get(e.pointerId); if (!q) return;
  const dx = e.clientX - q[0], dy = e.clientY - q[1]; keo += Math.abs(dx) + Math.abs(dy); nhanXuong.set(e.pointerId, [e.clientX, e.clientY]);
  if (di) { quay += dx * .004; ngang = Math.max(-1.2, Math.min(1.3, ngang + dy * .004)); ve(); }
});
addEventListener('pointercancel', e => nhanXuong.delete(e.pointerId));
addEventListener('pointerup', e => {
  if (!nhanXuong.delete(e.pointerId) || keo > 8 || e.button) return;
  tia.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam);
  const h = tia.intersectObjects([tuong, mai])[0];
  h ? mo(h.instanceId) : dong();
});
const so = v => v.toFixed(1).replace('.', ',');
function mo(i) {
  const cu = chon; chon = i; if (cu >= 0) to(cu); to(i); toLai();
  const k = K[i]; $('ma').textContent = k[9] || 'Khối ' + k[0];
  $('tt').replaceChildren(...[['Mã khối', k[0]], ['Đường', k[7] >= 0 ? D.ten[k[7]] : 'Chưa có tên'], ['Rộng × dài', `${so(Math.min(k[3], k[4]))} × ${so(Math.max(k[3], k[4]))} m`], ['Cao', k[8] === 2 ? 'chưa đo được, tạm vẽ 3,3 m' : `khoảng ${so(k[6])} m`]]
    .flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; }));
  $('gc').textContent = k[8] ? 'Mái nhà nhận ra trên ảnh vệ tinh.' : 'Khối đoán: ảnh vệ tinh cho thấy có nhà ở đây nhưng không tách được từng mái, nên chia đều khoảng 5 m một nhà.';
  $('the').hidden = false;
}
function dong() { $('the').hidden = true; if (chon >= 0) { const c = chon; chon = -1; to(c); toLai(); } }
$('dong').onclick = dong;
$('bdi').onclick = e => { e.currentTarget.blur(); di ? thoatDi() : vaoDi(); };
$('btr').onclick = veTruong;
$('bdo').onclick = () => { hienDoan = !hienDoan; $('bdo').classList.toggle('bat', hienDoan); for (let i = 0; i < N; i++) to(i); toLai(); };

// ---- tên đường
const nhan = [['Trường mình', 0, 0, 'truong'], ...D.nhan.map(n => [D.ten[n[0]], n[1], n[2], ''])].map(([t, x, y, l]) => {
  const e = document.createElement('span'); e.textContent = t; e.className = l; $('nhan').append(e);
  return { e, p: new THREE.Vector3(x, l ? 18 : 6, -y), w: 0 };
});
const v = new THREE.Vector3();
function datNhan() {
  const da = [], W = innerWidth, H = innerHeight, xaMax = di ? 450 : 1e9;
  for (const n of nhan) {
    n.w ||= n.e.offsetWidth;
    const d = cam.position.distanceTo(n.p); v.copy(n.p).project(cam);
    const x = (v.x + 1) / 2 * W - n.w / 2, y = (1 - v.y) / 2 * H - 9;
    const ok = v.z < 1 && d < xaMax && x > -n.w && x < W && y > 0 && y < H && !da.some(a => x < a[0] + a[2] + 10 && a[0] < x + n.w + 10 && Math.abs(y - a[1]) < 20);
    n.e.style.visibility = ok ? '' : 'hidden';
    if (ok) { da.push([x, y, n.w]); n.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  }
}
function datThuoc() { // thước tỉ lệ tại tâm màn hình
  const m = 2 * cam.position.distanceTo(oc.target) * Math.tan(cam.fov * Math.PI / 360) / innerHeight;
  let L = 1; for (const c of [5, 10, 20, 50, 100, 200, 500, 1000, 2000]) if (c / m < 130) L = c;
  $('thuoc').style.width = L / m + 'px'; $('thuoc').textContent = L < 1000 ? L + ' m' : L / 1000 + ' km';
}

// ---- chỉ vẽ khi có thay đổi (đỡ nóng máy)
let hen = 0, truoc = 0;
function ve() { if (!hen) hen = requestAnimationFrame(khung); }
function khung(t) {
  hen = 0; const dt = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t;
  if (di && buoc(dt)) ve();
  cam.updateMatrixWorld();
  re.render(scene, cam); datNhan(); if (!di) datThuoc();
}
function co() { re.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); ve(); }
addEventListener('resize', co);
co(); phuDe(); nhinToan(); $('cho').remove();
window.TP = { cam, oc, re, scene, vuong, K, mo, vaoDi, thoatDi, get di() { return di; } }; // để kiểm tra
