// Bảng thông số (FPS, thời gian khung hình, số lần vẽ, số tam giác…) để kiểm tra độ mượt.
// Bật / tắt : nút « 📊 FPS » ở giữa phía trên màn hình, hoặc phím I / F3. Mặc định : hiện. Ghi nhớ trong localStorage « lycee-thongso ».
// Đếm gộp mọi lần vẽ trong một khung hình (cả ảnh phản chiếu mặt hồ, cả hai mắt khi đeo kính).
export function initThongSo(renderer, opts = {}) {
  const css = document.createElement('style');
  css.textContent = `#thongso{position:fixed;right:8px;top:84px;z-index:30;font:12px/1.35 monospace;color:#e8f2ff;background:rgba(0,0,0,.62);
    padding:6px 9px;border-radius:6px;pointer-events:none;white-space:pre;max-width:96vw;overflow:hidden}
    #thongso b{color:#fff}#thongso .xau{color:#ff8a7a}#thongso .vua{color:#ffd36b}#thongso .tot{color:#8dffa0}
    #btnTS{position:fixed;right:10px;top:8px;z-index:31;background:rgba(0,0,0,.55);color:#fff;border:1px solid #fff4;
      border-radius:14px;padding:4px 11px;font:600 13px system-ui,sans-serif;cursor:pointer;min-height:0;line-height:1.3}
    #btnTS.on{background:#ffd277;color:#1d2430;border-color:#ffd277}
    #btnTSct{position:fixed;right:10px;top:40px;z-index:31;background:rgba(0,0,0,.55);color:#fff;border:1px solid #fff4;border-radius:14px;padding:3px 10px;font:600 12px system-ui,sans-serif;cursor:pointer;min-height:0;line-height:1.3}
    #btnTSct.on{background:#9fd8ff;color:#1d2430}
    #thongso .ct{color:#cfe3ff}
    @media (max-width:600px),(max-height:500px){#thongso{font-size:10px;padding:4px 7px}}
    body.dc #btnTS,body.ct #btnTS,body.baiOn #btnTS{top:52px;right:52px;left:auto;bottom:auto}
    body.dc #btnTSct,body.ct #btnTSct,body.baiOn #btnTSct{top:84px;right:52px}   /* anh LE : góc trên bên phải, cạnh nút ☰, không vướng nút đi lại */
    body.dc #thongso,body.ct #thongso{top:auto;right:auto;left:8px;bottom:44px}
    body.tsOv #thongso,body.tsOv #btnTS,body.cb #thongso,body.cb #btnTS,body.tcPhu #btnTS,body.tcPhu #thongso,body.tsOv #btnTSct,body.cb #btnTSct,body.tcPhu #btnTSct{display:none!important}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'thongso'; document.body.appendChild(el);
  const nut = document.createElement('button'); nut.id = 'btnTS'; nut.type = 'button'; nut.title = 'Ẩn / hiện bảng FPS (phím I)';
  document.body.appendChild(nut);
  // « 🔍 Chi tiết » : mỗi khung vẽ riêng một nhóm vật (tên lưới) vào ảnh ẩn để đếm lần vẽ, tam giác, thời gian GPU / CPU của nhóm đó
  const nutCt = document.createElement('button'); nutCt.id = 'btnTSct'; nutCt.type = 'button'; nutCt.title = 'Tam giác, lần vẽ, thời gian vẽ của từng loại vật (phím Shift+I)'; document.body.appendChild(nutCt);
  let hien = localStorage.getItem('lycee-thongso') !== '0', chiTiet = localStorage.getItem('lycee-thongso-ct') === '1';
  const ap = () => { el.style.display = hien ? 'block' : 'none'; nut.textContent = hien ? '📊 Ẩn FPS' : '📊 FPS'; nut.classList.toggle('on', hien); nutCt.style.display = hien ? '' : 'none'; nutCt.textContent = chiTiet ? '🔍 Ẩn chi tiết' : '🔍 Chi tiết'; nutCt.classList.toggle('on', chiTiet); };
  const batCt = () => { chiTiet = !chiTiet; localStorage.setItem('lycee-thongso-ct', chiTiet ? '1' : '0'); NH.clear(); ap(); };
  nutCt.addEventListener('click', e => { e.stopPropagation(); batCt(); nutCt.blur(); }); nutCt.addEventListener('pointerdown', e => e.stopPropagation()); nutCt.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  ap();
  // ẩn nút + bảng khi đang ở cửa sổ vào trường
  const ov = document.getElementById('ov');
  if (ov) setInterval(() => document.body.classList.toggle('tsOv', getComputedStyle(ov).display !== 'none'), 400);
  const bat = () => { hien = !hien; localStorage.setItem('lycee-thongso', hien ? '1' : '0'); ap(); };
  nut.addEventListener('click', e => { e.stopPropagation(); bat(); nut.blur(); });
  nut.addEventListener('pointerdown', e => e.stopPropagation());
  nut.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'F3' || ((e.key === 'i' || e.key === 'I') && !e.ctrlKey && !e.altKey && !e.metaKey)) {
      if (e.code === 'F3') e.preventDefault();
      if (e.shiftKey && e.code !== 'F3') { if (!hien) bat(); batCt(); return; }
      bat();
    }
  });

  // tên card đồ họa
  const gl = renderer.getContext();
  let gpu = '';
  try { const x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch {}
  gpu = String(gpu).replace(/ANGLE \(|\)$|Direct3D\S*|vs_\S+|ps_\S+|\(0x[0-9A-Fa-f]+\)/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);

  // thời gian GPU (nếu trình duyệt cho phép)
  const tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const queries = []; let gpuMs = null, gpuAcc = 0, qOpen = null;

  // thời gian CPU của renderer.render (lần gọi ngoài cùng)
  const info = renderer.info; info.autoReset = false;
  const render0 = renderer.render.bind(renderer);
  let sau = 0, cpuAcc = 0;
  let canh = null, may = null;
  renderer.render = (sc, cam) => {
    if (sau++ === 0) { if (!opts.canh && !renderer.getRenderTarget() && cam.isPerspectiveCamera) { canh = sc; may = cam; }
      if (tq && !qOpen && queries.length < 4) { qOpen = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, qOpen); }
      const t0 = performance.now();
      try { render0(sc, cam); } finally {
        cpuAcc += performance.now() - t0; sau = 0;
        if (qOpen) { gl.endQuery(tq.TIME_ELAPSED_EXT); queries.push(qOpen); qOpen = null; }
      }
    } else { try { render0(sc, cam); } finally { sau--; } }
  };

  // mỗi khung hình : đọc số liệu của khung trước rồi đặt lại
  let tPrev = performance.now(), n = 0, sumDt = 0, maxDt = 0, giat = 0, tAff = tPrev;
  let calls = 0, tris = 0, cpu = 0, gpuN = 0, jsAcc = 0, jsN = 0, ctAcc = 0;
  const giat10 = [];   // thời điểm các lần giật (khung > 50 ms) trong 10 giây gần nhất
  // --- chi tiết theo nhóm ---
  const NEN = '\u0000nền', NH = new Map(), tqN = [];   // NEN : vẽ cảnh không có vật nào (xoá màn, bầu trời…) để trừ ra
  let dsDo = [], iDo = 0, rt = null, tChuKy = 0;
  const tenNhom = m => { let n = m.name; for (let p = m.parent; !n && p; p = p.parent) n = p.name; return opts.nhom?.(n || '', m) || n || '(không tên)'; };
  function doNhom() {
    if (opts.canh) [canh, may] = opts.canh(); if (!canh || !may) return;
    const tat = []; canh.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) tat.push(o); });   // vật đang hiện ở khung này
    const ten = new Map(); for (const o of tat) ten.set(o, o.userData.tenTS ??= tenNhom(o));
    if (iDo >= dsDo.length) {   // chu kỳ mới : danh sách nhóm
      const g = new Set(ten.values()); g.add(NEN); dsDo = [...g]; iDo = 0; tChuKy = performance.now();
      for (const k of NH.keys()) if (!g.has(k)) NH.delete(k);
    }
    const d = { k: dsDo[iDo++] }, cu = [];
    for (const o of tat) if (ten.get(o) !== d.k) { o.visible = false; cu.push(o); }
    const w = renderer.domElement.width, h = renderer.domElement.height;
    if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt = new (opts.THREE?.WebGLRenderTarget || renderer.constructor.RT)(w, h, { samples: 0 }); }
    const c0 = info.render.calls, t0 = info.render.triangles, tt = performance.now(), bg = canh.background, rtCu = renderer.getRenderTarget(), sx = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    let q = null; if (tq && tqN.length < 40) { q = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, q); }
    try { renderer.setRenderTarget(rt); renderer.clear(); render0(canh, may); } finally { if (q) gl.endQuery(tq.TIME_ELAPSED_EXT); renderer.setRenderTarget(rtCu); renderer.shadowMap.autoUpdate = sx; for (const o of cu) o.visible = true; }
    const r = NH.get(d.k) || NH.set(d.k, {}).get(d.k); r.ve = info.render.calls - c0; r.tg = info.render.triangles - t0; r.cpu = performance.now() - tt; if (q) tqN.push([q, r]);
    info.render.calls = c0; info.render.triangles = t0;
  }
  function docTqN() { while (tqN.length) { const [q, r] = tqN[0]; if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; if (!gl.getParameter(tq.GPU_DISJOINT_EXT)) r.gpu = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); tqN.shift(); } }
  function bangNhom(tris = 0, calls = 0) { const coGpu = [...NH.values()].some(r => r.gpu !== undefined), nen = NH.get(NEN) || {}, b = coGpu ? nen.gpu || 0 : nen.cpu || 0, tg = r => Math.max(0, (coGpu ? r.gpu ?? 0 : r.cpu) - b); const ds = [...NH].filter(([k, r]) => r.ve && k !== NEN).sort((a, b) => tg(b[1]) - tg(a[1]) || b[1].tg - a[1].tg); const tat = ds.slice(14), sv = ds.reduce((s, [, r]) => s + r.ve, 0), st = ds.reduce((s, [, r]) => s + r.tg, 0); ds.length = Math.min(ds.length, 14);
    const kk = (v, t) => String(v).padStart(7) + ((t / 1000).toFixed(t < 1e4 ? 1 : 0) + 'k').padStart(10), them = (tat.length ? '\n' + `còn ${tat.length} nhóm nhỏ khác`.padEnd(22) + kk(tat.reduce((s, [, r]) => s + r.ve, 0), tat.reduce((s, [, r]) => s + r.tg, 0)) : '') + (tris > st ? '\n' + 'bóng nắng, mặt hồ…'.padEnd(22) + kk(Math.max(0, calls - sv), tris - st) + '  (vẽ thêm ngoài khung nhìn chính)' : '');
    if (!ds.length) return '';
    return '\n<span class="ct">' + 'nhóm'.padEnd(22) + 'lần vẽ'.padStart(7) + 'tam giác'.padStart(10) + (coGpu ? 'GPU ms' : 'CPU ms').padStart(8) + '\n' + ds.map(([k, r]) => k.slice(0, 21).replace(/[<>&]/g, '').padEnd(22) + String(r.ve).padStart(7) + ((r.tg / 1000).toFixed(r.tg < 1e4 ? 1 : 0) + 'k').padStart(10) + tg(r).toFixed(2).padStart(8)).join('\n') + them + `\n(mỗi nhóm vẽ riêng một lần, đã trừ ${b.toFixed(2)} ms của một lượt vẽ trống)</span>`; }
  let so = null, ep = false;   // so : số đo nửa giây gần nhất, có cả khi bảng đang ẩn ; ep : tính chữ của bảng dù người chơi đang ẩn nó (đua xe đạp)
  function moiKhung() {
    if (chiTiet && hien) { const t0 = performance.now(); try { doNhom(); docTqN(); ctAcc += performance.now() - t0; } catch (e) { console.warn('thongso chi tiết', e); chiTiet = false; ap(); } }
    const now = performance.now(), dt = now - tPrev; tPrev = now;
    if (dt < 1000) { n++; sumDt += dt; if (dt > maxDt) maxDt = dt; if (dt > 50) { giat++; giat10.push(now); } }
    calls = info.render.calls; tris = info.render.triangles; cpu += cpuAcc; cpuAcc = 0;
    info.reset();
    // lire les requêtes GPU terminées
    while (queries.length) {
      const q = queries[0];
      if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
      const disj = gl.getParameter(tq.GPU_DISJOINT_EXT);
      if (!disj) { gpuAcc += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gpuN++; }
      gl.deleteQuery(q); queries.shift();
    }
    while (giat10.length && now - giat10[0] > 10000) giat10.shift();
    if (now - tAff < 500) return;
    so = { fps: n ? n * 1000 / sumDt : 0, cham: maxDt, giat: giat10.length }; if (!hien && !ep) { tAff = now; n = 0; sumDt = 0; maxDt = 0; cpu = 0; gpuAcc = 0; gpuN = 0; return; }
    const fps = n ? 1000 / (sumDt / n) : 0, moy = n ? sumDt / n : 0, cpuM = n ? cpu / n : 0;
    if (gpuN) gpuMs = gpuAcc / gpuN;
    const cls = fps >= 50 ? 'tot' : fps >= 30 ? 'vua' : 'xau';
    const c = renderer.domElement, pr = renderer.getPixelRatio();
    const mem = info.memory;
    let txt = `<b class="${cls}">${fps.toFixed(0)} FPS</b>  khung ${moy.toFixed(1)} ms (chậm nhất ${maxDt.toFixed(0)})  giật/10s <span class="${giat10.length ? 'xau' : 'tot'}">${giat10.length}</span>\n`
      + `lần vẽ ${calls}  tam giác ${(tris / 1000).toFixed(0)}k  CPU vẽ ${cpuM.toFixed(1)} ms` + (gpuMs !== null ? `  GPU ${gpuMs.toFixed(1)} ms` : '') + '\n'
      + (jsN ? `JS cả khung ${(jsAcc / jsN).toFixed(1)} ms (ngoài vẽ ${Math.max(0, (jsAcc - ctAcc) / jsN - cpuM).toFixed(1)} ms` + (ctAcc ? `, riêng phép đo chi tiết ${(ctAcc / jsN).toFixed(1)} ms` : '') + ')\n' : '')
      + `điểm ảnh ${c.width}×${c.height} (×${pr.toFixed(2)})  hình học ${mem.geometries}  ảnh ${mem.textures}`;
    if (performance.memory) txt += `  JS ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB`;
    const ex = opts.extra?.(); if (ex) txt += '\n' + ex;
    if (chiTiet) txt += bangNhom(tris, calls);
    if (gpu) txt += '\n' + gpu.replace(/[<>&]/g, '');
    el.innerHTML = txt;
    tAff = now; n = 0; sumDt = 0; maxDt = 0; cpu = 0; gpuAcc = 0; gpuN = 0; jsAcc = 0; jsN = 0; ctAcc = 0;
  }
  return { moiKhung, ghiKhung(ms) { jsAcc += ms; jsN++; }, get hien() { return hien; }, get so() { return so; }, ep(v) { ep = v; } };
}
