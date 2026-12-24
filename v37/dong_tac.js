// v33 (anh LE) : 💃 Động tác — 97 động tác có sẵn của Tripo (vẫy tay, nhảy múa, ngồi, chống đẩy…).
// Bấm một động tác : nhân vật làm động tác đó (tự chuyển sang nhìn sau lưng để thấy mình), người khác trong trường cũng thấy.
// Đi, chạy hay nhảy thì động tác dừng. Động tác một lần (chào, cúi…) làm xong tự trở về.
const NHOM = [
  ['👋 Chào hỏi', 'wave_goodbye_01 Vẫy tay|wave_goodbye_02 Vẫy tay 2|greet_01 Chào|greet_02 Chào 2|greet_03 Chào 3|greet_04 Chào 4|bow Cúi chào|hug Ôm|agree Gật đầu|heart_pose Bắn tim|clap Vỗ tay|cheer Cổ vũ'],
  ['💃 Nhảy múa, hát', 'dance_01 Điệu nhảy 1|dance_02 Điệu nhảy 2|dance_03 Điệu nhảy 3|dance_04 Điệu nhảy 4|dance_05 Điệu nhảy 5|dance_06 Điệu nhảy 6|sing_01 Hát 1|sing_02 Hát 2|sing_03 Hát 3|sing_04 Hát 4|freaky Điệu lạ|swagger Đi nghênh ngang|flip Lộn nhào'],
  ['😀 Cảm xúc', 'laugh_01 Cười|laugh_02 Cười 2|victory_celebration Ăn mừng|angry_01 Tức giận|angry_02 Tức giận 2|angry_03 Tức giận 3|complain_01 Phàn nàn|complain_02 Phàn nàn 2|frustrated_01 Bực bội|frustrated_02 Bực bội 2|sob Thút thít|cry Khóc|depressed Buồn chán|defeat_02 Thất vọng|defeat_03 Thất vọng 2|scared_01 Sợ hãi|scared_02 Sợ hãi 2|afraid Lo sợ|frightened Hoảng hốt|scratch Gãi đầu|look_around Nhìn quanh|fold_arms Khoanh tay|wait Chờ đợi|standing_relax Đứng thư giãn'],
  ['⚽ Thể thao', 'warm_up Khởi động|press-up Chống đẩy|cross_body_crunch Gập bụng|jump_rope_01 Nhảy dây|jump_rope_02 Nhảy dây 2|football_pass Chuyền bóng|football_catch Đỡ bóng|football_save Thủ môn bắt bóng|dribble Dẫn bóng rổ|crossover_dribble Đổi tay dẫn bóng|basketball_shot Ném rổ|volleyball Bóng chuyền|golf Đánh golf|pitch_baseball Ném bóng chày|box_01 Đấm bốc|box_02 Đấm bốc 2|box_03 Đấm bốc 3|front_kick_01 Đá thẳng|front_kick_02 Đá thẳng 2|swim Bơi|surf Lướt sóng|dive Bổ nhào|climb Leo trèo|lift_heavy Nâng vật nặng'],
  ['🎮 Việc khác', 'sit Ngồi|play_mobile_game Chơi game điện thoại|play_video_game Chơi điện tử|make_a_call_01 Gọi điện|make_a_call_02 Gọi điện 2|dig Đào đất|shovel Xúc đất|chop Chặt củi|cast_a_spell Làm phép|slash Chém kiếm|shoot Bắn|fire Khai hỏa|turn Quay người|run_upstairs Chạy lên cầu thang|jump_down Nhảy xuống|flee_01 Bỏ chạy|flee_02 Bỏ chạy 2'],
  ['🤕 Bị trúng', 'hit_to_head Trúng đầu|hit_to_body_01 Trúng người|hit_to_body_02 Trúng người 2|hit_to_side Trúng bên hông|hit_to_stomach Trúng bụng|hurt Đau|fall Ngã'],
].map(([t, s]) => [t, s.split('|').map(x => { const i = x.indexOf(' '); return [x.slice(0, i), x.slice(i + 1)]; })]);
export const DANH_SACH = NHOM;

const $ = id => document.getElementById(id);
let soLan = 0, nhan = null, vue3Cu = null;
const G = () => window.__game;
function lam(ten) {
  const p = G()?.AV?.p; if (!p) return;
  if (!ten) { p.dongTac(null); nhan = null; return; }
  if (!G().AV.vue3) { vue3Cu = false; G().setVue3(true); }   // nhìn sau lưng để thấy mình
  if (p.dongTacHienTai === ten) p.dongTac(null);   // bấm lại : làm lại từ đầu
  p.dongTac(ten); nhan = ten + '#' + (++soLan);
}
// cho multi.js : động tác đang làm ("tên#lần"), null nếu không
window.__dongTac = () => {
  const p = G()?.AV?.p; const ht = p?.dongTacHienTai;
  if (!ht) {
    if (nhan) { nhan = null; if (vue3Cu === false) { vue3Cu = null; G().setVue3(false); } }
    return null;
  }
  return nhan && nhan.startsWith(ht + '#') ? nhan : (nhan = ht + '#' + (++soLan));
};
setInterval(() => window.__dongTac(), 250);   // trở về nhìn bằng mắt khi động tác xong, cả khi không có mạng

// ---------- bảng chọn ----------
const box = document.createElement('div'); box.id = 'dtp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Động tác');
box.innerHTML = '<div class="dtTop"><h3>💃 Động tác</h3><button type="button" class="dtStop">⏹ Thôi</button><button type="button" class="dtX" aria-label="Đóng">✕</button></div><p class="dtNote">Đi, chạy hay nhảy là thôi động tác. Mọi người trong trường đều thấy.</p>' +
  NHOM.map(([t, ds]) => `<h4>${t}</h4><div class="dtG">${ds.map(([k, v]) => `<button type="button" data-dt="${k}">${v}</button>`).join('')}</div>`).join('');
document.body.appendChild(box);
const st = document.createElement('style');
st.textContent = `#dtp{position:fixed;z-index:8;left:12px;bottom:68px;width:min(420px,calc(100% - 24px));max-height:calc(100dvh - 90px);overflow:auto;display:none;background:rgba(20,16,14,.95);border-top:4px solid var(--yel,#f2c14e);border-radius:10px;padding:10px 12px;box-shadow:0 8px 30px rgba(0,0,0,.5);color:#fff;font:15px system-ui,sans-serif}
#dtp.mo{display:block}#dtp .dtTop{display:flex;align-items:center;gap:8px;position:sticky;top:-10px;background:rgba(20,16,14,.98);padding:4px 0}#dtp h3{margin:0;flex:1;font-size:18px}
#dtp h4{margin:10px 0 6px;font-size:14px;opacity:.85}#dtp .dtNote{margin:2px 0 4px;font-size:13px;opacity:.7}
#dtp .dtG{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px}
#dtp button{min-height:40px;padding:6px 8px;border:0;border-radius:8px;background:#3a2f2a;color:#fff;font-size:14px;cursor:pointer;text-align:left}
#dtp button:hover{background:#54433b}#dtp button.on{background:#7a5a20;outline:2px solid var(--yel,#f2c14e)}#dtp .dtStop,#dtp .dtX{text-align:center}
body.dc #dtp,body.ct #dtp,body.cb #dtp{display:none!important}`;
document.head.appendChild(st);
const dong = () => { box.classList.remove('mo'); };
export function moDongTac() {
  box.classList.toggle('mo');
  if (box.classList.contains('mo') && document.pointerLockElement) document.exitPointerLock();
}
box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('dtX')) { dong(); return; }
  if (b.classList.contains('dtStop')) { lam(null); return; }
  if (b.dataset.dt) lam(b.dataset.dt);
});
setInterval(() => {   // nút sáng = động tác đang làm
  if (!box.classList.contains('mo')) return;
  const ht = G()?.AV?.p?.dongTacHienTai;
  for (const b of box.querySelectorAll('[data-dt]')) b.classList.toggle('on', b.dataset.dt === ht);
}, 300);
addEventListener('keydown', e => {
  if (e.code === 'Escape' && box.classList.contains('mo')) dong();
  if (e.code === 'KeyN' && !e.repeat && !e.defaultPrevented && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !document.body.classList.contains('cb')) moDongTac();
});
$('btnDongTac')?.addEventListener('click', moDongTac);
