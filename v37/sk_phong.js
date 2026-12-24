// v30 : tấm phông sân khấu. Một canvas vẽ phông vải (chữ cắt dán như ảnh cũ) hoặc màn hình (câu hỏi, ô chữ, điểm, video).
const W = 1280, H = 720, F = '"Be Vietnam Pro", system-ui, sans-serif';
export const PHONG_MAC = {
  gameshow: { kieu: 'show', tren: 'TRƯỜNG THPT CHUYÊN NGUYỄN TRÃI', to: 'ĐÊM HỘI TRI THỨC', duoi: 'Học mà vui, vui mà học' },
  canhac: { kieu: 'nhac', tren: '', to: 'Đêm nhạc học trò', duoi: 'Tuổi trẻ học đường' },
  le: { kieu: 'le', tren: 'TRƯỜNG THPT CHUYÊN NGUYỄN TRÃI HẢI DƯƠNG', to: 'LỄ TỔNG KẾT', duoi: 'NĂM HỌC 2002 - 2003' },
  chup: { kieu: 'le', tren: 'TRƯỜNG THPT CHUYÊN NGUYỄN TRÃI HẢI DƯƠNG', to: 'ẢNH KỈ NIỆM', duoi: 'Mãi mãi tuổi học trò' },
};
export function taoPhong(THREE) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const xong = () => { tex.needsUpdate = true; };
  function vua(t, co, rong, dam = 800, ho = F) { do { g.font = `${dam} ${co}px ${ho}`; co -= 3; } while (g.measureText(t).width > rong && co > 14); return co + 3; }
  function dong(t, rong, toiDa) { const l = []; let c = ''; for (const w of String(t).split(/\s+/)) { const e = c ? c + ' ' + w : w; if (g.measureText(e).width > rong && c) { l.push(c); c = w; } else c = e; } if (c) l.push(c); return l.slice(0, toiDa); }
  // vải xanh thẫm có nếp rủ
  function vai(m1 = [22, 26, 104]) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.shadowBlur = 0; g.shadowColor = 'transparent';
    for (let x = 0; x < W; x += 4) { const s = 0.86 + 0.1 * Math.sin(x * 0.052) + 0.06 * Math.sin(x * 0.131 + 1) + 0.04 * Math.sin(x * 0.31); g.fillStyle = `rgb(${m1.map(v => v * s | 0)})`; g.fillRect(x, 0, 4, H); }
    const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,10,.3)'); v.addColorStop(0.3, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,10,.28)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  const catDan = (t, x, y, m, nghieng = 0) => { g.save(); g.translate(x, y); g.rotate(nghieng); g.shadowColor = 'rgba(0,0,20,.7)'; g.shadowBlur = 5; g.shadowOffsetX = 5; g.shadowOffsetY = 6; g.fillStyle = m; g.fillText(t, 0, 0); g.restore(); };
  const may = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.shadowColor = 'rgba(0,0,20,.6)'; g.shadowBlur = 4; g.shadowOffsetY = 5; g.fillStyle = '#eef3fb'; g.beginPath(); for (const [a, b, r] of [[-34, 6, 20], [-10, -8, 26], [20, -2, 24], [42, 8, 17]]) { g.moveTo(a + r, b); g.arc(a, b, r, 0, 7); } g.fill(); g.restore(); };
  const sao = (x, y, r, m) => { g.fillStyle = m; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  function ruyBang() {   // ba dải lụa đỏ, trắng, xanh như ảnh cũ
    ['#c22a2a', '#eef0ea', '#3f9c7c'].forEach((m, i) => { g.fillStyle = m; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(W - 30 + i * 9, 0); g.bezierCurveTo(W - 90 + i * 14, 300, W - 250 + i * 40, 560, W - 640 + i * 150, H); g.lineTo(W - 590 + i * 150, H); g.bezierCurveTo(W - 210 + i * 40, 580, W - 70 + i * 14, 320, W - 20 + i * 9, 0); g.fill(); }); g.globalAlpha = 1;
  }
  function phong(P) {
    const { kieu, tren, to, duoi } = P; vai(kieu === 'nhac' ? [26, 52, 120] : [22, 26, 104]); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (kieu === 'le') {
      if (P.lua !== false) ruyBang();
      g.save(); g.translate(W * 0.5, 215); g.rotate(-0.012); g.shadowColor = 'rgba(0,0,20,.6)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = '#1f7fc4'; g.fillRect(-430, -135, 860, 270); g.shadowColor = 'transparent'; g.strokeStyle = '#58c4ea'; g.lineWidth = 7; g.strokeRect(-426, -131, 852, 262);
      g.fillStyle = '#fff'; vua(tren, 33, 800, 700, 'Georgia, "Times New Roman", serif'); g.fillText(tren, 0, -88); g.fillStyle = '#ffc83a'; g.strokeStyle = '#8a4a00'; g.lineWidth = 3; vua(to, 104, 800, 800, 'Georgia, "Times New Roman", serif'); g.strokeText(to, 0, 5); g.fillText(to, 0, 5); g.fillStyle = '#fff'; vua(duoi, 36, 780, 700, 'Georgia, "Times New Roman", serif'); g.fillText(duoi, 0, 95); g.restore();
    } else if (kieu === 'nhac') {
      g.strokeStyle = '#f4f6ff'; g.fillStyle = '#f4f6ff'; g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { g.lineWidth = 3; g.globalAlpha = 0.55; g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, 470 + i * 24 + Math.sin(x * 0.006 + 0.6) * 60); g.stroke(); } g.globalAlpha = 1;
      [[170, 1], [330, 3], [480, 0], [660, 2], [820, 4], [1000, 1], [1130, 3]].forEach(([x, i], k) => { const y = 470 + i * 24 + Math.sin(x * 0.006 + 0.6) * 60; g.lineWidth = 6; g.save(); g.translate(x, y); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 17, 12, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(x + 15, y - 4); g.lineTo(x + 15, y - 78); if (k % 2) g.quadraticCurveTo(x + 40, y - 62, x + 42, y - 32); g.stroke(); });
      vua(to, 122, W - 160, 700, '"Dancing Script", "Segoe Script", cursive'); catDan(to, W / 2, 215, '#fdfdff', -0.04); vua(duoi, 46, W - 300); catDan(duoi, W / 2, 345, '#ffd23c');
    } else {
      may(170, 120, 1.25); may(1110, 95, 1); may(1010, 560, 0.9); may(240, 590, 1.1);
      for (let i = 0; i < 46; i++) { const x = (i * 397 + 60) % W, y = (i * 211 + 40) % H; if (Math.abs(y - 330) > 120 || i % 5 === 0) sao(x, y, 5 + (i * 7) % 9, ['#ffd23c', '#ffffff', '#ff9bb8', '#8fe0ff'][i % 4]); }
      g.lineWidth = 15; ['#e2443c', '#f59a2e', '#ffe14d', '#4fb760', '#3c9be0', '#8d5bc4'].forEach((m, i) => { g.strokeStyle = m; g.beginPath(); g.arc(W / 2, 560, 330 - i * 15, Math.PI * 1.13, Math.PI * 1.87); g.stroke(); });
      vua(tren, 42, W - 260); catDan(tren, W / 2, 95, '#ffe9a8'); vua(to, 128, W - 120); catDan(to, W / 2, 360, '#ffd23c', -0.015); vua(duoi, 46, W - 300); catDan(duoi, W / 2, 490, '#ffffff');
    }
    xong();
  }
  // ---------- màn hình ----------
  function nenMan(m = ['#0c1450', '#04061c']) { g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = 'transparent'; g.globalAlpha = 1; const r = g.createRadialGradient(W / 2, H * 0.4, 40, W / 2, H * 0.4, 800); r.addColorStop(0, m[0]); r.addColorStop(1, m[1]); g.fillStyle = r; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(120,160,255,.09)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(W / 2, H * 0.4, 60 + i * 62, 0, 7); g.stroke(); } g.textAlign = 'center'; g.textBaseline = 'middle'; }
  function hoi({ vong, mon, cau, tl, dung = -1, chon = [] }) {
    nenMan(); g.fillStyle = '#ffd23c'; g.font = `700 34px ${F}`; g.fillText([vong, mon].filter(Boolean).join('  ·  '), W / 2, 52);
    g.fillStyle = '#fff'; g.font = `800 52px ${F}`; const l = dong(cau, W - 140, 4); l.forEach((t, i) => g.fillText(t, W / 2, 205 + (i - (l.length - 1) / 2) * 64));
    tl?.forEach((t, i) => { const x = 50 + (i % 2) * 600, y = 385 + (i >> 1) * 150; g.fillStyle = i === dung ? '#1f9d4d' : dung >= 0 && chon.includes(i) ? '#a3263a' : 'rgba(40,66,170,.85)'; g.beginPath(); g.roundRect(x, y, 580, 126, 22); g.fill(); g.strokeStyle = 'rgba(160,190,255,.6)'; g.lineWidth = 3; g.stroke();
      g.textAlign = 'left'; g.fillStyle = '#ffd23c'; g.font = `800 44px ${F}`; g.fillText('ABCD'[i], x + 24, y + 65); g.fillStyle = '#fff'; vua(t, 40, 460, 700); g.fillText(t, x + 86, y + 65); g.textAlign = 'center'; }); xong();
  }
  function oChu({ goiY, dap, mo }) {
    nenMan(['#3a1050', '#0d0418']); g.fillStyle = '#ffd23c'; g.font = `700 38px ${F}`; dong(goiY, W - 160, 2).forEach((t, i) => g.fillText(t, W / 2, 70 + i * 48));
    const tu = dap.split(' '), h = []; let d = []; for (const w of tu) { if (d.join(' ').length + w.length + 1 > 16 && d.length) { h.push(d.join(' ')); d = []; } d.push(w); } h.push(d.join(' '));
    const max = Math.max(...h.map(x => x.length)), o = Math.min(88, (W - 100) / max), y0 = 400 - (h.length - 1) * o * 0.65; let i = 0;
    h.forEach((r, k) => { const x0 = W / 2 - r.length * o / 2; [...r].forEach((ch, j) => { if (ch !== ' ') { const x = x0 + j * o, y = y0 + k * o * 1.3 - o * 0.6; g.fillStyle = mo[i] ? '#fff8e6' : '#2f8f6a'; g.beginPath(); g.roundRect(x + 4, y, o - 8, o * 1.18, 9); g.fill(); if (mo[i]) { g.fillStyle = '#b01e2c'; g.font = `800 ${o * 0.72}px ${F}`; g.fillText(ch, x + o / 2, y + o * 0.62); } } i++; }); i++; }); xong();
  }
  function diem(ten, ds, phu = '') {
    nenMan(['#143a6a', '#050b1c']); g.fillStyle = '#ffd23c'; vua(ten, 76, W - 160); g.fillText(ten, W / 2, 95); if (phu) { g.fillStyle = '#fff'; g.font = `600 34px ${F}`; g.fillText(phu, W / 2, 165); }
    const m = Math.max(10, ...ds.map(x => x.diem)); ds.forEach((x, i) => { const b4 = ds.length > 3, y = (b4 ? 205 : 235) + i * (b4 ? 126 : 145); g.fillStyle = 'rgba(255,255,255,.09)'; g.beginPath(); g.roundRect(120, y, W - 240, 112, 20); g.fill(); g.fillStyle = ['#ffb62e', '#4aa3ff', '#ff6f91', '#4fc98a'][x.mau ?? i]; g.beginPath(); g.roundRect(120, y, Math.max(40, (W - 240) * Math.max(0, x.diem) / m), 112, 20); g.fill();
      g.textAlign = 'left'; g.fillStyle = '#fff'; g.shadowColor = '#000a'; g.shadowBlur = 8; g.font = `800 50px ${F}`; g.fillText(x.ten, 150, y + 58); g.textAlign = 'right'; g.fillText(x.diem, W - 150, y + 58); g.shadowColor = 'transparent'; g.textAlign = 'center'; }); xong();
  }
  function chu(to, phu = '', m) { nenMan(m); g.fillStyle = '#ffd23c'; vua(to, 150, W - 140); g.fillText(to, W / 2, phu ? 310 : 360); if (phu) { g.fillStyle = '#fff'; g.font = `600 46px ${F}`; dong(phu, W - 200, 3).forEach((t, i) => g.fillText(t, W / 2, 450 + i * 60)); } xong(); }
  function video(v) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const a = v.videoWidth / v.videoHeight || 16 / 9, w = Math.min(W, H * a), h = w / a; g.drawImage(v, (W - w) / 2, (H - h) / 2, w, h); xong(); }
  return { tex, phong, hoi, oChu, diem, chu, video, cv };
}
