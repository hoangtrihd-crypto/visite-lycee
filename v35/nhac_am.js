// v25 : âm thanh của loa trường. mp3 (và chuông báo) đi qua Web Audio, nên có tiếng loa sắt và tiếng vang thật ;
// YouTube, SoundCloud nằm trong khung của họ : trình duyệt chỉ cho chỉnh to nhỏ, không chạm được vào âm thanh.
const HZ = 24000, KBPS = 40;   // loa sân trường : mono, dải hẹp là đủ ; 4 phút ≈ 1,2 MB
export const DAI_MAX = 360;    // mp3 : 6 phút

let ctx = null, V = null;
export function moAm() {   // gọi trong một lần bấm / gõ phím (luật của trình duyệt)
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); V = dungLoa(ctx); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export const amMo = () => ctx?.state === 'running';

// phản hồi của sân trường : vài tiếng dội rõ từ các dãy nhà, rồi đuôi vang tắt dần
function phanHoi(c, giay = 1.9) {
  const n = Math.floor(c.sampleRate * giay), b = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) {
    const d = b.getChannelData(k); let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / c.sampleRate, a = 0.12 + 0.6 * (t / giay);          // càng về sau càng đục
      lp += (Math.random() * 2 - 1 - lp) * (1 - a);
      d[i] = t < 0.03 ? 0 : lp * Math.exp(-t * 3.4) * 0.5;
    }
    for (const [t, g] of [[0.061, 0.8], [0.097, 0.6], [0.149, 0.5], [0.213, 0.35]]) d[Math.floor((t + k * 0.004) * c.sampleRate)] += g;
  }
  return b;
}
function meoLoa(c) {   // loa sắt hơi rè khi mở to
  const w = c.createWaveShaper(), n = 1024, x = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = i / (n - 1) * 2 - 1; x[i] = Math.tanh(v * 1.8) / Math.tanh(1.8); }
  w.curve = x; return w;
}
export function dungLoa(c) {
  const loc = (type, f, q = 0.7, gain = 0) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = gain; return n; };
  const G = v => { const g = c.createGain(); g.gain.value = v; return g; };
  const vao = G(1), hp = loc('highpass', 260), pk = loc('peaking', 1900, 0.9, 6), lp0 = loc('lowpass', 6500), meo = meoLoa(c);
  vao.connect(hp).connect(pk).connect(meo).connect(lp0);
  const khongKhi = loc('lowpass', 6500), kho = G(0), uot = G(0), pan = c.createStereoPanner ? c.createStereoPanner() : G(1);
  lp0.connect(khongKhi); khongKhi.connect(kho).connect(pan);
  // tiếng nhại : hai lần dội dài (dãy nhà xa) + vòng lặp nhỏ dần
  const d1 = c.createDelay(1), d2 = c.createDelay(1), g1 = G(0.55), g2 = G(0.38), fb = G(0.34), lpE = loc('lowpass', 2600);
  d1.delayTime.value = 0.19; d2.delayTime.value = 0.37;
  khongKhi.connect(d1).connect(g1).connect(lpE); khongKhi.connect(d2).connect(g2).connect(lpE);
  lpE.connect(fb).connect(d2); lpE.connect(uot);
  const cv = c.createConvolver(); cv.normalize = true; cv.buffer = phanHoi(c); const gcv = G(1.4);
  khongKhi.connect(cv).connect(gcv).connect(uot);
  const ra = G(1), nen = c.createDynamicsCompressor();
  pan.connect(ra); uot.connect(ra); ra.connect(nen).connect(c.destination);
  const dat = (p, v) => p.setTargetAtTime(v, c.currentTime, 0.12);
  return { vao, uot, kho,
    // to : 0…1 theo khoảng cách ; vang : 0…1 người nghe chọn ; phai : −1…1 ; che : có tường chắn ; xa : m
    chinh({ to, vang, phai, che, xa }) {
      dat(kho.gain, to); dat(uot.gain, Math.pow(to, 0.43) * vang * 0.55);   // tiếng vang giảm chậm hơn tiếng thẳng : càng xa càng nghe « vang »
      if (pan.pan) dat(pan.pan, phai * 0.7);
      dat(khongKhi.frequency, (che ? 1500 : 6500) * Math.max(0.35, 1 - xa / 400));
    } };
}
export const chinhLoa = o => V?.chinh(o);

export function phatDem(dem, tu, loop = false) {   // dem : AudioBuffer ; tu : giây
  if (!ctx) return null;
  const s = ctx.createBufferSource(); s.buffer = dem; s.loop = loop; s.connect(V.vao);
  const t0 = ctx.currentTime - tu; s.start(0, Math.max(0, tu));
  return { vt: () => ctx.currentTime - t0, dung() { try { s.stop(); } catch {} s.disconnect(); } };
}
export function chuong() {   // « kính coong » trước mỗi bài
  if (!ctx) return;
  [[659.3, 0], [523.3, 0.55], [392, 1.1]].forEach(([f, t]) => {
    for (const [k, a, tat] of [[1, 0.5, 1.6], [2.01, 0.16, 0.9], [3.02, 0.08, 0.5]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), b = ctx.currentTime + 0.05 + t;
      o.frequency.value = f * k; g.gain.setValueAtTime(0, b); g.gain.linearRampToValueAtTime(a, b + 0.01); g.gain.exponentialRampToValueAtTime(0.001, b + tat);
      o.connect(g).connect(V.vao); o.start(b); o.stop(b + tat + 0.05); o.onended = () => g.disconnect();
    }
  });
}

// ---------- mp3 của người chơi → mono nhẹ, chia khúc base64 ----------
const giaiMaDem = b => new OfflineAudioContext(1, 1, HZ).decodeAudioData(b);   // giải mã thẳng về 24 kHz, đỡ tốn bộ nhớ điện thoại
let lame = null;
const napLame = () => lame ||= new Promise((ok, ko) => { const s = document.createElement('script'); s.src = new URL('../v33/lame/lamejs.js', import.meta.url).href; s.onload = () => ok(window.lamejs); s.onerror = () => { lame = null; ko(Error('lame')); }; document.head.append(s); });
export async function nenMp3(file, tienDo = () => {}) {
  const goc = await giaiMaDem(await file.arrayBuffer());
  const n = Math.min(goc.length, DAI_MAX * HZ), k = goc.numberOfChannels, x = new Float32Array(n);
  for (let c = 0; c < k; c++) { const d = goc.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / k; }
  let dinh = 0; for (let i = 0; i < n; i++) dinh = Math.max(dinh, Math.abs(x[i]));
  if (dinh < 0.001) throw Error('im-lang');
  const catBot = goc.length > n, g = 0.92 / dinh, mo = catBot ? 3 * HZ : 0;   // bài bị cắt thì nhỏ dần 3 giây cuối
  const s = new Int16Array(n);
  for (let i = 0; i < n; i++) s[i] = x[i] * g * (n - i < mo ? (n - i) / mo : 1) * 32767;
  const L = await napLame(), enc = new L.Mp3Encoder(1, HZ, KBPS), khuc = []; let tong = 0;
  const BUOC = 576 * 200;
  for (let i = 0; i < n; i += BUOC) {
    const m = enc.encodeBuffer(s.subarray(i, i + BUOC)); if (m.length) { khuc.push(new Uint8Array(m)); tong += m.length; }
    tienDo(Math.min(1, i / n)); await new Promise(r => setTimeout(r));
  }
  const cuoi = enc.flush(); if (cuoi.length) { khuc.push(new Uint8Array(cuoi)); tong += cuoi.length; }
  const ra = new Uint8Array(tong); let o = 0; for (const m of khuc) { ra.set(m, o); o += m.length; }
  tienDo(1);
  return { bytes: ra, dai: n / HZ, catBot };
}
const CO = 135000;   // 135 000 byte → 180 000 chữ base64 một khúc
export function chiaKhuc(b) {
  const R = [];
  for (let i = 0; i < b.length; i += CO) { let s = ''; const m = b.subarray(i, i + CO); for (let j = 0; j < m.length; j += 8192) s += String.fromCharCode.apply(null, m.subarray(j, j + 8192)); R.push(btoa(s)); }
  return R;
}
export async function ghepKhuc(dl) {   // { 0: base64, 1: … } → AudioBuffer
  const L = Object.keys(dl).map(Number).sort((a, b) => a - b).map(i => atob(dl[i]));
  const b = new Uint8Array(L.reduce((s, x) => s + x.length, 0)); let o = 0;
  for (const x of L) { for (let i = 0; i < x.length; i++) b[o + i] = x.charCodeAt(i); o += x.length; }
  return giaiMaDem(b.buffer);
}
