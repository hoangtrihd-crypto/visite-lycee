// Đá cầu dans la map du lycée (v9 ; v12 : aussi en ligne à plusieurs, voir « en ligne » plus bas) : même jeu que la v8, mais le sân est posé là où se trouve le joueur.
// Unités du jeu : mètres, y vers le haut, dans le groupe « san » (origine = centre du sân, échelle ×39,37 vers les unités Hammer).
// La caméra est celle de la visite : son « rig » prend la place et l'échelle du sân pendant la partie.
import * as THREE from 'three';
import { construire, lireConfig, DEFAUT } from './perso.js';

export function initDaCau(ctx) {
const { scene, camera, rig, renderer, vr, FX, CBS, UNITE } = ctx;
const $ = id => document.getElementById(id);
const mobile = matchMedia('(pointer: coarse)').matches;
if (mobile) document.body.classList.add('mobile');
const san = new THREE.Group(); san.scale.setScalar(UNITE); san.visible = false; scene.add(san);
const versMonde = v => san.localToWorld(v.clone());
let cadre = san;   // repère des calculs de pose : le sân, ou le sân d'un autre groupe qu'on regarde jouer
const versSan = v => cadre.worldToLocal(v);
const wp = o => cadre.worldToLocal(o.getWorldPosition(new THREE.Vector3()));   // position d'un os dans le repère du sân
// ---------------- réglages ----------------
const NIVEAUX = {
  facile:    { R: 0.40, aide: 0.65, vitesse: 0.75, iaErr: 0.012, iaE: 0.15, apex: 0.5, note: 'Chơi chậm, vùng đá rộng, nhân vật tự chạy vào dưới quả cầu.' },
  normal:    { R: 0.33, aide: 0.5,  vitesse: 0.88, iaErr: 0.018, iaE: 0.3, apex: 0.2, note: 'Hơi chậm một chút, phải đứng đúng chỗ và đá đúng lúc.' },
  difficile: { R: 0.28, aide: 0.35, vitesse: 0.95, iaErr: 0.022, iaE: 0.45, apex: 0.1,   note: 'Tốc độ thật, vùng đá hẹp, các bạn khác đôi khi cũng đá hỏng.' },
};
const choix = { nb: +(localStorage.getItem('dacau-nb') ?? 3), niveau: localStorage.getItem('dacau-niveau') || 'normal' };
if (!NIVEAUX[choix.niveau]) choix.niveau = 'normal';   // un ancien bug écrivait ici le niveau du menu cờ
document.querySelectorAll('.choix').forEach(div => {
  if (div.closest('#ctMenu')) return;   // les choix du menu cờ sont gérés par cotuong_map.js
  const k = div.dataset.k;
  const maj = () => { div.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v == choix[k])); $('niveauNote').textContent = NIVEAUX[choix.niveau].note; };
  div.querySelectorAll('button').forEach(b => b.onclick = () => { choix[k] = k === 'nb' ? +b.dataset.v : b.dataset.v; localStorage.setItem('dacau-' + k, choix[k]); maj(); });
  maj();
});

// réglages de vue et d'aide, gardés dans le navigateur (l'angle de vue est celui de la visite : FX.fov)
const REG = { suivi: 0.3, auto: false };
try { Object.assign(REG, JSON.parse(localStorage.getItem('dacau-reglages') || '{}')); } catch {}
const sauverReg = () => localStorage.setItem('dacau-reglages', JSON.stringify({ suivi: REG.suivi, auto: REG.auto }));
function toile(w, h, dessin) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// sân : ombres des joueurs sur le sol de la map, cercle peint du rayon choisi
const arbres = [];
const solOmbre = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.ShadowMaterial({ opacity: 0.38, depthWrite: false }));
solOmbre.rotation.x = -Math.PI / 2; solOmbre.position.y = 0.012; solOmbre.receiveShadow = true; solOmbre.renderOrder = 1; san.add(solOmbre);
const cercle = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128), new THREE.MeshBasicMaterial({ color: 0xf2efe6, transparent: true, opacity: 0.8, depthWrite: false }));
cercle.rotation.x = -Math.PI / 2; cercle.position.y = 0.016; san.add(cercle);
const SAN = { R: +(localStorage.getItem('dacau-rayon') || 2.8), libre: 9, a0: Math.PI / 2 };
// ---------------- le cầu ----------------
// Base en rondelles de caoutchouc, 4 plumes en croix. Repère : +Y = de la base vers les plumes.
const cau = (() => {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.016, 16), new THREE.MeshLambertMaterial({ color: 0xb3262a }));
  base.position.y = 0.008; g.add(base);
  const rond = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.02, 0.008, 16), new THREE.MeshLambertMaterial({ color: 0x2b2b2b })); rond.position.y = 0.02; g.add(rond);
  const tige = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.04, 6), new THREE.MeshLambertMaterial({ color: 0xf5f2ea })); tige.position.y = 0.04; g.add(tige);
  const coul = ['#e53935', '#43a047', '#fdd835', '#1e88e5'];
  for (let i = 0; i < 4; i++) {
    const tex = toile(64, 128, (c, w, h) => {
      // plume : tuyau étroit en bas (côté base), large et arrondie en haut
      c.clearRect(0, 0, w, h); c.fillStyle = coul[i]; c.beginPath(); c.moveTo(w * 0.42, h); c.quadraticCurveTo(w * 0.02, h * 0.55, w * 0.06, h * 0.22); c.quadraticCurveTo(w * 0.16, 0, w / 2, 0); c.quadraticCurveTo(w * 0.84, 0, w * 0.94, h * 0.22); c.quadraticCurveTo(w * 0.98, h * 0.55, w * 0.58, h); c.fill();
      c.fillStyle = '#ffffffaa'; c.fillRect(w / 2 - 1, 0, 2, h);
    });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.12), new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
    const piv = new THREE.Group(); piv.rotation.y = i * Math.PI / 2; p.position.set(0, 0.058, 0.02); p.rotation.x = 0.3; /* plumes ouvertes vers l'extérieur */ piv.position.y = 0.04; piv.add(p); g.add(piv);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.scale.setScalar(1.6);
  san.add(g);
  return { objet: g, p: new THREE.Vector3(0, 1, 0), v: new THREE.Vector3(), libre: false, auSol: false, spin: 0 };
})();
const ombreCau = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.35, depthWrite: false }));
ombreCau.rotation.x = -Math.PI / 2; san.add(ombreCau);
const anneauChute = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 40), new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.85, depthWrite: false }));
anneauChute.rotation.x = -Math.PI / 2; anneauChute.position.y = 0.02; san.add(anneauChute);
const anneauCible = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), new THREE.MeshBasicMaterial({ color: 0x5fb0ff, transparent: true, opacity: 0.8, depthWrite: false }));
anneauCible.rotation.x = -Math.PI / 2; anneauCible.position.y = 0.018; san.add(anneauCible);

// physique : traînée quadratique, vitesse limite ≈ 7 m/s (plumes)
const G = 9.81, VLIM = 7.0, K = G / (VLIM * VLIM);
function pas(p, v, dt) {
  const s = v.length();
  v.x -= K * s * v.x * dt; v.z -= K * s * v.z * dt; v.y -= (G + K * s * v.y) * dt;
  p.addScaledVector(v, dt);
}
// premier instant où le cầu redescend sous la hauteur h
const _pp = new THREE.Vector3(), _pv = new THREE.Vector3();
function croisement(p, v, h, tMax = 5) {
  _pp.copy(p); _pv.copy(v); const dt = 1 / 120;
  for (let t = 0; t < tMax; t += dt) { pas(_pp, _pv, dt); if (_pv.y < 0 && _pp.y <= h) return { t: t + dt, p: _pp.clone() }; }
  return null;
}
function positionDans(p, v, T) { _pp.copy(p); _pv.copy(v); const n = Math.ceil(T * 120), dt = T / Math.max(1, n); for (let i = 0; i < n; i++) pas(_pp, _pv, dt); return _pp.clone(); }
// vitesse de départ (2D : distance horizontale s, hauteur y) pour passer par une hauteur de sommet donnée
// et redescendre à la hauteur hFin à la distance d
function sim2(vh, vy, y0, hFin) {
  let s = 0, y = y0, top = y0; const dt = 1 / 120;
  for (let t = 0; t < 6; t += dt) {
    const sp = Math.hypot(vh, vy); vh -= K * sp * vh * dt; vy -= (G + K * sp * vy) * dt; s += vh * dt; y += vy * dt; top = Math.max(top, y);
    if (vy < 0 && y <= hFin) return { s, top };
  }
  return { s, top };
}
function viser(depart, arrivee, sommet) {
  const dx = arrivee.x - depart.x, dz = arrivee.z - depart.z, d = Math.hypot(dx, dz);
  const top = Math.max(sommet, depart.y + 0.3, arrivee.y + 0.3);
  let vh = d / 1.2, vy = 4;
  for (let it = 0; it < 3; it++) {
    let a = 0, b = 25; for (let i = 0; i < 16; i++) { vy = (a + b) / 2; if (sim2(vh, vy, depart.y, arrivee.y).top > top) b = vy; else a = vy; }
    a = 0; b = 30; for (let i = 0; i < 16; i++) { vh = (a + b) / 2; if (sim2(vh, vy, depart.y, arrivee.y).s > d) b = vh; else a = vh; }
  }
  return new THREE.Vector3(d > 1e-4 ? dx / d * vh : 0, vy, d > 1e-4 ? dz / d * vh : 0);
}

// ---------------- sons ----------------
// tiếng cầu : bruit filtré (claquement des rondelles sur le pied) + petit choc grave, souffle des plumes
let actx = null, bruit = null, muet = localStorage.getItem('dacau-muet') === '1';
function audio() {
  if (!actx) {
    actx = new AudioContext();
    bruit = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
    const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return actx;
}
function souffle(t, duree, f0, f1, vol, type = 'bandpass', q = 1.2) {
  const src = actx.createBufferSource(); src.buffer = bruit; src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = actx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + duree);
  const g = actx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, duree / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  src.connect(f); f.connect(g); g.connect(actx.destination); src.start(t, Math.random() * 0.5); src.stop(t + duree + 0.02);
}
function ton(t, duree, f0, f1, vol, type = 'sine') {
  const o = actx.createOscillator(), g = actx.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duree);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + duree + 0.02);
}
function son(type, force = 1) {
  if (muet) return;
  try {
    audio(); const t = actx.currentTime, k = THREE.MathUtils.clamp(force, 0.4, 1.6);
    if (type === 'tap') {          // « bộp » : le pied frappe les rondelles de caoutchouc
      souffle(t, 0.035, 1500 + Math.random() * 900, 700, 0.55 * k);
      ton(t, 0.07, 210 + Math.random() * 40, 95, 0.45 * k);
      souffle(t + 0.02, 0.38, 500, 1600, 0.05 * k, 'bandpass', 0.8);   // souffle des plumes qui partent
    } else if (type === 'dui') {   // amorti sur la cuisse
      souffle(t, 0.05, 700, 300, 0.4, 'lowpass', 0.7); ton(t, 0.08, 150, 80, 0.35);
    } else if (type === 'dau') {
      souffle(t, 0.04, 1100, 500, 0.45); ton(t, 0.09, 260, 120, 0.4);
    } else if (type === 'vent') {  // geste raté : le pied fend l'air
      souffle(t, 0.22, 400, 1400, 0.08, 'bandpass', 0.9);
    } else if (type === 'sol') {   // le cầu tombe sur les carreaux
      souffle(t, 0.03, 2500, 1200, 0.35); ton(t, 0.05, 320, 160, 0.2, 'triangle');
      souffle(t + 0.09, 0.02, 2500, 1500, 0.12); ton(t + 0.09, 0.03, 300, 180, 0.07, 'triangle');
    } else if (type === 'record') {
      [660, 880, 1100].forEach((f, i) => ton(t + i * 0.09, 0.12, f, f, 0.12, 'square'));
    }
  } catch {}
}
// ---------------- gestes ----------------
// Repère du corps : x = devant, y = haut, z = côté de la jambe qui frappe (s = ±1). Mètres pour 1,65 m.
// cheville : cible de la cheville ; genou : direction vers laquelle plie le genou ; tc : instant du contact.
// pref : coût de base (les gestes simples d'abord) ; abaisse : le corps descend (fente) ; penche : inclinaison du buste
const GESTES = {
  maTrong: { nom: 'má trong',      cheville: [0.24, 0.50, 0.07], genou: [0.35, 0.15, 1], tc: 0.16, pref: 0 },
  mu:      { nom: 'mu bàn chân',   cheville: [0.38, 0.24, 0.11], genou: [1, 0.3, 0.15], tc: 0.15, pref: 0.12 },
  ngang:   { nom: 'đá ngang',      cheville: [0.10, 0.34, 0.62], genou: [0.2, 1, 0.5], tc: 0.17, pref: 0.3, abaisse: 0.07, penche: [0.32, 0] },
  xa:      { nom: 'đá vươn',       cheville: [0.64, 0.22, 0.12], genou: [1, 0.6, 0.1], tc: 0.17, pref: 0.3, abaisse: 0.07, penche: [0, 0.2] },
  dui:     { nom: 'đỡ đùi',        cheville: [0.30, 0.38, 0.12], genou: [1, 1.5, 0.1], tc: 0.15, pref: 0.3 },
  dau:     { nom: 'đánh đầu',      tc: 0.2, pref: 0.35 },
};
const FENETRE = [-0.06, 0.07], DUREE = 0.5;
const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();

function repere(j) { const f = new THREE.Vector3(Math.cos(j.yaw), 0, -Math.sin(j.yaw)); return { f, r: new THREE.Vector3().crossVectors(f, UP) }; }
function corpsVersMonde(j, x, y, z, s, out = new THREE.Vector3()) {
  const { f, r } = repere(j), k = j.taille / 1.65;
  return out.copy(j.pos).addScaledVector(f, x * k).addScaledVector(UP, y * k).addScaledVector(r, z * s * k);
}
function mondeVersCorps(j, p) { const { f, r } = repere(j); _a.copy(p).sub(j.pos); return [_a.dot(f), _a.y, _a.dot(r)]; }

// tourne un os pour que son enfant passe par la cible (en repère monde), mélangé avec la pose de l'animation
function orienter(os, enfant, cible, w) {
  versSan(os.getWorldPosition(_a)); versSan(enfant.getWorldPosition(_b));
  _b.sub(_a).normalize(); _c.copy(cible).sub(_a).normalize();
  _q.setFromUnitVectors(_b, _c);
  os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
  const loc = _q3.invert().multiply(_q.multiply(_q2));
  os.quaternion.slerp(loc, w); os.updateMatrixWorld(true);
}
function tourner(os, axe, angle) {   // rotation en repère monde autour de l'origine de l'os
  _q.setFromAxisAngle(axe, angle); os.getWorldQuaternion(_q2); os.parent.getWorldQuaternion(_q3);
  os.quaternion.copy(_q3.invert().multiply(_q.multiply(_q2))); os.updateMatrixWorld(true);
}
function poids(t, tc) {
  if (t < tc) { const u = t / tc; return u * u * (3 - 2 * u); }
  if (t < tc + 0.08) return 1;
  const u = Math.min(1, (t - tc - 0.08) / (DUREE - tc - 0.08)); return 1 - u * u * (3 - 2 * u);
}
// applique le geste (après l'animation de base) ; renvoie le point de contact en monde
function poserGeste(j, geste, s, w) {
  const os = j.os, jambe = s > 0 ? j.jambeD : j.jambeG;
  const { f, r } = repere(j);
  if (geste === 'dau') {
    j.objet.position.y += 0.14 * j.taille / 1.65 * Math.sin(Math.min(1, w) * Math.PI / 2);
    j.objet.updateMatrixWorld(true);
    if (os.Head) tourner(os.Head, r, -0.45 * w);
  } else {
    const g = GESTES[geste], k = j.taille / 1.65;
    if (g.abaisse) { j.objet.position.y -= g.abaisse * k * w; j.objet.updateMatrixWorld(true); }
    // buste : penche[0] = vers le côté opposé à la jambe qui frappe, penche[1] = en arrière
    const tronc = os.Spine01 || os.Waist;
    if (g.penche && tronc) { if (g.penche[0]) tourner(tronc, f, -s * g.penche[0] * w); if (g.penche[1]) tourner(tronc, r, g.penche[1] * w); }
    const H = wp(os[jambe + 'Thigh']), Kn = wp(os[jambe + 'Calf']), A = wp(os[jambe + 'Foot']);
    const T = corpsVersMonde(j, ...g.cheville, s);
    const pole = new THREE.Vector3().addScaledVector(f, g.genou[0]).addScaledVector(UP, g.genou[1]).addScaledVector(r, g.genou[2] * s).normalize();
    const L1 = H.distanceTo(Kn), L2 = Kn.distanceTo(A);
    const ht = T.clone().sub(H); const d = THREE.MathUtils.clamp(ht.length(), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3); const n = ht.normalize();
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const p = pole.sub(n.clone().multiplyScalar(pole.dot(n))).normalize();
    const genou = H.clone().addScaledVector(n, a).addScaledVector(p, h);
    orienter(os[jambe + 'Thigh'], os[jambe + 'Calf'], genou, w);
    orienter(os[jambe + 'Calf'], os[jambe + 'Foot'], H.clone().addScaledVector(n, d), w);
    if (geste === 'maTrong' && os[jambe + 'Foot']) tourner(os[jambe + 'Foot'], f, -0.7 * s * w);   // plante du pied tournée vers le haut
  }
  // bras écartés pour l'équilibre
  for (const [b, sg] of [['L_Upperarm', 1], ['R_Upperarm', -1]]) if (os[b]) tourner(os[b], f, sg * j.signeBras * 0.55 * w);
  return pointContact(j, geste, s);
}
function pointContact(j, geste, s) {
  const os = j.os, jambe = s > 0 ? j.jambeD : j.jambeG, k = j.taille / 1.65, { f } = repere(j);
  if (geste === 'dau') return wp(os.Head).addScaledVector(UP, 0.13 * k).addScaledVector(f, 0.05 * k);
  if (geste === 'dui') return wp(os[jambe + 'Calf']).addScaledVector(UP, 0.07 * k).addScaledVector(f, -0.06 * k);
  const A = wp(os[jambe + 'Foot']), T = wp(os[jambe + 'ToeBase']);
  const c = A.lerp(T, 0.45);
  if (geste === 'maTrong') c.addScaledVector(repere(j).r, -0.04 * s * k).addScaledVector(UP, 0.03 * k);
  else c.addScaledVector(UP, 0.03 * k);
  return c;
}

// ---------------- joueurs ----------------
const PNJ = [
  { nom: 'Lan',  cfg: { ...DEFAUT, corps: 'fille', tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille', taille: 1.58 } },
  { nom: 'Minh', cfg: { ...DEFAUT, corps: 'garcon2', tete: 'garcon2', haut: 'garcon2', bas: 'garcon2', chaussures: 'garcon2', taille: 1.70 } },
  { nom: 'Hùng', cfg: { ...DEFAUT, corps: 'garcon', tete: 'garcon2', haut: 'garcon', bas: 'garcon2', chaussures: 'garcon', taille: 1.66, couleurs: { haut: '#3b6fd8', bas: null, chaussures: null } } },
];
let lib = null, joueurs = [], moi = null;
const etiquette = nom => {
  const tex = toile(256, 64, (g, w, h) => { g.font = 'bold 36px system-ui'; g.textAlign = 'center'; g.fillStyle = '#0008'; g.beginPath(); g.roundRect(w / 2 - g.measureText(nom).width / 2 - 14, 8, g.measureText(nom).width + 28, 48, 24); g.fill(); g.fillStyle = '#fff'; g.fillText(nom, w / 2, 45); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(0.8 / UNITE, 0.2 / UNITE, 1); s.renderOrder = 10; return s;   // sprite : taille en unités de vue (mètres, la caméra est dans un rig agrandi)
};
function creerJoueur(nom, cfg, humain, parent = san) {
  const p = construire(lib, cfg);
  p.objet.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const os = {}; p.objet.traverse(o => { if (o.isBone) os[o.name] = o; });
  const j = { id: null, distant: false, reel: humain, gesteN: 0, nom, humain, perso: p, objet: new THREE.Group(), os, taille: cfg.taille || 1.65, pos: new THREE.Vector3(), yaw: 0, vel: new THREE.Vector3(), maison: new THREE.Vector3(),
    geste: null, touches: 0, plan: null, etiquette: etiquette(nom) };
  j.cfg = cfg; j.objet.add(p.objet); parent.add(j.objet); parent.add(j.etiquette);
  // côté de chaque jambe et sens des bras, mesurés sur le modèle (regard +X, droite = +Z)
  p.maj(0, 0); j.objet.updateMatrixWorld(true);
  const zL = wp(os.L_Thigh).z;
  j.jambeD = zL > 0 ? 'L_' : 'R_'; j.jambeG = zL > 0 ? 'R_' : 'L_';
  const sauve = Object.values(os).map(b => [b, b.quaternion.clone()]);
  j.signeBras = 1;
  if (os.L_Hand && os.L_Upperarm) {   // sens de rotation qui écarte le bras gauche du corps (la main monte)
    const avant = wp(os.L_Hand).y;
    tourner(os.L_Upperarm, new THREE.Vector3(1, 0, 0), 0.5);
    j.signeBras = Math.sign(wp(os.L_Hand).y - avant) || 1;
  }
  // mesure des points de contact de chaque geste (repère du corps), pour le placement automatique et l'IA
  j.contacts = {};
  for (const g of Object.keys(GESTES)) for (const s of [1, -1]) {
    sauve.forEach(([b, q]) => b.quaternion.copy(q)); j.objet.position.set(0, 0, 0); p.maj(0, 0); j.objet.updateMatrixWorld(true);
    const c = poserGeste(j, g, s, 1); j.contacts[g + s] = mondeVersCorps(j, c);
  }
  sauve.forEach(([b, q]) => b.quaternion.copy(q)); j.objet.position.set(0, 0, 0);
  j.sauve = sauve;
  return j;
}
function contactPrevu(j, g, s, pos = j.pos, yaw = j.yaw) {
  const c = j.contacts[g + s], f = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), r = new THREE.Vector3().crossVectors(f, UP);
  return pos.clone().addScaledVector(f, c[0]).addScaledVector(UP, c[1]).addScaledVector(r, c[2]);
}

// ---------------- en ligne (v12) ----------------
// reseau = { hote, envoyer(evt), publier(etat) } ; l'hôte joue les PNJ et décide des chutes et des services,
// chaque joueur décide de ses propres frappes. Les joueurs « distant » sont animés d'après le réseau.
let reseau = null;
const autorite = j => !reseau || j === moi || (reseau.hote && !j.distant);
const parId = id => joueurs.find(x => x.id === id) || null;
const estHumain = j => j && (j.humain || j.reel);
// en ligne, chaque machine décide pour « ses » joueurs : moi, et les PNJ si je suis l'hôte
const juge = j => !reseau || (j ? autorite(j) : reseau.hote);
let latMoy = 0;   // retard moyen (un sens) des nouvelles reçues, en s
// Idée de LE : le cầu qui vient vers moi vole à vitesse normale (dès qu'il quitte le pied de l'autre) ;
// celui qui part de chez moi vers une autre machine vole un peu au ralenti sur tout le trajet, le temps
// que la nouvelle aille et revienne. Durée vue ici = F + L(frappeur→receveur) + L(receveur→moi) − L(frappeur→moi).
const machine = j => !j ? null : j.reel ? j.id : joueurs.find(x => x.reel)?.id;   // PNJ = chez l'hôte (le 1er de l'ordre)
function etirer(qui, dest) {
  cau.etire = 1;
  if (!reseau || !qui || !dest) return;
  const L = latMoy || 0.15, mk = machine(qui), mr = machine(dest), mm = moi.id;
  const extra = (mk === mr ? 0 : L) + (mr === mm ? 0 : L) - (mk === mm ? 0 : L);
  if (extra <= 0.01) return;
  const x = croisement(cau.p, cau.v, 0.85); if (!x) return;   // on frappe en général quand le cầu est vers 0,8–0,9 m (le pied va le chercher)
  cau.etire = x.t / (x.t + extra * etat.vitesse);
}
// ---------------- état du jeu ----------------
const etat = { seq: 0, phase: 'attente', serveur: null, tServe: 0, chaine: 0, cible: null, destinataire: null, dernier: null, tSol: 0, pause: false, vitesse: 0.88, niveau: NIVEAUX.normal, enJeu: false, tDernierCoup: -1, horloge: 0 };
const cleRecord = () => 'dacau-record-' + choix.niveau + '-' + choix.nb;
let record = 0;
function afficherChaine() { $('chaine').innerHTML = `Chuỗi <b>${etat.chaine}</b>`; $('record').textContent = `Kỷ lục ${record}`; }
let tMsg = 0;
function message(t, sous = '', duree = 2.5) { $('msg').innerHTML = t + (sous ? `<small>${sous}</small>` : ''); $('msg').style.opacity = 1; tMsg = duree; }
let tPop = 0;
function pop(t) { $('pop').textContent = t; $('pop').style.opacity = 1; tPop = 0.7; }

function placerCercle() {
  const n = joueurs.length, R = n === 1 ? 0 : SAN.R;
  joueurs.forEach((j, i) => {
    const a = SAN.a0 + i / n * Math.PI * 2;   // moi derrière le centre, face à ce que je regardais en arrivant
    j.maison.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    j.pos.copy(j.maison); j.yaw = n === 1 ? Math.atan2(Math.sin(SAN.a0), -Math.cos(SAN.a0)) : Math.atan2(j.maison.z, -j.maison.x);
    j.vel.set(0, 0, 0); j.geste = null; j.plan = null; j.touches = 0;
  });
}
function vers(j, x, z) { return Math.atan2(-(z - j.pos.z), x - j.pos.x); }

function servir(j) {
  etat.phase = 'service'; etat.serveur = j; etat.tServe = j.humain || j.distant ? 0 : 1.3; etat.chaine = 0; etat.dernier = null; etat.destinataire = j;
  cau.libre = false; cau.auSol = false; afficherChaine();
  joueurs.forEach(x => { x.touches = 0; x.plan = null; });
  if (j.humain) message('Đến lượt bạn phát cầu', mobile ? 'Bấm Tâng để tung cầu lên, rồi đá' : 'Bấm F hoặc Space để tung cầu lên, rồi đá', 4);
  else message(`${j.nom} phát cầu`, '', 1.5);
  if (reseau?.hote) envoyerEvt({ type: 'servir', serveur: j.id });
}
function lancer(j) {   // phát cầu : petit lancer devant soi
  const { f } = repere(j);
  cau.p.copy(j.pos).addScaledVector(f, 0.3).addScaledVector(UP, 1.0 * j.taille / 1.65);
  cau.v.copy(f).multiplyScalar(0.05).addScaledVector(UP, 3.3);
  cau.libre = true; cau.etire = 1; etat.phase = 'jeu'; etat.destinataire = j; j.plan = null;
  if (reseau && autorite(j)) envoyerEvt({ type: 'lancer', qui: j.id, dest: j.id });
}

// Choisit le geste qui atteint le cầu avec le moins de déplacement : chaque geste a sa hauteur de contact,
// on regarde où le cầu passera à cette hauteur et l'écart avec le point de contact du joueur.
function yawVers(j, p) { const dx = p.x - j.pos.x, dz = p.z - j.pos.z; return Math.hypot(dx, dz) > 0.25 ? Math.atan2(-dz, dx) : j.yaw; }
function choisirGeste(j, aide, garder, bonus = 0.15) {
  let best = null;
  for (const g of Object.keys(GESTES)) for (const s of g === 'dau' ? [1] : [1, -1]) {
    const c = j.contacts[g + s];
    const x = croisement(cau.p, cau.v, c[1]);
    if (!x) continue;
    const yaw = g === 'ngang' ? j.yaw : yawVers(j, x.p);   // le coup de côté se fait sans se tourner
    const cp = contactPrevu(j, g, s, j.pos, yaw);
    const ecart = Math.hypot(x.p.x - cp.x, x.p.z - cp.z);
    let cout = GESTES[g].pref + 0.45 * ecart + Math.max(0, ecart - aide) * 4;
    if (garder && garder.g === g && garder.s === s) cout -= bonus;   // pas de changement à chaque image
    if (!best || cout < best.cout) best = { g, s, x, ecart, cout, yaw };
  }
  return best;
}
// démarre un geste ; pour moi, le geste et le moment viennent de la thanh thời điểm
function frapper(j, intention) {
  if (j.geste) return;
  if (etat.phase === 'service' && etat.serveur === j) { lancer(j); return; }
  if (etat.phase !== 'jeu') return;
  const aide = j.humain ? etat.niveau.aide : 0.9;
  const T = j.humain && etat.timing;
  const ch = T ? T.choix : choisirGeste(j, aide, j.plan, j.humain ? 0.15 : 0.5);
  if (!ch) { j.geste = { g: 'maTrong', s: 1, t: 0, intention, glisse: new THREE.Vector3(), frappe: false, force: 'rate' }; j.gesteN++; return; }
  const { g, s } = ch;
  // point où sera le cầu au moment du contact
  const p = positionDans(cau.p, cau.v, GESTES[g].tc);
  if (g !== 'ngang') j.yaw = yawVers(j, p);
  const c = contactPrevu(j, g, s);
  const dep = new THREE.Vector3(p.x - c.x, 0, p.z - c.z);
  const lim = aide + (T ? etat.niveau.R : 0);
  if (dep.length() > lim) dep.setLength(lim);
  const geste = { g, s, t: 0, intention, glisse: dep, frappe: false };
  if (T) {   // dans la zone verte : frappe sûre, sa précision dépend de l'écart au centre ; dehors : raté
    geste.e = THREE.MathUtils.clamp(-T.mid / T.demi, -1, 1);
    geste.force = Math.abs(T.mid) <= T.demi && !T.loin ? 'ok' : 'rate';
  }
  j.geste = geste; j.gesteN++;
  if (geste.force === 'rate') son('vent');
  if (j.humain && geste.force === 'rate') pop(T.loin ? 'Xa quá!' : T.mid > 0 ? 'Sớm quá!' : 'Muộn quá!');
}

function frappeReussie(j, qualite, e = null) {
  const geste = j.geste;
  etat.chaine++; etat.tDernierCoup = etat.horloge;
  if (etat.dernier !== j) joueurs.forEach(x => { if (x !== j) x.touches = 0; });
  j.touches++; etat.dernier = j;
  joueurs.forEach(x => { x.plan = null; });
  son(geste.g === 'dui' ? 'dui' : geste.g === 'dau' ? 'dau' : 'tap', e === null ? 1 : 1 + 0.5 * e);
  const lvl = etat.niveau;
  // où va le cầu ?
  let cible = null, sommet, arrivee;
  const autres = joueurs.filter(x => x !== j);
  let intention = geste.intention;
  if (!autres.length || geste.g === 'dui') intention = 'tang';
  if (intention === 'passe') {
    cible = j.humain ? (etat.cible || autres[0]) : choisirCible(j);
    // vers l'endroit où se trouve le joueur visé (pas sa place dans le cercle), juste devant lui, côté passeur
    const versPasseur = new THREE.Vector3(j.pos.x - cible.pos.x, 0, j.pos.z - cible.pos.z);
    arrivee = cible.pos.clone();
    if (versPasseur.lengthSq() > 1e-4) arrivee.addScaledVector(versPasseur.normalize(), 0.3 * cible.taille / 1.65);
    arrivee.y = 0.55;
    const d = arrivee.distanceTo(j.pos);
    sommet = 2.4 + d * 0.18 + lvl.apex + (Math.random() - 0.5) * 0.5;
  } else {
    cible = j;
    const { f } = repere(j);
    arrivee = j.pos.clone().addScaledVector(f, 0.3 * j.taille / 1.65); arrivee.y = 0.55;
    sommet = cau.p.y + (geste.g === 'dui' ? 0.75 : 1.25 + lvl.apex * 0.6) + Math.random() * 0.3;
    if (!autres.length) sommet += 0.2;
  }
  etat.vise = arrivee.clone();   // point idéal, pour savoir qui est fautif si le cầu tombe
  // erreur de timing e (−1 = trop tôt … 0 = parfait … +1 = trop tard) : trop tard = frappe plus forte (trop long),
  // trop tôt = plus faible (trop court) ; dans les deux cas la direction dévie d'autant
  if (e === null) {   // ordinateur : erreur au hasard selon le niveau ; ancien mode : selon la qualité du contact
    const g = (Math.random() + Math.random() + Math.random() - 1.5) * 2;
    e = THREE.MathUtils.clamp(j.humain ? Math.sign(g) * (1 - qualite) : g * lvl.iaE, -1, 1);
  }
  const ex = Math.abs(e) < 0.12 ? 0 : e;
  if (intention === 'passe') {
    const D = new THREE.Vector3(arrivee.x - j.pos.x, 0, arrivee.z - j.pos.z);
    D.applyAxisAngle(UP, -0.33 * ex + (Math.random() - 0.5) * 0.03).multiplyScalar(1 + 0.5 * ex);
    arrivee.x = j.pos.x + D.x; arrivee.z = j.pos.z + D.z;
  } else {
    const { f, r } = repere(j);
    arrivee.addScaledVector(f, 0.55 * ex).addScaledVector(r, 0.35 * ex);
  }
  cau.v.copy(viser(cau.p, arrivee, sommet));
  etat.destinataire = cible;
  if (j.humain) pop(!ex ? 'Tuyệt vời!' : ex > 0 ? (ex > 0.5 ? 'Muộn – đá quá mạnh' : 'Hơi muộn') : (ex < -0.5 ? 'Sớm – đá quá nhẹ' : 'Hơi sớm'));
  afficherChaine();
  if (reseau && autorite(j)) envoyerEvt({ type: 'frappe', qui: j.id, dest: cible.id, g: geste.g, s: geste.s, n: j.gesteN });
  etirer(j, cible);
}
function choisirCible(j) {
  const autres = joueurs.filter(x => x !== j);
  const gens = autres.filter(estHumain);   // les vrais joueurs reçoivent plus souvent
  if (gens.length && Math.random() < (autres.length > gens.length ? 0.55 : 1)) return gens[Math.floor(Math.random() * gens.length)];
  const pnj = autres.filter(x => !estHumain(x));
  return pnj[Math.floor(Math.random() * pnj.length)] || autres[0];
}

// ---------------- contrôles ----------------
const touches = new Set();
// góc nhìn : mắt (première personne), gần, vừa, xa ; cam.dist = zoom molette, cam.haut = glisser vertical
const VUES = { mat: { nom: 'Nhìn bằng mắt' }, gan: { nom: 'Gần', dist: 2.6, haut: -0.2 }, vua: { nom: 'Vừa', dist: 5, haut: 0.4 } };
const cam = { dyaw: 0, dist: 5, haut: 2.1, recul: 0, mode: VUES[localStorage.getItem('dacau-vue')] ? localStorage.getItem('dacau-vue') : 'vua', regard: new THREE.Vector3(0, 0, -1) };
let fantome = localStorage.getItem('dacau-fantome') === '1';
function choisirVue(m) {
  cam.mode = m; cam.dist = 5; cam.haut = 2.1; cam.dyaw = 0; localStorage.setItem('dacau-vue', m);
  $('bVue').textContent = '🎥 ' + VUES[m].nom;
  document.querySelectorAll('#choixVue button').forEach(b => b.classList.toggle('on', b.dataset.v === m));
  $('suiviL').style.display = m === 'mat' ? 'flex' : 'none';
}
function changerVue() { const k = Object.keys(VUES); choisirVue(k[(k.indexOf(cam.mode) + 1) % k.length]); }
function majFantome() {   // người trong suốt : mon personnage à demi transparent pour voir le cầu à travers
  $('bFantome').classList.toggle('on', fantome); $('fantome').checked = fantome;
  moi?.objet.traverse(o => { if (o.isMesh) { o.material.transparent = fantome; o.material.opacity = fantome ? 0.3 : 1; o.material.depthWrite = !fantome; o.renderOrder = fantome ? 5 : 0; o.material.needsUpdate = true; } });
}
addEventListener('keydown', e => {
  if (!etat.enJeu) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) frapper(moi, 'passe'); }
  else if (k === 'f' || k === 'j') { if (!e.repeat) frapper(moi, 'tang'); }
  else if (e.key === 'Tab') { e.preventDefault(); changerCible(); }
  else if (['1', '2', '3'].includes(k)) { const a = joueurs.filter(x => !x.humain)[+k - 1]; if (a) etat.cible = a; }
  else if (k === 'p' || (e.key === 'Escape' && !vr.cb)) basculerPause();
  else if (k === 'v') changerVue();
  else if (k === 'r') basculerAuto();
  else if (k === 'g') { fantome = !fantome; localStorage.setItem('dacau-fantome', fantome ? '1' : '0'); majFantome(); }
  touches.add(e.code);
});
addEventListener('keyup', e => touches.delete(e.code));
addEventListener('blur', () => touches.clear());
function changerCible() { const a = joueurs.filter(x => !x.humain); if (!a.length) return; etat.cible = a[(a.indexOf(etat.cible) + 1) % a.length]; }

// souris / doigt sur la vue : glisser = tourner la vue, toucher un joueur = lui passer
const ray = new THREE.Raycaster();
let drag = null;
renderer.domElement.addEventListener('pointerdown', e => {
  if (!actif || vr.on) return;
  drag = { x: e.clientX, y: e.clientY, d: 0, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.d += Math.abs(dx) + Math.abs(dy);
  cam.dyaw -= dx * 0.006; cam.haut = THREE.MathUtils.clamp(cam.haut + dy * 0.01, 0.8, 5);
});
addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.d < 8 && etat.enJeu) {
    ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1), camera);
    let best = null;
    for (const j of joueurs) if (!j.humain) { const d = ray.ray.distanceToPoint(versMonde(j.pos.clone().addScaledVector(UP, 0.9))) / UNITE; if (d < 0.7 && (!best || d < best.d)) best = { j, d }; }
    if (best) etat.cible = best.j;
  }
  drag = null;
});
renderer.domElement.addEventListener('wheel', e => { if (!actif) return; cam.dist = THREE.MathUtils.clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.1), 2.5, 12); }, { passive: true });

// joystick et boutons tactiles
const joy = { x: 0, y: 0, id: null };
{
  const el = $('joy'), bille = el.querySelector('i');
  const bouge = e => { const r = el.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; bille.style.transform = `translate(${x * 40}px,${y * 40}px)`; };
  el.addEventListener('pointerdown', e => { joy.id = e.pointerId; el.setPointerCapture(e.pointerId); bouge(e); e.stopPropagation(); });
  el.addEventListener('pointermove', e => { if (e.pointerId === joy.id) bouge(e); });
  const fin = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; bille.style.transform = ''; };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  const bouton = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (etat.enJeu) f(); });
  bouton('bPasse', () => frapper(moi, 'passe'));
  bouton('bTang', () => frapper(moi, 'tang'));
  bouton('bCible', changerCible);
}
function basculerPause() { if (reseau) { pop('Đang chơi với bạn: không tạm dừng được'); return; } etat.pause = !etat.pause; $('bPause').textContent = etat.pause ? '▶' : '⏸'; if (etat.pause) message('Tạm dừng', 'Bấm P hoặc ⏸ để chơi tiếp', 1e9); else tMsg = 0; }
$('bPause').onclick = basculerPause;
$('bVue').onclick = changerVue;
// réglages : tự chạy, nhìn theo cầu, độ rộng góc nhìn
function majReg() {
  $('auto').checked = REG.auto; $('bAuto').classList.toggle('on', REG.auto);
  $('suivi').value = REG.suivi; $('suiviV').textContent = Math.round(REG.suivi * 100) + '%';
  $('fov').value = FX.fov; $('fovV').textContent = Math.round(FX.fov) + '°';
  sauverReg();
}
const basculerAuto = () => { REG.auto = !REG.auto; majReg(); pop(REG.auto ? 'Tự chạy: bật' : 'Tự chạy: tắt'); };
$('bAuto').onclick = basculerAuto;
$('auto').onchange = e => { REG.auto = e.target.checked; majReg(); };
$('suivi').oninput = e => { REG.suivi = +e.target.value; majReg(); };
$('fov').oninput = e => { ctx.setFov(+e.target.value); majReg(); };   // même réglage que « Góc nhìn » de la visite (phím L)
majReg();
$('bFantome').onclick = () => { fantome = !fantome; localStorage.setItem('dacau-fantome', fantome ? '1' : '0'); majFantome(); };
$('fantome').onchange = e => { fantome = e.target.checked; localStorage.setItem('dacau-fantome', fantome ? '1' : '0'); majFantome(); };
document.querySelectorAll('#choixVue button').forEach(b => b.onclick = () => choisirVue(b.dataset.v));
choisirVue(cam.mode); majFantome();
const majSon = () => { $('bSon').textContent = muet ? '🔇' : '🔊'; };
$('bSon').onclick = () => { muet = !muet; localStorage.setItem('dacau-muet', muet ? '1' : '0'); majSon(); if (!muet) son('tap'); };
majSon();

// ---------------- boucle ----------------
function maj(dtReel) {
  const dt = dtReel * etat.vitesse;
  etat.horloge += dt;
  if (tMsg > 0 && (tMsg -= dtReel) <= 0) $('msg').style.opacity = 0;
  if (tPop > 0 && (tPop -= dtReel) <= 0) $('pop').style.opacity = 0;

  // le cầu
  if (etat.phase === 'service') {
    const j = etat.serveur, { f } = repere(j), { r } = repere(j);
    cau.p.copy(j.pos).addScaledVector(f, 0.28).addScaledVector(r, 0.18).addScaledVector(UP, 0.95 * j.taille / 1.65);
    cau.v.set(0, -1, 0);
    if (!j.humain && autorite(j) && (etat.tServe -= dt) <= 0) lancer(j);
  } else if (cau.libre) {
    let dtc = dt;
    if (cau.etire > 0 && cau.etire < 1) dtc *= cau.etire;   // cầu qui part de chez moi vers une autre machine : au ralenti
    if (reseau && !juge(etat.destinataire) && cau.v.y < 0 && cau.p.y < 0.8)   // c'est à l'autre de frapper : on attend sa nouvelle, le cầu ralentit au lieu de tomber
      dtc *= THREE.MathUtils.clamp((cau.p.y - 0.25) / 0.55, 0.06, 1);
    const n = 4; for (let i = 0; i < n; i++) pas(cau.p, cau.v, dtc / n);
    if (cau.p.y <= 0.02) { if (!reseau) tombe(); else posee(); }
  }
  cau.spin += dt * Math.min(12, cau.v.length() * 2);

  // joueurs
  for (const j of joueurs) {
    let vise = null, vmax = 0;
    if (j.humain) {
      const av = (touches.has('KeyW') || touches.has('KeyZ') || touches.has('ArrowUp') ? 1 : 0) - (touches.has('KeyS') || touches.has('ArrowDown') ? 1 : 0) - joy.y;
      const lat = (touches.has('KeyD') || touches.has('ArrowRight') ? 1 : 0) - (touches.has('KeyA') || touches.has('KeyQ') || touches.has('ArrowLeft') ? 1 : 0) + joy.x;
      const fc = new THREE.Vector3(); camera.getWorldDirection(fc); fc.y = 0; fc.normalize();
      const rc = new THREE.Vector3().crossVectors(fc, UP);
      const dir = fc.multiplyScalar(av).addScaledVector(rc, lat);
      if (dir.length() > 1) dir.normalize();
      if (REG.auto && dir.lengthSq() < 0.01) {   // tự chạy : aller tout seul là où le cầu arrivera
        const T = etat.timing;
        if (T && !j.geste) {
          const ch = T.choix, cp = contactPrevu(j, ch.g, ch.s, j.pos, ch.yaw);
          const d = new THREE.Vector3(ch.x.p.x - cp.x, 0, ch.x.p.z - cp.z), l = d.length();
          dir.copy(l > 0.05 ? d.normalize().multiplyScalar(Math.min(1, l * 2.5)) : d.set(0, 0, 0));
        } else if (etat.destinataire !== j || etat.phase !== 'jeu') {
          const d = new THREE.Vector3(j.maison.x - j.pos.x, 0, j.maison.z - j.pos.z), l = d.length();
          dir.copy(l > 0.1 ? d.normalize().multiplyScalar(Math.min(0.45, l)) : d.set(0, 0, 0));
        }
      }
      j.vel.lerp(dir.multiplyScalar(3.4), Math.min(1, dt * 10));
    } else if (j.distant) majDistant(j, dt); else iaJoueur(j, dt);
    if (!j.geste) j.pos.addScaledVector(j.vel, dt);
    { const l = Math.hypot(j.pos.x, j.pos.z), lim = SAN.R + 1.5; if (l > lim) { j.pos.x *= lim / l; j.pos.z *= lim / l; } }
    // regarder le cầu (ou le centre)
    if (!j.geste && !j.distant && !(j.plan && j.plan.g === 'ngang' && etat.destinataire === j)) {
      const cx = etat.phase === 'service' && etat.serveur === j ? -j.maison.x : cau.p.x, cz = etat.phase === 'service' && etat.serveur === j ? -j.maison.z : cau.p.z;
      const tx = etat.phase === 'service' && etat.serveur === j ? j.pos.x + cx : cx, tz = etat.phase === 'service' && etat.serveur === j ? j.pos.z + cz : cz;
      if (Math.hypot(tx - j.pos.x, tz - j.pos.z) > 0.3) {
        const cible = vers(j, tx, tz); let d = cible - j.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
        j.yaw += d * Math.min(1, dt * 8);
      }
    }
  }
  // empêcher les joueurs de se traverser
  for (let a = 0; a < joueurs.length; a++) for (let b = a + 1; b < joueurs.length; b++) {
    const A = joueurs[a], B = joueurs[b], dx = B.pos.x - A.pos.x, dz = B.pos.z - A.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.5 && d > 1e-4) { const k = (0.5 - d) / 2 / d; A.pos.x -= dx * k; A.pos.z -= dz * k; B.pos.x += dx * k; B.pos.z += dz * k; }
  }

  // animation, gestes, frappes
  for (const j of joueurs) {
    j.sauve.forEach(([b, q]) => b.quaternion.copy(q));   // pose de liaison, l'animation repart de là
    j.objet.position.copy(j.pos); j.objet.rotation.y = j.yaw;
    const vit = j.geste ? 0 : Math.hypot(j.vel.x, j.vel.z);
    j.perso.maj(dt, vit / j.taille);
    j.objet.updateMatrixWorld(true);
    if (j.geste) {
      const G0 = j.geste, tc = GESTES[G0.g].tc;
      if (G0.t < tc) j.pos.addScaledVector(G0.glisse, dt / tc);
      j.objet.position.copy(j.pos); j.objet.updateMatrixWorld(true);
      G0.t += dt;
      const c = poserGeste(j, G0.g, G0.s, poids(G0.t, tc));
      if (G0.force === 'ok' && !G0.frappe && cau.libre && G0.t >= tc) {
        G0.frappe = true; cau.p.copy(c).addScaledVector(UP, 0.02); frappeReussie(j, 1 - Math.abs(G0.e), G0.e);
      } else if (!G0.force && !G0.frappe && cau.libre && G0.t >= tc + FENETRE[0] && G0.t <= tc + FENETRE[1] && etat.horloge - etat.tDernierCoup > 0.2) {
        const R = (j.humain ? etat.niveau.R : 0.34) * (G0.g === 'dau' ? 0.85 : 1);
        const d = c.distanceTo(cau.p);
        if (d < R) { G0.frappe = true; cau.p.copy(c).addScaledVector(UP, 0.02); frappeReussie(j, 1 - d / R); }
      }
      if (G0.t >= DUREE) j.geste = null;
    }
    j.etiquette.position.copy(j.pos).addScaledVector(UP, j.taille + 0.28);
    j.etiquette.visible = !j.humain;
  }

  // cầu : orientation (les plumes traînent derrière), ombre, anneaux
  cau.objet.position.copy(cau.p);
  if (cau.auSol) cau.objet.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1.2);
  else if (etat.phase === 'service') cau.objet.quaternion.identity();
  else if (cau.v.lengthSq() > 0.05) { _q.setFromUnitVectors(UP, cau.v.clone().normalize().negate()); _q2.setFromAxisAngle(UP, cau.spin); cau.objet.quaternion.slerp(_q.multiply(_q2), Math.min(1, dt * 14)); }
  ombreCau.position.set(cau.p.x, 0.006, cau.p.z); ombreCau.material.opacity = 0.35 * Math.max(0.2, 1 - cau.p.y / 6);
  const pourMoi = etat.phase === 'jeu' && cau.libre && etat.destinataire === moi && cau.v.y < 4.5;
  let x = pourMoi && croisement(cau.p, cau.v, 0.55);
  barreTiming(x);
  if (x && etat.timing) x = etat.timing.choix.x;
  anneauChute.visible = !!x;
  if (x) { anneauChute.position.x = x.p.x; anneauChute.position.z = x.p.z; }
  const cib = etat.cible;
  anneauCible.visible = !!cib && joueurs.length > 1;
  if (cib) { anneauCible.position.x = cib.pos.x; anneauCible.position.z = cib.pos.z; }

  cameraJeu(dtReel);
}
function cameraJeu(dtReel) {
  if (vr.on) { cameraVR(dtReel); return; }
  poserRig();
  const vue = VUES[cam.mode];
  moi.objet.visible = cam.mode !== 'mat';
  moi.perso.meshes.forEach(m => { m.visible = true; });
  if (cam.mode === 'mat') {   // nhìn bằng mắt : caméra dans la tête, regard qui suit le cầu
    const oeil = moi.pos.clone().addScaledVector(UP, moi.taille * 0.93);
    const c = joueurs.length > 1 ? new THREE.Vector3(0, 1.0, 0) : oeil.clone().add(new THREE.Vector3(-Math.cos(SAN.a0) * 2, -0.4, -Math.sin(SAN.a0) * 2));
    // direction de base : le centre du cercle ; on la tourne vers le cầu selon le réglage « nhìn theo cầu »
    const dir = c.sub(oeil).normalize();
    // près de moi, le cầu passe vite de haut en bas : on le suit de moins en moins (plus du tout à moins de 0,9 m)
    const dc = cau.p.distanceTo(oeil), proche = THREE.MathUtils.smoothstep(dc, 0.9, 3.5);
    // le cầu qui vient vers moi : suivi complet ; celui que je viens d'envoyer (vers un autre, ou qui monte après ma frappe) : très peu
    const vientVersMoi = etat.destinataire === moi && etat.phase === 'jeu' && !(etat.dernier === moi && cau.v.y > 0);
    const voulu = vientVersMoi || etat.phase === 'service' ? 1 : 0.15;
    cam.wSuivi = (cam.wSuivi ?? 0) + (voulu - (cam.wSuivi ?? 0)) * Math.min(1, dtReel * 2);   // transition douce
    if ((cau.libre || etat.phase === 'service') && REG.suivi > 0 && proche > 0)
      dir.lerp(cau.p.clone().sub(oeil).normalize(), REG.suivi * proche * cam.wSuivi).normalize();
    // regard borné : ni trop vers les pieds, ni trop vers le ciel
    { const h = Math.hypot(dir.x, dir.z) || 1, y = THREE.MathUtils.clamp(dir.y, -0.4, 0.65); dir.x *= Math.sqrt(1 - y * y) / h; dir.z *= Math.sqrt(1 - y * y) / h; dir.y = y; }
    cam.regard.lerp(dir, Math.min(1, dtReel * (1.0 + REG.suivi * 1.5))).normalize();   // mouvement adouci
    camera.position.copy(oeil);
    const d = cam.regard.clone(); d.applyAxisAngle(UP, cam.dyaw);   // souris : tourner autour de l'œil
    regarder(oeil.clone().add(d));
    return;
  }
  // caméra derrière moi, tournée vers le centre du cercle
  const centre = joueurs.length > 1 ? new THREE.Vector3() : moi.pos.clone().add(new THREE.Vector3(-Math.cos(SAN.a0), 0, -Math.sin(SAN.a0)));
  let base = Math.atan2(moi.pos.z - centre.z, moi.pos.x - centre.x);
  if (joueurs.length === 1) base = SAN.a0;
  const yaw = base + cam.dyaw;
  const pivot = moi.pos.clone().lerp(centre, 0.3); pivot.y = 1.0;
  // cầu qui part derrière moi : la caméra recule (et monte) pour qu'on voie où il va tomber
  let recul = 0;
  const chute = etat.phase === 'jeu' && cau.libre && etat.destinataire === moi && (etat.timing?.choix.x || croisement(cau.p, cau.v, 0.55));
  if (chute) {
    const arriere = new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw));   // de moi vers la caméra
    const derriere = (chute.p.x - moi.pos.x) * arriere.x + (chute.p.z - moi.pos.z) * arriere.z;   // > 0 : derrière moi
    recul = THREE.MathUtils.clamp(derriere + 0.2, 0, 7);
  }
  cam.recul += (recul - cam.recul) * Math.min(1, dtReel * 3);
  const dist = cam.dist * vue.dist / 5 * (innerWidth < innerHeight ? 1.2 : 1) + cam.recul * 0.7;
  camera.position.set(pivot.x + Math.cos(yaw) * dist, cam.haut + vue.haut + (dist - 5) * 0.25 + cam.recul * 0.8, pivot.z + Math.sin(yaw) * dist);
  const regard = pivot.clone(); regard.y = 1.0 + Math.max(0, cau.p.y - 2.5) * 0.25;
  if (chute && cam.recul > 0.05) regard.lerp(new THREE.Vector3(chute.p.x, 0.6, chute.p.z), Math.min(0.5, cam.recul / 5));
  // un mur de la map entre moi et la caméra : on la rapproche
  {
    const de = moi.pos.clone().addScaledVector(UP, 1.3), a = ctx.versHammer(versMonde(de)), b = ctx.versHammer(versMonde(camera.position));
    const t = ctx.trace(a, b, [3, 3, 3]);
    if (!t.start && t.frac < 1) camera.position.lerpVectors(de, camera.position, Math.max(0.1, t.frac - 0.05));
  }
  regarder(regard);
}

// thanh căn thời điểm (kiểu golf) : le curseur avance vers la zone verte ; quand il y est, c'est le moment de frapper
const barre = $('barre'), zone = $('bzone'), curseur = $('bcur'), btxt = $('btxt');
const SPAN = 1.1;   // secondes représentées par une demi-barre
const _sc = new THREE.Vector3();
// position : « perso » = suit mon personnage (hauteur + décalage choisi en le faisant glisser),
// « ecran » = fixe sur l'écran, là où on l'a posée
const BARRE0 = { mode: 'ecran', x: 0.5, y: 0.72 };
let posBarre = { ...BARRE0 };
try { const b = JSON.parse(localStorage.getItem('dacau-barre') || '{}'); if (b.mode === 'ecran') posBarre = { ...BARRE0, x: b.x ?? BARRE0.x, y: b.y ?? BARRE0.y }; } catch {}
const sauverBarre = () => localStorage.setItem('dacau-barre', JSON.stringify(posBarre));
function placerBarre() {   // un seul mode : fixe sur l'écran, là où on l'a posée (glisser pour la déplacer)
  const x = posBarre.x * innerWidth, y = posBarre.y * innerHeight;
  const demiL = barre.offsetWidth / 2;
  barre.style.left = THREE.MathUtils.clamp(x, demiL + 4, innerWidth - demiL - 4) + 'px';
  barre.style.top = THREE.MathUtils.clamp(y, 40, innerHeight - 20) + 'px';
}
{   // faire glisser la barre avec la souris ou le doigt
  let g = null;
  barre.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); barre.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY }; barre.classList.add('glisse'); });
  barre.addEventListener('pointermove', e => {
    if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; g.x = e.clientX; g.y = e.clientY;
    posBarre.x = THREE.MathUtils.clamp(posBarre.x + dx / innerWidth, 0, 1); posBarre.y = THREE.MathUtils.clamp(posBarre.y + dy / innerHeight, 0, 1);
    if (moi) placerBarre();
  });
  const fin = () => { if (g) { g = null; barre.classList.remove('glisse'); sauverBarre(); } };
  barre.addEventListener('pointerup', fin); barre.addEventListener('pointercancel', fin);
}
$('resetBarre').onclick = () => { posBarre = { ...BARRE0 }; sauverBarre(); };
function barreTiming(x) {
  const actif = moi && etat.phase === 'jeu' && cau.libre && etat.destinataire === moi && !moi.geste && etat.horloge - etat.tDernierCoup > 0.15;
  if (moi) placerBarre();
  if (!actif || !x) { etat.barre = null; etat.timing = null; barre.style.opacity = etat.enJeu ? 0.3 : 0; barre.classList.remove('ok'); btxt.textContent = ''; return; }
  const choix = choisirGeste(moi, etat.niveau.aide, etat.timing?.choix);
  if (!choix) { etat.timing = null; barre.style.opacity = 0; return; }
  const c = moi.contacts[choix.g + choix.s][1], R = etat.niveau.R * 0.9, tc = GESTES[choix.g].tc;
  x = choix.x;
  // instants où le cầu entre puis sort de la bande de frappe (en descendant)
  _pp.copy(cau.p); _pv.copy(cau.v); let tA = null, tB = null; const dt = 1 / 120;
  for (let t = 0; t < 4; t += dt) { pas(_pp, _pv, dt); if (_pv.y < 0) { if (tA === null && _pp.y <= c + R) tA = t; if (_pp.y <= c - R) { tB = t; break; } } }
  if (tA === null) { etat.timing = null; barre.style.opacity = 0; barre.classList.remove('ok'); return; }
  if (tB === null) tB = tA + 0.1;
  // la frappe a lieu entre tc + FENETRE[0] et tc + FENETRE[1] après l'appui (temps du jeu)
  const t1 = tA - tc - FENETRE[1], t2 = tB - tc - FENETRE[0];
  const mid = (t1 + t2) / 2, demi = Math.max(0.02, (t2 - t1) / 2);
  barre.style.opacity = 1;
  const w = Math.min(0.45, demi / SPAN / etat.vitesse * 0.5) * 100;   // en temps réel
  zone.style.left = (50 - w) + '%'; zone.style.width = (2 * w) + '%';
  const pos = THREE.MathUtils.clamp(50 - mid / etat.vitesse / SPAN * 50, 0, 100);
  curseur.style.left = pos + '%';
  const dedans = mid - demi <= 0 && mid + demi >= 0;
  // trop loin du cầu : même au bon moment, l'aide au placement ne suffira pas
  const loin = choix.ecart > etat.niveau.aide + R * 0.8;
  etat.timing = { choix, mid, demi, loin };
  barre.classList.toggle('ok', dedans && !loin);
  etat.barre = { w, pos, ok: dedans && !loin, txt: loin ? 'Chạy lại vòng vàng!' : dedans ? GESTES[choix.g].nom + ' — ĐÁ!' : (mid + demi < 0 ? 'Muộn rồi' : GESTES[choix.g].nom) };
  btxt.textContent = loin ? 'Chạy lại vòng vàng!' : dedans ? GESTES[choix.g].nom + ' — ĐÁ!' : (mid + demi < 0 ? 'Muộn rồi' : GESTES[choix.g].nom);
}

function tombe() {
  cau.p.y = 0.02; cau.v.set(0, 0, 0); cau.libre = false; cau.auSol = true;
  son('sol');
  const ch = etat.chaine;
  // fautif : le destinataire, sauf si le cầu est tombé loin de lui (passe ratée)
  let fautif = etat.destinataire || etat.dernier || moi;
  if (etat.dernier && etat.destinataire && etat.destinataire !== etat.dernier) {
    const ref = etat.vise || etat.destinataire.pos;
    const d = Math.hypot(cau.p.x - ref.x, cau.p.z - ref.z);
    if (d > 2.6 && !estHumain(etat.destinataire)) fautif = etat.dernier;
    if (d > 3.4) fautif = etat.dernier;
  }
  if (ch > record && !reseau) { record = ch; localStorage.setItem(cleRecord(), record); son('record'); }
  const nouveau = ch >= record && ch > 0;
  const qui = fautif === moi ? 'Bạn để rơi cầu' : (fautif === etat.dernier && fautif !== etat.destinataire ? `${fautif.nom} chuyền hỏng` : `${fautif.nom} để rơi cầu`);
  message(nouveau ? `Kỷ lục mới: ${ch}!` : `Chuỗi ${ch} lần`, qui, 2.6);
  partagerChaine(ch, nouveau && !reseau);
  etat.phase = 'tombe'; etat.tSol = 2.4; etat.prochain = fautif;
  afficherChaine();
  if (reseau) envoyerEvt({ type: 'tombe', fautif: fautif.id, chaine: ch });
}

// v19 : chuỗi đẹp (≥ 8 lần) hoặc kỷ lục mới → gợi ý chia sẻ (ảnh + video vài giây cuối)
function partagerChaine(ch, nouveau) {
  if (!ctx.evenement || ch < (nouveau ? 3 : 8)) return;
  const ten = window.hoSo?.lire()?.ten || 'Mình';
  const autres = joueurs.filter(j => j !== moi).map(j => j.nom);
  ctx.evenement({ type: 'dacau', titre: nouveau ? `Kỷ lục đá cầu mới: ${ch} lần! 🏆` : `Chuỗi đá cầu ${ch} lần! 🔥`,
    sous: autres.length ? `${ten} cùng ${autres.slice(0, 4).join(', ')}${autres.length > 4 ? '…' : ''}` : ten });
}

// IA : aller sous le cầu, frapper au bon moment (avec une petite erreur), puis jongler ou passer
function iaJoueur(j, dt) {
  const vers2 = (x, z, vmax) => { const d = new THREE.Vector3(x - j.pos.x, 0, z - j.pos.z), l = d.length(); const v = l < 0.04 ? 0 : Math.min(vmax, l * 4); j.vel.lerp(d.normalize().multiplyScalar(v), Math.min(1, dt * 8)); };
  if (etat.phase === 'jeu' && cau.libre && etat.destinataire === j && !j.geste && etat.horloge - etat.tDernierCoup > 0.05) {
    if (!j.plan) {
      const tang = j.touches === 0 && joueurs.length > 1 ? Math.random() < 0.35 : j.touches === 0 && joueurs.length === 1;
      const tirage = Math.random();   // l'ordinateur varie ses gestes
      const g = tirage < 0.5 ? 'maTrong' : tirage < 0.65 ? 'mu' : tirage < 0.8 ? 'ngang' : tirage < 0.9 ? 'xa' : (j.touches === 0 ? 'dui' : 'maTrong');
      j.plan = { g, err: (Math.random() + Math.random() + Math.random() - 1.5) * etat.niveau.iaErr * 2, intention: tang ? 'tang' : 'passe', s: Math.random() < 0.5 ? 1 : -1 };
      if (j.plan.g === 'dui') j.plan.intention = 'tang';
    }
    const P = j.plan, c = j.contacts[P.g + P.s];
    const x = croisement(cau.p, cau.v, c[1]);
    if (x) {
      // se placer pour que le point de contact soit sous le cầu, face à son arrivée
      const vh = new THREE.Vector3(cau.v.x, 0, cau.v.z);
      const yaw = vh.lengthSq() > 0.04 ? Math.atan2(vh.z, -vh.x) : j.yaw;
      if (P.g === 'ngang') j.yaw = yaw;   // le coup de côté se fait sans se tourner vers le cầu
      const f = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw)), r = new THREE.Vector3().crossVectors(f, UP);
      const pied = x.p.clone().addScaledVector(f, -c[0]).addScaledVector(r, -c[2]);
      vers2(pied.x, pied.z, 3.6);
      if (x.t <= GESTES[P.g].tc + P.err) { j.vel.set(0, 0, 0); frapper(j, P.intention); }
    } else vers2(j.maison.x, j.maison.z, 1.5);
  } else {
    vers2(j.maison.x, j.maison.z, 1.6);
  }
}

function avancer(dt) {
  maj(dt);
  if (reseau) publierMoi(dt);
  if (etat.phase === 'posee' && reseau?.hote && (etat.tSol -= dt) <= 0) tombe();   // l'hôte attend un peu : une frappe peut encore arriver
  if (etat.phase === 'tombe' && (!reseau || reseau.hote) && (etat.tSol -= dt) <= 0) { placerCercle(); servir(etat.prochain && joueurs.includes(etat.prochain) ? etat.prochain : moi); }
}
// ---------------- kính VR (les modes casque sont ceux de la visite : vr.cb = kính điện thoại, vr.on = VR) ----------------
const lacet = q => { const v = new THREE.Vector3(0, 0, -1).applyQuaternion(q); return Math.atan2(-v.x, -v.z); };
const oeilVR = () => moi.pos.clone().addScaledVector(UP, moi.taille * 0.93);
function lacetVersCentre() { const o = oeilVR(); return joueurs.length > 1 ? Math.atan2(o.x, o.z) : SAN.a0 - Math.PI / 2; }   // regarder le centre du cercle
let yawCB = 0, autoAvant = false, enVR = false;
function debutVR() {   // appelé par la visite à l'entrée dans un casque (ou au début d'une partie déjà dans le casque)
  if (enVR || !moi) return;
  enVR = true; autoAvant = REG.auto; REG.auto = true; majReg();
  yawCB = lacetVersCentre() - (ctx.cb.got ? lacet(ctx.cb.q) : 0);
}
function finVR() {
  if (!enVR) return;
  enVR = false; REG.auto = autoAvant; majReg(); b3d.visible = false;
  moi?.perso.meshes.forEach(m => { m.visible = true; });
}
function cameraVR(dt) {
  // cacher seulement ma tête : en baissant les yeux on voit ses jambes frapper
  moi.objet.visible = true; moi.perso.meshes.forEach(m => { m.visible = m.name !== 'tete'; });
  const o = oeilVR();
  if (!vr.cb) {   // WebXR : le casque place la caméra dans le rig, agrandi ×39,37 comme dans la visite
    rig.position.copy(versMonde(o)); rig.rotation.set(0, lacetVersCentre(), 0); rig.scale.setScalar(UNITE); return;
  }
  poserRig();
  camera.position.copy(o);
  camera.quaternion.setFromAxisAngle(UP, yawCB).multiply(ctx.cb.q);
  // l'œil un peu devant le visage
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); f.y = 0;
  if (f.lengthSq() > 1e-4) camera.position.addScaledVector(f.normalize(), 0.1);
}
// thanh thời điểm + chuỗi + messages, dessinés sur un panneau flottant devant les yeux (le HTML est invisible en VR)
const b3dCan = document.createElement('canvas'); b3dCan.width = 1024; b3dCan.height = 300;
const b3dTex = new THREE.CanvasTexture(b3dCan); b3dTex.colorSpace = THREE.SRGBColorSpace;
const b3d = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.322), new THREE.MeshBasicMaterial({ map: b3dTex, transparent: true, depthTest: false, fog: false, toneMapped: false }));
b3d.renderOrder = 30; b3d.visible = false; san.add(b3d);
function barre3D() {
  const g = b3dCan.getContext('2d'), W = 1024;
  g.clearRect(0, 0, W, 300); g.textAlign = 'center';
  g.font = 'bold 40px system-ui'; g.fillStyle = '#ffd277'; g.fillText('Chuỗi ' + etat.chaine + '   ·   Kỷ lục ' + record, W / 2, 46);
  const m = $('msg').style.opacity === '1' ? $('msg').firstChild?.textContent : ($('pop').style.opacity === '1' ? $('pop').textContent : '');
  if (m) { g.font = 'bold 44px system-ui'; g.fillStyle = '#fff'; g.fillText(m, W / 2, 104); }
  const B = etat.barre;
  if (B) {
    const x0 = 112, L = 800, y = 190, H = 54;
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.roundRect(x0, y, L, H, 27); g.fill();
    g.lineWidth = 5; g.strokeStyle = B.ok ? '#3fcf7a' : 'rgba(255,255,255,0.7)'; g.stroke();
    g.fillStyle = '#3fcf7a'; g.beginPath(); g.roundRect(x0 + L * (50 - B.w) / 100, y + 6, L * 2 * B.w / 100, H - 12, 18); g.fill();
    g.fillStyle = '#fff'; g.fillRect(x0 + L / 2 - 2, y - 10, 4, H + 20);
    g.fillStyle = '#ffd277'; g.fillRect(x0 + L * B.pos / 100 - 9, y - 14, 18, H + 28);
    g.font = 'bold 40px system-ui'; g.fillStyle = B.ok ? '#7dffb0' : '#fff'; g.fillText(B.txt, W / 2, y - 22);
  }
  b3dTex.needsUpdate = true;
  // devant les yeux, un peu en bas (repère du sân)
  const cq = new THREE.Quaternion();
  const cp = versSan(camera.getWorldPosition(new THREE.Vector3())); camera.getWorldQuaternion(cq);
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cq), hb = new THREE.Vector3(0, 1, 0).applyQuaternion(cq);
  b3d.position.copy(cp).addScaledVector(f, 1.15).addScaledVector(hb, -0.3);
  b3d.quaternion.copy(cq); b3d.visible = true;
}

// ---------------- sân : place, rayon, place libre autour ----------------
// rig de la caméra = repère du sân (hors WebXR)
function poserRig() { rig.position.copy(san.position); rig.rotation.set(0, 0, 0); rig.scale.setScalar(UNITE); rig.updateMatrixWorld(true); }
function regarder(p) { camera.updateMatrixWorld(true); camera.lookAt(versMonde(p)); }
// place libre autour du centre : traçage horizontal à hauteur de genou (unités Hammer), 24 directions
function mesurerPlace() {
  const o = ctx.versHammer(san.position);
  let mini = 9;
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, d = 9 * UNITE;
    // repère du sân : x = Hammer x, z = −Hammer y
    const s = [o[0], o[1], o[2] + 30], e = [o[0] + Math.cos(a) * d, o[1] - Math.sin(a) * d, o[2] + 30];
    const t = ctx.trace(s, e, [4, 4, 12]);
    mini = Math.min(mini, t.start ? 0 : t.frac * 9);
  }
  SAN.libre = Math.round(mini * 10) / 10;
}
function majSan() {
  const R = SAN.R;
  solOmbre.scale.setScalar(R + 3.5); cercle.scale.setScalar(R + 0.75);
  $('rayon').value = R; $('rayonV').textContent = R.toFixed(1).replace('.', ',') + ' m';
  const n = $('placeNote');
  if (SAN.libre < R + 1) n.innerHTML = `⚠️ Chỗ này hẹp: khoảng <b>${SAN.libre.toFixed(1).replace('.', ',')} m</b> từ tâm sân đến tường / vật cản gần nhất. Nên chọn bán kính nhỏ hơn hoặc ra chỗ rộng hơn (ví dụ giữa sân trường).`;
  else n.innerHTML = `Chỗ này rộng khoảng <b>${SAN.libre >= 9 ? 'hơn 9' : SAN.libre.toFixed(1).replace('.', ',')} m</b> quanh tâm sân.`;
  if (joueurs.length && etat.phase !== 'jeu') placerCercle();
}
$('rayon').oninput = e => {
  if (reseau && !reseau.hote) { e.target.value = SAN.R; pop('Chỉ chủ sân đổi được bán kính'); return; }
  SAN.R = +e.target.value; localStorage.setItem('dacau-rayon', SAN.R); majSan(); annoncerVue();
  if (reseau) envoyerReglage();
};

// ---------------- en ligne : entrer, envoyer, recevoir ----------------
// o = { centre (three, Hammer), a0, R, nb, niveau, ordre: [{ id, nom, cfg }], moiId, hote, envoyer, publier, quitter }
function entrerEnLigne(o, bibli) {
  lib = bibli; actif = true; config = 'enLigne';
  reseau = { hote: o.hote, envoyer: o.envoyer, publier: o.publier, quitter: o.quitter };
  san.position.copy(o.centre); san.visible = true; san.updateMatrixWorld(true);
  SAN.a0 = o.a0; SAN.R = o.R || SAN.R; mesurerPlace(); majSan();
  document.body.classList.add('dc', 'dcLigne');
  cam.dyaw = 0; cam.recul = 0;
  joueurs.forEach(j => { san.remove(j.objet, j.etiquette); j.perso.libere(); });
  joueurs = []; moi = null;
  for (const p of o.ordre) {
    const m = p.id === o.moiId;
    const j = creerJoueur(m ? 'Bạn' : p.nom, m ? lireConfig() : { ...DEFAUT, ...(p.cfg || {}) }, m);
    j.id = p.id; j.reel = true; j.distant = !m; j.net = null;
    joueurs.push(j); if (m) moi = j;
  }
  PNJ.slice(0, o.nb || 0).forEach((p, i) => { const j = creerJoueur(p.nom, structuredClone(p.cfg), false); j.id = 'pnj' + i; j.distant = !o.hote; j.reel = false; joueurs.push(j); });
  etat.niveau = NIVEAUX[o.niveau] || NIVEAUX.normal; etat.vitesse = etat.niveau.vitesse;
  etat.cible = joueurs.find(j => !j.humain) || null; etat.seq = 0;
  record = 0; placerCercle(); majFantome();
  $('ecran').style.display = 'none';
  etat.enJeu = true; etat.pause = false;
  annoncerVue();
  if (o.hote) servir(moi); else { etat.phase = 'attente'; message('Chờ chủ sân phát cầu…', '', 2); }
  try { audio().resume(); } catch {}
  if (vr.on) debutVR();
}
function envoyerEvt(e) {
  if (!reseau) return;
  etat.seq++;
  reseau.envoyer({ ...e, seq: etat.seq, de: moi.id, p: cau.p.toArray().map(x => +x.toFixed(4)), v: cau.v.toArray().map(x => +x.toFixed(4)), chaine: e.chaine ?? etat.chaine });
}
function recevoirEvt(e, latence = 0) {
  if (!reseau || !e || e.de === moi?.id) return;
  if (e.seq <= etat.seq && e.type !== 'servir' && e.type !== 'tombe') return;   // ancienne nouvelle
  etat.seq = Math.max(etat.seq, e.seq);
  if (e.type === 'servir') { placerCercle(); const j = parId(e.serveur) || moi; etat.phase = 'service'; servirLocal(j); return; }
  if (e.type === 'tombe') {
    cau.p.fromArray(e.p); cau.v.set(0, 0, 0); cau.libre = false; cau.auSol = true;
    etat.chaine = e.chaine; const f = parId(e.fautif); etat.prochain = f; cau.etire = 1;
    son('sol');
    message(`Chuỗi ${e.chaine} lần`, f === moi ? 'Bạn để rơi cầu' : `${f?.nom || '?'} để rơi cầu`, 2.6);
    partagerChaine(e.chaine, false);
    etat.phase = 'tombe'; etat.tSol = 2.4; afficherChaine(); return;
  }
  // frappe ou lancer d'un autre : nouvelle trajectoire du cầu
  const qui = parId(e.qui), dest = parId(e.dest);
  cau.p.fromArray(e.p); cau.v.fromArray(e.v); cau.libre = true; cau.auSol = false;
  const lat = Math.min(1, Math.max(0, latence));
  latMoy = latMoy ? latMoy * 0.8 + lat * 0.2 : lat;
  // le cầu part du pied de l'autre, à vitesse normale, dès que la nouvelle arrive (pas de saut)
  etirer(qui, dest || qui);
  if (qui?.distant && e.g && GESTES[e.g]) {   // montrer son pied au moment du contact
    qui.gesteN = e.n ?? qui.gesteN; qui.geste = { g: e.g, s: e.s || 1, t: GESTES[e.g].tc, glisse: new THREE.Vector3(), frappe: true, force: 'distant' };
  }
  etat.phase = 'jeu'; etat.dernier = e.type === 'frappe' ? qui : null; etat.destinataire = dest || qui;
  etat.chaine = e.chaine; etat.tDernierCoup = etat.horloge;
  joueurs.forEach(x => { x.plan = null; });
  if (e.type === 'frappe') son('tap');
  afficherChaine();
}
function servirLocal(j) {   // service décidé par l'hôte
  etat.serveur = j; etat.tServe = 1.3; etat.chaine = 0; etat.dernier = null; etat.destinataire = j;
  cau.libre = false; cau.auSol = false; afficherChaine();
  joueurs.forEach(x => { x.touches = 0; x.plan = null; });
  if (j === moi) message('Đến lượt bạn phát cầu', mobile ? 'Bấm Tâng để tung cầu lên, rồi đá' : 'Bấm F hoặc Space để tung cầu lên, rồi đá', 4);
  else message(`${j.nom} phát cầu`, '', 1.5);
}
function posee() {   // en ligne : le cầu touche le sol chez moi ; l'hôte décide (après un court délai)
  cau.p.y = 0.02; cau.v.set(0, 0, 0); cau.libre = false; cau.auSol = true;
  cau.etire = 1;
  if (juge(etat.destinataire)) { tombe(); return; }
  etat.phase = 'posee'; etat.tSol = 2.5;   // nouvelle de l'autre perdue (déconnecté ?) : l'hôte finit par trancher
}
// état des joueurs : le mien (et les PNJ si je suis l'hôte), ~12 fois par seconde
let tPub = 0, kPub = 0;
function publierMoi(dt) {
  if ((tPub += dt) < 0.08) return; tPub = 0;
  const e = j => ({ x: +j.pos.x.toFixed(3), z: +j.pos.z.toFixed(3), y: +j.yaw.toFixed(3), vx: +j.vel.x.toFixed(2), vz: +j.vel.z.toFixed(2), n: j.gesteN, g: j.geste ? j.geste.g : (j.dernierG?.g || null), s: j.geste ? j.geste.s : (j.dernierG?.s || 1) });
  const d = { moi: e(moi) }; d.moi.k = ++kPub;
  if (reseau.hote) d.pnj = Object.fromEntries(joueurs.filter(j => j.id?.startsWith('pnj')).map(j => [j.id, e(j)]));
  reseau.publier(d);
}
function recevoirEtats(tous, maintenant = 0) {   // { uid: { moi: {...}, pnj: {...}, t } }
  if (!reseau || !tous) return;
  for (const [uid, d] of Object.entries(tous)) {
    if (uid === moi?.id || !d) continue;
    const age = d.t && maintenant ? THREE.MathUtils.clamp((maintenant - d.t) / 1000, 0, 0.5) : 0;
    const prendre = (j, x) => { if (j.net && j.net.k === x.k && x.k !== undefined) return; j.net = x; j.netAge = age; };
    const j = parId(uid); if (j && d.moi) prendre(j, d.moi);
    if (d.pnj) for (const [id, x] of Object.entries(d.pnj)) { const p = parId(id); if (p && p.distant) prendre(p, x); }
  }
}
function majDistant(j, dt) {
  const n = j.net; if (!n) { j.vel.set(0, 0, 0); return; }
  // position : on suit la position reçue (avec sa vitesse), sans à-coups
  n.age = (n.age ?? j.netAge ?? 0) + dt / etat.vitesse;   // âge en secondes réelles
  const av = Math.min(0.35, n.age) * etat.vitesse;   // prévoir au plus 0,35 s (les vitesses sont en temps de jeu)
  const cible = new THREE.Vector3(n.x + n.vx * av, 0, n.z + n.vz * av);
  const ecart = cible.clone().sub(j.pos); ecart.y = 0;
  if (ecart.length() > 2) { j.pos.copy(cible); j.vel.set(0, 0, 0); }
  else j.vel.set(n.vx, 0, n.vz).addScaledVector(ecart, 4);
  let d = n.y - j.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); j.yaw += d * Math.min(1, dt * 10);
  if (n.n !== j.gesteN && n.g) {   // il vient de lancer un geste : on le joue (sans frappe : c'est lui qui décide)
    j.gesteN = n.n; j.geste = { g: n.g, s: n.s, t: 0, glisse: new THREE.Vector3(), frappe: true, force: 'distant' };
  }
}
function joueurParti(id) {
  const j = parId(id); if (!j || j === moi) return;
  message(`${j.nom} đã rời sân`, '', 3);
  san.remove(j.objet, j.etiquette); j.perso.libere();
  joueurs = joueurs.filter(x => x !== j);
  if (etat.destinataire === j || etat.serveur === j) { if (reseau?.hote) { placerCercle(); servir(moi); } }
  if (etat.cible === j) etat.cible = joueurs.find(x => !x.humain) || null;
  annoncerVue();
}

// ---------------- entrer / sortir ----------------
let actif = false, config = null;
function nouvellePartie() {
  joueurs.forEach(j => { san.remove(j.objet, j.etiquette); j.perso.libere(); });
  moi = creerJoueur('Bạn', lireConfig(), true);
  joueurs = [moi, ...PNJ.slice(0, choix.nb).map(p => creerJoueur(p.nom, structuredClone(p.cfg), false))];
  etat.niveau = NIVEAUX[choix.niveau]; etat.vitesse = etat.niveau.vitesse;
  etat.cible = joueurs.find(j => !j.humain) || null;
  record = +(localStorage.getItem(cleRecord()) || 0);
  placerCercle(); servir(moi); majFantome(); annoncerVue();
}
function preparer() {   // menu ouvert : joueurs en place autour du centre, visibles derrière le menu
  if (reseau) return;   // partie en ligne : on garde les joueurs (c'était le bug : ouvrir le menu ramenait une partie seule avec les bot)
  const cfg = JSON.stringify(choix);
  if (cfg !== config || !joueurs.length) { config = cfg; nouvellePartie(); }
}
document.querySelectorAll('.choix').forEach(div => { if (!div.closest('#ctMenu')) div.addEventListener('click', () => {
  if (!actif) return;
  if (reseau) { envoyerReglage(); return; }   // en ligne : le chủ sân change le nombre de bot / le niveau pour tout le monde
  if (!etat.enJeu) preparer();
}); });
function envoyerReglage() {
  if (!reseau) return;
  if (!reseau.hote) { pop('Chỉ chủ sân đổi được số bot, mức chơi, bán kính'); return; }
  crochets.reglage?.({ nb: choix.nb, niveau: choix.niveau, R: SAN.R });
}
// en ligne : réglages du chủ sân, reçus par tout le monde (lui compris)
function appliquerReglage(r) {
  if (!reseau || !r) return;
  if (r.R && Math.abs(r.R - SAN.R) > 1e-3) { SAN.R = r.R; majSan(); }
  if (r.niveau && NIVEAUX[r.niveau]) { etat.niveau = NIVEAUX[r.niveau]; etat.vitesse = etat.niveau.vitesse; }
  const nb = Math.max(0, Math.min(3, r.nb | 0)), bots = joueurs.filter(j => j.id?.startsWith('pnj'));
  if (bots.length !== nb) {
    bots.forEach(j => { san.remove(j.objet, j.etiquette); j.perso.libere(); });
    joueurs = joueurs.filter(j => !bots.includes(j));
    PNJ.slice(0, nb).forEach((p, i) => { const j = creerJoueur(p.nom, structuredClone(p.cfg), false); j.id = 'pnj' + i; j.distant = !reseau.hote; j.reel = false; joueurs.push(j); });
    etat.cible = joueurs.find(x => !x.humain) || null;
    placerCercle(); majFantome();
    if (reseau.hote) servir(moi); else { etat.phase = 'attente'; }
    pop(nb ? `${nb} bot cùng chơi` : 'Không có bot');
    annoncerVue();
  }
}
function ouvrirMenu(texteGo = 'Chơi') {
  etat.enJeu = false; touches.clear(); majReg(); majCB();
  $('ecran').style.display = 'flex'; $('dcGo').textContent = texteGo;
  if (vr.cb) document.body.classList.add('cbmenu');
}
// commence une partie : centre = pieds (repère three, unités Hammer), yaw = direction du regard (radians, repère three)
function entrer(centre, yawRegard, bibli) {
  lib = bibli; actif = true; config = null;
  san.position.copy(centre); san.visible = true; san.updateMatrixWorld(true);
  // je me place derrière le centre, face à ce que je regardais
  SAN.a0 = Math.atan2(Math.sin(yawRegard), -Math.cos(yawRegard));
  mesurerPlace(); majSan();
  document.body.classList.add('dc');
  cam.dyaw = 0; cam.recul = 0;
  preparer(); ouvrirMenu();
  if (vr.on) debutVR();
}
function sortir() {   // retour à la visite, là où se trouve mon personnage
  const p = moi ? versMonde(moi.pos) : san.position.clone();
  const yawFin = moi ? moi.yaw : 0;
  crochets.vueSan?.(null);
  if (reseau) {
    const r = reseau; reseau = null; r.quitter?.(); config = null; document.body.classList.remove('dcLigne');
    // partie en ligne finie : on enlève tous ses joueurs (la prochaine partie repart de zéro)
    joueurs.forEach(j => { san.remove(j.objet, j.etiquette); j.perso.libere(); });
    joueurs = []; moi = null; etat.cible = null; etat.serveur = null; etat.destinataire = null; etat.dernier = null; etat.seq = 0;
    cau.libre = false; cau.auSol = true;
  }
  finVR();
  actif = false; etat.enJeu = false; san.visible = false;
  $('ecran').style.display = 'none'; document.body.classList.remove('dc', 'cbmenu');
  ctx.retour(p, yawFin);
}
$('dcGo').onclick = () => {
  $('ecran').style.display = 'none'; document.body.classList.remove('cbmenu');
  preparer(); etat.enJeu = true;   // en ligne, preparer ne fait rien : on reprend la même partie
  if (vr.on) debutVR();
  try { audio().resume(); } catch {}
};
$('dcQuitter').onclick = sortir; $('bQuitter').onclick = sortir;
$('bAide').onclick = () => ouvrirMenu('Chơi tiếp');
// kính VR : les mêmes modes et les mêmes réglages que la visite (khoảng cách hai hình, cỡ hình, góc nhìn)
function majCB() {
  $('cbSep').value = CBS.sep; $('cbTaille').value = CBS.size; $('cbFov').value = CBS.fov; $('cbFovV').textContent = CBS.fov + '°';
  $('cbSepV').textContent = CBS.sep + '%'; $('cbTailleV').textContent = CBS.size + '%';
}
{
  const bc = $('bCasque'), bx = $('bXR');
  if (mobile || /Android|iPhone|iPad/.test(navigator.userAgent)) bc.style.display = '';
  if (mobile || /Android|iPhone|iPad/.test(navigator.userAgent)) $('fsVR').style.display = '';
  bc.onclick = () => { $('dcGo').click(); ctx.startCardboard(); };
  ctx.xrOk.then(ok => { if (!ok) return; bx.style.display = ''; $('fsVR').style.display = ''; bx.onclick = () => { $('dcGo').click(); ctx.startVR().catch(e => { bx.textContent = 'VR không dùng được'; console.warn(e); }); }; });
  $('cbSep').oninput = e => { ctx.setCB('sep', +e.target.value, 30, 70); majCB(); };
  $('cbFov').oninput = e => { ctx.setCB('fov', +e.target.value, 40, 100); majCB(); };
  $('cbTaille').oninput = e => { ctx.setCB('size', +e.target.value, 50, 100); majCB(); };
  majCB();
}
// ombres des joueurs : le soleil de la visite, cadré sur le sân
function soleil() {
  const s = ctx.sun, c = san.position, R = (SAN.R + 4) * UNITE;
  s.castShadow = true;
  s.target.position.copy(c); s.position.copy(c).add(ctx.sunVec().multiplyScalar(4000));
  Object.assign(s.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 10, far: 8000 }); s.shadow.camera.updateProjectionMatrix();
}
// une image : appelée par la boucle de la visite
function image(dtReel) {
  if (window.__dacau?.manuel) dtReel = 0;
  if (moi && crochets.diffuser && (tDiff += dtReel) >= 0.2) { tDiff = 0; crochets.diffuser(etatPublic()); }
  if (joueurs.length && etat.enJeu && !etat.pause && dtReel > 0) avancer(dtReel);
  else if (moi && dtReel > 0) { majAnims(); cameraJeu(dtReel); }
  if (vr.on && moi) barre3D(); else b3d.visible = false;
}
// joueurs dans leur pose pendant le menu / la pause (sans faire avancer le jeu)
function majAnims() {
  for (const j of joueurs) { j.objet.position.copy(j.pos); j.objet.rotation.y = j.yaw; j.objet.updateMatrixWorld(true); j.etiquette.position.copy(j.pos).addScaledVector(UP, j.taille + 0.28); j.etiquette.visible = !j.humain; }
  cau.objet.position.copy(cau.p);
}
// ---------------- les autres groupes voient ce sân (v12) ----------------
// vue : qui joue (envoyée quand la composition change) ; état public : positions, gestes et cầu, 5 fois par seconde
const crochets = {}; let tDiff = 0;
const idPub = (j, i) => j.id || (j === moi ? 'moi' : 'b' + i);
function vuePublique() {
  return { centre: san.position.clone(), R: SAN.R, vit: etat.vitesse || 1,
    ordre: joueurs.map((j, i) => ({ id: idPub(j, i), nom: j === moi ? null : j.nom, cfg: j === moi ? null : (j.cfg || {}) })) };
}
function annoncerVue() { if (actif && moi) crochets.vueSan?.(vuePublique()); }
function etatPublic() {
  const r = v => Math.round(v * 100) / 100, J = {};
  joueurs.forEach((j, i) => {
    if (reseau && !(j === moi || (reseau.hote && !j.distant))) return;   // chacun envoie ceux qu'il fait bouger
    J[idPub(j, i)] = [r(j.pos.x), r(j.pos.z), r(j.yaw), r(j.vel.x), r(j.vel.z), j.gesteN, j.geste ? j.geste.g : '', j.geste ? j.geste.s : 1];
  });
  return { j: J, c: [...cau.p.toArray().map(r), ...cau.v.toArray().map(r), cau.auSol ? 2 : cau.libre ? 0 : 1], q: etat.seq | 0 };
}
// un sân d'autres joueurs, vu en passant : v = { centre (three), R, vit, ordre: [{ id, nom, cfg }] }
function creerVue(v) {
  const g = new THREE.Group(); g.scale.setScalar(UNITE); g.position.copy(v.centre); scene.add(g); g.updateMatrixWorld(true);
  if (v.lib) lib = v.lib;   // bibliothèque des personnages (pas encore reçue si je n'ai jamais joué)
  const js = new Map(), avant = cadre; cadre = g;
  try {
    for (const p of v.ordre || []) {
      const j = creerJoueur(p.nom || '?', { ...DEFAUT, ...(p.cfg || {}) }, false, g);
      j.etiquette.scale.set(1.2, 0.3, 1); j.etiquette.material.depthTest = true;
      js.set(p.id, j);
    }
  } finally { cadre = avant; }
  const balle = cau.objet.clone(); g.add(balle);
  const ombre = ombreCau.clone(); g.add(ombre);
  const rond = cercle.clone(); rond.scale.setScalar((v.R || 2.8) + 0.75); g.add(rond);
  const b = { p: new THREE.Vector3(0, 1, 0), v: new THREE.Vector3(), mode: 1, q: -1, corr: new THREE.Vector3() };
  const vit = v.vit || 1;
  return {
    recevoir(live) {   // { uid: { j: { id: [x, z, yaw, vx, vz, n, g, s] }, c: [p, v, mode], q, t } }
      let m = null;
      for (const d of Object.values(live || {})) {
        if (!d) continue;
        for (const [id, a] of Object.entries(d.j || {})) { const j = js.get(id); if (j && Array.isArray(a)) j.net = { x: a[0], z: a[1], y: a[2], vx: a[3], vz: a[4], n: a[5], g: a[6], s: a[7] || 1 }; }
        if (Array.isArray(d.c) && (!m || d.q > m.q || (d.q === m.q && (d.t || 0) > (m.t || 0)))) m = d;
      }
      if (!m) return;
      const c = m.c, p = new THREE.Vector3(c[0], c[1], c[2]);
      b.v.set(c[3], c[4], c[5]); b.mode = c[6];
      if (b.mode !== 0 || p.distanceTo(b.p) > 1.2) { b.p.copy(p); b.corr.set(0, 0, 0); }
      else b.corr.copy(p).sub(b.p);   // petit écart : rattrapé en douceur
    },
    image(dtReel) {
      const dt = dtReel * vit;
      for (const j of js.values()) {
        const n = j.net;
        if (n) {
          const cible = new THREE.Vector3(n.x, 0, n.z), e = cible.clone().sub(j.pos);
          if (e.length() > 2) { j.pos.copy(cible); j.vel.set(0, 0, 0); } else j.vel.set(n.vx, 0, n.vz).addScaledVector(e, 4);
          j.pos.addScaledVector(j.vel, dt);
          let d = n.y - j.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); j.yaw += d * Math.min(1, dt * 10);
          if (n.n !== j.gesteN) { j.gesteN = n.n; if (n.g && GESTES[n.g]) j.geste = { g: n.g, s: n.s, t: 0 }; }
        }
        j.sauve.forEach(([o, q]) => o.quaternion.copy(q));
        j.objet.position.copy(j.pos); j.objet.rotation.y = j.yaw;
        j.perso.maj(dt, j.geste ? 0 : Math.hypot(j.vel.x, j.vel.z) / j.taille);
        j.objet.updateMatrixWorld(true);
        if (j.geste) {
          j.geste.t += dt; cadre = g;
          try { poserGeste(j, j.geste.g, j.geste.s, poids(j.geste.t, GESTES[j.geste.g].tc)); } finally { cadre = san; }
          if (j.geste.t >= DUREE) j.geste = null;
        }
        j.etiquette.position.copy(j.pos).addScaledVector(UP, j.taille + 0.28);
      }
      if (b.mode === 0) {
        for (let i = 0; i < 4; i++) pas(b.p, b.v, dt / 4);
        const k = Math.min(1, dtReel * 6); b.p.addScaledVector(b.corr, k); b.corr.multiplyScalar(1 - k);
        if (b.p.y < 0.02) { b.p.y = 0.02; b.v.set(0, 0, 0); }
      }
      balle.position.copy(b.p);
      if (b.mode === 2) balle.quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), 1.2);
      else if (b.mode === 1) balle.quaternion.identity();
      else if (b.v.lengthSq() > 0.05) { _q.setFromUnitVectors(UP, b.v.clone().normalize().negate()); balle.quaternion.slerp(_q, Math.min(1, dt * 14)); }
      ombre.position.set(b.p.x, 0.006, b.p.z);
    },
    detruire() { for (const j of js.values()) j.perso.libere(); scene.remove(g); },
    get info() { return { n: js.size, cau: b.p.toArray().map(x => +x.toFixed(2)), mode: b.mode, groupe: g }; },
  };
}

const api = {
  brancher: h => Object.assign(crochets, h), creerVue,
  // mon sân, pour en faire une partie en ligne quand quelqu'un demande à entrer
  infoSan: () => ({ centre: san.position.clone(), a0: SAN.a0, R: SAN.R, nb: joueurs.filter(j => !j.reel && !j.humain).length,
    niveau: Object.keys(NIVEAUX).find(k => NIVEAUX[k] === etat.niveau) || 'normal', enLigne: !!reseau }),
  get actif() { return actif; }, get enJeu() { return etat.enJeu; }, entrer, sortir, image, soleil, ouvrirMenu, debutVR, finVR,
  recaler: () => { if (enVR && moi) yawCB = lacetVersCentre() - (ctx.cb.got ? lacet(ctx.cb.q) : 0); },
  entrerEnLigne, recevoirEvt, recevoirEtats, joueurParti, appliquerReglage,
  passe: () => { if (etat.enJeu) frapper(moi, 'passe'); }, tang: () => { if (etat.enJeu) frapper(moi, 'tang'); },
  majReglages: () => majReg(),
};
window.__dacau = { etat, joueurs: () => joueurs, cau, avancer, frapper, moi: () => moi, viser, vr, camera, cam, croisement, san, SAN, api, cameraJeu, debutVR };
return api;
}
