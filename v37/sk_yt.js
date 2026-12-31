// v30 (anh LE) : chiếu YouTube lên phông sân khấu.
// YouTube không cho lấy hình video để vẽ vào cảnh 3D. Nên đặt thẳng trình phát chính thức của họ lên trên khung hình,
// rồi bóp phối cảnh (matrix3d) cho khớp đúng bốn góc của phông : đi lại, quay đầu thì video vẫn dính vào phông.
// Kính nhựa (chia đôi màn hình) : hai trình phát, mỗi mắt một cái. Mắt trái có tiếng và giữ nhịp ; mắt phải tắt tiếng,
// liên tục đo độ lệch rồi tự căn : lệch nhiều thì tua, lệch ít thì chạy nhanh / chậm một chút cho kịp (Dong bên dưới).
// Luật của YouTube : không che trình phát, không sửa nó, chỉ chạy khi người xem bấm và khi đang nhìn thấy.
// Anh LE muốn khói, đèn, người che được video như màn hình thật : datSau(true) đặt trình phát xuống dưới khung hình 3D (tắt được trong bảng ca nhạc). Video dừng, đang tải hay có quảng cáo thì trình phát lên trước lại để còn bấm được.
import * as THREE from 'three';
import { LINK_SC } from './sk_chung.js';
const RONG = 960, CAO = 540;
let api = null;
const napApi = () => api ||= (async () => {
  if (!window.YT?.Player) await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onload = ok; s.onerror = () => ko(Error('mang')); document.head.append(s); });
  for (let i = 0; i < 100 && !window.YT?.Player; i++) await new Promise(r => setTimeout(r, 80));
  if (!window.YT?.Player) throw Error('mang');
})().catch(e => { api = null; throw e; });

// ---------- Suno (anh LE, 2026-12-29) ----------
// Trình phát nhúng chính thức suno.com/embed/{mã}?autoplay=1 nằm đúng chỗ của trình phát YouTube. Suno không cho trang ngoài điều khiển, không báo giờ, không báo hết bài :
// dừng = mở lại không tự phát, phát lại = từ đầu ; bài nào ghi sẵn « dai » (giây) thì biết lúc hết để lặp lại / sang bài sau.
// Link rút gọn suno.com/s/… trình duyệt không đọc ra được mã bài (Suno không cho), trừ những link ghi sẵn ở NGAN.
const SUNO = { 'd129df95-bc5b-4588-afb8-c39f0223f367': { ten: 'NTHS6', dai: 273.4 }, 'b2cc0bf7-c7fc-4feb-b71e-05e03ffe6001': { ten: 'A toi mo - thay to', dai: 245.5 } }, NGAN = { wjwcVBDcZbWzgRoT: 'd129df95-bc5b-4588-afb8-c39f0223f367' };
export const tenSuno = l => { const s = docSuno(l); return s ? SUNO[s.id]?.ten || 'Bài hát Suno' : null; };
export function docSuno(u) {   // { id, l } : l = link gọn ; { ngan: true } : link rút gọn lạ
  let L; try { L = new URL(String(u).trim()); } catch { return null; } if (!/^(www\.)?suno\.(com|ai)$/.test(L.hostname)) return null;
  const ng = /^\/s\/(\w+)/.exec(L.pathname)?.[1], id = ng ? NGAN[ng] : /^\/(?:song|embed)\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})/i.exec(L.pathname)?.[1]?.toLowerCase(); return id ? { id, l: 'https://suno.com/song/' + id } : { ngan: true };
}
const IOS = /iPhone|iPad/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
function taoSuno(hop, id, { tuChay, khiHet }) {   // cùng tên hàm với trình phát YouTube, để phần còn lại dùng chung
  const f = document.createElement('iframe'), dai = SUNO[id]?.dai || 0; f.allow = 'autoplay; encrypted-media'; f.title = 'Suno'; f.style.cssText = 'width:50%;height:50%;border:0;transform:scale(2);transform-origin:0 0'; /* phóng to gấp đôi cho dễ nhìn từ xa */ let st = -1, t0 = 0, vt = 0, luot = 0, hen = 0;
  const mo = chay => { const l = ++luot; clearTimeout(hen); vt = 0; st = chay ? 3 : st === -1 ? -1 : 2; f.onload = () => { if (l !== luot || !chay) return; hen = setTimeout(() => { st = 1; t0 = performance.now(); if (dai) hen = setTimeout(() => { st = 0; vt = dai; khiHet?.(); }, dai * 1000 + 1500); }, 900); }; f.src = `https://suno.com/embed/${id}` + (chay ? '?autoplay=1' : ''); };
  mo(tuChay && navigator.userActivation?.hasBeenActive !== false); hop.append(f);
  return { truoc: IOS /* iPhone chặn tự phát : để trình phát ở phía trước cho người xem chạm vào */, getPlayerState: () => st, getCurrentTime: () => (st === 1 ? (performance.now() - t0) / 1000 : vt), getDuration: () => 0, getVideoData: () => ({ title: SUNO[id]?.ten || 'Bài hát Suno' }),
    playVideo() { if (st !== 1 && st !== 3) mo(true); }, pauseVideo() { if (st === 1 || st === 3) mo(false); }, seekTo(t) { if (t < .5) mo(true); }, setPlaybackRate() {}, getPlaybackRate: () => 1, mute() {}, destroy() { luot++; clearTimeout(hen); f.remove(); } };
}

// ---------- SoundCloud (anh LE, 2026-12-29) : trình phát chính thức, điều khiển được qua Widget API ----------
export function docSC(u) {   // { l } : link gọn (bài, hoặc playlist /sets/) ; { ngan: link } : link rút gọn của ứng dụng điện thoại
  let L; try { L = new URL(String(u).trim()); } catch { return null; } const h = L.hostname.replace(/^(www|m)\./, ''); if (h === 'on.soundcloud.com' || h === 'soundcloud.app.goo.gl') return { ngan: L.href };
  if (h === 'api.soundcloud.com') return LINK_SC.test(L.href) ? { l: L.href } : null; if (h !== 'soundcloud.com') return null;
  const bi = L.searchParams.get('secret_token'), p = L.pathname.replace(/\/+$/, ''), l = 'https://soundcloud.com' + p + (/^s-\w+$/.test(bi || '') && !/\/s-\w+$/.test(p) ? '/' + bi : ''); return LINK_SC.test(l) ? { l } : { sai: true };
}
export async function hoiSC(u) {   // hỏi SoundCloud : { l: link theo số bài, ten } ; null khi không mở được
  try { const r = await fetch('https://soundcloud.com/oembed?format=json&url=' + encodeURIComponent(u), { signal: AbortSignal.timeout(8000) }); if (!r.ok) return null; const j = await r.json(), q = new URL(/src="([^"]+)"/.exec(j.html)[1]).searchParams.get('url') || '', m = /(tracks|playlists)\/\D*(\d+)/.exec(decodeURIComponent(q)), bi = /secret_token=(s-\w+)/.exec(q)?.[1]; return m && { l: `https://api.soundcloud.com/${m[1]}/${m[2]}` + (bi ? '?secret_token=' + bi : ''), ten: String(j.title || '').slice(0, 80) }; } catch { return null; }
}
let apiSC = null; const napSC = () => apiSC ||= new Promise((ok, ko) => { if (window.SC?.Widget) return ok(); const s = document.createElement('script'); s.src = 'https://w.soundcloud.com/player/api.js'; s.onload = ok; s.onerror = () => { apiSC = null; s.remove(); ko(Error('mang')); }; document.head.append(s); });
function taoSC(hop, l, { tuChay, khiHet, khiLoi }) {   // cùng tên hàm với trình phát YouTube
  const f = document.createElement('iframe'), g = l.replace(/\/(s-\w+)$/, '?secret_token=$1'); f.allow = 'autoplay; encrypted-media'; f.title = 'SoundCloud'; f.style.cssText = 'width:100%;height:100%;border:0'; let w = null, bo = false, st = -1, vt = 0, t0 = 0, dai = 0, ten = '', n = 1, muon = tuChay, tua = 0;
  const hoi = k => new Promise(r => w[k](r)), bai = async () => { dai = (await hoi('getDuration')) / 1000 || 0; const s = await hoi('getCurrentSound'); if (s) ten = [s.user?.username, s.title].filter(Boolean).join(' – '); };
  napSC().then(() => {
    if (bo) return; f.src = 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(g) + '&visual=true&auto_play=false&hide_related=true&show_comments=false&show_teaser=false'; hop.append(f);   // nạp api.js trước rồi mới mở khung, không thì lỡ mất tin READY
    w = SC.Widget(f); const E = SC.Widget.Events, moc = ms => { vt = ms / 1000; t0 = performance.now(); };
    w.bind(E.READY, async () => { if (bo) return; n = (await hoi('getSounds'))?.length || 1; await bai(); if (muon && !bo) w.play(); });
    w.bind(E.PLAY, e => { moc(e?.currentPosition || 0); st = 1; if (tua) { w.seekTo(tua * 1000); tua = 0; } bai(); }); w.bind(E.PLAY_PROGRESS, e => { if (st === 1) moc(e.currentPosition); }); w.bind(E.SEEK, e => moc(e.currentPosition)); w.bind(E.PAUSE, e => { if (st !== 0) st = 2; moc(e?.currentPosition ?? vt * 1000); });
    w.bind(E.FINISH, async () => { if (n > 1 && await hoi('getCurrentSoundIndex') < n - 1 || bo) return; st = 0; vt = dai; khiHet?.(); }); w.bind(E.ERROR, () => { if (!bo) khiLoi?.(); });
  }).catch(() => { if (!bo) khiLoi?.(); });
  return { getPlayerState: () => st, getCurrentTime: () => (st === 1 ? Math.min(dai || 1e9, vt + (performance.now() - t0) / 1000) : vt), getDuration: () => dai, getVideoData: () => ({ title: ten }), playVideo() { muon = true; w?.play(); }, pauseVideo() { muon = false; w?.pause(); },
    seekTo(t) { if (st === 0 && n > 1 && t < .5) return w.skip(0); vt = t; t0 = performance.now(); if (st === -1) tua = t; else w?.seekTo(t * 1000); }, setPlaybackRate() {}, getPlaybackRate: () => 1, mute() {}, destroy() { bo = true; try { w?.pause(); } catch {} f.remove(); } };
}

// ---------- giữ cho trình phát B chạy trùng với A ----------
const CHAY = 1, DUNG = 2, TAI = 3, LECH_MAX = 0.012, LECH_TUA = 1.2, CUA_SO = 1500;   // giây, giây, ms
export function taoDong(A, B) {
  let mau = [], nghiToi = 0, tre = 0.25, vuaTua = false, chinh = null, tTua = 0, nguong = LECH_MAX, truoc = null; const tt = { lech: null, tua: 0, nan: 0, ls: [] };
  const goc = () => A.getPlaybackRate?.() || 1, xoa = ms => { mau = []; nghiToi = performance.now() + ms; };
  const thoiNan = () => { if (chinh) { clearTimeout(chinh); chinh = null; B.setPlaybackRate(goc()); } };
  function tua(them) { thoiNan(); B.seekTo(A.getCurrentTime() + them, true); tt.tua++; vuaTua = them > 0; tTua = performance.now(); xoa(1200); }
  function buoc() {
    let a, b; try { a = A.getPlayerState(); b = B.getPlayerState(); } catch { return; } const n = performance.now();
    if (a !== CHAY) {   // mắt trái dừng hoặc đang tải : mắt phải chờ ở đúng chỗ đó
      thoiNan(); mau = []; tt.lech = null; if (b === CHAY || b === TAI && a === DUNG) B.pauseVideo(); if (a === DUNG && n - tTua > 1000 && Math.abs(B.getCurrentTime() - A.getCurrentTime()) > 0.04) { tTua = n; B.seekTo(A.getCurrentTime(), true); B.pauseVideo(); } return;
    }
    if (b !== CHAY) { mau = []; if (b !== TAI && n > nghiToi) { if (Math.abs(B.getCurrentTime() - A.getCurrentTime()) > 0.5) B.seekTo(A.getCurrentTime() + tre, true); B.playVideo(); nghiToi = n + 1000; } return; }
    if (n < nghiToi || chinh) return;
    // giờ mà YouTube báo có thể trễ một chút (cập nhật từng nhịp) : mẫu mới nhất là mẫu có (giờ video − giờ thật) lớn nhất
    const v = goc(); mau.push([n, A.getCurrentTime() - n / 1000 * v, B.getCurrentTime() - n / 1000 * v]); while (n - mau[0][0] > CUA_SO) mau.shift();
    if (mau.length < 7 || n - mau[0][0] < CUA_SO * 0.7) return;
    const l = tt.lech = Math.max(...mau.map(x => x[2])) - Math.max(...mau.map(x => x[1])); tt.ls.push(Math.round(l * 1000)); if (tt.ls.length > 200) tt.ls.shift();
    if (vuaTua) { vuaTua = false; if (Math.abs(l) < 2) tre = Math.min(2, Math.max(0, tre - l)); }   // học thời gian tua của máy này
    // vừa căn xong mà không khá hơn (máy yếu, giờ báo không đều) : nới ngưỡng, khỏi sửa đi sửa lại mãi
    if (truoc !== null) { nguong = Math.abs(l) > nguong && Math.abs(l) > truoc * 0.7 ? Math.min(0.06, nguong * 1.6) : Math.max(LECH_MAX, nguong * 0.9); truoc = null; tt.nguong = nguong; }
    if (Math.abs(l) > LECH_TUA) tua(tre);
    else if (Math.abs(l) > nguong) { truoc = Math.abs(l); B.setPlaybackRate(v + (l < 0 ? 0.25 : -0.25)); tt.nan++; chinh = setTimeout(() => { chinh = null; B.setPlaybackRate(goc()); xoa(500); }, Math.abs(l) / 0.25 * 1000); }
  }
  const iv = setInterval(buoc, 100);
  return { tt, dung() { clearInterval(iv); clearTimeout(chinh); } };
}

// đọc một playlist bằng một trình phát tạm đặt trong « cho » ; con() : còn cần kết quả không
export async function docPlaylist(cho, list, con = () => true, width = 200, height = 200) {
  await napApi(); if (!con()) return null; let hong = false, ds = null; const d = document.createElement('div'); cho.append(d);
  const y = new YT.Player(d, { width, height, playerVars: { listType: 'playlist', list, playsinline: 1, rel: 0, autoplay: 0 }, events: { onError: () => { hong = true; } } });
  for (let i = 0; i < 100 && con() && !ds?.length && !(hong && i > 20); i++) { await new Promise(k => setTimeout(k, 150)); try { ds = y.getPlaylist?.(); } catch {} }
  if (!con()) return null; try { y.destroy(); } catch {} return (ds || []).filter(x => /^[\w-]{11}$/.test(x));
}

// goc = [trên trái, trên phải, dưới trái] của phông, nhìn từ phía khán giả (Vector3 trong cảnh)
// W, H : cỡ thật của trình phát ; YouTube chọn độ nét theo cỡ này, nên màn hình nhỏ thì dùng cỡ nhỏ cho nhẹ máy
export function taoYT({ camera, canvas, goc, W = RONG, H = CAO }) {
  const [A, B, C] = goc, U = B.clone().sub(A).divideScalar(W), V = C.clone().sub(A).divideScalar(H), mat = new THREE.Vector3().crossVectors(V, U).normalize();
  const taoMat = () => {   // khung = phần màn hình của mắt này (cắt phần thừa), hop = trình phát
    const khung = document.createElement('div'), hop = document.createElement('div'); khung.style.cssText = 'display:none;position:fixed;overflow:hidden;z-index:3;pointer-events:none'; hop.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;background:#000;pointer-events:auto`; khung.append(hop); document.body.append(khung);
    hop.addEventListener('pointerleave', () => { if (document.activeElement?.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); } });   // trả bàn phím lại cho game
    return { khung, hop, y: null };
  };
  const M = [taoMat(), taoMat()]; M[0].hop.id = 'skYt'; M[1].hop.id = 'skYtPhai';
  let khuat = false, luot = 0, luotP = 0, phim = null, dong = null, doi = false; const m = new THREE.Matrix4(), a = new THREE.Vector4(), u = new THREE.Vector4(), v = new THREE.Vector4(), p = new THREE.Vector3();
  const bo = o => { try { o.y?.destroy(); } catch {} o.y = null; o.hop.textContent = ''; o.khung.style.display = 'none'; };
  // đổi cỡ trình phát (nhac_troi.js : nhỏ trên trời, to trên màn sân khấu) ; gọi datGoc ngay sau đó
  function datCo(w, h) { if (w === W) return; W = w; H = h; for (const o of M) { o.hop.style.width = w + 'px'; o.hop.style.height = h + 'px'; try { o.y?.setSize?.(w, h); } catch {} } }
  const boPhai = () => { luotP++; dong?.dung(); dong = null; bo(M[1]); };
  function tat() { luot++; phim = null; boPhai(); bo(M[0]); }
  const taoMay = (o, id, giay, them, events) => { const d = document.createElement('div'); o.hop.append(d); return new YT.Player(d, { width: W, height: H, videoId: id, playerVars: { playsinline: 1, rel: 0, start: giay | 0, autoplay: 0, ...them }, events }); };
  async function chieu(id, giay, { tuChay = true, khiLoi, khiHet, khiSan, khiChay } = {}) {
    tat(); const l = luot; M[0].khung.style.display = 'block'; await napApi(); if (l !== luot) return; phim = id;
    M[0].y = taoMay(M[0], id, giay, {}, { onReady: e => { if (l !== luot) return; khiSan?.(e.target); if (tuChay) e.target.playVideo(); }, onError: e => { if (l === luot) { tat(); khiLoi?.([101, 150].includes(e.data) ? 'cam' : 'hong'); } }, onStateChange: e => { if (l === luot && e.data === 0) khiHet?.(); if (l === luot && e.data === CHAY) khiChay?.(); } });
    if (doi) moPhai();
  }
  function chieuSC(l, o) { tat(); const n = luot; M[0].khung.style.display = 'block'; M[0].y = taoSC(M[0].hop, l, { ...o, khiLoi: () => { if (n === luot) { tat(); o.khiLoi?.(); } } }); }
  function chieuSuno(id, o) { tat(); M[0].khung.style.display = 'block'; M[0].y = taoSuno(M[0].hop, id, o); }   // chỉ mắt trái : hai trình phát thì nghe hai tiếng
  // đổi sang video khác mà giữ trình phát : trình duyệt vẫn cho tự phát, đỡ phải tải lại
  function doiPhim(id, giay = 0) { const y = M[0].y; if (!phim || !y?.loadVideoById) return false; phim = id; y.loadVideoById({ videoId: id, startSeconds: giay }); if (doi) { boPhai(); moPhai(); } return true; }
  // đọc playlist YouTube : trả về các mã video (YouTube cho tối đa 200)
  async function docDs(list) {
    tat(); const l = luot; M[0].khung.style.display = 'block'; const ds = await docPlaylist(M[0].hop, list, () => l === luot, W, H); if (l !== luot) return null; tat(); return ds;
  }
  function moPhai() {
    if (!phim || M[1].y || !M[0].y) return; const l = ++luotP, A1 = M[0].y; M[1].khung.style.display = 'block';
    M[1].y = taoMay(M[1], phim, A1.getCurrentTime?.() || 0, { controls: 0, mute: 1, disablekb: 1 }, { onReady: e => { if (l !== luotP) return; e.target.mute(); dong = taoDong(A1, e.target); }, onError: () => { if (l === luotP) boPhai(); } });
  }
  // vào / ra chế độ kính nhựa
  function chiaDoi(v_) { if (doi === v_) return; doi = v_; M[0].hop.style.pointerEvents = v_ ? 'none' : 'auto'; if (v_) moPhai(); else boPhai(); }
  // r = vùng ảnh của mắt {left, top, width, height} ; cat = phần được phép hiện {left, top, width, height}
  function ve(o, r, cat, an) {
    if (o.khung.style.display === 'none') return;
    m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert());
    a.set(A.x, A.y, A.z, 1).applyMatrix4(m); u.set(U.x, U.y, U.z, 0).applyMatrix4(m); v.set(V.x, V.y, V.z, 0).applyMatrix4(m);
    let thay = !an && p.setFromMatrixPosition(camera.matrixWorld).sub(A).dot(mat) > 0 && [[0, 0], [W, 0], [0, H], [W, H]].every(([i, j]) => a.w + u.w * i + v.w * j > 1);
    if (thay) {   // cả bốn góc cùng nằm ngoài một cạnh màn hình : khỏi vẽ
      const G4 = [[0, 0], [W, 0], [0, H], [W, H]].map(([i, j]) => [a.x + u.x * i + v.x * j, a.y + u.y * i + v.y * j, a.w + u.w * i + v.w * j]);
      thay = !(G4.every(q => q[0] > q[2]) || G4.every(q => q[0] < -q[2]) || G4.every(q => q[1] > q[2]) || G4.every(q => q[1] < -q[2]));
    }
    const vis = thay ? 'visible' : 'hidden'; if (o.hop.style.visibility !== vis) o.hop.style.visibility = vis; if (!thay) return;
    const k = a.w, x0 = r.left - cat.left, y0 = r.top - cat.top, X = q => (q.x + q.w) / 2 * r.width + x0 * q.w, Y = q => (q.w - q.y) / 2 * r.height + y0 * q.w, s = o.khung.style;   // chia cho a.w để số gọn
    const cho = `${cat.left},${cat.top},${cat.width},${cat.height}`; if (o.cho !== cho) { o.cho = cho; s.left = cat.left + 'px'; s.top = cat.top + 'px'; s.width = cat.width + 'px'; s.height = cat.height + 'px'; }
    const bop = `matrix3d(${[X(u), Y(u), 0, u.w, X(v), Y(v), 0, v.w, 0, 0, k, 0, X(a), Y(a), 0, a.w].map(n => (n / k).toFixed(9)).join(',')})`; if (o.bop !== bop) { o.bop = bop; o.hop.style.transform = bop; }   // đứng yên thì trình duyệt khỏi ghép lại
  }
  // màn hình di động (nhac_troi.js) : đổi ba góc
  function datGoc([a_, b_, c_]) { A.copy(a_); U.copy(b_).sub(a_).divideScalar(W); V.copy(c_).sub(a_).divideScalar(H); mat.crossVectors(V, U).normalize(); }
  // sau = video nằm dưới khung hình 3D ; trả về true khi đang nằm dưới và nhìn thấy được
  let sau = false, tChay = -1e9; function datSau(v_) {
    let st = 0; try { st = M[0].y?.getPlayerState?.(); } catch {} const n = performance.now(); if (st === CHAY) tChay = n;
    const s = !!v_ && !M[0].y?.truoc && (st === CHAY || sau && st === TAI && n - tChay < 1500); if (s !== sau) { sau = s; document.body.style.background = 'transparent'; /* nền của body che mất lớp z-index -1 ; nền của html vẫn còn */ for (const o of M) o.khung.style.zIndex = s ? -1 : 3; } return s && M[0].khung.style.display !== 'none' && M[0].hop.style.visibility !== 'hidden';
  }
  return { chieu, chieuSC, chieuSuno, doiPhim, docDs, tat, chiaDoi, datGoc, datCo, datSau, image(an) { const r = canvas.getBoundingClientRect(); ve(M[0], r, r, an || khuat); }, imageMat(i, r, cat, an) { ve(M[i], r, cat, an || khuat); },
    datKhuat(v) { khuat = v; },   // có mái nhà chắn (nhac_troi.js)
    dung() { const y = M[0].y; if (!y?.getPlayerState) return; y.getPlayerState() === CHAY ? y.pauseVideo() : y.playVideo(); },
    get co() { return M[0].khung.style.display !== 'none'; }, get may() { return M[0].y; }, get mayPhai() { return M[1].y; }, get dong() { return dong?.tt; }, hop: M[0].hop, M };
}
