// Bước 1 xuất GLB cây phố : node xuat_glb.js <ra.json>   (máy chủ tĩnh ở gốc repo, cổng 8123) ; bước 2 : xuat_glb.py
const { chromium } = require('playwright'), fs = require('fs');
const TEN = ['sau', 'xoai', 'nhan', 'bang', 'bang_do', 'bang_lang', 'bang_lang_hoa', 'hoa_sua', 'sao_den', 'long_nao', 'xa_cu', 'phuong', 'muong_hoa', 'da_si', 'loc_vung', 'hoang_nam', 'cau_vua', 'bang_dai_loan', 'cay_non'];
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
  await p.route('**/x.html', r => r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"/lib/three.module.js","three/addons/":"/lib/addons/"}}</script>' })); await p.goto('http://localhost:8123/x.html');
  const o = await p.evaluate(async TEN => { const { LOAI_CAY: L, dungMau, SAC } = await import('/v37/cay_ve.js'), O = await (await fetch('/v37/tp/cay_la2.json')).json(), kq = {};
    for (const k of TEN) { if (!L[k]) { kq[k] = null; continue; } const m = dungMau(L[k], L[k].dang[0], (k + 0).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), O, 0); kq[k] = { cao: m.cao, tan: m.tan, sac: SAC[k] || [1, 1, 1], muc: m.muc.map(g => ({ P: [...g.P], U: [...g.U], C: [...g.C], I: [...g.I] })) }; } return [kq, Object.keys(L)]; }, TEN);
  console.log(o[1].join(' ')); for (const k in o[0]) console.log(k, o[0][k] && o[0][k].muc.map(g => g.I.length / 3).join(' ')); fs.writeFileSync(process.argv[2], JSON.stringify(o[0])); await b.close(); })();
