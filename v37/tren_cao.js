// v37 (anh LE) : nhìn cả thành phố từ trên cao. Kéo = di chuyển, lăn chuột / chụm tay = phóng to thu nhỏ, chuột phải / xoay hai ngón = xoay và nghiêng,
// bấm vào một chỗ rồi « Xuống đây » = hạ xuống đúng chỗ đó. Người chơi đứng yên ở chỗ cũ trong lúc nhìn.
import * as THREE from 'three';

const DAT = 24, GAN = 2500, GOC = 45 * Math.PI / 180, RAD = Math.PI / 180;   // GAN : cách mặt đất gần nhất (60 m) ; GOC : góc mở của máy quay
const TRUONG = [-600, 700], HO = [7000, 4500];
const kep = (v, a, b) => Math.max(a, Math.min(b, v));

const CSS = `
#trenCao{position:fixed;inset:0;z-index:5;display:none;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
body.trenCao #trenCao{display:block}#trenCao.keo{cursor:grabbing}
body.trenCao :is(#mChinh,#cot,#btnShow,#touch,#cross,#hud,#tenPho,#poi,#hint,#muEtat,#muVise,#muBansBtn,#muChat,#muXin,#coords,#giuMenu,#ctProche,#btnTS,#thongso){display:none!important}
#tcHinh{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#trenCao button{min-height:44px;padding:0 14px;font-size:15px;background:rgba(20,16,14,.86);border:1px solid #fff4;border-radius:10px;color:#fff;white-space:nowrap}
#trenCao button:hover{background:#54433b}
#tcTren{position:absolute;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));display:flex;gap:8px;flex-wrap:wrap;pointer-events:none}
#tcTren button,#tcPhai button{pointer-events:auto}
#trenCao #tcRa{background:var(--red)}
#tcPhai{position:absolute;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;pointer-events:none}
#trenCao #tcPhai button{width:48px;height:48px;padding:0;font-size:24px;line-height:1;display:grid;place-items:center}
#trenCao #tcPhai #tcNgh{font-size:16px}#tcBac svg{width:26px;height:26px;display:block}
#tcDuoi{position:absolute;left:12px;bottom:calc(16px + env(safe-area-inset-bottom));max-width:calc(100% - 90px);pointer-events:none;font-size:13px;font-weight:600;line-height:1.4;color:#fff;background:rgba(20,16,14,.72);border-radius:8px;padding:6px 10px}
#tcThuoc{display:block;height:6px;border:2px solid #fff;border-top:0;margin-top:3px}
#tcCho{position:absolute;left:0;top:0;display:none;flex-direction:column;align-items:center;pointer-events:none}
#tcCho.on{display:flex}
#tcCho div{pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:6px;background:rgba(20,16,14,.92);border-radius:12px;padding:8px 10px;font-weight:600;font-size:14px;text-align:center;max-width:240px}
#trenCao #tcXuong{background:#2f9d62}
#tcCho::after{content:"";width:3px;height:26px;background:#fff;box-shadow:0 0 0 1px #0008}`;
const HTML = `<canvas id="tcHinh"></canvas>
<div id="tcTren"><button type="button" id="tcRa">✕ Trở lại</button><button type="button" id="tcHet">Cả thành phố</button><button type="button" id="tcTruong">Về trường</button><button type="button" id="tcToi">Chỗ mình đứng</button></div>
<div id="tcPhai"><button type="button" id="tcBac" title="Xoay cho hướng bắc lên trên" aria-label="Hướng bắc lên trên"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l4.5 10h-9z" fill="#ff6a55"/><path d="M12 22l-4.5-10h9z" fill="#fff"/></svg></button>
<button type="button" id="tcNgh" title="Nhìn thẳng xuống / nhìn nghiêng"></button><button type="button" id="tcCong" title="Phóng to (+)" aria-label="Phóng to">+</button><button type="button" id="tcTru" title="Thu nhỏ (−)" aria-label="Thu nhỏ">−</button></div>
<div id="tcDuoi"><div id="tcHd"></div><span id="tcSo"></span><i id="tcThuoc"></i></div>
<div id="tcCho"><div><span id="tcTen"></span><button type="button" id="tcXuong">Xuống đây</button></div></div>`;

export function initTrenCao({ camera, canvas, P, EXT, TPh, trace, FX, LOIN_CAM, duoc, vao, ra, indice, teleporter }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const box = document.createElement('div'); box.id = 'trenCao'; box.innerHTML = HTML; document.body.append(box);
  const $ = id => document.getElementById(id), hinh = $('tcHinh'), ve = hinh.getContext('2d');
  let J = TPh.J; const tay = matchMedia('(pointer:coarse)').matches;
  $('tcHd').textContent = tay ? 'Kéo: di chuyển · chụm hai ngón: phóng to · chạm: chọn chỗ xuống' : 'Kéo: di chuyển · lăn chuột: phóng to · chuột phải: xoay, nghiêng · bấm: chọn chỗ xuống';

  // đường phố, xếp theo tên ; khung bao quanh mọi con đường = « cả thành phố »
  const B = [1e9, 1e9, -1e9, -1e9], PHO = [], TEN = new Map(); let DS = [];
  function xepPho() {   // khi thành phố đã tải
    J = TPh.J;
    for (const [t, r, p] of J.duong) {
      let dai = 0; for (let i = 0; i < p.length; i += 2) { B[0] = Math.min(B[0], p[i]); B[1] = Math.min(B[1], p[i + 1]); B[2] = Math.max(B[2], p[i]); B[3] = Math.max(B[3], p[i + 1]); if (i) dai += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); }
      PHO.push({ ten: J.ten[t] || '', r, p, dai });
    }
    for (const q of PHO) if (q.ten) { const e = TEN.get(q.ten) || { ten: q.ten, dai: 0, r: 0, neo: [] }; e.dai += q.dai; e.r = Math.max(e.r, q.r); TEN.set(q.ten, e);
      let du = 0; for (let i = 0; i + 3 < q.p.length; i += 2) { const dx = q.p[i + 2] - q.p[i], dy = q.p[i + 3] - q.p[i + 1], L = Math.hypot(dx, dy); if (!L) continue; for (let s = Math.min(L / 2, 3000 - du); s < L; s += 4000) e.neo.push([q.p[i] + dx / L * s, q.p[i + 1] + dy / L * s, dx / L, dy / L]); du = (du + L) % 3000; } }
    DS = [...TEN.values()].sort((a, b) => b.dai * b.r - a.dai * a.r);
  }
  if (TPh.J.duong.length) xepPho(); else addEventListener('khu-pho', xepPho, { once: true });

  // c : đang nhìn ; g : muốn nhìn tới (đi dần). x, y : điểm trên mặt đất giữa màn hình ; d : khoảng cách ; q : xoay (độ) ; n : nghiêng (0 = thẳng xuống)
  let on = false, c = { x: 0, y: 0, d: 4000, q: 0, n: 0 }, g = { ...c }, cho = null, sauKhung = '', luc = 0, xuong = null;
  const cao = () => canvas.clientHeight || innerHeight, rong = () => canvas.clientWidth || innerWidth, T2 = Math.tan(GOC / 2);
  const het = () => ({ x: (B[0] + B[2]) / 2, y: (B[1] + B[3]) / 2, d: Math.max((B[3] - B[1]) / 2 / T2, (B[2] - B[0]) / 2 / T2 / (rong() / cao())) * 1.08, q: 0, n: 0 });
  const giu = o => { o.x = kep(o.x, B[0], B[2]); o.y = kep(o.y, B[1], B[3]); o.d = kep(o.d, GAN, het().d * 1.15); o.n = kep(o.n, 0, 70); return o; };
  // máy quay ứng với một trạng thái : vị trí và ba trục
  function may(o) {
    const n = o.n * RAD, q = o.q * RAD, F = [Math.sin(q) * Math.sin(n), Math.cos(q) * Math.sin(n), -Math.cos(n)], R = [Math.cos(q), -Math.sin(q), 0];
    return { p: [o.x - F[0] * o.d, o.y - F[1] * o.d, DAT - F[2] * o.d], F, R, U: [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]] };
  }
  const xuongDat = (o, sx, sy) => {   // điểm trên mặt đất dưới một điểm của màn hình
    const m = may(o), a = (sx / rong() * 2 - 1) * T2 * rong() / cao(), b = (1 - sy / cao() * 2) * T2, D = m.F.map((f, i) => f + m.R[i] * a + m.U[i] * b);
    if (D[2] > -0.05) return null; const k = (DAT - m.p[2]) / D[2]; return [m.p[0] + D[0] * k, m.p[1] + D[1] * k];
  };
  const chieu = (m, x, y, z = DAT) => { const X = x - m.p[0], Y = y - m.p[1], Z = z - m.p[2], s = X * m.F[0] + Y * m.F[1] + Z * m.F[2]; if (s < 50) return null; const k = cao() / 2 / T2 / s; return [rong() / 2 + (X * m.R[0] + Y * m.R[1] + Z * m.R[2]) * k, cao() / 2 - (X * m.U[0] + Y * m.U[1] + Z * m.U[2]) * k]; };
  // phóng to nhưng giữ nguyên chỗ đang trỏ
  function phong(k, sx = rong() / 2, sy = cao() / 2, ngay) {
    const a = xuongDat(g, sx, sy); g.d *= k; giu(g); const b = xuongDat(g, sx, sy); if (a && b) { g.x += a[0] - b[0]; g.y += a[1] - b[1]; } giu(g); if (ngay) c = { ...g };
  }
  const toi = o => { boCho(); const q = o.q ?? g.q; g = giu({ ...g, ...o }); c.q = q + ((c.q - q + 540) % 360 + 360) % 360 - 180; };   // xoay theo đường ngắn

  // chỗ xuống : đúng điểm bấm nếu đứng được trong trường, không thì điểm gần nhất trên đường phố
  const ranh = (x, y) => { const a = [x, y, DAT + EXT[2] + 2]; return !trace(a, a).start; };
  function choDung(x, y) {
    if (x > -1900 && x < 1000 && y > -700 && y < 1600) for (const dz of [0, 16, 40, 80, 120]) { const a = [x, y, DAT + EXT[2] + 2 + dz]; if (!trace(a, a).start) return { x, y, z: a[2], ten: 'Trong trường' }; }
    let hay = 1e18, kq = null;
    for (const q of PHO) for (let i = 0; i + 3 < q.p.length; i += 2) {
      const ax = q.p[i], ay = q.p[i + 1], dx = q.p[i + 2] - ax, dy = q.p[i + 3] - ay, t = kep(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), u = ax + t * dx, v = ay + t * dy, d = Math.hypot(u - x, v - y);
      if (d < hay && ranh(u, v)) { hay = d; kq = { x: u, y: v, z: DAT + EXT[2] + 2, ten: q.ten || 'Đường nhỏ', yaw: Math.atan2(dy, dx) / RAD }; }
    }
    return kq;
  }
  const boCho = () => { cho = null; $('tcCho').classList.remove('on'); };
  function chon(sx, sy) { const a = xuongDat(c, sx, sy); cho = a && choDung(...a); if (!cho) return boCho(); $('tcTen').textContent = cho.ten; $('tcCho').classList.add('on'); sauKhung = ''; }

  // ---------- vẽ tên phố, thước đo ----------
  function veHinh(m) {
    const W = rong(), H = cao(), dp = Math.min(2, devicePixelRatio || 1); if (hinh.width !== Math.round(W * dp) || hinh.height !== Math.round(H * dp)) { hinh.width = Math.round(W * dp); hinh.height = Math.round(H * dp); }
    ve.setTransform(dp, 0, 0, dp, 0, 0); ve.clearRect(0, 0, W, H); const px = H / 2 / T2 / c.d;   // điểm ảnh cho một đơn vị
    // từ xa, mặt đường hẹp hơn một điểm ảnh : kẻ thêm nét cho thấy đường
    if (px < .03) { ve.lineCap = ve.lineJoin = 'round'; const mo = kep((.03 - px) / .015, 0, 1);
      for (const lon of [0, 1]) { ve.beginPath(); for (const q of PHO) { if ((q.r > 170) != lon) continue; let truoc = false; for (let i = 0; i < q.p.length; i += 2) { const s = chieu(m, q.p[i], q.p[i + 1]); if (s && s[0] > -2000 && s[0] < W + 2000 && s[1] > -2000 && s[1] < H + 2000) { truoc ? ve.lineTo(s[0], s[1]) : ve.moveTo(s[0], s[1]); truoc = true; } else truoc = false; } }
        ve.strokeStyle = lon ? `rgba(255,226,140,${.95 * mo})` : `rgba(255,255,255,${.75 * mo})`; ve.lineWidth = Math.max(lon ? 2.2 : 1.1, px * (lon ? 380 : 200)); ve.stroke(); } }
    const da = [], chiem = (x, y, w, h) => { if (da.some(([a, b, e, f]) => Math.abs(a - x) < (e + w) / 2 && Math.abs(b - y) < (f + h) / 2)) return false; da.push([x, y, w, h]); return true; };
    const chu = (s, x, y, a, mau) => { ve.save(); ve.translate(x, y); ve.rotate(a); ve.lineWidth = 4; ve.lineJoin = 'round'; ve.strokeStyle = 'rgba(15,20,25,.85)'; ve.strokeText(s, 0, 0); ve.fillStyle = mau; ve.fillText(s, 0, 0); ve.restore(); };
    ve.textAlign = 'center'; ve.textBaseline = 'middle';
    da.push([W / 2, 40, W, W < 620 ? 150 : 80], [W - 36, H - 130, 72, 260], [150, H - 30, 320, 70]);   // chỗ các nút
    const bang = (s, x, y, mau) => {
      const q = chieu(m, x, y); if (!q || q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) return; ve.font = '700 15px "Be Vietnam Pro",sans-serif'; const w = ve.measureText(s).width;
      ve.fillStyle = mau; ve.beginPath(); ve.arc(q[0], q[1], 6, 0, 7); ve.fill(); ve.lineWidth = 2; ve.strokeStyle = '#fff'; ve.stroke();
      for (const [ox, oy] of [[0, -20], [0, 22], [w / 2 + 14, 0], [-w / 2 - 14, 0]]) if (chiem(q[0] + ox, q[1] + oy, w + 12, 24)) { chu(s, q[0] + ox, q[1] + oy, 0, '#fff'); break; }
    };
    bang('Trường', ...TRUONG, '#d63a2e'); bang('Mình ở đây', P.pos[0], P.pos[1], '#2f7de0');
    if (px > .07) for (const e of TPh.SO) {   // số nhà, khi đã đến gần ; tắt được trong Cài đặt
      if (document.getElementById(e.that ? 'hn-so' : 'hn-ma')?.checked === false) continue;
      const q = chieu(m, e.x, e.y, e.z); if (!q || q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) continue; ve.font = `700 ${e.that ? 14 : 11}px "Be Vietnam Pro",sans-serif`; const w = ve.measureText(e.s).width; if (!chiem(q[0], q[1], w + 8, 16)) continue;
      if (e.that) { ve.fillStyle = '#17479e'; ve.fillRect(q[0] - w / 2 - 4, q[1] - 9, w + 8, 18); ve.fillStyle = '#fff'; ve.fillText(e.s, q[0], q[1] + 1); } else chu(e.s, q[0], q[1], 0, '#ffe9a8');
    }
    { const q = chieu(m, ...HO); if (q && 14000 * px > 90) { ve.font = 'italic 600 14px "Be Vietnam Pro",sans-serif'; if (chiem(q[0], q[1], 120, 24)) chu('Hồ Bạch Đằng', q[0], q[1], 0, '#cfeaff'); } }
    ve.font = '600 13px "Be Vietnam Pro",sans-serif'; let so = 0;
    for (const e of DS) { if (so > (W < 620 ? 16 : 40)) break; const w = e.w ||= ve.measureText(e.ten).width; if (e.dai * px < w * 1.1) continue;
      for (const [x, y, ux, uy] of e.neo) { const a = chieu(m, x, y); if (!a || a[0] < w / 2 || a[0] > W - w / 2 || a[1] < 10 || a[1] > H - 10) continue; const b = chieu(m, x + ux * 200, y + uy * 200); if (!b) continue;
        let k = Math.atan2(b[1] - a[1], b[0] - a[0]); if (k > Math.PI / 2) k -= Math.PI; if (k <= -Math.PI / 2) k += Math.PI; const cs = Math.abs(Math.cos(k)), sn = Math.abs(Math.sin(k));
        if (!chiem(a[0], a[1], w * cs + 18 * sn + 6, w * sn + 18 * cs + 6)) continue; chu(e.ten, a[0], a[1], k, '#fff'); so++; break; } }
    // thước : độ dài tròn, tính ở giữa màn hình
    const met = px * 39.37, muc = [2000, 1000, 500, 200, 100, 50, 20, 10].find(v => v * met < 130) || 10; $('tcSo').textContent = `${muc >= 1000 ? muc / 1000 + ' km' : muc + ' m'}`; $('tcThuoc').style.width = Math.round(muc * met) + 'px';
    if (cho) { const q = chieu(m, cho.x, cho.y); if (q) $('tcCho').style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`; }
    $('tcBac').firstChild.style.transform = `rotate(${-c.q}deg)`; $('tcNgh').textContent = g.n > 5 ? '2D' : '3D';
  }

  // ---------- mỗi khung hình ----------
  const phim = new Set(), cu = {};
  const TC = {
    get on() { return on; }, get d() { return c.d; }, trang: () => c, dich: () => g, choDung, chieu: (x, y) => chieu(may(c), x, y), PHO,
    // trả về false khi không có gì thay đổi : khỏi vẽ lại, đỡ nóng máy
    khung(dt) {
      if (xuong && (xuong.t -= dt) <= 0) { const x = xuong; xuong = null; TC.ra(); teleporter([x.x, x.y, x.z], x.yaw ?? P.yaw); P.pitch = 0; indice(x.ten, 2500); return true; }
      const b = c.d * .9 * dt, q = c.q * RAD; let dx = 0, dy = 0;
      if (phim.has('ArrowUp') || phim.has('KeyW')) dy++; if (phim.has('ArrowDown') || phim.has('KeyS')) dy--; if (phim.has('ArrowRight') || phim.has('KeyD')) dx++; if (phim.has('ArrowLeft') || phim.has('KeyA')) dx--;
      if (dx || dy) { g.x += (dx * Math.cos(q) + dy * Math.sin(q)) * b; g.y += (-dx * Math.sin(q) + dy * Math.cos(q)) * b; giu(g); }
      if (phim.has('+')) phong(Math.exp(-1.6 * dt)); if (phim.has('-')) phong(Math.exp(1.6 * dt));
      const k = 1 - Math.exp(-dt * 7); c.d = Math.exp(Math.log(c.d) + (Math.log(g.d) - Math.log(c.d)) * k); for (const e of ['x', 'y', 'q', 'n']) c[e] += (g[e] - c[e]) * k;
      if (Math.abs(Math.log(g.d / c.d)) < 1e-4 && Math.hypot(g.x - c.x, g.y - c.y) < c.d * 1e-5 && Math.abs(g.q - c.q) + Math.abs(g.n - c.n) < .01) c = { ...g };
      const s = [c.x, c.y, c.d, c.q, c.n, rong(), cao()].join(), gio = performance.now(), doi = s !== sauKhung;
      if (!doi && gio - luc < (c.d < 30000 ? 0 : 500)) return false;   // ở gần còn thấy xe, cây động đậy
      luc = gio; sauKhung = s; const m = may(c);
      camera.fov = 45; camera.near = c.d * (c.d > 20000 ? .2 : .06); camera.far = Math.max(LOIN_CAM, c.d * 8); camera.updateProjectionMatrix();
      TC.m = m; if (doi) veHinh(m); return true;
    },
    datMay(rig, H2T) { const m = TC.m || may(c); rig.rotation.set(0, 0, 0); rig.position.copy(H2T(...m.p)); camera.position.set(0, 0, 0); camera.rotation.set((c.n - 90) * RAD, -c.q * RAD, 0); },
    vao() {
      if (on) return; if (!duoc()) { indice('Đang bận trò chơi hoặc đeo kính: thoát ra rồi hãy nhìn từ trên cao.', 3000); return; }
      vao(); on = true; Object.assign(cu, { fov: camera.fov, near: camera.near, far: camera.far }); document.body.classList.add('trenCao');
      c = giu({ x: P.pos[0], y: P.pos[1], d: GAN, q: 0, n: 0 }); g = giu(het()); xuong = null; boCho(); sauKhung = ''; TC.m = null; phim.clear();
    },
    ra() {
      if (!on) return; on = false; phim.clear(); ngon.clear(); boCho(); xuong = null; document.body.classList.remove('trenCao');
      camera.fov = FX.fov; camera.near = cu.near; camera.far = cu.far; camera.updateProjectionMatrix(); ra();
    },
  };

  // ---------- chuột, ngón tay, phím ----------
  const ngon = new Map(); let keo = null, hai = null, xa = 0;
  const doHai = () => { const [a, b] = [...ngon.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, l: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) / RAD }; };
  const nam = (o, dat, sx, sy) => { const b = xuongDat(o, sx, sy); if (dat && b) { o.x += dat[0] - b[0]; o.y += dat[1] - b[1]; } giu(o); };   // giữ điểm mặt đất dính vào ngón tay
  const batDau = () => { const v = [...ngon.values()]; keo = hai = null; if (v.length === 1) keo = { dat: xuongDat(c, v[0].x, v[0].y), x: v[0].x, y: v[0].y }; else if (v.length === 2) { hai = doHai(); hai.dat = xuongDat(c, hai.x, hai.y); hai.d = c.d; hai.q = c.q; hai.n = c.n; hai.mo = false; } };
  box.addEventListener('pointerdown', e => {
    if (e.target.closest('button,#tcCho div') || xuong) return; e.preventDefault(); try { box.setPointerCapture(e.pointerId); } catch {}
    if (!ngon.size) xa = 0; g = { ...c }; ngon.set(e.pointerId, { x: e.clientX, y: e.clientY, phai: e.button === 2 || e.ctrlKey || e.shiftKey }); if (ngon.size > 1) xa = 99; batDau(); box.classList.add('keo');
  });
  box.addEventListener('pointermove', e => {
    const p = ngon.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; xa += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY;
    if (ngon.size === 1 && p.phai) { c.q += dx * .3; c.n = kep(c.n - dy * .3, 0, 70); g = { ...c }; }
    else if (keo && xa > 6) { nam(c, keo.dat, p.x, p.y); g = { ...c }; }
    else if (hai && ngon.size === 2) {
      const h = doHai(), q = ((h.a - hai.a + 540) % 360 + 360) % 360 - 180; if (Math.abs(q) > 12 && !hai.mo) { hai.mo = true; hai.lech = q; }   // chụm tay hơi lệch thì chưa xoay
      c.d = hai.d * hai.l / h.l; c.q = hai.q - (hai.mo ? q - hai.lech : 0); giu(c); nam(c, hai.dat, h.x, h.y); g = { ...c };
    }
  });
  const nha = e => { const p = ngon.get(e.pointerId); if (!p) return; ngon.delete(e.pointerId); if (!ngon.size) { box.classList.remove('keo'); if (e.type === 'pointerup' && xa <= 6 && !p.phai) chon(p.x, p.y); } batDau(); };
  box.addEventListener('pointerup', nha); box.addEventListener('pointercancel', nha);
  box.addEventListener('contextmenu', e => e.preventDefault());
  box.addEventListener('wheel', e => { e.preventDefault(); phong(Math.exp(kep(e.deltaY * (e.deltaMode ? 33 : 1), -240, 240) * .0018), e.clientX, e.clientY); }, { passive: false });
  const nut = { tcRa: () => TC.ra(), tcHet: () => toi(het()), tcTruong: () => toi({ x: TRUONG[0], y: TRUONG[1], d: 7000, q: 0, n: 45 }), tcToi: () => toi({ x: P.pos[0], y: P.pos[1], d: 6000 }), tcBac: () => toi({ q: 0 }), tcNgh: () => toi({ n: g.n > 5 ? 0 : 55 }), tcCong: () => phong(1 / 1.7), tcTru: () => phong(1.7),
    tcXuong: () => { if (!cho) return; const x = cho; toi({ x: x.x, y: x.y, d: GAN }); xuong = { ...x, t: .7 }; } };
  for (const [id, f] of Object.entries(nut)) $(id).addEventListener('click', e => { f(); e.currentTarget?.blur(); });
  const PH = { Equal: '+', NumpadAdd: '+', Minus: '-', NumpadSubtract: '-' }, ma = e => e.key === '+' || e.key === '=' ? '+' : e.key === '-' ? '-' : PH[e.code] || e.code;
  addEventListener('keydown', e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!on) { if (e.code === 'Digit0' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && duoc()) { e.stopImmediatePropagation(); TC.vao(); } return; }
    if (e.ctrlKey || e.metaKey || /^F\d+$/.test(e.code)) return;
    e.stopImmediatePropagation(); if (e.code !== 'Tab' && e.code !== 'Enter' && e.code !== 'Space') e.preventDefault();
    if (e.code === 'Escape' || (e.code === 'Digit0' && !e.repeat)) return TC.ra(); phim.add(ma(e));
  }, true);
  addEventListener('keyup', e => { phim.delete(ma(e)); phim.delete(e.code); if (/Equal|Minus|Numpad|Digit/.test(e.code)) { phim.delete('+'); phim.delete('-'); } }, true);
  addEventListener('blur', () => { phim.clear(); });
  return TC;
}
