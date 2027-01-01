// Bộ nhớ đệm của trò chơi : tải một lần, lần sau chỉ tải những tệp đã đổi nội dung (anh LE, 1/1/2027).
// Danh sách « tệp → mã nội dung » (mã blob của git) lấy lại mỗi lần mở trang : trên Cloudflare là ds-tep.json do outils/cloudflare/xay.mjs làm,
// trên GitHub Pages (trang thử) hỏi thẳng API của GitHub, nên không ai phải làm lại danh sách khi đẩy lên main.
// Tệp nào mã không đổi thì lấy trong máy, không hỏi mạng. Tệp tải về phải đúng mã mới được giữ, nên trang chưa kịp cập nhật cũng không giữ nhầm bản cũ.
// Không lấy được danh sách : chạy như không có tệp này (hỏi mạng từng tệp) ; mất mạng hẳn thì dùng bản đã giữ. Trang .html luôn lấy từ mạng.
const KHO = 'visite-lycee-kho', GOC = new URL('./', self.location.href), DS = new URL('__ds', GOC).href, MA = 16;
const GITHUB = /\.github\.io$/.test(GOC.hostname) && `https://api.github.com/repos/${GOC.hostname.split('.')[0]}${GOC.pathname.replace(/\/$/, '')}/git/trees/main?recursive=1`;
let ds = null;   // Promise<{ tep: { đường dẫn: mã }, cu: 1 nếu không chắc là mới nhất }>

async function laMoi() {
  const kho = await caches.open(KHO);
  const cu = await kho.match(DS).then(r => r && r.json()).catch(() => null);
  let moi;
  try {
    const r = await fetch(GITHUB || new URL('ds-tep.json', GOC), { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw r.status;
    const j = await r.json();
    if (GITHUB && (j.truncated || !j.tree)) throw 'thiếu';
    moi = { tep: GITHUB ? Object.fromEntries(j.tree.filter(e => e.type === 'blob').map(e => [e.path, e.sha.slice(0, MA)])) : j };
  } catch { moi = { tep: cu?.tep || {}, cu: 1 }; }
  await kho.put(DS, new Response(JSON.stringify(moi))).catch(() => {});
  return moi;
}
const danhSach = () => ds ||= caches.open(KHO).then(k => k.match(DS)).then(r => r ? r.json() : laMoi()).catch(() => ({ tep: {}, cu: 1 }));
const khoa = ma => new URL('__kho/' + ma, GOC).href;
const duong = u => { try { return decodeURIComponent(u.pathname.slice(GOC.pathname.length)); } catch { return ''; } };
const dung = u => u.origin === GOC.origin && u.pathname.startsWith(GOC.pathname) && !/(\/|\.html|sw\.js|ds-tep\.json)$/.test(u.pathname);

async function giu(r, ma) {   // r : bản sao của trả lời ; chỉ giữ khi đúng mã
  const b = await r.arrayBuffer(), dau = new TextEncoder().encode(`blob ${b.byteLength}\0`), t = new Uint8Array(dau.length + b.byteLength);
  t.set(dau); t.set(new Uint8Array(b), dau.length);
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-1', t))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, MA);
  if (h !== ma) return;
  await (await caches.open(KHO)).put(khoa(ma), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'content-length': b.byteLength } }));
}
const tot = r => r.status === 200 && !r.redirected;

async function lay(e, u) {
  const d = await danhSach(), ma = d.tep[duong(u)];
  if (!ma) return fetch(e.request);
  const coSan = () => caches.open(KHO).then(k => k.match(khoa(ma))).catch(() => null);
  if (!d.cu) { const r = await coSan(); if (r) return r; }
  let r;
  try { r = await fetch(e.request, { cache: 'no-cache' }); } catch (loi) { const c = d.cu && await coSan(); if (c) return c; throw loi; }
  if (tot(r) && !d.cu) giuSau(e, giu(r.clone(), ma));
  return r;
}
const giuSau = (e, p) => { p = p.catch(() => {}); try { e.waitUntil(p); } catch {} };   // hết chỗ trong máy : thôi, không giữ

async function don(goi) {   // trang đã tải xong : giữ nốt những tệp tải trước khi bộ nhớ này chạy, bỏ những tệp không còn dùng
  const d = await danhSach(); if (d.cu) return;
  const kho = await caches.open(KHO), con = new Set(Object.values(d.tep)), co = new Set();
  for (const k of await kho.keys()) { const m = k.url.split('/__kho/')[1]; if (!m) continue; if (con.has(m)) co.add(m); else await kho.delete(k); }
  const can = goi.map(x => new URL(x)).filter(dung).filter(u => { const m = d.tep[duong(u)]; if (!m || co.has(m)) return false; co.add(m); return true; });
  await Promise.all([0, 1, 2].map(async () => { for (let u; u = can.pop();) { try { const r = await fetch(u.href, { cache: 'force-cache' }); if (tot(r)) await giu(r, d.tep[duong(u)]); } catch {} } }));
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data?.don) e.waitUntil(don(e.data.don).catch(() => {})); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.mode === 'navigate') { if (q.destination === 'document') { ds = laMoi().catch(() => ({ tep: {}, cu: 1 })); e.waitUntil(ds); } return; }   // mở trang : xem có gì mới
  if (q.method !== 'GET' || q.headers.has('range') || !dung(u)) return;
  e.respondWith(lay(e, u));
});
