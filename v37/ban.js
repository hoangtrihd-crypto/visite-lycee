// Hai bản chung một bộ tệp (anh LE 30/12/2026) :
//   /v37/ : quanh trường Nguyễn Trãi đúng như anh LE vẽ (map v14, đường Thanh Niên một dải) ;
//   /v38/ : quanh trường đã chỉnh (đường đôi trước cổng, dọn gạch, cây, cột điện, vỉa hè). v38/index.html đặt window.__ban = 38 rồi mở trang này.
// Sửa gì quanh trường thì để sau MOI. Phần thành phố sửa một lần cho cả hai ; riêng hai đầu nối Thanh Niên, bản cũ lấy từ tp/ban_37.json (outils/thanh_pho/ban_cu.py).
export const MOI = (globalThis.__ban || 37) >= 38;
let P = null; const khoa = e => e.flat(9).filter(v => typeof v !== 'object').join();
export async function tai() { if (MOI || P) return; const r = await fetch('tp/ban_37.json'); if (!r.ok) throw new Error('ban_37.json : ' + r.status); P = await r.json(); }
// J : tệp vừa tải (via, thanh_pho, cot) ; mỗi mục [đường dẫn, số phần tử một cụm (0 : danh sách), cụm phải bỏ, cụm thêm]
export function tra(ten, J) {
  if (MOI || !P || !J) return J;
  for (const [duong, k, bo, them] of P[ten] || []) {
    let o = J; for (const d of duong.slice(0, -1)) o = o?.[d]; const d = duong.at(-1), L = o?.[d]; if (!L) continue;
    const X = new Set(bo.map(khoa)), con = [];
    if (k) { for (let i = 0; i < L.length; i += k) { const c = L.slice(i, i + k); if (!X.has(c.join())) for (const v of c) con.push(v); } for (const c of them) con.push(...c); }
    else if (ten === 'cot' && d === 'cot') { for (const c of L) { if (X.has(c.slice(0, 3).join())) c.bo = 1; con.push(c); } con.push(...them); }      // day, nha trỏ theo số thứ tự : chỉ tắt, không xoá
    else { for (const e of L) if (!X.has(khoa(e))) con.push(e); con.push(...them); }
    o[d] = con;
  }
  return J;
}
