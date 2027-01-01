# Link ca nhạc riêng : /happy-new-year/

Anh LE (29/12/2026) : một link đặc biệt, chỉ xem và nghe ca nhạc, nhẹ nhất có thể (« mô hình con trong mô hình tổng »). Ca nhạc trong v36, v37 không đổi.
Trang này là v37 ở chế độ chỉ xem, nhưng :
- hình : chỉ những tam giác nhìn thấy được từ sân (488 000 → 33 000), ảnh cùng cỡ như trong game, ánh sáng tính sẵn bỏ phần không dùng và bỏ nắng trực tiếp ;
- không có thành phố ; mã gom thành một tệp `trang.js` ; người, khán giả, cửa nén gzip, tải trước cùng lúc ;
- video YouTube mở ngay khi vào trang, sân trường tải xong thì chính trình phát đó lên màn sân khấu (`window.__som`) ;
- người xem dán link khác, chọn trong danh sách có sẵn. Anh LE tự sửa `danh_sach.txt` ở gốc kho `happy-new-year` (mỗi dòng : link, tempo, tên bài ; đọc bằng `danh_sach.js`). Bản trong kho đó là bản đúng : `git pull` kho đó trước khi chạy `tach.mjs`, tệp này không bị ghi đè.
- Link bài khác : `/happy-new-year/?ca=yt:MÃ` hoặc `?ca=pl:MÃ_PLAYLIST:MÃ_BÀI_ĐẦU`.

Làm lại khi v37 đổi (cần máy chủ thử ở 127.0.0.1:8123, playwright, esbuild) :
1. `node nuong.js 1536 160 0/3` (rồi 1/3, 2/3, chạy cùng lúc được) → /tmp/t/nuong : tính cái gì nhìn thấy từ sân. Chỉ cần khi hình trường đổi.
2. `python3 -I dong_goi.py /tmp/t/nuong ../../happy-new-year/du_lieu`
3. `ESBUILD=<thư mục có node_modules/esbuild> node xay.mjs` : viết `trang.js` và `index.html` (đừng sửa tay). Chỗ sửa nào không còn khớp với v37 thì báo lỗi.
`mo.html` = màn chờ, `nap_nho.js` = đọc gói hình, `pho_rong.js` = thay cho thành phố.

Kho đứng riêng : `node outils/ca_nhac_rieng/tach.mjs <thư mục ra>` chép trang và đúng các tệp cần (`tep.txt`) sang kho `happy-new-year`, để địa chỉ không nhắc tới kho này. Chạy lại sau mỗi lần `xay.mjs`.
Trang trong kho này là `happy-new-year/trang.html` (để thử); `happy-new-year/index.html` chỉ chuyển người xem sang https://hoangtrihd-crypto.github.io/happy-new-year/ .

Pháo hoa (`v37/ca_dem.js`, giống hệt `v36/ca_dem.js`) : `manPhao` = dàn trên hồ, `manGoc` = dàn thứ hai bên phải tháp gạch (anh LE, 31/12/2026), đặt chỗ theo hướng nhìn từ sân (`choNo`). Số của năm mới chỉ bắn từ tháng 12 đến tháng 2.
Logo trường (`LOGO`, `diemLogo`) : bảy quả nổ cùng chỗ, đúng đầu mỗi phút của đồng hồ chung ; `manPhao` bỏ các quả khác phía sân khấu trong lúc đó.

Chỗ đứng xem (`CHO_XEM` trong `v37/san_khau.js`, giống `v36`) : dưới sân, mái hiên tầng 2, nóc nhà đối diện (anh LE, 31/12/2026, đo từ ảnh chụp màn hình). Ở link chỉ xem, người đứng trên cao không bước ra khỏi mép. Thêm chỗ mới : thêm điểm mắt vào `nuong.js` rồi làm lại bước 1 đến 3, nếu không hình trường sẽ thủng.
