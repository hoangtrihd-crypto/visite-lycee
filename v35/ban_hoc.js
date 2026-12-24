// v26 (anh LE) : bàn ghế trong phòng học trên gác (theo ảnh lớp cũ), và viết, vẽ TAY lên mặt bàn bằng chuột, ngón tay hoặc bút.
// Mô hình : lop/ban_ghe_lop.glb (outils/ban_ghe.py). Mỗi nét là một dòng riêng trên Firebase :
//   vetban/{b1…b12}/{khóa} = { uid, ten, t, m : màu, c : cỡ, d : các điểm } — luật : outils/firebase/rules_v26.json
// d : mỗi điểm 4 ký tự (x rồi y, mỗi số 12 bit, 2 ký tự) ; mặt bàn dài 4096 × sâu 1323 đơn vị, nhìn từ chỗ học sinh ngồi.
// Ai cũng viết thêm được ; chỉ xóa được nét của mình. Nét chưa lên được mạng thì giữ trong máy (localStorage) và gửi lại lần sau.
// Hammer → Three : (x, y, z) → (x, z, -y), 1 m = 39,37 u.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';

const G = await new Promise(r => { const f = () => (window.__game?.P && window.__ghe ? r(window.__game) : setTimeout(f, 200)); f(); });
const $ = id => document.getElementById(id);
const M = 39.37, SAN = 352, CAO = 0.76, DAI = 1.30, SAU = 0.42;
const W = 4096, H = 1323, MAX_NET = 400, MAX_DIEM = 880;

// ---------- chỗ đặt : học sinh nhìn về bảng (+X) ; hai bàn liền nhau phía bắc, lối đi, một bàn phía nam ----------
const BAN = [];
for (const x of [212, 174, 136, 98]) for (const y of [1403, 1351.5, 1251]) BAN.push({ id: 'b' + (BAN.length + 1), x, y, net: new Map() });
const KHOI = [[76, 1325, 221, 1432], [76, 1222, 221, 1277.5]];   // hai khối bàn ghế : không đi xuyên qua (x0, y0, x1, y1)
const GV = { x: 270.5, y: 1396, san: 360 };   // bàn giáo viên : trên bục giảng, bên trái bảng nhìn từ chỗ học sinh
const KHOI_GV = [257, 1371, 303, 1421];       // bàn, ghế giáo viên ; phía bắc và phía đông là tường
const SANG = 0.46;   // phòng này tối (ánh sáng tính sẵn), bàn phải tối theo

const groupe = new THREE.Group(); groupe.name = 'ban_hoc'; G.world.parent.add(groupe);
const glb = await new GLTFLoader().loadAsync(new URL('../v26/lop/ban_ghe_lop.glb', import.meta.url).href);
function phuBong(geo, cao) {   // không có đèn thời gian thực ở đây : sáng tối theo hướng mặt và độ cao
  const n = geo.attributes.normal, p = geo.attributes.position, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) {
    let k = n.getY(i) > 0.5 ? 1 : n.getY(i) < -0.5 ? 0.35 : Math.abs(n.getX(i)) > 0.5 ? 0.62 : 0.78;
    k *= SANG * (0.7 + 0.3 * Math.min(1, p.getY(i) / cao));
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
let bongMo;
const cho3 = (b, dz = 0, y = 0) => new THREE.Matrix4().compose(new THREE.Vector3(b.x - dz * M, SAN + y, -b.y), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2), new THREE.Vector3(M, M, M));   // +Z của bàn (phía học sinh) → -X
{
  const go = glb.scene.getObjectByName('ban').material.map; go.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: go, vertexColors: true });
  for (const [ten, cao, dz] of [['ban', CAO, 0], ['ghe', 0.44, 0.44]]) {
    const im = new THREE.InstancedMesh(phuBong(glb.scene.getObjectByName(ten).geometry, cao), mat, BAN.length);
    BAN.forEach((b, i) => { im.setMatrixAt(i, cho3(b, dz)); const k = 0.8 + 0.25 * ((i * 7 + dz * 11) % 5) / 4; im.setColorAt(i, new THREE.Color(k * 0.86, k * 0.97, k * 1.08)); }); im.computeBoundingSphere(); groupe.add(im);
  }
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const g = cv.getContext('2d');   // bóng mờ dưới bàn
  g.filter = 'blur(7px)'; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(14, 12, 100, 40);
  const bong = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.55, 0.95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: bongMo = new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }), BAN.length);
  BAN.forEach((b, i) => bong.setMatrixAt(i, cho3(b, 0.2, 0.25))); bong.computeBoundingSphere(); groupe.add(bong);
}

// ---------- bàn giáo viên phủ khăn ca-rô, ghế gỗ nệm da (anh LE, theo hai ảnh ; mô hình : outils/ban_ghe.py) ----------
new GLTFLoader().loadAsync(new URL('../v33/lop/ban_giao_vien.glb', import.meta.url).href).then(({ scene }) => {
  const cho = (dz, y) => new THREE.Matrix4().makeTranslation(0, GV.san - SAN, 0).multiply(cho3(GV, dz, y));
  const go = scene.getObjectByName('ban_gv').material.map; go.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: go, vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(SANG * 0.78, SANG * 0.82, SANG * 0.86) });   // sáng tối đã nằm trong màu đỉnh
  for (const [ten, dz] of [['ban_gv', 0], ['ghe_gv', -0.5]]) { const m = new THREE.Mesh(scene.getObjectByName(ten).geometry, mat); m.name = ten; m.applyMatrix4(cho(dz, 0)); groupe.add(m); }
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: bongMo, transparent: true, depthWrite: false })); b.applyMatrix4(cho(-0.25, 0.25)); groupe.add(b);
}).catch(e => console.warn('bàn giáo viên :', e?.message || e));

// ---------- nét vẽ ----------
const MAU = [['#6f9bff', 'bút bi xanh'], ['#15110f', 'bút đen'], ['#ff5a4a', 'bút đỏ'], ['#f6f3ea', 'bút xóa trắng'], ['#d9ab74', 'khắc bằng compa'], ['#ffd84d', 'phấn vàng'], ['#58d68d', 'bút xanh lá']];
const CO = [9, 18, 40];
const CHU = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', SO = Object.fromEntries([...CHU].map((c, i) => [c, i]));
const ma = pts => pts.map(([x, y]) => CHU[x >> 6] + CHU[x & 63] + CHU[y >> 6] + CHU[y & 63]).join('');
function giai(d) { const o = []; for (let i = 0; i + 3 < d.length; i += 4) o.push([(SO[d[i]] << 6) | SO[d[i + 1]], (SO[d[i + 2]] << 6) | SO[d[i + 3]]]); return o; }
function hopLe(v) { return v && typeof v.d === 'string' && v.d.length >= 4 && v.d.length <= 3600 && /^[\w-]+$/.test(v.d) && MAU[v.m] && CO[v.c]; }
function veNet(g, n) {
  const p = n.p; g.strokeStyle = g.fillStyle = MAU[n.m][0]; g.lineWidth = CO[n.c]; g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  if (p.length < 2) { g.arc(p[0][0], p[0][1], CO[n.c] * 0.6, 0, 7); g.fill(); return; }
  g.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  g.lineTo(...p.at(-1)); g.stroke();
}
// mặt bàn trong bản đồ : một tấm mỏng trong suốt, chỉ tạo khi bàn đã có nét
const TW = matchMedia('(pointer:coarse)').matches ? 1024 : 1536, TH = Math.round(TW * H / W), hang = new Set();
function lam3D(b) {
  if (!b.net.size && !b.o) return;
  if (!b.o) {
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    b.o = new THREE.Mesh(new THREE.PlaneGeometry(DAI, SAU).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color().setScalar(0.72), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    b.o.applyMatrix4(cho3(b, 0, CAO * M + 0.12)); groupe.add(b.o);
  }
  const g = b.o.material.map.image.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TW, TH); g.setTransform(TW / W, 0, 0, TH / H, 0, 0);
  for (const n of xep(b)) veNet(g, n);
  b.o.visible = b.net.size > 0; b.o.material.map.needsUpdate = true;
}
const xep = b => [...b.net.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1)).map(x => x[1]);
const doi = b => { hang.add(b); if (dang === b) veLai(); };

// ---------- mạng ----------
const KHO = 'lycee-vetban'; let R = null, nghe = false, loiMang = false;
let cho = {}; try { cho = JSON.parse(localStorage.getItem(KHO) || '{}') || {}; } catch { cho = {}; }   // khóa → { b, m, c, d } : nét chưa gửi được
const giuCho = () => { try { localStorage.setItem(KHO, JSON.stringify(cho)); } catch { /* đầy */ } };
const moi = () => G.MU?.uid;
for (const [k, v] of Object.entries(cho)) { const b = BAN.find(x => x.id === v.b); if (b && hopLe(v)) { b.net.set(k, { m: v.m, c: v.c, p: giai(v.d), cua: true }); hang.add(b); } else delete cho[k]; }
async function gui(k) {
  const v = cho[k]; if (!v || !R) return false;
  const ten = (window.hoSo?.lire?.()?.ten || G.MU?.nom || 'Một bạn').slice(0, 40);
  try {
    await R.set(`vetban/${v.b}/${k}`, { uid: moi(), ten, t: R.mode === 'firebase' ? { '.sv': 'timestamp' } : Date.now(), m: v.m, c: v.c, d: v.d });
    delete cho[k]; giuCho(); loiMang = false; tinh(); return true;
  } catch (e) { console.warn('vẽ bàn :', e?.message || e); loiMang = true; tinh(); return false; }
}
function noi() {   // chỉ nghe khi đã đến gần phòng học
  if (nghe) return; const r = G.MU?.R; if (!r) return; R = r; nghe = true;
  for (const b of BAN) {
    const them = (k, v) => { if (!hopLe(v)) return; b.net.set(k, { m: v.m, c: v.c, p: giai(v.d), cua: v.uid === moi(), ten: v.ten }); doi(b); };
    R.ecouter('vetban/' + b.id, { dernier: MAX_NET, ajout: them, change: them, retrait: k => { if (cho[k]) return; b.net.delete(k); doi(b); }, erreur: e => { loiMang = true; tinh(); if (b === BAN[0]) console.warn('vẽ bàn :', e?.message || e); } });
  }
  (async () => { for (const k of Object.keys(cho)) if (!await gui(k)) break; })();
}
let dem = 0;
function luuNet(b, m, c, p) {
  const k = Date.now().toString(36).padStart(9, '0') + (dem++ % 1296).toString(36).padStart(2, '0') + Math.random().toString(36).slice(2, 6);
  b.net.set(k, { m, c, p, cua: true }); cho[k] = { b: b.id, m, c, d: ma(p) }; giuCho(); hang.add(b); cuaToi.push(k); gui(k);
}
async function xoaNet(b, k) {
  const n = b.net.get(k); if (!n?.cua) return;
  const chua = !!cho[k]; b.net.delete(k); delete cho[k]; giuCho(); doi(b);
  if (R) try { await R.remove(`vetban/${b.id}/${k}`); } catch (e) { if (!chua) { b.net.set(k, n); doi(b); } }
}

// ---------- cửa sổ vẽ ----------
const css = document.createElement('style');
css.textContent = `
#veMod{padding:0;background:#17110d;place-items:stretch;grid-template-rows:minmax(0,1fr) auto;user-select:none;-webkit-user-select:none}
#veKhung{position:relative;overflow:hidden;min-height:0}
#veCv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
#veTin{position:absolute;left:12px;top:10px;right:12px;font:14px system-ui,"Segoe UI",sans-serif;color:#efe4d6;pointer-events:none;text-shadow:0 1px 3px #000}
#veThanh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px max(10px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:#241b15}
#veThanh .nhom{display:flex;gap:6px;align-items:center}
#veThanh button{min-width:42px;height:42px;padding:0 10px;border-radius:10px;border:2px solid transparent;background:#3a2c22;color:#fff;font:600 15px system-ui,"Segoe UI",sans-serif;cursor:pointer;margin:0;min-height:0;box-sizing:border-box;flex:none;display:grid;place-items:center}
#veThanh button.mau{width:36px;min-width:36px;height:36px;border-radius:50%;padding:0}
#veThanh button[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 2px #2f6f57}
#veThanh button:disabled{opacity:.35}
#veXong{background:#2f6f57!important;padding:0 18px!important}
@media (max-height:480px){#veThanh{flex-wrap:nowrap;gap:5px;padding-top:5px;padding-bottom:5px;overflow-x:auto;justify-content:safe center}#veThanh button{height:36px;min-width:34px;padding:0 7px}#veThanh button.mau{width:30px;min-width:30px;height:30px}#veThanh .nhom{gap:4px}}`;
document.head.appendChild(css);
const mod = document.createElement('div'); mod.className = 'mod'; mod.id = 'veMod';
mod.innerHTML = `<div id="veKhung"><canvas id="veCv"></canvas><div id="veTin"></div></div>
<div id="veThanh">
  <div class="nhom" id="veMau">${MAU.map((m, i) => `<button type="button" class="mau" data-m="${i}" style="background:${m[0]}" title="${m[1]}" aria-label="${m[1]}"></button>`).join('')}</div>
  <div class="nhom" id="veCo">${CO.map((c, i) => `<button type="button" data-c="${i}" aria-label="nét ${['mảnh', 'vừa', 'to'][i]}"><span style="width:${[5, 10, 19][i]}px;height:${[5, 10, 19][i]}px;border-radius:50%;background:#fff"></span></button>`).join('')}</div>
  <div class="nhom"><button type="button" id="veTay" title="Xóa nét của mình" aria-label="tẩy nét của mình">🧽</button><button type="button" id="veUndo" title="Bỏ nét vừa vẽ (Ctrl+Z)" aria-label="bỏ nét vừa vẽ">↶</button></div>
  <div class="nhom"><button type="button" id="veTrai" aria-label="sang trái">◀</button><button type="button" id="veNho" aria-label="thu nhỏ">−</button><button type="button" id="veTo" aria-label="phóng to">+</button><button type="button" id="vePhai" aria-label="sang phải">▶</button></div>
  <button type="button" id="veXong">Xong</button>
</div>`;
document.body.appendChild(mod);
const cv = $('veCv'), g2 = cv.getContext('2d'), anh = new Image(); anh.src = new URL('../v26/lop/mat_ban.jpg', import.meta.url).href; anh.onload = () => dang && veLai();
let dang = null, mau = 0, co = 1, tay = false, cuaToi = [], net = null, vt = { s: 1, x: 0, y: 0 }, xin = 0;
const dpr = () => Math.min(2, devicePixelRatio || 1);
function tinh() {
  if (!dang) return;
  $('veTin').textContent = !R ? 'Chưa kết nối mạng: nét vẽ tạm giữ trong máy bạn.' : loiMang ? 'Nét vẽ mới nằm trên máy bạn, chưa gửi lên mạng được. Game sẽ tự gửi lại lần sau.'
    : tay ? 'Chạm vào nét của bạn để xóa. Nét của bạn khác thì không xóa được.' : 'Viết, vẽ bằng chuột, ngón tay hoặc bút. Hai ngón (hoặc lăn chuột) để phóng to và di chuyển.';
}
function nutBam() {
  for (const b of $('veMau').children) b.setAttribute('aria-pressed', !tay && +b.dataset.m === mau);
  for (const b of $('veCo').children) b.setAttribute('aria-pressed', +b.dataset.c === co);
  $('veTay').setAttribute('aria-pressed', tay); $('veUndo').disabled = !cuaToi.length; cv.style.cursor = tay ? 'pointer' : 'crosshair'; tinh();
}
function kep() {   // mặt bàn không trôi khỏi màn hình
  const w = cv.clientWidth, h = cv.clientHeight, vua = Math.min(w / W, h / H) * 0.94;
  vt.s = Math.max(vua, Math.min(vua * 12, vt.s));
  const bw = W * vt.s, bh = H * vt.s, le = 24;
  vt.x = bw < w ? (w - bw) / 2 : Math.min(le, Math.max(w - bw - le, vt.x)); vt.y = bh < h ? (h - bh) / 2 : Math.min(le, Math.max(h - bh - le, vt.y));
}
function vuaKhung() { const w = cv.clientWidth, h = cv.clientHeight; vt.s = Math.max(Math.min(w / W, h / H) * 0.94, Math.min(h * 0.86, 300) / H); vt.x = 24; vt.y = 0; kep(); }   // điện thoại đứng : chỉ thấy một chỗ ngồi, bấm ▶ sang chỗ kia
function phong(k, x = cv.clientWidth / 2, y = cv.clientHeight / 2) { const s0 = vt.s; vt.s *= k; kep(); const r = vt.s / s0; vt.x = x - (x - vt.x) * r; vt.y = y - (y - vt.y) * r; kep(); veLai(); }
function khung() { const d = dpr(); g2.setTransform(d * vt.s, 0, 0, d * vt.s, d * vt.x, d * vt.y); }
function veLai() { if (!xin) xin = requestAnimationFrame(() => { xin = 0; if (dang) veNgay(); }); }
function veNgay() {
  const d = dpr(), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; kep(); }
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, w, h); khung();
  if (anh.complete && anh.naturalWidth) g2.drawImage(anh, 0, 0, W, H); else { g2.fillStyle = '#5a2c1b'; g2.fillRect(0, 0, W, H); }
  g2.save(); g2.beginPath(); g2.rect(0, 0, W, H); g2.clip();
  for (const n of xep(dang)) veNet(g2, n);
  if (net) veNet(g2, net);
  g2.restore();
}
function mo(b) {
  dang = b; cuaToi = []; tay = false; noi(); G.openModal('veMod'); mod.style.display = 'grid'; vuaKhung(); nutBam(); veNgay();
}
function dong() { if (!dang) return; ketNet(); const b = dang; dang = null; hang.add(b); ngon.clear(); keo = null; G.closeModal('veMod'); }

const ngon = new Map(); let keo = null, coBut = false;   // coBut : đang dùng bút cảm ứng thì bàn tay tì lên màn hình không vẽ
const diem = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left - vt.x) / vt.s), Math.round((e.clientY - r.top - vt.y) / vt.s)]; };
const trong = ([x, y]) => x >= 0 && y >= 0 && x < W && y < H;
const kep2 = ([x, y]) => [Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y))];
function themDiem(q) {
  q = kep2(q); const a = net.p.at(-1), buoc = Math.max(3, 1.2 / vt.s);
  if (Math.hypot(q[0] - a[0], q[1] - a[1]) < buoc) return;
  net.p.push(q);
  if (net.p.length >= MAX_DIEM) { const n = net; luuNet(dang, n.m, n.c, n.p); net = { m: n.m, c: n.c, p: [q] }; }
}
function ketNet() { if (!net) return; const n = net; net = null; if (dang) { luuNet(dang, n.m, n.c, n.p); veLai(); nutBam(); } }
function tayO(q) {
  const ban = Math.max(18, 14 / vt.s);
  for (const [k, n] of [...dang.net].reverse()) {
    if (!n.cua) continue;
    for (let i = 0; i < n.p.length; i++) {
      const a = n.p[i], b = n.p[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dy * t) < ban + CO[n.c] / 2) { cuaToi = cuaToi.filter(x => x !== k); xoaNet(dang, k); nutBam(); return; }
    }
  }
}
function moc() { const [a, b] = [...ngon.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); if (e.pointerType === 'pen') coBut = true;
  try { cv.setPointerCapture(e.pointerId); } catch { /* sự kiện giả khi thử */ }
  const r = cv.getBoundingClientRect(); ngon.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
  if (ngon.size === 2) { if (net && net.p.length > 25) ketNet(); net = null; keo = { ...moc() }; veLai(); return; }
  if (ngon.size > 2) return;
  if (e.button === 1 || e.button === 2 || (coBut && e.pointerType === 'touch')) { keo = { mot: true, x: e.clientX, y: e.clientY }; return; }
  const q = diem(e); if (tay) { tayO(q); return; }
  if (!trong(q)) { keo = { mot: true, x: e.clientX, y: e.clientY }; return; }   // kéo ngoài mặt bàn : di chuyển
  net = { m: mau, c: co, p: [q], id: e.pointerId }; veLai();
});
cv.addEventListener('pointermove', e => {
  if (!ngon.has(e.pointerId)) return; const r = cv.getBoundingClientRect(); ngon.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top });
  if (keo?.mot) { vt.x += e.clientX - keo.x; vt.y += e.clientY - keo.y; keo.x = e.clientX; keo.y = e.clientY; kep(); veLai(); return; }
  if (keo && ngon.size === 2) { const m = moc(); vt.x += m.x - keo.x; vt.y += m.y - keo.y; const k = m.d / keo.d; keo = m; phong(k, m.x, m.y); return; }
  if (tay && ngon.size === 1 && !keo) { tayO(diem(e)); return; }
  if (!net) return;
  const ds = e.getCoalescedEvents?.(); for (const x of ds?.length ? ds : [e]) themDiem(diem(x));
  veLai();
});
const nhac = e => { if (!ngon.delete(e.pointerId)) return; if (net) ketNet(); if (!ngon.size) keo = null; };   // hết hai ngón mới vẽ tiếp : nhấc một ngón không thành nét
cv.addEventListener('pointerup', nhac); cv.addEventListener('pointercancel', nhac); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); phong(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
$('veMau').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mau = +b.dataset.m; tay = false; nutBam(); } };
$('veCo').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { co = +b.dataset.c; tay = false; nutBam(); } };
$('veTay').onclick = () => { tay = !tay; nutBam(); };
const undo = () => { const k = cuaToi.pop(); if (k) xoaNet(dang, k); nutBam(); };
$('veUndo').onclick = undo; $('veXong').onclick = dong;
$('veTo').onclick = () => phong(1.4); $('veNho').onclick = () => phong(1 / 1.4);
const ngang = k => { vt.x += k * cv.clientWidth * 0.6; kep(); veLai(); }; $('veTrai').onclick = () => ngang(1); $('vePhai').onclick = () => ngang(-1);
new ResizeObserver(() => { if (dang) { vuaKhung(); veNgay(); } }).observe($('veKhung'));
addEventListener('keydown', e => {
  if (!dang) return; e.stopImmediatePropagation();
  if (e.key === 'Escape') { e.preventDefault(); dong(); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
}, true);

// ---------- trong bản đồ : phím E / nút khi đứng gần, bấm giữ vào mặt bàn, không đi xuyên bàn ----------
const mat = b => new THREE.Vector3(b.x, SAN + CAO * M, -b.y), _p = new THREE.Vector3(), _d = new THREE.Vector3(), _ray = new THREE.Ray();
function chamBan(b, tia) {
  if (tia.direction.y > -1e-4) return null; const t = (SAN + CAO * M - tia.origin.y) / tia.direction.y; if (t < 0) return null;
  tia.at(t, _p); return Math.abs(_p.x - b.x) < SAU * M / 2 + 1 && Math.abs(_p.z + b.y) < DAI * M / 2 ? t : null;
}
for (const b of BAN) G.GIU.them({ cham: tia => chamBan(b, tia), muc: () => [{ nhan: '✏️ Viết, vẽ tay lên bàn', lam: () => mo(b) }] });
window.__ghe.THEM.push(P => {   // bàn đang nhìn, không thì bàn gần nhất
  if (Math.abs(P[2] - SAN - 40) > 60) return null;
  G.camera.getWorldPosition(_ray.origin); G.camera.getWorldDirection(_ray.direction);
  let best = null, bd = 1.9 * M;
  for (const b of BAN) {
    const dx = Math.max(0, Math.abs(P[0] - b.x) - SAU * M / 2), dy = Math.max(0, Math.abs(P[1] - b.y) - DAI * M / 2), d = Math.hypot(dx, dy);
    const t = d < 2.6 * M ? chamBan(b, _ray) : null; if (t !== null) return { d: 0, nhan: '✏️ Viết, vẽ lên bàn (E)', lam: () => mo(b) };
    if (d < bd) { bd = d; best = b; }
  }
  return best && { d: bd, nhan: '✏️ Viết, vẽ lên bàn (E)', lam: () => mo(best) };
});
const RAY = 13;
addEventListener('frame', () => {
  const P = G.P.pos, d = Math.hypot(P[0] - 155, P[1] - 1325);
  groupe.visible = d < 1600;
  if (!nghe && d < 900) noi();
  if (hang.size && groupe.visible) { const b = hang.values().next().value; if (b !== dang) { hang.delete(b); lam3D(b); } }   // mỗi khung hình vẽ lại nhiều nhất một bàn
  if (d > 260 || P[2] - 36 < SAN - 20 || P[2] - 36 > SAN + CAO * M) return;
  for (const [x0, y0, x1, y1] of KHOI) {
    const a = P[0] - (x0 - RAY), b = x1 + RAY - P[0], c = P[1] - (y0 - RAY), e = y1 + RAY - P[1];
    if (a <= 0 || b <= 0 || c <= 0 || e <= 0) continue;
    const duoi = y0 < 1240, m = Math.min(b, duoi ? e : c);   // chỉ đẩy ra lối đi hoặc về phía bảng (các phía kia là tường)
    if (m === b) P[0] += b; else if (duoi) P[1] += e; else P[1] -= c;
  }
  const [x0, y0, x1, y1] = KHOI_GV, a = P[0] - (x0 - RAY), c = P[1] - (y0 - RAY);   // bàn giáo viên : đẩy về phía học sinh hoặc dọc theo bảng
  if (a > 0 && c > 0 && P[0] < x1 + RAY && P[1] < y1 + RAY) { if (a < c) P[0] -= a; else P[1] -= c; }
});
window.__ban = { BAN, mo, dong, groupe, get R() { return R; }, get cho() { return cho; }, lam3D, get vt() { return vt; } };
