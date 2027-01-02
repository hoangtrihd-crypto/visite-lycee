// Bảng thử ánh sáng ở Ngã Sáu (?khu=pho&vung=ngasau) : chọn bản nướng, hoặc nắng tính trực tiếp theo giờ, bật tắt sương, tia nắng, lóa (anh LE 1/1/2027)
const NUONG = [[9, 0, '9 giờ, bây giờ', 'Blender máy anh, 10 cm, 64 tia, cả thành phố'], [7, 1, '7 giờ, mức 1', '10 cm, 24 tia'], [7, 2, '7 giờ, mức 2', '40 cm, 64 tia'], [7, 3, '7 giờ, mức 3', '10 cm, 64 tia'], [7, 4, '7 giờ, Blender', '10 cm, 64 tia, nướng bằng Blender'], [7, 5, '7 giờ, Blender máy anh', 'như trên, nướng trên máy anh LE (34 giây)'], [9, 3, '9 giờ, mức 3', '10 cm, 64 tia']];
export function bangThu() {
  if (document.getElementById('bang-thu')) return;
  const q = new URLSearchParams(location.search), th = { thu1: [7, 1], thu2: [7, 2], thu3: [7, 3], thu9: [9, 3] }[q.get('thu')], nang = q.get('nang'), g = th ? th[0] : +q.get('g') || 9, m = th ? th[1] : +q.get('m') || 0;
  const d = document.createElement('div'); d.id = 'bang-thu';
  const nho = innerWidth < 700; d.style.cssText = `position:fixed;top:${nho ? 56 : 8}px;right:8px;z-index:50;background:rgba(20,24,30,.86);color:#fff;font:${nho ? 11 : 14}px system-ui,sans-serif;padding:${nho ? '6px 8px' : '10px 12px'};border-radius:10px;max-width:${nho ? 220 : 320}px;line-height:1.35`;
  const mau = (b, on) => { b.style.background = on ? '#f0b429' : '#3a4350'; b.style.color = on ? '#000' : '#fff'; };
  const nut = (t, on, f) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = `margin:2px;padding:${nho ? '3px 6px' : '4px 9px'};border-radius:6px;border:0;cursor:pointer;font:inherit`; mau(b, on); b.onclick = f; return b; };
  const di = o => { for (const k of ['g', 'm', 'thu', 'nang', 'nuong']) q.delete(k); for (const [k, v] of Object.entries(o)) q.set(k, v); location.search = q.toString(); };
  const dong = t => { const p = document.createElement('div'); p.innerHTML = `<b>${t}</b><br>`; d.append(p); return p; };
  d.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Thử ánh sáng Ngã Sáu</div>';
  let gg = g, mm = m; const NB = [];
  const a = dong('Ánh sáng nướng sẵn (cùng giờ thì đổi ngay)'); for (const [h, k, t, s] of NUONG) { const b = nut(t, !nang && h === g && k === m, () => {
      if (nang || h !== gg || !globalThis.__du?.doiBan) return di({ g: h, m: k });   // khác giờ : mặt trời khác, phải tải lại
      globalThis.__du.doiBan(h === 9 && k === 0 ? '' : `g${h}m${k}/`); mm = k; NB.forEach(([x, k2]) => mau(x, k2 === k && h === gg)); const u = new URL(location.href); u.searchParams.set('g', h); u.searchParams.set('m', k); history.replaceState(null, '', u); });
    b.title = s; a.append(b); NB.push([b, k]); }
  if (!nang) for (const sub of g === 7 ? ['g7m1/', 'g7m2/', 'g7m3/', 'g7m4/', 'g7m5/'] : []) fetch('../v37/tp/nuong/' + sub + 'muc.json').then(r => r.json()).then(j => { for (const k in j.o) { fetch(`../v37/tp/nuong/${sub}o_${k}.json`); fetch(`../v37/tp/nuong/${sub}d_${k}.webp`); for (let n = 0; n < j.o[k][0]; n++) fetch(`../v37/tp/nuong/${sub}t_${k}_${n}.webp`); } }).catch(() => {});   // tải sẵn các mức để đổi cho nhanh
  const U = globalThis.__du?.UN?.uTone?.value;
  if (U && !nang) { const M0 = U.toArray(), tk = dong('Chỉnh màu (kéo là thấy ngay)');
    const TK = [['Nắng', 0, 0.3, 4], ['Ánh sáng dội', 1, 0.2, 2], ['Nâng chỗ râm', 2, 0, 2], ['Độ phơi', 3, 0.5, 4]], IN = [];
    for (const [t, i, lo, hi] of TK) { const w = document.createElement('label'); w.style.cssText = 'display:flex;align-items:center;gap:6px'; const sp = document.createElement('span'); sp.style.cssText = 'width:92px'; const v = document.createElement('span'); v.style.cssText = 'width:34px;text-align:right'; const x = document.createElement('input'); x.type = 'range'; x.min = lo; x.max = hi; x.step = .05; x.value = U.getComponent(i); x.style.flex = '1';
      const cap = () => { v.textContent = (+x.value).toFixed(2); }; x.oninput = () => { U.setComponent(i, +x.value); cap(); }; cap(); sp.textContent = t; w.append(sp, x, v); tk.append(w); IN.push([x, i, cap]); }
    tk.append(nut('Về mặc định', false, () => { IN.forEach(([x, i, cap]) => { x.value = M0[i]; U.setComponent(i, M0[i]); cap(); }); })); }
  const UC = globalThis.__du?.UN?.uCong;
  if (UC && !nang) { const r = dong('Đường cong màu (bật tắt ngay)'), NC = [];
    for (const [v, t, g] of [[1, 'ACES (như trường)', 'Cách game đang dùng, giống sân trường'], [3, 'AgX (như Blender)', 'Gập chỗ sáng mềm hơn : tường đón nắng không cháy trắng khi mặt đường vẫn rõ bóng']]) { const x = nut(t, UC.value === v, () => { UC.value = v; NC.forEach(([y, w]) => mau(y, w === v)); }); x.title = g; NC.push([x, v]); r.append(x); } }
  const b = dong('Nắng tính trực tiếp, không nướng'); for (const h of [6, 7, 8, 9, 10, 12, 15, 17]) b.append(nut(h + 'h', +nang === h, () => di({ nang: h })));
  const c = dong('Hiệu ứng (bật tắt ngay)'); for (const [k, t] of [['suong', 'Sương sớm'], ['tia', 'Tia nắng'], ['loa', 'Lóa']]) { const o = document.getElementById('hn-' + k); if (!o) continue; const x = nut(t, o.checked, () => { o.checked = !o.checked; o.dispatchEvent(new Event('change')); mau(x, o.checked); }); c.append(x); }
  const e = document.createElement('div'); e.style.cssText = 'font-size:12px;opacity:.8;margin-top:4px'; e.textContent = 'Mức 1 : 10 cm, 24 tia. Mức 2 : 40 cm, 64 tia. Mức 3 : 10 cm, 64 tia. Đổi giờ thì trang tải lại (mặt trời khác). Tia nắng, lóa chỉ hiện khi nhìn về phía mặt trời.'; d.append(e);
  const mo = document.createElement('button'); mo.textContent = '☀ Bảng thử'; mo.style.cssText = `position:fixed;top:${nho ? 56 : 8}px;right:8px;z-index:50;padding:6px 10px;border-radius:8px;border:0;background:#f0b429;color:#000;font:600 13px system-ui,sans-serif;display:none;cursor:pointer`;
  mo.onclick = () => { d.style.display = ''; mo.style.display = 'none'; };
  d.append(nut('Ẩn bảng', false, () => { d.style.display = 'none'; mo.style.display = ''; }));
  document.body.append(d, mo);
}
