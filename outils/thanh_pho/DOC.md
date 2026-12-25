# Thành phố Hải Dương 3D (/thanh_pho/)
Thứ tự: `get2.py` (Overture 2026-12-16 : đường, nước, mái nhà), `zone.py` (vòng tím trên ảnh của LE → zone.json, đã có sẵn), manifest rồi `ht.py`
(chiều cao Google Open Buildings Temporal 2023 ; manifest `gs://open-buildings-temporal-data/v1/manifests/{31,37}_EPSG_32648_2023_06_30.json` → data/man_0.json, man_1.json),
`build.py` (hàng nhà đầu tiên hai bên đường), `fill.py` (khối đoán), `export.py <thư mục thanh_pho>`. Dữ liệu tạm: /home/user/hd/data/.
`ma_khoi.json` : mã khối → id Overture (hoặc `suy:x:y` cho khối đoán). Mã phải giữ nguyên khi làm lại : ảnh của mọi người sẽ gắn theo mã này.

## v37 : thành phố nối vào map trường
`build.py` nay có thêm phố nhỏ trong vòng 900 m quanh trường (RNHO). Map trường ĐÚNG tỉ lệ (LE, 2026-12-24) : con đường x ≈ -2880 là một cái ngõ LE làm to ra, đường x ≈ -2230 là Chu Văn An,
Hai Bà Trưng thật ở x ≈ -5650. Dãy nhà v6 (Canh Nông → Quang Trung → Nguyễn Văn Tố) từng đặt nhầm ngay sau ngõ.
1. `doi.py <repo> <v37/tp/>` : chọn tam giác, khối va chạm, cây của dãy nhà v6 và phép quay + dời → doi.json ; trò chơi dời chúng khi tải (`doiHinh`, `doiKhoi` trong v37/thanh_pho.js, `lui` trong xe.js).
2. `ghep.py <repo> <v37/tp/>` : đổi thành phố sang toạ độ Hammer, chỉ nắn vài mét ở các mối nối (CT), cắt bỏ phần map đã có, không cho đường nào nằm trong hồ, tính nước, tường chặn bờ nước, « lưng » cho nhà của map cũ → thanh_pho.json.

## Nhà vẽ từng căn : Canh Nông, đoạn Hai Bà Trưng → ngõ cạnh trường (v37)
`python3 nha_canh_nong.py <repo> <v37/tp/> <cstrike/>` (cần `pip install embreex trimesh shapely` ; khoảng 15 giây, chạy sau ghep.py).
33 nhà (17 phía bắc, 16 phía nam), vẽ bằng bộ công cụ của v5/v6, xuất thành lưới riêng `tp/canh_nong*` do `v37/canh_nong.js` đọc.
`canh_nong.json` giữ `bo` = mã các khối thô được thay ; các mã này vẫn còn trong ma_khoi.json và thanh_pho.json, trò chơi chỉ không vẽ chúng.

## Khối đa giác theo từng ô phố (v37)
`python3 do_anh.py <repo> o_pho/<ô phố>.json <v37/tp/khoi_do.json>` (vài giây, chạy sau ghep.py). Mỗi nhà là một đa giác lồi, có số tầng, màu mái, màu tường.
Theo lời anh LE : ảnh vệ tinh chụp chéo nên mái nhà cao bị lệch xa đường ; nhà mặt phố được dời nguyên khối cho mặt tiền thẳng hàng, song song với phố, thò thụt tối đa 20 cm.
Bề rộng vỉa hè và số tầng áng chừng theo Street View (chỉ nhìn, không lấy ảnh). `bo` = mã các khối thô được thay, mã vẫn giữ trong ma_khoi.json.

### Đếm nhà bằng Street View (dãy `day` trong o_pho/*.json)
Ảnh vệ tinh hay làm dính hai nhà vào nhau hoặc bỏ sót nhà bị bóng che. Vì vậy mỗi dãy mặt phố phải được đi đếm trên Street View : số nhà (biển xanh), số tầng, màu.
`sv_tuong.py` ghi điểm ảnh của từng vách chung nhìn từ nhiều điểm chụp rồi giao hội ra bề ngang (Hai Bà Trưng 86 → 114 : 15 nhà, 3,7 – 5,0 m, sai số vài chục cm).
Nhà có `so` = số nhà thật, có biển trên mặt tiền ; nhà có `ma` (N…) = mã tạm, mới đo trên ảnh vệ tinh, chưa đi đếm.
