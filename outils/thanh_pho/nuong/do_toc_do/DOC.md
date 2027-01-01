# Gói đo tốc độ nướng Ngã Sáu trên máy anh LE (1/1/2027)

Gói Windows không cần cài : `CHAY_DO_TOC_DO.bat` (menu), Python 3.12 nuget + numpy, opencv, pillow, embreex (wheel win_amd64), dữ liệu cắt, cảnh Blender, FBX cho UE5.
Bản zip nằm trong project files `Map-ecole/do_toc_do/`. Ở đây chỉ giữ script để dựng lại :

1. `node xuatglb.cjs` (srv.cjs chạy, cần lib/_tmp/GLTFExporter.js của three r170, không commit) -> /tmp/n/dump/ngasau.glb : trang thử ?vung=ngasau, BatchedMesh cây bung ra, lưới lớn cắt theo 84 m.
2. `cat_ngasau.py` (trong /tmp/n) -> du_lieu/ : dump của máy nướng chỉ giữ tam giác quanh ô -11_4, -10_4, luoi.npz (ô xa đặt 0,3).
3. Blender (pip bpy 5.3.1) : `blender/chuan_bi.py` (nhập GLB, vật liệu Principled, máy ảnh từ cam.json), `uv_nuong.py` (gộp mặt trong 70 m thành NUONG, lightmap_pack ; smart_project chỉ dùng được 4 % ảnh), `xuat_fbx.py` (FBX + canh.json hệ trục UE).
4. Chạy trên Windows : nuong.py chọn spawn khi không có fork (khoi() dựng lại cảnh Embree và lưới trong tiến trình con), NP = số tiến trình.

Đo trên cloud (4 nhân) : Embree mức 1 277 s / 84.000 m² (33 s / 10.000 m²) ; Blender Cycles CPU 24 tia 593 s / 52.000 m² (113 s / 10.000 m²).
