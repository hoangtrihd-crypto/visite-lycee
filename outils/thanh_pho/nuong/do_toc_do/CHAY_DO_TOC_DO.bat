@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set "PY=%~dp0python\python.exe"
set "BL=%~dp0blender_portable\blender.exe"
:menu
echo.
echo  ===== Đo tốc độ nướng ánh sáng khu Ngã Sáu (7 giờ, 15/9, điểm 10 cm) =====
echo   1. Máy nướng Embree mức 1 (24 tia)      - giống cloud, chỉ dùng CPU
echo   2. Máy nướng Embree mức 3 (64 tia)
echo   3. Blender Cycles mức 1 (24 tia)        - tự dùng card đồ họa nếu có
echo   4. Blender Cycles mức 3 (64 tia)
echo   5. Blender Cycles mức 1, chỉ dùng CPU   - để so với card đồ họa
echo   6. Blender: chụp ảnh 7 giờ và 9 giờ (3 góc, 1280x800)
echo   7. Xem kết quả đã đo (ket_qua.txt)
echo   0. Thoát
set /p c="Chọn số rồi Enter: "
if "%c%"=="1" "%PY%" chuong_trinh\do_embree.py 1
if "%c%"=="2" "%PY%" chuong_trinh\do_embree.py 3
if "%c%"=="3" call :blender && "%BL%" -b blender\nga_sau.blend -P blender\nuong_blender.py -- 24 0.1 "%~dp0."
if "%c%"=="4" call :blender && "%BL%" -b blender\nga_sau.blend -P blender\nuong_blender.py -- 64 0.1 "%~dp0."
if "%c%"=="5" call :blender && "%BL%" -b blender\nga_sau.blend -P blender\nuong_blender.py -- 24 0.1 "%~dp0." cpu
if "%c%"=="6" call :blender && "%BL%" -b blender\nga_sau.blend -P blender\chup.py -- 7 128 1280 "%~dp0anh" & "%BL%" -b blender\nga_sau.blend -P blender\chup.py -- 9 128 1280 "%~dp0anh"
if "%c%"=="7" type ket_qua.txt
if "%c%"=="0" goto :eof
goto menu

:blender
if exist "%BL%" exit /b 0
echo Chưa có Blender. Đang tải bản portable (khoảng 400 MB, không cần cài, không cần quyền admin)...
for %%V in (5.3.1 5.3.0) do (
  if not exist blender.zip (
    curl.exe -L -f -o blender.zip https://download.blender.org/release/Blender5.3/blender-%%V-windows-x64.zip
  )
)
if not exist blender.zip (
  echo Không tải được. Mở https://www.blender.org/download/ , chọn Windows "Portable (.zip)",
  echo giải nén vào thư mục này rồi đổi tên thư mục thành blender_portable
  pause
  exit /b 1
)
echo Đang giải nén...
mkdir blender_tmp 2>nul
tar -xf blender.zip -C blender_tmp
for /d %%D in (blender_tmp\blender-*) do move "%%D" blender_portable >nul
rmdir blender_tmp 2>nul
del blender.zip
exit /b 0
