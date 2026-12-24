// v25 (anh LE) : 📻 loa trường. Ai cũng gửi được một bài lên loa để tặng một người hoặc cả trường : link YouTube, SoundCloud, hoặc file mp3.
// Mọi người nghe cùng một bài, cùng một lúc : đứng gần nghe rõ, xa nghe nhỏ, có tường chắn thì đục.
//
// Hàng chờ nằm ngay trong chat « Cả trường » : mỗi bài là một tin nhắn có thêm trường « nhac » (không cần nút Firebase mới, các bản cũ chỉ thấy lời nhắn) :
//   chat/{id} = { uid, nom, texte, t, nhac: { k: 'bai', l: 'yt' | 'sc' | 'mp3', v, ten, d (giây), bd (giờ bắt đầu dự kiến), cho?, choTen?, loi? } }
//   chat/{id} = { …, nhac: { k: 'bo', id, can } }   bỏ một bài : người gửi / người được tặng thì bỏ ngay ; người khác thì cần « can » phiếu
// Máy nào cũng tự tính ra cùng một lịch phát từ các tin đó (tinhLich).
// File mp3 : nén nhẹ ngay trên máy người gửi rồi để ở Firebase nhac/{uid}/{0…2} = { t, ten, dl: { 0: base64, … } } — luật : outils/firebase/rules_v25.json
import * as THREE from 'three';
import * as AM from './nhac_am.js';
import { taoLoa, LOA } from './nhac_loa.js';
import { taoTroi } from './nhac_troi.js';
import { docPlaylist } from './sk_yt.js';
import { docDs, linkDs, tenYT } from './sk_phim.js';

const G = await new Promise(r => { const f = () => window.__game?.GIU ? r(window.__game) : setTimeout(f, 200); f(); });
const $ = id => document.getElementById(id);
const M = 39.37, GAN = 12, XA = 300, CHUONG = 3500, NGHI = 1500, CUA_SO = 6 * 3600e3, DAI = 600, MOI_NGUOI = 2, HANG = 12;
const CFG = Object.assign({ to: 0.8, vang: 0.7, tat: false }, (() => { try { return JSON.parse(localStorage.getItem('lycee-nhac')) || {}; } catch { return {}; } })());
const luuCfg = () => { try { localStorage.setItem('lycee-nhac', JSON.stringify(CFG)); } catch {} };
const phut = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const sach = (s, n) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, n);

// ================= loa 3D =================
const loa = taoLoa(); G.world.parent.add(loa); const troi = taoTroi(G);   // YouTube chiếu trên màn hình nhỏ trên trời
const L3 = new THREE.Vector3(LOA.x, LOA.z, -LOA.y), hopLoa = new THREE.Box3().setFromCenterAndSize(L3, new THREE.Vector3(45, 45, 45));
const _p = new THREE.Vector3();
G.GIU.them({ cham: tia => { const q = tia.intersectBox(hopLoa, _p); return q ? Math.max(0, q.distanceTo(tia.origin) - 15) : null; }, muc: () => [{ nhan: '📻 Gửi bài hát lên loa trường', lam: () => mo() }] });

// ================= link =================
export function docLink(s) {
  let u; try { u = new URL(String(s).trim().match(/https?:\/\/\S+/)?.[0] || 'https://' + String(s).trim()); } catch { return null; }
  const h = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (h === 'youtube.com' || h === 'youtube-nocookie.com') id = u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1];
  if (id) return hopLe('yt', id) ? { l: 'yt', v: id } : null;
  if (h === 'soundcloud.com') { const v = u.pathname.replace(/\/+$/, '').slice(1) + (/^\?.*secret_token=(s-\w+)/.test(u.search) ? '/' + u.searchParams.get('secret_token') : ''); return hopLe('sc', v) ? { l: 'sc', v } : null; }
  if (h === 'on.soundcloud.com' || h === 'snd.sc') return { ngan: true };   // link rút gọn : trình duyệt không mở ra được link thật
  return null;
}
const hopLe = (l, v) => typeof v === 'string' && (l === 'yt' ? /^[\w-]{11}$/.test(v) : l === 'sc' ? /^[\w-]+\/(?!sets(\/|$))[\w-]+(\/s-\w+)?$/.test(v) : l === 'mp3' ? /^[\w-]+\/[0-2]\/\d+$/.test(v) : false);
const urlDe = b => (b.l === 'yt' ? 'https://www.youtube.com/watch?v=' + b.v : b.l === 'sc' ? 'https://soundcloud.com/' + b.v : '');

// ================= lịch phát chung =================
const tin = new Map();   // id → tin nhắn có « nhac »
export function tinhLich(L) {   // [[id, m], …] → [{ id, bai, tu, bat, den }] : tu = chuông, bat = nốt đầu, den = hết
  const S = L.filter(([, m]) => m && m.nhac && typeof m.t === 'number').sort((a, b) => a[1].t - b[1].t || (a[0] < b[0] ? -1 : 1));
  const bo = new Map();
  for (const [, m] of S) if (m.nhac.k === 'bo' && typeof m.nhac.id === 'string') { if (!bo.has(m.nhac.id)) bo.set(m.nhac.id, []); bo.get(m.nhac.id).push(m); }
  const R = []; let truoc = null;
  for (const [id, m] of S) {
    const n = m.nhac, d = +n.d;
    if (n.k !== 'bai' || !hopLe(n.l, n.v) || !(d > 0)) continue;
    const dai = Math.min(d, DAI) * 1000;
    // bài đầu của cửa sổ 6 giờ : tin vào giờ người gửi đã tính, vì các bài trước đó không còn đọc lại
    const tu = truoc === null ? Math.max(m.t, Math.min(+n.bd || 0, m.t + 2 * 3600e3)) : Math.max(m.t, truoc);
    let den = tu + CHUONG + dai + NGHI;
    const phieu = new Set();
    for (const b of bo.get(id) || []) {
      if (b.t >= den) break;
      phieu.add(b.uid);
      if (b.uid === m.uid || (n.cho && b.uid === n.cho) || phieu.size >= Math.max(2, Math.min(20, +b.nhac.can || 2))) { den = b.t; break; }
    }
    if (den <= tu) continue;   // bỏ trước khi tới lượt
    R.push({ id, m, n, tu, bat: tu + CHUONG, den, phieu: phieu.size }); truoc = den;
  }
  return R;
}
let lich = [], R = null;
const gio = () => R?.heure?.() ?? Date.now();
const moi = () => G.MU?.uid;
const tinhLai = () => { lich = tinhLich([...tin]); veHang(); };
const conLai = () => { const n = gio(); return lich.filter(b => b.den > n); };
const hienTai = () => { const n = gio(); return lich.find(b => b.tu <= n && n < b.den) || null; };

(function noi() {
  const r = G.MU?.R; if (!r) return setTimeout(noi, 500);
  R = r;
  setTimeout(() => {   // đợi biết độ lệch với giờ máy chủ
    const nhan = (k, m) => {
      if (!m?.nhac || typeof m.nhac !== 'object') return;
      tin.set(k, m); tinhLai();
      if (m.nhac.k === 'bai' && m.nhac.cho === moi() && m.uid !== moi() && !m.nhac.tiep && m.t > gio() - 60e3) thongBao(`🎁 ${sach(m.nom, 40)} tặng bạn bài « ${sach(m.nhac.ten, 80)} »`, sach(m.nhac.loi, 120));
    };
    R.ecouter('chat', { ajout: nhan, change: nhan, retrait: k => { if (tin.delete(k)) tinhLai(); }, depuis: { cle: 't', val: gio() - CUA_SO } });
    donMp3();
  }, 1500);
})();
async function donMp3() {   // xóa file mp3 cũ của mình (bài đã phát xong)
  try {
    const cua = await R.lire('nhac/' + moi()); if (!cua) return;
    await new Promise(r => setTimeout(r, 4000));   // hàng chờ đã đọc xong
    const dung = new Set(conLai().filter(b => b.n.l === 'mp3').map(b => b.n.v));
    for (const [o, x] of Object.entries(cua)) if (!dung.has(`${moi()}/${o}/${x.t}`) && gio() - x.t > 10 * 60e3) R.remove(`nhac/${moi()}/${o}`)?.catch?.(() => {});
  } catch {}
}

// ================= máy phát : yt, sc, mp3 =================
const nap = {};
const napScript = u => nap[u] ||= new Promise((ok, ko) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete nap[u]; s.remove(); ko(Error('mang')); }; document.head.append(s); });
async function napYT() {
  await napScript('https://www.youtube.com/iframe_api');
  for (let i = 0; i < 100 && !window.YT?.Player; i++) await new Promise(r => setTimeout(r, 80));
  if (!window.YT?.Player) throw Error('mang');
}
// mỗi máy phát : { vol(0…1), vt() → giây | Promise, tua(giây), dung() } ; onLoi(mã)
async function mayYT(cho, v, tu, { chay = true, onLoi, onSan, onChay } = {}) {
  await napYT();
  const d = document.createElement('div'); cho.append(d);
  const p = await new Promise((ok, ko) => {
    const y = new YT.Player(d, { width: 200, height: 200, videoId: v, playerVars: { playsinline: 1, rel: 0, start: Math.floor(tu), autoplay: 0 },
      events: { onReady: () => ok(y), onError: e => { onLoi?.([101, 150].includes(e.data) ? 'cam' : 'hong'); ko(Error('yt' + e.data)); }, onStateChange: e => { if (e.data === 1) onChay?.(); } } });
    setTimeout(() => ko(Error('cham')), 15000);
  });
  onSan?.({ d: p.getDuration(), ten: p.getVideoData?.()?.title, live: p.getVideoData?.()?.isLive });
  if (chay) p.playVideo();
  return { vol: x => p.setVolume(Math.round(x * 100)), vt: () => (p.getPlayerState() === 1 ? p.getCurrentTime() : null), tua: s => p.seekTo(s, true), dung() { try { p.destroy(); } catch {} cho.textContent = ''; } };
}
async function maySC(cho, v, tu, { chay = true, onLoi, onSan, onChay } = {}) {
  await napScript('https://w.soundcloud.com/player/api.js');
  const [a, b, bi] = v.split('/'), f = document.createElement('iframe'); f.allow = 'autoplay'; f.title = 'SoundCloud'; f.height = 120;
  f.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(`https://soundcloud.com/${a}/${b}` + (bi ? `?secret_token=${bi}` : '')) + '&auto_play=false&single_active=false&visual=false&show_teaser=false&show_comments=false';
  cho.append(f);
  const w = SC.Widget(f), E = SC.Widget.Events, hoi = k => new Promise(r => w[k](r));
  await new Promise((ok, ko) => { w.bind(E.READY, ok); w.bind(E.ERROR, () => { onLoi?.('hong'); ko(Error('sc')); }); setTimeout(() => ko(Error('cham')), 15000); });
  if (onSan) { const s = await hoi('getCurrentSound'); onSan({ d: (await hoi('getDuration')) / 1000, ten: s ? [s.user?.username, s.title].filter(Boolean).join(' – ') : '' }); }
  let tuaDau = tu > 1;
  w.bind(E.PLAY, () => { onChay?.(); if (tuaDau) { tuaDau = false; w.seekTo(tu * 1000); } });
  if (chay) w.play();
  return { vol: x => w.setVolume(x * 100), vt: async () => ((await hoi('isPaused')) ? null : (await hoi('getPosition')) / 1000), tua: s => w.seekTo(s * 1000), dung() { try { w.pause(); } catch {} setTimeout(() => f.remove(), 60); } };
}
const kho = new Map();   // v → Promise<AudioBuffer> (bài đang phát và bài kế)
function layMp3(v) {
  if (!kho.has(v)) {
    const p = (async () => {
      const [u, o, t] = v.split('/'), x = await R.lire(`nhac/${u}/${o}`);
      if (!x?.dl || String(x.t) !== t) throw Error('mat');
      return AM.ghepKhuc(x.dl);
    })();
    kho.set(v, p); p.catch(() => kho.delete(v));
    if (kho.size > 2) kho.delete(kho.keys().next().value);
  }
  return kho.get(v);
}
async function mayMp3(v, tuDe) {
  const dem = await layMp3(v), tu = tuDe();   // tải xong mới tính chỗ bắt đầu
  if (tu >= dem.duration) throw Error('het');
  let s = AM.phatDem(dem, tu); if (!s) throw Error('am');
  return { vol() {}, vt: () => s.vt(), tua(x) { s.dung(); s = AM.phatDem(dem, x); }, dung() { s.dung(); } };
}

// ================= giao diện =================
const css = document.createElement('style');
css.textContent = `
#nhacMini{position:fixed;left:12px;top:74px;z-index:4;width:232px;display:none;background:rgba(20,16,14,.4);border-radius:8px;overflow:hidden;color:#fff;font:13px/1.25 "Be Vietnam Pro",system-ui,sans-serif;text-shadow:0 1px 3px #000}
#nhacMini.on{display:block}
#nhacMini .n{display:flex;align-items:center;cursor:grab;touch-action:none}
#nhacMini button{min-height:36px;padding:2px 9px;font-size:15px;background:none;border-radius:0;text-shadow:inherit}
#nhacMini button:hover{background:#54433b99}
#nhacMini .t{flex:1;min-width:0;padding:3px 4px 3px 9px;text-align:left;font:inherit;color:#fff;touch-action:none}
#nhacMini .t b,#nhacMini .t small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#nhacMini .t b{color:var(--yel);font-weight:600}#nhacMini .t small{font-size:11px;opacity:.9}
/* SoundCloud : đã phát thì chỉ còn một vạch mảnh, trong suốt. YouTube thì chiếu trên màn hình trên trời (nhac_troi.js) */
#nhacMini.gon #nhacKhung{height:20px;overflow:hidden;opacity:.4}#nhacMini.gon #nhacKhung iframe{height:20px}
#nhacKhung:empty{display:none}
#nhacKhung iframe{display:block;border:0;width:100%}
body.dc #nhacMini,body.ct #nhacMini,body.baiOn #nhacMini{top:110px}
body.cb #nhacMini,body.tcPhu #nhacMini,body.xemCS #nhacMini{display:none!important}
#nhacTin{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:35;display:none;gap:10px;align-items:center;background:#1d2430f5;border:2px solid var(--yel);border-radius:14px;padding:10px 14px;max-width:min(460px,94vw);color:#fff;font:16px/1.35 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 6px 30px #000a}
#nhacTin.on{display:flex}#nhacTin i{display:block;opacity:.9}#nhacTin span{overflow-wrap:anywhere}
#nhacTin button{min-height:40px;padding:6px 12px;font-size:15px;white-space:nowrap}
@media (pointer:coarse){#nhacMini{top:168px}#nhacTin{top:auto;bottom:130px;width:max-content}}
#nhacBox .card{max-width:560px;border-top-color:var(--yel)}
#nhacBox label.o{display:block;margin:12px 0 4px;font-weight:600}
#nhacBox input[type=text],#nhacBox select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;min-height:44px}
#nhacBox .kieu{display:flex;gap:8px;margin-top:10px}
#nhacBox .kieu button{flex:1;background:#3a2f2a;padding:8px}#nhacBox .kieu button[aria-pressed=true]{background:#7a5a12;outline:2px solid var(--yel)}
#nhacBox .note{margin:6px 0;font-size:14px}
#nhacXem{margin-top:8px}#nhacXem iframe{display:block;border:0;max-width:100%}
#nhacTrang{min-height:22px;margin:8px 0;font-size:15px}#nhacTrang.loi{color:#ffb3a7}
#nhacHang{list-style:none;margin:6px 0 0;padding:0}
#nhacHang li{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #fff2}
#nhacHang .tx{flex:1;min-width:0;overflow-wrap:anywhere}#nhacHang small{display:block;opacity:.8}
#nhacHang button{min-height:38px;padding:4px 10px;font-size:14px;background:#3a2f2a}
#nhacHang .dang b{color:var(--yel)}
#nhacBox .keo{display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin-top:10px}
#nhacBox .keo input{grid-column:1/3;width:100%;accent-color:var(--yel);height:28px}#nhacBox .keo output{color:var(--yel)}
#nhacBox .tich{display:flex;gap:10px;align-items:center;margin:10px 0 0;min-height:34px;cursor:pointer}#nhacBox .tich input{width:22px;height:22px;accent-color:var(--yel);flex:none}
#nhacGui{width:100%;margin-top:6px}`;
document.head.append(css);
const mini = document.createElement('div'); mini.id = 'nhacMini';
mini.innerHTML = `<div id="nhacKhung"></div><div class="n"><button type="button" class="t" id="nhacT" title="Bấm: mở loa trường. Kéo: dời khung đi chỗ khác"><b></b><small></small></button><button type="button" id="nhacTat"></button><button type="button" id="nhacLui" title="Phát lại bài trước" aria-label="Phát lại bài trước">⏮</button><button type="button" id="nhacBo" title="Bỏ qua bài này" aria-label="Bỏ qua bài này">⏭</button></div>`;
const tb = document.createElement('div'); tb.id = 'nhacTin'; tb.setAttribute('role', 'status');
tb.innerHTML = '<span><b></b><i></i></span><button type="button" id="nhacDen">Đến loa nghe</button><button type="button" class="ghost" id="nhacX" aria-label="Đóng">✕</button>';
const box = document.createElement('div'); box.className = 'mod'; box.id = 'nhacBox';
box.innerHTML = `<div class="card">
  <h2>📻 Loa trường</h2>
  <p class="note">Loa gắn ở mép mái, góc sân cột cờ. Đứng gần nghe rõ, ra xa nghe nhỏ dần. <button type="button" class="ghost" id="nhacDi" style="min-height:34px;padding:4px 12px;font-size:14px">🚶 Đến chỗ loa</button></p>
  <h3>Gửi một bài hát</h3>
  <div class="kieu"><button type="button" data-kieu="link">🔗 Link YouTube, SoundCloud</button><button type="button" data-kieu="mp3">📁 File mp3</button></div>
  <div data-o="link"><label class="o" for="nhacLink">Link bài hát</label><input type="text" id="nhacLink" inputmode="url" autocomplete="off" placeholder="Dán link YouTube, playlist hoặc SoundCloud"><div id="nhacXem"></div>
    <label class="tich" id="nhacPlO" style="display:none"><input type="checkbox" id="nhacPl" checked> 📃 Phát cả playlist</label></div>
  <div data-o="mp3"><label class="o" for="nhacFile">Bài hát trên máy của bạn</label><input type="file" id="nhacFile" accept="audio/*,.mp3,.m4a,.ogg,.wav"><p class="note">Mp3 có tiếng vang như loa thật. Lấy tối đa ${AM.DAI_MAX / 60} phút đầu. File tự xóa sau khi phát.</p>
    <label class="o" for="nhacTen">Tên bài hát</label><input type="text" id="nhacTen" maxlength="80" autocomplete="off"></div>
  <label class="o" for="nhacCho">Tặng ai</label><select id="nhacCho"></select>
  <label class="o" for="nhacLoi">Lời nhắn (không bắt buộc)</label><input type="text" id="nhacLoi" maxlength="120" autocomplete="off">
  <label class="tich"><input type="checkbox" id="nhacLap"> 🔁 Lặp lại đến khi bạn bấm dừng hoặc ra khỏi trường</label>
  <div id="nhacTrang" role="status"></div>
  <button type="button" id="nhacGui" disabled>🎁 Gửi lên loa</button>
  <h3>Đang phát và chờ phát</h3><ul id="nhacHang"></ul>
  <h3>Nghe trên máy của bạn</h3>
  <label class="keo" for="nhacTo"><span>Âm lượng</span><output id="nhacToV"></output><input type="range" id="nhacTo" min="0" max="1" step="0.05"></label>
  <label class="keo" for="nhacVang"><span>Tiếng vang (chỉ với mp3)</span><output id="nhacVangV"></output><input type="range" id="nhacVang" min="0" max="1" step="0.05"></label>
  <p class="note">YouTube và SoundCloud không cho game sửa âm thanh, nên chỉ to nhỏ theo khoảng cách, không có tiếng vang.</p>
  <div class="row" style="margin-top:10px"><button type="button" class="ghost" id="nhacDong">Đóng</button></div>
</div>`;
document.body.append(mini, tb, box);
box.addEventListener('keydown', e => { if (e.key === 'Escape') dong(); e.stopPropagation(); });

// ☰ Menu, menu trên một người
const bMenu = document.createElement('button'); bMenu.type = 'button'; bMenu.id = 'btnNhac'; bMenu.textContent = '📻 Loa trường'; $('btnGame').after(bMenu);
bMenu.addEventListener('click', () => mo());
const bTang = document.createElement('button'); bTang.type = 'button'; bTang.textContent = '🎁 Tặng bài hát'; $('muNhan').after(bTang);
bTang.addEventListener('click', () => { const u = G.MU.menuUid; G.closeModal('muMenu'); mo(u); });

let kieu = 'link', chon = null, xem = null, luot = 0, dangGui = false;   // chon : bài sẵn sàng để gửi
const mo_ = () => box.style.display === 'grid';
function trang(t, loi = false) { const e = $('nhacTrang'); e.textContent = t; e.classList.toggle('loi', loi); }
function datKieu(k) {
  kieu = k;
  for (const b of box.querySelectorAll('[data-kieu]')) b.setAttribute('aria-pressed', b.dataset.kieu === k);
  for (const d of box.querySelectorAll('[data-o]')) d.style.display = d.dataset.o === k ? '' : 'none';
  huyChon(); trang(''); if (k === 'link' && $('nhacLink').value) docO(); else if (k === 'mp3' && $('nhacFile').files[0]) docFile();
}
function huyChon() { luot++; chon = null; xem?.dung(); xem = null; $('nhacXem').textContent = ''; $('nhacGui').disabled = true; }
function mo(cho = null) {
  AM.moAm();
  const s = $('nhacCho'); s.textContent = '';
  s.append(new Option('🏫 Cả trường', ''));
  for (const [u, a] of G.MU?.autres || []) if (a.d) s.append(new Option([a.d.nom, a.d.lop && 'lớp ' + a.d.lop].filter(Boolean).join(', '), u));
  if (cho && [...s.options].some(o => o.value === cho)) s.value = cho;
  $('nhacTo').value = CFG.to; $('nhacVang').value = CFG.vang; veKeo(); datKieu(kieu);
  G.openModal('nhacBox'); veHang();
}
function dong() { huyChon(); G.closeModal('nhacBox'); }
$('nhacDong').onclick = dong;
for (const b of box.querySelectorAll('[data-kieu]')) b.onclick = () => datKieu(b.dataset.kieu);
const veKeo = () => { $('nhacToV').textContent = Math.round(CFG.to * 100) + ' %'; $('nhacVangV').textContent = Math.round(CFG.vang * 100) + ' %'; };
$('nhacTo').oninput = e => { CFG.to = +e.target.value; CFG.tat = false; luuCfg(); veKeo(); };
$('nhacVang').oninput = e => { CFG.vang = +e.target.value; luuCfg(); veKeo(); };

// link : hiện khung nghe thử, lấy tên và độ dài từ đó
let hen = 0;
$('nhacLink').addEventListener('input', () => { clearTimeout(hen); huyChon(); hen = setTimeout(docO, 350); });
async function docO() {
  huyChon(); const l = luot, s = $('nhacLink').value.trim(); if (!s) return trang('');
  const D = docDs(s), k = docLink(s); $('nhacPlO').style.display = D && k?.v ? '' : 'none';
  if (D && ($('nhacPl').checked || !k?.v)) { if (await docCaDs(D, k?.v, l) || l !== luot) return; if (!k?.v) return trang('Không mở được playlist này. Playlist phải để công khai hoặc không công khai (unlisted).', true); }
  if (k?.ngan) return trang('Link rút gọn không dùng được. Mở bài đó trong SoundCloud trên trình duyệt rồi chép link đầy đủ (soundcloud.com/…).', true);
  if (!k) return trang('Chưa nhận ra link này. Dán link của một video YouTube hoặc một bài SoundCloud.', true);
  trang('Đang đọc bài hát…'); let loi = null;
  try {
    let tt = null;
    const may = await (k.l === 'yt' ? mayYT : maySC)($('nhacXem'), k.v, 0, { chay: false, onLoi: e => { loi = e; }, onSan: x => { tt = x; } });
    if (l !== luot) return may.dung();
    xem = may;
    if (tt.live || !(tt.d > 0)) return trang('Video trực tiếp không phát lên loa được. Chọn một bài khác nhé.', true);
    if (tt.d > DAI) return trang(`Bài này dài ${phut(tt.d)}. Loa trường chỉ nhận bài tối đa ${DAI / 60} phút.`, true);
    chon = { ...k, ten: sach(tt.ten, 80) || 'Bài hát', d: Math.ceil(tt.d) };
    $('nhacGui').disabled = false; trang(`« ${chon.ten} », ${phut(chon.d)}`);
  } catch (e) {
    if (l !== luot) return;
    trang(loi === 'cam' ? 'Người đăng video này không cho phát ở trang khác. Thử một video khác của bài đó.' : loi === 'hong' ? 'Không tìm thấy bài này, hoặc bài để riêng tư.' : 'Không tải được bài này. Kiểm tra mạng rồi thử lại.', true);
  }
}
// cả playlist : đọc danh sách, rồi tìm bài đầu tiên phát được
async function docCaDs(list, v, l) {
  trang('Đang đọc playlist…'); const [ids, ten] = await Promise.all([docPlaylist($('nhacXem'), list, () => l === luot).catch(() => null), tenYT(linkDs(list))]); if (l !== luot || !ids?.length) return false;
  $('nhacXem').textContent = ''; const ds = ids.map(x => ({ l: 'yt', v: x })), dau = Math.max(0, ids.indexOf(v));
  for (let k = 0; k < Math.min(12, ds.length); k++) { const i = (dau + k) % ds.length, x = ds[i]; await doBai(x); if (l !== luot) return true; if (x.hong) continue;
    chon = { ...x, ds, i, tenDs: sach(ten, 80) || 'Playlist YouTube' }; $('nhacGui').disabled = false; trang(`📃 « ${chon.tenDs} », ${ds.length} bài. Bắt đầu từ « ${x.ten} ». Bài bị khóa hoặc dài quá ${DAI / 60} phút sẽ được bỏ qua.`); return true; }
  trang('Các bài trong playlist này đều bị khóa hoặc quá dài.', true); return true;
}
$('nhacPl').addEventListener('change', docO);
$('nhacFile').addEventListener('change', docFile);
function docFile() {
  huyChon(); const f = $('nhacFile').files[0]; if (!f) return trang('');
  if (f.size > 40e6) return trang('File này quá nặng (tối đa 40 MB).', true);
  if (!$('nhacTen').value || $('nhacTen').dataset.tu) { $('nhacTen').value = sach(f.name.replace(/\.\w+$/, '').replace(/_/g, ' '), 80); $('nhacTen').dataset.tu = 1; }
  chon = { l: 'mp3', f }; $('nhacGui').disabled = false; trang('');
}
$('nhacTen').addEventListener('input', () => { delete $('nhacTen').dataset.tu; });

$('nhacGui').onclick = async () => {
  if (!chon || dangGui) return;
  if (!R || !moi()) return trang('Chưa kết nối mạng chơi chung, đợi một chút nhé.', true);
  const cua = conLai(), nut = $('nhacGui');
  if (cua.filter(b => b.m.uid === moi()).length >= MOI_NGUOI) return trang(`Bạn đang có ${MOI_NGUOI} bài trong hàng chờ. Đợi phát xong một bài rồi gửi tiếp nhé.`, true);
  if (cua.length >= HANG) return trang('Hàng chờ đã đầy. Lát nữa gửi lại nhé.', true);
  const cho = $('nhacCho').value, choTen = cho ? sach(G.MU.autres.get(cho)?.d?.nom || 'một bạn', 40) : '', loi = sach($('nhacLoi').value, 120);
  dangGui = true; nut.disabled = true; let bai = chon;
  try {
    if (bai.l === 'mp3') bai = await guiMp3(bai.f, sach($('nhacTen').value, 80) || 'Bài hát', cua);
    const cuoi = conLai().at(-1), n = { k: 'bai', l: bai.l, v: bai.v, ten: bai.ten, d: bai.d, bd: Math.max(gio(), cuoi?.den || 0) }, lap = $('nhacLap').checked;
    if (bai.ds || lap) n.pl = { ten: bai.tenDs || '', i: (bai.i || 0) + 1, n: bai.ds?.length || 1, lap: lap ? 1 : 0 };
    if (cho) { n.cho = cho; n.choTen = choTen; } if (loi) n.loi = loi;
    const id = guiTin(`🎵 Tặng ${cho ? choTen : 'cả trường'} ${bai.ds ? `playlist « ${bai.tenDs} » (${bai.ds.length} bài)` : `bài « ${bai.ten} »`} trên loa trường${lap ? ', phát lặp lại' : ''}${loi ? ': ' + loi : ''}`, n);
    if (n.pl) { chuoi = { ds: bai.ds || [{ l: bai.l, v: bai.v, ten: bai.ten, d: bai.d }], i: bai.i || 0, lap, ten: n.pl.ten, them: { ...(cho ? { cho, choTen } : {}), ...(loi ? { loi } : {}) }, id, t: gio(), bo: 0 }; luuChuoi(); }
    $('nhacLink').value = $('nhacLoi').value = $('nhacTen').value = $('nhacFile').value = ''; $('nhacLap').checked = false; $('nhacPlO').style.display = 'none';
    huyChon(); dong();
    G.indice(cuoi ? `Đã gửi. Còn ${conLai().length - 1} bài nữa là tới bài của bạn.` : 'Đã gửi, loa trường phát ngay bây giờ.', 4000);
  } catch (e) {
    console.warn('loa :', e);
    trang(/permission/i.test(String(e?.message || e)) ? 'Máy chủ chưa nhận file mp3 (luật Firebase v25 chưa được dán). Link YouTube, SoundCloud vẫn gửi được.'
      : /im-lang/.test(e?.message) ? 'File này không có tiếng.' : e?.name === 'EncodingError' ? 'Không đọc được file này. Thử một file mp3 khác.' : 'Không gửi được, thử lại nhé.', true);
    nut.disabled = !chon;
  }
  dangGui = false;
};
const guiTin = (texte, nhac) => R.push('chat', { uid: moi(), nom: G.MU.nom, texte: texte.slice(0, 300), t: gio(), nhac });
async function guiMp3(f, ten, cua) {
  trang('Đang chuẩn bị bài hát…');
  const { bytes, dai, catBot } = await AM.nenMp3(f, p => trang(`Đang chuẩn bị bài hát… ${Math.round(p * 100)} %`));
  const ban = new Set(cua.filter(b => b.n.l === 'mp3' && b.m.uid === moi()).map(b => b.n.v.split('/')[1])), o = [0, 1, 2].find(i => !ban.has(String(i)));
  const goc = `nhac/${moi()}/${o}`, t = Math.round(gio()), K = AM.chiaKhuc(bytes);
  await R.set(goc, { t, ten });
  for (let i = 0; i < K.length; i++) { trang(`Đang gửi… ${Math.round(i / K.length * 100)} %`); await R.set(`${goc}/dl/${i}`, K[i]); }
  if (catBot) G.indice(`Bài dài quá, loa chỉ phát ${AM.DAI_MAX / 60} phút đầu.`, 4000);
  return { l: 'mp3', v: `${moi()}/${o}/${t}`, ten, d: Math.ceil(dai) };
}

// ----- playlist, lặp lại -----
// Máy người gửi giữ danh sách. Gần hết bài thì gửi bài kế vào hàng chờ như một bài bình thường, nên bài của người khác vẫn xen vào được
// và ai vào sau cũng nghe đúng chỗ. Người gửi ra khỏi trường thì hết bài đang phát là dừng.
const GOI_TRUOC = 12000, DO_TRUOC = 60e3; let tDoBai = -1e9;
let chuoi = (() => { try { const c = JSON.parse(sessionStorage.getItem('loa-chuoi')); return Array.isArray(c?.ds) ? c : null; } catch { return null; } })(), dangNoi = false;   // { ds: [{ l, v, ten?, d?, hong? }], i, lap, ten, them, id, t, bo }
const luuChuoi = () => { try { chuoi ? sessionStorage.setItem('loa-chuoi', JSON.stringify(chuoi)) : sessionStorage.removeItem('loa-chuoi'); } catch {} veHang(); };
const hetChuoi = t => { chuoi = null; luuChuoi(); if (t) G.indice(t, 4000); };
const oDo = document.createElement('div'); oDo.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px'; oDo.setAttribute('aria-hidden', 'true');
async function doBai(x) {   // đọc tên và độ dài một video (không phát)
  if (x.d || x.hong) return; document.body.append(oDo); const o = document.createElement('div'); oDo.append(o); let tt = null;
  try { const m = await mayYT(o, x.v, 0, { chay: false, onSan: y => { tt = y; } }); m.dung(); if (tt.live || !(tt.d > 0) || tt.d > DAI) x.hong = 1; else { x.d = Math.ceil(tt.d); x.ten = sach(tt.ten, 80) || 'Bài hát'; } }
  catch (e) { if (/^yt/.test(e?.message)) x.hong = 1; else x.cham = (x.cham || 0) + 1; if (x.cham > 2) x.hong = 1; } finally { o.remove(); }
}
function baiKe(c) { const n = c.ds.length; for (let k = 1; k <= n; k++) { const i = c.i + k; if (i >= n && !c.lap) return -1; if (!c.ds[i % n].hong) return i % n; } return -1; }
async function noiChuoi() {
  const c = chuoi; if (!c || dangNoi || !R || !vaoRoi) return; dangNoi = true;
  try {
    const b = lich.find(x => x.id === c.id); if (!b) { c.vang = (c.vang || 0) + 1; if (c.vang > 30) hetChuoi(); return; } c.vang = 0;   // vừa tải lại trang : chờ tin nhắn về, tối đa 30 giây
    let con = b.den - gio(); if (con < -5 * 60e3) return hetChuoi();   // vắng lâu quá (máy ngủ) : thôi
    // mở một trình phát để đo là việc nặng : chỉ đo khi sắp cần, mỗi 4 giây tối đa một bài
    let i = baiKe(c);
    if (i >= 0 && !c.ds[i].d) { if (con > DO_TRUOC || performance.now() - tDoBai < 4000) return; await doBai(c.ds[i]); tDoBai = performance.now(); if (chuoi !== c || !c.ds[i].d) return; }
    con = (lich.find(x => x.id === c.id)?.den ?? b.den) - gio(); if (con > GOI_TRUOC) return;
    const bo = b.den - b.tu < CHUONG + Math.min(+b.n.d, DAI) * 1000 + NGHI - 50; c.bo = bo && !daBo.has(b.id) ? c.bo + 1 : 0;
    if (i < 0) return hetChuoi(); if (bo && (c.ds.length === 1 || c.bo > 1)) return hetChuoi('Loa trường đã dừng phát lặp lại.');   // mọi người không muốn nghe nữa
    const x = c.ds[i], cuoi = conLai().at(-1); c.i = i; c.t = gio();
    c.id = guiTin(`🎵 « ${x.ten} » (${i + 1}/${c.ds.length}) trên loa trường`, { k: 'bai', l: x.l, v: x.v, ten: x.ten, d: x.d, bd: Math.max(gio(), cuoi?.den || 0), tiep: 1, pl: { ten: c.ten, i: i + 1, n: c.ds.length, lap: c.lap ? 1 : 0 }, ...c.them }); luuChuoi();
  } catch (e) { console.warn('loa, playlist :', e?.message || e); } finally { dangNoi = false; }
}
setInterval(noiChuoi, 1000);
function dungChuoi() { const c = chuoi; if (!c) return; hetChuoi('Đã dừng playlist của bạn.'); for (const b of conLai()) if (b.m.uid === moi() && b.n.pl) boQua(b); }

// ----- hàng chờ, bỏ qua -----
const laCua = b => b.m.uid === moi() || b.n.cho === moi();
const canPhieu = () => Math.max(2, Math.ceil(((G.MU?.autres.size || 0) + 1) / 2));
const daBo = new Set();
function boQua(b) {
  if (!R || !b || daBo.has(b.id)) return; daBo.add(b.id);
  const ngay = laCua(b);
  guiTin(ngay ? `⏭ Đã bỏ bài « ${sach(b.n.ten, 80)} »` : `⏭ Muốn bỏ qua bài « ${sach(b.n.ten, 80)} »`, { k: 'bo', id: b.id, can: canPhieu() });
  if (!ngay) G.indice(`Đã ghi phiếu của bạn. Cần ${canPhieu()} người cùng muốn bỏ qua thì loa chuyển bài.`, 4000);
}
// ----- ⏮ phát lại bài trước -----
// Trong playlist của mình : lùi một bài. Còn lại : gửi lại bài vừa phát trước đó ; bài đang phát là của mình thì đổi ngay, của người khác thì phát lại sau bài đó.
let dangLui = false;
const cuaChuoi = b => !!(b && chuoi && chuoi.ds.length > 1 && b.m.uid === moi() && b.n.pl);
const baiTruoc = b => lich.filter(x => (b ? x.den <= b.tu : x.den <= gio()) && x.den - x.bat > 1000).at(-1);   // bỏ qua những bài chưa kịp phát
const coLui = b => cuaChuoi(b) || !!baiTruoc(b) || !!(b && laCua(b));
async function phatLui() {
  if (dangLui || dangNoi || !R || !vaoRoi) return; const b = hienTai(); dangLui = true;
  const boCuaToi = () => { for (const x of conLai()) if (x === hienTai() ? laCua(x) : x.m.uid === moi() && x.n.pl) boQua(x); };
  const gui = (x, them) => guiTin(`⏮ Phát lại bài « ${x.ten} » trên loa trường`, { k: 'bai', l: x.l, v: x.v, ten: x.ten, d: x.d, bd: Math.max(gio(), conLai().at(-1)?.den || 0), tiep: 1, ...them });
  try {
    if (cuaChuoi(b)) {
      const c = chuoi, n = c.ds.length, nay = Math.min(n, Math.max(1, b.n.pl.i | 0)) - 1; let i = nay; dangNoi = true;
      for (let k = 1, do_ = 0; k < n && do_ < 6; k++) { const j = nay - k; if (j < 0 && !c.lap) break; const x = c.ds[(j + n) % n]; if (!x.d && !x.hong) { do_++; await doBai(x); if (chuoi !== c) return; } if (x.d && !x.hong) { i = (j + n) % n; break; } }   // không còn bài nào trước đó : phát lại chính bài này
      const x = c.ds[i]; boCuaToi(); c.i = i; c.t = gio(); c.bo = 0; c.id = gui(x, { pl: { ten: c.ten, i: i + 1, n, lap: c.lap ? 1 : 0 }, ...c.them }); luuChuoi(); return;
    }
    const doi = !b || laCua(b), t = baiTruoc(b) || (doi && b); if (!t) return;
    if (!doi && conLai().filter(x => x.m.uid === moi()).length >= MOI_NGUOI || conLai().length >= HANG) return G.indice('Hàng chờ của loa đang đầy, lát nữa bấm lại nhé.', 4000);
    if (t.n.l === 'mp3') try { await layMp3(t.n.v); } catch { return G.indice('File mp3 của bài trước đã bị xóa, không phát lại được.', 4000); }
    if (doi && b) { if (chuoi?.ds.length === 1) hetChuoi(); boCuaToi(); }
    gui({ l: t.n.l, v: t.n.v, ten: sach(t.n.ten, 80), d: +t.n.d }); G.indice(doi ? `Loa phát lại « ${sach(t.n.ten, 80)} ».` : `« ${sach(t.n.ten, 80)} » sẽ phát lại sau bài đang phát.`, 4000);
  } catch (e) { console.warn('loa, phát lại :', e?.message || e); } finally { dangLui = dangNoi = false; }
}
const nguoiTang = b => `${sach(b.m.nom, 40)} tặng ${b.n.cho ? (b.n.cho === moi() ? 'bạn' : sach(b.n.choTen, 40) || 'một bạn') : 'cả trường'}${vePl(b.n.pl)}`;
const vePl = p => (p && typeof p === 'object' ? (p.n > 1 ? ` · ${p.i | 0}/${p.n | 0}` : '') + (p.lap ? ' 🔁' : '') : '');
function veHang() {
  if (!mo_()) return;
  const ul = $('nhacHang'), L = conLai(), n = gio(); ul.textContent = '';
  if (chuoi) {
    const c = chuoi, l = document.createElement('li'), x = document.createElement('span'), nut = (t, f) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = t; k.onclick = f; return k; }; x.className = 'tx';
    x.textContent = c.ds.length > 1 ? `📃 Playlist của bạn « ${c.ten} » : bài ${c.i + 1}/${c.ds.length}` : `🔁 Bạn đang cho lặp lại « ${c.ds[0].ten} »`;
    const k = nut(c.lap ? '🔁 Đang lặp' : '🔁 Lặp lại', () => { c.lap = !c.lap; luuChuoi(); }); k.setAttribute('aria-pressed', c.lap); l.append(x, k, nut('⏹ Dừng', dungChuoi)); ul.append(l);
  }
  const nutLui = () => { const k = document.createElement('button'); k.type = 'button'; k.textContent = '⏮ Bài trước'; k.title = 'Phát lại bài trước'; k.disabled = dangLui; k.onclick = () => { phatLui(); k.disabled = true; }; return k; };
  if (!L.length) { const l = document.createElement('li'), x = document.createElement('span'), t = baiTruoc(null); x.className = 'tx'; x.textContent = t ? `Vừa phát xong « ${sach(t.n.ten, 80)} ».` : 'Chưa có bài nào. Bài bạn gửi sẽ phát ngay.'; l.append(x); if (t) l.append(nutLui()); ul.append(l); return; }
  for (const b of L) {
    const dangP = b.tu <= n, l = document.createElement('li'); if (dangP) l.className = 'dang';
    const x = document.createElement('span'); x.className = 'tx';
    const t = document.createElement(urlDe(b.n) ? 'a' : 'b'); t.textContent = sach(b.n.ten, 80); if (t.href !== undefined && urlDe(b.n)) { t.href = urlDe(b.n); t.target = '_blank'; t.rel = 'noopener'; t.className = 'lien'; }
    const s = document.createElement('small'); s.textContent = `${nguoiTang(b)}${b.n.loi ? ` : « ${sach(b.n.loi, 120)} »` : ''}`;
    const s2 = document.createElement('small'); s2.textContent = dangP ? `Đang phát, còn ${phut(Math.max(0, (b.den - n) / 1000))}` : `Phát sau ${phut((b.tu - n) / 1000)}`;
    x.append(t, s, s2); l.append(x); if (dangP && coLui(b)) l.append(nutLui());
    if ((dangP || laCua(b)) && !daBo.has(b.id)) { const k = document.createElement('button'); k.type = 'button'; k.textContent = dangP ? '⏭ Bỏ qua' : 'Hủy'; k.onclick = () => { boQua(b); k.disabled = true; }; l.append(k); }
    ul.append(l);
  }
}
setInterval(veHang, 1000);

let tTin = 0;
function thongBao(t, loi = '') {
  tb.querySelector('b').textContent = t; tb.querySelector('i').textContent = loi ? `« ${loi} »` : '';
  $('nhacDen').style.display = nghe.d > 45 ? '' : 'none';
  tb.classList.add('on'); clearTimeout(tTin); tTin = setTimeout(() => tb.classList.remove('on'), 10000);
}
$('nhacX').onclick = () => tb.classList.remove('on');
function denLoa() {
  if (G.DC?.actif || G.CT?.actif || G.BAI?.actif) { G.indice('Bạn đang chơi: thoát game trước rồi đến loa nhé.'); return; }
  const x = -420, y = 720, b = G.trace([x, y, 200], [x, y, -50], [0, 0, 0]);
  G.teleporter([x, y, b.end[2] + 38], Math.atan2(LOA.y - y, LOA.x - x) * 180 / Math.PI);
}
$('nhacDen').onclick = () => { tb.classList.remove('on'); denLoa(); };
$('nhacDi').onclick = () => { dong(); denLoa(); };
$('nhacT').onclick = () => { if (vuaKeo) return; if (phat?.l === 'yt' && phat.may && !phat.chay) phat.may.chay(); else mo(); };
// kéo thanh tên bài để dời khung, nhớ chỗ cho lần sau
let keo = null, vuaKeo = false;
function datCho() {
  if (!CFG.cho) return;
  const w = mini.offsetWidth || 200, h = mini.offsetHeight || 40;
  mini.style.left = Math.max(0, Math.min(innerWidth - w, CFG.cho[0] * innerWidth)) + 'px'; mini.style.top = Math.max(0, Math.min(innerHeight - h, CFG.cho[1] * innerHeight)) + 'px';
}
const thanh = mini.querySelector('.n');
thanh.addEventListener('pointerdown', e => { const r = mini.getBoundingClientRect(); vuaKeo = false; keo = { id: e.pointerId, x: e.clientX, y: e.clientY, l: r.left, t: r.top }; });
addEventListener('pointermove', e => {
  if (!keo || e.pointerId !== keo.id) return;
  const dx = e.clientX - keo.x, dy = e.clientY - keo.y; if (!vuaKeo && Math.hypot(dx, dy) < 8) return;
  vuaKeo = true; $('nhacKhung').style.pointerEvents = 'none';   // khung video không nuốt mất con trỏ khi đang kéo
  CFG.cho = [(keo.l + dx) / innerWidth, (keo.t + dy) / innerHeight]; datCho();
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (keo?.id !== e.pointerId) return; keo = null; $('nhacKhung').style.pointerEvents = ''; if (vuaKeo) { luuCfg(); setTimeout(() => { vuaKeo = false; }, 50); } });
addEventListener('resize', datCho);
$('nhacTat').onclick = () => { if (vuaKeo) return; CFG.tat = !CFG.tat; luuCfg(); if (!CFG.tat) AM.moAm(); };
$('nhacLui').onclick = () => { if (!vuaKeo) phatLui(); };
$('nhacBo').onclick = () => { if (!vuaKeo) boQua(hienTai()); };

// ================= nghe : khoảng cách, tường, hướng =================
const nghe = { d: 999, to: 0, phai: 0, che: false, muot: 0 };
const tai = new THREE.Vector3(), phai = new THREE.Vector3(); let tCham = 0;
function doNghe(now) {
  const c = G.camera; c.getWorldPosition(tai); phai.setFromMatrixColumn(c.matrixWorld, 0).normalize();
  const dx = L3.x - tai.x, dy = L3.y - tai.y, dz = L3.z - tai.z, d = Math.hypot(dx, dy, dz) / M;
  nghe.d = d; nghe.phai = d > 0.5 ? THREE.MathUtils.clamp((dx * phai.x + dy * phai.y + dz * phai.z) / (d * M), -1, 1) * Math.min(1, d / 6) : 0;
  if (now - tCham > 250) {   // tường giữa loa và tai
    tCham = now; const s = [LOA.x + LOA.f[0] * 18, LOA.y + LOA.f[1] * 18, LOA.z];
    nghe.che = d < XA + 15 && G.trace(s, [tai.x, -tai.z, tai.y], [0, 0, 0]).frac < 0.98;
  }
  const truoc = -(dx * LOA.f[0] - dz * LOA.f[1]) / (Math.hypot(dx, dz) || 1);   // 1 : trước miệng loa, −1 : sau lưng loa
  let to = (GAN / Math.max(GAN, d)) ** 0.45 * (0.85 + 0.15 * truoc) * (1 - THREE.MathUtils.smoothstep(d, XA * 0.75, XA));
  if (nghe.che) to *= 0.7;
  nghe.to = to;
}
export const amLuong = () => (CFG.tat ? 0 : nghe.to * CFG.to);

// ================= vòng lặp =================
let phat = null;   // { id, may, dangMo, loi, khung }
let vaoRoi = false, ngoaiTu = 0;
function tatPhat() { phat?.may?.dung(); if (phat?.l === 'yt') troi.tat(); phat = null; $('nhacKhung').textContent = ''; }
let hong = { id: '', k: 0 };   // mạng hay máy chậm : thử lại thưa dần, sau bốn lần thì thôi bài đó (mỗi lần thử phải tải lại cả trình phát)
async function batPhat(b) {
  const p = phat = { id: b.id, may: null, l: b.n.l, khung: b.n.l !== 'mp3', chay: false, tMo: performance.now(), loi: false };
  veMini(b);
  const tuDe = () => Math.max(0, (gio() - b.bat) / 1000);
  try {
    const o = { onChay: () => { p.chay = true; } };
    const may = b.n.l === 'yt' ? await troi.phat(b.n.v, tuDe(), o) : b.n.l === 'sc' ? await maySC($('nhacKhung'), b.n.v, tuDe(), o) : await mayMp3(b.n.v, tuDe);
    if (phat !== p) return may.dung();
    p.may = may; if (b.n.l === 'mp3') p.chay = true;
    may.vol(amLuong());
  } catch (e) { if (phat === p) { p.loi = true; console.warn('loa : không phát được', e?.message || e); $('nhacKhung').textContent = ''; if (p.l === 'yt') troi.tat(); if (/^(cham|mang)$/.test(e?.message)) { const k = hong.id === b.id ? ++hong.k : (hong = { id: b.id, k: 1 }).k; if (k < 4) p.lai = performance.now() + 6000 * 2 ** k; } } }   // mạng chậm : lát nữa thử lại
}
let chuongCho = null;
async function nhip() {
  const b = hienTai(), n = gio();
  if (!vaoRoi) { if (G.playing || G.XS?.actif) vaoRoi = true; else return; }
  ngoaiTu = nghe.d < XA ? 0 : ngoaiTu || performance.now();
  const xaQua = ngoaiTu && performance.now() - ngoaiTu > (phat ? 3000 : 0);
  // khung YouTube không được phát khi bị giấu : trong kính VR (WebXR không vẽ được trình phát), khi chat che hết màn hình điện thoại, khi xem kiểu CS
  const giau = b?.n.l === 'yt' && ((G.vr?.on && !G.vr.cb) || document.body.classList.contains('tcPhu') || document.body.classList.contains('xemCS'));
  const nenPhat = b && !xaQua && !giau && !CFG.tat && !xem && !G.SK?.coPhim;   // đang nghe thử một bài trong cửa sổ, hoặc đang xem video ở sân khấu : loa im
  if (phat && (!nenPhat || phat.id !== b.id || phat.lai < performance.now())) tatPhat();
  if (nenPhat) {
    if (n < b.bat && chuongCho !== b.id && b.bat - n > 1500) { chuongCho = b.id; if (AM.amMo()) AM.chuong(); }
    if (b.n.l === 'mp3') layMp3(b.n.v).catch(() => {});
    if (n >= b.bat && n < b.den - NGHI && !phat && (b.n.l !== 'mp3' || AM.amMo())) batPhat(b);
  }
  if (nghe.d < XA && !CFG.tat && b && b.den - n < 20000) { const k = lich[lich.indexOf(b) + 1]; if (k?.n.l === 'mp3') layMp3(k.n.v).catch(() => {}); }
  veMini(b);
}
setInterval(nhip, 400);
setInterval(async () => {   // giữ mọi máy nghe cùng một chỗ của bài
  const p = phat, b = hienTai(); if (!p?.may || !b || p.id !== b.id) return;
  const v = await p.may.vt(); if (v === null || phat !== p) return;
  const dung = (gio() - b.bat) / 1000, lech = Math.abs(v - dung);
  if (dung < b.n.d - 3 && lech > (p.l === 'mp3' ? 0.4 : 2.5)) p.may.tua(Math.max(0, dung + (p.l === 'mp3' ? 0 : 0.4)));
}, 5000);
function veMini(b) {
  const hien = !!b && vaoRoi && nghe.d < XA + 15;
  mini.classList.toggle('on', hien); if (!hien) return;
  mini.classList.toggle('gon', phat?.l === 'sc' && phat.chay);
  if (!keo) datCho();   // chiều cao đổi theo loại bài : luôn nằm gọn trong màn hình
  const n = gio(), dat = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  dat(mini.querySelector('.t b'), '🎵 ' + sach(b.n.ten, 80));
  const im = phat && !phat.loi && !phat.chay && phat.khung && performance.now() - phat.tMo > 5000;
  dat(mini.querySelector('.t small'), CFG.tat ? 'Loa đang tắt trên máy bạn' : G.SK?.coPhim ? 'Loa im trong lúc bạn xem video' : phat?.lai ? 'Mạng chậm, đang thử lại…' : phat?.loi ? 'Không phát được bài này trên máy bạn' : im ? (phat.l === 'yt' ? 'Bấm vào đây để nghe' : 'Bấm ▶ trong khung để nghe') : b.n.l === 'mp3' && !AM.amMo() ? 'Bấm vào màn hình để nghe' : nguoiTang(b));
  dat($('nhacTat'), CFG.tat ? '🔇' : '🔊'); $('nhacTat').title = CFG.tat ? 'Bật loa trên máy mình' : 'Tắt loa trên máy mình'; $('nhacBo').disabled = daBo.has(b.id) || n >= b.den; $('nhacLui').disabled = dangLui || !coLui(b);
}
for (const s of ['pointerdown', 'keydown']) addEventListener(s, () => { if (vaoRoi && !AM.amMo()) AM.moAm(); if (phat?.l === 'yt' && phat.may && !phat.chay && !CFG.tat) phat.may.chay(); }, true);   // trình duyệt chặn tự phát : lần bấm đầu tiên thì phát

let volTruoc = -1, tVol = 0;
addEventListener('frame', () => {
  const now = performance.now(); doNghe(now);
  const b = hienTai(), chay = !!b && gio() >= b.bat; if (nghe.d < 150) loa.userData.image(now / 1000, chay);
  const ph = G.SK?.phimTroi; troi.image(ph ? { ten: sach(ph.ten, 80), ai: '' } : b && vaoRoi && !CFG.tat && nghe.d < XA + 15 && !G.SK?.coPhim ? { ten: sach(b.n.ten, 80), ai: nguoiTang(b) } : null, !!ph || phat?.l === 'yt' && !phat.loi, (G.vr?.on && !G.vr.cb) || $('ov').style.display === 'grid' || [...document.getElementsByClassName('mod')].some(m => m.style.display === 'grid'), ph);
  if (now - tVol < 80) return; tVol = now;
  const v = amLuong(); nghe.muot += (v - nghe.muot) * 0.35;
  AM.chinhLoa({ to: v, vang: CFG.vang, phai: nghe.phai, che: nghe.che, xa: nghe.d });
  if (phat?.may && phat.khung && Math.abs(nghe.muot - volTruoc) > 0.006) { volTruoc = nghe.muot; phat.may.vol(nghe.muot); } else if (!phat) volTruoc = -1;
});

window.__nhac = { mo, tinhLich, docLink, nghe, CFG, tin, AM, denLoa, boQua, get lich() { return lich; }, troi, get chuoi() { return chuoi; }, dungChuoi, get phat() { return phat; }, get gio() { return gio(); }, hienTai };
