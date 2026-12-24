// v30 : âm thanh sân khấu, tự tổng hợp (không tải file nào) : vỗ tay, reo hò, chuông, trống dồn, nhạc nền ca nhạc.
let c = null, ra = null, on = null;
export function moAm() {
  if (!c) {
    c = new (window.AudioContext || window.webkitAudioContext)(); ra = c.createDynamicsCompressor(); const g = c.createGain(); g.gain.value = 0.7; ra.connect(g).connect(c.destination);
    on = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = on.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (c.state === 'suspended') c.resume().catch(() => {}); return c;
}
const gain = (v, noi = ra) => { const g = c.createGain(); g.gain.value = v; g.connect(noi); return g; };
function not(f, t, d, v, loai = 'sine', noi = ra, f2 = 0) {
  const o = c.createOscillator(), g = gain(0, noi); o.type = loai; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); o.start(t); o.stop(t + d + 0.05);
}
function xi(t, d, v, f, q = 1, loai = 'bandpass', noi = ra) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = gain(0, noi); s.buffer = on; b.type = loai; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g); s.start(t, Math.random() * 1.5, d + 0.05);
}
let demVo = null, gKhan = null, coKhan = true;   // gKhan : tiếng khán giả (vỗ tay, reo hò) đi qua một nút âm lượng riêng để tắt được
const raKhan = () => gKhan ||= gain(coKhan ? 1 : 0);
function taoVoTay() {   // 6 giây vỗ tay của đám đông, tính một lần rồi dùng lại
  const sr = c.sampleRate, n = sr * 6, b = c.createBuffer(2, n, sr);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k);
    for (let i = 0; i < 95; i++) { const nhip = 0.17 + Math.random() * 0.12, a = 0.05 + Math.random() * 0.13, f = 900 + Math.random() * 1500, dec = 160 + Math.random() * 160;
      for (let t = Math.random() * nhip; t < 5.95; t += nhip * (0.93 + Math.random() * 0.14)) { const i0 = (t * sr) | 0, ph = Math.random() * 6; for (let j = 0; j < 900 && i0 + j < n; j++) { const e = Math.exp(-j / dec); d[i0 + j] += a * e * ((Math.random() * 2 - 1) * 0.7 + Math.sin(ph + j * f * 6.283 / sr) * 0.4); } } } }
  return b;
}
export const AM = {
  khanGia(co) { coKhan = co; if (gKhan) { const g = gKhan.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(co ? 0 : 1, t); g.linearRampToValueAtTime(co ? 1 : 0, t + 0.15); } },
  voTay(giay = 4, v = 0.5) { if (!c) return; demVo ||= taoVoTay(); const s = c.createBufferSource(), g = gain(0, raKhan()), t = c.currentTime; s.buffer = demVo; s.loop = true;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.35); g.gain.setValueAtTime(v, t + giay * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + giay); s.connect(g); s.start(t, Math.random() * 3); s.stop(t + giay + 0.1); },
  reo(giay = 2.2, v = 0.12) { if (!c) return; const t = c.currentTime, F = c.createBiquadFilter(), F2 = c.createBiquadFilter(), g = gain(0, raKhan()); F.type = F2.type = 'bandpass'; F.frequency.value = 750; F.Q.value = 1.6; F2.frequency.value = 1250; F2.Q.value = 2; F.connect(g); F2.connect(g);
    g.gain.linearRampToValueAtTime(v, t + 0.25); g.gain.setValueAtTime(v, t + giay * 0.5); g.gain.linearRampToValueAtTime(0.0001, t + giay);
    for (let i = 0; i < 26; i++) { const o = c.createOscillator(), f = (i % 2 ? 210 : 340) * (0.8 + Math.random() * 0.5), d = Math.random() * 0.25; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.85, t + d); o.frequency.linearRampToValueAtTime(f * 1.2, t + d + 0.4); o.frequency.linearRampToValueAtTime(f * 0.95, t + giay); const q = gain(0.09, F); o.connect(q); q.connect(F2); o.start(t + d); o.stop(t + giay + 0.05); } },
  phaoHoa(to = 1, ten = '') { if (!c) return; const t = c.currentTime + .35, G = raKhan(), v = .05 * Math.min(1.5, to); if (ten === 'phun') return xi(t, .5, v * .5, 900, .6, 'lowpass', G); xi(t, .55, v * 1.6, 170, .7, 'lowpass', G); xi(t, .12, v * .5, 700, .7, 'bandpass', G); if (/lachTach|lieu|nhapNhay/.test(ten)) for (let i = 0; i < 14; i++) xi(t + 1 + Math.random() * 1.2, .03, v * .35, 3500 + Math.random() * 2500, 2, 'bandpass', G); },   // pháo hoa ở xa : ục trầm, lách tách
  tiec() { if (!c) return; const t = c.currentTime; [330, 311, 294, 262].forEach((f, i) => not(f, t + i * 0.22, i === 3 ? 0.7 : 0.24, 0.13, 'triangle')); },
  dung() { if (!c) return; const t = c.currentTime; [523, 659, 784, 1047].forEach((f, i) => not(f, t + i * 0.09, 0.5, 0.16, 'triangle')); },
  sai() { if (!c) return; const t = c.currentTime; not(155, t, 0.5, 0.14, 'sawtooth'); not(147, t, 0.5, 0.14, 'sawtooth'); },
  tich(gap = false) { if (!c) return; not(gap ? 1320 : 880, c.currentTime, 0.06, gap ? 0.1 : 0.05, 'square'); },
  bam() { if (!c) return; not(660, c.currentTime, 0.12, 0.12, 'triangle'); },
  mo() { if (!c) return; const t = c.currentTime; [392, 392, 523, 659, 784].forEach((f, i) => { const d = [0, .16, .32, .5, .72][i], l = i === 4 ? 1.4 : 0.28; not(f, t + d, l, 0.12, 'sawtooth'); not(f / 2, t + d, l, 0.1, 'triangle'); }); this.trong(0.7); },
  trong(giay = 1.6) { if (!c) return; const t = c.currentTime; for (let i = 0; i < giay * 22; i++) xi(t + i / 22, 0.09, 0.05 + 0.14 * i / (giay * 22), 210, 0.8); },
  nonQuay() { if (!c) return; xi(c.currentTime, 0.03, 0.25, 2400, 3); },
  tachMay() { if (!c) return; const t = c.currentTime; xi(t, 0.04, 0.5, 3200, 2); xi(t + 0.07, 0.05, 0.4, 1800, 2); not(5200, t + 0.12, 1.3, 0.012, 'sine', ra, 9000); },
};
// ---------- nhạc ca nhạc : trống, bass, hợp âm (Am F C G) ----------
export const NHAC = { chay: false, bpm: 118, t0: 0, gn: null, k: 0,
  bat() { if (!c || this.chay) return; this.chay = true; this.gn = gain(0.55); this.t0 = c.currentTime + 0.1; this.k = 0; },
  tat() { if (!this.chay) return; this.chay = false; const g = this.gn; g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.5); setTimeout(() => g.disconnect(), 800); },
  image() {   // gọi mỗi khung hình : xếp trước 0,2 giây
    if (!this.chay) return; const b = 60 / this.bpm / 4, G = this.gn, HA = [[220, 262, 330], [175, 220, 262], [262, 330, 392], [196, 247, 294]];
    if (this.t0 + this.k * b < c.currentTime - 1) this.k = Math.ceil((c.currentTime - this.t0) / b);
    for (; this.t0 + this.k * b < c.currentTime + 0.2; this.k++) {
      const t = Math.max(c.currentTime, this.t0 + this.k * b), s = this.k % 16, h = HA[(this.k >> 4) % 4], doan = (this.k >> 6) % 4;
      if (s % 4 === 0) { not(130, t, 0.22, 0.5, 'sine', G, 42); }
      if (s % 8 === 4) { xi(t, 0.14, 0.28, 1700, 0.7, 'bandpass', G); }
      if (s % 4 === 2 || doan > 1) xi(t, 0.035, 0.09, 8000, 1, 'highpass', G);
      if ([0, 3, 6, 8, 11, 14].includes(s)) not(h[0] / 2, t, 0.2, 0.16, 'sawtooth', G);
      if (s === 0) for (const f of h) not(f, t, b * 15, 0.045, 'triangle', G);
      if (doan % 2 || doan === 2) not(h[[0, 1, 2, 1, 2, 0, 1, 2][s >> 1]] * (s > 11 ? 4 : 2), t, 0.16, s % 2 ? 0 : 0.06, 'square', G);
    }
  },
};
