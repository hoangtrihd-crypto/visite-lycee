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
  const { S, P, EXT, AV, H2T, scene, camera, MOBILE, FX, trace } = ctx, $ = id => document.getElementById(id), MAX = MOBILE ? 30 : 60;
  let xem = false, kho = structuredClone(GOC), mayChu = null, dungNghe = null, id = null, dang = 'dung', may = null, tuongs = new Map(), dem = 0, dangChup = false, tenGo = '', ghe = null, truoc = null, chot = false, os = null, osCua = null, keo = null;
  const doc = () => { try { return JSON.parse(localStorage.getItem('lycee-anhchung') || '{}'); } catch { return {}; } }, ghi = o => { try { localStorage.setItem('lycee-anhchung', JSON.stringify(o)); } catch {} };
  const R = () => ctx.MU()?.R, uid = () => ctx.MU()?.uid || 'toi';
  const tron = (a, b) => { const r = structuredClone(a); for (const [k, v] of Object.entries(b || {})) if (v) r[k] = { tt: v.tt || r[k]?.tt, nguoi: { ...(r[k]?.nguoi || {}), ...(v.nguoi || {}) } }; for (const k of Object.keys(r)) if (!r[k].tt?.ten) delete r[k]; return r; };
  function nghe() {
    if (dungNghe) return; kho = tron(GOC, doc()); const r = R(); if (!r) { mayChu = false; dungNghe = () => {}; capNhat(); return; }
    dungNghe = r.ecouter('anhchung', { valeur: v => { mayChu = true; kho = tron(tron(GOC, doc()), v); capNhat(); }, erreur: () => { mayChu = false; capNhat(); } }); capNhat();
  }
  function thoiNghe() { dungNghe?.(); dungNghe = null; }
  // ---------- xem ảnh, tải ảnh, gửi link, báo khi có thêm bạn ----------
  const KX = 'lycee-anhxem', daXem = () => { try { return JSON.parse(localStorage.getItem(KX) || '{}') || {}; } catch { return {}; } };   // { mã ảnh : giờ của người mới nhất mình đã thấy }
  const moiNhat = k => Math.max(0, ...Object.values(kho[k]?.nguoi || {}).map(d => +d.t || 0));
  function danhDau(k) { const o = daXem(), t = moiNhat(k); if (kho[k]?.nguoi[uid()] && o[k] !== t) { o[k] = t; try { localStorage.setItem(KX, JSON.stringify(o)); } catch {} } }
  const nguoiMoi = (k, a = kho[k]) => { const toi = a?.nguoi?.[uid()]; if (!toi) return []; const t = Math.max(daXem()[k] || 0, +toi.t || 0); return Object.entries(a.nguoi).filter(([u, d]) => u !== uid() && (+d.t || 0) > t); };
  const xemAnh = k => { ctx.closeModal('acBox'); ctx.batDau('chup', { id: k, toi: kho[k]?.tt.toi, xem: true }); };
  async function taiAnh() { const N = Object.entries(kho[id].nguoi), a = kho[id].tt.ten; await ctx.CS?.evenement?.({ type: 'anhchung', titre: `${a} 📸`, sous: `${N.length} người`, texte: `« ${a} »: ${tenCua(N.map(([u, d]) => [u === uid() ? '' : u, d]), 30)}.`, lien: `${location.origin}${location.pathname}?anh=${id}` }); ctx.CS?.ouvrir?.(); }
  const guiLink = () => window.__truong?.partager({ k: 'anh', anh: id, bai: kho[id].tt.ten });
  async function moLinkAnh(k) {
    if (!/^[\w-]{1,24}$/.test(k || '')) return ctx.indice('Link ảnh này không đúng.', 4000); ctx.indice('📸 Đang mở bức ảnh…', 4000); ctx.libererSouris();
    const doi = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await CHO_(0.2); return f(); };
    if (!await doi(() => AV.lib, 60000)) return ctx.indice('Mạng chậm quá, bạn thử tải lại trang nhé.', 5000);
    await doi(R, 10000); nghe(); if (!await doi(() => kho[k] && (mayChu !== null || k !== 'catruong'), 10000)) return ctx.indice('Không mở được bức ảnh này. Có thể ảnh không còn nữa, hoặc mạng đang chậm.', 5000); xemAnh(k);
  }
  // người đã chụp : có bạn mới đứng vào ảnh thì báo, ngay lúc đó hoặc lần sau vào trường
  let dangBao = null, hoan = {};
  function theoDoi() {
    let nhanh = null; const bao = $('acBao'); $('acBaoXem').addEventListener('click', () => { const k = dangBao; if (!k) return; bao.classList.remove('on'); kho[k] ||= nhanh[k]; xemAnh(k); }); $('acBaoKo').addEventListener('click', () => { if (dangBao) hoan[dangBao] = moiCuoi(nhanh[dangBao]); bao.classList.remove('on'); ctx.indice('Muốn xem sau: ☰, Game, Chụp ảnh kỉ niệm.', 3500); });
    const moiCuoi = a => Math.max(...Object.values(a.nguoi).map(d => +d.t || 0));
    let noi = false; setInterval(() => {
      if (!noi && R()) { noi = true; R().ecouter('anhchung', { valeur: v => { nhanh = v || {}; }, erreur: () => { nhanh = null; } }); }
      dangBao = nhanh && !S.dangMo() && ctx.ranh() ? Object.keys(nhanh).filter(k => nhanh[k]?.tt?.ten || GOC[k]).find(k => nguoiMoi(k, nhanh[k]).length && !(hoan[k] >= moiCuoi(nhanh[k]))) || null : null;
      if (dangBao) { const N = nguoiMoi(dangBao, nhanh[dangBao]); bao.firstElementChild.textContent = `📸 ${tenCua(N, 3)} vừa đứng vào ảnh « ${String(nhanh[dangBao].tt?.ten || GOC[dangBao]?.tt.ten).slice(0, 40)} » cùng bạn.`; } bao.classList.toggle('on', !!dangBao);
    }, 1000);
  }
  async function luu(duong, v) {   // máy chủ trước, không được thì trong máy
    const r = R(); if (r) try { await r[v === null ? 'remove' : 'set'](`anhchung/${duong}`, v ?? undefined); return true; } catch (e) { console.warn('ảnh chung :', e?.message || e); }
    const o = doc(), [a, b, c] = duong.split('/'); o[a] ||= {}; if (c) { o[a][b] ||= {}; if (v === null) delete o[a][b][c]; else o[a][b][c] = v; } else o[a][b] = v; ghi(o); kho = tron(tron(GOC, mayChu ? kho : {}), o); if (v === null && c && kho[a]) delete kho[a].nguoi[c]; capNhat(); return false;
  }

  // ---------- những người đã chụp ----------
  function datDang(o, os_, d, nu) { const f = DANG[d]?.[1]; if (!f) return; o.updateMatrixWorld(true); f(o, os_, nu); if (d === 'ngoi') { o.updateMatrixWorld(true); const a = os_.L_Thigh.getWorldPosition(new THREE.Vector3()).y, chan = o.position.y; o.position.y -= a - (chan + 0.36 * 39.37); o.updateMatrixWorld(true); } }
  const matGhe = new THREE.MeshLambertMaterial({ color: 0xc8202a }), geoGhe = new THREE.CylinderGeometry(5, 6.4, 11.5, 12).translate(0, 5.75, 0);
  const taoGhe = p => { const g = new THREE.Mesh(geoGhe, matGhe); g.position.copy(p); g.userData.perso = true; scene.add(g); return g; };
  function boTuong(k) { const t = tuongs.get(k); if (!t) return; scene.remove(t.p.objet); t.p.libere(); if (t.ghe) scene.remove(t.ghe); tuongs.delete(k); }
  const matSan = d => { const g = trace([d.x, d.y, d.z + EXT[2] + 2], [d.x, d.y, d.z + EXT[2] - 120]); return !g.start && g.frac < 1 && d.z - (g.end[2] - EXT[2]) > 3 ? g.end[2] - EXT[2] : d.z; };   // chụp lúc đang nhảy : vẫn đứng xuống sàn
  const so = x => typeof x === 'number' && isFinite(x);
  function capTuong() {
    if (!id || !kho[id]) return; const N = Object.entries(kho[id].nguoi).filter(([, d]) => so(d.x) && so(d.y) && so(d.z)).sort((a, b) => (b[1].t || 0) - (a[1].t || 0)).slice(0, MAX), co = new Set();
    for (const [u, d] of N) { if (u === uid() && !chot) continue; const j = JSON.stringify([d.x, d.y, d.z, d.yaw, d.tt, d.cfg]); co.add(u); if (tuongs.get(u)?.j === j) continue; boTuong(u);
      try { const cfg = ctx.MU()?.nettoyerCfg?.(d.cfg) || d.cfg || {}, p = ctx.construire(AV.lib, { corps: 'garcon', tete: 'garcon', haut: 'garcon', bas: 'garcon', chaussures: 'garcon', taille: 1.65, ...cfg }, { unite: ctx.UNITE }), o = p.objet, san = H2T(d.x, d.y, matSan(d)); o.userData.perso = true; o.position.copy(san); o.rotation.y = (d.yaw || 0) * Math.PI / 180; scene.add(o); o.updateMatrixWorld(true); /* chưa có dòng này thì chân đo sai, người bay lên gần bằng một cái đầu */ p.maj(0.001 + ((d.t || 0) % 3000) / 1000, 0); datDang(o, xuong(o), d.tt, /^(fille|co\d)/.test(cfg.corps)); tuongs.set(u, { p, j, d, ghe: d.tt === 'ngoi' ? taoGhe(san) : null }); } catch (e) { console.warn('ảnh chung :', e); } }
    for (const u of [...tuongs.keys()]) if (!co.has(u)) boTuong(u);
  }
  const nguoiKhac = () => Object.keys(kho[id]?.nguoi || {}).filter(u => u !== uid()).length;
  function capNhat() { capTuong(); if (xem && id) veNut(); if (id && may && !chot && !tuDi && !dangChup && !kho[id].nguoi[uid()] && quanhToi().some(([x, y]) => Math.hypot(x - P.pos[0], y - P.pos[1]) < GAN)) { const c = choDep(); P.pos = [c[0], c[1], c[2] + EXT[2] + 1]; P.eyeZ = P.pos[2]; }   // danh sách về sau khi mình đã vào
    veDs(); if (id && !dangChup) loi(); }
  const tenCua = (N, max) => { const L = N.sort((a, b) => (a[1].t || 0) - (b[1].t || 0)).map(([u, d]) => (u === uid() ? 'bạn' : String(d.ten || 'một bạn').slice(0, 24))); return L.length > max ? `${L.slice(0, max).join(', ')} và ${L.length - max} người nữa` : L.join(', '); };
  function loi() { if (xem) { const N = Object.entries(kho[id].nguoi); $('skNoi').textContent = `« ${kho[id].tt.ten} » · ${N.length ? `${N.length} người: ${tenCua(N, 12)}` : 'chưa có ai'}.`; danhDau(id); return; }
    const n = nguoiKhac(), cu = !!kho[id]?.nguoi?.[uid()]; $('skNoi').textContent = chot ? $('skNoi').textContent : `« ${kho[id].tt.ten} » · ${n ? `${n} người đã đứng sẵn trong ảnh` : 'chưa có ai, bạn là người đầu tiên'}. ${MOBILE ? 'Kéo cần để đi, vuốt để xoay người' : 'WASD hoặc phím mũi tên để đi, kéo chuột để xoay người'}, rồi bấm Chụp.${cu ? ' Bạn đã có trong ảnh: chụp lại sẽ đổi chỗ cũ của bạn.' : ''}${mayChu === false ? ' (Đang lưu trong máy này, chưa chung với các bạn.)' : ''}`; }

  // ---------- không đứng trùng, không che nhau ----------
  const GAN = 10;   // hai người gần nhất (≈ 25 cm, vai chồng lên nhau một chút, theo ý anh LE)
  const quanhToi = () => { const L = []; for (const [u, t] of tuongs) if (u !== uid() && Math.abs(t.d.z + EXT[2] - P.pos[2]) < 50) L.push([t.d.x, t.d.y]); const M = ctx.MU(); for (const [u, a] of M?.autres || []) if (a.d && !tuongs.has(u) && !a.d.dc && !a.d.co && !a.d.tb && !a.d.bai && M.cungTg(u, a) && Math.abs(a.d.z + EXT[2] - P.pos[2]) < 50) L.push([a.d.x, a.d.y]); return L; };
  function dayRa() {   // người đã đứng trong ảnh là vật cứng : đi vào thì trượt sang bên
    for (const [x, y] of quanhToi()) { let a = P.pos[0] - x, b = P.pos[1] - y, l = Math.hypot(a, b); if (l >= GAN) continue; if (l < .5) { a = 0; b = P.pos[1] < may.p[1] ? -1 : 1; l = 1; }
      const z = P.pos[2] + 1, q = [x + a / l * GAN, y + b / l * GAN, z]; if (trace([P.pos[0], P.pos[1], z], q).frac === 1) { P.pos[0] = q[0]; P.pos[1] = q[1]; } }
  }
  const dau = new THREE.Vector3(), chieu = (x, y, z, cao) => { dau.copy(H2T(x, y, z + cao * .92)).project(camera); return { x: dau.x * camera.aspect, y: dau.y, xa: x - may.p[0], to: 9 / ((x - may.p[0]) * Math.tan(camera.fov * Math.PI / 360)) }; };   // to = nửa bề ngang cái đầu trên hình
  const caoCua = c => (c?.taille || 1.65) * ctx.UNITE;
  function cheNhau(p, cao) {   // → ['che' | 'bi', tên] : người đứng trước che mặt người đứng sau
    const m = chieu(p[0], p[1], p[2], cao); for (const [u, t] of tuongs) { if (u === uid()) continue; const n = chieu(t.d.x, t.d.y, t.d.z, caoCua(t.d.cfg)), [tr, s] = m.xa < n.xa ? [m, n] : [n, m]; if (Math.abs(m.x - n.x) < tr.to && s.y < tr.y + tr.to * .7) return [m.xa < n.xa ? 'che' : 'bi', String(t.d.ten || 'một bạn').slice(0, 24)]; } return null;
  }
  function choDep() {   // chỗ trống đầu tiên : hàng trên sân khấu, từ giữa ra hai bên, rồi các hàng bậc thềm phía trước
    const r = may.K.rong * .4, cao = caoCua(AV.cfg); for (const [x, le] of [[-296, 0], [-345, 13], [-392, 0], [-430, 13]]) for (let i = 0; i * 13 <= r * 2; i++) { const y = may.p[1] + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 26 + le; if (Math.abs(y - may.p[1]) > r) continue;
      const g = trace([x, y, 120], [x, y, 0]); if (g.start || g.frac >= 1) continue; const z = g.end[2] - EXT[2]; if ([...tuongs].some(([u, t]) => u !== uid() && Math.hypot(t.d.x - x, t.d.y - y) < 22) || cheNhau([x, y, z], cao)) continue; return [x, y, z]; }
    return [-392, may.p[1], 22];
  }
  window.__daChup = u => !!id && (xem || tuongs.has(u));   // multi.js : người đã chụp mà còn đứng đó thì chỉ vẽ một lần

  // ---------- vào chụp ----------
  async function vao(o) {
    const giu = kho[o.id]; nghe(); if (giu) kho[o.id] ||= giu; /* máy chủ chưa kịp trả lời : giữ bản đã thấy */ xem = !!o.xem; id = kho[o.id] ? o.id : 'catruong'; const tt = kho[id].tt, K = KHUNG[tt.khung] || KHUNG.rong; dang = 'dung'; chot = xem; truoc = null; ctx.phongVe({ kieu: 'le', tren: tt.tren || '', to: tt.to || '', duoi: tt.duoi || '' }); ctx.datToi(tt.toi);
    may = { p: [K.x, 750, K.z], yaw: 0, pitch: K.pitch, K }; tuDi = false; if (xem) { choDung = [...P.pos]; capTuong(); veNut(); loi(); return; } const cu = kho[id].nguoi[uid()];
    capTuong(); ongKinh(); camera.position.set(0, 0, 0); const r_ = camera.parent; r_.position.copy(H2T(...may.p)); r_.rotation.set(0, 0, 0); camera.rotation.set(K.pitch * Math.PI / 180, -Math.PI / 2, 0); r_.updateMatrixWorld(true); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    const cho = cu && so(cu.x) ? [cu.x, cu.y, matSan(cu)] : choDep(); P.pos = [cho[0], cho[1], cho[2] + EXT[2] + 1]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = 180; P.pitch = 0;
    veNut(); loi();
  }
  function ra() { if (!id) return; id = null; xem = false; may = null; dem++; dangChup = false; for (const k of [...tuongs.keys()]) boTuong(k); if (ghe) { scene.remove(ghe); ghe = null; } $('acDem').style.display = $('acToiO').style.display = 'none'; thoiNghe(); camera.fov = FX.fov; camera.updateProjectionMatrix(); }
  function veNut() {
    const N = $('skNut'); N.textContent = ''; const nut = (t, f, bat) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); if (bat) b.style.background = '#b9791c'; N.append(b); return b; };
    const chung_ = () => { nut('⬇️ Tải / gửi ảnh', taiAnh); nut('🔗 Gửi link ảnh', guiLink); };
    if (xem) { const co = !!kho[id].nguoi[uid()], k = id; nut(co ? '↻ Chụp lại' : '📸 Đứng vào ảnh', () => dungVao(k)).style.cssText = 'background:#1f9d4d'; chung_(); nut('🖼 Chọn ảnh khác', () => { S.tat(); moBang(); }); return; }
    if (chot) { nut('↻ Chụp lại', () => { chot = false; boTuong(uid()); veNut(); loi(); }).style.cssText = 'background:#1f9d4d'; chung_(); nut('🗑 Rút khỏi ảnh', async () => { await luu(`${id}/nguoi/${uid()}`, null); chot = false; boTuong(uid()); veNut(); loi(); }); nut('🖼 Chọn ảnh khác', () => { S.tat(); moBang(); }); return; }
    if (!window.hoSo?.lire?.().ten) { const i = document.createElement('input'); i.type = 'text'; i.id = 'acTenToi'; i.maxLength = 24; i.placeholder = 'Tên của bạn'; i.style.flex = '0 0 150px'; i.value = tenGo; i.addEventListener('input', () => { tenGo = i.value; }); i.addEventListener('keydown', e => e.stopPropagation()); N.append(i); }   // vào bằng link, chưa ghi tên
    nut('📸 Chụp', chup).style.cssText = 'background:#1f9d4d;font-weight:800'; for (const [k, [t]] of Object.entries(DANG)) nut(t, () => { dang = k; veNut(); }, k === dang);
  }
  const CHO_ = s => new Promise(r => setTimeout(r, s * 1000));
  async function chup() {
    if (dangChup || !id) return;
    if (!window.hoSo?.lire?.().ten) { const t = tenGo.replace(/\s+/g, ' ').trim(); if (t.length < 2) { $('acTenToi')?.focus(); return ctx.indice('Bạn ghi tên trước nhé, để mọi người biết ai trong ảnh.', 3000); } window.hoSo?.ghi?.({ ...window.hoSo.lire(), ten: t }); $('acTenToi')?.remove(); }
    const trung = () => { for (const [u, t] of tuongs) if (u !== uid() && Math.hypot(t.d.x - P.pos[0], t.d.y - P.pos[1]) < GAN - 4) { ctx.indice(`Bạn đang đứng trùng chỗ với ${t.d.ten || 'một bạn'}, nhích sang bên một chút nhé.`, 2600); return true; } return false; }; if (trung()) return;
    if (!P.ground) return ctx.indice('Đợi chạm đất đã nhé.', 1200); dangChup = true; const l = ++dem, D = $('acDem'); D.style.display = 'grid';
    for (const n of [3, 2, 1]) { D.textContent = n; S.AM.tich(n === 1); await CHO_(0.9); if (l !== dem) return; }
    for (let i = 0; i < 15 && !P.ground; i++) { await CHO_(0.1); if (l !== dem) return; }   // vừa bấm Nhảy : chờ chạm đất
    if (trung()) { dangChup = false; D.style.display = 'none'; return; }   // có bạn vừa chụp đúng chỗ này trong lúc đếm
    D.textContent = ''; D.classList.add('nhay'); S.AM.tachMay(); const tt = kho[id].tt, ho = window.hoSo?.lire?.() || {}, r = R(), ten = (ho.ten || ctx.MU()?.nom || 'Một bạn').slice(0, 40), so_ = nguoiKhac() + 1;
    const v = { x: Math.round(P.pos[0] * 10) / 10, y: Math.round(P.pos[1] * 10) / 10, z: Math.round((P.pos[2] - EXT[2]) * 10) / 10, yaw: Math.round(((P.yaw % 360) + 360) % 360), tt: dang, cfg: ctx.MU()?.cfgPublic?.() || {}, ten, lop: String(ho.lop || '').slice(0, 12), khoa: String(ho.khoa || '').slice(0, 16), t: r?.heure() || Date.now() };
    ctx.CS?.evenement?.({ type: 'anhchung', titre: `${tt.ten}: đã có ${so_} người 📸`, sous: `${ten} vừa đứng vào ảnh`, texte: `Mình vừa chụp vào « ${tt.ten} » (${so_} người). Bạn vào đứng cùng nhé!` });
    await CHO_(0.35); D.classList.remove('nhay'); D.style.display = 'none'; const chung = await luu(`${id}/nguoi/${uid()}`, v); if (l !== dem) return;
    dangChup = false; chot = true; capTuong(); veNut(); $('skNoi').textContent = `Xong! « ${tt.ten} » đã có ${so_} người. ${chung ? 'Chỗ đứng của bạn đã được lưu, bạn đến sau sẽ thấy bạn trong ảnh.' : 'Chỗ đứng của bạn mới lưu trong máy này (máy chủ chưa cho lưu ảnh chung).'} Tải hoặc gửi ảnh ở nút 📤.`; S.khan.vo(2);
  }

  // ---------- mỗi khung hình ----------
  let tuDi = false, luc = 0, choDung = null; const cao0 = new THREE.Vector3();
  function ongKinh() { const K = may.K, d = -350 - K.x, f = Math.min(78, 2 * Math.atan(K.rong / 2 / Math.max(0.5, camera.aspect) / d) * 180 / Math.PI); if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } }
  function nhanToi() {   // mũi tên « Bạn » trên đầu mình (không có trong ảnh) ; đỏ khi che mặt nhau
    const E = $('acToiO'), hien = !chot && !dangChup && !ctx.vr.on && !ctx.vr.cb; E.style.display = hien ? 'block' : 'none'; if (!hien) return; const cao = caoCua(AV.cfg);
    cao0.copy(H2T(P.pos[0], P.pos[1], P.eyeZ - EXT[2] + cao + 3)).project(camera); E.style.left = (cao0.x + 1) * 50 + '%'; E.style.top = Math.max(7, (1 - cao0.y) * 50) + '%';
    if (performance.now() - luc < 150) return; luc = performance.now(); const c = cheNhau([P.pos[0], P.pos[1], P.pos[2] - EXT[2]], cao); E.classList.toggle('che', !!c); E.firstChild.textContent = !c ? 'Bạn' : c[0] === 'che' ? `Bạn che mất ${c[1]}` : `${c[1]} che mất bạn`;
  }
  function image() {
    if (!id || !may) return; ongKinh(); if (xem) { P.pos = [...choDung]; P.vel = [0, 0, 0]; $('acToiO').style.display = 'none'; return; } if (Math.hypot(P.vel[0], P.vel[1]) > 20) tuDi = true; if (!chot) dayRa(); nhanToi();
    if (truoc && (P.pos[0] < RANH.x0 || P.pos[0] > RANH.x1 || P.pos[1] < RANH.y0 || P.pos[1] > RANH.y1)) { P.pos[0] = Math.min(RANH.x1, Math.max(RANH.x0, P.pos[0])); P.pos[1] = Math.min(RANH.y1, Math.max(RANH.y0, P.pos[1])); P.vel[0] = P.vel[1] = 0; } truoc = true;
    if (chot && Math.hypot(P.vel[0], P.vel[1]) > 20) { chot = false; boTuong(uid()); veNut(); loi(); }
  }
  function sau() {   // sau khi nhân vật đã được đặt : dáng của mình
    const p = AV.p; if (!id || !p || !p.objet.visible) { if (ghe) ghe.visible = false; return; } const o = p.objet, dungYen = Math.hypot(P.vel[0], P.vel[1]) < 12 && P.ground; if (osCua !== p) { os = xuong(o); osCua = p; }
    const n = dang === 'ngoi' && dungYen; if (n) { ghe ||= taoGhe(o.position); ghe.position.copy(o.position); } if (ghe) ghe.visible = n; if (dungYen) datDang(o, os, dang, /^(fille|co\d)/.test(AV.cfg?.corps || ''));
  }
  function phim(e) { if (!id || xem) return false; if (e.code === 'Space' || e.code === 'Enter') { if (!chot && !e.repeat) chup(); return true; } const n = /^Digit([1-7])$/.exec(e.code); if (n && !chot) { dang = Object.keys(DANG)[n[1] - 1]; veNut(); return true; } return false; }

  // ---------- bảng chọn ảnh ----------
  const css = document.createElement('style'); css.textContent = `#acDem{display:none;position:fixed;inset:0;z-index:7;place-items:center;font:800 min(34vh,34vw)/1 "Be Vietnam Pro",sans-serif;color:#fff;text-shadow:0 6px 40px #000a;pointer-events:none}#acDem.nhay{background:#fff;opacity:.85}
#acToiO{display:none;position:fixed;z-index:6;transform:translate(-50%,-100%);pointer-events:none;background:#1f9d4d;color:#fff;font:700 13px/1.3 "Be Vietnam Pro",sans-serif;padding:2px 9px;border-radius:9px;white-space:nowrap}#acToiO::after{content:'';position:absolute;left:50%;top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:#1f9d4d;border-bottom:0}#acToiO.che{background:#c4362c}#acToiO.che::after{border-top-color:#c4362c}
#acBao{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:35;display:none;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;background:#141a3cf5;border:2px solid #ffd23c;border-radius:14px;padding:10px 14px;width:max-content;max-width:min(520px,94vw);box-sizing:border-box;color:#fff;font:16px/1.35 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 6px 30px #000a}#acBao.on{display:flex}#acBao span{flex:1 1 200px;overflow-wrap:anywhere}#acBao button{min-height:42px;padding:6px 16px;font-size:15px;white-space:nowrap}#skMoi.on~#acBao{display:none}body.cb #acBao,body.dc #acBao,body.ct #acBao,body.baiOn #acBao,body.xemCS #acBao{display:none!important}
#acDs li{display:flex;gap:6px}#acDs li button{flex:1;min-width:0}#acDs li button.xem{flex:0 0 auto;width:auto;background:#2a45aa}#acDs{list-style:none;margin:8px 0;padding:0;display:grid;gap:8px}#acDs button{width:100%;text-align:left;display:flex;justify-content:space-between;gap:12px;align-items:center;background:#2f3a4d;padding:12px 14px;font-size:16px}#acDs small{opacity:.8;font-weight:400}#acBox input[type=text],#acBox select{font:16px "Be Vietnam Pro",sans-serif;padding:9px;border-radius:8px;border:1px solid #667;background:#fff;color:#111;width:100%;box-sizing:border-box}#acBox label{display:block;margin:9px 0}#acBox label.ngang{display:flex;gap:8px;align-items:center}`; document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', `<div id="acDem" aria-hidden="true"></div><div id="acToiO"><span>Bạn</span></div><div id="acBao" role="status"><span></span><button type="button" id="acBaoXem">👀 Xem ảnh</button><button type="button" class="ghost" id="acBaoKo">Để sau</button></div><div class="mod" id="acBox"><div class="card"><h2>📸 Chụp ảnh kỉ niệm</h2><p class="note">Chọn một bức ảnh đang chụp rồi tự đứng vào. Ai chụp rồi thì chỗ đứng được giữ lại, bạn đến sau thấy mọi người đã đứng sẵn. Bức ảnh đông dần lên.</p><p class="note" id="acTin"></p><ul id="acDs"></ul>
  <details><summary>＋ Mở một bức ảnh mới</summary><label>Tên bức ảnh <input type="text" id="acTen" maxlength="40" placeholder="Ví dụ: Lớp 12 Toán khóa 2000"></label><label>Chữ to trên phông <input type="text" id="acTo" maxlength="30" value="ẢNH KỈ NIỆM"></label><label>Dòng dưới <input type="text" id="acDuoi" maxlength="50" value="Mãi mãi tuổi học trò"></label><label>Khung ảnh <select id="acKhung"><option value="gan">gần (khoảng 10 người)</option><option value="rong">rộng (cả sân khấu)</option></select></label><label class="ngang"><input type="checkbox" id="acToi"> Chụp lúc hoàng hôn, bật đèn sân khấu</label><button type="button" id="acTao">Mở ảnh và đứng vào</button></details>
  <div class="row" style="margin-top:12px"><button type="button" class="ghost" id="acDong">Đóng</button></div></div></div>`);
  function veDs() {
    const U = $('acDs'); if ($('acBox').offsetParent === null && !U.childElementCount && !dungNghe) return; U.textContent = ''; $('acTin').textContent = mayChu === false ? 'Máy chủ chưa cho lưu ảnh chung: ảnh tạm lưu trong máy này.' : '';
    for (const [k, a] of Object.entries(kho).sort((x, y) => (y[1].tt.t || 0) - (x[1].tt.t || 0)).slice(0, 40)) { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'), n = Object.keys(a.nguoi).length; b.type = 'button'; b.append(String(a.tt.ten).slice(0, 40)); const m = nguoiMoi(k).length; s.textContent = `${n} người${a.nguoi[uid()] ? ' · có bạn' : ''}${m ? ` · ${m} bạn mới` : ''}`; b.append(s); b.title = 'Đứng vào ảnh'; b.addEventListener('click', () => vaoAnh(k)); li.append(b); if (n) { const x = document.createElement('button'); x.type = 'button'; x.className = 'xem'; x.textContent = '👀 Xem'; x.addEventListener('click', () => xemAnh(k)); li.append(x); } U.append(li); }
  }
  const vaoAnh = k => (kho[k]?.nguoi[uid()] ? xemAnh(k) : dungVao(k));   // đã có mình trong ảnh thì mở ra xem trước
  function dungVao(k) { ctx.closeModal('acBox'); ctx.batDau('chup', { id: k, toi: kho[k]?.tt.toi }); }
  function moBang() { nghe(); veDs(); ctx.openModal('acBox'); }
  $('acDong').addEventListener('click', () => { ctx.closeModal('acBox'); if (!id) thoiNghe(); });
  $('acTao').addEventListener('click', async () => { const ten = $('acTen').value.trim().slice(0, 40); if (!ten) { $('acTen').focus(); return ctx.indice('Đặt tên cho bức ảnh đã nhé.'); } const k = 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), tt = { ten, uid: uid(), tren: 'TRƯỜNG THPT CHUYÊN NGUYỄN TRÃI HẢI DƯƠNG', to: $('acTo').value.trim().slice(0, 30), duoi: $('acDuoi').value.trim().slice(0, 50), toi: $('acToi').checked ? 1 : 0, khung: $('acKhung').value, t: R()?.heure() || Date.now() }; await luu(k + '/tt', tt); kho[k] ||= { tt, nguoi: {} }; dungVao(k); });
  theoDoi();
  return { vao, moLinkAnh, ra, image, sau, phim, moBang, get may() { return may; }, get giauToi() { return chot; }, get kho() { return kho; }, get tuongs() { return tuongs; }, get id() { return id; } };
}
