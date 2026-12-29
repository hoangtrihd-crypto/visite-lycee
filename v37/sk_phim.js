// v30 (anh LE) : thanh tua video, link đã lưu của từng người, danh sách phim chung của trường.
// Link riêng : localStorage lycee-phim (mỗi trình duyệt một danh sách).
// Danh sách chung = phim_truong.json (có sẵn trên trang) + Firebase phim/{id} = { l, ten, t }.
// Chỉ quản lý ghi được phim/ : ai nhập đúng mã khoa (anh LE đặt trong Firebase, không ai đọc được) thì quanly/{uid} được nhận.
// Đổi khoa là mọi quản lý cũ hết quyền. Luật : outils/firebase/rules_v30.json.
import { linkChung } from './sk_chung.js';
import { docSuno, tenSuno, docSC, hoiSC } from './sk_yt.js';

const TOI_DA = 100, KHO = 'lycee-phim', QL = 'lycee-quanly';
const gio = s => { s = Math.max(0, Math.floor(s || 0)); const h = s / 3600 | 0, m = (s / 60 | 0) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
// playlist YouTube : ?list=… (WL, LL là danh sách riêng của từng người, YouTube không cho trang khác đọc)
export function docDs(u) { try { const L = new URL(String(u).trim()), l = L.searchParams.get('list'); return /(^|\.)(youtube\.com|youtu\.be)$/.test(L.hostname) && /^[\w-]{10,64}$/.test(l || '') ? l : null; } catch { return null; } }
export const linkDs = l => 'https://www.youtube.com/playlist?list=' + l;
const chungDuoc = l => linkChung(l) || !!docDs(l);   // cả trường xem được
// link nào cũng về một dạng gọn : yt:MÃ, link playlist, hoặc https
export function gonLink(u) {
  u = String(u || '').trim(); if (/^yt:[\w-]{11}$/.test(u)) return u; const d = docDs(u); if (d) return linkDs(d); const y = window.__nhac?.docLink?.(u); if (y?.l === 'yt') return 'yt:' + y.v; const s = docSuno(u); if (s) return s.l || null; const c = docSC(u); if (c) return c.l || null;
  try { const L = new URL(u); return L.protocol === 'https:' && L.href.length <= 400 ? L.href : null; } catch { return null; }
}
export const moLink = l => (l.startsWith('yt:') ? 'https://youtu.be/' + l.slice(3) : l);
// mã gọn trong link chia sẻ ca nhạc (?ca=) : yt:MÃ, pl:PLAYLIST[:MÃ bài đầu], hoặc link Dropbox
export const maCa = (l, v) => (docDs(l) ? 'pl:' + docDs(l) + (/^yt:/.test(v || '') ? ':' + v.slice(3) : '') : l);
export function docCa(m) { const p = /^pl:([\w-]{10,64})(?::([\w-]{11}))?$/.exec(m || ''); if (p) return { ds: p[1], v: p[2] || null, link: p[2] ? `https://www.youtube.com/watch?v=${p[2]}&list=${p[1]}` : linkDs(p[1]) }; return linkChung(m || '') ? { ds: null, v: m, link: moLink(m) } : null; }
const tenTam = l => { if (docSuno(l)) return tenSuno(l); if (docDs(l)) return 'Playlist YouTube'; if (l.startsWith('yt:')) return 'YouTube ' + l.slice(3); try { const L = new URL(l); return decodeURIComponent(L.pathname.split('/').pop()) || L.hostname; } catch { return l; } };
export async function tenYT(l) { if (docSC(l)?.l) return (await hoiSC(l))?.ten || null; if (!l.startsWith('yt:') && !docDs(l)) return null; try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(moLink(l)), { signal: AbortSignal.timeout(5000) }); return r.ok ? String((await r.json()).title || '').slice(0, 80) || null : null; } catch { return null; } }

export function initPhim({ ctx, $, mayVideo, nguon, chieuLink, phatHang, laKhach }) {
  const R = () => ctx.MU?.()?.R, uid = () => ctx.MU?.()?.uid;
  const doc = () => { try { const a = JSON.parse(localStorage.getItem(KHO) || '[]'); return Array.isArray(a) ? a.filter(x => gonLink(x?.l) === x?.l && typeof x.ten === 'string') : []; } catch { return []; } };
  const ghi = a => { try { localStorage.setItem(KHO, JSON.stringify(a.slice(0, TOI_DA))); return true; } catch { ctx.indice('Trình duyệt không cho lưu.', 3000); return false; } };
  let sanCo = null, chung = {}, mayChu = null, dungNghe = null, ql = localStorage.getItem(QL) === '1', keo = false;

  document.body.insertAdjacentHTML('beforeend', `<div class="mod" id="skPh"><div class="card"><h2>📜 Danh sách video</h2><p class="note" id="skPhNote"></p>
  <h3>🏫 Của cả trường <button type="button" class="het" id="skPhCH">▶ Phát hết</button></h3><div id="skPhC" class="dsp"></div><h3>⭐ Của bạn <button type="button" class="het" id="skPhRH">▶ Phát hết</button></h3><div id="skPhR" class="dsp"></div>
  <form id="skPhK" style="display:none"><label>Mã quản lý <input type="password" id="skPhMa" maxlength="40" autocomplete="off"></label><button type="submit">Nhận quyền</button></form>
  <div class="row" style="margin-top:10px"><button type="button" class="ghost" id="skPhQ">🔑 Quản lý</button><button type="button" class="ghost" id="skPhD">Đóng</button></div></div></div>`);
  const css = document.createElement('style'); css.textContent = `.dsp{display:flex;flex-direction:column;gap:6px}#skPh .het{min-height:34px;padding:3px 11px;font-size:14px;margin-left:8px;background:#2a45aa;border-radius:10px}.dsp .h{display:flex;gap:6px;align-items:stretch}.dsp button{min-height:42px;padding:6px 11px;font-size:15px;background:#2f3a4d;border-radius:10px}.dsp .m{flex:1;min-width:0;text-align:left;overflow-wrap:anywhere;line-height:1.3}.dsp .m:disabled{opacity:.75;cursor:default}.dsp p{margin:2px 0;opacity:.75;font-size:14px}
#skPhK label{display:flex;gap:10px;align-items:center;margin:12px 0 8px}#skPhK input{font:16px "Be Vietnam Pro",sans-serif;padding:8px;border-radius:8px;border:1px solid #667;background:#fff;color:#111;flex:1;min-width:0}
#skTua{display:none;align-items:center;gap:8px;margin-top:7px;flex-basis:100%}#skTua input{flex:1;min-width:0;height:30px;accent-color:#ffd23c;padding:0!important;border:0!important;background:none!important}#skTua span{font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}#skNut #skTua button{padding:4px 10px;font-size:14px}`; document.head.append(css);

  function nghe() {
    if (sanCo === null) { sanCo = []; fetch('./phim_truong.json').then(r => (r.ok ? r.json() : [])).then(a => { sanCo = (Array.isArray(a) ? a : []).filter(x => x && chungDuoc(gonLink(x.l) || '')).map(x => ({ l: gonLink(x.l), ten: String(x.ten || '').slice(0, 80) })); ve(); }).catch(() => {}); }
    const r = R(); if (dungNghe || !r) return;
    dungNghe = r.ecouter('phim', { valeur: v => { mayChu = true; chung = v && typeof v === 'object' ? v : {}; ve(); }, erreur: () => { mayChu = false; ve(); } });
  }
  // danh sách chung, bỏ link hỏng và link trùng
  function dsChung() {
    const co = new Set(), D = []; for (const x of [...Object.entries(chung).map(([id, x]) => ({ id, l: x?.l, ten: String(x?.ten || ''), t: +x?.t || 0 })).sort((a, b) => a.t - b.t), ...(sanCo || [])]) if (typeof x.l === 'string' && gonLink(x.l) === x.l && chungDuoc(x.l) && !co.has(x.l)) { co.add(x.l); D.push(x); } return D;
  }
  const nut = (chu, tua, f, lop = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = chu; b.title = tua; b.className = lop; b.addEventListener('click', f); return b; };
  function hang(x, phu) { const h = document.createElement('div'); h.className = 'h'; const b = nut((docDs(x.l) ? '📃 ' : '▶ ') + (x.ten || tenTam(x.l)), 'Chiếu video này', () => { ctx.closeModal('skPh'); chieuLink(moLink(x.l)); }, 'm'); b.disabled = laKhach(); h.append(b, ...phu); return h; }
  const trong = t => { const p = document.createElement('p'); p.textContent = t; return p; };
  function ve() {
    if ($('skPh').style.display !== 'grid') return; const rieng = doc(), C = dsChung(), trongC = new Set(C.map(x => x.l)), coRieng = new Set(rieng.map(x => x.l));
    $('skPhNote').textContent = laKhach() ? 'Bạn đang xem cùng người khác: chỉ người mở chương trình mới đổi được video.' : 'Bấm vào một video để chiếu.';
    $('skPhC').replaceChildren(...(C.length ? C.map(x => hang(x, [...(coRieng.has(x.l) ? [] : [nut('⭐', 'Lưu vào danh sách của bạn', () => them(x.l, x.ten))]), ...(ql && x.id ? [nut('🗑', 'Bỏ khỏi danh sách của trường', () => xoaChung(x))] : [])])) : [trong('Chưa có video nào.')]));
    $('skPhR').replaceChildren(...(rieng.length ? rieng.map(x => hang(x, [...(ql && chungDuoc(x.l) && !trongC.has(x.l) ? [nut('🏫', 'Thêm vào danh sách của trường', () => themChung(x))] : []), nut('✏️', 'Đổi tên', e => doiTen(x, e.currentTarget)), nut('🗑', 'Xóa khỏi danh sách của bạn', () => { ghi(doc().filter(y => y.l !== x.l)); ve(); })])) : [trong('Chưa lưu video nào. Khi đang chiếu, bấm ⭐ Lưu video đang chạy.')]));
    for (const [id, D] of [['skPhCH', C], ['skPhRH', rieng]]) { const ds = D.map(x => x.l).filter(l => !docDs(l)), b = $(id); b.style.display = ds.length > 1 && !laKhach() ? '' : 'none'; b.onclick = () => { ctx.closeModal('skPh'); phatHang(ds); }; }   // playlist YouTube thì bấm riêng từng cái
    $('skPhQ').textContent = ql ? '🔑 Thôi quản lý' : '🔑 Quản lý';
  }
  function doiTen(x, b) { const h = b.parentElement, i = document.createElement('input'); i.type = 'text'; i.maxLength = 80; i.value = x.ten; i.style.cssText = 'flex:1;min-width:0;font:16px "Be Vietnam Pro",sans-serif;padding:8px;border-radius:8px;border:1px solid #667;background:#fff;color:#111'; const xong = () => { const t = i.value.trim(); if (t) ghi(doc().map(y => (y.l === x.l ? { ...y, ten: t } : y))); ve(); };
    i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') xong(); else if (e.key === 'Escape') ve(); }); h.replaceChildren(i, nut('✓', 'Lưu tên', xong)); i.focus(); i.select(); }
  async function them(l, ten) {
    if (doc().some(x => x.l === l)) return ctx.indice('Video này đã có trong danh sách của bạn.', 2500);
    if (doc().length >= TOI_DA) return ctx.indice(`Danh sách của bạn đã đủ ${TOI_DA} video. Xóa bớt rồi lưu tiếp nhé.`, 4000);
    if (!ghi([{ l, ten: String(ten || '').slice(0, 80) || tenTam(l) }, ...doc()])) return; ctx.indice('⭐ Đã lưu vào danh sách của bạn.', 2500); ve();
    if (!ten) { const t = await tenYT(l); if (t) { ghi(doc().map(x => (x.l === l && x.ten === tenTam(l) ? { ...x, ten: t } : x))); ve(); } }
  }
  // lưu video đang chiếu ; chưa chiếu gì thì lưu link trong ô
  function luuNay() {
    const o = $('skUrl')?.value.trim(), dang = nguon(); if (!o && dang?.startsWith('blob:')) return ctx.indice('Video trong máy không có link nên không lưu được.', 3500);
    const co = dang && !dang.startsWith('blob:'), l = gonLink(co ? dang : o); if (!l) return ctx.indice(o && !co ? 'Link phải bắt đầu bằng https://' : 'Dán link hoặc chiếu một video rồi bấm ⭐ Lưu video đang chạy.', 3500);
    them(l, l === dang && !docDs(l) ? mayVideo()?.ten : '');
  }
  const tuChoi = 'Máy chủ không nhận. Mã quản lý đã đổi, hoặc luật mới chưa được dán vào Firebase.';
  async function themChung(x) { const r = R(); if (!r) return ctx.indice('Chưa nối được máy chủ.', 3000); try { await r.set('phim/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { l: x.l, ten: x.ten.slice(0, 80), t: Math.round(r.heure()) }); ctx.indice('🏫 Cả trường đã thấy video này.', 2500); } catch { ctx.indice(tuChoi, 5000); } }
  async function xoaChung(x) { const r = R(); if (!r) return ctx.indice('Chưa nối được máy chủ.', 3000); try { await r.remove('phim/' + x.id); } catch { ctx.indice(tuChoi, 5000); } }
  const datQL = v => { ql = v; try { v ? localStorage.setItem(QL, '1') : localStorage.removeItem(QL); } catch {} ve(); };
  $('skPhQ').addEventListener('click', () => { if (ql) { const r = R(); r?.remove('quanly/' + uid())?.catch?.(() => {}); return datQL(false); } const f = $('skPhK'), v = f.style.display === 'none'; f.style.display = v ? 'block' : 'none'; if (v) $('skPhMa').focus(); });
  $('skPhK').addEventListener('submit', async e => { e.preventDefault(); const ma = $('skPhMa').value.trim(), r = R(); if (!ma) return; if (!r) return ctx.indice('Chưa nối được máy chủ.', 3000);
    try { try { await r.set('quanly/' + uid(), ma); } catch (x) { if (!/^\d{1,15}$/.test(ma)) throw x; await r.set('quanly/' + uid(), +ma); }   /* khoa toàn số thì Firebase lưu thành số */ $('skPhMa').value = ''; $('skPhK').style.display = 'none'; datQL(true); ctx.indice('🔑 Bạn là quản lý: bấm 🏫 cạnh một video đã lưu để thêm cho cả trường.', 5000); } catch { ctx.indice('Mã chưa đúng, hoặc luật mới chưa được dán vào Firebase.', 5000); } });
  $('skPhMa').addEventListener('keydown', e => e.stopPropagation()); $('skPhD').addEventListener('click', () => ctx.closeModal('skPh'));
  function moDs() { ctx.openModal('skPh'); nghe(); ve(); }

  // ---------- phần nút trong bảng « Chiếu video » ----------
  function gan(N) {
    (N.querySelector('#skHangLuu') || N).append(nut('⭐ Lưu video đang chạy', 'Lưu vào danh sách của bạn', luuNay), nut('📜 Danh sách đã lưu', 'Video đã lưu và danh sách của trường', moDs)); if (laKhach()) return;
    N.insertAdjacentHTML('beforeend', '<div id="skTua"><button type="button" id="skLui" title="Lùi 10 giây">⏪ 10</button><input type="range" id="skTh" min="0" max="1" step="0.1" value="0" aria-label="Tua video"><button type="button" id="skToi" title="Tới 10 giây">10 ⏩</button><span id="skGioV"></span></div>');
    const h = $('skTh'), nhay = d => { const m = mayVideo(); if (m?.dai) tua(Math.min(m.dai - .5, Math.max(0, m.vt() + d))); };
    h.addEventListener('input', () => { keo = true; $('skGioV').textContent = `${gio(+h.value)} / ${gio(+h.max)}`; }); h.addEventListener('change', () => { keo = false; tua(+h.value); h.blur(); });
    $('skLui').addEventListener('click', () => nhay(-10)); $('skToi').addEventListener('click', () => nhay(10)); keo = false; nhip();
  }
  let hoan = 0; function tua(t) { mayVideo()?.tua(t); hoan = performance.now() + 700; const h = $('skTh'); h.value = t; $('skGioV').textContent = `${gio(t)} / ${gio(+h.max)}`; }
  function nhip() {   // kim chạy theo video ; video trực tiếp hoặc chưa có hình thì giấu thanh tua
    const d = $('skTua'); if (!d) return; const m = mayVideo(), dai = m?.dai, co = dai > 1 && isFinite(dai); if ((d.style.display === 'flex') !== !!co) d.style.display = co ? 'flex' : 'none'; if (!co || keo || performance.now() < hoan) return;
    const h = $('skTh'); if (+h.max !== dai) h.max = dai; h.value = m.vt(); $('skGioV').textContent = `${gio(m.vt())} / ${gio(dai)}`;
  }
  setInterval(nhip, 400);
  return { gan, moDs };
}
