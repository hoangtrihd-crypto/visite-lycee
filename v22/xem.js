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
  if (!CHAT_LUONG[REG.cl]) REG.cl = 'vua';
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
    for (const k of khach.values()) { if (doiTrack) k.sender?.replaceTrack(t).catch(() => {}); chinhSender(k); }
  }

  // gọi ngay sau renderer.render (game.js)
  function apresRendu() {
    if (!E.dangPhat || !khach.size) return;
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
    c.fov = Math.min(100, camera.fov + 5); c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix();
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
    k.sender = pc.addTrack(trackHienTai());
    k.dc = pc.createDataChannel('xem');
    const gui = () => { try { if (k.dc.readyState === 'open') k.dc.send(JSON.stringify({ ten: tenToi(), che: dungGuong() ? 'vr' : cheDo(), xem: khach.size })); } catch {} };
    k.dc.onopen = () => { gui(); k.tin = setInterval(gui, 2000); };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') { k.ok = true; chinhSender(k); majEtat(); indice(`👀 ${k.ten || 'Một người'} đang xem màn hình của bạn.`, 3000); }
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') dongKhach(uid);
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
  $('xmCl').addEventListener('click', e => {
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
    window.open('xem.html?ma=' + m + (params.get('reseau') === 'local' ? '&reseau=local' : ''), '_blank');
  });
  // pas de chip au-dessus de l'image du casque téléphone
  setInterval(() => { $('xmChip').classList.toggle('cache', !!vrOn()); }, 500);
  addEventListener('pagehide', () => { if (E.dangPhat) dung(); });
  majEtat();
  return { apresRendu, batDau, dung, get dangPhat() { return E.dangPhat; }, get khach() { return khach; }, REG };
}
