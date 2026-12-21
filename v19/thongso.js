// Bảng thông số (FPS, thời gian khung hình, số lần vẽ, số tam giác…) để kiểm tra độ mượt.
// Bật / tắt : phím I hoặc F3. Mặc định : hiện. Ghi nhớ trong localStorage « lycee-thongso ».
// Đếm gộp mọi lần vẽ trong một khung hình (cả ảnh phản chiếu mặt hồ, cả hai mắt khi đeo kính).
export function initThongSo(renderer, opts = {}) {
  const css = document.createElement('style');
  css.textContent = `#thongso{position:fixed;left:8px;bottom:8px;z-index:30;font:12px/1.35 monospace;color:#e8f2ff;background:rgba(0,0,0,.62);
    padding:6px 9px;border-radius:6px;pointer-events:none;white-space:pre;max-width:96vw;overflow:hidden}
    #thongso b{color:#fff}#thongso .xau{color:#ff8a7a}#thongso .vua{color:#ffd36b}#thongso .tot{color:#8dffa0}
    body.cb #thongso{display:none!important}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'thongso'; document.body.appendChild(el);
  let hien = localStorage.getItem('lycee-thongso') !== '0';
  const ap = () => { el.style.display = hien ? 'block' : 'none'; };
  ap();
  addEventListener('keydown', e => {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.code === 'F3' || ((e.key === 'i' || e.key === 'I') && !e.ctrlKey && !e.altKey && !e.metaKey)) {
      if (e.code === 'F3') e.preventDefault();
      hien = !hien; localStorage.setItem('lycee-thongso', hien ? '1' : '0'); ap();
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
  renderer.render = (sc, cam) => {
    if (sau++ === 0) {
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
  let calls = 0, tris = 0, cpu = 0, gpuN = 0;
  const giat10 = [];   // thời điểm các lần giật (khung > 50 ms) trong 10 giây gần nhất
  function moiKhung() {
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
    if (now - tAff < 500 || !hien) return;
    const fps = n ? 1000 / (sumDt / n) : 0, moy = n ? sumDt / n : 0, cpuM = n ? cpu / n : 0;
    if (gpuN) gpuMs = gpuAcc / gpuN;
    const cls = fps >= 50 ? 'tot' : fps >= 30 ? 'vua' : 'xau';
    const c = renderer.domElement, pr = renderer.getPixelRatio();
    const mem = info.memory;
    let txt = `<b class="${cls}">${fps.toFixed(0)} FPS</b>  khung ${moy.toFixed(1)} ms (chậm nhất ${maxDt.toFixed(0)})  giật/10s <span class="${giat10.length ? 'xau' : 'tot'}">${giat10.length}</span>\n`
      + `lần vẽ ${calls}  tam giác ${(tris / 1000).toFixed(0)}k  CPU vẽ ${cpuM.toFixed(1)} ms` + (gpuMs !== null ? `  GPU ${gpuMs.toFixed(1)} ms` : '') + '\n'
      + `điểm ảnh ${c.width}×${c.height} (×${pr.toFixed(2)})  hình học ${mem.geometries}  ảnh ${mem.textures}`;
    if (performance.memory) txt += `  JS ${(performance.memory.usedJSHeapSize / 1048576).toFixed(0)} MB`;
    const ex = opts.extra?.(); if (ex) txt += '\n' + ex;
    if (gpu) txt += '\n' + gpu.replace(/[<>&]/g, '');
    el.innerHTML = txt;
    // đặt ngay trên thanh nút ở dưới (nếu thanh đang hiện)
    let bas = 8;
    for (const id of opts.au_dessus || ['bar2']) { const b = document.getElementById(id); if (b && b.offsetParent !== null) { const r = b.getBoundingClientRect(); if (r.height) bas = Math.max(bas, innerHeight - r.top + 6); } }
    el.style.bottom = bas + 'px';
    tAff = now; n = 0; sumDt = 0; maxDt = 0; cpu = 0; gpuAcc = 0; gpuN = 0;
  }
  return { moiKhung, get hien() { return hien; } };
}
