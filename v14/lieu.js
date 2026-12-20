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
const modeles = Object.fromEntries(await Promise.all(noms.map(async f => [f, await L.loadAsync('cay/' + f + '.glb')])));

const groupe = new THREE.Group(); groupe.name = 'cay_lieu';
const arbres = [];
for (const p of places) {
  const gl = modeles[p.f], o = SkeletonUtils.clone(gl.scene);
  o.scale.setScalar(M * p.s); o.rotation.y = p.yaw * Math.PI / 180;
  o.position.set(p.x, p.z - 2, -p.y);                    // un peu enfoncé : pas de pied qui flotte
  // thân cây Tripo : vật liệu « kim loại » trong GLB → đen khi không có envMap
  o.traverse(m => { if (m.isMesh) { m.frustumCulled = false; if (m.material.metalness > 0) m.material.metalness = 0; } });
  groupe.add(o);
  const mixer = new THREE.AnimationMixer(o);
  const nhe = gl.animations.find(a => /nhe|vent/.test(a.name)), manh = gl.animations.find(a => /manh/.test(a.name));
  const an = nhe && mixer.clipAction(nhe), am = manh && mixer.clipAction(manh);
  if (an) { an.play(); an.time = Math.random() * nhe.duration; }
  if (am) { am.play(); am.time = Math.random() * manh.duration; am.setEffectiveWeight(0); }
  o.updateMatrixWorld(true);
  const sph = new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere()); sph.radius *= 1.15;
  arbres.push({ o, mixer, an, am, sph });
}
G.world.parent.add(groupe);

// gió nhẹ liên tục, thỉnh thoảng một cơn mạnh 5-8 s (đến từ phía hồ, +X)
let raf = 0, prochain = performance.now() / 1000 + 12, fin = 0, debut = 0;
const clock = new THREE.Clock(), cam = new THREE.Vector3(), frus = new THREE.Frustum(), mat = new THREE.Matrix4(), LOIN = 250 * M;
addEventListener('frame', () => {
  const dt = Math.min(clock.getDelta(), 0.1), t = performance.now() / 1000;
  G.camera.getWorldPosition(cam);
  G.camera.updateMatrixWorld(); mat.multiplyMatrices(G.camera.projectionMatrix, G.camera.matrixWorldInverse); frus.setFromProjectionMatrix(mat);
  if (!raf && t > prochain) { raf = 1; debut = t; fin = t + 5 + Math.random() * 3; }
  if (raf && t > fin) { raf = 0; prochain = t + 12 + Math.random() * 13; }
  for (const a of arbres) {
    const d = a.sph.center.distanceTo(cam);
    // vẫn vẽ cây ngoài khung hình nếu gần (bóng phản chiếu trên mặt hồ)
    a.o.visible = d - a.sph.radius < LOIN && (d < 40 * M || frus.intersectsSphere(a.sph));
    if (!a.o.visible) continue;
    const cible = raf && t > debut + (3000 - a.o.position.x) / 1500 ? 1 : 0;
    if (a.am) { const k = THREE.MathUtils.damp(a.am.getEffectiveWeight(), cible, 1.2, dt); a.am.setEffectiveWeight(k); a.an.setEffectiveWeight(1 - k); }
    if (d < 120 * M) a.mixer.update(dt);
    else { a.acc = (a.acc || 0) + dt; if (a.acc > 0.25) { a.mixer.update(a.acc); a.acc = 0; } }
  }
});
window.__lieu = { groupe, arbres };
