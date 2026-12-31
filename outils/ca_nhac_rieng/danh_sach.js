// Danh sách nhạc có sẵn, anh LE tự sửa trên GitHub (danh_sach.txt) : mỗi dòng « link  tempo  tên bài ». Dòng nào viết sai thì bỏ qua, các dòng khác vẫn chạy.
export function docDong(d) {
  const m = /(https?:\/\/\S+|\byt:[\w-]{11}(?!\S))/.exec(d); if (!m || /^\s*(#|\/\/)/.test(d)) return null;
  let l = m[1].replace(/[,;|]+$/, ''), ten = (d.slice(0, m.index) + ' ' + d.slice(m.index + m[1].length)).replace(/[\s|,;]+/g, ' ').trim(), nhip = 0, dai = 0;
  // ngay đầu phần còn lại : tempo (« 60 », « 60 BPM », « tempo 60BPM ») và độ dài (« 4:05 »), thứ tự nào cũng được
  for (let i = 0; i < 2; i++) {
    const g = /^(\d{1,2}):(\d\d)(?=\s|$)\s*/.exec(ten), t = /^(?:(?:tempo|nhịp)\s*:?\s*(\d{2,3})(?:\s*bpm)?|(\d{2,3})(?:\s*bpm)?)(?=\s|$)\s*/i.exec(ten);
    if (g && !dai) { dai = g[1] * 60 + +g[2]; ten = ten.slice(g[0].length); } else if (t && !nhip && +(t[1] || t[2]) >= 60 && +(t[1] || t[2]) <= 170) { nhip = +(t[1] || t[2]); ten = ten.slice(t[0].length); }
  }
  ten = ten.replace(/^[-–:]\s+/, '').slice(0, 80);
  // link có cả bài và playlist thì lấy bài ; cả playlist : dùng link youtube.com/playlist?list=…
  try { const u = new URL(l), h = u.hostname.replace(/^(www|m|music)\./, ''), v = h === 'youtu.be' ? u.pathname.slice(1, 12) : h === 'youtube.com' ? u.searchParams.get('v') || /^\/(?:shorts|embed|live)\/([\w-]{11})/.exec(u.pathname)?.[1] : null; if (/^[\w-]{11}$/.test(v || '')) l = 'yt:' + v; else if (h === 'suno.com') l = 'https://suno.com' + u.pathname; } catch { if (!l.startsWith('yt:')) return null; }
  return { l, ten, ...(nhip && { nhip }), ...(dai && { dai }) };
}
let ds = null, coTen = null;
const tai = () => ds ||= fetch('../happy-new-year/danh_sach.txt', { cache: 'no-cache' }).then(r => (r.ok ? r.text() : '')).then(t => t.split(/\r?\n/).map(docDong).filter(Boolean)).then(a => {
  const S = window.__suno; for (const x of a) { const id = S && /suno\.com\/song\/([0-9a-f-]{36})/i.exec(x.l)?.[1].toLowerCase(); if (id) S[id] = { ten: x.ten.replace(/ \(Suno\)$/, '') || S[id]?.ten || 'Bài hát Suno', dai: S[id]?.dai || x.dai || 0 }; } return a; });
const hoiTen = async x => { if (x.ten) return x; let ten = 'Bài hát'; if (/^yt:|youtube\.com/.test(x.l)) try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(x.l.replace(/^yt:/, 'https://youtu.be/')), { signal: AbortSignal.timeout(4000) }); if (r.ok) ten = (await r.json()).title || ten; } catch {} else if (/suno/.test(x.l)) ten = 'Bài hát Suno'; return { ...x, ten }; };
window.__dsNhac = tai; window.__dsNhacTen = () => coTen ||= tai().then(a => Promise.all(a.map(hoiTen)));
