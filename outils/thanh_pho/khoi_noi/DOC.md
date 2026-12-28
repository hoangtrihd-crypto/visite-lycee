# Mặt tiền nhiều lớp (khối nổi)
- `THEM.khoi` trong `v37/nha/nha.js` : danh sách mảng (hộp, đa giác có ô khoét, trụ tròn, bạt, ban công bụng cong con tiện 3D), mỗi mảng có độ thò ra, thụt vào thật (m).
- `khoi_lib.py` : cắt ảnh mặt tiền ChatGPT thành mảng, ghi dòng của nhà vào `cg_nha.py`. Mỗi nhà một tệp (`e016.py`, `e041.py`), chạy từ gốc repo, rồi `chatgpt.py`, rồi `quy_hoach.mjs`.
- Mẹo : thân nhà lùi vào `t1.lui` (1,3 m), các mảng phía trước lấp kín trở lại ; chỗ không lấp thành lô gia thật. Chỗ nằm sau ban công, bạt, trán tường phải vá ảnh trước.
- Đoán : tường trong lô gia của hai nhà (bị che trên ảnh), độ nhô ± 15 cm.
## Phạm Ngũ Lão : độ nổi cho cả dãy ảnh phẳng (28/12/2026)
- `noi_pnl.py` : 158 nhà LW, LE, mỗi nhà vài dòng (độ sâu, ô điểm ảnh ; cú pháp ở đầu tệp). `chatgpt.py` (hàm `noi`) kéo mép ô về đường nét trên ảnh, đổi ra mét, lấy màu thành ; `noiTang` trong `nha.js` cắt ảnh từng tầng thành mảng ở độ sâu riêng, thêm thành bên, trần, bóng dưới gờ, biển, ban công.
- Không thêm ảnh, không cần `t1.lui` : thân nhà không có mặt trước nên mảng lõm nằm gọn bên trong ; ban công, biển, đồ đạc giữ nguyên chỗ. `xe` (đầu dòng tên nhà) = cả mặt tiền lệch so với nhà bên, tối đa 15 cm.
- Sửa độ sâu xong : `python3 chatgpt.py noi ../../v37/nha` (25 giây, không dựng lại tờ ảnh), rồi `quy_hoach.mjs`. Dòng « ô nổi quá nhỏ » : ô nằm trên mép cắt, bị bỏ.
- Độ sâu ước lượng bằng mắt trên ảnh khảo sát, ± 10 cm. Cả 78 nhà E, 80 nhà W đã khai ; mã làm việc ChatGPT viết lên 14 biển số (LE12, 21, 26, 43, 47, 48, 52, 58, 66, 67, 70, 75, 77, 78) đã xóa, để biển trơn.
