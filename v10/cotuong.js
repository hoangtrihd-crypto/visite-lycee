// Cờ tướng vỉa hè 3D — jeu (v10)
import * as THREE from 'three';
import { OrbitControls } from '../lib/addons/OrbitControls.js';
import { construireDecor, creerPiece, chargerPolice, caseVersXZ, Y_PLATEAU, PIECE, S, PLATEAU, BAN, NOMS } from './decor.js';
import * as M from './moteur.js';

const $ = id => document.getElementById(id);
const CLE = 'cotuong-v10';
const NIVEAUX = {
  de: { tempsMs: 150, profMax: 2, alea: 140, note: 'Máy nghĩ rất nhanh và hay đi sai: hợp với người mới học.' },
  vua: { tempsMs: 900, profMax: 64, alea: 0, note: 'Máy nghĩ khoảng 1 giây mỗi nước.' },
  kho: { tempsMs: 3000, profMax: 64, alea: 0, note: 'Máy nghĩ tới 3 giây mỗi nước, khó thắng hơn.' },
};

// ---------- réglages mémorisés ----------
const reg = Object.assign({ mode: 'ia', cote: 'r', niveau: 'vua', son: true, tourner: true }, JSON.parse(localStorage.getItem(CLE + '-reglages') || '{}'));
const sauverReg = () => localStorage.setItem(CLE + '-reglages', JSON.stringify(reg));

// ---------- rendu ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.02, 120);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, Y_PLATEAU, 0);
controls.enableDamping = true; controls.dampingFactor = 0.12;
controls.minDistance = 0.3; controls.maxDistance = 3.5; controls.maxPolarAngle = 1.5;
controls.enablePan = false;
let aRendre = true;
controls.addEventListener('change', () => { aRendre = true; });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); aRendre = true; });

await chargerPolice();
construireDecor(scene);

// tên các quân dans l'aide
$('tabNoms').innerHTML = Object.entries(NOMS).map(([k, [r, n, vn]]) => `<tr><td><span class="han r">${r}</span><span class="han n">${n}</span></td><td><b>${vn}</b> — ${({ K: 'đi 1 ô ngang/dọc trong cung', A: 'đi chéo 1 ô trong cung', B: 'đi chéo 2 ô, không qua sông, bị cản nếu có quân ở giữa (chặn mắt)', R: 'đi thẳng bao xa cũng được', N: 'đi chữ L (1 thẳng + 1 chéo), bị cản nếu có quân sát bên (chặn chân)', C: 'đi như xe, ăn quân phải nhảy qua đúng 1 quân (ngòi)', P: 'đi thẳng 1 ô; qua sông được đi ngang' })[k]}</td></tr>`).join('');

// ---------- état de la partie ----------
let b = M.lireFen(M.DEPART);
let rougeJoue = true;
let historique = [];      // { m, pris, notation, hash }
let hashes = [];          // positions avant chaque coup (+ actuelle)
let fini = null;          // texte de fin
let enCours = false;      // partie démarrée
const meshes = new Array(90).fill(null);
const prisParRouge = [], prisParNoir = [];
const toutesPieces = [];

function creerToutesPieces() {
  for (const p of toutesPieces) scene.remove(p);
  toutesPieces.length = 0; prisParRouge.length = 0; prisParNoir.length = 0;
  meshes.fill(null);
  for (let i = 0; i < 90; i++) if (b[i]) {
    const p = creerPiece(b[i].toUpperCase(), M.estRouge(b[i]));
    p.userData.piece = b[i];
    scene.add(p); toutesPieces.push(p); meshes[i] = p;
    placer(p, i);
  }
  aRendre = true;
}
function posCase(sq) { const [x, z] = caseVersXZ(sq % 9, (sq / 9) | 0); return new THREE.Vector3(x, Y_PLATEAU, z); }
function placer(p, sq) { p.position.copy(posCase(sq)); }
// emplacement des pièces prises : sur le bord de la table, à droite de celui qui a pris
function posPrise(parRouge, i) {
  const col = i % 2, rang = (i / 2) | 0;
  const x0 = PLATEAU.l / 2 + 0.03 + col * (PIECE.r * 2 + 0.004);
  const z = 0.2 - rang * (PIECE.r * 2 + 0.006);
  return parRouge ? new THREE.Vector3(x0, BAN.h, z) : new THREE.Vector3(-x0, BAN.h, -z);
}

// ---------- marqueurs ----------
const matCible = new THREE.MeshBasicMaterial({ color: 0x2fd16b, transparent: true, opacity: 0.85, depthWrite: false });
const matPrise = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
const matDernier = new THREE.MeshBasicMaterial({ color: 0xff9d1c, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
const matConseil = new THREE.MeshBasicMaterial({ color: 0x3aa0ff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
const gPoint = new THREE.CircleGeometry(0.008, 20); gPoint.rotateX(-Math.PI / 2);
const gAnneau = new THREE.RingGeometry(PIECE.r + 0.002, PIECE.r + 0.006, 32); gAnneau.rotateX(-Math.PI / 2);
const gPetitAnneau = new THREE.RingGeometry(0.006, 0.0095, 24); gPetitAnneau.rotateX(-Math.PI / 2);
const marqueurs = new THREE.Group(); scene.add(marqueurs);
const dernier = new THREE.Group(); scene.add(dernier);
const conseil = new THREE.Group(); scene.add(conseil);
function vider(g) { while (g.children.length) g.remove(g.children[0]); }
function marque(g, geo, mat, sq, dy = 0.0008) { const m = new THREE.Mesh(geo, mat); m.position.copy(posCase(sq)); m.position.y += dy; m.renderOrder = 2; g.add(m); return m; }

// ---------- son ----------
let actx = null;
function son(type = 'pose') {
  if (!reg.son) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    const n = actx.sampleRate * 0.12, buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (actx.sampleRate * (type === 'prise' ? 0.02 : 0.012)));
    const src = actx.createBufferSource(); src.buffer = buf;
    const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = type === 'prise' ? 1500 : 2300; f.Q.value = 2.5;
    const g = actx.createGain(); g.gain.value = type === 'prise' ? 1.4 : 1.0;
    src.connect(f).connect(g).connect(actx.destination); src.start(t);
    const o = actx.createOscillator(), og = actx.createGain();
    o.frequency.setValueAtTime(type === 'prise' ? 180 : 260, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.08);
    og.gain.setValueAtTime(0.35, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(og).connect(actx.destination); o.start(t); o.stop(t + 0.12);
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
function animer(obj, vers, duree = 0.35, haut = 0.03) {
  return new Promise(res => {
    anims.push({ obj, de: obj.position.clone(), vers: vers.clone(), t: 0, duree, haut, res });
  });
}
function majAnims(dt) {
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i]; a.t += dt / a.duree;
    const k = Math.min(1, a.t), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    a.obj.position.lerpVectors(a.de, a.vers, e);
    a.obj.position.y += Math.sin(Math.PI * k) * a.haut;
    if (k >= 1) { anims.splice(i, 1); a.res(); }
    aRendre = true;
  }
}

// ---------- messages ----------
let tMsg = 0;
function message(txt, sous = '', duree = 1.8) {
  const m = $('msg'); m.innerHTML = txt + (sous ? `<small>${sous}</small>` : ''); m.style.opacity = 1;
  clearTimeout(tMsg); if (duree) tMsg = setTimeout(() => { m.style.opacity = 0; }, duree * 1000);
}
function majHud() {
  const t = $('tour');
  t.className = 'pill ' + (rougeJoue ? 'do' : 'den');
  let txt = rougeJoue ? 'Đỏ đi' : 'Đen đi';
  if (reg.mode === 'ia') txt = (rougeJoue === (reg.cote === 'r')) ? `Lượt bạn (${rougeJoue ? 'Đỏ' : 'Đen'})` : `Lượt máy (${rougeJoue ? 'Đỏ' : 'Đen'})`;
  if (fini) txt = fini;
  t.querySelector('span').textContent = txt;
  $('bAnnuler').disabled = !historique.length || pensee;
  $('bConseil').disabled = !!fini || pensee || !tourHumain();
  // biên bản
  const ol = $('liste'); ol.innerHTML = '';
  for (let i = 0; i < historique.length; i += 2) {
    const li = document.createElement('li');
    const a = document.createElement('span'); a.className = 'do'; a.textContent = historique[i].notation; li.appendChild(a);
    if (historique[i + 1]) { const n = document.createElement('span'); n.textContent = historique[i + 1].notation; li.appendChild(n); }
    ol.appendChild(li);
  }
  ol.parentElement.scrollTop = 1e6;
}
const tourHumain = () => !fini && (reg.mode === '2' || rougeJoue === (reg.cote === 'r'));

// ---------- sauvegarde ----------
function sauver() {
  if (!enCours) return;
  localStorage.setItem(CLE + '-van', JSON.stringify({ coups: historique.map(h => h.m), mode: reg.mode, cote: reg.cote, niveau: reg.niveau }));
}
function chargerSauvegarde() { try { return JSON.parse(localStorage.getItem(CLE + '-van') || 'null'); } catch (e) { return null; } }

// ---------- jouer un coup ----------
let selection = -1, coupsSel = [];
let pensee = false;

function deselect() {
  if (selection >= 0 && meshes[selection]) { meshes[selection].position.y = Y_PLATEAU; meshes[selection].userData.matDessus.emissive.setHex(0); }
  selection = -1; coupsSel = []; vider(marqueurs); aRendre = true;
}
function select(sq) {
  deselect();
  selection = sq; coupsSel = M.coupsLegauxDe(b, sq);
  const p = meshes[sq]; p.position.y = Y_PLATEAU + 0.012; p.userData.matDessus.emissive.setHex(0x3a2a00);
  for (const m of coupsSel) { const a = m % 90; if (b[a]) marque(marqueurs, gAnneau, matPrise, a, 0.0006); else marque(marqueurs, gPoint, matCible, a); }
  if (!coupsSel.length) message('Quân này không đi được', '', 1.2);
  son('select');
  aRendre = true;
}

async function executer(m, anime = true) {
  const de = (m / 90) | 0, a = m % 90;
  const piece = meshes[de], cible = meshes[a];
  const notation = M.notation(b, m);
  const hash = M.hashPos(b, rougeJoue);
  deselect(); vider(conseil);
  const pris = M.jouer(b, m);
  historique.push({ m, pris, notation });
  hashes.push(hash);
  meshes[a] = piece; meshes[de] = null;
  if (anime) {
    piece.position.y = Y_PLATEAU;
    await animer(piece, posCase(a), 0.32 + 0.02 * Math.hypot(a % 9 - de % 9, ((a / 9) | 0) - ((de / 9) | 0)), cible ? 0.05 : 0.025);
  } else placer(piece, a);
  if (cible) {
    const liste = rougeJoue ? prisParRouge : prisParNoir;
    liste.push(cible);
    const v = posPrise(rougeJoue, liste.length - 1);
    if (anime) animer(cible, v, 0.4, 0.06); else cible.position.copy(v);
  }
  vider(dernier);
  marque(dernier, gPetitAnneau, matDernier, de);
  marque(dernier, gAnneau, matDernier, a, 0.0004);
  rougeJoue = !rougeJoue;
  // échec, mat, nul
  const legaux = M.coupsLegaux(b, rougeJoue);
  const echec = M.enEchec(b, rougeJoue);
  const camp = rougeJoue ? 'Đen' : 'Đỏ';   // celui qui vient de jouer
  if (!legaux.length) {
    fini = echec ? `${camp} thắng — chiếu bí!` : `${camp} thắng — đối phương hết nước đi`;
  } else {
    const h = M.hashPos(b, rougeJoue);
    const rep = hashes.filter(x => x === h).length;
    let sansPrise = 0; for (let i = historique.length - 1; i >= 0 && !historique[i].pris; i--) sansPrise++;
    if (rep >= 2) fini = 'Hòa — lặp lại thế cờ 3 lần';
    else if (sansPrise >= 120) fini = 'Hòa — 60 nước không ăn quân';
  }
  if (anime) {
    son(echec ? 'chieu' : cible ? 'prise' : 'pose');
    if (fini) {
      const gagneHumain = reg.mode === 'ia' ? fini.startsWith(reg.cote === 'r' ? 'Đỏ' : 'Đen') : null;
      message(fini.startsWith('Hòa') ? 'Hòa cờ' : (gagneHumain === null ? fini.split(' —')[0] + '!' : gagneHumain ? 'Bạn thắng! 🎉' : 'Máy thắng'), fini.includes('—') ? fini.split('— ')[1] : '', 0);
    } else if (echec) {
      message('Chiếu tướng!', '', 1.3);
      const k = b.findIndex(x => x === (rougeJoue ? 'K' : 'k'));
      if (k >= 0 && meshes[k]) clignoter(meshes[k]);
    }
  }
  if (anime) { sauver(); apresCoup(); }
  majHud(); aRendre = true;
}
function clignoter(p) {
  let n = 0; const mt = p.userData.matDessus;
  const iv = setInterval(() => { mt.emissive.setHex(n % 2 ? 0 : 0x8a0000); aRendre = true; if (++n > 5) { clearInterval(iv); mt.emissive.setHex(0); aRendre = true; } }, 160);
}

function apresCoup() {
  majHud();
  if (fini) return;
  if (reg.mode === '2' && reg.tourner) vue(rougeJoue ? 'r' : 'b', true);
  if (!tourHumain()) jouerMachine();
}

// ---------- ordinateur ----------
let worker = null, idDemande = 0;
try { worker = new Worker(new URL('./ia.js', import.meta.url), { type: 'module' }); } catch (e) { worker = null; }
function demanderMoteur(rouge, opts) {
  const id = ++idDemande;
  const hist = hashes.slice();
  return new Promise(res => {
    if (worker) {
      const f = (e) => { if (e.data.id !== id) return; worker.removeEventListener('message', f); res(e.data); };
      worker.addEventListener('message', f);
      worker.postMessage({ b: b.slice(), rouge, opts: { ...opts, historique: hist }, id });
    } else setTimeout(() => res(M.chercher(b.slice(), rouge, { ...opts, historique: hist })), 30);
  });
}
// quelques ouvertures classiques pour varier
const OUV_ROUGE = [[7, 7, 7, 4], [7, 1, 7, 4], [9, 7, 7, 6], [6, 2, 5, 2], [9, 6, 7, 4], [9, 1, 7, 2]];
const OUV_NOIR = [[0, 1, 2, 2], [0, 7, 2, 6], [3, 2, 4, 2], [3, 6, 4, 6], [2, 7, 2, 4]];
async function jouerMachine() {
  pensee = true; $('pense').classList.add('on'); majHud();
  const t0 = performance.now();
  const n = NIVEAUX[reg.niveau];
  let coup = -1;
  if (historique.length < 2) {
    const liste = (rougeJoue ? OUV_ROUGE : OUV_NOIR).map(([r0, c0, r1, c1]) => (r0 * 9 + c0) * 90 + r1 * 9 + c1);
    const legaux = M.coupsLegaux(b, rougeJoue).filter(m => liste.includes(m));
    if (legaux.length) coup = legaux[(Math.random() * legaux.length) | 0];
  }
  if (coup < 0) {
    const r = await demanderMoteur(rougeJoue, { tempsMs: n.tempsMs, profMax: n.profMax, alea: n.alea });
    coup = r.coup;
  }
  const att = 450 - (performance.now() - t0);   // laisser le temps de voir le coup précédent
  if (att > 0) await new Promise(r => setTimeout(r, att));
  pensee = false; $('pense').classList.remove('on');
  if (!enCours || fini) { majHud(); return; }
  if (coup >= 0) await executer(coup);
}

async function donnerConseil() {
  if (!tourHumain() || pensee) return;
  pensee = true; $('pense').textContent = 'Đang tìm nước hay…'; $('pense').classList.add('on'); majHud();
  const r = await demanderMoteur(rougeJoue, { tempsMs: 1200 });
  pensee = false; $('pense').classList.remove('on'); $('pense').textContent = 'Máy đang nghĩ…';
  majHud();
  if (r.coup < 0) return;
  vider(conseil);
  const de = (r.coup / 90) | 0, a = r.coup % 90;
  marque(conseil, gAnneau, matConseil, de, 0.0005);
  marque(conseil, gPoint, matConseil, a, 0.001);
  message('Gợi ý: ' + M.notation(b, r.coup), '', 2.5);
  aRendre = true;
}

function annuler() {
  if (!historique.length || pensee) return;
  idDemande++;  // ignorer une réponse en cours
  const n = reg.mode === 'ia' ? (tourHumain() || fini ? (historique.length >= 2 ? 2 : 1) : 1) : 1;
  for (let k = 0; k < n && historique.length; k++) {
    const { m, pris } = historique.pop(); hashes.pop();
    const de = (m / 90) | 0, a = m % 90;
    M.dejouer(b, m, pris);
    rougeJoue = !rougeJoue;
    const p = meshes[a]; meshes[de] = p; placer(p, de);
    if (pris) {
      const liste = rougeJoue ? prisParRouge : prisParNoir;
      const c = liste.pop(); meshes[a] = c; placer(c, a);
    } else meshes[a] = null;
  }
  fini = null; $('msg').style.opacity = 0;
  deselect(); vider(dernier); vider(conseil);
  if (historique.length) { const { m } = historique[historique.length - 1]; marque(dernier, gPetitAnneau, matDernier, (m / 90) | 0); marque(dernier, gAnneau, matDernier, m % 90, 0.0004); }
  sauver(); majHud(); aRendre = true;
  if (!tourHumain()) jouerMachine();
}

// ---------- caméra ----------
let modeVue = 'siege';
function vue(cote, anime = false) {
  const s = cote === 'r' ? 1 : -1;
  const pos = modeVue === 'siege' ? new THREE.Vector3(0, BAN.h + 0.5, s * 0.6) : new THREE.Vector3(0, BAN.h + 0.85, s * 0.06);
  // écran en hauteur (téléphone) : reculer pour voir tout le bàn cờ
  const k = camera.aspect < 1.1 ? Math.min(2.4, 0.85 / camera.aspect) : 1;
  pos.sub(controls.target).multiplyScalar(k).add(controls.target);
  if (!anime) { camera.position.copy(pos); controls.update(); aRendre = true; return; }
  transition = { de: camera.position.clone(), vers: pos, t: 0 };
}
let transition = null;
function majTransition(dt) {
  if (!transition) return;
  transition.t = Math.min(1, transition.t + dt / 0.9);
  const k = transition.t, e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  // passer par un arc autour de la table
  const a0 = Math.atan2(transition.de.x, transition.de.z), a1 = Math.atan2(transition.vers.x, transition.vers.z);
  let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
  if (Math.abs(Math.abs(da) - Math.PI) < 0.01) da = Math.PI;
  const r0 = Math.hypot(transition.de.x, transition.de.z), r1 = Math.hypot(transition.vers.x, transition.vers.z);
  const a = a0 + da * e, r = r0 + (r1 - r0) * e;
  camera.position.set(Math.sin(a) * r, transition.de.y + (transition.vers.y - transition.de.y) * e, Math.cos(a) * r);
  controls.update(); aRendre = true;
  if (k >= 1) transition = null;
}
function basculerVue() {
  modeVue = modeVue === 'siege' ? 'dessus' : 'siege';
  $('bVue').textContent = modeVue === 'siege' ? '🎥 Ngồi ghế' : '🎥 Từ trên';
  vue(coteVue(), true);
}
const coteVue = () => (reg.mode === '2' ? (reg.tourner ? (rougeJoue ? 'r' : 'b') : 'r') : reg.cote);

// ---------- clic sur le plateau ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(Y_PLATEAU + PIECE.h));
function caseSous(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const p = new THREE.Vector3();
  if (!ray.ray.intersectPlane(plan, p)) return -1;
  const c = Math.round(p.x / S + 4), rr = Math.round(p.z / S + 4.5);
  if (c < 0 || c > 8 || rr < 0 || rr > 9) return -1;
  const [x, z] = caseVersXZ(c, rr);
  if (Math.hypot(p.x - x, p.z - z) > S * 0.55) return -1;
  return rr * 9 + c;
}
let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down) return;
  const bouge = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  down = null;
  if (bouge > 8) return;
  cliquer(caseSous(e));
});
renderer.domElement.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const sq = caseSous(e); const n = $('nomPiece');
  if (sq >= 0 && b[sq]) {
    const t = b[sq].toUpperCase();
    n.textContent = (M.estRouge(b[sq]) ? 'Đỏ · ' : 'Đen · ') + NOMS[t][2]; n.style.display = 'block';
    n.style.left = e.clientX + 14 + 'px'; n.style.top = e.clientY + 10 + 'px';
    renderer.domElement.style.cursor = tourHumain() && M.estRouge(b[sq]) === rougeJoue ? 'pointer' : 'default';
  } else { n.style.display = 'none'; renderer.domElement.style.cursor = selection >= 0 && coupsSel.some(m => m % 90 === sq) ? 'pointer' : 'default'; }
});
function cliquer(sq) {
  if (!enCours || anims.length || pensee || !tourHumain()) return;
  if (sq < 0) { deselect(); return; }
  if (selection >= 0) {
    const m = coupsSel.find(x => x % 90 === sq);
    if (m !== undefined) { executer(m); return; }
  }
  if (b[sq] && M.estRouge(b[sq]) === rougeJoue) { if (sq === selection) deselect(); else select(sq); return; }
  if (selection >= 0) {
    // expliquer pourquoi c'est interdit si on laisse son tướng en échec
    const pseudo = M.coupsPiece(b, selection).some(x => x % 90 === sq);
    if (pseudo) message('Không được đi', 'Đi nước này thì tướng bị chiếu (hoặc hai tướng đối mặt)', 2);
  }
  deselect();
}

// ---------- démarrer ----------
function nouvellePartie(coups = []) {
  b = M.lireFen(M.DEPART); rougeJoue = true; historique = []; hashes = []; fini = null;
  creerToutesPieces(); deselect(); vider(dernier); vider(conseil);
  $('msg').style.opacity = 0;
  enCours = true;
  for (const m of coups) { if (!M.coupsLegaux(b, rougeJoue).includes(m)) break; executer(m, false); }
  if (fini) message(fini, '', 0);
  modeVue = 'siege'; $('bVue').textContent = '🎥 Ngồi ghế';
  vue(coteVue());
  sauver(); majHud();
  $('ecran').classList.add('cache');
  if (!tourHumain() && !fini) jouerMachine();
}

// menu
function majMenu() {
  document.querySelectorAll('.choix[data-k]').forEach(ch => ch.querySelectorAll('button').forEach(bt => bt.classList.toggle('on', reg[ch.dataset.k] === bt.dataset.v)));
  $('fsCote').style.display = $('fsNiveau').style.display = reg.mode === 'ia' ? '' : 'none';
  $('fs2').style.display = reg.mode === '2' ? '' : 'none';
  $('niveauNote').textContent = NIVEAUX[reg.niveau].note;
  $('tourner').checked = reg.tourner;
  const s = chargerSauvegarde();
  $('reprendre').style.display = s && s.coups.length ? '' : 'none';
  $('reprendre').textContent = enCours ? 'Quay lại ván đang chơi' : 'Chơi tiếp ván đang dở';
}
document.querySelectorAll('.choix[data-k]').forEach(ch => ch.addEventListener('click', e => {
  const bt = e.target.closest('button'); if (!bt) return;
  reg[ch.dataset.k] = bt.dataset.v; sauverReg(); majMenu();
}));
$('tourner').addEventListener('change', e => { reg.tourner = e.target.checked; sauverReg(); });
$('go').addEventListener('click', () => { idDemande++; pensee = false; $('pense').classList.remove('on'); nouvellePartie(); });
$('reprendre').addEventListener('click', () => {
  if (enCours) {
    $('ecran').classList.add('cache'); vue(coteVue(), true); majHud();
    if (!tourHumain() && !fini && !pensee) jouerMachine();
    return;
  }
  const s = chargerSauvegarde(); if (!s) return;
  Object.assign(reg, { mode: s.mode, cote: s.cote, niveau: s.niveau }); sauverReg();
  nouvellePartie(s.coups);
});
$('bMenu').addEventListener('click', () => { majMenu(); $('ecran').classList.remove('cache'); });
$('bAnnuler').addEventListener('click', annuler);
$('bConseil').addEventListener('click', donnerConseil);
$('bVue').addEventListener('click', basculerVue);
$('bBienban').addEventListener('click', () => { $('bienban').classList.toggle('on'); $('bBienban').classList.toggle('on'); });
$('bSon').addEventListener('click', () => { reg.son = !reg.son; sauverReg(); $('bSon').textContent = reg.son ? '🔊' : '🔇'; });
$('bSon').textContent = reg.son ? '🔊' : '🔇';
addEventListener('keydown', e => {
  if (!$('ecran').classList.contains('cache')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); annuler(); }
  else if (e.key === 'v' || e.key === 'V') basculerVue();
  else if (e.key === 'g' || e.key === 'G') donnerConseil();
  else if (e.key === 'b' || e.key === 'B') $('bBienban').click();
  else if (e.key === 'Escape') { if (selection >= 0) deselect(); else $('bMenu').click(); }
});

if (matchMedia('(pointer:coarse)').matches) $('info').textContent = 'Chạm vào quân của mình rồi chạm vào chỗ muốn đi · một ngón: xoay · hai ngón: gần / xa';

// première vue : en attendant, la table vue de côté
creerToutesPieces();
camera.position.set(1.1, 1.05, 1.2); controls.update();
majMenu();
$('go').disabled = false; $('go').textContent = 'Ván mới';
window.__cotuong = { M, get b() { return b; }, get fini() { return fini; }, get historique() { return historique; }, executer, cliquer, caseSous, camera, renderer, scene, reg, rendre: () => renderer.render(scene, camera), vue: (c) => vue(c), basculerVue, annuler };

// ---------- boucle ----------
let tPrec = performance.now();
function boucle(t) {
  const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
  majAnims(dt); majTransition(dt);
  if (controls.update()) aRendre = true;
  if (aRendre) { renderer.render(scene, camera); aRendre = false; }
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
