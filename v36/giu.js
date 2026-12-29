// v24 (anh LE) : bấm giữ một điểm trên màn hình → hiện những việc làm được ở đó.
// Chuột tự do hoặc ngón tay : điểm đang bấm ; chuột đang khóa (nhìn quanh) : dấu + giữa màn hình.
// Kỉ niệm thì chỗ nào cũng để lại được ; các file khác thêm vật bấm được bằng GIU.them({ cham(tia) → khoảng cách | null, muc() → [{ nhan, lam }] })
// (ghe_da.js : ghế đá, bảng, bàn). Tọa độ của tia : Three.js, đơn vị Hammer.
const CHO = 120, GIU_MS = 520, LECH = 12, XA = 10 * 39.37;   // vòng tròn hiện sau 120 ms, menu sau 520 ms ; quá 12 px là đang kéo ; xa nhất 10 m

export function initGiu(ctx) {
  const { THREE, canvas, camera, trace, P } = ctx;
  const $ = id => document.getElementById(id);
  const menu = $('giuMenu'), vong = $('giuVong');
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v = new THREE.Vector3();
  const vat = [];
  const ngon = new Set();          // các ngón đang chạm
  let bam = null, vua = false, khoa = false;

  // ---------- vật ở điểm (x, y) của màn hình ----------
  function tim(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld(true); ray.setFromCamera(ndc, camera);
    const { origin: o, direction: d } = ray.ray;
    const s = [o.x, -o.z, o.y], e = [o.x + d.x * XA, -(o.z + d.z * XA), o.y + d.y * XA];
    const t = trace(s, e, [0, 0, 0]);
    const tMur = t.frac * XA + 6;   // vật nằm sau tường thì không bấm được
    const muc = [];
    const uid = ctx.nguoi(ndc.x, ndc.y);
    if (uid) muc.push({ nhan: `💬 ${ctx.tenNguoi(uid) || 'Bạn này'} : nhắn tin, mời chơi`, lam: () => ctx.moNguoi(uid) });
    let gan = null, dGan = tMur;
    for (const o2 of ctx.souvenirs) {
      if (ray.ray.distanceToPoint(o2.orb.getWorldPosition(v)) > 16) continue;
      const k = v.distanceTo(o); if (k < dGan) { dGan = k; gan = o2; }
    }
    if (gan) muc.push({ nhan: `💌 Mở kỉ niệm « ${gan.s.titre || 'Kỷ niệm'} »`, lam: () => ctx.showSouvenir(gan.s) });
    let m = null, dm = tMur;
    for (const x of vat) { const k = x.cham(ray.ray); if (k !== null && k < dm) { dm = k; m = x; } }
    if (m) muc.push(...m.muc());
    // chỗ trên mặt đất : điểm chạm, hoặc chân tường (lùi ra 20 đơn vị)
    let sol = null;
    if (t.frac < 1) {
      const p = t.n[2] > 0.7 ? t.end : [t.end[0] + t.n[0] * 20, t.end[1] + t.n[1] * 20, t.end[2]];
      const b = trace([p[0], p[1], p[2] + 4], [p[0], p[1], p[2] - 400], [0, 0, 0]);
      if (b.frac < 1 && !b.start && b.n[2] > 0.7) sol = { x: Math.round(b.end[0]), y: Math.round(b.end[1]), z: Math.round(b.end[2]) };
    }
    if (sol && ctx.banCo(v.set(sol.x, sol.z, -sol.y))) muc.push({ nhan: '♟ Ngồi lại bàn cờ', lam: ctx.ngoiCo });
    muc.push({ nhan: '💌 Để lại kỉ niệm ở đây', lam: () => ctx.newSouvenir(sol) });
    return muc;
  }

  // ---------- menu ----------
  function dong(reprendre = true) {
    if (!menu.classList.contains('on')) return;
    menu.classList.remove('on');
    if (reprendre && khoa) ctx.reprendreSouris();
    khoa = false;
  }
  function mo(x, y) {
    const muc = tim(x, y);
    menu.textContent = '';
    for (const m of muc) {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.textContent = m.nhan;
      b.addEventListener('click', () => { const k = khoa; dong(false); m.lam(); if (k) ctx.reprendreSouris(); });   // reprendreSouris không làm gì nếu một cửa sổ vừa mở
      menu.appendChild(b);
    }
    khoa = !!document.pointerLockElement; ctx.libererSouris(); ctx.arreterMarche();
    menu.classList.add('on');
    const w = menu.offsetWidth, h = menu.offsetHeight;
    menu.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px';
    menu.style.top = Math.max(8, y - h - 24 > 8 ? y - h - 24 : Math.min(innerHeight - h - 8, y + 28)) + 'px';   // phía trên ngón tay, khỏi bị che
  }

  // ---------- bấm giữ ----------
  function huy() { if (!bam) return; clearTimeout(bam.t1); clearTimeout(bam.t2); bam = null; vong.classList.remove('on'); }
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') ngon.add(e.pointerId);
    vua = false;
    if (menu.classList.contains('on')) { dong(); return; }
    huy();
    if (window.__chi || e.button !== 0 || ngon.size > 1 || !ctx.duoc()) return;
    const l = document.pointerLockElement === canvas;
    const x = l ? innerWidth / 2 : e.clientX, y = l ? innerHeight / 2 : e.clientY;
    bam = { id: e.pointerId, x, y, d: 0, l };
    bam.t1 = setTimeout(() => { vong.style.left = x + 'px'; vong.style.top = y + 'px'; vong.classList.add('on'); }, CHO);
    bam.t2 = setTimeout(() => { huy(); if (!ctx.duoc()) return; vua = true; navigator.vibrate?.(15); mo(x, y); }, GIU_MS);
  });
  addEventListener('pointermove', e => {
    if (!bam || e.pointerId !== bam.id) return;
    bam.d = bam.l ? bam.d + Math.hypot(e.movementX, e.movementY) : Math.hypot(e.clientX - bam.x, e.clientY - bam.y);
    if (bam.d > LECH) huy();
  });
  const fin = e => { ngon.delete(e.pointerId); if (bam?.id === e.pointerId) huy(); };
  addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  addEventListener('blur', () => { huy(); ngon.clear(); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());   // Android : giữ lâu không mở menu của trình duyệt
  addEventListener('pointerdown', e => { if (e.target !== canvas && !menu.contains(e.target)) dong(false); }, true);
  addEventListener('keydown', () => dong(false));   // đi tiếp hoặc bấm phím khác : đóng

  return { them: x => vat.push(x), tim, mo, dong, get vua() { return vua; } };   // vua : vừa bấm giữ xong (nhấc tay lên không tính là chạm vào người, xem multi.js)
}
