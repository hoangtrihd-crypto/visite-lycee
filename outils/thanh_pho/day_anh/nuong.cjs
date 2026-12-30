// node outils/thanh_pho/day_anh/nuong.cjs [cổng=8766] : mở nuong_day.html bằng chromium, lưu v37/tp/day_roi.webp (thu nhỏ 2 lần, webp có kênh trong suốt)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => { const P = process.argv[2] || 8766, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
  p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('lỗi', e.message));
  await p.goto(`http://localhost:${P}/outils/thanh_pho/day_anh/nuong_day.html`); await p.waitForFunction(() => window.__anh, null, { timeout: 120000 });
  const u = await p.evaluate(() => window.__anh), t = '/tmp/day_roi_to.png'; fs.writeFileSync(t, Buffer.from(u.split(',')[1], 'base64')); await b.close();
  const ra = path.join(__dirname, '../../../v37/tp/day_roi.webp');
  execFileSync('python3', ['-c', `from PIL import Image; a=Image.open('${t}').convert('RGBA'); a=a.resize((a.width//2,a.height//2), Image.LANCZOS); a.save('${ra}', 'WEBP', quality=88, method=6); print(a.size)`], { stdio: 'inherit' });
})();
