// v30 (anh LE) : chụp ảnh kỉ niệm chung, ghép dần.
// Mỗi người chọn một bức ảnh đang chụp, tự đứng vào chỗ mình thích rồi bấm chụp. Chỗ đứng, dáng và quần áo được lưu lại ;
// người đến sau thấy những người trước vẫn đứng đó, nên bức ảnh đông dần lên.
// Firebase : anhchung/{id}/tt = { ten, uid, tren, to, duoi, toi, khung, t }, anhchung/{id}/nguoi/{uid} = { x, y, z, yaw, tt, cfg, ten, lop, khoa, t }
// (luật : outils/firebase/rules_v30.json). Máy chủ chưa cho thì lưu tạm trong trình duyệt.
import * as THREE from 'three';
import { tay, ngoi, xuong } from './tu_the.js';

const DANG = {   // tên nút → hàm đặt tư thế
  dung: ['Đứng thẳng', null],
  chao: ['Giơ tay chào', (o, os) => tay(o, os, 'R', [.15, .35, 1], [.1, 1, .12])],
  hai: ['Giơ hai tay', (o, os) => { for (const c of ['L', 'R']) tay(o, os, c, [.05, .9, .55], [0, 1, .15]); }],
  hong: ['Chống hông', (o, os) => { for (const c of ['L', 'R']) tay(o, os, c, [-.15, -.75, .75], [.35, -.35, -.85]); }],
  chap: ['Chắp tay trước', (o, os) => { for (const c of ['L', 'R']) tay(o, os, c, [.2, -1, .06], [.62, -.45, -.62]); }],
  vai: ['Khoác vai bạn', (o, os) => { for (const c of ['L', 'R']) tay(o, os, c, [-.05, .05, 1], [.1, .02, 1]); }],
  ngoi: ['Ngồi ghế', (o, os, nu) => { ngoi(o, os, { nu }); for (const c of ['L', 'R']) tay(o, os, c, [.35, -1, .1], [.9, -.42, -.12]); }],
};
const GOC = { catruong: { tt: { ten: 'Ảnh cả trường', tren: 'TRƯỜNG THPT CHUYÊN NGUYỄN TRÃI HẢI DƯƠNG', to: 'ẢNH KỈ NIỆM', duoi: 'Mãi mãi tuổi học trò', toi: 0, khung: 'rong', t: 1 }, nguoi: {} } };
const KHUNG = { gan: { x: -640, z: 86, rong: 400, pitch: -4 }, rong: { x: -860, z: 92, rong: 580, pitch: -2.5 } };
const RANH = { x0: -560, x1: -96, y0: 404, y1: 1112 };

export function initAnhChung(ctx) {
  const { S, P, EXT, AV, H2T, scene, camera, MOBILE, FX } = ctx, $ = id => document.getElementById(id), MAX = MOBILE ? 30 : 60;
  let kho = structuredClone(GOC), mayChu = null, dungNghe = null, id = null, dang = 'dung', may = null, tuongs = new Map(), dem = 0, dangChup = false, ghe = null, truoc = null, chot = false, os = null, osCua = null, keo = null;
  const doc = () => { try { return JSON.parse(localStorage.getItem('lycee-anhchung') || '{}'); } catch { return {}; } }, ghi = o => { try { localStorage.setItem('lycee-anhchung', JSON.stringify(o)); } catch {} };
  const R = () => ctx.MU()?.R, uid = () => ctx.MU()?.uid || 'toi';
  const tron = (a, b) => { const r = structuredClone(a); for (const [k, v] of Object.entries(b || {})) if (v) r[k] = { tt: v.tt || r[k]?.tt, nguoi: { ...(r[k]?.nguoi || {}), ...(v.nguoi || {}) } }; for (const k of Object.keys(r)) if (!r[k].tt?.ten) delete r[k]; return r; };
  function nghe() {
    if (dungNghe) return; kho = tron(GOC, doc()); const r = R(); if (!r) { mayChu = false; dungNghe = () => {}; capNhat(); return; }
    dungNghe = r.ecouter('anhchung', { valeur: v => { mayChu = true; kho = tron(tron(GOC, doc()), v); capNhat(); }, erreur: () => { mayChu = false; capNhat(); } }); capNhat();
  }
  function thoiNghe() { dungNghe?.(); dungNghe = null; }
  async function luu(duong, v) {   // máy chủ trước, không được thì trong máy
    const r = R(); if (r) try { await r[v === null ? 'remove' : 'set'](`anhchung/${duong}`, v ?? undefined); return true; } catch (e) { console.warn('ảnh chung :', e?.message || e); }
    const o = doc(), [a, b, c] = duong.split('/'); o[a] ||= {}; if (c) { o[a][b] ||= {}; if (v === null) delete o[a][b][c]; else o[a][b][c] = v; } else o[a][b] = v; ghi(o); kho = tron(tron(GOC, mayChu ? kho : {}), o); if (v === null && c && kho[a]) delete kho[a].nguoi[c]; capNhat(); return false;
  }

  // ---------- những người đã chụp ----------
  function datDang(o, os_, d, nu) { const f = DANG[d]?.[1]; if (!f) return; o.updateMatrixWorld(true); f(o, os_, nu); if (d === 'ngoi') { o.updateMatrixWorld(true); const a = os_.L_Thigh.getWorldPosition(new THREE.Vector3()).y, chan = o.position.y; o.position.y -= a - (chan + 0.36 * 39.37); o.updateMatrixWorld(true); } }
  const matGhe = new THREE.MeshLambertMaterial({ color: 0xc8202a }), geoGhe = new THREE.CylinderGeometry(5, 6.4, 11.5, 12).translate(0, 5.75, 0);
  const taoGhe = p => { const g = new THREE.Mesh(geoGhe, matGhe); g.position.copy(p); g.userData.perso = true; scene.add(g); return g; };
  function boTuong(k) { const t = tuongs.get(k); if (!t) return; scene.remove(t.p.objet); t.p.libere(); if (t.ghe) scene.remove(t.ghe); tuongs.delete(k); }
  const so = x => typeof x === 'number' && isFinite(x);
  function capTuong() {
    if (!id || !kho[id]) return; const N = Object.entries(kho[id].nguoi).filter(([, d]) => so(d.x) && so(d.y) && so(d.z)).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)).slice(0, MAX), co = new Set();
    for (const [u, d] of N) { if (u === uid() && !chot) continue; const j = JSON.stringify([d.x, d.y, d.z, d.yaw, d.tt, d.cfg]); co.add(u); if (tuongs.get(u)?.j === j) continue; boTuong(u);
      try { const cfg = ctx.MU()?.nettoyerCfg?.(d.cfg) || d.cfg || {}, p = ctx.construire(AV.lib, { corps: 'garcon', tete: 'garcon', haut: 'garcon', bas: 'garcon', chaussures: 'garcon', taille: 1.65, ...cfg }, { unite: ctx.UNITE }), o = p.objet, san = H2T(d.x, d.y, d.z); o.userData.perso = true; o.position.copy(san); o.rotation.y = (d.yaw || 0) * Math.PI / 180; scene.add(o); p.maj(0.001 + ((d.t || 0) % 3000) / 1000, 0); datDang(o, xuong(o), d.tt, cfg.corps === 'fille'); tuongs.set(u, { p, j, d, ghe: d.tt === 'ngoi' ? taoGhe(san) : null }); } catch (e) { console.warn('ảnh chung :', e); } }
    for (const u of [...tuongs.keys()]) if (!co.has(u)) boTuong(u);
  }
  const nguoiKhac = () => Object.keys(kho[id]?.nguoi || {}).filter(u => u !== uid()).length;
  function capNhat() { capTuong(); veDs(); if (id && !dangChup) loi(); }
  function loi() { const n = nguoiKhac(), cu = !!kho[id]?.nguoi?.[uid()]; $('skNoi').textContent = chot ? $('skNoi').textContent : `« ${kho[id].tt.ten} » · ${n ? `${n} người đã đứng sẵn trong ảnh` : 'chưa có ai, bạn là người đầu tiên'}. ${MOBILE ? 'Kéo cần để đi, vuốt để xoay người' : 'WASD hoặc phím mũi tên để đi, kéo chuột để xoay người'}, rồi bấm Chụp.${cu ? ' Bạn đã có trong ảnh: chụp lại sẽ đổi chỗ cũ của bạn.' : ''}${mayChu === false ? ' (Đang lưu trong máy này, chưa chung với các bạn.)' : ''}`; }

  // ---------- vào chụp ----------
  async function vao(o) {
    nghe(); id = kho[o.id] ? o.id : 'catruong'; const tt = kho[id].tt, K = KHUNG[tt.khung] || KHUNG.rong; dang = 'dung'; chot = false; truoc = null; ctx.phongVe({ kieu: 'le', tren: tt.tren || '', to: tt.to || '', duoi: tt.duoi || '' }); ctx.datToi(tt.toi);
    may = { p: [K.x, 750, K.z], yaw: 0, pitch: K.pitch, K }; const i = nguoiKhac(), cu = kho[id].nguoi[uid()];
    const cho = cu && so(cu.x) ? [cu.x, cu.y, cu.z] : [-392, 750 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 26, 22]; P.pos = [cho[0], cho[1], cho[2] + EXT[2] + 1]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = 180; P.pitch = 0;
    capTuong(); veNut(); loi();
  }
  function ra() { if (!id) return; id = null; may = null; dem++; dangChup = false; for (const k of [...tuongs.keys()]) boTuong(k); if (ghe) { scene.remove(ghe); ghe = null; } $('acDem').style.display = 'none'; thoiNghe(); camera.fov = FX.fov; camera.updateProjectionMatrix(); }
  function veNut() {
    const N = $('skNut'); N.textContent = ''; const nut = (t, f, bat) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); if (bat) b.style.background = '#b9791c'; N.append(b); return b; };
    if (chot) { nut('↻ Chụp lại', () => { chot = false; boTuong(uid()); veNut(); loi(); }); nut('🗑 Rút khỏi ảnh', async () => { await luu(`${id}/nguoi/${uid()}`, null); chot = false; boTuong(uid()); veNut(); loi(); }); nut('🖼 Chọn ảnh khác', () => { S.tat(); moBang(); }); return; }
    nut('📸 Chụp', chup).style.cssText = 'background:#1f9d4d;font-weight:800'; for (const [k, [t]] of Object.entries(DANG)) nut(t, () => { dang = k; veNut(); }, k === dang);
  }
  const CHO_ = s => new Promise(r => setTimeout(r, s * 1000));
  async function chup() {
    if (dangChup || !id) return; const me = [P.pos[0], P.pos[1]]; for (const [u, t] of tuongs) if (u !== uid() && Math.hypot(t.d.x - me[0], t.d.y - me[1]) < 13) { ctx.indice(`Bạn đang đứng trùng chỗ với ${t.d.ten || 'một bạn'}, nhích sang bên một chút nhé.`, 2600); return; }
    if (!P.ground) return ctx.indice('Đợi chạm đất đã nhé.', 1200); dangChup = true; const l = ++dem, D = $('acDem'); D.style.display = 'grid';
    for (const n of [3, 2, 1]) { D.textContent = n; S.AM.tich(n === 1); await CHO_(0.9); if (l !== dem) return; }
    D.textContent = ''; D.classList.add('nhay'); S.AM.tachMay(); const tt = kho[id].tt, ho = window.hoSo?.lire?.() || {}, r = R(), ten = (ho.ten || ctx.MU()?.nom || 'Một bạn').slice(0, 40), so_ = nguoiKhac() + 1;
    const v = { x: Math.round(P.pos[0] * 10) / 10, y: Math.round(P.pos[1] * 10) / 10, z: Math.round((P.pos[2] - EXT[2]) * 10) / 10, yaw: Math.round(((P.yaw % 360) + 360) % 360), tt: dang, cfg: ctx.MU()?.cfgPublic?.() || {}, ten, lop: String(ho.lop || '').slice(0, 12), khoa: String(ho.khoa || '').slice(0, 16), t: r?.heure() || Date.now() };
    ctx.CS?.evenement?.({ type: 'anhchung', titre: `${tt.ten}: đã có ${so_} người 📸`, sous: `${ten} vừa đứng vào ảnh`, texte: `Mình vừa chụp vào « ${tt.ten} » (${so_} người). Bạn vào đứng cùng nhé!` });
    await CHO_(0.35); D.classList.remove('nhay'); D.style.display = 'none'; const chung = await luu(`${id}/nguoi/${uid()}`, v); if (l !== dem) return;
    dangChup = false; chot = true; capTuong(); veNut(); $('skNoi').textContent = `Xong! « ${tt.ten} » đã có ${so_} người. ${chung ? 'Chỗ đứng của bạn đã được lưu, bạn đến sau sẽ thấy bạn trong ảnh.' : 'Chỗ đứng của bạn mới lưu trong máy này (máy chủ chưa cho lưu ảnh chung).'} Tải hoặc gửi ảnh ở nút 📤.`; S.khan.vo(2);
  }

  // ---------- mỗi khung hình ----------
  function image() {
    if (!id || !may) return; const K = may.K, d = -350 - K.x, f = Math.min(78, 2 * Math.atan(K.rong / 2 / Math.max(0.5, camera.aspect) / d) * 180 / Math.PI); if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
    if (truoc && (P.pos[0] < RANH.x0 || P.pos[0] > RANH.x1 || P.pos[1] < RANH.y0 || P.pos[1] > RANH.y1)) { P.pos[0] = Math.min(RANH.x1, Math.max(RANH.x0, P.pos[0])); P.pos[1] = Math.min(RANH.y1, Math.max(RANH.y0, P.pos[1])); P.vel[0] = P.vel[1] = 0; } truoc = true;
    if (chot && Math.hypot(P.vel[0], P.vel[1]) > 20) { chot = false; boTuong(uid()); veNut(); loi(); }
  }
  function sau() {   // sau khi nhân vật đã được đặt : dáng của mình
    const p = AV.p; if (!id || !p || !p.objet.visible) { if (ghe) ghe.visible = false; return; } const o = p.objet, dungYen = Math.hypot(P.vel[0], P.vel[1]) < 12 && P.ground; if (osCua !== p) { os = xuong(o); osCua = p; }
    const n = dang === 'ngoi' && dungYen; if (n) { ghe ||= taoGhe(o.position); ghe.position.copy(o.position); } if (ghe) ghe.visible = n; if (dungYen) datDang(o, os, dang, AV.cfg?.corps === 'fille');
  }
  function phim(e) { if (!id) return false; if (e.code === 'Space' || e.code === 'Enter') { if (!chot && !e.repeat) chup(); return true; } const n = /^Digit([1-7])$/.exec(e.code); if (n && !chot) { dang = Object.keys(DANG)[n[1] - 1]; veNut(); return true; } return false; }

  // ---------- bảng chọn ảnh ----------
  const css = document.createElement('style'); css.textContent = `#acDem{display:none;position:fixed;inset:0;z-index:7;place-items:center;font:800 min(34vh,34vw)/1 "Be Vietnam Pro",sans-serif;color:#fff;text-shadow:0 6px 40px #000a;pointer-events:none}#acDem.nhay{background:#fff;opacity:.85}
#acDs{list-style:none;margin:8px 0;padding:0;display:grid;gap:8px}#acDs button{width:100%;text-align:left;display:flex;justify-content:space-between;gap:12px;align-items:center;background:#2f3a4d;padding:12px 14px;font-size:16px}#acDs small{opacity:.8;font-weight:400}#acBox input[type=text],#acBox select{font:16px "Be Vietnam Pro",sans-serif;padding:9px;border-radius:8px;border:1px solid #667;background:#fff;color:#111;width:100%;box-sizing:border-box}#acBox label{display:block;margin:9px 0}#acBox label.ngang{display:flex;gap:8px;align-items:center}`; document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', `<div id="acDem" aria-hidden="true"></div><div class="mod" id="acBox"><div class="card"><h2>📸 Chụp ảnh kỉ niệm</h2><p class="note">Chọn một bức ảnh đang chụp rồi tự đứng vào. Ai chụp rồi thì chỗ đứng được giữ lại, bạn đến sau thấy mọi người đã đứng sẵn. Bức ảnh đông dần lên.</p><p class="note" id="acTin"></p><ul id="acDs"></ul>
  <details><summary>＋ Mở một bức ảnh mới</summary><label>Tên bức ảnh <input type="text" id="acTen" maxlength="40" placeholder="Ví dụ: Lớp 12 Toán khóa 2000"></label><label>Chữ to trên phông <input type="text" id="acTo" maxlength="30" value="ẢNH KỈ NIỆM"></label><label>Dòng dưới <input type="text" id="acDuoi" maxlength="50" value="Mãi mãi tuổi học trò"></label><label>Khung ảnh <select id="acKhung"><option value="gan">gần (khoảng 10 người)</option><option value="rong">rộng (cả sân khấu)</option></select></label><label class="ngang"><input type="checkbox" id="acToi"> Chụp lúc hoàng hôn, bật đèn sân khấu</label><button type="button" id="acTao">Mở ảnh và đứng vào</button></details>
  <div class="row" style="margin-top:12px"><button type="button" class="ghost" id="acDong">Đóng</button></div></div></div>`);
  function veDs() {
    const U = $('acDs'); if ($('acBox').offsetParent === null && !U.childElementCount && !dungNghe) return; U.textContent = ''; $('acTin').textContent = mayChu === false ? 'Máy chủ chưa cho lưu ảnh chung: ảnh tạm lưu trong máy này.' : '';
    for (const [k, a] of Object.entries(kho).sort((x, y) => (y[1].tt.t || 0) - (x[1].tt.t || 0)).slice(0, 40)) { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'), n = Object.keys(a.nguoi).length; b.type = 'button'; b.append(String(a.tt.ten).slice(0, 40)); s.textContent = `${n} người${a.nguoi[uid()] ? ' · có bạn' : ''}`; b.append(s); b.addEventListener('click', () => vaoAnh(k)); li.append(b); U.append(li); }
  }
  function vaoAnh(k) { ctx.closeModal('acBox'); ctx.batDau('chup', { id: k, toi: kho[k]?.tt.toi }); }
  function moBang() { nghe(); veDs(); ctx.openModal('acBox'); }
  $('acDong').addEventListener('click', () => { ctx.closeModal('acBox'); if (!id) thoiNghe(); });
  $('acTao').addEventListener('click', async () => { const ten = $('acTen').value.trim().slice(0, 40); if (!ten) { $('acTen').focus(); return ctx.indice('Đặt tên cho bức ảnh đã nhé.'); } const k = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), tt = { ten, uid: uid(), tren: 'TRƯỜNG THPT CHUYÊN NGUYỄN TRÃI HẢI DƯƠNG', to: $('acTo').value.trim().slice(0, 30), duoi: $('acDuoi').value.trim().slice(0, 50), toi: $('acToi').checked ? 1 : 0, khung: $('acKhung').value, t: R()?.heure() || Date.now() }; await luu(k + '/tt', tt); kho[k] ||= { tt, nguoi: {} }; vaoAnh(k); });
  return { vao, ra, image, sau, phim, moBang, get may() { return may; }, get giauToi() { return chot; }, get kho() { return kho; }, get tuongs() { return tuongs; }, get id() { return id; } };
}
