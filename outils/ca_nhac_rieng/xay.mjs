// Bước 3 : gom mã v37 thành một tệp cho link ca nhạc riêng, và viết trang /happy-new-year/index.html từ v37/index.html.
// ESBUILD=<thư mục có node_modules/esbuild> node xay.mjs      (chạy lại khi v37 đổi ; mọi chỗ sửa đều kiểm tra, không thấy thì báo lỗi)
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const DAY = path.dirname(fileURLToPath(import.meta.url)), GOC = path.join(DAY, '../..'), V = path.join(GOC, 'v37'), RA = path.join(GOC, 'happy-new-year');
const esbuild = createRequire((process.env.ESBUILD || DAY) + '/x.js')('esbuild');
const nang = fs.readdirSync(RA + '/du_lieu').filter(f => f !== 'truong.bin').reduce((s, f) => s + fs.statSync(RA + '/du_lieu/' + f).size, 0);
const thay = (f, t, ds) => { for (const [a, b] of ds) { const n = t.split(a).length - 1; if (n !== 1) throw Error(`${f} : ${n} lần « ${String(a).slice(0, 80)} »`); t = t.replace(a, () => b); } return t; };
const doan = (f, t, a, b, moi) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw Error(`${f} : thiếu đoạn « ${a.slice(0, 60)} »`); return t.slice(0, i) + moi + t.slice(j); };
const NGUOI = ['fille', 'fille3', 'fille4', 'garcon2', 'ban2', 'ban3', 'ban5'];   // ca sĩ và 8 bạn nhảy (xepNhom, san_khau.js)
const SUA = {
  'game.js': t => {
    t = thay('game.js', t, [
      ["import { initXem, initSpectateur }", "import { napNho, dungBang, dungKhoi } from '../outils/ca_nhac_rieng/nap_nho.js';\nimport { ganChuot } from '../outils/ca_nhac_rieng/chuot.js';\nimport { initXem, initSpectateur }"],
      ['const NANG_TRUONG = 30e6;', `const NANG_TRUONG = ${nang};`],
      ["$('prog').textContent = `Đang tải ${KHU === 'pho' ? 'thành phố' : 'trường'}… ${pc}%`;", 'window.__moTien?.(f);'],
      ["const [meta, points] = await Promise.all([fetch(D + 'map.json').then(r => r.json()), fetch('points.json').then(r => r.json())]);", "const NHO = await napNho(fetchBin, (k, g) => { prog[k] = g; showProg(NANG_TRUONG); }), meta = NHO.meta, points = [];"],
      ["TEX_PHO = ['MILGROUND002', 'OPT_CUGROUNDA', 'PAVEMENT001', 'R14_KE']", 'TEX_PHO = []'],
      ["if (KHU === 'truong') await taiTruong(); else await Promise.all([taiPho(), taiAnh(TEX_PHO)]);", 'mapBuf = NHO.chamBuf; lmBufs = [null, NHO.sang];'],
      ["if (KHU === 'truong') dungTab();", 'dungBang(NHO, THREE, TABLEAUX, renderer, maxAniso);'],
      // nhìn quanh như trong bản đồ : bấm vào cảnh rồi di chuột ; Esc hoặc Alt hiện chuột, không hiện cửa sổ tạm dừng
      ['let chuotLibre = false;', "let chuotLibre = true;\nganChuot({ canvas, duoc: () => playing && !modal });"],
      ['if (document.pointerLockElement === canvas) chuotLibre = false;', ''],
      // ánh nắng trực tiếp : đêm diễn không dùng, thay bằng một điểm ảnh đen
      ["const mk = (buf, direct) => createImageBitmap", "const mk = (buf, direct) => !buf ? (t => { t.needsUpdate = true; return Promise.resolve(t); })(new THREE.DataTexture(new Uint8Array(4), 1, 1)) : createImageBitmap"],
      ["const HO = await fetch('../v31/ho/ho.json').then(r => r.json());", "const HO = await fetch('../v31/ho/ho.json').then(r => r.json()); HO.dat = [];"],
      ["if (KHU === 'truong') dungTruong(); else dungHoXa(-24);", `dungKhoi(NHO, { THREE, TABLEAUX, lmMaterial, matLod, ajouterChunk, CHUNKS, texSeule, bitmaps, nuoc: geo => { const xa = !hoChinh, wm = makeWater(geo, hoChinh || undefined); world.add(wm); wm.renderOrder = -0.5; EAUX.push(wm); doHo(wm); hoChinh ||= wm; geo.computeBoundingBox(); if (xa) dungHoXa(geo.boundingBox.max.y); } }); CULL.total = CHUNKS.length;`],
      ["if (!COT.phan.length || !COT.khoi.length) console.warn", 'if (!COT.khoi.length) console.warn'],
      ["if (!khu.pho && DAU_PHO.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) canKhu('pho').catch(() => {});", ''],
      ["if (!khu.truong && cachTruong(DOI, x, y) < 6000) canKhu('truong').catch(() => {});", ''],
    ]);
    return doan('game.js', t, 'function dungTruong() {', '// réglages de performance', '').replaceAll('canvas.requestPointerLock?.()', 'canvas.khongKhoaChuot?.()');   // chỉ chuot.js khóa chuột
  },
  'perso.js': t => thay('perso.js', t, [["// v37 : danh sách cho bot (máy) chọn hình", `for (const k of Object.keys(MODELES)) if (!${JSON.stringify(NGUOI)}.includes(k)) delete MODELES[k];\n// v37 : danh sách cho bot`],
    ["corps: 'garcon', taille: 1.65,\n  tete: 'garcon', haut: 'garcon', bas: 'garcon', chaussures: 'garcon',", "corps: 'fille', taille: 1.6,\n  tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille',"]]),
  'san_khau.js': t => { const cat = (a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw Error('san_khau.js : thiếu ' + a); return t.slice(i, j); };
    // menu « Chỉnh tempo » lấy nguyên từ bảng ca nhạc của v37 (nút, rồi các việc khi bấm)
    const menuTempo = cat("t: ['🥁 Chỉnh tempo'", "        e: ['✨").trim().replace(/,$/, ''), viecTempo = cat("$('skTocDo').addEventListener", "let g = [];").replace(' veDem();', '') + cat("let g = [];", " }\n    if (ct === 'video')");
    return thay('san_khau.js', t, [
    ['let ct = null, k = 0, kDich = 0,', 'let ct = null, k = 1, kDich = 1,'],   // vào là đêm luôn
    [`if (CHI) { N.innerHTML = '<button type="button" id="skDungV">⏯ Phát / dừng</button>'; $('skDungV').addEventListener('click', phatDung); return; }`,
      `if (CHI) { nutVideo(N); $('skUrl').placeholder = 'Dán link YouTube, playlist, Suno, mp3, Dropbox'; $('skNoi').textContent = '🎵 ' + (mayVideo()?.ten || 'Dán link bài khác, hoặc chọn trong 📜 Danh sách.'); N.append(...moCon({ ${menuTempo}, m: ['📺 Màn hình', d => d.append(chonMan(), nutTruoc())] })); ${viecTempo} return; }`],
    // link nhạc mp3 : trang nào cũng nghe được (không cần quyền lấy hình), màn sân khấu hiện tên bài
    ["video.src = u; nguon = u; manHinh = 1;", "tepNhac = /\\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i.test(new URL(u).pathname); video.crossOrigin = tepNhac ? null : 'anonymous'; video.src = u; nguon = u; manHinh = 1; if (tepNhac) phong.chu(tenTep(u), '🎵');"],
    ["  function chieu(u) {", "  let tepNhac = false; const tenTep = u => { let t = new URL(u).pathname.split('/').pop(); try { t = decodeURIComponent(t); } catch {} return t.replace(/\\.\\w{2,4}$/, '').replace(/[_+]+/g, ' ').trim().slice(0, 60) || 'Bài hát'; };\n  function chieu(u) {"],
    ["video.readyState > 1) phong.video(video);", "video.readyState > 1 && !tepNhac) phong.video(video);"],
    ["dai: video.duration || 0, ten: '',", "dai: video.duration || 0, ten: /^http/.test(nguon) ? tenTep(nguon) : '',"],
    ["if (nguon) return linkChung(nguon) ? nguon : null; const b = loaDang();", "if (nguon) return nguon; const b = loaDang();"],
    ["() => loiPhim('Không chiếu được video này', 'File hỏng, hoặc trang chứa video không cho lấy hình')", "() => tepNhac ? loiPhim('Không mở được bài này', 'Link sai, hoặc trang chứa bài hát không cho nghe') : loiPhim('Không chiếu được video này', 'File hỏng, hoặc trang chứa video không cho lấy hình')"],
    // tempo ghi sẵn trong ds_nhac.json (« nhip ») ; người xem chỉnh thì nhớ riêng cho trang này, không đụng tới phần ca nhạc
    ["localStorage.getItem('lycee-nhip')", "localStorage.getItem('lycee-nhip-rieng')"], ["localStorage.setItem('lycee-nhip',", "localStorage.setItem('lycee-nhip-rieng',"],
    ['let NHO = {}, baiNhip = null;', "let NHO = {}, baiNhip = null, NHIP_SAN = {}; fetch('../happy-new-year/ds_nhac.json').then(r => r.json()).then(a => { for (const x of a) if (x.nhip >= 60 && x.nhip <= 170) NHIP_SAN[x.l] = x.nhip; baiNhip = null; }).catch(() => {});"],
    ['if (NHO[m]) { baiNhip = m; return datNhip(NHO[m]); }', 'if (NHO[m] || NHIP_SAN[m]) { baiNhip = m; return datNhip(NHO[m] || NHIP_SAN[m]); }'],
    ["'▴ Đến lượt bạn' : '▴ Hiện bảng'", "'▴ Đến lượt bạn' : '🎵 Đổi bài, chỉnh tempo'"],
    // giữ chuột trái mà kéo : cùng chiều với bản đồ
    ["P.yaw += (e.clientX - keo[0]) * .2; P.pitch = Math.max(-80, Math.min(80, P.pitch + (e.clientY - keo[1]) * .2));", "P.yaw -= (e.clientX - keo[0]) * .12; P.pitch = Math.max(-89, Math.min(89, P.pitch - (e.clientY - keo[1]) * .12));"],
    ['>▴ Hiện bảng</button></div>', '>🎵 Đổi bài, chỉnh tempo</button></div>'],
    ["if (CHI) return chamNghe();", "if (CHI) { if (!window.__som) window.__moXong?.(); setInterval(() => { const t = mayVideo()?.ten; if (t && t !== tenCu) $('skNoi').textContent = '🎵 ' + (tenCu = t); }, 1000); return chamNghe(); }"],
    // YouTube đang chiếu quảng cáo : trạng thái vẫn là « chưa chạy » nhưng đồng hồ chạy, khỏi hiện nút
    ["else if (performance.now() - t0 > 4000 && m && m.st !== 3) b.style.display = '';", "else { const v = m?.vt?.() || 0; if (v !== vCu) { vCu = v; tCu = performance.now(); } b.style.display = performance.now() - t0 > 1500 && m && m.st !== 3 && performance.now() - tCu > 1500 ? '' : 'none'; }"],
    ['let xong = false; b.style.display', 'let xong = false, vCu = 0, tCu = -9e9; b.style.display'],
    ['async function moLinkCa({ ca, tu, lap, nhip }) {', "let tenCu = '';\n  async function moLinkCa({ ca, tu, lap, nhip }) {"],
  ]); },
  // trình phát đã mở sẵn trong lúc tải (window.__som, happy-new-year/index.html) : sân khấu nhận luôn, nhạc không ngắt
  'sk_yt.js': t => thay('sk_yt.js', t, [
    ["if (!window.YT?.Player) await new Promise", 'if (!window.YT?.Player && !window.__som?.tai) await new Promise'],
    ['const M = [taoMat(), taoMat()];', `const som = window.__som, KHUNG = 'display:none;position:fixed;overflow:hidden;z-index:3;pointer-events:none', HOP = \`position:absolute;left:0;top:0;width:\${W}px;height:\${H}px;transform-origin:0 0;background:#000;pointer-events:auto\`;
  const nhanSom = () => { const { khung, hop } = som; som.nhan = true; hop.addEventListener('pointerleave', () => { if (document.activeElement?.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); } }); return { khung, hop, y: null }; };
  const M = [som && !som.nhan ? nhanSom() : taoMat(), taoMat()];`],
    ["tat(); const l = luot; M[0].khung.style.display = 'block'; await napApi(); if (l !== luot) return; phim = id;", `if (som && !som.xong) {
      som.xong = true; const { khung, hop } = som; khung.style.cssText = KHUNG; hop.style.cssText = HOP; khung.className = hop.className = ''; window.__moXong?.();
      if (som.y && som.id === id && !som.loi) {
        const l = ++luot, y = som.y; phim = id; M[0].khung.style.display = 'block'; M[0].y = y; som.nghe = e => { if (l !== luot) return; if (e.data === 0) khiHet?.(); if (e.data === CHAY) khiChay?.(); }; som.hong = e => { if (l === luot) { tat(); khiLoi?.([101, 150].includes(e.data) ? 'cam' : 'hong'); } };
        khiSan?.(y); if (doi) moPhai(); return;
      }
      try { som.y?.destroy(); } catch {} hop.textContent = '';
    }
    tat(); const l = luot; M[0].khung.style.display = 'block'; await napApi(); if (l !== luot) return; phim = id;`],
    ["tat(); const l = luot; M[0].khung.style.display = 'block'; const ds", "if (som && !som.xong) { som.xong = true; som.khung.style.cssText = KHUNG; som.hop.style.cssText = HOP; som.khung.className = som.hop.className = ''; try { som.y?.destroy(); } catch {} som.hop.textContent = ''; window.__moXong?.(); }\n    tat(); const l = luot; M[0].khung.style.display = 'block'; const ds"],
  ]),
  'sk_phim.js': t => thay('sk_phim.js', t, [["fetch('./phim_truong.json')", "fetch('../happy-new-year/ds_nhac.json')"], ['<h3>🏫 Của cả trường ', '<h3>🎶 Có sẵn '], ['📜 Danh sách video</h2>', '📜 Danh sách nhạc</h2>']]),
};
const plugin = { name: 'rieng', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(GOC, 'lib/three.module.min.js') }));
  b.onResolve({ filter: /thanh_pho\.js$|cong_trinh\/thanh_nien\.js$/ }, () => ({ path: path.join(DAY, 'pho_rong.js') }));
  b.onLoad({ filter: /\/(v\d+|lib)\/.*\.js$/ }, a => { const f = path.relative(V, a.path), g = path.relative(GOC, a.path); let t = fs.readFileSync(a.path, 'utf8'); if (SUA[f]) t = SUA[f](t); return { contents: t.replaceAll('import.meta.url', `(new URL("../${g}", location.href).href)`), loader: 'js' }; });
} };
const r = await esbuild.build({ entryPoints: [DAY + '/vao.js'], bundle: true, format: 'esm', minify: true, target: 'es2022', outfile: RA + '/trang.js', plugins: [plugin], metafile: true, legalComments: 'none', external: ['../v17/firebase.js'], logLevel: 'warning', charset: 'utf8' });
const js = fs.readFileSync(RA + '/trang.js'); console.log('trang.js', (js.length / 1e6).toFixed(2), 'MB, gzip', (zlib.gzipSync(js, { level: 6 }).length / 1e6).toFixed(2), Object.keys(r.metafile.inputs).length, 'tệp');

// ---------- trang ----------
let h = fs.readFileSync(V + '/index.html', 'utf8'); const MO = fs.readFileSync(DAY + '/mo.html', 'utf8').split('<!--CAT-->'), ma = String(js.length) + '-' + zlib.crc32(js).toString(36);
h = doan('index.html', h, '<title>', '<link rel="preconnect"', MO[0].replaceAll('__MA__', ma));
h = thay('index.html', h, [
  ["addEventListener(t, e => { if (!DUOC", "addEventListener(t, e => { if (/^(text|range|file)$/.test(e.target?.type)) return; if (e.key === 'Alt') { e.preventDefault(); if (t === 'keydown' && !e.repeat) window.__chuot?.(); } if (!DUOC"],
  ['#touch,.mod){display:none!important}', '#touch,.mod:not(#skPh),#skPhQ,#skPhK){display:none!important}'],
  ['<body>\n', '<body>\n' + MO[1]],
]);
h = doan('index.html', h, '<script type="importmap">', '</body>', `<script type="module" src="../happy-new-year/trang.js?${ma}"></script>\n`);
fs.writeFileSync(RA + '/trang.html', h); console.log('index.html', (h.length / 1e3) | 0, 'KB ; dữ liệu', (nang / 1e6).toFixed(2), 'MB');
