// v23 : điều khiển bằng giọng nói (Web Speech API của Chrome, tiếng Việt)
// Người chơi nói một câu ngắn (« đi », « dừng », « quay trái »…) → game làm như bấm phím.
// Danh sách câu nói cho mỗi lệnh sửa được trong bảng 🎤 Giọng nói, lưu trong localStorage « lycee-giong ».
const $ = id => document.getElementById(id);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const KHOA = 'lycee-giong';

const cho = () => new Promise(r => { const t = () => window.__game?.vrPanel ? r(window.__game) : setTimeout(t, 200); t(); });
const G = await cho();
const { vr, keys, touch, P } = G;

// ---------- danh sách lệnh (câu nói mặc định) ----------
const LENH = [
  { id: 'di', ten: 'Đi tới', cau: 'đi, tiến, đi thẳng, đi tiếp, đi nào, bước' },
  { id: 'dung', ten: 'Dừng', cau: 'dừng, dừng lại, đứng lại, đứng yên, đứng, thôi, stop' },
  { id: 'lui', ten: 'Lùi', cau: 'lùi, đi lùi, lùi lại' },
  { id: 'trai', ten: 'Quay trái', cau: 'quay trái, rẽ trái, sang trái, bên trái, trái' },
  { id: 'phai', ten: 'Quay phải', cau: 'quay phải, rẽ phải, sang phải, bên phải, phải' },
  { id: 'quayLai', ten: 'Quay lại (sau lưng)', cau: 'quay lại, quay đầu, quay ngược, đằng sau' },
  { id: 'chay', ten: 'Chạy', cau: 'chạy, chạy đi, chạy nhanh' },
  { id: 'diBo', ten: 'Thôi chạy', cau: 'đi bộ, đi chậm, thôi chạy, đi thường' },
  { id: 'nhay', ten: 'Nhảy', cau: 'nhảy, nhảy lên, bật lên' },
  { id: 'nhanh', ten: 'Nhanh hơn', cau: 'nhanh lên, nhanh hơn, tăng tốc' },
  { id: 'cham', ten: 'Chậm hơn', cau: 'chậm lại, chậm hơn, giảm tốc' },
  { id: 'daCau', ten: 'Đá cầu', cau: 'đá cầu, chơi đá cầu' },
  { id: 'chuyen', ten: 'Chuyền cầu', cau: 'chuyền, chuyền cầu, đá đi, đá' },
  { id: 'coTuong', ten: 'Cờ tướng', cau: 'cờ tướng, đánh cờ, chơi cờ' },
  { id: 'bai', ten: 'Đánh bài', cau: 'đánh bài, chơi bài' },
  { id: 'veCong', ten: 'Về chỗ đầu', cau: 'về cổng, về chỗ đầu, về đầu, quay về' },
  { id: 'menu', ten: 'Cài đặt trong kính', cau: 'cài đặt, menu, mở menu, đóng menu' },
  { id: 'len', ten: 'Menu: lên', cau: 'lên, mục trên' },
  { id: 'xuong', ten: 'Menu: xuống', cau: 'xuống, mục dưới' },
  { id: 'tang', ten: 'Menu: tăng', cau: 'tăng, thêm, cộng' },
  { id: 'giam', ten: 'Menu: giảm', cau: 'giảm, bớt, trừ' },
  { id: 'thoatKinh', ten: 'Thoát kính', cau: 'thoát kính, tắt kính, bỏ kính' },
  { id: 'tatNghe', ten: 'Tắt nghe', cau: 'tắt nghe, tắt micro, đừng nghe' },
];
const MAC_DINH = Object.fromEntries(LENH.map(l => [l.id, l.cau]));

const CD = { cau: { ...MAC_DINH }, auto: true, chu: true, tieng: true };
try { const o = JSON.parse(localStorage.getItem(KHOA) || '{}'); Object.assign(CD, o, { cau: { ...MAC_DINH, ...(o.cau || {}) } }); } catch {}
const luu = () => { try { localStorage.setItem(KHOA, JSON.stringify(CD)); } catch {} };

// chuẩn hóa : chữ thường, bỏ dấu câu ; khongDau = bỏ dấu tiếng Việt (để so khi máy nghe thiếu dấu)
const chuan = s => String(s).normalize('NFC').toLowerCase().replace(/[.,!?;:«»"'“”…\-]/g, ' ').replace(/\s+/g, ' ').trim();
const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
let BANG = [];   // [{ id, cau (chuẩn), kd (không dấu) }], câu dài trước
function lamBang() {
  BANG = [];
  for (const l of LENH) for (const c of String(CD.cau[l.id] || '').split(',')) { const x = chuan(c); if (x) BANG.push({ id: l.id, cau: x, kd: khongDau(x) }); }
  BANG.sort((a, b) => b.cau.length - a.cau.length);
}
lamBang();
// một câu là « đầu » của câu lệnh khác (« đi » / « đi lùi ») : chưa nghe xong thì chưa làm
const laDau = b => BANG.some(x => x.id !== b.id && x.cau.startsWith(b.cau + ' '));
const coTu = (cau, x) => (' ' + cau + ' ').includes(' ' + x + ' ');
// tìm lệnh : trùng hẳn trước, rồi câu dài nhất nằm trong câu nghe được, rồi so không dấu
function timLenh(nghe, chiTrung) {
  const c = chuan(nghe); if (!c) return null;
  const kd = khongDau(c);
  for (const b of BANG) if (b.cau === c) return b;
  if (chiTrung) return null;
  if (c.split(' ').length > 4) return null;   // câu dài = đang nói chuyện với người khác, không phải lệnh
  for (const b of BANG) if (coTu(c, b.cau)) return b;
  for (const b of BANG) if (b.kd === kd || coTu(kd, b.kd)) return b;
  return null;
}

// ---------- làm lệnh ----------
const phim = (code, key = '') => { dispatchEvent(new KeyboardEvent('keydown', { code, key, bubbles: true })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { code, key, bubbles: true })), 120); };
const dangChoi = () => G.playing || vr.on;
const ban = () => G.DC?.actif || G.CT?.actif || G.BAI?.actif;
const quay = d => { if (vr.on) vr.yaw += d; else P.yaw += d; };   // d > 0 = sang trái
function lam(id) {
  const tl = ban();
  if (!dangChoi() && !['daCau', 'coTuong', 'bai', 'tatNghe'].includes(id)) return 'chưa vào trường';
  switch (id) {
    case 'di': if (tl) return 'đang chơi game'; keys.delete('KeyS'); vr.walk = true; break;
    case 'dung': vr.walk = false; keys.delete('KeyS'); keys.delete('ShiftLeft'); break;
    case 'lui': if (tl) return 'đang chơi game'; vr.walk = false; keys.add('KeyS'); break;
    case 'trai': if (tl) return 'đang chơi game'; quay(30); break;
    case 'phai': if (tl) return 'đang chơi game'; quay(-30); break;
    case 'quayLai': if (tl) return 'đang chơi game'; quay(180); break;
    case 'chay': if (tl) return 'đang chơi game'; keys.add('ShiftLeft'); if (!keys.has('KeyS')) vr.walk = true; break;
    case 'diBo': keys.delete('ShiftLeft'); break;
    case 'nhay': if (tl) return 'đang chơi game'; touch.jump = true; break;
    case 'nhanh': G.setSpeed(nhanhCham(1)); break;
    case 'cham': G.setSpeed(nhanhCham(-1)); break;
    case 'daCau': if (tl) return 'đang chơi game'; vr.walk = false; phim('KeyK', 'k'); break;
    case 'chuyen': if (!G.DC?.actif) return 'không đá cầu'; G.DC.passe(); break;
    case 'coTuong': if (G.DC?.actif || G.BAI?.actif) return 'đang chơi game'; vr.walk = false; phim('KeyC', 'c'); break;
    case 'bai': if (G.DC?.actif || G.CT?.actif) return 'đang chơi game'; vr.walk = false; phim('KeyX', 'x'); break;
    case 'veCong': if (tl) return 'đang chơi game'; vr.walk = false; G.veTruong(); break;
    case 'menu': if (!vr.on) return 'chỉ dùng khi đeo kính'; phim('KeyM', 'm'); break;
    case 'len': case 'xuong': case 'tang': case 'giam':
      if (!vr.menu) return 'menu chưa mở'; phim({ len: 'ArrowUp', xuong: 'ArrowDown', tang: 'ArrowRight', giam: 'ArrowLeft' }[id]); break;
    case 'thoatKinh': if (vr.cb) G.stopCardboard(); else if (vr.on) G.renderer.xr.getSession()?.end(); else return 'không đeo kính'; break;
    case 'tatNghe': setTimeout(tat, 50); break;
  }
  return '';
}
function nhanhCham(d) { const v = +($('speed')?.value || 1); return v + d * (v >= 1 ? 0.5 : 0.25); }

// ---------- nhận dạng ----------
let rec = null, bat = false, chay = false, loiQuyen = false, lanCuoi = { id: '', t: 0 }, daLam = new Map();
function tic() {
  if (!CD.tieng) return;
  try {
    const a = tic.a || (tic.a = new (window.AudioContext || window.webkitAudioContext)()); a.resume?.();
    const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.12, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.12);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.13);
  } catch {}
}
let chipT = 0, panelT = 0, panelCua = false;
function bao(chu, ok) {
  $('gn-nghe').textContent = chu;
  const chip = $('gnChip'); chip.textContent = chu; chip.style.borderColor = ok ? '#7fd6a0' : '#c98a4a'; chip.style.display = 'block';
  clearTimeout(chipT); chipT = setTimeout(() => { chip.style.display = 'none'; }, 1800);
  if (vr.on && CD.chu && (!G.vrPanel.mesh.visible || panelCua) && !vr.menu) {
    G.vrPanel.show(chu, '🎤 Giọng nói', '', ok ? '#7fd6a0' : '#c98a4a'); panelCua = true;
    clearTimeout(panelT); panelT = setTimeout(() => { if (panelCua && !vr.menu) G.vrPanel.hide(); panelCua = false; }, 1500);
  }
}
function xuLy(nghe, idx, cuoi) {
  let b = timLenh(nghe, !cuoi);   // lúc chưa nghe xong : chỉ làm khi trùng hẳn một câu (nhanh hơn)
  if (b && !cuoi && laDau(b)) b = null;
  if (daLam.get(idx) === true || (b && daLam.get(idx) === b.id)) return true;   // câu này đã làm rồi
  if (!b && daLam.has(idx)) return true;
  if (!b) { if (cuoi) bao('« ' + chuan(nghe) + ' » — không phải lệnh', false); else $('gn-nghe').textContent = '… ' + nghe; return false; }
  const now = performance.now();
  daLam.set(idx, cuoi ? true : b.id);
  if (b.id === lanCuoi.id && now - lanCuoi.t < 700) return true;   // một câu bị nghe hai lần
  lanCuoi = { id: b.id, t: now };
  const loi = lam(b.id), ten = LENH.find(l => l.id === b.id).ten;
  if (loi) bao('« ' + b.cau + ' » → ' + ten + ' (' + loi + ')', false);
  else { tic(); bao('« ' + b.cau + ' » → ' + ten, true); }
  return true;
}
function taoRec() {
  const r = new SR();
  r.lang = 'vi-VN'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 3;
  r.onstart = () => { chay = true; etat('🎤 Đang nghe… Nói lệnh ngắn, ví dụ « đi », « dừng », « quay trái ».'); };
  r.onresult = e => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i], key = i + ':' + phien;
      for (let a = 0; a < res.length; a++) if (xuLy(res[a].transcript, key, res.isFinal)) break;
    }
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { loiQuyen = true; bat = false; etat('Trình duyệt không cho dùng micro. Bấm vào biểu tượng ổ khóa cạnh địa chỉ trang → Quyền → Micro → Cho phép, rồi bật lại.'); }
    else if (e.error === 'network') etat('Không có mạng: Chrome cần mạng để nhận dạng giọng nói.');
    else if (e.error === 'audio-capture') etat('Không tìm thấy micro.');
  };
  r.onend = () => { chay = false; phien++; daLam.clear(); if (bat) setTimeout(() => { if (bat && !chay) batDau(); }, 250); else nut(); };
  return r;
}
let phien = 0;
function batDau() {
  if (!SR) { etat('Trình duyệt này không có nhận dạng giọng nói. Dùng Chrome trên Android (hoặc Chrome / Edge trên máy tính).'); return; }
  rec = rec || taoRec();
  try { rec.start(); } catch {}
}
function batNghe() { bat = true; loiQuyen = false; batDau(); nut(); }
function tat() { bat = false; try { rec?.stop(); } catch {} vr.walk = false; etat('Đã tắt nghe.'); nut(); }
function etat(t) { $('gn-etat').textContent = t; }
function nut() {
  $('gn-on').textContent = bat ? '⏹ Tắt nghe' : '▶ Bật nghe';
  $('btnGiong').classList.toggle('nghe', bat);
}

// ---------- bảng ----------
function veDanhSach() {
  const ds = $('gn-ds'); ds.textContent = '';
  for (const l of LENH) {
    const lb = document.createElement('label'); lb.className = 'gn-l';
    const sp = document.createElement('span'); sp.textContent = l.ten;
    const ip = document.createElement('input'); ip.type = 'text'; ip.value = CD.cau[l.id]; ip.spellcheck = false;
    ip.addEventListener('change', () => { CD.cau[l.id] = ip.value; lamBang(); luu(); });
    lb.append(sp, ip); ds.append(lb);
  }
}
veDanhSach();
$('gn-auto').checked = CD.auto; $('gn-chu').checked = CD.chu; $('gn-tieng').checked = CD.tieng;
for (const k of ['auto', 'chu', 'tieng']) $('gn-' + k).addEventListener('change', e => { CD[k] = e.target.checked; luu(); });
$('gn-on').addEventListener('click', () => { tic.a?.resume?.(); bat ? tat() : batNghe(); });
$('gn-reset').addEventListener('click', () => { CD.cau = { ...MAC_DINH }; lamBang(); veDanhSach(); luu(); });
const box = $('gnp');
const toggle = () => {
  const open = box.style.display !== 'block'; box.style.display = open ? 'block' : 'none';
  if (open) { $('fxp').style.display = 'none'; $('dcp').style.display = 'none'; if (document.pointerLockElement) document.exitPointerLock(); }
};
$('btnGiong').addEventListener('click', toggle); $('gn-close').addEventListener('click', toggle);
for (const b of ['btnFx', 'btnDc', 'btnCd']) $(b)?.addEventListener('click', () => { box.style.display = 'none'; });
if (!SR) etat('Trình duyệt này không có nhận dạng giọng nói. Dùng Chrome trên Android (hoặc Chrome / Edge trên máy tính).');

// tự bật khi đeo kính (cardboard ou WebXR), nếu người chơi đã cho phép micro trước đó
let vrTruoc = false;
setInterval(() => {
  if (vr.on && !vrTruoc && CD.auto && !bat && !loiQuyen && SR) batNghe();
  vrTruoc = vr.on;
}, 500);

// menu trong kính (phím M) : thêm một dòng bật / tắt nghe
G.VR_MENU.push({ lbl: () => `Giọng nói: ${bat ? 'đang nghe' : 'tắt'}`, step: () => (bat ? tat() : batNghe()) });

window.__giong = { timLenh, lam, xuLy, get bat() { return bat; }, LENH, CD };   // pour les tests
