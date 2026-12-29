// v17 (anh LE) : vào trường bằng tên / lớp / khóa, nút 🎮 Game, bảng 👥 Trong trường (mọi người + các game đang chơi,
// bấm để xin vào), 💬 Tin nhắn (cả trường, nhắn riêng 1-1, nhóm), link chia sẻ để vào thẳng game.
// Dữ liệu Firebase (xem outils/firebase/rules_v17.json) :
//   chat/{id}                         chat cả trường (như v12–v16, các bản cũ vẫn đọc được)
//   hs/{uid}                          hồ sơ : ten, lop, khoa
//   hoithoai/{cid}                    { loai: 'rieng' | 'nhom', ten, thanhvien: {uid: true}, cuoi: {uid, nom, texte, t}, t }
//   tinnhan/{cid}/{id}                { uid, nom, texte, t, carte?, sys? }   (chỉ thành viên đọc được)
//   cuachoi/{uid}/{cid}               { t : tin cuối, doc : lúc đọc lần cuối }   (danh sách hội thoại của mỗi người)
import { jeu as jeuDe } from './jeux/jeux.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const JEUX = { dacau: { ic: '⚽', nom: 'Đá cầu' }, cotuong: { ic: '♟', nom: 'Cờ tướng' }, covua: { ic: '♞', nom: 'Cờ vua' }, caro: { ic: '⭕', nom: 'Cờ caro' } };
const teinte = uid => { let h = 0; for (const c of String(uid)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const initiale = n => (String(n || '?').trim().split(/\s+/).pop() || '?').charAt(0).toUpperCase();
const avatar = (uid, nom, enLigne = false) => `<span class="av${enLigne ? ' enLigne' : ''}" style="background:hsl(${teinte(uid)} 45% 38%)">${esc(initiale(nom))}</span>`;
const heure = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
function quand(t) {
  const d = new Date(t), n = new Date();
  if (d.toDateString() === n.toDateString()) return heure(t);
  const hier = new Date(n); hier.setDate(n.getDate() - 1);
  if (d.toDateString() === hier.toDateString()) return 'Hôm qua';
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}
// texte → HTML, liens https cliquables
const lier = t => esc(t).replace(/https?:\/\/[^\s<]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);

export function initTruong(ctx) {
  const { MU, CT, openModal, closeModal, indice, batDauDaCau, batDauCoTuong, P, UNITE } = ctx;
  const BAI = ctx.BAI;   // v18 : đánh bài
  const $ = id => document.getElementById(id);
  const tel = () => matchMedia('(pointer:coarse)').matches;
  const ecrit = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  const params = new URLSearchParams(location.search);
  const visible = id => { const e = $(id); return e && e.style.display && e.style.display !== 'none'; };
  let R = null, moi = null;
  const hs = new Map();   // uid → hồ sơ
  const nomDe = uid => (uid === moi ? MU.nom : MU.autres.get(uid)?.d?.nom || hs.get(uid)?.ten || 'Một bạn');
  const infoDe = uid => { const d = MU.autres.get(uid)?.d, h = hs.get(uid); return { lop: d?.lop || h?.lop || '', khoa: d?.khoa || h?.khoa || '' }; };
  const lopKhoa = uid => { const i = infoDe(uid); return [i.lop && 'Lớp ' + i.lop, i.khoa && 'Khóa ' + i.khoa].filter(Boolean).join(' · '); };

  // ================= vào trường / một tab duy nhất =================
  let entre = false;
  const canalTab = MU.mode === 'firebase' && 'BroadcastChannel' in window ? new BroadcastChannel('lycee-v17-tab') : null;
  const idTab = Math.random().toString(36).slice(2);
  function annoncer() { canalTab?.postMessage({ k: 'vao', id: idTab }); }
  if (canalTab) canalTab.onmessage = e => {
    if (e.data?.k !== 'vao' || e.data.id === idTab || !entre) return;
    MU.nghi(true); $('tabKhac').classList.add('on');
  };
  $('tabIci').addEventListener('click', () => { $('tabKhac').classList.remove('on'); MU.nghi(false); annoncer(); });
  function vao() {   // bấm « Vào trường » (hoặc « Tiếp tục » sau khi sửa hồ sơ)
    const premier = !entre; entre = true;
    MU.vao(); annoncer();
    if (premier) setTimeout(traiterLienArrivee, 300);
  }

  // ================= 🎮 Game =================
  function ouvrirGame() { renderGames($('gbListe')); openModal('gameBox'); }
  $('btnGame').addEventListener('click', ouvrirGame);
  for (const b of document.querySelectorAll('#gameBox [data-game]')) b.addEventListener('click', () => {
    closeModal('gameBox');
    const g = b.dataset.game;
    if (g === 'dacau') batDauDaCau();
    else if (g.startsWith('bai')) { if (g.includes(':')) BAI?.preJeu(g.split(':')[1]); ctx.batDauBai?.(); }   // v18
    else { CT.preJeu(g); batDauCoTuong(); }
  });
  for (const b of document.querySelectorAll('#gameBox [data-lien]')) b.addEventListener('click', () => partager(b.dataset.lien === 'gap' ? { k: 'gap' } : { k: 'moi', jeu: b.dataset.lien }));

  // la liste des parties en cours (tables de cờ, sân đá cầu), avec les boutons pour demander à entrer
  function parties() {
    const L = [];
    for (const [id, d] of MU.toutesTables) {
      const uids = Object.keys(d.joueurs || {}).filter(u => u !== 'ia');
      const j = JEUX[d.jeu || 'cotuong'] || JEUX.cotuong;
      if (d.solo) {
        const u = uids[0]; if (!u || (u !== moi && !MU.autres.has(u))) continue;
        L.push({ id, k: 'ban', jeu: d.jeu || 'cotuong', j, d, uids, solo: true, moi: u === moi,
          titre: `${j.nom}: ${esc(nomDe(u))} đấu với máy`, sous: `${(d.coups || []).length} nước${d.vide ? ' · đang bỏ trống' : ''}` });
      } else {
        if (!uids.some(u => u === moi || MU.autres.has(u))) continue;
        L.push({ id, k: 'ban', jeu: d.jeu || 'cotuong', j, d, uids, moi: uids.includes(moi),
          titre: `${j.nom}: ${uids.map(u => esc(d.noms?.[u] || nomDe(u))).join(' – ')}`, sous: `${(d.coups || []).length} nước · chơi qua mạng${d.vide ? ' · đang bỏ trống' : ''}` });
      }
    }
    const sans = new Map();
    const ajouter = (sid, uid) => { if (!sans.has(sid)) sans.set(sid, []); sans.get(sid).push(uid); };
    for (const [uid, a] of MU.autres) if (a.d?.dc) ajouter(a.d.dc, uid);
    const m = MU.monSan(); if (m) ajouter(m, moi);
    for (const [sid, uids] of sans) L.push({ id: sid, k: 'san', jeu: 'dacau', j: JEUX.dacau, uids, moi: uids.includes(moi),
      titre: `Đá cầu: ${uids.map(u => esc(nomDe(u))).join(', ')}`, sous: `${uids.length} người${uids.length === 1 ? ' (có thể có bạn máy)' : ''}` });
    // v18 : bàn bài
    const TEN_BAI = { tienlen: 'Tiến lên', phom: 'Phỏm', tan: 'Tấn', bocphet: 'Bốc phét', poker: 'Poker' };
    for (const t of BAI?.tables() || []) {
      const nguoi = t.ghe.filter(x => x.u !== 'may'), uids = nguoi.map(x => x.u);
      L.push({ id: t.id, k: 'bai', jeu: 'bai', j: { ic: '🃏', nom: 'Đánh bài' }, d: t.d, uids, moi: uids.includes(moi), cho: t.ghe.some(x => x.u === 'may'),
        titre: `🃏 ${esc(TEN_BAI[t.d.jeu] || 'Bài')}: ${nguoi.map(x => esc(x.nom)).join(', ')}`, sous: `${t.ghe.length} ghế · ${t.ghe.filter(x => x.u === 'may').length} máy` });
    }
    return L.sort((a, b) => b.uids.length - a.uids.length);
  }
  function boutonsPartie(p) {
    const B = [];
    if (p.k === 'bai') {   // v18
      if (p.moi) return B;
      if (p.cho) B.push(['🙋 Xin vào chơi', () => { fermerTout(); BAI.xinVao(p.id); }]);
      B.push(['👀 Đến xem', () => { fermerTout(); MU.teleTable(p.d); }]);
      return B;
    }
    if (p.moi) { B.push(['🔗 Link mời', () => partager({ k: p.k, id: p.id, jeu: p.jeu })]); return B; }
    if (p.k === 'san') B.push(['🙋 Xin vào đá', () => { fermerTout(); MU.xinVaoSan(p.id); }]);
    if (p.k === 'ban' && p.solo) B.push(['🙋 Xin đánh cùng', () => { fermerTout(); MU.xinDanhCo(p.uids[0], p.jeu); }]);
    B.push(['👀 Đến xem', () => { fermerTout(); if (p.k === 'ban') MU.teleTable(p.d); else MU.allerVers(p.uids.find(u => u !== moi)); }]);
    B.push(['🔗', () => partager({ k: p.k, id: p.id, jeu: p.jeu, tu: p.uids.find(u => u !== moi) })]);
    return B;
  }
  function li(html, boutons) {
    const l = document.createElement('li'); l.innerHTML = html;
    const bt = document.createElement('span'); bt.className = 'bt';
    for (const [t, f, cls] of boutons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (cls) b.className = cls; b.onclick = f; bt.appendChild(b); }
    l.appendChild(bt); return l;
  }
  function renderGames(ul) {
    ul.innerHTML = '';
    const L = parties();
    if (!L.length) ul.innerHTML = '<li><span class="vide">Chưa có ai đang chơi. Bấm một game ở trên để bắt đầu: người khác trong trường sẽ thấy và xin vào chơi cùng.</span></li>';
    for (const p of L) ul.appendChild(li(`<span class="ic">${p.j.ic}</span><span class="tx">${p.titre}${p.moi ? ' <span class="etat">· của bạn</span>' : ''}<small>${p.sous}</small></span>`, boutonsPartie(p)));
    return L.length;
  }

  // ================= 👥 Trong trường =================
  let onglet = 'nguoi';
  function ouvrirSanh(o = 'nguoi') { onglet = o; signature = ''; renderSanh(); openModal('sanh'); }
  function fermerTout() { for (const id of ['sanh', 'gameBox']) if (visible(id)) closeModal(id); if (tcOuvert()) fermerTC(); }
  for (const b of document.querySelectorAll('[data-ong]')) b.addEventListener('click', () => { onglet = b.dataset.ong; signature = ''; renderSanh(); });
  $('btnSanh').addEventListener('click', () => { fermerTC(); ouvrirSanh('nguoi'); });   // v24 : nút nằm trong tin nhắn
  setInterval(() => { $('sanhSo').textContent = MU.uid ? ` (${MU.autres.size + 1})` : ''; }, 1500);
  $('muEtat').addEventListener('click', () => ouvrirSanh('nguoi'));
  $('sanhLien').addEventListener('click', () => partager({ k: 'gap' }));
  function statut(uid, d) {
    if (d.dc) return '⚽ đang đá cầu';
    if (d.bai) return '🃏 đang đánh bài';
    if (d.co) { const t = MU.toutesTables.get(d.co); if (t) { const adv = Object.keys(t.joueurs || {}).find(u => u !== uid); return `${(JEUX[t.jeu] || JEUX.cotuong).ic} đang đánh ${(JEUX[t.jeu] || JEUX.cotuong).nom.toLowerCase()} với ${esc(t.noms?.[adv] || nomDe(adv))}`; } return '♟ đang đánh cờ'; }
    if (d.tb) { const t = MU.toutesTables.get(d.tb); return `${(JEUX[t?.jeu] || JEUX.cotuong).ic} đang chơi ${(JEUX[t?.jeu] || JEUX.cotuong).nom.toLowerCase()} với máy`; }
    return 'đang đi dạo';
  }
  let signature = '';
  function renderSanh() {
    const n = MU.autres.size, L = parties();
    $('ongNguoi').textContent = `Mọi người (${n + 1})`; $('ongGame').textContent = `Game đang chơi (${L.length})`;
    for (const b of document.querySelectorAll('[data-ong]')) b.classList.toggle('on', b.dataset.ong === onglet);
    $('sanhNguoi').style.display = onglet === 'nguoi' ? '' : 'none'; $('sanhGame').style.display = onglet === 'game' ? '' : 'none';
    const h = window.hoSo.lire();
    $('sanhMoi').innerHTML = `${avatar(moi || 'moi', MU.nom, true)}<span><b>${esc(MU.nom)}</b> (bạn)<small style="display:block;opacity:.75">${esc([h.lop && 'Lớp ' + h.lop, h.khoa && 'Khóa ' + h.khoa].filter(Boolean).join(' · '))}</small></span><button type="button" class="ghost" id="sanhSua">✏️ Sửa</button>`;
    $('sanhSua').onclick = () => { closeModal('sanh'); ctx.montrerHoSo(); };
    // mọi người
    const ul = $('lsNguoi'); ul.innerHTML = '';
    if (!n) ul.innerHTML = '<li><span class="vide">Chưa có ai khác trong trường. Bấm « 🔗 Mời bạn vào trường » để gửi link cho bạn bè.</span></li>';
    const gens = [...MU.autres.entries()].filter(([, a]) => a.d).map(([uid, a]) => [uid, a.d, Math.hypot(a.d.x - P.pos[0], a.d.y - P.pos[1]) / UNITE]).sort((a, b) => a[2] - b[2]);
    for (const [uid, d, dist] of gens) {
      const B = [['💬', () => { closeModal('sanh'); ouvrirRieng(uid); }]];
      if (d.dc) B.push(['🙋 Xin vào đá', () => { closeModal('sanh'); MU.xinVaoSan(d.dc); }]);
      else if (d.tb) B.push(['🙋 Xin đánh cùng', () => { closeModal('sanh'); MU.xinDanhCo(uid, MU.toutesTables.get(d.tb)?.jeu || 'cotuong'); }]);
      else if (d.co) B.push(['👀 Xem', () => { closeModal('sanh'); const t = MU.toutesTables.get(d.co); if (t) MU.teleTable(t); else MU.allerVers(uid); }]);
      else B.push(['🎮 Mời chơi', () => { closeModal('sanh'); MU.ouvrirMenu(uid); }]);
      B.push(['📍', () => { closeModal('sanh'); MU.allerVers(uid); }]);
      ul.appendChild(li(`${avatar(uid, d.nom, true)}<span class="tx"><b>${esc(d.nom)}</b><small>${esc(lopKhoa(uid) || 'chưa ghi lớp, khóa')}</small><small><span class="etat">${statut(uid, d)}</span> · cách ${Math.round(dist)} m</small></span>`, B));
    }
    // game
    const mb = MU.mesBansInfo(), ub = $('lsBans'); ub.innerHTML = '';
    $('mesBansH').style.display = mb.length ? '' : 'none';
    for (const b of mb) {
      const j = JEUX[b.d.jeu || 'cotuong'] || JEUX.cotuong;
      ub.appendChild(li(`<span class="ic">${j.ic}</span><span class="tx">${j.nom} với <b>${esc(b.nomAdv)}</b><small>${b.aMoi ? '<span class="etat">đến lượt bạn</span>' : 'lượt bạn ấy'} · ${b.n} nước${b.lui ? ' · bạn ấy đang ngồi' : ''}${b.ici ? ' · bạn đang ngồi' : ''}</small></span>`, [
        [b.ici ? 'Đang ngồi' : 'Ngồi vào bàn', () => { if (b.ici) return; closeModal('sanh'); MU.asseoir(b.id); }],
        ['⏹ Dừng ván', function () { if (this.dataset.ok) { closeModal('sanh'); if (CT.actif && MU.assisA === b.id) CT.sortir(); MU.arreter(b.id); } else { this.dataset.ok = 1; this.textContent = 'Bấm lần nữa để dừng'; } }, 'ghost'],
      ]));
    }
    renderGames($('lsGame'));
  }
  function sig() {
    const a = [...MU.autres.entries()].map(([u, x]) => [u, x.d?.nom, x.d?.lop, x.d?.khoa, x.d?.dc, x.d?.co, x.d?.tb, Math.round((x.d?.x || 0) / 400), Math.round((x.d?.y || 0) / 400)]);
    const t = [...MU.toutesTables.entries()].map(([id, d]) => [id, (d.coups || []).length, d.vide, JSON.stringify(d.assis || {})]);
    return JSON.stringify([a, t, MU.monSan(), MU.nom, onglet]);
  }
  setInterval(() => {   // rafraîchir les listes ouvertes quand quelque chose change
    if (visible('sanh') || visible('gameBox')) { const s = sig(); if (s !== signature) { signature = s; if (visible('sanh')) renderSanh(); if (visible('gameBox')) renderGames($('gbListe')); } }
    majPresenceTC();
  }, 1500);

  // ================= liens =================
  function urlLien(o) {
    const u = new URL(location.origin + location.pathname);
    const q = u.searchParams;
    if (o.k === 'gap') q.set('gap', moi);
    else if (o.k === 'anh') q.set('anh', o.anh);   // anh_chung.js : moLinkAnh
    else if (o.k === 'ca') { q.set('ca', o.ca); if (o.chi) q.set('chi', '1'); else q.set('tu', moi); if (o.lap || o.chi) q.set('lap', '1'); if (o.nhip) q.set('nhip', o.nhip); }   // san_khau.js : moLinkCa
    else if (o.k === 'moi') { q.set('moi', o.jeu); q.set('tu', moi); }
    else { q.set('vao', o.k + ':' + o.id); q.set('j', o.jeu); q.set('tu', o.tu || moi); }
    if (!/^(ca|anh)$/.test(o.k) || !/^Khách \d+$/.test(MU.nom)) q.set('ten', MU.nom);
    if (MU.mode === 'local') q.set('reseau', 'local');
    return u.href;
  }
  function decrire(o) {
    const j = JEUX[o.jeu];
    if (o.k === 'anh') return { titre: '📸 Gửi link ảnh kỉ niệm', note: `Ảnh « ${o.bai} ». Ai mở link này là thấy bức ảnh với đủ mọi người đến lúc đó, tải ảnh về được, và có thể đứng vào ảnh.`, court: `📸 ${MU.nom} mời bạn xem ảnh « ${o.bai} » ở sân trường` };
    if (o.k === 'ca') return { titre: '🎵 Chia sẻ đêm ca nhạc', note: o.chi ? `${o.bai ? `Bài: « ${o.bai} », tự lặp lại. ` : ''}Ai mở link này là vào thẳng đêm ca nhạc, chỉ xem và nghe: không có menu, tin nhắn hay game.` : `${o.bai ? `Bài: « ${o.bai} ». ` : ''}Ai mở link này, bấm « Vào nghe » là vào thẳng đêm ca nhạc và nghe bài này, không cần ghi tên.`, court: `🎵 ${MU.nom} mời bạn nghe${o.bai ? ` « ${o.bai} »` : ' nhạc'} ở sân trường` };
    if (o.k === 'gap') return { titre: '📍 Mời bạn vào trường', note: 'Ai mở link này sẽ xuất hiện ngay cạnh bạn trong trường.', court: `📍 ${MU.nom} mời bạn vào trường, đến chỗ bạn ấy đang đứng` };
    if (o.k === 'moi') return { titre: `${j.ic} Rủ bạn chơi ${j.nom.toLowerCase()}`, note: `Ai mở link này, ghi tên rồi vào trường là ${j.nom.toLowerCase()} bắt đầu luôn giữa hai người (nếu lúc đó bạn đang rảnh).`, court: `${j.ic} ${MU.nom} rủ chơi ${j.nom.toLowerCase()}` };
    return { titre: `${j.ic} Mời vào ${j.nom.toLowerCase()} đang chơi`, note: o.k === 'san' ? 'Ai mở link này sẽ vào thẳng sân đá cầu này.' : 'Ai mở link này sẽ đến bàn cờ này và xin đánh cùng.', court: `${j.ic} Mời vào ${j.nom.toLowerCase()} đang chơi` };
  }
  let partageCourant = null;
  function partager(o) {
    if (!R || !moi) { indice('Chưa kết nối mạng chơi chung, chờ một chút…'); return; }
    o = { ...o, tu: o.tu || moi }; if (o.k === 'ca') o.chi = $('csChi').checked; $('csChiO').style.display = o.k === 'ca' ? 'flex' : 'none';
    const url = urlLien(o), d = decrire(o);
    partageCourant = { o, url, d };
    document.querySelector('#chiaSe h2').textContent = d.titre; $('csNote').textContent = d.note; $('csLien').value = url;
    $('csShare').style.display = navigator.share ? '' : 'none';
    $('csConvs').style.display = 'none'; $('csChep').textContent = '📋 Chép link';
    for (const id of ['sanh', 'gameBox']) if (visible(id)) closeModal(id);
    openModal('chiaSe');
  }
  $('csChi').checked = localStorage.getItem('lycee-cschi') !== '0';
  $('csChi').addEventListener('change', e => { try { localStorage.setItem('lycee-cschi', e.target.checked ? '1' : '0'); } catch {} if (partageCourant?.o.k === 'ca') partager(partageCourant.o); });
  $('csChep').addEventListener('click', async () => {
    const u = $('csLien').value;
    try { await navigator.clipboard.writeText(u); } catch { $('csLien').select(); document.execCommand?.('copy'); }
    $('csChep').textContent = 'Đã chép ✓';
  });
  $('csShare').addEventListener('click', () => { const p = partageCourant; navigator.share?.({ title: 'Trường em 3D', text: p.d.court, url: p.url }).catch(() => {}); });
  $('csChat').addEventListener('click', () => {
    const ul = $('csConvs'); ul.innerHTML = ''; ul.style.display = '';
    for (const c of convsTriees()) {
      const l = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
      b.innerHTML = `${c.cid === 'chung' ? '🏫' : c.meta?.loai === 'nhom' ? '👥' : '💬'} ${esc(titreConv(c.cid))}`;
      b.onclick = () => { const p = partageCourant; closeModal('chiaSe'); envoyer(c.cid, p.o.k === 'anh' ? `📸 Ảnh « ${p.o.bai} »: ${p.url.replace(/&ten=[^&]*/, '')}` : p.o.k === 'ca' ? `🎵 Mời nghe${p.o.bai ? ` « ${p.o.bai.slice(0, 50)} »` : ' nhạc'}: ${p.url.replace(/&ten=[^&]*/, '')}` : `${p.d.court}: ${p.url}`, /^(ca|anh)$/.test(p.o.k) ? undefined : carteDe(p.o)); ouvrirTC(c.cid); };
      l.appendChild(b); ul.appendChild(l);
    }
  });
  const carteDe = o => ({ k: o.k, ...(o.jeu ? { jeu: o.jeu } : {}), ...(o.id ? { id: o.id } : {}), tu: o.tu || moi });

  // arriver par un lien (?moi=… / ?vao=…&tu=…), ou bấm « Vào chơi » trên một thẻ trong tin nhắn
  function executerLien(c) {
    if (!c || !R) return;
    if (c.tu === moi && c.k !== 'ban' && c.k !== 'san') { indice('Đây là link của chính bạn.'); return; }
    if (ctx.DC?.actif && c.k !== 'gap') { indice('Bạn đang đá cầu: thoát ra trước rồi bấm lại.', 3500); return; }
    const t0 = Date.now();
    const essai = () => {
      const la = c.k === 'ban' ? MU.toutesTables.get(c.id) : MU.autres.get(c.tu);
      if (!la) { if (Date.now() - t0 < 15000) return setTimeout(essai, 500); indice(c.k === 'ban' ? 'Bàn cờ này không còn nữa.' : `${c.ten || nomDe(c.tu)} không còn trong trường lúc này. Bạn vẫn đi dạo được, hoặc nhắn tin cho bạn ấy.`, 5000); return; }
      if (CT.actif && c.k !== 'gap') CT.sortir();
      if (c.k === 'gap') { MU.allerVers(c.tu); indice(`Bạn đang ở cạnh ${nomDe(c.tu)}.`, 3000); }
      else if (c.k === 'moi') { MU.allerVers(c.tu); setTimeout(() => MU.inviter(c.tu, c.jeu === 'dacau' ? 'dacau' : 'cotuong', c.jeu === 'dacau' ? 'cotuong' : c.jeu, { lien: true }), 400); }
      else if (c.k === 'san') { if (c.tu !== moi) MU.allerVers(c.tu); MU.xinVaoSan(c.id, true); }
      else if (c.k === 'ban') {
        MU.teleTable(la);
        const proprio = Object.keys(la.joueurs || {}).find(u => u !== 'ia');
        if (la.solo && proprio !== moi) MU.xinDanhCo(proprio, la.jeu || 'cotuong', true);
        else indice('Bạn đang đứng xem bàn cờ.', 3000);
      }
    };
    essai();
  }
  // link ca nhạc bấm ngay trong tin nhắn : mở tại chỗ, khỏi mở thêm một tab
  const caTu = q => ({ ca: q.get('ca'), tu: q.get('tu'), lap: q.get('lap') === '1', nhip: +q.get('nhip') || 0 });
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a) return; let u; try { u = new URL(a.href); } catch { return; } if (u.origin !== location.origin || !/\/v\d+\/$/.test(u.pathname) || !(u.searchParams.get('ca') || u.searchParams.get('anh'))) return; e.preventDefault(); fermerTC(); if (u.searchParams.get('anh')) window.__game?.SK?.AC.moLinkAnh(u.searchParams.get('anh')); else window.__game?.SK?.moLinkCa(caTu(u.searchParams)); });
  function traiterLienArrivee() {
    if (params.get('anh')) { const u = new URL(location.href); for (const k of ['anh', 'tu', 'ten']) u.searchParams.delete(k); history.replaceState(null, '', u.href); window.__game?.SK?.AC.moLinkAnh(params.get('anh')); return; }
    if (window.__chi) { window.__game?.SK?.moLinkCa(caTu(params)); return; }   // giữ nguyên địa chỉ : tải lại trang vẫn chỉ xem ca nhạc
    if (params.get('ca')) { const o = caTu(params), u = new URL(location.href); for (const k of ['ca', 'tu', 'ten', 'lap', 'nhip']) u.searchParams.delete(k); history.replaceState(null, '', u.href); window.__game?.SK?.moLinkCa(o); return; }
    const tu = params.get('tu'), m = params.get('moi'), v = params.get('vao');
    let c = null;
    if (m && JEUX[m] && tu) c = { k: 'moi', jeu: m, tu, ten: params.get('ten') };
    else if (v && tu) { const [k, id] = v.split(':'); if ((k === 'san' || k === 'ban') && id) c = { k, id, jeu: params.get('j'), tu, ten: params.get('ten') }; }
    if (!c) return;
    const go = () => (R ? executerLien(c) : setTimeout(go, 500));
    go();
    // plus de paramètres d'invitation dans l'adresse : recharger la page ne refait pas la demande
    const u = new URL(location.href); for (const k of ['moi', 'vao', 'tu', 'j', 'ten']) u.searchParams.delete(k);
    history.replaceState(null, '', u.href);
  }

  // ================= 💬 Tin nhắn =================
  const convs = new Map();   // cid → { meta, idx, stop }
  let chung = [];            // messages du chat cả trường
  const T0 = Date.now();
  let docChung = +(localStorage.getItem('lycee-chung-doc') || 0);
  let ouverte = null, msgs = [], stopMsgs = null, luatOk = true, vue = 'liste', pickMode = 'rieng';
  const tcOuvert = () => $('tc').classList.contains('on');

  function surConnexion(r) {
    R = r; moi = MU.uid;
    R.ecouter('hs', { ajout: (u, h) => hs.set(u, h), change: (u, h) => hs.set(u, h), erreur: () => {} });
    R.ecouter('chat', { ajout: (k, m) => recevoirChung(k, m), dernier: 200 });
    R.ecouter('cuachoi/' + moi, {
      ajout: (cid, x) => majIdx(cid, x), change: (cid, x) => majIdx(cid, x),
      retrait: cid => { const c = convs.get(cid); c?.stop?.(); convs.delete(cid); if (ouverte === cid) montrerVue('liste'); majListe(); },
      erreur: e => luatManquant(e),
    });
    majListe();
  }
  function luatManquant(e) {
    console.warn('tin nhắn :', e?.message || e);
    luatOk = false;
    const p = $('tcLuat'); p.style.display = '';
    p.textContent = 'Nhắn riêng và nhóm chưa dùng được: máy chủ Firebase cần thêm luật mới (anh LE dán luật v17). Chat cả trường vẫn dùng được.';
  }
  function majIdx(cid, x) {
    let c = convs.get(cid);
    if (!c) {
      c = { meta: null, idx: x, stop: null }; convs.set(cid, c);
      c.stop = R.ecouter('hoithoai/' + cid, { valeur: m => {
        const avant = c.meta?.cuoi?.t || 0; c.meta = m;
        if (!m) return majListe();
        const cu = m.cuoi;
        if (cu && cu.t > avant && cu.t > T0 && cu.uid !== moi && !(tcOuvert() && ouverte === cid)) toast(cid, cu.nom, cu.texte);
        if (ouverte === cid) majTete();
        majListe();
      }, erreur: e => console.warn('hội thoại', cid, e?.message || e) });
    }
    c.idx = x; majListe();
  }
  function recevoirChung(k, m) {
    if (!m || typeof m.texte !== 'string' || m.nhac?.tiep) return;   // bài kế của playlist loa trường : không báo trong chat
    if (m.a && m.a !== moi && m.uid !== moi) return;   // tin riêng kiểu cũ (v12–v16) cho người khác
    if (R && R.heure() - (m.t || 0) > 3 * 24 * 3600 * 1000) return;
    chung.push({ ...m, id: k }); if (chung.length > 150) chung.shift();
    if (ouverte === 'chung' && tcOuvert()) { rendreMsgs(); marquerLu(); }
    else if (m.uid !== moi && m.t > T0) bulle(m);
    majListe();
  }
  // petites bulles en bas à gauche (comme avant) pour le chat cả trường, quand le panneau est fermé
  function bulle(m) {
    const d = document.createElement('div'); d.className = 'm' + (m.a ? ' rieng' : '');
    d.innerHTML = `<b>${esc(m.nom)}</b>${m.a ? ' <i>(riêng)</i>' : ''}: ${esc(m.carte ? m.texte.replace(/:?\s*https?:\/\/\S+/g, '') + ' (bấm để xem)' : m.texte)}`;
    d.onclick = () => ouvrirTC('chung');
    const box = $('muChatListe'); box.appendChild(d);
    while (box.children.length > 8) box.firstChild.remove();
    $('muChat').classList.add('actif'); clearTimeout(bulle.t);
    bulle.t = setTimeout(() => $('muChat').classList.remove('actif'), 12000);
  }
  function toast(cid, nom, texte) {
    const t = $('tcToast');
    t.innerHTML = `💬 <b>${esc(nom)}</b>${convs.get(cid)?.meta?.loai === 'nhom' ? ' · ' + esc(convs.get(cid).meta.ten || 'nhóm') : ''}: ${esc(texte)}`;
    t.onclick = () => { t.classList.remove('on'); ouvrirTC(cid); };
    t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 6000);
  }

  function titreConv(cid) {
    if (cid === 'chung') return 'Cả trường';
    const m = convs.get(cid)?.meta;
    if (!m) return '…';
    if (m.loai === 'nhom') return m.ten || 'Nhóm';
    const autre = Object.keys(m.thanhvien || {}).find(u => u !== moi);
    return nomDe(autre);
  }
  const autreDe = cid => Object.keys(convs.get(cid)?.meta?.thanhvien || {}).find(u => u !== moi);
  function nonLus(cid) {
    if (cid === 'chung') return chung.filter(m => m.uid !== moi && m.t > docChung).length;
    const c = convs.get(cid), cu = c?.meta?.cuoi;
    return cu && cu.uid !== moi && cu.t > (c.idx?.doc || 0) ? 1 : 0;
  }
  function convsTriees() {
    const L = [{ cid: 'chung', t: chung.length ? chung[chung.length - 1].t : 0 }];
    for (const [cid, c] of convs) if (c.meta) L.push({ cid, meta: c.meta, t: c.meta.cuoi?.t || c.idx?.t || c.meta.t || 0 });
    return [L[0], ...L.slice(1).sort((a, b) => b.t - a.t)];
  }
  function majListe() {
    let total = 0;
    const ul = $('tcConvs'); ul.innerHTML = '';
    for (const c of convsTriees()) {
      const n = nonLus(c.cid); total += n;
      const l = document.createElement('li'); if (n) l.classList.add('nonlu');
      let av, sous;
      if (c.cid === 'chung') {
        const m = chung[chung.length - 1];
        av = '<span class="av" style="background:#a8452b">🏫</span>';
        sous = m ? `${esc(m.nom)}: ${esc(m.carte ? m.texte.replace(/:?\s*https?:\/\/\S+/g, '') : m.texte)}` : 'Nói chuyện với mọi người trong trường';
      } else {
        const nh = c.meta.loai === 'nhom', autre = autreDe(c.cid);
        av = nh ? `<span class="av" style="background:hsl(${teinte(c.cid)} 40% 34%)">👥</span>` : avatar(autre, nomDe(autre), MU.autres.has(autre));
        const cu = c.meta.cuoi;
        sous = cu ? `${cu.uid === moi ? 'Bạn: ' : nh ? esc(cu.nom) + ': ' : ''}${esc(cu.texte)}` : nh ? `${Object.keys(c.meta.thanhvien || {}).length} thành viên` : esc(lopKhoa(autre) || 'Chưa có tin nhắn');
      }
      l.innerHTML = `${av}<span class="tx"><b>${esc(titreConv(c.cid))}</b><small>${sous}</small></span>${c.t ? `<span class="h">${quand(c.t)}</span>` : ''}${n ? `<span class="nb">${c.cid === 'chung' && n > 9 ? '9+' : n}</span>` : ''}`;
      l.onclick = () => ouvrirConv(c.cid);
      ul.appendChild(l);
    }
    const b = $('chatBadge'); b.textContent = total > 9 ? '9+' : total; b.classList.toggle('on', total > 0);
  }

  // ----- ouvrir / fermer le panneau -----
  let orientAvant = null;
  function ouvrirTC(cid = null) {
    if (!tcOuvert()) {
      for (const id of ['sanh', 'gameBox', 'chiaSe']) if (visible(id)) closeModal(id);
      openModal('tc'); $('tc').style.display = ''; $('tc').classList.add('on');
      if (tel()) {
        document.body.classList.add('tcPhu'); dispositionTel(true);
        // điện thoại : chat theo chiều dọc (chỉ xoay được khi đang toàn màn hình, luật của trình duyệt)
        if (document.fullscreenElement && screen.orientation?.lock) { orientAvant = screen.orientation.type; screen.orientation.lock('portrait').catch(() => {}); }
      }
    }
    if (cid) ouvrirConv(cid); else montrerVue('liste');
  }
  function fermerTC() {
    if (!tcOuvert()) return;
    $('tc').classList.remove('on'); document.body.classList.remove('tcPhu', 'tcNgang'); requestAnimationFrame(() => dispatchEvent(new Event('taille-jeu')));
    fermerConv(); montrerVue('liste');
    closeModal('tc');
    if (orientAvant && screen.orientation?.lock) { if (orientAvant.startsWith('landscape') && document.fullscreenElement) screen.orientation.lock('landscape').catch(() => {}); else screen.orientation.unlock?.(); }
    orientAvant = null;
    $('tcIn').blur();
  }
  // điện thoại : dọc → game ở trên (khung kiểu video), tin nhắn + bàn phím ở dưới ; ngang → hai nửa
  let ngangAvant = null;
  function dispositionTel(force = false) {
    const ngang = innerWidth > innerHeight;
    if (!force && ngang === ngangAvant && document.body.style.getPropertyValue('--hj')) return;   // bàn phím mở / đóng : giữ nguyên khung game
    ngangAvant = ngang;
    document.body.classList.toggle('tcNgang', ngang);
    if (!ngang) document.body.style.setProperty('--hj', Math.round(Math.min(innerWidth * 0.62, innerHeight * 0.42)) + 'px');
    requestAnimationFrame(() => dispatchEvent(new Event('taille-jeu')));
  }
  addEventListener('resize', () => { if (document.body.classList.contains('tcPhu')) dispositionTel(); });
  screen.orientation?.addEventListener?.('change', () => { if (document.body.classList.contains('tcPhu')) { document.body.style.removeProperty('--hj'); ngangAvant = null; setTimeout(dispositionTel, 150); } });
  function montrerVue(v) {
    vue = v;
    for (const [id, k] of [['tcListe', 'liste'], ['tcConv', 'conv'], ['tcPick', 'pick'], ['tcInfo', 'info']]) $(id).style.display = k === v ? '' : 'none';
  }
  $('btnChat').addEventListener('click', () => (tcOuvert() ? fermerTC() : ouvrirTC()));
  for (const b of document.querySelectorAll('#tc .tcX')) b.addEventListener('click', fermerTC);
  for (const b of document.querySelectorAll('#tc .tcRetour')) b.addEventListener('click', retour);
  function retour() {
    if (vue === 'info') return montrerVue('conv');
    if (vue === 'pick' && pickMode === 'ajout') return ouvrirInfo();
    fermerConv(); montrerVue('liste'); majListe();
  }
  $('tc').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); if (vue === 'liste') fermerTC(); else retour(); }
    e.stopPropagation();   // taper un message ne fait pas marcher le personnage
  });
  addEventListener('keydown', e => {
    if (e.repeat || ecrit(e)) return;
    if (e.key === 'Enter' && entre && !tcOuvert() && !ctx.ovOuvert() && !visible('muMenu')) { e.preventDefault(); ouvrirTC(ouverte || null); return; }
    if (e.key === 'Escape' && tcOuvert()) { e.preventDefault(); fermerTC(); return; }
    if (e.code === 'F1') { e.preventDefault(); visible('aide') ? closeModal('aide') : openModal('aide'); return; }
    if (!entre || ctx.ovOuvert() && !visible('sanh') && !visible('gameBox')) return;
    if (e.code === 'KeyO' && !ctx.DC?.actif && !CT.actif && !BAI?.actif) { e.preventDefault(); visible('sanh') ? closeModal('sanh') : ouvrirSanh(onglet); }
    else if (e.code === 'KeyG' && !ctx.DC?.actif && !CT.actif && !BAI?.actif) { e.preventDefault(); visible('gameBox') ? closeModal('gameBox') : ouvrirGame(); }
  });

  // ----- une conversation -----
  function ouvrirConv(cid) {
    fermerConv();
    ouverte = cid; msgs = [];
    montrerVue('conv'); majTete();
    if (cid === 'chung') { rendreMsgs(); marquerLu(); }
    else {
      $('tcMsgs').innerHTML = '<div class="tcJour">Đang tải…</div>';
      stopMsgs = R.ecouter('tinnhan/' + cid, {
        ajout: (k, m) => { if (!m) return; msgs.push({ ...m, id: k }); planifierRendu(); },
        dernier: 100,
        erreur: e => { $('tcMsgs').innerHTML = '<div class="tcJour">Không đọc được tin nhắn (luật Firebase chưa cập nhật).</div>'; luatManquant(e); },
      });
      setTimeout(() => { if (ouverte === cid && !msgs.length) rendreMsgs(); }, 1200);
    }
    $('tcJeuMenu').style.display = 'none';
    if (!tel()) setTimeout(() => $('tcIn').focus(), 30);
  }
  let rendu = 0;
  function planifierRendu() { if (rendu) return; rendu = requestAnimationFrame(() => { rendu = 0; rendreMsgs(); marquerLu(); }); }
  function fermerConv() { stopMsgs?.(); stopMsgs = null; ouverte = null; }
  function majTete() {
    const cid = ouverte; if (!cid) return;
    $('tcTitre').textContent = titreConv(cid);
    const m = convs.get(cid)?.meta;
    let s = '';
    if (cid === 'chung') s = `${MU.autres.size + 1} người đang trong trường`;
    else if (m?.loai === 'nhom') s = `${Object.keys(m.thanhvien || {}).length} thành viên`;
    else { const a = autreDe(cid); s = [MU.autres.has(a) ? '● đang trong trường' : 'không có trong trường', lopKhoa(a)].filter(Boolean).join(' · '); }
    $('tcSous').textContent = s;
    $('tcInfoBtn').style.display = m?.loai === 'nhom' ? '' : 'none';
  }
  function majPresenceTC() { if (tcOuvert() && vue === 'conv') majTete(); if (tcOuvert() && vue === 'liste') majListe(); }
  function rendreMsgs() {
    const box = $('tcMsgs'), enBas = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    const L = ouverte === 'chung' ? chung : msgs;
    box.innerHTML = '';
    if (!L.length) box.innerHTML = `<div class="tcJour">${ouverte === 'chung' ? 'Chưa có tin nào. Chào mọi người đi!' : 'Chưa có tin nhắn. Gửi lời chào nhé!'}</div>`;
    let jour = '', prec = null;
    const nh = ouverte === 'chung' || convs.get(ouverte)?.meta?.loai === 'nhom';
    for (const m of L) {
      const j = new Date(m.t).toDateString();
      if (j !== jour) { jour = j; const d = document.createElement('div'); d.className = 'tcJour'; d.textContent = new Date(m.t).toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' }); box.appendChild(d); prec = null; }
      if (m.sys) { const d = document.createElement('div'); d.className = 'tcJour'; d.textContent = m.texte; box.appendChild(d); prec = null; continue; }
      const d = document.createElement('div'), mien = m.uid === moi;
      d.className = 'bl' + (mien ? ' moi' : '');
      const auteur = nh && !mien && prec !== m.uid ? `<span class="au">${esc(m.nom)}${m.a ? ' (riêng)' : ''}</span>` : '';
      let corps = lier(m.texte);
      if (m.carte) {
        const c = m.carte, j2 = JEUX[c.jeu];
        const t = c.k === 'gap' ? `📍 ${esc(m.nom)} mời đến chỗ bạn ấy` : c.k === 'moi' ? `${j2?.ic || '🎮'} ${esc(m.nom)} rủ chơi ${esc(j2?.nom.toLowerCase() || 'game')}` : `${j2?.ic || '🎮'} Mời vào ${esc(j2?.nom.toLowerCase() || 'game')} đang chơi`;
        corps = `<div class="carteJeu"><b>${t}</b>${c.tu === moi && c.k !== 'san' && c.k !== 'ban' ? '<small>Bạn đã gửi lời rủ này.</small>' : `<button type="button" data-carte="${esc(JSON.stringify(c))}">▶ ${c.k === 'gap' ? 'Đến ngay' : 'Vào chơi'}</button>`}</div>`;
      }
      d.innerHTML = `${auteur}${corps}<span class="hh">${heure(m.t)}</span>`;
      box.appendChild(d); prec = m.uid;
    }
    for (const b of box.querySelectorAll('[data-carte]')) b.onclick = () => { let c; try { c = JSON.parse(b.dataset.carte); } catch { return; } fermerTC(); executerLien(c); };
    if (enBas || L.length && L[L.length - 1].uid === moi) box.scrollTop = box.scrollHeight;
  }
  function marquerLu() {
    if (!ouverte || !tcOuvert() || document.hidden) return;
    if (ouverte === 'chung') { docChung = R ? R.heure() : Date.now(); localStorage.setItem('lycee-chung-doc', docChung); }
    else if (R && luatOk) { const c = convs.get(ouverte); if (c && nonLus(ouverte)) { c.idx = { ...(c.idx || {}), doc: R.heure() }; R.set(`cuachoi/${moi}/${ouverte}/doc`, R.heure()); } }
    majListe();
  }
  document.addEventListener('visibilitychange', marquerLu);

  // ----- envoyer -----
  async function envoyer(cid, texte, carte = null, sys = false) {
    texte = String(texte || '').trim(); if (!texte || !R) return;
    const t = R.heure();
    if (!entre) { indice('Bấm « Vào trường » trước đã.'); return; }
    if (cid === 'chung') { R.push('chat', { uid: moi, nom: MU.nom, texte: texte.slice(0, 300), t, ...(carte ? { carte } : {}) }); return; }
    const c = convs.get(cid), membres = Object.keys(c?.meta?.thanhvien || {});
    try {
      R.push('tinnhan/' + cid, { uid: moi, nom: MU.nom, texte: texte.slice(0, 1000), t, ...(carte ? { carte } : {}), ...(sys ? { sys: 1 } : {}) });
      await R.update('hoithoai/' + cid, { cuoi: { uid: moi, nom: MU.nom, texte: (carte ? texte.replace(/:?\s*https?:\/\/\S+/g, '') : texte).slice(0, 120), t } });
      for (const u of membres) R.set(`cuachoi/${u}/${cid}/t`, t);
    } catch (e) { luatManquant(e); indice('Không gửi được tin nhắn (luật Firebase).', 3500); }
  }
  function envoyerSaisie() {
    const i = $('tcIn'), t = i.value.trim(); if (!t || !ouverte) return;
    envoyer(ouverte, t); i.value = ''; ajusterSaisie();
  }
  $('tcForm').addEventListener('submit', e => { e.preventDefault(); envoyerSaisie(); if (tel()) $('tcIn').focus(); });
  $('tcIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !tel()) { e.preventDefault(); envoyerSaisie(); } });
  function ajusterSaisie() { const i = $('tcIn'); i.style.height = 'auto'; i.style.height = Math.min(120, i.scrollHeight + 2) + 'px'; }
  $('tcIn').addEventListener('input', ajusterSaisie);
  $('tcIn').addEventListener('focus', () => setTimeout(() => { const b = $('tcMsgs'); b.scrollTop = b.scrollHeight; }, 300));   // clavier du téléphone
  $('tcJeu').addEventListener('click', () => { const m = $('tcJeuMenu'); m.style.display = m.style.display === 'none' ? '' : 'none'; });
  for (const b of document.querySelectorAll('#tcJeuMenu [data-moi]')) b.addEventListener('click', () => {
    $('tcJeuMenu').style.display = 'none';
    const k = b.dataset.moi, o = k === 'gap' ? { k: 'gap', tu: moi } : { k: 'moi', jeu: k, tu: moi };
    envoyer(ouverte, `${decrire(o).court}: ${urlLien(o)}`, carteDe(o));
  });

  // ----- nouvelle conversation : 1-1 ou nhóm -----
  async function ouvrirRieng(uid) {
    if (!R || !uid || uid === moi) return;
    if (!entre) { indice('Bấm « Vào trường » trước đã.'); return; }
    const cid = 'r_' + [moi, uid].sort().join('_');
    if (!tcOuvert()) ouvrirTC();
    if (!convs.get(cid)?.meta) {
      try {
        await R.update('hoithoai/' + cid, { loai: 'rieng', ['thanhvien/' + moi]: true, ['thanhvien/' + uid]: true, t: R.heure() });
        await R.set(`cuachoi/${moi}/${cid}/t`, R.heure());
      } catch (e) { luatManquant(e); indice('Chưa nhắn riêng được: cần cập nhật luật Firebase. Tạm thời chat ở « Cả trường ».', 5000); montrerVue('liste'); return; }
      if (!convs.has(cid)) convs.set(cid, { meta: null, idx: {}, stop: null });
      const c = convs.get(cid);
      if (!c.meta) c.meta = { loai: 'rieng', thanhvien: { [moi]: true, [uid]: true } };
    }
    ouvrirConv(cid);
  }
  function gensConnus() {
    const L = new Map();
    for (const [u, h] of hs) if (u !== moi && h?.ten) L.set(u, { uid: u, nom: h.ten, ...infoDe(u), enLigne: MU.autres.has(u) });
    for (const [u, a] of MU.autres) if (a.d) L.set(u, { uid: u, nom: a.d.nom, ...infoDe(u), enLigne: true });
    return [...L.values()].sort((a, b) => (b.enLigne - a.enLigne) || a.nom.localeCompare(b.nom, 'vi'));
  }
  const choisis = new Set();
  function ouvrirPick(mode) {
    pickMode = mode; choisis.clear();
    $('tcPickTitre').textContent = mode === 'rieng' ? 'Nhắn cho ai?' : mode === 'nhom' ? 'Nhóm mới' : 'Thêm người vào nhóm';
    $('tcNomNhom').style.display = mode === 'nhom' ? '' : 'none'; $('tcNomNhom').value = '';
    $('tcPickBas').style.display = mode === 'rieng' ? 'none' : '';
    $('tcCreer').textContent = mode === 'nhom' ? 'Tạo nhóm' : 'Thêm';
    $('tcCherche').value = '';
    montrerVue('pick'); rendrePick();
    if (!tel()) setTimeout(() => (mode === 'nhom' ? $('tcNomNhom') : $('tcCherche')).focus(), 30);
  }
  function rendrePick() {
    const q = $('tcCherche').value.trim().toLowerCase(), ul = $('tcGens'); ul.innerHTML = '';
    const deja = pickMode === 'ajout' ? new Set(Object.keys(convs.get(ouverte)?.meta?.thanhvien || {})) : new Set();
    const L = gensConnus().filter(g => !deja.has(g.uid) && (!q || [g.nom, g.lop, g.khoa].join(' ').toLowerCase().includes(q)));
    if (!L.length) ul.innerHTML = `<li><span class="tx"><small>${q ? 'Không tìm thấy ai.' : 'Chưa có ai khác. Mời bạn bè vào trường bằng link (👥 Trong trường → 🔗).'}</small></span></li>`;
    for (const g of L) {
      const l = document.createElement('li');
      l.innerHTML = `${avatar(g.uid, g.nom, g.enLigne)}<span class="tx"><b>${esc(g.nom)}</b><small>${esc([g.lop && 'Lớp ' + g.lop, g.khoa && 'Khóa ' + g.khoa].filter(Boolean).join(' · ') || (g.enLigne ? 'đang trong trường' : ''))}</small></span>${pickMode === 'rieng' ? '' : `<input type="checkbox" ${choisis.has(g.uid) ? 'checked' : ''} aria-label="Chọn ${esc(g.nom)}">`}`;
      l.onclick = e => {
        if (pickMode === 'rieng') { ouvrirRieng(g.uid); return; }
        if (choisis.has(g.uid)) choisis.delete(g.uid); else choisis.add(g.uid);
        const cb = l.querySelector('input'); if (e.target !== cb) cb.checked = choisis.has(g.uid);
      };
      ul.appendChild(l);
    }
  }
  $('tcCherche').addEventListener('input', rendrePick);
  $('tcNouv').addEventListener('click', () => ouvrirPick('rieng'));
  $('tcNhom').addEventListener('click', () => ouvrirPick('nhom'));
  $('tcCreer').addEventListener('click', async () => {
    if (!R) return;
    if (pickMode === 'ajout') {
      const cid = ouverte; if (!choisis.size) return;
      try {
        await R.update('hoithoai/' + cid, Object.fromEntries([...choisis].map(u => ['thanhvien/' + u, true])));
        for (const u of choisis) R.set(`cuachoi/${u}/${cid}/t`, R.heure());
        envoyer(cid, `${MU.nom} đã thêm ${[...choisis].map(nomDe).join(', ')} vào nhóm`, null, true);
      } catch (e) { luatManquant(e); return; }
      ouvrirConv(cid); return;
    }
    const ten = $('tcNomNhom').value.trim();
    if (!ten) { $('tcNomNhom').focus(); $('tcNomNhom').placeholder = 'Ghi tên nhóm trước đã'; return; }
    if (!choisis.size) { indice('Chọn ít nhất một người vào nhóm.'); return; }
    const cid = 'n_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const tv = { [moi]: true }; for (const u of choisis) tv[u] = true;
    try {
      await R.set('hoithoai/' + cid, { loai: 'nhom', ten: ten.slice(0, 40), thanhvien: tv, tao: moi, t: R.heure() });
      await Promise.all(Object.keys(tv).map(u => R.set(`cuachoi/${u}/${cid}/t`, R.heure())));
    } catch (e) { luatManquant(e); indice('Chưa tạo nhóm được: cần cập nhật luật Firebase.', 4000); return; }
    if (!convs.has(cid)) convs.set(cid, { meta: null, idx: {}, stop: null });
    const c = convs.get(cid); if (!c.meta) c.meta = { loai: 'nhom', ten, thanhvien: tv };
    envoyer(cid, `${MU.nom} đã tạo nhóm « ${ten} »`, null, true);
    ouvrirConv(cid);
  });
  // infos du groupe
  function ouvrirInfo() {
    const m = convs.get(ouverte)?.meta; if (!m || m.loai !== 'nhom') return;
    $('tcRenom').value = m.ten || '';
    const ul = $('tcMembres'); ul.innerHTML = '';
    for (const u of Object.keys(m.thanhvien || {})) {
      const l = document.createElement('li');
      l.innerHTML = `${avatar(u, nomDe(u), MU.autres.has(u) || u === moi)}<span class="tx"><b>${esc(nomDe(u))}${u === moi ? ' (bạn)' : ''}</b><small style="display:block;opacity:.7">${esc(lopKhoa(u))}</small></span>`;
      ul.appendChild(l);
    }
    montrerVue('info');
  }
  $('tcInfoBtn').addEventListener('click', ouvrirInfo);
  $('tcRenom').addEventListener('change', () => {
    const t = $('tcRenom').value.trim().slice(0, 40), cid = ouverte; if (!t || !R) return;
    R.update('hoithoai/' + cid, { ten: t }).then(() => envoyer(cid, `${MU.nom} đã đổi tên nhóm thành « ${t} »`, null, true)).catch(luatManquant);
  });
  $('tcAjout').addEventListener('click', () => ouvrirPick('ajout'));
  $('tcQuitter').addEventListener('click', async function () {
    if (!this.dataset.ok) { this.dataset.ok = 1; this.textContent = 'Bấm lần nữa để rời nhóm'; setTimeout(() => { delete this.dataset.ok; this.textContent = 'Rời nhóm'; }, 4000); return; }
    const cid = ouverte;
    await envoyer(cid, `${MU.nom} đã rời nhóm`, null, true);
    try { await R.remove(`hoithoai/${cid}/thanhvien/${moi}`); await R.remove(`cuachoi/${moi}/${cid}`); } catch (e) { console.warn(e); }
    fermerConv(); montrerVue('liste');
  });

  // le menu sur une personne (multi.js) : « Nhắn tin riêng »
  ctx.MU_ctx.nhanTin = uid => ouvrirRieng(uid);
  ctx.MU_ctx.ouvrirSanh = o => ouvrirSanh(o);
  ctx.MU_ctx.surConnexion = surConnexion;
  if (MU.R) surConnexion(MU.R);

  window.__truong = { convs, get chung() { return chung; }, ouvrirTC, fermerTC, ouvrirRieng, ouvrirConv, envoyer, partager, executerLien, ouvrirSanh, ouvrirGame, urlLien, parties };
  return { vao, ouvrirTC, fermerTC, tcOuvert, ouvrirSanh, ouvrirGame };
}
