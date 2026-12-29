// Máy tính : di chuột là quay đầu, như trong bản đồ (game.js lo phần quay khi chuột đã khóa).
// Trình duyệt chỉ cho khóa chuột sau một cú bấm : bấm vào cảnh, hoặc nút « Chạm để nghe nhạc », hoặc « Ẩn » bảng.
export function ganChuot({ canvas, duoc }) {
  const cam = matchMedia('(pointer:coarse)'), laChuot = e => (e.pointerType ? e.pointerType === 'mouse' : !cam.matches), dang = () => document.pointerLockElement === canvas;
  const khoa = () => { if (!duoc() || dang() || !canvas.requestPointerLock) return; try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {} };
  addEventListener('click', e => { if (laChuot(e) && (e.target === canvas || e.target.closest?.('#chiNghe,#moNghe,#skAn'))) khoa(); });
  window.__chuot = () => (dang() ? document.exitPointerLock() : khoa());   // phím Alt
  let loi = null;
  const goi = () => { if (dang() || cam.matches || !duoc()) return; loi = document.createElement('div'); loi.textContent = '🖱 Bấm vào màn hình rồi di chuột để nhìn quanh'; loi.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:20;padding:8px 16px;border-radius:12px;background:#0a0e28cc;color:#fff;font-size:15px;pointer-events:none'; document.body.append(loi); setTimeout(() => loi.remove(), 9000); };
  let luc = 0, dau = false; addEventListener('mousemove', e => { if (dang() && (dau || performance.now() - luc < 80 || Math.abs(e.movementX) + Math.abs(e.movementY) > 400)) { dau = false; e.stopImmediatePropagation(); } }, true);   // cú giật lúc vừa khóa : bỏ
  document.addEventListener('pointerlockchange', () => { luc = performance.now(); dau = dang(); if (dau) loi?.remove(); document.body.classList.toggle('khoaChuot', dang()); });
  const iv = setInterval(() => { if (!window.__som?.xong) return; clearInterval(iv); setTimeout(goi, 1500); }, 300);
}
