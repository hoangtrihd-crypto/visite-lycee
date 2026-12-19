// Cờ tướng dans la map du lycée (v11 ; v12 : aussi en ligne contre un autre joueur, voir entrerEnLigne) : bàn nhựa + ghế nhựa posés là où l'on se tient, deux personnages assis.
// Le décor et les règles viennent de la v10 (../v10/decor.js, ../v10/moteur.js, ../v10/ia.js).
// Unités du jeu : mètres, y vers le haut, dans le groupe « ban » (origine = centre de la table au sol,
// échelle ×39,37 vers les unités Hammer). Le côté Đỏ est vers +z local.
import * as THREE from 'three';
import { OrbitControls } from '../lib/addons/OrbitControls.js';
import { creerPiece, chargerPolice, caseVersXZ, Y_PLATEAU, PIECE, S, PLATEAU, BAN, NOMS } from '../v10/decor.js';
import * as M from '../v10/moteur.js';
import { lireConfig, DEFAUT } from './perso.js';
import { creerMeubles, outilsAssis, SIEGE } from './ban_commun.js';

const CLE = 'cotuong-v12';
const NIVEAUX = {
  de: { tempsMs: 150, profMax: 2, alea: 140, note: 'Máy nghĩ rất nhanh và hay đi sai: hợp với người mới học.' },
  vua: { tempsMs: 900, profMax: 64, alea: 0, note: 'Máy nghĩ khoảng 1 giây mỗi nước.' },
  kho: { tempsMs: 3000, profMax: 64, alea: 0, note: 'Máy nghĩ tới 3 giây mỗi nước, khó thắng hơn.' },
};

export function initCoTuong(ctx) {
  const { scene, camera, rig, renderer, UNITE } = ctx;
  const $ = id => document.getElementById(id);
  const reg = Object.assign({ mode: 'ia', cote: 'r', niveau: 'vua', son: true, tourner: true }, JSON.parse(localStorage.getItem(CLE + '-reglages') || '{}'));
  const sauverReg = () => localStorage.setItem(CLE + '-reglages', JSON.stringify(reg));
  chargerPolice();

  // ---------- la table et son décor ----------
  const ban = new THREE.Group(); ban.scale.setScalar(UNITE); ban.visible = false; scene.add(ban);
  const { meubles, gheDo, gheDen, lys, LY } = creerMeubles(ban);

  // ---------- état de la partie ----------
  let b = M.lireFen(M.DEPART), rougeJoue = true, historique = [], hashes = [], fini = null;
  const meshes = new Array(90).fill(null), prisParRouge = [], prisParNoir = [], toutes = [];
  let posee = false, actif = false, lib = null;
  let moi = null, adv = null;     // personnages assis : { perso, objet, cote, bras }

  function creerPieces() {
    for (const p of toutes) ban.remove(p);
    toutes.length = 0; prisParRouge.length = 0; prisParNoir.length = 0; meshes.fill(null);
    for (let i = 0; i < 90; i++) if (b[i]) {
      const p = creerPiece(b[i].toUpperCase(), M.estRouge(b[i]));
      p.traverse(o => { if (o.isMesh) o.castShadow = true; });
      ban.add(p); toutes.push(p); meshes[i] = p; p.position.copy(posCase(i));
    }
  }
  function posCase(sq) { const [x, z] = caseVersXZ(sq % 9, (sq / 9) | 0); return new THREE.Vector3(x, Y_PLATEAU, z); }
  function posPrise(parRouge, i) {
    const col = i % 2, rang = (i / 2) | 0;
    const x0 = PLATEAU.l / 2 + 0.03 + col * (PIECE.r * 2 + 0.004), z = 0.2 - rang * (PIECE.r * 2 + 0.006);
    return parRouge ? new THREE.Vector3(x0, BAN.h, z) : new THREE.Vector3(-x0, BAN.h, -z);
  }

  // ---------- personnages assis ----------
  const OA = outilsAssis(ban, { gheDo, gheDen });
  const _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const creerAssis = (cfg, cote) => OA.creerAssis(lib, cfg, cote);
  // chống cằm quand ce n'est pas son tour
  const poser = (j, dt) => OA.poser(j, dt, !fini && ((j.cote === 'r') !== rougeJoue));

  let cfgAdvCourant = null;
  function faireAssis() {
    if (!lib) return;
    for (const j of [moi, adv]) if (j) { ban.remove(j.objet); j.perso.libere(); }
    const coteMoi = enLigne ? enLigne.cote : reg.mode === 'ia' ? reg.cote : 'r';
    const cfgMoi = lireConfig();
    const autre = cfgMoi.corps === 'garcon2' ? 'garcon' : 'garcon2';
    const cfgAdv = enLigne?.cfgAdv ? { ...structuredClone(DEFAUT), ...enLigne.cfgAdv } : { ...structuredClone(DEFAUT), corps: autre, tete: autre, haut: autre, bas: autre, chaussures: autre, taille: 1.68,
      couleurs: { haut: reg.mode === 'ia' ? '#3d6e9e' : '#c9a227', bas: '#2a2a30', chaussures: null } };
    cfgAdvCourant = cfgAdv;
    moi = creerAssis(cfgMoi, coteMoi);
    adv = creerAssis(cfgAdv, coteMoi === 'r' ? 'b' : 'r');
    poser(moi, 0); poser(adv, 0);
  }
  const joueurDe = rouge => (moi && (moi.cote === 'r') === rouge ? moi : adv);

  // ---------- marqueurs ----------
  const mk = (c, o = 0.85) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide });
  const matCible = mk(0x2fd16b), matPrise = mk(0xff3b30, 0.9), matDernier = mk(0xff9d1c), matConseil = mk(0x3aa0ff, 0.9);
  const gPoint = new THREE.CircleGeometry(0.008, 20); gPoint.rotateX(-Math.PI / 2);
  const gAnneau = new THREE.RingGeometry(PIECE.r + 0.002, PIECE.r + 0.006, 32); gAnneau.rotateX(-Math.PI / 2);
  const gPetit = new THREE.RingGeometry(0.006, 0.0095, 24); gPetit.rotateX(-Math.PI / 2);
  const marqueurs = new THREE.Group(), dernier = new THREE.Group(), conseil = new THREE.Group();
  ban.add(marqueurs, dernier, conseil);
  const vider = g => { while (g.children.length) g.remove(g.children[0]); };
  function marque(g, geo, mat, sq, dy = 0.0008) { const m = new THREE.Mesh(geo, mat); m.position.copy(posCase(sq)); m.position.y += dy; m.renderOrder = 2; g.add(m); }
  function marquerDernier() {
    vider(dernier); if (!historique.length) return;
    const { m } = historique[historique.length - 1];
    marque(dernier, gPetit, matDernier, (m / 90) | 0); marque(dernier, gAnneau, matDernier, m % 90, 0.0004);
  }

  // ---------- son ----------
  let actx = null;
  function son(type = 'pose') {
    if (!reg.son) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, n = actx.sampleRate * 0.12, buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * (type === 'prise' ? 0.02 : 0.012)));
      const src = actx.createBufferSource(); src.buffer = buf;
      const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = type === 'prise' ? 1500 : 2300; f.Q.value = 2.5;
      const g = actx.createGain(); g.gain.value = type === 'prise' ? 1.4 : 1.0;
      src.connect(f).connect(g).connect(actx.destination); src.start(t);
      if (type === 'chieu') {
        const o2 = actx.createOscillator(), g2 = actx.createGain(); o2.type = 'triangle';
        o2.frequency.setValueAtTime(660, t + 0.05); o2.frequency.setValueAtTime(880, t + 0.17);
        g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(0.15, t + 0.06); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        o2.connect(g2).connect(actx.destination); o2.start(t); o2.stop(t + 0.42);
      }
    } catch (e) { /* pas de son */ }
  }

  // ---------- animations ----------
  const anims = [];
  function animer(obj, vers, duree = 0.35, haut = 0.03) { return new Promise(res => anims.push({ obj, de: obj.position.clone(), vers: vers.clone(), t: 0, duree, haut, res })); }
  function majAnims(dt) {
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i]; a.t += dt / a.duree;
      const k = Math.min(1, a.t), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      a.obj.position.lerpVectors(a.de, a.vers, e); a.obj.position.y += Math.sin(Math.PI * k) * a.haut;
      if (a.suivre) a.suivre.cible.copy(a.obj.position).add(new THREE.Vector3(0, 0.02, 0));
      if (k >= 1) { anims.splice(i, 1); a.res(); }
    }
  }
  const attendre = s => new Promise(r => setTimeout(r, s * 1000));
  // le bras du joueur va chercher la pièce, l'accompagne, puis revient
  async function geste(j, depart) {
    if (!j) return null;
    if (j.boire) { j.boire = null; lys[j.cote].position.copy(LY[j.cote]); lys[j.cote].rotation.set(0, 0, 0); }
    j.bras = { cible: depart.clone().add(new THREE.Vector3(0, 0.02, 0)), w: 0, vise: 1 };
    await attendre(0.28);
    return j.bras;
  }
  // uống trà : de temps en temps, celui qui attend prend son ly, boit une gorgée et le repose
  const _m = new THREE.Vector3();
  function majBoire(j, dt) {
    if (!j) return;
    const ly = lys[j.cote], base = LY[j.cote];
    if (!j.boire) {
      j.prochaineGorgee = (j.prochaineGorgee ?? 6 + Math.random() * 10) - dt;
      const attend = (fini || (j.cote === 'r') !== rougeJoue || !actif) && !j.bras;
      if (j.prochaineGorgee <= 0 && attend) { j.boire = { t: 0 }; j.bras = { cible: base.clone(), w: 0, vise: 1, boire: true }; j.prochaineGorgee = 14 + Math.random() * 18; }
      return;
    }
    if (!j.bras) { j.boire = null; return; }
    const B = j.boire; B.t += dt;
    const t = B.t, os = j.os;
    // bouche : devant la tête
    ban.worldToLocal((os.FacialBone || os.Head).getWorldPosition(_m));
    const bouche = _m.clone().add(new THREE.Vector3(0, -0.13, -j.s * 0.12));   // poignet sous la bouche, le ly arrive aux lèvres
    const prise = base.clone().add(new THREE.Vector3(0, 0.06, 0));
    const lerp = (a, c, k) => a.clone().lerp(c, k * k * (3 - 2 * k));
    let cible, tient = false;
    if (t < 0.7) cible = prise;
    else if (t < 1.5) { cible = lerp(prise, bouche, (t - 0.7) / 0.8); tient = true; }
    else if (t < 2.8) { cible = bouche; tient = true; }
    else if (t < 3.6) { cible = lerp(bouche, prise, (t - 2.8) / 0.8); tient = true; }
    else { cible = prise; }
    j.bras.cible.copy(cible);
    if (t > 3.8) j.bras.vise = 0;
    if (t > 4.6) { j.boire = null; }
    // le ly suit la main tant qu'on le tient, penché quand il est à la bouche
    if (tient) {
      ban.worldToLocal(os.R_Hand.getWorldPosition(_m));
      ly.position.copy(_m).add(new THREE.Vector3(0, -0.05, -j.s * 0.025));
      const pench = t < 1.5 ? (t - 0.7) / 0.8 : t < 2.8 ? 1 : 1 - (t - 2.8) / 0.8;
      ly.rotation.set(j.s * 0.9 * Math.max(0, pench), 0, 0);
    } else { ly.position.copy(base); ly.rotation.set(0, 0, 0); }
  }
  function majBras(dt) {
    for (const j of [moi, adv]) if (j?.bras) { j.bras.w += (j.bras.vise - j.bras.w) * Math.min(1, dt * 9); if (j.bras.vise === 0 && j.bras.w < 0.01) j.bras = null; }
  }

  // ---------- messages / HUD ----------
  let tMsg = 0;
  function message(txt, sous = '', duree = 1.8) {
    const m = $('ctMsg'); m.innerHTML = txt + (sous ? `<small>${sous}</small>` : ''); m.style.opacity = 1;
    clearTimeout(tMsg); if (duree) tMsg = setTimeout(() => { m.style.opacity = 0; }, duree * 1000);
  }
  // v12 : enLigne = { cote, cfgAdv, nomAdv, envoyer(coups), quitter() } pendant une partie contre un joueur en ligne
  let enLigne = null, cibleCoups = null, enCours = false;
  const tourHumain = () => !fini && (enLigne ? rougeJoue === (enLigne.cote === 'r') : (reg.mode === '2' || rougeJoue === (reg.cote === 'r')));
  let pensee = false;
  function majHud() {
    const t = $('ctTour'); t.className = 'pill ' + (rougeJoue ? 'do' : 'den');
    let txt = rougeJoue ? 'Đỏ đi' : 'Đen đi';
    if (enLigne) txt = tourHumain() ? `Lượt bạn (${rougeJoue ? 'Đỏ' : 'Đen'})` : `Lượt ${enLigne.nomAdv} (${rougeJoue ? 'Đỏ' : 'Đen'})`;
    else if (reg.mode === 'ia') txt = tourHumain() ? `Lượt bạn (${rougeJoue ? 'Đỏ' : 'Đen'})` : `Lượt máy (${rougeJoue ? 'Đỏ' : 'Đen'})`;
    if (fini) txt = fini;
    t.querySelector('span').textContent = txt;
    $('ctAnnuler').disabled = !historique.length || pensee || !!enLigne;
    $('ctConseil').disabled = !!fini || pensee || !tourHumain() || !!enLigne;
    $('ctBMenu').style.display = enLigne ? 'none' : '';
    const ol = $('ctListe'); ol.innerHTML = '';
    for (let i = 0; i < historique.length; i += 2) {
      const li = document.createElement('li');
      const a = document.createElement('span'); a.className = 'do'; a.textContent = historique[i].notation; li.appendChild(a);
      if (historique[i + 1]) { const n = document.createElement('span'); n.textContent = historique[i + 1].notation; li.appendChild(n); }
      ol.appendChild(li);
    }
    ol.parentElement.scrollTop = 1e6;
  }

  // ---------- sauvegarde : la table reste là où on l'a posée ----------
  function sauver() {
    if (!posee || enLigne) return;
    localStorage.setItem(CLE + '-ban', JSON.stringify({
      pos: ban.position.toArray(), rot: ban.rotation.y, coups: historique.map(h => h.m), mode: reg.mode, cote: reg.cote, niveau: reg.niveau,
    }));
  }

  // ---------- jouer ----------
  let selection = -1, coupsSel = [];
  function deselect() {
    if (selection >= 0 && meshes[selection]) { meshes[selection].position.y = Y_PLATEAU; meshes[selection].userData.matDessus.emissive.setHex(0); }
    selection = -1; coupsSel = []; vider(marqueurs);
  }
  function select(sq) {
    deselect(); selection = sq; coupsSel = M.coupsLegauxDe(b, sq);
    const p = meshes[sq]; p.position.y = Y_PLATEAU + 0.012; p.userData.matDessus.emissive.setHex(0x3a2a00);
    for (const m of coupsSel) { const a = m % 90; if (b[a]) marque(marqueurs, gAnneau, matPrise, a, 0.0006); else marque(marqueurs, gPoint, matCible, a); }
    if (!coupsSel.length) message('Quân này không đi được', '', 1.2);
  }
  let occupe = false;
  async function executer(m, anime = true) {
    const de = (m / 90) | 0, a = m % 90, piece = meshes[de], cible = meshes[a];
    const notation = M.notation(b, m), hash = M.hashPos(b, rougeJoue);
    deselect(); vider(conseil);
    const qui = joueurDe(rougeJoue);
    if (anime) { occupe = true; piece.position.y = Y_PLATEAU; await geste(qui, piece.position); }
    const pris = M.jouer(b, m);
    historique.push({ m, pris, notation }); hashes.push(hash);
    meshes[a] = piece; meshes[de] = null;
    if (anime) {
      const pr = animer(piece, posCase(a), 0.32 + 0.02 * Math.hypot(a % 9 - de % 9, ((a / 9) | 0) - ((de / 9) | 0)), cible ? 0.05 : 0.025);
      if (qui?.bras) anims[anims.length - 1].suivre = qui.bras;
      await pr;
      if (qui?.bras) qui.bras.vise = 0;
    } else piece.position.copy(posCase(a));
    if (cible) {
      const liste = rougeJoue ? prisParRouge : prisParNoir; liste.push(cible);
      const v = posPrise(rougeJoue, liste.length - 1);
      if (anime) animer(cible, v, 0.4, 0.06); else cible.position.copy(v);
    }
    marquerDernier();
    rougeJoue = !rougeJoue;
    const legaux = M.coupsLegaux(b, rougeJoue), echec = M.enEchec(b, rougeJoue), camp = rougeJoue ? 'Đen' : 'Đỏ';
    if (!legaux.length) fini = echec ? `${camp} thắng — chiếu bí!` : `${camp} thắng — đối phương hết nước đi`;
    else {
      const h = M.hashPos(b, rougeJoue);
      let sansPrise = 0; for (let i = historique.length - 1; i >= 0 && !historique[i].pris; i--) sansPrise++;
      if (hashes.filter(x => x === h).length >= 2) fini = 'Hòa — lặp lại thế cờ 3 lần';
      else if (sansPrise >= 120) fini = 'Hòa — 60 nước không ăn quân';
    }
    occupe = false;
    if (anime) {
      son(echec ? 'chieu' : cible ? 'prise' : 'pose');
      if (fini) {
        const g = enLigne ? fini.startsWith(enLigne.cote === 'r' ? 'Đỏ' : 'Đen') : reg.mode === 'ia' ? fini.startsWith(reg.cote === 'r' ? 'Đỏ' : 'Đen') : null;
        message(fini.startsWith('Hòa') ? 'Hòa cờ' : (g === null ? fini.split(' —')[0] + '!' : g ? 'Bạn thắng! 🎉' : enLigne ? enLigne.nomAdv + ' thắng' : 'Máy thắng'), fini.split('— ')[1] || '', 0);
      } else if (echec) {
        message('Chiếu tướng!', '', 1.3);
        const k = b.findIndex(x => x === (rougeJoue ? 'K' : 'k')); if (k >= 0 && meshes[k]) clignoter(meshes[k]);
      }
      sauver(); majHud();
      if (!fini) {
        if (reg.mode === '2' && reg.tourner && actif) vue(rougeJoue ? 'r' : 'b', true);
        if (!tourHumain() && !enLigne) jouerMachine();
      }
    }
  }
  function clignoter(p) {
    let n = 0; const mt = p.userData.matDessus;
    const iv = setInterval(() => { mt.emissive.setHex(n % 2 ? 0 : 0x8a0000); if (++n > 5) { clearInterval(iv); mt.emissive.setHex(0); } }, 160);
  }

  // ---------- ordinateur ----------
  let worker = null, idDemande = 0, gen = 0;
  try { worker = new Worker(new URL('../v10/ia.js', import.meta.url), { type: 'module' }); } catch (e) { worker = null; }
  function demanderMoteur(rouge, opts) {
    const id = ++idDemande, hist = hashes.slice();
    return new Promise(res => {
      if (worker) {
        const f = e => { if (e.data.id !== id) return; worker.removeEventListener('message', f); res(e.data); };
        worker.addEventListener('message', f);
        worker.postMessage({ b: b.slice(), rouge, opts: { ...opts, historique: hist }, id });
      } else setTimeout(() => res(M.chercher(b.slice(), rouge, { ...opts, historique: hist })), 30);
    });
  }
  const OUV_ROUGE = [[7, 7, 7, 4], [7, 1, 7, 4], [9, 7, 7, 6], [6, 2, 5, 2], [9, 6, 7, 4], [9, 1, 7, 2]];
  const OUV_NOIR = [[0, 1, 2, 2], [0, 7, 2, 6], [3, 2, 4, 2], [3, 6, 4, 6], [2, 7, 2, 4]];
  async function jouerMachine() {
    if (pensee || fini) return;
    pensee = true; $('ctPense').classList.add('on'); majHud();
    const g0 = gen, t0 = performance.now(), n = NIVEAUX[reg.niveau];
    let coup = -1;
    if (historique.length < 2) {
      const liste = (rougeJoue ? OUV_ROUGE : OUV_NOIR).map(([r0, c0, r1, c1]) => (r0 * 9 + c0) * 90 + r1 * 9 + c1);
      const ok = M.coupsLegaux(b, rougeJoue).filter(m => liste.includes(m));
      if (ok.length) coup = ok[(Math.random() * ok.length) | 0];
    }
    if (coup < 0) coup = (await demanderMoteur(rougeJoue, { tempsMs: n.tempsMs, profMax: n.profMax, alea: n.alea })).coup;
    const att = 600 - (performance.now() - t0); if (att > 0) await attendre(att / 1000);
    pensee = false; $('ctPense').classList.remove('on');
    if (gen !== g0) { majHud(); return; }   // annulé entre-temps (đi lại, ván mới, đứng dậy)
    if (coup >= 0 && !fini) await executer(coup);
    majHud();
  }
  async function donnerConseil() {
    if (!tourHumain() || pensee || occupe || enLigne) return;
    pensee = true; $('ctPense').textContent = 'Đang tìm nước hay…'; $('ctPense').classList.add('on'); majHud();
    const r = await demanderMoteur(rougeJoue, { tempsMs: 1200 });
    pensee = false; $('ctPense').classList.remove('on'); $('ctPense').textContent = 'Máy đang nghĩ…'; majHud();
    if (r.coup < 0) return;
    vider(conseil);
    marque(conseil, gAnneau, matConseil, (r.coup / 90) | 0, 0.0005); marque(conseil, gPoint, matConseil, r.coup % 90, 0.001);
    message('Gợi ý: ' + M.notation(b, r.coup), '', 2.5);
  }
  function annuler() {
    if (!historique.length || pensee || occupe || enLigne) return;
    gen++;
    const n = reg.mode === 'ia' ? (tourHumain() || fini ? (historique.length >= 2 ? 2 : 1) : 1) : 1;
    for (let k = 0; k < n && historique.length; k++) {
      const { m, pris } = historique.pop(); hashes.pop();
      const de = (m / 90) | 0, a = m % 90;
      M.dejouer(b, m, pris); rougeJoue = !rougeJoue;
      const p = meshes[a]; meshes[de] = p; p.position.copy(posCase(de));
      if (pris) { const c = (rougeJoue ? prisParRouge : prisParNoir).pop(); meshes[a] = c; c.position.copy(posCase(a)); } else meshes[a] = null;
    }
    fini = null; $('ctMsg').style.opacity = 0;
    deselect(); vider(conseil); marquerDernier(); sauver(); majHud();
    if (!tourHumain()) jouerMachine();
  }

  // ---------- caméra (rig = repère de la table, mètres) ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false; controls.enableDamping = true; controls.dampingFactor = 0.12;
  controls.minDistance = 0.3; controls.maxDistance = 3.5; controls.maxPolarAngle = 1.5; controls.enablePan = false;
  controls.target.set(0, Y_PLATEAU, 0);
  let modeVue = 'siege', transition = null;
  // OrbitControls vise en coordonnées monde : la caméra est dans le rig (repère de la table), on corrige le regard
  function majCam() { controls.update(); camera.lookAt(ban.localToWorld(controls.target.clone())); }
  const coteVue = () => enLigne ? enLigne.cote : (reg.mode === '2' ? (reg.tourner ? (rougeJoue ? 'r' : 'b') : 'r') : reg.cote);
  function vue(cote, anime = false) {
    const s = cote === 'r' ? 1 : -1;
    const pos = modeVue === 'siege' ? new THREE.Vector3(0, BAN.h + 0.5, s * 0.62) : modeVue === 'dessus' ? new THREE.Vector3(0, BAN.h + 0.85, s * 0.06) : new THREE.Vector3(s * 1.3, 1.5, s * 1.9);
    const k = camera.aspect < 1.1 && modeVue !== 'loin' ? Math.min(2.4, 0.85 / camera.aspect) : 1;
    pos.sub(controls.target).multiplyScalar(k).add(controls.target);
    if (!anime) { camera.position.copy(pos); majCam(); return; }
    transition = { de: camera.position.clone(), vers: pos, t: 0 };
  }
  function majTransition(dt) {
    if (!transition) return;
    transition.t = Math.min(1, transition.t + dt / 0.9);
    const k = transition.t, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const a0 = Math.atan2(transition.de.x, transition.de.z), a1 = Math.atan2(transition.vers.x, transition.vers.z);
    let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    const r0 = Math.hypot(transition.de.x, transition.de.z), r1 = Math.hypot(transition.vers.x, transition.vers.z), a = a0 + da * e, r = r0 + (r1 - r0) * e;
    camera.position.set(Math.sin(a) * r, transition.de.y + (transition.vers.y - transition.de.y) * e, Math.cos(a) * r);
    majCam();
    if (k >= 1) transition = null;
  }
  const NOMS_VUE = { siege: '🎥 Ngồi ghế', dessus: '🎥 Từ trên', loin: '🎥 Đứng xem' };
  function basculerVue() {
    modeVue = { siege: 'dessus', dessus: 'loin', loin: 'siege' }[modeVue];
    $('ctVue').textContent = NOMS_VUE[modeVue];
    vue(coteVue(), true);
  }

  // ---------- clic sur le bàn cờ ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(Y_PLATEAU + PIECE.h));
  const _inv = new THREE.Matrix4();
  function caseSous(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld(true);
    ray.setFromCamera(ndc, camera);
    _inv.copy(ban.matrixWorld).invert(); ray.ray.applyMatrix4(_inv);
    const p = new THREE.Vector3();
    if (!ray.ray.intersectPlane(plan, p)) return -1;
    const c = Math.round(p.x / S + 4), rr = Math.round(p.z / S + 4.5);
    if (c < 0 || c > 8 || rr < 0 || rr > 9) return -1;
    const [x, z] = caseVersXZ(c, rr);
    return Math.hypot(p.x - x, p.z - z) > S * 0.55 ? -1 : rr * 9 + c;
  }
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { if (actif) down = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!actif || !down) return;
    const bouge = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
    if (bouge <= 8) cliquer(caseSous(e));
  });
  renderer.domElement.addEventListener('pointermove', e => {
    if (!actif || e.pointerType !== 'mouse') return;
    const sq = caseSous(e), n = $('ctNom');
    if (sq >= 0 && b[sq]) {
      n.textContent = (M.estRouge(b[sq]) ? 'Đỏ · ' : 'Đen · ') + NOMS[b[sq].toUpperCase()][2]; n.style.display = 'block';
      n.style.left = e.clientX + 14 + 'px'; n.style.top = e.clientY + 10 + 'px';
    } else n.style.display = 'none';
  });
  function jouerCoupHumain(m) {
    if (!enLigne) { executer(m); return; }
    cibleCoups = historique.map(h => h.m).concat(m); enCours = true;
    enLigne.envoyer(cibleCoups.slice());
    executer(m).then(() => { enCours = false; pomper(); });
  }
  // coups reçus du réseau : on les joue un par un, avec le geste de l'adversaire
  function pomper() {
    if (!enLigne || enCours || !cibleCoups || historique.length >= cibleCoups.length) return;
    const m = cibleCoups[historique.length];
    if (!M.coupsLegaux(b, rougeJoue).includes(m)) return;
    enCours = true; executer(m).then(() => { enCours = false; pomper(); });
  }
  function coupsDistants(coups) {
    if (!enLigne || !Array.isArray(coups)) return;
    if (coups.length < (cibleCoups?.length || 0)) return;   // ancienne nouvelle
    cibleCoups = coups.slice(); pomper();
  }
  function cliquer(sq) {
    if (!actif || occupe || anims.length || pensee || !tourHumain() || !$('ctMenu').classList.contains('cache')) return;
    if (sq < 0) { deselect(); return; }
    if (enLigne && enCours) return;
    if (selection >= 0) { const m = coupsSel.find(x => x % 90 === sq); if (m !== undefined) { jouerCoupHumain(m); return; } }
    if (b[sq] && M.estRouge(b[sq]) === rougeJoue) { if (sq === selection) deselect(); else { select(sq); son('sel'); } return; }
    if (selection >= 0 && M.coupsPiece(b, selection).some(x => x % 90 === sq)) message('Không được đi', 'Đi nước này thì tướng bị chiếu (hoặc hai tướng đối mặt)', 2);
    deselect();
  }

  // ---------- poser la table, s'asseoir, se lever ----------
  // pieds : position des pieds (repère three, unités Hammer) ; yaw : direction du regard (radians, repère three)
  function placeLibre(centre, rot) {
    // traçages horizontaux à hauteur de genou depuis le centre, dans 16 directions
    const o = ctx.versHammer(centre); let mini = 9;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, d = 1.4 * UNITE;
      const t = ctx.trace([o[0], o[1], o[2] + 22], [o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d, o[2] + 22], [2, 2, 10]);
      mini = Math.min(mini, t.start ? 0 : t.frac * 1.4);
    }
    // les deux tabourets dans l'axe : il faut au moins ~0,9 m devant et derrière
    let axe = 9;
    for (const s of [1, -1]) {
      const dx = Math.sin(rot) * s, dz = Math.cos(rot) * s;   // +z local tourné
      const t = ctx.trace([o[0], o[1], o[2] + 22], [o[0] + dx * 0.95 * UNITE, o[1] - dz * 0.95 * UNITE, o[2] + 22], [4, 4, 10]);
      axe = Math.min(axe, t.start ? 0 : t.frac * 0.95);
    }
    return { mini, axe };
  }
  function poserTable(pieds, yaw) {
    const f = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const centre = pieds.clone().addScaledVector(f, SIEGE * UNITE);
    const rot = yaw - Math.PI / 2;
    const p = placeLibre(centre, rot);
    if (p.axe < 0.9 || p.mini < 0.45) return false;
    ban.position.copy(centre); ban.rotation.set(0, rot, 0); ban.updateMatrixWorld(true);
    return true;
  }
  function nouvellePartie(coups = []) {
    gen++; pensee = false; $('ctPense').classList.remove('on');
    b = M.lireFen(M.DEPART); rougeJoue = true; historique = []; hashes = []; fini = null; occupe = false; anims.length = 0;
    creerPieces(); deselect(); vider(dernier); vider(conseil); $('ctMsg').style.opacity = 0;
    for (const m of coups) { if (!M.coupsLegaux(b, rougeJoue).includes(m)) break; executer(m, false); }
    faireAssis();
    marquerDernier(); majHud();
  }
  // entrer : poser (ou reprendre) la table, puis s'asseoir
  function entrer(pieds, yaw, bibli) {
    lib = bibli;
    const proche = posee && pieds.distanceTo(ban.position) < 2.2 * UNITE;
    if (!proche) {
      if (!poserTable(pieds, yaw)) return 'etroit';
      const ancien = posee; posee = true; ban.visible = true;
      if (!ancien || fini || !historique.length) nouvellePartie(); else faireAssis();
      sauver();
    }
    actif = true; document.body.classList.add('ct');
    ctx.camMetres(true);
    rig.position.copy(ban.position); rig.quaternion.copy(ban.quaternion); rig.scale.setScalar(UNITE); rig.updateMatrixWorld(true);
    camera.rotation.set(0, 0, 0);
    controls.enabled = true; modeVue = 'siege'; $('ctVue').textContent = NOMS_VUE.siege;
    vue(coteVue());
    ouvrirMenu(historique.length && !fini ? 'Chơi tiếp' : 'Chơi');
    return 'ok';
  }
  function sortir() {   // se lever : la table et les deux joueurs restent là
    const quitte = enLigne;
    if (quitte) { enLigne = null; cibleCoups = null; enCours = false; quitte.quitter?.(); document.body.classList.remove('ctLigne'); }
    actif = false; controls.enabled = false; gen++; pensee = false; $('ctPense').classList.remove('on');
    if (moi) moi.objet.visible = true;
    document.body.classList.remove('ct'); $('ctMenu').classList.add('cache');
    deselect();
    // je me relève à côté de mon tabouret
    const s = moi?.s ?? 1;
    const p = ban.localToWorld(new THREE.Vector3(0.55, 0, s * (SIEGE + 0.35)));
    const regard = ban.localToWorld(new THREE.Vector3(0, 0, 0)).sub(p);
    ctx.retour(p, Math.atan2(-regard.z, regard.x));
    if (quitte) {   // partie en ligne finie : la table disparaît, celle d'avant (contre la machine) revient
      posee = false; ban.visible = false; for (const j of [moi, adv]) if (j) { ban.remove(j.objet); j.perso.libere(); }
      moi = adv = null; restaurer(lib);
    }
  }
  // v12 : partie contre un joueur en ligne. centre : centre de la table (repère three, unités Hammer) ; rot : rotation y
  function entrerEnLigne(o) {
    lib = o.lib; gen++;
    if (actif) { actif = false; }
    enLigne = { cote: o.cote, cfgAdv: o.cfgAdv, nomAdv: o.nomAdv || 'Bạn', envoyer: o.envoyer, quitter: o.quitter, arreter: o.arreter, assisAdv: !!o.assisAdv };
    document.body.classList.add('ctLigne');
    cibleCoups = null; enCours = false;
    ban.position.copy(o.centre); ban.rotation.set(0, o.rot, 0); ban.updateMatrixWorld(true);
    posee = true; ban.visible = true;
    nouvellePartie(o.coups || []);
    cibleCoups = (o.coups || []).slice();
    actif = true; document.body.classList.add('ct');
    ctx.camMetres(true);
    rig.position.copy(ban.position); rig.quaternion.copy(ban.quaternion); rig.scale.setScalar(UNITE); rig.updateMatrixWorld(true);
    camera.rotation.set(0, 0, 0);
    controls.enabled = true; modeVue = 'siege'; $('ctVue').textContent = NOMS_VUE.siege;
    vue(coteVue());
    $('ctMenu').classList.add('cache');
    message(`Bạn cầm quân ${o.cote === 'r' ? 'Đỏ (đi trước)' : 'Đen'}`, 'Đối thủ: ' + enLigne.nomAdv, 2.5);
    majHud();
  }
  function majAssisAdv(v) {
    if (!enLigne || enLigne.assisAdv === v) return;
    enLigne.assisAdv = v;
    message(v ? enLigne.nomAdv + ' đã ngồi vào bàn' : enLigne.nomAdv + ' đã đứng dậy', v ? '' : 'Bạn vẫn có thể đi nước của mình', 2);
  }
  $('ctDung').addEventListener('click', () => {
    if (!enLigne) return;
    if (!confirmDung) { confirmDung = true; message('Bấm ⏹ lần nữa để dừng ván này', 'Bàn cờ sẽ bị dọn đi', 2.5); setTimeout(() => { confirmDung = false; }, 3000); return; }
    confirmDung = false; const a = enLigne.arreter; sortir(); a?.();
  });
  let confirmDung = false;
  $('ctBans').addEventListener('click', () => ctx.ouvrirBans?.());
  function adversaireParti() {
    if (!enLigne) return;
    if (!fini) fini = enLigne.nomAdv + ' đã rời bàn';
    message(enLigne.nomAdv + ' đã đứng dậy', 'Bấm « Đứng dậy » để đi dạo tiếp', 0);
    majHud();
  }
  function ouvrirMenu(txt = 'Chơi tiếp') {
    majMenu(); $('ctGo').textContent = txt; $('ctMenu').classList.remove('cache');
  }
  function majMenu() {
    document.querySelectorAll('#ctMenu .choix[data-k]').forEach(ch => ch.querySelectorAll('button').forEach(bt => bt.classList.toggle('on', reg[ch.dataset.k] === bt.dataset.v)));
    $('ctFsCote').style.display = $('ctFsNiveau').style.display = reg.mode === 'ia' ? '' : 'none';
    $('ctFs2').style.display = reg.mode === '2' ? '' : 'none';
    $('ctNiveauNote').textContent = NIVEAUX[reg.niveau].note;
    $('ctTourner').checked = reg.tourner;
  }
  let changeMode = false;
  document.querySelectorAll('#ctMenu .choix[data-k]').forEach(ch => ch.addEventListener('click', e => {
    const bt = e.target.closest('button'); if (!bt) return;
    if (reg[ch.dataset.k] !== bt.dataset.v) changeMode = true;
    reg[ch.dataset.k] = bt.dataset.v; sauverReg(); majMenu();
  }));
  $('ctTourner').addEventListener('change', e => { reg.tourner = e.target.checked; sauverReg(); });
  $('ctGo').addEventListener('click', () => {
    if (changeMode) { changeMode = false; nouvellePartie(historique.map(h => h.m)); vue(coteVue(), true); }
    $('ctMenu').classList.add('cache'); majHud(); sauver();
    if (!tourHumain() && !fini) jouerMachine();
  });
  $('ctNouveau').addEventListener('click', () => { changeMode = false; nouvellePartie(); sauver(); vue(coteVue(), true); $('ctMenu').classList.add('cache'); if (!tourHumain()) jouerMachine(); });
  $('ctLever').addEventListener('click', sortir);
  $('ctLever2').addEventListener('click', sortir);
  $('ctBMenu').addEventListener('click', () => ouvrirMenu('Chơi tiếp'));
  $('ctAnnuler').addEventListener('click', annuler);
  $('ctConseil').addEventListener('click', donnerConseil);
  $('ctVue').addEventListener('click', basculerVue);
  $('ctBienban').addEventListener('click', () => { $('ctBB').classList.toggle('on'); $('ctBienban').classList.toggle('on'); });
  $('ctSon').addEventListener('click', () => { reg.son = !reg.son; sauverReg(); $('ctSon').textContent = reg.son ? '🔊' : '🔇'; });
  $('ctSon').textContent = reg.son ? '🔊' : '🔇';
  addEventListener('keydown', e => {
    if (!actif || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const menu = !$('ctMenu').classList.contains('cache');
    if (e.code === 'Escape') { if (menu) $('ctGo').click(); else if (selection >= 0) deselect(); else if (!enLigne) ouvrirMenu(); return; }
    if (menu) return;
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); annuler(); }
    else if (e.code === 'KeyV') basculerVue();
    else if (e.code === 'KeyG' && !enLigne) donnerConseil();
    else if (e.code === 'KeyB') $('ctBienban').click();
    else if (e.code === 'KeyC') sortir();
  });
  const tactile = matchMedia('(pointer:coarse)').matches;
  $('ctInfo').textContent = tactile ? 'Chạm quân của mình rồi chạm chỗ muốn đi · một ngón: xoay · hai ngón: gần / xa'
    : 'Bấm quân của mình rồi bấm chỗ muốn đi · kéo chuột: xoay · con lăn: gần / xa · C: đứng dậy';

  // ---------- reprise d'une table posée lors d'une visite précédente ----------
  function restaurer(bibli) {
    lib = bibli;
    let s = null; try { s = JSON.parse(localStorage.getItem(CLE + '-ban') || 'null'); } catch (e) { s = null; }
    if (!s || !s.pos) return;
    Object.assign(reg, { mode: s.mode || reg.mode, cote: s.cote || reg.cote, niveau: s.niveau || reg.niveau });
    ban.position.fromArray(s.pos); ban.rotation.set(0, s.rot || 0, 0); ban.updateMatrixWorld(true);
    posee = true; ban.visible = true;
    nouvellePartie(s.coups || []);
  }

  // ---------- ombres : le soleil de la visite cadré sur la table ----------
  function soleil() {
    const sl = ctx.sun, c = ban.position, R = 2.2 * UNITE;
    sl.castShadow = true;
    sl.target.position.copy(c); sl.position.copy(c).add(ctx.sunVec().multiplyScalar(4000));
    Object.assign(sl.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 8000 }); sl.shadow.camera.updateProjectionMatrix();
  }

  // ---------- une image (appelée par la boucle de la visite) ----------
  function image(dt) {
    majAnims(dt); majBras(dt);
    if (posee) {
      for (const j of [moi, adv]) if (j) poser(j, dt);
      // ma tête cacherait le bàn cờ en vue assise
      majBoire(moi, dt); majBoire(adv, dt);
      // v12 : celui qui se lève disparaît de son tabouret (contre la machine, la machine reste assise)
      if (adv) adv.objet.visible = enLigne ? !!enLigne.assisAdv : (reg.mode === '2' ? actif : true);
      if (moi) moi.objet.visible = actif && !(modeVue === 'siege' && !transition && camera.position.distanceTo(new THREE.Vector3(0, BAN.h + 0.5, moi.s * 0.62)) < 0.25);
    }
    if (actif) { majTransition(dt); rig.updateMatrixWorld(true); majCam(); }
  }
  // distance (en mètres) entre un point de la visite (repère three) et la table
  const distance = p => (posee ? p.distanceTo(ban.position) / UNITE : Infinity);

  window.__cotuong = { M, get dbg() { return { th: tourHumain(), actif, rj: rougeJoue, el: enLigne && enLigne.cote, menu: $('ctMenu').className, occupe, anims: anims.length, pensee, enCours, sel: selection, hist: historique.length, cible: cibleCoups && cibleCoups.length }; }, get b() { return b; }, get fini() { return fini; }, executer, cliquer, caseSous, ban, get moi() { return moi; }, get adv() { return adv; }, vue, basculerVue, reg, nouvellePartie, poser };
  return {
    get actif() { return actif; }, get posee() { return posee; }, get enLigne() { return !!enLigne; },
    // v12 : ma table contre la machine (ou à deux sur la même machine), pour que les passants la voient
    infoTable: () => (posee && !enLigne ? { centre: ban.position.clone(), rot: ban.rotation.y, coups: historique.map(h => h.m),
      coteMoi: moi?.cote || 'r', cfgAdv: cfgAdvCourant, nomAdv: reg.mode === 'ia' ? 'Máy' : 'Bạn', assis: actif } : null),
    entrer, sortir, entrerEnLigne, coupsDistants, adversaireParti, majAssisAdv, image, soleil, restaurer, distance, ouvrirMenu,
  };
}
