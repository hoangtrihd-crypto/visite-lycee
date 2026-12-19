// Visionneuse de cây liễu (hors ligne) : ouvrir des .glb, vent nhẹ / mạnh / tự động.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const $ = id => document.getElementById(id);
const r = new THREE.WebGLRenderer({ antialias: true });
r.setPixelRatio(Math.min(2, devicePixelRatio)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
$('vue').appendChild(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(0xa9c8e6); s.fog = new THREE.Fog(0xa9c8e6, 60, 160);
s.add(new THREE.HemisphereLight(0xcfe3ff, 0x4a5a30, 1.3));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.position.set(-12, 18, 8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); s.add(sun);
// bãi cỏ (x < 2,5 m), bờ kè, mặt hồ à -1 m (côté +X)
const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x6f8f45, roughness: 1 }));
g.rotation.x = -Math.PI / 2; g.position.x = 2.5 - 40; g.receiveShadow = true; s.add(g);
const ke = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1, 80), new THREE.MeshStandardMaterial({ color: 0x9a958a }));
ke.position.set(2.7, -0.5, 0); s.add(ke);
const lac = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x52707a, roughness: 0.15, metalness: 0.2 }));
lac.rotation.x = -Math.PI / 2; lac.position.set(2.9 + 40, -1, 0); s.add(lac);
const nguoi = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.2, 4, 8), new THREE.MeshStandardMaterial({ color: 0x2e4a7a }));
nguoi.position.set(-3, 0.83, 4); nguoi.castShadow = true; s.add(nguoi);
const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400); cam.position.set(-18, 4, 14);
const ctl = new OrbitControls(cam, r.domElement); ctl.target.set(0, 5, 0); ctl.update();
function taille() { const w = innerWidth, h = innerHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', taille); taille();

const LD = new GLTFLoader(); LD.setMeshoptDecoder(MeshoptDecoder);
const fichiers = new Map(); let arbre = null, mixer = null, nhe = null, manh = null;
let mode = 'auto', prochain = 0, finRafale = 0, enRafale = false;
function fondu(a, b, d) { if (!a || !b) return; b.enabled = true; b.setEffectiveWeight(1); b.play(); a.crossFadeTo(b, d, false); }
function charger(nom) {
  const f = fichiers.get(nom); if (!f) return;
  const url = URL.createObjectURL(f);
  LD.load(url, gl => {
    URL.revokeObjectURL(url);
    if (arbre) s.remove(arbre);
    arbre = gl.scene; let tris = 0;
    arbre.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
    s.add(arbre);
    const b = new THREE.Box3().setFromObject(arbre), t = b.getSize(new THREE.Vector3());
    mixer = new THREE.AnimationMixer(arbre); nhe = manh = null;
    for (const c of gl.animations) { const a = mixer.clipAction(c); if (/manh/.test(c.name)) manh = a; else if (/nhe|vent/.test(c.name)) nhe = a; }
    if (nhe) { nhe.play(); if (manh) { manh.play(); manh.setEffectiveWeight(0); } }
    enRafale = false; prochain = performance.now() / 1000 + 10;
    $('info').textContent = `${nom} · ${Math.round(tris).toLocaleString('vi')} tam giác · cao ${t.y.toFixed(1)} m, rộng ${t.x.toFixed(1)} × ${t.z.toFixed(1)} m · ` +
      (gl.animations.length ? 'chuyển động: ' + gl.animations.map(c => c.name).join(', ') : 'không có chuyển động');
  }, undefined, e => { $('info').textContent = 'Không mở được ' + nom + ' : ' + e.message; });
}
function ajouter(liste) {
  for (const f of liste) if (/\.glb$/i.test(f.name)) fichiers.set(f.name, f);
  const sel = $('liste'); sel.innerHTML = '';
  for (const n of [...fichiers.keys()].sort()) { const o = document.createElement('option'); o.value = o.textContent = n; sel.appendChild(o); }
  if (liste.length) { sel.value = [...liste].find(f => /\.glb$/i.test(f.name))?.name || sel.value; charger(sel.value); }
}
$('ouvrir').addEventListener('change', e => ajouter(e.target.files));
$('liste').addEventListener('change', e => charger(e.target.value));
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); ajouter(e.dataTransfer.files); });
for (const m of ['nhe', 'manh', 'auto', 'tat']) $(m).addEventListener('click', () => {
  mode = m; document.querySelectorAll('#gio button').forEach(b => b.classList.toggle('actif', b.id === m));
  if (!nhe) return;
  if (m === 'tat') { mixer.timeScale = 0; return; } mixer.timeScale = 1;
  const veut = m === 'manh';
  if (veut !== enRafale && manh) { veut ? fondu(nhe, manh, 1.5) : fondu(manh, nhe, 2); enRafale = veut; }
  prochain = performance.now() / 1000 + 8;
});
const horloge = new THREE.Clock();
r.setAnimationLoop(() => {
  const dt = horloge.getDelta(), t = performance.now() / 1000;
  if (mode === 'auto' && nhe && manh) {   // gió nhẹ liên tục, thỉnh thoảng một cơn mạnh 5-8 s
    if (!enRafale && t > prochain) { fondu(nhe, manh, 1.5); enRafale = true; finRafale = t + 5 + Math.random() * 3; }
    else if (enRafale && t > finRafale) { fondu(manh, nhe, 2.5); enRafale = false; prochain = t + 12 + Math.random() * 13; }
  }
  $('etat').textContent = mode === 'auto' ? (enRafale ? 'đang có gió mạnh' : 'gió nhẹ') : '';
  if (mixer) mixer.update(dt);
  ctl.update(); r.render(s, cam);
});
