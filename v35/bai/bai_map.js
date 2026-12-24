// v18 (anh LE) : đánh bài trong trường — tiến lên, phỏm, tấn, bốc phét, poker ; 2–4 người một bàn, ghế trống là máy.
// Bàn nhựa + ghế đẩu đặt ngay chỗ mình đứng (phím X hoặc 🎮 Game → 🃏). Chơi với máy, hoặc mời bạn trong trường vào thay máy.
// Mạng : một người giữ bàn (« chủ bàn ») chạy luật và máy, ghi ván bài vào parties/{id} (type 'bai', etat = JSON) ;
// người khác gửi nước đi vào parties/{id}/act, chủ bàn kiểm tra rồi ghi lại. Chủ bàn thoát thì người còn lại nhận bàn.
import * as THREE from 'three';
import { OrbitControls } from '../../lib/addons/OrbitControls.js';
import { creerBanBai, viTri, oCua, Y_BAN } from './ban_bai.js';
import { styleLa } from './hinh_bai.js';
import { MOTEURS, DS } from './moteurs/index.js';
import { ten, gia, chat, CHAT, TEN_SO } from './moteurs/cartes.js';
import { boCua, tenBo, hang as hangTL } from './moteurs/tienlen.js';
import { xepPhom } from './moteurs/phom.js';
import { lireConfig, DEFAUT } from '../perso.js';
import { SIEGE } from '../ban_commun.js';

const CLE = 'bai-v18';
const VERSION = 1;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAY = [
  { nom: 'Máy Tèo', cfg: { corps: 'garcon2', tete: 'garcon2', haut: 'garcon2', bas: 'garcon2', chaussures: 'garcon2', taille: 1.7, couleurs: { haut: '#2f7d4a', bas: '#2a2a30', chaussures: null } } },
  { nom: 'Máy Na', cfg: { corps: 'fille', tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille', taille: 1.6, couleurs: { haut: '#c0392b', bas: '#f3efe6', chaussures: null } } },
  { nom: 'Máy Tí', cfg: { corps: 'garcon', tete: 'garcon', haut: 'garcon', bas: 'garcon', chaussures: 'garcon', taille: 1.66, couleurs: { haut: '#3d6e9e', bas: '#2a2a30', chaussures: null } } },
];
const TRE = { tienlen: [800, 1400], tan: [650, 1150], phom: [850, 1400], bocphet: [800, 1500], poker: [900, 1700] };

export function initBai(ctx) {
  const { scene, camera, rig, renderer, UNITE } = ctx;
  const $ = id => document.getElementById(id);
  const MU = () => ctx.MU?.();
  const R = () => MU()?.R || null;
  const moiUid = () => MU()?.uid || 'toi';
  const reg = Object.assign({ jeu: 'tienlen', n: 4, son: true }, JSON.parse(localStorage.getItem(CLE + '-reg') || '{}'));
  const sauverReg = () => localStorage.setItem(CLE + '-reg', JSON.stringify(reg));

  // ---------- DOM ----------
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./bai.css', import.meta.url).href; document.head.appendChild(css);
  const ui = document.createElement('div'); ui.id = 'bai';
  ui.innerHTML = `
  <div class="bHaut"><b id="bTitre">Đánh bài</b><span id="bTour" class="pill"></span>
    <span class="sp"></span><button type="button" id="bjMoi" title="Mời bạn trong trường vào thay máy">👥 Mời</button><button type="button" id="bLuatB" title="Luật chơi">❓</button><button type="button" id="bjVue" title="Góc nhìn (V)">🎥</button><button type="button" id="bjSon">🔊</button><button type="button" id="bMenuB" title="Đổi game, số người (Esc)">☰</button><button type="button" id="bLever" class="rouge" title="Đứng dậy (X)">Đứng dậy</button></div>
  <div class="bGhe" id="bG1"></div><div class="bGhe" id="bG2"></div><div class="bGhe" id="bG3"></div>
  <div id="bMsg"></div>
  <div id="bLog"></div>
  <div id="bBas"><div id="bBan"></div><div id="bToi"></div><div id="bTay"></div><div id="bNut"></div></div>
  <div id="bMenu" class="cache"><div class="carte">
    <h2>🃏 Đánh bài</h2>
    <div class="choix" id="bJeux"></div>
    <p class="note" id="bLuatTxt"></p>
    <div class="ligne"><span>Số người:</span><span class="choix" id="bSoN"><button data-n="2">2</button><button data-n="3">3</button><button data-n="4">4</button></span><small>ghế không có người thì máy ngồi</small></div>
    <div class="ligne" id="bNguoiL"></div>
    <div class="ligne"><button type="button" id="bGo" class="vert">Chia bài</button><button type="button" id="bMoi2">👥 Mời bạn</button><button type="button" id="bLever2" class="ghost">Đứng dậy</button></div>
  </div></div>
  <div id="bKet" class="cache"><div class="carte"><h2 id="bKetT"></h2><ol id="bKetL"></ol><p class="note" id="bKetN"></p>
    <div class="ligne"><button type="button" id="bVanMoi" class="vert">Ván mới</button><button type="button" id="bKetMenu">☰ Đổi game</button><button type="button" id="bKetX" class="ghost">Xem bàn</button></div></div></div>
  <div id="bMoiBox" class="cache"><div class="carte"><h2>👥 Mời vào bàn</h2><p class="note">Bạn ấy nhận lời là ngồi vào thay một máy.</p><ul id="bMoiL"></ul><div class="ligne"><button type="button" class="ghost" id="bMoiX">Đóng</button></div></div></div>`;
  document.body.appendChild(ui);
  const inv = document.createElement('div'); inv.id = 'baiInv';
  inv.innerHTML = `<span id="baiInvT"></span><button type="button" id="baiInvOui">Đồng ý (Y)</button><button type="button" id="baiInvNon" class="ghost">Không (N)</button>`;
  document.body.appendChild(inv);
  $('bJeux').innerHTML = DS.map(j => `<button type="button" data-j="${j.id}"><span>${j.ic}</span>${j.nom}</button>`).join('');

  // ---------- bàn của tôi ----------
  const B = creerBanBai();
  const ban = new THREE.Group(); ban.scale.setScalar(UNITE); ban.visible = false; ban.add(B.grp); scene.add(ban);
  let T = null;            // { id, chu, jeu, ghe: [{u, nom, cfg}], etat, diem: [...], van, nhat }
  let toi = 0, actif = false, ver = 0, sel = new Set(), sapXepPhom = false;
  const M = () => MOTEURS[T.jeu];
  const chuBan = () => !T?.id || T.chu === moiUid();
  const laMay = g => T.ghe[g]?.u === 'may';
  const tenG = g => (g === toi ? 'Bạn' : T.ghe[g]?.nom || '?');

  function gheMoi(n, giu = []) {   // n ghế : tôi + người đã có + máy
    const ghe = [{ u: moiUid(), nom: MU()?.nom || 'Bạn', cfg: cfgCua() }];
    for (const x of giu) if (ghe.length < n && x.u !== moiUid() && x.u !== 'may') ghe.push(x);
    let k = 0; while (ghe.length < n) { const m = MAY[k++ % MAY.length]; ghe.push({ u: 'may', nom: m.nom, cfg: m.cfg }); }
    return ghe;
  }
  const cfgCua = () => { const c = MU()?.cfgPublic?.() || structuredClone(lireConfig()); delete c.visage; return c; };

  // ---------- ván mới ----------
  function vanMoi() {
    const n = T.ghe.length, opts = {};
    const cu = T.etat;
    if (cu?.fin && cu.game === T.jeu) {
      if (T.jeu === 'poker') { opts.diem = cu.diem; opts.nut = (cu.nut + 1) % n; }
      else if (cu.fin.hang?.length) opts.nhatTruoc = cu.fin.hang[0];
    }
    if (T.jeu === 'poker' && !opts.diem && T.diemPoker?.length === n) opts.diem = T.diemPoker;
    T.etat = M().moi(n, opts, (Math.random() * 2 ** 32) >>> 0);
    T.van = (T.van || 0) + 1; T.daTinh = false;
    sel.clear(); $('bKet').classList.add('cache'); $('bMenu').classList.add('cache');
    apres(true);
  }
  // sau mỗi thay đổi (chủ bàn) : vẽ, ghi lên mạng, cho máy đi
  function apres(publier = true) {
    const s = T.etat;
    if (s.log.length > 80) s.log.splice(0, s.log.length - 80);
    if (s.fin && !T.daTinh) {   // cộng điểm cả buổi
      T.daTinh = true;
      T.diem = T.diem?.length === s.n ? T.diem : Array(s.n).fill(0);
      if (s.game === 'poker') T.diemPoker = s.diem.slice();
      else { const D = { 2: [1, -1], 3: [2, 0, -2], 4: [3, 1, -1, -3] }[s.n]; s.fin.hang.forEach((g, k) => { T.diem[g] += D[k] ?? 0; }); }
    }
    ver++;
    if (publier && T.id && chuBan()) ghiMang();
    sauver();
    ve(); lenLich();
  }
  function sauver() {
    if (T?.id && !chuBan()) return;
    if (!T) { localStorage.removeItem(CLE + '-ban'); return; }
    localStorage.setItem(CLE + '-ban', JSON.stringify({ jeu: T.jeu, n: T.ghe.length, etat: T.etat, diem: T.diem, van: T.van, diemPoker: T.diemPoker }));
  }

  // ---------- chủ bàn : áp nước đi ----------
  function apDung(g, a) {
    if (!T?.etat) return false;
    try { T.etat = M().choi(T.etat, g, a); }
    catch (e) { if (g === toi) bao(e.message, '', 1.8); return false; }
    son(a.t);
    apres(true);
    return true;
  }
  // người chơi bấm : chủ bàn áp luôn, người khác gửi cho chủ bàn
  function gui(a) {
    if (!T?.etat) return;
    if (chuBan()) { if (apDung(toi, a)) sel.clear(); ve(); return; }
    // kiểm tra trước ở máy mình cho nhanh
    try { M().choi(T.etat, toi, a); } catch (e) { bao(e.message, '', 1.8); return; }
    R().push(`parties/${T.id}/act`, { u: moiUid(), g: toi, a: JSON.stringify(a), t: R().heure() });
    sel.clear(); choGui = true; ve();
  }
  let choGui = false;

  // ---------- máy đi (chỉ chủ bàn) ----------
  let tMay = 0, tBat = 0, batSo = -1, verLich = -1;
  function lenLich() {
    clearTimeout(tMay);
    if (!T?.etat || !chuBan() || T.etat.fin) return;
    const s = T.etat, qui = M().ai(s), v = ver;
    const [a, b] = TRE[T.jeu];
    if (s.game === 'bocphet' && s.pha === 'bat') {
      if (batSo !== s.so) { batSo = s.so; clearTimeout(tBat); tBat = setTimeout(() => { if (T?.etat?.pha === 'bat' && T.etat.so === batSo) apDung(-1, { t: 'het' }); }, 5000); }
      const may = qui.filter(laMay);
      if (!may.length) return;
      const g = may[0];
      tMay = setTimeout(() => { if (ver !== v || !T?.etat) return; apDung(g, M().may(T.etat, g)); }, 600 + Math.random() * 1600);
      return;
    }
    if (!qui.length) return;
    if (!laMay(qui[0])) {   // người thật : bàn có hai người trở lên mà để quá 45 giây thì máy đánh giúp (ván khỏi bị treo)
      if (T.ghe.filter(x => x.u !== 'may').length < 2) return;
      const g = qui[0];
      tMay = setTimeout(() => {
        if (ver !== v || !T?.etat || T.etat.fin) return;
        bao('Quá 45 giây: máy đánh giúp ' + tenG(g), '', 2.5);
        let a1; try { a1 = M().may(T.etat, g); } catch (e) { return; }
        if (!apDung(g, a1)) { const h = M().hanhDong(T.etat, g); if (h.includes('bo')) apDung(g, { t: 'bo' }); else if (h.includes('thoi')) apDung(g, { t: 'thoi' }); }
      }, 45000);
      return;
    }
    const g = qui[0];
    tMay = setTimeout(() => {
      if (ver !== v || !T?.etat || T.etat.fin) return;
      let a1; try { a1 = M().may(T.etat, g); } catch (e) { console.warn(e); return; }
      if (!apDung(g, a1)) { const h = M().hanhDong(T.etat, g); if (h.includes('bo')) apDung(g, { t: 'bo' }); else if (h.includes('thoi')) apDung(g, { t: 'thoi' }); }
    }, a + Math.random() * (b - a));
    verLich = v;
  }

  // ---------- giao diện ----------
  let tMsg = 0;
  function bao(txt, sous = '', duree = 2) {
    const m = $('bMsg'); m.innerHTML = esc(txt) + (sous ? `<small>${esc(sous)}</small>` : ''); m.style.opacity = 1;
    clearTimeout(tMsg); if (duree) tMsg = setTimeout(() => { m.style.opacity = 0; }, duree * 1000);
  }
  const laH = (id, w, cls = '', data = '', st = '') => `<div class="bl ${cls}" ${data} style="${st}${styleLa(id, w)}"></div>`;
  function ve() {
    if (!T) return;
    const s = T.etat;
    const nh = T.ghe.filter(x => x.u !== 'may').length;
    $('bTitre').textContent = DS.find(j => j.id === T.jeu).ngan + (nh > 1 ? ' · ' + nh + ' người' : '');
    // 3D
    B.majNguoi(ctx.AV.lib, T.ghe.map(x => ({ cfg: x.cfg, nom: x.nom })), toi);
    if (s) { const v = viTri(s, toi); B.majLa(v.la); B.majJetons(v.jetons); } else { B.majLa([]); B.majJetons([]); }
    if (!s) { $('bTour').querySelector?.('span'); $('bTour').textContent = 'Chưa chia bài'; $('bTay').innerHTML = ''; $('bNut').innerHTML = ''; $('bBan').innerHTML = ''; veGhe(); return; }
    const qui = M().ai(s), luotToi = qui.includes(toi);
    $('bTour').textContent = s.fin ? 'Hết ván' : luotToi ? (s.game === 'bocphet' && s.pha === 'bat' ? 'Bắt hay tin?' : 'Lượt bạn') : 'Lượt ' + qui.map(tenG).join(', ');
    $('bTour').className = 'pill' + (luotToi && !s.fin ? ' toi' : '');
    veGhe(); veBan(); veTay(); veNut(); veLog();
    if (s.fin && !$('bKet').dataset.van?.startsWith(T.van + ':')) setTimeout(() => moKet(), s.game === 'poker' ? 1400 : 900);
    // lượt mình : nhắc
    if (luotToi && !s.fin && luotDaBao !== ver) { luotDaBao = ver; if (!document.hasFocus?.() || true) son('luot'); }
  }
  let luotDaBao = -1;
  function veGhe() {
    const s = T.etat, n = T.ghe.length;
    for (const o of [1, 2, 3]) { const e = $('bG' + o); e.style.display = 'none'; }
    T.ghe.forEach((x, g) => {
      if (g === toi) return;
      const o = oCua(g, toi, n), e = $('bG' + o); if (!e) return;
      e.style.display = '';
      const qui = s ? M().ai(s) : [];
      let info = '';
      if (s) {
        const so = s.tay[g]?.length ?? 0;
        if (s.game === 'poker') info = `${s.diem[g]} điểm${s.cuoc[g] ? ' · cược ' + s.cuoc[g] : ''}${s.bo[g] ? ' · bỏ bài' : s.allin[g] ? ' · tất tay' : ''}${s.fin?.mo?.[g] ? ' · ' + s.fin.mo[g] : ''}`;
        else info = `${so} lá`;
        if (s.game === 'tienlen' && s.bo?.[g] && !s.fin) info += ' · bỏ lượt';
        if (s.game === 'tienlen' && s.xong?.includes(g)) info = ['Nhất', 'Nhì', 'Ba'][s.xong.indexOf(g)] || 'Hết bài';
        if (s.game === 'tan') { if (g === s.cong && !s.fin) info += ' · đánh'; if (g === s.do && !s.fin) info += ' · đỡ'; if (s.xong.includes(g)) info = 'Hết bài'; }
        if (s.game === 'phom') { info += ` · ${s.rac[g].length + (s.phom[g] ? 0 : 0)} lá đã đánh`; if (s.an[g].length) info += ` · ăn ${s.an[g].length}`; if (s.phom[g]) info += s.phom[g].length ? ' · đã hạ' : ' · móm'; }
      }
      const tong = T.diem?.[g];
      e.className = 'bGhe o' + o + (qui.includes(g) && !s?.fin ? ' luot' : '');
      e.innerHTML = `<b>${esc(x.nom)}</b>${x.u === 'may' ? ' 🤖' : ''}<small>${info}${tong != null && T.jeu !== 'poker' ? ` · tổng ${tong > 0 ? '+' : ''}${tong}` : ''}</small>`;
    });
  }
  function veLog() {
    const s = T.etat, L = s.log.slice(-5);
    $('bLog').innerHTML = L.map(l => `<div>${l.g >= 0 ? `<b>${esc(tenG(l.g))}</b> ` : ''}${esc(l.txt)}</div>`).join('');
  }
  // ---------- cầm bài ----------
  function tayToi() {
    const s = T.etat; let t = (s.tay[toi] || []).slice();
    if (s.game === 'phom' && sapXepPhom) {
      const x = xepPhom(t, s.an[toi]); if (x) t = x.phom.flat().concat(x.rac);
    }
    return t;
  }
  function veTay() {
    const s = T.etat, t = tayToi(), el = $('bTay');
    const larg = Math.min(innerWidth - 24, 980), n = Math.max(1, t.length);
    const w = Math.max(46, Math.min(86, innerWidth < 700 ? 64 : 86));
    const buoc = Math.min(w + 4, (larg - w) / Math.max(1, n - 1));
    const trongPhom = new Set(), an = new Set(s.game === 'phom' ? s.an[toi] : []);
    if (s.game === 'phom' && !s.phom[toi]) { const x = xepPhom(s.tay[toi], s.an[toi]); if (x) x.phom.flat().forEach(c => trongPhom.add(c)); }
    const moi = s.game === 'phom' && s.vuaBoc?.g === toi ? s.vuaBoc.c : null;
    el.style.width = (w + buoc * (n - 1)) + 'px'; el.style.height = (w * 1.4 + 18) + 'px';
    el.innerHTML = t.map((c, i) => laH(c, w, (sel.has(c) ? 'sel ' : '') + (trongPhom.has(c) ? 'phom ' : '') + (an.has(c) ? 'an ' : '') + (c === moi ? 'moi ' : ''), `data-c="${c}"`, `left:${i * buoc}px;`)).join('');
    $('bToi').innerHTML = s.game === 'poker' ? `Bạn: <b>${s.diem[toi]}</b> điểm${s.cuoc[toi] ? ' · đã cược ' + s.cuoc[toi] : ''}${s.bo[toi] ? ' · đã bỏ bài' : ''}`
      : `${t.length} lá${T.diem ? ` · tổng điểm buổi này: ${T.diem[toi] > 0 ? '+' : ''}${T.diem[toi]}` : ''}${s.game === 'phom' && !s.phom[toi] ? ` · rác: ${xepPhom(s.tay[toi], s.an[toi])?.diem ?? '?'} điểm` : ''}`;
  }
  $('bTay').addEventListener('click', e => {
    const d = e.target.closest('.bl'); if (!d || !T?.etat) return;
    const c = +d.dataset.c, s = T.etat;
    const mot = (s.game === 'phom') || (s.game === 'tan' && s.pha === 'do' && s.do === toi);
    if (mot) { const co = sel.has(c); sel.clear(); if (!co) sel.add(c); }
    else if (sel.has(c)) sel.delete(c); else sel.add(c);
    if (s.game === 'poker') sel.clear();
    son('chon'); veTay(); veNut();
  });
  // ---------- bàn (2D, phía trên tay) ----------
  function veBan() {
    const s = T.etat, el = $('bBan'); let h = '';
    if (s.game === 'tienlen') {
      if (s.ban) { const ng = s.nguoiBan; h = `<span class="lb">${esc(tenG(ng))}: ${esc(tenBo(s.ban))}</span>` + s.banLa.map(c => laH(c, 46)).join(''); }
      else if (!s.fin) h = `<span class="lb">${esc(tenG(s.luot))} cầm cái (đánh gì cũng được)${s.dau && !s.so ? ' · ván đầu: phải có lá ' + ten(s.laDau) : ''}</span>`;
    } else if (s.game === 'tan') {
      h = `<span class="lb">Chủ: <b class="${s.chu >= 2 ? 'do' : ''}">${CHAT[s.chu]}</b> · nọc ${s.noc.length} lá</span>` + (s.noc.length ? laH(s.noc[0], 34, 'chu') : '');
      h += s.ban.map(p => `<span class="cap ${p.c == null ? 'chua' : ''}" data-d="${p.d}">${laH(p.d, 46)}${p.c != null ? laH(p.c, 46, 'dc') : ''}</span>`).join('');
      if (!s.ban.length && !s.fin) h += `<span class="lb">${esc(tenG(s.cong))} đánh, ${esc(tenG(s.do))} đỡ</span>`;
    } else if (s.game === 'phom') {
      if (s.laCho) h += `<span class="lb">${esc(tenG(s.laCho.g))} vừa đánh</span>` + laH(s.laCho.c, 46, s.pha === 'boc' && s.luot === toi && M().anDuoc(s, toi) ? 'anDuoc' : '');
      h += `<span class="lb">Nọc: ${s.noc.length} lá · vòng ${Math.min(4, Math.max(...s.soDanh) + (s.pha === 'danh' ? 1 : 1))}/4</span>`;
      if (s.phom[toi]?.length) h += `<span class="lb">Phỏm đã hạ:</span>` + s.phom[toi].map(p => `<span class="cap">${p.map(c => laH(c, 30)).join('')}</span>`).join('');
    } else if (s.game === 'bocphet') {
      const tong = s.chong.reduce((a, p) => a + p.la.length, 0);
      if (s.khai != null) h += `<span class="lb">Đang khai: <b>con ${TEN_SO[s.khai]}</b> · chồng ${tong} lá</span>`;
      if (s.cuoi) h += `<span class="lb">${esc(tenG(s.cuoi.g))} úp ${s.cuoi.n} lá: « ${s.cuoi.n} con ${TEN_SO[s.khai]} »</span>` + Array(s.cuoi.n).fill(0).map(() => laH(null, 40)).join('');
      if (s.lat && s.lat.so === s.so) h += `<span class="lb">${esc(tenG(s.lat.boi))} lật bài của ${esc(tenG(s.lat.g))}: ${s.lat.sai ? 'nói dối!' : 'nói thật'}</span>` + s.lat.la.map(c => laH(c, 40, gia(c) !== s.lat.khai ? 'sai' : '')).join('');
      if (s.khai == null && !s.fin && !s.lat) h += `<span class="lb">${esc(tenG(s.luot))} cầm cái</span>`;
    } else if (s.game === 'poker') {
      const noi = s.tong.reduce((a, b) => a + b, 0);
      h += `<span class="lb">Nồi: <b>${noi}</b>${s.cuocMax ? ' · mức cược ' + s.cuocMax : ''} · ${{ preflop: 'chưa lật', flop: 'flop', turn: 'turn', river: 'river', xong: 'mở bài' }[s.vong]}</span>`;
      h += s.ban.map(c => laH(c, 50)).join('') + Array(5 - s.ban.length).fill(0).map(() => '<span class="vide"></span>').join('');
    }
    el.innerHTML = h;
  }
  $('bBan').addEventListener('click', e => {   // tấn : bấm lá đánh để đỡ bằng lá đang chọn
    const cap = e.target.closest('.cap.chua'); if (!cap || !T?.etat || T.etat.game !== 'tan') return;
    const c = [...sel][0]; if (c == null) { bao('Chọn một lá trên tay để đỡ', '', 1.5); return; }
    gui({ t: 'chan', d: +cap.dataset.d, c });
  });
  // ---------- nút bấm ----------
  let khaiChon = null, toMuc = 0;
  function veNut() {
    const s = T.etat, el = $('bNut'), L = [];
    const h = M().hanhDong(s, toi), c = [...sel];
    const nut = (txt, f, cls = '', dis = false) => L.push({ txt, f, cls, dis });
    if (s.fin) { el.innerHTML = ''; return; }
    if (choGui) { el.innerHTML = '<span class="lb">Đang gửi…</span>'; return; }
    if (s.game === 'tienlen' && h.length) {
      const loi = c.length ? M().kiemTra(s, toi, c) : 'Chọn lá để đánh';
      nut(c.length && !loi ? 'Đánh ' + tenBo(boCua(c)) : 'Đánh', () => gui({ t: 'danh', la: c }), 'vert', !!loi);
      if (h.includes('bo')) nut('Bỏ lượt', () => gui({ t: 'bo' }));
      nut('Gợi ý', () => { const a = M().may(s, toi); sel.clear(); if (a.t === 'danh') a.la.forEach(x => sel.add(x)); else bao('Nên bỏ lượt', '', 1.2); veTay(); veNut(); }, 'ghost');
      if (c.length && loi && loi !== 'Chọn lá để đánh') L.push({ lb: loi });
    } else if (s.game === 'tan' && h.length) {
      if (h.includes('chan')) {
        nut('Đỡ', () => {
          const x = c[0]; if (x == null) { bao('Chọn một lá để đỡ, rồi bấm lá cần đỡ trên bàn', '', 2); return; }
          const p = s.ban.filter(p => p.c == null).find(p => M().chanDuoc(s, p.d, x));
          if (!p) { bao(ten(x) + ' không đỡ được lá nào', '', 1.6); return; }
          gui({ t: 'chan', d: p.d, c: x });
        }, 'vert', !c.length);
        nut('Ôm bài', () => gui({ t: 'om' }), 'rouge');
      }
      if (h.includes('danh')) {
        const loi = c.length ? M().kiemTraDanh(s, toi, c) : null;
        nut(s.pha === 'danh' ? 'Đánh' : 'Đánh thêm', () => gui({ t: 'danh', la: c }), 'vert', !c.length || !!loi);
        if (loi) L.push({ lb: loi });
      }
      if (h.includes('thoi')) nut(s.pha === 'om' ? 'Thôi (cho ôm)' : 'Thôi', () => gui({ t: 'thoi' }));
      if (h.includes('doi2')) nut('Đổi 2 chủ', () => gui({ t: 'doi2' }), 'ghost');
    } else if (s.game === 'phom') {
      if (h.includes('boc')) nut('Bốc', () => gui({ t: 'boc' }), 'vert');
      if (h.includes('an')) nut('Ăn ' + ten(s.laCho.c), () => gui({ t: 'an' }), 'or');
      if (h.includes('ha')) nut('Hạ phỏm', () => gui({ t: 'ha' }), 'vert');
      if (h.includes('u')) nut('Ù !', () => gui({ t: 'u' }), 'or');
      if (h.includes('danh')) { const loi = c.length ? M().kiemTraDanh(s, toi, c[0]) : null; nut(c.length ? 'Đánh ' + ten(c[0]) : 'Đánh (chọn 1 lá)', () => gui({ t: 'danh', c: c[0] }), 'vert', !c.length || !!loi); if (loi) L.push({ lb: loi }); }
      nut(sapXepPhom ? 'Xếp theo số' : 'Xếp theo phỏm', () => { sapXepPhom = !sapXepPhom; veTay(); veNut(); }, 'ghost');
    } else if (s.game === 'bocphet') {
      if (h.includes('bat')) {
        nut('🤥 Bốc phét! (lật)', () => gui({ t: 'bat' }), 'rouge gros');
        nut('Tin', () => gui({ t: 'khong' }));
      } else if (h.includes('danh')) {
        if (s.khai == null) {
          if (khaiChon == null && c.length) khaiChon = gia(c[0]);
          L.push({ khai: true });
          nut(c.length && khaiChon ? `Úp ${c.length} lá: « ${c.length} con ${TEN_SO[khaiChon]} »` : 'Chọn lá và số để khai', () => { gui({ t: 'danh', la: c, khai: khaiChon }); khaiChon = null; }, 'vert', !c.length || c.length > 4 || !khaiChon);
        } else nut(c.length ? `Úp ${c.length} lá: « ${c.length} con ${TEN_SO[s.khai]} »` : `Chọn 1–4 lá (khai con ${TEN_SO[s.khai]})`, () => gui({ t: 'danh', la: c }), 'vert', !c.length || c.length > 4);
        if (h.includes('bo')) nut('Bỏ lượt', () => gui({ t: 'bo' }));
      }
    } else if (s.game === 'poker' && h.length) {
      const ct = M().canTheo(s, toi), mn = M().toToiThieu(s, toi), mx = s.cuoc[toi] + s.diem[toi];
      if (toMuc < mn || toMuc > mx) toMuc = mn;
      nut('Bỏ bài', () => gui({ t: 'bo' }), 'rouge');
      nut(ct ? 'Theo ' + ct : 'Xem', () => gui({ t: 'theo' }), 'vert');
      if (h.includes('to')) L.push({ to: { mn, mx } });
      if (h.includes('to')) nut('Tố lên ' + toMuc, () => gui({ t: 'to', muc: toMuc }), 'or');
      nut('Tất tay (' + mx + ')', () => gui({ t: 'allin' }), 'ghost');
    }
    el.innerHTML = '';
    for (const x of L) {
      if (x.lb) { const sp = document.createElement('span'); sp.className = 'lb loi'; sp.textContent = x.lb; el.appendChild(sp); continue; }
      if (x.khai) {
        const d = document.createElement('span'); d.className = 'khai';
        d.innerHTML = 'Khai: ' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(v => `<button type="button" data-v="${v}" class="${v === khaiChon ? 'on' : ''}">${TEN_SO[v]}</button>`).join('');
        d.onclick = e => { const b = e.target.closest('button'); if (!b) return; khaiChon = +b.dataset.v; veNut(); };
        el.appendChild(d); continue;
      }
      if (x.to) {
        const r = document.createElement('input'); r.type = 'range'; r.min = x.to.mn; r.max = x.to.mx; r.step = 10; r.value = toMuc; r.className = 'to';
        r.oninput = () => { toMuc = Math.round(+r.value / 10) * 10; if (toMuc < x.to.mn) toMuc = x.to.mn; const b = el.querySelector('button.or'); if (b) b.textContent = 'Tố lên ' + toMuc; };
        el.appendChild(r); continue;
      }
      const b = document.createElement('button'); b.type = 'button'; b.textContent = x.txt; b.className = x.cls; b.disabled = x.dis; b.onclick = x.f; el.appendChild(b);
    }
    if (!L.length) { const sp = document.createElement('span'); sp.className = 'lb'; sp.textContent = M().ai(s).length ? 'Chờ ' + M().ai(s).map(tenG).join(', ') + '…' : ''; el.appendChild(sp); }
  }
  // ---------- hết ván ----------
  function moKet() {
    const s = T.etat; if (!s?.fin) return;
    $('bKet').dataset.van = T.van + ':' + ver;
    const f = s.fin, L = $('bKetL'); L.innerHTML = '';
    let titre = '';
    const nhat = f.hang[0];
    if (s.game === 'poker') titre = f.thang.includes(toi) ? 'Bạn ăn nồi! 🎉' : (f.thang.map(tenG).join(', ') + ' ăn nồi');
    else if (s.game === 'tan') titre = f.thua === toi ? 'Bạn thua (còn bài cuối cùng)' : f.thua < 0 ? 'Hòa' : 'Bạn không thua! ' + tenG(f.thua) + ' thua';
    else titre = nhat === toi ? 'Bạn về nhất! 🎉' : tenG(nhat) + ' về nhất';
    $('bKetT').textContent = titre;
    f.hang.forEach((g, k) => {
      const li = document.createElement('li');
      let d = '';
      if (s.game === 'tienlen') { const p = (f.phat || []).filter(x => x.g === g).map(x => x.txt); d = (f.ly && k === 0 ? f.ly : '') + (p.length ? ' · ' + p.join(', ') : '') + (s.tay[g].length ? ` · còn ${s.tay[g].length} lá` : ''); }
      else if (s.game === 'phom') d = f.u === g ? 'Ù' : f.mom.includes(g) ? 'Móm' : f.diem[g] + ' điểm' + (f.bian[g] ? ` · bị ăn ${f.bian[g]} lá` : '') + (f.chot.includes(g) ? ' · bị ăn chốt' : '');
      else if (s.game === 'tan') d = g === f.thua ? 'thua' : 'hết bài';
      else if (s.game === 'bocphet') d = k === 0 ? 'hết bài' : `còn ${f.con[g]} lá`;
      else if (s.game === 'poker') d = `${f.lai[g] >= 0 ? '+' : ''}${f.lai[g]} điểm${f.mo[g] ? ' · ' + f.mo[g] : ''}${s.bo[g] ? ' · bỏ bài' : ''} → ${s.diem[g]}`;
      li.innerHTML = `<b>${esc(tenG(g))}</b> <small>${esc(d)}</small>`;
      if (g === toi) li.className = 'toi';
      L.appendChild(li);
    });
    $('bKetN').textContent = s.game === 'poker' ? 'Điểm mang sang ván sau (chỉ là điểm chơi, không có tiền).' : T.diem ? 'Tổng điểm buổi này: ' + T.ghe.map((x, g) => `${g === toi ? 'Bạn' : x.nom} ${T.diem[g] > 0 ? '+' : ''}${T.diem[g]}`).join(' · ') : '';
    $('bKet').classList.remove('cache');
  }
  $('bVanMoi').addEventListener('click', () => {
    $('bKet').classList.add('cache');
    if (chuBan()) vanMoi(); else R().push(`parties/${T.id}/act`, { u: moiUid(), g: toi, a: JSON.stringify({ t: 'vanmoi' }), t: R().heure() });
  });
  $('bKetX').addEventListener('click', () => $('bKet').classList.add('cache'));
  $('bKetMenu').addEventListener('click', () => { $('bKet').classList.add('cache'); moMenu(); });

  // ---------- menu ----------
  function moMenu() {
    if (T?.id && !chuBan()) { bao('Chỉ chủ bàn (' + (T.ghe.find(x => x.u === T.chu)?.nom || '?') + ') đổi được game', '', 2.5); return; }
    majMenu(); $('bMenu').classList.remove('cache');
  }
  function majMenu() {
    for (const b of $('bJeux').querySelectorAll('button')) b.classList.toggle('on', b.dataset.j === reg.jeu);
    for (const b of $('bSoN').querySelectorAll('button')) b.classList.toggle('on', +b.dataset.n === reg.n);
    $('bLuatTxt').textContent = MOTEURS[reg.jeu].aide;
    const nguoi = T ? T.ghe.filter(x => x.u !== 'may' && x.u !== moiUid()) : [];
    $('bNguoiL').innerHTML = nguoi.length ? 'Đang ngồi cùng: ' + nguoi.map(x => '<b>' + esc(x.nom) + '</b>').join(', ') : '';
    $('bGo').textContent = T?.etat && !T.etat.fin && T.jeu === reg.jeu && T.ghe.length === reg.n ? 'Chơi tiếp' : 'Chia bài';
  }
  $('bJeux').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; reg.jeu = b.dataset.j; sauverReg(); majMenu(); });
  $('bSoN').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const nguoi = T ? T.ghe.filter(x => x.u !== 'may').length : 1;
    if (+b.dataset.n < nguoi) { bao('Đang có ' + nguoi + ' người ngồi', '', 2); return; }
    reg.n = +b.dataset.n; sauverReg(); majMenu();
  });
  $('bGo').addEventListener('click', () => {
    $('bMenu').classList.add('cache');
    if (T.etat && !T.etat.fin && T.jeu === reg.jeu && T.ghe.length === reg.n) { ve(); lenLich(); return; }
    const doi = T.jeu !== reg.jeu || T.ghe.length !== reg.n;
    if (doi) { T.jeu = reg.jeu; T.ghe = gheMoi(reg.n, T.ghe); toi = T.ghe.findIndex(x => x.u === moiUid()); T.etat = null; T.diem = null; T.diemPoker = null; T.van = 0; }
    vanMoi();
  });
  $('bMenuB').addEventListener('click', moMenu);
  for (const id of ['bLever', 'bLever2']) $(id).addEventListener('click', () => sortir());
  $('bLuatB').addEventListener('click', () => { bao(M().aide || MOTEURS[T.jeu].aide, '', 12); });
  $('bjSon').addEventListener('click', () => { reg.son = !reg.son; sauverReg(); $('bjSon').textContent = reg.son ? '🔊' : '🔇'; });
  $('bjSon').textContent = reg.son ? '🔊' : '🔇';

  // ---------- son ----------
  let actx = null;
  function son(type) {
    if (!reg.son) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime;
      if (type === 'luot') {
        const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(740, t); o.frequency.setValueAtTime(988, t + 0.09);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.32); return;
      }
      // tiếng lá bài : bruit court
      const n = actx.sampleRate * 0.08, buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * (type === 'chon' ? 0.004 : 0.018)));
      const src = actx.createBufferSource(); src.buffer = buf;
      const f = actx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = type === 'chon' ? 3000 : 1200;
      const g = actx.createGain(); g.gain.value = type === 'chon' ? 0.25 : 0.6;
      src.connect(f).connect(g).connect(actx.destination); src.start(t);
    } catch (e) { /* pas de son */ }
  }

  // ---------- caméra ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.minDistance = 0.3; controls.maxDistance = 3.5; controls.maxPolarAngle = 1.5; controls.enablePan = false;
  controls.target.set(0, Y_BAN, -0.02);
  let modeVue = 'siege';
  function majCam() { controls.update(); camera.lookAt(ban.localToWorld(controls.target.clone())); }
  function vue() {
    const k = camera.aspect < 1.1 ? Math.min(2, 0.95 / camera.aspect) : 1;
    const pos = modeVue === 'siege' ? new THREE.Vector3(0, Y_BAN + 0.78, 0.98) : modeVue === 'dessus' ? new THREE.Vector3(0, Y_BAN + 1.25, 0.32) : new THREE.Vector3(1.4, 1.7, 2.0);
    controls.target.set(0, Y_BAN, modeVue === 'siege' ? 0.16 : 0.12);   // la main (en bas de l'écran) cache le bas : on vise un peu devant
    pos.sub(controls.target).multiplyScalar(k).add(controls.target);
    camera.position.copy(pos); majCam();
  }
  $('bjVue').addEventListener('click', () => { modeVue = { siege: 'dessus', dessus: 'loin', loin: 'siege' }[modeVue]; vue(); });

  // ---------- đặt bàn, ngồi, đứng dậy ----------
  function placeLibre(centre) {
    const o = ctx.versHammer(centre); let mini = 9;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, d = 1.1 * UNITE;
      const t = ctx.trace([o[0], o[1], o[2] + 22], [o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d, o[2] + 22], [2, 2, 10]);
      mini = Math.min(mini, t.start ? 0 : t.frac * 1.1);
    }
    return mini;
  }
  function poserBan(pieds, yaw) {
    const f = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const centre = pieds.clone().addScaledVector(f, (SIEGE + 0.1) * UNITE);
    if (placeLibre(centre) < 0.85) return false;
    ban.position.copy(centre); ban.rotation.set(0, yaw - Math.PI / 2, 0); ban.updateMatrixWorld(true);
    return true;
  }
  function sAsseoir() {
    actif = true; document.body.classList.add('baiOn');
    ctx.camMetres(true);
    rig.position.copy(ban.position); rig.quaternion.copy(ban.quaternion); rig.scale.setScalar(UNITE); rig.updateMatrixWorld(true);
    camera.rotation.set(0, 0, 0);
    controls.enabled = true; modeVue = 'siege'; vue();
    ban.visible = true;
  }
  // entrer : poser une table devant soi (solo + máy), ou reprendre la dernière
  function entrer(pieds, yaw) {
    if (actif) return 'ok';
    if (!poserBan(pieds, yaw)) return 'etroit';
    let sv = null; try { sv = JSON.parse(localStorage.getItem(CLE + '-ban') || 'null'); } catch { sv = null; }
    T = { id: null, chu: null, jeu: reg.jeu, ghe: gheMoi(reg.n), etat: null, diem: null, van: 0 };
    toi = 0;
    if (sv?.etat && !sv.etat.fin && MOTEURS[sv.jeu] && sv.n >= 2 && sv.n <= 4 && sv.etat.n === sv.n) {
      Object.assign(T, { jeu: sv.jeu, ghe: gheMoi(sv.n), etat: sv.etat, diem: sv.diem, van: sv.van || 1, diemPoker: sv.diemPoker });
      reg.jeu = sv.jeu; reg.n = sv.n;
    }
    sAsseoir(); ve();
    publierBan();
    if (!T.etat) moMenu(); else { bao('Chơi tiếp ván trước', '', 1.5); lenLich(); }
    return 'ok';
  }
  function sortir() {
    if (!actif) return;
    clearTimeout(tMay); clearTimeout(tBat);
    actif = false; controls.enabled = false; document.body.classList.remove('baiOn');
    for (const id of ['bMenu', 'bKet', 'bMoiBox']) $(id).classList.add('cache');
    const p = ban.localToWorld(new THREE.Vector3(0.55, 0, SIEGE + 0.45));
    const regard = ban.localToWorld(new THREE.Vector3(0, 0, 0)).sub(p);
    roiBan();
    ban.visible = false; B.liberer();
    ctx.retour(p, Math.atan2(-regard.z, regard.x));
  }
  // rời bàn qua mạng : chủ bàn chuyển bàn cho người khác (hoặc dọn bàn) ; người khác báo cho chủ bàn để máy ngồi thay
  function roiBan() {
    const r = R();
    if (T?.id && r) {
      const id = T.id;
      if (chuBan()) {
        const con = T.ghe.filter(x => x.u !== 'may' && x.u !== moiUid() && MU()?.present(x.u));
        if (con.length) {
          T.ghe[toi] = { u: 'may', nom: MAY[0].nom, cfg: MAY[0].cfg };
          r.annulerAuDepart?.('parties/' + id);
          r.update('parties/' + id, { chu: con[0].u, gheJ: JSON.stringify(T.ghe), ['joueurs/' + moiUid()]: null, t: r.heure() });
        } else r.remove('parties/' + id);
      } else r.push(`parties/${id}/act`, { u: moiUid(), g: toi, a: JSON.stringify({ t: 'roi' }), t: r.heure() });
      stopAct?.(); stopAct = null;
    }
    T = null; MU()?.publier?.(true);
  }

  // ---------- mạng ----------
  let stopAct = null, dernierEtatJ = '';
  // ghi bàn của tôi lên mạng (chủ bàn), để người khác thấy và xin vào
  function publierBan() {
    const r = R(); if (!r || !T) return;
    if (!T.id) {
      const c = ctx.versHammer(ban.position);
      T.id = r.push('parties', { type: 'bai', jeu: T.jeu, chu: moiUid(), joueurs: { [moiUid()]: true }, centre: c.map(v => Math.round(v * 10) / 10), rot: ban.rotation.y,
        gheJ: JSON.stringify(T.ghe), etat: T.etat ? JSON.stringify(T.etat) : '', v: VERSION, t: r.heure() });
      T.chu = moiUid();
      r.supprimerAuDepart('parties/' + T.id);
      ecouterAct();
    }
    MU()?.publier?.(true);
  }
  function ghiMang() {
    const r = R(); if (!r || !T?.id) return;
    const j = JSON.stringify(T.etat);
    r.update('parties/' + T.id, { jeu: T.jeu, etat: j, gheJ: JSON.stringify(T.ghe), diemJ: JSON.stringify(T.diem || null), van: T.van || 0, t: r.heure() });
  }
  function ecouterAct() {
    stopAct?.();
    const id = T.id;
    stopAct = R().ecouter(`parties/${id}/act`, { ajout: (k, d) => {
      if (!T || T.id !== id || !chuBan() || !d) return;
      R().remove(`parties/${id}/act/${k}`);
      let a; try { a = JSON.parse(d.a); } catch { return; }
      const g = T.ghe.findIndex(x => x.u === d.u);
      if (g < 0) return;
      if (a.t === 'roi') { T.ghe[g] = { u: 'may', ...MAY[g % MAY.length] }; R().update('parties/' + id, { ['joueurs/' + d.u]: null }); bao(d.u === moiUid() ? '' : (T.ghe[g].nom + ' ngồi thay'), '', 2); apres(true); return; }
      if (a.t === 'vanmoi') { if (T.etat?.fin) vanMoi(); return; }
      apDung(g, a);
    } });
  }
  // multi.js gọi khi một bàn bài trên mạng thay đổi (của mình hoặc của người khác)
  function majTable(id, d) {
    if (T?.id === id) {
      if (!d) {   // bàn bị xóa (chủ bàn mất kết nối) : chơi tiếp với máy, bàn mới của mình
        if (!actif) return;
        T.ghe = T.ghe.map((x, g) => (x.u === 'may' || g === toi ? x : { u: 'may', ...MAY[g % MAY.length] }));
        T.id = null; T.chu = null; stopAct?.(); stopAct = null;
        bao('Chủ bàn mất kết nối: bạn chơi tiếp với máy', '', 3.5);
        publierBan(); apres(true); return;
      }
      choGui = false;
      if (d.chu && d.chu !== T.chu) {   // đổi chủ bàn
        T.chu = d.chu;
        if (chuBan()) {   // tôi nhận bàn : lấy ghế + ván mới nhất từ mạng, rồi cho máy đi tiếp
          try { if (d.gheJ) T.ghe = JSON.parse(d.gheJ); if (d.etat) T.etat = JSON.parse(d.etat); T.diem = JSON.parse(d.diemJ || 'null'); } catch {}
          toi = Math.max(0, T.ghe.findIndex(x => x.u === moiUid()));
          T.daTinh = !!T.etat?.fin;
          R()?.supprimerAuDepart('parties/' + T.id);
          bao('Bạn giữ bàn này (chủ bàn cũ đã đứng dậy)', '', 3); ecouterAct(); apres(true); return;
        }
      }
      if (!chuBan()) {
        try { if (d.gheJ) T.ghe = JSON.parse(d.gheJ); } catch {}
        T.jeu = d.jeu || T.jeu;
        const g = T.ghe.findIndex(x => x.u === moiUid());
        if (g < 0) { ctx.indice('Bạn đã rời bàn.', 2500); T.id = null; sortir(); return; }
        toi = g;
        if (d.etat && d.etat !== dernierEtatJ) { dernierEtatJ = d.etat; try { T.etat = JSON.parse(d.etat); } catch {} T.van = d.van || T.van; try { T.diem = JSON.parse(d.diemJ || 'null'); } catch {} ver++; if (T.etat) son('pose'); }
        ve();
      }
      return;
    }
    VUES.maj(id, d);
  }
  // ---------- mời / xin vào ----------
  const daMoi = new Set();
  function moiBox() {
    if (!R()) { bao('Chưa kết nối mạng chơi chung', '', 2); return; }
    if (!T.ghe.some(x => x.u === 'may')) { bao('Bàn đã đủ người', '', 2); return; }
    const L = $('bMoiL'); L.innerHTML = '';
    const ds = [...(MU().autres || new Map()).entries()].filter(([u, a]) => a.d && !T.ghe.some(x => x.u === u));
    if (!ds.length) L.innerHTML = '<li class="vide">Chưa có ai khác trong trường. Gửi link mời ở 🎮 Game → 🔗.</li>';
    for (const [u, a] of ds) {
      const li = document.createElement('li'); li.innerHTML = `<b>${esc(a.d.nom)}</b> <small>${a.d.co || a.d.dc || a.d.bai ? 'đang chơi' : 'đang đi dạo'}</small>`;
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Mời'; b.onclick = () => { moi(u); b.disabled = true; b.textContent = 'Đã mời'; };
      li.appendChild(b); L.appendChild(li);
    }
    $('bMoiBox').classList.remove('cache');
  }
  function moi(u) {
    const r = R(); if (!r || !T) return;
    if (!T.id) publierBan();
    daMoi.add(u);
    r.set(`invitations/${u}/${moiUid()}`, { type: 'moi', jeu: 'bai', ban: T.id, bai: T.jeu, chu: T.chu, nom: MU().nom, t: r.heure() });
    bao('Đã mời. Chờ bạn ấy nhận lời…', '', 2.5);
  }
  $('bjMoi').addEventListener('click', moiBox); $('bMoi2').addEventListener('click', () => { $('bMenu').classList.add('cache'); moiBox(); });
  $('bMoiX').addEventListener('click', () => $('bMoiBox').classList.add('cache'));
  // lời mời / xin vào / trả lời (multi.js chuyển sang đây mọi invitation có jeu 'bai')
  let invC = null;
  function recevoir(de, v) {
    const r = R(); if (!r) return;
    if (v.type === 'moi') { invC = { de, v }; montrerInv(`<b>${esc(v.nom)}</b> mời bạn đánh ${esc(DS.find(j => j.id === v.bai)?.nom.toLowerCase() || 'bài')}`); return; }
    if (v.type === 'xin') {
      if (!T?.id || T.id !== v.ban || !chuBan()) { r.set(`invitations/${de}/${moiUid()}`, { type: 'reponse', jeu: 'bai', ok: false, ly: 'Bàn không còn', nom: MU().nom, t: r.heure() }); return; }
      if (daMoi.has(de) || v.lien) { nhan(de, v); return; }
      invC = { de, v }; montrerInv(`<b>${esc(v.nom)}</b> xin vào bàn bài của bạn`); return;
    }
    if (v.type === 'reponse') {
      r.remove(`invitations/${moiUid()}/${de}`);
      if (v.ok && v.ban) vaoBanMang(v.ban);
      else ctx.indice((v.nom || 'Bạn ấy') + ' không nhận lời' + (v.ly ? ' (' + v.ly + ')' : ''), 3000);
    }
  }
  function nhan(de, v) {
    const r = R(); const g = T.ghe.findIndex(x => x.u === 'may');
    r.remove(`invitations/${moiUid()}/${de}`);
    if (g < 0) { r.set(`invitations/${de}/${moiUid()}`, { type: 'reponse', jeu: 'bai', ok: false, ly: 'Bàn đã đủ người', nom: MU().nom, t: r.heure() }); return; }
    T.ghe[g] = { u: de, nom: v.nom || 'Bạn', cfg: v.cfg || {} };
    daMoi.delete(de);
    r.update('parties/' + T.id, { ['joueurs/' + de]: true });
    apres(true);
    r.set(`invitations/${de}/${moiUid()}`, { type: 'reponse', jeu: 'bai', ok: true, ban: T.id, nom: MU().nom, t: r.heure() });
    bao(v.nom + ' ngồi vào thay ' + (MAY[g % MAY.length]?.nom || 'máy'), '', 2.5);
  }
  function montrerInv(html) { $('baiInvT').innerHTML = html; inv.classList.add('on'); clearTimeout(montrerInv.t); montrerInv.t = setTimeout(() => repondre(false), 45000); }
  function repondre(ok) {
    const c = invC; invC = null; inv.classList.remove('on'); if (!c) return;
    const r = R(); r.remove(`invitations/${moiUid()}/${c.de}`);
    if (c.v.type === 'xin') {
      if (ok) nhan(c.de, c.v); else r.set(`invitations/${c.de}/${moiUid()}`, { type: 'reponse', jeu: 'bai', ok: false, nom: MU().nom, t: r.heure() });
      return;
    }
    // lời mời : xin chủ bàn cho vào
    if (!ok) { r.set(`invitations/${c.de}/${moiUid()}`, { type: 'reponse', jeu: 'bai', ok: false, nom: MU().nom, t: r.heure() }); return; }
    xinVao(c.v.ban, c.v.chu || c.de);
  }
  $('baiInvOui').addEventListener('click', () => repondre(true));
  $('baiInvNon').addEventListener('click', () => repondre(false));
  addEventListener('keydown', e => {
    if (!invC || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.code === 'KeyY') { e.preventDefault(); e.stopImmediatePropagation(); repondre(true); }
    else if (e.code === 'KeyN') { e.preventDefault(); e.stopImmediatePropagation(); repondre(false); }
  }, true);
  function xinVao(id, chu, lien = false) {
    const r = R(); if (!r) return;
    const d = VUES.data(id);
    chu = chu || d?.chu; if (!chu) { ctx.indice('Không thấy bàn bài này nữa.', 2500); return; }
    r.set(`invitations/${chu}/${moiUid()}`, { type: 'xin', jeu: 'bai', ban: id, nom: MU().nom, cfg: cfgCua(), lien, t: r.heure() });
    ctx.indice('Đã xin vào bàn. Chờ chủ bàn đồng ý…', 3000);
  }
  // được nhận vào bàn bài qua mạng : ngồi vào
  function vaoBanMang(id) {
    const d = VUES.data(id);
    if (!d) { setTimeout(() => { if (VUES.data(id)) vaoBanMang(id); }, 800); return; }
    if (actif) sortir();
    ctx.avantBai?.();
    let ghe = []; try { ghe = JSON.parse(d.gheJ); } catch {}
    const g = ghe.findIndex(x => x.u === moiUid()); if (g < 0) { setTimeout(() => vaoBanMang(id), 600); return; }
    const c = d.centre || [0, 0, 0];
    ban.position.copy(ctx.H2T(c[0], c[1], c[2])); ban.rotation.set(0, d.rot || 0, 0); ban.updateMatrixWorld(true);
    T = { id, chu: d.chu, jeu: d.jeu, ghe, etat: d.etat ? JSON.parse(d.etat) : null, diem: null, van: d.van || 0 };
    try { T.diem = JSON.parse(d.diemJ || 'null'); } catch {}
    toi = g; dernierEtatJ = d.etat || '';
    VUES.cacher(id);
    sAsseoir(); ve();
    if (chuBan()) ecouterAct();
    bao('Bạn đã ngồi vào bàn', DS.find(j => j.id === T.jeu)?.ngan || '', 2.5);
    MU()?.publier?.(true);
  }
  // chủ bàn còn đó không : mất quá 12 s thì người có uid nhỏ nhất nhận bàn ; người chơi mất thì máy ngồi thay
  setInterval(() => {
    const mu = MU(), r = R(); if (!T?.id || !mu || !r) return;
    const pres = u => u === moiUid() || mu.present(u);
    const now = Date.now();
    if (chuBan()) {
      let doi = false;
      T.ghe.forEach((x, g) => {
        if (x.u === 'may' || x.u === moiUid()) return;
        if (pres(x.u)) { vang.delete(x.u); return; }
        if (!vang.has(x.u)) vang.set(x.u, now);
        else if (now - vang.get(x.u) > 15000) { vang.delete(x.u); r.update('parties/' + T.id, { ['joueurs/' + x.u]: null }); T.ghe[g] = { u: 'may', ...MAY[g % MAY.length] }; doi = true; bao(x.nom + ' đã thoát, máy ngồi thay', '', 3); }
      });
      if (doi) apres(true);
    } else if (!pres(T.chu)) {
      if (!vang.has(T.chu)) vang.set(T.chu, now);
      else if (now - vang.get(T.chu) > 12000) {
        const nguoi = T.ghe.filter(x => x.u !== 'may' && x.u !== T.chu && pres(x.u)).map(x => x.u).sort();
        if (nguoi[0] === moiUid()) {
          const gc = T.ghe.findIndex(x => x.u === T.chu); if (gc >= 0) T.ghe[gc] = { u: 'may', ...MAY[gc % MAY.length] };
          T.chu = moiUid(); vang.clear();
          r.update('parties/' + T.id, { chu: moiUid(), gheJ: JSON.stringify(T.ghe), t: r.heure() });
          r.supprimerAuDepart('parties/' + T.id);
          ecouterAct(); bao('Chủ bàn đã thoát: bạn giữ bàn', '', 3); apres(true);
        }
      }
    }
  }, 3000);
  const vang = new Map();

  // ---------- bàn của người khác (khách qua đường nhìn thấy) ----------
  const VUES = (() => {
    const vues = new Map();   // id → { d, b (creerBanBai), grp }
    let cache = null;
    function maj(id, d) {
      let v = vues.get(id);
      if (!d) { if (v) { v.b.liberer(); scene.remove(v.grp); vues.delete(id); } return; }
      if (!v) { const b = creerBanBai(); const grp = new THREE.Group(); grp.scale.setScalar(UNITE); grp.add(b.grp); scene.add(grp); v = { b, grp, d: null, ej: '' }; vues.set(id, v); }
      v.d = d;
      const c = d.centre || [0, 0, 0];
      v.grp.position.copy(ctx.H2T(c[0], c[1], c[2])); v.grp.rotation.set(0, d.rot || 0, 0); v.grp.updateMatrixWorld(true);
      let ghe = []; try { ghe = JSON.parse(d.gheJ || '[]'); } catch {}
      v.ghe = ghe;
      if (d.etat !== v.ej) { v.ej = d.etat; try { v.s = d.etat ? JSON.parse(d.etat) : null; } catch { v.s = null; } }
      v.b.majNguoi(ctx.AV.lib, ghe.map(x => ({ cfg: x.cfg, nom: x.nom })), -1);
      if (v.s) { const p = viTri(v.s, -1); v.b.majLa(p.la); v.b.majJetons(p.jetons); }
    }
    function image(dt) {
      for (const [id, v] of vues) {
        const chuCo = MU()?.present(v.d.chu);
        v.grp.visible = id !== cache && !!chuCo;
        if (!v.grp.visible) continue;
        v.b.majAnims(dt);
        const so = v.s ? v.s.tay.map(t => t.length) : null;
        v.b.poserTous(dt, so, { an: -1 });
      }
    }
    return { maj, image, cacher: id => { cache = id; }, data: id => vues.get(id)?.d || null, vues,
      refaire() { for (const [id, v] of vues) if (v.d) { v.b.liberer(); maj(id, v.d); } } };
  })();

  // ---------- phím ----------
  addEventListener('keydown', e => {
    if (!actif || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.code === 'Escape') { if (!$('bMenu').classList.contains('cache')) $('bGo').click(); else moMenu(); e.preventDefault(); return; }
    if (e.code === 'KeyV') $('bjVue').click();
    else if (e.code === 'KeyX') { e.preventDefault(); sortir(); }
    else if (e.code === 'Space' || e.code === 'Enter') { const b = $('bNut').querySelector('button.vert:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } }
  });
  addEventListener('resize', () => { if (actif) { vue(); veTay(); } });

  // ---------- une image ----------
  function image(dt) {
    VUES.image(dt);
    if (!ban.visible || !T) return;
    B.majAnims(dt);
    const s = T.etat;
    const so = s ? s.tay.map(t => t.length) : T.ghe.map(() => 0);
    if (s?.game === 'poker') s.bo.forEach((b, g) => { if (b) so[g] = 0; });
    B.poserTous(dt, so, { an: toi });
    // ma tête cacherait la table en vue assise
    const j = B.nguoiO(0); if (j) j.objet.visible = modeVue !== 'siege';
    if (actif) { rig.updateMatrixWorld(true); majCam(); }
  }

  window.__bai = { get T() { return T; }, get toi() { return toi; }, gui, apDung, vanMoi, B, VUES, ve, get sel() { return sel; }, reg, moMenu, recevoir, majTable, entrer, sortir, vaoBanMang, xinVao };
  return {
    get actif() { return actif; }, entrer, sortir, image, majTable, recevoir, xinVao, moiNguoi: u => moi(u),
    idTable: () => (actif && T?.id) || null,
    // pour la liste des parties (truong.js)
    tables: () => [...VUES.vues.entries()].filter(([, v]) => v.d && MU()?.present(v.d.chu)).map(([id, v]) => ({ id, d: v.d, ghe: v.ghe || [] })),
    refaire: () => { VUES.refaire(); if (T) { B.liberer(); ve(); } },
    preJeu(id) { if (MOTEURS[id]) { reg.jeu = id; sauverReg(); } },
  };
}
