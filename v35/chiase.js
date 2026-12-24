// v19 (anh LE) : chia sẻ sự kiện lên mạng xã hội.
// Mỗi sự kiện (thắng / hòa ván cờ, chuỗi đá cầu đẹp, để lại hay xem một kỉ niệm, hoặc bấm 📤 bất cứ lúc nào)
// cho một ảnh (màn hình + băng chữ tên, lớp, tỉ số) và, khi đang chơi game, một video vài giây cuối.
// Facebook không cho game tự đăng thay người chơi : điện thoại mở bảng chia sẻ của máy (Web Share có file),
// máy tính mở cửa sổ đăng bài Facebook có link + tải ảnh / video về.
//
// Video « quay sẵn » : khi đang đá cầu hay đánh cờ, màn hình được chép (thu nhỏ) vào một canvas 2D sau mỗi lần vẽ,
// và hai MediaRecorder chạy so le (mỗi cái mới bắt đầu sau CHU_KY giây, bỏ đi khi quá DOI_DA giây).
// Khi có sự kiện, cái cũ nhất được giữ lại, quay thêm SAU_SK giây rồi dừng : được đoạn 8–14 giây có khoảnh khắc đó.

const CHU_KY = 6, DOI_DA = 12.5, SAU_SK = 2.5, QUAY_TAY = 8;

export function initChiaSe(ctx) {
  const { renderer, enJeu, uid, openModal, closeModal, version } = ctx;
  const canvas = renderer.domElement;
  const $ = id => document.getElementById(id);
  const mobile = matchMedia('(pointer: coarse)').matches;
  const REG = { video: false, kho: 'ngang' };   // 21/12 : quay sẵn tắt mặc định (chép màn hình 30 lần/giây + mã hóa video làm giật khi đá cầu)
  try { Object.assign(REG, JSON.parse(localStorage.getItem('lycee-chiase') || '{}')); } catch {}
  const sauverReg = () => localStorage.setItem('lycee-chiase', JSON.stringify(REG));

  // ---------- người chơi, link ----------
  const hoSo = () => { try { return window.hoSo?.lire() || {}; } catch { return {}; } };
  const tenToi = () => hoSo().ten || 'Mình';
  const dongToi = () => { const h = hoSo(); return [h.ten, h.lop && 'lớp ' + h.lop, h.khoa && 'khóa ' + h.khoa].filter(Boolean).join(' · '); };
  const lien = () => { const u = new URL(location.origin + location.pathname); const id = uid?.(); if (id) u.searchParams.set('gap', id); return u.href; };
  const ngay = () => new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

  // ---------- định dạng video ----------
  const MIME = typeof MediaRecorder === 'undefined' ? null :
    ['video/mp4;codecs=avc1.42E01F', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch { return false; } }) || null;
  const EXT = MIME?.startsWith('video/mp4') ? 'mp4' : 'webm';

  // ---------- băng chữ (ảnh và video dùng chung) ----------
  const echelle = (w, h) => (w >= h ? Math.min(w, h * 1.5) : w * 1.8) / 1000;   // khổ dọc (story) : chữ to hơn theo bề ngang
  function bang(g, w, h, ev, alpha = 1) {
    if (!ev) return;
    const s = echelle(w, h), larg = w - 72 * s, F = 'system-ui, "Segoe UI", sans-serif';
    g.font = `800 ${Math.round(52 * s)}px ${F}`; const lt = couper(g, ev.titre, larg, w >= h ? 2 : 3);
    g.font = `600 ${Math.round(30 * s)}px ${F}`; const ls = ev.sous ? couper(g, ev.sous, larg, 2) : [];
    g.font = `italic ${Math.round(27 * s)}px Georgia, serif`; const lc = ev.carte ? couper(g, ev.carte, larg, w >= h ? 2 : 4) : [];
    const bh = Math.round((24 + lt.length * 62 + ls.length * 40 + lc.length * 34 + 10) * s), y0 = h - bh;
    g.save(); g.globalAlpha = alpha;
    const gr = g.createLinearGradient(0, y0 - 40 * s, 0, h);
    gr.addColorStop(0, 'rgba(15,10,8,0)'); gr.addColorStop(0.25, 'rgba(15,10,8,.78)'); gr.addColorStop(1, 'rgba(15,10,8,.92)');
    g.fillStyle = gr; g.fillRect(0, y0 - 40 * s, w, bh + 40 * s);
    g.fillStyle = '#c8102e'; g.fillRect(0, y0 - 40 * s, Math.max(6, 10 * s), bh + 40 * s);
    const x = 36 * s; let y = y0 + 14 * s;
    g.textBaseline = 'top'; g.textAlign = 'left';
    g.fillStyle = '#ffd277'; g.font = `800 ${Math.round(52 * s)}px ${F}`;
    for (const l of lt) { g.fillText(l, x, y, larg); y += 62 * s; }
    g.fillStyle = '#fff'; g.font = `600 ${Math.round(30 * s)}px ${F}`;
    for (const l of ls) { g.fillText(l, x, y, larg); y += 40 * s; }
    g.fillStyle = '#f3e7d6'; g.font = `italic ${Math.round(27 * s)}px Georgia, serif`;
    for (const l of lc) { g.fillText(l, x, y, larg); y += 34 * s; }
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `500 ${Math.round(22 * s)}px ${F}`;
    g.textAlign = 'right'; g.fillText(`Trường em 3D · ${ngay()}`, w - 24 * s, y0 - 28 * s);
    g.restore();
  }
  function couper(g, t, larg, max) {
    const mots = String(t).replace(/\s+/g, ' ').trim().split(' '), l = []; let c = '';
    for (const m of mots) { const e = c ? c + ' ' + m : m; if (g.measureText(e).width > larg && c) { l.push(c); c = m; if (l.length === max) break; } else c = e; }
    if (l.length < max && c) l.push(c);
    else if (c && l.length === max) l[max - 1] = l[max - 1].replace(/.{0,2}$/, '…');
    return l;
  }
  function filigrane(g, w, h) {   // tên + lớp nhỏ ở góc trên, có trong mọi khung video
    const s = echelle(w, h), t = dongToi();
    g.save(); g.font = `600 ${Math.round(22 * s)}px system-ui, sans-serif`; g.textBaseline = 'top';
    const tw = g.measureText('Trường em 3D' + (t ? ' · ' + t : '')).width;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(14 * s, 14 * s, Math.min(tw, w - 52 * s) + 24 * s, 36 * s);
    g.fillStyle = '#fff'; g.fillText('Trường em 3D' + (t ? ' · ' + t : ''), 26 * s, 21 * s, w - 52 * s);
    g.restore();
  }

  // ---------- quay video ----------
  let rc = null, rg = null;   // canvas 2D nơi chép màn hình
  const recs = [];            // { mr, chunks, t0, ev, tFin, fini }
  let tDernier = 0, quayTay = null;
  function tailleRec() {
    const max = mobile ? 960 : 1280, k = Math.min(1, max / canvas.width);
    return [Math.round(canvas.width * k / 2) * 2, Math.round(canvas.height * k / 2) * 2];
  }
  function demarrer(ev = null) {
    const [w, h] = tailleRec();
    if (!rc || rc.width !== w || rc.height !== h) {   // khổ màn hình đổi : bỏ các đoạn chưa dùng
      for (const r of recs.filter(r => !r.ev)) arreter(r, true);
      rc = document.createElement('canvas'); rc.width = w; rc.height = h; rg = rc.getContext('2d');
      rg.fillStyle = '#000'; rg.fillRect(0, 0, w, h);
    }
    let mr;
    try {
      const st = rc.captureStream(30);
      mr = new MediaRecorder(st, { mimeType: MIME, videoBitsPerSecond: mobile ? 3_000_000 : 5_000_000 });
    } catch (e) { console.warn('chia sẻ : không quay được video', e); return null; }
    const r = { mr, chunks: [], t0: performance.now(), ev, tFin: 0, fini: false };
    mr.ondataavailable = e => { if (e.data?.size) r.chunks.push(e.data); };
    mr.onstop = () => {
      r.fini = true;
      if (r.jeter || !r.ev) return;
      r.ev.video = new Blob(r.chunks, { type: MIME.split(';')[0] });
      r.ev.videoDuree = (performance.now() - r.t0) / 1000;
      if (r.ev === courant) majPanneau();
    };
    mr.start(1000);
    recs.push(r); return r;
  }
  function arreter(r, jeter = false) {
    r.jeter = jeter; const i = recs.indexOf(r); if (i >= 0) recs.splice(i, 1);
    try { if (r.mr.state !== 'inactive') r.mr.stop(); } catch {}
  }
  function gererRecs(now) {
    if (!MIME) return;
    const veut = REG.video && enJeu() && !document.hidden;
    for (const r of [...recs]) {
      if (r.ev) { if (now >= r.tFin) arreter(r); continue; }
      if (!veut || now - r.t0 > DOI_DA * 1000) arreter(r, true);
    }
    const libres = recs.filter(r => !r.ev);
    if (veut && (!libres.length || now - libres[libres.length - 1].t0 >= CHU_KY * 1000)) demarrer();
  }

  // ---------- ảnh ----------
  let attenteImage = [];
  function photo(ev) {   // chụp ở lần vẽ tới (bộ đệm WebGL chỉ đọc được ngay sau khi vẽ)
    return new Promise(res => attenteImage.push(c => { ev.ecran = c; res(); }));
  }
  function composer(ev) {
    const src = ev.ecran; if (!src) return null;
    let w = src.width, h = src.height, sx = 0, sw = w;
    if (REG.kho === 'doc') { sw = Math.min(w, Math.round(h * 9 / 16)); sx = Math.round((w - sw) / 2); w = sw; }
    const k = REG.kho === 'doc' ? 1080 / w : Math.min(1, 1920 / Math.max(w, h)), c = document.createElement('canvas');   // story : 1080 × 1920
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext('2d');
    g.drawImage(src, sx, 0, sw, src.height, 0, 0, c.width, c.height);
    filigrane(g, c.width, c.height); bang(g, c.width, c.height, ev);
    return c;
  }
  const versBlob = c => new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));

  // gọi ngay sau renderer.render
  function apresRendu() {
    const now = performance.now();
    if (attenteImage.length) {
      const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
      c.getContext('2d').drawImage(canvas, 0, 0);
      for (const f of attenteImage) f(c);
      attenteImage = [];
    }
    gererRecs(now);
    if (recs.length && rg && now - tDernier >= 1000 / 31) {
      tDernier = now;
      rg.drawImage(canvas, 0, 0, rc.width, rc.height);
      filigrane(rg, rc.width, rc.height);
      // băng chữ của sự kiện hiện ra từ lúc có sự kiện tới hết đoạn quay
      const r = recs.find(r => r.ev && r.ev.t <= now);
      if (r) bang(rg, rc.width, rc.height, r.ev, Math.min(1, (now - r.ev.t) / 400));
    }
  }

  // ---------- sự kiện ----------
  let courant = null, tToast = 0;
  async function evenement(o) {
    const ev = { ...o, t: performance.now(), lien: o.lien || lien() };
    ev.texte = (o.texte || `${o.titre}${o.sous ? ' — ' + o.sous : ''}`) + `\nChơi cùng mình trong Trường em 3D: ${ev.lien}`;
    // video : giữ đoạn đang quay lâu nhất
    const r = recs.filter(r => !r.ev).sort((a, b) => a.t0 - b.t0)[0];
    if (r && now() - r.t0 > 1500) { r.ev = ev; r.tFin = now() + SAU_SK * 1000; ev.videoEnCours = true; }
    courant = ev;
    await photo(ev);
    toast(ev);
    if ($('csPanel').style.display === 'grid') majPanneau();
  }
  const now = () => performance.now();
  function quayNgay() {   // 🎬 quay QUAY_TAY giây từ bây giờ (ngoài game, hoặc khi chưa có video)
    if (!MIME || !courant) return;
    const r = demarrer(courant); if (!r) return;
    courant.video = null; courant.videoEnCours = true; courant.t = now();
    r.tFin = now() + QUAY_TAY * 1000; quayTay = r;
    closeModal('csPanel');
    ctx.indice?.(`Đang quay ${QUAY_TAY} giây… đi lại, nhìn quanh tùy ý. Xong bấm U để chia sẻ.`, 3500);
    const iv = setInterval(() => { if (r.fini || !recs.includes(r)) { clearInterval(iv); quayTay = null; toast(courant); } }, 300);
  }
  // ảnh bây giờ (nút 📤 hay phím U khi chưa có sự kiện mới)
  async function instant() {
    const h = hoSo();
    await evenement({ type: 'anh', titre: `${tenToi()} đang ở trường`, sous: [h.lop && 'Lớp ' + h.lop, h.khoa && 'Khóa ' + h.khoa].filter(Boolean).join(' · ') || 'Trường em 3D' });
  }

  // ---------- giao diện ----------
  const toastEl = $('csToast');
  function toast(ev) {
    $('csToastT').textContent = ev.titre;
    toastEl.classList.add('on'); clearTimeout(tToast);
    tToast = setTimeout(() => toastEl.classList.remove('on'), 15000);
  }
  $('csToastB').addEventListener('click', e => { e.stopPropagation(); ouvrir(); });
  $('csToastX').addEventListener('click', e => { e.stopPropagation(); toastEl.classList.remove('on'); });

  let urlImg = null, urlVid = null, blobImg = null;
  async function majPanneau() {
    const ev = courant; if (!ev) return;
    $('csTitre').textContent = ev.titre;
    $('csTexte').value = ev.texte;
    for (const b of document.querySelectorAll('#csKho button')) b.classList.toggle('on', b.dataset.v === REG.kho);
    $('csVideoAuto').checked = REG.video;
    const c = composer(ev);
    blobImg = c ? await versBlob(c) : null;
    if (urlImg) URL.revokeObjectURL(urlImg);
    urlImg = blobImg ? URL.createObjectURL(blobImg) : null;
    $('csImg').src = urlImg || '';
    if (urlVid) { URL.revokeObjectURL(urlVid); urlVid = null; }
    const v = $('csVid');
    if (ev.video) { urlVid = URL.createObjectURL(ev.video); v.src = urlVid; v.style.display = 'block'; }
    else { v.removeAttribute('src'); v.style.display = 'none'; }
    const enCours = ev.videoEnCours && !ev.video;
    $('csVidEtat').textContent = !MIME ? 'Trình duyệt này không quay được video, chỉ có ảnh.'
      : enCours ? 'Đang hoàn tất video…'
      : ev.video ? `Video ${Math.round(ev.videoDuree || 0)} giây (${(ev.video.size / 1e6).toFixed(1)} MB, .${EXT})`
      : 'Chưa có video cho khoảnh khắc này. Bấm « 🎬 Quay 8 giây » để quay từ bây giờ.';
    const peutFichier = f => { try { return !!navigator.canShare?.({ files: [f] }); } catch { return false; } };
    const fImg = blobImg && new File([blobImg], nomFichier('jpg'), { type: 'image/jpeg' });
    const fVid = ev.video && new File([ev.video], nomFichier(EXT), { type: ev.video.type });
    $('csPartImg').style.display = fImg && peutFichier(fImg) ? '' : 'none';
    $('csPartVid').style.display = fVid && peutFichier(fVid) ? '' : 'none';
    $('csDlVid').style.display = ev.video ? '' : 'none';
    $('csQuay').style.display = MIME && !ev.video && !enCours ? '' : 'none';
    $('csPartImg').onclick = () => partager(fImg);
    $('csPartVid').onclick = () => partager(fVid);
    $('csDlImg').onclick = () => telecharger(blobImg, nomFichier('jpg'));
    $('csDlVid').onclick = () => telecharger(ev.video, nomFichier(EXT));
  }
  function nomFichier(ext) {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return `truong-em-3d_${courant?.type || 'anh'}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.${ext}`;
  }
  async function partager(f) {
    const texte = $('csTexte').value;
    try { await navigator.share({ files: [f], text: texte, title: courant?.titre || 'Trường em 3D' }); }
    catch (e) { if (e?.name !== 'AbortError') { await copier(texte); ctx.indice?.('Máy không mở được bảng chia sẻ: đã chép lời giới thiệu, bạn tải file về rồi đăng nhé.', 4000); } }
  }
  function telecharger(b, nom) {
    if (!b) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nom;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function copier(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch { const ta = $('csTexte'); ta.select(); try { return document.execCommand('copy'); } catch { return false; } }
  }
  $('csFb').addEventListener('click', async () => {
    await copier($('csTexte').value);   // Facebook không nhận lời viết sẵn : chép để dán vào bài
    open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(courant?.lien || lien()), 'fbshare', 'width=640,height=560');
    ctx.indice?.('Đã chép lời giới thiệu: dán (Ctrl+V) vào ô viết bài Facebook. Muốn đăng ảnh / video thì tải về rồi thêm vào bài.', 6000);
  });
  $('csCopie').addEventListener('click', async () => { if (await copier($('csTexte').value)) ctx.indice?.('Đã chép lời giới thiệu và link vào game.', 2500); });
  $('csQuay').addEventListener('click', quayNgay);
  $('csVideoAuto').addEventListener('change', e => { REG.video = e.target.checked; sauverReg(); });
  for (const b of document.querySelectorAll('#csKho button')) b.addEventListener('click', () => { REG.kho = b.dataset.v; sauverReg(); majPanneau(); });
  $('csTexte').addEventListener('keydown', e => e.stopPropagation());

  async function ouvrir() {
    toastEl.classList.remove('on');
    if (!courant || (now() - courant.t > 60000 && !courant.videoEnCours)) await instant();
    openModal('csPanel'); majPanneau();
  }
  $('btnChiaSe')?.addEventListener('click', async () => { await instant(); openModal('csPanel'); majPanneau(); });
  addEventListener('keydown', e => {
    if (e.code !== 'KeyU' || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    if ($('csPanel').style.display === 'grid') { closeModal('csPanel'); return; }
    if (document.querySelector('.mod[style*="grid"]')) return;
    ouvrir();
  });

  return { apresRendu, evenement, ouvrir, instant, get courant() { return courant; }, get recs() { return recs.length; }, MIME };
}
