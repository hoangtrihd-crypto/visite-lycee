// Visionneuse GLB / glTF — xem mô hình và animation (Three.js r170)
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import dracoWrapper from 'three/examples/jsm/libs/draco/draco_wasm_wrapper.js';
import dracoWasm from 'three/examples/jsm/libs/draco/draco_decoder.wasm';

const $ = (id) => document.getElementById(id);

// ---------- Scène ----------
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); }
catch (e) { throw new Error('Trình duyệt không bật được WebGL (đồ họa 3D). Hãy mở file bằng Chrome hoặc Edge. Chi tiết: ' + e.message); }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('vue').appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;

const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 1000);
camera.position.set(2, 1.5, 3);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const hemi = new THREE.HemisphereLight(0xffffff, 0x666666, 0.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0005;
scene.add(sun, sun.target);

const sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: 0.25 }));
sol.rotation.x = -Math.PI / 2;
sol.receiveShadow = true;
scene.add(sol);
let grille = new THREE.GridHelper(10, 20, 0x888888, 0x444444);
scene.add(grille);
const axes = new THREE.AxesHelper(1);
axes.visible = false;
scene.add(axes);

// ---------- État ----------
let modele = null, mixer = null, squelette = null;
let clips = [];            // {clip, action, source}
let actif = [];            // actions en cours
let enPause = false;
let poseInitiale = [];
let taille = 1, centre = new THREE.Vector3();
let urlsBlob = [];
const horloge = new THREE.Clock();

// ---------- Chargement ----------
const draco = new DRACOLoader();
draco._loadLibrary = (url) => Promise.resolve(url.endsWith('.wasm') ? dracoWasm.buffer.slice(0) : dracoWrapper);
draco.setDecoderConfig({ type: 'wasm' });

function nouveauLoader(fichiers) {
  const manager = new THREE.LoadingManager();
  if (fichiers) {
    const table = new Map();
    for (const f of fichiers) {
      const u = URL.createObjectURL(f);
      urlsBlob.push(u);
      table.set(f.name.toLowerCase(), u);
      table.set(decodeURIComponent(f.name).toLowerCase(), u);
    }
    manager.setURLModifier((url) => {
      if (url.startsWith('data:') || url.startsWith('blob:')) return url;
      const nom = decodeURIComponent(url.split(/[\\/]/).pop().split('?')[0]).toLowerCase();
      return table.get(nom) || url;
    });
  }
  const l = new GLTFLoader(manager);
  l.setDRACOLoader(draco);
  l.setMeshoptDecoder(MeshoptDecoder);
  return l;
}

function message(txt, erreur) {
  const m = $('message');
  m.textContent = txt || '';
  m.style.display = txt ? 'block' : 'none';
  m.classList.toggle('erreur', !!erreur);
}

let fichiersOuverts = [];   // {nom, octets, gltf, modele, mixer, squelette, clips, actif, enPause, poseInitiale}
let courant = null;

async function ouvrirFichiers(liste, ajouterAnims) {
  const fichiers = [...liste];
  const principaux = fichiers.filter((f) => /\.(glb|gltf|vrm)$/i.test(f.name));
  if (!principaux.length) { message('Không thấy file .glb hoặc .gltf trong các file đã chọn.', true); return; }
  const loader = nouveauLoader(fichiers);
  let premier = null, erreurs = [];
  for (let i = 0; i < principaux.length; i++) {
    const f = principaux[i];
    message('Đang mở ' + f.name + (principaux.length > 1 ? ` (${i + 1}/${principaux.length})` : '') + ' …');
    try {
      const buf = await f.arrayBuffer();
      const gltf = await new Promise((ok, ko) => loader.parse(buf, '', ok, ko));
      if (ajouterAnims) { ajouterAnimations(gltf.animations, f.name); continue; }
      let octets = f.size;
      if (/\.gltf$/i.test(f.name)) octets += fichiers.filter((x) => /\.bin$/i.test(x.name)).reduce((s, x) => s + x.size, 0);
      const e = creerEntree(gltf, f.name, octets);
      premier = premier || e;
    } catch (err) {
      console.error(err);
      erreurs.push(f.name + ': ' + (err.message || err));
    }
  }
  if (premier) activer(premier);
  remplirFichiers();
  message(erreurs.length ? 'Lỗi khi mở file — ' + erreurs.join(' ; ') : '', erreurs.length > 0);
}

async function ouvrirURL(url) {
  message('Đang tải ' + url + ' …');
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = await r.arrayBuffer();
    const base = url.substring(0, url.lastIndexOf('/') + 1);
    const gltf = await new Promise((ok, ko) => nouveauLoader().parse(buf, base, ok, ko));
    activer(creerEntree(gltf, decodeURIComponent(url.split('/').pop()), buf.byteLength));
    remplirFichiers();
    message('');
  } catch (e) {
    message('Không tải được: ' + (e.message || e), true);
  }
}

function creerEntree(gltf, nom, octets) {
  const m = gltf.scene || gltf.scenes[0];
  m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const pose = [];
  m.traverse((o) => pose.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]));
  const mx = new THREE.AnimationMixer(m);
  mx.addEventListener('finished', () => majBoutons());
  const e = { nom, octets, gltf, modele: m, mixer: mx, squelette: new THREE.SkeletonHelper(m),
    clips: gltf.animations.map((clip) => ({ clip, action: mx.clipAction(clip), source: null })),
    actif: [], enPause: false, poseInitiale: pose, vu: false };
  fichiersOuverts.push(e);
  return e;
}

function ranger() {
  if (!courant) return;
  courant.actif = actif; courant.enPause = enPause;
  courant.camera = [camera.position.clone(), controls.target.clone()];
  scene.remove(courant.modele, courant.squelette);
}

function activer(e) {
  if (e === courant) return;
  ranger();
  courant = e;
  modele = e.modele; mixer = e.mixer; squelette = e.squelette; clips = e.clips;
  actif = e.actif; enPause = e.enPause; poseInitiale = e.poseInitiale;
  scene.add(modele, squelette);
  squelette.visible = $('optSquelette').checked;
  mixer.timeScale = +$('vitesse').value;
  $('nomFichier').textContent = e.nom;
  document.title = e.nom + ' — Xem GLB';
  appliquerFilDeFer();
  cadrer(true);
  if (e.camera) { camera.position.copy(e.camera[0]); controls.target.copy(e.camera[1]); controls.update(); }
  remplirInfos(e.gltf, e.octets);
  remplirListe();
  remplirMorphs();
  $('accueil').style.display = 'none';
  if (!e.vu) { e.vu = true; if (clips.length) jouerSeul(0); }
  majBoutons();
  remplirFichiers();
}

function fermer(e) {
  const i = fichiersOuverts.indexOf(e);
  if (i < 0) return;
  if (e === courant) { ranger(); courant = null; modele = null; mixer = null; squelette = null; clips = []; actif = []; }
  fichiersOuverts.splice(i, 1);
  e.mixer.stopAllAction();
  e.squelette.dispose();
  e.modele.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture) m[k].dispose(); m.dispose(); }
  });
  if (!courant) {
    const suivant = fichiersOuverts[Math.min(i, fichiersOuverts.length - 1)];
    if (suivant) activer(suivant);
    else {
      $('nomFichier').textContent = ''; document.title = 'Xem GLB'; $('infos').innerHTML = '';
      remplirListe(); remplirMorphs(); majBoutons(); $('accueil').style.display = '';
    }
  }
  remplirFichiers();
}

function remplirFichiers() {
  const ul = $('listeFichiers');
  ul.innerHTML = '';
  $('blocFichiers').style.display = fichiersOuverts.length ? '' : 'none';
  $('aucunFichier').style.display = fichiersOuverts.length ? 'none' : '';
  $('nbFichiers').textContent = fichiersOuverts.length > 1 ? ' (' + fichiersOuverts.length + ')' : '';
  for (const e of fichiersOuverts) {
    const li = document.createElement('li');
    li.classList.toggle('actif', e === courant);
    const nom = document.createElement('span');
    nom.className = 'nom';
    nom.textContent = e.nom;
    const d = document.createElement('span');
    d.className = 'duree';
    d.textContent = fmtOctets(e.octets) + ' · ' + (e.clips.length ? e.clips.length + ' animation' : 'không animation');
    const x = document.createElement('button');
    x.className = 'fermer';
    x.textContent = '×';
    x.title = 'Đóng file này';
    x.onclick = (ev) => { ev.stopPropagation(); fermer(e); };
    li.append(nom, x, d);
    li.onclick = () => activer(e);
    ul.appendChild(li);
  }
  ul.querySelector('.actif')?.scrollIntoView({ block: 'nearest' });
}

function changerFichier(sens) {
  if (fichiersOuverts.length < 2) return;
  const i = fichiersOuverts.indexOf(courant);
  activer(fichiersOuverts[(i + sens + fichiersOuverts.length) % fichiersOuverts.length]);
}

function ajouterAnimations(anims, source) {
  if (!modele) { message('Hãy mở mô hình trước, rồi mới thêm animation.', true); return; }
  for (const clip of anims || []) {
    const action = mixer.clipAction(clip);
    clips.push({ clip, action, source });
  }
  remplirListe();
  if (source) remplirFichiers();
  if (source && anims?.length) {
    jouerSeul(clips.length - anims.length);
    // Vérifie que les pistes trouvent des os
    const noms = new Set();
    modele.traverse((o) => noms.add(o.name));
    let ok = 0, total = 0;
    for (const c of anims) for (const t of c.tracks) { total++; if (noms.has(THREE.PropertyBinding.parseTrackName(t.name).nodeName)) ok++; }
    if (total && ok / total < 0.5) message('Chú ý: chỉ ' + ok + '/' + total + ' đường animation khớp tên xương của mô hình này — animation có thể không chạy đúng (khác bộ xương).', true);
  }
  if (source && !anims?.length) message('File này không có animation nào.', true);
}

// ---------- Cadrage ----------
function boite() {
  const b = new THREE.Box3();
  modele.updateMatrixWorld(true);
  b.setFromObject(modele, true);
  if (b.isEmpty()) b.setFromObject(modele);
  return b;
}

function cadrer(reglerSol) {
  if (!modele) return;
  const b = boite();
  const s = b.getSize(new THREE.Vector3());
  b.getCenter(centre);
  taille = Math.max(s.x, s.y, s.z) || 1;
  if (reglerSol) {
    sol.position.set(centre.x, b.min.y, centre.z);
    sol.scale.setScalar(taille * 6);
    scene.remove(grille);
    const pas = Math.pow(10, Math.floor(Math.log10(taille)));
    const n = Math.ceil(taille * 3 / pas);
    grille = new THREE.GridHelper(n * pas, n, 0x888888, 0x444444);
    grille.position.set(centre.x, b.min.y + taille * 1e-4, centre.z);
    grille.visible = $('optGrille').checked;
    scene.add(grille);
    axes.scale.setScalar(taille * 0.6);
    axes.position.set(centre.x, b.min.y, centre.z);
    sun.position.copy(centre).add(new THREE.Vector3(1, 2, 1.5).multiplyScalar(taille * 2));
    sun.target.position.copy(centre);
    const c = sun.shadow.camera;
    c.left = c.bottom = -taille * 2; c.right = c.top = taille * 2;
    c.near = taille * 0.1; c.far = taille * 10;
    c.updateProjectionMatrix();
  }
  vueDepuis(new THREE.Vector3(0.6, 0.35, 1));
}

function vueDepuis(dir) {
  const d = taille / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.3;
  camera.near = taille / 200; camera.far = taille * 200;
  camera.updateProjectionMatrix();
  controls.target.copy(centre);
  camera.position.copy(centre).add(dir.clone().normalize().multiplyScalar(d + taille / 2));
  controls.update();
}

// ---------- Infos ----------
function fmtOctets(n) { return n > 1048576 ? (n / 1048576).toFixed(2) + ' Mo' : (n / 1024).toFixed(0) + ' Ko'; }
function remplirInfos(gltf, octets) {
  let tris = 0, sommets = 0, maillages = 0, os = new Set(), mats = new Set(), texs = new Set(), morph = 0;
  modele.traverse((o) => {
    if (o.isMesh) {
      maillages++;
      const g = o.geometry;
      sommets += g.attributes.position.count;
      tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      if (g.morphAttributes.position) morph += g.morphAttributes.position.length;
      for (const m of [].concat(o.material)) {
        mats.add(m);
        for (const k in m) if (m[k]?.isTexture) texs.add(m[k]);
      }
      if (o.isSkinnedMesh) o.skeleton.bones.forEach((b) => os.add(b));
    }
  });
  const s = boite().getSize(new THREE.Vector3());
  const lignes = [
    ['Dung lượng', fmtOctets(octets)],
    ['Tam giác', Math.round(tris).toLocaleString('vi')],
    ['Đỉnh', sommets.toLocaleString('vi')],
    ['Lưới (mesh)', maillages],
    ['Vật liệu', mats.size],
    ['Texture', texs.size],
    ['Xương', os.size],
    ['Morph', morph],
    ['Animation', gltf.animations.length],
    ['Kích thước', `${s.x.toFixed(2)} × ${s.y.toFixed(2)} × ${s.z.toFixed(2)} m`],
  ];
  const gen = gltf.asset?.generator;
  if (gen) lignes.push(['Tạo bởi', gen]);
  const ext = gltf.parser?.json?.extensionsUsed;
  if (ext?.length) lignes.push(['Phần mở rộng', ext.join(', ')]);
  $('infos').innerHTML = '';
  for (const [k, v] of lignes) {
    const tr = document.createElement('tr');
    const a = document.createElement('td'); a.textContent = k;
    const b = document.createElement('td'); b.textContent = v;
    tr.append(a, b);
    $('infos').appendChild(tr);
  }
}

// ---------- Morphs ----------
function remplirMorphs() {
  const box = $('morphs');
  box.innerHTML = '';
  const vus = [];
  modele.traverse((o) => { if (o.isMesh && o.morphTargetInfluences?.length) vus.push(o); });
  $('blocMorphs').style.display = vus.length ? '' : 'none';
  for (const m of vus) {
    const noms = Object.keys(m.morphTargetDictionary || {});
    m.morphTargetInfluences.forEach((v, i) => {
      const lab = document.createElement('label');
      lab.className = 'curseur';
      const t = document.createElement('span');
      t.textContent = (noms.find((n) => m.morphTargetDictionary[n] === i) || 'morph ' + i);
      const r = document.createElement('input');
      Object.assign(r, { type: 'range', min: 0, max: 1, step: 0.01, value: v });
      r.oninput = () => { m.morphTargetInfluences[i] = +r.value; };
      lab.append(t, r);
      box.appendChild(lab);
    });
  }
}

// ---------- Animations ----------
function fmtT(t) { return t.toFixed(2) + ' s'; }

function remplirListe() {
  const ul = $('listeAnims');
  ul.innerHTML = '';
  $('aucuneAnim').style.display = clips.length ? 'none' : '';
  clips.forEach((c, i) => {
    const li = document.createElement('li');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.title = 'Chạy cùng lúc với các animation khác';
    cb.onchange = () => { cb.checked ? ajouterActif(i) : retirerActif(i); };
    const nom = document.createElement('span');
    nom.className = 'nom';
    nom.textContent = c.clip.name || 'animation ' + (i + 1);
    const d = document.createElement('span');
    d.className = 'duree';
    d.textContent = c.clip.duration.toFixed(2) + ' s' + (c.source ? ' · ' + c.source : '');
    li.append(cb, nom, d);
    li.onclick = (e) => { if (e.target !== cb) jouerSeul(i); };
    ul.appendChild(li);
  });
  majListe();
}

function majListe() {
  [...$('listeAnims').children].forEach((li, i) => {
    const on = actif.includes(clips[i].action);
    li.classList.toggle('actif', on);
    li.firstChild.checked = on;
  });
}

function reglerAction(a) {
  const mode = $('boucle').value;
  a.setLoop(mode === 'once' ? THREE.LoopOnce : mode === 'pingpong' ? THREE.LoopPingPong : THREE.LoopRepeat, Infinity);
  a.clampWhenFinished = true;
}

function restaurerPose() {
  for (const [o, p, q, s] of poseInitiale) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); }
}

function jouerSeul(i) {
  if (!mixer) return;
  mixer.stopAllAction();
  restaurerPose();
  actif = [];
  ajouterActif(i);
}

function ajouterActif(i) {
  const a = clips[i].action;
  if (actif.includes(a)) return;
  reglerAction(a);
  a.reset().play();
  a.paused = enPause;
  actif.push(a);
  majListe(); majBoutons();
}

function retirerActif(i) {
  const a = clips[i].action;
  a.stop();
  actif = actif.filter((x) => x !== a);
  if (!actif.length) restaurerPose();
  majListe(); majBoutons();
}

function principale() { return actif[0] || null; }

function basculerPause() {
  if (!actif.length) { if (clips.length) jouerSeul(0); return; }
  const a = principale();
  const fini = $('boucle').value === 'once' && a.time >= a.getClip().duration - 1e-4;
  if (fini) { actif.forEach((x) => x.reset().play()); enPause = false; }
  else enPause = !enPause;
  actif.forEach((x) => { x.paused = enPause; });
  majBoutons();
}

function arreter() {
  if (!mixer) return;
  mixer.stopAllAction();
  actif = [];
  restaurerPose();
  majListe(); majBoutons();
}

function allerA(t) {
  for (const a of actif) {
    const d = a.getClip().duration;
    a.time = Math.min(Math.max(t, 0), d);
    if (!a.isRunning() && !a.paused) a.play();
  }
  mixer?.update(0);
}

function pas(n) {
  const a = principale();
  if (!a) return;
  if (!enPause) basculerPause();
  allerA(a.time + n / 30);
}

function majBoutons() {
  $('lecture').textContent = actif.length && !enPause ? '⏸' : '▶';
  const a = principale();
  $('temps').disabled = !a;
  if (!a) { $('affTemps').textContent = '— / —'; $('temps').value = 0; }
}

function majTemps() {
  const a = principale();
  if (!a || glisse) return;
  const d = a.getClip().duration || 1;
  $('temps').value = (a.time / d) * 1000;
  $('affTemps').textContent = fmtT(a.time) + ' / ' + fmtT(d);
}

let glisse = false;
$('temps').addEventListener('pointerdown', () => { glisse = true; if (!enPause) basculerPause(); });
$('temps').addEventListener('pointerup', () => { glisse = false; });
$('temps').addEventListener('input', () => {
  const a = principale();
  if (!a) return;
  const d = a.getClip().duration;
  allerA(($('temps').value / 1000) * d);
  $('affTemps').textContent = fmtT(a.time) + ' / ' + fmtT(d);
});
$('lecture').onclick = basculerPause;
$('arret').onclick = arreter;
$('avant').onclick = () => pas(1);
$('arriere').onclick = () => pas(-1);
$('vitesse').oninput = () => {
  const v = +$('vitesse').value;
  $('affVitesse').textContent = '×' + v.toFixed(2);
  if (mixer) mixer.timeScale = v;
};
$('affVitesse').ondblclick = () => { $('vitesse').value = 1; $('vitesse').oninput(); };
$('boucle').onchange = () => actif.forEach((a) => { reglerAction(a); if ($('boucle').value !== 'once' && !a.isRunning()) { a.reset().play(); a.paused = enPause; } });
$('tout').onclick = () => { if (!mixer) return; mixer.stopAllAction(); actif = []; clips.forEach((_, i) => ajouterActif(i)); };

// ---------- Options d'affichage ----------
function appliquerFilDeFer() {
  const on = $('optFil').checked;
  modele?.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) m.wireframe = on; });
}
$('optFil').onchange = appliquerFilDeFer;
$('optGrille').onchange = () => { grille.visible = $('optGrille').checked; };
$('optAxes').onchange = () => { axes.visible = $('optAxes').checked; };
$('optSquelette').onchange = () => { if (squelette) squelette.visible = $('optSquelette').checked; };
$('optOmbre').onchange = () => { sun.castShadow = sol.visible = $('optOmbre').checked; };
$('optEnv').onchange = () => { scene.environment = $('optEnv').checked ? envTex : null; };
$('optRotation').onchange = () => { controls.autoRotate = $('optRotation').checked; };
$('lumiere').oninput = () => {
  const v = +$('lumiere').value;
  renderer.toneMappingExposure = v;
  $('affLumiere').textContent = v.toFixed(2);
};
$('fond').oninput = () => { scene.background = new THREE.Color($('fond').value); document.body.style.background = $('fond').value; };
scene.background = new THREE.Color($('fond').value);

$('cadrer').onclick = () => cadrer(false);
$('vFace').onclick = () => modele && vueDepuis(new THREE.Vector3(0, 0, 1));
$('vDos').onclick = () => modele && vueDepuis(new THREE.Vector3(0, 0, -1));
$('vCote').onclick = () => modele && vueDepuis(new THREE.Vector3(1, 0, 0));
$('vDessus').onclick = () => modele && vueDepuis(new THREE.Vector3(0, 1, 0.0001));
$('capture').onclick = () => {
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.href = renderer.domElement.toDataURL('image/png');
  a.download = ($('nomFichier').textContent || 'apercu').replace(/\.[^.]+$/, '') + '.png';
  a.click();
};

// ---------- Fichiers ----------
$('ouvrir').onclick = $('ouvrir2').onclick = () => $('choix').click();
$('choix').onchange = () => { if ($('choix').files.length) ouvrirFichiers($('choix').files, false); $('choix').value = ''; };
$('ajoutAnim').onclick = () => $('choixAnim').click();
$('choixAnim').onchange = () => { if ($('choixAnim').files.length) ouvrirFichiers($('choixAnim').files, true); $('choixAnim').value = ''; };
$('accueil').onclick = () => $('choix').click();

let profondeur = 0;
addEventListener('dragenter', (e) => { e.preventDefault(); profondeur++; document.body.classList.add('survol'); });
addEventListener('dragleave', () => { if (--profondeur <= 0) { profondeur = 0; document.body.classList.remove('survol'); } });
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => {
  e.preventDefault();
  profondeur = 0;
  document.body.classList.remove('survol');
  const f = e.dataTransfer.files;
  if (f.length) ouvrirFichiers(f, e.shiftKey && !!modele);
});

// ---------- Clavier ----------
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.target.tagName === 'SELECT') return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); basculerPause(); }
  else if (k === 'arrowright') { e.preventDefault(); pas(1); }
  else if (k === 'arrowleft') { e.preventDefault(); pas(-1); }
  else if (k === 'arrowup' || k === 'arrowdown') {
    e.preventDefault();
    if (!clips.length) return;
    const i = clips.findIndex((c) => c.action === principale());
    jouerSeul(((i < 0 ? 0 : i) + (k === 'arrowdown' ? 1 : -1) + clips.length) % clips.length);
  }
  else if (k === 'pagedown' || k === 'tab') { e.preventDefault(); changerFichier(e.shiftKey ? -1 : 1); }
  else if (k === 'pageup') { e.preventDefault(); changerFichier(-1); }
  else if (k === 'f') cadrer(false);
  else if (k === 'g') { $('optGrille').click(); }
  else if (k === 'k') { $('optSquelette').click(); }
  else if (k === 'w') { $('optFil').click(); }
  else if (k === 'o') { $('ouvrir').click(); }
  else if (k === 'h') { document.body.classList.toggle('sansPanneau'); }
});

// ---------- Boucle ----------
function redim() {
  const w = $('vue').clientWidth, h = $('vue').clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(redim).observe($('vue'));
redim();

renderer.setAnimationLoop(() => {
  const dt = Math.min(horloge.getDelta(), 0.1);
  if (mixer) mixer.update(dt);
  controls.update();
  majTemps();
  renderer.render(scene, camera);
});

// ?url=modele.glb (version en ligne)
const p = new URLSearchParams(location.search).get('url');
if (p) ouvrirURL(p);
window.__visionneuse = { ouvrirFichiers, ouvrirURL, get clips() { return clips; }, get modele() { return modele; }, renderer, scene, camera };
