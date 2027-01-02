@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Nướng ánh sáng cả thành phố (các phố đã vẽ) bằng Blender : 9 giờ, 10 cm, 64 tia. Chạy lại được : nhóm nào xong rồi thì bỏ qua.
set "BL=%~dp0blender_portable\blender.exe"
if not exist "%BL%" set "BL=%~dp0..\do_toc_do\blender_portable\blender.exe"
if not exist "%BL%" (
  echo Không thấy Blender. Đặt thư mục này cạnh thư mục do_toc_do cũ, hoặc chép blender_portable vào đây.
  pause & exit /b
)
if not exist ra_thanh_pho mkdir ra_thanh_pho
echo Bắt đầu %date% %time% > ra_thanh_pho\gio.txt
for /f "usebackq tokens=1,2" %%a in ("lo.txt") do (
  if not exist "ra_thanh_pho\xong_%%a.txt" (
    echo.
    echo ===== Nhóm %%a : %%b =====
    "%BL%" -b --python-exit-code 1 -P nuong_bl.py -- "%~dp0du_lieu_tp" "%~dp0ra_thanh_pho" %%b 64 9
    if not errorlevel 1 echo xong> "ra_thanh_pho\xong_%%a.txt"
  )
)
echo Xong %date% %time% >> ra_thanh_pho\gio.txt
echo.
echo Xong cả thành phố. Nén thư mục ra_thanh_pho rồi gửi cho Claude.
pause
