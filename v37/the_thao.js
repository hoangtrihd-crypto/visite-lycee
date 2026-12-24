// v35 (anh LE) : hai game hội thao trong sân trường : kéo co (keo_co.js) và cầu lông (cau_long.js).
// File này lo phần chung : bảng chọn, vào / ra, camera, phím và chạm, âm thanh, chơi qua mạng.
// Qua mạng : chủ sân ghi trạng thái ván vào hiện diện của mình (joueurs/{uid}.tt), ai ở trong trường cũng thấy trận đấu ở sân.
//   chủ : tt = trạng thái ván (có c: 'keo' | 'cau') ; người vào chơi : tt = { xem: uid chủ, c, vao (giờ xin vào), ben, s (điểm từng nhịp) | V, cu, roi (cầu lông) } ; { r: 1 } = đang chơi riêng
import * as THREE from 'three';
import { taoKeoCo, vanMoi, chuTri, diemNhip, DOI, HONG, THANG } from './keo_co.js';
import { taoCauLong, vanCau } from './cau_long.js';
import { kep } from './vdv.js';
import { lireConfig } from './perso.js';
import { AM, moAm } from './sk_am.js';

const U = 39.37, SAN = { keo: [-1060, 540, 22], cau: [-592, 690, 22] }, DUNG = { keo: [-1060, 300], cau: [-430, 560] }, TEN = { keo: ['🪢', 'kéo co'], cau: ['🏸', 'cầu lông'] };

export function initTheThao(ctx) {   // ctx : { scene, camera, H2T, P, EXT, camPos, FX, AV, MU(), MOBILE, wish, keys, indice, openModal, closeModal, libererSouris, reprendreSouris, avant(), ranh(), trace, khanGia(co), reo(giay), taiDong(ten) }
  const $ = id => document.getElementById(id), REG = { md: 'vua', n: ctx.MOBILE ? 3 : 5, ben: 0, tuChay: true, goc: 0 };
  try { Object.assign(REG, JSON.parse(localStorage.getItem('lycee-thethao') || '{}')); } catch {} const luu = () => { try { localStorage.setItem('lycee-thethao', JSON.stringify(REG)); } catch {} };
  const MU = () => ctx.MU?.(), gio = () => MU()?.R?.heure?.() ?? Date.now(), uidToi = () => MU()?.uid || 'toi', tenCua = u => (u === uidToi() ? MU()?.nom || 'Bạn' : String(MU()?.autres.get(u)?.d?.nom || 'Bạn')).slice(0, 20), cfgCua = u => (u === uidToi() ? lireConfig() : MU()?.autres.get(u)?.d?.cfg || {});
  // ---------- âm thanh ----------
  let ac = null; const not = (t, f, f2, d, v, loai = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = loai; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); };
  let bufOn = null; const xi = (t, d, v, f, q = 1) => { bufOn ||= (() => { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; })(); const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bufOn; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(ac.destination); s.start(t, Math.random() * .5, d + .02); };
  const trong = (t, v) => { not(t, 150, 52, .32, v); xi(t, .06, v * .5, 900); };
  function ho(t, a, d, v) {   // cả đội hô : « ô » hoặc « a », sáu giọng qua hai bộ lọc nguyên âm
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .04); g.gain.setValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(ac.destination);
    for (const [f, q, k] of a ? [[820, 5, 1], [1300, 6, .6]] : [[430, 5, 1], [800, 6, .5]]) { const b = ac.createBiquadFilter(), h = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; h.gain.value = k; b.connect(h).connect(g); for (let i = 0; i < 6; i++) { const o = ac.createOscillator(), n = [128, 141, 150, 163, 236, 252][i] * (a ? 1.12 : 1); o.type = 'sawtooth'; o.frequency.setValueAtTime(n, t); o.frequency.linearRampToValueAtTime(n * (a ? .88 : 1.06), t + d); o.connect(b); o.start(t + Math.random() * .03); o.stop(t + d + .05); } } }
  const coi = (d = .5) => { if (!ac) return; const t = ac.currentTime; for (const f of [2350, 2480]) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = f; l.frequency.value = 32; lg.gain.value = 90; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.07, t); g.gain.setValueAtTime(.07, t + d - .05); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); l.start(t); o.stop(t + d + .02); l.stop(t + d + .02); } };
  const tieng = (ten, v = 1) => { if (!ac || !dangNghe('cau')) return; const t = ac.currentTime; if (ten === 'danh') { xi(t, .05, .5 * v, 1900, 1.5); not(t, 620, 380, .05, .22 * v, 'triangle'); } else if (ten === 'dap') { xi(t, .07, .95, 1500, 1); not(t, 480, 190, .08, .4, 'triangle'); } else if (ten === 'hut') xi(t, .16, .16, 600, .8); else if (ten === 'roi') xi(t, .04, .15, 1100, 2); };
  const dangNghe = c => van?.c === c || Math.hypot(ctx.camPos.x - vtSan[c].x, ctx.camPos.z - vtSan[c].z) < 26 * U;

  const vtSan = { keo: ctx.H2T(...SAN.keo), cau: ctx.H2T(...SAN.cau) }, chung = { scene: ctx.scene, lib: () => ctx.AV.lib, cfgCua, tenCua, tieng, treMang: () => (MU()?.R?.mode === 'local' ? .16 : .32), nhac: t => { if (t) bao(t); } };
  const KEO = taoKeoCo(chung), CAU = taoCauLong(chung); for (const [c, T] of [['keo', KEO], ['cau', CAU]]) { T.san.position.copy(vtSan[c]); T.san.scale.setScalar(U); }

  // ---------- ván của mình ----------
  let van = null;   // { c, chu (mình là chủ), S (nếu là chủ), hote, rieng, toi : bên của mình, vao, mat }
  let suc = 100, cham = {}, kBam = -1, kBao = -1, tHo = -9, lucCuoi = '', lechGio = null, tMat = 0, tBao = 0, phCu = '', dem = -1, tinCuoi = null, roi = null, tCoi = 0, kGui = '';
  const S = () => (!van ? null : van.chu ? van.S : cua(van.hote)), cua = u => { const s = MU()?.autres.get(u)?.d?.tt; return s && TEN[s.c] && !s.xem && typeof s.id === 'number' ? s : null; };
  const chuSan = c => { let h = null; for (const u of MU()?.autres.keys() || []) { const s = cua(u); if (s?.c === c && (!h || s.id < h[1].id)) h = [u, s]; } return h; };

  document.head.insertAdjacentHTML('beforeend', `<style>
#ttHud{position:fixed;inset:0;z-index:30;pointer-events:none;display:none;font-family:"Be Vietnam Pro",system-ui,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
body.tt #ttHud{display:block}body.tt :is(#btnMenuJeu,#btnShow,#cross,#btnTS,#thongso,#touch,#muVise,#poi,#hud,#skMoi,#ttMoi,#ctProche){display:none!important}
#ttTren{position:absolute;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:min(560px,94vw)}
#ttDiem{display:flex;align-items:stretch;border-radius:12px;overflow:hidden;font-weight:700;font-size:19px;box-shadow:0 3px 14px #0007}#ttDiem span{padding:6px 14px;white-space:nowrap;max-width:32vw;overflow:hidden;text-overflow:ellipsis}#ttDiem .a{background:#c22f28}#ttDiem .b{background:#1f5cc0}#ttDiem .d{background:#10131f;font-size:23px;font-variant-numeric:tabular-nums}
#ttDay{position:relative;width:100%;height:16px;border-radius:8px;background:linear-gradient(90deg,#c22f28cc 0 4%,#0009 4% 96%,#1f5cc0cc 96%);border:1px solid #fff6;box-sizing:border-box}#ttDay::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:#fff9}#ttDay i{position:absolute;top:-5px;width:12px;height:24px;margin-left:-6px;background:#ffd23c;border-radius:4px;border:1px solid #0008}
#ttLuc{display:flex;justify-content:space-between;width:100%;font-size:14px;font-weight:600;text-shadow:0 1px 3px #000}
#ttBao{position:absolute;left:50%;top:27%;transform:translateX(-50%);font-size:clamp(24px,5.4vw,44px);font-weight:800;text-align:center;text-shadow:0 2px 10px #000c,0 0 3px #000;width:92vw;line-height:1.2}#ttBao small{display:block;font-size:clamp(15px,2.4vw,20px);font-weight:600}
#ttNut{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));display:flex;flex-direction:column;gap:8px;align-items:flex-end}#ttHud button{pointer-events:auto;min-height:44px;padding:6px 14px;font-size:15px;border-radius:12px;background:#10131fd9;color:#fff;border:1px solid #fff5}#ttHud button.on{background:#ffd23c;color:#1b1b1b}
#ttNhip{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);width:150px;height:172px;text-align:center}#ttNhip .v{position:absolute;left:15px;top:0;width:120px;height:120px;border-radius:50%;box-sizing:border-box}#ttDich{border:7px solid #ffd23c;background:#0007}#ttVong{border:5px solid #fff;will-change:transform}#ttTieng{position:absolute;left:0;right:0;top:36px;font-size:34px;font-weight:800;text-shadow:0 2px 6px #000}#ttSuc{position:absolute;left:0;right:0;bottom:18px;height:12px;border-radius:6px;background:#000a;border:1px solid #fff6;overflow:hidden}#ttSuc i{display:block;height:100%;background:#55d66b}#ttNhip p{position:absolute;left:-60px;right:-60px;bottom:-6px;margin:0;font-size:13px;text-shadow:0 1px 3px #000}
#ttHud #ttDanh{position:absolute;right:calc(26px + env(safe-area-inset-right));bottom:calc(34px + env(safe-area-inset-bottom));width:112px;height:112px;border-radius:50%;font-size:21px;font-weight:800;background:#ffffffd9;color:#1b2233;border:5px solid #fff;touch-action:none}#ttHud #ttDanh.dep{background:#ffd23c;border-color:#ffef9e;transform:scale(1.07)}
#ttPhim{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:max-content;max-width:min(560px,58vw);font-size:14px;text-align:center;text-shadow:0 1px 3px #000,0 0 6px #000}
#ttCuoi{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);display:none;gap:10px}#ttCuoi.on{display:flex}#ttCuoi button{white-space:nowrap;font-size:18px;min-height:52px;padding:8px 22px}
#ttHud .an{display:none}
#ttMoi{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:36;display:none;gap:9px;align-items:center;flex-wrap:wrap;justify-content:center;background:#141a3cf5;border:2px solid #ffd23c;border-radius:14px;padding:10px 14px;width:max-content;max-width:min(560px,94vw);box-sizing:border-box;color:#fff;font:16px/1.35 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 6px 30px #000a}#ttMoi.on{display:flex}#ttMoi span{flex:1 1 200px;overflow-wrap:anywhere}#ttMoi button{min-height:42px;padding:6px 14px;font-size:15px;white-space:nowrap}body:is(.cb,.dc,.ct,.baiOn,.xemCS) #ttMoi{display:none!important}
#ttBang{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}#ttBang>button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 8px;font-size:18px;min-height:96px}#ttBang span{font-size:34px;line-height:1.1}#ttBang small{font-size:13px;font-weight:400;opacity:.85}
.ttChon{display:flex;gap:10px;align-items:center;justify-content:space-between;margin:8px 0;flex-wrap:wrap}.ttChon select{font:16px "Be Vietnam Pro",sans-serif;padding:8px;border-radius:8px;border:1px solid #667;background:#fff;color:#111;min-width:150px}
#ttDang>div{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#ffd23c22;border:1px solid #ffd23c88;border-radius:12px;padding:8px 12px;margin:8px 0}#ttDang span{flex:1 1 180px}
@media (max-width:640px){#ttDiem{font-size:15px}#ttDiem .d{font-size:19px}#ttDiem span{padding:5px 9px}#ttTren{left:10px;transform:none;width:calc(100vw - 128px);align-items:flex-start}#ttNut button{font-size:14px;padding:4px 10px}}
@media (pointer:coarse),(max-width:640px){body.tt :is(#muEtat,#cot){display:none!important}}
@media (max-height:430px){#ttTren{width:52vw}#ttNut{right:auto;left:max(10px,env(safe-area-inset-left))}#ttNut button{min-height:40px}#ttHud #ttNhip{left:auto;right:4px}#ttBao{top:24%}#ttNhip{transform:none}}
</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="ttHud"><div id="ttTren"><div id="ttDiem"><span class="a"></span><span class="d"></span><span class="b"></span></div><div id="ttDay" class="k"><i></i></div><div id="ttLuc" class="k"><span></span><span></span></div></div>
<div id="ttBao" aria-live="polite"></div><div id="ttCuoi"><button type="button" id="ttLai">Chơi lại</button><button type="button" id="ttRa">Thoát</button></div>
<div id="ttNut"><button type="button" id="ttThoat">✕ Thoát</button><button type="button" id="ttGoc">🎥 Góc nhìn</button><button type="button" id="ttChay" class="c">🏃 Tự chạy</button><button type="button" id="ttMoiBan">➕ Mời bạn</button></div>
<div id="ttNhip" class="k"><div class="v" id="ttDich"></div><div class="v" id="ttVong"></div><div id="ttTieng"></div><div id="ttSuc" title="Sức bền"><i></i></div><p>Sức bền</p></div>
<button type="button" id="ttDanh" class="c">ĐÁNH</button><div id="ttPhim"></div></div><div id="ttMoi" role="status"></div>`);
  // bảng chọn, nằm đầu bảng Hội thao
  $('htBox').querySelector('h2').insertAdjacentHTML('afterend', `<div id="ttDang"></div><div id="ttBang"><button type="button" id="ttKeo"><span>🪢</span>Kéo co<small>bấm đúng tiếng « ta! »</small></button><button type="button" id="ttCau"><span>🏸</span>Cầu lông<small>11 điểm, một đấu một</small></button></div>
<label class="ttChon">Máy chơi <select id="ttMd"><option value="de">dễ</option><option value="vua">vừa</option><option value="kho">khó</option></select></label><label class="ttChon">Kéo co, mỗi đội <select id="ttN"><option value="2">2 người</option><option value="3">3 người</option><option value="5">5 người</option></select></label>
<p class="note">Bạn khác trong trường thấy trận đấu và vào chơi cùng được: chỗ trống thì máy đứng thay.</p><h3 style="margin:14px 0 0">Khán giả trên hành lang</h3>`);
  $('ttMd').value = REG.md; $('ttN').value = REG.n; $('ttMd').addEventListener('change', e => { REG.md = e.target.value; luu(); }); $('ttN').addEventListener('change', e => { REG.n = +e.target.value; luu(); });
  $('ttKeo').addEventListener('click', () => batDau('keo')); $('ttCau').addEventListener('click', () => batDau('cau'));
  const nut = (id, f) => $(id).addEventListener('click', e => { e.stopPropagation(); f(); e.currentTarget?.blur?.(); });
  nut('ttThoat', () => thoat()); nut('ttRa', () => thoat()); nut('ttGoc', () => { REG.goc = (REG.goc + 1) % 2; luu(); }); nut('ttChay', () => { REG.tuChay = !REG.tuChay; luu(); veNut(); }); nut('ttLai', () => choiLai()); nut('ttMoiBan', moiBan);
  $('ttDanh').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hanhDong(); });
  const bao = (t, nho = '', giay = 1.1) => { $('ttBao').textContent = t; if (nho) { const s = document.createElement('small'); s.textContent = nho; $('ttBao').append(s); } tBao = giay; };
  function veNut() { $('ttChay').classList.toggle('on', REG.tuChay); }
  async function moiBan() {
    const url = new URL('./?hoithao=1', location.href).href, text = `Vào trường chơi ${TEN[van?.c || 'keo'][1]} với mình nhé!`;
    if (!MU()?.R) { bao('Chưa có mạng', 'Mở lại khi có mạng để mời bạn.', 2.5); return; } if (van?.rieng) { bao('Bạn đang chơi riêng', 'Sân chung đang có người: chờ họ xong rồi mở ván mới.', 3); return; }
    try { if (navigator.share && ctx.MOBILE) await navigator.share({ text, url }); else { await navigator.clipboard.writeText(url); bao('Đã chép link', 'Dán gửi cho bạn: vào trường là thấy nút vào chơi.', 3); } } catch { bao('Gửi bạn link này', url, 5); }
  }

  // ---------- vào, ra ----------
  function chuanBi(c) {
    if (!ctx.AV.lib) { ctx.indice('Đang tải nhân vật, chờ một chút…', 1800); return false; }
    if (ctx.vrOn?.()) { ctx.indice('Chưa chơi trong kính được: thoát kính (H) rồi chơi.', 3000); return false; }
    if (van) thoat(true); ctx.closeModal('htBox'); ctx.avant(); ac = moAm(); document.body.classList.add('tt'); for (const e of $('ttHud').querySelectorAll('.k')) e.classList.toggle('an', c !== 'keo'); for (const e of $('ttHud').querySelectorAll('.c')) e.classList.toggle('an', c !== 'cau'); $('ttDanh').classList.toggle('an', c !== 'cau' || !matchMedia('(pointer:coarse)').matches);
    const P = ctx.P, [x, y] = DUNG[c]; P.pos = [x, y, 22 + ctx.EXT[2] + 2]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = c === 'keo' ? 90 : 140; P.pitch = 3; P.fly = false; ctx.keys.clear(); ctx.libererSouris(); ctx.khanGia(true);
    suc = 100; cham = {}; kBam = kBao = -1; phCu = ''; dem = -1; tinCuoi = roi = null; tMat = 0; kGui = ''; $('ttBao').textContent = ''; $('ttCuoi').classList.remove('on'); veNut();
    const cham_ = matchMedia('(pointer:coarse)').matches; $('ttPhim').textContent = c === 'keo' ? '' : cham_ ? 'Kéo ngón tay ở nửa trái màn hình: chạy và chọn hướng đánh. Kéo tới: bỏ nhỏ, kéo lui: đánh sâu.' : 'Bấm chuột hoặc phím cách: đánh · phím mũi tên / WASD: chạy và chọn hướng · giữ tới: bỏ nhỏ, giữ lui: đánh sâu'; setTimeout(() => { if (van?.c === 'cau') $('ttPhim').textContent = ''; }, 14000);
    for (const t of ['cheer', 'victory_celebration', 'defeat_02', 'depressed']) ctx.taiDong(t); return true;
  }
  function batDau(c) {
    if (!chuanBi(c)) return; const rieng = !!chuSan(c), id = Math.round(gio());
    van = { c, chu: true, rieng, toi: 0, S: c === 'keo' ? vanMoi(id, gio(), { n: REG.n, md: REG.md, toi: 0, uid: uidToi() }) : vanCau(id, { uid: uidToi(), md: REG.md }) }; lechGio = null;
    if (rieng) ctx.indice('Sân chung đang có người chơi: bạn chơi riêng trên máy mình.', 4000); if (c === 'cau') bao('Bạn giao cầu', matchMedia('(pointer:coarse)').matches ? 'Bấm ĐÁNH để phát cầu' : 'Bấm chuột để phát cầu', 3); MU()?.publier?.(true);
  }
  function vao(u, ben) { const s = cua(u); if (!s) { ctx.indice('Trận đấu vừa kết thúc.'); return; } if (!chuanBi(s.c)) return; van = { c: s.c, chu: false, hote: u, toi: -1, ben, vao: Math.round(gio()) }; bao('Đang vào đội…', '', 2); boQua.add(s.id); MU()?.publier?.(true); }
  function xemTran(c) { ctx.closeModal('htBox'); ctx.avant(); const P = ctx.P, [x, y] = DUNG[c]; P.pos = ctx.choTrong?.([x, y, 22 + ctx.EXT[2] + 2], 60) || [x, y, 60]; P.vel = [0, 0, 0]; P.eyeZ = P.pos[2]; P.yaw = c === 'keo' ? 90 : 140; P.pitch = 3; P.fly = false; }
  function thoat(im) { if (!van) return; const c = van.c; van = null; document.body.classList.remove('tt'); ctx.keys.clear(); ctx.khanGia(false); (c === 'keo' ? KEO : CAU).dong(); MU()?.publier?.(true); if (!im) ctx.reprendreSouris?.(); }
  function choiLai() { if (!van?.chu) return; const S0 = van.S, id = Math.round(gio()); if (van.c === 'keo') { const n = vanMoi(id, gio(), { n: S0.n, md: S0.md, toi: 0, uid: uidToi() }); n.r = S0.r; van.S = n; } else { const n = vanCau(id, { uid: uidToi(), md: S0.md }); n.u = S0.u; n.q = S0.q; van.S = n; } suc = 100; cham = {}; kBam = kBao = -1; dem = -1; $('ttCuoi').classList.remove('on'); $('ttBao').textContent = ''; }

  // ---------- bấm ----------
  function hanhDong() {
    ac = moAm(); const s = S(); if (!van || !s) return;
    if (van.c === 'cau') { const [f, r] = ctx.wish(); CAU.bam(f, r); return; }
    if (van.toi < 0 || s.ph !== 'keo') return; const q = (gio() - s.t0) / s.P, k = Math.round(q), e = Math.abs(q - k) * s.P / 1000; if (q < -.5) return;
    const o = KEO.doi()[van.toi].findIndex((_, i) => s.r[van.toi][i] === uidToi());
    if (k === kBam || e > HONG) { suc = Math.max(0, suc - 16); if (o >= 0) KEO.truotChan(van.toi, o); lucBao('Trượt chân! −sức', '#ff8a7a'); if (navigator.vibrate) navigator.vibrate(60); return; }
    kBam = k; const d = diemNhip(e), l = Math.round(d * (.5 + suc / 200)); cham[k] = l; suc = Math.min(100, suc + (d > 85 ? 1 : -3)); lucBao(d >= 95 ? `Tuyệt! ${l}` : d > 60 ? `Tốt ${l}` : `${q > k ? 'Hơi trễ' : 'Hơi sớm'} ${l}`, d >= 95 ? '#7dff8e' : d > 60 ? '#ffe27a' : '#ffb27a');
  }
  let tLuc = 0; function lucBao(t, mau) { const e = $('ttTieng'); e.textContent = t; e.style.color = mau; e.style.fontSize = '22px'; tLuc = .55; }
  addEventListener('pointerdown', e => { if (!van || e.button > 0 || e.target.closest?.('button,.mod,select,input,a,#ttMoi')) return; if (e.pointerType === 'touch' && van.c === 'cau' && e.clientX < innerWidth * .48) return; if (van.c === 'keo' || e.clientY > 0) hanhDong(); }, true);
  addEventListener('mousedown', e => { if (van && !e.target.closest?.('button,.mod,select,input,a')) e.stopPropagation(); }, true);
  function phim(e) {   // true : đã xử lí
    if (!van || e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.code)) return false;
    if (/^(Key[WASDZQ]|Arrow)/.test(e.code)) ctx.keys.add(e.code); else if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) hanhDong(); else if (e.code === 'KeyV' && !e.repeat) { REG.goc = (REG.goc + 1) % 2; luu(); } else if (e.code === 'Escape') thoat(); return true;
  }

  // ---------- chủ sân : nhận người vào ----------
  function nhanNguoi() {
    const M = MU(), s = van.S; if (!M?.R || van.rieng) return; const xin = []; for (const [u, a] of M.autres) { const t = a.d?.tt; if (t?.xem === M.uid && t.c === van.c) xin.push([u, t]); } xin.sort((a, b) => a[1].vao - b[1].vao);
    if (van.c === 'keo') { for (const d of s.r) for (let i = 0; i < d.length; i++) if (d[i] && d[i] !== M.uid && !xin.some(x => x[0] === d[i])) d[i] = 0;
      for (const [u, t] of xin) if (!s.r.flat().includes(u)) { let b = t.ben === 1 ? 1 : 0, i = s.r[b].indexOf(0); if (i < 0) { b = 1 - b; i = s.r[b].indexOf(0); } if (i >= 0) { s.r[b][i] = u; bao(`${tenCua(u)} vào đội ${DOI[b].ten.toLowerCase()}`, '', 2); } } }
    else { if (s.u[1] && !xin.some(x => x[0] === s.u[1])) { bao(`${tenCua(s.u[1])} đã ra về`, 'Máy chơi thay.', 3); s.u[1] = 0; } if (!s.u[1] && xin.length) { s.u[1] = xin[0][0]; s.d = [0, 0]; s.gb = 0; s.ph = 'giao'; s.cu = null; s.V = [0, 0]; bao(`${tenCua(s.u[1])} vào sân`, 'Ván mới, bạn giao cầu.', 3); $('ttCuoi').classList.remove('on'); } }
  }
  const chamCua = (u, h, k) => { if (u === uidToi()) return cham[k] ?? (kBao >= k ? 0 : null); const t = MU()?.autres.get(u)?.d?.tt, m = t && t.h === h && typeof t.s === 'string' ? t.s.split(',').find(x => x.startsWith(k + ':')) : null; return m ? kep(+m.split(':')[1] || 0, 0, 100) : null; };

  // ---------- hình ảnh, mỗi khung ----------
  const cam = { p: null, n: null }, _v = new THREE.Vector3(); let may = null;
  function datMay(c, p, n, dt) {   // p, n : mét trong sân ; camera đi êm
    if (!cam.p || cam.c !== c) { cam.p = p.clone(); cam.n = n.clone(); cam.c = c; } else { const k = 1 - Math.exp(-dt * 4); cam.p.lerp(p, k); cam.n.lerp(n, k); }
    const [cx, cy, cz] = SAN[c], d = _v.copy(cam.n).sub(cam.p); may = { p: [cx + cam.p.x * U, cy - cam.p.z * U, cz + cam.p.y * U], yaw: Math.atan2(-d.z, d.x) * 180 / Math.PI, pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180 / Math.PI };
  }
  const A = new THREE.Vector3(), B = new THREE.Vector3(), so = x => (x > 0 ? '+' : '') + x;
  function image(dt) {
    const M = MU(), gn = gio(); if (van?.chu) { const l = gn - Date.now(); if (lechGio !== null && Math.abs(l - lechGio) > 40 && van.S.t0) { van.S.t0 += l - lechGio; if (van.S.tn) van.S.tn += l - lechGio; } lechGio = l; }
    if (van && !van.chu) { const s = cua(van.hote); if (!s || s.c !== van.c) { tMat += dt; if (tMat > 4 || !M?.autres.has(van.hote)) { thoat(); ctx.indice('Chủ sân đã kết thúc trận đấu.', 4000); } } else { tMat = 0; if (van.id !== s.id) { van.id = s.id; cham = {}; kBam = kBao = -1; suc = 100; $('ttCuoi').classList.remove('on'); } van.toi = van.c === 'keo' ? s.r.findIndex(d => d?.includes(uidToi())) : s.u?.[1] === uidToi() ? 1 : -1; } }
    if (van?.chu) nhanNguoi();
    if (van && document.pointerLockElement) ctx.libererSouris();
    for (const [c, T] of [['keo', KEO], ['cau', CAU]]) {   // sân nào cũng vẽ : ván của mình, hoặc của người khác nếu đang nhìn gần
      const cuaToi = van?.c === c, h = cuaToi ? null : chuSan(c), s = cuaToi ? S() : h && ctx.AV.lib ? h[1] : null; if (cuaToi && !s) continue;
      const gan = cuaToi || Math.hypot(ctx.camPos.x - vtSan[c].x, ctx.camPos.z - vtSan[c].z) < (ctx.MOBILE ? 32 : 60) * U;
      if (c === 'keo') { if (cuaToi) keoCuaToi(s, gn, dt); else if (s && gan && s.ph === 'keo') tiengHo(s, gn, .35); KEO.image(dt, s, gn, gan); }
      else { CAU.cong.tuChay = REG.tuChay; if (cuaToi) { const [f, r] = ctx.wish(); CAU.cong.f = f; CAU.cong.r = r; } const kq = CAU.image(dt, s, gan, cuaToi ? { toi: van.toi, chu: van.chu } : { toi: -1, chu: false }, cuaToi && van.chu && s.u[1] ? M?.autres.get(s.u[1])?.d?.tt : null); if (cuaToi) cauCuaToi(s, kq, dt); }
    }
    if (tBao > 0 && (tBao -= dt) <= 0) $('ttBao').textContent = ''; may = null;
    if (van) { const s = S(); if (s) { const ta = ctx.camera.aspect, hf = Math.atan(Math.tan(ctx.camera.fov * Math.PI / 360) * ta), dung = ta < 1;
      if (van.c === 'keo') { const x = KEO.x, b = Math.max(0, van.toi), sg = b ? 1 : -1, dai = 1.5 + (s.n - 1) * 1.12; if ((REG.goc === 1) !== dung) datMay('keo', A.set(x + sg * (dai + 2.6), 2.7, 2.5), B.set(x - sg * 1.2, .8, 0), dt); else datMay('keo', A.set(x * .6, 2.3, kep((dai + 1.6) / Math.tan(hf), 4.6, 8.6)), B.set(x * .6, 1.05, 0), dt); }
      else { const b = Math.max(0, van.toi), sg = b ? -1 : 1, V = CAU.ng[b]?.V; if (V) { const z = V.pos.z * sg; if (REG.goc === 1) datMay('cau', A.set(V.pos.x * .9, 2, sg * Math.min(9.3, z + 2.3)), B.set(V.pos.x * .4, 1.2, -sg * 2.5), dt); else datMay('cau', A.set(V.pos.x * .5, dung ? 3.7 : 2.9, sg * Math.min(9.3, Math.max(6.6, z + 3.4))), B.set(V.pos.x * .3, dung ? .7 : 1, -sg * 1.2), dt); } } } } else cam.p = null;
  }
  function tiengHo(s, gn, v) {   // trống và tiếng hô đặt trước đúng nhịp
    if (!ac || s.ph !== 'keo') return; const q = (gn + 110 - s.t0) / s.P, k = Math.floor(q * 2); if (k === tHo) return; tHo = k; if (k < -2) return;
    const t = ac.currentTime + Math.max(0, (s.t0 + k * s.P / 2 - gn) / 1000); if (k % 2 === 0) { trong(t, .8 * v); ho(t, true, .38, .5 * v); } else { trong(t, .35 * v); ho(t, false, Math.min(.5, s.P / 2400), .3 * v); }
  }
  function keoCuaToi(s, gn, dt) {
    if (van.chu) { if (chuTri(s, gn, chamCua, u => u === uidToi() || !!M_(u))) MU()?.publier?.(true); }
    tiengHo(s, gn, 1); const b = van.toi, q = (gn - s.t0) / s.P;
    if (b >= 0 && s.ph === 'keo') { const k = Math.floor(q - HONG * 1000 / s.P); if (k > kBao && k >= 0) { kBao = k; if (cham[k] == null) { cham[k] = 0; suc = Math.min(100, suc + 7); } } }
    // chữ lớn
    const ph = s.ph + s.hiep; if (ph !== phCu) { phCu = ph; if (s.ph === 'keo') { cham = {}; kBam = kBao = -1; dem = -1; suc = 100; $('ttCuoi').classList.remove('on'); } else { coi(.9); const t = b < 0 ? `Đội ${DOI[s.th].ten} thắng` : s.th === b ? (s.ph === 'het' ? '🏆 Đội bạn vô địch!' : 'Đội bạn thắng hiệp này!') : s.ph === 'het' ? 'Đội bạn thua rồi' : 'Thua hiệp này'; bao(t, s.ph === 'het' ? `Tỉ số ${s.d[0]} – ${s.d[1]}` : `Hiệp ${s.hiep + 1} sắp bắt đầu, nhịp nhanh hơn`, s.ph === 'het' ? 1e9 : 4.5); ctx.reo(6); AM.voTay(5, .5); AM.reo(2.4, .1); if (s.ph === 'het') cuoi(); } }
    if (s.ph === 'keo' && q < 0) { const n = Math.ceil((s.t0 - gn) / 1000); if (n !== dem) { dem = n; if (n > 3) bao(`Hiệp ${s.hiep}`, `Bấm đúng tiếng « TA! »: ${matchMedia('(pointer:coarse)').matches ? 'chạm màn hình' : 'phím cách hoặc chuột'}`, 3); else if (n > 0) bao(String(n), 'Bấm đúng tiếng « TA! »', 1.2); } } else if (dem > -9 && s.ph === 'keo') { dem = -9; coi(.45); bao('Kéo!', '', .9); }
    // bảng trên
    const [ea, ed, eb] = $('ttDiem').children; dat(ea, `Đỏ${b === 0 ? ' (bạn)' : ''}`); dat(ed, `${s.d[0]} – ${s.d[1]}`); dat(eb, `Xanh${b === 1 ? ' (bạn)' : ''}`); $('ttDay').firstElementChild.style.left = `${50 + kep(KEO.x / THANG, -1, 1) * 46}%`;
    const [la, lb] = $('ttLuc').children; dat(la, s.k >= 0 ? `Lực ${Math.round(s.f[0] * 100)}` : 'Lực'); dat(lb, s.k >= 0 ? `Lực ${Math.round(s.f[1] * 100)}` : 'Lực');
    // vòng nhịp : vòng trắng khép vào vòng vàng đúng tiếng « ta »
    const u = q - Math.floor(q), chay = s.ph === 'keo' && q > -1.2, v = chay ? 1 + (1 - u) * 1.15 : 1; $('ttNhip').style.opacity = s.ph === 'keo' ? 1 : .25; $('ttVong').style.transform = `scale(${v.toFixed(3)})`; $('ttVong').style.opacity = chay ? (u > .12 ? .35 + .65 * u : .9 - u * 5) : 0; $('ttDich').style.background = chay && (u < .1 || u > .95) ? '#ffd23ccc' : '#0007';
    if (tLuc > 0) tLuc -= dt; else { const e = $('ttTieng'); e.style.color = '#fff'; e.style.fontSize = '34px'; dat(e, !chay ? '' : u < .28 ? 'TA!' : u > .5 ? 'DÔ…' : ''); }
    const i = $('ttSuc').firstElementChild; i.style.width = suc + '%'; i.style.background = suc > 55 ? '#55d66b' : suc > 28 ? '#ffc93c' : '#ff6a55';
  }
  const M_ = u => MU()?.autres.get(u)?.d, dat = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  function cuoi() { $('ttCuoi').classList.add('on'); $('ttLai').style.display = van.chu ? '' : 'none'; if (!van.chu) setTimeout(() => {}, 0); }
  function cauCuaToi(s, kq, dt) {
    if (!kq) return; const b = van.toi; if (kq.bao != null) roi = kq.bao; const d = CAU.layDanh(); if (d) { if (!van.chu) tinCuoi = d; MU()?.publier?.(true); } if (kq.bao != null && kGui !== 'r' + kq.bao) { kGui = 'r' + kq.bao; MU()?.publier?.(true); }
    const s1 = CAU.S || s, [ea, ed, eb] = $('ttDiem').children, ten = i => (i === b ? 'Bạn' : s.u[i] ? tenCua(s.u[i]) : 'Máy'); dat(ea, ten(0) + (s1.gb === 0 ? ' •' : '')); dat(ed, `${s.d[0]} – ${s.d[1]}`); dat(eb, (s1.gb === 1 ? '• ' : '') + ten(1)); $('ttDanh').classList.toggle('dep', kq.dep > .6 || (s1.ph === 'giao' && s1.gb === b));
    const ph = s1.ph + s.d.join(); if (ph !== phCu) { const cu = phCu; phCu = ph; if (van.chu) MU()?.publier?.(true);
      if (s1.ph === 'diem') { const duoc = s.th === b; bao(b < 0 ? 'Hết cầu' : duoc ? 'Được điểm!' : 'Mất điểm', `Cầu ${s.ly}`, 2.2); if (duoc) { ctx.reo(2.5); AM.voTay(2.2, .35); } }
      else if (s1.ph === 'giao' && cu) { if (s1.gb === b) bao('Bạn giao cầu', matchMedia('(pointer:coarse)').matches ? 'Bấm ĐÁNH' : 'Bấm chuột hoặc phím cách', 1.8); else bao(`${ten(s1.gb)} giao cầu`, '', 1.4); }
      else if (s1.ph === 'het') { coi(.9); bao(b < 0 ? 'Hết trận' : s.th === b ? '🏆 Bạn thắng!' : 'Bạn thua rồi', `Tỉ số ${s.d[0]} – ${s.d[1]}`, 1e9); ctx.reo(6); AM.voTay(5, .5); cuoi(); } }
  }

  // ---------- mời người khác trong trường ----------
  const boQua = new Set(); let dangMoi = 0, hienTu = 0, dsCu = '';
  const nutVao = (s, u) => (s.c === 'keo' ? [0, 1].filter(b => s.r?.[b]?.some(x => !x)).map(b => [`Vào đội ${DOI[b].ten.toLowerCase()}`, () => vao(u, b)]) : s.u?.[1] ? [] : [['Vào đánh', () => vao(u, 1)]]);
  const dong = (u, s) => { const h = document.createElement('div'), t = document.createElement('span'); t.textContent = `${TEN[s.c][0]} ${tenCua(u)} đang chơi ${TEN[s.c][1]} ở sân trường.`; h.append(t); for (const [n, f, g] of [...nutVao(s, u), ['Ra xem', () => { boQua.add(s.id); $('ttMoi').classList.remove('on'); xemTran(s.c); }, 1]]) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; if (g) b.className = 'ghost'; b.addEventListener('click', () => { boQua.add(s.id); $('ttMoi').classList.remove('on'); f(); }); h.append(b); } return h; };
  setInterval(() => {
    const L = []; for (const u of MU()?.autres.keys() || []) { const s = cua(u); if (s) L.push([u, s]); } const j = JSON.stringify(L.map(([u, s]) => [u, s.id, tenCua(u), s.r, s.u])); if (j !== dsCu) { dsCu = j; $('ttDang').replaceChildren(...L.map(x => dong(...x))); dangMoi = 0; }
    const d = !van && ctx.ranh() ? L.find(([, s]) => !boQua.has(s.id)) : null; if (!d) { $('ttMoi').classList.remove('on'); dangMoi = 0; return; }
    if (dangMoi !== d[1].id) { dangMoi = d[1].id; hienTu = performance.now(); const h = dong(...d), k = document.createElement('button'); k.type = 'button'; k.className = 'ghost'; k.textContent = 'Để sau'; k.addEventListener('click', () => { boQua.add(d[1].id); $('ttMoi').classList.remove('on'); ctx.indice('Muốn vào sau: ☰, Game, Hội thao.', 3500); }); $('ttMoi').replaceChildren(...h.childNodes, k); }
    $('ttMoi').classList.add('on'); if (performance.now() - hienTu > 45000) boQua.add(d[1].id);
  }, 400);
  const guiS = () => Object.entries(cham).slice(-5).map(([k, d]) => k + ':' + d).join(',');
  window.__tt = {
    tin() { if (!van) return null; if (van.chu) return van.rieng ? { r: 1 } : JSON.parse(JSON.stringify(van.S)); const s = cua(van.hote), V = CAU.ng[1]?.V.pos; return { xem: van.hote, c: van.c, vao: van.vao, ...(van.c === 'keo' ? { ben: van.ben, h: s?.hiep || 0, s: guiS() } : { V: V && van.toi === 1 ? [Math.round(V.x * 100) / 100, Math.round(V.z * 100) / 100] : null, cu: tinCuoi, roi }) }; },
    an: uid => { const t = MU()?.autres.get(uid)?.d?.tt; return !!t && (!!t.xem || !!TEN[t.c]); },
  };
  return { batDau, vao, thoat, image, phim, KEO, CAU, hanhDong, S, REG, get van() { return van; }, get suc() { return suc; }, get cham() { return cham; }, get khoa() { return !!van; }, get may() { return van ? may : null; }, get giauToi() { return !!van; } };
}
