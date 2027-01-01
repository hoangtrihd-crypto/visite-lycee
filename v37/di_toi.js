// 📍 Đi tới (27/12/2026, anh LE) : gõ « 50 trần hưng đạo », « nguyễn trãi », « quang trung - nguyễn văn tố », « nhà thờ »… rồi đứng ngay ở đó, khỏi chạy từ trường ra. Phím « . » hoặc menu ; đường dẫn ?toi=50+tran+hung+dao mở thẳng tới nơi.
// Số nhà : lấy số đã đọc trên ảnh phố ; phố hay nhà chưa có số thì ước theo vị trí giữa hai số gần nhất, hoặc 5 m một nhà kể từ đầu phố, và nói rõ là « ước chừng ».
const G = await new Promise(r => { const f = () => window.__game?.TC && window.__game.TPh ? r(window.__game) : setTimeout(f, 200); f(); });
// chưa tải thành phố (đang thăm trường) : bấm « Đi tới » lần đầu thì tải rồi mở
if (!G.khu.pho) await new Promise(r => {
  let hoi = false; const goi = () => { hoi = true; G.canKhu('pho').catch(() => { hoi = false; }); };
  const phim = e => { if (e.key === '.' && !e.repeat && G.playing && !G.modal && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); goi(); } }, nut = document.getElementById('btnDiToi');
  addEventListener('keydown', phim); nut?.addEventListener('click', goi);
  addEventListener('khu-pho', () => { removeEventListener('keydown', phim); nut?.removeEventListener('click', goi); if (hoi) setTimeout(() => window.__diToi.mo(), 0); r(); }, { once: true });
});
const M = 39.37, $ = id => document.getElementById(id), { TPh, TC, trace } = G, J = TPh.J;
const chuan = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
const gonTen = t => chuan(t).replace(/^(pho|duong|dai lo) /, '');
// mã nhà → phố (outils/thanh_pho/*.mjs đặt mã) ; nhà không có mã là Hai Bà Trưng
const DAU = { THD: 'tran hung dao', TX: 'tran hung dao', TD: 'tran hung dao', TE: 'tran hung dao', QT: 'quang trung', QB: 'quang trung', NVT: 'nguyen van to', CNG: 'canh nong', HCM: 'ho chi minh', HCT: 'ho chi minh', PSM: 'pham su menh', CC: 'cho con', BS: 'bac son', PHT: 'pham hong thai', LL: 'le loi', LTN: 'le thanh nghi', DK: 'doan ket', HQ: 'hong quang', HT: 'hoang hoa tham', TB: 'thanh nien', TN: 'thanh nien', PN: 'pham ngu lao', MT: 'mac thi buoi', NG: 'ngan son', BD: 'bach dang', ND: 'nguyen du', XD: 'xuan dai', TP: 'tran phu', TO: 'tuy hoa', NB: 'ngan son', BC: 'bui thi cuc', MB: 'mac thi buoi', KV: 'bo ho mac thi buoi', HV: 'hoang van thu', DX: 'dong xuan', MK: 'minh khai', DC: 'doi can', BT: 'tran binh trong', NY: 'nguyen trai', TM: 'truong my', NM: 'le chan', BM: 'binh minh', HW: 'hao thanh', HE: 'hao thanh', LN: 'le thanh nghi', LW: 'le thanh nghi bo tay', LS: 'le thanh nghi' };
// nơi quen : [tên, x, y, hướng nhìn] ; đứng trên lòng đường, nhìn vào cổng
const NOI = [['Trường Nguyễn Trãi (cổng)', 'truong'], ['Chắn tàu Thanh Niên', 1500, 21350, 80], ['Khách sạn ASEAN, Trần Hưng Đạo', 21601, -7167, -58], ['Sân tập và nhà thi đấu thể thao, Trần Hưng Đạo', 24819, -5554, 103], ['Công viên bờ hồ, Trần Hưng Đạo', 10953, -13306, 112], ['Nhà thờ Hải Dương', -9229, -11774, -80], ['Ủy ban nhân dân cũ', -5290, -13480, -86], ['Hiệu sách Nhân dân, 19 Trần Hưng Đạo', -15260, -9375, 107], ['Quảng trường Thống Nhất', 1350, -13650, 215], ['Ủy ban thành phố, 106 Trần Hưng Đạo', -1690, -13500, -90], ['Quảng trường Độc Lập', -22165, -3530, -75], ['Thành ủy', -24032, 6592, -174], ['Bảo tàng tỉnh', -24241, 8917, -174], ['Trường Trần Phú', -24943, 14769, -174], ['Bến xe Hải Dương', -25718, 22044, -174], ['Ga Hải Dương', -25710, 25434, 94], ['Hồ sen Hồng Quang', -23415, -567, -174], ['Trung tâm Văn hóa', -23226, 6473, 6], ['Cung Thiếu nhi', -29166, 36, 53], ['Khu thể thao, bể bơi', -30031, 698, 53], ['Ngã Sáu', -39250, -17850, 20], ['Hồ Nguyễn Thiện Thuật', 18560, -19000, 80], ['Khu tiệc cưới, Nguyễn Hữu Cầu', 29690, -26850, -90], ['Đền góc Trần Thánh Tông', 32520, -26650, 58], ['Nhà khách Bạch Đằng', -10510, -19230, 80], ['Viettel Bạch Đằng', -17151, -18393, 78], ['Tháp Rồng Vàng, cuối Bạch Đằng', -35845, -32878, 115], ['Bờ hồ Bạch Đằng, tim đỏ', -29815, -27571, -57], ['Ngã năm Tuệ Tĩnh', -34289, 3707, -125], ['Bảo hiểm Xã hội', 1314, 28700, 179], ['Hồ Bạch Đằng, phía Đoàn Kết', 15997, -174, -169], ['Khách sạn Trường Thành', 1698, 32976, 178], ['Ban quản lý các khu công nghiệp', 1744, 31018, -172], ['Phòng Công chứng số 1', -11440, -18660, 122], ['Trụ sở mái đỏ, Bạch Đằng', -29112, -26369, 148], ['Ngân hàng Chính sách xã hội', -27957, -24978, 145], ['Bệnh viện Phục hồi chức năng', 13680, -12704, -62], ['Phường Trần Hưng Đạo', 9729, -14530, -56], ['Ngã năm Tuệ Tĩnh (Kính mắt Việt Đức)', -34420, 3650, 130], ['Trung tâm Văn hóa Xứ Đông', -3750, -39850, 159], ['Quảng trường trước Trung tâm Văn hóa Xứ Đông', -4300, -35800, 160], ['Cầu Phú Lương cũ (cầu sắt), đầu phía thành phố', 60850, 9180, -5], ['Cầu Phú Lương cũ (cầu sắt), đầu phía đông', 84450, 5600, 178], ['Khách sạn Hoa Hồng', -22850, 1900, 45], ['Ủy ban cũ, 45 Quang Trung', -11497, -1671, 157], ['Chùa Phong Hanh, ao và tháp', -12300, 250, 127], ['Trường THPT Hồng Quang (bản cũ)', -16950, -21150, -90], ['Sân vận động, trường Võ Thị Sáu', -32600, -13100, -100], ['Chợ Phú Yên', -33108, -22463, -127], ['Trung tâm thương mại T&T', -41298, -33958, 76], ['Chùa Bảo Sài, Trương Mỹ', -61670, -29379, -108], ['Giếng đình Bảo Sài, Trương Mỹ', -59099, -30228, -99], ['Trường Bình Minh', -59346, -36694, 98], ['Vườn hoa Lê Chân', -55555, -32015, 4], ['Phố Nguyễn Trãi', -37607, -8122, -21], ['Phố Hào Thành (bờ hồ)', -48069, -9546, 29], ['Phố Trần Phú', -31768, -24006, -127], ['BIDV, Lê Thanh Nghị', -65466, -14412, 174], ['Agribank, Lê Thanh Nghị', -65723, -16879, 174], ['Công viên hồ Bình Minh', -64145, -15121, -40], ['Cầu Cất', -54969, -50504, -43]];

// ---- phố : các đoạn tim đường gộp theo tên
const PHO = new Map(), TAM = [-22900, -9000], cachTam = p => { let k = 1e9; for (let i = 0; i < p.length; i += 2) k = Math.min(k, Math.hypot(p[i] - TAM[0], p[i + 1] - TAM[1])); return k; };
for (const [t, r, p] of J.duong) { const ten = J.ten[t]; if (!ten) continue; const k = gonTen(ten), e = PHO.get(k) || { ten, k, doan: [], dai: 0, nha: [] }; let d = 0; for (let i = 2; i < p.length; i += 2) d += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (d > (e.lon || 0)) { e.lon = d; e.ten = ten; } e.doan.push(p); e.dai += d; PHO.set(k, e); }
// hai con đường trùng tên ở hai nơi khác nhau : giữ cụm liền nhau dài nhất trong 3 km quanh trung tâm
for (const e of PHO.values()) {
  const con = [...e.doan], cum = [], sat = (a, b) => { for (let i = 0; i < a.length; i += 2) for (let j = 0; j < b.length; j += 2) if (Math.abs(a[i] - b[j]) < 1600 && Math.abs(a[i + 1] - b[j + 1]) < 1600) return true; return false; };
  while (con.length) { const c = [con.pop()]; for (let i = 0; i < c.length; i++) for (let j = con.length - 1; j >= 0; j--) if (sat(c[i], con[j])) c.push(con.splice(j, 1)[0]); cum.push(c); }
  if (cum.length > 1) { const diem = c => c.reduce((s, p) => { for (let i = 2; i < p.length; i += 2) s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return s; }, 0) * (Math.min(...c.map(cachTam)) < 3000 * M / 2 ? 1e3 : 1); e.doan = cum.sort((a, b) => diem(b) - diem(a))[0]; }
}
// điểm trên phố gần (x, y) nhất : [cách, x, y, hướng x, hướng y]
const gan = (e, x, y) => { let kq = [1e9]; for (const p of e.doan) for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], l = Math.hypot(dx, dy); if (!l) continue; const t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / l / l)), u = p[i] + t * dx, v = p[i + 1] + t * dy, d = Math.hypot(u - x, v - y); if (d < kq[0]) kq = [d, u, v, dx / l, dy / l]; } return kq; };
// trục chung của một phố : hướng từ đầu này tới đầu kia, để xếp nhà và chọn đầu, giữa, cuối (đầu phố = phía quảng trường Độc Lập, số nhỏ)
const truc = e => e.truc ||= (() => { const P = e.doan.flatMap(p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; }); let A = P[0], B = P[0]; for (const q of P) if (Math.hypot(q[0] - A[0], q[1] - A[1]) > Math.hypot(B[0] - A[0], B[1] - A[1])) B = q; A = B; for (const q of P) if (Math.hypot(q[0] - B[0], q[1] - B[1]) > Math.hypot(A[0] - B[0], A[1] - B[1])) A = q; if (Math.hypot(A[0] - TAM[0], A[1] - TAM[1]) > Math.hypot(B[0] - TAM[0], B[1] - TAM[1])) [A, B] = [B, A]; const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return { A, B, l, u: [(B[0] - A[0]) / l, (B[1] - A[1]) / l] }; })();
const doc = (e, x, y) => { const { A, u } = truc(e); return (x - A[0]) * u[0] + (y - A[1]) * u[1]; };

// ---- nhà : điểm giữa mặt tiền (cạnh gần tim phố nhất) và hướng ra đường
let daXep = false;
function xepNha() {
  if (daXep) return; daXep = true;
  for (const e of [...TPh.NHA, { ma: 'THD19', p: [[-15764, -8802], [-15441, -8937], [-15610, -8432]] }]) {   // số 19 : hiệu sách, dựng riêng
    const ma = e.ma || '', d = ma.match(/^([A-Z]+)/)?.[1], pho = PHO.get(ma ? DAU[d] : 'hai ba trung'); if (!pho || (ma && !DAU[d])) continue;
    const so = String(e.so || ma.match(/^THD_?(\d+[A-Z]?)$/)?.[1] || '').match(/^(\d+)([A-Z]?)/i), n = e.p.length; let hay = null;
    for (let i = 0; i < n; i++) { const a = e.p[i], b = e.p[(i + 1) % n], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, g = gan(pho, x, y); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 60 && (!hay || g[0] < hay.g[0])) hay = { x, y, g }; }
    if (!hay || hay.g[0] > 2400) continue; const l = hay.g[0] || 1, nx = (hay.g[1] - hay.x) / l, ny = (hay.g[2] - hay.y) / l;
    pho.nha.push({ so: so ? +so[1] : 0, chu: so ? so[2].toUpperCase() : '', x: hay.x, y: hay.y, nx, ny, cach: l, d: doc(pho, hay.x, hay.y), ben: Math.sign(nx * truc(pho).u[1] - ny * truc(pho).u[0]) });
  }
}
function timSo(pho, so, chu) {
  xepNha(); const S = pho.nha.filter(q => q.so), dung = S.filter(q => q.so === so && q.chu === chu)[0] || (S.filter(q => q.so === so)[0]); if (dung) return { nha: dung, that: true };
  const cl = S.filter(q => q.so % 2 === so % 2).sort((a, b) => a.so - b.so), duoi = cl.filter(q => q.so < so).at(-1), tren = cl.find(q => q.so > so);
  const ganNhat = (d, ben) => pho.nha.filter(q => !ben || q.ben === ben).sort((a, b) => Math.abs(a.d - d) - Math.abs(b.d - d))[0];
  if (duoi && tren) { const d = duoi.d + (tren.d - duoi.d) * (so - duoi.so) / (tren.so - duoi.so); return { nha: ganNhat(d, duoi.ben), d }; }
  if (cl.length > 3) { const [m, a] = duoi ? [cl.at(-1), cl[0]] : [cl[0], cl.at(-1)], d = m.d + (so - m.so) / 2 * 5 * M * Math.sign((a.d - m.d) * (a.so - m.so) || 1); return { nha: Math.abs((ganNhat(d, m.ben)?.d ?? 1e9) - d) < 600 ? ganNhat(d, m.ben) : null, d }; }
  const d = Math.min(truc(pho).l - 200, (so + 1) / 2 * 5 * M), b = so % 2 ? 1 : -1, q = ganNhat(d, b) || ganNhat(d); return { nha: q && Math.abs(q.d - d) < 600 ? q : null, d };
}
// điểm trên phố ở độ dài d tính theo trục chung
const tai = (pho, d) => { const { A, u } = truc(pho), g = gan(pho, A[0] + u[0] * d, A[1] + u[1] * d); return { x: g[1], y: g[2], yaw: Math.atan2(g[4], g[3]) * 180 / Math.PI }; };
// các phố cắt qua một phố
const cat = pho => pho.cat ||= (() => { const o = []; for (const e of PHO.values()) { if (e === pho) continue; let hay = [1e9]; for (const p of e.doan) for (let i = 0; i < p.length; i += 2) { const g = gan(pho, p[i], p[i + 1]); if (g[0] < hay[0]) hay = g; } for (const p of pho.doan) for (let i = 0; i < p.length; i += 2) { const g = gan(e, p[i], p[i + 1]); if (g[0] < hay[0]) hay = [g[0], p[i], p[i + 1], 1, 0]; } if (hay[0] < 420) o.push({ e, x: hay[1], y: hay[2], d: doc(pho, hay[1], hay[2]) }); } return o.sort((a, b) => a.d - b.d); })();

// ---- hiểu câu gõ → danh sách nơi đến : { ten, phu, di() }
const cho = (x, y, yaw) => () => den(x, y, yaw);
function truocNha(q) { const l = Math.min(q.cach, 10 * M); return cho(q.x + q.nx * l, q.y + q.ny * l, Math.atan2(-q.ny, -q.nx) * 180 / Math.PI); }
function phoTheo(s) { const o = [], w = s.split(' '); for (const e of PHO.values()) { const v = e.k.split(' '); let diem = 0; if (s === e.k) diem = 100; else if ((' ' + s + ' ').includes(' ' + e.k + ' ')) diem = 60 + e.k.length; else if (e.k.startsWith(s)) diem = 50; else if (w.length && w.every(q => v.some(z => z.startsWith(q)))) diem = 30; if (diem) o.push([diem + Math.min(9, e.dai / 1e4), e]); } return o.sort((a, b) => b[0] - a[0]).map(e => e[1]); }
export function tim(cau) {
  const s = chuan(cau); if (!s) return NOI.map(noi);
  const quen = NOI.filter(e => chuan(e[0]).includes(s)), sau = quen.filter(e => !chuan(e[0]).startsWith(s)).map(noi), kq = quen.filter(e => chuan(e[0]).startsWith(s)).map(noi), hai = cau.split(/\s+[-–]\s+|\s*[,/&+x×]\s+| và | giao /i).map(chuan).filter(Boolean);
  if (hai.length === 2) { const [A] = phoTheo(hai[0]), [B] = phoTheo(hai[1]), g = A && B && cat(A).find(e => e.e === B); if (g) kq.push({ ten: `Góc ${A.ten} – ${B.ten}`, phu: 'giao lộ', di: cho(g.x, g.y, tai(A, g.d).yaw) }); }
  let m = null, so = null; const ten = s.replace(/^(so|nha|so nha|den|di den|di toi|toi) /, '');
  if (!PHO.has(ten) && (m = ten.match(/(?:^| )(\d{1,4})([a-z]?)(?= |$)/))) so = [+m[1], m[2].toUpperCase()];
  const goc = (so ? ten.replace(m[0], ' ') : ten).replace(/ +/g, ' ').trim(), phan = PHO.has(goc) ? goc : (so ? ten.replace(m[0], ' ') : ten).replace(/\b(so|nha|pho|duong|dai lo)\b/g, ' ').replace(/ +/g, ' ').trim();
  if (phan) for (const e of phoTheo(phan).slice(0, so ? 3 : 4)) {
    if (so) { const r = timSo(e, ...so), n = so[0] + so[1], t = tai(e, r.d ?? 0); kq.push({ ten: `${n} ${e.ten}`, phu: r.that ? 'đúng số nhà' : 'ước chừng theo vị trí', di: r.nha ? truocNha(r.nha) : cho(t.x, t.y, t.yaw) }); }
    else { const l = truc(e).l; for (const [n, d] of [['đầu phố', 300], ['giữa phố', l / 2], ['cuối phố', l - 300]]) { const t = tai(e, Math.max(0, d)), c = cat(e).slice().sort((a, b) => Math.abs(a.d - d) - Math.abs(b.d - d))[0]; kq.push({ ten: `${e.ten}, ${n}`, phu: c && Math.abs(c.d - d) < 4000 ? 'gần ' + c.e.ten : '', di: cho(t.x, t.y, t.yaw + (n === 'cuối phố' ? 180 : 0)) }); } }
  }
  if (!so && phan && PHO.has(phan)) for (const g of cat(PHO.get(phan)).slice(0, 12)) kq.push({ ten: `Góc ${PHO.get(phan).ten} – ${g.e.ten}`, phu: 'giao lộ', di: cho(g.x, g.y, tai(PHO.get(phan), g.d).yaw) });
  return [...kq, ...sau].slice(0, 18);
}
const noi = e => ({ ten: e[0], phu: 'nơi quen', di: e[1] === 'truong' ? () => G.veTruong().then(() => G.khu.truong) : cho(e[1], e[2], e[3]) });

// ---- đứng xuống : thử đúng điểm, rồi vòng quanh, sau cùng là điểm đứng được gần nhất trên đường
async function den(x, y, yaw) {
  try { await G.canCho(x, y); } catch { return false; }
  const z0 = 22 + G.EXT[2] + 2, ranh = (a, b) => { for (const dz of [0, 6, 14]) { const q = [a, b, z0 + dz]; if (!trace(q, q).start) return q; } return null; };
  let q = ranh(x, y); for (let r = 40; !q && r < 400; r += 40) for (let i = 0; !q && i < 12; i++) q = ranh(x + Math.cos(i * .524) * r, y + Math.sin(i * .524) * r);
  if (!q) { const c = TC.choDung(x, y); if (!c) return false; q = [c.x, c.y, c.z]; }
  G.teleporter(q, yaw); G.P.pitch = 0; G.P.fly = false; return true;
}

// ---- cửa sổ
const css = document.createElement('style'); css.textContent = `#diToi{position:fixed;inset:0;z-index:1200;display:none;place-items:start center;background:rgba(0,0,0,.45);padding:9vh 12px 12px}#diToi>form{width:min(520px,100%);max-height:80dvh;display:flex;flex-direction:column;gap:10px;background:rgba(20,16,14,.97);border-top:4px solid var(--yel);border-radius:10px;padding:16px;box-shadow:0 8px 30px rgba(0,0,0,.5);color:#fff}#diToi h3{margin:0;font-size:19px}#diToi input{width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:12px 14px;border-radius:8px;border:2px solid #7a6a60;background:#fff;color:#1c1714}#diToi input:focus{outline:none;border-color:var(--yel)}#dtDs{overflow:auto;display:flex;flex-direction:column;gap:4px;min-height:0}#dtDs button{display:flex;justify-content:space-between;align-items:baseline;gap:12px;min-height:44px;padding:8px 12px;font-size:16px;text-align:left;background:#3a2f2a;border-radius:8px}#dtDs button.chon{background:#c2416f}#dtDs small{opacity:.8;font-size:13px;text-align:right}#diToi p{margin:0;font-size:14px;opacity:.85}`;
document.head.append(css);
const hop = document.createElement('div'); hop.id = 'diToi'; hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-label', 'Đi tới'); hop.innerHTML = '<form autocomplete="off"><h3>📍 Đi tới…</h3><input id="dtO" type="search" enterkeyhint="go" placeholder="50 trần hưng đạo" aria-label="Địa chỉ, tên phố hoặc nơi muốn đến"><div id="dtDs"></div><p>Gõ số nhà và tên phố, tên phố, góc hai phố (quang trung - nguyễn văn tố) hoặc một nơi quen. Không cần dấu.</p></form>'; document.body.append(hop);
const o = $('dtO'), ds = $('dtDs'); let KQ = [], vt = 0;
const to = () => [...ds.children].forEach((b, i) => { b.classList.toggle('chon', i === vt); if (i === vt) b.scrollIntoView({ block: 'nearest' }); });
const ve = () => { KQ = tim(o.value); vt = 0; ds.replaceChildren(...KQ.map((e, i) => { const b = document.createElement('button'), s = document.createElement('small'); b.type = 'button'; b.textContent = e.ten; s.textContent = e.phu; b.append(s); b.onclick = () => chon(i); return b; })); if (!KQ.length) ds.textContent = 'Không thấy nơi này trong bản đồ.'; to(); };
const dong = () => G.closeModal('diToi');
async function chon(i) { const e = KQ[i]; if (!e) return; dong(); if (await e.di()) G.indice(`📍 ${e.ten}${/ước/.test(e.phu) ? ' (ước chừng)' : ''}`, 3500); else G.indice('Chỗ đó chưa đứng được.', 3000); }
const ban = () => G.DC?.actif || G.CT?.actif || G.BAI?.actif || G.TT?.khoa || G.SK?.actif || G.vr.on;
function mo() { if (G.modal) return; if (G.TC.on) G.TC.ra(); if (ban()) { G.indice('Đang bận trò chơi: thoát ra rồi hãy đi tới nơi khác.', 3000); return; } G.openModal('diToi'); o.value = ''; ve(); setTimeout(() => o.focus(), 30); }
o.addEventListener('input', ve); hop.addEventListener('click', e => { if (e.target === hop) dong(); }); hop.firstChild.addEventListener('submit', e => { e.preventDefault(); chon(vt); });
hop.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') dong(); else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); vt = (vt + (e.key === 'ArrowDown' ? 1 : KQ.length - 1)) % Math.max(1, KQ.length); to(); } });
addEventListener('keydown', e => { if (e.key === '.' && !e.repeat && G.playing && !G.modal && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); mo(); } });
$('btnDiToi')?.addEventListener('click', mo);
{ const q = new URLSearchParams(location.search).get('toi'), e = q && tim(q)[0];   // link ?toi=50 trần hưng đạo : vào là tới thẳng
  if (e) { const f = async () => { if (!G.playing) setTimeout(f, 200); else if (await e.di()) G.indice('📍 ' + e.ten, 3500); }; f(); } }
window.__diToi = { tim, PHO, mo };
