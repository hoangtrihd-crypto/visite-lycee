// v30 (anh LE) : chiếu YouTube lên phông sân khấu.
// YouTube không cho lấy hình video để vẽ vào cảnh 3D. Nên đặt thẳng trình phát chính thức của họ lên trên khung hình,
// rồi bóp phối cảnh (matrix3d) cho khớp đúng bốn góc của phông : đi lại, quay đầu thì video vẫn dính vào phông.
// Theo luật của YouTube : không che trình phát, không sửa nó, chỉ tự chạy khi đang nhìn thấy.
import * as THREE from 'three';
const W = 960, H = 540;
let api = null;
const napApi = () => api ||= (async () => {
  if (!window.YT?.Player) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onload = ok; s.onerror = () => ko(Error('mang')); document.head.append(s); });
  for (let i = 0; i < 100 && !window.YT?.Player; i++) await new Promise(r => setTimeout(r, 80));
  if (!window.YT?.Player) throw Error('mang');
})().catch(e => { api = null; throw e; });

// goc = [trên trái, trên phải, dưới trái] của phông, nhìn từ phía khán giả (Vector3 trong cảnh)
export function taoYT({ camera, canvas, goc }) {
  const [A, B, C] = goc, U = B.clone().sub(A).divideScalar(W), V = C.clone().sub(A).divideScalar(H), mat = new THREE.Vector3().crossVectors(V, U).normalize();
  const hop = document.createElement('div'); hop.id = 'skYt'; hop.style.cssText = `display:none;position:fixed;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;z-index:3;background:#000`; document.body.append(hop);
  hop.addEventListener('pointerleave', () => { if (document.activeElement?.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); } });   // trả bàn phím lại cho game
  let y = null, luot = 0; const m = new THREE.Matrix4(), a = new THREE.Vector4(), u = new THREE.Vector4(), v = new THREE.Vector4(), p = new THREE.Vector3();
  function tat() { luot++; try { y?.destroy(); } catch {} y = null; hop.textContent = ''; hop.style.display = 'none'; }
  async function chieu(id, giay, { tuChay = true, khiLoi, khiHet } = {}) {
    tat(); const l = luot; hop.style.display = 'block'; await napApi(); if (l !== luot) return; const d = document.createElement('div'); hop.append(d);
    y = new YT.Player(d, { width: W, height: H, videoId: id, playerVars: { playsinline: 1, rel: 0, start: giay | 0, autoplay: 0 }, events: {
      onReady: e => { if (l === luot && tuChay) e.target.playVideo(); }, onError: e => { if (l === luot) { tat(); khiLoi?.([101, 150].includes(e.data) ? 'cam' : 'hong'); } }, onStateChange: e => { if (l === luot && e.data === 0) khiHet?.(); } } });
  }
  function image(an) {   // gọi sau khi máy quay đã đặt xong
    if (hop.style.display === 'none') return; const r = canvas.getBoundingClientRect();
    m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert());
    a.set(A.x, A.y, A.z, 1).applyMatrix4(m); u.set(U.x, U.y, U.z, 0).applyMatrix4(m); v.set(V.x, V.y, V.z, 0).applyMatrix4(m);
    const thay = !an && camera.getWorldPosition(p).sub(A).dot(mat) > 0 && [[0, 0], [W, 0], [0, H], [W, H]].every(([i, j]) => a.w + u.w * i + v.w * j > 1);
    hop.style.visibility = thay ? 'visible' : 'hidden'; if (!thay) return;
    const X = q => (q.x + q.w) / 2 * r.width + r.left * q.w, Y = q => (q.w - q.y) / 2 * r.height + r.top * q.w, k = a.w;   // chia cho a.w để số gọn
    hop.style.transform = `matrix3d(${[X(u), Y(u), 0, u.w, X(v), Y(v), 0, v.w, 0, 0, k, 0, X(a), Y(a), 0, a.w].map(n => (n / k).toFixed(9)).join(',')})`;
  }
  return { chieu, tat, image, dung() { if (!y?.getPlayerState) return; y.getPlayerState() === 1 ? y.pauseVideo() : y.playVideo(); }, get co() { return hop.style.display !== 'none'; }, get may() { return y; }, hop };
}
