// v30 (anh LE) : gameshow « Đêm hội tri thức » trên sân khấu trường, bốn ghế thi : tối đa bốn người ở các máy khác nhau, ghế trống thì máy chơi.
// Người mở chương trình giữ luật, giờ và điểm ; người thi ở xa nhận câu hỏi (dangHoi) và gửi lại câu trả lời qua sk_chung.js.
// Vòng 1 Khởi động : cả bốn cùng trả lời. Vòng 2 Ô chữ : quay bánh xe, đoán chữ cái. Vòng 3 Về đích : tự chọn mức điểm.
// Luật, câu hỏi (cau_hoi.json) và hình ảnh là của mình. S : đồ nghề do san_khau.js đưa.
import * as THREE from 'three';

const tron = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mot = a => a[Math.random() * a.length | 0];
export const goc = ch => (ch === 'Đ' ? 'Đ' : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));   // chữ cái không dấu ; Đ tính riêng
const chuan = t => [...t.toUpperCase().normalize('NFC')].map(goc).join('').replace(/Đ/g, 'D').replace(/[^A-Z0-9]/g, '');
const CHU = [...'ABCDĐEGHIKLMNOPQRSTUVXY'];
const NGUYEN = 'AEIOUY', HAY = [...'NHTGCIAOUMLĐBKVRSDEYPXQ'];
// bánh xe : 12 ô ; số = điểm cho mỗi chữ
const O_XE = [10, 30, 'MẤT LƯỢT', 20, 15, 50, 10, 'THÊM LƯỢT', 25, 'MẤT ĐIỂM', 20, 40];
const MAU_XE = ['#d9413a', '#2f8f6a', '#333a44', '#e8a428', '#3b7fd0', '#b53ea0', '#d9413a', '#1fa3a3', '#e8a428', '#111418', '#3b7fd0', '#2f8f6a'];
let kho = null;
const docXem = s => { try { const x = JSON.parse(s.g); return Array.isArray(x?.d) && Array.isArray(x.q) ? x : null; } catch { return null; } };

export async function chayDoVui(S, o = {}) {
  const { $, cho, kiem, noi, khan, den, AM, may, H2T, CHO } = S, V = S.V, l = S.luot;
  kho ||= await fetch('cau_hoi.json').then(r => r.json()); kiem(l);
  const ho = window.hoSo?.lire?.() || {}, tenToi = (ho.ten || 'Bạn').slice(0, 14);
  let X = o.xem ? docXem(o.xem()) : null;   // o.xem : chỉ ngồi xem ván của người khác (sk_chung.js)
  const GHE = [CHO.toi, ...CHO.doi], nu = { corps: 'fille3', tete: 'fille3', haut: 'fille3', bas: 'fille3', chaussures: 'fille3', taille: 1.58 }, nam = { corps: 'ban1', tete: 'ban1', haut: 'ban1', bas: 'ban1', chaussures: 'ban1', taille: 1.7 };
  const MAY = [{ ten: 'Minh', gioi: 0.62, cfg: nam }, { ten: 'Hương', gioi: 0.7, cfg: nu }, { ten: 'Tuấn', gioi: 0.58, cfg: { ...nam, corps: 'ban3', tete: 'ban3', haut: 'ban3', bas: 'ban3', chaussures: 'ban3', taille: 1.66 } }];   // máy ngồi ghế trống
  const TS = [{ ten: X?.d?.[0]?.[0] || tenToi, diem: 0, toi: !o.xem, mau: 0, may: MAY[0] }, ...MAY.map((m, i) => ({ ten: m.ten, diem: 0, uid: null, mau: i + 1, may: m }))];

  // ---------- đồ trên sân khấu : ba bục, bánh xe, pháo giấy, màn hình riêng khi đeo kính ----------
  const nhom = new THREE.Group(); S.nhom.add(nhom); const bo = [];
  const bang = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; bo.push(t); return { cv, g: cv.getContext('2d'), t }; };
  const basic = p => { const m = new THREE.MeshBasicMaterial({ ...p }); S.ctx.patchPost?.(m); bo.push(m); return m; };
  const matBuc = new THREE.MeshLambertMaterial({ color: 0x2a3f8c }); bo.push(matBuc);
  const gBuc = new THREE.BoxGeometry(17, 40, 34), gMat = new THREE.BoxGeometry(21, 2, 38), gBang = new THREE.PlaneGeometry(32, 26); bo.push(gBuc, gMat, gBang);
  TS.forEach((t, i) => { const c = GHE[i], G = new THREE.Group(); G.position.copy(H2T(c[0] - 25, c[1], 40)); t.bang = bang(256, 208);
    const b = new THREE.Mesh(gBuc, matBuc), m = new THREE.Mesh(gMat, matBuc), a = new THREE.Mesh(gBang, basic({ map: t.bang.t })), a2 = a.clone(); b.position.y = 20; m.position.y = 41; a.position.set(-8.7, 22, 0); a.rotation.y = -Math.PI / 2; a2.position.set(8.7, 22, 0); a2.rotation.y = Math.PI / 2; G.add(b, m, a, a2); nhom.add(G); });
  const veBuc = t => { const { g, t: tx } = t.bang; g.fillStyle = ['#8a5410', '#174f94', '#93264a', '#1d6b45'][t.mau]; g.fillRect(0, 0, 256, 208); g.strokeStyle = '#ffd23c'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 196); g.textAlign = 'center'; g.fillStyle = '#fff'; let s = 44; do g.font = `800 ${s--}px "Be Vietnam Pro", sans-serif`; while (g.measureText(t.ten).width > 220); g.fillText(t.ten, 128, 62); g.fillStyle = '#ffd23c'; g.font = '800 104px "Be Vietnam Pro", sans-serif'; g.fillText(t.diem, 128, 170); tx.needsUpdate = true; };
  // bánh xe : quay quanh trục nhìn về phía người chơi và khán giả
  const xe = new THREE.Group(), dia = new THREE.Group(); { const b = bang(1024, 1024), g = b.g; g.translate(512, 512);
    O_XE.forEach((x, i) => { const a = Math.PI * 2 / 12; g.save(); g.rotate(i * a); g.fillStyle = MAU_XE[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 505, -a / 2, a / 2); g.fill(); g.strokeStyle = '#ffe9b0'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = `800 ${typeof x === 'number' ? 104 : 52}px "Be Vietnam Pro", sans-serif`; g.fillText(x, 480, 4); g.restore(); });
    g.fillStyle = '#f0d9a0'; g.beginPath(); g.arc(0, 0, 105, 0, 7); g.fill(); g.strokeStyle = '#a8843c'; g.lineWidth = 3; for (let r = 18; r < 105; r += 17) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    const mat = basic({ map: b.t }), gd = new THREE.CircleGeometry(40, 48), gv = new THREE.TorusGeometry(40.5, 1.6, 8, 48), mv = new THREE.MeshLambertMaterial({ color: 0xd8b04a }), gc = new THREE.CylinderGeometry(2, 3.4, 58, 8), gm = new THREE.ConeGeometry(4, 11, 4); bo.push(gd, gv, mv, gc, gm);
    dia.add(new THREE.Mesh(gd, mat), new THREE.Mesh(gv, mv)); const chan = new THREE.Mesh(gc, mv), kim = new THREE.Mesh(gm, basic({ color: 0xff3020 })); chan.position.set(0, -34, -4); kim.position.set(0, 44, 2); kim.rotation.x = Math.PI; xe.add(dia, chan, kim); }
  xe.position.copy(H2T(-128, 742, 103)); xe.rotation.y = 122 * Math.PI / 180 + Math.PI / 2; xe.visible = false; nhom.add(xe);
  // pháo giấy
  const N = 170, gG = new THREE.PlaneGeometry(3.4, 2), mG = basic({ side: THREE.DoubleSide }), giay = new THREE.InstancedMesh(gG, mG, N), hat = Array.from({ length: N }, () => ({})), _o = new THREE.Object3D(), _c = new THREE.Color(); bo.push(gG); giay.visible = false; giay.frustumCulled = false; nhom.add(giay);
  for (let i = 0; i < N; i++) giay.setColorAt(i, _c.setHSL(i * 0.137 % 1, 0.9, 0.6)); let tGiay = 0;
  const phaoGiay = () => { phao++; tGiay = 9; giay.visible = true; for (const h of hat) Object.assign(h, { x: -320 + Math.random() * 230, y: 430 + Math.random() * 660, z: 285 + Math.random() * 130, v: 26 + Math.random() * 26, a: Math.random() * 6, w: 2 + Math.random() * 5 }); };
  // màn hình riêng khi đeo kính (giao diện HTML không hiện trong kính)
  const gK = new THREE.PlaneGeometry(76, 43), kinh = new THREE.Mesh(gK, basic({ map: S.phong.tex, depthTest: false, transparent: true })); bo.push(gK); kinh.renderOrder = 20; kinh.position.copy(H2T(CHO.toi[0] - 46, CHO.toi[1] - 50, 76)); kinh.rotation.set(-0.42, (228 - 90) * Math.PI / 180, 0, 'YXZ'); nhom.add(kinh);
  // ghế bên kia sân khấu : quay bánh xe và màn hình nhỏ về phía mình
  const quayMat = g => { const kia = g === 1 || g === 2, c = GHE[g] || GHE[0]; xe.rotation.y = (kia ? 238 : 122) * Math.PI / 180 + Math.PI / 2; kinh.position.copy(H2T(c[0] - 46, c[1] + (kia ? 50 : -50), 76)); kinh.rotation.set(-0.42, ((kia ? 132 : 228) - 90) * Math.PI / 180, 0, 'YXZ'); };
  let quay = null;
  V.trongVong = dt => {
    if (!o.xem && (tGhe -= dt) < 0) { tGhe = 0.3; xepGhe(); }
    kinh.visible = (!o.xem || S.dangChoi()) && !!(S.ctx.vr.on || S.ctx.vr.cb);
    if (quay) { quay.t += dt; const u = Math.min(1, quay.t / quay.d), e = 1 - (1 - u) ** 3, a = quay.a + (quay.b - quay.a) * e, k = Math.floor(a / (Math.PI / 6) + 0.5); if (k !== quay.k) { quay.k = k; AM.nonQuay(); } dia.rotation.z = a; if (u >= 1) quay = null; }
    if (tGiay > 0) { tGiay -= dt; giay.visible = tGiay > 0; hat.forEach((h, i) => { h.z -= h.v * dt; h.a += h.w * dt; if (h.z < 42) { h.z = 42; h.w = 0; } _o.position.copy(H2T(h.x + Math.sin(h.a) * 4, h.y, h.z)); _o.rotation.set(h.a, h.a * 0.7, 0); _o.updateMatrix(); giay.setMatrixAt(i, _o.matrix); }); giay.instanceMatrix.needsUpdate = true; }
  };
  let lanQuay = 0, phao = 0; V.guiDi = () => ({ d: TS.map((t, i) => [t.ten, t.diem, t.uid || (i ? 0 : S.uid() || 0)]), a: luotNay, h: dangHoi, s: +sanh, cho: sanh ? TS.filter((t, i) => i && !t.uid).length : 0, q: [lanQuay, quay ? quay.b : dia.rotation.z], xe: +xe.visible, ph: phao });
  V.donVong = () => { S.nhom.remove(nhom); giay.dispose(); for (const x of bo) x.dispose(); V.trongVong = V.donVong = V.guiDi = null; S.phim = null; };

  // ---------- bốn ghế : người thật hoặc máy ----------
  const nguoi = t => !!(t.toi || t.uid), nhieu = () => TS.filter(nguoi).length > 1, goi = t => (t.toi && !nhieu() ? 'bạn' : t.ten), Goi = t => (t.toi && !nhieu() ? 'Bạn' : t.ten);
  const capNv = () => TS.forEach((t, i) => { if (!i) return; if (!t.uid && !t.nv) t.nv = S.themNguoi(t.may.cfg, GHE[i], 180); else if (t.uid && t.nv) { S.boNguoi(t.nv); t.nv = null; } });
  let sanh = false, luotNay = -1, dangHoi = null, soHoi = Math.floor(S.gio()), tGhe = 0;
  const veDiem = (luotAi = null) => { luotNay = luotAi ? TS.indexOf(luotAi) : -1; veThe(); };
  function veThe() { const d = $('skDiem'); d.textContent = ''; TS.forEach((t, i) => { const s = document.createElement('span'), b = document.createElement('b'); s.textContent = (i === luotNay ? '▸ ' : '') + (nguoi(t) || o.xem && !i ? '' : '🤖 ') + t.ten; b.textContent = t.diem; s.append(b); if (t.toi || (o.xem && t.uid && t.uid === S.uid())) s.className = 'toi'; d.append(s); veBuc(t); }); }
  const cong = (t, d) => { t.diem = Math.max(0, t.diem + d); veDiem(); };
  // người mở : xếp người xin chơi vào ghế trống (chỉ khi còn ở phòng chờ) ; ai rời đi thì máy chơi thay
  function xepGhe() {
    const L = S.xinChoi(); let doi = false;
    TS.forEach((t, i) => { if (i && t.uid && !L.some(x => x.uid === t.uid)) { if (!sanh) S.ctx.indice(`${t.ten} đã rời cuộc thi, máy chơi thay.`, 4000); t.uid = null; t.ten = t.may.ten; doi = true; } });
    if (sanh) for (const x of L) if (!TS.some(t => t.uid === x.uid)) { const t = TS.find((t, i) => i && !t.uid); if (!t) break; t.uid = x.uid; t.ten = x.ten.slice(0, 14); AM.dung(); doi = true; }
    if (doi) { capNv(); veThe(); }
  }

  // ---------- bảng câu hỏi bên dưới ----------
  const cau = t => { $('skCau').textContent = t || ''; $('skCau').style.display = t ? 'block' : 'none'; };
  const gio = (con, tong) => { const G = $('skGio'); G.style.display = tong ? 'block' : 'none'; if (tong) { G.firstElementChild.style.width = Math.max(0, con / tong * 100) + '%'; G.classList.toggle('gap', con < 5); } };
  const don = () => { cau(''); $('skTl').textContent = ''; $('skNut').textContent = ''; $('skO').style.display = 'none'; gio(0, 0); S.phim = null; };
  const nut = (chu, f, lop = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = chu; b.className = lop; b.addEventListener('click', f); return b; };
  const veO = (C, mo) => { const O = $('skO'); O.style.display = 'flex'; O.textContent = ''; let w = document.createElement('span'); C.forEach((c, i) => { if (c === ' ') { O.append(w); w = document.createElement('span'); return; } const e = document.createElement('i'); if (mo[i]) { e.className = 'mo'; e.textContent = c; } w.append(e); }); O.append(w); };
  // hiện một câu hỏi : h = { kieu: 'abcd' | 'nut' | 'chu' | 'go', ds, da, cau } ; tra(câu trả lời) ; tra = null : chỉ xem, không bấm được
  function hienHoi(h, tra) {
    const N_ = $('skNut'), ds = (Array.isArray(h.ds) ? h.ds : []).slice(0, 6).map(x => String(x).slice(0, 160)); N_.textContent = ''; $('skTl').textContent = ''; S.phim = null; let xong = false;
    const gui = c => { if (xong || !tra) return; xong = true; S.phim = null; if (h.kieu === 'abcd') B[c].classList.add('chon'); else N_.textContent = ''; AM.bam(); tra(c); };
    let B = [];
    if (h.kieu === 'abcd') { cau(String(h.cau || '').slice(0, 400)); B = ds.map((t, i) => { const b = nut('', () => gui(i)), k = document.createElement('b'); k.textContent = 'ABCD'[i]; b.append(k, t); b.disabled = !tra; $('skTl').append(b); return b; });
      if (tra) S.phim = e => { const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code), c = 'ABCD'.indexOf(e.code.slice(3)); if (n) { gui(n[1] - 1); return true; } if (/^Key[ABCD]$/.test(e.code) && c >= 0) { gui(c); return true; } return false; }; }
    else if (!tra) return { B, dong() {} };
    else if (h.kieu === 'nut') { ds.forEach((t, i) => N_.append(nut(t, () => gui(i)))); S.phim = e => { const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] || 0); if (n && n <= ds.length) { gui(n - 1); return true; } return false; }; }
    else if (h.kieu === 'chu') { const da = new Set(h.da || []); for (const c of CHU) { const b = nut(c, () => gui(c), 'chu'); b.disabled = da.has(c); N_.append(b); }
      S.phim = e => { const m = /^Key([A-Z])$/.exec(e.code); if (!m) return false; let c = m[1]; if (c === 'D' && da.has('D') && !da.has('Đ')) c = 'Đ'; if (CHU.includes(c) && !da.has(c)) gui(c); return true; }; }
    else if (h.kieu === 'go') { const i = document.createElement('input'); i.type = 'text'; i.placeholder = 'Gõ cả ô chữ, có dấu hay không đều được'; i.autocomplete = 'off'; i.maxLength = 60; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && i.value.trim()) gui(i.value); }); N_.append(i, nut('Trả lời', () => { if (i.value.trim()) gui(i.value); })); i.focus(); }
    return { B, dong() { S.phim = null; xong = true; if (h.kieu === 'abcd') for (const b of B) b.disabled = true; else N_.textContent = ''; } };
  }
  // hỏi một hay nhiều người thi (mình, người ở máy khác) ; them(giây, kq) : máy trả lời ; trả về Map người → { c, luc } | null
  async function hoiNguoi(h, ai, { giay = 0, them } = {}) {
    const kq = new Map(), t0 = S.tg, xa = ai.filter(t => t.uid && !t.toi), toi = ai.find(t => t.toi), k = ++soHoi; let cu = 99;
    dangHoi = { ...h, k, ai: xa.map(t => t.uid), giay, t: Math.round(S.gio()) }; $('skNoi').textContent = (toi ? h.loi : h.loiKhac || h.loi) || '';
    const H = hienHoi(h, toi ? c => { kq.set(toi, { c, luc: S.tg - t0 }); } : null);
    try {
      for (;;) {
        const s = S.tg - t0;
        if (giay) { gio(giay - s, giay); const c = Math.ceil(giay - s); if (c < cu) { cu = c; if (c > 0 && c < giay) AM.tich(c < 5); } }
        for (const t of xa) if (!kq.has(t)) { if (!t.uid) kq.set(t, null); else { const r = S.traLoi(t.uid); if (r?.k === k) kq.set(t, { c: r.c, luc: Math.min(s, Math.max(0.2, +r.luc || s)) }); } }
        them?.(s, kq); if (ai.every(t => kq.has(t))) break;
        if (giay && s > giay + (xa.some(t => !kq.has(t)) ? 1.5 : 0)) break;   // máy ở xa : thêm chút thời gian cho mạng
        await cho(0.05); kiem(l);
      }
    } finally { dangHoi = null; if (l === S.luot) { H.dong(); gio(0, 0); } }
    kq.B = H.B; return kq;
  }
  const chon = async (t, ds, { giay = 0, mac = 0, loi, loiKhac } = {}) => { const r = (await hoiNguoi({ kieu: 'nut', ds, loi, loiKhac }, [t], { giay: giay || (nhieu() ? 20 : 0) })).get(t)?.c; return Number.isInteger(r) && r >= 0 && r < ds.length ? r : mac; };

  const DA = (() => { try { return new Set(JSON.parse(localStorage.getItem('lycee-dahoi') || '[]')); } catch { return new Set(); } })();
  function layCau(n, kho_) { let c = kho.cau.filter(q => q[1] === kho_ && !DA.has(q[2])); if (c.length < n) { for (const q of kho.cau) if (q[1] === kho_) DA.delete(q[2]); c = kho.cau.filter(q => q[1] === kho_); }
    const r = [], mon = new Set(); for (const q of tron(c)) if (r.length < n && !mon.has(q[0])) { r.push(q); mon.add(q[0]); } for (const q of tron(c)) if (r.length < n && !r.includes(q)) r.push(q); for (const q of r) DA.add(q[2]); try { localStorage.setItem('lycee-dahoi', JSON.stringify([...DA])); } catch {} return r; }
  // một câu trắc nghiệm cho những người trong « ai » ; trả về [{ dung, co, luc, dapAn }] theo « ai »
  async function hoiCau(q, { vong, giay = 15, ai = TS }) {
    const tl = tron(q.slice(4).map(t => [t, 0]).concat([[q[3], 1]])), dung = tl.findIndex(x => x[1]), ten = tl.map(x => x[0]);
    S.man(1); S.phong.hoi({ vong, mon: q[0], cau: q[2], tl: ten }); den.kieu = 'hoi'; noi(q[2], { cho: false, den: 150 });
    const nn = ai.filter(nguoi), bot = ai.filter(t => !nguoi(t)).map(t => ({ t, luc: 3 + Math.random() * (giay - 5), chon: Math.random() < t.may.gioi - (q[1] - 1) * 0.13 ? dung : mot([0, 1, 2, 3].filter(x => x !== dung)) }));
    let tXong = null;
    const kq = await hoiNguoi({ kieu: 'abcd', cau: q[2], ds: ten, loi: `${vong} · ${q[0]}`, loiKhac: `${vong} · ${q[0]} · ${nn[0]?.ten || ''} đang trả lời` }, ai, { giay, them: (s, kq) => { if (tXong === null && nn.every(t => kq.has(t))) tXong = s; for (const b of bot) if (!kq.has(b.t) && (s >= b.luc || (tXong !== null && s > tXong + 2.5))) kq.set(b.t, { c: b.chon, luc: b.luc }); } });
    window.speechSynthesis?.cancel(); AM.trong(0.9); await cho(1); kiem(l);
    const cua = ai.map(t => kq.get(t)), toi = cua[ai.findIndex(t => t.toi)]; kq.B[dung].classList.add('dung'); if (toi && toi.c !== dung) kq.B[toi.c].classList.add('sai');
    S.phong.hoi({ vong, mon: q[0], cau: q[2], tl: ten, dung, chon: cua.filter(Boolean).map(x => x.c) });
    return cua.map(x => ({ dung: !!x && x.c === dung, co: !!x, luc: x?.luc ?? giay, dapAn: ten[dung] }));
  }
  const mungHoacTiec = d => { if (d) { AM.dung(); den.kieu = 'dung'; khan.reo(2.4, 0.6); } else { AM.sai(); den.kieu = 'sai'; khan.tiec(); } };

  // ---------- vòng 1 ----------
  async function vong1() {
    S.phong.chu('KHỞI ĐỘNG', '8 câu, mỗi câu 15 giây'); S.man(1); await noi('Vòng một, khởi động! Tám câu hỏi, cả bốn bạn cùng trả lời. Đúng được mười điểm, càng nhanh càng thêm điểm.');
    const ds = [...layCau(4, 1), ...layCau(3, 2), ...layCau(1, 3)];
    for (let i = 0; i < ds.length; i++) {
      const kq = await hoiCau(ds[i], { vong: `Khởi động ${i + 1}/${ds.length}` }); kq.forEach((k, j) => { if (k.dung) { TS[j].diem += 10 + Math.max(0, Math.round((15 - k.luc) / 3)); if (TS[j].nv) TS[j].nv.vui = 2; } }); veDiem();
      const dung = TS.filter((t, j) => nguoi(t) && kq[j].dung).map(t => t.ten); mungHoacTiec(dung.length > 0);
      await noi(nhieu() ? (dung.length ? `Đáp án là « ${kq[0].dapAn} ». ${dung.join(', ')} trả lời đúng!` : `Tiếc quá! Đáp án là « ${kq[0].dapAn} ».`) : kq[0].dung ? mot(['Chính xác!', 'Đúng rồi, giỏi lắm!', 'Hoàn toàn chính xác!']) : `${kq[0].co ? 'Tiếc quá' : 'Hết giờ'}! Đáp án là « ${kq[0].dapAn} ».`, { den: 165 }); await cho(0.6); kiem(l);
    }
    don();
  }
  // ---------- vòng 2 ----------
  async function vong2(so = 2) {
    xe.visible = true; den.kieu = 'quay'; S.man(1); S.phong.chu('Ô CHỮ BÍ MẬT', 'Quay bánh xe, đoán chữ cái'); nhinVe(262);
    await noi('Vòng hai, ô chữ bí mật! Quay bánh xe để biết mỗi chữ được bao nhiêu điểm, rồi đoán một chữ cái. Đoán đúng thì được đi tiếp.');
    const ds = tron(kho.o_chu).slice(0, so), n4 = TS.length;
    for (let v = 0; v < ds.length; v++) {
      const [goiY, dapGoc] = ds[v], dap = dapGoc.toUpperCase().normalize('NFC'), C = [...dap], mo = C.map(c => !/\p{L}/u.test(c)), da = new Set(); let ai = v % n4, xong = false, them = false;
      const ve = () => { S.phong.oChu({ goiY, dap, mo }); veO(C, mo); };
      const lat = ch => { let n = 0; C.forEach((c, i) => { if (!mo[i] && goc(c) === ch) { mo[i] = true; n++; } }); da.add(ch); ve(); return n; };
      const kin = () => mo.every(Boolean), thang = async (t, d) => { mo.fill(true); ve(); cong(t, d); if (nguoi(t)) phaoGiay(); AM.dung(); den.kieu = 'dung'; khan.reo(3.4, 0.9); if (t.nv) t.nv.vui = 3; await noi(`${nguoi(t) ? 'Chúc mừng, ' + goi(t) : 'Bạn ' + t.ten} đã giải được ô chữ « ${dapGoc} » và được thưởng ${d} điểm!`); xong = true; };
      ve(); cau(goiY); await noi(`Ô chữ thứ ${v ? 'hai' : 'nhất'}. Gợi ý: ${goiY}`);
      for (let vongQ = 0; !xong && vongQ < 70; vongQ++) {
        const t = TS[ai]; veDiem(t); den.kieu = 'quay';
        if (nguoi(t)) {
          const c = await chon(t, ['🎡 Quay bánh xe', '💡 Giải ô chữ'], { loi: 'Đến lượt bạn. Quay bánh xe, hoặc giải luôn ô chữ nếu đã biết.', loiKhac: `Đến lượt ${t.ten}…` });
          if (c === 1) { const r = (await hoiNguoi({ kieu: 'go', loi: 'Bạn giải ô chữ:', loiKhac: `${t.ten} đang giải ô chữ…` }, [t], { giay: 40 })).get(t)?.c; if (typeof r === 'string' && chuan(r.slice(0, 80)) === chuan(dap)) { await thang(t, 50); break; } AM.sai(); khan.tiec(); await noi(`Chưa đúng rồi, ${nhieu() ? t.ten + ' ' : ''}mất lượt nhé.`); ai = (ai + 1) % n4; continue; }
        } else { const ti = mo.filter(Boolean).length / mo.length; if (ti > 0.72 && Math.random() < t.may.gioi) { await noi(`${t.ten} xin giải ô chữ.`); await thang(t, 50); break; } $('skNoi').textContent = `${t.ten} đang quay…`; }
        const o_ = await quayXe(); them = false;
        if (o_ === 'MẤT LƯỢT' || o_ === 'MẤT ĐIỂM') { AM.sai(); khan.tiec(); if (o_ === 'MẤT ĐIỂM') cong(t, -Math.min(20, t.diem)); await noi(o_ === 'MẤT LƯỢT' ? `Ô mất lượt! Tiếc cho ${goi(t)}.` : `Ô mất điểm! ${Goi(t)} bị trừ hai mươi điểm.`); ai = (ai + 1) % n4; continue; }
        const gt = o_ === 'THÊM LƯỢT' ? 10 : o_; them = o_ === 'THÊM LƯỢT'; let ch;
        if (nguoi(t)) { ch = (await hoiNguoi({ kieu: 'chu', da: [...da], loi: them ? 'Thêm lượt! Đoán sai vẫn được quay tiếp. Mỗi chữ 10 điểm.' : `Ô ${gt} điểm! Bạn đoán chữ gì?`, loiKhac: `Ô ${gt} điểm! ${t.ten} đang chọn chữ…` }, [t], { giay: 25 })).get(t)?.c; if (!CHU.includes(ch) || da.has(ch)) ch = null; }
        else { await cho(1.2); const con = [...new Set(C.filter((c, i) => !mo[i]).map(goc))]; ch = con.length && Math.random() < t.may.gioi - 0.1 ? mot(con) : HAY.find(c => !da.has(c)) || mot(con); await noi(`${t.ten} chọn chữ ${ch}.`); }
        kiem(l); if (ch == null) { await noi('Hết giờ, mất lượt rồi.'); ai = (ai + 1) % n4; continue; }
        const n = lat(ch); if (n) { cong(t, n * gt); AM.dung(); den.kieu = 'dung'; khan.vo(2.5); if (t.nv) t.nv.vui = 1.6; if (kin()) { await thang(t, 30); break; } await noi(`Có ${n} chữ ${ch}! ${Goi(t)} được ${n * gt} điểm và quay tiếp.`); }
        else { AM.sai(); khan.tiec(); await noi(`Không có chữ ${ch} nào.`); if (!them) ai = (ai + 1) % n4; }
      }
      await cho(2); kiem(l);
    }
    don(); xe.visible = false; veDiem(); nhinVe(228);
  }
  async function quayXe() { const k = Math.random() * 12 | 0, a = dia.rotation.z % (Math.PI * 2), dich = Math.PI / 2 + k * Math.PI / 6 + (Math.random() - 0.5) * 0.4; let b = dich; while (b < a + Math.PI * 7) b += Math.PI * 2; lanQuay++; quay = { a, b, t: 0, d: 4.2, k: 0 }; khan.vo(3.5, 0.6); await cho(4.5); kiem(l); return O_XE[k]; }
  function nhinVe(y) { if (S.ctx.vr.on || S.ctx.vr.cb) return; const P = S.ctx.P, d = ((y - P.yaw + 540) % 360) - 180, a = P.yaw, t0 = S.tg; (async () => { for (;;) { const u = Math.min(1, (S.tg - t0) / 1.2); P.yaw = a + d * u * u * (3 - 2 * u); if (u >= 1) return; await cho(0.01); } })().catch(() => {}); }

  // ---------- vòng 3 ----------
  async function vong3() {
    const soCau = TS.filter(nguoi).length > 2 ? 2 : 3;
    S.phong.chu('VỀ ĐÍCH', 'Chọn 10, 20 hoặc 30 điểm'); S.man(1); await noi(`Vòng cuối, về đích! Mỗi bạn ${soCau === 2 ? 'hai' : 'ba'} câu, tự chọn mức mười, hai mươi hoặc ba mươi điểm. Trả lời sai bị trừ một nửa.`);
    for (let i = 0; i < soCau; i++) for (const t of TS) {
      veDiem(t);
      if (nguoi(t)) {
        const m = await chon(t, ['1 · 10 điểm (dễ)', '2 · 20 điểm (vừa)', '3 · 30 điểm (khó)'], { giay: 20, loi: `Câu ${i + 1}/${soCau} của bạn. Chọn mức điểm:`, loiKhac: `Câu ${i + 1}/${soCau} của ${t.ten}. Đang chọn mức điểm…` }), d = (m + 1) * 10;
        const [k] = await hoiCau(layCau(1, m + 1)[0], { vong: `Về đích · ${nhieu() ? t.ten + ' · ' : ''}${d} điểm`, giay: [15, 20, 25][m], ai: [t] }); cong(t, k.dung ? d : -d / 2); mungHoacTiec(k.dung);
        await noi(k.dung ? `Chính xác, ${nhieu() ? t.ten + ' ' : ''}thêm ${d} điểm!` : `Đáp án là « ${k.dapAn} ». ${Goi(t)} bị trừ ${d / 2} điểm.`); don();
      } else { const e = 1 + (Math.random() * 3 | 0), ok = Math.random() < t.may.gioi - (e - 1) * 0.13; await cho(0.4); cong(t, ok ? e * 10 : -e * 5); if (ok) { if (t.nv) t.nv.vui = 2; khan.vo(1.8, 0.7); } await noi(`${t.ten} chọn câu ${e * 10} điểm và trả lời ${ok ? 'đúng' : 'chưa đúng'}.`); }
    }
    don();
  }

  // ================= máy của người xem và người thi ở xa : dựng lại theo trạng thái người mở gửi =================
  if (o.xem) {
    veThe(); let phCu = '', nCu = null, kCu = '', dCu = '', qCu = null, pCu = null, ghe = -1, hCu = null, H = null, sCu = '', tXin = 0, xeCu = false, hetCu = false;
    for (;;) {
      const s = o.xem(); X = docXem(s);
      if (s) {
        if (s.n !== nCu) { nCu = s.n; if (s.noi) noi(String(s.noi).slice(0, 300), { cho: false }); }
        if (X) {
          const j = JSON.stringify([X.d, X.a]); if (j !== dCu) { dCu = j; luotNay = X.a ?? -1; X.d.slice(0, 4).forEach((x, i) => { TS[i].ten = String(x[0]).slice(0, 14); TS[i].diem = +x[1] || 0; TS[i].uid = typeof x[2] === 'string' ? x[2] : null; }); capNv(); veThe(); }
          const g = TS.findIndex((t, i) => i && t.uid === S.uid()); if (g !== ghe) { ghe = g; don(); hCu = null; H = null; sCu = ''; S.vaoGhe(g); quayMat(g); }
          if (S.xin() && g < 0) { tXin ||= S.tg; if (S.tg - tXin > 2.5 && (!X.s || !s.cho)) { S.thoiXin(); S.ctx.indice(X.s ? 'Đã đủ bốn người thi, bạn ngồi xem nhé.' : 'Cuộc thi đã bắt đầu, bạn ngồi xem nhé.', 4000); } } else tXin = 0;
          // phòng chờ
          const sn = X.s ? (g >= 0 ? 'ngoi' : S.xin() ? 'xin' : 'con' + (s.cho | 0)) : ''; if (sn !== sCu) { sCu = sn; $('skNut').textContent = ''; if (sn === 'ngoi') $('skNoi').textContent = `Bạn ngồi ghế số ${g + 1}. Chờ ${TS[0].ten} bắt đầu.`; else if (/^con[1-3]/.test(sn)) $('skNut').append(nut(`🎮 Vào thi cùng (còn ${s.cho} ghế)`, () => { S.xinVao(); })); }
        }
        if (s.ph && s.ph !== phCu) { phCu = s.ph; try { const [f, a] = JSON.parse(s.ph); if (['phong', 'hoi', 'oChu', 'diem', 'chu'].includes(f)) { S.phong[f](...a); S.man(f === 'phong' ? 0 : 1);
          if (ghe >= 0) { if (f === 'oChu') { veO([...String(a[0].dap)], a[0].mo); cau(String(a[0].goiY)); } else if (f === 'hoi' && a[0].dung >= 0 && H?.B.length) { H.B.forEach((b, i) => { b.disabled = true; if (i === a[0].dung) b.classList.add('dung'); else if (b.classList.contains('chon')) b.classList.add('sai'); }); } else if (f !== 'hoi') don(); } } } catch (e) { console.warn('phông :', e); } }
        if (X) {
          if (xe.visible !== !!X.xe) { xe.visible = !!X.xe; if (ghe >= 0) nhinVe(ghe === 3 ? (X.xe ? 262 : 228) : X.xe ? 98 : 132); }
          if (qCu === null || X.q[0] < qCu) dia.rotation.z = +X.q[1] || 0; else if (X.q[0] > qCu) { quay = { a: dia.rotation.z % (Math.PI * 2), b: +X.q[1] || 0, t: 0, d: 4.2, k: 0 }; khan.vo(3.5, 0.6); } qCu = X.q[0]; if (pCu !== null && X.ph > pCu) phaoGiay(); pCu = X.ph;
          // câu hỏi gửi cho mình
          const h = X.h; if ((h?.k ?? null) !== hCu) { hCu = h?.k ?? null; if (H) H.dong(); if (h && ghe >= 0) { const cuaToi = Array.isArray(h.ai) && h.ai.includes(S.uid()); $('skNoi').textContent = String((cuaToi ? h.loi : h.loiKhac || h.loi) || '').slice(0, 200); H = hienHoi(h, cuaToi ? c => S.guiTra(h.k, c, (S.gio() - h.t) / 1000) : null); } gio(0, 0); }
          if (h && ghe >= 0 && h.giay) { const con = h.giay - (S.gio() - h.t) / 1000; gio(con, h.giay); if (con < -0.5) H?.dong(); }
        }
        if (typeof s.kieu === 'string' && s.kieu !== kCu) { if (kCu) { if (s.kieu === 'dung') { AM.dung(); khan.reo(2.4, 0.6); } else if (s.kieu === 'sai') { AM.sai(); khan.tiec(); } else if (s.kieu === 'thang') { AM.mo(); khan.reo(5, 1); if (ghe >= 0) keTin(TS[ghe]); } } kCu = den.kieu = s.kieu; }
      }
      await cho(0.1); kiem(l);
    }
  }
  function keTin(t) { const h = [...TS].sort((a, b) => b.diem - a.diem).indexOf(t) + 1; S.ctx.CS?.evenement?.({ type: 'gameshow', titre: h === 1 ? `${t.ten} vô địch Đêm hội tri thức! 🏆` : `${t.ten} được ${t.diem} điểm ở Đêm hội tri thức`, sous: TS.map(t => `${t.ten} ${t.diem}`).join(' · ') }); return h; }

  // ================= diễn biến =================
  capNv(); veDiem(); const vong = o.vong; sanh = vong == null; $('skNoi').textContent = 'Kéo chuột (hoặc vuốt) để nhìn quanh.';
  if (!o.lai) { AM.mo(); khan.reo(3, 0.5); if (!(S.ctx.vr.on || S.ctx.vr.cb)) { $('skNut').append(nut('Bỏ qua cảnh mở màn', () => { may.t = 99; })); await S.moMan(); } kiem(l); don(); }
  V.mc.noi = 0; await noi(`Xin chào khán giả Trường Nguyễn Trãi! Chào mừng ${tenToi === 'Bạn' ? 'bạn' : tenToi} đến với Đêm hội tri thức!`); khan.vo(3);
  let c = vong; if (c == null) c = (await hoiNguoi({ kieu: 'nut', ds: ['▶ Cả ba vòng', 'Chỉ Khởi động', 'Chỉ Ô chữ', 'Chỉ Về đích'], loi: S.chung() ? 'Bạn bè trong trường bấm « Chơi cùng » là vào ghế thi (tối đa 4 người, ghế trống thì máy chơi). Đủ người rồi thì chọn vòng để bắt đầu.' : 'Bạn muốn chơi vòng nào? Kéo chuột (hoặc vuốt) để nhìn quanh.', loiKhac: `Bạn đã có ghế thi. Chờ ${TS[0].ten} chọn vòng và bắt đầu.` }, [TS[0]])).get(TS[0]).c;
  sanh = false; if (nhieu()) await noi(`Các thí sinh hôm nay: ${TS.map(t => t.ten).join(', ')}. Xin một tràng pháo tay!`);
  if (c === 0 || c === 1) await vong1(); if (c === 0) { S.phong.diem('SAU VÒNG KHỞI ĐỘNG', TS); await cho(3.5); } if (c === 0 || c === 2) await vong2(); if (c === 0) { S.phong.diem('SAU VÒNG Ô CHỮ', TS); await cho(3.5); } if (c === 0 || c === 3) await vong3();
  const xep = [...TS].sort((a, b) => b.diem - a.diem), hang = keTin(TS[0]); S.man(1); S.phong.diem('KẾT QUẢ', xep); den.kieu = 'thang'; AM.mo(); phaoGiay(); khan.reo(5, 1); S.kg && (S.kg.DICH.gio = 0.8); if (xep[0].nv) xep[0].nv.vui = 6;
  await noi(nhieu() ? `Người chiến thắng là ${xep[0].ten}, với ${xep[0].diem} điểm! Về nhì là ${xep[1].ten}. Cảm ơn cả bốn bạn!` : hang === 1 ? `Người chiến thắng là ${tenToi}, với ${TS[0].diem} điểm! Xin chúc mừng!` : `${xep[0].ten} chiến thắng với ${xep[0].diem} điểm. ${tenToi} về thứ ${['nhất', 'nhì', 'ba', 'tư'][hang - 1]}, hẹn gặp lại lần sau nhé!`);
  const lai = (await hoiNguoi({ kieu: 'nut', ds: ['↻ Chơi lại', '✕ Kết thúc'] }, [TS[0]])).get(TS[0]).c; if (lai) { S.tat(); return; } V.donVong(); for (const t of TS) if (t.nv) S.boNguoi(t.nv); S.phongMac(); S.man(0); den.kieu = 'thuong'; return chayDoVui(S, { lai: true });
}
