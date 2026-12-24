// v33 : đo nhịp bài hát (anh LE) : nghe khoảng 12 giây rồi tính số nhịp mỗi phút (BPM). Tất cả chạy trong máy người dùng, không ghi lại, không gửi đi.
// Nguồn tiếng : 'tab' (Chrome / Edge trên máy tính, qua bảng « chia sẻ tab »), 'mic', hoặc một thẻ <video> (file trong máy, Dropbox).
const DAI = [60, 170];   // khoảng BPM mà ca nhạc dùng

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a), h = l >> 1;
    for (let i = 0; i < n; i += l) { let r = 1, m = 0; for (let k = i; k < i + h; k++) { const x = re[k + h] * r - im[k + h] * m, y = re[k + h] * m + im[k + h] * r; re[k + h] = re[k] - x; im[k + h] = im[k] - y; re[k] += x; im[k] += y; const t = r * wr - m * wi; m = r * wi + m * wr; r = t; } } }
}

// độ « bật » của âm thanh theo thời gian (~100 giá trị mỗi giây) : tiếng trống, tiếng đàn vừa gảy làm nó vọt lên
function doBat(pcm, sr) {
  const D = Math.max(1, Math.round(sr / 11025)), s = sr / D, n = Math.floor(pcm.length / D), x = new Float32Array(n);
  for (let i = 0; i < n; i++) { let a = 0; for (let j = 0; j < D; j++) a += pcm[i * D + j]; x[i] = a / D; }
  const N = 512, B = Math.round(s / 100), fr = s / B, K = Math.max(0, Math.floor((n - N) / B)), cat = [2, 4, 7, 11, 17, 26, 40, 62, 96, 150, 232], nb = cat.length - 1, w = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  const E = Array.from({ length: nb }, () => new Float32Array(K)), re = new Float32Array(N), im = new Float32Array(N);
  for (let k = 0; k < K; k++) { for (let i = 0; i < N; i++) { re[i] = x[k * B + i] * w[i]; im[i] = 0; } fft(re, im); for (let b = 0; b < nb; b++) { let e = 0; for (let i = cat[b]; i < cat[b + 1]; i++) e += re[i] * re[i] + im[i] * im[i]; E[b][k] = e / (cat[b + 1] - cat[b]); } }
  const o = new Float32Array(K), thap = new Float32Array(K);
  for (let b = 0; b < nb; b++) { let tb = 0; for (const e of E[b]) tb += e; tb = tb / K || 1e-12; for (let k = 2; k < K; k++) { const d = Math.log(1 + 20 * E[b][k] / tb) - Math.log(1 + 20 * E[b][k - 2] / tb); if (d > 0) { o[k] += d; if (b < 2) thap[k] += d; } } }
  const tru = a => { const c = new Float64Array(K + 1), r = new Float32Array(K), m = Math.round(fr * .4); for (let k = 0; k < K; k++) c[k + 1] = c[k] + a[k]; for (let k = 0; k < K; k++) { const i = Math.max(0, k - m), j = Math.min(K, k + m + 1); r[k] = Math.max(0, a[k] - (c[j] - c[i]) / (j - i)); } return r; };
  return { o: tru(o), thap: tru(thap), fr, tre: N / 2 / s };
}

// pcm : một kênh. Trả về { bpm, tin (0…1 : độ chắc), pha (giây : một nhịp rơi đúng lúc đó, tính từ đầu đoạn nghe) } hoặc null nếu im lặng
export function tinhBpm(pcm, sr) {
  let nl = 0; for (let i = 0; i < pcm.length; i += 7) nl += pcm[i] * pcm[i]; if (Math.sqrt(nl * 7 / pcm.length) < 1e-4 || pcm.length < sr * 5) return null;
  const { o, thap, fr, tre } = doBat(pcm, sr), K = o.length, L = Math.min(K - 1, Math.ceil(fr * 60 / DAI[0] * 4) + 2), z = new Float32Array(K); let tb = 0; for (const v of o) tb += v / K;
  // làm mượt một chút : nhạc người chơi không đều tuyệt đối
  for (let k = 0; k < K; k++) z[k] = ((o[k - 2] || 0) + 2 * (o[k - 1] || 0) + 3 * o[k] + 2 * (o[k + 1] || 0) + (o[k + 2] || 0)) / 9 - tb;
  const ac = new Float32Array(L + 1); for (let l = 0; l <= L; l++) { let s = 0; for (let k = 0; k + l < K; k++) s += z[k] * z[k + l]; ac[l] = s / (K - l); } const a0 = ac[0] || 1e-9;
  const A = l => { const i = Math.floor(l); return i >= L ? 0 : (ac[i] * (1 - l + i) + ac[i + 1] * (l - i)) / a0; };
  const ds = []; for (let b = DAI[0]; b <= DAI[1]; b += .5) { const l = fr * 60 / b, s = (A(l) + A(2 * l) + .6 * A(3 * l) + .8 * A(4 * l)) / 3.4, u = Math.log2(b / 108) / .85; ds.push({ b, s, d: s * Math.exp(-.5 * u * u) }); }
  let hay = ds[0]; for (const d of ds) if (d.d > hay.d) hay = d; if (hay.d <= 0) return null;
  // chỉnh kỹ quanh giá trị tìm được : xếp một hàng nhịp đều lên cả đoạn, lấy chỗ trùng nhiều nhất
  let tot = { v: -1 }; const m = new Float32Array(K); for (let k = 0; k < K; k++) m[k] = z[k] + tb + 1.5 * (((thap[k - 1] || 0) + thap[k] + (thap[k + 1] || 0)) / 3);
  for (let b = hay.b * .975; b <= hay.b * 1.025; b += .1) { const l = fr * 60 / b; for (let p = 0; p < l; p += 1) { let v = 0, n = 0; for (let t = p; t < K - 1; t += l, n++) { const i = Math.floor(t); v += m[i] * (1 - t + i) + m[i + 1] * (t - i); } v /= n; if (v > tot.v) tot = { v, b, p }; } }
  return { bpm: Math.round(tot.b * 10) / 10, tin: Math.max(0, Math.min(1, hay.s * 1.6)), pha: tot.p / fr + tre };
}

const MAY = `registerProcessor('nghe-nhip', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(4096); this.n = 0; }
  process(v) { const c = v[0], n = c[0]?.length || 0; for (let i = 0; i < n; i++) { let s = 0; for (const k of c) s += k[i]; this.b[this.n++] = s / c.length; if (this.n === 4096) { this.port.postMessage({ b: this.b, t: currentTime + (i + 1) / sampleRate }); this.b = new Float32Array(4096); this.n = 0; } } return true; } });`;
let daNap = null;
export class LoiNghe extends Error { constructor(ma) { super(ma); this.ma = ma; } }

export const coTab = () => !!navigator.mediaDevices?.getDisplayMedia && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && /Chrome\//.test(navigator.userAgent);
export const coMic = () => !!navigator.mediaDevices?.getUserMedia;

// xin tiếng : gọi ngay trong lúc bấm nút (trình duyệt đòi vậy)
export async function xinTieng(nguon) {
  try {
    if (nguon === 'tab') {
      const st = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { max: 2 }, width: { max: 320 } }, audio: { suppressLocalAudioPlayback: false, echoCancellation: false, noiseSuppression: false, autoGainControl: false }, preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include' });
      if (!st.getAudioTracks().length) { st.getTracks().forEach(t => t.stop()); throw new LoiNghe('khongTieng'); } return st;
    }
    if (nguon === 'mic') return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const st = nguon.captureStream?.() || nguon.mozCaptureStream?.(); if (!st?.getAudioTracks().length) throw new LoiNghe('khongTieng'); st.muon = true; return st;   // muon : tiếng của thẻ video, không được tắt
  } catch (e) { if (e instanceof LoiNghe) throw e; throw new LoiNghe(e.name === 'NotAllowedError' ? 'tuChoi' : e.name === 'NotFoundError' ? 'khongMay' : 'hong'); }
}

// nghe dòng tiếng st trong ac (AudioContext). tienDo(0…1) ; dung() trả về true thì thôi. Trả về kết quả của tinhBpm, thêm t : giờ của ac đúng vào một nhịp
export async function ngheNhip(st, ac, { giay = 12, tienDo = () => {}, dung = () => false } = {}) {
  const dong = []; let nut = null, vao = null;
  try {
    if (ac.state !== 'running') await ac.resume().catch(() => {});
    if (daNap?.ac !== ac) { const u = URL.createObjectURL(new Blob([MAY], { type: 'text/javascript' })); daNap = { ac, p: ac.audioWorklet.addModule(u).finally(() => URL.revokeObjectURL(u)) }; } await daNap.p;
    vao = ac.createMediaStreamSource(new MediaStream(st.getAudioTracks())); nut = new AudioWorkletNode(ac, 'nghe-nhip', { numberOfOutputs: 1 }); const im = ac.createGain(); im.gain.value = 0; vao.connect(nut); nut.connect(im).connect(ac.destination); dong.push(im);
    const khuc = [], can = Math.ceil(giay * ac.sampleRate / 4096); let cuoi = 0, bao = performance.now(); nut.port.onmessage = e => { if (khuc.length < can) { khuc.push(e.data.b); cuoi = e.data.t; } bao = performance.now(); };
    while (khuc.length < can) { await new Promise(r => setTimeout(r, 120)); tienDo(khuc.length / can); if (dung()) return null; if (performance.now() - bao > 6000 || !st.getAudioTracks().some(t => t.readyState === 'live')) throw new LoiNghe('ngat'); }
    const pcm = new Float32Array(can * 4096); khuc.forEach((k, i) => pcm.set(k, i * 4096)); const r = tinhBpm(pcm, ac.sampleRate); if (!r) throw new LoiNghe('imLang');
    return { ...r, t: cuoi - pcm.length / ac.sampleRate + r.pha };
  } catch (e) { throw e instanceof LoiNghe ? e : (console.warn('nghe nhịp :', e), new LoiNghe('hong')); }
  finally { nut && (nut.port.onmessage = null); try { vao?.disconnect(); nut?.disconnect(); dong.forEach(d => d.disconnect()); } catch {} if (!st.muon) st.getTracks().forEach(t => t.stop()); }
}
