// Đá cầu : les joueurs se passent le cầu en cercle, il ne doit pas toucher le sol.
// Unités : mètres, y vers le haut. Personnages de la v7 (perso.js), regard vers +X dans leur repère.
import * as THREE from 'three';
import { chargerBiblio, construire, lireConfig, DEFAUT } from './perso.js';

const $ = id => document.getElementById(id);
function erreur(t) { const e = $('charge'); if (e) { e.style.color = '#ff9b8a'; e.textContent = 'Lỗi: ' + t + ' (hãy chụp màn hình gửi lại)'; } }
addEventListener('error', e => { if (!/WebGL$/.test(e.message || '')) erreur(e.message || 'không rõ'); });
addEventListener('unhandledrejection', e => erreur(e.reason?.message || String(e.reason)));
const mobile = matchMedia('(pointer: coarse)').matches;
if (mobile) document.body.classList.add('mobile');

// ---------------- réglages ----------------
const NIVEAUX = {
  facile:    { R: 0.40, aide: 0.65, vitesse: 0.75, iaErr: 0.012, iaE: 0.15, apex: 0.5, note: 'Chơi chậm, vùng đá rộng, nhân vật tự chạy vào dưới quả cầu.' },
  normal:    { R: 0.33, aide: 0.5,  vitesse: 0.88, iaErr: 0.018, iaE: 0.3, apex: 0.2, note: 'Hơi chậm một chút, phải đứng đúng chỗ và đá đúng lúc.' },
  difficile: { R: 0.28, aide: 0.35, vitesse: 0.95, iaErr: 0.022, iaE: 0.45, apex: 0.1,   note: 'Tốc độ thật, vùng đá hẹp, các bạn khác đôi khi cũng đá hỏng.' },
};
const choix = { nb: +(localStorage.getItem('dacau-nb') ?? 3), niveau: localStorage.getItem('dacau-niveau') || 'normal' };
document.querySelectorAll('.choix').forEach(div => {
  const k = div.dataset.k;
  const maj = () => { div.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v == choix[k])); $('niveauNote').textContent = NIVEAUX[choix.niveau].note; };
  div.querySelectorAll('button').forEach(b => b.onclick = () => { choix[k] = k === 'nb' ? +b.dataset.v : b.dataset.v; localStorage.setItem('dacau-' + k, choix[k]); maj(); });
  maj();
});

// ---------------- scène ----------------
// certains PC refusent un contexte WebGL avec anticrénelage (ou après un plantage du GPU) : on réessaie plus simplement
function creerRendu() {
  for (const o of [{ antialias: true }, { antialias: false }, { antialias: false, powerPreference: 'low-power', precision: 'mediump' }]) {
    try { return new THREE.WebGLRenderer(o); } catch (e) { console.warn('WebGL', o, e); }
  }
  const box = document.querySelector('#ecran .boite');
  box.innerHTML = `<h1>Không mở được đồ họa 3D</h1><p class="sous">Trình duyệt đang không cho dùng WebGL. Hãy thử:</p>
    <ol style="line-height:1.7"><li>Đóng các tab 3D khác (các bản tham quan trường), rồi tải lại trang này.</li>
    <li>Tắt hẳn trình duyệt rồi mở lại (sau khi card đồ họa bị lỗi, Chrome / Edge khóa 3D cho đến khi mở lại).</li>
    <li>Trong Chrome / Edge: Cài đặt → Hệ thống → bật « Sử dụng tăng tốc đồ họa khi có sẵn », rồi mở lại.</li>
    <li>Thử bằng trình duyệt khác (Chrome, Edge hoặc Firefox).</li></ol>
    <p class="note">Kiểm tra nhanh: mở trang <b>get.webgl.org</b>, nếu thấy khối lập phương quay là máy dùng được 3D.</p>`;
  throw new Error('WebGL');
}
const renderer = creerRendu();
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.05, 300);
// réglages de vue et d'aide, gardés dans le navigateur
const REG = { fov: null, suivi: 0.3, auto: false };
try { Object.assign(REG, JSON.parse(localStorage.getItem('dacau-reglages') || '{}')); } catch {}
const sauverReg = () => localStorage.setItem('dacau-reglages', JSON.stringify(REG));
const fovAuto = () => innerWidth / innerHeight < 0.8 ? 78 : innerWidth / innerHeight < 1.2 ? 66 : 55;
function cadrer() { camera.aspect = innerWidth / innerHeight; camera.fov = REG.fov || fovAuto(); camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); }
cadrer(); addEventListener('resize', cadrer);

function toile(w, h, dessin) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
scene.background = toile(4, 256, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#5d9be0'); d.addColorStop(0.55, '#a9cdee'); d.addColorStop(1, '#e8eef0'); g.fillStyle = d; g.fillRect(0, 0, w, h); });
scene.fog = new THREE.Fog(0xcfe0ec, 30, 90);
scene.add(new THREE.HemisphereLight(0xdcecff, 0x9a8466, 1.3));
const soleil = new THREE.DirectionalLight(0xfff1d8, 2.6);
soleil.position.set(9, 16, 7); soleil.castShadow = true;
soleil.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
Object.assign(soleil.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.02;
scene.add(soleil, soleil.target);

// cour en carreaux de terre cuite, cercle de jeu peint
{
  const sol = toile(512, 512, (g, w, h) => {
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = 0.9 + Math.random() * 0.14;
      g.fillStyle = `rgb(${178 * v | 0},${92 * v | 0},${66 * v | 0})`; g.fillRect(i * s, j * s, s, s);
      for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '60,30,20' : '230,180,150'},0.08)`; g.fillRect(i * s + Math.random() * s, j * s + Math.random() * s, 3, 3); }
    }
    g.strokeStyle = '#d9c7b5'; g.lineWidth = 4;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  });
  sol.wrapS = sol.wrapT = THREE.RepeatWrapping; sol.repeat.set(30, 30);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(72, 72), new THREE.MeshLambertMaterial({ map: sol }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; scene.add(m);
  const cercle = new THREE.Mesh(new THREE.RingGeometry(3.55, 3.63, 96), new THREE.MeshBasicMaterial({ color: 0xf2efe6, transparent: true, opacity: 0.75 }));
  cercle.rotation.x = -Math.PI / 2; cercle.position.y = 0.004; scene.add(cercle);
}

// bâtiments jaunes à coursives, comme dans les lycées vietnamiens
function facade(etages, travees) {
  return toile(1024, 512, (g, w, h) => {
    g.fillStyle = '#efc65a'; g.fillRect(0, 0, w, h);
    const eh = h / etages, tw = w / travees;
    for (let e = 0; e < etages; e++) {
      const y0 = e * eh;
      g.fillStyle = '#e2b54a'; g.fillRect(0, y0, w, eh * 0.16);                 // dalle
      g.fillStyle = '#c99a3a'; g.fillRect(0, y0 + eh * 0.16, w, eh * 0.84);     // fond de coursive (ombre)
      for (let t = 0; t < travees; t++) {
        const x = t * tw;
        g.fillStyle = '#7c5a2c'; g.fillRect(x + tw * 0.2, y0 + eh * 0.3, tw * 0.22, eh * 0.62);   // porte
        g.fillStyle = '#3d6f58'; g.fillRect(x + tw * 0.55, y0 + eh * 0.36, tw * 0.3, eh * 0.34);   // fenêtre à volets verts
        g.strokeStyle = '#2a4d3d'; g.lineWidth = 2; g.strokeRect(x + tw * 0.55, y0 + eh * 0.36, tw * 0.3, eh * 0.34);
        g.fillStyle = '#f4d778'; g.fillRect(x, y0, tw * 0.07, eh);                                  // pilier
      }
      if (e > 0 || etages === 1) {   // garde-corps
        g.fillStyle = '#f6f1e4'; g.fillRect(0, y0 + eh * 0.62, w, eh * 0.06);
        for (let x = 0; x < w; x += 10) g.fillRect(x, y0 + eh * 0.62, 3, eh * 0.38);
      }
    }
    g.fillStyle = '#b44a2e'; g.fillRect(0, 0, w, 10);
  });
}
function batiment(L, H, P, x, z, rot, etages) {
  const tex = facade(etages, Math.round(L / 3.6));
  const mur = new THREE.MeshLambertMaterial({ color: 0xefc65a });
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(L, H, P), [mur, mur, mur, mur, new THREE.MeshLambertMaterial({ map: tex }), mur]);
  b.position.y = H / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const toit = new THREE.Mesh(new THREE.BoxGeometry(L + 0.8, 0.5, P + 0.8), new THREE.MeshLambertMaterial({ color: 0xa8432a }));
  toit.position.y = H + 0.25; toit.castShadow = true; g.add(toit);
  g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
}
batiment(36, 10.5, 8, 0, -19, 0, 3);
batiment(26, 7, 8, -19, 2, Math.PI / 2, 2);
batiment(22, 7, 8, 19, -2, -Math.PI / 2, 2);

// arbres (bàng), bancs, mât du drapeau
const matTronc = new THREE.MeshLambertMaterial({ color: 0x6b4f37 });
const matFeuilles = [0x3f7d3a, 0x4d8c3f, 0x5e9a46].map(c => new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
const arbres = [];
function arbre(x, z, s = 1) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.24 * s, 3.2 * s, 8), matTronc); t.position.y = 1.6 * s; t.castShadow = true; g.add(t);
  for (let k = 0; k < 3; k++) {   // étages de branches à plat, typiques du bàng
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + k, r = (1.5 - k * 0.35) * s;
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry((1.0 - k * 0.15) * s, 1), matFeuilles[(i + k) % 3]);
      f.scale.y = 0.45; f.position.set(Math.cos(a) * r, (3.0 + k * 0.9) * s, Math.sin(a) * r); f.castShadow = true; g.add(f);
    }
  }
  g.position.set(x, 0, z); g.rotation.y = Math.random() * 6; scene.add(g); arbres.push(g);
}
[[-9, -9], [9, -10], [-11, 7], [10, 9], [0, 12], [-4, -13], [5, -13]].forEach(([x, z], i) => arbre(x, z, 0.9 + (i % 3) * 0.12));
function banc(x, z, rot) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: 0x8a8f96 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 0.45), m); a.position.y = 0.45; g.add(a);
  for (const dx of [-0.8, 0.8]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.4), m); p.position.set(dx, 0.22, 0); g.add(p); }
  g.traverse(o => { o.castShadow = true; }); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
}
banc(-7, 3, Math.PI / 2); banc(7, -4, Math.PI / 2); banc(-3, 8, 0);
{
  const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 9, 8), new THREE.MeshLambertMaterial({ color: 0xdddddd }));
  mat.position.set(0, 4.5, -12); mat.castShadow = true; scene.add(mat);
  const drap = toile(300, 200, (g, w, h) => {
    g.fillStyle = '#da251d'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffde00'; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 64; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + 6 + Math.sin(a) * r); }
    g.fill();
  });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshLambertMaterial({ map: drap, side: THREE.DoubleSide }));
  d.position.set(0.78, 8.4, -12); scene.add(d);
}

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
  scene.add(g);
  return { objet: g, p: new THREE.Vector3(0, 1, 0), v: new THREE.Vector3(), libre: false, auSol: false, spin: 0 };
})();
const ombreCau = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.35, depthWrite: false }));
ombreCau.rotation.x = -Math.PI / 2; scene.add(ombreCau);
const anneauChute = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 40), new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.85, depthWrite: false }));
anneauChute.rotation.x = -Math.PI / 2; anneauChute.position.y = 0.01; scene.add(anneauChute);
const anneauCible = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), new THREE.MeshBasicMaterial({ color: 0x5fb0ff, transparent: true, opacity: 0.8, depthWrite: false }));
anneauCible.rotation.x = -Math.PI / 2; anneauCible.position.y = 0.008; scene.add(anneauCible);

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
  os.getWorldPosition(_a); enfant.getWorldPosition(_b);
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
    const H = os[jambe + 'Thigh'].getWorldPosition(new THREE.Vector3()), Kn = os[jambe + 'Calf'].getWorldPosition(new THREE.Vector3()), A = os[jambe + 'Foot'].getWorldPosition(new THREE.Vector3());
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
  if (geste === 'dau') return os.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(UP, 0.13 * k).addScaledVector(f, 0.05 * k);
  if (geste === 'dui') return os[jambe + 'Calf'].getWorldPosition(new THREE.Vector3()).addScaledVector(UP, 0.07 * k).addScaledVector(f, -0.06 * k);
  const A = os[jambe + 'Foot'].getWorldPosition(new THREE.Vector3()), T = os[jambe + 'ToeBase'].getWorldPosition(new THREE.Vector3());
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
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(0.8, 0.2, 1); s.renderOrder = 10; return s;
};
function creerJoueur(nom, cfg, humain) {
  const p = construire(lib, cfg);
  p.objet.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  const os = {}; p.objet.traverse(o => { if (o.isBone) os[o.name] = o; });
  const j = { nom, humain, perso: p, objet: new THREE.Group(), os, taille: cfg.taille || 1.65, pos: new THREE.Vector3(), yaw: 0, vel: new THREE.Vector3(), maison: new THREE.Vector3(),
    geste: null, touches: 0, plan: null, etiquette: etiquette(nom) };
  j.objet.add(p.objet); scene.add(j.objet); scene.add(j.etiquette);
  // côté de chaque jambe et sens des bras, mesurés sur le modèle (regard +X, droite = +Z)
  p.maj(0, 0); j.objet.updateMatrixWorld(true);
  const zL = os.L_Thigh.getWorldPosition(new THREE.Vector3()).z;
  j.jambeD = zL > 0 ? 'L_' : 'R_'; j.jambeG = zL > 0 ? 'R_' : 'L_';
  const sauve = Object.values(os).map(b => [b, b.quaternion.clone()]);
  j.signeBras = 1;
  if (os.L_Hand && os.L_Upperarm) {   // sens de rotation qui écarte le bras gauche du corps (la main monte)
    const avant = os.L_Hand.getWorldPosition(new THREE.Vector3()).y;
    tourner(os.L_Upperarm, new THREE.Vector3(1, 0, 0), 0.5);
    j.signeBras = Math.sign(os.L_Hand.getWorldPosition(new THREE.Vector3()).y - avant) || 1;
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

// ---------------- état du jeu ----------------
const etat = { phase: 'attente', serveur: null, tServe: 0, chaine: 0, cible: null, destinataire: null, dernier: null, tSol: 0, pause: false, vitesse: 0.88, niveau: NIVEAUX.normal, enJeu: false, tDernierCoup: -1, horloge: 0 };
const cleRecord = () => 'dacau-record-' + choix.niveau + '-' + choix.nb;
let record = 0;
function afficherChaine() { $('chaine').innerHTML = `Chuỗi <b>${etat.chaine}</b>`; $('record').textContent = `Kỷ lục ${record}`; }
let tMsg = 0;
function message(t, sous = '', duree = 2.5) { $('msg').innerHTML = t + (sous ? `<small>${sous}</small>` : ''); $('msg').style.opacity = 1; tMsg = duree; }
let tPop = 0;
function pop(t) { $('pop').textContent = t; $('pop').style.opacity = 1; tPop = 0.7; }

function placerCercle() {
  const n = joueurs.length, R = n === 1 ? 0 : n === 2 ? 2.4 : 2.8;
  joueurs.forEach((j, i) => {
    const a = Math.PI / 2 + i / n * Math.PI * 2;   // moi au sud, face à la caméra de dos
    j.maison.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    j.pos.copy(j.maison); j.yaw = n === 1 ? Math.PI / 2 : Math.atan2(j.maison.z, -j.maison.x);
    j.vel.set(0, 0, 0); j.geste = null; j.plan = null; j.touches = 0;
  });
}
function vers(j, x, z) { return Math.atan2(-(z - j.pos.z), x - j.pos.x); }

function servir(j) {
  etat.phase = 'service'; etat.serveur = j; etat.tServe = j.humain ? 0 : 1.3; etat.chaine = 0; etat.dernier = null; etat.destinataire = j;
  cau.libre = false; cau.auSol = false; afficherChaine();
  joueurs.forEach(x => { x.touches = 0; x.plan = null; });
  if (j.humain) message('Đến lượt bạn phát cầu', mobile ? 'Bấm Tâng để tung cầu lên, rồi đá' : 'Bấm F hoặc Space để tung cầu lên, rồi đá', 4);
  else message(`${j.nom} phát cầu`, '', 1.5);
}
function lancer(j) {   // phát cầu : petit lancer devant soi
  const { f } = repere(j);
  cau.p.copy(j.pos).addScaledVector(f, 0.3).addScaledVector(UP, 1.0 * j.taille / 1.65);
  cau.v.copy(f).multiplyScalar(0.05).addScaledVector(UP, 3.3);
  cau.libre = true; etat.phase = 'jeu'; etat.destinataire = j; j.plan = null;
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
  if (!ch) { j.geste = { g: 'maTrong', s: 1, t: 0, intention, glisse: new THREE.Vector3(), frappe: false, force: 'rate' }; return; }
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
  j.geste = geste;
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
}
function choisirCible(j) {
  const autres = joueurs.filter(x => x !== j);
  if (moi !== j && Math.random() < (autres.length > 1 ? 0.5 : 1)) return moi;
  const pnj = autres.filter(x => !x.humain);
  return pnj[Math.floor(Math.random() * pnj.length)] || autres[0];
}

// ---------------- contrôles ----------------
const touches = new Set();
// góc nhìn : mắt (première personne), gần, vừa, xa ; cam.dist = zoom molette, cam.haut = glisser vertical
const VUES = { mat: { nom: 'Nhìn bằng mắt' }, gan: { nom: 'Gần', dist: 2.6, haut: -0.2 }, vua: { nom: 'Vừa', dist: 5, haut: 0.4 }, xa: { nom: 'Xa', dist: 9, haut: 2.2 } };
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
  else if (k === 'p' || (e.key === 'Escape' && !vr.on)) basculerPause();
  else if (k === 'v') changerVue();
  else if (k === 'r') basculerAuto();
  else if (k === 'g') { fantome = !fantome; localStorage.setItem('dacau-fantome', fantome ? '1' : '0'); majFantome(); }
  else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); reglerBarre(hauteurBarre + (e.key === 'PageUp' ? 0.1 : -0.1)); }
  touches.add(e.code);
});
addEventListener('keyup', e => touches.delete(e.code));
addEventListener('blur', () => touches.clear());
function changerCible() { const a = joueurs.filter(x => !x.humain); if (!a.length) return; etat.cible = a[(a.indexOf(etat.cible) + 1) % a.length]; }

// souris / doigt sur la vue : glisser = tourner la vue, toucher un joueur = lui passer
const ray = new THREE.Raycaster();
let drag = null;
renderer.domElement.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, d: 0, id: e.pointerId }; });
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
    for (const j of joueurs) if (!j.humain) { const d = ray.ray.distanceToPoint(j.pos.clone().addScaledVector(UP, 0.9)); if (d < 0.7 && (!best || d < best.d)) best = { j, d }; }
    if (best) etat.cible = best.j;
  }
  drag = null;
});
renderer.domElement.addEventListener('wheel', e => { cam.dist = THREE.MathUtils.clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.1), 2.5, 12); }, { passive: true });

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
function basculerPause() { etat.pause = !etat.pause; $('bPause').textContent = etat.pause ? '▶' : '⏸'; if (etat.pause) message('Tạm dừng', 'Bấm P hoặc ⏸ để chơi tiếp', 1e9); else tMsg = 0; }
$('bPause').onclick = basculerPause;
$('bVue').onclick = changerVue;
// réglages : tự chạy, nhìn theo cầu, độ rộng góc nhìn
function majReg() {
  $('auto').checked = REG.auto; $('bAuto').classList.toggle('on', REG.auto);
  $('suivi').value = REG.suivi; $('suiviV').textContent = Math.round(REG.suivi * 100) + '%';
  $('fov').value = REG.fov || fovAuto(); $('fovV').textContent = REG.fov ? REG.fov + '°' : 'tự động (' + fovAuto() + '°)';
  cadrer(); sauverReg();
}
const basculerAuto = () => { REG.auto = !REG.auto; majReg(); pop(REG.auto ? 'Tự chạy: bật' : 'Tự chạy: tắt'); };
$('bAuto').onclick = basculerAuto;
$('auto').onchange = e => { REG.auto = e.target.checked; majReg(); };
$('suivi').oninput = e => { REG.suivi = +e.target.value; majReg(); };
$('fov').oninput = e => { REG.fov = +e.target.value; majReg(); };
$('fovAuto').onclick = () => { REG.fov = null; majReg(); };
majReg();
$('bFantome').onclick = () => { fantome = !fantome; localStorage.setItem('dacau-fantome', fantome ? '1' : '0'); majFantome(); };
$('fantome').onchange = e => { fantome = e.target.checked; localStorage.setItem('dacau-fantome', fantome ? '1' : '0'); majFantome(); };
document.querySelectorAll('#choixVue button').forEach(b => b.onclick = () => choisirVue(b.dataset.v));
choisirVue(cam.mode); majFantome();
const majSon = () => { $('bSon').textContent = muet ? '🔇' : '🔊'; };
$('bSon').onclick = () => { muet = !muet; localStorage.setItem('dacau-muet', muet ? '1' : '0'); majSon(); if (!muet) son('tap'); };
majSon();
$('bAide').onclick = () => { etat.enJeu = false; $('ecran').style.display = 'flex'; $('go').textContent = 'Chơi tiếp'; };

// ---------------- boucle ----------------
const horloge = new THREE.Clock();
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
    if (!j.humain && (etat.tServe -= dt) <= 0) lancer(j);
  } else if (cau.libre) {
    const n = 4; for (let i = 0; i < n; i++) pas(cau.p, cau.v, dt / n);
    if (cau.p.y <= 0.02) tombe();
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
    } else iaJoueur(j, dt);
    if (!j.geste) j.pos.addScaledVector(j.vel, dt);
    j.pos.x = THREE.MathUtils.clamp(j.pos.x, -9, 9); j.pos.z = THREE.MathUtils.clamp(j.pos.z, -9, 9);
    // regarder le cầu (ou le centre)
    if (!j.geste && !(j.plan && j.plan.g === 'ngang' && etat.destinataire === j)) {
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

  if (vr.on) { cameraVR(dtReel); return; }
  const vue = VUES[cam.mode];
  moi.objet.visible = cam.mode !== 'mat';
  moi.perso.meshes.forEach(m => { m.visible = true; });
  if (cam.mode === 'mat') {   // nhìn bằng mắt : caméra dans la tête, regard qui suit le cầu
    const oeil = moi.pos.clone().addScaledVector(UP, moi.taille * 0.93);
    const c = joueurs.length > 1 ? new THREE.Vector3(0, 1.0, 0) : oeil.clone().add(new THREE.Vector3(0, -0.4, -2));
    // direction de base : le centre du cercle ; on la tourne vers le cầu selon le réglage « nhìn theo cầu »
    const dir = c.sub(oeil).normalize();
    // près de moi, le cầu passe vite de haut en bas : on le suit de moins en moins (plus du tout à moins de 0,9 m)
    const dc = cau.p.distanceTo(oeil), proche = THREE.MathUtils.smoothstep(dc, 0.9, 3.5);
    if ((cau.libre || etat.phase === 'service') && REG.suivi > 0 && proche > 0)
      dir.lerp(cau.p.clone().sub(oeil).normalize(), REG.suivi * proche).normalize();
    // regard borné : ni trop vers les pieds, ni trop vers le ciel
    { const h = Math.hypot(dir.x, dir.z) || 1, y = THREE.MathUtils.clamp(dir.y, -0.4, 0.6); dir.x *= Math.sqrt(1 - y * y) / h; dir.z *= Math.sqrt(1 - y * y) / h; dir.y = y; }
    cam.regard.lerp(dir, Math.min(1, dtReel * (1.0 + REG.suivi * 1.5))).normalize();   // mouvement adouci
    camera.position.copy(oeil);
    const d = cam.regard.clone(); d.applyAxisAngle(UP, cam.dyaw);   // souris : tourner autour de l'œil
    camera.lookAt(oeil.clone().add(d));
    return;
  }
  // caméra derrière moi, tournée vers le centre du cercle
  const centre = joueurs.length > 1 ? new THREE.Vector3() : moi.pos.clone().add(new THREE.Vector3(0, 0, -1));
  let base = Math.atan2(moi.pos.z - centre.z, moi.pos.x - centre.x);
  if (joueurs.length === 1) base = Math.PI / 2;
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
  // un arbre entre la caméra et moi : on le cache
  for (const a of arbres) a.visible = Math.hypot(a.position.x - camera.position.x, a.position.z - camera.position.z) > 2.6;
  camera.lookAt(regard);
}

// thanh căn thời điểm (kiểu golf) : le curseur avance vers la zone verte ; quand il y est, c'est le moment de frapper
const barre = $('barre'), zone = $('bzone'), curseur = $('bcur'), btxt = $('btxt');
const SPAN = 1.1;   // secondes représentées par une demi-barre
let hauteurBarre = +(localStorage.getItem('dacau-hbarre') || 1.1);
const _sc = new THREE.Vector3();
// position : « perso » = suit mon personnage (hauteur + décalage choisi en le faisant glisser),
// « ecran » = fixe sur l'écran, là où on l'a posée
const BARRE0 = { mode: 'perso', dx: 0, dy: 0, x: 0.5, y: 0.8 };
let posBarre = { ...BARRE0 };
try { posBarre = { ...BARRE0, ...JSON.parse(localStorage.getItem('dacau-barre') || '{}') }; } catch {}
const sauverBarre = () => localStorage.setItem('dacau-barre', JSON.stringify(posBarre));
function placerBarre() {
  let x, y;
  if (posBarre.mode === 'ecran') { x = posBarre.x * innerWidth; y = posBarre.y * innerHeight; }
  else if (posBarre.mode === 'cau') {   // juste au-dessus du cầu (décalage choisi en la faisant glisser)
    _sc.copy(cau.p).addScaledVector(UP, 0.12).project(camera);
    if (_sc.z > 1) { x = innerWidth / 2; y = innerHeight * 0.3; }   // cầu derrière la caméra
    else { x = (_sc.x + 1) / 2 * innerWidth + (posBarre.cdx || 0); y = (1 - _sc.y) / 2 * innerHeight + (posBarre.cdy || 0) - 26; }   // décalage propre à ce mode (pas celui de « đi theo nhân vật »)
  }
  else if (cam.mode === 'mat') { x = innerWidth / 2 + posBarre.dx; y = innerHeight * 0.72 + posBarre.dy; }
  else {
    const rc = new THREE.Vector3(); camera.getWorldDirection(rc); rc.crossVectors(rc, UP).normalize();
    _sc.copy(moi.pos).addScaledVector(UP, hauteurBarre).addScaledVector(rc, 0.95).project(camera);
    x = (_sc.x + 1) / 2 * innerWidth + posBarre.dx; y = (1 - _sc.y) / 2 * innerHeight + posBarre.dy;
  }
  const demiL = barre.offsetWidth / 2;
  barre.style.left = THREE.MathUtils.clamp(x, demiL + 4, innerWidth - demiL - 4) + 'px';
  barre.style.top = THREE.MathUtils.clamp(y, 40, innerHeight - 20) + 'px';
}
{   // faire glisser la barre avec la souris ou le doigt
  let g = null;
  barre.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); barre.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY }; barre.classList.add('glisse'); });
  barre.addEventListener('pointermove', e => {
    if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; g.x = e.clientX; g.y = e.clientY;
    if (posBarre.mode === 'ecran') { posBarre.x = THREE.MathUtils.clamp(posBarre.x + dx / innerWidth, 0, 1); posBarre.y = THREE.MathUtils.clamp(posBarre.y + dy / innerHeight, 0, 1); }
    else if (posBarre.mode === 'cau') { posBarre.cdx = (posBarre.cdx || 0) + dx; posBarre.cdy = (posBarre.cdy || 0) + dy; }
    else { posBarre.dx += dx; posBarre.dy += dy; }
    if (moi) placerBarre();
  });
  const fin = () => { if (g) { g = null; barre.classList.remove('glisse'); sauverBarre(); } };
  barre.addEventListener('pointerup', fin); barre.addEventListener('pointercancel', fin);
}
function choisirModeBarre(m) {
  if (m === posBarre.mode) return;
  // garder la barre au même endroit de l'écran en changeant de mode
  const r = barre.getBoundingClientRect();
  if (m === 'ecran' && r.width) { posBarre.x = (r.left + r.width / 2) / innerWidth; posBarre.y = (r.top + r.height / 2) / innerHeight; }
  posBarre.mode = m; sauverBarre(); majMenuBarre();
}
function majMenuBarre() {
  document.querySelectorAll('#modeBarre button').forEach(b => b.classList.toggle('on', b.dataset.v === posBarre.mode));
  $('hBarreL').style.display = posBarre.mode === 'perso' ? 'flex' : 'none';
}
document.querySelectorAll('#modeBarre button').forEach(b => b.onclick = () => choisirModeBarre(b.dataset.v));
$('resetBarre').onclick = () => { posBarre = { ...BARRE0 }; sauverBarre(); reglerBarre(1.1); majMenuBarre(); };
majMenuBarre();
function reglerBarre(h) { hauteurBarre = THREE.MathUtils.clamp(Math.round(h * 20) / 20, 0.2, 2.4); localStorage.setItem('dacau-hbarre', hauteurBarre); $('hBarre').value = hauteurBarre; $('hBarreV').textContent = hauteurBarre.toFixed(2) + ' m'; }
reglerBarre(hauteurBarre); $('hBarre').oninput = e => reglerBarre(+e.target.value);
function barreTiming(x) {
  const actif = moi && etat.phase === 'jeu' && cau.libre && etat.destinataire === moi && !moi.geste && etat.horloge - etat.tDernierCoup > 0.15;
  if (moi) placerBarre();
  if (!actif || !x) { etat.barre = null; etat.timing = null; barre.style.opacity = etat.enJeu && posBarre.mode !== 'cau' ? 0.3 : 0; barre.classList.remove('ok'); btxt.textContent = ''; return; }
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
    if (d > 2.6 && !etat.destinataire.humain) fautif = etat.dernier;
    if (d > 3.4) fautif = etat.dernier;
  }
  if (ch > record) { record = ch; localStorage.setItem(cleRecord(), record); son('record'); }
  const nouveau = ch >= record && ch > 0;
  const qui = fautif === moi ? 'Bạn để rơi cầu' : (fautif === etat.dernier && fautif !== etat.destinataire ? `${fautif.nom} chuyền hỏng` : `${fautif.nom} để rơi cầu`);
  message(nouveau ? `Kỷ lục mới: ${ch}!` : `Chuỗi ${ch} lần`, qui, 2.6);
  etat.phase = 'tombe'; etat.tSol = 2.4; etat.prochain = fautif;
  afficherChaine();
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
  if (etat.phase === 'tombe' && (etat.tSol -= dt) <= 0) { placerCercle(); servir(etat.prochain && joueurs.includes(etat.prochain) ? etat.prochain : moi); }
}
function boucle() {
  if (window.__dacau?.manuel) return;
  const dt = Math.min(0.05, horloge.getDelta());
  if (joueurs.length && !etat.pause && etat.enJeu) {
    avancer(dt);
  }
  if (vr.on) barre3D();
  if (vr.cb) renderStereo();
  else renderer.render(scene, camera);
}

// ---------------- kính VR ----------------
// Deux façons : « kính điện thoại » (écran partagé + gyroscope, comme la v7) et WebXR (navigateur compatible).
// En VR : vue à la première personne, tự chạy forcé, frapper avec Space / F, le clic, le bouton du casque ou un appui sur l'écran.
renderer.xr.enabled = true;
const rig = new THREE.Group(); scene.add(rig); rig.add(camera);
const vr = { on: false, cb: false, xr: false, yaw: 0, autoAvant: false };
const CBS = { sep: 50, size: 100 };
try { Object.assign(CBS, JSON.parse(localStorage.getItem('dacau-casque') || '{}')); } catch {}
const gyro = { q: new THREE.Quaternion(), ok: false, orient: 0 };
{
  const eul = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), zee = new THREE.Vector3(0, 0, 1);
  addEventListener('deviceorientation', e => {
    if (e.alpha == null) return;
    const d = Math.PI / 180;
    eul.set(e.beta * d, e.alpha * d, -e.gamma * d, 'YXZ');
    gyro.q.setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(zee, -gyro.orient * d));
    gyro.ok = true;
  });
  const upd = () => { gyro.orient = screen.orientation?.angle ?? window.orientation ?? 0; };
  addEventListener('orientationchange', upd); screen.orientation?.addEventListener?.('change', upd); upd();
}
const lacet = q => { const v = new THREE.Vector3(0, 0, -1).applyQuaternion(q); return Math.atan2(-v.x, -v.z); };
const oeilVR = () => moi.pos.clone().addScaledVector(UP, moi.taille * 0.93);
function lacetVersCentre() { const o = oeilVR(); return joueurs.length > 1 ? Math.atan2(o.x, o.z) : 0; }   // regarder le centre du cercle
function debutVR() {
  vr.on = true; vr.autoAvant = REG.auto; REG.auto = true;
  document.body.classList.add('cb');
  if (!etat.enJeu) $('go').click();
}
function finVR() {
  vr.on = false; vr.cb = false; vr.xr = false; REG.auto = vr.autoAvant;
  document.body.classList.remove('cb', 'cbmenu'); b3d.visible = false;
  rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); camera.near = 0.05; cadrer();
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
}
async function entrerCasque() {
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
  try { await screen.orientation?.lock?.('landscape'); } catch {}
  try { if (typeof DeviceOrientationEvent?.requestPermission === 'function') await DeviceOrientationEvent.requestPermission(); } catch {}
  debutVR(); vr.cb = true;
  const cale = () => { vr.yaw = lacetVersCentre() - (gyro.ok ? lacet(gyro.q) : 0); };
  cale(); setTimeout(() => { if (!gyro.ok) { alert('Điện thoại không có cảm biến xoay (gyroscope): không dùng được kính.'); sortirCasque(); } else cale(); }, 700);
}
function sortirCasque() {
  if (!vr.cb) return;
  finVR();
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) sortirCasque(); });
async function entrerXR() {
  const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
  renderer.xr.setReferenceSpaceType('local');
  await renderer.xr.setSession(session);
  debutVR(); vr.xr = true; camera.position.set(0, 0, 0); camera.rotation.set(0, 0, 0);
  session.addEventListener('select', () => frapper(moi, 'passe'));
  session.addEventListener('end', finVR);
}
function cameraVR(dt) {
  // cacher seulement ma tête : en baissant les yeux on voit ses jambes frapper
  moi.objet.visible = true; moi.perso.meshes.forEach(m => { m.visible = m.name !== 'tete'; });
  const o = oeilVR();
  if (vr.xr) { rig.position.copy(o); rig.rotation.set(0, lacetVersCentre(), 0); return; }
  camera.position.copy(o);
  camera.quaternion.setFromAxisAngle(UP, vr.yaw).multiply(gyro.q);
  // l'œil un peu devant le visage
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); f.y = 0;
  if (f.lengthSq() > 1e-4) camera.position.addScaledVector(f.normalize(), 0.1);
}
function renderStereo() {
  const w = innerWidth, h = innerHeight, half = Math.floor(w / 2);
  const vw = Math.round(half * CBS.size / 100), vh = Math.round(h * CBS.size / 100), y0 = Math.round((h - vh) / 2);
  camera.aspect = vw / vh; camera.fov = REG.fov || 80; camera.updateProjectionMatrix();
  const base = camera.position.clone(), droite = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
  // viền đen quanh hai khung (et non le fond clair de la page)
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.setClearColor(cc, ca);
  for (const [i, sg] of [[0, -1], [1, 1]]) {
    const cx = w / 2 + sg * w * CBS.sep / 200, x0 = Math.round(cx - vw / 2);
    const sx = Math.max(x0, i * half), sx1 = Math.min(x0 + vw, i * half + half);
    camera.position.copy(base).addScaledVector(droite, sg * 0.032);   // demi-écart des yeux
    camera.updateMatrixWorld(true);
    renderer.setViewport(x0, y0, vw, vh); renderer.setScissor(sx, y0, Math.max(0, sx1 - sx), vh);
    renderer.render(scene, camera);
  }
  camera.position.copy(base); renderer.setScissorTest(false);
}
// thanh thời điểm + chuỗi + messages, dessinés sur un panneau flottant devant les yeux (le HTML est invisible en VR)
const b3dCan = document.createElement('canvas'); b3dCan.width = 1024; b3dCan.height = 300;
const b3dTex = new THREE.CanvasTexture(b3dCan); b3dTex.colorSpace = THREE.SRGBColorSpace;
const b3d = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.322), new THREE.MeshBasicMaterial({ map: b3dTex, transparent: true, depthTest: false }));
b3d.renderOrder = 30; b3d.visible = false; scene.add(b3d);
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
  // devant les yeux, un peu en bas
  const cp = new THREE.Vector3(), cq = new THREE.Quaternion();
  camera.getWorldPosition(cp); camera.getWorldQuaternion(cq);
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(cq), hb = new THREE.Vector3(0, 1, 0).applyQuaternion(cq);
  b3d.position.copy(cp).addScaledVector(f, 1.15).addScaledVector(hb, -0.3);
  b3d.quaternion.copy(cq); b3d.visible = true;
}
{
  const bc = $('bCasque'), bx = $('bXR');
  if (mobile || /Android|iPhone|iPad/.test(navigator.userAgent)) { bc.style.display = ''; $('fsVR').style.display = ''; }
  bc.onclick = () => entrerCasque();
  navigator.xr?.isSessionSupported?.('immersive-vr').then(ok => { if (ok) { bx.style.display = ''; $('fsVR').style.display = ''; bx.onclick = () => entrerXR().catch(e => { bx.textContent = 'VR không dùng được'; console.warn(e); }); } }).catch(() => {});
  $('cbSep').value = CBS.sep; $('cbTaille').value = CBS.size;
  const majCB = () => { $('cbSepV').textContent = CBS.sep + '%'; $('cbTailleV').textContent = CBS.size + '%'; localStorage.setItem('dacau-casque', JSON.stringify(CBS)); };
  $('cbSep').oninput = e => { CBS.sep = +e.target.value; majCB(); };
  $('cbTaille').oninput = e => { CBS.size = +e.target.value; majCB(); };
  majCB();
  // casque téléphone : appui sur l'écran (bouton du casque) = chuyền ; Échap = sortir
  renderer.domElement.addEventListener('pointerdown', () => { if (vr.cb) frapper(moi, 'passe'); });
  addEventListener('keydown', e => { if (vr.cb && e.code === 'Escape') sortirCasque(); });
  // kính điện thoại : deux boutons par-dessus l'image (sortir du kính, ouvrir le menu sans en sortir)
  $('cbThoat').addEventListener('click', e => { e.stopPropagation(); sortirCasque(); });
  $('cbMenu').addEventListener('click', e => { e.stopPropagation(); etat.enJeu = false; document.body.classList.add('cbmenu'); $('ecran').style.display = 'flex'; $('go').textContent = 'Chơi tiếp'; });
  addEventListener('contextmenu', e => { if (vr.on) { e.preventDefault(); frapper(moi, 'tang'); } });
}

// ---------------- démarrage ----------------
function nouvellePartie() {
  joueurs.forEach(j => { scene.remove(j.objet, j.etiquette); j.perso.libere(); });
  moi = creerJoueur('Bạn', lireConfig(), true);
  joueurs = [moi, ...PNJ.slice(0, choix.nb).map(p => creerJoueur(p.nom, structuredClone(p.cfg), false))];
  etat.niveau = NIVEAUX[choix.niveau]; etat.vitesse = etat.niveau.vitesse;
  etat.cible = joueurs.find(j => !j.humain) || null;
  record = +(localStorage.getItem(cleRecord()) || 0);
  placerCercle(); servir(moi); majFantome();
}
let config = null;
$('go').onclick = () => {
  $('ecran').style.display = 'none'; document.body.classList.remove('cbmenu'); etat.enJeu = true; horloge.getDelta();
  const cfg = JSON.stringify(choix);
  if (cfg !== config) { config = cfg; nouvellePartie(); }
  try { audio().resume(); } catch {}
};
(async () => {
  try {
    lib = await chargerBiblio('perso/', p => { $('charge').textContent = `Đang tải nhân vật: ${Math.round(p * 100)}%`; });
    $('charge').textContent = ''; $('go').disabled = false; $('go').textContent = 'Chơi';
    // décor visible derrière l'écran d'accueil
    camera.position.set(0, 3, 8); camera.lookAt(0, 1, 0);
  } catch (e) { $('charge').textContent = 'Lỗi khi tải: ' + e.message; console.error(e); }
  renderer.setAnimationLoop(boucle);
})();
window.__dacau = { etat, joueurs: () => joueurs, cau, avancer, frapper, moi: () => moi, rendre: () => { if (vr.on) barre3D(); vr.cb ? renderStereo() : renderer.render(scene, camera); }, viser, vr, gyro, entrerCasque, camera, cam, croisement };
