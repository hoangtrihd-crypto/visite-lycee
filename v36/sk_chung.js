// v30 (anh LE) : chương trình sân khấu cho cả trường cùng xem.
// Người mở chương trình ghi trạng thái vào hiện diện của mình : joueurs/{uid}.sk (không cần nút hay luật Firebase mới ; người đó ra khỏi trường thì chương trình tự hết)
//   { id, c: 'video' | 'canhac' | 'le' | 'gameshow', … }
//   video    : v ('yt:…' hoặc link Dropbox), tt (1 đang phát, 2 dừng), vt (giây) tại t (giờ máy chủ, ms)
//   canhac   : như video nếu đang chiếu video, và bpm, nh (nhịp) tại tn, ch (chữ trên phông), ml (video của loa trường nằm trên màn sân khấu)
//   video, canhac : man = chỗ đặt màn hình ('san' | 'tren' | 'kin')
//   le       : t (lúc bắt đầu), ch
//   gameshow : ph (hình trên phông, JSON), n / noi (lời dẫn), kieu (đèn), g (điểm, ghế, bánh xe, câu đang hỏi, JSON), cho (số ghế thi còn trống)
// Mỗi chương trình là một thế giới riêng (anh LE) : chỉ người mở và người vào xem thấy nhau (multi.js) ; { r: 1 } = đang xem riêng một mình. Người không tham gia ở thế giới chung và bị tường vô hình chặn ngoài sân khấu (san_khau.js : chan).
// Người xem ghi { xem: uid người mở } ; muốn vào ghế thi thì thêm choi (giờ xin), và k, c, luc (câu trả lời). Mỗi máy tự dựng cảnh, chỉ nhận trạng thái nên rất nhẹ.
const TEN = { video: ['🎬', 'đang chiếu video'], canhac: ['🎵', 'đang mở đêm ca nhạc'], le: ['🎓', 'đang tổ chức buổi lễ'], gameshow: ['🎤', 'đang chơi Đêm hội tri thức'] };
export const LINK_SC = /^https:\/\/(soundcloud\.com\/(?!(discover|you|charts|pages|search|stream|upload)\/)[\w-]+\/(sets\/)?(?!sets(\/|$))[\w-]+(\/s-\w+)?|api\.soundcloud\.com\/(tracks|playlists)\/\d+(\?secret_token=s-\w+)?)$/;   // link SoundCloud gọn (sk_yt.js : docSC)
export const linkChung = u => { if (/^yt:[\w-]{11}$/.test(u) || LINK_SC.test(u) || /^https:\/\/suno\.com\/song\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(u)) return true; try { const L = new URL(u); return L.protocol === 'https:' && /(^|\.)(dropbox|dropboxusercontent)\.com$/.test(L.hostname); } catch { return false; } };   // người xem chỉ mở link của YouTube, SoundCloud, Suno và Dropbox

export function initChung(o) {   // o : { ctx, REG, $, luu, ct(), batDau, tat, docTrangThai(sk) (người mở), apDung(sk, moi) (người xem) }
  const { ctx, $, REG } = o; let toi = null, chu = null, rieng = false, them = {}, dsCu = '', idXem = 0, matTu = 0, boQua = new Set(), hienTu = 0, dangMoi = null;
  const MU = () => ctx.MU?.(), gio = () => MU()?.R?.heure?.() ?? Date.now(), ten = u => String(MU()?.autres.get(u)?.d?.nom || 'Một bạn').slice(0, 24);
  const cua = u => { const s = MU()?.autres.get(u)?.d?.sk; return s && TEN[s.c] && typeof s.id === 'number' ? s : null; };
  const cacCt = () => { const L = []; for (const u of MU()?.autres.keys() || []) { const s = cua(u); if (s) L.push([u, s]); } return L.sort((a, b) => a[1].id - b[1].id); };
  const css = document.createElement('style'); css.textContent = `
#skMoi{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:36;display:none;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;background:#141a3cf5;border:2px solid #ffd23c;border-radius:14px;padding:10px 14px;width:max-content;max-width:min(520px,94vw);box-sizing:border-box;color:#fff;font:16px/1.35 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 6px 30px #000a}
#skMoi.on{display:flex}#skMoi span{overflow-wrap:anywhere;flex:1 1 200px}#skMoi button{min-height:42px;padding:6px 16px;font-size:15px;white-space:nowrap}
body.cb #skMoi,body.dc #skMoi,body.ct #skMoi,body.baiOn #skMoi,body.xemCS #skMoi{display:none!important}
#skDang>div{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#ffd23c22;border:1px solid #ffd23c88;border-radius:12px;padding:8px 12px;margin:8px 0}#skDang span{flex:1 1 180px;overflow-wrap:anywhere}#skBox .chung{display:flex;gap:9px;align-items:center;margin:10px 0}#skBox .chung input{width:22px;height:22px;min-height:0;flex:none}`; document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="skMoi" role="status"><span></span><button type="button" id="skMoiChoi">🎮 Chơi cùng</button><button type="button" id="skMoiCo">Vào xem</button><button type="button" class="ghost" id="skMoiKo">Để sau</button></div>');
  $('skBox').querySelector('.ds').insertAdjacentHTML('beforebegin', '<div id="skDang"></div><label class="chung"><input type="checkbox" id="skChung"> Mời mọi người vào xem chương trình tôi mở</label>');
  $('skChung').checked = REG.chung !== false; $('skChung').addEventListener('change', e => { REG.chung = e.target.checked; o.luu(); });
  const loi = ([u, s]) => `${TEN[s.c][0]} ${ten(u)} ${TEN[s.c][1]} ở sân khấu trường.`;
  const vao = (u, choi = false) => { const s = cua(u); $('skMoi').classList.remove('on'); ctx.closeModal('skBox'); if (s) { boQua.add(s.id); o.batDau(s.c, { khach: u, choi }); } else ctx.indice('Chương trình vừa kết thúc.'); };
  $('skMoiCo').addEventListener('click', () => { if (dangMoi) vao(dangMoi[0]); }); $('skMoiChoi').addEventListener('click', () => { if (dangMoi) vao(dangMoi[0], true); }); $('skMoiKo').addEventListener('click', () => { if (dangMoi) boQua.add(dangMoi[1].id); $('skMoi').classList.remove('on'); ctx.indice('Muốn xem sau: ☰, Game, Sân khấu trường.', 3500); });
  function veDs(L) {   // bảng Sân khấu : các chương trình đang mở, mỗi cái là một thế giới riêng
    const j = JSON.stringify(L.map(([u, s]) => [u, s.id, s.c, s.cho || 0, ten(u)])); if (j === dsCu) return; dsCu = j; const D = $('skDang'); D.textContent = '';
    for (const [u, s] of L.slice(0, 8)) { const h = document.createElement('div'), t = document.createElement('span'); t.textContent = loi([u, s]); h.append(t); for (const [nhan, v] of [...(conGhe(s) ? [['🎮 Chơi cùng', true]] : []), ['Vào xem', false]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = nhan; b.addEventListener('click', () => vao(u, v)); h.append(b); } D.append(h); }
  }
  const conGhe = s => s.c === 'gameshow' && s.cho > 0;

  function mo(c, khach, choi) {   // gọi khi một chương trình bắt đầu
    toi = null; rieng = false; chu = khach || null; matTu = 0; them = khach && choi ? { choi: gio() } : {}; if (khach) { idXem = cua(khach)?.id || 0; return; }
    if (!TEN[c]) return; if (REG.chung === false || window.__chi) { rieng = true; return; }
    toi = { id: gio(), c };
  }
  function dong() { toi = chu = null; rieng = false; them = {}; }
  function buoc() {
    const M = MU(); if (!M?.R) return;
    if (toi) { Object.assign(toi, o.docTrangThai(toi)); let n = 0; for (const a of M.autres.values()) if (a.d?.sk?.xem === M.uid) n++; o.soNguoi(n); }
    else if (chu) {
      const s = cua(chu);
      if (!s) { matTu ||= performance.now(); if (performance.now() - matTu > 5000 || M.autres.has(chu)) { const t = ten(chu); if (o.tiep?.()) { chu = null; them = {}; rieng = true; return ctx.indice(`${t} đã thoát, bạn vẫn xem tiếp một mình.`, 5000); } o.tat(); ctx.indice(`Chương trình ${t === 'Một bạn' ? '' : 'của ' + t + ' '}đã kết thúc.`, 4000); } }
      else { matTu = 0; if (s.id !== idXem) { boQua.add(s.id); o.batDau(s.c, { khach: chu, choi: !!them.choi }); } else o.apDung(s); }
    }
    const L = o.ct() ? [] : cacCt(); veDs(L); const d = o.ranh() ? L.find(([, s]) => !boQua.has(s.id)) : null;
    if (d && dangMoi?.[1].id !== d[1].id) hienTu = performance.now(); dangMoi = d || null;
    if (d && performance.now() - hienTu > 40000) boQua.add(d[1].id);
    if (d) { $('skMoi').firstElementChild.textContent = loi(d); $('skMoiChoi').style.display = conGhe(d[1]) ? '' : 'none'; $('skMoiCo').className = conGhe(d[1]) ? 'ghost' : ''; } $('skMoi').classList.toggle('on', !!d);
  }
  setInterval(() => { try { buoc(); } catch (e) { console.warn('sân khấu chung :', e); } }, 200);
  window.__sk = { tg: () => (chu || (toi || rieng ? MU()?.uid || 'toi' : null)), cua: (u, s) => (!s ? null : s.xem || (s.c || s.r ? u : null)),   // thế giới của mình ; của người khác
    tin: () => (toi ? { ...toi } : chu ? { xem: chu, ...them } : rieng ? { r: 1 } : null), get toi() { return toi; }, get chu() { return chu; } };
  // gameshow nhiều người
  const xinChoi = () => { const M = MU(), L = []; if (toi && M?.R) for (const [u, a] of M.autres) if (a.d?.sk?.xem === M.uid && a.d.sk.choi) L.push({ uid: u, ten: ten(u), luc: +a.d.sk.choi || 0 }); return L.sort((a, b) => a.luc - b.luc); };
  const traLoi = u => { const s = MU()?.autres.get(u)?.d?.sk; return s && s.k != null ? s : null; };
  return { cacCt, xinChoi, traLoi, xin: v => { if (v === true) them = { choi: gio() }; else if (v === false) them = {}; return !!them.choi; }, gui: (k, c, luc) => { them = { ...them, k, c, luc: Math.round(luc * 100) / 100 }; }, mo, dong, gio, ten, get toi() { return toi; }, get chu() { return chu; }, trangThai: () => (chu ? cua(chu) : null) };
}

// giữ video của người xem khớp với người mở. may() → { st, vt(), chay(), nghi(), tua(s), nhanh(v) } | null
export function taoTheo(gio) {
  let L = [], hoan = 0, ttCu = null, chinh = 0, tCu = 0;
  const do_ = m => { const n = performance.now(); L = L.filter(x => n - x[0] < 1600); L.push([n, m.vt() - gio() / 1000]); return L.length > 5 ? Math.max(...L.map(x => x[1])) : null; };   // giờ báo của trình phát nhảy từng nấc : lấy giá trị lớn nhất
  return {
    // người mở : đo giờ, chỉ gửi lại khi đổi trạng thái hoặc lệch
    phat(m, cu) { if (!m) return {}; if (m.st === 3) { L = []; return {}; } if (m.st !== 1) { L = []; const vt = Math.round(m.vt() * 100) / 100; return cu.tt === 2 && Math.abs(cu.vt - vt) < .3 ? {} : { tt: 2, vt, t: gio() }; }
      const d = do_(m); if (d === null) return cu.tt === 1 || cu.tt == null ? {} : { tt: 1, vt: m.vt(), t: gio() }; const t = gio(), vt = d + t / 1000; return cu.tt === 1 && Math.abs(cu.vt + (t - cu.t) / 1000 - vt) < .35 ? {} : { tt: 1, vt: Math.round(vt * 1000) / 1000, t }; },
    // người xem
    theo(m, s, duocPhat = true) { if (!m || !s.t) return null; const n = performance.now(), dich = () => s.vt + (s.tt === 1 ? (gio() - s.t) / 1000 : 0);
      if (s.tt !== ttCu) { ttCu = s.tt; if (s.tt === 1) { if (duocPhat) m.chay(); } else if (m.st >= 0 && m.st < 5) { m.nghi(); if (Math.abs(m.vt() - s.vt) > .5) m.tua(s.vt); } L = []; hoan = n + 1200; return null; }
      if (s.tt === 2 && m.st === 2 && n > hoan && Math.abs(m.vt() - s.vt) > .5) { m.tua(s.vt); hoan = n + 1200; }   // người mở tua khi đang dừng
      if (s.tt === 1 && m.st === 0 && duocPhat && n > hoan && dich() < (m.dai || 0) - 1.5) { m.tua(dich() + .3); m.chay(); L = []; hoan = n + 2000; return null; }   // máy mình đã hết, người mở chiếu lại từ đầu
      if (s.tt === 1 && m.st === 1 && s.t !== tCu) { tCu = s.t; if (Math.abs(m.vt() - dich()) > 3) { if (chinh) { chinh = 0; m.nhanh(1); } m.tua(dich() + .5); L = []; hoan = n + 2000; return null; } }   // người mở vừa tua : nhảy theo ngay
      if (s.tt !== 1 || m.st !== 1) { L = []; if (chinh) { chinh = 0; m.nhanh(1); } return null; }
      if (chinh) { if (n > chinh) { chinh = 0; m.nhanh(1); L = []; hoan = n + 300; } return null; }
      if (n < hoan) { L = []; return null; } const d = do_(m); if (d === null) return null; const lech = d + gio() / 1000 - dich();
      if (Math.abs(lech) > 2.5) { m.tua(dich() + .5); L = []; hoan = n + 2500; } else if (Math.abs(lech) > .25) { m.nhanh(lech > 0 ? .75 : 1.25); chinh = n + Math.abs(lech) * 4000; } return lech; },
    lai() { L = []; ttCu = null; hoan = 0; chinh = 0; },
  };
}
