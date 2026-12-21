// v20 (anh LE) : ghế đá công viên có chữ, 3 bộ màu, dọc bờ hồ trước trường.
// Ai cũng viết lại được chữ trên lưng ghế ; viết xong thì chữ được giữ 1 ngày rồi người khác mới đổi được
// (người vừa viết được sửa lỗi chính tả trong 10 phút đầu). Ban đầu : « Cựu học sinh Nguyễn Trãi thân tặng trường ».
// Firebase : ghe/{id} = { chu, uid, ten, t0 (lúc viết, giờ máy chủ), t (lần sửa cuối) } — luật : outils/firebase/rules_v20.json
// Hammer → Three : (x, y, z) → (x, z, -y), 1 m = 39,37 u.
import * as THREE from 'three';
import { taoGhe, CHU_DAU } from './ghe_da_mo_hinh.js';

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

// ---------- réseau ----------
let R = null;
const ve = g => g.o.userData.ghe.ve(g.d?.chu || CHU_DAU);
(function attendre() {
  const r = G.MU?.R;
  if (!r) return setTimeout(attendre, 500);
  R = r;
  const maj = (k, v) => { const g = GHE.find(x => x.id === k); if (!g) return; g.d = v; ve(g); if (ouvert === g) remplir(g); };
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
const nut = document.createElement('button'); nut.id = 'gheNut'; nut.type = 'button'; nut.textContent = '✍️ Viết lên ghế đá (E)';
document.body.appendChild(nut);
const mod = document.createElement('div'); mod.className = 'mod'; mod.id = 'gheMod';
mod.innerHTML = `<div class="card">
  <h2>🪑 Ghế đá <span id="gheTen"></span></h2>
  <div id="gheXem"></div><div id="gheInfo"></div>
  <textarea id="gheChu" maxlength="${MAX}" placeholder="Viết gì đó lên ghế (tối đa ${MAX} chữ cái)…"></textarea>
  <div id="gheDem"></div><div id="gheLoi"></div>
  <div class="row" style="margin-top:10px"><button type="button" id="gheLuu">Viết lên ghế</button><button type="button" class="ghost" id="gheDong">Đóng</button></div>
  <div style="font-size:13px;opacity:.7;margin-top:10px">Chữ bạn viết sẽ được giữ 1 ngày, ai đi qua cũng đọc được. Sau 1 ngày người khác mới viết lại được. Trong 10 phút đầu bạn vẫn sửa được chữ của mình.</div>
</div>`;
document.body.appendChild(mod);
for (const e of mod.querySelectorAll('textarea')) e.addEventListener('keydown', ev => ev.stopPropagation());

const MAU_XEM = [['#7fab98', '#7a1414'], ['#4e8c69', '#fff6d0'], ['#c47f86', '#5c0a12']];
let ouvert = null, proche = null, minuteur = 0;
function remplir(g) {
  $('gheTen').textContent = ['(trắng – xanh ngọc)', '(vàng – xanh lá)', '(vàng – hồng)'][g.bo];
  const x = $('gheXem'); x.textContent = g.d?.chu || CHU_DAU; x.style.background = MAU_XEM[g.bo][0]; x.style.color = MAU_XEM[g.bo][1];
  const e = etat(g), d = g.d;
  const qui = d ? `Viết bởi ${d.ten || 'một bạn'} lúc ${new Date(d.t0 || d.t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}.` : 'Chữ ban đầu của ghế.';
  $('gheInfo').textContent = qui + (e.libre ? (e.sua ? ` Bạn còn ${duree(e.reste)} để sửa.` : ' Bạn có thể viết lại.') : ` Còn ${duree(e.reste)} nữa mới viết lại được.`);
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
    fermer(); G.indice('Chữ của bạn đã lên ghế, giữ trong 1 ngày.', 3000);
  } catch (err) {
    console.warn('ghế đá :', err);
    $('gheLoi').textContent = /permission|PERMISSION/i.test(String(err?.message || err)) ? 'Máy chủ chưa cho viết (luật Firebase chưa cập nhật, hoặc ghế vừa có người viết).' : 'Không lưu được, thử lại nhé.';
    $('gheLuu').disabled = false;
  }
}
nut.onclick = () => proche && ouvrir(proche);
addEventListener('keydown', e => {
  if (e.code !== 'KeyE' || e.repeat || G.modal || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (proche && G.playing && !G.DC?.actif && !G.CT?.actif) { e.preventDefault(); ouvrir(proche); }
});

// ---------- mỗi khung hình : ghế gần nhất, không đi xuyên ghế ----------
const LX = 0.80 * M, FZ0 = -0.33 * M, FZ1 = 0.21 * M, RAY = 16, PRES = 2.2 * M;
addEventListener('frame', () => {
  const P = G.P.pos; let best = null, bd = PRES;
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
  const actif = G.playing && !G.DC?.actif && !G.CT?.actif && !G.BAI?.actif && !G.modal;
  proche = actif ? best : null;
  nut.style.display = proche ? 'block' : 'none';
});

window.__ghe = { GHE, ouvrir, etat, get R() { return R; } };
