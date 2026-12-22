// v30 (anh LE) : gameshow « Đêm hội tri thức » trên sân khấu trường, chơi với hai bạn máy.
// Vòng 1 Khởi động : cả ba cùng trả lời. Vòng 2 Ô chữ : quay bánh xe, đoán chữ cái. Vòng 3 Về đích : tự chọn mức điểm.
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
  const TS = [{ ten: X?.d?.[0]?.[0] || tenToi, diem: 0, toi: true, mau: 0 }, { ten: 'Minh', diem: 0, gioi: 0.62, mau: 1 }, { ten: 'Hương', diem: 0, gioi: 0.7, mau: 2 }];
  TS[1].nv = S.themNguoi({ corps: 'garcon', tete: 'garcon2', haut: 'garcon', bas: 'garcon', chaussures: 'garcon', taille: 1.7 }, CHO.doi[0], 180);
  TS[2].nv = S.themNguoi({ corps: 'fille', tete: 'fille', haut: 'fille', bas: 'fille', chaussures: 'fille', taille: 1.58 }, CHO.doi[1], 180);

  // ---------- đồ trên sân khấu : ba bục, bánh xe, pháo giấy, màn hình riêng khi đeo kính ----------
  const nhom = new THREE.Group(); S.nhom.add(nhom); const bo = [];
  const bang = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; bo.push(t); return { cv, g: cv.getContext('2d'), t }; };
  const basic = p => { const m = new THREE.MeshBasicMaterial({ ...p }); S.ctx.patchPost?.(m); bo.push(m); return m; };
  const matBuc = new THREE.MeshLambertMaterial({ color: 0x2a3f8c }); bo.push(matBuc);
  const gBuc = new THREE.BoxGeometry(17, 40, 34), gMat = new THREE.BoxGeometry(21, 2, 38), gBang = new THREE.PlaneGeometry(32, 26); bo.push(gBuc, gMat, gBang);
  TS.forEach((t, i) => { const c = i ? CHO.doi[i - 1] : CHO.toi, G = new THREE.Group(); G.position.copy(H2T(c[0] - 25, c[1], 40)); t.bang = bang(256, 208);
    const b = new THREE.Mesh(gBuc, matBuc), m = new THREE.Mesh(gMat, matBuc), a = new THREE.Mesh(gBang, basic({ map: t.bang.t })), a2 = a.clone(); b.position.y = 20; m.position.y = 41; a.position.set(-8.7, 22, 0); a.rotation.y = -Math.PI / 2; a2.position.set(8.7, 22, 0); a2.rotation.y = Math.PI / 2; G.add(b, m, a, a2); nhom.add(G); });
  const veBuc = t => { const { g, t: tx } = t.bang; g.fillStyle = ['#8a5410', '#174f94', '#93264a'][t.mau]; g.fillRect(0, 0, 256, 208); g.strokeStyle = '#ffd23c'; g.lineWidth = 8; g.strokeRect(6, 6, 244, 196); g.textAlign = 'center'; g.fillStyle = '#fff'; let s = 44; do g.font = `800 ${s--}px "Be Vietnam Pro", sans-serif`; while (g.measureText(t.ten).width > 220); g.fillText(t.ten, 128, 62); g.fillStyle = '#ffd23c'; g.font = '800 104px "Be Vietnam Pro", sans-serif'; g.fillText(t.diem, 128, 170); tx.needsUpdate = true; };
  const veDiem = (luotAi = null) => { const d = $('skDiem'); d.textContent = ''; for (const t of TS) { const s = document.createElement('span'), b = document.createElement('b'); s.textContent = (t === luotAi ? '▸ ' : '') + t.ten; b.textContent = t.diem; s.append(b); if (t.toi) s.className = 'toi'; d.append(s); veBuc(t); } };
  const cong = (t, d) => { t.diem = Math.max(0, t.diem + d); veDiem(); };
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
  const gK = new THREE.PlaneGeometry(76, 43), kinh = new THREE.Mesh(gK, basic({ map: S.phong.tex, depthTest: false })); bo.push(gK); kinh.renderOrder = 20; kinh.position.copy(H2T(CHO.toi[0] - 46, CHO.toi[1] - 50, 76)); kinh.rotation.set(-0.42, (228 - 90) * Math.PI / 180, 0, 'YXZ'); nhom.add(kinh);
  let quay = null;
  V.trongVong = dt => {
    kinh.visible = !o.xem && !!(S.ctx.vr.on || S.ctx.vr.cb);
    if (quay) { quay.t += dt; const u = Math.min(1, quay.t / quay.d), e = 1 - (1 - u) ** 3, a = quay.a + (quay.b - quay.a) * e, k = Math.floor(a / (Math.PI / 6) + 0.5); if (k !== quay.k) { quay.k = k; AM.nonQuay(); } dia.rotation.z = a; if (u >= 1) quay = null; }
    if (tGiay > 0) { tGiay -= dt; giay.visible = tGiay > 0; hat.forEach((h, i) => { h.z -= h.v * dt; h.a += h.w * dt; if (h.z < 42) { h.z = 42; h.w = 0; } _o.position.copy(H2T(h.x + Math.sin(h.a) * 4, h.y, h.z)); _o.rotation.set(h.a, h.a * 0.7, 0); _o.updateMatrix(); giay.setMatrixAt(i, _o.matrix); }); giay.instanceMatrix.needsUpdate = true; }
  };
  let lanQuay = 0, phao = 0; V.guiDi = () => ({ d: TS.map(t => [t.ten, t.diem]), q: [lanQuay, quay ? quay.b : dia.rotation.z], xe: +xe.visible, ph: phao });
  V.donVong = () => { S.nhom.remove(nhom); giay.dispose(); for (const x of bo) x.dispose(); V.trongVong = V.donVong = V.guiDi = null; S.phim = null; };

  // ---------- bảng câu hỏi bên dưới ----------
  const cau = t => { $('skCau').textContent = t || ''; $('skCau').style.display = t ? 'block' : 'none'; };
  const gio = (con, tong) => { const G = $('skGio'); G.style.display = tong ? 'block' : 'none'; if (tong) { G.firstElementChild.style.width = Math.max(0, con / tong * 100) + '%'; G.classList.toggle('gap', con < 5); } };
  const don = () => { cau(''); $('skTl').textContent = ''; $('skNut').textContent = ''; $('skO').style.display = 'none'; gio(0, 0); S.phim = null; };
  const nut = (chu, f, lop = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = chu; b.className = lop; b.addEventListener('click', f); return b; };
  // chọn một trong vài nút ; trả về chỉ số
  async function chon(ds, { giay = 0, mac = 0 } = {}) { let kq = -1; const N_ = $('skNut'); N_.textContent = ''; ds.forEach((t, i) => N_.append(nut(t, () => { kq = i; }))); S.phim = e => { const n = +(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1] || 0); if (n && n <= ds.length) { kq = n - 1; return true; } return false; }; const t0 = S.tg;
    while (kq < 0) { await cho(0.05); kiem(l); if (giay && S.tg - t0 > giay) kq = mac; } N_.textContent = ''; S.phim = null; AM.bam(); return kq; }

  const DA = (() => { try { return new Set(JSON.parse(localStorage.getItem('lycee-dahoi') || '[]')); } catch { return new Set(); } })();
  function layCau(n, kho_) { let c = kho.cau.filter(q => q[1] === kho_ && !DA.has(q[2])); if (c.length < n) { for (const q of kho.cau) if (q[1] === kho_) DA.delete(q[2]); c = kho.cau.filter(q => q[1] === kho_); }
    const r = [], mon = new Set(); for (const q of tron(c)) if (r.length < n && !mon.has(q[0])) { r.push(q); mon.add(q[0]); } for (const q of tron(c)) if (r.length < n && !r.includes(q)) r.push(q); for (const q of r) DA.add(q[2]); try { localStorage.setItem('lycee-dahoi', JSON.stringify([...DA])); } catch {} return r; }

  // một câu trắc nghiệm ; doi : các bạn máy cùng trả lời ; trả về [{chon, luc}] theo TS
  async function hoiCau(q, { vong, giay = 15, doi = true }) {
    const tl = tron(q.slice(4).map(t => [t, 0]).concat([[q[3], 1]])), dung = tl.findIndex(x => x[1]), ten = tl.map(x => x[0]), kq = TS.map(() => null), t0 = S.tg;
    S.man(1); S.phong.hoi({ vong, mon: q[0], cau: q[2], tl: ten }); den.kieu = 'hoi'; $('skNoi').textContent = `${vong} · ${q[0]}`; cau(q[2]); $('skTl').textContent = '';
    noi(q[2], { cho: false, den: 150 }); $('skNoi').textContent = `${vong} · ${q[0]}`;
    const B = ten.map((t, i) => { const b = nut('', () => tra(i)), k = document.createElement('b'); k.textContent = 'ABCD'[i]; b.append(k, t); $('skTl').append(b); return b; });
    const tra = i => { if (kq[0] || S.tg - t0 >= giay) return; kq[0] = { chon: i, luc: S.tg - t0 }; B[i].classList.add('chon'); AM.bam(); };
    S.phim = e => { const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code), c = 'ABCD'.indexOf(e.code.slice(3)); if (n) { tra(n[1] - 1); return true; } if (/^Key[ABCD]$/.test(e.code) && c >= 0) { tra(c); return true; } return false; };
    const bot = doi ? TS.slice(1).map((t, i) => ({ i: i + 1, luc: 3 + Math.random() * (giay - 5), chon: Math.random() < t.gioi - (q[1] - 1) * 0.13 ? dung : mot([0, 1, 2, 3].filter(x => x !== dung)) })) : [];
    let giayCu = 99; while (S.tg - t0 < giay) { const con = giay - (S.tg - t0); gio(con, giay); if (Math.ceil(con) < giayCu) { giayCu = Math.ceil(con); if (con < giay - 0.5) AM.tich(con < 5); } for (const b of bot) if (!kq[b.i] && S.tg - t0 >= b.luc) kq[b.i] = b; if (kq[0] && bot.every(b => kq[b.i])) break; if (kq[0] && S.tg - t0 > kq[0].luc + 2.5) for (const b of bot) kq[b.i] ||= b; await cho(0.05); kiem(l); }
    S.phim = null; gio(0, 0); window.speechSynthesis?.cancel(); for (const b of B) b.disabled = true; AM.trong(0.9); await cho(1); kiem(l);
    B[dung].classList.add('dung'); if (kq[0] && kq[0].chon !== dung) B[kq[0].chon].classList.add('sai'); S.phong.hoi({ vong, mon: q[0], cau: q[2], tl: ten, dung, chon: kq.filter(Boolean).map(x => x.chon) });
    return kq.map(x => ({ dung: !!x && x.chon === dung, co: !!x, luc: x?.luc ?? giay, dapAn: ten[dung] }));
  }
  const mungHoacTiec = d => { if (d) { AM.dung(); den.kieu = 'dung'; khan.reo(2.4, 0.6); } else { AM.sai(); den.kieu = 'sai'; khan.tiec(); } };

  // ---------- vòng 1 ----------
  async function vong1() {
    S.phong.chu('KHỞI ĐỘNG', '8 câu, mỗi câu 15 giây'); S.man(1); await noi('Vòng một, khởi động! Tám câu hỏi, cả ba bạn cùng trả lời. Đúng được mười điểm, càng nhanh càng thêm điểm.');
    const ds = [...layCau(4, 1), ...layCau(3, 2), ...layCau(1, 3)];
    for (let i = 0; i < ds.length; i++) { const kq = await hoiCau(ds[i], { vong: `Khởi động ${i + 1}/${ds.length}` }); kq.forEach((k, j) => { if (k.dung) { TS[j].diem += 10 + Math.max(0, Math.round((15 - k.luc) / 3)); if (TS[j].nv) TS[j].nv.vui = 2; } }); veDiem(); mungHoacTiec(kq[0].dung);
      await noi(kq[0].dung ? mot(['Chính xác!', 'Đúng rồi, giỏi lắm!', 'Hoàn toàn chính xác!']) : `${kq[0].co ? 'Tiếc quá' : 'Hết giờ'}! Đáp án là « ${kq[0].dapAn} ».`, { den: 165 }); await cho(0.6); kiem(l); }
    don();
  }
  // ---------- vòng 2 ----------
  async function vong2(so = 2) {
    xe.visible = true; den.kieu = 'quay'; S.man(1); S.phong.chu('Ô CHỮ BÍ MẬT', 'Quay bánh xe, đoán chữ cái'); nhinVe(262);
    await noi('Vòng hai, ô chữ bí mật! Quay bánh xe để biết mỗi chữ được bao nhiêu điểm, rồi đoán một chữ cái. Đoán đúng thì được đi tiếp.');
    const ds = tron(kho.o_chu).slice(0, so);
    for (let v = 0; v < ds.length; v++) {
      const [goiY, dapGoc] = ds[v], dap = dapGoc.toUpperCase().normalize('NFC'), C = [...dap], mo = C.map(c => !/\p{L}/u.test(c)), da = new Set(); let ai = v % 3, xong = false, them = false;
      const ve = () => { S.phong.oChu({ goiY, dap, mo }); const O = $('skO'); O.style.display = 'flex'; O.textContent = ''; let w = document.createElement('span'); C.forEach((c, i) => { if (c === ' ') { O.append(w); w = document.createElement('span'); return; } const e = document.createElement('i'); if (mo[i]) { e.className = 'mo'; e.textContent = c; } w.append(e); }); O.append(w); };
      const lat = ch => { let n = 0; C.forEach((c, i) => { if (!mo[i] && goc(c) === ch) { mo[i] = true; n++; } }); da.add(ch); ve(); return n; };
      const kin = () => mo.every(Boolean), thang = async (t, d) => { mo.fill(true); ve(); cong(t, d); if (t.toi) phaoGiay(); AM.dung(); den.kieu = 'dung'; khan.reo(3.4, 0.9); if (t.nv) t.nv.vui = 3; await noi(`${t.toi ? 'Chúc mừng, bạn' : 'Bạn ' + t.ten} đã giải được ô chữ « ${dapGoc} » và được thưởng ${d} điểm!`); xong = true; };
      ve(); cau(goiY); await noi(`Ô chữ thứ ${v ? 'hai' : 'nhất'}. Gợi ý: ${goiY}`);
      for (let vongQ = 0; !xong && vongQ < 60; vongQ++) {
        const t = TS[ai]; veDiem(t); den.kieu = 'quay'; let quyen = false;
        if (t.toi) { $('skNoi').textContent = 'Đến lượt bạn. Quay bánh xe, hoặc giải luôn ô chữ nếu đã biết.'; const c = await chon(['🎡 Quay bánh xe', '💡 Giải ô chữ']); if (c === 1) { quyen = true; if (await giai(dap)) { await thang(t, 50); break; } AM.sai(); khan.tiec(); await noi('Chưa đúng rồi, mất lượt nhé.'); ai = (ai + 1) % 3; continue; } }
        else { const ti = mo.filter(Boolean).length / mo.length; if (ti > 0.72 && Math.random() < t.gioi) { await noi(`${t.ten} xin giải ô chữ.`); await thang(t, 50); break; } $('skNoi').textContent = `${t.ten} đang quay…`; }
        const o_ = await quayXe(); them = false;
        if (o_ === 'MẤT LƯỢT' || o_ === 'MẤT ĐIỂM') { AM.sai(); khan.tiec(); if (o_ === 'MẤT ĐIỂM') cong(t, -Math.min(20, t.diem)); await noi(o_ === 'MẤT LƯỢT' ? `Ô mất lượt! Tiếc cho ${t.toi ? 'bạn' : t.ten}.` : `Ô mất điểm! ${t.toi ? 'Bạn' : t.ten} bị trừ hai mươi điểm.`); ai = (ai + 1) % 3; continue; }
        const gt = o_ === 'THÊM LƯỢT' ? 10 : o_; them = o_ === 'THÊM LƯỢT'; let ch;
        if (t.toi) ch = await chonChu(da, them ? 'Thêm lượt! Đoán sai vẫn được quay tiếp. Mỗi chữ 10 điểm.' : `Ô ${gt} điểm! Bạn đoán chữ gì?`);
        else { await cho(1.2); const con = [...new Set(C.filter((c, i) => !mo[i]).map(goc))]; ch = con.length && Math.random() < t.gioi - 0.1 ? mot(con) : HAY.find(c => !da.has(c)) || mot(con); await noi(`${t.ten} chọn chữ ${ch}.`); }
        kiem(l); if (ch == null) { await noi('Hết giờ, mất lượt rồi.'); ai = (ai + 1) % 3; continue; }
        const n = lat(ch); if (n) { cong(t, n * gt); AM.dung(); den.kieu = 'dung'; khan.vo(2.5); if (t.nv) t.nv.vui = 1.6; if (kin()) { await thang(t, 30); break; } await noi(`Có ${n} chữ ${ch}! ${t.toi ? 'Bạn' : t.ten} được ${n * gt} điểm và quay tiếp.`); }
        else { AM.sai(); khan.tiec(); await noi(`Không có chữ ${ch} nào.`); if (!them) ai = (ai + 1) % 3; }
      }
      await cho(2); kiem(l);
    }
    don(); xe.visible = false; veDiem(); nhinVe(228);
  }
  async function quayXe() { const k = Math.random() * 12 | 0, a = dia.rotation.z % (Math.PI * 2), dich = Math.PI / 2 + k * Math.PI / 6 + (Math.random() - 0.5) * 0.4; let b = dich; while (b < a + Math.PI * 7) b += Math.PI * 2; lanQuay++; quay = { a, b, t: 0, d: 4.2, k: 0 }; khan.vo(3.5, 0.6); await cho(4.5); kiem(l); return O_XE[k]; }
  async function chonChu(da, loi) { $('skNoi').textContent = loi; const N_ = $('skNut'); N_.textContent = ''; let kq = null, het = false; const t0 = S.tg, H = 25; for (const c of CHU) { const b = nut(c, () => { kq = c; }, 'chu'); b.disabled = da.has(c); N_.append(b); }
    S.phim = e => { const m = /^Key([A-Z])$/.exec(e.code); if (!m) return false; let c = m[1]; if (c === 'D' && da.has('D') && !da.has('Đ')) c = 'Đ'; if (CHU.includes(c) && !da.has(c)) kq = c; return true; };
    while (!kq && !het) { await cho(0.05); kiem(l); gio(H - (S.tg - t0), H); het = S.tg - t0 > H; } gio(0, 0); N_.textContent = ''; S.phim = null; return kq; }
  async function giai(dap) { const N_ = $('skNut'); N_.textContent = ''; const i = document.createElement('input'); i.type = 'text'; i.placeholder = 'Gõ cả ô chữ, có dấu hay không đều được'; i.autocomplete = 'off'; i.maxLength = 60; let kq = null; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && i.value.trim()) kq = i.value; }); N_.append(i, nut('Trả lời', () => { if (i.value.trim()) kq = i.value; })); i.focus(); const t0 = S.tg, H = 40;
    while (kq === null) { await cho(0.05); kiem(l); gio(H - (S.tg - t0), H); if (S.tg - t0 > H) kq = ''; } gio(0, 0); N_.textContent = ''; return chuan(kq) === chuan(dap); }
  function nhinVe(y) { if (S.ctx.vr.on || S.ctx.vr.cb) return; const P = S.ctx.P, d = ((y - P.yaw + 540) % 360) - 180, a = P.yaw, t0 = S.tg; (async () => { for (;;) { const u = Math.min(1, (S.tg - t0) / 1.2); P.yaw = a + d * u * u * (3 - 2 * u); if (u >= 1) return; await cho(0.01); } })().catch(() => {}); }

  // ---------- vòng 3 ----------
  async function vong3() {
    S.phong.chu('VỀ ĐÍCH', 'Chọn 10, 20 hoặc 30 điểm'); S.man(1); await noi('Vòng cuối, về đích! Mỗi bạn ba câu, tự chọn mức mười, hai mươi hoặc ba mươi điểm. Trả lời sai bị trừ một nửa.');
    for (let i = 0; i < 3; i++) {
      veDiem(TS[0]); $('skNoi').textContent = `Câu ${i + 1}/3 của bạn. Chọn mức điểm:`; const m = await chon(['1 · 10 điểm (dễ)', '2 · 20 điểm (vừa)', '3 · 30 điểm (khó)'], { giay: 20 }), d = (m + 1) * 10;
      const [k] = await hoiCau(layCau(1, m + 1)[0], { vong: `Về đích · ${d} điểm`, giay: [15, 20, 25][m], doi: false }); cong(TS[0], k.dung ? d : -d / 2); mungHoacTiec(k.dung);
      await noi(k.dung ? `Chính xác, thêm ${d} điểm!` : `Đáp án là « ${k.dapAn} ». Bạn bị trừ ${d / 2} điểm.`); don();
      for (const t of TS.slice(1)) { const e = 1 + (Math.random() * 3 | 0), ok = Math.random() < t.gioi - (e - 1) * 0.13; veDiem(t); await cho(0.4); cong(t, ok ? e * 10 : -e * 5); if (ok) { t.nv.vui = 2; khan.vo(1.8, 0.7); } await noi(`${t.ten} chọn câu ${e * 10} điểm và trả lời ${ok ? 'đúng' : 'chưa đúng'}.`); }
    }
    don();
  }

  // ================= người xem : dựng lại theo trạng thái người chơi gửi =================
  if (o.xem) {
    veDiem(); let phCu = '', nCu = null, kCu = '', dCu = '', qCu = null, pCu = null;
    for (;;) {
      const s = o.xem(); X = docXem(s);
      if (s) {
        if (s.ph && s.ph !== phCu) { phCu = s.ph; try { const [f, a] = JSON.parse(s.ph); if (['phong', 'hoi', 'oChu', 'diem', 'chu'].includes(f)) { S.phong[f](...a); S.man(f === 'phong' ? 0 : 1); } } catch (e) { console.warn('phông :', e); } }
        if (X) { const j = JSON.stringify(X.d); if (j !== dCu) { dCu = j; X.d.forEach((x, i) => { if (TS[i]) { TS[i].ten = String(x[0]).slice(0, 14); TS[i].diem = +x[1] || 0; } }); veDiem(); }
          xe.visible = !!X.xe; if (qCu === null) dia.rotation.z = +X.q[1] || 0; else if (X.q[0] !== qCu) { quay = { a: dia.rotation.z % (Math.PI * 2), b: +X.q[1] || 0, t: 0, d: 4.2, k: 0 }; khan.vo(3.5, 0.6); } qCu = X.q[0]; if (pCu !== null && X.ph !== pCu) phaoGiay(); pCu = X.ph; }
        if (typeof s.kieu === 'string' && s.kieu !== kCu) { if (kCu) { if (s.kieu === 'dung') { AM.dung(); khan.reo(2.4, 0.6); } else if (s.kieu === 'sai') { AM.sai(); khan.tiec(); } else if (s.kieu === 'thang') { AM.mo(); khan.reo(5, 1); } } kCu = den.kieu = s.kieu; }
        if (s.n !== nCu) { nCu = s.n; if (s.noi) noi(String(s.noi).slice(0, 300), { cho: false }); }
      }
      await cho(0.1); kiem(l);
    }
  }

  // ================= diễn biến =================
  veDiem(); const vong = o.vong; $('skNoi').textContent = 'Kéo chuột (hoặc vuốt) để nhìn quanh.';
  if (!o.lai) { AM.mo(); khan.reo(3, 0.5); if (!(S.ctx.vr.on || S.ctx.vr.cb)) { $('skNut').append(nut('Bỏ qua cảnh mở màn', () => { may.t = 99; })); await S.moMan(); } kiem(l); don(); }
  V.mc.noi = 0; await noi(`Xin chào khán giả Trường Nguyễn Trãi! Chào mừng ${tenToi === 'Bạn' ? 'bạn' : tenToi} đến với Đêm hội tri thức!`); khan.vo(3);
  let c = vong; if (c == null) { $('skNoi').textContent = 'Bạn muốn chơi vòng nào? Kéo chuột (hoặc vuốt) để nhìn quanh.'; c = await chon(['▶ Cả ba vòng', 'Chỉ Khởi động', 'Chỉ Ô chữ', 'Chỉ Về đích']); }
  if (c === 0 || c === 1) await vong1(); if (c === 0) { S.phong.diem('SAU VÒNG KHỞI ĐỘNG', TS); await cho(3.5); } if (c === 0 || c === 2) await vong2(); if (c === 0) { S.phong.diem('SAU VÒNG Ô CHỮ', TS); await cho(3.5); } if (c === 0 || c === 3) await vong3();
  const xep = [...TS].sort((a, b) => b.diem - a.diem), hang = xep.indexOf(TS[0]) + 1; S.man(1); S.phong.diem('KẾT QUẢ', xep); den.kieu = 'thang'; AM.mo(); phaoGiay(); khan.reo(5, 1); S.kg && (S.kg.DICH.gio = 0.8); if (xep[0].nv) xep[0].nv.vui = 6;
  S.ctx.CS?.evenement?.({ type: 'gameshow', titre: hang === 1 ? `${tenToi} vô địch Đêm hội tri thức! 🏆` : `${tenToi} được ${TS[0].diem} điểm ở Đêm hội tri thức`, sous: TS.map(t => `${t.ten} ${t.diem}`).join(' · ') });
  await noi(hang === 1 ? `Người chiến thắng là ${tenToi}, với ${TS[0].diem} điểm! Xin chúc mừng!` : `${xep[0].ten} chiến thắng với ${xep[0].diem} điểm. ${tenToi} về thứ ${hang === 2 ? 'nhì' : 'ba'}, hẹn gặp lại lần sau nhé!`);
  const lai = await chon(['↻ Chơi lại', '✕ Kết thúc']); if (lai) { S.tat(); return; } V.donVong(); for (const t of TS) if (t.nv) S.boNguoi(t.nv); S.phongMac(); S.man(0); den.kieu = 'thuong'; return chayDoVui(S, { lai: true });
}
