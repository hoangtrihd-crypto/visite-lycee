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

### Cả phố Hai Bà Trưng, hai bên (2026-12-25)
Chạy : `ghep.py` → `do_anh.py` (viết mới khoi_do.json) → `do_pho.py <repo> o_pho/hai_ba_trung.json <v37/tp/khoi_do.json>` (thêm vào, không chạy hai lần liền).
Đo : `hai_ba_trung/sv_pho.py` (37 điểm chụp 2019, góc nhìn từng vách → vị trí), `nha.py` (số nhà, tầng, màu), `mai_lan1.py` (mái đọc trên vệ tinh, chưa biết Street View), `sosanh.py` (so hai cách), `xuat.py` (→ o_pho). `chieu.py` : so trục OSM với đường xe chụp.
126 nhà + 15 nhà 86 → 114. Có `so` = số nhà (đọc trên biển, hoặc số Google ghi / suy ra từ hai nhà bên cạnh : 8, 28, 30, 34, 48, 72) ; `ma` HT… (tây) / HĐ… (đông) = chưa đọc được số.
Trục OSM lệch tới 5 m ở Phạm Hồng Thái và Chợ Con : `SUA` trong ghep.py dời 4 nút. Mã khối giữ nguyên.
Bài học cho cách vệ tinh : 113 mái cho 128 nhà ; 18 mái gộp hai nhà, 4 nhà bỏ sót (nhà thấp hoặc bị cây, bóng che) ; bề ngang sai khoảng 0,6 – 0,8 m ; độ lệch mái mỗi tầng khoảng 0,9 m nhưng nhiễu 1,7 m nên không dùng để đếm tầng được.
Phố sau : một lượt Street View duy nhất, mỗi điểm chụp cả hai bên (LE).

### Nhà vẽ hình khối chi tiết (2026-12-25)
`python3 chi_tiet.py <v37/tp/khoi_do.json>`, chạy sau cùng (sau `do_pho.py`), chạy lại được. Số đo từng khối ở `o_pho/nha_chi_tiet.py` (m, đo trên Street View) ; thêm nhà mới = thêm một mục vào `NHA`.
Nhà 92 Hai Bà Trưng : sàn ban công ở 4,75 m và 8,8 m, chân mái 13,1 m, nóc 14,8 m. Bạt xanh và cục nóng máy lạnh không vẽ. Các nhà khác vẫn dùng 3,9 m + 3,3 m mỗi tầng, thấp hơn số đo ở nhà 92 (khoảng 4 – 4,8 m).

### Module dựng nhà theo thông số (2026-12-25, lời anh LE : điền thông số, máy tự dựng)
`v37/nha/nha.js` (dựng hình), `v37/nha/thu_vien.js` (các kiểu bộ phận, hình vẽ vật liệu, danh sách ô phải điền), `v37/nha/hai_ba_trung.json` (141 nhà, quan sát một lượt trên Street View), `v37/nha/index.html` (trang chọn thông số).
Trong map, `datNha` (v37/thanh_pho.js) lấy đáy nhà và mặt tiền từ khoi_do.json, còn chiều cao, hình và va chạm lấy từ thông số ; khối cũ, tum cũ và khối chi tiết `ct` của nhà 92 không vẽ nữa.
Hình thật : `v37/nha/wad.webp` (12 ô 256 × 256, thứ tự `HINH_WAD`) thay các hình vẽ tay cùng tên khi tải xong ; làm lại bằng `python3 outils/thanh_pho/hinh_wad.py <rue_HaiBaTrung> v37/nha/wad.webp`. Nguồn : ảnh Poly Haven (CC0) và cửa vẽ lại (`04_textures/portes`) của map CS 1.6 « rue_HaiBaTrung ». Lan can `lc_*` vẽ lại theo họa tiết của `garde_corps.wad`.

Ảnh cửa nguyên màu : `v37/nha/anh.webp` + `anh.js` (làm bằng `python3 outils/thanh_pho/anh_cua.py <rue_HaiBaTrung> v37/nha`) : 8 mặt tiền tầng trệt đúng nhà (`t1.anh`), 47 cửa. Cửa nào không ghi `anh` thì máy tự chọn ảnh cùng loại, gần màu, gần tỉ lệ (`chonAnh` trong nha.js) ; `anh: "khong"` = hình vẽ. Ảnh gốc là Google Street View, anh LE quyết định dùng ngày 25/12/2026 ; biển có số điện thoại và người thì cắt hoặc làm mờ.

Ảnh ChatGPT vẽ lại (PC : `Jeu_web/anh_chatgpt/`, chỉ dùng các PNG đã chọn, thư mục `nguon/` là ảnh Google : không đăng) : `v37/nha/anh2.webp` + `anh2.js`, làm bằng `python3 chatgpt.py nhap <thư mục> tên_file=mã …` (bỏ nền trắng, cắt lề, cất vào `tu_lieu_cg/`) rồi `python3 chatgpt.py ../../v37/nha` (cắt theo tầng). Tờ này có chỗ trong suốt. Tham số nhà : `t1.anh`, `l[].anh` = ảnh cả tầng ; `l[].lca` = { a, z, song } : mặt trước ban công (mép sàn + lan can) là một tấm ảnh, sàn và hai má bên là khối ; `mai.anh` = { a, ra, chan, noc } : đỉnh nhà cắt theo hình, có khối và mái ngói phía sau. `lca.san` = sàn cao hơn chân tầng (biển lớn, hộp kính), `lca.cao` = chiều cao tấm ảnh. Cổng chùa : `san.anh` (khối, mái phía sau tính theo điểm ảnh trong `congChua`). Mẫu : `cg_F`, `cg_95`, `cg_A`, `cg_D` trong `mau.js`.
Phạm Sư Mệnh, Chợ Con (26/12/2026) : 53 mặt tiền ChatGPT (mã P…, C… trong `cg_nha.py`, tên ảnh = mã + số nhà), đã so từng ảnh với ảnh khảo sát. Chỉ dùng một phần : CC_31 (tầng trệt ; tầng trên vẽ sai) ; tầng vẽ sai được thay bằng tầng đúng qua `hang` (PSM_5, CC_8, CC_24, CC_24A, CC_23A). `P15_tuong` chưa dùng : ảnh chỉ có vách bên, nhà góc PSM_15 uốn cong giữ thông số. Lan can vẽ vồng đã nắn thẳng trong `tu_lieu_cg`.

Thư viện vật liệu (25/12/2026) : `v37/nha/vat_lieu.webp` + `vat_lieu.js`, 107 hình (tường, gạch, gạch hoa, đá, ngói, tôn, viền sàn, lan can, bạt, chi tiết) lấy từ mọi WAD của map CS 1.6, làm bằng `python3 outils/thanh_pho/vat_lieu.py <rue_HaiBaTrung> v37/nha/`. Hình có màu tự nhiên (cột 3) được chia cho màu trung bình để nhuộm theo màu nhà ; null = giữ màu ảnh. Máy tự chọn hình theo tuổi nhà (`cu`, 0 mới → 1 mốc), màu và mã nhà (`tuChon`) ; `ve: 1` = chỉ hình vẽ, `lieu` = ép vật liệu tường. Điện thoại dùng hình nửa cỡ (`thuNho`).
Ô thêm ngày 25/12/2026 : `cuaso` ở tầng trên = {n, k, v, r, c, b, m, anh, hoa, van, phao} (cửa đi một cánh mà nhà rộng từ 2,9 m thì máy tự thêm một cửa sổ, `n: 0` = không) ; `san` = {lui, k, m, mt, op, rao, cao, r, v, mai, chop} : cả nhà lùi vào `lui` mét, cổng và rào sát mặt đường (`chuan(N)` phải chạy trước khi đọc N) ; `goc` = {v, n, k, m, cua, cm, mai, mm, hoa, van, phao} : mặt tiền thứ hai của nhà góc ; `mang` = {m, r, v} : mảng kính dọc.
Tường cũ tự vẽ : `outils/thanh_pho/tuong_ve.py` (9 hình `s_*`, vat_lieu.py tự thêm vào thư viện). Vết bẩn đặt theo chiều cao tầng (`b.tangZ` trong nha.js), chỉ lặp ngang. Chỉ nhìn ảnh Street View để biết vết bẩn nằm đâu, không cắt ảnh do Claude chụp.
Biển lớn có hình vẽ : `bien.hinh` (xe, hoa, lau, ao, kinh, thuoc, ca_phe ; `HINH_BIEN` trong nha.js), `nen2` = nền chuyển màu.
Nhà góc : `goc.vong` = ban công chạy vòng qua góc, `goc.vongm` = mái che chạy vòng (bat, ton, nhua, ngoi, phang), `goc.dai` = dài bao nhiêu mét theo phố bên (`uonGoc`, `vongVien`, `maiVong` trong nha.js : vẽ thẳng rồi uốn quanh góc).
Chia mặt tiền : `phan` = [{r, mau, nhon, t1, l}, …] từ trái sang phải, r = bề rộng tương đối ; `t1` / `l` riêng của phần thay cho của nhà, thiếu thì dùng của nhà. `t1.bien`, `t1.mai`, `cay`, `hang`, cổng của nhà vẽ chung cả bề ngang.
Module chưa làm được : cổng chùa thật, xe máy, dây điện.
Mẫu nhà : `v37/nha/mau.js`, 15 mẫu, `mauNha(mẫu, số hạt)` luôn ra cùng một nhà với cùng số hạt ; dùng ở trang sửa nhà, sẵn để điền các phố chưa đo.
Thông số thêm sau khi đi phố Phạm Hồng Thái trên Street View (ảnh 7/2017, từ số 58 đến 145) : bạt căng dài có cọc (`mai.k: 'cang'`), ban công quây tôn (`quay`), bạt phủ lan can (`phu`), hàng bày vỉa hè (`hang: 'vai' | 'ban' | 'rau'`). Phố Trần Hưng Đạo : xem mục riêng ở dưới.

Thêm một phố : viết `v37/nha/<phố>.json` = {ten, truc, nha:[…]} (khóa `so` / `ma` trùng với khoi_do.json, `truc` = tim đường) rồi thêm tên tệp vào `PHO_NHA`.
Phần dựng chung của một phố hai bên nằm ở `outils/thanh_pho/day_pho.mjs` : một phố mới chỉ cần bảng nhà, tim đường và các đoạn vỉa hè (xem `quang_trung.mjs`, `tran_hung_dao.mjs`). `D.heDay` trong khoi_do.json nhớ đoạn vỉa hè của từng phố, nên chạy lại phố nào trước cũng được. Máy in « chồng nhau » khi nhà mới đè lên nhà đã có.
Trần Hưng Đạo (quảng trường phía tây → Phạm Sư Mệnh, hai bên, 142 nhà) : `node outils/thanh_pho/tran_hung_dao.mjs v37`, sau `quang_trung.mjs`, trước `via.py`. Trang sửa nhà : `/v37/nha/?pho=tran_hung_dao`. Đã xem phố một lượt (đừng đi lại) : ảnh 360° của người dùng 9/2022, 11/2023, 2/2024, GPS lệch tới 40 m, nên vị trí neo theo ngã ba trên ảnh vệ tinh (tọa độ tâm ảnh vệ tinh khớp với map không cần sửa gì). Mã THD_B… / THD_N… (có số) = nhà mẫu ở chỗ cây che hoặc không có ảnh. Mặt đường 10,4 m, đo trên vệ tinh, sửa trong ghep.py ; ghep.py đổi thì chạy lại các phố rồi via.py.
Lê Thanh Nghị (phía đông, 11 nhà quanh số 95 và 113) : `node outils/thanh_pho/le_thanh_nghi.mjs v37`, chạy sau cùng (sau `via.py`). Mã LTN… ; LTN_A, LTN95, LTN_F, LTN_D (đợt 1), LTN2, LTN4, LTN5, LTN113, LTN11 (đợt 2) là nhà ChatGPT vẽ lại ; LTN1, LTN7 là mẫu gần giống. Đợt 2 còn có HT40, HT41, HT42 ở Hai Bà Trưng. Tên thật trên biển ảnh số 91 đã thay bằng tên chung.
Quang Trung (Trần Hưng Đạo → Nguyễn Văn Tố, hai bên, 84 nhà + 6 khối của các cơ quan sau tường rào) : `node outils/thanh_pho/quang_trung.mjs v37`, chạy lại được. Thứ tự : `ghep.py` → … → `quang_trung.mjs` → `via.py` → `le_thanh_nghi.mjs`. Bảng `NHA` trong tệp = [bên, số nhà, vách nam, vách bắc dọc tim đường, sâu, thông số] ; vỉa hè `heQT` trong khoi_do.json.
Đo bằng 16 điểm chụp chính thức 6/2025 (một lượt, cả hai bên). Tim đường OSM lệch về phía đông tới 3 m ở đầu nam : `SUA` trong ghep.py dời nút Trần Hưng Đạo và Phạm Hồng Thái. Mặt tiền hai bên cách nhau 14,2 m. QT_50B, QT_52B là nhà đoán (đoạn 50 – 54 không đọc hết số) ; các trụ sở, cổng, sân vẽ đơn giản. Từ khoảng 20.9415 trở lên bắc là dãy nhà v6 có sẵn.
Trang sửa nhà mở phố khác : `v37/nha/?pho=quang_trung`. Địa chỉ trên biển lấy theo `ten` của phố (`N.pho`).
Thông số để trống = mặc định : tầng 1 cao 4,4 m, tầng trên 3,7 m (nhà 92 đo được 4,75 / 4,05 / 4,3), một bậc 16 cm. `trai` / `phai` : đứng ngoài phố nhìn vào.
Chữ trên biển là tên chung chung, không phải tên cửa hàng thật  ; ảnh cửa trong kho : xem trên. `xe`, `chan`, `bien` của mái (vài nhà) có ghi nhưng chưa vẽ.
Bản sửa trên trang chọn thông số nằm trong localStorage `lycee-nha`, chỉ máy đó thấy ; muốn mọi người thấy thì chép thông số vào hai_ba_trung.json.

## Biển hiệu, đồ ngoài vỉa hè, lòng đường (2026-12-25)
- `v37/nha/bien.js` : phông có dấu tiếng Việt (`v37/nha/chu/`, giấy phép OFL), 14 bảng màu, 25 nghề. Biển có `chu`, `tren`, `phu`, `chan` (dải địa chỉ), `m mt mc nen nc vc khung bong hinh font`, thêm `led`. Biển chỉ ghi `chu` + hai màu thì `lamDay()` tự thêm dòng hợp nghề (`tho: 1` = giữ đơn giản). `bienNgau(hạt, số nhà)` = cả bộ biển đặt ra. Tên tiệm đặt chung chung, không số điện thoại.
- `v37/nha/do_dac.js` : 24 món để ngoài (`t1.do = ['xe_may', …]`, `['khong']` = không để gì). Để trống thì `doNgau()` chọn theo nghề. `N.he` = bề rộng vỉa hè (v37 tự đo) : hẹp thì xe dựng dọc gờ, quầy to bị bỏ.
- Lam chắn nắng `F.lam = {k, v, r, m, d, s, ca}`, thanh ngang trên ban công `F.gian`, lô gia `F.lui`, ảnh cả tầng `F.anh` (tg_…), khung mặt tiền `N.khung`, mái `khung`.
- `via.py <v37/tp/>` (sau ghep.py, do_anh.py, do_pho.py) → `via.json` : vỉa hè đã trừ lòng đường, gờ bó vỉa, chỗ trồng cây. `v37/via_he.js` vẽ : gạch con sâu, đá bó vỉa vát, rãnh nước, nhựa đường, 3 loại cây (InstancedMesh, thấy trong 230 m). Vỉa hè cao hơn đường 10 cm, có va chạm.
- Phố đã xem trên Street View để làm thư viện (không đi lại) : Lê Thanh Nghị, Trần Cảnh, Hoàng Ngân, Tự Đông, Phạm Ngũ Lão, Nguyễn Chí Thanh, Nhữ Đình Hiền, Ngô Quyền, Nguyễn Lương Bằng, Quyết Thắng, Phạm Hồng Thái, Quang Trung (Trần Hưng Đạo → Nguyễn Văn Tố).
- Vữa, sơn (v_*) : `vat_lieu.py` bớt màu của ảnh gốc, để mảng bong không thành xanh tím khi nhuộm màu khác.

## Xe máy, xe đạp dựng trước nhà (v37/nha/xe_dung.js)
- `do_dac.js` chỉ ghi chỗ đặt (`xe_may`, `xe_dap` → `moKhoi().xe`) ; `veXe()` đặt mô hình Tripo `v37/nha/xe/*.glb` bằng InstancedMesh, hai lưới : `gan` (≤ 14 m) và `xa` (≤ 90 m), quá 90 m không vẽ.
- Làm file cho một xe mới : `node xe_dung.mjs vao.glb v37/nha/xe/<ten>.glb <dài m> <góc quay độ để đầu xe hướng +z> <tỉ lệ lưới xa, vd 0.16> $PWD/rebake.py` (cần @gltf-transform/{core,extensions,functions}, meshoptimizer, sharp, gltfpack ; python : numpy, scipy, pillow), rồi thêm tên vào `LOAI_XE`.
- wave, lead : Tripo từ hình cắt xe thật (bỏ xe nào ảnh gốc mờ, ý của người đặt hàng) ; bảng `SON` trong xe_dung.js đổi màu phần sơn đỏ cho mỗi xe ; xe_ga, xe_dap : Tripo từ chữ (đã có từ trước). Hình cắt không đưa vào kho.

## Nhà ChatGPT vẽ lại, từ đợt 3 (cg_nha.py)
- Biển, bạt : không vẽ hai lần. `bien`, `bat` trong cg_nha.py là các ô cắt từ ảnh mặt tiền, chatgpt.py tách thành ảnh riêng, nha.js (`bienAnh`, `maiAnh`) dựng hộp lồi và mái dốc có diềm ; chỗ cũ trên tường lấy từ `<mã>_trong.webp` (ảnh không mái bạt) nếu có, không thì tô màu tường. Không đặt thêm `t1.mai` cho nhà đã có `bat`.
- Chữ sai trên ảnh (dấu Google, địa chỉ nơi khác) : `sua_chu.py`, xem thử `python3 sua_chu.py ra.jpg Q60 …`. Tên, địa chỉ, số điện thoại không cần đúng, chỉ cần trông thật.
- Nhập ảnh : `python3 chatgpt.py nhap <thư mục> quang_trung_10_mat_tien_sau=Q10_tuong quang_trung_10_lan_can_nen_trang=Q10_lc quang_trung_10_ban_cong_phan_dac=Q10_dac …`
- Thêm một dòng trong `cg_nha.py` (bề rộng, các hàng cắt, cao từng tầng, ban công), rồi `python3 chatgpt.py <v37/nha> xem.jpg` : ghi anh2.webp, anh3.webp…, anh2.js (`TO_ANH2` : danh sách tờ ảnh) và mau_cg.js (mẫu nhà `cg_<mã>`, có ngay trong trang sửa nhà).
- Trong bảng phố (quang_trung.mjs) đổi thông số nhà thành `mau('cg_<mã>', 1)`, chạy lại `node quang_trung.mjs <v37>`.

## Tải một lần, lần sau chỉ tải tệp đã đổi (sw.js, 1/1/2027)
- `/sw.js` giữ từng tệp trong máy người chơi theo mã nội dung (mã blob của git). Danh sách mã : trên Cloudflare là `ds-tep.json` (xay.mjs tự làm), trên GitHub Pages hỏi API GitHub. Không phải cập nhật gì bằng tay. Trang .html luôn lấy từ mạng. Trên localhost tắt ; bật bằng `?sw=1`.
- Muốn lần cập nhật nhẹ thì tệp không liên quan phải giữ nguyên từng byte : tên tệp theo vị trí hoặc theo phố, không theo số thứ tự ; không ghi ngày giờ vào tệp.
- `chatgpt.py` vì vậy xếp giữ chỗ : ảnh không đổi nằm yên trong tờ cũ, chỉ nén lại tờ có ảnh đổi, ảnh mới vào tờ cuối. `to_anh.json` (mã điểm ảnh lần trước) phải commit cùng các tờ ảnh. Hai nhánh cùng chạy chatgpt.py : ghép nhánh xong, lấy bản `anh*.webp`, `anh2.js`, `mau_cg.js`, `to_anh.json` của main rồi chạy lại. `GON=1` : xếp lại gọn từ đầu, người chơi phải tải lại hết các tờ (khoảng 220 MB nếu đi khắp thành phố).

## Góc phố cong và chiều cao tầng (26/12/2026)
- `goc_do.json` : bó vỉa từng góc phố (đo trên ảnh nắn xuống mặt đất hoặc ĐOÁN, xem `nguon`, `sai_so_m`) ; `via.py` bo góc theo đó và báo « nhà lấn đường ». Các ngã của Nguyễn Văn Tố, Canh Nông, Đoàn Thị Điểm, Thi Sách : góc bo tính từ tim đường mới, `GOC` trong `nan_pho.py`.
- Nhà uốn cong : tham số `cong: { f, s }` trong bảng nhà (f = mặt tiền trái → phải nhìn từ phố, s = hai góc sau) ; `goc_nha.py` tính sẵn cho nhà góc thẳng cạnh (`goc_nha.json`) ; `uonCong` trong `nha.js` uốn cả tường, ảnh, chữ, lan can.
- `tang.mjs` : chiều cao tầng theo loại nhà cho nhà chưa đo ; Hai Bà Trưng chạy `node tang.mjs v37`.

## Các phố quanh trường theo số đo (nan_pho.py, 26/12/2026)
Nguyễn Văn Tố, Canh Nông (ngoài map trường), Phạm Hồng Thái, Đô Lương, Đoàn Thị Điểm, Thi Sách, Hai Bà Trưng (Thi Sách → Canh Nông). Tim đường, bề rộng, mặt nhà, bán kính góc : chỉ sửa ở `nan_pho.py` (`NVT`, `CNT`, `CND`, `PHT`, `DL`, `DTD`, `HBT`, `MAT`, `GOC`), bó vỉa Quang Trung ở `mat_cat.json`. Chạy lại đủ thứ tự :
`ghep.py . v37/tp` → `quang_trung.mjs` → `tran_hung_dao.mjs` → `nan_pho.py v37/tp` (dời nhà đã khảo sát, ghi `nan` vào doi.json ; chạy lại được) → `via.py` → `le_thanh_nghi.mjs` → `cot_pho.py`.
- Đo trên Street View (máy cao 2,5 m, nhìn thẳng sang hai bên), đối chiếu ảnh vệ tinh. Lòng đường / hè bắc / hè nam, mét : Nguyễn Văn Tố 6,5 / 2,7 / 2,8 ; Canh Nông tây 6,1 / 0,5 – 2,8 / 1,7 – 1,8 ; Canh Nông đông 6,1 / 2,7 / 2,0, nở dần ra 7,5 ở x = -3072 cho khớp map trường ; Phạm Hồng Thái 4,4 – 5,1 / 2 – 2,7 / 1,6 – 2,3 ; Đô Lương 5,5 / 2 / 2,5 – 3 ; Thi Sách 5,9 / 2 / 1,7 ; Hai Bà Trưng 5,2, hè đông 2,5, tây 2,1.
- ĐOÁN : Đoàn Thị Điểm (4 m, không có Street View), Đô Lương xa Quang Trung, bán kính các góc 2 m, Quang Trung phía bắc ngã Nguyễn Văn Tố. Canh Nông đoạn đông thật ra ở bắc hơn 1,5 – 3 m, giữ vậy vì map trường không sửa.
- Mặt đường, vỉa hè của dãy nhà v6 bị bỏ khi tải (`DAT_V6` trong thanh_pho.js) ; ghep + via vẽ lại. Nhà, cây, cột v6 đi theo `nanDoi` (mặt cắt cũ → mặt cắt mới).
- Gạch và mặt nhựa riêng từng phố : `lat`, `nhua` trong via.json, `GACH_PHO`, `NHUA_PHO` trong via_he.js. Các phố nhỏ này không có vạch tim, vạch mép ; có vạch sang đường ở ngã Quang Trung.

## Bóng nắng trên phố (v37/bong_pho.js, cả thành phố)
Một bản đồ bóng nhìn từ mặt trời, vuông 274 m quanh người chơi, 4096 điểm (điện thoại 2048), mờ dần ở mép ; chỉ vẽ lại khi đi khỏi tâm 25 m hoặc khi ảnh nhà tải xong (sự kiện `nha_hinh`). Mọi vật liệu của thành phố đi qua `vl()` nên đều nhận bóng ; xe máy chỉ nhận, không đổ. Nắng ngoài phố lúc 9 giờ 30 (anh LE chọn ; trong trường ánh sáng tính sẵn lúc 7 giờ) ; thử giờ khác : `/v37/?nang=7`. Tắt cùng nút « bóng » trong Hiệu năng.

## Quảng trường Độc Lập (doc_lap.py, quang_truong.mjs, 26/12/2026)
- **28/12/2026, làm lại** : VietinBank, Bưu điện, Agribank, tường màn hình, dãy cửa hàng cũ dựng tay ở `v37/cong_trinh/doc_lap.js` (khung toạ độ = điểm ảnh vệ tinh, hàm W ; mỗi tòa một hệ trục riêng). Độ cao và chân tường giao tia từ 24 ảnh 6/2025. Bậc thềm mặt 30 cm, cao 15 tới 16 cm. Các dòng dưới đây nói về khối cũ của năm nhà này thì bỏ qua.
- Vỉa hè quảng trường = gạch `dlq` (V.lat), mặt nhựa = `qt` (V.nhua). Hoa trên đảo : `buiHoa` trong via_he.js (luống đồng tâm, chùm lá). Bó vỉa đỏ trắng : RONG1.
- Mặt phẳng dưới đất phải có `userData.phang` (phangLi) để không tự đổ bóng, nếu không mặt đường nổi sọc.
- Độ nổi (`noi`) chạy được cả với nhà có `cong` hai điểm (mặt tiền thẳng) ; dãy nam khai trong khoi_noi/noi_pnl.py (dòng T…). `lieuHong` : ép vật liệu tường hông.
`doc_lap.py` giữ mọi số đo của quảng trường : mép lòng đường, đảo, dải phân cách, vạch sơn, rào, đèn, cây, hoa ; toạ độ là điểm ảnh vệ tinh, `px()` đổi ra đơn vị map. ghep.py xoá hình OSM trong `VUNG` rồi đặt `DUONG`, đồng thời đưa lưới đường cho xe về đúng chỗ (`nan_rs`) ; via.py làm vỉa hè đá xám, gờ đỏ trắng, cỏ (`via.json : dao`, vẽ ở `dungDao` trong via_he.js) ; cot_pho.py thêm vạch và đồ đạc.
Nhà quanh quảng trường : `node quang_truong.mjs v37`, chạy sau tran_hung_dao.mjs, trước nan_pho.py. Dãy THD_NG5 … THD_ML cũ đã chuyển sang đây (DL_…), vì trước đó đặt lệch tới 28 m về đông. Ảnh vệ tinh kéo nóc nhà cao về đông khoảng 1,28 điểm mỗi mét : phải trừ khi lấy chân nhà.
Đoán : bờ nam Hoàng Hoa Thám, đầu ĐL Hồ Chí Minh, bờ đông Hồng Quang (cây, bóng nhà che, sai 2 - 3 m), loài cây, chỗ đèn.
Ảnh ChatGPT của quảng trường (26/12) : `chatgpt.py nhap <thư mục> tran_hung_dao_DL_VTB_mat_tien_sau=gocVTB_tuong …`, chuyển các tệp `goc*` sang một thư mục tạm, rồi `anh_doc_lap.py <thư mục tạm>` ghép lại cho đúng bề ngang đo trên vệ tinh (thêm gian, bỏ mảng tường trống, sửa chữ). Mục mới trong cg_nha.py : `hong` (ảnh mặt hông, dựng từ độ cao `hong_z`), `them` (thang, doc, vom, bondoc : bậc thềm, đường dốc, vòm, mái bốn dốc, vẽ trong nha.js : THEM). DL_BD_BEN là góc nhìn chéo, không phải mặt hông : chỉ lấy dãy cửa sổ. Biển đỏ Casio và bảng trắng là một nhà (DL_DO), DL_LUX đã bỏ.

Phạm Ngũ Lão (27/12) : khóa L… trong cg_nha.py (LW01 = nhà PN_W01), gắn vào quy_hoach.json bằng trường `anh`. `roi` = ảnh rời {tên: (rộng, cao) m} đưa vào atlas thành `cg_<tên>` cho các mảnh 3D. Mảnh `them` mới : tam_mai (tấm mái), dan (giàn lam), cay (chậu cây trên ban công), vo_so (ban công vỏ sò), mai_hoa (mái kính hình hoa, cần ảnh rời), mai_sat (mái sắt uốn có tay đỡ). Sửa số đo mà không đổi ảnh : sửa cg_nha.py, mau_cg.js và <phố>.json cùng lúc, khỏi chạy lại chatgpt.py.

## Vòng 1 quanh trường (vong1.py, vong1_so_do.json, 26/12/2026)
Thanh Niên ngoài map trường, Chu Văn An, Chợ Con, Phạm Sư Mệnh, vòng xuyến Thống Nhất, Trần Hưng Đạo tới vòng xuyến. `vong1_so_do.json` là số đo (tim đường, mặt cắt, góc, đảo, vạch, đồ vật, cây) ; `vong1.py` đổi thành hình, dùng chung trong ghep.py (lòng đường, lưới đường cho xe, vùng `V`), via.py (vỉa hè, gạch, nhựa, gờ, cỏ, hoa, rào cây, cây) và cot_pho.py (vạch, cột, biển, cờ, dây điện). Sửa số đo ở JSON, rồi chạy lại đủ thứ tự : ghep.py, quang_trung, tran_hung_dao, quang_truong, nan_pho, via, le_thanh_nghi, cot_pho.
- Từ 30/12/2026 (anh LE) có HAI BẢN chung một bộ tệp trong v37/ : `/v37/` giữ quanh trường đúng như anh LE vẽ, `/v38/` là bản đã chỉnh. `/v38/*.html` chỉ là trang nạp : đặt `window.__ban = 38` rồi mở trang v37. Mã đọc `MOI` trong `v37/ban.js` ; MỌI thứ đổi quanh trường (hình, khối, cây, cột, đồ vỉa hè trong map trường) phải nằm sau `MOI`. Thử cả hai địa chỉ. Phần thành phố sửa một lần cho cả hai.
- /v38/, Thanh Niên trước trường chạy theo số đo thật (chéo chừng 2 độ, không lượn ; anh LE 30/12). Dãy nhà, hè tây, mép công viên của map trường dịch ngang theo : bảng trong `nan_truong.py`, `v37/nan_truong.js` (hàm `nx(x, y)`). Toạ độ đặt tay trong vùng x 480 … 2350, y -5302 … 7604 vẫn ghi theo chỗ CŨ của map (mép tây 1192, tim 1546, mép đông 1885, hè đông tới 2000) rồi qua `nx` khi dựng ; các làn xe trong xe_truong.js và VONG của đua xe đã ghi theo chỗ mới. Trường (y -836 … 1250) đứng yên.
- Đường đôi trước cổng (chỉ /v38/) : `truoc_cong.py <repo>` → `tp/truoc_cong.json`, vẽ và cắt nền cũ trong `v37/truoc_cong.js`. Dữ liệu tp/ là của bản đường đôi ; hai đầu nối của /v37/ lấy từ `ban_cu_goc.json` (cũ, không đổi) qua `ban_cu.py` → `tp/ban_37.json`, cot_pho.py tự gọi ở cuối.
- Khối nhà thô lấn vỉa hè đã đo thì ghep.py đẩy lùi vào trong, tối đa 4,9 m ; nhà đã vẽ kỹ không dời.
- Đoán : Chu Văn An y 1200 → -5100 (không có Street View), Chợ Con x -2100 → 1200, góc tây nam vòng xuyến (± 1,5 m), Thanh Niên phía nam y -17300 và phía bắc y 13330, đoạn nối Trần Hưng Đạo x -2330 → -3000, loài cây. Chà là cảnh đang dùng mẫu cau vua ; muồng, phượng không hoa dùng mẫu sấu.
- Tấm ảnh bờ hồ xa của map (`bo_kia`, v31/ho) cắt ngang Thanh Niên ở y khoảng 7950 và -7010, mờ đi khi ra xa ; thuộc map trường nên để nguyên.

## Trần Hưng Đạo, đợt 5 : 60 mặt tiền ChatGPT
Mỗi ảnh đã so với ảnh khảo sát trước khi dán. `cg_nha.py` : khóa `T<mã>` (`dpm=85` cho nhẹ), hàm `lo()` khai ban công (mảnh lan can, mép sàn, nhô ra) ; tên ảnh « tên@x0,y0,x1,y1 » lấy một mảnh trong tấm có nhiều lan can. `CHU_TUONG` (`chatgpt.py`) : nhà có chữ sửa nằm ngay trên tường, ngoài ô `bien`.
- Bỏ : MT (Siêu Việt), ChatGPT vẽ nhầm sang nhà gỗ vàng bên cạnh ; giữ nhà dựng bằng tham số.
- Dùng một phần : BK và YF chỉ lấy tầng trệt, SP chỉ lấy một tầng trên (các tầng còn lại ChatGPT tự thêm).
- Tầng bị cây che trong ảnh khảo sát (NH3, VT, QT, BC, NK) là phần ChatGPT đoán.

## Vòng 2 và các vòng sau (vong.py, vong<N>_so_do.json, 26/12/2026)
`vong.py` gộp vòng 1 (vong1.py) với mọi tệp `vong2_so_do.json`, `vong3_so_do.json`… ; ghep.py, via.py, cot_pho.py chỉ gọi `vong`. Thêm một vòng = thêm một tệp số đo (cách ghi : đầu vong.py), không phải viết mã, trừ khi có mẫu vật mới (`MAU` trong vong1.py, mẫu 3D trong v37/cot.js) hay mặt nhựa mới (`NHUA_PHO` trong v37/via_he.js). Rồi chạy đủ thứ tự như vòng 1.
Vòng 2 : Vũ Trọng Phụng (nam, bắc, đoạn nối), Quang Trung phía bắc Nguyễn Văn Tố, Nhà Thờ, An Ninh, Tiền Phong, ngõ Hàn Giang (mới, 3 m, không hè). Hai Bà Trưng giữ nguyên tim cũ.
- Quang Trung y 2510 → 4153 giữ tim cũ vì hai dãy nhà vẽ từ v6 đứng ở đó ; y 4153 → 5270 nối dần sang tim đo (tim đo nằm phía tây 1,3 - 1,7 m).
- Đoán : hầu hết bán kính góc của Vũ Trọng Phụng ở ngã tư x -1400, góc Nhà Thờ x Phạm Hồng Thái, An Ninh x Tiền Phong ; Vũ Trọng Phụng nam x < -3000, nhánh bắc x -1300 → -3300 ; Hàn Giang đầu bắc (tới 2 m) và y 6250 → 3080 ; An Ninh sau (-15300, 16325) và Quang Trung sau y 13420 nối về OSM ; loài cây ; cột, biển ghi « ước đoán » trong cot/bang_cot.csv.
- Chưa làm : nhà hai bên ngõ Hàn Giang (dữ liệu mái nhà không có khu này) ; THD_CP (góc đông bắc Nhà Thờ x Trần Hưng Đạo) đứng lấn hè đo được 8 m² ; không vẽ băng rôn, cờ phướn, cổng trang trí, chậu cây.

### Vòng 3 (vong3_so_do.json, 26/12/2026)
Lê Lợi, Tô Hiệu, Bắc Sơn, Xuân Đài, Sơn Hòa, Nguyễn Du (đảo cỏ tam giác, nhánh đông Bắc Kinh), Tam Giang, Bạch Đằng (tuyến chính và nhánh lên vòng xuyến).
- Mục thêm trong vong.py : đảo có `do` (bó vỉa sơn đỏ trắng), lối đi cắt qua đảo, hàng cắt tỉa trên cỏ, `vung` (bề rộng dải hè), `rao_cay()`, `RONG` (ghep.py đưa bề rộng đường theo OSM cho phố chưa đo). Dải gạch vàng không chạy qua đảo. Góc phố đo hai lần (vòng 1 và vòng 3) : lấy góc của vòng mới, via.py bỏ góc cũ cách dưới 6 m.
- Lê Lợi, Tô Hiệu : giữ tim theo ảnh vệ tinh, KHÔNG theo GPS của số đo (lệch 4 - 7 m, chạy lên mái nhà). Bề rộng thì theo số đo.
- Bắc Sơn, 40 m đầu bắc : bẻ sang tây 1,5 - 3 m để tránh dãy nhà vẽ từ v6 ở góc Nguyễn Văn Tố ; đoạn này hẹp hơn thật.
- Sơn Hòa cạnh THD_HHT hẹp còn 2,15 m phía đông ; đầu bắc Nguyễn Du dịch đông 1,5 m tránh THD_G1.
- goc_nha.json : B5, B6 tính lại ; THD_HHT, THD32A, THD_GB sửa tay mặt sau để không đứng ra Sơn Hòa, Bắc Sơn. tran_hung_dao.mjs : hai dãy nhà bên miệng Lê Lợi lùi, miệng rộng 14 m.
- Đoán : khúc giữa Lê Lợi và Tô Hiệu, gạch hè hai phố này ; Sơn Hòa phía nam Xuân Đài ; Nguyễn Du y -15200 → -16500 ; tim nhánh đông Bắc Kinh ; mép bắc Bạch Đằng x -14000 → -20000 và cả phía tây x -20500 ; góc không đo vẽ bằng cung tròn ; loài cây, vài cột.
- Chưa vẽ : biển quảng cáo lớn, ô chợ Bắc Kinh, ghế đá, đồ tạm ; Tam Giang phía đông x 7440 ; Bạch Đằng phía đông cầu Hồng Quang ; dải cỏ phía sông của Bạch Đằng đang là gạch.

### Vòng 4 (vong4_so_do.json, 26/12/2026)
Hồng Quang, Hoàng Hoa Thám, ĐL Hồ Chí Minh, Minh Khai, Đội Cấn, Bắc Kinh (nhánh tây), Đồng Xuân.
- Mục thêm trong vong.py : `lan` (phố đôi giữ hai tim OSM một chiều, dời vào giữa làn đo được), dải phân cách có `mui` (chỉ sơn đỏ trắng hai mũi), `rao` (bụi xén chạy sát mép), `bui()` (bụi hình cầu). Các vòng không vẽ vào `TRANH` : map trường và quảng trường Độc Lập.
- ĐL Hồ Chí Minh là một lòng đường hai chiều : chiều thứ hai của OSM đã bỏ.
- Quảng trường Độc Lập (doc_lap.py) : chỉ sửa miệng Hồng Quang, bờ bắc và nam Hoàng Hoa Thám, hai mép ĐL Hồ Chí Minh. KHÔNG dời cả quảng trường theo độ lệch chung (+58, +30) : đảo, dãy nhà nam và các nhà đã vẽ đang khớp ảnh vệ tinh và khớp nhau, dời là lệch nhà.
- ghep.py : quanh vòng 4 trở đi và quảng trường, nhà khối không được lấn lòng đường quá 0,6 m² (`GAN_DO`).
- via.py : góc không đo mặt nhà mà gần thẳng thì phía ít lòng đường hơn là phía nhà ; vỉa hè góc không được cắt ngang lòng đường đã đo (`LONG_DO`). Lỗi này từng chắn ngang Minh Khai, và đoạn nối An Ninh, Nguyễn Du của vòng 2, 3.
- Đoán : khúc giữa Đội Cấn ; Bắc Kinh y -11800 → -15900 ; Hồ Chí Minh phía tây Trần Bình Trọng (± 1,5 m) và x -36000 → -38300 ; bờ đông Hồng Quang (± 0,5 - 0,8 m), mũi dải phân cách y 9290 ; phần lớn bán kính góc ; vài đèn, bụi cây nội suy ; loài cây.
- Chưa vẽ : rào ống đen giữa Hoàng Hoa Thám, dải cỏ trên hè Hồng Quang, dải đỗ xe cạnh sân vận động (đang là hè), ô chợ, băng rôn, ghế ; ngã sáu và ngã Nguyễn Trãi - Tuệ Tĩnh ngoài phần miệng phố.

### Vòng 5 (vong5_so_do.json, 26/12/2026)
Hoàng Văn Thụ, Lý Thường Kiệt (tên trên Google và trên ảnh giao việc là « Trần Phú » ; biển phố tại chỗ ghi Lý Thường Kiệt nên giữ tên này), Tuy An, Tuy Hòa, Ngân Sơn (phố mới, một chiều về đông nam), Nguyễn Trãi, Chi Lăng, Ngã Sáu, ngã năm Nguyễn Trãi - Tuệ Tĩnh - Chi Lăng - Hoàng Hoa Thám.
- Mục thêm trong tệp : `san`, đa giác lòng đường mở của ngã nhiều nhánh, ghép từ bó vỉa các góc ; vong.py lát hè 3,2 m quanh nó.
- Đoán : hai đoạn đầu và cuối Tuy Hòa, Ngân Sơn sau số 28 (x > -33400) ; Hoàng Văn Thụ từ số 9 tới Bạch Đằng ; Nguyễn Trãi phía nam số 77 (rộng 7,5 m, sai 1,5 m) ; góc bệnh viện ở ngã năm (theo mảng cây trên vệ tinh) ; miệng Mạc Thị Bưởi, Nguyễn Thái Học và Lý Thường Kiệt quá Tuy Hòa chỉ là đoạn cụt vài mét ; Tuệ Tĩnh giữ tim cũ (thật lệch bắc khoảng 2 m ở miệng ngã năm).
- Dữ liệu nhà khối gần như trống giữa Tuy Hòa, Ngân Sơn và phía nam : hai phố này đang chạy giữa bãi cỏ.
- Chưa vẽ : nắp cống, song thu nước, hàng rào trường Võ Thị Sáu, ô chợ, băng rôn.

## Vòng 6 và tải nhanh hơn (26/12/2026)
`vong6_so_do.json` : Võ Thị Sáu (phố mới, 95 m) và Chương Dương (bờ nam sông, từ đầu cầu Hồng Quang tới x -10388 ; `san` : khoảng nhựa đầu cầu, bãi đỗ bên sông). Đoán : hai góc Võ Thị Sáu - Nguyễn Trãi, cạnh tây đầu cầu, hai đoạn Chương Dương bị cây che.
Tải trang : `hat()` (via_he.js) gom hạt theo màu ; cột cùng mẫu chép lại từ bốn kiểu dây rối (`chep` trong cot.js) ; điểm gờ chỉ chia nhỏ ở gần phố có nhà theo thông số (thanh_pho.js).

## Phạm Sư Mệnh và Chợ Con : nhà theo thông số (26/12/2026)
`pham_su_menh.mjs` (31 nhà, 4 tường rào, mã PSM_) và `cho_con.mjs` (44 nhà, mã CC_, từ Hai Bà Trưng tới Phạm Sư Mệnh) chạy sau quang_truong.mjs, trước nan_pho.py. Vỉa hè do vong1 vẽ nên `VIA` rỗng. Ảnh gốc : Street View tháng 7/2017 (lưu riêng). Chợ Con phía đông x -2150 không có Street View : giữ nhà khối.
Đoán : một phần số nhà (có chữ B, K…), chiều sâu các cơ quan bên đông Phạm Sư Mệnh, tầng trên bị cây che, tường tây nhà CC_29 (nới 1 m cho lòng đường Chu Văn An). Danh sách giao ChatGPT : 21 + 33 mặt tiền.

## Bắc Sơn và Phạm Hồng Thái : nhà theo thông số (26/12/2026)
`bac_son.mjs` (84 mục, mã BS_, trong đó 4 tường rào) và `pham_hong_thai.mjs` (143 nhà, mã PHT_). Thứ tự : cho_con → bac_son → pham_hong_thai → nan_pho.py → via.py → le_thanh_nghi → cot_pho.py. pham_hong_thai chạy sau bac_son vì chiều sâu nhà cắt theo nhà đã có ; `nan_pho.py` không dời nhà BS_ (danh sách bỏ qua). Ảnh gốc : Street View tháng 7/2017 và 6/2019 (lưu riêng).
- Bốn góc Bắc Sơn × Phạm Hồng Thái là BS_10A, BS_10 (sâu 3 m), BS_9A, BS_7. Hai góc bó vỉa phía nam trong vong3_so_do.json dời lên bắc 5,2 và 2,8 m cho khớp mặt nhà : số cũ để lòng đường ăn vào BS_7.
- `goc` + mặt tiền xiên hoặc cong (`N.cong`) : nha.js dựng hông theo vách thật (PHT_16, PHT_32B).
- Đoán : mọi chiều sâu, tầng trên bị cây che, một phần số nhà. Miệng Lê Lợi và Tô Hiệu trên map lệch ảnh 6 - 7 m (giữ đường của map, nhà 18 → 44B co giãn theo). PHT_10B bỏ vì trùng BS_10 và BS_8.
- 26/12, đợt 3 : 71 mặt tiền ChatGPT nữa (125 trên 126). Số 56 : ảnh vẽ lại đúng (đá rửa, cửa xếp sắt), ban công vẫn là khối 3D.
- Góc đông Nguyễn Văn Tố : nhà cuối dãy v6 cũ gỡ bỏ (`XOA` trong nan_pho.py, ghi vào `nan.xoa` của doi.json) để đặt số 52 → 46 đúng chỗ ; bốn nhà này sâu 6,5 m tới vách nhà cũ còn lại.

### Trần Hưng Đạo sửa lại theo ảnh chính thức 6/2025 (26/12/2026)
Chỗ từng dựng nhầm là « Bia hơi » (anh LE chỉ ra) là công ty xổ số : THD_XS (5 tầng) và THD_BIA (dãy vàng cũ 2 tầng, mã giữ nguyên). Cùng lượt sửa : KM, RS, NN giữ, ND, GO, CP → CP + CP2, NT, MT (2 tầng xám trắng), BX, IN, XD, NH2, KTX → KTX + KTX2, TRG → TRG + TRG2, XDO, GN, VPG, DOR, 90. Bỏ SOC (không có nhà đó, IVY và NEM giáp nhau : vách chia ĐOÁN). Bề ngang và chiều cao các nhà này ước lượng theo tỉ lệ ảnh ; vị trí XD ít chắc nhất. V98 không có nhà thật, còn giữ nhà mẫu.
Google có ảnh chính thức 6/2025 khoảng 10 m một điểm trên đoạn này : dùng để thay các nhà mẫu `doan` khi cần. Đơn vẽ ChatGPT : 27 ảnh, `tran_hung_dao_<mã>_mat_tien_sau.png`.

## Nhà thờ Hải Dương (26/12/2026) : `v37/cong_trinh/nha_tho.js`
Khối 3D riêng, nối vào thanh_pho.js bằng ba lời gọi `NT.sua`, `NT.khoi`, `NT.dung`. 63 400 tam giác, 3 lưới (nhà thờ ; cổng, rào, nhà phụ ; gạch sân), vật liệu lấy từ atlas chung, không có điểm ảnh Google. Ảnh gốc 2021 - 2025 và vệ tinh lưu riêng.
- Đo trên vệ tinh : mặt bằng 34,4 × 16,3 m, trục lệch -5,03° (mặt tiền quay ra TÂY, nhìn xuống sân ; sườn bắc dọc Trần Hưng Đạo), bước gian 4,08 m, 8 đầu hồi mỗi bên, tháp chuông vuông ở góc đông nam, phòng thánh, nhà vòm cuốn, nhà xứ, sân.
- Đo trên ảnh chính diện (đã nắn phối cảnh) : các tầng gờ 4,25 / 8,2 / 11,46 m, đỉnh vòm 13,5 m, thánh giá 16,1 m, vị trí trụ và cửa.
- Ước lượng : chiều cao sườn, tháp (khoảng 16,2 m), tường đông, cổng (9,9 m) và rào, nhà xứ, nhà vòm (11 gian), núi đá Đức Mẹ, nhà mái đỏ phía tây, tường nam.
- Hoa thị ở đầu hồi hai sườn là đĩa trát bịt kín có treo vòng lá (ảnh 2/2024 và Noel 2024) ; chỉ cửa tròn tầng trên mới có nan.
- Bỏ : THD_NTH, THD_CQ1, THD_CQ2, khối 3XDTV6, 4 cây `hoang_nam` khảo sát cũ nằm trong sân.
- Cây trong sân (đoán loài theo tán) : 4 sấu cao 7 - 8,5 m tán 6 - 8 m, 1 bằng lăng 6,5 m tán 5 m, 2 bàng Đài Loan 6 - 6,5 m tán 3 m ; tọa độ trong `sua`. Cây vỉa hè trước nhà thờ : tán thu còn 6,2 m, thưa hơn.
- Dãy nhà bờ nam (TQT … V99) trong tran_hung_dao.mjs dừng cách cổng thật 18 m : mô-đun tạm giãn sáu nhà × 1,5 và V98 cho giáp cổng. Cần đếm và đo lại dãy này ; khi V99 đổi chỗ thì phần giãn tự tắt.
- Dãy DOR → V99 nới rộng ngày 26/12 trong tran_hung_dao.mjs (56 m từ VPG tới trụ cổng, đo trên vệ tinh) ; nhà mái đỏ chữ L phía đông nằm trong uy_ban.js.

## Trụ sở Uỷ ban cũ, 93 Trần Hưng Đạo (`v37/cong_trinh/uy_ban.js`)

Dựng riêng bằng hình thật, không qua bảng thông số : `chuanBiUyBan` (gọi trong `taiThanhPho`) bỏ nhà tạm `BO_NHA` cùng cây, bồn hoa đứng vào chỗ rồi trả các khối va chạm ; `dungUyBan` (gọi trong `dungThanhPho`) dựng hai lưới gộp và cây. Chỗ móc vào `thanh_pho.js` có dấu `[UY_BAN]`.
Toạ độ mét (s sang tây, o ra phố, z cao), gốc `GOC` = giữa chân mặt tiền, góc `A`. Chữ, tranh, quốc huy, gạch đều vẽ bằng canvas. Sửa một con số trong file là đủ.

## Vỉa hè trước nhà thờ và Uỷ ban cũ (`v37/cong_trinh/via_rieng.js`)
- `moLoiXe(V, E, W)` khoét gạch vỉa hè giữa hai cung gờ, trải nhựa vào cổng, dốc lên ở đoạn cuối ; gọi trước khi tính va chạm. `dungCayGia` : cây thật lấy mẫu trong cay_mau, thân to, nghiêng, vỏ riêng.
- Cột, cây, biển, tủ, ô che trước nhà thờ khai trong `DV` và `CAY_GIA` của nha_tho.js ; `sua(DO, V, COT)` chỉ dời cột tại chỗ hoặc thêm cuối bảng. Không bao giờ xoá phần tử của `COT.cot` : `day` và `nha` gọi cột theo số thứ tự (bản trước xoá ba bồn hoa trong uy_ban.js nên dây các phố sau bị lệch ba cột).
- Theo ảnh : thứ tự cây già, cột tủ viễn thông, cột camera, biển, tủ, ô ; góc gờ hai cổng Uỷ ban ; bồn cỏ sao (`VUON`). Đoán : khoảng cách từng món (sai khoảng 1 m), chỗ cột bê tông giữa hai cổng Uỷ ban, loài thông trong vườn (dùng mẫu hoàng nam), chữ trên biển đồng.

## 19 nhà đường Thanh Niên (26/12/2026)
Mô hình GLB anh LE nhờ ChatGPT dựng (nhà 01 - 17, 19, 20 ; nhà 18 anh bỏ). `thanh_nien_nha/lay.mjs` giải mã nhà 03, 19 ; `dong.py v37/cong_trinh/thanh_nien` gom mỗi nhà một ảnh webp + nha.bin ; `dat.py v37` ghi dat.json và nha/thanh_nien.json (năm cửa hàng thấp xen giữa). Trong game : `v37/cong_trinh/thanh_nien.js`.
- Vị trí : giao tia nhìn từ 2 - 6 ảnh, sai chừng 0,5 m ; bề rộng, chiều cao kéo theo số đo (GPT chỉ ước lượng). Số điện thoại trên biển nhà 01 đã che.
- Đoán : chỗ nhà 01 (chỉ có một đường dẫn, không có ảnh), nhà 16 (bị cây che), mọi chiều sâu. Nhà bên cạnh chưa dựng vẫn là khối thô (TNK_…).
- Nhà v5 ở y 6560-6755 và 6990-7600 bị thay. Tấm rèm bờ hồ chắn ngang Thanh Niên (y 7970 và -7010) đã bỏ.

## Hiệu sách 19 Trần Hưng Đạo và phố Lê Lợi (26/12/2026)

- `v37/cong_trinh/hieu_sach.js` : hiệu sách dựng khối riêng theo hai ảnh của anh LE. Góc giữa hai mặt = góc hai con đường (79°), góc vát 2,8 m. Mặt bằng (HS_F, HS_S) phải trùng với `cong` của số 19 trong tran_hung_dao.mjs : khối đó chỉ còn để tính vỉa hè, `boNha` bỏ nó lúc vẽ. Đoán : đoạn mặt Lê Lợi bị cây che, mặt sau, bên trong.
- `le_loi.mjs` (18 nhà, mã LL_) : nhà NGẪU NHIÊN theo yêu cầu của anh LE, dựa trên hai ảnh nhìn từ hai đầu phố. Chạy sau pham_hong_thai.mjs, trước nan_pho.py.

## Hiệu sách 19 : mặt tường bằng ảnh (26/12/2026)
`hieu_sach_anh.py` ghép bốn ảnh ChatGPT (tu_lieu_cg/hieu_sach/) thành `v37/cong_trinh/hieu_sach.webp`. `hieu_sach.js` dán theo bảng `TO` : `Z` khớp hàng trong ảnh với độ cao thật, `lo` là ô cửa (lùi vào thật). Mái ngói, diềm mái, thanh chống, ban công góc, hộp biển, lan can sân thượng vẫn là khối. Phần mái ngói vẽ trong ảnh mặt Trần Hưng Đạo không dùng.

## Trần Hưng Đạo quy hoạch lại (26/12/2026)
Vách từng nhà đọc trên dãy ảnh dài hai bên phố (ảnh chính thức 6/2025, cứ 10 m một điểm), tổng dài từng đoạn so với ảnh vệ tinh, lệch 1 - 2 m. Sửa lớn : dãy nam sát quảng trường (`quang_truong.mjs`) trước đây lệch 11 m về phía tây, miệng Tô Hiệu lệch 4,4 m (tường trống của một nhà cao bị nhận nhầm là lòng đường). Mái nhà cao trên ảnh vệ tinh ngả về phía đông : lấy chân tường, đừng lấy mép mái.
- `N.theo = { f, s }` : bốn góc nhà ghi theo [dọc tim đường, cách tim đường], dùng khi vách không vuông góc với phố.
- `N.xeo = { dau: 'tay' | 'dong', h: [x, y], r }` : nhà góc, hông chạy theo hướng h của phố ngang, góc bo r mét.
- Chưa có ảnh vệ tinh từ d 21300 trở đi : hai khối cuối (THD_KTX, THD_KTX2) giữ chiều dài cũ.

## Trần Hưng Đạo : bó vỉa, hè, đồ đạc trên phố (26/12/2026)
- `thd_long.py` : lòng đường và bó vỉa đo trên 54 cặp ảnh 6/2025 (bảng `THD` của `mat_cat.json`), bảng `MIENG` = miệng các phố ngang. Lòng đường 9,5 m, trước đây vẽ 12 m. `via.py`, `ghep.py`, `cot_pho.py` đọc từ đây.
- `thd_do.json` : cây, cột, tủ, biển, ô che, bụi, băng rôn, đọc trên ảnh ; [d dọc trục, bên, …, cách tim]. Sửa đồ đạc thì sửa bảng này.
- Chạy : `cay/cay_pho.py ../../v37/tp cay` trước `via.py`, rồi `cot_pho.py`. Mẫu cột ở `v37/cot.js`.
- `moLoiXe` (via_rieng.js) tự kéo lối xe của nhà thờ và Uỷ ban cũ tới bó vỉa mới, nếu cách dưới 4 m.
- Chưa chắc : hai nhà cuối phố phía bắc (KTX, KTX2), vạch sang đường đầu Quang Trung (lệch khoảng 3,5 m so với vệ tinh).

## Đại lộ Hồ Chí Minh, quảng trường Độc Lập → Trần Bình Trọng (26/12/2026)
- `ho_chi_minh.mjs` (48 nhà, mã HCM_) : chạy sau quang_truong.mjs, trước nan_pho.py. Vách nhà đo trên dãy ảnh dài hai bên phố, tổng dài so với ảnh vệ tinh. Đường, bó vỉa : pho `ho_chi_minh` trong vong4_so_do.json.
- Bên lẻ (39 - 93) : mặt tiền ảnh ChatGPT, khóa M trong cg_nha.py ; ảnh số 47 chép nhầm biển của 49 nên bỏ biển. Bên chẵn (64 - 24) : thông số, chờ ảnh.
- Số 28 dựng thành sáu nhà nhỏ 28A - 28E theo ảnh 2019 và 2023 (nay là công trường). Số 66 là tường hông của nhà quảng trường, không dựng.
- `bien.r` của mặt tiền phải là một đoạn [đầu, cuối] ; ghi một con số thì cả lưới 18 nhà cùng nhóm biến mất (NaN).
- Cây, cột, biển, tủ từ quảng trường tới số 24 (vong4_so_do.json) : đọc trên ảnh 6/2025 trải lên mặt phẳng hàng cây, mỗi vật thấy từ hai điểm chụp nên suy ra được cả khoảng cách tới tim đường. Mẫu mới `bot_xanh` (bốt gác cạnh số 93) trong v37/cot.js.
- Chưa giống : mặt bên số 24 quay ra Trần Bình Trọng còn trống (ngoài thật là quán cà phê), sân hai bên còn là cỏ.

## Đại lộ Hồ Chí Minh, đoạn phía tây : Trần Bình Trọng → Ngã Sáu (26/12/2026)
- `ho_chi_minh_tay.mjs` (25 nhà dân, mã HCT_) : chạy sau ho_chi_minh.mjs, trước nan_pho.py. Công trình lớn là hình riêng trong `v37/cong_trinh/ho_chi_minh_tay.js` : cổng công ty bơm, công an, điện lực, nhà thờ Tin Lành, viện kiểm sát, nhà vàng kiểu Pháp, nhà kem tường trắng, trường Võ Thị Sáu, tường sân vận động, chùa Đông Thuần, Trường Hạ. File này tự bỏ khối thô trong các khu đất (DAT_RIENG), tự mở lối xe (LOI), tự trồng cây trong sân (CAY).
- Chỗ đứng khối nhà : ảnh vệ tinh trải theo tim đường, chân tường = mái + 0,24 lần chiều cao theo d. Hình dáng : ảnh Street View 9/2022 (không có ảnh Google chính thức ở đoạn này), toạ độ GPS của ảnh lệch 8 - 32 m nên vị trí lấy theo vệ tinh.
- Cây, cột, biển : pho `ho_chi_minh` trong vong4_so_do.json, d > 124, sai khoảng 1,5 m.
- Đoán : số tầng và mặt nhà công an (cây che), mặt sau các toà nhà, tháp chuông nhà thờ Tin Lành, bề rộng nhà ống (± 0,5 m). Trong sân vận động chỉ có cỏ : anh LE chỉ cần tường.
- Chờ ảnh ChatGPT mã W…, S….

## Quang Trung quy hoạch lại (26/12/2026)
- Đi lại 32 điểm chụp 6/2025, hai bên, ghép dãy ảnh dài ; vách chung đo từ hai điểm, khối so với vệ tinh (mái nhà cao ngả về đông chừng 0,4 m mỗi mét cao). Bảng cũ sai dưới 0,5 m gần hết ; sửa : thêm QT_2C và 35C, dời vách 5, 7, 9, 11, 15A, 28.
- Nhà góc QT_G2 có hai mặt phố, đo tay trong `goc_nha.json` (goc_nha.py giữ nguyên mã này).
- Khu cơ quan dựng riêng : `v37/cong_trinh/quang_trung.js` (tường trắng chữ thọ, cổng búp sen, nhà vàng, nhà ủy ban, cổng 47, rào xanh và biển Sở Tài chính, Sở Y tế, nhà văn hóa). Chân nhà ở bảng `NHA`, lối xe `LOI`, cây trong sân `CAY`. Nhà 47 và nhà chính Sở Tài chính vẫn là nhà có ảnh trong quang_trung.mjs.
- Bồn cây vỉa hè khu cơ quan : dãy `BON` trong cot_pho.py.
- Đoán : mặt sau, sân trong, chiều cao các nhà xa phố (nhà ủy ban, Sở Y tế).

## Trần Hưng Đạo, 28 mặt tiền vẽ lại
- Biển còn sót trên ảnh tường : phép `to` trong sua_chu.py tô lại đúng ô.

## Hai Bà Trưng quy hoạch lại (26/12/2026)
- Đi lại 36 điểm chụp, ghép dãy ảnh dài hai bên, vách chung đo từ hai điểm rồi so ảnh vệ tinh. `o_pho/hai_ba_trung.json` nay ghi vách và mặt nhà đã đo : KHÔNG chạy lại `hai_ba_trung/xuat.py` (sẽ ghi đè số đo).
- Lòng đường 5,28 m, mặt nhà trơn theo phố (`MAT['hbt']`), 12 cột điện đo thật, 25 cây có tên loài (bảng Q2 trong cay_pho.py ; cây tự động trong 300 u quanh trục bị bỏ), vạch vàng đứt giữa đường, vạch sang đường, 5 biển.
- Góc Trần Hưng Đạo : THD_79 có góc sau ghi tay để áp vào nhà 79A.

## Nguyễn Văn Tố và Canh Nông làm lại (26/12/2026)
- Dãy nhà v6 và `tp/canh_nong.*` cũ không dùng nữa (các tệp giữ lại vì `canh_nong.js` còn cho mượn `langTru`). Khối, cây, cột v6 nằm trong đa giác `XOA` (nan_pho.py) bị bỏ.
- `nvt_cn.json` : tim → bó vỉa, tim → mặt nhà, hai bên, theo d (đơn vị map dọc tim đường kể từ x = -17385). nan_pho.py, cot_pho.py, cay_pho.py, nguyen_van_to.mjs cùng đọc.
- `nguyen_van_to.mjs` : 49 nhà NVT_, 60 nhà CNG_, 6 nhà QB_ (góc Quang Trung, ĐOÁN). Đầu đông dãy bắc Canh Nông : vách xoay dần vì tim đường gãy 10°.
- `v37/cong_trinh/nguyen_van_to.js` : trường Ngô Gia Tự, mầm non, chùa Phong Hanh, hai trụ sở, trung tâm vàng, đất đang xây ; `cong_cu.js` : hàm dựng dùng chung với ho_chi_minh_tay.js.
- Hai ngõ phía bắc hẹp còn 3 m (ghep.py). Cây : Q3, Q4 trong cay_pho.py ; cột, dây, biển, tim đường : cot_pho.py (« ước đoán » trong bang_cot.csv là cột thêm cho đủ quãng dây).
- Biển tên phố : ô `PHO` trong v37/cot.js, cot_pho.py tự ghi tên theo phố ; phố mới thì thêm tên vào `PHO`.
- Chạy lại : ghep, do_anh, do_pho, chi_tiet, mọi bảng .mjs, nan_pho, cay_pho, via, le_thanh_nghi, cot_pho (khoảng 4 phút).
- Đoán : mặt sau nhà, chiều cao và các tầng mái chùa, nhà lớp học mầm non ; vách khó thấy (±0,5 m) : NT25, NT33, NT20A, NT20D, CN13, CS08A, CS42, NT06.

## Mặt tiền ChatGPT đợt 26/12/2026, và tờ ảnh tải theo khoảng cách
- 37 nhà Quang Trung (Q…) và 24 nhà bên chẵn Hồ Chí Minh (M…) thêm vào `cg_nha.py`. Trong bảng nhà gọi `cg('<mã>', { cong, goc, xeo, theo, mai, t1 })` : giữ hình góc phố, thêm mái bạt 3D (`z` = độ cao mép trên, đặt dưới biển).
- `chan` (phần đỉnh có tường đặc phía sau, 0 → 1) phải thấp hơn vai của trán tam giác, trán vòm, nếu không sẽ lộ một tấm chữ nhật.
- Tờ `anhN.webp` xếp theo phố (chữ đầu của mã). Mỗi tờ có bản `anhN_nho.webp` (1/8). Trong thành phố, tờ bắt đầu bằng bản nhỏ ; `theoGan` (nha.js) tải bản nét khi người chơi tới gần 90 m, bỏ khi xa hơn 150 m, mỗi lúc một tờ. Trang chỉnh nhà vẫn tải bản nét.

## Phố Bắc Sơn, quy hoạch lại (26/12/2026)
- 27 điểm chụp (2017-07 đoạn bắc, 2019-06 còn lại), dãy ảnh dài hai bên, vệ tinh nắn theo phố. Phía nam số 40 và 59 : vách cũ đúng trong 0,3 m, giữ nguyên. Phía bắc : tim đường cũ lệch tây tới 5,6 m, vẽ lại (`truc` của bac_son trong vong3_so_do.json) ; nhà 42 - 52, 61 - 69 đo lại, thêm BS_71 ở góc ngõ Hàn Giang.
- d trong bảng của `bac_son.mjs` tính từ 20 đơn vị sau nút Nguyễn Văn Tố, nên các d cũ ở phía nam không đổi ; `DAU` kéo tim thêm lên bắc cho nhà d âm.
- Nguyễn Văn Tố ở phía tây Bắc Sơn chỉ là ngõ (rộng 3,6 - 3,8 m), nằm bắc hơn 3 m : `NVT` trong nan_pho.py bẻ ở (-16431, 2988). Bảng nhà, cây, cột NVT vẫn dùng tim cũ (d không đổi).
- Nhà góc 52 : BS_52 là dải mặt tiền phía Bắc Sơn, NVT_NT50 là thân nhà phía Nguyễn Văn Tố ; cùng một căn.
- `v37/cong_trinh/bac_son.js` : cơ quan số 30, 20, 16, 45 dựng riêng, bỏ khỏi bảng ; TRUC trong đó phải trùng `truc` ở trên. Đoán : mặt sau, cổng số 45, dãy ngang số 16.
- Chụp nhanh dãy ảnh, cách đo : /mnt/project-files/Map-ecole/releve/day_mat_tien/bac_son/DOC.md.

## Phạm Hồng Thái quy hoạch lại (26/12/2026)
- Tim, bề rộng : `PHT`, `MAT['pht']` trong nan_pho.py (tim cũ lệch bắc 3 - 5 m ở đầu tây, lệch nam 3 - 4 m ở đầu đông) ; vách nhà : pham_hong_thai.mjs (x theo `TRUC`, phải giống PHT). Đổi tim thì phải chạy cả ghep.py.
- Miệng phố phía quảng trường : MEP trong doc_lap.py. Góc Quang Trung, Hai Bà Trưng : goc_do.json ; Nhà Thờ : vong2 ; Bắc Sơn, Tô Hiệu, Lê Lợi bo cung tròn (`bo` trong vong3).
- Tô Hiệu, Lê Lợi : miệng phố dời về đúng ảnh, chạy tiếp lên bắc tới Đô Lương (`to_hieu_bac`, `le_loi_bac`, theo vệ tinh, chưa có nhà riêng).
- Cột, dây, biển, ô, cây : pham_hong_thai_do.json (vong.py nạp ; `doan` = cột đoán).
- Đoán : lưng nhà, mặt tiền 80C, 102, 104, 106, bảy cột điện phía nam, phần bắc Tô Hiệu, Lê Lợi. Ảnh 7/2017 ; sai dọc phố tới 2 m.

## Vòng 7 : quy hoạch Hồng Quang, Hoàng Hoa Thám, Đoàn Kết, Thanh Niên bắc, Trần Hưng Đạo đông
- Lòng đường, hè, dải phân cách : `vong7_so_do.json`, `vong1_so_do.json`, `ghep.py` (SUA).
- Dãy nhà : `quy_hoach.json` → `quy_hoach.mjs` → `v37/nha/{doan_ket,hong_quang,hoang_hoa_tham,thanh_nien_bac,tran_hung_dao_dong}.json` (mã DK_, HQ_, HT_, TB_, TX_). Chạy sau le_loi, trước nan_pho.
- Khối lớn, rào, cổng, sân : `v37/cong_trinh/quy_hoach.js` + dữ liệu `quy_hoach_so_do.js` (DON = dải bỏ khối thô).
- Chưa có mặt tiền vẽ. Đoán : mặt sau, nhà ga cuối Hồng Quang, ao cạnh Thanh Niên bắc.

## « Đi tới… » (`v37/di_toi.js`)
Phím « . », menu, hoặc `?toi=50+tran+hung+dao`. Số nhà lấy từ `v37/nha/*.json` ; số không có thì ước chừng theo hai nhà gần nhất. Nơi quen : mảng NOI.

### Cây, cột, bồn cỏ, ao sen của vòng 7
- `vong7_cay.py` : bảng cây, cột, biển, dây, bồn cỏ, bụi xén đọc trên dãy ảnh nắn ở mép bó vỉa ; ghi vào `vong4_so_do.json`, `vong7_so_do.json`, rồi chạy lại `ghep.py` và các bước sau. Dãy có « ~ » là ước đoán (chỗ không có điểm chụp).
- `sen.py` → `v37/cong_trinh/sen_so_do.js` : lá, hoa sen trên ba ao cạnh Hồng Quang. Mẫu nhà chờ xe buýt : `nha_cho` trong `v37/cot.js`.

## Mặt tiền ChatGPT Nguyễn Văn Tố, Canh Nông (27/12/2026)
- Khóa trong `cg_nha.py` : N… = Nguyễn Văn Tố (NT01 → N01), K… = Canh Nông (CN01 → K01 ; chữ C đã là Chợ Con). 108 nhà, đủ cả hai phố (đợt 1 : 48 nhà bên số lẻ ; đợt 2 : NT50, NT52, NT00–NT16A, CN45–CN67 ; đợt 3 : NT16B–NT22, CS04 ; đợt 4 : CS06–CS50, khóa KS…), từng ảnh đã so với ảnh khảo sát. Hai chữ N, K xếp vào các tờ ảnh cuối (`nhom` trong chatgpt.py) để các tờ cũ không đổi.
- Trong `nguyen_van_to.mjs` : `cg('N01', { goc, theo, san, t1: { mai } })`, giữ góc phố, sân, cổng đã đo ; mái bạt là khối 3D, `z` đặt ngay dưới biển.
- Ảnh có lỗ giữa con tiện trên đỉnh (N29, K31) : nhập với tên file có « lan_can » để lỗ trong suốt.
- Tầng ChatGPT đoán vì cây che : N01, N07 (ảnh vẽ bốn tầng, chỉ dùng ba), N13, N31, K13, K15, K35, K49, K55, K57, K59, K61, K63, N06, N08, N16B, N18, N20A, N20D, KS04, KS06, KS06B, KS10, KS14, KS34, KS40, KS42, KS50 ; KS48 : nhà thật lùi sau cổng, ở đây mặt tiền đặt sát phố. NT20C2 : nhà xám chỉ thấy mép, dựng tham số. K39 : chỉ dùng tầng trệt.
- Đổi mái, z mà không đổi khối : chạy riêng `nguyen_van_to.mjs`, rồi trả lại `v37/tp/khoi_do.json` cũ (các bước sau đã ghi thêm vào tệp này).

## Mặt tiền ChatGPT Hai Bà Trưng (27/12/2026)
- Mã `A` + số nhà (`HĐ3` → `AHD3`) trong `cg_nha.py`. Phố này là bảng JSON : sau `chatgpt.py`, chạy `python3 hai_ba_trung/dat_cg.py <repo>` để đặt vào `v37/nha/hai_ba_trung.json` (giữ góc phố, sân, tường hông ; mái che ghi trong bảng `BAT`), rồi chạy lại các bước như thường. Không chạy lại `hai_ba_trung/xuat.py`.
- Đợt 1 : 60 nhà bên đông (số chẵn), đã so từng ảnh với ảnh khảo sát.
- Phần bị cây hoặc bạt che, ChatGPT đoán : 90, 88, 80, 78, 76, 48, 40, 36, 34, 30, 22, 20, 16, 12, HĐ12, HĐ16, HĐ20, HĐ22, HĐ24, HĐ25.
- Tầng trên cùng lặp lại tầng dưới (ảnh khảo sát không thấy) : 106, 104, 102, 100, 94, 92, HĐ23, 32, 24, 4C. Số tầng đổi theo ảnh : 110, 108, 86, 84, 72, 74, HĐ17 bớt một, 8 thêm một.
- Chưa có ảnh khảo sát dùng được : 44, 30A, 18, 95, 51.

## Trần Hưng Đạo giao Thanh Niên (Thống Nhất), 27/12/2026
- `v37/cong_trinh/thong_nhat.js` : 28 nhà, rào, cổng, cây dựng riêng bằng toạ độ map ; bỏ nhà tạm THD_KTX, THD_KTX2, THD_CQ5 lúc chạy (bảng `tran_hung_dao.mjs` giữ nguyên).
- `quy_hoach_so_do.js` : bỏ tay 7 nhà và 1 rào Thanh Niên phía tây bùng binh ; chạy lại `lam_khoi.py` thì phải bỏ lại.
- `cong_cu.js` : thêm `boKhoiTho(J, đa giác)` và lan can `lc: 'song'` (song thật). Hình `sat`, `sat_hoa` phải kèm uv khi chân rào cao hơn mặt đất, nếu không sẽ thành tấm đặc.
- Đoán : mặt trong sân của nhà mái đỏ và biệt thự trắng, mặt sau, nhà năm tầng phía bắc hội trường.

## Phạm Ngũ Lão, Ngã Sáu, đầu Mạc Thị Bưởi và Ngân Sơn (27/12/2026)
- `quy_hoach.json` : mã PN_ (Phạm Ngũ Lão), MT_ (Mạc Thị Bưởi), NG_ (Ngân Sơn), NS_ (nhà góc Ngã Sáu, có `cong` : f = mặt tiền trái → phải nhìn từ ngoài phố, s = hai góc sau, toạ độ map). Sinh từ `lam_nha_pn.py` trong kho đo.
- `vong8_so_do.json` : tim, bó vỉa, cây, cột (sinh từ `lam_vong8.py` trong kho đo). Bó vỉa Ngã Sáu nằm trong `san[1]` của `vong5_so_do.json`, đã sửa lại 5 đến 8 m ở phía nam và đông vì lần trước chưa trừ độ ngả của mái.
- `quy_hoach_so_do.js` khóa NL : khu cơ quan. `v37/cong_trinh/pham_ngu_lao.js` : tượng đảo giữa, tranh cổ động, bảng tin, băng rôn, biển lớn.
- `ho_chi_minh_tay.mjs` : cuối dãy lùi 4,5 m về phía đông (giao hai hướng nhìn).
- Đoán : mặt sau, chiều cao tượng, cột Mạc Thị Bưởi, chiều sâu nhà quán cà phê góc Nguyễn Trãi. Nguyễn Trãi gần Ngã Sáu chỉ có ảnh Khí Linh nên chưa làm nhà.
- Dãy phía bắc từ d 13985 tới 24750 đã bị phá ngoài đời : dựng lại theo ảnh 6/2019 (yêu cầu của chủ dự án), thay cho rào tôn. 31 nhà PN_E79 tới PN_E109, cổng Công ty Sứ, MediaMart, Điện máy Xanh nằm trong `pham_ngu_lao.js` (DO, XANH, CONG). Cây đoạn này đo trên ảnh 2019. Đoán : chiều sâu nhà, mặt sau, phần trong sân công ty.
- Cờ « = » trong `doc.txt` của `chieu_cao.py` : giữ nguyên chiều cao đo được, không chỉnh. PN_W90 đã bỏ vì là ngõ, các mã khác không đổi số.
- Bạch Đằng d 24612 tới 25440 : chỗ nối ảnh 2025 và ảnh 2022 đã làm một nhà bị tính hai lần. Bỏ BD_E045 (chính là BD_E044), chia lại E046 tới E048 theo ảnh 2025. Các mã khác không đổi số.

## Đường Bạch Đằng (27/12/2026)
- `quy_hoach.json` : mã BD_ (105 nhà dãy bắc, d từ Thanh Niên về Thống Nhất, 1128 m) ; `vong9_so_do.json` : lòng đường, hè, cây, cột đèn, vạch sơn, dải cỏ bờ hồ (thay đoạn Bạch Đằng của vòng 3).
- `v37/cong_trinh/bach_dang.js` : nhà lớn dựng riêng (nhà trắng kiểu Pháp, trụ sở kính, Nhà khách Bạch Đằng, Viettel, ACB, nhà hai mái tam giác), tường tranh, đồ đạc bờ hồ, cờ. Công sở có sân và rào : `quy_hoach_so_do.js`, phố BD.
- Dưới nhà không được còn lòng đường cũ của OSM : ở đoạn d 25950 – 28850 vỉa hè trong vòng 9 rộng quá mặt nhà để phủ hết.
- Miệng Trần Bình Trọng dời 1,8 m về đông (`ghep.py`, SUA) theo khe giữa hai nhà góc.
- Đoán : phía sau nhà, cây trong khoảng xanh đầu hồ, chiều cao nhà lớn (suy từ số tầng).

## Ảnh mặt tiền Luna 5.6 (27/12/2026)
- Lệnh cho ChatGPT : hình chiếu thẳng góc, bỏ hẳn ban công (sàn, gầm, thành, lan can), chỉ để một đường chỉ ở cao độ sàn, ghi rõ số tầng, lan can ở file riêng. Ban công dựng 3D.
- Hai Bà Trưng 37, 49, 85, 101 (101 có 3 tầng). Số 85 : ảnh vẽ thiếu một hàng cửa sổ, tầng 3 lặp lại tầng 2.
- Hai Bà Trưng, 72 nhà còn lại : `hai_ba_trung/lam_mat_tien.py` giữ hàng cắt và cao tầng (ghi cg_nha.py và cao.json, chạy lại được). Nhập lại ảnh thì chạy `sua_anh_tay.py` hoặc `sua_anh_dong.py`, rồi lam_mat_tien.py, chatgpt.py, dat_cg.py, `node tang.mjs ../../v37`.
- Ảnh cũ (`_mat_tien_sau`) còn trần ban công : hàng cắt nhảy qua, hoặc lấp bằng tường (65, 69, 75). Phỏng đoán : tầng 3 của 39, 41, 59, 105 và tầng 4 – 5 của 35, 79A lặp lại tầng dưới ; tầng 3 HT71 ; lan can của các nhà này mượn ảnh nhà khác. Số 79 (tây, 3,1 m) và quán rượu góc HĐ55 là hai nhà khác nhau.

## Chiều cao tầng (27/12/2026)
- Không dùng một chiều cao chung cho cả phố : mỗi nhà đo riêng trên dãy ảnh đã nắn (thước mét), sai số chấp nhận 20 %. Không chặn ngang bằng min, max (cả dãy sẽ bằng chằn chặn) ; quá cao thì giảm dần.
- Các phố trong quy_hoach.json : `python3 chieu_cao.py <doc.txt> --ghi` đổi số đọc thành trường `cao` (sàn tầng là mép ban công, gần máy ảnh hơn mặt tường, nên có hiệu chỉnh). doc.txt và dãy ảnh có thước nằm trong kho đo riêng (chieu_cao/). Phải chạy lại mỗi khi sinh lại quy_hoach.json.
- Hai Bà Trưng : hai_ba_trung/cao.json ; nhà có ảnh dùng cùng số trong cg_nha.py (`cao`), đổi thì chạy chatgpt.py rồi dat_cg.py.
- Tầng bị cây, dây điện che : tang.mjs tính theo loại nhà.
- Hai nhà cạnh nhau không bao giờ có sàn hay mái bằng nhau : `soLe` (tang.mjs) dời ít nhất 12 cm, trong phạm vi 15 % của số đo ; day_pho.mjs gọi cho mọi phố, riêng Hai Bà Trưng chạy `node tang.mjs ../../v37` sau dat_cg.py. Phố ngoài quy_hoach.json (số đọc bằng mắt) còn thêm ± 4 % mỗi tầng.
- Ảnh GPT sai tỉ lệ trên 12 % so với số đo : chatgpt.py (ban_do, keo) giữ cỡ cửa và biển, chỉ co giãn các dải tường trơn ; không đủ tường trơn mới kéo cả tầng.
- Tờ ảnh được gọi bằng `?v=<mã nội dung>` : trình duyệt không ghép nhầm tờ cũ với toạ độ mới.

## Đầu Hai Bà Trưng, chỗ giao Canh Nông
Lòng đường rộng gần 11 m, dải phân cách trồng cây (nan_pho.py, HBT_DAO) chia hai làn, cột điện nằm trên dải. Đo ở hai điểm chụp 2019 cách Canh Nông 12 m và 22 m ; mũi bắc của dải và đoạn thu hẹp ở miệng Đoàn Thị Điểm là đoán.

## Sự lộn xộn của phố (27/12/2026)
- `v37/nha/lon_xon.js` : `dungDayNha` (bó cáp chạy dọc mặt nhà, cuộn dây thừa, dây vào nhà ; chỉ cạnh đường dây `'ha'` của cot.json) và `dungVetBan` (vệt nước, chân tường bẩn). Ẩn khi ở xa.
- `do_dac_that.json` : đồ đạc thấy trên ảnh khảo sát, theo mã nhà. `dat` = [món, s, o, góc, cao chân, kiểu 0-1], `dh` = cục nóng [s, z, o] (0 = không có), `hang: ''` = bỏ hàng quán. quy_hoach.mjs chép vào nha/<phố>.json. Nhà không ghi thì cục nóng đặt ngẫu nhiên theo mã nhà.
- `ma_no` (ma nơ canh, xe/mn1-4.glb) và `phu_bat` (xe trùm bạt, xe/phu_bat.glb) là mô hình Tripo, đặt bằng xe_dung.js ; tiệm quần áo tự có ma nơ canh.
- cot.js : `coc_tre` (cọc tre chống cây), `cay_cut` (cây bị cắt trụi).
- Mặt dưới ban công : lớp hình `min`, tầng `lca` nhận `d` (bề dày sàn), `rang` (phào răng), `den` (số đèn).

## Tờ ban công của ChatGPT (`_ban_cong.png`, 27/12/2026)
- Một tờ ba dải : lan can, viền sàn, gầm. `chatgpt.py nhap <thư mục> <tên>_ban_cong=LW05` cắt thành `LW05_lc`, `LW05_vien`, `LW05_gam` ; mặt tiền phải nhập với đuôi `_tuong` (`<tên>_mat_tien_phang=LW05_tuong`).
- `nan_thang` chỉ nắn lan can cong đều ; gầm hình thang được kéo thành chữ nhật ; lan can sẫm màu lọc trắng ở ngưỡng 225.
- `cg_nha.py` : mỗi tầng `dict(lc, dac, gam, ra, vien, song, s)` ; `gam` dán dưới sàn (`nha.js`, `matDuoi`). Ban công tròn : bộ phận `bc_cung`.
- Sửa tay (nhập lại thì phải sửa lại) : W13 cột cam, trệt W21, W32, W34, lan can và viền W40. W13, W15, W29, W31 tới W34 đang mượn ban công của W07, W19, W28, W19, W07, W28, W23, chờ tờ riêng.

## Hai khu : trường và thành phố (27/12/2026, anh LE)
- Màn hình vào có « Thăm trường » và « Thăm thành phố » (index.html, `moKhu`) ; game.js chỉ được tải sau khi chọn. Link : `?khu=truong`, `?khu=pho`, `?toi=…` (thành phố), link mời (trường).
- game.js : `khu.truong`, `khu.pho` cho biết khu nào đã có ; `canKhu('pho')` / `canKhu('truong')` trả về Promise, tải và dựng nếu chưa có ; `canCho(x, y)` theo toạ độ. Xong thì có sự kiện `khu-pho`, `khu-truong`.
- Tự tải khu kia : trong trường, khi tới gần một đầu phố (`DAU_PHO`) ; ngoài phố, khi cách trường dưới 150 m ; khi « Đi tới », nhìn từ trên cao, sang chỗ bạn chơi.
- Chưa có thành phố thì trường giữ rào, phông, dãy nhà phía tây như v36 (khối hình có `loai` « |cu ») ; có rồi thì đổi sang phố thật (« |doi »).
- `TPh` là vỏ rỗng cho tới khi có thành phố : mã nào đọc `TPh.J`, `TPh.SO`, `TPh.NHA` phải đợi `khu-pho`. Mã chỉ dùng trong trường đặt vào danh sách nạp sau `khu-truong` ở index.html.
- `v37/nhe/map.gz` = v14/map.txt nén lại, không mất gì (nhe.py) ; map v14 đổi thì chạy lại nhe.py.
- Thử bằng máy : phải mở `/v37/?khu=pho` hoặc `/v37/?khu=truong`, trang trơn chỉ có hai nút.

### Cây vẽ lại và cây leo (nhánh cay_moi)
- Thứ tự chạy : `cay_pho.py` → `via.py` → **`cay/cay_loai.py ../../../v37/tp .`** → **`cay/cay_co.py`** (cùng tham số) → `cot_pho.py`. Chạy lại `via.py` mà quên `cay_loai.py` thì mất loài, dáng, độ nghiêng (đã lưu vị trí gốc trong `cay/that_goc.json`).
- `cay/la_cay.py ../../../v37/tp` : vẽ tấm lá, hoa, vỏ cây `cay_la2.webp` + `cay_la2.json` (tự vẽ, không lấy từ ảnh khảo sát).
- `cay/doc_anh.py` : bảng đọc tay từng cây (Phạm Ngũ Lão hai bên, Bạch Đằng dãy nhà). Phố khác dùng ghi chú khảo sát cũ.
- `cay/bang_dang.csv` : từng cây, cột « nguon » nói rõ đọc trên ảnh / loài đoán / đoán.
- `v37/cay_ve.js` : bảng loài `LOAI`, mỗi loài nhiều dáng, 4 mức chi tiết, tất cả cây gần nằm trong một BatchedMesh. Trục +x của cây hướng ra lòng đường.
- `cay/cay_co.py` (30/12/2026) : chỉnh chiều cao, bề rộng tán từ `do_tan.json` (đo trên ảnh), hệ số theo loài, tỉ lệ tán tối thiểu `TL` ; đổi cây tự rải dọc phố đã có nhà thành loài của phố đó. Chạy lại nhiều lần vẫn ra một kết quả. **Quên chạy sau `cay_loai.py` thì cây thấp, hẹp trở lại.** Ra `bang_co.csv` (từng cây) và `bang_pho.csv` (từng phố : đo, theo loài, tự rải).
- Tán mới `dungTan` (bảng `TAN` trong cay_ve.js) : thân thoáng, cành cái, chùm lá, cành nối vào nút gần nhất, cỡ cành theo số ngọn nuôi. Sao đen, hoàng nam, cau, cây non, cây cắt trụi giữ cách cũ. Tấm lá `t_*` trong cay_la2 (đã đầy 64 ô).
- Gió : `ganGio` lắc trong shader (không tốn CPU), tắt dần từ 90 đến 150 m ; `gioCay.bat(false)` để tắt, `window.__gio` để đứng hình khi chụp. Lưới phải giữ tên `cay_pho`.
- Cây không đâm vào nhà (30/12/2026, anh LE yêu cầu) : lúc tải trang, `trongCay` so từng cây với khối nhà (`V.khoiNha`, đặt trong thanh_pho.js trước các tường chắn vô hình). Gốc trong nhà : bỏ cây. Tán chạm nhà : quay lưng vào tường, dùng dáng cắt phẳng (`dungMau(…, cat)`, mức `MUC_CAT`). Nhà thứ hai bên hông : bóp ngang. Nhà mới thêm vào `khoi` tự được xét.
- `cay/sua_loai.json` : loài do anh LE xác nhận, `cay_co.py` luôn áp sau cùng.
- Dáng từng loài (30/12/2026, so với ảnh cây thật) : `hinh: 'trung'` = tán hình trứng (sấu, long não, sao đen, bằng lăng, lộc vừng), `tang` = tán tầng (bàng, hoa sữa), `du` = dù (phượng, muồng), `kieu: 'nam'` = nón hẹp lá rủ (hoàng nam). `SAC` = sắc lá riêng. Lộc vừng có chuỗi hoa đỏ rủ (`chuoi`, `no`). Anh LE : không cần đúng loài từng cây, nhưng vẽ loài nào phải ra loài đó.
- Đợt hai (30/12/2026) : bàng giữ nguyên ; xoài, nhãn tán dày tròn, thân mập ; phượng, muồng có hoa phủ mặt tán, `it` trong từng dáng = hệ số số hoa (0 = không hoa), nên cây cùng loài có cây nở rộ, cây ít hoa ; ô `muong_hoa` là chuỳ hoa dựng đứng, cắm ngược tấm ; đa, si (`re`) có rễ ôm thân và rễ buông từ cành, là ống trong `que` ; cau vua thân trắng xám, bẹ xanh dài. Gọi mẫu : `[x, y, loài, cao m, tán m, 2, 0, {h, d}]` trong `V.that`.
- Dáng tán (30/12/2026, học từ mô hình CC0 của Poly Haven và ez-tree, không chép lưới) : thân chẻ vài cành cái to dốc đứng (`vuon`), mỗi cành mang một khối tán riêng (`K`), giữa các khối có khe hở ; tán không tròn đều (`meo`, tầm với `bk`) ; bàng, hoa sữa một trục giữa và từng vòng cành ngang. Ba phần năm số tấm lá quay mặt ra ngoài tán (`A0`).
- Hè chật : cây gần mặt tiền hơn tầm tán dùng dáng `hepHe` (phía nhà ngắn theo chỗ còn lại, phía đường dài thêm, thân ngả ra đường, vài cành cưa cụt). Tự tính lúc tải trang theo `V.khoiNha`, nhà mới thêm cũng được tính.
- `v37/nha/cay_leo.js` : hoa giấy, dây leo, bụi, chậu, cỏ mái ; bảng `BANG` = mã nhà → cây thấy trên ảnh ; nhà không có trong bảng rải thưa (đoán).
- Còn thiếu : đọc lại từng cây bằng ảnh ở các phố khác và dãy ven hồ Bạch Đằng ; thân quét vôi ; 65 cây nằm ngoài mặt hè đã vẽ, 6 cây sát cột dưới 0,6 m.

**Xuất GLB (30/12/2026)** : `node outils/thanh_pho/cay/xuat_glb.js /tmp/cay.json` rồi `python3 outils/thanh_pho/cay/xuat_glb.py /tmp/cay.json <thư mục>` : 18 loài, `nang/` (mức gần) và `nhe/` (mức xa hơn, ảnh lá nhỏ một nửa), mét, vật liệu không cần đèn như trong game.

**Chỗ đứng của cây (30/12/2026, `v37/cay_cho.js`)** : LE không muốn cây nào mọc giữa lòng đường hay chắn cổng. Lúc tải trang, sau khi mọi file cong_trinh đã thêm cây, `xepCay` soát từng cây : gốc trên mặt nhựa mà không trên hè thì dời tới hè gần nhất trong 3 m, xa hơn thì bỏ ; gốc đứng trước cổng (giữa hai trụ to cách nhau 2,4 đến 11 m, hoặc trước lối xe dốc `V.doc`, trong 6 m) thì bỏ. Kết quả ở `V.soatCay`. Giữ một cây đúng chỗ : `{ giu: 1 }` ở ô thứ 8, hoặc danh sách `GIU`. Cổng của map trường không có trong danh sách trụ, nên cây trong `quanh_truong.py` phải tự chừa (cổng tây : x = -2060, y 250 đến 440).

## Cây bàng từng cụm lá (02/01/2027)
LE : « xem lá mọc như thế nào so với cành rồi làm từng cụm lá một ».
- `v37/cay_bang.js` : `khungBang()` đặt chỗ các hoa thị trên từng tầng tán rồi nối về thân (đường ngắn nhất, có phạt đường dài), đầu cành ngóc lên ; vài « cành vượt » (`vuot`) dài hơn, ló hẳn ra khỏi khối tán ; `veCum()` vẽ từng lá (2 tam giác, lá ngoài tán 4, gập theo gân giữa). `cay_ve.js` gọi khi loài có `cum: 1`.
- Hai loài : `bang` (xanh, dày) và `bang_do` (mùa lá đỏ, thưa). Trong phố, ba phần mười số `bang` tự thành `bang_do` ; muốn giữ xanh thì thêm `{ xanh: 1 }` ở ô thứ 8 của cây.
- Tam giác mỗi mức : xanh khoảng 23 000 / 5 800 / 1 700 / 340, đỏ khoảng 7 800 / 3 000 / 800 / 380. So với ảnh nhìn từ dưới lên của LE : lá nhỏ, dày, cành mảnh, thân có khuỷu và mấu cành cưa (`khuy`, `kg`, `kd`).
- Hai dáng (LE, 02/01) : trên vỉa hè `bang` / `bang_do` cao 10,5 đến 12 m, thân ngả ra lòng đường (+x, trường `h` của cây), lá từ 6 m trở lên, tán 6 đến 7 m ; phóng đều theo chiều cao, bỏ qua tán đo. Cây không có `h` và không sát nhà (sân, công viên, bờ hồ) tự thành `bang_rong` / `bang_do_rong`, xòe rộng.
- Cây đo riêng theo ảnh LE : bảng `CAY_DO` trong `cay_ve.js` (`bang_to` cạnh Hiệu sách Nhân dân, 14,5 m ; `bang_goc` góc Quang Trung, Nguyễn Du, 10,5 m ; `bang_xoe` góc Lê Thanh Nghị, Trường Chinh, 12 m, cành to, lẫn lá vàng). LE muốn nhiều mẫu : thêm mẫu mới, không xóa mẫu cũ.
- Mẫu khác : `bang_co` cổ thụ 15 m, gốc 50 cm, cành cái to bẻ khuỷu (`co: 1`), dùng cho cây sân đo từ 11 m ; `bang_tang` tán xếp tầng (`tach: 1`), một nửa số bàng vỉa hè đứng cách nhà trên 4,5 m.
- Lá : `outils/thanh_pho/cay/la_bang.py` chỉ vẽ đè năm ô của `cay_la2.webp` (7, 8, 9, 51, 52) ; `la_cay.py` tự gọi nó ở cuối.
- Lá dài 20 đến 30 cm (LE) : `dai` là phiến lá dài nhất trong mẫu (m), cây trong phố phóng thêm khoảng 0,9 đến 1,25 lần. Mức xa (từ khoảng 50 m) cố ý vẽ ít lá mà to hơn.
- GLB riêng vài loài : `xuat_glb.py <json> <thư mục> bang,bang_do`.

## Gốc cây trên vỉa hè (30/12/2026)
LE : « gốc cây em xem trên map người ta vẽ vỉa hè như thế nào ». Xem khoảng 290 gốc cây trên ảnh phố, rồi vẽ 11 kiểu.
- `v37/goc_cay.js` : `xepGoc()` chọn kiểu cho từng cây đứng trên vỉa hè (cây trên cỏ, dải phân cách, bãi đất thì bỏ qua) ; `dungGoc()` chỉ dựng trong 75 m quanh người chơi, hai lần vẽ (`goc_cay` sát mặt hè, `goc_cay_noi` cho bồn nổi và cỏ).
- Phố đã xem ảnh : tỉ lệ kiểu ở `outils/thanh_pho/cay/goc_cay_pho.py` (→ `v37/goc_cay_pho.js`). Phố khác : theo loại vỉa hè (`KIEU` : đá xám, gạch, xi măng). Cây và phố mới tự có gốc, không phải làm gì.
- Hố xoay theo bó vỉa, tự thu nhỏ để không lấn bó vỉa hay ra khỏi hè ; bồn nổi tránh xe và đồ trên hè ; hai cây sát nhau thì cây sau chỉ có khe đất.
- Hình : `outils/thanh_pho/cay/goc_cay.py` → `v37/tp/goc_cay.webp` (vẽ bằng máy, không dùng ảnh Google).
- Công trình đã tự vẽ hố (nhà thờ) : khai [x, y, bán kính] trong `tranh` (xem `HO_CAY` ở `nha_tho.js`).

## Đèn dưới ban công (28/12)
GPT vẽ đèn ngay trong ảnh gầm : bảng `DEN` trong chatgpt.py ghi chỗ từng đèn, `doi_den` xoá nó khỏi ảnh lúc gộp (tệp gốc giữ nguyên), `denGam` trong v37/nha/nha.js dựng khối (tròn 22 tam giác, hộp 10), chỉ hiện trong 30 m. Phiếu GPT từ nay dặn không vẽ đèn và vẽ gầm vuông góc.
Phạm Ngũ Lão W81–W114, E79–E109 : GPT đặt nhầm tên tệp W106↔W107, W110↔W114, W111/W112/W113 ; ảnh đã đổi lại đúng nhà trong tu_lieu_cg.

## Mặt tiền GPT của Bạch Đằng và Ngã Sáu (28/12/2026)
- Khóa `DE0xx` = Bạch Đằng, `S<mã>` = Ngã Sáu (và nhà góc đầu Mạc Thị Bưởi, Ngân Sơn), nối bằng trường `anh` trong quy_hoach.json.
- Ảnh GPT vẽ dính lan can : xoá bằng cách kéo dài cửa và tường xuống che lan can, rồi dựng ban công 3D ở trước. Bảng số đo và công cụ (bd_sua.py, ns_sua.py…) để ở tệp dự án, `releve/day_mat_tien/<phố>/cong_cu/`.
- GPT hay lẫn tên tệp : lô 3 Bạch Đằng đảo tên gần hết. Luôn so ảnh với phiếu khảo sát trước khi dán.
- Đổi bề rộng nhà thì chạy lại cả chuỗi (khối thô cũ phải bị thay), không chỉ `quy_hoach.mjs`.
- E040, E059, NS_PHOTO dán bản GPT vẽ lại (`_v2`). Tầng 3 của E040 thật là sân thượng có mái : dựng bằng tường lùi tối giữa hai cột.
- Trường `goc` trong quy_hoach.json : mặt hông nhìn ra phố bên (matBen), thêm r, b, c = bề ngang, cao bệ, cao ô kính. lc, lm, lr, lct = lan can ban công mặt hông (kiểu, màu, sâu, từ tầng nào), k1 = loại cửa tầng trệt. Ví dụ : 77 Trần Hưng Đạo trong hai_ba_trung.json.
- Thanh Niên phía bắc : 19 mẫu anh LE giao được giữ (28/12/2026) ; vị trí, bề rộng 15 mẫu lấy theo dãy ảnh cả phố (bảng NHA trong thanh_nien_nha/dat.py), nhà thông số trùng chỗ đã bỏ khỏi quy_hoach.json. Mẫu 01, 02, 03, 19 nằm ngoài dãy, giữ nguyên.

## Ngã tư Quang Trung × Trần Hưng Đạo, Nguyễn Du, Xuân Đài (28/12/2026)
- Hai góc phía nam ngã tư : bó vỉa trong `nga_tu_nam` (thd_do.json), dùng bởi `thd_long.nga_tu_nam`. Nhà DOJI (`THD_G1`, mặt tiền `cg_DOJI`) có ba mặt phố ; mặt tiền ghép bằng tay từ cửa của QG1.
- Nguyễn Du 43 nhà (`ND_`), Xuân Đài 43 nhà (`XD_`) trong quy_hoach.json, sinh bởi `lam_nha.py` (thư mục khảo sát nguyen_du_xuan_dai, không ở repo) : sửa ở đó rồi chạy lại. Khu cơ quan, rào, cổng ở `v37/cong_trinh/quy_hoach_so_do.js` (mã ND, XD).
- `them` trong bảng nhà : chi tiết riêng chồng lên kiểu chung (`t1`, `l` theo tầng, `mai`, `cu`).
- Nhà `cong` uốn cả ban công, mái che, biển quanh góc.
- Đoán : chiều sâu các dãy, khối phía sau rào, tầng trên bị cây che.

## Bốn tòa lớn đường Hồng Quang (`v37/cong_trinh/hong_quang.js`)

- Số 12, khách sạn Hoa Hồng (số 3), hội trường (số 5), bảo tàng. Vị trí `NHA` đo trên ảnh vệ tinh, tọa độ [d dọc trục HQ, o mét] ; o > 0 là phía tây.
- Ảnh ChatGPT của các tòa lớn : `tu_lieu_cg/hq_*.webp`, khai trong `TOA` ở cg_nha.py, `chatgpt.py` ghép vào anh*.webp dưới khóa `cg_hq_*`. Trong mã gọi `dan('KS_tru1', …)` ; chưa có ảnh thì vẽ bằng vật liệu.
- Đoán : lưng nhà, chiều cao chính xác, ba dãy sau bảo tàng, cây trong sân.

## Ga Hải Dương (`v37/cong_trinh/ga.js`)

- Tọa độ là điểm ảnh của tấm vệ tinh 110 m (tâm 20.9471, 106.3300) ; `P(x, y)` đổi ra map, `G(s, o)` theo mặt tiền ga. Gồm sảnh, tháp đồng hồ, dãy hai tầng, mái ke, ba đường ray, bồn cây, trường nghề xanh trắng ở góc đông nam.
- Chữ rời không nền : `chuV(…, { nen: 'khong' })`.

## Hồng Quang, đợt hai (`v37/cong_trinh/hong_quang_2.js`)
Thành ủy, tòa kem năm tầng, Vietinbank, bến xe khách (bốn xe đỗ), THCS Trần Phú, KSFinance, số 13 (Viện kiểm sát và Công ty nước sạch, dựng như ảnh 6/2019, trước khi phá dỡ : hai nhà HQ_E13, HQ_E14 và rào tôn đã bỏ). BIDV và Bảo Minh theo ảnh 7/2017. Các hàng tương ứng đã bỏ khỏi `quy_hoach_so_do.js` (NHA, RAO). `SAN` : khoảnh sân phải bỏ khối thô (trên vệ tinh là xe đỗ, tán cây).
Bề ngang lấy từ mái vệ tinh, khoảng lùi ± 3 m (Street View cho số lớn hơn vệ tinh), chiều cao theo Street View 6/2025. Đoán : mặt sau, hông khuất, sân trong trường. Ảnh ChatGPT (khóa `cg_hq_…`) : `TU_cua1-4`, `TU_kinh`, `VT_kinh1-4`, `KF_kinh1-4`, `BX_xe1-4` (1, 2 đầu xe bên phải ; 3, 4 bên trái), `BX_dau1-4` (lẻ là đầu, chẵn là đuôi), `BX_tuong1-3` ; trong ga.js : `GA_cua1-4`, `GA_cua_xanh1-4`, `GA_dong_ho`, `TR_khoang1-4` (`chonCua` chọn ô theo màu khung). Số 13 đoán : mặt sau, nửa trái nhà hai tầng khuất cây, nhà để xe.

## Phố An Ninh, đoạn quảng trường ga → Đinh Văn Tả (28/12/2026)
- 58 nhà mã AG_ trong `quy_hoach.json` (`an_ninh_ga`) : vách nhà là giao tuyến hai điểm chụp Street View 7/2017, mặt nhà cách tim 7,1 - 7,2 m. Sửa nhà trong `lam_nha_an.py` (kho tài liệu dự án), không sửa tay.
- Lòng đường, hè, cây, cột : phố `an_ninh` trong `vong2_so_do.json` kéo dài từ (-15300, 16325) tới (-23090, 25113). Tim OSM ở đây lệch tây nam 6 - 8 m, đã bỏ. Từ y 16325 tới Đinh Văn Tả đường thẳng, chưa đo nhà hai bên.
- Mặt tiền ChatGPT của 58 nhà : khóa `AW01`…`AE31` trong cg_nha.py ; bảng cắt, xóa, tách biển ở `ga_an_ninh/bang2.py`, `sua.py` (kho tài liệu dự án).

## Tòa lớn đặc trưng (28/12/2026) : `v37/cong_trinh/toa_lon.js`, `toa_lon_2.js`, `toa_lon_3.js`
Mỗi tòa một hàm, gọi từ `quy_hoach.js` theo phố. Dòng tương ứng trong `quy_hoach_so_do.js` để kiểu `rieng` : không vẽ khối chung, vẫn giữ va chạm và dọn khối thô (`DON`). Bộ đồ nghề chung là `boDo(C)` trong toa_lon.js (tường có vòm, kính, lan can, bậc, chữ).
- toa_lon : nhà khách Bạch Đằng, Viettel, nhà trắng kiểu Pháp, Bảo hiểm Xã hội, Nhà Thiếu nhi, nhà thi đấu.
- toa_lon_2 : khách sạn Trường Thành, Kim Bảo, Ban quản lý các khu công nghiệp, Phòng Công chứng số 1.
- toa_lon_3 : trụ sở mái đỏ và Ngân hàng Chính sách cuối Bạch Đằng, Bệnh viện Phục hồi chức năng, trụ sở phường Trần Hưng Đạo, hai nhà hành lang vòm bên cạnh (`nhaVom`), dải cỏ và bồn đá (`daiCo`).
- Đoán : mặt sau mọi tòa, tên trên biển hai nhà vòm.

**Ngã năm Tuệ Tĩnh** : `v37/cong_trinh/nga_nam.js`, toạ độ map tuyệt đối (không theo dọc phố). `KHOI` = chân nhà để dọn khối thô và chặn va chạm, `CAY` = cây, `dung()` = dựng. Nhà cao màu xám phía nam là vị trí ít chắc nhất.

**Nhà năm tầng cũ cạnh Viettel** : `nhaCu` trong `toa_lon_3.js`, gọi từ `bach_dang.js`. Chữ trên chóp chỉ đọc được « THÀNH PHỐ HẢI DƯƠNG », dòng trên không rõ nên bỏ.

## Khu Bạch Đằng – Uỷ ban cũ, chỉnh theo ảnh vệ tinh (29/12/2026)

LE đánh số 13 tòa trên ảnh vệ tinh, nhiều tòa bị vẽ hai lần. Đã bỏ : dãy `tinh`, `tinh2` ở `bach_dang.js` (là tòa cơ quan của `uy_ban.js` nhìn từ phía hồ), dãy nhà sau cũ của `uy_ban.js` (trùng nhà bốn tầng trong `quy_hoach_so_do.js`), khối thô cam phía bắc Uỷ ban (vùng thêm vào `DAT` của `thong_nhat.js`), nhà thi đấu xanh dương trùng hội trường mái tôn. Tòa cơ quan dời bằng `DOI` trong `uy_ban.js`. Số 11 (`nhaPhap`) có mái ngói đỏ phía trên mái dốc đen.
`v37/cong_trinh/vuon_nha_khach.js` : hồ xanh, hồ bán nguyệt, bồn cỏ, luống hoa, hàng cau, ba sân cầu.

## Quán cà phê góc Ngã Sáu – Nguyễn Trãi (`v37/cong_trinh/nha_ca_phe.js`)

Nhà riêng 3D, đo bằng giao tia nhiều ảnh Street View : góc A(-39012, -17478), B(-38794, -17505), sâu 8,7 m, vòm tầng 1 chân cung 2,32 m, ban công 4,2–5 m, đỉnh mái 12 m. Vỉa hè Nguyễn Trãi cạnh nhà hẹp lại (vong5_so_do.json).

## Chương Dương, phía không có hồ (`vong10.py`, `v37/cong_trinh/chuong_duong.js`)

`vong10_so_do.json` : lòng đường ven hồ từ Thống Nhất đến cầu (thêm 180 m trước đây map không có), hè, cỏ, bụi xén, cau vua, đại lộ Tôn Đức Thắng hai dải giữa. Module dựng nhà thi đấu và tháp đĩa, sân pickleball, Thư viện tỉnh, đình tròn, Báo và Đài phát thanh truyền hình, nhà bê tông và tháp ăng ten, đài liệt sĩ, THPT Hồng Quang. Toạ độ giao tia từ 25 điểm chụp ; mặt sau các nhà là đoán. Khối thô trong vùng `DAT` bị bỏ.

## Nhà trong lòng ô phố và ảnh chụp từ trên cao (29/12/2026)
- `loi_pho.py` : chân nhà Overture chưa có trong map → `v37/tp/loi_pho.bin`. **Chạy lại sau mỗi lần `chay.sh`** (`python3 outils/thanh_pho/loi_pho.py . v37/tp`), để nhà trong xóm tránh nhà mới.
- `v37/loi_pho.js` : dựng từng ô 312 m khi người chơi tới gần, gồm cả khối thô của `J.cells` (khối trơn chỉ còn để nhìn xa). Vị trí, chiều cao từ dữ liệu ; màu, mái, bồn nước là đoán theo tỉ lệ trên ảnh.
- `nha.js` `chongNong` : khung mái tôn, bồn nước trên mái bằng của nhà mặt phố (đoán).
- `cong_trinh/hong_quang_3.js` : khu cơ quan sau bảo tàng, dãy sau trường Trần Phú. `doc_lap.js` : tháp Bưu điện tròn hai đầu, nhà mái xanh và mái vòm đỏ sau lưng.
- So với ảnh trên cao : giải góc máy bằng vài điểm đã biết, rồi render cùng góc ; sai vài mét, nhà cao sai tới 14 m theo hướng nhìn, nên chỉ dùng để đối chiếu hình dáng, không để đo.

### Khu gần chùa và giữa hai hồ (`v37/cong_trinh/hong_quang_4.js`)
- Theo ảnh nhìn từ trên cao : khu nhà kem năm tầng, trường hình chữ U mái hồng, dãy mái đỏ cong, chùa Phong Hanh (tháp năm tầng mái và nhà chính hai tầng mái), các nhà giữa hai hồ.
- Chân nhà lấy từ dấu nhà Overture, trùng với ảnh vệ tinh. Trên ảnh vệ tinh mái nghiêng khoảng +0,6 m theo x và +0,4 m theo y cho mỗi mét chiều cao : trừ đi khi đo theo mái.
- Đoán : cửa ở các mặt sau, chiều cao từng tầng.

### Đường Thống Nhất, nhà dân (29/12/2026)
- 125 nhà mã `TT_` trong `quy_hoach.json` (`thong_nhat_nha`), sinh bởi `lam_nha_tn.py` (thư mục khảo sát thong_nhat_chuong_duong, không ở repo). Vách, chiều cao từng tầng đọc trên dãy ảnh 6/2025 chiếu lên mặt phẳng nhà.
- `vong11.py` → `vong11_so_do.json` : bó vỉa hai bên, vạch sang đường đo trên ảnh Street View trải xuống mặt đất ; tim đường lệch tới 1,9 m so với OSM. Cây, cột điện, đèn đọc trên dãy ảnh.
- `vung` (đơn vị map) trong một phố của `vong*_so_do.json` : hè rộng hơn 11,7 m kể từ tim thì phải tăng, nếu không phần ngoài lát gạch đỏ chung.
- Đoán : hai lô đang xây (d 353 - 361 và 491 - 494), mặt sau, loài cây, vạch làn giữa đường.

## Chương Dương, nhà dân tới đường Thanh Niên (`vong12.py`, mã `CD_`)

- 127 nhà (61 bên hồ, 66 bên nam), d 730 → 1100 m của trục CD ; bảng nhà : `chuong_duong_nha` trong `quy_hoach.json`, chép từ dãy ảnh Street View 6/2025. Chân tường đo trên ảnh trải xuống mặt đất, hai bên cách nhau 9,5 → 10,7 m ; sâu 15 → 19 m theo vệ tinh.
- `vong12.py` : lòng đường d 795 → 1108, nối vong6. Đoán : bó vỉa (hè gạch cách tường 1,3 → 1,6 m), loài cây, cột đèn, mặt sau.
- Cây sau hai dãy nhà : `CAY` trong `v37/cong_trinh/chuong_duong.js`.

## Vòng 13 và công trình 29/12/2026
- `vong13.py` ghi `vong13_so_do.json` : Thanh Niên nam (y -19650 tới -48900), Tôn Đức Thắng đông, đường quanh quảng trường Xứ Đông, bùng binh và Trần Hưng Đạo đông, ngõ ven đường sắt, Tân Lập. Sửa số ở tệp .py, chạy lại rồi chạy cả chuỗi (ghep, via), sau đó `loi_pho.py . v37/tp` rồi `loi_mau.py v37/tp/loi_pho.bin`.
- `vung` (đơn vị map) của một phố : gạch hè của phố đó phủ rộng tới đâu ; phố rộng hơn 11 m mỗi bên phải tăng. `nhua` chỉ nhận tên có trong NHUA_PHO (v37/via_he.js) ; « xm » chỉ dùng cho gạch.
- `cong_trinh/cau_phu_luong.js` : cầu sắt, đường sắt, dốc. `khoi8(T, B)` tạo khối va chạm có mặt nghiêng nên đi bộ lên dốc được. `J.chan[i][4]` = cao trên của tường chắn mép nước (mặc định 400), hạ dưới gầm cầu.
- `cong_trinh/xu_dong.js` : Trung tâm Văn hóa Xứ Đông, vườn, quảng trường. Độ ngả ảnh vệ tinh ở đó : x -17,8 u, y +5,8 u mỗi mét cao.
- `b.hop(…, 'fblrtd')` : các chữ là mặt BỎ ĐI, không phải mặt vẽ.
- Công trình khác cùng ngày : san_van_dong.js, khach_san_hoa_hong.js, uy_ban_quang_trung.js, chua_phong_hanh.js, truong_hong_quang_cu.js (bản 2017), quanh_hoi_truong.js, quanh_doc_lap.js.

### Bổ sung 29/12/2026 (tối)
- `v37/cong_trinh/cung_thieu_nhi.js` : cung thiếu nhi, hai khung F (dãy phố, sân) và G (trụ sở phía Hồng Quang). Mặt sau trụ sở, phía bể bơi và chữ trên biển là đoán.
- Đoàn Kết : 104 mặt tiền GPT. E96, E98, E106, E108 giữ nhà tham số vì ảnh GPT vẽ nhầm nhà bên cạnh.
- Mỗi lần chạy lại toàn chuỗi : `loi_pho.py . v37/tp` rồi `loi_mau.py v37/tp/loi_pho.bin`.

### Nhà cổ dựng 3D theo ảnh LE (29/12/2026)
- `v37/cong_trinh/nha_83c_pham_hong_thai.js` (mã PHT_83C, ba vòm, đầu phố Nhà Thờ) và `v37/cong_trinh/nha_8_bac_kinh.js` (mã ND_EP, góc Nguyễn Du). Hoa văn dùng chung : `nha_co_hoa.js` (vòm bầu dục, đầu cột lá, con tiện, `chay` = gờ chạy quanh góc nhà). `boNha` bỏ nhà tham số cũ cùng mã.
- Bề mặt : GPT vẽ cả mặt nhà, `to_anh/nha_co.py <thư mục ảnh>` khớp từng mốc (cột, cửa, gờ) rồi ghi `anh/nha_co_*.webp` và bảng ô `nha_co_to.js`. Thêm nhà mới thì thêm một khối vào script này.
- Đoán : mặt sau, mái, tường hông, tầng trệt số 8 phía ngõ, nhà xám sau số 8, chữ Hán bên trái trên đỉnh nhà 83C (vẽ 萬, chỉ chắc chữ 順 bên phải).

## Chiếu ảnh vẽ lại lên tòa dựng 3D (29/12/2026)
- Công cụ `v37/cong_trinh/chieu_anh.js` : `bat` / `tat` phủ ảnh lên mọi khối dựng trong khung hiện tại, `batO` chỉ thay ô kính, `manh` dán một mẩu lên một tứ giác, `dong` đóng lưới. `oCua`, `cotRieng`, `noi`, `va`, `dai` giúp lập bảng « mét ↔ điểm ảnh ». `trong: 1` khi tờ ảnh có chỗ trong suốt. Tờ ảnh chỉ tải khi người chơi tới gần (`hen`).
- Mỗi tờ ảnh ghép bằng một script trong `outils/thanh_pho/to_anh/`, ra `v37/cong_trinh/anh/<tên>.webp`. `doc_lap.py` tự ghi tọa độ các mẩu vào `doc_lap.js` (dòng `const DLA`) ; các script khác in tọa độ để chép tay.
- Kính có lam 3D ở trước : làm nhòe ảnh theo chiều dọc để bỏ lam vẽ phẳng, giữ mây và cây soi (`xu_dong_hong_quang.py`).
- Vật đứng trước kính đã dựng riêng (hộp quảng cáo Bưu điện) thì xóa khỏi ảnh bằng cách chép lưới kính bên cạnh.

### Tòa hạng hai (29/12/2026)
`v37/cong_trinh/hang_hai.js` : `nanAnh(C, H, tên, loại)` phủ mẩu cửa ảnh lên mọi ô `H.kinh` của một tòa, tự chọn mẩu có tỉ lệ gần nhất. Tờ ảnh và tọa độ (`const TO`) do `to_anh/toa_hang_hai.py` ghi. Tòa mới : thêm một mục trong `S` rồi gọi `nanAnh` sau `boDo(C)`, `N.dong` sau `C.dong` cuối cùng.

## Mảng tường nổi 3D (đợt 3, 29/12/2026)
- `v37/cong_trinh/mang_tuong.js` : `mangTuong(C, H, 'tên tờ', loại)` → `N.mang(b, mảng, z0, z1, cột)` chiếu ảnh lên tường có ô cửa lùi, trụ và gờ nhô ; `N.phu` mẩu phẳng ; `lopMai` mái lợp ảnh lặp lại. Tờ ảnh và tọa độ : `to_anh/toa_mang.py` (bac_son, cung_thieu_nhi, thong_nhat), dây leo Tòa nhà xanh : `to_anh/day_leo.py`.
- Nhà 30, 20, 16 Bắc Sơn trước đây bị dựng hai lần (bac_son.js và hong_quang_4.js) : chỉ còn bản ở bac_son.js.

## Vòng 14 : Quang Trung bắc (Nguyễn Văn Tố → đường sắt)
197 nhà khối (`quang_trung_bac_nha`, mã `QN_`, phía đông tận cùng `E`) ; bảng nhà ở kho khảo sát `day_mat_tien/quang_trung_bac_tue_tinh/lam_nha_qn.py` (chạy lại giữ trường `anh`). Đường, bó vỉa, cây, cột : `vong14.py` + `vong14_so_do.json`. Dãy v6 cũ phía bắc ngã tư bị bỏ bằng đa giác 2 của `XOA` trong `nan_pho.py`. ĐOÁN : mặt sau, nhà sau tường cơ quan, cột phía đông, ba vạch sang đường.

## Vòng 15 : Tuệ Tĩnh (Hoàng Hoa Thám → gần Ngô Quyền)
358 nhà khối (`tue_tinh_nha`, mã `TU_`, phía bắc tận cùng `E`, nhà đoán bắt đầu bằng `Z`) ; bảng nhà `lam_nha_tt.py` cùng kho khảo sát với vòng 14 (chạy lại giữ trường `anh`). Đường, bó vỉa, cây, cột, 14 miệng ngõ : `vong15.py` + `vong15_so_do.json`. ĐOÁN : đoạn Bệnh viện Quân y 7 (d 57 → 240 m, không có Street View), đoạn sau d 1300, hướng và độ dài các ngõ, mặt sau, loài cây. Chưa có : hai cái ao ở d ≈ 300. Mẫu `bien_pho` chỉ có chữ « PHỐ QUANG TRUNG » nên không đặt ở đây.

## Vòng 16 : Tam Giang, đầu Nguyễn Hữu Cầu, Nguyễn Thiện Thuật (30/12/2026)
- `vong16.py` ghi `vong16_so_do.json` (hai tim đo trên Street View, 12 ngõ đặt đúng khe giữa hai nhà theo `v37/tp/khoi_do.json` của lần chạy trước). Bảng nhà : mã `TG_` (264 nhà), `TH_` (44 nhà) trong `quy_hoach.json`.
- `v37/cong_trinh/tam_giang.js` : hồ dọc Nguyễn Thiện Thuật (bỏ hồ OSM trong `ghep.py`), khu tiệc cưới, đền góc Trần Thánh Tông.
- Ảnh 11/2023 chụp từ máy thấp (1,85 m), ảnh 6/2025 từ 2,5 m : dùng sai chiều cao máy thì tường lệch 3 đến 4 m.
- `sau` của một nhà tính cả sân `lui` : phải để `sau` lớn hơn `lui` ít nhất 4 m, nếu không mái bị kéo dài vô tận.
## Soi dây điện, cột, đèn, cờ, băng rôn, biển báo (30/12/2026) : `soi/`, `v37/tp/cot_sua.json`

- `tp/cot.json` (do `cot_pho.py` sinh) giữ nguyên. Mọi chỗ sửa nằm ở **`tp/cot_sua.json`**, khóa « mẫu,x,y », áp lúc tải bằng `suaCot` (`cot.js`) ; khóa không còn khớp thì bỏ qua, nên chạy lại `cot_pho.py` không hỏng gì.
  `cot` (p chỗ mới, r hướng, den gắn tay đèn, bo bỏ, o tham số), `them` cột thêm, `day_bo` / `day` nhịp dây bỏ / thêm, `nha` dây từ cột vào nhà (dừng ở mặt tường), `tn` đường luồn bó dây dọc mặt tiền từng nhà (0 = không luồn), `co` cờ trước nhà.
- **Làm lại sau khi thêm phố hay thay mặt tiền** : chép `soi/` sang `/home/user/kt`, `python3 -m http.server 8123` ở gốc repo, `pip install trimesh embreex shapely scipy rtree`, rồi
  `node xuat.js luoi_tho tho` (lưới thành phố chưa sửa) → `python3 giai.py` (ghi `cot_sua.json`) → `node xuat.js luoi` → `python3 soi.py`, `python3 soi_nha.py` (đếm chỗ còn chạm ; thêm `phat` để nhà còn chạm bị đẩy dây ra xa hơn ở lần giải sau), `chan.py` nói chạm ở đâu, `bang.py` băng rôn, `so.py` bảng theo phố. Mỗi bước khoảng một phút.
- Lưới xuất không có cây ; cây chỉ tính theo gốc (`via.json`, `that`).
- **Đèn đường ban đêm** (`den_pho.js`) : không dùng đèn three.js. Đầu đèn của mọi cột vẽ vào một ảnh nhìn từ trên, vật liệu thành phố đọc một lần trong shader và chỉ khi trời tối ; quầng sáng là một lệnh vẽ. Mẫu cột mới có đèn : gọi `denLed` hoặc đẩy vào `B.den`.
- « Buổi tối » : Cài đặt đồ họa, hoặc `?buoi=toi` (`TOI.dem`, `mauDem` trong `game.js`). Trong trường sáng kiểu đêm trăng, chưa có cột đèn.
- Cờ trước nhà : `co_pho.js`, khoảng 1 nhà trên 4, chỗ treo tính theo mặt tường thật ; `do_dac` loại `co` không vẽ nữa.

## Vỉa hè như thật (30/12/2026) : `v37/nha/he_that.js`, `v37/nha/xe_dung.js`, `v37/tp/he_that.json`, `v37/tp/ve_dat.webp`
- `xepHe` chạy một lần khi tải map, chỉ ra số liệu : món đồ, ô tô đỗ (có hộp va chạm), vết riêng từng nhà. Mọi nhà có thông số (`e.N`) đều được xếp, có hay chưa có mặt tiền GPT ; nhà thêm vào map sau này tự có đồ.
- Chỗ đã soi ảnh ghi ở `tp/he_that.json` : `pho.<tên>.da` = vòng tròn đã soi [x, y, bán kính m] (trong đó không xếp ngẫu nhiên), `mon` = [loại, x, y, góc độ, màu?, cao?], `vet` = [ô, x, y, góc, rộng, sâu, 1 nếu ở lòng đường]. Màu bỏ trống = màu gốc của mô hình.
- Ngoài vòng đó : hàng sát tường theo nghề (`t1.bien`, `t1.do`, `t1.hang`), xe máy xếp vuông góc với gờ (đuôi ra đường, cách nhau 0,6 đến 0,7 m), hè dưới 2,95 m thì dọc gờ, dưới 1,75 m thì thôi ; ô tô chỉ đỗ khi đường rộng từ 7,4 m và không ở góc phố.
- Đồ vẽ tay cũ (`do_dac.js`, `t1.hang`) không vẽ nữa khi `B.khongDo`, thay bằng mô hình (`THAY`, `HANG`). Thư viện nhà vẫn vẽ kiểu cũ.
- Mô hình `v37/nha/do/*.glb`, `v37/nha/xe/*.glb` : Tripo, hai mức : gần (xe khoảng 4 000 tam giác) trong vòng của thanh « Vẽ mô hình đầy đủ trong vòng » (`window.__lod`), xa tới 95 m hay tới hết vòng đó ; chỉ tải khi đến gần. Giảm lưới gần mà giữ hình : `outils/thanh_pho/giam_xe/lam.sh <do|xe> <tên>` (cần thư mục g4, moi).
- Vết mặt đất : một mesh, một lần vẽ, dựng lại quanh người chơi mỗi 9 m (bán kính 70 m). Tờ hình : `outils/thanh_pho/ve_dat.py`.
- `xe.js` `lechPhai` : đường có ô tô đỗ thì xe chạy dạt vào giữa.
- Soi phố mới : kho `Map-ecole/releve/via_he/` (dat.py đổi điểm ảnh Street View ra toạ độ map, qt.txt là bảng đọc ảnh Quang Trung). Phố nào xong : `Map-ecole/THEO_DOI_VIA_HE.md`. Không đưa ảnh Google lên repo.

**Đặt theo ảnh tự động (30/12/2026).** Ảnh phố đã chụp → YOLOX nhận ra xe máy, xe đạp, ô tô, ghế, ô che → chiếu xuống mặt đất (máy ảnh cao 2,5 m) → `tp/he_that.json`, thêm ghi chú bằng mắt cho hàng quán, bàn ghế, lá, rác, vết bẩn. Công cụ và ghi chú nằm trong tệp dự án `releve/via_he/`, không đưa ảnh Google vào kho công khai.
- `tu: 1` : vị trí đo máy, vướng thì dịch tối đa 1,2 m (xe) hoặc 2,2 m (hàng), không được thì bỏ. `da` = vòng đã soi, kiểu 0 mọi thứ theo ảnh, 1 xe và hàng theo ảnh, 2 chỉ xe theo ảnh.
- Mẫu thêm : innova, i10, ranger, vf5, santafe, taxi ; mini, thongnhat, mtb, treem, banrau ; du, oxanhvang, ovuong, banxanh, ghetre, ghexep, tukinh, hangiay, bangda, xop, kethoa, ketsat, xemia, tudien, batxanh, chausu, dambut, ghedoi, bango ; ô che `du` có bốn màu (`LOAI_XE.du`, ảnh đổi màu từ một mẫu).
- Buổi tối (`gio_toi.js`) : xe máy, xe đạp cất dần từ 19 giờ, hết từ 21 giờ ; hàng quán dọn từ 22 tới 23 giờ ; ô tô, chậu cây, tủ điện để nguyên (`O_LAI` trong `nha/xe_dung.js`).
- Sạp hoa quả : `v37/nha/sap_qua.js` ghép từng két, thúng (`nha/do/q_*.glb`, Tripo) thành 4 kiểu sạp, gieo theo tọa độ nên không sạp nào giống sạp nào ; thay mọi món `traicay` và khoảng 2/3 món `dua` lúc dựng. Mỗi món có thể nghiêng (`nx`, `nz`) và tắt bóng khi kê cao (`kb`).

- **Đồ đạc không nằm dưới lòng đường** (anh LE 30/12/2026) : chỉ ô tô được đỗ dưới đường. Cuối `xepHe` (`v37/nha/he_that.js`), món nào có góc chạm lòng đường được chuyển tới chỗ trống gần nhất trên hè trong 6 m, không có chỗ thì bỏ ; số đếm ở `rot.doi` (chuyển) và `rot.duong` (bỏ).
- `v37/lap_he.js` : khoảng đất giữa hè và mặt nhà được lát nốt cùng loại gạch (`V.lap`, khối va chạm `V.lapKhoi`), tính lúc tải nên phố mới tự có. Chỉ lát khi hè cách nhà dưới 8,5 m và không có lòng đường ở giữa.
- Quanh trường : `outils/thanh_pho/truong/len_he.py` chuyển các món trong `quanh_truong_dl.js` ; chạy lại nhiều lần không sao. Đừng tạo lại file đó bằng `quanh_truong.py` (đã có sửa tay).

## Giờ buổi tối và đèn cửa hàng (30/12/2026) : `v37/gio_toi.js`, `v37/den_nha.js`, `v37/tp/den_nha.json`
- `GIO` (`dem`, `gio` 18 → 23,5) và sự kiện `gio-toi` : mọi thứ đổi theo giờ đọc ở đây. Thử : `?khu=pho&buoi=toi&gio=22`.
- Cửa nào sáng : `nha.js` ghi khung tầng trệt vào `b.cuaTret` ; nhà có ảnh GPT chỉ sáng khi tên ảnh có trong `tp/den_nha.json` (khung cửa kính hoặc cửa mở) ; nhà không ảnh thì theo loại cửa (`mo`, `kinh`, `go_kinh`). Mỗi nhà có giờ đóng cửa riêng (`dong`), hàng ăn, cà phê, nhà thuốc muộn hơn. Giờ này là đoán.
- Ảnh hắt ra hè : kênh thứ hai của ảnh đèn trong `den_pho.js`, tính lại khi đổi giờ. Cửa sáng : một lưới, một lần vẽ.
- **Thêm ảnh mặt tiền mới** : chạy `soi/tret.py` (ra tờ ảnh có số, theo tờ và tên), xem tờ mới, thêm số cửa mở vào `soi/mo.txt`, chạy `soi/khung.py`. Chú ý số thứ tự đổi khi thêm ảnh ở giữa : khi đó nên giữ các tên cũ trong `den_nha.json` và chỉ thêm tên mới.

**Cửa sổ tầng trên, đèn biển, đèn xe** (anh LE, 2026-12-30)
- Cửa sổ : khoảng một nửa số ô sáng lúc 20 giờ (`TY_LE` trong `v37/den_nha.js`), tắt dần, sau 23 giờ còn rất ít. Khung ô cửa đọc từ `tp/den_tang.json` (`outils/thanh_pho/soi/tang.py`, chạy lại khi có mặt tiền mới). Mỗi ô sáng là một mảnh của chính tờ ảnh mặt tiền, gộp trong lưới `anh_cua` : không thêm lần vẽ, ban ngày không vẽ.
- Đèn biển : `denBien` (nha.js) dựng cần, chao đèn trên nóc biển và ghi `den` lên tấm chữ / tấm ảnh ; `ganDen` (den_pho.js) đọc thuộc tính `aB` và soi sáng tấm biển. Tắt sau giờ đóng cửa của nhà.
- Đèn xe : `v37/xe_den.js` (xe đang chạy), một lưới điểm + một lưới vệt sáng trên đường, chỉ khi `DEN_PHO.dem` > 0.
- Vật liệu muốn dùng `aB` thì đặt `userData.bien = 1` trước khi gọi `ganDen`.

## Hồ Bạch Đằng, bán đảo (30/12/2026) : `v37/cong_trinh/ho_bach_dang.js`, `v37/cay_lieu_ho.js`, `v37/tp/ho_bach_dang.json`
- Làm lại dữ liệu : `python3 cay_ve_tinh.py <ảnh vệ tinh> /tmp/bd/kq.pkl cay.json` (tán cây đọc trên ảnh) rồi `python3 so_do.py <repo>` (đường bờ, bó vỉa, cây, đèn, ghế, bụi → json), trong `outils/thanh_pho/ho_bach_dang/`. Ảnh vệ tinh, ảnh mạng và khung hình video flycam ở hồ sơ dự án (riêng tư), không đưa vào repo.
- Cây : đi qua `V.that` như cây phố, thêm `{ nhe: 1 }` ở phần cuối → các ngưỡng đổi mức trong cay_ve.js gần lại 2,2 lần (rừng cây dày, LE muốn bản nhẹ). Vẫn theo thanh « Vẽ mô hình đầy đủ trong vòng ». Liễu có lưới gộp riêng (4 mức) ; quá 11000 đơn vị, cây bờ kia là hai tấm ảnh chéo `cay_ho_xa`.
- Bụi xén, đèn, ghế, lá rụng chia ô 2500 / 3500 để chỉ vẽ phần ở gần.
- `TPh.kn` : đứng sát mặt hồ thì nhìn xa hơn (sương lùi ra) ; `HO_REM` (rèm ảnh bờ kia của map trường) ẩn khi có thành phố ; `matNuocTam` : mặt nước tạm khi khu trường chưa tải.
- Bán đảo trước cổng trường (v14) giữ nguyên. Phỏng đoán : vị trí từng ghế, đèn ; lối đi khuất dưới tán ; hai tượng ; tường nhà mái xanh xám góc tây nam.

## Vòng 17 : Trần Hưng Đạo phía đông (30/12/2026)
- `vong17.py` → `vong17_so_do.json` : đường đôi từ d 401 tới 1160 m, dải phân cách có bụi xén, gờ đỏ trắng suốt dọc, đảo hoa trước bùng binh Phú Lương (hai mảnh, cách nhau một vạch qua đường). Đảo cũ ở vong13 đã bỏ, đừng thêm lại.
- Nhà : mã TD_ (265) và TE_ (6, dãy uốn theo bùng binh). Bảng nhà ghi đè cả phố : giữ trường `anh` khi đã dán mặt tiền.
- `ghep.py` : kéo miệng Tống Duy Tân và Nguyễn Hữu Cầu về đúng ảnh vệ tinh.
- `v37/cong_trinh/tran_hung_dao_dong.js` : tường thấp + cổng vòm công viên bờ hồ, hai khách sạn, khu thể thao, cây xăng, nhà văn hoá. Phỏng đoán : mặt sau, mặt hông, tường nhà thi đấu trong khu thể thao.
- `H.song` với đoạn dài 0 cho ra NaN, cả khối biến mất.
- Vòng 18 (`vong18.py`, 30/12/2026) : ngõ rộng 8,5 m không có trên OSM, từ Trần Hưng Đạo d 1060 đi lên phía bắc cạnh tháp viễn thông (tim đo trên vệ tinh ; đầu bắc bỏ lửng ở nút (37200, 9700), ngoài đời nối vào một ngã tư có đảo chưa vẽ). Tháp cao 61 m, sân cơ quan d 1105 → 1125, nhà kho, biệt thự mái đỏ : `v37/cong_trinh/tran_hung_dao_dong.js`. Đoán : mặt biệt thự, nhà kho.

## Vòng 21 : khu Trần Phú (30/12/2026)
- `vong21.py` → `vong21_so_do.json` : 14 đường (Trần Phú = Lý Thường Kiệt trong OSM, Ngân Sơn nam, Mạc Thị Bưởi nam, Bùi Thị Cúc, bờ hồ, trước T&T có đảo cây…). `ly_thuong_kiet` đã bỏ khỏi vong5.
- Nhà : TP_ NB_ BC_ MB_ KV_ TO_ HV_ DX_ MK_ DC_ BT_ (646 nhà). 37 nhà góc có trường `goc` = mặt tiền thứ hai {"v","n","k","m","cua"}. Bảng nhà ở kho dự án, releve/day_mat_tien/khu1_tran_phu_tuy_hoa_ngan_son/cong_cu ; chạy `lam_nha.py` rồi `goc.py` (lam_nha xóa `goc`), giữ trường `anh`.
- `v37/cong_trinh/khu_tran_phu.js` : chợ Phú Yên, T&T (đế 30 m, tháp chữ L 68 m, đo tam giác từ bốn ảnh 6/2025, vật liệu theo ảnh 11/2026), cổng Hoàng Văn Thụ. Ảnh tự vẽ : `khu_tran_phu/to_tt.py`.
- `via.py` : đa giác TT_ cấm rải cây tự động trước T&T.

## Vòng 22 (30/12/2026) : Nguyễn Trãi, Trương Mỹ, Lê Chân, Bình Minh, Hào Thành hai bờ
- Đường, hè, cây, cột : `vong22.py` → `vong22_so_do.json`. Trừ Nguyễn Trãi (thay phố OSM), các phố đều là phố `moi` vì bộ OSM gốc phía tây x ≈ -42000 chỉ có đường lớn. `vong.py` nhận nhiều hộp cho một phố.
- Đã bỏ `nguyen_trai` ở vong5, `tue_tinh_ngo_3` và `tue_tinh_ngo_5` ở vong15 : **đừng chạy lại vong15.py** mà không bỏ hai ngõ này, chúng trùng đường bờ hồ mới.
- 560 nhà, mã NY_ TM_ NM_ BM_ HW_ (bờ tây) HE_ (bờ đông). Bảng nhà và đồ nghề : hồ sơ dự án, `releve/day_mat_tien/khu2_nguyen_trai_truong_my/`.
- Công trình lớn : `v37/cong_trinh/khu_truong_my.js`. Mái đình dùng chung : `mai_dao.js` (`boMai(b)` cho `maiDao`, `thanhXien`, `daoCuon`).
- `D.vanh` chỉ vẽ nửa vòng trên ; vòng tròn trọn dùng `vong` trong khu_truong_my.js. Phông của `chuV` : tên phông lạ làm hỏng cả tờ chữ.
- Hồ Hào Thành : đa giác `KENH` do `kenh.py` tính (hồ OSM + kênh giữa hai bờ, trừ đường, hè, nhà).
- Đoán : mặt đường và bó vỉa chính xác tới 0,5 m ; Nguyễn Trãi d < 125 m, Bình Minh d > 152 m, cả bờ đông Hào Thành (không có ảnh) ; mặt sau mọi nhà.

## Vòng 23 (30/12/2026) : Điện Biên Phủ, Lê Thanh Nghị hai bờ kênh, Cầu Cất
- Đường, hè, cây, cột : `vong23.py` → `vong23_so_do.json`. LN_ đường đông (thay phố OSM Điện Biên Phủ từ Tuệ Tĩnh và Lê Thanh Nghị), LW_ đường bờ tây = phố Nhữ Đình Hiền (phố `moi`), LS_ đoạn Cầu Cất. Ngã tư Nguyễn Lương Bằng và Nguyễn Văn Linh mở bằng `san`.
- Kênh giữa hai đường : `kenh_them.json` (bảy đa giác), `ghep.py` cộng vào `nuoc` nên mặt đất bị đục thật ; bờ và nước vẽ trong `muong.js` (30/12/2026, LE tả + ảnh) : bờ xây viên dốc 60 độ, nước sẫm thấp hơn đường 2 m (ảnh phố đo được 1,5 đến 1,7 m, theo lời LE), bèo cám và ảnh soi bờ, cây, trời tính trong shader. `boNuocChung` bỏ mặt nước chung (cao −1,2 m) trong lòng mương. Dầm cầu, miệng cống, lỗ thoát nước, bè cây trong `khu_le_thanh_nghi.js`. Mép mương chiếu lên 12 ảnh phố khớp trong khoảng 1 m, trừ đầu cầu LW 490 lệch chừng 3 m.
- 349 nhà, mã LN_ LW_ LS_. Bảng nhà và đồ nghề : hồ sơ dự án, `releve/day_mat_tien/khu3_le_thanh_nghi_cau_cat/`. `nhà LN d 810` đã sửa tay trong quy_hoach.json (nhường góc cho TM_W98).
- Công trình lớn : `v37/cong_trinh/khu_le_thanh_nghi.js` (BIDV, Agribank, Điện Máy Xanh, nhà trắng hành lang vòm, Viettel, trường, công viên hồ Bình Minh, khu tập thể, Vietcombank, hàng rào, Cầu Cất). Trong mô đun có `at(phố, d, o)` : đặt đồ theo mét dọc trục ; `RAO` : bảng hàng rào ; `SAN` : sân phải trống khối thô.
- Đoán : LN d 870 → 950 và LW d 567 → 746 (Google không có ảnh phố, theo vệ tinh) ; nghĩa trang liệt sĩ LN 921 → 950 (LE chỉ chỗ) : chữ trên cổng, số mộ, mặt sau đoán ; Cầu Cất vẽ ngang mặt đất (thật cao hơn chừng 2,6 m) ; mặt sau mọi nhà.

### Khu 4 : Nguyễn Lương Bằng, Ngô Quyền (vong24.py)

Trục NLB (làn bắc, đi về tây, P = bắc), NLN (làn nam, cách khoảng 15 m, T = nam), NQ (đi về nam, T = đông). 134 nhà trong quy_hoach.json (NLB_, NLN_, NQ_), 32 công trình lớn trong v37/cong_trinh/khu_nguyen_luong_bang.js, ao Ngô Quyền thêm vào kenh_them.json. Xe hơi trước Mazda và nhà nghỉ đặt trong tp/he_that.json (phố nguyen_luong_bang) : phần tử thứ sáu của « mon » là cao độ so với mặt hè (m), nay dùng được cho cả ô tô. Đoán : đoạn d 300 đến 485 theo ảnh 9/2022, mặt sau mọi nhà, vạch sơn, loài cây.

## Đường sắt và phố Cựu Khê (30/12/2026)
- `v37/cong_trinh/duong_sat.js` : ray theo OSM từ Ngô Quyền tới x = 31500 (nối `cau_phu_luong.js`), nối ba đường ray của `ga.js` ; chắn tàu, chòi gác Thanh Niên ; bãi cỏ và hàng bụi phía bắc Cựu Khê. Phố này không có nhà mặt phố (bắc là đường sắt, nam là công viên).
- Bảng `CAT` : khoảng x của mỗi chỗ cắt đường (ray chìm, tấm đan). Đoán : chỗ rẽ hai đầu ga, các chỗ cắt phía tây ga chưa có chắn.
- Loài `cay_bui` (bụi rậm 1 đến 3 m) thêm trong `cay_ve.js`.
- Thanh Niên bắc, góc Đoàn Thượng : phòng khám răng (TB_E06) và nhà ống liền sau dựng riêng trong `v37/cong_trinh/nha_khoa.js`, không cần mặt tiền GPT ; đo bằng giao hai tia nhìn. Ảnh chữ mã nhà (`ma_nha.js`) xếp 32 cột để không cao quá 8192.
- Bệnh viện Quân y 7 (Tuệ Tĩnh d 57 → 240) : `v37/cong_trinh/quan_y_7.js`, mặt bằng đo trên vệ tinh 2026, mặt tiền theo ảnh người xem 2017 → 2022 (cổng cũ ; cổng nay đã thay bằng cổng mái ngói cam). Bỏ TU_ZBVE, ZBAE, ZD2E, ZD3E khỏi bảng nhà. Đoán : số tầng hai nhà phía sau, mặt sau, mặt hông, cửa ; nhà mái xanh phía tây (cạnh TU_YTE) chưa vẽ.

## Quanh trường (vỉa hè Canh Nông, Chu Văn An, ngõ, hè tây Thanh Niên)

- `v37/cong_trinh/quanh_truong.js` + dữ liệu `quanh_truong_dl.js` (do `outils/thanh_pho/truong/quanh_truong.py` làm ra, không sửa tay). Không đụng vào map v14 : v37 chỉ bỏ qua hoặc thêm vào.
- Bỏ hẳn : gạch `OPT_DONGGACH` nằm ngoài đường (hình và khối va chạm) ; gạch trong sân trường giữ nguyên. Cây tối cũ (`cayBo`, theo tâm lod) chỉ bỏ khi thành phố đã tải, vì cây mới là cây của thành phố.
- Thêm : cây (`V.that`), cột và dây (`COT`, sau `suaCot`, có `z` = lệch so với HE), đồ bày và vết (`TH.pho.quanh_truong`). Hè của map trường cao 32 (phía rào), 25 đến 28 (phía nhà) : cao độ do `san.py` đo cho từng món. Vết : số thứ 7 lớn hơn 1 là cao độ tuyệt đối.
- Chạy lại : `lietke.py` (danh sách khối gạch → gach.json) rồi `quanh_truong.py` (in ra món nào vướng tường, cây, cột), cùng một thư mục.
- `xoa_bong.py` : vá bóng tối in sẵn dưới các chồng gạch cũ trong tấm sáng gián tiếp → `v37/tex/lm_i00.jpg` (v37 dùng tấm này thay `v29/cong/lm_i00.jpg`).
- Đọc theo ảnh Street View 7/2017 : Canh Nông hai bên, góc Chu Văn An. Phỏng theo kiểu phố, chưa có ảnh : trong lòng Chu Văn An, ngõ, hè tây Thanh Niên.
- Chỉ có ở /v38/ (`MOI`). Hè đông Thanh Niên (x 1885 đến 2000) : hàng cây đều 8 m, ô tô đỗ sát gờ, bàn trà, xe máy, lá, nắp cống, theo kiểu ảnh Thanh Niên 6/2025 ; các cây pi_tree tối phía hồ bỏ khi thành phố đã tải.

## Sửa tại chỗ một góc vỉa hè : `va_via.py`, `va_via.json` (30/12/2026)
- Dùng khi chỉ một góc sai mà không muốn chạy lại cả bộ : mỗi mục cho mép hè mới, đa giác mặt đường, dải hè lấp lại, tim đường thay khúc cũ, cột phải dời. `python3 -I outils/thanh_pho/va_via.py v37/tp` ; chạy lại nhiều lần được.
- Sau mỗi lần chạy lại cả bộ (ghep, via, cot_pho) phải chạy tệp này sau cùng, không thì góc cũ trở lại.
- Mục đầu : góc đông nam vòng xuyến Lê Thanh Nghị × Trường Chinh. Vỉa hè từng chắn ngang nhánh đi về tây bắc ; ảnh phố 6/2025 cho thấy nhựa liền tới hè nhà, không có đảo.

## Mặt mỏng lấp lánh (30/12/2026)
- Vật liệu nhà (`vatLieu`) vẽ cả hai mặt. Tấm mỏng gồm hai mặt lưng áp lưng (hàm `hai`, hộp dày dưới 7 cm) nên tranh nhau. `mat()` trong nha.js tự nhận ra hai mặt liền nhau, ngược hướng, cách dưới 7 cm và ghi cờ vào m2.a (64 hoặc 191) ; vật liệu bỏ mặt sau của chúng. Muốn cờ có tác dụng thì hai mặt phải gọi `mat` ngay sau nhau.
- `GAN_CAM` = 4 (10 cm) trong game.js : mặt cắt gần, tăng gấp đôi độ sâu ở xa.
- Đo : lap_lanh.js (tệp dự án, releve/cong_cu_v37/) đổi mặt cắt gần rồi đếm điểm đổi màu, tô hồng chỗ tranh nhau.

## Ánh sáng nướng sẵn cả thành phố (1/1/2027) : `v37/nuong_du.js`, `v37/tp/nuong/`, `outils/thanh_pho/nuong/`
Anh LE chọn cách 2 (nướng đầy đủ), giờ của trường : 7 giờ ngày 15/9 (`v14/map.json`). Mặc định bật trên máy tính, tắt trên điện thoại ; Cài đặt → Hiệu năng « ánh sáng nướng sẵn » (`PERF.nuong`, phải tải lại trang), `?nuong=0|1`, `?nang=<giờ>` cũng tắt. Tắt thì như cũ : nắng 9 giờ 30 trực tiếp. Ban đêm ánh sáng nướng tự tắt dần (`DEN_PHO.dem`).
- Ô 102,4 m cố định, tên tệp theo vị trí : `o_i_j.json` (lưới → [trang, hàng, cờ từng mặt]), `t_i_j_n.webp` trang 1024² (10 cm một điểm ; khối lót không tên 30 cm), `d_i_j.webp` mặt đất, `v_I_J.webp` lưới điểm 3,2 m (8 × 8 ô) cho cây, xe, nhà xa và mọi thứ chưa nướng. `muc.json` : danh sách ô.
- Game tải ô trong vòng 130 m, nén BC1 trong một Worker (0,5 MB một trang trên card), 160 lớp ; mỗi khung làm tối đa 3 ms.
- **Sửa hoặc thêm nhà** : khoá của lưới (tên, số đỉnh, hai đỉnh đầu cuối) không khớp nữa, nhà đó (và cả lô `nha` 18 căn chứa nó) tự dùng lưới điểm : không hỏng gì, chỉ kém nét, cho tới khi nướng lại.
- **Nướng lại** (máy 4 nhân, khoảng 1 giờ, trong `/tmp/n`, chép thư mục này vào đó) : `node srv.cjs &` ; `node xuat.cjs` (8 phút) ; `python3 nuong.py co` ; `node xuat.cjs mat` ; `python3 nuong.py luoi` ; `python3 nuong.py o`. Một khu : thêm `i0 i1 j0 j1` vào hai lệnh cuối (ô i = ⌊x / 4031,488⌋, j = ⌊z / 4031,488⌋). Cần `pip install embreex opencv-python-headless numpy pillow`. Tệp không đổi thì không ghi lại.
- Khối nhà đã thu nhỏ hoặc dời : đất lộ ra lúc nướng còn đen tuyền, `duGlsl` tự lấy lưới điểm ở chỗ đó (2/1/2027), cho tới khi nướng lại.
- Xe, người không nằm trong bản nướng (vẫn có bóng trực tiếp và vệt tối dưới gầm). Độ sáng chỗ râm chỉnh trong `duGlsl` (`1.4 * exp(-3. …)`), không cần nướng lại.
- Ba bản thử 30–31/12 (bóng mềm, nướng một đoạn, kết hợp) đã gỡ ; còn trong lịch sử git của nhánh `claude/project-thread-na7mgu`.
## Sửa trường và Chu Văn An theo ảnh của anh LE (31/12/2026, chỉ ở /v38/)
- `v37/chu_van_an.js` (mọi thứ sau `MOI`) đọc `v37/truong_tex/sua.json` + `sua.bin`. Làm lại dữ liệu : `outils/truong/tuong_anh.py` (cắt ảnh thật thành vân, 7 tham số ảnh) rồi `outils/truong/dung.py <repo> <rmf>`. Map v14 không bị sửa : tam giác bỏ, nâng, lùi được áp lúc tải (`suaHinh`, `suaKhoi`).
- Nóc trường gạch đỏ `SANGACHDO2_256`, lan can đặc, cột thu lôi ; thềm Chu Văn An cao thêm 13 u (hai bậc), rộng 1,8 m ; nhà h43 lùi 66 u ; tường cam, trụ cổng, biển trường, dây thép gai ; thanh sắt vàng ba cầu thang ; lan can và dốc dắt xe ở bậc thang đầu hồi.
- Ánh sáng riêng của phần mới : `noc_d.png`, `noc_i.png` (trên = bóng nắng trên nóc, dưới = bảng màu d × i).
- Cây : `CAY` trong chu_van_an.js (hai bằng lăng ở cổng sau, sáu cây nhỏ trong bồn đỏ) ; chưa tải thành phố thì `dungCay` tự dựng, thành phố tới thì cây phố thay vào. Đổi chỗ hai cây cổng thì đổi cả `CAY_CONG` trong dung.py (bồn tròn).
- Đồ vỉa hè hai bên Chu Văn An dời theo thềm mới trong `doHe`.
- Canh Nông (31/12/2026, dung.py mục 8 ; chỉ ở /v38/) : bỏ `SOL_BETON` và gờ đỏ giữa đường, mọi tấm `PAVEMENT001` của Canh Nông, Chu Văn An, ngõ cạnh trường vẽ lại bằng nhựa `cn` / `cva` của via_he.js (`hinhPho`, vật liệu có khóa `pho` hoặc `gach` trong sua.json), giữ ánh sáng in sẵn (dưới dải cũ thì soi gương qua y = 1800) ; hè bắc một mặt cao 28, bó vỉa lượn ở đầu ngõ ; hè nam cao 32 thay gạch `cn`.
- Đếm trên Street View 7/2017 (tiêu cự 384 điểm ảnh cho khung 1024 × 768, fov 90 là góc DỌC) : bên trường 11 cây, bên nhà dân 4 cây, một cây phía tây Chu Văn An (`CAY_CN`) ; cột bắc x = -1725 và -140, cột nam -2700 và -1890, đèn -311 và 945 (`COT_CN`, dây nối lại trong `doHe`). Chu Văn An chỉ hai cột (y 1600, 850).
- Ngõ nhỏ 2,2 m (x -2964 → -2877, đo trên ảnh 5 Canh Nông 7/2017) giữa tòa nhà xanh và CNG_CN67 : `doNha` chia lại bề rộng 11 nhà CN45 → CN67 lúc tải (bảng `NGO.rong`, mét, tự co cho vừa) ; đầu tây dừng ở bó vỉa phố ngang x -4163 nên không dời được. `rao` cắt tường chắn cũ. Số đo gốc ở khoi_do.json không đổi (v37 vẫn như cũ).
- Mặt ngõ của tòa nhà xanh : bảy cửa sổ, ô văng, gờ sàn, chuồng sắt (dung.py mục 9, `cua_so`), vị trí tính theo phối cảnh cùng ảnh đó.
- Ngã ba Canh Nông × Chu Văn An (anh LE 31/12/2026, dung.py mục 8) : trước tòa nhà xanh không có hè, nhựa sát chân tường ; hè bắc bắt đầu sau cổng (đường cong `CONG`) ; hai góc hè nam bó cong (`VT_T`, `VT_D`) ; tim đường cong `TIM`, đổi thì sửa cả `xe_truong.js`. Bỏ ba cột điện.
- Ngõ sau dãy Chu Văn An (mục 10) : nhà hai bên cao thêm 13 u, sân bê tông cao 37, bậc 30,5 ; xe chạy tim x = -2963, nửa bề rộng 105.
- Phía nam trường (mục 11) : bỏ hai khối thô ; khối tây thay bằng năm nhà ống CVA_S1-5 (`themNha`, mượn mặt tiền nhà đã vẽ).
- Tường hai bên cổng nhà xanh cao thêm 14 u ; tường trước dãy nhà vàng lùi 34 u, đầu tây nối vào góc nhà.

## Khối nổi ghi theo phần trăm (khoi_noi/phan_tram.py)
Mỗi phố một tệp chữ (`tran_phu.txt`, `thanh_nien_bac.txt`, `tue_tinh.txt`) : mái che, ban công, mảng thụt vào hoặc nhô ra, cục nóng, ghi theo phần trăm bề ngang và chiều cao ảnh mặt tiền ; cú pháp ở đầu `phan_tram.py`. `chatgpt.py` tự đọc.
Cửa tầng trệt : cao 2,2 đến 3 m tính từ chân cửa tới đỉnh (anh LE, 30/12/2026) ; ảnh có cửa cao hơn thì tầng trệt được kéo lại từng đoạn. Xem trước và sau : `python3 khoi_noi/phan_tram.py`.
Phố cũ ở trung tâm (11 phố, 773 nhà, 1/1/2027) : khoi_noi/cu/<phố>.txt, mã nhà = chữ đầu trong bảng CU + tên khối ; dòng « =MÃ .05 » ghi thẳng mã đầy đủ. Nhà có `hang` : hàng cửa lấy theo hang[0], ô rơi vào tầng bị bỏ thì không dựng. tang.mjs (soLe) kéo cả `noi` khi chỉnh độ cao tầng.
Thêm một phố : thêm tệp chữ và một dòng trong `PHO`. Chỉ đổi khối nổi : `python3 chatgpt.py noi ../../v37/nha` ; đổi mái che, ban công, cửa : chạy cả `chatgpt.py`.

Dòng `R` (31/12/2026) xoá lan can vẽ phẳng bằng cách chép lật phần tường ngay phía trên, rồi dựng lan can thật bằng `L`.

## Nhà GPT vẽ sai : ghép lại từ mảnh ảnh (31/12/2026) : `ghep_nha.py`
GPT hay vẽ nhầm sang nhà bên trái. 23 nhà được ghép lại : mỗi tầng lấy một mảnh trong `tu_lieu_cg/` đúng kiểu cửa, màu tường nhìn trên ảnh thật, biển viết lại. Kích thước ghi bằng mét trong bảng N, khối nổi trong bảng NOI ; `phan()` đổi ra phần trăm, `bang()` ra dòng của cg_nha.py. Nguồn « = » là ảnh gốc GPT, nằm ngoài kho.

## Ngã tư Trần Phú × Bùi Thị Cúc (31/12/2026) : `v37/cong_trinh/nga_tu_tran_phu.js`
Hệ trục (d, o, z) của mô-đun này là hệ THUẬN : mặt nhìn từ ngoài phải đi ngược chiều kim đồng hồ, pháp tuyến = +cross. Sai chiều thì cuộn bạt, thùng hàng trong suốt ở mặt trước.

- **Kiểm tra phủ khắp thành phố** (bắt buộc sau mỗi lần sửa nuong_du.js) : `node phu.cjs` trong /tmp/n (srv.cjs đang chạy) : đứng giữa một ô của mỗi nhóm 8 × 8 ô, đợi ánh sáng nướng hiện (uDu = 1) ; in `LOI []` là đạt. Lỗi 1/1/2027 : nhóm I = -2 (dải phía tây, có Ngã Sáu) không bao giờ hiện vì cạnh cửa sổ lưới đúng bằng 0.

## Đỉnh nhà theo đúng hình (1/1/2027)
`khoi_noi/dinh_that.py` (gọi trong chatgpt.py) đọc viền trong suốt phía trên của từng ảnh mặt tiền : dời chân đỉnh khi ảnh khuyết vào tầng trên cùng, hạ tường chắn mái xuống dưới mép ảnh, ghi `mai.anh.bo` (đường viền) để `veBo` trong nha.js dựng khối tam giác, vòm, giật cấp thay tấm tường chữ nhật ; tầng trên hẹp hơn tầng dưới thì gộp vào đỉnh, khối sâu `sau` mét. `khoi_noi/tho.txt` : trán mái thò ra (mã, nhô ra m, phần dưới chân đỉnh m), chỉ ghi nhà đã xem ảnh, ưu tiên phố rộng. Cũng ở đó : tường hông không lấy màu biển hiệu nữa.

## Cây sấu từng lá kép (02/01/2027)

Cùng cách với cây bàng. `v37/cay_sau.js` : `SAU` (6 dáng phố, tán 6–8 m, cao 9,5–10 m), `SAU_NON` (2 dáng, thưa), `SAU_CO` (2 dáng, tán rộng gần 10 m). Mẫu cũ còn nguyên, tên `sau_cu`.
- Khung : `khungBang()` với `mu` = số khối tròn của tán (thay cho tầng), `ro` = cỡ khối. Cành chẻ chữ V từ đầu thân, gốc cành loe ra cho liền thân. `vuot` : cành đâm ra khỏi khối.
- Lá : `veSau()`, mỗi đầu cành 6 đến 9 lá kép dài 30–46 cm ; lá gần 4 tam giác (cong rủ), lá khuất và lá xa 2 tam giác.
- Ảnh lá : `cay/la_sau.py` vẽ ô 0, 1, 2 của `cay_la2.webp`, hai lá mỗi ô ; `la_cay.py` tự gọi ở cuối.
- Nét riêng (LE) : lá chét RỦ XUỐNG hai bên sống lá như răng lược. Lá ngoài nhìn gần gập chữ V (9 đỉnh, 8 tam giác), sống sáng, mép tối.
- Thêm theo ảnh LE : `sau_san` (sân trường, tán tròn thấp), `sau_vom` (cổ thụ thành vòm trên đường), `sau_nga` (trước Ắc quy Hiền Nam), `sau_lech` (trước Xuân Bắc cà phê), `sau_giong` (cây giống). Hai cây sau cùng đặt đúng chỗ trong `CAY_DO`.
- `trong()` chọn : trên hè `sau`, cao ≥ 11,5 m là `sau_vom` ; sân, công viên `sau_san` hoặc `sau_co` ; cao < 5 m hoặc một phần mười số cây là `sau_non` ; cao < 3 m là `sau_giong`.
- Nhẹ máy : cây vẽ từng cụm lá đổi sang bản nhẹ sớm hơn 1,7 lần (`lon` trong `B.chon`, vẫn theo thanh kéo), chỉ hai mức cắt sát nhà, điện thoại không dựng bản nặng nhất. Đo ở ba góc phố : 430 đến 750 nghìn tam giác cho toàn bộ cây trong tầm nhìn (trước khi vẽ lại : 130 đến 150 nghìn).

## Phượng, bằng lăng, nhãn, xoài, hoa giấy từng lá (02/01/2027)

`v37/cay_cum.js` : mỗi loài một bảng lá (`la`), hoa (`hoa`) và nhiều dáng ; `veLa()` vẽ chung. Lá, hoa : `cay/la_loai.py` (`la_cay.py` tự gọi). Mẫu cũ còn nguyên, tên `_cu`.
- Loài : `phuong` 4 dáng, `phuong_hoa` 3, `phuong_thua` 2, `bang_lang` 4, `bang_lang_hoa` 4, `nhan` 5, `xoai` 5, `xoai_dot` 2, `giay_hong|cam|trang|do|phan` 4 dáng mỗi màu.
- Dáng chọn theo ảnh phố trong kho khảo sát (/mnt/project-files, không đưa lên kho mã).
- `khungBang()` thêm `hinh` (cau, trung, non : xếp khối theo chiều cao), `det` (độ dẹt của khối, phượng .27), `doc` (độ chếch cành vượt).
- Các ô lá cũ 3 đến 6, 10 đến 19, 26, 27 nay là lá mới ; loài cũ dùng ô `t_*`.

## Dáng từng cây thật trên phố (02/01/2027)
- Đã xem ảnh của 1.895 cây (kho ảnh khảo sát), ghi loài và dáng của 1.689 gốc cây khác nhau vào `v37/cay_soat.js` : loài → [x, y, …] đúng gốc cây trong `tp/via.json`. `trong()` của `cay_ve.js` đọc bảng này trước ; sau đó `CAY_DO` (cây đo riêng) thắng. Cây bị `cay_cho.js` dời khỏi lòng đường giữ gốc cũ trong `e.cu` để vẫn tra được. Cây mờ hoặc chưa có ảnh giữ loài cũ.
- Dáng mới : `v37/cay_them.js` (sao đen thon / rộng / trụi, muồng hoàng yến xanh / hoa, muồng tán dù, xà cừ, xà cừ tỉa, long não, cây cắt cụt, si, bàng Đài Loan, hoàng nam, hoa sữa, bách tán, lộc vừng, cây mới trồng) và `SAU_TRON`, `SAU_DAY`, `SAU_TRUNG` trong `cay_sau.js` ; `cha_la` dùng khung cau. Mẫu cũ còn đủ, tên `_cu`.
- Ô 23 của `cay_la2.webp` : hai chùm hoa muồng buông thõng (`hoa_muong` trong `cay/la_loai.py`), hoa có `xuong: 1` thì treo xuống.
- Bóng cây nướng sẵn (9 giờ) vẫn theo dáng cũ tới lần nướng sau.
