# Gói đo tốc độ nướng Ngã Sáu trên máy anh LE (1/1/2027)

Gói Windows không cần cài : `CHAY_DO_TOC_DO.bat` (menu), Python 3.12 nuget + numpy, opencv, pillow, embreex (wheel win_amd64), dữ liệu cắt, cảnh Blender, FBX cho UE5.
Bản zip nằm trong project files `Map-ecole/do_toc_do/`. Ở đây chỉ giữ script để dựng lại :

1. `node xuatglb.cjs` (srv.cjs chạy, cần lib/_tmp/GLTFExporter.js của three r170, không commit) -> /tmp/n/dump/ngasau.glb : trang thử ?vung=ngasau, BatchedMesh cây bung ra, lưới lớn cắt theo 84 m.
2. `cat_ngasau.py` (trong /tmp/n) -> du_lieu/ : dump của máy nướng chỉ giữ tam giác quanh ô -11_4, -10_4, luoi.npz (ô xa đặt 0,3).
3. Blender (pip bpy 5.3.1) : `blender/chuan_bi.py` (nhập GLB, vật liệu Principled, máy ảnh từ cam.json), `uv_nuong.py` (gộp mặt trong 70 m thành NUONG, lightmap_pack ; smart_project chỉ dùng được 4 % ảnh), `xuat_fbx.py` (FBX + canh.json hệ trục UE).
4. Chạy trên Windows : nuong.py chọn spawn khi không có fork (khoi() dựng lại cảnh Embree và lưới trong tiến trình con), NP = số tiến trình.

Đo trên cloud (4 nhân) : Embree mức 1 277 s / 84.000 m² (33 s / 10.000 m²) ; Blender Cycles CPU 24 tia 593 s / 52.000 m² (113 s / 10.000 m²).

## Nướng thẳng ra ô của game bằng Blender (thử Ngã Sáu, 1/1/2027)
- `outils/thanh_pho/nuong/blender/nuong_bl.py` : `blender -b -P nuong_bl.py -- <du_lieu> <ra> <ô,ô> [tia=64] [giờ=7] [cpu]`. Đọc cùng dữ liệu với nuong.py (p000/al000/tx000/luoi.npz, qp.f32, qi.i32, o.json), ghi t_/d_/o_ giống hệt nuong.py (dùng được ngay trong game).
- Cách làm : mỗi mặt của trang ánh sáng thành một tấm nhỏ (lùi vào mép 1,2 đơn vị, nhích ra 1 đơn vị theo pháp tuyến, không che tia), UV theo đúng chỗ trong trang ; mặt đất là lưới tam giác đất nhích lên 1 đơn vị, UV nhìn từ trên. Nướng DIFFUSE 2 lần : đủ cả (TIA tia) và chỉ nắng thẳng (trời tắt, TIA_NANG=8 tia) ; hiệu (trời + dội) làm mờ trong từng mặt (MO_T=3, MO_D=5 điểm), cộng lại nắng thẳng để bóng nét 10 cm.
- Đơn vị : mặt trời Blender 1 W/m² cho 1/π trên mặt trắng, nên năng lượng = max(ES)·π (SUN_CAL) ; trời = màu troi() × 2,4 ; nắng nảy nhân IND qua Light Path. Đo trên Ngã Sáu : tỉ lệ giữa với Embree 0,93–1,07.
- Cloud CPU : 64 tia 2 ô 834 s. Bản ra : v37/tp/nuong/g7m4/ (bảng thử : nút « 7 giờ, Blender », ?g=7&m=4).
- Máy anh LE : NUONG_GAME_BLENDER.bat + nuong_bl.py đặt vào thư mục do_toc_do (dùng blender_portable và du_lieu có sẵn), ra thư mục ra_game.
