// v30 (anh LE) : chương trình sân khấu cho cả trường cùng xem.
// Người mở chương trình ghi trạng thái vào hiện diện của mình : joueurs/{uid}.sk (không cần nút hay luật Firebase mới ; người đó ra khỏi trường thì chương trình tự hết)
//   { id, c: 'video' | 'canhac' | 'le' | 'gameshow', … }
//   video    : v ('yt:…' hoặc link Dropbox), tt (1 đang phát, 2 dừng), vt (giây) tại t (giờ máy chủ, ms)
//   canhac   : bpm, nh (nhịp) tại t, am (nhạc nền), ch (chữ trên phông)
//   le       : t (lúc bắt đầu), ch
//   gameshow : ph (hình trên phông, JSON), n / noi (lời dẫn), kieu (đèn), g (điểm, bánh xe, JSON)
// Người xem ghi { xem: uid người mở }. Mỗi máy tự dựng cảnh, chỉ nhận trạng thái nên rất nhẹ.
const TEN = { video: ['🎬', 'đang chiếu video'], canhac: ['🎵', 'đang mở đêm ca nhạc'], le: ['🎓', 'đang tổ chức buổi lễ'], gameshow: ['🎤', 'đang chơi Đêm hội tri thức'] };
export const linkChung = u => { if (/^yt:[\w-]{11}$/.test(u)) return true; try { const L = new URL(u); return L.protocol === 'https:' && /(^|\.)(dropbox|dropboxusercontent)\.com$/.test(L.hostname); } catch { return false; } };   // người xem chỉ mở link của YouTube và Dropbox

export function initChung(o) {   // o : { ctx, REG, $, luu, ct(), batDau, tat, docTrangThai(sk) (người mở), apDung(sk, moi) (người xem) }
  const { ctx, $, REG } = o; let toi = null, chu = null, idXem = 0, matTu = 0, boQua = new Set(), hienTu = 0, dangMoi = null;
  const MU = () => ctx.MU?.(), gio = () => MU()?.R?.heure?.() ?? Date.now(), ten = u => String(MU()?.autres.get(u)?.d?.nom || 'Một bạn').slice(0, 24);
  const cua = u => { const s = MU()?.autres.get(u)?.d?.sk; return s && TEN[s.c] && typeof s.id === 'number' ? s : null; };
  const dang = () => { const L = []; for (const u of MU()?.autres.keys() || []) { const s = cua(u); if (s) L.push([u, s]); } return L.sort((a, b) => a[1].id - b[1].id)[0] || null; };
  const css = document.createElement('style'); css.textContent = `
#skMoi{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:36;display:none;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;background:#141a3cf5;border:2px solid #ffd23c;border-radius:14px;padding:10px 14px;width:max-content;max-width:min(520px,94vw);box-sizing:border-box;color:#fff;font:16px/1.35 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 6px 30px #000a}
#skMoi.on{display:flex}#skMoi span{overflow-wrap:anywhere;flex:1 1 200px}#skMoi button{min-height:42px;padding:6px 16px;font-size:15px;white-space:nowrap}
body.cb #skMoi,body.dc #skMoi,body.ct #skMoi,body.baiOn #skMoi,body.xemCS #skMoi{display:none!important}
#skDang{display:none;gap:10px;align-items:center;background:#ffd23c22;border:1px solid #ffd23c88;border-radius:12px;padding:8px 12px;margin:8px 0}#skDang span{flex:1;overflow-wrap:anywhere}#skBox .chung{display:flex;gap:9px;align-items:center;margin:10px 0}#skBox .chung input{width:22px;height:22px;min-height:0;flex:none}`; document.head.append(css);
  document.body.insertAdjacentHTML('beforeend', '<div id="skMoi" role="status"><span></span><button type="button" id="skMoiCo">Vào xem</button><button type="button" class="ghost" id="skMoiKo">Để sau</button></div>');
  $('skBox').querySelector('.ds').insertAdjacentHTML('beforebegin', '<div id="skDang"><span></span><button type="button">Vào xem</button></div><label class="chung"><input type="checkbox" id="skChung"> Cho cả trường cùng xem chương trình tôi mở</label>');
  $('skChung').checked = REG.chung !== false; $('skChung').addEventListener('change', e => { REG.chung = e.target.checked; o.luu(); });
  const loi = ([u, s]) => `${TEN[s.c][0]} ${ten(u)} ${TEN[s.c][1]} ở sân khấu trường.`;
  const vao = u => { const s = cua(u); $('skMoi').classList.remove('on'); ctx.closeModal('skBox'); if (s) { boQua.add(s.id); o.batDau(s.c, { khach: u }); } else ctx.indice('Chương trình vừa kết thúc.'); };
  $('skMoiCo').addEventListener('click', () => { if (dangMoi) vao(dangMoi[0]); }); $('skMoiKo').addEventListener('click', () => { if (dangMoi) boQua.add(dangMoi[1].id); $('skMoi').classList.remove('on'); ctx.indice('Muốn xem sau: ☰, Game, Sân khấu trường.', 3500); });
  $('skDang').querySelector('button').addEventListener('click', () => { const d = dang(); if (d) vao(d[0]); });

  function mo(c, khach) {   // gọi khi một chương trình bắt đầu
    toi = null; chu = khach || null; matTu = 0; if (khach) { idXem = cua(khach)?.id || 0; return; }
    if (!TEN[c] || REG.chung === false) return; const d = dang();
    if (d) { ctx.indice(`${ten(d[0])} đang có chương trình chung, nên chương trình này chỉ mình bạn thấy.`, 5000); return; }
    toi = { id: gio(), c };
  }
  function dong() { toi = chu = null; }
  function buoc() {
    const M = MU(); if (!M?.R) return;
    if (toi) { Object.assign(toi, o.docTrangThai(toi)); let n = 0; for (const a of M.autres.values()) if (a.d?.sk?.xem === M.uid) n++; o.soNguoi(n); }
    else if (chu) {
      const s = cua(chu);
      if (!s) { matTu ||= performance.now(); if (performance.now() - matTu > 5000 || M.autres.has(chu)) { const t = ten(chu); o.tat(); ctx.indice(`Chương trình ${t === 'Một bạn' ? '' : 'của ' + t + ' '}đã kết thúc.`, 4000); } }
      else { matTu = 0; if (s.id !== idXem) { boQua.add(s.id); o.batDau(s.c, { khach: chu }); } else o.apDung(s); }
    }
    const d = o.ct() ? null : dang(); $('skDang').style.display = d ? 'flex' : 'none'; if (d) $('skDang').firstElementChild.textContent = loi(d);
    const hien = d && !boQua.has(d[1].id) && o.ranh();
    if (hien && dangMoi?.[1].id !== d[1].id) hienTu = performance.now(); dangMoi = hien ? d : null;
    if (hien && performance.now() - hienTu > 40000) boQua.add(d[1].id);
    if (hien) $('skMoi').firstElementChild.textContent = loi(d); $('skMoi').classList.toggle('on', !!hien);
  }
  setInterval(() => { try { buoc(); } catch (e) { console.warn('sân khấu chung :', e); } }, 200);
  window.__sk = { tin: () => (toi ? { ...toi } : chu ? { xem: chu } : null), get toi() { return toi; }, get chu() { return chu; } };
  return { mo, dong, gio, ten, get toi() { return toi; }, get chu() { return chu; }, trangThai: () => (chu ? cua(chu) : null) };
}

// giữ video của người xem khớp với người mở. may() → { st, vt(), chay(), nghi(), tua(s), nhanh(v) } | null
export function taoTheo(gio) {
  let L = [], hoan = 0, ttCu = null, chinh = 0;
  const do_ = m => { const n = performance.now(); L = L.filter(x => n - x[0] < 1600); L.push([n, m.vt() - gio() / 1000]); return L.length > 5 ? Math.max(...L.map(x => x[1])) : null; };   // giờ báo của trình phát nhảy từng nấc : lấy giá trị lớn nhất
  return {
    // người mở : đo giờ, chỉ gửi lại khi đổi trạng thái hoặc lệch
    phat(m, cu) { if (!m) return {}; if (m.st === 3) { L = []; return {}; } if (m.st !== 1) { L = []; const vt = Math.round(m.vt() * 100) / 100; return cu.tt === 2 && Math.abs(cu.vt - vt) < .3 ? {} : { tt: 2, vt, t: gio() }; }
      const d = do_(m); if (d === null) return cu.tt === 1 || cu.tt == null ? {} : { tt: 1, vt: m.vt(), t: gio() }; const t = gio(), vt = d + t / 1000; return cu.tt === 1 && Math.abs(cu.vt + (t - cu.t) / 1000 - vt) < .35 ? {} : { tt: 1, vt: Math.round(vt * 1000) / 1000, t }; },
    // người xem
    theo(m, s, duocPhat = true) { if (!m || !s.t) return null; const n = performance.now(), dich = () => s.vt + (s.tt === 1 ? (gio() - s.t) / 1000 : 0);
      if (s.tt !== ttCu) { ttCu = s.tt; if (s.tt === 1) { if (duocPhat) m.chay(); } else if (m.st >= 0 && m.st < 5) { m.nghi(); if (Math.abs(m.vt() - s.vt) > .5) m.tua(s.vt); } L = []; hoan = n + 1200; return null; }
      if (s.tt !== 1 || m.st !== 1) { L = []; if (chinh) { chinh = 0; m.nhanh(1); } return null; }
      if (chinh) { if (n > chinh) { chinh = 0; m.nhanh(1); L = []; hoan = n + 300; } return null; }
      if (n < hoan) { L = []; return null; } const d = do_(m); if (d === null) return null; const lech = d + gio() / 1000 - dich();
      if (Math.abs(lech) > 2.5) { m.tua(dich() + .5); L = []; hoan = n + 2500; } else if (Math.abs(lech) > .25) { m.nhanh(lech > 0 ? .75 : 1.25); chinh = n + Math.abs(lech) * 4000; } return lech; },
    lai() { L = []; ttCu = null; hoan = 0; chinh = 0; },
  };
}
