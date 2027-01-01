// Bảng thử ánh sáng ở Ngã Sáu (?khu=pho&vung=ngasau) : chọn bản nướng, hoặc nắng tính trực tiếp theo giờ, bật tắt sương, tia nắng, lóa (anh LE 1/1/2027)
const NUONG = [[7, 0, '7 giờ, bây giờ', 'tường 40 cm 20 tia, đất 80 cm 24 tia'], [7, 1, '7 giờ, mức 1', '10 cm, 24 tia'], [7, 2, '7 giờ, mức 2', '40 cm, 64 tia'], [7, 3, '7 giờ, mức 3', '10 cm, 64 tia'], [9, 3, '9 giờ, mức 3', '10 cm, 64 tia']];
export function bangThu() {
  if (document.getElementById('bang-thu')) return;
  const q = new URLSearchParams(location.search), th = { thu1: [7, 1], thu2: [7, 2], thu3: [7, 3], thu9: [9, 3] }[q.get('thu')], nang = q.get('nang'), g = th ? th[0] : +q.get('g') || 7, m = th ? th[1] : +q.get('m') || 0;
  const d = document.createElement('div'); d.id = 'bang-thu';
  const nho = innerWidth < 700; d.style.cssText = `position:fixed;top:${nho ? 56 : 8}px;right:8px;z-index:50;background:rgba(20,24,30,.86);color:#fff;font:${nho ? 11 : 14}px system-ui,sans-serif;padding:${nho ? '6px 8px' : '10px 12px'};border-radius:10px;max-width:${nho ? 220 : 320}px;line-height:1.35`;
  const mau = (b, on) => { b.style.background = on ? '#f0b429' : '#3a4350'; b.style.color = on ? '#000' : '#fff'; };
  const nut = (t, on, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = `margin:2px;padding:${nho ? '3px 6px' : '4px 9px'};border-radius:6px;border:0;cursor:pointer;font:inherit`; mau(b, on); b.onclick = f; return b; };
  const di = o => { for (const k of ['g', 'm', 'thu', 'nang', 'nuong']) q.delete(k); for (const [k, v] of Object.entries(o)) q.set(k, v); location.search = q.toString(); };
  const dong = t => { const p = document.createElement('div'); p.innerHTML = `<b>${t}</b><br>`; d.append(p); return p; };
  d.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Thử ánh sáng Ngã Sáu</div>';
  const a = dong('Ánh sáng nướng sẵn'); for (const [h, k, t, s] of NUONG) { const b = nut(t, !nang && h === g && k === m, () => di({ g: h, m: k })); b.title = s; a.append(b); }
  const b = dong('Nắng tính trực tiếp, không nướng'); for (const h of [6, 7, 8, 9, 10, 12, 15, 17]) b.append(nut(h + 'h', +nang === h, () => di({ nang: h })));
  const c = dong('Hiệu ứng (bật tắt ngay)'); for (const [k, t] of [['suong', 'Sương sớm'], ['tia', 'Tia nắng'], ['loa', 'Lóa']]) { const o = document.getElementById('hn-' + k); if (!o) continue; const x = nut(t, o.checked, () => { o.checked = !o.checked; o.dispatchEvent(new Event('change')); mau(x, o.checked); }); c.append(x); }
  const e = document.createElement('div'); e.style.cssText = 'font-size:12px;opacity:.8;margin-top:4px'; e.textContent = 'Mức 1 : 10 cm, 24 tia. Mức 2 : 40 cm, 64 tia. Mức 3 : 10 cm, 64 tia. Đổi ánh sáng thì trang tải lại. Tia nắng, lóa chỉ hiện khi nhìn về phía mặt trời.'; d.append(e);
  const mo = document.createElement('button'); mo.textContent = '☀ Bảng thử'; mo.style.cssText = `position:fixed;top:${nho ? 56 : 8}px;right:8px;z-index:50;padding:6px 10px;border-radius:8px;border:0;background:#f0b429;color:#000;font:600 13px system-ui,sans-serif;display:none;cursor:pointer`;
  mo.onclick = () => { d.style.display = ''; mo.style.display = 'none'; };
  d.append(nut('Ẩn bảng', false, () => { d.style.display = 'none'; mo.style.display = ''; }));
  document.body.append(d, mo);
}
