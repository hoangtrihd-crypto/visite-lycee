// v20 (anh LE) : ghế đá công viên có chữ, 3 bộ màu, dọc bờ hồ trước trường.
// Ai cũng viết lại được chữ trên lưng ghế ; viết xong thì chữ được giữ 1 ngày rồi người khác mới đổi được
// (người vừa viết được sửa lỗi chính tả trong 10 phút đầu). Ban đầu : « Cựu học sinh Nguyễn Trãi thân tặng trường ».
// Firebase : ghe/{id} = { chu, uid, ten, t0 (lúc viết, giờ máy chủ), t (lần sửa cuối) } — luật : outils/firebase/rules_v20.json
// v24 (anh LE) : cùng cách đó cho bảng và mặt bàn có sẵn trong bản đồ (MAT) : bấm giữ vào ghế, bảng, bàn (giu.js), hoặc phím E khi đứng gần.
// Luật Firebase chỉ nhận khóa ghe0 … ghe99 : bảng = ghe11…, bàn = ghe21….
// Hammer → Three : (x, y, z) → (x, z, -y), 1 m = 39,37 u.
import * as THREE from 'three';
import { taoGhe, CHU_DAU } from './ghe_da_mo_hinh.js';
import { LOP } from './xep_lop.js';

const M = 39.37, NGAY = 24 * 3600 * 1000, SUA = 10 * 60 * 1000, MAX = 80;
const G = await new Promise(r => { const f = () => window.__game?.P ? r(window.__game) : setTimeout(f, 200); f(); });
const $ = id => document.getElementById(id);

// vị trí (đơn vị Hammer, mặt đất z = 32) ; a = hướng mặt ghế (rad, từ +X về +Y) : ghế nhìn ra hồ (+X)
const GHE = [
  { id: 'ghe1', bo: 0, x: 2790, y: 640, a: 0 },                        // mũi bán đảo, đối diện cổng trường
  { id: 'ghe2', bo: 1, x: 2095, y: -300, a: 2.4 * Math.PI / 180 },      // đường dạo, vịnh phía nam
  { id: 'ghe3', bo: 2, x: 2130, y: 1330, a: -6.9 * Math.PI / 180 },     // đường dạo phía bắc
];
const Z0 = 32;
// mặt viết được (tọa độ Three, đơn vị Hammer) : c = tâm, r = hướng phải của chữ, u = hướng lên của chữ, w × h = cỡ, sang = độ sáng của chỗ đó (bản đồ có ánh sáng tính sẵn), bien = vùng bấm rộng hơn chữ bao nhiêu
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], TRU_Z = [0, 0, -1], TRU_X = [-1, 0, 0];
const MAT = [
  { id: 'ghe11', sang: 0.3, loai: 'bang', ten: 'bảng', icone: '📝', nen: '#1f5570', muc_: '#f4f7f2', c: [312, 420, -1304.5], r: Z, u: Y, w: 111, h: 54 },      // bảng xanh, phòng học trên gác
  { id: 'ghe12', sang: 0.8, loai: 'bang', ten: 'bảng tin', icone: '📝', nen: '#1b2127', muc_: '#f4f7f2', c: [239, 144, -830], r: TRU_X, u: Y, w: 128, h: 46 },  // bảng đen (phần trên của bảng tin)
  { id: 'ghe21', sang: 0.6, loai: 'ban', ten: 'bàn học', icone: '✏️', c: [-2484, 206, -1583], r: X, u: TRU_Z, w: 46, h: 17 },
  { id: 'ghe22', sang: 0.7, loai: 'ban', ten: 'bàn đá', icone: '✏️', c: [-2328.5, 54, -1392], r: Z, u: X, w: 44, h: 9, bien: 20 },
  { id: 'ghe23', sang: 0.7, loai: 'ban', ten: 'bàn tròn', icone: '✏️', c: [-2434, 60, -1405.5], r: X, u: TRU_Z, w: 22, h: 8, bien: 20 },
  { id: 'ghe24', sang: 0.85, loai: 'ban', ten: 'bàn nhựa', icone: '✏️', c: [28, 53, -1984], r: X, u: TRU_Z, w: 32, h: 32 },
  { id: 'ghe25', sang: 0.85, loai: 'ban', ten: 'bàn nhựa', icone: '✏️', c: [1155.1, 60, -4441.5], r: X, u: TRU_Z, w: 27, h: 27 },
  // bảng của các phòng học mới xếp (ban_hoc.js dựng bảng ; ở đây chỉ là chữ)
  ...LOP.map(({ bang: b }) => ({ id: b.id, sang: 0.42, loai: 'bang', ten: 'bảng', icone: '📝', nen: '#1d4f5c', muc_: '#f4f7f2', c: [b.x - 1.2, b.z, -b.y], r: Z, u: Y, w: b.w - 4, h: b.h - 4 })),
];

// bóng mờ dưới ghế (bản đồ không có bóng thời gian thực)
function texBong() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 32, 4, 64, 32, 62); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.setTransform(1, 0, 0, 0.5, 0, 16); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const matBong = new THREE.MeshBasicMaterial({ map: texBong(), transparent: true, depthWrite: false });

const groupe = new THREE.Group(); groupe.name = 'ghe_da_chu';
for (const g of GHE) {
  const o = taoGhe(g.bo, CHU_DAU);
  o.scale.setScalar(M); o.position.set(g.x, Z0, -g.y); o.rotation.y = Math.PI / 2 + g.a;
  o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = false; } });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.9), matBong); b.rotation.x = -Math.PI / 2; b.position.set(0, 0.004, -0.04); o.add(b);
  groupe.add(o);
  g.o = o; g.d = null;
  g.f = [Math.cos(g.a), Math.sin(g.a)]; g.s = [-Math.sin(g.a), Math.cos(g.a)];
}
G.world.parent.add(groupe);

// chữ trên bảng, bàn : một tấm mỏng sát mặt, chỉ hiện khi đã có người viết
const PHONG = '"Be Vietnam Pro","Segoe UI",sans-serif';
function veMat(m) {
  const chu = m.d?.chu; m.o.visible = !!chu; if (!chu) return; taoTranh(m);
  const cv = m.o.material.map.image, g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.clearRect(0, 0, W, H);
  if (m.nen) { g.fillStyle = m.nen; g.fillRect(0, 0, W, H); }
  // cỡ chữ lớn nhất mà cả câu vẫn vừa khung
  let co = H * 0.42, dong;
  for (; co > 14; co *= 0.92) {
    g.font = `600 ${co}px ${PHONG}`; dong = ['']; let rong = 0;
    for (const t of chu.split(' ')) { const a = dong.at(-1) ? dong.at(-1) + ' ' + t : t; if (dong.at(-1) && g.measureText(a).width > W * 0.92) dong.push(t); else dong[dong.length - 1] = a; }
    for (const d of dong) rong = Math.max(rong, g.measureText(d).width);
    if (rong <= W * 0.92 && dong.length * co * 1.2 <= H * (m.nen ? 0.8 : 0.92)) break;
  }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = m.muc_ || '#f3efe2';
  dong.forEach((d, i) => g.fillText(d, W / 2, H * (m.nen ? 0.45 : 0.5) + (i - (dong.length - 1) / 2) * co * 1.2, W * 0.96));
  if (m.nen && m.d.ten) { g.font = `400 ${H * 0.065}px ${PHONG}`; g.textAlign = 'right'; g.globalAlpha = 0.75; g.fillText('— ' + m.d.ten, W * 0.97, H * 0.93, W * 0.8); g.globalAlpha = 1; }
  m.o.material.map.needsUpdate = true;
}
function taoTranh(m) {   // chỉ tạo khi mặt đã có chữ : có nhiều bảng
  if (m.o.material.map) return;
  const cv = document.createElement('canvas'), k = 1024 / Math.max(m.w, m.h); cv.width = Math.round(m.w * k); cv.height = Math.round(m.h * k);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
  m.o.material.map = tx; m.o.material.needsUpdate = true;
}
for (const m of MAT) {
  m.o = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(m.sang), transparent: !m.nen, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const R3 = new THREE.Vector3(...m.r), U3 = new THREE.Vector3(...m.u); m.n = new THREE.Vector3().crossVectors(R3, U3);
  m.o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(R3, U3, m.n));
  m.C = new THREE.Vector3(...m.c); m.o.position.copy(m.C).addScaledVector(m.n, 0.4); m.o.visible = false;
  m.R3 = R3; m.U3 = U3; m.d = null;
  groupe.add(m.o);
}

// ---------- réseau ----------
let R = null;
const ve = g => (g.loai ? veMat(g) : g.o.userData.ghe.ve(g.d?.chu || CHU_DAU));
const TAT_CA = [...GHE, ...MAT], tenVat = g => g.ten || 'ghế đá';
(function attendre() {
  const r = G.MU?.R;
  if (!r) return setTimeout(attendre, 500);
  R = r;
  const maj = (k, v) => { const g = TAT_CA.find(x => x.id === k); if (!g) return; g.d = v; ve(g); if (ouvert === g) remplir(g); };
  R.ecouter('ghe', { ajout: maj, change: maj, retrait: k => maj(k, null), erreur: e => console.warn('ghế đá :', e?.message || e) });
})();
const maintenant = () => R?.heure?.() ?? Date.now();
const moi = () => G.MU?.uid;
function etat(g) {
  const d = g.d, n = maintenant();
  if (!d) return { libre: true };
  const t0 = d.t0 || d.t || 0;
  if (d.uid === moi() && n < t0 + SUA) return { libre: true, sua: true, reste: t0 + SUA - n };
  if (n >= t0 + NGAY) return { libre: true };
  return { libre: false, reste: t0 + NGAY - n };
}
const duree = ms => { const h = Math.floor(ms / 3600000), m = Math.ceil((ms % 3600000) / 60000); return h ? `${h} giờ ${m} phút` : `${m} phút`; };

// ---------- interface ----------
const css = document.createElement('style');
css.textContent = `
#gheNut{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:4;display:none;background:#2f6f57;color:#fff;border:0;border-radius:22px;padding:10px 18px;font:600 16px system-ui,"Segoe UI",sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}
#gheMod .card{max-width:520px;border-top-color:#2f6f57}
#gheXem{background:#7fab98;border-radius:6px;padding:14px;text-align:center;font:900 20px "Arial Black","Segoe UI",sans-serif;text-transform:uppercase;color:#7a1414;margin:8px 0}
#gheInfo{font-size:14px;opacity:.85;margin:6px 0 10px}
#gheChu{width:100%;box-sizing:border-box;font-size:17px;padding:8px;min-height:70px;resize:vertical}
#gheDem{font-size:13px;opacity:.7;text-align:right}
#gheLoi{color:#ffb3a7;font-size:14px;min-height:18px}`;
document.head.appendChild(css);
const nut = document.createElement('button'); nut.id = 'gheNut'; nut.type = 'button'; 
document.body.appendChild(nut);
const mod = document.createElement('div'); mod.className = 'mod'; mod.id = 'gheMod';
mod.innerHTML = `<div class="card">
  <h2 id="gheTen"></h2>
  <div id="gheXem"></div><div id="gheInfo"></div>
  <textarea id="gheChu" maxlength="${MAX}" placeholder="Viết gì đó (tối đa ${MAX} chữ cái)…"></textarea>
  <div id="gheDem"></div><div id="gheLoi"></div>
  <div class="row" style="margin-top:10px"><button type="button" id="gheLuu">Viết</button><button type="button" class="ghost" id="gheDong">Đóng</button></div>
  <div style="font-size:13px;opacity:.7;margin-top:10px">Chữ bạn viết sẽ được giữ 1 ngày, ai đi qua cũng đọc được. Sau 1 ngày người khác mới viết lại được. Trong 10 phút đầu bạn vẫn sửa được chữ của mình.</div>
</div>`;
document.body.appendChild(mod);
for (const e of mod.querySelectorAll('textarea')) e.addEventListener('keydown', ev => ev.stopPropagation());

const MAU_XEM = [['#7fab98', '#7a1414'], ['#4e8c69', '#fff6d0'], ['#c47f86', '#5c0a12']];
let ouvert = null, proche = null, minuteur = 0;
function remplir(g) {
  $('gheTen').textContent = g.loai ? `${g.icone} Viết lên ${g.ten}` : '🪑 Ghế đá ' + ['(trắng – xanh ngọc)', '(vàng – xanh lá)', '(vàng – hồng)'][g.bo];
  const x = $('gheXem'), mau = g.loai === 'bang' ? [g.nen, g.muc_] : g.loai ? ['#5a4a33', '#f3efe2'] : MAU_XEM[g.bo];
  x.textContent = g.d?.chu || (g.loai ? '…' : CHU_DAU); x.style.background = mau[0]; x.style.color = mau[1]; x.style.textTransform = g.loai ? 'none' : '';
  const e = etat(g), d = g.d;
  const qui = d ? `Viết bởi ${d.ten || 'một bạn'} lúc ${new Date(d.t0 || d.t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}.` : g.loai ? 'Chưa ai viết gì ở đây.' : 'Chữ ban đầu của ghế.';
  $('gheInfo').textContent = qui + (e.libre ? (e.sua ? ` Bạn còn ${duree(e.reste)} để sửa.` : d || !g.loai ? ' Bạn có thể viết lại.' : '') : ` Còn ${duree(e.reste)} nữa mới viết lại được.`);
  const ta = $('gheChu');
  ta.disabled = !e.libre || !R; $('gheLuu').disabled = !e.libre || !R;
  if (!R) $('gheLoi').textContent = 'Chưa kết nối mạng chơi chung, đợi một chút nhé.';
  $('gheDem').textContent = `${ta.value.length} / ${MAX}`;
}
function ouvrir(g) {
  ouvert = g; $('gheLoi').textContent = '';
  const e = etat(g); $('gheChu').value = e.sua ? (g.d?.chu || '') : '';
  remplir(g); G.openModal('gheMod');
  clearInterval(minuteur); minuteur = setInterval(() => ouvert && remplir(ouvert), 20000);
  if (e.libre) setTimeout(() => $('gheChu').focus(), 50);
}
function fermer() { ouvert = null; clearInterval(minuteur); G.closeModal('gheMod'); }
$('gheDong').onclick = fermer;
$('gheChu').addEventListener('input', () => { $('gheDem').textContent = `${$('gheChu').value.length} / ${MAX}`; });
$('gheChu').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); luu(); } else if (e.key === 'Escape') fermer(); });
$('gheLuu').onclick = () => luu();
async function luu() {
  const g = ouvert; if (!g || !R) return;
  const chu = $('gheChu').value.normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, MAX);
  if (!chu) { $('gheLoi').textContent = 'Bạn chưa viết gì.'; return; }
  const e = etat(g); if (!e.libre) { remplir(g); return; }
  const h = window.hoSo?.lire?.() || {};
  const ten = (h.ten || G.MU?.nom || 'Một bạn').slice(0, 40);
  const ts = R.mode === 'firebase' ? { '.sv': 'timestamp' } : maintenant();
  const v = { chu, uid: moi(), ten, lop: String(h.lop || '').slice(0, 12), khoa: String(h.khoa || '').slice(0, 16), t: ts, t0: e.sua ? g.d.t0 : ts };
  $('gheLuu').disabled = true; $('gheLoi').textContent = '';
  try {
    await R.set('ghe/' + g.id, v);
    fermer(); G.indice(`Chữ của bạn đã lên ${tenVat(g)}, giữ trong 1 ngày.`, 3000);
  } catch (err) {
    console.warn('ghế đá :', err);
    $('gheLoi').textContent = /permission|PERMISSION/i.test(String(err?.message || err)) ? 'Máy chủ chưa cho viết (luật Firebase chưa cập nhật, hoặc chỗ này vừa có người viết).' : 'Không lưu được, thử lại nhé.';
    $('gheLuu').disabled = false;
  }
}
const THEM = [];   // v26 : ban_hoc.js thêm bàn học : P.pos → { d, nhan, lam } | null
const moProche = () => proche && (proche.lam ? proche.lam() : ouvrir(proche));
nut.onclick = moProche;
addEventListener('keydown', e => {
  if (e.code !== 'KeyE' || e.repeat || G.modal || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (proche && G.playing && !G.DC?.actif && !G.CT?.actif) { e.preventDefault(); moProche(); }
});

// ---------- mỗi khung hình : ghế gần nhất, không đi xuyên ghế ----------
const LX = 0.80 * M, FZ0 = -0.33 * M, FZ1 = 0.21 * M, RAY = 16, PRES = 2.2 * M;
addEventListener('frame', () => {
  const P = G.P.pos; let best = null, bd = PRES;
  for (const m of MAT) {
    const d = Math.hypot(P[0] - m.c[0], P[1] + m.c[2]); if (d < bd && Math.abs(P[2] - m.c[1]) < 70 && (m.loai === 'ban' || (P[0] - m.c[0]) * m.n.x + (-P[1] - m.c[2]) * m.n.z > 0)) { bd = d; best = m; }
  }
  for (const g of GHE) {
    const dx = P[0] - g.x, dy = P[1] - g.y, d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = g; }
    if (d > 3 * M) continue;
    const pieds = P[2] - 36;                     // hull debout : centre 36 u au-dessus des pieds
    if (pieds > Z0 + 0.9 * M) continue;          // nhảy qua cao hơn lưng ghế
    const lx = dx * g.s[0] + dy * g.s[1], fz = dx * g.f[0] + dy * g.f[1];
    const px = LX + RAY - Math.abs(lx), pa = fz - (FZ0 - RAY), pb = FZ1 + RAY - fz;
    if (px > 0 && pa > 0 && pb > 0) {
      const m = Math.min(px, pa, pb);
      if (m === px) { const k = Math.sign(lx || 1) * px; P[0] += g.s[0] * k; P[1] += g.s[1] * k; }
      else if (m === pa) { P[0] -= g.f[0] * pa; P[1] -= g.f[1] * pa; }
      else { P[0] += g.f[0] * pb; P[1] += g.f[1] * pb; }
    }
  }
  for (const f of THEM) { const t = f(P); if (t && t.d < bd) { bd = t.d; best = t; } }
  const actif = G.playing && !G.DC?.actif && !G.CT?.actif && !G.BAI?.actif && !G.modal;
  const truoc = proche; proche = actif ? best : null;
  if (proche && proche !== truoc) nut.textContent = proche.nhan || `✍️ Viết lên ${tenVat(proche)} (E)`;
  nut.style.display = proche ? 'block' : 'none';
});

// ---------- v24 : bấm giữ vào ghế, bảng, bàn ----------
const _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), _p = new THREE.Vector3();
const hopGhe = new THREE.Box3(new THREE.Vector3(-0.8, 0, -0.33), new THREE.Vector3(0.8, 0.95, 0.33));   // mét, hệ của ghế
for (const g of GHE) G.GIU.them({
  cham(tia) {
    g.o.updateWorldMatrix(true, false); _ray.copy(tia).applyMatrix4(_inv.copy(g.o.matrixWorld).invert());
    return _ray.intersectBox(hopGhe, _p) ? _p.applyMatrix4(g.o.matrixWorld).distanceTo(tia.origin) : null;
  },
  muc: () => [{ nhan: '✍️ Viết lên ghế đá', lam: () => ouvrir(g) }],
});
for (const m of MAT) G.GIU.them({
  cham(tia) {
    const k = tia.direction.dot(m.n); if (k > -1e-4) return null;   // nhìn từ phía sau : không viết được
    const t = _p.copy(m.C).sub(tia.origin).dot(m.n) / k; if (t < 0) return null;
    tia.at(t, _p).sub(m.C); const bien = m.bien || (m.loai === 'ban' ? 5 : 2);   // bàn có ấm chén ở giữa : chữ nằm ở mép, nhưng bấm chỗ nào trên bàn cũng được
    return Math.abs(_p.dot(m.R3)) < m.w / 2 + bien && Math.abs(_p.dot(m.U3)) < m.h / 2 + bien ? t : null;
  },
  muc: () => [{ nhan: `${m.icone} Viết lên ${m.ten}`, lam: () => ouvrir(m) }],
});

window.__ghe = { THEM, ve, MAT, TAT_CA, GHE, ouvrir, etat, get R() { return R; } };
