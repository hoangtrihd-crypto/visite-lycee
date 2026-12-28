# Mặt tiền nhiều lớp (khối nổi)
- `THEM.khoi` trong `v37/nha/nha.js` : danh sách mảng (hộp, đa giác có ô khoét, trụ tròn, bạt, ban công bụng cong con tiện 3D), mỗi mảng có độ thò ra, thụt vào thật (m).
- `khoi_lib.py` : cắt ảnh mặt tiền ChatGPT thành mảng, ghi dòng của nhà vào `cg_nha.py`. Mỗi nhà một tệp (`e016.py`, `e041.py`), chạy từ gốc repo, rồi `chatgpt.py`, rồi `quy_hoach.mjs`.
- Mẹo : thân nhà lùi vào `t1.lui` (1,3 m), các mảng phía trước lấp kín trở lại ; chỗ không lấp thành lô gia thật. Chỗ nằm sau ban công, bạt, trán tường phải vá ảnh trước.
- Đoán : tường trong lô gia của hai nhà (bị che trên ảnh), độ nhô ± 15 cm.
