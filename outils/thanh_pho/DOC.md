# Thành phố Hải Dương 3D (/thanh_pho/)
Thứ tự: `get2.py` (Overture 2026-12-16 : đường, nước, mái nhà), `zone.py` (vòng tím trên ảnh của LE → zone.json, đã có sẵn), manifest rồi `ht.py`
(chiều cao Google Open Buildings Temporal 2023 ; manifest `gs://open-buildings-temporal-data/v1/manifests/{31,37}_EPSG_32648_2023_06_30.json` → data/man_0.json, man_1.json),
`build.py` (hàng nhà đầu tiên hai bên đường), `fill.py` (khối đoán), `export.py <thư mục thanh_pho>`. Dữ liệu tạm: /home/user/hd/data/.
`ma_khoi.json` : mã khối → id Overture (hoặc `suy:x:y` cho khối đoán). Mã phải giữ nguyên khi làm lại : ảnh của mọi người sẽ gắn theo mã này.

## v37 : thành phố nối vào map trường
`build.py` nay có thêm phố nhỏ trong vòng 900 m quanh trường (RNHO). `ghep.py <repo> <v37/tp/>` đổi sang toạ độ Hammer, kéo cong nhẹ quanh trường (map trường không đúng tỉ lệ :
Thanh Niên → Hai Bà Trưng 103 m thay vì 193 m) để các đầu phố khớp nhau (CT), cắt bỏ phần map đã có, tính nước, tường chặn bờ nước, « lưng » cho nhà của map cũ. `v37/thanh_pho.js` dựng hình và va chạm.
