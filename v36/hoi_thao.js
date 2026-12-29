// v34 (anh LE) : chương trình hội thao. Bước đầu : các bạn đứng kín hành lang nhìn xuống sân (khan_dai.js).
// Mở : ☰ → 🎮 Game → Hội thao, hoặc link ?hoithao=1. Chỉ trên máy người mở, chưa gửi cho người khác.
import { taoKhanDai } from './khan_dai.js';

export function initHoiThao(ctx) {
  const $ = id => document.getElementById(id), REG = { mo: false, dong: ctx.MOBILE ? 'vua' : 'dong' };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('lycee-hoithao') || '{}')); } catch {}
  const luu = () => { try { localStorage.setItem('lycee-hoithao', JSON.stringify(REG)); } catch {} };
  let kd = null, tai = null, mucNay = null, ca = false, xSau = null;   // ca : đang có đêm ca nhạc (san_khau.js), hành lang cũng đông người cầm đèn
  const ve = () => { $('htMo').textContent = REG.mo ? 'Cho các bạn về lớp' : 'Mời các bạn ra hành lang'; $('htDong').value = REG.dong; $('htSo').textContent = REG.mo && kd ? `${kd.so} bạn đang đứng xem.` : ''; };
  let hong = 0;   // mạng chập chờn : thử tải lại các bạn vài lần
  async function ap() {
    if ((REG.mo || ca) && !kd) {
      try { kd = await (tai ||= taoKhanDai({ ...ctx, patch: ctx.patchPost, nhe: ctx.MOBILE })); }
      catch (e) { console.warn('khán đài :', e); tai = null; if (ca) { if (++hong < 4) setTimeout(() => ca && ap(), 5000 * hong); return; } REG.mo = false; ctx.indice('Chưa tải được khán giả, bạn thử lại nhé.', 3500); ve(); return; }
    }
    if (kd) { const muc = ca ? ca + '+' + xSau : REG.dong; if ((REG.mo || ca) && mucNay !== muc) { mucNay = muc; kd.xep(ca || REG.dong, !!ca, xSau); } kd.nhom.visible = REG.mo || !!ca; }
    ve();
  }
  let tamMo = false;   // v35 : đang chơi kéo co, cầu lông thì các bạn tự ra hành lang xem, chơi xong lại về
  async function tam(co) { if (co && !REG.mo) { tamMo = true; REG.mo = true; await ap(); } else if (!co && tamMo) { tamMo = false; REG.mo = false; await ap(); } }
  async function dat(mo) { tamMo = false; REG.mo = mo; luu(); await ap(); }
  document.body.insertAdjacentHTML('beforeend', `<div class="mod" id="htBox"><div class="card"><h2>🏅 Hội thao</h2><p class="note">Các bạn đứng dọc hành lang ba tầng, nhìn xuống sân, vỗ tay và vẫy tay.</p>
  <label style="display:flex;gap:10px;align-items:center;margin:12px 0">Số bạn đứng xem <select id="htDong" style="font:16px 'Be Vietnam Pro',sans-serif;padding:8px;border-radius:8px;border:1px solid #667;background:#fff;color:#111"><option value="dong">kín hành lang</option><option value="vua">từng nhóm</option><option value="thua">lác đác</option></select></label>
  <p id="htSo" class="note" aria-live="polite"></p>
  <div class="row" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="htMo"></button><button type="button" id="htSan">Ra giữa sân nhìn lên</button><button type="button" class="ghost" id="htDongLai">Đóng</button></div></div></div>`);
  $('htMo').addEventListener('click', () => dat(!REG.mo));
  $('htDong').addEventListener('change', e => { REG.dong = e.target.value; luu(); ap(); });
  $('htDongLai').addEventListener('click', () => ctx.closeModal('htBox'));
  $('htSan').addEventListener('click', async () => { ctx.closeModal('htBox'); await dat(true); ctx.raSan(); });
  $('btnHoiThao')?.addEventListener('click', () => { ctx.closeModal('gameBox'); ve(); ctx.openModal('htBox'); });
  if (new URLSearchParams(location.search).get('hoithao') === '1') REG.mo = true;
  ve(); if (REG.mo) ap();
  return { dat, tam, moBang() { ve(); ctx.openModal('htBox'); }, REG, demCa(muc, x = null) { if (ca === muc && xSau === x) return; ca = muc; xSau = x; return ap(); }   /* x : mép sau hàng ghế, các bạn đứng từ đó trở ra */, get kd() { return kd; }, image(dt) { kd?.image(dt, ctx.camPos); }, chan() { kd?.chan(ctx.P, ctx.EXT); } };
}
