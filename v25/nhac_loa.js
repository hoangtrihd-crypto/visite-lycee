// v25 : loa sắt (loa phóng thanh) treo trên tháp gạch đỏ, quay ra sân cột cờ. Dựng bằng code, đơn vị mét.
import * as THREE from 'three';
const M = 39.37;
export const LOA = { x: -478, y: 322, z: 318, f: [-0.8, 0.6] };   // Hammer ; f : hướng loa

export function taoLoa() {
  const g = new THREE.Group(); g.name = 'loa_truong';
  const xam = new THREE.MeshLambertMaterial({ color: 0xc9ccc8, side: THREE.DoubleSide }), toi = new THREE.MeshLambertMaterial({ color: 0x4d5254 }), long = new THREE.MeshLambertMaterial({ color: 0x9a9f9d, side: THREE.DoubleSide });
  const dau = new THREE.Group(); g.add(dau);   // trục Z+ : hướng loa
  // miệng loa : loe dần theo hàm mũ, có gờ ở vành
  const hs = []; for (let i = 0; i <= 16; i++) { const t = i / 16; hs.push(new THREE.Vector2(0.045 * Math.exp(t * 2.05), t * 0.42)); }
  const vanh = hs.at(-1); hs.push(new THREE.Vector2(vanh.x + 0.018, vanh.y), new THREE.Vector2(vanh.x + 0.018, vanh.y - 0.02));
  const mieng = new THREE.Mesh(new THREE.LatheGeometry(hs, 40), xam); mieng.rotation.x = Math.PI / 2; dau.add(mieng);
  // lõi giữa miệng (loa gập) và củ loa phía sau
  const loi = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.3], [0.05, 0.28], [0.085, 0.2], [0.09, 0.1], [0.05, 0.02]].map(p => new THREE.Vector2(...p)), 28), long); loi.rotation.x = Math.PI / 2; dau.add(loi);
  const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.17, 28), toi); cu.rotation.x = Math.PI / 2; cu.position.z = -0.08; dau.add(cu);
  const nap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.095, 0.03, 28), toi); nap.rotation.x = -Math.PI / 2; nap.position.z = -0.18; dau.add(nap);
  // càng chữ U + tay đỡ vào tường
  const cang = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 24, Math.PI), toi); cang.rotation.z = Math.PI; cang.position.z = 0.02; dau.add(cang);
  dau.rotation.x = 0.2;   // cúi xuống sân
  const tay = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 12), toi); tay.rotation.x = Math.PI / 2; tay.position.set(0, -0.17, -0.22); g.add(tay);
  g.userData.dau = dau;
  g.scale.setScalar(M * 1.5);   // hơi to hơn thật để từ giữa sân vẫn nhìn ra
  g.position.set(LOA.x, LOA.z, -LOA.y); g.rotation.y = Math.atan2(LOA.f[0], -LOA.f[1]);
  // nốt nhạc bay ra khi đang phát
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const c = cv.getContext('2d');
  c.font = '54px "Segoe UI Symbol","Noto Sans Symbols2","Noto Music",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe08a'; c.strokeStyle = '#5a3a10'; c.lineWidth = 5; c.lineJoin = 'round';
  ['♪', '♫'].forEach((k, i) => { c.strokeText(k, 32 + i * 64, 34); c.fillText(k, 32 + i * 64, 34); });
  const not = [];
  for (let i = 0; i < 5; i++) {
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(0.5, 1); t.offset.x = (i % 2) * 0.5;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; g.add(s); not.push(s);
  }
  g.userData.image = (t, chay) => {
    const nhip = chay ? 1 + 0.025 * Math.max(0, Math.sin(t * 12)) : 1; dau.scale.set(nhip, nhip, 1);
    not.forEach((s, i) => {
      s.visible = chay; if (!chay) return;
      const p = (t * 0.28 + i / not.length) % 1;
      s.position.set(Math.sin(p * 7 + i * 2) * 0.22 * (0.3 + p), 0.05 + p * 0.75, 0.45 + p * 1.1);
      s.scale.setScalar(0.16 + p * 0.2); s.material.opacity = Math.min(1, p * 6) * (1 - p) ** 0.7;
    });
  };
  return g;
}
