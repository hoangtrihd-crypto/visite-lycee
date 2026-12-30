# « Đi học muộn » : đua xe đạp tới trường (v37)
Chuyện (anh LE) : sáng dậy muộn, đạp xe vội tới trường, đường vòng vèo. ☰ → Game → 🚲, hoặc link `v37/?khu=pho&duaxe=1`.
- `v37/dua_xe.js` : lái xe, luật, bảng, chơi qua mạng. Bọc lên `TT` (the_thao.js) nên game.js chỉ có một chỗ gọi `initDuaXe`.
- `v37/dua_xe/duong.js` : 3 đường (bảng `DUONG`, mét, trục Hammer), vật cản, bạn máy. Tính từ một số gieo nên máy nào cũng giống nhau. `doSan` tìm ô tô đỗ, cột có sẵn trên lòng đường.
- `v37/dua_xe/canh.js` : hình vẽ, người đạp xe (chân tay IK).
- Giờ : trống vào lớp 7:00 ; thời gian cho = chiều dài / `TOC[mức]` (m/s).
- Mạng : `joueurs/{uid}.tt` với `c: 'dua'`, không cần luật Firebase mới.
- Canh Nông trước trường bị kiện gạch chặn, ngõ phía nam có tường : đường nào cũng tới bằng Chợ Con rồi Thanh Niên. Cổng chỉ mở cánh phía bắc.
- `tach_xe.mjs` : tách xe đạp Tripo thành thân, cụm lái, giò đạp, hai bánh. `hoa_qua.mjs` : giảm lưới bà bán hoa quả.
- Hành lang : `lai()` giữ xe trong [-RP, RT] của đường ; `DG.rao` là rào ở mọi chỗ không có gờ vỉa hè, `DG.re` là các khúc rẽ (mũi tên trong canh.js, bảng trên màn hình).
- « Vẽ nhẹ » (điện thoại bật sẵn) : `NHE` trong dua_xe.js, đổi tạm PERF qua `veNhe` của game.js, thoát ra thì trả lại. Người ở sau máy quay phải tự tắt (lưới có xương không tự bị bỏ vẽ).

## /v37/ và /v38/

Trước cổng, /v38/ có đường đôi (dải phân cách quanh x = 39 … 43 m, chỗ hở y 33 … 53 m, ô tô đỗ sát lề phía hồ). Dải này nằm trong `tp/truoc_cong.json`, không có trong lưới gờ `viaHe.L`, nên `VONG` ở đầu `duong.js` ghi thẳng đường đi : nửa phía hồ, vòng lại ở chỗ hở, rồi vào cổng (dài thêm khoảng 65 m). Dời dải hay chỗ hở thì sửa `VONG`. Hai bản không đua chung : mã cuộc đua của /v38/ bắt đầu bằng `~`.
