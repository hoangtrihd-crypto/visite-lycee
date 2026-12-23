// v28 (anh LE) : hai trụ cổng trường, dựng lại theo ảnh cũ (outils/tru_cong.py), thay hai khối trơn của map CS.
// Ánh sáng 7 h tính sẵn cho từng trụ (outils/tru_cong_anh_sang.py) : tru_*_d.jpg = nắng trực tiếp, tru_*_i.jpg = trời + dội lại ;
// atlas lightmap của map (cong/lm_*.jpg) cũng được sửa quanh cổng cho bóng đổ khớp với trụ mới.
import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';

const G = await new Promise(r => { const f = () => window.__game ? r(window.__game) : setTimeout(f, 200); f(); });
const M = 39.37;
const TRU = [['tru_trai', 1104, 564, 22], ['tru_phai', 1104, 808, 22]];   // gốc : mặt trước (phía đường), mép nam, mặt đất
const gl = new GLTFLoader(), tl = new THREE.TextureLoader();
async function lm(f, truc) {
  const t = await tl.loadAsync('../v28/cong/' + f); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
  if (truc) { t.format = THREE.RedFormat; t.colorSpace = THREE.NoColorSpace; } else t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
await Promise.all(TRU.map(async ([ten, x, y, z]) => {
  const [m, d, i] = await Promise.all([gl.loadAsync('../v28/cong/' + ten + '.glb'), lm(ten + '_d.jpg', true), lm(ten + '_i.jpg', false)]);
  m.scene.traverse(o => {
    if (!o.isMesh) return;
    o.geometry.setAttribute('lmuv', o.geometry.attributes.uv);
    const map = o.material.map; map.anisotropy = Math.min(8, G.renderer.capabilities.getMaxAnisotropy());
    o.material = G.lmMaterial(map, false, null, { dA: { value: d }, dB: { value: d }, iA: { value: i }, iB: { value: i } });
    o.material.customProgramCacheKey = () => 'truCong';
  });
  const g = m.scene; g.name = ten; g.scale.setScalar(M); g.rotation.y = Math.PI / 2;   // glTF +Z (mặt trước) -> +X (đông, phía đường)
  g.position.copy(G.H2T(x, y, z)); G.world.add(g);
}));
window.__truCong = true;
