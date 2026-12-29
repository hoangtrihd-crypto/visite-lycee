// v12 : chơi nhiều người trong map.
// - thấy người chơi khác đi lại (nhân vật của họ, tên trên đầu) ;
// - chat chữ (Enter) ;
// - nhìn vào một người rồi bấm chuột (hoặc chạm) → menu : nhắn tin / mời đánh cờ ;
// - người kia nhận lời → bàn cờ hiện giữa hai người, hai bên đánh với nhau ;
// - link mời : mở link là xuất hiện cạnh người gửi.
// Dữ liệu (xem rules.json) : joueurs/{uid}, chat/{id}, invitations/{uid}/{de}, parties/{id}.
import { connecter } from './reseau.js';
import { jeu as jeuDe } from './jeux/jeux.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// version du code : deux machines avec des versions différentes (cache du navigateur) ne jouent pas bien ensemble
const VERSION = '2026-12-25-v37';
const VANG = 15 * 60000;   // đứng yên 15 phút : cho ra khỏi trường (anh LE)
const MAY = (() => {   // loại máy + trình duyệt, hiện trong danh sách (phím O)
  const u = navigator.userAgent;
  const os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : '?';
  const nav = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : '';
  return nav ? os + ' · ' + nav : os;
})();
export function initMulti(ctx) {
  const { THREE, scene, camera, canvas, UNITE, H2T, P, EXT, EYE, construire, lireConfig } = ctx;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const mode = params.get('reseau') === 'local' || window.__chi ? 'local' : 'firebase';
  let R = null, moiUid = null;
  // v17 : hồ sơ (tên, lớp, khóa) nhập ở cửa sổ vào trường (index.html, window.hoSo)
  const hoSo = () => window.hoSo?.lire() || {};
  let nom = params.get('nom') || hoSo().ten || localStorage.getItem('lycee-nom') || '';
  if (!nom) nom = 'Khách ' + (100 + Math.floor(Math.random() * 900));
  let daVao = false, nghi = false;   // daVao : a bấm « Vào trường » ; nghi : trường đang mở ở tab khác (truong.js)
  const autres = new Map();     // uid → { d (données), p (personnage), etiq, pos, yaw }
  let partie = null;            // { id, adv, stop }
  const gap = params.get('gap');
  let gapFait = false;

  // ---------- connexion ----------
  const etat = (t, cls = '') => { const e = $('muEtat'); e.className = cls; e.querySelector('span').textContent = t; };
  etat('Đang kết nối…');
  connecter(mode).then(r => {
    R = r; moiUid = r.uid; vaoA = R.heure();
    R.supprimerAuDepart('joueurs/' + moiUid);
    R.ecouter('joueurs', { ajout: majAutre, change: majAutre, retrait: retirerAutre });
    R.ecouter('invitations/' + moiUid, { ajout: recevoir, change: recevoir });
    R.ecouter('parties', { ajout: majTable, change: majTable, retrait: id => majTable(id, null), depuis: { cle: 't', val: R.heure() - 24 * 3600000 } });
    publier(true); ghiHoSo();
    ctx.surConnexion?.(R);
    setInterval(() => { publier(true); for (const [u, a] of autres) if (a.d?.t && R.heure() - a.d.t > 30000) retirerAutre(u); }, 4000);
    majEtat();
  }).catch(e => {
    console.warn('réseau :', e);
    etat('Không kết nối được mạng chơi chung', 'ko');
  });
  let vaoA = 0;
  // ---------- départ : onglet ou navigateur fermé → on efface tout ce qui est à moi tout de suite ----------
  // (Firebase le fait aussi tout seul avec onDisconnect, mais cela peut prendre jusqu'à une minute)
  function partir() {
    if (!R || !moiUid) return;
    try {
      if (partie?.jeu === 'dacau') quitterDaCau();
      if (assisA) R.update('parties/' + assisA, { ['assis/' + moiUid]: false, vide: R.heure() });
      if (tableSolo) { R.remove('parties/' + tableSolo); tableSolo = null; cleTable = ''; }
      if (sanSolo) R.remove('dacau/' + sanSolo);
      R.remove('joueurs/' + moiUid);
    } catch (e) { console.warn(e); }
  }
  addEventListener('pagehide', partir);
  addEventListener('beforeunload', partir);
  // ---------- đứng yên quá 15 phút : je sors de la liste (je reviens dès que je bouge) ----------
  let vang = false, tActif = Date.now(), dernierPosMoi = '';
  const reveil = () => { tActif = Date.now(); if (vang) { vang = false; ctx.indice('Bạn đã vào lại trường.', 2500); publier(true); } };
  for (const ev of ['keydown', 'pointerdown', 'wheel', 'touchstart']) addEventListener(ev, reveil, { passive: true, capture: true });
  setInterval(() => {
    if (!R || vang) return;
    const k = Math.round(P.pos[0]) + ',' + Math.round(P.pos[1]) + ',' + Math.round(P.yaw);
    if (k !== dernierPosMoi) { dernierPosMoi = k; tActif = Date.now(); }
    if ((ctx.CT.actif || ctx.BAI?.actif) || ctx.DC?.actif || window.__xem?.dangPhat || window.__sk?.toi || window.__sk?.chu || window.__nhac?.chuoi) { tActif = Date.now(); return; }   // assis à une table, sur un sân : il joue
    if (Date.now() - tActif > VANG) {
      vang = true; partir();
      ctx.indice('Bạn đứng yên 15 phút nên đã được cho ra khỏi trường. Đi lại hoặc bấm phím bất kỳ để vào lại.', 8000);
    }
  }, 5000);
  // les autres : quelqu'un qui n'a pas bougé depuis 15 min (même avec un vieux code) n'est plus montré
  const bouge = new Map();   // uid → { k, t }
  function immobile(uid, d) {
    const k = d.x + ',' + d.y + ',' + d.yaw, b = bouge.get(uid);
    if (!b || b.k !== k) { bouge.set(uid, { k, t: Date.now() }); return false; }
    return !d.co && !d.dc && !d.tb && !d.bai && !d.sk && !d.tt && Date.now() - b.t > VANG;
  }
  function majEtat() {
    if (!R) return;
    const n = [...autres.values()].length;
    etat(n ? `Trực tuyến · ${n + 1} người trong trường` : 'Trực tuyến · chỉ có bạn', 'ok');
  }

  // ---------- ma présence ----------
  let dernier = '', tPub = 0;
  function cfgPublic() {
    const c = structuredClone(lireConfig());
    for (const k of Object.keys(c)) if (typeof c[k] === 'string' && c[k].length > 300) delete c[k];   // pas de photo dans le réseau
    if (c.visage) delete c.visage;
    return c;
  }
  function publier(force = false) {
    if (!R || vang || !daVao || nghi) return;
    const v = Math.hypot(P.vel[0], P.vel[1]) / (((ctx.AV.cfg?.taille) || 1.65) * UNITE);
    const d = {
      nom, lop: hoSo().lop || '', khoa: hoSo().khoa || '', cfg: cfgPublic(), x: Math.round(P.pos[0]), y: Math.round(P.pos[1]), z: Math.round(P.pos[2] - EXT[2]),
      yaw: Math.round(P.yaw * 10) / 10, v: Math.round(v * 100) / 100, ch: ctx.dangChay?.() ? 1 : 0, bay: P.ground ? 0 : 1, ver: VERSION, may: MAY, vao: vaoA || null, co: assisA || partie?.id || null, dc: monSan() || null, tb: (ctx.CT.actif && !ctx.CT.enLigne && tableSolo) || null, bai: ctx.BAI?.idTable?.() || null, xem: window.__xem?.ma || null, sk: window.__sk?.tin() || null, tt: window.__tt?.tin() || null, dt: window.__dongTac?.() || null,   /* v33 : động tác */   // v22 : mã phát màn hình (xem.js)
    };
    const j = JSON.stringify(d);
    if (!force && j === dernier) return;
    dernier = j; d.t = R.heure();
    Promise.resolve(R.set('joueurs/' + moiUid, d)).then(() => { if (loiKo) { loiKo = false; majEtat(); } }).catch(e => {
      console.warn('réseau :', e); loiKo = true; etat('Máy chủ chưa cho ghi dữ liệu (luật Firebase)', 'ko');
    });
  }
  let loiKo = false;
  function changerNom(n) {
    n = String(n || '').trim().slice(0, 24); if (!n) return;
    nom = n; localStorage.setItem('lycee-nom', nom); publier(true); ghiHoSo();
  }
  // v17 : hồ sơ công khai (hs/{uid}) : tên hiện trong danh sách tin nhắn, kể cả khi người đó đã ra khỏi trường
  function ghiHoSo() {
    if (!R || !daVao || nghi) return;
    const h = hoSo();
    Promise.resolve(R.set('hs/' + moiUid, { ten: nom, lop: h.lop || '', khoa: h.khoa || '', cfg: cfgPublic(), t: R.heure() })).catch(e => console.warn('hồ sơ :', e?.message || e));
  }

  // ---------- les autres joueurs ----------
  function etiquette(texte) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64;
    const g = cv.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(4, 8, 248, 48, 22); g.fill();
    g.font = '600 30px system-ui,sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texte.length > 16 ? texte.slice(0, 15) + '…' : texte, 128, 33);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthWrite: false, transparent: true }));
    sp.scale.set(30, 7.5, 1); sp.renderOrder = 5;
    return sp;
  }
  function majAutre(uid, d) {
    if (uid === moiUid || !d) return;
    if (R && d.t && R.heure() - d.t > 30000) { retirerAutre(uid); return; }   // fantôme : onglet fermé sans onDisconnect
    if (immobile(uid, d)) { retirerAutre(uid); return; }   // đứng yên quá 15 phút : coi như đã ra
    let a = autres.get(uid);
    if (!a) { a = { d: null, p: null, etiq: null, pos: H2T(d.x, d.y, d.z), yaw: d.yaw, cfgJ: '' }; autres.set(uid, a); majEtat(); }
    const cfgJ = JSON.stringify(d.cfg || {});
    if (ctx.AV.lib && cfgJ !== a.cfgJ) {
      if (a.p) { scene.remove(a.p.objet); a.p.libere(); }
      a.p = construire(ctx.AV.lib, d.cfg || {}, { unite: UNITE }); a.cfgJ = cfgJ; a.dtCu = null;
      a.p.objet.traverse(o => { if (o.isMesh) o.userData.joueur = uid; });
      a.p.objet.userData.perso = true;   // bóng khi đi dạo (game.js)
      scene.add(a.p.objet);
    }
    if (!a.etiq || a.d?.nom !== d.nom) { if (a.etiq) scene.remove(a.etiq); a.etiq = etiquette(d.nom || '?'); scene.add(a.etiq); }
    a.d = d;
    if (d.ver !== VERSION && !a.verDit) { a.verDit = true; ctx.indice(`${d.nom || 'Một người'} đang dùng bản game khác bản của bạn. Hai bên bấm Ctrl+F5 để tải bản mới nhất.`, 6000); }
    if (!gapFait && gap === uid) { gapFait = true; allerVers(uid); ctx.indice(`Bạn đang ở cạnh ${d.nom}. Nhìn vào bạn ấy rồi bấm chuột để mời chơi.`, 5000); }
  }
  function retirerAutre(uid) {
    const a = autres.get(uid); if (!a) return;
    if (a.p) { scene.remove(a.p.objet); a.p.libere(); }
    if (a.etiq) scene.remove(a.etiq);
    autres.delete(uid); majEtat();
    if (assisA && tablesData.get(assisA)?.joueurs?.[uid]) ctx.CT.majAssisAdv(false);
  }
  // quand la bibliothèque des personnages arrive après les premiers joueurs
  function refaire() { for (const [uid, a] of autres) { a.cfgJ = ''; majAutre(uid, a.d); } }

  const cungTg = (uid, a) => (window.__sk?.cua(uid, a.d?.sk) ?? null) === (window.__sk?.tg() ?? null);   // v30 : mỗi chương trình sân khấu là một thế giới riêng
  const _v = new THREE.Vector3();
  function image(dt) {
    if (R && !(ctx.CT.actif || ctx.BAI?.actif) && !ctx.DC?.actif) { tPub += dt; if (tPub > 0.12) { tPub = 0; publier(); } }
    for (const [uid, a] of autres) {
      const d = a.d; if (!d) continue;
      const cible = H2T(d.x, d.y, d.z);
      if (a.pos.distanceTo(cible) > 400) a.pos.copy(cible); else a.pos.lerp(cible, Math.min(1, dt * 8));
      let dy = d.yaw - a.yaw; dy = ((dy + 540) % 360) - 180; a.yaw += dy * Math.min(1, dt * 10);
      // assis à une table : on le voit à la table ; sur un sân đá cầu : on le voit sur le sân (s'il est assez près pour qu'on le reçoive)
      const sanVu = d.dc && (d.dc === monSan() || vus.get(d.dc)?.rendu);
      const visible = cungTg(uid, a) && (d.dc ? !sanVu : !d.co && !d.tb && !d.bai) && !window.__daChup?.(uid) && !window.__tt?.an(uid);   // v35 : đang kéo co, đánh cầu lông thì thấy ở sân (the_thao.js)
      if (a.p) {
        a.p.objet.visible = visible;
        if (visible) { a.p.objet.position.copy(a.pos); a.p.objet.rotation.y = a.yaw * Math.PI / 180; if ((d.dt || null) !== (a.dtCu || null)) { a.dtCu = d.dt || null; a.p.dongTac(a.dtCu ? a.dtCu.split('#')[0] : null); }   // v33 : động tác
          a.p.maj(dt, d.v || 0, { chay: d.ch == null ? undefined : !!d.ch, bay: !!d.bay }); }
      }
      if (a.etiq) {
        a.etiq.visible = !(ctx.CT.actif || ctx.BAI?.actif) && !ctx.DC?.actif && visible;
        a.etiq.position.copy(a.pos); a.etiq.position.y += ((d.cfg?.taille) || 1.65) * UNITE + 9;
        if (d.co && a.etiq.visible) a.etiq.position.y -= 20;
      }
    }
    viser();
    regarderSans(dt);
    publierTableSolo(dt);
  }

  // ---------- viser / cliquer sur quelqu'un ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let vise = null;
  function chercher(x, y) {   // x, y : coordonnées écran normalisées
    ndc.set(x, y); camera.updateMatrixWorld(true); ray.setFromCamera(ndc, camera);
    let best = null, bd = 260;   // ~6,5 m
    for (const [uid, a] of autres) {
      if (!a.d || a.d.co || a.d.bai || !cungTg(uid, a)) continue;
      const h = ((a.d.cfg?.taille) || 1.65) * UNITE;
      // distance du rayon au segment pieds → tête
      for (let k = 0.15; k <= 0.95; k += 0.2) {
        _v.copy(a.pos); _v.y += h * k;
        const t = _v.clone().sub(ray.ray.origin).dot(ray.ray.direction);
        if (t < 0 || t > bd) continue;
        const dist = ray.ray.distanceToPoint(_v);
        if (dist < 14 && t < bd) { bd = t; best = uid; }
      }
    }
    return best;
  }
  function viser() {
    const n = $('muVise');
    if (!R || (ctx.CT.actif || ctx.BAI?.actif) || ctx.DC?.actif || document.pointerLockElement !== canvas) { vise = null; n.style.display = 'none'; return; }
    vise = chercher(0, 0);
    if (vise) { n.innerHTML = `<b>${esc(autres.get(vise).d.nom)}</b> · bấm chuột: nói chuyện, mời chơi`; n.style.display = 'block'; }
    else n.style.display = 'none';
  }
  canvas.addEventListener('mousedown', e => {
    if (e.button !== 0 || window.__spec?.actif) return;   // v22 : người xem kéo chuột để xoay, không mở menu
    if (document.pointerLockElement === canvas) { if (vise) ouvrirMenu(vise); return; }
    if ((ctx.CT.actif || ctx.BAI?.actif) || ctx.DC?.actif) return;   // souris libre (Alt) : on vise sous le curseur
    const r = canvas.getBoundingClientRect();
    const uid = chercher(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (uid) ouvrirMenu(uid);
  });
  canvas.addEventListener('pointerup', e => {   // téléphone : toucher quelqu'un
    if (e.pointerType === 'mouse' || window.__game?.GIU?.vua || window.__spec?.actif || (ctx.CT.actif || ctx.BAI?.actif) || ctx.DC?.actif) return;
    const r = canvas.getBoundingClientRect();
    const uid = chercher(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (uid) ouvrirMenu(uid);
  });

  // ---------- menu sur une personne ----------
  let menuUid = null;
  function ouvrirMenu(uid) {
    const a = autres.get(uid); if (!a) return;
    menuUid = uid;
    $('muNomMenu').textContent = a.d.nom;
    ctx.ouvrirModal('muMenu');
  }
  $('muNhan').addEventListener('click', () => {
    ctx.fermerModal('muMenu'); ctx.nhanTin?.(menuUid);
  });
  $('muMoiCo').addEventListener('click', () => { ctx.fermerModal('muMenu'); inviter(menuUid, 'cotuong', 'cotuong'); });
  $('muMoiVua').addEventListener('click', () => { ctx.fermerModal('muMenu'); inviter(menuUid, 'cotuong', 'covua'); });
  $('muMoiCaro').addEventListener('click', () => { ctx.fermerModal('muMenu'); inviter(menuUid, 'cotuong', 'caro'); });
  $('muMoiDc').addEventListener('click', () => { ctx.fermerModal('muMenu'); inviter(menuUid, 'dacau'); });
  $('muMoiBai')?.addEventListener('click', () => { ctx.fermerModal('muMenu'); ctx.moiBai?.(menuUid); });   // v18
  $('muDen').addEventListener('click', () => { ctx.fermerModal('muMenu'); allerVers(menuUid); });

  // ---------- invitations ----------
  const attente = new Map();   // uid invité → minuterie
  function inviter(uid, jeu, co = 'cotuong', extra = {}) {   // jeu : 'cotuong' (une table : co = cotuong / covua / caro) ou 'dacau'
    const a = autres.get(uid); if (!a || !R) return;
    if (jeu === 'dacau' && a.d.co) { ctx.indice(`${a.d.nom} đang chơi với người khác.`); return; }
    if (jeu === 'cotuong' && mesTables().length >= MAX_VAN) { ctx.indice(`Bạn đang có ${MAX_VAN} ván cờ: dừng bớt một ván (phím O) rồi mời tiếp.`, 4000); return; }
    if (jeu === 'cotuong' && mesTables(uid).length >= MAX_VAN) { ctx.indice(`${a.d.nom} đang có ${MAX_VAN} ván cờ rồi.`, 3500); return; }
    const inv = { type: 'moi', jeu, nom, t: R.heure(), ...extra };
    if (jeu !== 'dacau') inv.co = co;
    if (jeu === 'dacau') Object.assign(inv, {   // mes réglages de đá cầu : nombre de bạn máy, niveau, rayon du sân
      nb: Math.min(3, Math.max(0, +(localStorage.getItem('dacau-nb') ?? 1))), niveau: ['facile', 'normal', 'difficile'].includes(localStorage.getItem('dacau-niveau')) ? localStorage.getItem('dacau-niveau') : 'normal',
      R: +(localStorage.getItem('dacau-rayon') || 2.8) });
    R.set(`invitations/${uid}/${moiUid}`, inv);
    ctx.indice(`Đã mời ${a.d.nom} ${jeu === 'dacau' ? 'đá cầu' : 'đánh ' + jeuDe(co).nom.toLowerCase()}. Chờ bạn ấy trả lời…`, 4000);
    clearTimeout(attente.get(uid));
    attente.set(uid, setTimeout(() => { attente.delete(uid); ctx.indice(`${a.d.nom} chưa trả lời lời mời.`, 3000); }, 60000));
  }
  let invitationsVues = new Set();
  function recevoir(de, inv) {
    if (!inv || de === moiUid) return;
    const cle = de + ':' + inv.t;
    if (invitationsVues.has(cle)) return; invitationsVues.add(cle);
    if (R.heure() - inv.t > 90000) return;   // trop vieille
    if (inv.jeu === 'bai') { ctx.BAI?.recevoir(de, inv); return; }   // v18 : bàn bài (bai/bai_map.js)
    if (inv.type === 'xin' && inv.auto && ctx.DC?.actif && monSan() === inv.san) accepterXin(de);   // invité par quelqu'un de mon sân
    else if (inv.type === 'xin' && inv.lien && ctx.DC?.actif && monSan() === inv.san) { ctx.indice(`${inv.nom} vào sân theo link bạn chia sẻ.`, 3500); accepterXin(de); }   // v17 : arrivé par mon link de sân
    else if (inv.type === 'moi' && inv.lien && !ctx.DC?.actif && !ctx.CT.actif && !invCourante) {   // v17 : arrivé par mon link « chơi với tôi » : on commence tout de suite
      ctx.indice(`${inv.nom} vào theo link của bạn: bắt đầu ${inv.jeu === 'dacau' ? 'đá cầu' : jeuDe(inv.co).nom.toLowerCase()}!`, 4000);
      invCourante = { de, inv }; repondre(true);
    }
    else if (inv.type === 'moi' || inv.type === 'xin') montrerInvitation(de, inv);
    else if (inv.type === 'reponse') {
      clearTimeout(attente.get(de)); attente.delete(de);
      R.remove(`invitations/${moiUid}/${de}`);   // réponse lue : on l'efface
      if (inv.ok && inv.partie) { if (inv.jeu === 'dacau') { if (partie?.jeu === 'dacau') partie.migre = true; rejoindreDaCau(inv.partie); } else if (tablesData.has(inv.partie)) asseoir(inv.partie); else asseoirApres = inv.partie; }
      else ctx.indice(`${inv.nom} không nhận lời lúc này.`, 3000);
    }
  }
  let invCourante = null;
  function montrerInvitation(de, inv) {
    invCourante = { de, inv };
    const xin = inv.type === 'xin';
    $('muInvTxt').innerHTML = xin ? `<b>${esc(inv.nom)}</b> xin vào đá cầu cùng bạn` : inv.xinBan ? `<b>${esc(inv.nom)}</b> xin đánh ${esc(jeuDe(inv.co).nom.toLowerCase())} với bạn` : inv.san ? `<b>${esc(inv.nom)}</b> mời bạn vào sân đá cầu đang chơi` : `<b>${esc(inv.nom)}</b> mời bạn ${inv.jeu === 'dacau' ? 'đá cầu' : 'đánh ' + jeuDe(inv.co).nom.toLowerCase()}`;
    $('muOui').textContent = xin ? 'Đồng ý (Y)' : 'Nhận lời (Y)';
    $('muInv').querySelector('small').textContent = xin ? 'Đồng ý: bạn ấy vào sân của bạn, ván mới bắt đầu' : inv.jeu === 'dacau' ? 'Nhận lời: sân đá cầu hiện ra quanh hai người' : 'Nhận lời: bàn cờ hiện ra giữa hai người';
    $('muInv').classList.add('on');
    clearTimeout(montrerInvitation.t);
    montrerInvitation.t = setTimeout(() => { if (invCourante?.de === de) repondre(false); }, 45000);
  }
  function repondre(ok) {
    const c = invCourante; if (!c) return;
    invCourante = null; $('muInv').classList.remove('on');
    R.remove(`invitations/${moiUid}/${c.de}`);
    if (!ok) { R.set(`invitations/${c.de}/${moiUid}`, { type: 'reponse', ok: false, nom, t: R.heure() }); return; }
    if (c.inv.type === 'xin') { accepterXin(c.de); return; }
    if (c.inv.san && c.inv.hote) {   // invité à entrer dans un sân déjà en jeu : on le dit à son chủ sân, qui nous fait entrer
      if (ctx.CT.actif) ctx.CT.sortir();
      R.set(`invitations/${c.inv.hote}/${moiUid}`, { type: 'xin', auto: true, jeu: 'dacau', san: c.inv.san, nom, t: R.heure() });
      ctx.indice('Đang vào sân…', 3000); return;
    }
    if (ctx.DC?.actif && partie && c.inv.jeu === 'dacau') { ctx.indice('Đang chơi với người khác: thoát ra trước rồi nhận lời.'); R.set(`invitations/${c.de}/${moiUid}`, { type: 'reponse', ok: false, nom, t: R.heure() }); return; }
    if (ctx.DC?.actif) ctx.DC.sortir();
    if (c.inv.jeu !== 'dacau' && mesTables().length >= MAX_VAN) { ctx.indice(`Bạn đang có ${MAX_VAN} ván cờ: không nhận thêm được.`, 3500); R.set(`invitations/${c.de}/${moiUid}`, { type: 'reponse', ok: false, nom, t: R.heure() }); return; }
    if (c.inv.jeu === 'dacau') creerDaCau(c.de, c.inv); else creerPartie(c.de, c.inv.co);
  }
  $('muOui').addEventListener('click', () => repondre(true));
  $('muNon').addEventListener('click', () => repondre(false));
  addEventListener('keydown', e => {
    if (!invCourante || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.code === 'KeyY') { e.preventDefault(); repondre(true); }
    else if (e.code === 'KeyN') { e.preventDefault(); repondre(false); }
  }, true);

  // ---------- cờ tướng : les tables en ligne (parties/{id}) ----------
  // { type:'cotuong', joueurs:{uid:'r'|'b'}, noms, cfgs, centre, rot, coups, assis:{uid:bool}, vide:heure|null, t }
  // Chacun voit toutes les tables (tables.js) ; on peut avoir 3 ván en même temps et passer de l'une à l'autre.
  const MAX_VAN = 3, VIDE_AVERTIR = 5 * 60000, VIDE_FIN = 6 * 60000;
  const tablesData = new Map();
  let assisA = null, asseoirApres = null;
  const avertis = new Set(), dernierLen = new Map();
  const expiree = d => d.vide && R && R.heure() - d.vide > VIDE_FIN;
  const mesTables = (uid = moiUid) => [...tablesData.entries()].filter(([, d]) => d.joueurs?.[uid] && !d.solo);
  const advDe = d => Object.keys(d.joueurs || {}).find(u => u !== moiUid);
  const toutesTables = new Map();   // v17 : toutes les tables (avec la machine aussi), pour la liste des game dans le trường
  const tablesBai = new Set();
  function majTable(id, d) {
    if (d?.type === 'bai' || tablesBai.has(id)) {   // v18 : bàn bài
      if (d?.type === 'bai') tablesBai.add(id); else tablesBai.delete(id);
      ctx.BAI?.majTable(id, d?.type === 'bai' ? d : null); return;
    }
    if (d && d.type === 'cotuong' && !d.fin && !(d.vide && R && R.heure() - d.vide > (d.solo ? 5 * 60000 : VIDE_FIN))) toutesTables.set(id, d); else toutesTables.delete(id);
    if (!d || d.type !== 'cotuong' || d.fin || expiree(d)) {
      tablesData.delete(id); ctx.TB.maj(id, null);
      if ($('muAvert').dataset.id === id) $('muAvert').classList.remove('on');
      if (assisA === id) { assisA = null; ctx.TB.cacher(null); if (ctx.CT.actif && ctx.CT.enLigne) { ctx.indice('Ván cờ đã dừng: bàn đã được dọn.', 3500); ctx.CT.sortir(); } }
      majBoutonBans(); return;
    }
    if (d.solo) {   // table contre la machine : la mienne est déjà dessinée par cotuong_map.js
      if (d.joueurs?.[moiUid]) ctx.TB.maj(id, null); else ctx.TB.maj(id, d);
      return;
    }
    tablesData.set(id, d); ctx.TB.maj(id, d);
    if (assisA === id) { ctx.CT.coupsDistants(d.coups || []); ctx.CT.majAssisAdv(!!d.assis?.[advDe(d)]); }
    if (asseoirApres === id && d.joueurs?.[moiUid]) { asseoirApres = null; asseoir(id); }
    // l'adversaire a joué à une table où je ne suis pas assis : prévenir
    const n = (d.coups || []).length, avant = dernierLen.get(id); dernierLen.set(id, n);
    if (d.joueurs?.[moiUid] && assisA !== id && avant !== undefined && n > avant) {
      const aMoi = (n % 2 === 0) === (d.joueurs[moiUid] === 'r');
      if (aMoi) ctx.indice(`${jeuDe(d.jeu).icone} ${jeuDe(d.jeu).nom}: ${d.noms?.[advDe(d)] || 'Bạn'} đã đi. Đến lượt bạn (phím O → Ngồi vào bàn).`, 4500);
    }
    if (d.vide == null) avertis.delete(id);
    majBoutonBans();
  }
  function creerPartie(de, co) {
    const a = autres.get(de); if (!a) return;
    const moiP = H2T(P.pos[0], P.pos[1], P.pos[2] - EXT[2]), luiP = H2T(a.d.x, a.d.y, a.d.z);
    let dir = luiP.clone().sub(moiP); dir.y = 0;
    if (dir.length() < 1) dir.set(Math.cos(P.yaw * Math.PI / 180), 0, -Math.sin(P.yaw * Math.PI / 180));
    dir.normalize();
    const centre = moiP.clone().lerp(luiP, 0.5); centre.y = Math.max(moiP.y, luiP.y);
    if (moiP.distanceTo(luiP) > 2.5 * UNITE) centre.copy(moiP).addScaledVector(dir, 0.7 * UNITE);   // trop loin : la table devant moi
    const hc = ctx.versHammer(centre);
    const t = ctx.trace([hc[0], hc[1], hc[2] + EXT[2] + 4], [hc[0], hc[1], hc[2] - 300]);
    if (!t.start) hc[2] = t.end[2] - EXT[2];
    const rot = Math.atan2(dir.x, dir.z);
    const id = R.push('parties', {
      type: 'cotuong', jeu: jeuDe(co).id, joueurs: { [de]: 'r', [moiUid]: 'b' }, noms: { [de]: a.d.nom, [moiUid]: nom },
      cfgs: { [de]: a.d.cfg || {}, [moiUid]: cfgPublic() }, assis: { [de]: false, [moiUid]: false },
      centre: hc.map(v => Math.round(v * 10) / 10), rot, coups: [], t: R.heure(),
    });
    R.set(`invitations/${de}/${moiUid}`, { type: 'reponse', ok: true, jeu: 'cotuong', partie: id, nom, t: R.heure() });
    if (tablesData.has(id)) asseoir(id); else asseoirApres = id;
  }
  // s'asseoir à une de mes tables (en se levant de celle où l'on était)
  function asseoir(id) {
    const d = tablesData.get(id); if (!d || !d.joueurs?.[moiUid]) return;
    if (ctx.DC?.actif) ctx.DC.sortir();
    if (ctx.CT.actif) ctx.CT.sortir();   // se lève de l'autre table (ou de la table contre la machine)
    if (!ctx.AV.lib) { ctx.indice('Đang tải nhân vật, chờ một chút…'); return; }
    assisA = id; ctx.TB.cacher(id);
    if ($('muAvert').dataset.id === id) $('muAvert').classList.remove('on');
    R.update('parties/' + id, { ['assis/' + moiUid]: true, vide: null });
    const adv = advDe(d), c = d.centre || [0, 0, 0];
    ctx.CT.entrerEnLigne({
      lib: ctx.AV.lib, jeu: d.jeu || 'cotuong', cote: d.joueurs[moiUid], cfgAdv: d.cfgs?.[adv], nomAdv: d.noms?.[adv] || 'Bạn', assisAdv: !!d.assis?.[adv],
      centre: H2T(c[0], c[1], c[2]), rot: d.rot || 0, coups: d.coups || [],
      envoyer: coups => R.set(`parties/${id}/coups`, coups),
      quitter: () => lever(id),
      arreter: () => arreter(id),
    });
    publier(true); majBoutonBans();
  }
  function lever(id) {
    if (assisA === id) { assisA = null; ctx.TB.cacher(null); }
    const d = tablesData.get(id); if (!d) return;
    const reste = Object.entries(d.assis || {}).some(([u, v]) => v && u !== moiUid && autres.has(u));
    R.update('parties/' + id, { ['assis/' + moiUid]: false, vide: reste ? null : R.heure() });
    publier(true);
  }
  function arreter(id) {
    if (assisA === id) { assisA = null; ctx.TB.cacher(null); }
    R.remove('parties/' + id);
  }
  // bàn trống : 5 phút → báo ; 6 phút → dọn bàn
  setInterval(() => {
    if (!R) return;
    for (const [id, d] of mesTables()) {
      const quelquun = Object.entries(d.assis || {}).some(([u, v]) => v && (u === moiUid || autres.has(u)));
      if (!quelquun && !d.vide) { R.update('parties/' + id, { vide: R.heure() }); continue; }   // l'autre a fermé le jeu sans se lever
      if (!d.vide) continue;
      const e = R.heure() - d.vide;
      if (e > VIDE_FIN) arreter(id);
      else if (e > VIDE_AVERTIR && !avertis.has(id)) { avertis.add(id); avertir(id, d); }
    }
  }, 4000);
  function avertir(id, d) {
    const box = $('muAvert');
    $('muAvertTxt').innerHTML = `Bàn cờ với <b>${esc(d.noms?.[advDe(d)] || 'bạn')}</b> không còn ai ngồi. Bàn sẽ bị dọn sau <b>1 phút</b> nếu không ai quay lại.`;
    box.dataset.id = id; box.classList.add('on');
    clearTimeout(avertir.t); avertir.t = setTimeout(() => box.classList.remove('on'), 60000);
  }
  $('muAvertOui').addEventListener('click', () => { const b = $('muAvert'); b.classList.remove('on'); asseoir(b.dataset.id); });
  $('muAvertNon').addEventListener('click', () => $('muAvert').classList.remove('on'));
  function majBoutonBans() {
    const n = R ? mesTables().length : 0, b = $('muBansBtn');
    b.style.display = n ? '' : 'none'; b.textContent = `♟ Ván cờ của tôi (${n})`;
  }
  $('muBansBtn').addEventListener('click', () => ouvrirListe());
  // ---------- đá cầu à plusieurs (dacau/{id}) ----------
  function creerDaCau(de, inv) {
    const a = autres.get(de);
    if (!a) { ctx.indice('Không thấy người mời nữa (có thể bạn ấy vừa thoát).', 3500); return; }
    const moiP = H2T(P.pos[0], P.pos[1], P.pos[2] - EXT[2]), luiP = H2T(a.d.x, a.d.y, a.d.z);
    const centre = moiP.clone().lerp(luiP, 0.5);
    if (moiP.distanceTo(luiP) > 8 * UNITE) centre.copy(luiP);   // trop loin : le sân autour de l'inviteur
    const hc = ctx.versHammer(centre);
    const t = ctx.trace([hc[0], hc[1], hc[2] + EXT[2] + 4], [hc[0], hc[1], hc[2] - 300]);
    if (!t.start) hc[2] = t.end[2] - EXT[2];
    const c3 = H2T(hc[0], hc[1], hc[2]);
    let a0 = Math.atan2(luiP.z - c3.z, luiP.x - c3.x); if (!isFinite(a0)) a0 = 0;
    const Rs = +inv.R;
    // en ligne : seulement les deux personnes, pas de bạn máy (anh LE : « 1 bạn trước mặt »)
    const id = R.push('dacau', {
      type: 'dacau', joueurs: { [de]: 'hote', [moiUid]: 'invite' },
      ordre: [{ id: de, nom: a.d.nom || '?', cfg: a.d.cfg || {} }, { id: moiUid, nom, cfg: cfgPublic() }],
      centre: hc.map(v => Math.round(v * 10) / 10), a0, R: isFinite(Rs) && Rs > 0 ? Rs : 2.8, nb: Math.max(0, Math.min(3, inv.nb | 0)), niveau: inv.niveau || 'normal', t: R.heure(),
    });
    R.set(`invitations/${de}/${moiUid}`, { type: 'reponse', ok: true, jeu: 'dacau', partie: id, nom, t: R.heure() });
    rejoindreDaCau(id);
  }
  function rejoindreDaCau(id) {
    // attention : Firebase peut appeler « valeur » tout de suite (donnée déjà en cache chez celui qui vient de l'écrire) :
    // on ne doit pas utiliser « stop » avant qu'il existe (c'était le bug : celui qui acceptait ne voyait rien)
    let entre = false, stop = null;
    const minut = setTimeout(() => { if (!entre) { stop?.(); ctx.indice('Không vào được sân đá cầu (mạng chậm hoặc lỗi). Thử mời lại nhé.', 5000); } }, 15000);
    stop = R.ecouter('dacau/' + id, { valeur: p => {
      if (!p || entre) return; entre = true; clearTimeout(minut);
      queueMicrotask(() => { stop?.(); try { demarrerDaCau(id, p); } catch (e) { console.error('đá cầu :', e); ctx.indice('Lỗi khi vào sân đá cầu: ' + e.message, 5000); } });
    } });
  }
  function demarrerDaCau(id, p) {
    const role = p.joueurs?.[moiUid]; if (!role) return;
    if (partie?.jeu === 'dacau') quitterDaCau();   // ancienne partie encore ouverte : on la ferme proprement
    if (ctx.DC.actif) ctx.DC.sortir();   // avant de noter la nouvelle partie (sortir ferme la partie en cours)
    if (ctx.CT.actif) ctx.CT.sortir();
    const stops = [], debut = R.heure() - 2000, hote = role === 'hote';
    const adv = Object.keys(p.joueurs).find(u => u !== moiUid);
    const humains = Object.keys(p.joueurs);
    const lien = humains.length === 2 ? canalDirect(id, adv, hote) : { ouvert: false, rtt: 0, envoyer: () => false, fermer: () => {} };
    partie = { id, adv, stops, jeu: 'dacau', hote, lien, humains: new Set(humains), hoteUid: humains.find(u => p.joueurs[u] === 'hote') };
    if (hote) R.supprimerAuDepart('dacau/' + id);   // l'hôte ferme l'onglet : la partie disparaît de la base
    const c = p.centre;
    let tEtatFb = 0;
    const ok = ctx.batDauDaCauEnLigne({
      centre: H2T(c[0], c[1], c[2]), a0: p.a0, R: p.R, nb: p.nb || 0, niveau: p.niveau, ordre: p.ordre, moiId: moiUid, hote,
      envoyer: e => { const m = { ...e, t: R.heure() }; if (!lien.envoyer({ k: 'e', m })) R.push(`dacau/${id}/evts`, m); },
      publier: d => {
        const m = { ...d, t: R.heure() };
        if (lien.envoyer({ k: 's', m })) { if (performance.now() - tEtatFb < 2000) return; tEtatFb = performance.now(); }   // nối thẳng : Firebase seulement de temps en temps
        R.set(`dacau/${id}/etats/${moiUid}`, m);
      },
      quitter: () => quitterDaCau(),
    });
    if (!ok) { ctx.indice('Đang tải nhân vật, thử lại sau một chút.'); lien.fermer(); partie = null; return; }
    lien.recevoir = (k, m) => {
      if (k === 'e') ctx.DC.recevoirEvt(m, lien.rtt / 2000);
      else if (k === 's') ctx.DC.recevoirEtats({ [adv]: m }, 0);
    };
    stops.push(R.ecouter(`dacau/${id}/evts`, { ajout: (k, e) => { if (e && e.t >= debut) ctx.DC.recevoirEvt(e, (R.heure() - e.t) / 1000); } }));
    stops.push(R.ecouter(`dacau/${id}/etats`, { valeur: v => { if (!lien.ouvert) ctx.DC.recevoirEtats(v, R.heure()); } }));
    stops.push(R.ecouter(`dacau/${id}/reglage`, { valeur: r => { if (r && partie?.id === id) ctx.DC.appliquerReglage(r); } }));
    stops.push(R.ecouter(`dacau/${id}/parti`, { ajout: uid => { if (uid !== moiUid) finParAutre(uid, id, p.joueurs[uid] === 'hote'); } }));
    stops.push(R.ecouter(`dacau/${id}/joueurs`, { valeur: v => { if (!v && partie?.id === id) finParAutre(adv, id, true); } }));   // partie effacée
    publier(true);
  }
  function finParAutre(uid, id, hoteParti) {   // quelqu'un est parti : si c'est l'hôte ou s'il ne reste que moi, la partie s'arrête
    if (!partie || partie.jeu !== 'dacau' || partie.id !== id || partie.migre) return;
    if (!partie.humains.delete(uid) && !hoteParti) return;
    const n = autres.get(uid)?.d?.nom || 'Bạn kia';
    ctx.DC.joueurParti(uid);
    if (!hoteParti && partie.humains.size > 1) { ctx.indice(`${n} đã rời sân.`, 3000); return; }
    ctx.indice(`${n} đã thoát: ván đá cầu kết thúc.`, 4000);
    setTimeout(() => { if (partie?.id !== id) return; if (ctx.DC.actif) ctx.DC.sortir(); else quitterDaCau(); }, 1500);
  }
  function quitterDaCau() {
    if (!partie || partie.jeu !== 'dacau') return;
    const p = partie; partie = null;
    p.stops.forEach(f => f());
    p.lien?.fermer();
    // on efface tout ce qui reste de la partie : plus personne ne revoit les joueurs d'avant
    const fin = p.hote || [...p.humains].filter(u => u !== moiUid).length <= 1;   // l'hôte part, ou il ne reste qu'une personne : la partie disparaît
    Promise.resolve(R.set(`dacau/${p.id}/parti/${moiUid}`, true)).catch(() => {}).then(() => { if (fin) return R.remove(`dacau/${p.id}`); R.remove(`dacau/${p.id}/live/${moiUid}`); }).catch(() => {});
    R.remove(`invitations/${moiUid}/${p.adv}`); R.remove(`signal/${moiUid}/${p.adv}`);
    publier(true);
  }

  // ---------- nối thẳng hai máy (WebRTC), Firebase sert seulement à se présenter ----------
  // signal/{lui}/{moi} = { partie, type: 'offre' | 'reponse', sdp, t } ; l'hôte fait l'offre.
  function canalDirect(id, adv, hote) {
    const L = { ouvert: false, rtt: 0, recevoir: null, envoyer: () => false, fermer: () => {} };
    if (!window.RTCPeerConnection || params.get('direct') === '0') return L;
    let pc, dc = null, fini = false, stopSig = null, ping = null, dejaRecu = false;
    try { pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); } catch { return L; }
    const rassembler = () => new Promise(ok => {   // attendre les adresses (sans échange au fil de l'eau)
      if (pc.iceGatheringState === 'complete') return ok();
      const t = setTimeout(ok, 2500);
      pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
    });
    const envoyerSig = async type => { await rassembler(); if (!fini) R.set(`signal/${adv}/${moiUid}`, { partie: id, type, sdp: pc.localDescription.sdp, t: R.heure() }); };
    const brancher = c => {
      dc = c;
      c.onopen = () => {
        L.ouvert = true; console.log('đá cầu : nối thẳng hai máy');
        ctx.indice('Đã nối thẳng hai máy: cầu đi nhanh hơn.', 2500);
        ping = setInterval(() => { try { c.send(JSON.stringify({ k: 'ping', t: performance.now() })); } catch {} }, 1000);
      };
      c.onclose = () => { L.ouvert = false; clearInterval(ping); };
      c.onmessage = ev => {
        let x; try { x = JSON.parse(ev.data); } catch { return; }
        if (x.k === 'ping') { try { c.send(JSON.stringify({ k: 'pong', t: x.t })); } catch {} return; }
        if (x.k === 'pong') { const r = performance.now() - x.t; L.rtt = L.rtt ? L.rtt * 0.7 + r * 0.3 : r; return; }
        L.recevoir?.(x.k, x.m);
      };
    };
    L.envoyer = x => { if (!L.ouvert || dc?.readyState !== 'open') return false; try { dc.send(JSON.stringify(x)); return true; } catch { return false; } };
    L.fermer = () => { fini = true; L.ouvert = false; clearInterval(ping); stopSig?.(); try { dc?.close(); pc.close(); } catch {} };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { L.ouvert = false; console.warn('đá cầu : pas de lien direct, on reste sur Firebase'); } };
    const recu = async (de, s) => {
      if (fini || de !== adv || !s || s.partie !== id || dejaRecu) return;
      if ((hote && s.type !== 'reponse') || (!hote && s.type !== 'offre')) return;
      dejaRecu = true;
      try {
        if (hote) await pc.setRemoteDescription({ type: 'answer', sdp: s.sdp });
        else {
          await pc.setRemoteDescription({ type: 'offer', sdp: s.sdp });
          await pc.setLocalDescription(await pc.createAnswer());
          envoyerSig('reponse');
        }
      } catch (e) { console.warn('đá cầu : signal', e); }
    };
    stopSig = R.ecouter('signal/' + moiUid, { ajout: recu, change: recu });
    if (hote) {
      brancher(pc.createDataChannel('dacau', { ordered: true }));
      pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => envoyerSig('offre')).catch(e => console.warn('đá cầu : offre', e));
    } else pc.ondatachannel = ev => brancher(ev.channel);
    window.__rtc = { pc, etat: () => ({ ouvert: L.ouvert, rtt: Math.round(L.rtt), pc: pc.connectionState, ice: pc.iceGatheringState, sig: pc.signalingState }) };
    return L;
  }

  // ---------- les sân đá cầu des autres, vus en passant (dacau/{id}/vue et dacau/{id}/live/{uid}) ----------
  // Chaque sân en jeu (seul avec des bạn máy, ou à deux) envoie qui joue et, 5 fois par seconde, positions, gestes et cầu.
  // On ne reçoit que les sân à moins de ~60 m de soi.
  let sanSolo = null;   // id de mon sân quand je joue seul (pour que les autres le voient)
  const monSan = () => (partie?.jeu === 'dacau' ? partie.id : sanSolo);
  function nettoyerCfg(c) {
    c = structuredClone(c || {});
    for (const k of Object.keys(c)) if (typeof c[k] === 'string' && c[k].length > 300) delete c[k];
    delete c.visage; return c;
  }
  ctx.DC?.brancher({
    reglage(r) { if (R && partie?.jeu === 'dacau' && partie.hote) R.set(`dacau/${partie.id}/reglage`, r); },
    vueSan(v) {
      if (!R) return;
      if (!v) {   // fin de mon sân
        if (sanSolo) { const id = sanSolo; sanSolo = null; R.remove('dacau/' + id); }
        publier(true); return;
      }
      const vue = { centre: ctx.versHammer(v.centre).map(x => Math.round(x * 10) / 10), R: v.R, vit: v.vit,
        ordre: v.ordre.map(o => ({ id: o.id, nom: o.nom ?? nom, cfg: o.cfg ? nettoyerCfg(o.cfg) : cfgPublic() })) };
      if (partie?.jeu === 'dacau') { if (sanSolo) { R.remove('dacau/' + sanSolo); sanSolo = null; } if (partie.hote) R.set(`dacau/${partie.id}/vue`, vue); return; }
      if (!sanSolo) {
        sanSolo = R.push('dacau', { type: 'solo', joueurs: { [moiUid]: 'hote' }, t: R.heure() });
        R.supprimerAuDepart('dacau/' + sanSolo);
        publier(true);
      }
      R.set(`dacau/${sanSolo}/vue`, vue);
    },
    diffuser(e) { const id = monSan(); if (R && id) R.set(`dacau/${id}/live/${moiUid}`, { ...e, t: R.heure() }); },
  });
  const vus = new Map();   // id du sân → { stops, rendu, live }
  let tVus = 0;
  function regarderSans(dt) {
    if ((tVus += dt) >= 0.5 && R && ctx.AV.lib) {
      tVus = 0;
      const proches = new Set(), moiId = monSan();
      for (const [, a] of autres) {
        const d = a.d; if (!d?.dc || d.dc === moiId) continue;
        if (Math.hypot(d.x - P.pos[0], d.y - P.pos[1]) < 2400) proches.add(d.dc);
      }
      for (const [id, s] of vus) if (!proches.has(id)) { s.stops.forEach(f => f()); s.rendu?.detruire(); vus.delete(id); }
      for (const id of proches) if (!vus.has(id)) {
        const s = { stops: [], rendu: null, live: null }; vus.set(id, s);
        s.stops.push(R.ecouter(`dacau/${id}/vue`, { valeur: v => {
          if (vus.get(id) !== s) return;
          s.rendu?.detruire(); s.rendu = null;
          if (!v?.centre || !v.ordre) return;
          try { s.rendu = ctx.DC.creerVue({ centre: H2T(v.centre[0], v.centre[1], v.centre[2]), R: v.R, vit: v.vit, ordre: v.ordre, lib: ctx.AV.lib }); if (s.live) s.rendu.recevoir(s.live); }
          catch (e) { console.warn('sân xem :', e); }
        } }));
        s.stops.push(R.ecouter(`dacau/${id}/live`, { valeur: v => { s.live = v; s.rendu?.recevoir(v); } }));
        s.stops.push(R.ecouter(`dacau/${id}/joueurs`, { valeur: v => { s.joueurs = v; } }));
      }
    }
    if (tVus === 0) majXin();
    for (const s of vus.values()) {
      if (!s.rendu) continue;
      // sân dont plus personne n'envoie rien depuis 15 s (onglet fermé, partie abandonnée) : caché
      let t = 0; for (const d of Object.values(s.live || {})) if (d?.t > t) t = d.t;
      const g = s.rendu.info.groupe; g.visible = !!R && R.heure() - t < 15000;
      if (g.visible) s.rendu.image(dt);
    }
  }

  // ---------- ma table contre la machine, visible par les passants (parties/{id}, solo: true) ----------
  let tableSolo = null, cleTable = '', tTable = 0, deboutDepuis = 0;
  const BAN_VIDE = 5 * 60000;   // table contre la machine laissée 5 min sans personne : rangée
  function publierTableSolo(dt) {
    const now = performance.now(); if (!R || (dt !== undefined && now - tTable < 700)) return; tTable = now;   // en temps réel (un onglet caché a peu d'images)
    if (ctx.CT.enLigne) return;
    const i = ctx.CT.infoTable?.();
    if (i && !i.assis) {
      if (!deboutDepuis) deboutDepuis = R.heure();
      else if (R.heure() - deboutDepuis > BAN_VIDE && ctx.CT.ranger()) { ctx.indice('Bàn cờ bạn bỏ trống 5 phút nên đã được dọn đi.', 4000); deboutDepuis = 0; return publierTableSolo(); }
    } else deboutDepuis = 0;
    if (!i) { if (tableSolo) { R.remove('parties/' + tableSolo); tableSolo = null; cleTable = ''; } return; }
    const adv = i.coteMoi === 'r' ? 'b' : 'r';
    const d = {
      type: 'cotuong', jeu: i.jeu || 'cotuong', solo: true, joueurs: { [moiUid]: i.coteMoi, ia: adv }, noms: { [moiUid]: nom, ia: i.nomAdv },
      cfgs: { [moiUid]: cfgPublic(), ia: nettoyerCfg(i.cfgAdv || {}) }, assis: { [moiUid]: !!i.assis, ia: true },
      centre: ctx.versHammer(i.centre).map(v => Math.round(v * 10) / 10), rot: i.rot, coups: i.coups, vide: deboutDepuis || null,
    };
    const cle = JSON.stringify(d); if (cle === cleTable) return; cleTable = cle;
    d.t = R.heure();
    if (!tableSolo) { tableSolo = R.push('parties', d); R.supprimerAuDepart('parties/' + tableSolo); }
    else R.set('parties/' + tableSolo, d);
    publier(true);
  }

  // ---------- đang đá cầu : mời người đi ngang vào sân ----------
  function ouvrirMoiSan() {
    const ul = $('muMoiSan'); ul.innerHTML = '';
    const id = monSan(); if (!R || !id) return;
    const hoteUid = partie?.jeu === 'dacau' ? partie.hoteUid : moiUid;
    const liste = [...autres.entries()].filter(([, a]) => a.d && !a.d.co && !a.d.dc)
      .map(([uid, a]) => [uid, a, Math.hypot(a.d.x - P.pos[0], a.d.y - P.pos[1]) / UNITE]).filter(x => x[2] < 80).sort((a, b) => a[2] - b[2]);
    if (!liste.length) ul.innerHTML = '<li class="vide">Chưa có ai đi ngang gần sân (trong khoảng 80 m).</li>';
    for (const [uid, a, d] of liste) {
      const li = document.createElement('li');
      li.innerHTML = `<span>${esc(a.d.nom)} <small style="opacity:.7">· cách ${Math.round(d)} m</small></span>`;
      const bt = document.createElement('button'); bt.textContent = '⚽ Mời vào sân';
      bt.onclick = () => {
        R.set(`invitations/${uid}/${moiUid}`, { type: 'moi', jeu: 'dacau', san: id, hote: hoteUid, nom, t: R.heure() });
        bt.disabled = true; bt.textContent = 'Đã mời'; ctx.indice(`Đã mời ${a.d.nom}. Bạn ấy nhận lời là vào sân.`, 3000);
      };
      li.append(bt); ul.appendChild(li);
    }
    ctx.ouvrirModal('muMoiSanBox');
  }
  $('bMoi')?.addEventListener('click', ouvrirMoiSan);

  // ---------- xin vào : quelqu'un qui passe demande à entrer dans un sân ----------
  function xinVao(id) {
    const s = vus.get(id); if (!R || !s?.joueurs) return;
    const hote = Object.keys(s.joueurs).find(u => s.joueurs[u] === 'hote'); if (!hote) return;
    R.set(`invitations/${hote}/${moiUid}`, { type: 'xin', jeu: 'dacau', san: id, nom, t: R.heure() });
    const n = autres.get(hote)?.d?.nom || 'chủ sân';
    ctx.indice(`Đã xin ${n} cho vào đá cùng. Chờ trả lời…`, 4000);
    clearTimeout(attente.get(hote));
    attente.set(hote, setTimeout(() => { attente.delete(hote); ctx.indice(`${n} chưa trả lời.`, 3000); }, 60000));
  }
  function accepterXin(de) {   // je suis l'hôte du sân : nouvelle partie en ligne avec tout le monde + celui qui arrive
    const a = autres.get(de);
    if (!a || !ctx.DC?.actif) { R.set(`invitations/${de}/${moiUid}`, { type: 'reponse', ok: false, nom, t: R.heure() }); return; }
    const info = ctx.DC.infoSan();
    const anciens = partie?.jeu === 'dacau' ? [...partie.humains].filter(u => u !== moiUid) : [];
    const ordre = [{ id: moiUid, nom, cfg: cfgPublic() }];
    for (const u of anciens) { const x = autres.get(u); ordre.push({ id: u, nom: x?.d?.nom || '?', cfg: x?.d?.cfg || {} }); }
    ordre.push({ id: de, nom: a.d.nom || '?', cfg: a.d.cfg || {} });
    const joueursP = Object.fromEntries(ordre.map((o, i) => [o.id, i ? 'invite' : 'hote']));
    const id = R.push('dacau', {
      type: 'dacau', joueurs: joueursP, ordre,
      centre: ctx.versHammer(info.centre).map(v => Math.round(v * 10) / 10), a0: info.a0, R: info.R,
      nb: info.nb, niveau: info.niveau, t: R.heure(),
    });
    for (const u of [...anciens, de]) R.set(`invitations/${u}/${moiUid}`, { type: 'reponse', ok: true, jeu: 'dacau', partie: id, nom, t: R.heure() });
    if (partie?.jeu === 'dacau') partie.migre = true;
    rejoindreDaCau(id);
  }
  // près d'un sân qu'on regarde : J (ou le bouton) pour demander à entrer
  let sanProche = null;
  function majXin() {
    let best = null, dmin = 12 * UNITE;
    if (!ctx.DC?.actif && !(ctx.CT.actif || ctx.BAI?.actif)) for (const [id, s] of vus) {
      const g = s.rendu?.info.groupe; if (!g || s.joueurs?.[moiUid]) continue;
      ctx.camera.getWorldPosition(_v);
      const d = Math.hypot(g.position.x - _v.x, g.position.z - _v.z);
      if (d < dmin) { dmin = d; best = id; }
    }
    if (best !== sanProche) { sanProche = best; $('muXin').classList.toggle('on', !!best); }
  }
  $('muXin').addEventListener('click', () => { if (sanProche) xinVao(sanProche); });
  addEventListener('keydown', e => {
    if (e.code !== 'KeyJ' || !sanProche || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault(); xinVao(sanProche);
  });

  // ---------- se rapprocher d'un joueur ----------
  function allerVers(uid) {
    const a = autres.get(uid); if (!a?.d) return;
    const yaw = a.d.yaw * Math.PI / 180;
    const x = a.d.x + Math.cos(yaw) * 70, y = a.d.y + Math.sin(yaw) * 70;   // devant lui, ~1,8 m
    const ok = !ctx.trace([x, y, a.d.z + EXT[2] + 2], [x, y, a.d.z + EXT[2] + 2]).start;
    const [px, py] = ok ? [x, y] : [a.d.x, a.d.y];
    ctx.teleporter([px, py, a.d.z + EXT[2] + 2], Math.atan2(a.d.y - py, a.d.x - px) * 180 / Math.PI);
  }

  // ---------- liste des joueurs (O) et lien d'invitation ----------
  function lienMoi() { return location.origin + location.pathname + '?gap=' + encodeURIComponent(moiUid || '') + (mode === 'local' ? '&reseau=local' : ''); }
  // v17 : la liste (phím O) est devenue le panneau « Trong trường » (truong.js)
  function ouvrirListe() { ctx.ouvrirSanh?.('game'); }

  // v17 : xin vào một sân đá cầu đang chơi (danh sách game, link) : on lit qui est chủ sân
  async function xinVaoSan(id, lien = false) {
    if (!R) return false;
    const j = vus.get(id)?.joueurs || await R.lire(`dacau/${id}/joueurs`).catch(() => null);
    const hote = j && Object.keys(j).find(u => j[u] === 'hote');
    if (!hote) { ctx.indice('Sân đá cầu này không còn nữa.', 3000); return false; }
    if (hote === moiUid) return false;
    R.set(`invitations/${hote}/${moiUid}`, { type: 'xin', jeu: 'dacau', san: id, nom, t: R.heure(), ...(lien ? { lien: true } : {}) });
    const n = autres.get(hote)?.d?.nom || 'chủ sân';
    ctx.indice(lien ? `Đang vào sân của ${n}…` : `Đã xin ${n} cho vào đá cùng. Chờ trả lời…`, 4000);
    clearTimeout(attente.get(hote));
    attente.set(hote, setTimeout(() => { attente.delete(hote); ctx.indice(`${n} chưa trả lời.`, 3000); }, 60000));
    return true;
  }
  // v17 : xin đánh cờ với người đang ngồi bàn (với máy) : lời mời bình thường, người kia nhận thì bàn mới hiện ra
  function xinDanhCo(uid, co, lien = false) {
    const a = autres.get(uid); if (!a || !R) return;
    R.set(`invitations/${uid}/${moiUid}`, { type: 'moi', jeu: 'cotuong', co, nom, xinBan: true, t: R.heure(), ...(lien ? { lien: true } : {}) });
    ctx.indice(`Đã xin ${a.d.nom} đánh ${jeuDe(co).nom.toLowerCase()} cùng. Chờ trả lời…`, 4000);
    clearTimeout(attente.get(uid));
    attente.set(uid, setTimeout(() => { attente.delete(uid); ctx.indice(`${a.d.nom} chưa trả lời.`, 3000); }, 60000));
  }
  function mesBansInfo() {
    return mesTables().map(([id, d]) => {
      const adv = advDe(d), n = (d.coups || []).length;
      return { id, d, adv, nomAdv: d.noms?.[adv] || '?', aMoi: (n % 2 === 0) === (d.joueurs[moiUid] === 'r'), n, ici: assisA === id, lui: !!d.assis?.[adv] };
    });
  }
  function teleTable(d) {   // đến xem một bàn cờ : đứng cạnh bàn, nhìn vào bàn
    const c = d.centre || [0, 0, 0], a = (d.rot || 0) + Math.PI / 2;
    const x = c[0] + Math.sin(a) * 60, y = c[1] + Math.cos(a) * 60;
    const ok = !ctx.trace([x, y, c[2] + EXT[2] + 2], [x, y, c[2] + EXT[2] + 2]).start;
    const [px, py] = ok ? [x, y] : [c[0] + 70, c[1]];
    ctx.teleporter([px, py, c[2] + EXT[2] + 2], Math.atan2(c[1] - py, c[0] - px) * 180 / Math.PI);
  }

  window.__multi = { toutesTables, xinVaoSan, xinDanhCo, vus, tablesData, asseoir, lever, arreter, get assisA() { return assisA; }, get R() { return R; }, autres, inviter, repondre, ouvrirMenu, allerVers, get partie() { return partie; }, changerNom, publier };
  const present = uid => uid === moiUid || autres.has(uid);
  return {
    image, publier, refaire, cungTg, ouvrirListe, present, get uid() { return moiUid; }, get menuUid() { return menuUid; },
    // v17 : pour truong.js (sảnh, tin nhắn, link)
    get R() { return R; }, get nom() { return nom; }, get daVao() { return daVao; }, autres, toutesTables, mode,
    vao() { daVao = true; nom = hoSo().ten || nom; publier(true); ghiHoSo(); },
    nghi(v) { nghi = v; if (v) { if (R && moiUid) R.remove('joueurs/' + moiUid); } else { publier(true); ghiHoSo(); } },
    changerNom, inviter, allerVers, ouvrirMenu, chercher, xinVaoSan, xinDanhCo, teleTable, asseoir, arreter, mesBansInfo,
    monSan, get partie() { return partie; }, get assisA() { return assisA; }, get tableSolo() { return tableSolo; },
    cfgPublic, nettoyerCfg,
  };
}
