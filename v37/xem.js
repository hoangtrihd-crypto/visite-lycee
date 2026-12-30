// v22 (anh LE) : chế độ khán giả — phát màn hình của mình cho người khác xem bằng mã.
// Người chơi bấm 📺 Phát màn hình → có một mã 6 số. Người xem mở xem.html (máy tính hay điện thoại), nhập mã
// → thấy đúng màn hình đó, trực tiếp, kể cả khi người chơi đang đeo kính (kính điện thoại hay WebXR).
//
// Video đi thẳng giữa hai máy (WebRTC) ; Firebase chỉ dùng để bắt tay, không cần thêm luật mới :
//   joueurs/{người chơi}.xem = mã (multi.js ghi cùng vị trí) → người xem tìm ra người chơi ;
//   người xem ghi signal/{người chơi}/{người xem} = { partie: 'xem:' + mã, n, type: 'xin' } ;
//   người chơi trả lời signal/{người xem}/{người chơi} = { type: 'offre', sdp } ; người xem trả 'reponse'.
// Kính WebXR : màn hình điện thoại không vẽ canvas nữa → vẽ thêm mắt trái vào một ảnh nhỏ (giống ảnh phản chiếu hồ),
// đọc ảnh đó về và đưa vào video (thay đường hình bằng replaceTrack khi vào / ra kính).
//
// Kiểu CS 1.6 (anh LE, mặc định) : không gửi video. Người xem mở chính game (?xem=MÃ), tải bản đồ như một người chơi
// nhưng không vào trường (không ai thấy), và lặp lại đúng những gì người được xem làm : 30 lần mỗi giây người chơi gửi
// qua kênh dữ liệu WebRTC vị trí + hướng camera (cả đầu khi đeo kính), góc nhìn, giờ trong ngày, chỗ đứng của nhân vật ;
// máy người xem tự vẽ. Người xem đổi góc như CS : 👁 mắt người chơi, 🔄 xoay quanh nhân vật (kéo chuột, lăn = xa / gần).

const MAX_KHACH = 4;
export const CHAT_LUONG = {
  nhe: { ten: 'Nhẹ', w: 640, fps: 15, br: 700_000 },
  vua: { ten: 'Vừa', w: 960, fps: 24, br: 1_500_000 },
  net: { ten: 'Nét', w: 1280, fps: 30, br: 3_000_000 },
};

export function initXem(ctx) {
  const { THREE, renderer, scene, camera, MU, openModal, indice, vrOn, cheDo } = ctx;
  const $ = id => document.getElementById(id);
  const canvas = renderer.domElement;
  const params = new URLSearchParams(location.search);
  const REG = { cl: matchMedia('(pointer: coarse)').matches ? 'nhe' : 'vua' };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('lycee-xem') || '{}')); } catch {}
  REG.cl = 'nhe';   // anh LE : bỏ lựa chọn chất lượng ; xem dạng video chỉ còn cho máy yếu, luôn ở mức nhẹ
  const sauver = () => { try { localStorage.setItem('lycee-xem', JSON.stringify(REG)); } catch {} };
  const moiMa = () => String(Math.floor(100000 + Math.random() * 900000));
  if (!/^\d{6}$/.test(REG.ma || '')) { REG.ma = moiMa(); sauver(); }

  const E = { dangPhat: false, get ma() { return this.dangPhat ? REG.ma : null; } };
  window.__xem = E;
  const khach = new Map();   // uid người xem → { pc, sender, dc, n, ok }
  let stopSig = null, R = null;

  // ---------- nguồn hình ----------
  let trackCanvas = null, trackGuong = null;
  const guong = { c: null, g: null, tmp: null, tg: null, rt: null, cam: null, buf: null, busy: false, t: 0 };
  const dungGuong = () => renderer.xr.isPresenting || params.get('guong') === '1';   // ?guong=1 : thử đường ảnh nhỏ ngoài kính
  function kichGuong() {
    const cl = CHAT_LUONG[REG.cl], w = cl.w, h = Math.round(w * 9 / 16 / 2) * 2;
    if (guong.c?.width === w) return;
    guong.c = guong.c || document.createElement('canvas');
    guong.c.width = w; guong.c.height = h; guong.g = guong.c.getContext('2d');
    guong.g.fillStyle = '#000'; guong.g.fillRect(0, 0, w, h);
    guong.tmp = document.createElement('canvas'); guong.tmp.width = w; guong.tmp.height = h; guong.tg = guong.tmp.getContext('2d');
    guong.rt?.dispose();
    guong.rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true });
    // mêmes couleurs qu'à l'écran : tone mapping + sRGB dans le shader (three ne les met que pour l'écran et les cibles XR)
    guong.rt.isXRRenderTarget = true; guong.rt.texture.colorSpace = THREE.SRGBColorSpace; guong.rt.texture.internalFormat = 'RGBA8';
    guong.buf = new Uint8Array(w * h * 4);
    guong.img = new ImageData(new Uint8ClampedArray(guong.buf.buffer), w, h);
    guong.cam = new THREE.PerspectiveCamera(80, w / h, camera.near, camera.far);
    guong.cam.matrixAutoUpdate = false; guong.cam.matrixWorldAutoUpdate = false;
  }
  function trackHienTai() {
    const cl = CHAT_LUONG[REG.cl];
    if (dungGuong()) {
      kichGuong();
      if (!trackGuong || trackGuong.readyState === 'ended') trackGuong = guong.c.captureStream(cl.fps).getVideoTracks()[0];
      return trackGuong;
    }
    if (!trackCanvas || trackCanvas.readyState === 'ended') trackCanvas = canvas.captureStream(cl.fps).getVideoTracks()[0];
    return trackCanvas;
  }
  function boTrack() {
    try { trackCanvas?.stop(); } catch {} try { trackGuong?.stop(); } catch {}
    trackCanvas = trackGuong = null;
  }
  async function chinhSender(k) {   // độ nét, số hình mỗi giây, băng thông
    const cl = CHAT_LUONG[REG.cl], s = k.sender; if (!s) return;
    try {
      const p = s.getParameters(); if (!p.encodings?.length) p.encodings = [{}];
      const src = dungGuong() ? guong.c : canvas, k0 = Math.max(1, Math.max(src.width, src.height) / cl.w);
      Object.assign(p.encodings[0], { maxBitrate: cl.br, maxFramerate: cl.fps, scaleResolutionDownBy: k0 });
      p.degradationPreference = 'maintain-framerate';
      await s.setParameters(p);
    } catch (e) { console.warn('xem : réglage vidéo', e); }
  }
  let dangGuong = false, kichCu = '';
  function doiNguon() {   // vào / ra kính WebXR, đổi chất lượng, đổi cỡ màn hình
    const g = dungGuong(), kich = canvas.width + 'x' + canvas.height + REG.cl;
    if (g === dangGuong && kich === kichCu) return;
    const doiTrack = g !== dangGuong; dangGuong = g; kichCu = kich;
    const t = trackHienTai();
    for (const k of khach.values()) { if (k.cs) continue; if (doiTrack) k.sender?.replaceTrack(t).catch(() => {}); chinhSender(k); }
  }

  // gọi ngay sau renderer.render (game.js)
  // kiểu CS : gửi tư thế camera cho người xem (30 lần / giây)
  const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();
  let tCS = 0;
  function guiCS(now) {
    if (now - tCS < 32) return; tCS = now;
    const xr = renderer.xr.isPresenting, cam = xr ? renderer.xr.getCamera() : camera;
    cam.updateMatrixWorld?.(); cam.matrixWorld.decompose(_p, _q, _s);
    const f = xr ? 2 * Math.atan(1 / cam.projectionMatrix.elements[5]) * 180 / Math.PI : camera.fov;
    const r = v => Math.round(v * 100) / 100, r4 = v => Math.round(v * 10000) / 10000, b = ctx.corps?.();
    const m = JSON.stringify({ k: 'c', t: Math.round(now), p: [r(_p.x), r(_p.y), r(_p.z)], q: [r4(_q.x), r4(_q.y), r4(_q.z), r4(_q.w)], f: r(f), h: ctx.heure?.(),
      b: b ? [r(b[0]), r(b[1]), r(b[2]), r4(b[3]), r(b[4] || 0), b[5] ? 1 : 0] : null, che: xr ? 'vr' : cheDo() });
    for (const [u, k] of khach) {
      if (!k.cs) continue;
      if (k.dc?.readyState === 'open' && k.dc.bufferedAmount < 16384) { try { k.dc.send(m); } catch {} }
      else if (k.relais && R.heure() - k.tVu > 15000) dongKhach(u);   // le spectateur ne dit plus rien : parti
      else if (k.relais && now - (k.tRel || 0) > 100) { k.tRel = now; R.set(`signal/${u}/${R.uid}`, { partie: 'xem:' + REG.ma, n: k.n, type: 'pose', m, t: R.heure() }); }   // pas de lien direct : 10 fois / s par Firebase
    }
  }
  function apresRendu() {
    if (!E.dangPhat || !khach.size) return;
    let video = false, cs = false;
    for (const k of khach.values()) if (k.cs) cs = true; else video = true;
    if (cs) guiCS(performance.now());
    if (!video) return;
    doiNguon();
    if (!dangGuong || guong.busy) return;
    const now = performance.now(), cl = CHAT_LUONG[REG.cl];
    if (now - guong.t < 1000 / cl.fps - 4) return;
    guong.t = now;
    // caméra : œil gauche du casque (ou la caméra du jeu hors casque), sans l'échelle du rig
    const src = renderer.xr.isPresenting ? (renderer.xr.getCamera().cameras[0] || camera) : camera;
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    src.matrixWorld.decompose(p, q, s);
    const c = guong.cam;
    c.matrixWorld.compose(p, q, new THREE.Vector3(1, 1, 1)); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    c.fov = Math.min(100, (renderer.xr.isPresenting ? ctx.fovKinh?.() ?? camera.fov : camera.fov) + 5); c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix();
    const prevT = renderer.getRenderTarget(), xr = renderer.xr.enabled, sm = renderer.shadowMap.autoUpdate;
    renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(guong.rt); renderer.clear();
    try { renderer.render(scene, c); } finally {
      renderer.xr.enabled = xr; renderer.shadowMap.autoUpdate = sm; renderer.setRenderTarget(prevT);
    }
    guong.busy = true;
    const { w, h } = { w: guong.c.width, h: guong.c.height };
    renderer.readRenderTargetPixelsAsync(guong.rt, 0, 0, w, h, guong.buf).then(() => {
      guong.tg.putImageData(guong.img, 0, 0);
      const g = guong.g; g.save(); g.setTransform(1, 0, 0, -1, 0, h); g.drawImage(guong.tmp, 0, 0); g.restore();   // l'image GL est à l'envers
    }).catch(e => console.warn('xem : lecture image', e)).finally(() => { guong.busy = false; });
  }

  // ---------- bắt tay ----------
  const rassembler = pc => new Promise(ok => {
    if (pc.iceGatheringState === 'complete') return ok();
    const t = setTimeout(ok, 2500);
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
  });
  function dongKhach(uid) {
    const k = khach.get(uid); if (!k) return;
    khach.delete(uid); clearInterval(k.tin);
    try { k.dc?.close(); k.pc.close(); } catch {}
    majEtat();
  }
  async function moiKhach(uid, s) {
    if (khach.has(uid)) { if (khach.get(uid).n === s.n) return; dongKhach(uid); }
    if (khach.size >= MAX_KHACH) { R.set(`signal/${uid}/${R.uid}`, { partie: 'xem:' + REG.ma, n: s.n, type: 'day', t: R.heure() }); return; }
    let pc; try { pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); } catch { return; }
    const k = { pc, n: s.n, ok: false, ten: s.ten || '' };
    khach.set(uid, k);
    k.cs = s.mode === 'cs';
    if (k.cs) k.dc = pc.createDataChannel('xemcs', { ordered: false, maxRetransmits: 0 });   // kiểu CS : chỉ số liệu, mất một gói thì thôi
    else { k.sender = pc.addTrack(trackHienTai()); k.dc = pc.createDataChannel('xem'); }
    const gui = () => { try { if (k.dc.readyState === 'open') k.dc.send(JSON.stringify({ ten: tenToi(), che: dungGuong() ? 'vr' : cheDo(), xem: khach.size })); } catch {} };
    k.dc.onopen = () => { gui(); k.tin = setInterval(gui, 2000); };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') { k.ok = true; if (!k.cs) chinhSender(k); majEtat(); indice(`👀 ${k.ten || 'Một người'} đang xem màn hình của bạn.`, 3000); }
      if ((pc.connectionState === 'failed' || pc.connectionState === 'closed') && !k.relais) dongKhach(uid);
    };
    try {
      await pc.setLocalDescription(await pc.createOffer());
      await rassembler(pc);
      if (khach.get(uid) !== k) return;
      await R.set(`signal/${uid}/${R.uid}`, { partie: 'xem:' + REG.ma, n: s.n, type: 'offre', sdp: pc.localDescription.sdp, t: R.heure() });
    } catch (e) { console.warn('xem : offre', e); dongKhach(uid); }
    majEtat();
  }
  async function recu(de, s) {
    if (!E.dangPhat || !s || s.partie !== 'xem:' + REG.ma) return;
    if (s.type === 'xin') {
      if (R.heure() - (s.t || 0) > 60000) return;   // vieille demande
      moiKhach(de, s);
    } else if (s.type === 'relais') {   // le spectateur n'a pas pu se brancher en direct : on passe par Firebase
      const k = khach.get(de);
      if (k && k.n === s.n && k.cs) { k.relais = true; k.tVu = R.heure(); if (!k.ok) { k.ok = true; majEtat(); indice(`👀 ${k.ten || 'Một người'} đang xem bạn chơi.`, 3000); } }
    } else if (s.type === 'reponse') {
      const k = khach.get(de); if (!k || k.n !== s.n || k.pc.signalingState !== 'have-local-offer') return;
      try { await k.pc.setRemoteDescription({ type: 'answer', sdp: s.sdp }); } catch (e) { console.warn('xem : réponse', e); }
      R.remove(`signal/${R.uid}/${de}`);
    }
  }

  // ---------- bật / tắt ----------
  function batDau() {
    R = MU.R;
    if (!R) { indice('Chưa kết nối được mạng chơi chung, chờ một chút rồi thử lại.', 3500); return; }
    if (!window.RTCPeerConnection || !canvas.captureStream) { indice('Trình duyệt này không phát được màn hình. Hãy dùng Chrome bản mới.', 4500); return; }
    E.dangPhat = true;
    stopSig?.(); stopSig = R.ecouter('signal/' + R.uid, { ajout: recu, change: recu });
    window.__multi?.publier?.(true);
    majEtat();
  }
  function dung() {
    E.dangPhat = false; stopSig?.(); stopSig = null;
    for (const u of [...khach.keys()]) dongKhach(u);
    boTrack(); window.__multi?.publier?.(true);
    majEtat();
  }
  function doiMa() {
    const phat = E.dangPhat; if (phat) dung();
    REG.ma = moiMa(); sauver();
    if (phat) batDau(); majEtat();
  }

  // ---------- giao diện ----------
  const hoSo = () => { try { return window.hoSo?.lire() || {}; } catch { return {}; } };
  const tenToi = () => hoSo().ten || MU.nom || 'Người chơi';
  const lienXem = () => new URL('xem.html?ma=' + REG.ma, location.href).href;
  const maDep = m => m.slice(0, 3) + ' ' + m.slice(3);
  function majEtat() {
    const n = [...khach.values()].filter(k => k.ok).length;
    $('xmMa').textContent = maDep(REG.ma);
    $('xmLien').value = lienXem();
    $('xmBat').style.display = E.dangPhat ? 'none' : '';
    $('xmDung').style.display = E.dangPhat ? '' : 'none';
    $('xmEtat').textContent = !E.dangPhat ? 'Chưa phát. Bấm « Bắt đầu phát » rồi gửi mã cho người xem.'
      : n ? `🔴 Đang phát · ${n} người đang xem` + ([...khach.values()].some(k => k.ok && k.ten) ? ': ' + [...khach.values()].filter(k => k.ok && k.ten).map(k => k.ten).join(', ') : '')
      : '🔴 Đang phát · chưa ai xem. Người xem mở link hoặc nhập mã.';
    for (const b of document.querySelectorAll('#xmCl button')) b.classList.toggle('on', b.dataset.cl === REG.cl);
    const ch = $('xmChip');
    ch.style.display = E.dangPhat ? '' : 'none';
    ch.textContent = `🔴 Đang phát · mã ${maDep(REG.ma)}` + (n ? ` · 👀 ${n}` : '');
    $('btnXem').classList.toggle('phat', E.dangPhat);
  }
  $('btnXem').addEventListener('click', () => { majEtat(); openModal('xemBox'); });
  $('xmChip').addEventListener('click', () => { majEtat(); openModal('xemBox'); });
  $('xmBat').addEventListener('click', batDau);
  $('xmDung').addEventListener('click', dung);
  $('xmDoi').addEventListener('click', doiMa);
  $('xmChep').addEventListener('click', async () => {
    const t = `Xem màn hình của ${tenToi()} trong Trường em 3D: ${lienXem()} (mã ${REG.ma})`;
    try { await navigator.clipboard.writeText(t); indice('Đã chép link xem.', 2000); }
    catch { $('xmLien').select(); document.execCommand?.('copy'); indice('Đã chép link xem.', 2000); }
  });
  if (navigator.share) {
    $('xmGui').style.display = '';
    $('xmGui').addEventListener('click', () => navigator.share({ title: 'Xem màn hình', text: `Xem màn hình của ${tenToi()} trong Trường em 3D (mã ${REG.ma})`, url: lienXem() }).catch(() => {}));
  }
  $('xmCl')?.addEventListener('click', e => {
    const b = e.target.closest('button[data-cl]'); if (!b) return;
    REG.cl = b.dataset.cl; sauver();
    if (trackCanvas) trackCanvas.applyConstraints?.({ frameRate: CHAT_LUONG[REG.cl].fps }).catch(() => {});
    kichCu = ''; if (guong.c) { guong.c = null; trackGuong?.stop(); trackGuong = null; dangGuong = !dungGuong(); }
    majEtat();
  });
  $('xmXemForm').addEventListener('submit', e => {
    e.preventDefault();
    const m = $('xmXemMa').value.replace(/\D/g, '');
    if (m.length !== 6) { indice('Mã gồm 6 chữ số.', 2000); return; }
    window.open('./?xem=' + m + (params.get('reseau') === 'local' ? '&reseau=local' : ''), '_blank');   // kiểu CS : máy người xem tự vẽ
  });
  // cửa sổ đầu : « 👀 Xem người khác chơi » → trang nhập mã
  $('btnXemKhac')?.addEventListener('click', () => { location.href = new URL('xem.html' + (params.get('reseau') === 'local' ? '?reseau=local' : ''), location.href).href; });
  // pas de chip au-dessus de l'image du casque téléphone
  setInterval(() => { $('xmChip').classList.toggle('cache', !!vrOn()); }, 500);
  addEventListener('pagehide', () => { if (E.dangPhat) dung(); });
  majEtat();
  return { apresRendu, batDau, dung, get dangPhat() { return E.dangPhat; }, get khach() { return khach; }, REG };
}

// ================= người xem kiểu CS 1.6 (?xem=MÃ) =================
// Không vào trường (không có trong danh sách, không ai thấy), máy tự vẽ, camera lặp lại camera của người được xem.
export function initSpectateur(ctx) {
  const { THREE, camera, rig, MU, setHour, trace, versHammer, P, EYE, UNITE, AV } = ctx;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const ma = (params.get('xem') || '').replace(/\D/g, '');
  const S = { attente: ma.length === 6, actif: false, vue: 'quanh' };   // anh LE : mặc định thấy cả người chơi
  if (!S.attente) return S;
  const maDep = ma.slice(0, 3) + ' ' + ma.slice(3);
  document.body.classList.add('modeXem');
  $('xcMoi').innerHTML = `👀 Bạn sắp xem người chơi có mã <b>${maDep}</b>. Máy bạn tự vẽ trường, chỉ nhận vị trí và góc nhìn của người đó (giống xem trong CS 1.6). Bạn không vào trường nên không ai thấy bạn.`;
  const go = $('go');
  const majGo = () => { if (!go.disabled) go.textContent = '👀 Bắt đầu xem'; };
  majGo(); new MutationObserver(majGo).observe(go, { childList: true, attributes: true });

  let R = null, pc = null, stopSig = null, lui = null, n = '', info = {}, tCho = null, nom = '';
  const buf = [];           // { t (horloge du joueur), m }
  let decal = Infinity;     // horloge locale − horloge du joueur (le plus petit vu = trajet le plus court)
  const etat = t => { $('xcEtat').textContent = t; };

  function recevoir(m) {
    if (!m || m.k !== 'c') return;
    const now = performance.now();
    decal = Math.min(decal + 0.02, now - m.t);   // laisse remonter doucement (horloges qui dérivent)
    if (buf.length && m.t <= buf[buf.length - 1].t) return;
    buf.push({ t: m.t, m }); if (buf.length > 40) buf.shift();
    if (m.che !== info.che) { info.che = m.che; majHaut(); }
    if (m.h != null && Math.abs(m.h - (info.h ?? -9)) > 0.01) { info.h = m.h; setHour(m.h); }
  }
  function fermer() { stopSig?.(); stopSig = null; clearTimeout(tCho); try { pc?.close(); } catch {} pc = null; }
  const rassembler = p => new Promise(ok => {
    if (p.iceGatheringState === 'complete') return ok();
    const t = setTimeout(ok, 2500);
    p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); ok(); } });
  });
  async function brancher() {
    fermer(); buf.length = 0; decal = Infinity;
    while (!MU.R) await new Promise(r => setTimeout(r, 300));
    R = MU.R;
    etat('Đang tìm người chơi…');
    const t = await new Promise(ok => {
      let fin = false, stop = null;
      const xong = v => { if (fin) return; fin = true; clearTimeout(to); setTimeout(() => stop?.()); ok(v); };
      const to = setTimeout(() => xong(null), 8000);
      const thu = (k, d) => { if (d?.xem === ma) xong([k, d]); };
      stop = R.ecouter('joueurs', { ajout: thu, change: thu });
    });
    if (!t) { etat(`Không thấy ai đang phát với mã ${maDep}. Người chơi cần bấm « 📺 → Bắt đầu phát ».`); $('xcLai').style.display = ''; return; }
    [lui] = t; nom = t[1].nom || 'người chơi'; majHaut();
    n = Math.random().toString(36).slice(2, 10);
    const moi = pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    let relais = false, repondu = false;
    const passerRelais = () => {
      if (relais || moi !== pc) return; relais = true;
      const dire = () => { if (moi === pc) R.set(`signal/${lui}/${R.uid}`, { partie: 'xem:' + ma, n, type: 'relais', t: R.heure() }); else clearInterval(iv); };
      const iv = setInterval(dire, 5000); dire();   // « je suis toujours là » toutes les 5 s
      etat('Không nối thẳng được hai máy: xem qua máy chủ (chậm hơn một chút).');
    };
    pc.ondatachannel = ev => {
      const c = ev.channel;
      c.onopen = () => { etat(''); $('xcLai').style.display = 'none'; };
      c.onmessage = e => { try { recevoir(JSON.parse(e.data)); } catch {} };
    };
    pc.onconnectionstatechange = () => {
      if (moi !== pc) return;
      if (pc.connectionState === 'connected') clearTimeout(tCho);
      if (pc.connectionState === 'failed') passerRelais();
    };
    const recu = async (de, s) => {
      if (moi !== pc || de !== lui || !s || s.partie !== 'xem:' + ma || s.n !== n) return;
      if (s.type === 'pose') { try { recevoir(JSON.parse(s.m)); } catch {} return; }
      if (s.type === 'day') { etat('Đã đủ 4 người đang xem người này. Thử lại sau.'); return; }
      if (s.type !== 'offre' || repondu) return;
      repondu = true; etat('Đang nối hai máy…');
      try {
        await pc.setRemoteDescription({ type: 'offer', sdp: s.sdp });
        await pc.setLocalDescription(await pc.createAnswer());
        await rassembler(pc);
        await R.set(`signal/${lui}/${R.uid}`, { partie: 'xem:' + ma, n, type: 'reponse', sdp: pc.localDescription.sdp, t: R.heure() });
      } catch (e) { console.warn('xem : réponse', e); }
    };
    stopSig = R.ecouter('signal/' + R.uid, { ajout: recu, change: recu });
    await R.set(`signal/${lui}/${R.uid}`, { partie: 'xem:' + ma, n, type: 'xin', mode: 'cs', ten: (window.hoSo?.lire()?.ten) || '', t: R.heure() });
    etat(`Đang xin xem ${nom}…`);
    if (params.get('direct') === '0') { repondu = true; passerRelais(); }   // test : sans lien direct
    tCho = setTimeout(() => { if (moi === pc && pc.connectionState !== 'connected') { if (repondu) passerRelais(); else { etat(`${nom} không trả lời (có thể đã dừng phát).`); $('xcLai').style.display = ''; } } }, 12000);
  }

  // ---------- giao diện ----------
  function majHaut() {
    const che = info.che === 'kinh' ? ' · 🥽 kính điện thoại' : info.che === 'vr' ? ' · 🥽 kính VR' : '';
    $('xcTen').textContent = `👀 ${nom || 'Người chơi'} · mã ${maDep}${che}`;
    $('xcMat').classList.toggle('on', S.vue === 'mat'); $('xcQuanh').classList.toggle('on', S.vue === 'quanh');
  }
  function doiVue(v) {
    S.vue = v;
    if (v === 'quanh') { O.yaw = 0; O.pitch = 0.3; }   // derrière le dos du joueur, un peu au-dessus
    majHaut();
  }
  $('xcMat').addEventListener('click', () => doiVue('mat'));
  $('xcQuanh').addEventListener('click', () => doiVue('quanh'));
  $('xcLai').addEventListener('click', () => { $('xcLai').style.display = 'none'; brancher(); });
  $('xcFx').addEventListener('click', () => $('btnFx').click());
  $('xcFs').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); });
  $('xcThoi').addEventListener('click', () => { fermer(); location.href = new URL('xem.html', location.href).href; });
  addEventListener('keydown', e => {
    if (!S.actif || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); doiVue(S.vue === 'mat' ? 'quanh' : 'mat'); }
  });
  // xoay quanh : kéo chuột / ngón tay, lăn chuột = xa / gần
  const O = { yaw: 0, pitch: 0.3, dist: 160, cible: 160, keo: null, base: null };   // yaw : décalage par rapport au regard du joueur (suit quand il tourne)
  const cv = ctx.canvas;
  cv.addEventListener('pointerdown', e => { if (!S.actif) return; O.keo = [e.clientX, e.clientY]; if (S.vue === 'mat') doiVue('quanh'); });
  addEventListener('pointerup', () => { O.keo = null; });
  addEventListener('pointermove', e => {
    if (!S.actif || !O.keo) return;
    O.yaw -= (e.clientX - O.keo[0]) * 0.006; O.pitch = Math.max(-1.2, Math.min(1.45, O.pitch + (e.clientY - O.keo[1]) * 0.006));
    O.keo = [e.clientX, e.clientY];
  });
  addEventListener('wheel', e => { if (S.actif) { O.cible = Math.min(600, Math.max(40, O.cible * (e.deltaY > 0 ? 1.12 : 1 / 1.12))); if (S.vue === 'mat') doiVue('quanh'); } }, { passive: true });
  let affiche = false;
  setInterval(() => { if (S.actif) { $('xcHaut').classList.toggle('cache', affiche && Date.now() - tBouge > 3500); } }, 500);
  let tBouge = Date.now();
  addEventListener('pointermove', () => { tBouge = Date.now(); affiche = true; });

  S.demarrer = () => {
    S.actif = true; S.attente = false;
    document.body.classList.add('xemCS');
    $('ov').style.display = 'none';
    if (AV.p) AV.p.objet.visible = false;
    majHaut(); brancher();
  };

  // ---------- camera : chaque image ----------
  const pA = new THREE.Vector3(), pB = new THREE.Vector3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
  const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), corps = { ok: false, p: new THREE.Vector3(), yaw: 0, v: 0, v3: false };
  function echantillon(now) {
    if (!buf.length) return false;
    const pas = buf.length > 3 ? (buf[buf.length - 1].t - buf[buf.length - 4].t) / 3 : 33;
    const tR = now - decal - Math.min(400, Math.max(60, pas * 2.5));   // un peu en retard, pour toujours avoir deux points
    let i = buf.length - 1;
    while (i > 0 && buf[i - 1].t > tR) i--;
    const b = buf[i], a = buf[Math.max(0, i - 1)];
    const k = b.t === a.t ? 1 : Math.min(1, Math.max(0, (tR - a.t) / (b.t - a.t)));
    pA.fromArray(a.m.p); pB.fromArray(b.m.p); pos.lerpVectors(pA, pB, k);
    qA.fromArray(a.m.q); qB.fromArray(b.m.q); quat.slerpQuaternions(qA, qB, k);
    S.fov = a.m.f + (b.m.f - a.m.f) * k;
    const ba = a.m.b, bb = b.m.b;
    corps.ok = !!(ba && bb);
    if (corps.ok) {
      corps.p.set(ba[0] + (bb[0] - ba[0]) * k, ba[1] + (bb[1] - ba[1]) * k, ba[2] + (bb[2] - ba[2]) * k);
      let dy = bb[3] - ba[3]; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); corps.yaw = ba[3] + dy * k;
      corps.v = bb[4]; corps.v3 = !!bb[5];
    }
    return true;
  }
  S.camera = (now, dt) => {
    if (!echantillon(now)) return;   // pas encore de données : on garde la vue du départ
    rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0);
    const fov = S.vue === 'mat' ? Math.min(100, Math.max(30, S.fov || 75)) : (ctx.fov?.() || 75);   // xoay quanh : góc nhìn của người xem (⚙️ Đồ họa)
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov = fov; camera.updateProjectionMatrix(); }
    if (S.vue === 'mat') { camera.position.copy(pos); camera.quaternion.copy(quat); }
    else {
      const h = (AV.cfg?.taille || 1.65) * UNITE;
      const T = corps.ok ? new THREE.Vector3(corps.p.x, corps.p.y + h * 0.85, corps.p.z) : pos.clone();
      O.dist += (O.cible - O.dist) * Math.min(1, dt * 8);
      const reg = new THREE.Vector3(0, 0, -1).applyQuaternion(quat), yJ = Math.atan2(-reg.x, -reg.z);   // où regarde le joueur
      if (O.base == null) O.base = yJ; else { let dy = yJ - O.base; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); O.base += dy * Math.min(1, dt * 4); }
      const yaw = O.base + O.yaw;
      const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(O.pitch), Math.sin(O.pitch), Math.cos(yaw) * Math.cos(O.pitch));   // de la cible vers la caméra
      let d = O.dist;
      const s = versHammer(T), e = versHammer(T.clone().addScaledVector(dir, d));
      const tr = trace(s, e, [3, 3, 3]);
      if (tr.start) d = 0; else d = Math.max(0, tr.frac * d - 6);
      camera.position.copy(T).addScaledVector(dir, d);
      camera.lookAt(T);
    }
    const h = versHammer(corps.ok ? corps.p : pos);
    P.pos = [h[0], h[1], h[2] + (corps.ok ? 36 : -EYE)]; P.eyeZ = P.pos[2];   // pour ce qui dépend de « où je suis » (sân đá cầu proches…)
  };
  // après les autres joueurs : l'avatar du joueur suivi
  S.apresAvatars = () => {
    if (AV.p) AV.p.objet.visible = false;
    const a = lui && MU.autres.get(lui); if (!a?.p) return;
    if (corps.ok) {
      a.p.objet.position.copy(corps.p); a.p.objet.rotation.y = corps.yaw;
      if (a.etiq) { a.etiq.position.copy(corps.p); a.etiq.position.y += (a.d?.cfg?.taille || 1.65) * UNITE + 9; }
      if (S.vue === 'mat') { a.p.objet.visible = corps.v3; if (a.etiq) a.etiq.visible = false; }
      else a.p.objet.visible = true;
    } else if (S.vue === 'mat') { a.p.objet.visible = false; if (a.etiq) a.etiq.visible = false; }
  };
  window.__spec = S;
  return S;
}
