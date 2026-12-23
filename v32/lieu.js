// v14 : cây liễu dọc bờ hồ trước trường (GLB nhẹ ~6k tam giác, có gió), vị trí do outils/bo_ho.py ghi vào lieu.json.
// Les arbres sont en mètres (Y en haut) ; la map est en unités Hammer (1 m ≈ 39,37 u), repère Three = (x, z, -y).
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import * as SkeletonUtils from '../lib/addons/SkeletonUtils.js';

const M = 39.37;
const G = await new Promise(r => { const f = () => window.__game ? r(window.__game) : setTimeout(f, 200); f(); });
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
const places = await fetch('lieu.json').then(r => r.json());
const noms = [...new Set(places.map(p => p.f))];
const modeles = Object.fromEntries(await Promise.all(noms.map(async f => [f, await L.loadAsync('../v14/cay/' + f + '.glb')])));

// bản ít mặt (cây xa hơn 20 m) : on garde ~40 % des rubans de feuilles (composantes connexes), tronc inchangé
const LOD_R = 20 * M;
function allege(geo, garde = 0.4) {
  const idx = geo.index.array, nv = geo.attributes.position.count, par = new Int32Array(nv).map((_, i) => i);
  const f = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  for (let t = 0; t < idx.length; t += 3) { const a = f(idx[t]); par[f(idx[t + 1])] = a; par[f(idx[t + 2])] = a; }
  const choix = new Map(); let graine = 7;
  const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let t = 0; t < idx.length; t += 3) {
    const r = f(idx[t]); if (!choix.has(r)) choix.set(r, alea() < garde);
    if (choix.get(r)) out.push(idx[t], idx[t + 1], idx[t + 2]);
  }
  const g = new THREE.BufferGeometry();
  for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
  g.setIndex(out); g.boundingSphere = geo.boundingSphere; return g;
}
const LOIN = {};
for (const f of noms) {
  const sc = SkeletonUtils.clone(modeles[f].scene);
  sc.traverse(m => { if (m.isMesh && m.material.alphaTest > 0 && m.geometry.index) m.geometry = allege(m.geometry); });
  LOIN[f] = sc;
}
// v31 : lá liễu nhìn từ xa không bị rụng hết : ảnh lá thu nhỏ (mipmap) làm alpha loãng dần, bù lại theo mức thu nhỏ
function laXa(m) {
  if (m.userData.laXa) return; m.userData.laXa = true;
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `#ifdef USE_MAP
    { vec2 q = vMapUv * vec2(textureSize(map, 0)), a = dFdx(q), b = dFdy(q); diffuseColor.a *= 1.0 + 0.27 * max(0.0, 0.5 * log2(max(dot(a, a), dot(b, b)))); }
    #endif
    #include <alphatest_fragment>`); };
}
const groupe = new THREE.Group(); groupe.name = 'cay_lieu';
const arbres = [];
function version(gl, scene, p) {
  const o = SkeletonUtils.clone(scene);
  o.scale.setScalar(M * p.s); o.rotation.y = p.yaw * Math.PI / 180;
  o.position.set(p.x, p.z - 2, -p.y);                    // un peu enfoncé : pas de pied qui flotte
  // thân cây Tripo : vật liệu « kim loại » trong GLB → đen khi không có envMap
  o.traverse(m => { if (m.isMesh) { m.frustumCulled = false; if (m.material.alphaTest > 0) laXa(m.material); if (m.material.metalness > 0) m.material.metalness = 0; } });
  groupe.add(o);
  const mixer = new THREE.AnimationMixer(o);
  const nhe = gl.animations.find(a => /nhe|vent/.test(a.name)), manh = gl.animations.find(a => /manh/.test(a.name));
  const an = nhe && mixer.clipAction(nhe), am = manh && mixer.clipAction(manh), t0 = Math.random();
  if (an) { an.play(); an.time = t0 * nhe.duration; }
  if (am) { am.play(); am.time = t0 * manh.duration; am.setEffectiveWeight(0); }
  o.updateMatrixWorld(true);
  return { o, mixer, an, am };
}
for (const p of places) {
  const gl = modeles[p.f], pres = version(gl, gl.scene, p), loin = version(gl, LOIN[p.f], p);
  const sph = new THREE.Box3().setFromObject(pres.o).getBoundingSphere(new THREE.Sphere()); sph.radius *= 1.15;
  const pied = pres.o.position.clone(); pied.y += 4 * M;      // centre du tronc, à hauteur d'homme
  arbres.push({ pres, loin, cur: pres, sph, pied });
}
G.world.parent.add(groupe);

// gió nhẹ liên tục, thỉnh thoảng một cơn mạnh 5-8 s (đến từ phía hồ, +X)
let raf = 0, prochain = performance.now() / 1000 + 12, fin = 0, debut = 0;
const clock = new THREE.Clock(), cam = new THREE.Vector3(), frus = new THREE.Frustum(), mat = new THREE.Matrix4(), LOIN_MAX = 250 * M;
addEventListener('frame', () => {
  const dt = Math.min(clock.getDelta(), 0.1), t = performance.now() / 1000;
  if (!groupe.visible) return;   // cây tắt (Cài đặt → Hiệu năng) : khỏi tính gió
  G.camera.getWorldPosition(cam);
  G.camera.updateMatrixWorld(); mat.multiplyMatrices(G.camera.projectionMatrix, G.camera.matrixWorldInverse); frus.setFromProjectionMatrix(mat);
  if (!raf && t > prochain) { raf = 1; debut = t; fin = t + 5 + Math.random() * 3; }
  if (raf && t > fin) { raf = 0; prochain = t + 12 + Math.random() * 13; }
  for (const a0 of arbres) {
    const d = a0.sph.center.distanceTo(cam);
    // vẫn vẽ cây ngoài khung hình nếu gần (bóng phản chiếu trên mặt hồ)
    const vu = d - a0.sph.radius < LOIN_MAX && (d < 40 * M || frus.intersectsSphere(a0.sph));
    a0.cur = a0.pied.distanceTo(cam) < (window.__lod?.uLodR.value ?? LOD_R) ? a0.pres : a0.loin;   // khoảng cách chỉnh trong Cài đặt
    a0.pres.o.visible = vu && a0.cur === a0.pres; a0.loin.o.visible = vu && a0.cur === a0.loin;
    if (!vu) continue;
    const a = a0.cur;
    const cible = raf && t > debut + (3000 - a.o.position.x) / 1500 ? 1 : 0;
    if (a.am) { const k = THREE.MathUtils.damp(a.am.getEffectiveWeight(), cible, 1.2, dt); a.am.setEffectiveWeight(k); a.an.setEffectiveWeight(1 - k); }
    if (d < 120 * M) a.mixer.update(dt);
    else { a.acc = (a.acc || 0) + dt; if (a.acc > 0.25) { a.mixer.update(a.acc); a.acc = 0; } }
  }
});
window.__lieu = { groupe, arbres };
