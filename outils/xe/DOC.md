# Xe cộ chạy đúng luật (v37)

Luật của LE (30/12/2026) : xe chạy trong lòng đường, bên phải ; chỉ tránh vật cản, ưu tiên sang trái ; đi vòng bùng binh ;
đường đôi không đi ngược chiều ; không quay đầu ; xe tự tránh người cho trơn tru ; ô tô nếu phải dừng thì dừng cách 5 m để còn đánh lái.

- `v37/lan_duong.js` : bảng làn đường, tự lập từ `tp/thanh_pho.json` (`duong`), gờ trong `tp/via.json` (`bo`, `dao.bo`) và rào `rao_*` trong `tp/cot.json`. Thêm phố mới thì không phải làm gì. Game khác dùng lại được : `dungMang(...)` → `huong` (mỗi hướng đi : điểm, chiều, hướng đi tiếp được), `longDuong(MG, h)` (mép trái, mép phải), `lanXe(MG, h, xe)` (tim làn).
- `v37/lan_tho.js` : lập bảng ở luồng phụ. `v37/xe_lai.js` : cách lái. `v37/xe.js` : hình xe, bóng, còi, rải xe quanh người chơi.
- `v37/xe_truong.js` : đường trong map trường, vẽ tay. `THANH_NIEN_DOI` = true khi Thanh Niên trước cổng thành đường đôi.
- Chiều của đường đôi : hai nét cùng tên chạy song song thì mỗi nét một chiều, chiều kia phải nằm bên trái. Phố cụt : xe không vào.

Thử : `node outils/xe/thu_lan.mjs` (mạng đường, ngả rẽ chạm gờ), `node outils/xe/thu_xe.mjs 60 10` (giao thông 10 vùng + người đứng, đi ngang, bước ra, đi tới trên 5 đường).

Chỗ dữ liệu còn chật (Hammer) : gờ vẽ ngang miệng Nguyễn Thiện Thuật (19500, -23850) ; Hai Bà Trưng × Trần Hưng Đạo (-7100, -12500) ; ngõ chợ Nguyễn Lương Bằng (-77800, -12400) ; nhánh ngắn vào bùng binh (-57200, -49150), xe còn chạm nhau.

## Rẽ phải bám hè, chỗ cấm rẽ (anh LE, 30/12/2026)
- `h.tat` : ở bùng binh, hai đường cạnh nhau (cung ≤ 75 m) thì rẽ phải bám mép hè (`duongPhai`), không vào vòng. Chỗ mép hè không cho đường cong sạch thì vẫn đi qua vòng.
- `CAM_VONG` trong `v37/xe_truong.js` : [x, y, tên đường] = không ra khỏi vòng xuyến vào đường đó. Quảng trường Độc Lập : cấm vòng xuyến vào Trần Hưng Đạo ; chỉ vào từ Hồ Chí Minh, phía nam hàng rào. Thêm chỗ cấm khác thì thêm một dòng.
- `h.som`, `h.vaoSau` : ra sớm, vào muộn khi cung kế tiếp quá ngắn, để không ngoặt gấp.
- Thử bản /v38/ : `BAN=38 node outils/xe/thu_xe.mjs 45 10`.

## Đường rẽ vẽ tay : `v37/re_ve_tay.js`
- Anh LE vẽ nét trên ảnh chụp từ trên cao thì ghi vào đây : phố vào, phố ra, các điểm đi qua. `duongVe` trong lan_duong.js nối thành đường cong, vẫn tránh gờ. Hướng nào không có thì tự tính như cũ.
- Ngã Sáu : cả các hướng chính quanh bùng binh nhỏ (`DAO_NHO`). Vòng xuyến Thống Nhất : Tam Giang rẽ phải ra Trần Hưng Đạo, Thanh Niên ra Trần Hưng Đạo, hai nhánh xuống phía nam.

## Cua không trượt bánh (anh LE, 30/12/2026)
- `datViTri` (v37/xe_lai.js) : trục trước đi theo đường, trục sau chỉ lăn dọc theo thân ; thân xe không quay gắt hơn `R_CUA` (3,05 m) với mọi loại xe. `x.lai` là góc bánh trước, dùng cho cả xe hai bánh. Trước đó đặt xe theo hướng của đường nên bánh trượt ngang.
- `gatNhat` (v37/lan_duong.js) : chỗ nào của đường xe gắt hơn 3,8 m (ô tô 5,2 m) thì được nới ra ; ngả rẽ quá gắt thì xe chọn ngả khác.
- Nghiêng (`nghiengXe`, xe_lai.js) : tan(góc) = v² / R / g (công thức anh LE), tối đa 34 độ. R lấy trung bình 3 tới 7 m đường quanh chỗ xe sắp tới, thân xe ngả có quán tính. Đừng lấy R tức thời của từng khung hình : tối 30/12 làm vậy, xe nghiêng giật, anh LE chê.
- Đường xe chạy được đọc bằng B-spline (`viTriMuot`) và làm mượt kiểu Taubin (`em` trong `noiDai`) : không co vào trong, không gãy ở chỗ nối hai đoạn, nhất là trong bùng binh.
- Kiểm tra độ mượt : `node outils/xe/thu_nghieng.mjs 60 8` (« lắc » = nghiêng, thẳng, lại nghiêng cùng phía ; « rung » bản mượt khoảng 25).
- Kiểm tra : `node outils/xe/thu_cua.mjs 40 10` (bán kính nhỏ nhất, độ trượt ngang từng bánh).
- Hai ngã rẽ sát nhau (Cựu Khê – Thanh Niên – Đoàn Kết) : `noiDai` nối thẳng một đường cong ; khúc thừa vài mét nối vào chính nó trong dữ liệu đường thì bỏ (`keTiep`) ; `chonRe` không cho quay đầu qua các khúc nối ngắn, xét mọi đoạn vừa đi trong 45 m. Kiểm tra : `node outils/xe/thu_vong.mjs [x y mét]` (phải ra 0 vòng tự cắt ; « quay đầu » còn lại là phố cong thành vòng trong dữ liệu).

## Quỹ đạo trơn, nút giao không lách (anh LE, 31/12/2026)
- Ở nút giao và trong bùng binh (`oNut`, từ 12 m trước chỗ rẽ) : xe không lách, chỉ giảm tốc đi theo quỹ đạo đã định, xe sau nhường xe trước. Đang đi trên phố gặp chướng ngại vật thì vẫn tránh như cũ. Có người đứng chắn ngay nút giao quá 3 giây thì xe mới vòng qua.
- Quỹ đạo có đạo hàm bậc hai liên tục : đường xe là B-spline bậc ba qua các điểm cách đều (`chiaDeu`, `viTriMuot`) ; độ lệch khi lách là đa thức bậc năm (`datLach`, `theoLach`) nối đúng độ lệch, độ dốc, độ cong đang có.
- Đẩy đường khỏi mép hè xong phải làm trơn lại (`em`), lượt nào làm đường gấp khúc thì bỏ.
- Kiểm tra : `node outils/xe/thu_muot.mjs 40` : chia đôi bước lấy mẫu thì độ nhảy của độ cong phải giảm một nửa.
